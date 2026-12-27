import {
    detectInputFormat,
    exportCanvasToBlob,
    EXT_MAP,
    formatBytes,
    getBaseName,
    withLoadedImage,
    type ImageFormat,
} from "../image-shared/image-utils";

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
    return withLoadedImage(file, async (img, width, height) => {
        const blob = await exportCanvasToBlob(img, width, height, targetFormat, quality);
        const outputName = `${getBaseName(file.name)}.${EXT_MAP[targetFormat]}`;

        return {
            id: `${file.name}-${file.size}-${file.lastModified}`,
            originalName: file.name,
            inputFormat: detectInputFormat(file),
            outputName,
            blob,
            originalSize: file.size,
            convertedSize: blob.size,
            width,
            height,
        };
    });
}
