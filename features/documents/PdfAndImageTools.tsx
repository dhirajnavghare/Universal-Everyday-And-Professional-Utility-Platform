"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, Trash2, Upload } from "lucide-react";
import { downloadBlob, formatBytes, safeFileName } from "@/lib/utils/format";
import { createZipBlob, type ZipEntry } from "@/lib/utils/zip";
import { ResetButton } from "@/components/tools/ActionButtons";

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety limit per file

interface SelectedFileItem {
  id: string;
  file: File;
  pageCount?: number;
}

interface ImagePreset {
  id: string;
  label: string;
  mime: "image/jpeg" | "image/png" | "image/webp";
  width?: number;
  height?: number;
  minKb?: number;
  maxKb?: number;
}

const IMAGE_PRESETS: ImagePreset[] = [
  { id: "custom", label: "Custom (no preset)", mime: "image/jpeg" },
  {
    id: "upsc-photo",
    label: "UPSC Photo (JPG · 20–200 KB · 500×500)",
    mime: "image/jpeg",
    width: 500,
    height: 500,
    minKb: 20,
    maxKb: 200,
  },
  {
    id: "upsc-sign",
    label: "UPSC Signature (JPG · 20–100 KB · 400×200)",
    mime: "image/jpeg",
    width: 400,
    height: 200,
    minKb: 20,
    maxKb: 100,
  },
  {
    id: "ssc-sign",
    label: "SSC Signature (JPG · 10–20 KB · 140×60)",
    mime: "image/jpeg",
    width: 140,
    height: 60,
    minKb: 10,
    maxKb: 20,
  },
  {
    id: "passport",
    label: "Passport Seva Photo (JPG · 10–250 KB · 630×810)",
    mime: "image/jpeg",
    width: 630,
    height: 810,
    minKb: 10,
    maxKb: 250,
  },
];

