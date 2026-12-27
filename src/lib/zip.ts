export interface ZipEntry {
    fileName: string;
    blob: Blob;
}

const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
        let c = i;
        for (let j = 0; j < 8; j += 1) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[i] = c >>> 0;
    }
    return table;
})();

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
        crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function dedupeFileName(rawName: string, seen: Map<string, number>): string {
    const clean = rawName.trim().replace(/[\\/]+/g, "_") || "file";
    const key = clean.toLowerCase();
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    if (count === 0) return clean;

    const dotIdx = clean.lastIndexOf(".");
    if (dotIdx > 0) {
        return `${clean.slice(0, dotIdx)} (${count + 1})${clean.slice(dotIdx)}`;
    }
    return `${clean} (${count + 1})`;
}

/**
 * Tạo file .zip chuẩn STORE (không nén thêm) 100% client-side, không cần thư viện ngoài.
 * Phù hợp cho PNG/JPG/WEBP/PDF (đã nén sẵn) — nhanh và hỗ trợ tên file UTF-8.
 */
export async function createZipBlob(entries: ZipEntry[]): Promise<Blob> {
    const encoder = new TextEncoder();
    const seenNames = new Map<string, number>();

    const localParts: BlobPart[] = [];
    const centralParts: BlobPart[] = [];
    let localOffset = 0;
    let centralSize = 0;

    for (const entry of entries) {
        const uniqueName = dedupeFileName(entry.fileName, seenNames);
        const nameBytes = encoder.encode(uniqueName);
        const dataBytes = new Uint8Array(await entry.blob.arrayBuffer());
        const checksum = crc32(dataBytes);
        const size = dataBytes.byteLength;

        // Local file header (30 bytes)
        const localHeader = new ArrayBuffer(30);
        const lv = new DataView(localHeader);
        lv.setUint32(0, 0x04034b50, true); // signature
        lv.setUint16(4, 20, true); // version needed
        lv.setUint16(6, 0x0800, true); // UTF-8 flag
        lv.setUint16(8, 0, true); // compression: STORE
        lv.setUint16(10, 0, true); // mod time
        lv.setUint16(12, 0x5421, true); // mod date
        lv.setUint32(14, checksum, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.byteLength, true);
        lv.setUint16(28, 0, true); // extra length

        localParts.push(localHeader, nameBytes, dataBytes);

        // Central directory header (46 bytes)
        const centralHeader = new ArrayBuffer(46);
        const cv = new DataView(centralHeader);
        cv.setUint32(0, 0x02014b50, true); // signature
        cv.setUint16(4, 20, true); // version made by
        cv.setUint16(6, 20, true); // version needed
        cv.setUint16(8, 0x0800, true); // UTF-8 flag
        cv.setUint16(10, 0, true); // compression: STORE
        cv.setUint16(12, 0, true); // mod time
        cv.setUint16(14, 0x5421, true); // mod date
        cv.setUint32(16, checksum, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.byteLength, true);
        cv.setUint16(30, 0, true); // extra length
        cv.setUint16(32, 0, true); // comment length
        cv.setUint16(34, 0, true); // disk number start
        cv.setUint16(36, 0, true); // internal attrs
        cv.setUint32(38, 0, true); // external attrs
        cv.setUint32(42, localOffset, true);

        centralParts.push(centralHeader, nameBytes);

        localOffset += 30 + nameBytes.byteLength + size;
        centralSize += 46 + nameBytes.byteLength;
    }

    // End of central directory record (22 bytes)
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true); // signature
    ev.setUint16(4, 0, true); // disk number
    ev.setUint16(6, 0, true); // cd start disk
    ev.setUint16(8, entries.length, true); // entries on this disk
    ev.setUint16(10, entries.length, true); // total entries
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, localOffset, true);
    ev.setUint16(20, 0, true); // comment length

    return new Blob([...localParts, ...centralParts, eocd], {
        type: "application/zip",
    });
}

export function triggerBlobDownload(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
