import { describe, expect, it } from "vitest";
import {
  csvToJson,
  decodeBase64Utf8,
  decodeJwtUnverified,
  encodeBase64Utf8,
  explainCron,
  formatXml,
  generateSecurePassword,
  generateUuidV4,
  hexToRgb,
  hslToRgb,
  jsonToCsv,
  rgbToHex,
  rgbToHsl,
} from "@/lib/engines/developer";

describe("Developer utilities engine", () => {
  it("handles UTF-8 Base64 round-trip including emoji and Devanagari", () => {
    const samples = [
      "",
      "Hello Free Utility Tools!",
      "नमस्ते दुनिया 123",
      "Line1\nLine2\t<script>alert(1)</script> 🚀",
    ];
    for (const s of samples) {
      expect(decodeBase64Utf8(encodeBase64Utf8(s))).toBe(s);
    }
    expect(() => decodeBase64Utf8("!!!invalid-base64!!!")).toThrow();
  });

  it("decodes JWT header/payload safely and rejects malformed tokens", () => {
    const valid =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJUZXN0IFVzZXIifQ.fake-sig";
    const res = decodeJwtUnverified(valid);
    expect(res.error).toBeNull();
    expect(res.header?.alg).toBe("HS256");
    expect(res.payload?.sub).toBe("12345");
    expect(res.signature).toBe("fake-sig");

    expect(decodeJwtUnverified("only.two").error).not.toBeNull();
    expect(decodeJwtUnverified("a.b.c").error).not.toBeNull();
    expect(decodeJwtUnverified("").error).not.toBeNull();
  });

  it("generates UUID v4 and cryptographically secure passwords obeying constraints", () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateUuidV4()));
    expect(ids.size).toBe(50);
    for (const id of ids) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }

    const pw = generateSecurePassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeSimilar: true,
    });
    expect(pw.error).toBeNull();
    expect(pw.password).toHaveLength(24);
    expect(pw.password).not.toMatch(/[IOilo01]/);
    expect(pw.password).toMatch(/[A-Z]/);
    expect(pw.password).toMatch(/[a-z]/);
    expect(pw.password).toMatch(/[0-9]/);
    expect(pw.entropyBits).toBeGreaterThan(100);

    expect(
      generateSecurePassword({
        length: 12,
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
      }).error
    ).not.toBeNull();
  });

  it("converts colors across HEX / RGB / HSL with round-trip accuracy", () => {
    expect(hexToRgb("#0F4C81")).toEqual({ r: 15, g: 76, b: 129 });
    expect(hexToRgb("fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("not-hex")).toBeNull();
    expect(rgbToHex(15, 76, 129)).toBe("#0F4C81");
    expect(rgbToHex(300, -10, 128)).toBe("#FF0080"); // clamped

    const hsl = rgbToHsl(255, 0, 0);
    expect(hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(hslToRgb(hsl.h, hsl.s, hsl.l)).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("round-trips CSV <-> JSON with quoted commas, newlines, and invalid JSON", () => {
    const csv = 'name,note\nAsha,"hello, world"\nRohan,"line1""quote"';
    const jsonRes = csvToJson(csv);
    expect(jsonRes.rowCount).toBe(2);
    const parsed = JSON.parse(jsonRes.json) as Array<{ name: string; note: string }>;
    expect(parsed[0]?.note).toBe("hello, world");
    expect(parsed[1]?.note).toBe('line1"quote');

    const back = jsonToCsv(jsonRes.json);
    expect(back.error).toBeNull();
    expect(back.csv).toContain('"hello, world"');

    expect(jsonToCsv("{broken json").error).not.toBeNull();
    expect(jsonToCsv("[1,2,3]").error).not.toBeNull();
    expect(jsonToCsv("[]").rowCount).toBe(0);
  });

  it("explains cron expressions and formats XML", () => {
    expect(explainCron("0 9 * * 1").valid).toBe(true);
    expect(explainCron("0 9 * * 1").summary).toContain("Monday");
    expect(explainCron("*/15 * * * *").summary).toContain("every 15");
    expect(explainCron("0 */2 1 6 *").summary).toContain("every 2 hours");
    expect(explainCron("* *").valid).toBe(false);

    expect(hexToRgb("#000")).toEqual({ r: 0, g: 0, b: 0 });
    expect(rgbToHsl(0, 255, 0)).toEqual({ h: 120, s: 100, l: 50 });
    expect(rgbToHsl(0, 0, 255)).toEqual({ h: 240, s: 100, l: 50 });
    expect(rgbToHsl(128, 128, 128).s).toBe(0);
    expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
    expect(hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 });
    expect(hslToRgb(60, 100, 50)).toEqual({ r: 255, g: 255, b: 0 });
    expect(hslToRgb(180, 100, 50)).toEqual({ r: 0, g: 255, b: 255 });
    expect(hslToRgb(300, 100, 50)).toEqual({ r: 255, g: 0, b: 255 });

    const xml = formatXml('<?xml version="1.0"?><root><a>1</a><b>2</b><c/></root>');
    expect(xml.error).toBeNull();
    expect(xml.output).toContain("\n  <a>1</a>");
    expect(formatXml("").output).toBe("");
    expect(formatXml("<root><a>1</root>").error).toContain("Mismatched closing tag");
    expect(formatXml("<root><a>1</a>").error).toContain("Unclosed XML tag");
    expect(formatXml("<!-- unclosed").error).toContain("Unclosed XML comment");
    expect(formatXml("<root><!-- ok --><![CDATA[x>y]]></root>").error).toBeNull();
  });
});
