"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  analyzeText,
  convertTextCase,
  removeDuplicateLines,
  stripHtmlTags,
} from "@/lib/engines/text-lifestyle";
import { consumeHandoffText, setHandoffText } from "@/lib/utils/handoff";
import { CopyButton, ResetButton, ResultStat } from "@/components/tools/ActionButtons";

export function TextCounterTool() {
  const [text, setText] = useState(
    "Paste or type your text here to count words, characters, sentences, and reading time instantly."
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const incoming = consumeHandoffText();
      if (incoming !== null) setText(incoming);
    });
    return () => {
      active = false;
    };
  }, []);
  const stats = useMemo(() => analyzeText(text), [text]);

  return (
    <div className="space-y-5">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Type or paste text…"
        className="w-full text-base"
        aria-label="Text to analyze"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ResultStat label="Words" value={String(stats.wordCount)} highlight />
        <ResultStat
          label="Characters"
          value={String(stats.charsWithSpaces)}
          sub={`${stats.charsNoSpaces} without spaces`}
        />
        <ResultStat
          label="Sentences"
          value={String(stats.sentenceCount)}
          sub={`${stats.paragraphCount} paragraphs`}
        />
        <ResultStat
          label="Reading Time"
          value={`${stats.readingMinutes} min`}
          sub={`Speaking: ${stats.speakingMinutes} min`}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label="Copy text" />
        <ResetButton onClick={() => setText("")} label="Clear" />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--fg-subtle)]">
        <span className="font-semibold">Continue with this text:</span>
        <Link
          href="/tools/text-cleanup"
          onClick={() => setHandoffText(text)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Clean up text <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
        <Link
          href="/tools/text-case-converter"
          onClick={() => setHandoffText(text)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Convert case <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function TextTransformTool({ mode = "case" }: { mode?: string }) {
  const [input, setInput] = useState(
    mode === "dedupe"
      ? "apple\nbanana\nApple\norange\nbanana\ngrape"
      : "  Hello   world!!   Welcome to   Free Utility Tools.\n\n\nClean   formatting makes life easier.  "
  );
  const [output, setOutput] = useState("");
  const [note, setNote] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const incoming = consumeHandoffText();
      if (incoming !== null) setInput(incoming);
    });
    return () => {
      active = false;
    };
  }, []);

  const applyCase = (c: string) => {
    setOutput(convertTextCase(input, c));
    setNote(`Converted to ${c} case.`);
  };

  const applyDedupe = () => {
    const res = removeDuplicateLines(input, caseSensitive, true);
    setOutput(res.output);
    setNote(`Removed ${res.removedCount} duplicate line(s).`);
  };

  const applyCleanup = (kind: string) => {
    let out = input;
    if (kind === "spaces") out = out.replace(/[ \t]{2,}/g, " ").trim();
    else if (kind === "blanks")
      out = out
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .join("\n");
    else if (kind === "breaks")
      out = out
        .replace(/\s*\r?\n\s*/g, " ")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
    else if (kind === "trim")
      out = out
        .split(/\r?\n/)
        .map((l) => l.trim())
        .join("\n");
    else if (kind === "html") out = stripHtmlTags(out);
    setOutput(out);
    setNote("Applied cleanup.");
  };

  const applyFormat = (kind: string) => {
    const lines = input.split(/\r?\n/);
    let out = input;
    if (kind === "sort-az") out = [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
    else if (kind === "sort-za") out = [...lines].sort((a, b) => b.localeCompare(a)).join("\n");
    else if (kind === "number") out = lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
    else if (kind === "bullets") out = lines.map((l) => `• ${l}`).join("\n");
    else if (kind === "reverse") out = [...lines].reverse().join("\n");
    setOutput(out);
    setNote("Formatted lines.");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="gk-label" htmlFor="tt-in">
            Input Text
          </label>
          <textarea
            id="tt-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            className="w-full font-mono text-sm"
          />
        </div>
        <div>
          <label className="gk-label" htmlFor="tt-out">
            Result
          </label>
          <textarea
            id="tt-out"
            readOnly
            value={output}
            rows={8}
            className="w-full bg-[var(--surface-muted)] font-mono text-sm"
          />
        </div>
      </div>

      {mode === "case" && (
        <div className="flex flex-wrap gap-2">
          {[
            ["upper", "UPPERCASE"],
            ["lower", "lowercase"],
            ["title", "Title Case"],
            ["sentence", "Sentence case"],
            ["camel", "camelCase"],
            ["pascal", "PascalCase"],
            ["snake", "snake_case"],
            ["kebab", "kebab-case"],
            ["toggle", "tOGGLE cASE"],
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => applyCase(k!)}
              className="gk-btn-secondary text-sm"
            >
              {lbl}
            </button>
          ))}
        </div>
      )}

      {mode === "dedupe" && (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
            />
            Case sensitive
          </label>
          <button type="button" onClick={applyDedupe} className="gk-btn-primary">
            Remove Duplicates
          </button>
        </div>
      )}

      {mode === "cleanup" && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyCleanup("spaces")}
            className="gk-btn-secondary text-sm"
          >
            Collapse Extra Spaces
          </button>
          <button
            type="button"
            onClick={() => applyCleanup("blanks")}
            className="gk-btn-secondary text-sm"
          >
            Remove Blank Lines
          </button>
          <button
            type="button"
            onClick={() => applyCleanup("breaks")}
            className="gk-btn-secondary text-sm"
          >
            Remove Line Breaks
          </button>
          <button
            type="button"
            onClick={() => applyCleanup("trim")}
            className="gk-btn-secondary text-sm"
          >
            Trim Each Line
          </button>
          <button
            type="button"
            onClick={() => applyCleanup("html")}
            className="gk-btn-secondary text-sm"
          >
            Strip HTML Tags
          </button>
        </div>
      )}

      {mode === "format" && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyFormat("sort-az")}
            className="gk-btn-secondary text-sm"
          >
            Sort A → Z
          </button>
          <button
            type="button"
            onClick={() => applyFormat("sort-za")}
            className="gk-btn-secondary text-sm"
          >
            Sort Z → A
          </button>
          <button
            type="button"
            onClick={() => applyFormat("number")}
            className="gk-btn-secondary text-sm"
          >
            Number Lines
          </button>
          <button
            type="button"
            onClick={() => applyFormat("bullets")}
            className="gk-btn-secondary text-sm"
          >
            Add Bullets
          </button>
          <button
            type="button"
            onClick={() => applyFormat("reverse")}
            className="gk-btn-secondary text-sm"
          >
            Reverse Lines
          </button>
        </div>
      )}

      {note && <p className="text-xs font-semibold text-emerald-800">{note}</p>}
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy result" />
        <ResetButton
          onClick={() => {
            setInput("");
            setOutput("");
            setNote("");
          }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--fg-subtle)]">
        <span className="font-semibold">Continue with this text:</span>
        <Link
          href="/tools/word-counter"
          onClick={() => setHandoffText(output || input)}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Word Counter <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
        {mode !== "cleanup" && (
          <Link
            href="/tools/text-cleanup"
            onClick={() => setHandoffText(output || input)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-white px-3 py-1 font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Text Cleanup <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
