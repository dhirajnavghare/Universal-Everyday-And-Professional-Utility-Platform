"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { downloadBlob, formatBytes, safeFileName } from "@/lib/utils/format";
import { ResetButton } from "@/components/tools/ActionButtons";

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety limit per file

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

export function PdfTool({ action = "merge" }: { action?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [rangeSpec, setRangeSpec] = useState("1-2");
  const [rotation, setRotation] = useState(90);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const accept = action === "images-to-pdf" ? "image/png,image/jpeg,image/webp" : "application/pdf";
  const multiple = action === "merge" || action === "images-to-pdf";

  const onFiles = async (list: FileList | null) => {
    setError(null);
    setStatus("");
    if (!list) return;
    const picked = Array.from(list);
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
        if (!f.type.startsWith("image/")) {
          setError(`"${f.name}" is not a supported image file (PNG, JPEG, WebP).`);
          return;
        }
      } else {
        const header = new Uint8Array(await f.slice(0, 5).arrayBuffer());
        const magic = String.fromCharCode(...header);
        if (magic !== "%PDF-") {
          setError(`"${f.name}" does not appear to be a valid PDF file (missing PDF header).`);
          return;
        }
      }
    }
    setFiles(multiple ? picked : picked.slice(0, 1));
  };

  const run = async () => {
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
        setStatus(`Done! Merged ${files.length} files (${formatBytes(bytes.byteLength)}).`);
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
            // Convert WebP to PNG via Canvas for pdf-lib compatibility
            const bmp = await createImageBitmap(f);
            const canvas = document.createElement("canvas");
            canvas.width = bmp.width;
            canvas.height = bmp.height;
            canvas.getContext("2d")!.drawImage(bmp, 0, 0);
            bmp.close();
            const pngBlob = await new Promise<Blob>((res, rej) =>
              canvas.toBlob(
                (b) => (b ? res(b) : rej(new Error("Canvas conversion failed."))),
                "image/png"
              )
            );
            imgBytes = new Uint8Array(await pngBlob.arrayBuffer());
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
        const src = await PDFDocument.load(await f.arrayBuffer());
        const total = src.getPageCount();

        if (action === "split") {
          setStatus(`Splitting ${total} pages…`);
          const limit = Math.min(total, 50);
          for (let i = 0; i < limit; i++) {
            const out = await PDFDocument.create();
            const [page] = await out.copyPages(src, [i]);
            out.addPage(page);
            const bytes = await out.save();
            downloadBlob(
              `${safeFileName(f.name.replace(/\.pdf$/i, ""))}-page-${i + 1}.pdf`,
              new Blob([bytes as BlobPart], { type: "application/pdf" })
            );
          }
          setStatus(
            `Exported ${limit} individual PDF page(s).${total > 50 ? " (Capped at 50 pages per batch.)" : ""}`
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
          setStatus("Optimizing PDF object streams locally…");
          const bytes = await src.save({ useObjectStreams: true, addDefaultPage: false });
          downloadBlob(
            `optimized-${safeFileName(f.name)}`,
            new Blob([bytes as BlobPart], { type: "application/pdf" })
          );
          const saved = f.size - bytes.byteLength;
          setStatus(
            saved > 0
              ? `Optimized from ${formatBytes(f.size)} to ${formatBytes(bytes.byteLength)} (saved ${formatBytes(saved)}).`
              : `Saved at ${formatBytes(bytes.byteLength)}. This PDF was already tightly compressed.`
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
      <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] p-6 text-center">
        <Upload className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold text-[var(--fg)]">
          {action === "images-to-pdf"
            ? "Select PNG, JPEG, or WebP images"
            : multiple
              ? "Select PDF files to merge"
              : "Select a PDF file"}
        </p>
        <p className="mt-1 text-xs text-[var(--fg-subtle)]">
          Max 25 MB per file · Never leaves your device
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
          className="mt-4 block w-full max-w-sm mx-auto text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-white file:font-semibold file:cursor-pointer"
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-1 text-sm rounded-xl border border-[var(--border)] p-3">
          {files.map((f, i) => (
            <li key={i} className="flex justify-between gap-2">
              <span className="truncate font-medium">{f.name}</span>
              <span className="text-[var(--fg-subtle)] shrink-0">{formatBytes(f.size)}</span>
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
          disabled={busy || files.length === 0}
          onClick={run}
          className="gk-btn-primary"
        >
          {busy ? "Processing…" : "Process & Download"}
        </button>
        <ResetButton
          onClick={() => {
            setFiles([]);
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
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [scale, setScale] = useState(1.5);
  const [images, setImages] = useState<Array<{ page: number; url: string; blob: Blob }>>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const cleanup = () => {
    images.forEach((im) => URL.revokeObjectURL(im.url));
    setImages([]);
  };

  const convert = async () => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setError("File exceeds 25 MB limit.");
      return;
    }
    cleanup();
    setBusy(true);
    setError(null);
    setStatus("Loading local PDF renderer…");
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const limit = Math.min(doc.numPages, 25);
      const rendered: Array<{ page: number; url: string; blob: Blob }> = [];

      for (let p = 1; p <= limit; p++) {
        setStatus(`Rendering page ${p} of ${limit}…`);
        const page = await doc.getPage(p);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        const blob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob((b) => (b ? res(b) : rej(new Error("Render failed"))), format, 0.92)
        );
        rendered.push({ page: p, url: URL.createObjectURL(blob), blob });
      }
      setImages(rendered);
      setStatus(
        `Rendered ${rendered.length} page(s).${doc.numPages > 25 ? " (Capped at first 25 pages.)" : ""}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render PDF pages.");
    } finally {
      setBusy(false);
    }
  };

  const ext = format === "image/png" ? "png" : "jpg";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] p-6 text-center">
        <Upload className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold">Select a PDF to render as images</p>
        <input
          type="file"
          aria-label="Select a PDF file to render as images"
          accept="application/pdf"
          onChange={(e) => {
            cleanup();
            setFile(e.target.files?.[0] ?? null);
            setError(null);
            setStatus("");
          }}
          className="mt-4 block w-full max-w-sm mx-auto text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-white file:font-semibold"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 max-w-md">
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
        <button type="button" disabled={!file || busy} onClick={convert} className="gk-btn-primary">
          {busy ? "Converting…" : "Convert PDF to Images"}
        </button>
        <ResetButton
          onClick={() => {
            cleanup();
            setFile(null);
            setStatus("");
            setError(null);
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

export function ImageTool({ action = "compress" }: { action?: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.75);
  const [outMime, setOutMime] = useState<"image/jpeg" | "image/png" | "image/webp">(
    action === "convert" ? "image/webp" : "image/jpeg"
  );
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [lockAspect, setLockAspect] = useState(true);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 800, h: 800 });
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSelect = async (f: File | null) => {
    setError(null);
    setStatus("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPEG, WebP).");
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setError("Image exceeds 25 MB browser safety limit.");
      return;
    }
    setFile(f);
    const bmp = await createImageBitmap(f);
    setNatural({ w: bmp.width, h: bmp.height });
    setWidth(bmp.width);
    setHeight(bmp.height);
    const side = Math.min(bmp.width, bmp.height);
    setCrop({
      x: Math.round((bmp.width - side) / 2),
      y: Math.round((bmp.height - side) / 2),
      w: side,
      h: side,
    });
    bmp.close();
  };

  const process = async () => {
    if (!file || !natural) return;
    setError(null);
    try {
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;

      if (action === "crop") {
        const sx = Math.max(0, Math.min(natural.w - 1, crop.x));
        const sy = Math.max(0, Math.min(natural.h - 1, crop.y));
        const sw = Math.max(1, Math.min(natural.w - sx, crop.w));
        const sh = Math.max(1, Math.min(natural.h - sy, crop.h));
        canvas.width = sw;
        canvas.height = sh;
        ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, sw, sh);
      } else if (action === "resize") {
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      } else {
        canvas.width = natural.w;
        canvas.height = natural.h;
        ctx.drawImage(bmp, 0, 0);
      }
      bmp.close();

      const mime =
        action === "compress" || action === "convert"
          ? outMime
          : file.type === "image/png"
            ? "image/png"
            : "image/jpeg";
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error("Export failed"))), mime, quality)
      );
      const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
      downloadBlob(`${action}-${safeFileName(file.name.replace(/\.[^.]+$/, ""))}.${ext}`, blob);
      setStatus(
        `Done! Original: ${formatBytes(file.size)} → Output: ${formatBytes(blob.size)} (${canvas.width}×${canvas.height}px).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image processing failed.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] p-6 text-center">
        <Upload className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold">Select a PNG, JPEG, or WebP image</p>
        <input
          type="file"
          aria-label="Select a PNG, JPEG, or WebP image"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => onSelect(e.target.files?.[0] ?? null)}
          className="mt-4 block w-full max-w-sm mx-auto text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-white file:font-semibold"
        />
        {natural && file && (
          <p className="mt-2 text-xs text-[var(--fg-muted)]">
            {file.name} · {natural.w}×{natural.h}px · {formatBytes(file.size)}
          </p>
        )}
      </div>

      {(action === "compress" || action === "convert") && (
        <div className="grid gap-4 sm:grid-cols-2">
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
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="gk-label text-xs" htmlFor="crop-x">
              X offset (px)
            </label>
            <input
              id="crop-x"
              type="number"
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
              min={1}
              value={crop.h}
              onChange={(e) => setCrop({ ...crop, h: Number(e.target.value) })}
              className="w-full"
            />
          </div>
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

      <button type="button" disabled={!file} onClick={process} className="gk-btn-primary">
        Process & Download Image
      </button>
    </div>
  );
}
