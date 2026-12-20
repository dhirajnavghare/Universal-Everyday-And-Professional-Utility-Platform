"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import {
  csvToJson,
  decodeBase64Utf8,
  encodeBase64Utf8,
  formatJsonParseError,
  formatXml,
  jsonToCsv,
  minifyCss,
} from "@/lib/engines/developer";
import { downloadTextFile, formatBytes } from "@/lib/utils/format";
import { CopyButton, DownloadButton, ResetButton } from "@/components/tools/ActionButtons";

const LARGE_INPUT_BYTES = 1024 * 1024; // 1 MB warning threshold

const SAMPLES: Record<string, string> = {
  json: '{"platform":"Free Utility Tools","free":true,"categories":["everyday","developer","productivity"],"count":144}',
  xml: '<platform name="Free Utility Tools"><feature>No Login</feature><feature>Browser-first</feature></platform>',
  yaml: "platform: Free Utility Tools\nprivacy: browser-first\nfeatures:\n  - no-login\n  - free\n  - accessible\n",
  html: '<div class="card"><h1>Free Utility Tools</h1><p>Everything you need.</p></div>',
  css: ".card{padding:16px;border-radius:12px;color:#0f172a;background:#fff}",
  js: "function greet(name){const msg='Hello '+name;return msg.toUpperCase();}",
  sql: "select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id,u.name order by orders desc;",
};

export function CodeFormatterTool({ mode = "json" }: { mode?: string }) {
  const [input, setInput] = useState(SAMPLES[mode] ?? "");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [indent, setIndent] = useState(2);
  const [sqlDialect, setSqlDialect] = useState("sql");
  const [autoFormatOnPaste, setAutoFormatOnPaste] = useState(false);
  const [busy, setBusy] = useState(false);

  const inputBytes = new Blob([input]).size;
  const isLargeInput = inputBytes > LARGE_INPUT_BYTES;

  const runFormat = async (minify = false, overrideInput?: string) => {
    const source = overrideInput ?? input;
    setError(null);
    setBusy(true);
    try {
      if (!source.trim()) {
        setOutput("");
        return;
      }
      if (mode === "json") {
        const parsed: unknown = JSON.parse(source);
        setOutput(minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent));
      } else if (mode === "xml") {
        const res = formatXml(source, " ".repeat(indent));
        if (res.error) setError(res.error);
        else setOutput(minify ? res.output.replace(/>\s+</g, "><") : res.output);
      } else if (mode === "yaml") {
        const yaml = await import("js-yaml");
        const parsed: unknown = yaml.load(source);
        setOutput(yaml.dump(parsed, { indent }));
      } else if (mode === "html" || mode === "css" || mode === "js") {
        if (mode === "css" && minify) {
          setOutput(minifyCss(source));
          return;
        }
        const mod = await import("js-beautify");
        const beautify = (mod.default ?? mod) as {
          html: (s: string, opts?: { indent_size?: number }) => string;
          css: (s: string, opts?: { indent_size?: number }) => string;
          js: (s: string, opts?: { indent_size?: number }) => string;
        };
        if (mode === "html") setOutput(beautify.html(source, { indent_size: indent }));
        else if (mode === "css") setOutput(beautify.css(source, { indent_size: indent }));
        else setOutput(beautify.js(source, { indent_size: indent }));
      } else if (mode === "sql") {
        const { format } = await import("sql-formatter");
        setOutput(
          format(source, {
            language: sqlDialect as "sql" | "postgresql" | "mysql" | "sqlite",
            tabWidth: indent,
          })
        );
      }
    } catch (err) {
      setError(
        mode === "json"
          ? formatJsonParseError(source, err)
          : err instanceof Error
            ? err.message
            : "Failed to parse or format input."
      );
      setOutput("");
    } finally {
      setBusy(false);
    }
  };

  const convertYamlToJson = async () => {
    setError(null);
    try {
      const yaml = await import("js-yaml");
      const parsed: unknown = yaml.load(input);
      setOutput(JSON.stringify(parsed, null, indent));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid YAML.");
    }
  };

  const convertJsonToYaml = async () => {
    setError(null);
    try {
      const parsed: unknown = JSON.parse(input);
      const yaml = await import("js-yaml");
      setOutput(yaml.dump(parsed, { indent }));
    } catch (err) {
      setError(formatJsonParseError(input, err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>
          100% in-browser · 0 bytes uploaded · No public share links or server history stored.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-[var(--fg)]" htmlFor="cf-indent">
            Indent:
          </label>
          <select
            id="cf-indent"
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="min-h-[38px]"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </div>
        {mode === "sql" && (
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-[var(--fg)]" htmlFor="cf-dialect">
              Dialect:
            </label>
            <select
              id="cf-dialect"
              value={sqlDialect}
              onChange={(e) => setSqlDialect(e.target.value)}
              className="min-h-[38px]"
            >
              <option value="sql">Standard SQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="mysql">MySQL</option>
              <option value="sqlite">SQLite</option>
            </select>
          </div>
        )}
        <button
          type="button"
          onClick={() => void runFormat(false)}
          disabled={busy}
          className="gk-btn-primary"
        >
          {busy ? "Formatting…" : `Format & Validate ${mode.toUpperCase()}`}
        </button>
        {(mode === "json" || mode === "xml" || mode === "css") && (
          <button
            type="button"
            onClick={() => void runFormat(true)}
            disabled={busy}
            className="gk-btn-secondary"
          >
            Minify
          </button>
        )}
        {mode === "yaml" && (
          <button
            type="button"
            onClick={() => void convertYamlToJson()}
            className="gk-btn-secondary"
          >
            YAML → JSON
          </button>
        )}
        {mode === "json" && (
          <button
            type="button"
            onClick={() => void convertJsonToYaml()}
            className="gk-btn-secondary"
          >
            JSON → YAML
          </button>
        )}
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg-muted)] cursor-pointer">
          <input
            type="checkbox"
            checked={autoFormatOnPaste}
            onChange={(e) => setAutoFormatOnPaste(e.target.checked)}
          />
          Auto-format on paste
        </label>
        <ResetButton
          onClick={() => {
            setInput("");
            setOutput("");
            setError(null);
          }}
        />
      </div>

      {isLargeInput && (
        <p
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950"
        >
          Large input detected ({formatBytes(inputBytes)}). Formatting runs synchronously in this
          tab and may pause briefly.
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="whitespace-pre-wrap rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900 font-mono"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="cf-in">
            Input ({mode.toUpperCase()})
          </label>
          <textarea
            id="cf-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPaste={(e) => {
              if (!autoFormatOnPaste) return;
              const pasted = e.clipboardData.getData("text");
              if (pasted && new Blob([pasted]).size <= LARGE_INPUT_BYTES) {
                e.preventDefault();
                setInput(pasted);
                void runFormat(false, pasted);
              }
            }}
            rows={12}
            className="w-full font-mono text-sm"
            placeholder={`Paste ${mode.toUpperCase()} here…`}
            spellCheck={false}
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cf-out">
            Output
          </label>
          <textarea
            id="cf-out"
            value={output}
            readOnly
            rows={12}
            className="w-full bg-[var(--surface-muted)] font-mono text-sm"
            placeholder="Formatted output will appear here…"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy output" />
        <DownloadButton
          disabled={!output}
          label="Download file"
          onClick={() => downloadTextFile(`formatted.${mode}`, output)}
        />
      </div>
    </div>
  );
}