function parsePageRanges(spec: string, totalPages: number): number[] {
  const cleaned = spec.trim();
  if (!cleaned) return Array.from({ length: totalPages }, (_, i) => i);
  const out = new Set<number>();
  for (const part of cleaned.split(",")) {
    const p = part.trim();
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(p);
    if (range) {
      const a = Math.max(1, Number(range[1]));
      const b = Math.min(totalPages, Number(range[2]));
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.add(i - 1);
    } else if (/^\d+$/.test(p)) {
      const n = Number(p);
      if (n >= 1 && n <= totalPages) out.add(n - 1);
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

function makeId(): string {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `f-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);

async function hasSupportedImageSignature(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (bytes.length < 4) return false;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return true;
  }
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

async function encodeCanvasBlob(
  canvas: HTMLCanvasElement,
  mime: "image/jpeg" | "image/png" | "image/webp",
  quality: number
): Promise<Blob> {
  return new Promise<Blob>((res, rej) =>
    canvas.toBlob(
      (b) => (b ? res(b) : rej(new Error("Browser image encoding failed."))),
      mime,
      mime === "image/png" ? undefined : quality
    )
  );
}

async function encodeWithinTargetKb(
  canvas: HTMLCanvasElement,
  mime: "image/jpeg" | "image/png" | "image/webp",
  targetMaxKb: number,
  initialQuality: number
): Promise<{ blob: Blob; qualityUsed: number }> {
  if (mime === "image/png" || targetMaxKb <= 0) {
    return {
      blob: await encodeCanvasBlob(canvas, mime, initialQuality),
      qualityUsed: initialQuality,
    };
  }
  const targetBytes = targetMaxKb * 1024;
  let low = 0.08;
  let high = 0.96;
  let bestBlob = await encodeCanvasBlob(canvas, mime, initialQuality);
  let bestQuality = initialQuality;

  if (bestBlob.size <= targetBytes) {
    return { blob: bestBlob, qualityUsed: bestQuality };
  }

  let foundUnder: { blob: Blob; qualityUsed: number } | null = null;
  for (let iter = 0; iter < 8; iter++) {
    const mid = (low + high) / 2;
    const candidate = await encodeCanvasBlob(canvas, mime, mid);
    if (candidate.size <= targetBytes) {
      foundUnder = { blob: candidate, qualityUsed: mid };
      low = mid;
    } else {
      high = mid;
      bestBlob = candidate;
      bestQuality = mid;
    }
  }
  return foundUnder ?? { blob: bestBlob, qualityUsed: bestQuality };
}

export function PdfTool({ action = "merge" }: { action?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<SelectedFileItem[]>([]);
  const [rangeSpec, setRangeSpec] = useState("1-2");
  const [rotation, setRotation] = useState(90);
  const [compressMode, setCompressMode] = useState<"lossless" | "balanced" | "small" | "tiny">(
    "lossless"
  );
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const accept = action === "images-to-pdf" ? "image/png,image/jpeg,image/webp" : "application/pdf";
  const multiple = action === "merge" || action === "images-to-pdf";

  const onFiles = async (list: FileList | null) => {
    setError(null);
    setStatus("");
    if (!list || list.length === 0) return;
    const picked = Array.from(list);
    const added: SelectedFileItem[] = [];

    for (const f of picked) {
      if (f.size === 0) {
        setError(`"${f.name}" is empty (0 bytes).`);
        return;
      }
      if (f.size > MAX_FILE_BYTES) {
        setError(`"${f.name}" exceeds the 25 MB browser safety limit.`);
        return;
      }
      if (action === "images-to-pdf") {
        if (!ALLOWED_IMAGE_MIMES.has(f.type) || !(await hasSupportedImageSignature(f))) {
          setError(`"${f.name}" is not a supported PNG, JPEG, or WebP image file.`);
          return;
        }
        added.push({ id: makeId(), file: f });
      } else {
        const header = new Uint8Array(await f.slice(0, 5).arrayBuffer());
        const magic = String.fromCharCode(...header);
        if (magic !== "%PDF-") {
          setError(`"${f.name}" does not appear to be a valid PDF file (missing PDF header).`);
          return;
        }
        let pageCount: number | undefined;
        try {
          const { PDFDocument } = await import("pdf-lib");
          const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: false });
          pageCount = doc.getPageCount();
        } catch {
          pageCount = undefined;
        }
        added.push({ id: makeId(), file: f, pageCount });
      }
    }

    setItems((prev) => (multiple ? [...prev, ...added] : added.slice(0, 1)));
    if (inputRef.current) inputRef.current.value = "";
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      if (moved) copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const run = async () => {
    const files = items.map((i) => i.file);
    if (files.length === 0) {
      setError("Select at least one file first.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Loading local PDF engine…");
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");

      if (action === "merge") {
        const merged = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const f = files[i]!;
          setStatus(`Merging ${i + 1}/${files.length}: ${f.name}`);
          const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: false });
          const pages = await merged.copyPages(src, src.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        const bytes = await merged.save();
        downloadBlob("merged.pdf", new Blob([bytes as BlobPart], { type: "application/pdf" }));
        setStatus(
          `Done! Merged ${files.length} files (${merged.getPageCount()} pages, ${formatBytes(bytes.byteLength)}).`
        );
      } else if (action === "images-to-pdf") {
        const doc = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const f = files[i]!;
          setStatus(`Embedding image ${i + 1}/${files.length}: ${f.name}`);
          let imgBytes = new Uint8Array(await f.arrayBuffer());
          let img;
          if (f.type === "image/png") {
            img = await doc.embedPng(imgBytes);
          } else if (f.type === "image/jpeg") {
            img = await doc.embedJpg(imgBytes);
          } else {
            const bmp = await createImageBitmap(f);
            try {
              const canvas = document.createElement("canvas");
              canvas.width = bmp.width;
              canvas.height = bmp.height;
              canvas.getContext("2d")!.drawImage(bmp, 0, 0);
              const pngBlob = await encodeCanvasBlob(canvas, "image/png", 1);
              imgBytes = new Uint8Array(await pngBlob.arrayBuffer());
            } finally {
              bmp.close();
            }
            img = await doc.embedPng(imgBytes);
          }
          const page = doc.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        const bytes = await doc.save();
        downloadBlob("images.pdf", new Blob([bytes as BlobPart], { type: "application/pdf" }));
        setStatus(
          `Done! Created PDF with ${files.length} page(s) (${formatBytes(bytes.byteLength)}).`
        );
      } else {
        const f = files[0]!;
        const rawBytes = await f.arrayBuffer();
        const src = await PDFDocument.load(rawBytes);
        const total = src.getPageCount();

        if (action === "split") {
          const limit = Math.min(total, 50);
          const zipEntries: ZipEntry[] = [];
          const baseName = safeFileName(f.name.replace(/\.pdf$/i, ""));
          for (let i = 0; i < limit; i++) {
            setStatus(`Splitting page ${i + 1}/${limit}…`);
            const out = await PDFDocument.create();
            const [page] = await out.copyPages(src, [i]);
            out.addPage(page);
            const bytes = await out.save();
            zipEntries.push({
              name: `${baseName}-page-${String(i + 1).padStart(2, "0")}.pdf`,
              data: new Uint8Array(bytes),
            });
          }
          const zipBlob = createZipBlob(zipEntries);
          downloadBlob(`${baseName}-split-pages.zip`, zipBlob);
          setStatus(
            `Exported ${limit} PDF page(s) inside a single ZIP (${formatBytes(zipBlob.size)}).${total > 50 ? " (Capped at 50 pages per batch.)" : ""}`
          );
        } else if (action === "extract") {
          const indices = parsePageRanges(rangeSpec, total);
          if (indices.length === 0) {
            setError(`No valid pages matched "${rangeSpec}" (document has ${total} pages).`);
            setBusy(false);
            return;
          }
          const out = await PDFDocument.create();
          const copied = await out.copyPages(src, indices);
          copied.forEach((p) => out.addPage(p));
          const bytes = await out.save();
          downloadBlob(
            `extracted-${safeFileName(f.name)}`,
            new Blob([bytes as BlobPart], { type: "application/pdf" })
          );
          setStatus(`Extracted ${indices.length} page(s) (${formatBytes(bytes.byteLength)}).`);
        } else if (action === "rotate") {
          const indices = parsePageRanges(rangeSpec, total);
          const targets = indices.length > 0 ? indices : src.getPageIndices();
          for (const idx of targets) {
            const page = src.getPage(idx);
            const current = page.getRotation().angle;
            page.setRotation(degrees((current + rotation) % 360));
          }
          const bytes = await src.save();
          downloadBlob(
            `rotated-${safeFileName(f.name)}`,
            new Blob([bytes as BlobPart], { type: "application/pdf" })
          );
          setStatus(
            `Rotated ${targets.length} page(s) by ${rotation}° (${formatBytes(bytes.byteLength)}).`
          );
        } else if (action === "compress") {
          let bytes: Uint8Array;
          if (compressMode === "lossless") {
            setStatus("Optimizing PDF object streams locally…");
            bytes = await src.save({ useObjectStreams: true, addDefaultPage: false });
          } else {
            const preset =
              compressMode === "balanced"
                ? { scale: 1.25, quality: 0.72 }
                : compressMode === "small"
                  ? { scale: 1.0, quality: 0.58 }
                  : { scale: 0.8, quality: 0.45 };
            const pdfjs = await import("pdfjs-dist");
            pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
            const loadingTask = pdfjs.getDocument({ data: rawBytes.slice(0) });
            const renderDoc = await loadingTask.promise;
            const outDoc = await PDFDocument.create();
            try {
              const limit = Math.min(renderDoc.numPages, 50);
              for (let p = 1; p <= limit; p++) {
                setStatus(`Compressing page ${p}/${limit}…`);
                const page = await renderDoc.getPage(p);
                try {
                  const origVp = page.getViewport({ scale: 1 });
                  const vp = page.getViewport({ scale: preset.scale });
                  const canvas = document.createElement("canvas");
                  canvas.width = Math.max(1, Math.floor(vp.width));
                  canvas.height = Math.max(1, Math.floor(vp.height));
                  const ctx = canvas.getContext("2d")!;
                  await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
                  const jpgBlob = await encodeCanvasBlob(canvas, "image/jpeg", preset.quality);
                  const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
                  const embedded = await outDoc.embedJpg(jpgBytes);
                  const outPage = outDoc.addPage([origVp.width, origVp.height]);
                  outPage.drawImage(embedded, {
                    x: 0,
                    y: 0,
                    width: origVp.width,
                    height: origVp.height,
                  });
                } finally {
                  page.cleanup();
                }
              }
              bytes = await outDoc.save({ useObjectStreams: true });
            } finally {
              await loadingTask.destroy();
            }
          }
          downloadBlob(
            `compressed-${safeFileName(f.name)}`,
            new Blob([bytes as BlobPart], { type: "application/pdf" })
          );
          const saved = f.size - bytes.byteLength;
          const pct = f.size > 0 ? Math.round((saved / f.size) * 100) : 0;
          setStatus(
            saved > 0
              ? `Compressed from ${formatBytes(f.size)} to ${formatBytes(bytes.byteLength)} (saved ${formatBytes(saved)}, ${pct}% smaller).`
              : `Saved at ${formatBytes(bytes.byteLength)}. Try a stronger scan compression mode if this PDF contains large images.`
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not process the file. Ensure it is not password-protected or corrupted."
      );
      setStatus("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void onFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging
            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
            : "border-[var(--border-strong)] bg-[var(--surface-muted)]"
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold text-[var(--fg)]">
          {action === "images-to-pdf"
            ? "Drag & drop or select PNG, JPEG, or WebP images"
            : multiple
              ? "Drag & drop or select PDF files to merge (adds to queue)"
              : "Drag & drop or select a PDF file"}
        </p>
        <p className="mt-1 text-xs text-[var(--fg-subtle)]">
          Max 25 MB per file · 100% browser-side · Never leaves your device
        </p>
        <input
          ref={inputRef}
          type="file"
          aria-label={
            action === "images-to-pdf"
              ? "Select PNG, JPEG, or WebP images"
              : multiple
                ? "Select PDF files to merge"
                : "Select a PDF file"
          }
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            void onFiles(e.target.files);
          }}
          className="mt-4 block w-full max-w-sm mx-auto text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-[var(--accent-fg)] file:font-semibold file:cursor-pointer"
        />
      </div>

      {items.length > 0 && (
        <ul className="space-y-1.5 text-sm rounded-xl border border-[var(--border)] p-3">
          {items.map((item, i) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="truncate font-medium block">{item.file.name}</span>
                <span className="text-xs text-[var(--fg-subtle)]">
                  {formatBytes(item.file.size)}
                  {item.pageCount !== undefined
                    ? ` · ${item.pageCount} ${item.pageCount === 1 ? "page" : "pages"}`
                    : ""}
                </span>
              </div>
              {multiple && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => moveItem(i, -1)}
                    aria-label={`Move ${item.file.name} up`}
                    className="rounded-lg border border-[var(--border-strong)] p-1.5 text-[var(--fg-muted)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={i === items.length - 1}
                    onClick={() => moveItem(i, 1)}
                    aria-label={`Move ${item.file.name} down`}
                    className="rounded-lg border border-[var(--border-strong)] p-1.5 text-[var(--fg-muted)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {(action === "extract" || action === "rotate") && (
        <div>
          <label className="gk-label" htmlFor="pdf-range">
            Page Range (e.g. 1,3-5; leave blank for all pages on rotate)
          </label>
          <input
            id="pdf-range"
            type="text"
            value={rangeSpec}
            onChange={(e) => setRangeSpec(e.target.value)}
            className="w-full max-w-xs font-mono"
          />
        </div>
      )}

      {action === "rotate" && (
        <div>
          <label className="gk-label" htmlFor="pdf-rot">
            Rotation Angle
          </label>
          <select
            id="pdf-rot"
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value))}
            className="w-40"
          >
            <option value={90}>90° Clockwise</option>
            <option value={180}>180°</option>
            <option value={270}>270° (90° CCW)</option>
          </select>
        </div>
      )}

      {action === "compress" && (
        <div className="space-y-2 max-w-md">
          <label className="gk-label" htmlFor="pdf-compress-mode">
            Compression Mode
          </label>
          <select
            id="pdf-compress-mode"
            value={compressMode}
            onChange={(e) =>
              setCompressMode(e.target.value as "lossless" | "balanced" | "small" | "tiny")
            }
            className="w-full"
          >
            <option value="lossless">Lossless (keeps text selectable, light savings)</option>
            <option value="balanced">Balanced Scan (re-encode pages · ~72% quality)</option>
            <option value="small">Small Scan (1x scale · ~58% quality)</option>
            <option value="tiny">Tiny Scan (0.8x scale · ~45% quality, max shrink)</option>
          </select>
          {compressMode !== "lossless" && (
            <p className="text-xs text-amber-800">
              Scan compression rasterizes pages to JPEG (up to 50 pages) for major size reduction on
              scanned documents, which removes selectable text.
              {items[0] && items[0].file.size > 10 * 1024 * 1024
                ? " Large file (>10 MB) — may use substantial RAM on older mobile browsers."
                : ""}
            </p>
          )}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {status && (
        <p
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
        >
          {status}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || items.length === 0}
          onClick={() => void run()}
          className="gk-btn-primary"
        >
          {busy
            ? "Processing…"
            : action === "split"
              ? "Split & Download ZIP"
              : "Process & Download"}
        </button>
        <ResetButton
          onClick={() => {
            setItems([]);
            setStatus("");
            setError(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
      </div>
    </div>
  );
}

export function PdfToImageTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [scale, setScale] = useState(1.5);
  const [rangeSpec, setRangeSpec] = useState("");
  const [dragging, setDragging] = useState(false);
  const [images, setImages] = useState<Array<{ page: number; url: string; blob: Blob }>>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const cleanup = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setImages([]);
  };

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      urlsRef.current = [];
    };
  }, []);

  const pickFile = async (f: File | null) => {
    cleanup();
    setError(null);
    setStatus("");
    if (!f) {
      setFile(null);
      return;
    }
    if (f.size === 0) {
      setError(`"${f.name}" is empty.`);
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setError("File exceeds 25 MB limit.");
      return;
    }
    const header = new Uint8Array(await f.slice(0, 5).arrayBuffer());
    if (String.fromCharCode(...header) !== "%PDF-") {
      setError(`"${f.name}" does not appear to be a valid PDF file.`);
      return;
    }
    setFile(f);
  };

  const convert = async () => {
    if (!file) return;
    cleanup();
    setBusy(true);
    setError(null);
    setStatus("Loading local PDF renderer…");
    let loadingTask: ReturnType<(typeof import("pdfjs-dist"))["getDocument"]> | null = null;
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
      const doc = await loadingTask.promise;
      const targetZeroBased = rangeSpec.trim()
        ? parsePageRanges(rangeSpec, doc.numPages).slice(0, 25)
        : Array.from({ length: Math.min(doc.numPages, 25) }, (_, i) => i);
      if (targetZeroBased.length === 0) {
        setError(`No valid pages matched "${rangeSpec}" (document has ${doc.numPages} pages).`);
        return;
      }

      const rendered: Array<{ page: number; url: string; blob: Blob }> = [];
      for (let i = 0; i < targetZeroBased.length; i++) {
        const pageNum = targetZeroBased[i]! + 1;
        setStatus(`Rendering page ${pageNum} (${i + 1}/${targetZeroBased.length})…`);
        const page = await doc.getPage(pageNum);
        try {
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));
          const ctx = canvas.getContext("2d")!;
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          const blob = await encodeCanvasBlob(canvas, format, 0.92);
          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);
          rendered.push({ page: pageNum, url, blob });
        } finally {
          page.cleanup();
        }
      }
      setImages(rendered);
      setStatus(
        `Rendered ${rendered.length} page(s) of ${doc.numPages}.${doc.numPages > 25 && !rangeSpec.trim() ? " Enter a page range like 26-50 for later pages." : ""}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render PDF pages.");
    } finally {
      if (loadingTask) await loadingTask.destroy();
      setBusy(false);
    }
  };

  const ext = format === "image/png" ? "png" : "jpg";

  const downloadAllZip = async () => {
    if (images.length === 0) return;
    const baseName = safeFileName((file?.name ?? "pdf").replace(/\.pdf$/i, ""));
    const entries: ZipEntry[] = [];
    for (const im of images) {
      entries.push({
        name: `${baseName}-page-${String(im.page).padStart(2, "0")}.${ext}`,
        data: new Uint8Array(await im.blob.arrayBuffer()),
      });
    }
    downloadBlob(`${baseName}-images.zip`, createZipBlob(entries));
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void pickFile(e.dataTransfer.files?.[0] ?? null);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging
            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
            : "border-[var(--border-strong)] bg-[var(--surface-muted)]"
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold">Drag &amp; drop or select a PDF to render</p>
        <input
          ref={inputRef}
          type="file"
          aria-label="Select a PDF file to render as images"
          accept="application/pdf"
          onChange={(e) => {
            void pickFile(e.target.files?.[0] ?? null);
          }}
          className="mt-4 block w-full max-w-sm mx-auto text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-[var(--accent-fg)] file:font-semibold"
        />
        {file && (
          <p className="mt-2 text-xs text-[var(--fg-muted)]">
            {file.name} · {formatBytes(file.size)}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="gk-label" htmlFor="p2i-fmt">
            Output Format
          </label>
          <select
            id="p2i-fmt"
            value={format}
            onChange={(e) => setFormat(e.target.value as "image/png" | "image/jpeg")}
            className="w-full"
          >
            <option value="image/png">PNG (Lossless)</option>
            <option value="image/jpeg">JPEG (Smaller)</option>
          </select>
        </div>
        <div>
          <label className="gk-label" htmlFor="p2i-scale">
            Resolution Scale
          </label>
          <select
            id="p2i-scale"
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full"
          >
            <option value={1}>1x (Fast / Small)</option>
            <option value={1.5}>1.5x (Balanced)</option>
            <option value={2}>2x (Sharp)</option>
          </select>
        </div>
        <div>
          <label className="gk-label" htmlFor="p2i-range">
            Page Range (optional, max 25/batch)
          </label>
          <input
            id="p2i-range"
            type="text"
            value={rangeSpec}
            onChange={(e) => setRangeSpec(e.target.value)}
            placeholder="e.g. 1-5 or 26-35"
            className="w-full font-mono"
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {status && (
        <p aria-live="polite" className="text-sm font-medium text-emerald-800">
          {status}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!file || busy}
          onClick={() => void convert()}
          className="gk-btn-primary"
        >
          {busy ? "Converting…" : "Convert PDF to Images"}
        </button>
        {images.length > 1 && (
          <button type="button" onClick={() => void downloadAllZip()} className="gk-btn-secondary">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download All ({images.length}) as ZIP
          </button>
        )}
        <ResetButton
          onClick={() => {
            cleanup();
            setFile(null);
            setRangeSpec("");
            setStatus("");
            setError(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
      </div>

      {images.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((im) => (
            <div key={im.page} className="rounded-xl border border-[var(--border)] p-3 space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={im.url}
                alt={`PDF page ${im.page}`}
                className="w-full h-auto rounded border border-[var(--border)]"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  Page {im.page} ({formatBytes(im.blob.size)})
                </span>
                <button
                  type="button"
                  onClick={() => downloadBlob(`page-${im.page}.${ext}`, im.blob)}
                  className="gk-btn-secondary min-h-[34px] text-xs px-2.5"
                >
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BitmapPreviewCanvas({
  bitmap,
  label,
  className,
}: {
  bitmap: ImageBitmap;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ratio = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }, [bitmap]);
  return <canvas ref={ref} role="img" aria-label={label} className={className} />;
}

export function ImageTool({ action = "compress" }: { action?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const origBitmapRef = useRef<ImageBitmap | null>(null);
  const outUrlRef = useRef<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [origBitmap, setOrigBitmap] = useState<ImageBitmap | null>(null);
  const [outPreview, setOutPreview] = useState<{
    url: string;
    size: number;
    w: number;
    h: number;
  } | null>(null);
  const [presetId, setPresetId] = useState("custom");
  const [quality, setQuality] = useState(0.75);
  const [targetKb, setTargetKb] = useState("");
  const [outMime, setOutMime] = useState<"image/jpeg" | "image/png" | "image/webp">(
    action === "convert" ? "image/webp" : "image/jpeg"
  );
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [lockAspect, setLockAspect] = useState(true);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 800, h: 800 });
  const cropContainerRef = useRef<HTMLDivElement>(null);
  const cropDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState("");
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const revokePreviews = () => {
    if (origBitmapRef.current) {
      origBitmapRef.current.close();
      origBitmapRef.current = null;
    }
    if (outUrlRef.current) {
      URL.revokeObjectURL(outUrlRef.current);
      outUrlRef.current = null;
    }
    setOrigBitmap(null);
    setOutPreview(null);
  };

  useEffect(() => revokePreviews, []);

  const activePreset = IMAGE_PRESETS.find((p) => p.id === presetId) ?? IMAGE_PRESETS[0]!;

  const applyPreset = (id: string) => {
    setPresetId(id);
    const p = IMAGE_PRESETS.find((x) => x.id === id);
    if (!p || p.id === "custom") return;
    setOutMime(p.mime);
    if (p.width && p.height) {
      setWidth(p.width);
      setHeight(p.height);
    }
    if (p.maxKb) setTargetKb(String(p.maxKb));
  };

  const applyCropAspect = (ratioW: number, ratioH: number) => {
    if (!natural) return;
    let cw = natural.w;
    let ch = Math.round((cw * ratioH) / ratioW);
    if (ch > natural.h) {
      ch = natural.h;
      cw = Math.round((ch * ratioW) / ratioH);
    }
    setCrop({
      x: Math.round((natural.w - cw) / 2),
      y: Math.round((natural.h - ch) / 2),
      w: Math.max(1, cw),
      h: Math.max(1, ch),
    });
  };

  const onSelect = async (f: File | null) => {
    setError(null);
    setWarning(null);
    setStatus("");
    revokePreviews();
    if (!f) {
      setFile(null);
      setNatural(null);
      return;
    }
    if (f.size === 0) {
      setError("Selected file is empty (0 bytes).");
      return;
    }
    if (!ALLOWED_IMAGE_MIMES.has(f.type)) {
      setError("Please select a valid image file (PNG, JPEG, WebP).");
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setError("Image exceeds 25 MB browser safety limit.");
      return;
    }
    if (!(await hasSupportedImageSignature(f))) {
      setError("File content does not match a supported PNG, JPEG, or WebP image.");
      return;
    }
    try {
      const bmp = await createImageBitmap(f);
      const nw = bmp.width;
      const nh = bmp.height;
      setFile(f);
      setNatural({ w: nw, h: nh });
      if (activePreset.id === "custom") {
        setWidth(nw);
        setHeight(nh);
      }
      const side = Math.min(nw, nh);
      setCrop({
        x: Math.round((nw - side) / 2),
        y: Math.round((nh - side) / 2),
        w: side,
        h: side,
      });
      origBitmapRef.current = bmp;
      setOrigBitmap(bmp);
    } catch {
      setFile(null);
      setNatural(null);
      setError("Could not decode image file. It may be corrupted or an unsupported format.");
    }
  };

  const processImage = async () => {
    if (!file || !natural) return;
    setError(null);
    setWarning(null);
    try {
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;

      try {
        if (action === "crop") {
          const sx = Math.max(0, Math.min(natural.w - 1, crop.x));
          const sy = Math.max(0, Math.min(natural.h - 1, crop.y));
          const sw = Math.max(1, Math.min(natural.w - sx, crop.w));
          const sh = Math.max(1, Math.min(natural.h - sy, crop.h));
          canvas.width = sw;
          canvas.height = sh;
          ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, sw, sh);
        } else if (action === "resize" || (action === "compress" && activePreset.id !== "custom")) {
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
        } else {
          canvas.width = natural.w;
          canvas.height = natural.h;
          ctx.drawImage(bmp, 0, 0);
        }
      } finally {
        bmp.close();
      }

      const mime =
        action === "compress" || action === "convert" || activePreset.id !== "custom"
          ? outMime
          : file.type === "image/png"
            ? "image/png"
            : "image/jpeg";
      const maxKbNum = Number(targetKb);
      const { blob, qualityUsed } = await encodeWithinTargetKb(
        canvas,
        mime,
        Number.isFinite(maxKbNum) && maxKbNum > 0 ? maxKbNum : 0,
        quality
      );

      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
      const newOutUrl = URL.createObjectURL(blob);
      outUrlRef.current = newOutUrl;
      setOutPreview({ url: newOutUrl, size: blob.size, w: canvas.width, h: canvas.height });

      const sizeKb = blob.size / 1024;
      if (activePreset.minKb && sizeKb < activePreset.minKb) {
        setWarning(
          `Output is ${sizeKb.toFixed(1)} KB, which is below the ${activePreset.minKb} KB minimum for ${activePreset.label}. Increase quality or dimensions.`
        );
      } else if (activePreset.maxKb && sizeKb > activePreset.maxKb) {
        setWarning(
          `Output is ${sizeKb.toFixed(1)} KB, slightly above the ${activePreset.maxKb} KB cap. Try slightly smaller dimensions.`
        );
      }

      const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
      downloadBlob(`${action}-${safeFileName(file.name.replace(/\.[^.]+$/, ""))}.${ext}`, blob);
      const diffPct = file.size > 0 ? Math.round(((file.size - blob.size) / file.size) * 100) : 0;
      setStatus(
        `Done! ${formatBytes(file.size)} → ${formatBytes(blob.size)} (${diffPct >= 0 ? `${diffPct}% smaller` : `${Math.abs(diffPct)}% larger`}, ${canvas.width}×${canvas.height}px${mime !== "image/png" ? `, q=${Math.round(qualityUsed * 100)}%` : ""}).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image processing failed.");
    }
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void onSelect(e.dataTransfer.files?.[0] ?? null);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging
            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
            : "border-[var(--border-strong)] bg-[var(--surface-muted)]"
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold">
          Drag &amp; drop or select a PNG, JPEG, or WebP image
        </p>
        <p className="mt-1 text-xs text-[var(--fg-subtle)]">
          100% browser-side · Never leaves your device
        </p>
        <input
          ref={inputRef}
          type="file"
          aria-label="Select a PNG, JPEG, or WebP image"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => void onSelect(e.target.files?.[0] ?? null)}
          className="mt-4 block w-full max-w-sm mx-auto text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-[var(--accent-fg)] file:font-semibold"
        />
        {natural && file && (
          <p className="mt-2 text-xs text-[var(--fg-muted)]">
            {file.name} · {natural.w}×{natural.h}px · {formatBytes(file.size)}
          </p>
        )}
      </div>

      {(action === "compress" || action === "resize") && (
        <div className="max-w-lg">
          <label className="gk-label" htmlFor="img-preset">
            Portal / Size Preset (optional)
          </label>
          <select
            id="img-preset"
            value={presetId}
            onChange={(e) => applyPreset(e.target.value)}
            className="w-full"
          >
            {IMAGE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {(action === "compress" || action === "convert") && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="gk-label" htmlFor="img-fmt">
              Output Format
            </label>
            <select
              id="img-fmt"
              value={outMime}
              onChange={(e) =>
                setOutMime(e.target.value as "image/jpeg" | "image/png" | "image/webp")
              }
              className="w-full"
            >
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP (Smallest)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </div>
          {outMime !== "image/png" && (
            <>
              <div>
                <label className="gk-label" htmlFor="img-qual">
                  Quality: {Math.round(quality * 100)}%
                </label>
                <input
                  id="img-qual"
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="gk-label" htmlFor="img-max-kb">
                  Target max KB (optional)
                </label>
                <input
                  id="img-max-kb"
                  type="number"
                  inputMode="decimal"
                  min={5}
                  placeholder="e.g. 100"
                  value={targetKb}
                  onChange={(e) => setTargetKb(e.target.value)}
                  className="w-full"
                />
              </div>
            </>
          )}
        </div>
      )}

      {action === "resize" && natural && (
        <div className="grid gap-4 sm:grid-cols-3 items-end">
          <div>
            <label className="gk-label" htmlFor="img-w">
              Width (px)
            </label>
            <input
              id="img-w"
              type="number"
              inputMode="decimal"
              min={1}
              value={width}
              onChange={(e) => {
                const w = Number(e.target.value);
                setWidth(w);
                if (lockAspect && natural.w > 0)
                  setHeight(Math.max(1, Math.round((w * natural.h) / natural.w)));
              }}
              className="w-full"
            />
          </div>
          <div>
            <label className="gk-label" htmlFor="img-h">
              Height (px)
            </label>
            <input
              id="img-h"
              type="number"
              inputMode="decimal"
              min={1}
              value={height}
              onChange={(e) => {
                const h = Number(e.target.value);
                setHeight(h);
                if (lockAspect && natural.h > 0)
                  setWidth(Math.max(1, Math.round((h * natural.w) / natural.h)));
              }}
              className="w-full"
            />
          </div>
          <label className="flex items-center gap-2 text-sm pb-3 cursor-pointer">
            <input
              type="checkbox"
              checked={lockAspect}
              onChange={(e) => setLockAspect(e.target.checked)}
            />
            Lock aspect ratio
          </label>
        </div>
      )}

      {action === "crop" && natural && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { label: "Square 1:1", rw: 1, rh: 1 },
              { label: "Passport 7:9", rw: 7, rh: 9 },
              { label: "16:9", rw: 16, rh: 9 },
              { label: "Full", rw: natural.w, rh: natural.h },
            ].map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => applyCropAspect(r.rw, r.rh)}
                className="gk-btn-secondary min-h-[34px] px-2.5 text-xs"
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="gk-label text-xs" htmlFor="crop-x">
                X offset (px)
              </label>
              <input
                id="crop-x"
                type="number"
                inputMode="decimal"
                min={0}
                value={crop.x}
                onChange={(e) => setCrop({ ...crop, x: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor="crop-y">
                Y offset (px)
              </label>
              <input
                id="crop-y"
                type="number"
                inputMode="decimal"
                min={0}
                value={crop.y}
                onChange={(e) => setCrop({ ...crop, y: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor="crop-w">
                Crop Width (px)
              </label>
              <input
                id="crop-w"
                type="number"
                inputMode="decimal"
                min={1}
                value={crop.w}
                onChange={(e) => setCrop({ ...crop, w: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="gk-label text-xs" htmlFor="crop-h">
                Crop Height (px)
              </label>
              <input
                id="crop-h"
                type="number"
                inputMode="decimal"
                min={1}
                value={crop.h}
                onChange={(e) => setCrop({ ...crop, h: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          {origBitmap && (
            <div className="space-y-1.5">
              <p className="text-xs text-[var(--fg-muted)]">
                Drag the highlighted box on the image (mouse or touch) or fine-tune offsets above.
              </p>
              <div
                ref={cropContainerRef}
                className="relative inline-block max-w-full overflow-hidden rounded-xl border border-[var(--border-strong)] bg-slate-900 select-none touch-none"
              >
                <BitmapPreviewCanvas
                  bitmap={origBitmap}
                  label="Crop preview"
                  className="block max-h-80 max-w-full h-auto w-auto opacity-60"
                />
                <div
                  role="application"
                  aria-label="Draggable crop selection area"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    cropDragRef.current = {
                      pointerId: e.pointerId,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      startX: crop.x,
                      startY: crop.y,
                    };
                  }}
                  onPointerMove={(e) => {
                    const drag = cropDragRef.current;
                    const rect = cropContainerRef.current?.getBoundingClientRect();
                    if (
                      !drag ||
                      drag.pointerId !== e.pointerId ||
                      !rect ||
                      !rect.width ||
                      !rect.height
                    )
                      return;
                    const dx = ((e.clientX - drag.startClientX) / rect.width) * natural.w;
                    const dy = ((e.clientY - drag.startClientY) / rect.height) * natural.h;
                    setCrop((prev) => ({
                      ...prev,
                      x: Math.round(Math.max(0, Math.min(natural.w - prev.w, drag.startX + dx))),
                      y: Math.round(Math.max(0, Math.min(natural.h - prev.h, drag.startY + dy))),
                    }));
                  }}
                  onPointerUp={() => {
                    cropDragRef.current = null;
                  }}
                  onPointerCancel={() => {
                    cropDragRef.current = null;
                  }}
                  className="absolute cursor-move border-2 border-amber-400 bg-transparent shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]"
                  style={{
                    left: `${Math.max(0, Math.min(100, (crop.x / natural.w) * 100))}%`,
                    top: `${Math.max(0, Math.min(100, (crop.y / natural.h) * 100))}%`,
                    width: `${Math.max(0, Math.min(100, (crop.w / natural.w) * 100))}%`,
                    height: `${Math.max(0, Math.min(100, (crop.h / natural.h) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {action !== "crop" && (origBitmap || outPreview) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {origBitmap && file && (
            <figure className="rounded-xl border border-[var(--border)] p-3 space-y-2">
              <figcaption className="text-xs font-semibold text-[var(--fg-muted)]">
                Original · {formatBytes(file.size)}
                {natural ? ` · ${natural.w}×${natural.h}px` : ""}
              </figcaption>
              <BitmapPreviewCanvas
                bitmap={origBitmap}
                label="Original upload preview"
                className="max-h-56 max-w-full h-auto w-auto mx-auto rounded"
              />
            </figure>
          )}
          {outPreview && (
            <figure className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2">
              <figcaption className="text-xs font-semibold text-emerald-900">
                Output · {formatBytes(outPreview.size)} · {outPreview.w}×{outPreview.h}px
              </figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={outPreview.url}
                alt="Processed output preview"
                className="max-h-56 w-auto mx-auto rounded"
              />
            </figure>
          )}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {warning && (
        <p
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
        >
          {warning}
        </p>
      )}
      {status && (
        <p
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
        >
          {status}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!file}
          onClick={() => void processImage()}
          className="gk-btn-primary"
        >
          Process &amp; Download Image
        </button>
        <ResetButton
          onClick={() => {
            revokePreviews();
            setFile(null);
            setNatural(null);
            setPresetId("custom");
            setTargetKb("");
            setStatus("");
            setWarning(null);
            setError(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
      </div>
    </div>
  );
}
