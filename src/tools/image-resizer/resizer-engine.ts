import {
    detectInputFormat,
    exportCanvasToBlob,
    EXT_MAP,
    formatBytes,
    getBaseName,
    withLoadedImage,
    type ImageFormat,
} from "../image-shared/image-utils";
import { processImageWithWorker } from "../image-shared/image-worker-client";

export type ResizeOutputFormat = ImageFormat;
export type BatchFitMode = "keep-own" | "exact";

export interface ResizeImageResult {
    id: string;
    originalName: string;
    inputFormat: string;
    outputName: string;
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
    { label: "1:1", ratio: 1 },
    { label: "4:3", ratio: 4 / 3 },
    { label: "16:9", ratio: 16 / 9 },
    { label: "3:4", ratio: 3 / 4 },
];

export async function readImageDimensions(
    file: File
): Promise<{ width: number; height: number }> {
    return withLoadedImage(file, (_img, width, height) => ({ width, height }));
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
    quality: number = 0.9,
    preserveOwnRatio = false
): Promise<ResizeImageResult> {
    const inputFormat = detectInputFormat(file);

    const workerResult = await processImageWithWorker({
        file,
        format: outputFormat,
        quality,
        targetWidth,
        targetHeight,
        preserveOwnRatio,
    });

    if (workerResult) {
        const { width, height, blob, originalWidth, originalHeight } = workerResult;
        const outputName = `${getBaseName(file.name, "vubox-resized")}-${width}x${height}.${EXT_MAP[outputFormat]}`;
        return {
            id: `${file.name}-${file.size}-${file.lastModified}-${width}x${height}-${outputFormat}`,
            originalName: file.name,
            inputFormat,
            outputName,
            blob,
            originalSize: file.size,
            resizedSize: blob.size,
            originalWidth,
            originalHeight,
            width,
            height,
        };
    }

    return withLoadedImage(file, async (img, originalWidth, originalHeight) => {
        const width = Math.max(1, Math.round(targetWidth || originalWidth));
        const height = preserveOwnRatio && originalWidth > 0 && originalHeight > 0
            ? calcHeightFromWidth(width, originalWidth / originalHeight)
            : Math.max(1, Math.round(targetHeight || originalHeight));

        const blob = await exportCanvasToBlob(img, width, height, outputFormat, quality);
        const outputName = `${getBaseName(file.name, "vubox-resized")}-${width}x${height}.${EXT_MAP[outputFormat]}`;

        return {
            id: `${file.name}-${file.size}-${file.lastModified}-${width}x${height}-${outputFormat}`,
            originalName: file.name,
            inputFormat,
            outputName,
            blob,
            originalSize: file.size,
            resizedSize: blob.size,
            originalWidth,
            originalHeight,
            width,
            height,
        };
    });
}

export { detectInputFormat, formatBytes };
