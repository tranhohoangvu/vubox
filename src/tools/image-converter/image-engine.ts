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

export type { ImageFormat };
export { detectInputFormat, formatBytes };

export interface ConvertedImageItem {
    id: string;
    originalName: string;
    inputFormat: string;
    outputName: string;
    blob: Blob;
    originalSize: number;
    convertedSize: number;
    width: number;
    height: number;
}

export async function convertSingleImage(
    file: File,
    targetFormat: ImageFormat,
    quality: number
): Promise<ConvertedImageItem> {
    const outputName = `${getBaseName(file.name)}.${EXT_MAP[targetFormat]}`;
    const inputFormat = detectInputFormat(file);
    const id = `${file.name}-${file.size}-${file.lastModified}`;

    const workerResult = await processImageWithWorker({
        file,
        format: targetFormat,
        quality,
    });

    if (workerResult) {
        return {
            id,
            originalName: file.name,
            inputFormat,
            outputName,
            blob: workerResult.blob,
            originalSize: file.size,
            convertedSize: workerResult.blob.size,
            width: workerResult.width,
            height: workerResult.height,
        };
    }

    return withLoadedImage(file, async (img, width, height) => {
        const blob = await exportCanvasToBlob(img, width, height, targetFormat, quality);

        return {
            id,
            originalName: file.name,
            inputFormat,
            outputName,
            blob,
            originalSize: file.size,
            convertedSize: blob.size,
            width,
            height,
        };
    });
}
