import { describe, expect, it } from "vitest";
import {
    decodeBase64ToBytes,
    decodeBase64ToUtf8,
    decodeBytesToUtf8,
    decodeDataUrlToBytes,
    encodeUtf8ToBase64,
    extractBase64Payload,
    formatByteSize,
    getExtensionForMime,
    isTextMime,
    parseDataUrl,
} from "../base64-engine";

describe("UTF-8 Base64 encoding", () => {
    it("round-trips Vietnamese text and matches Node Buffer encoding", () => {
        const text = "Xin chào VuBox — xử lý 100% trên trình duyệt!";
        const encoded = encodeUtf8ToBase64(text);
        expect(encoded).toBe(Buffer.from(text, "utf8").toString("base64"));
        expect(decodeBase64ToUtf8(encoded)).toBe(text);
    });

    it("encodes and decodes empty strings", () => {
        expect(encodeUtf8ToBase64("")).toBe("");
        expect(decodeBase64ToUtf8("")).toBe("");
    });

    it("decodes URL-safe Base64 and adds missing padding", () => {
        const input = "VuBox local tools!";
        const b64 = Buffer.from(input, "utf8").toString("base64");
        const urlSafe = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        expect(decodeBase64ToUtf8(urlSafe)).toBe(input);
    });

    it("ignores whitespace and data URL prefix", () => {
        const b64 = Buffer.from("hello", "utf8").toString("base64");
        expect(decodeBase64ToUtf8(`data:text/plain;base64,${b64}`)).toBe("hello");
        expect(decodeBase64ToUtf8(`${b64.slice(0, 2)}\n ${b64.slice(2)}`)).toBe("hello");
    });
});

describe("decodeBase64ToBytes", () => {
    it("returns exact binary bytes", () => {
        const bytes = Uint8Array.from([0, 1, 127, 128, 255]);
        const b64 = Buffer.from(bytes).toString("base64");
        expect(Array.from(decodeBase64ToBytes(b64))).toEqual(Array.from(bytes));
        expect(decodeBytesToUtf8(Uint8Array.from([104, 105]))).toBe("hi");
    });
});

describe("data URLs", () => {
    it("parses base64 data URLs and strips whitespace from payload", () => {
        const parsed = parseDataUrl("data:image/png;base64, iVBORw0KGgo= ");
        expect(parsed).toEqual({
            mime: "image/png",
            isBase64: true,
            payload: "iVBORw0KGgo=",
        });
    });

    it("parses plain (non-base64) data URLs", () => {
        expect(parseDataUrl("data:text/plain;charset=utf-8,hello%20world")).toEqual({
            mime: "text/plain",
            isBase64: false,
            payload: "hello%20world",
        });
    });

    it("returns null for non-data URLs or missing comma", () => {
        expect(parseDataUrl("https://example.com")).toBeNull();
        expect(parseDataUrl("data:image/png;base64")).toBeNull();
    });

    it("decodes base64 and percent-encoded data URL payloads to bytes", () => {
        const base64Parsed = parseDataUrl("data:application/octet-stream;base64,AAEC/w==");
        expect(base64Parsed).not.toBeNull();
        expect(Array.from(decodeDataUrlToBytes(base64Parsed!))).toEqual([0, 1, 2, 255]);

        const textParsed = parseDataUrl("data:text/plain,hello%20VuBox");
        expect(textParsed).not.toBeNull();
        expect(decodeBytesToUtf8(decodeDataUrlToBytes(textParsed!))).toBe("hello VuBox");
    });

    it("extracts payload after comma or returns input as-is", () => {
        expect(extractBase64Payload("data:text/plain;base64,abc")).toBe("abc");
        expect(extractBase64Payload("abc")).toBe("abc");
    });
});

describe("MIME helpers", () => {
    it("maps known MIME types to extensions and falls back to bin", () => {
        expect(getExtensionForMime("image/png")).toBe("png");
        expect(getExtensionForMime("IMAGE/JPEG")).toBe("jpg");
        expect(getExtensionForMime("application/pdf")).toBe("pdf");
        expect(getExtensionForMime("application/unknown")).toBe("bin");
    });

    it("detects text-like MIME types", () => {
        expect(isTextMime("text/plain")).toBe(true);
        expect(isTextMime("application/json")).toBe(true);
        expect(isTextMime("application/javascript")).toBe(true);
        expect(isTextMime("image/svg+xml")).toBe(true);
        expect(isTextMime("image/png")).toBe(false);
        expect(isTextMime("application/pdf")).toBe(false);
    });

    it("formats byte sizes", () => {
        expect(formatByteSize(512)).toBe("512 B");
        expect(formatByteSize(1536)).toBe("1.5 KB");
        expect(formatByteSize(2 * 1024 * 1024)).toBe("2.00 MB");
    });
});
