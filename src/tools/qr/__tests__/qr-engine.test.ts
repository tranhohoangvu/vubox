import { describe, expect, it } from "vitest";
import {
    buildQrPayload,
    generateQrOutputs,
    normalizeAndValidateUrl,
} from "../qr-engine";

describe("normalizeAndValidateUrl", () => {
    it("adds https:// when protocol is missing", () => {
        const result = normalizeAndValidateUrl("vubox.app/tools");
        expect(result.valid).toBe(true);
        expect(result.normalizedUrl).toBe("https://vubox.app/tools");
    });

    it("keeps http and https URLs with path and query", () => {
        expect(normalizeAndValidateUrl("https://example.com/a?b=1#c").normalizedUrl).toBe(
            "https://example.com/a?b=1#c"
        );
        expect(normalizeAndValidateUrl("http://localhost:3000").normalizedUrl).toBe(
            "http://localhost:3000/"
        );
    });

    it("rejects empty, spaces, missing domain, and non-http protocols", () => {
        expect(normalizeAndValidateUrl("   ")).toEqual({ valid: false, normalizedUrl: "" });
        expect(normalizeAndValidateUrl("not a url")).toEqual({
            valid: false,
            normalizedUrl: "",
        });
        expect(normalizeAndValidateUrl("intranet")).toEqual({
            valid: false,
            normalizedUrl: "",
        });
        expect(normalizeAndValidateUrl("javascript:alert(1)")).toEqual({
            valid: false,
            normalizedUrl: "",
        });
    });
});

describe("buildQrPayload", () => {
    it("normalizes URL mode values", () => {
        const payload = buildQrPayload({
            mode: "url",
            rawValue: "  vubox.app  ",
            fgColor: "#000000",
            bgColor: "#ffffff",
            size: 256,
        });
        expect(payload).toBe("https://vubox.app/");
    });

    it("returns empty string for invalid URL or empty content", () => {
        expect(
            buildQrPayload({
                mode: "url",
                rawValue: "bad url here",
                fgColor: "#000000",
                bgColor: "#ffffff",
                size: 256,
            })
        ).toBe("");
        expect(
            buildQrPayload({
                mode: "text",
                rawValue: "   ",
                fgColor: "#000000",
                bgColor: "#ffffff",
                size: 256,
            })
        ).toBe("");
    });

    it("keeps trimmed text content as-is", () => {
        expect(
            buildQrPayload({
                mode: "text",
                rawValue: "  Xin chào VuBox  ",
                fgColor: "#000000",
                bgColor: "#ffffff",
                size: 256,
            })
        ).toBe("Xin chào VuBox");
    });

    it("builds escaped Wi-Fi payloads including hidden flag", () => {
        const payload = buildQrPayload({
            mode: "wifi",
            rawValue: "",
            wifi: {
                ssid: "Cafe;Guest",
                password: 'p:a"ss',
                encryption: "WPA",
                hidden: true,
            },
            fgColor: "#000000",
            bgColor: "#ffffff",
            size: 256,
        });
        expect(payload).toBe('WIFI:T:WPA;S:Cafe\\;Guest;P:p\\:a\\"ss;H:true;;');
    });

    it("omits password for open networks and returns empty for missing SSID", () => {
        expect(
            buildQrPayload({
                mode: "wifi",
                rawValue: "",
                wifi: {
                    ssid: "OpenNet",
                    password: "ignored",
                    encryption: "nopass",
                },
                fgColor: "#000000",
                bgColor: "#ffffff",
                size: 256,
            })
        ).toBe("WIFI:T:nopass;S:OpenNet;P:;;");
        expect(
            buildQrPayload({
                mode: "wifi",
                rawValue: "",
                wifi: {
                    ssid: "   ",
                    password: "x",
                    encryption: "WPA",
                },
                fgColor: "#000000",
                bgColor: "#ffffff",
                size: 256,
            })
        ).toBe("");
    });
});

describe("generateQrOutputs", () => {
    it("generates PNG data URL and SVG string for valid content", async () => {
        const result = await generateQrOutputs({
            mode: "url",
            rawValue: "vubox.app",
            fgColor: "#0e0e0f",
            bgColor: "#ffffff",
            size: 128,
        });

        expect(result).not.toBeNull();
        expect(result?.formattedValue).toBe("https://vubox.app/");
        expect(result?.pngDataUrl.startsWith("data:image/png;base64,")).toBe(true);
        expect(result?.svgString).toContain("<svg");
    });

    it("returns null when payload is invalid", async () => {
        const result = await generateQrOutputs({
            mode: "url",
            rawValue: "",
            fgColor: "#0e0e0f",
            bgColor: "#ffffff",
            size: 128,
        });
        expect(result).toBeNull();
    });
});
