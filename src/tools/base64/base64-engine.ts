export type Base64Mode = "encode" | "decode";

export const MAX_BASE64_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ParsedDataUrl {
    mime: string;
    isBase64: boolean;
    payload: string;
}

const MIME_EXTENSION_MAP: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
    "image/bmp": "bmp",
    "image/avif": "avif",
    "application/pdf": "pdf",
    "application/json": "json",
    "application/zip": "zip",
    "application/x-zip-compressed": "zip",
    "text/plain": "txt",
    "text/html": "html",
    "text/css": "css",
    "text/csv": "csv",
    "application/xml": "xml",
    "text/xml": "xml",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

export function encodeUtf8ToBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

export function decodeBase64ToBytes(input: string): Uint8Array {
    let cleaned = input.trim();
    if (cleaned.includes(",")) {
        cleaned = cleaned.split(",")[1].trim();
    }
    cleaned = cleaned
        .replace(/\s+/g, "")
        .replace(/-/g, "+")
        .replace(/_/g, "/");
    const remainder = cleaned.length % 4;
    if (remainder === 2) cleaned += "==";
    else if (remainder === 3) cleaned += "=";

    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

export function decodeBytesToUtf8(bytes: Uint8Array): string {
    return new TextDecoder().decode(bytes);
}

export function decodeBase64ToUtf8(b64: string): string {
    return decodeBytesToUtf8(decodeBase64ToBytes(b64));
}

export function extractBase64Payload(dataUrl: string): string {
    return dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
}

export function parseDataUrl(input: string): ParsedDataUrl | null {
    const trimmed = input.trim();
    if (!/^data:/i.test(trimmed)) return null;
    const commaIndex = trimmed.indexOf(",");
    if (commaIndex === -1) return null;

    const meta = trimmed.slice(5, commaIndex);
    const payload = trimmed.slice(commaIndex + 1);
    const parts = meta.split(";");
    const mime = (parts[0] || "text/plain").trim().toLowerCase() || "text/plain";
    const isBase64 = parts
        .slice(1)
        .some((part) => part.trim().toLowerCase() === "base64");

    return {
        mime,
        isBase64,
        payload: isBase64 ? payload.replace(/\s+/g, "") : payload,
    };
}

export function decodeDataUrlToBytes(parsed: ParsedDataUrl): Uint8Array {
    if (parsed.isBase64) {
        return decodeBase64ToBytes(parsed.payload);
    }
    const decodedText = decodeURIComponent(parsed.payload);
    return new TextEncoder().encode(decodedText);
}

export function getExtensionForMime(mime: string): string {
    return MIME_EXTENSION_MAP[mime.toLowerCase()] ?? "bin";
}

export function isTextMime(mime: string): boolean {
    const lower = mime.toLowerCase();
    return (
        lower.startsWith("text/") ||
        lower === "application/json" ||
        lower === "application/xml" ||
        lower === "application/javascript" ||
        lower === "image/svg+xml"
    );
}

export function formatByteSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
