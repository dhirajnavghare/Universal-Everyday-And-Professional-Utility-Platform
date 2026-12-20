export function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(base64: string): string {
  const normalized = base64.replace(/\s+/g, "");
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

export function decodeJwtUnverified(token: string): {
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  signature: string;
  error: string | null;
} {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return {
      header: null,
      payload: null,
      signature: "",
      error: "A JWT must have 3 dot-separated parts (header.payload.signature).",
    };
  }
  const b64url = (s: string) => {
    const padded = s
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(s.length / 4) * 4, "=");
    return decodeBase64Utf8(padded);
  };
  try {
    const header = JSON.parse(b64url(parts[0] ?? "")) as Record<string, unknown>;
    const payload = JSON.parse(b64url(parts[1] ?? "")) as Record<string, unknown>;
    return { header, payload, signature: parts[2] ?? "", error: null };
  } catch (err) {
    return {
      header: null,
      payload: null,
      signature: parts[2] ?? "",
      error:
        err instanceof Error ? `Invalid JWT encoding: ${err.message}` : "Failed to decode JWT.",
    };
  }
}

export function generateSecurePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar?: boolean;
}): { password: string; entropyBits: number; error: string | null } {
  const len = Math.max(4, Math.min(128, Math.trunc(options.length)));
  let upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let lower = "abcdefghijklmnopqrstuvwxyz";
  let nums = "0123456789";
  const syms = "!@#$%^&*()-_=+[]{};:,.<>?";

  if (options.excludeSimilar) {
    upper = upper.replace(/[IO]/g, "");
    lower = lower.replace(/[ilo]/g, "");
    nums = nums.replace(/[01]/g, "");
  }

  const pools: string[] = [];
  if (options.uppercase) pools.push(upper);
  if (options.lowercase) pools.push(lower);
  if (options.numbers) pools.push(nums);
  if (options.symbols) pools.push(syms);

  if (pools.length === 0) {
    return { password: "", entropyBits: 0, error: "Select at least one character set." };
  }

  const charset = pools.join("");
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") {
    return {
      password: "",
      entropyBits: 0,
      error: "Cryptographically secure randomness is unavailable in this environment.",
    };
  }

  const randomIndex = (max: number): number => {
    // Rejection sampling to avoid modulo bias
    const limit = Math.floor(0xffffffff / max) * max;
    const buf = new Uint32Array(1);
    let val = 0;
    do {
      cryptoObj.getRandomValues(buf);
      val = buf[0] ?? 0;
    } while (val >= limit);
    return val % max;
  };

  const chars: string[] = [];
  // Ensure at least one char from each selected pool when length permits
  for (const pool of pools) {
    if (chars.length < len) {
      chars.push(pool[randomIndex(pool.length)] ?? "");
    }
  }
  while (chars.length < len) {
    chars.push(charset[randomIndex(charset.length)] ?? "");
  }
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }

  const entropyBits = Math.round(len * Math.log2(charset.length));
  return { password: chars.join(""), entropyBits, error: null };
}

export function generateUuidV4(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = hex.trim().replace(/^#/, "");
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(hn) * 255),
    b: Math.round(hue2rgb(hn - 1 / 3) * 255),
  };
}

export function parseCsv(csv: string, delimiter = ","): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i] ?? "";
    const next = csv[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export function csvToJson(
  csv: string,
  delimiter = ","
): { json: string; rowCount: number; error: string | null } {
  const rows = parseCsv(csv.trim(), delimiter);
  if (rows.length === 0) return { json: "[]", rowCount: 0, error: null };
  const headers = (rows[0] ?? []).map((h, i) => h.trim() || `column_${i + 1}`);
  const objects = rows.slice(1).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = r[i] ?? "";
    });
    return obj;
  });
  return { json: JSON.stringify(objects, null, 2), rowCount: objects.length, error: null };
}