export function EncoderDecoderTool({ mode = "base64" }: { mode?: string }) {
  const [input, setInput] = useState("Hello world! नमस्ते");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const encode = () => {
    setError(null);
    try {
      setOutput(mode === "base64" ? encodeBase64Utf8(input) : encodeURIComponent(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Encoding failed.");
    }
  };

  const decode = () => {
    setError(null);
    try {
      setOutput(mode === "base64" ? decodeBase64Utf8(input) : decodeURIComponent(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decoding failed. Check your input format.");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="gk-label" htmlFor="ed-in">
          Input Text
        </label>
        <textarea
          id="ed-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          className="w-full font-mono text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={encode} className="gk-btn-primary">
          Encode
        </button>
        <button type="button" onClick={decode} className="gk-btn-secondary">
          Decode
        </button>
        <ResetButton
          onClick={() => {
            setInput("");
            setOutput("");
            setError(null);
          }}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div>
        <label className="gk-label" htmlFor="ed-out">
          Output
        </label>
        <textarea
          id="ed-out"
          value={output}
          readOnly
          rows={6}
          className="w-full bg-[var(--surface-muted)] font-mono text-sm"
        />
      </div>
      <CopyButton text={output} />
    </div>
  );
}

export function MarkdownEditorTool() {
  const [md, setMd] = useState(
    "# Welcome to Free Utility Tools\n\nWrite **Markdown** with live *sanitized* preview.\n\n- Privacy-first\n- No signup required\n- Works locally\n\n```js\nconsole.log('Hello world');\n```\n"
  );
  const [html, setHtml] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const [{ marked }, DOMPurifyMod] = await Promise.all([import("marked"), import("dompurify")]);
      const raw = await marked.parse(md);
      const DOMPurify = DOMPurifyMod.default ?? DOMPurifyMod;
      const safe = DOMPurify.sanitize(String(raw));
      if (active) setHtml(safe);
    })();
    return () => {
      active = false;
    };
  }, [md]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2 min-w-0">
        <div className="min-w-0">
          <label className="gk-label" htmlFor="md-in">
            Markdown Source
          </label>
          <textarea
            id="md-in"
            value={md}
            onChange={(e) => setMd(e.target.value)}
            rows={14}
            className="w-full font-mono text-sm"
          />
        </div>
        <div className="min-w-0">
          <p className="gk-label">Sanitized Preview</p>
          <div
            className="min-h-[310px] max-w-full overflow-x-auto break-words rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm leading-relaxed space-y-2 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:text-slate-100 [&_code]:font-mono [&_a]:text-[var(--accent)] [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={md} label="Copy Markdown" />
        <CopyButton text={html} label="Copy HTML" />
        <DownloadButton
          label="Download .md"
          onClick={() => downloadTextFile("document.md", md, "text/markdown")}
        />
      </div>
    </div>
  );
}

export function CsvJsonTool({ direction = "csv-to-json" }: { direction?: string }) {
  const isCsvToJson = direction === "csv-to-json";
  const [input, setInput] = useState(
    isCsvToJson
      ? "name,role,city\nAsha,Teacher,Pune\nRohan,Developer,Bengaluru"
      : '[\n  {"name":"Asha","role":"Teacher","city":"Pune"},\n  {"name":"Rohan","role":"Developer","city":"Bengaluru"}\n]'
  );
  const [delimiter, setDelimiter] = useState(",");
  const [output, setOutput] = useState("");
  const [meta, setMeta] = useState("");
  const [error, setError] = useState<string | null>(null);

  const convert = () => {
    setError(null);
    if (isCsvToJson) {
      const res = csvToJson(input, delimiter);
      if (res.error) setError(res.error);
      else {
        setOutput(res.json);
        setMeta(`Converted ${res.rowCount} row(s) to JSON.`);
      }
    } else {
      const res = jsonToCsv(input, delimiter);
      if (res.error) setError(res.error);
      else {
        setOutput(res.csv);
        setMeta(`Converted ${res.rowCount} record(s) to CSV.`);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold" htmlFor="cj-delim">
            Delimiter:
          </label>
          <select
            id="cj-delim"
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value)}
            className="min-h-[38px]"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value={"\t"}>Tab</option>
          </select>
        </div>
        <button type="button" onClick={convert} className="gk-btn-primary">
          {isCsvToJson ? "Convert CSV → JSON" : "Convert JSON → CSV"}
        </button>
        <ResetButton
          onClick={() => {
            setInput("");
            setOutput("");
            setMeta("");
            setError(null);
          }}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {meta && <p className="text-xs font-semibold text-emerald-800">{meta}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="cj-in">
            {isCsvToJson ? "CSV Input" : "JSON Input"}
          </label>
          <textarea
            id="cj-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            className="w-full font-mono text-sm"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="cj-out">
            {isCsvToJson ? "JSON Output" : "CSV Output"}
          </label>
          <textarea
            id="cj-out"
            value={output}
            readOnly
            rows={10}
            className="w-full bg-[var(--surface-muted)] font-mono text-sm"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} />
        <DownloadButton
          disabled={!output}
          label={isCsvToJson ? "Download .json" : "Download .csv"}
          onClick={() =>
            downloadTextFile(
              isCsvToJson ? "data.json" : "data.csv",
              output,
              isCsvToJson ? "application/json" : "text/csv"
            )
          }
        />
      </div>
    </div>
  );
}

export function TextDiffTool() {
  const [left, setLeft] = useState("These tools are fast.\nNo signup needed.\nVersion 1.0");
  const [right, setRight] = useState(
    "These tools are fast and private.\nNo signup needed.\nVersion 1.1"
  );
  const [parts, setParts] = useState<Array<{ value: string; added?: boolean; removed?: boolean }>>(
    []
  );

  const compare = async () => {
    const { diffLines } = await import("diff");
    setParts(diffLines(left, right));
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="diff-a">
            Original Text
          </label>
          <textarea
            id="diff-a"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            rows={9}
            className="w-full font-mono text-sm"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="diff-b">
            Modified Text
          </label>
          <textarea
            id="diff-b"
            value={right}
            onChange={(e) => setRight(e.target.value)}
            rows={9}
            className="w-full font-mono text-sm"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={compare} className="gk-btn-primary">
          Compare Texts
        </button>
        <ResetButton
          onClick={() => {
            setLeft("");
            setRight("");
            setParts([]);
          }}
        />
      </div>
      {parts.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-white font-mono text-xs sm:text-sm p-3 space-y-0.5">
          {parts.map((part, i) => (
            <pre
              key={i}
              className={`whitespace-pre-wrap px-2 py-0.5 rounded ${
                part.added
                  ? "bg-emerald-100 text-emerald-950"
                  : part.removed
                    ? "bg-red-100 text-red-950 line-through"
                    : "text-[var(--fg-muted)]"
              }`}
            >
              {(part.added ? "+ " : part.removed ? "− " : "  ") + part.value.replace(/\n$/, "")}
            </pre>
          ))}
        </div>
      )}
    </div>
  );
}
