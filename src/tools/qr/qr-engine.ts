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

    if (options.mode === "url" && !/^https?:\/\//i.test(trimmed)) {
        return `https://${trimmed}`;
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