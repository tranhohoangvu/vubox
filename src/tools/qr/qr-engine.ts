import QRCode from "qrcode";

export type QrMode = "url" | "text";

export interface QrOptions {
    rawValue: string;
    mode: QrMode;
    fgColor: string;
    bgColor: string;
}

export function normalizeQrInput(rawValue: string, mode: QrMode): string {
    const trimmed = rawValue.trim();
    if (!trimmed) return "";

    if (mode === "url" && !/^https?:\/\//i.test(trimmed)) {
        return `https://${trimmed}`;
    }
    return trimmed;
}

export async function generateQrOutputs(options: QrOptions): Promise<{
    formattedValue: string;
    pngDataUrl: string;
    svgString: string;
} | null> {
    const formattedValue = normalizeQrInput(options.rawValue, options.mode);
    if (!formattedValue) return null;

    const baseOpts = {
        width: 512,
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