export function jsonToCsv(
  jsonInput: string,
  delimiter = ","
): { csv: string; rowCount: number; error: string | null } {
  try {
    const parsed: unknown = JSON.parse(jsonInput);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    if (arr.length === 0) return { csv: "", rowCount: 0, error: null };
    const headers: string[] = [];
    for (const item of arr) {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        for (const k of Object.keys(item)) {
          if (!headers.includes(k)) headers.push(k);
        }
      }
    }
    if (headers.length === 0) {
      return { csv: "", rowCount: 0, error: "JSON must be an object or array of objects." };
    }
    const escape = (v: unknown) => {
      const s =
        v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
      return s.includes(delimiter) || s.includes('"') || s.includes("\n")
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const lines = [headers.map(escape).join(delimiter)];
    for (const item of arr) {
      const rec = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
      lines.push(headers.map((h) => escape(rec[h])).join(delimiter));
    }
    return { csv: lines.join("\n"), rowCount: arr.length, error: null };
  } catch (err) {
    return { csv: "", rowCount: 0, error: err instanceof Error ? err.message : "Invalid JSON." };
  }
}

export function explainCron(expr: string): { summary: string; valid: boolean; parts: string[] } {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    return {
      summary: "Expected 5 fields: minute hour day-of-month month day-of-week.",
      valid: false,
      parts,
    };
  }
  const [min, hr, dom, mon, dow] = parts as [string, string, string, string, string];
  const describeField = (val: string, unit: string, labels?: string[]) => {
    if (val === "*") return `every ${unit}`;
    if (val.startsWith("*/")) return `every ${val.slice(2)} ${unit}s`;
    if (labels && /^\d+$/.test(val)) {
      const idx = Number(val);
      if (labels[idx]) return labels[idx];
    }
    return `${unit} ${val}`;
  };
  const dowNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monNames = [
    "",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const minText =
    min === "*"
      ? "every minute"
      : min.startsWith("*/")
        ? `every ${min.slice(2)} minutes`
        : `minute ${min}`;
  const hrText =
    hr === "*" ? "every hour" : hr.startsWith("*/") ? `every ${hr.slice(2)} hours` : `hour ${hr}`;
  const sentence = `Runs ${minText} past ${hrText}, on ${describeField(dom, "day")}, in ${describeField(mon, "month", monNames)}, on ${dow === "*" ? "every weekday" : describeField(dow, "weekday", dowNames)}.`;
  return { summary: sentence, valid: true, parts };
}

function validateXmlStructure(xml: string): string | null {
  const stack: string[] = [];
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf("<", i);
    if (lt === -1) break;

    if (xml.startsWith("<!--", lt)) {
      const end = xml.indexOf("-->", lt + 4);
      if (end === -1) return "Unclosed XML comment.";
      i = end + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", lt)) {
      const end = xml.indexOf("]]>", lt + 9);
      if (end === -1) return "Unclosed CDATA section.";
      i = end + 3;
      continue;
    }
    if (xml.startsWith("<?", lt)) {
      const end = xml.indexOf("?>", lt + 2);
      if (end === -1) return "Unclosed processing instruction.";
      i = end + 2;
      continue;
    }
    if (xml.startsWith("<!", lt)) {
      const end = xml.indexOf(">", lt + 2);
      if (end === -1) return "Unclosed XML declaration.";
      i = end + 1;
      continue;
    }

    const gt = xml.indexOf(">", lt + 1);
    if (gt === -1) return "Unclosed XML tag.";
    const token = xml.slice(lt + 1, gt).trim();
    if (!token) return "Empty XML tag.";

    if (token.startsWith("/")) {
      const closeName = token.slice(1).trim();
      const openName = stack.pop();
      if (!openName || openName !== closeName) {
        return `Mismatched closing tag </${closeName}>${openName ? ` (expected </${openName}>)` : ""}.`;
      }
    } else if (!token.endsWith("/")) {
      const nameMatch = token.match(/^([^\s/>]+)/);
      if (!nameMatch?.[1]) return "Invalid XML tag name.";
      stack.push(nameMatch[1]);
    }
    i = gt + 1;
  }

  if (stack.length > 0) {
    return `Unclosed XML tag <${stack[stack.length - 1]}>.`;
  }
  return null;
}

