export type Base64Mode = "encode" | "decode";

export const MAX_BASE64_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export function encodeUtf8ToBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

export function decodeBase64ToUtf8(b64: string): string {
    const cleaned = b64.includes(",") ? b64.split(",")[1].trim() : b64.trim();
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
}

export function extractBase64Payload(dataUrl: string): string {
    return dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
}
