import QRCode from "qrcode";

export type QrMode = "url" | "text" | "wifi";
export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface WifiConfig {
    ssid: string;
    password: string;
    encryption: WifiEncryption;
    hidden?: boolean;
}

export interface QrOptions {
    mode: QrMode;
    rawValue: string;
    wifi?: WifiConfig;
    fgColor: string;
    bgColor: string;
    size: number;
}

function escapeWifiField(value: string): string {
    return value.replace(/([\\;,:"])/g, "\\$1");
}

export function normalizeAndValidateUrl(input: string): {
    valid: boolean;
    normalizedUrl: string;
} {
    const trimmed = input.trim();
    if (!trimmed) {
        return { valid: false, normalizedUrl: "" };
    }

    const withProtocol = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;

    try {
        const parsed = new URL(withProtocol);
        const hostname = parsed.hostname;
        const hasValidDomain =
            !trimmed.includes(" ") &&
            (hostname.includes(".") || hostname === "localhost");

        if (
            (parsed.protocol === "http:" || parsed.protocol === "https:") &&
            hasValidDomain
        ) {
            return { valid: true, normalizedUrl: parsed.toString() };
        }
        return { valid: false, normalizedUrl: "" };
    } catch {
        return { valid: false, normalizedUrl: "" };
    }
}

export function buildQrPayload(options: QrOptions): string {
    if (options.mode === "wifi") {
        const ssid = options.wifi?.ssid.trim() ?? "";
        if (!ssid) return "";
        const enc = options.wifi?.encryption ?? "WPA";
        const pass = enc === "nopass" ? "" : options.wifi?.password ?? "";
        const hiddenFlag = options.wifi?.hidden ? "H:true;" : "";
        return `WIFI:T:${enc};S:${escapeWifiField(ssid)};P:${escapeWifiField(pass)};${hiddenFlag};`;
    }

    const trimmed = options.rawValue.trim();
    if (!trimmed) return "";

    if (options.mode === "url") {
        const check = normalizeAndValidateUrl(trimmed);
        return check.valid ? check.normalizedUrl : "";
    }

    return trimmed;
}

export async function generateQrOutputs(options: QrOptions): Promise<{
    formattedValue: string;
    pngDataUrl: string;
    svgString: string;
} | null> {
    const formattedValue = buildQrPayload(options);
    if (!formattedValue) return null;

    const baseOpts = {
        width: options.size || 512,
        margin: 2,
        errorCorrectionLevel: "M" as const,
        color: {
            dark: options.fgColor,
            light: options.bgColor,
        },
    };

    const [pngDataUrl, svgString] = await Promise.all([
        QRCode.toDataURL(formattedValue, baseOpts),
        QRCode.toString(formattedValue, { ...baseOpts, type: "svg" }),
    ]);

    return { formattedValue, pngDataUrl, svgString };
}