export function formatXml(xml: string, indent = "  "): { output: string; error: string | null } {
  const trimmed = xml.trim();
  if (!trimmed) return { output: "", error: null };
  // Pure JS well-formedness check (avoids DOMParser HTML-reinterpretation sinks)
  const validationError = validateXmlStructure(trimmed);
  if (validationError) {
    return { output: "", error: validationError };
  }
  let formatted = "";
  const reg = /(>)(<)(\/*)/g;
  const normalized = trimmed.replace(reg, "$1\n$2$3");
  let pad = 0;
  for (const line of normalized.split("\n")) {
    const l = line.trim();
    if (!l) continue;
    let indentDelta = 0;
    if (/^<\//.test(l)) {
      pad = Math.max(0, pad - 1);
    } else if (/^<[^!?][^>]*[^/]>$/.test(l) && !/<\/[^>]+>$/.test(l)) {
      indentDelta = 1;
    }
    formatted += `${indent.repeat(pad)}${l}\n`;
    pad += indentDelta;
  }
  return { output: formatted.trim(), error: null };
}

export const HTTP_STATUS_CODES: Array<{
  code: number;
  title: string;
  category: string;
  description: string;
}> = [
  {
    code: 100,
    title: "Continue",
    category: "1xx Informational",
    description: "Server received request headers; client should proceed to send the body.",
  },
  {
    code: 101,
    title: "Switching Protocols",
    category: "1xx Informational",
    description: "Server is switching protocols as requested (e.g., to WebSockets).",
  },
  { code: 200, title: "OK", category: "2xx Success", description: "The request succeeded." },
  {
    code: 201,
    title: "Created",
    category: "2xx Success",
    description: "The request succeeded and a new resource was created.",
  },
  {
    code: 202,
    title: "Accepted",
    category: "2xx Success",
    description: "The request has been received for async processing.",
  },
  {
    code: 204,
    title: "No Content",
    category: "2xx Success",
    description: "Succeeded, with no response body returned.",
  },
  {
    code: 206,
    title: "Partial Content",
    category: "2xx Success",
    description: "Delivering only part of the resource due to a Range header.",
  },
  {
    code: 301,
    title: "Moved Permanently",
    category: "3xx Redirection",
    description: "Resource has permanently moved to a new URL.",
  },
  {
    code: 302,
    title: "Found",
    category: "3xx Redirection",
    description: "Resource is temporarily located at a different URL.",
  },
  {
    code: 304,
    title: "Not Modified",
    category: "3xx Redirection",
    description: "Cached version is still valid; no body sent.",
  },
  {
    code: 307,
    title: "Temporary Redirect",
    category: "3xx Redirection",
    description: "Temporary redirect preserving the HTTP method.",
  },
  {
    code: 308,
    title: "Permanent Redirect",
    category: "3xx Redirection",
    description: "Permanent redirect preserving the HTTP method.",
  },
  {
    code: 400,
    title: "Bad Request",
    category: "4xx Client Error",
    description: "Server cannot process request due to invalid syntax or input.",
  },
  {
    code: 401,
    title: "Unauthorized",
    category: "4xx Client Error",
    description: "Authentication is required and has failed or not been provided.",
  },
  {
    code: 403,
    title: "Forbidden",
    category: "4xx Client Error",
    description: "Server understands request but refuses to authorize it.",
  },
  {
    code: 404,
    title: "Not Found",
    category: "4xx Client Error",
    description: "Requested resource could not be found.",
  },
  {
    code: 405,
    title: "Method Not Allowed",
    category: "4xx Client Error",
    description: "HTTP method is not supported for this endpoint.",
  },
  {
    code: 408,
    title: "Request Timeout",
    category: "4xx Client Error",
    description: "Server timed out waiting for the request.",
  },
  {
    code: 409,
    title: "Conflict",
    category: "4xx Client Error",
    description: "Request conflicts with current state of the resource.",
  },
  {
    code: 413,
    title: "Payload Too Large",
    category: "4xx Client Error",
    description: "Request body exceeds server limits.",
  },
  {
    code: 415,
    title: "Unsupported Media Type",
    category: "4xx Client Error",
    description: "Media format of request data is not supported.",
  },
  {
    code: 422,
    title: "Unprocessable Content",
    category: "4xx Client Error",
    description: "Syntax is valid but semantic validation failed.",
  },
  {
    code: 429,
    title: "Too Many Requests",
    category: "4xx Client Error",
    description: "Rate limit exceeded by client.",
  },
  {
    code: 500,
    title: "Internal Server Error",
    category: "5xx Server Error",
    description: "Unexpected condition prevented the server from fulfilling the request.",
  },
  {
    code: 502,
    title: "Bad Gateway",
    category: "5xx Server Error",
    description: "Upstream server returned an invalid response.",
  },
  {
    code: 503,
    title: "Service Unavailable",
    category: "5xx Server Error",
    description: "Server is temporarily overloaded or under maintenance.",
  },
  {
    code: 504,
    title: "Gateway Timeout",
    category: "5xx Server Error",
    description: "Upstream server did not respond in time.",
  },
];

export const MIME_TYPES: Array<{
  extension: string;
  mime: string;
  category: string;
  note: string;
}> = [
  { extension: ".html", mime: "text/html", category: "Web", note: "HTML document" },
  { extension: ".css", mime: "text/css", category: "Web", note: "Cascading Style Sheets" },
  { extension: ".js / .mjs", mime: "text/javascript", category: "Web", note: "JavaScript source" },
  { extension: ".json", mime: "application/json", category: "Data", note: "JSON structured data" },
  { extension: ".xml", mime: "application/xml", category: "Data", note: "XML document" },
  {
    extension: ".yaml / .yml",
    mime: "application/yaml",
    category: "Data",
    note: "YAML configuration",
  },
  { extension: ".csv", mime: "text/csv", category: "Data", note: "Comma-separated values" },
  { extension: ".txt", mime: "text/plain", category: "Text", note: "Plain text file" },
  { extension: ".md", mime: "text/markdown", category: "Text", note: "Markdown document" },
  {
    extension: ".pdf",
    mime: "application/pdf",
    category: "Document",
    note: "Portable Document Format",
  },
  {
    extension: ".doc",
    mime: "application/msword",
    category: "Document",
    note: "Legacy Word document",
  },
  {
    extension: ".docx",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    category: "Document",
    note: "Word document",
  },
  {
    extension: ".xlsx",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    category: "Document",
    note: "Excel workbook",
  },
  {
    extension: ".pptx",
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    category: "Document",
    note: "PowerPoint deck",
  },
  { extension: ".png", mime: "image/png", category: "Image", note: "Lossless raster image" },
  { extension: ".jpg / .jpeg", mime: "image/jpeg", category: "Image", note: "Lossy photo image" },
  { extension: ".webp", mime: "image/webp", category: "Image", note: "Modern web image" },
  { extension: ".svg", mime: "image/svg+xml", category: "Image", note: "Scalable vector graphics" },
  { extension: ".gif", mime: "image/gif", category: "Image", note: "GIF raster/animated image" },
  { extension: ".ico", mime: "image/x-icon", category: "Image", note: "Favicon icon" },
  { extension: ".mp3", mime: "audio/mpeg", category: "Audio", note: "MP3 audio" },
  { extension: ".wav", mime: "audio/wav", category: "Audio", note: "Waveform audio" },
  { extension: ".mp4", mime: "video/mp4", category: "Video", note: "MPEG-4 video" },
  { extension: ".webm", mime: "video/webm", category: "Video", note: "WebM video" },
  { extension: ".zip", mime: "application/zip", category: "Archive", note: "ZIP archive" },
  { extension: ".gz", mime: "application/gzip", category: "Archive", note: "Gzip archive" },
  { extension: ".woff2", mime: "font/woff2", category: "Font", note: "Web Open Font Format 2" },
  { extension: ".wasm", mime: "application/wasm", category: "Binary", note: "WebAssembly binary" },
];

export const GIT_COMMANDS: Array<{ group: string; command: string; description: string }> = [
  {
    group: "Setup & Config",
    command: 'git config --global user.name "Your Name"',
    description: "Set your commit author name.",
  },
  {
    group: "Setup & Config",
    command: 'git config --global user.email "you@example.com"',
    description: "Set your commit author email.",
  },
  {
    group: "Start & Clone",
    command: "git init -b main",
    description: "Initialize a new repository with main branch.",
  },
  {
    group: "Start & Clone",
    command: "git clone <repo-url>",
    description: "Clone a remote repository locally.",
  },
  {
    group: "Daily Workflow",
    command: "git status",
    description: "Show modified, staged, and untracked files.",
  },
  {
    group: "Daily Workflow",
    command: "git add -p",
    description: "Interactively stage specific hunks of changes.",
  },
  {
    group: "Daily Workflow",
    command: 'git commit -m "Describe change"',
    description: "Commit staged changes with a message.",
  },
  {
    group: "Daily Workflow",
    command: "git diff --staged",
    description: "Preview staged changes before committing.",
  },
  {
    group: "Branching",
    command: "git switch -c feature/my-branch",
    description: "Create and switch to a new branch.",
  },
  {
    group: "Branching",
    command: "git merge --no-ff feature/my-branch",
    description: "Merge branch preserving merge commit.",
  },
  {
    group: "Branching",
    command: "git branch -d feature/my-branch",
    description: "Delete a merged local branch.",
  },
  {
    group: "Sync & Remote",
    command: "git fetch origin",
    description: "Download remote refs without modifying working tree.",
  },
  {
    group: "Sync & Remote",
    command: "git pull --rebase",
    description: "Fetch and rebase local commits on top of upstream.",
  },
  {
    group: "Sync & Remote",
    command: "git push -u origin main",
    description: "Push commits and set upstream tracking branch.",
  },
  {
    group: "Undo & History",
    command: "git restore <file>",
    description: "Discard unstaged edits in a tracked file.",
  },
  {
    group: "Undo & History",
    command: "git restore --staged <file>",
    description: "Unstage a file without losing edits.",
  },
  {
    group: "Undo & History",
    command: "git revert <commit>",
    description: "Safely undo a pushed commit with a new commit.",
  },
  {
    group: "Undo & History",
    command: "git log --oneline --graph --decorate -n 20",
    description: "Compact visual commit history.",
  },
  {
    group: "Stash",
    command: 'git stash push -m "wip"',
    description: "Temporarily save uncommitted work.",
  },
  {
    group: "Stash",
    command: "git stash pop",
    description: "Re-apply latest stash and drop it from stash list.",
  },
];

export const PROGRAMMING_REFERENCE: Array<{ topic: string; snippet: string; note: string }> = [
  {
    topic: "Regex — Email (basic)",
    snippet: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
    note: "Quick structural check; send verification email for real validation.",
  },
  {
    topic: "Regex — ISO Date (YYYY-MM-DD)",
    snippet: "^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$",
    note: "Validate calendar days (e.g., Feb 30) in code.",
  },
  {
    topic: "Regex — Hex Color",
    snippet: "^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$",
    note: "Matches 3- or 6-digit hex color codes.",
  },
  {
    topic: "Regex — URL (http/https)",
    snippet: "^https?:\\/\\/[^\\s/$.?#].[^\\s]*$",
    note: "Prefer new URL() parser for strict checks.",
  },
  { topic: "ASCII — Digits", snippet: "48 ('0') – 57 ('9')", note: "Hex 0x30 – 0x39." },
  { topic: "ASCII — Uppercase Letters", snippet: "65 ('A') – 90 ('Z')", note: "Hex 0x41 – 0x5A." },
  { topic: "ASCII — Lowercase Letters", snippet: "97 ('a') – 122 ('z')", note: "Hex 0x61 – 0x7A." },
  {
    topic: "HTTP Method — Idempotent",
    snippet: "GET, HEAD, PUT, DELETE, OPTIONS",
    note: "Repeating produces the same state; POST is not idempotent.",
  },
  {
    topic: "Big-O — Common Complexities",
    snippet: "O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)",
    note: "Hash lookup O(1), binary search O(log n), merge sort O(n log n).",
  },
  {
    topic: "CIDR — /24 Subnet",
    snippet: "255.255.255.0 — 256 addresses (254 usable)",
    note: "Classic small-LAN block.",
  },
  {
    topic: "CIDR — /16 Subnet",
    snippet: "255.255.0.0 — 65,536 addresses",
    note: "Typical VPC or campus network block.",
  },
  {
    topic: "Unicode — Non-breaking space",
    snippet: "U+00A0 (&nbsp;)",
    note: "Prevents line break between tokens.",
  },
];

/**
 * Translates V8/browser JSON.parse error positions into human-readable line/column
 * coordinates with a short excerpt of the offending line.
 */
export function formatJsonParseError(input: string, err: unknown): string {
  const raw = err instanceof Error ? err.message : "Invalid JSON syntax.";
  const posMatch = /position\s+(\d+)/i.exec(raw);
  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(raw);
  if (lineColMatch?.[1] && lineColMatch[2]) {
    const line = Number(lineColMatch[1]);
    const excerpt = input.split("\n")[line - 1]?.trim().slice(0, 80);
    return excerpt ? `${raw}\nLine ${line}: ${excerpt}` : raw;
  }
  if (!posMatch?.[1]) return raw;
  const pos = Math.min(input.length, Math.max(0, Number(posMatch[1])));
  let line = 1;
  let col = 1;
  for (let i = 0; i < pos; i++) {
    if (input[i] === "\n") {
      line += 1;
      col = 1;
    } else {
      col += 1;
    }
  }
  const excerpt = input.split("\n")[line - 1]?.trim().slice(0, 80);
  return excerpt
    ? `Line ${line}, Column ${col}: ${raw}\n→ ${excerpt}`
    : `Line ${line}, Column ${col}: ${raw}`;
}

/**
 * Linear O(n) CSS minifier that strips block comments (preserving string literals)
 * and collapses unnecessary whitespace around punctuation.
 */
export function minifyCss(css: string): string {
  let out = "";
  let i = 0;
  let inQuote: string | null = null;
  let pendingSpace = false;

  while (i < css.length) {
    const ch = css[i]!;
    if (inQuote) {
      out += ch;
      if (ch === "\\" && i + 1 < css.length) {
        out += css[i + 1]!;
        i += 2;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      i += 1;
      continue;
    }
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      if (pendingSpace && out.length > 0 && !/[\s{:;,>+~]$/.test(out)) out += " ";
      pendingSpace = false;
      inQuote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      pendingSpace = true;
      i += 1;
      continue;
    }
    if (ch === "{" || ch === "}" || ch === ":" || ch === ";" || ch === ",") {
      pendingSpace = false;
      out += ch;
      i += 1;
      continue;
    }
    if (pendingSpace && out.length > 0 && !/[\s{:;,>+~]$/.test(out)) {
      out += " ";
    }
    pendingSpace = false;
    out += ch;
    i += 1;
  }

  return out.replace(/;}/g, "}").trim();
}
