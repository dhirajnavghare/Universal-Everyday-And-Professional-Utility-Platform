"use client";

import { useEffect, useMemo, useState } from "react";
import { explainCron, generateUuidV4, hexToRgb, rgbToHex, rgbToHsl } from "@/lib/engines/developer";
import {
  CopyButton,
  DownloadButton,
  ResetButton,
  ResultStat,
} from "@/components/tools/ActionButtons";

export function UuidGeneratorTool() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [list, setList] = useState<string[]>([]);

  const generate = () => {
    const n = Math.max(1, Math.min(100, count));
    const items = Array.from({ length: n }, () => {
      let id = generateUuidV4();
      if (noHyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      return id;
    });
    setList(items);
  };

  const text = list.join("\n");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="gk-label" htmlFor="uuid-cnt">
            Quantity (1–100)
          </label>
          <input
            id="uuid-cnt"
            type="number"
            inputMode="decimal"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-28"
          />
        </div>
        <label className="flex items-center gap-2 text-sm pb-2 cursor-pointer">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
          />
          Uppercase
        </label>
        <label className="flex items-center gap-2 text-sm pb-2 cursor-pointer">
          <input
            type="checkbox"
            checked={noHyphens}
            onChange={(e) => setNoHyphens(e.target.checked)}
          />
          Remove hyphens
        </label>
        <button type="button" onClick={generate} className="gk-btn-primary">
          Generate UUIDs
        </button>
      </div>
      <textarea
        readOnly
        value={text}
        rows={8}
        className="w-full bg-[var(--surface-muted)] font-mono text-sm"
        placeholder="Click Generate UUIDs…"
      />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label="Copy all" />
        <ResetButton onClick={() => setList([])} />
      </div>
    </div>
  );
}

