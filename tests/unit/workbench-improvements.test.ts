import { describe, expect, it } from "vitest";
import { localTodayISO, offsetLocalISO } from "@/lib/utils/format";
import { crc32, createZipBytes } from "@/lib/utils/zip";
import { formatJsonParseError, minifyCss } from "@/lib/engines/developer";
import { formatIsoDateByPreference } from "@/lib/utils/usePreferences";

describe("local date helpers (IST midnight safety)", () => {
  it("formats local calendar date without UTC off-by-one shift", () => {
    const dt = new Date(2026, 11, 20, 0, 30, 0); // 00:30 local time
    expect(localTodayISO(dt)).toBe("2026-12-20");
    expect(offsetLocalISO(15, dt)).toBe("2027-01-04");
    expect(offsetLocalISO(-1, dt)).toBe("2026-12-19");
  });

  it("formats ISO dates according to user preference", () => {
    expect(formatIsoDateByPreference("2026-12-20", "DD/MM/YYYY")).toBe("20/12/2026");
    expect(formatIsoDateByPreference("2026-12-20", "MM/DD/YYYY")).toBe("12/20/2026");
    expect(formatIsoDateByPreference("2026-12-20", "YYYY-MM-DD")).toBe("2026-12-20");
    expect(formatIsoDateByPreference("invalid", "DD/MM/YYYY")).toBe("invalid");
  });
});

describe("zero-dependency ZIP builder", () => {
  it("computes standard IEEE CRC-32 and writes valid ZIP headers/EOCD", () => {
    const hello = new TextEncoder().encode("123456789");
    expect(crc32(hello)).toBe(0xcbf43926);

    const zip = createZipBytes([
      { name: "page-01.pdf", data: new TextEncoder().encode("%PDF-1.4\n") },
      { name: "page-02.pdf", data: new TextEncoder().encode("%PDF-1.4\n%%EOF") },
    ]);
    const view = new DataView(zip.buffer);
    // Local file header magic PK\x03\x04
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    // EOCD magic PK\x05\x06 at tail (22 bytes before end)
    expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    // Entry count in EOCD = 2
    expect(view.getUint16(zip.length - 12, true)).toBe(2);
    expect(view.getUint16(zip.length - 14, true)).toBe(2);
  });
});

describe("developer formatter enhancements", () => {
  it("maps JSON parse errors to line/column with offending excerpt", () => {
    const bad = '{\n  "a": 1,\n  "b": invalid\n}';
    const formatted = formatJsonParseError(
      bad,
      new SyntaxError("Unexpected token 'i' in JSON at position 19")
    );
    expect(formatted).toMatch(/Line 3, Column 8/i);
    expect(formatted).toContain('"b": invalid');

    const ffStyle = formatJsonParseError(
      bad,
      new SyntaxError("JSON.parse: unexpected character at line 3 column 8 of the JSON data")
    );
    expect(ffStyle).toContain("Line 3");
    expect(ffStyle).toContain('"b": invalid');

    expect(formatJsonParseError(bad, "unknown")).toBe("Invalid JSON syntax.");
  });

  it("minifies CSS linearly while preserving quoted strings and stripping comments", () => {
    const css = `
      /* Card comment */
      .card {
        color: #0f172a;
        content: "keep   spaces /* inside */";
        padding: 12px 16px;
      }
    `;
    const out = minifyCss(css);
    expect(out).toBe('.card{color:#0f172a;content:"keep   spaces /* inside */";padding:12px 16px}');
    expect(minifyCss("a { color: red; /* unclosed")).toBe("a{color:red;");
  });
});
