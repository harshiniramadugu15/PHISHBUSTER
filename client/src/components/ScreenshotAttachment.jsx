import { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Upload,
  Trash2,
  RefreshCw,
  AlertCircle,
  Lock,
} from 'lucide-react';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_EXT_REGEX = /\.(png|jpe?g|webp)$/i;
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateFile(file) {
  const mime = String(file.type || '').toLowerCase();
  const extOk = ALLOWED_EXT_REGEX.test(file.name || '');
  if (!ALLOWED_TYPES.has(mime) && !extOk) {
    return `"${file.name}" is unsupported. Please attach PNG, JPG, JPEG, or WEBP images only.`;
  }
  if (file.size === 0) {
    return `"${file.name}" is empty.`;
  }
  if (file.size > MAX_BYTES) {
    return `"${file.name}" is ${formatBytes(file.size)}. Maximum allowed size is 5 MB per screenshot.`;
  }
  return null;
}

export default function ScreenshotAttachment({
  files = [],
  onChange,
  maxFiles = 3,
  disabled = false,
  uploadProgress = 0,
  statusLabel = '',
  helperText = 'Upload screenshots of the suspicious message, popup, or screen.',
}) {
  const inputRef = useRef(null);
  const replaceIndexRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [previews, setPreviews] = useState([]);

  // Create and cleanly revoke object URLs for thumbnail previews
  useEffect(() => {
    const nextPreviews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews(nextPreviews);
    return () => {
      nextPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [files]);

  function addFiles(incomingList) {
    setValidationError('');
    const incoming = Array.from(incomingList || []);
    if (incoming.length === 0) return;

    // Replacing a single existing screenshot
    if (replaceIndexRef.current !== null) {
      const idx = replaceIndexRef.current;
      replaceIndexRef.current = null;
      const replacement = incoming[0];
      const err = validateFile(replacement);
      if (err) {
        setValidationError(err);
        return;
      }
      const next = [...files];
      next[idx] = replacement;
      onChange(next);
      return;
    }

    const errors = [];
    const accepted = [];

    for (const file of incoming) {
      const err = validateFile(file);
      if (err) {
        errors.push(err);
      } else {
        accepted.push(file);
      }
    }

    const remainingSlots = Math.max(0, maxFiles - files.length);
    if (accepted.length > remainingSlots) {
      errors.push(
        `Maximum ${maxFiles} screenshot${maxFiles === 1 ? '' : 's'} allowed here. Extra file(s) were skipped.`
      );
    }

    const toAdd = accepted.slice(0, remainingSlots);
    if (toAdd.length > 0) {
      onChange([...files, ...toAdd]);
    }
    if (errors.length > 0) {
      setValidationError(errors[0]);
    }
  }

  function handleRemove(index) {
    setValidationError('');
    onChange(files.filter((_, i) => i !== index));
  }

  function handleReplace(index) {
    replaceIndexRef.current = index;
    inputRef.current?.click();
  }

  function handleBrowse() {
    replaceIndexRef.current = null;
    inputRef.current?.click();
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    addFiles(e.dataTransfer?.files);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border border-dashed p-4 transition-all duration-200 sm:p-5 ${
        dragging
          ? 'border-[#FFC857] bg-[#F59E0B]/15 shadow-[0_0_24px_-10px_rgba(245,158,11,0.5)]'
          : 'border-[#F59E0B]/35 bg-[#111315]/60 hover:border-[#F59E0B]/55'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={replaceIndexRef.current === null && maxFiles > 1}
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
        disabled={disabled}
      />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FFC857]">
            <ImagePlus className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#FFFFFF]">
                Attach Screenshots <span className="font-normal text-[#A1A1AA]">(Optional)</span>
              </span>
              <span className="rounded-full border border-[#D9DEE5]/20 bg-[#1B1F23] px-2 py-0.5 font-mono text-[10px] text-[#D9DEE5]">
                {files.length}/{maxFiles}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
              PNG, JPG, JPEG, WEBP · Max 5 MB each · Drag &amp; drop or browse
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#22C55E]">
              <Lock className="h-3 w-3" />
              Analyzed in memory only — never permanently stored.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBrowse}
          disabled={disabled || files.length >= maxFiles}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-3.5 py-2 text-xs font-semibold text-[#FFC857] transition hover:bg-[#F59E0B]/25 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Upload className="h-3.5 w-3.5" />
          Browse Files
        </button>
      </div>

      {files.length === 0 && (
        <p className="mt-3 text-[11px] text-[#A1A1AA]/80">{helperText}</p>
      )}

      {/* Thumbnail Previews */}
      {previews.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {previews.map(({ file, url }, index) => (
            <div
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-[#D9DEE5]/15 bg-[#1B1F23]/90 p-2.5"
            >
              <img
                src={url}
                alt={`Screenshot preview ${index + 1}: ${file.name}`}
                className="h-14 w-14 shrink-0 rounded-lg border border-white/10 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[11px] font-medium text-[#FFFFFF]" title={file.name}>
                  {file.name}
                </p>
                <p className="text-[10px] text-[#A1A1AA]">{formatBytes(file.size)}</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleReplace(index)}
                    disabled={disabled}
                    className="inline-flex items-center gap-1 rounded-md border border-[#D9DEE5]/20 bg-[#22272D] px-2 py-0.5 text-[10px] text-[#D9DEE5] transition hover:border-[#F59E0B]/50 hover:text-[#FFC857] disabled:opacity-50"
                  >
                    <RefreshCw className="h-2.5 w-2.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    disabled={disabled}
                    className="inline-flex items-center gap-1 rounded-md border border-[#EF4444]/30 bg-[#EF4444]/10 px-2 py-0.5 text-[10px] text-[#FCA5A5] transition hover:bg-[#EF4444]/20 disabled:opacity-50"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Golden Progress & OCR Status Bar */}
      {(uploadProgress > 0 || statusLabel) && (
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#FFC857]">
              {statusLabel || 'Preparing screenshot(s)…'}
            </span>
            <span className="font-mono text-[#D9DEE5]">{Math.round(uploadProgress)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#22272D]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FFB330] to-[#FFC857] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(4, uploadProgress))}%` }}
            />
          </div>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}