export function HashGeneratorTool() {
  const [input, setInput] = useState("Hello World");
  const [hashes, setHashes] = useState<Array<{ algo: string; hex: string }>>([]);
  const [error, setError] = useState<string | null>(null);

  const compute = async () => {
    setError(null);
    if (!globalThis.crypto?.subtle) {
      setError("Web Crypto API requires HTTPS or localhost.");
      return;
    }
    const bytes = new TextEncoder().encode(input);
    const algos = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
    const out: Array<{ algo: string; hex: string }> = [];
    for (const algo of algos) {
      const digest = await crypto.subtle.digest(algo, bytes);
      const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(
        ""
      );
      out.push({ algo, hex });
    }
    setHashes(out);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="gk-label" htmlFor="hash-in">
          Input Text
        </label>
        <textarea
          id="hash-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          className="w-full font-mono text-sm"
        />
      </div>
      <button type="button" onClick={compute} className="gk-btn-primary">
        Generate Hashes
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="space-y-3">
        {hashes.map((h) => (
          <div
            key={h.algo}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase text-[var(--accent)]">{h.algo}</span>
              <CopyButton text={h.hex} label="Copy" className="min-h-[34px] py-1 px-2.5 text-xs" />
            </div>
            <p className="mt-1 break-all font-mono text-xs sm:text-sm text-[var(--fg)]">{h.hex}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RegexTesterTool() {
  const [pattern, setPattern] = useState("\\b[A-Z][a-z]+\\b");
  const [flags, setFlags] = useState("g");
  const [sample, setSample] = useState(
    "Free tools help Students, Teachers, and Developers every day."
  );

  const result = useMemo(() => {
    if (!pattern) return { matches: [] as string[], error: null };
    try {
      const safeFlags = flags.includes("g") ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const matches: string[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(sample)) !== null && guard < 200) {
        guard++;
        matches.push(m[0]);
        if (m[0] === "") re.lastIndex++;
      }
      return { matches, error: null };
    } catch (err) {
      return { matches: [], error: err instanceof Error ? err.message : "Invalid regex" };
    }
  }, [pattern, flags, sample]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <div>
          <label className="gk-label" htmlFor="re-pat">
            Regular Expression
          </label>
          <input
            id="re-pat"
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full font-mono"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="re-flags">
            Flags
          </label>
          <input
            id="re-flags"
            type="text"
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            className="w-full font-mono"
            placeholder="gim"
          />
        </div>
      </div>
      <div>
        <label className="gk-label" htmlFor="re-text">
          Test String
        </label>
        <textarea
          id="re-text"
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          rows={5}
          className="w-full font-mono text-sm"
        />
      </div>
      {result.error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {result.error}
        </p>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
          <p className="text-sm font-bold text-[var(--fg)]">
            {result.matches.length} match(es) found
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.matches.map((m, i) => (
              <span
                key={i}
                className="rounded-md bg-[var(--accent-soft)] border border-[var(--accent)]/30 px-2 py-1 font-mono text-xs text-[var(--accent)]"
              >
                {m === "" ? "(empty)" : m}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CronBuilderTool() {
  const [expr, setExpr] = useState("0 9 * * 1");
  const info = useMemo(() => explainCron(expr), [expr]);

  const presets = [
    ["Every minute", "* * * * *"],
    ["Hourly", "0 * * * *"],
    ["Daily at 9 AM", "0 9 * * *"],
    ["Weekdays at 9 AM", "0 9 * * 1-5"],
    ["Every Monday 9 AM", "0 9 * * 1"],
    ["1st of month midnight", "0 0 1 * *"],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {presets.map(([label, val]) => (
          <button
            key={label}
            type="button"
            onClick={() => setExpr(val!)}
            className="rounded-full border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)] cursor-pointer"
          >
            {label}
          </button>
        ))}
      </div>
      <div>
        <label className="gk-label" htmlFor="cron-in">
          Cron Expression (minute hour day-of-month month day-of-week)
        </label>
        <input
          id="cron-in"
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          className="w-full font-mono text-lg"
        />
      </div>
      <ResultStat
        label={info.valid ? "Plain-English Schedule" : "Invalid Expression"}
        value={info.summary}
        highlight={info.valid}
      />
      <CopyButton text={expr} label="Copy Cron" />
    </div>
  );
}

export function UnixTimestampTool() {
  const [ts, setTs] = useState("1740000000");
  const [iso, setIso] = useState("2025-02-19T21:20");

  useEffect(() => {
    const initId = setTimeout(() => {
      const now = new Date();
      setTs(String(Math.floor(now.getTime() / 1000)));
      setIso(now.toISOString().slice(0, 16));
    }, 0);
    return () => clearTimeout(initId);
  }, []);

  const parsedTs = useMemo(() => {
    const n = Number(ts.trim());
    if (!Number.isFinite(n)) return null;
    const ms = ts.trim().length > 12 ? n : n * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return { utc: d.toUTCString(), iso: d.toISOString(), local: d.toLocaleString() };
  }, [ts]);

  const dateToEpoch = useMemo(() => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? null : Math.floor(d.getTime() / 1000);
  }, [iso]);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
        <label className="gk-label" htmlFor="ut-ts">
          Unix Timestamp (seconds or ms)
        </label>
        <input
          id="ut-ts"
          type="text"
          value={ts}
          onChange={(e) => setTs(e.target.value)}
          className="w-full font-mono"
        />
        <button
          type="button"
          onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}
          className="gk-btn-secondary"
        >
          Use Now
        </button>
        {parsedTs && (
          <div className="space-y-1 rounded-lg bg-[var(--surface-muted)] p-3 text-xs font-mono">
            <p>
              <strong>UTC:</strong> {parsedTs.utc}
            </p>
            <p>
              <strong>ISO:</strong> {parsedTs.iso}
            </p>
            <p>
              <strong>Local:</strong> {parsedTs.local}
            </p>
          </div>
        )}
      </div>
      <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
        <label className="gk-label" htmlFor="ut-iso">
          Date & Time → Unix Epoch (seconds)
        </label>
        <input
          id="ut-iso"
          type="datetime-local"
          value={iso}
          onChange={(e) => setIso(e.target.value)}
          className="w-full"
        />
        <ResultStat
          label="Epoch Seconds"
          value={dateToEpoch !== null ? String(dateToEpoch) : "—"}
          highlight
        />
        <CopyButton text={dateToEpoch !== null ? String(dateToEpoch) : ""} />
      </div>
    </div>
  );
}

export function ColorTool() {
  const [hex, setHex] = useState("#0F4C81");
  const rgb = useMemo(() => hexToRgb(hex) ?? { r: 15, g: 76, b: 129 }, [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const canonicalHex = rgbToHex(rgb.r, rgb.g, rgb.b);

  const luminance = (r: number, g: number, b: number) => {
    const f = (c: number) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const lum = luminance(rgb.r, rgb.g, rgb.b);
  const contrastWhite = (1.05 / (lum + 0.05)).toFixed(2);
  const contrastBlack = ((lum + 0.05) / 0.05).toFixed(2);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[auto_1fr] items-center">
        <input
          type="color"
          value={canonicalHex}
          onChange={(e) => setHex(e.target.value)}
          className="h-20 w-28 cursor-pointer rounded-xl border p-1"
          aria-label="Pick a color"
        />
        <div>
          <label className="gk-label" htmlFor="col-hex">
            HEX Value
          </label>
          <input
            id="col-hex"
            type="text"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            className="w-full max-w-xs font-mono"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <ResultStat label="HEX" value={canonicalHex} highlight />
        <ResultStat label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} />
        <ResultStat label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div
          className="rounded-xl p-4 text-center font-semibold border border-[var(--border)]"
          style={{ backgroundColor: canonicalHex }}
        >
          <span className="inline-block rounded-lg bg-slate-900/90 px-3 py-1.5 text-sm text-white">
            White text contrast: {contrastWhite}:1 (
            {Number(contrastWhite) >= 4.5 ? "AA Pass" : "Low"})
          </span>
        </div>
        <div
          className="rounded-xl p-4 text-center font-semibold border border-[var(--border)]"
          style={{ backgroundColor: canonicalHex }}
        >
          <span className="inline-block rounded-lg bg-white/95 px-3 py-1.5 text-sm text-slate-900">
            Black text contrast: {contrastBlack}:1 (
            {Number(contrastBlack) >= 4.5 ? "AA Pass" : "Low"})
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={canonicalHex} label="Copy HEX" />
        <CopyButton text={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} label="Copy RGB" />
        <CopyButton text={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} label="Copy HSL" />
      </div>
    </div>
  );
}

export function QrGeneratorTool() {
  const [text, setText] = useState("https://dhiraj.app");
  const [size, setSize] = useState(320);
  const [pngUrl, setPngUrl] = useState("");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setError(null);
    if (!text.trim()) {
      setError("Enter text or a URL to generate a QR code.");
      return;
    }
    try {
      const QR = await import("qrcode");
      const [png, svgStr] = await Promise.all([
        QR.toDataURL(text, { width: size, margin: 2 }),
        QR.toString(text, { type: "svg", width: size, margin: 2 }),
      ]);
      setPngUrl(png);
      setSvg(svgStr);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate QR code.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
        <div>
          <label className="gk-label" htmlFor="qr-txt">
            URL or Text
          </label>
          <input
            id="qr-txt"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="qr-size">
            Size (px)
          </label>
          <input
            id="qr-size"
            type="number"
            inputMode="decimal"
            min={128}
            max={1024}
            step={32}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={generate} className="gk-btn-primary">
          Generate QR Code
        </button>
        <DownloadButton
          disabled={!pngUrl}
          label="Download PNG"
          onClick={() => {
            const a = document.createElement("a");
            a.href = pngUrl;
            a.download = "qr-code.png";
            a.click();
          }}
        />
        <DownloadButton
          disabled={!svg}
          label="Download SVG"
          onClick={() => {
            const blob = new Blob([svg], { type: "image/svg+xml" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "qr-code.svg";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {pngUrl && (
        <div className="flex justify-center rounded-xl border border-[var(--border)] bg-white p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pngUrl} alt="Generated QR code" className="max-w-full h-auto" />
        </div>
      )}
    </div>
  );
}
