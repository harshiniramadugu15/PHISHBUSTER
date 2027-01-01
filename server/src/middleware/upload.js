import multer from 'multer';
import { AppError } from './errorHandler.js';

export const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per screenshot
export const MAX_TOTAL_BYTES = 15 * 1024 * 1024; // 15 MB safety cap across request

/**
 * Verifies real binary magic-byte signatures so spoofed extensions or
 * forged Content-Type headers are rejected before OCR or AI processing.
 */
function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // WEBP: "RIFF" .... "WEBP"
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp';
  }

  return null;
}

function createMulterInstance(maxFiles) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_IMAGE_BYTES,
      files: maxFiles,
      fields: 12,
      fieldSize: 50 * 1024, // 50 KB per text field
    },
    fileFilter: (_req, file, cb) => {
      const mime = String(file?.mimetype || '').toLowerCase();
      if (!ALLOWED_IMAGE_MIMES.has(mime)) {
        return cb(
          new AppError(
            'Unsupported file format. Please upload PNG, JPG, JPEG, or WEBP screenshots only.',
            400,
            'INVALID_IMAGE_TYPE'
          )
        );
      }
      return cb(null, true);
    },
  });
}

/**
 * Reusable Express middleware accepting EITHER:
 * - application/json (existing text-only scanners work unchanged)
 * - multipart/form-data (text fields + up to `maxFiles` optional screenshots)
 *
 * SECURITY: Files stay strictly in memory (never written to disk).
 */
export function parseOptionalScreenshots(maxFiles = 3) {
  const upload = createMulterInstance(maxFiles).array('screenshots', maxFiles);

  return (req, res, next) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!contentType.includes('multipart/form-data')) {
      req.screenshots = [];
      return next();
    }

    upload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(
              new AppError(
                'Each screenshot must be 5 MB or smaller.',
                400,
                'IMAGE_TOO_LARGE'
              )
            );
          }
          if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
            return next(
              new AppError(
                `You can attach up to ${maxFiles} screenshot${maxFiles === 1 ? '' : 's'} for this scanner.`,
                400,
                'TOO_MANY_IMAGES'
              )
            );
          }
          return next(
            new AppError(
              'Invalid screenshot upload. Please check your files and try again.',
              400,
              'UPLOAD_ERROR'
            )
          );
        }
        return next(err);
      }

      const files = Array.isArray(req.files) ? req.files : [];
      let totalBytes = 0;

      for (const file of files) {
        if (!file.buffer || file.buffer.length === 0) {
          return next(
            new AppError(
              `Uploaded screenshot "${file.originalname || 'file'}" is empty.`,
              400,
              'EMPTY_IMAGE'
            )
          );
        }

        totalBytes += file.buffer.length;
        if (totalBytes > MAX_TOTAL_BYTES) {
          return next(
            new AppError(
              'Total screenshot size exceeds 15 MB. Please upload fewer or smaller images.',
              400,
              'TOTAL_SIZE_EXCEEDED'
            )
          );
        }

        const realMime = detectImageSignature(file.buffer);
        if (!realMime) {
          return next(
            new AppError(
              `File "${file.originalname || 'image'}" is not a valid PNG, JPEG, or WEBP image.`,
              400,
              'INVALID_IMAGE_SIGNATURE'
            )
          );
        }

        // Normalize MIME to verified magic-byte type
        file.verifiedMimeType = realMime;
      }

      req.screenshots = files;
      return next();
    });
  };
}
