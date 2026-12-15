import { detectInputFormat, formatBytes, ImageFormat } from "../image-converter/image-engine";

export type ResizeOutputFormat = ImageFormat;

export interface ResizeImageResult {
    id: string;
    originalName: string;
    inputFormat: string;
    outputName: string;
    dataUrl: string;
    blob: Blob;
    originalSize: number;
    resizedSize: number;
    originalWidth: number;
    originalHeight: number;
    width: number;
    height: number;
}

export interface AspectRatioPreset {
    label: string;
    ratio: number; // width / height
}

export const RATIO_PRESETS: AspectRatioPreset[] = [
    { label: "1:1 (Vuông)", ratio: 1 },
    { label: "4:3", ratio: 4 / 3 },
    { label: "16:9", ratio: 16 / 9 },
    { label: "3:4 (Dọc)", ratio: 3 / 4 },
];

const MIME_MAP: Record<ResizeOutputFormat, string> = {
    png: "image/png",
    jpeg: "image/jpeg",
    webp: "image/webp",
};

const EXT_MAP: Record<ResizeOutputFormat, string> = {
    png: "png",
    jpeg: "jpg",
    webp: "webp",
};

function getBaseName(fileName: string): string {
    const idx = fileName.lastIndexOf(".");
    return idx > 0 ? fileName.slice(0, idx) : fileName || "vubox-resized";
}

export async function readImageDimensions(
    file: File
): Promise<{ width: number; height: number }> {
    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error(`Không đọc được ảnh ${file.name}`));
            el.src = objectUrl;
        });

        return {
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
        };
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

export function calcHeightFromWidth(width: number, ratio: number): number {
    if (!width || width <= 0 || !ratio || ratio <= 0) return 1;
    return Math.max(1, Math.round(width / ratio));
}

export function calcWidthFromHeight(height: number, ratio: number): number {
    if (!height || height <= 0 || !ratio || ratio <= 0) return 1;
    return Math.max(1, Math.round(height * ratio));
}

export async function resizeSingleImage(
    file: File,
    targetWidth: number,
    targetHeight: number,
    outputFormat: ResizeOutputFormat = "webp",
    quality: number = 0.9
): Promise<ResizeImageResult> {
    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error(`Không đọc được ảnh ${file.name}`));
            el.src = objectUrl;
        });

        const originalWidth = img.naturalWidth || img.width;
        const originalHeight = img.naturalHeight || img.height;

        const width = Math.max(1, Math.round(targetWidth || originalWidth));
        const height = Math.max(1, Math.round(targetHeight || originalHeight));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Trình duyệt không hỗ trợ Canvas.");

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (outputFormat === "jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);

        const mimeType = MIME_MAP[outputFormat];
        const qualityArg = outputFormat === "png" ? undefined : quality;

        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (b) => {
                    if (b) resolve(b);
                    else reject(new Error("Không xuất được ảnh sau khi resize."));
                },
                mimeType,
                qualityArg
            );
        });

        const dataUrl = canvas.toDataURL(mimeType, qualityArg);
        const outputName = `${getBaseName(file.name)}-${width}x${height}.${EXT_MAP[outputFormat]}`;

        return {
            id: `${file.name}-${file.size}-${file.lastModified}-${width}x${height}-${outputFormat}`,
            originalName: file.name,
            inputFormat: detectInputFormat(file),
            outputName,
            dataUrl,
            blob,
            originalSize: file.size,
            resizedSize: blob.size,
            originalWidth,
            originalHeight,
            width,
            height,
        };
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

export { formatBytes };