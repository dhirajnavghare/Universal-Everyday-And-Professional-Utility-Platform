/**
 * Minimal zero-dependency ZIP archive writer (store method / method 0 with CRC-32).
 * Avoids extra dependencies and works identically in Node and modern browsers.
 * Ideal for PDFs, JPEGs, PNGs, and WebPs which are already compressed formats.
 */

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    const byte = data[i]!;
    crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16(view: DataView, offset: number, val: number): void {
  view.setUint16(offset, val & 0xffff, true);
}

function writeU32(view: DataView, offset: number, val: number): void {
  view.setUint32(offset, val >>> 0, true);
}

export function createZipBytes(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const prepared = entries.map((entry) => {
    const safeName = entry.name.replace(/^[/\\]+/, "").slice(0, 180) || "file";
    const nameBytes = encoder.encode(safeName);
    const sum = crc32(entry.data);
    return { nameBytes, data: entry.data, crc: sum, offset: 0 };
  });

  let localTotal = 0;
  let centralTotal = 0;
  for (const p of prepared) {
    p.offset = localTotal;
    localTotal += 30 + p.nameBytes.length + p.data.length;
    centralTotal += 46 + p.nameBytes.length;
  }

  const out = new Uint8Array(localTotal + centralTotal + 22);
  const view = new DataView(out.buffer);
  let pos = 0;

  // Local file headers + payloads
  for (const p of prepared) {
    writeU32(view, pos, 0x04034b50); // Local file header signature
    writeU16(view, pos + 4, 20); // Version needed
    writeU16(view, pos + 6, 0x0800); // UTF-8 filename flag
    writeU16(view, pos + 8, 0); // Store (no compression)
    writeU16(view, pos + 10, 0); // Mod time
    writeU16(view, pos + 12, 0); // Mod date
    writeU32(view, pos + 14, p.crc);
    writeU32(view, pos + 18, p.data.length);
    writeU32(view, pos + 22, p.data.length);
    writeU16(view, pos + 26, p.nameBytes.length);
    writeU16(view, pos + 28, 0); // Extra length
    out.set(p.nameBytes, pos + 30);
    pos += 30 + p.nameBytes.length;
    out.set(p.data, pos);
    pos += p.data.length;
  }

  const centralStart = pos;

  // Central directory headers
  for (const p of prepared) {
    writeU32(view, pos, 0x02014b50);
    writeU16(view, pos + 4, 20); // Version made by
    writeU16(view, pos + 6, 20); // Version needed
    writeU16(view, pos + 8, 0x0800); // UTF-8
    writeU16(view, pos + 10, 0); // Store
    writeU16(view, pos + 12, 0);
    writeU16(view, pos + 14, 0);
    writeU32(view, pos + 16, p.crc);
    writeU32(view, pos + 20, p.data.length);
    writeU32(view, pos + 24, p.data.length);
    writeU16(view, pos + 28, p.nameBytes.length);
    writeU16(view, pos + 30, 0);
    writeU16(view, pos + 32, 0);
    writeU16(view, pos + 34, 0);
    writeU16(view, pos + 36, 0);
    writeU32(view, pos + 38, 0);
    writeU32(view, pos + 42, p.offset);
    out.set(p.nameBytes, pos + 46);
    pos += 46 + p.nameBytes.length;
  }

  // End of central directory record
  writeU32(view, pos, 0x06054b50);
  writeU16(view, pos + 4, 0);
  writeU16(view, pos + 6, 0);
  writeU16(view, pos + 8, prepared.length);
  writeU16(view, pos + 10, prepared.length);
  writeU32(view, pos + 12, centralTotal);
  writeU32(view, pos + 16, centralStart);
  writeU16(view, pos + 20, 0);

  return out;
}

export function createZipBlob(entries: ZipEntry[]): Blob {
  return new Blob([createZipBytes(entries) as BlobPart], { type: "application/zip" });
}
