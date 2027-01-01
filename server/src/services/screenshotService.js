import { createWorker } from 'tesseract.js';
import { analyzeUrlHeuristics } from './urlHeuristics.js';

const URL_REGEX = /\b(?:https?:\/\/|www\.)[^\s<>"')\]}]+/gi;
const MAX_OCR_CHARS = 3500;
const OCR_TIMEOUT_MS = 25000;

function sanitizeFilename(name) {
  return String(name || 'screenshot')
    .replace(/[^\w.\- ]+/g, '_')
    .slice(0, 80);
}

/**
 * Safely extracts unique candidate URLs from OCR text and runs static-only
 * heuristics. NEVER fetches, pings, or opens any extracted URL.
 */
function extractStaticUrls(text) {
  if (!text) return [];
  const matches = text.match(URL_REGEX) || [];
  const unique = [];
  const seen = new Set();

  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;:!?)]+$/, '').trim();
    if (cleaned.length < 5 || seen.has(cleaned.toLowerCase())) continue;
    seen.add(cleaned.toLowerCase());
    unique.push(cleaned);
    if (unique.length >= 6) break;
  }

  return unique.map((url) => ({
    url,
    heuristics: analyzeUrlHeuristics(url),
  }));
}

/**
 * Runs OCR on a single validated in-memory image buffer with a hard timeout
 * so low-quality or corrupted images fail gracefully without stalling the API.
 */
async function runOcrWithWorker(worker, buffer) {
  let timer;
  try {
    const ocrPromise = worker.recognize(buffer);
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('OCR_TIMEOUT')), OCR_TIMEOUT_MS);
    });
    const result = await Promise.race([ocrPromise, timeoutPromise]);
    return result?.data || { text: '', confidence: 0 };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Processes an array of validated multer memory-storage files.
 * Returns:
 * - items: internal payload including inline base64 for Gemini multimodal vision
 * - publicMeta: safe metadata returned to client & stored in history (NO raw images!)
 * - combinedStaticUrls: static heuristic analyses for URLs spotted inside screenshots
 */
export async function processScreenshots(files = []) {
  if (!Array.isArray(files) || files.length === 0) {
    return {
      items: [],
      publicMeta: [],
      combinedStaticUrls: [],
      hasLowQuality: false,
    };
  }

  let worker = null;
  const items = [];
  const publicMeta = [];
  const combinedStaticUrls = [];
  const seenUrls = new Set();
  let hasLowQuality = false;

  try {
    worker = await createWorker('eng');

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const safeName = sanitizeFilename(file.originalname);
      const mimeType = file.verifiedMimeType || file.mimetype || 'image/png';

      let ocrText = '';
      let confidence = 0;
      let ocrStatus = 'ok';
      let quality = 'good';
      let qualityNote = '';

      try {
        const data = await runOcrWithWorker(worker, file.buffer);
        ocrText = String(data?.text || '')
          .replace(/\r\n/g, '\n')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
          .slice(0, MAX_OCR_CHARS);
        confidence = Math.round(Number(data?.confidence ?? 0));

        if (!ocrText || ocrText.length < 4) {
          quality = 'unreadable';
          qualityNote = 'Little or no readable text could be extracted via OCR; relying primarily on visual inspection.';
          hasLowQuality = true;
        } else if (confidence < 55) {
          quality = 'low';
          qualityNote = `OCR confidence is low (${confidence}%). Some text may be blurred, stylized, or misread.`;
          hasLowQuality = true;
        }
      } catch (err) {
        ocrStatus = err?.message === 'OCR_TIMEOUT' ? 'timeout' : 'failed';
        quality = 'unreadable';
        qualityNote =
          ocrStatus === 'timeout'
            ? 'OCR timed out on this image; visual inspection will still be attempted.'
            : 'OCR could not read text from this screenshot; visual inspection will still be attempted.';
        hasLowQuality = true;
      }

      const urlFindings = extractStaticUrls(ocrText);
      for (const entry of urlFindings) {
        const key = entry.url.toLowerCase();
        if (!seenUrls.has(key)) {
          seenUrls.add(key);
          combinedStaticUrls.push({
            ...entry,
            from_screenshot: i + 1,
          });
        }
      }

      items.push({
        index: i + 1,
        filename: safeName,
        mimeType,
        sizeBytes: file.buffer.length,
        base64: file.buffer.toString('base64'),
        ocrText,
        confidence,
        ocrStatus,
        quality,
        qualityNote,
        extractedUrls: urlFindings,
      });

      // Safe metadata (NO base64 image data persisted or echoed back)
      publicMeta.push({
        index: i + 1,
        filename: safeName,
        mime_type: mimeType,
        size_bytes: file.buffer.length,
        ocr_confidence: confidence,
        ocr_status: ocrStatus,
        quality,
        quality_note: qualityNote,
        ocr_text_preview: ocrText.slice(0, 1200),
        extracted_url_count: urlFindings.length,
        extracted_urls: urlFindings.map((u) => ({
          url: u.url,
          preliminary_risk: u.heuristics?.preliminary_risk || 'INCONCLUSIVE',
          heuristic_score: u.heuristics?.heuristic_score ?? 0,
        })),
      });
    }
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }

  return {
    items,
    publicMeta,
    combinedStaticUrls,
    hasLowQuality,
  };
}
