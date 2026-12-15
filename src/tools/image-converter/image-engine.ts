export type ImageFormat = "png" | "jpeg" | "webp";

export interface ConvertedImageItem {
    id: string;
    originalName: string;
    inputFormat: string;
    outputName: string;
    dataUrl: string;
    blob: Blob;
    originalSize: number;
    convertedSize: number;
    width: number;
    height: number;
}

const MIME_MAP: Record<ImageFormat, string> = {
    png: "image/png",
    jpeg: "image/jpeg",
    webp: "image/webp",
};

const EXT_MAP: Record<ImageFormat, string> = {
    png: "png",
    jpeg: "jpg",
    webp: "webp",
};

function getBaseName(fileName: string): string {
    const idx = fileName.lastIndexOf(".");
    return idx > 0 ? fileName.slice(0, idx) : fileName || "vubox-image";
}

export function detectInputFormat(file: File): string {
    const mimeSub = file.type.split("/")[1]?.toLowerCase() ?? "";
    if (mimeSub === "jpeg" || mimeSub === "jpg") return "JPG";
    if (mimeSub) return mimeSub.toUpperCase();

    const dotIdx = file.name.lastIndexOf(".");
    if (dotIdx > 0) {
        const ext = file.name.slice(dotIdx + 1).toUpperCase();
        return ext === "JPEG" ? "JPG" : ext;
    }
    return "IMAGE";
}

export function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function convertSingleImage(
    file: File,
    targetFormat: ImageFormat,
    quality: number
): Promise<ConvertedImageItem> {
    const objectUrl = URL.createObjectURL(file);

    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error(`Không đọc được ảnh ${file.name}`));
            el.src = objectUrl;
        });

        const srcWidth = img.naturalWidth || img.width;
        const srcHeight = img.naturalHeight || img.height;

        const outWidth = srcWidth;
        const outHeight = srcHeight;

        const canvas = document.createElement("canvas");
        canvas.width = outWidth;
        canvas.height = outHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Trình duyệt không hỗ trợ Canvas.");

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (targetFormat === "jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, outWidth, outHeight);
        }

        ctx.drawImage(img, 0, 0, outWidth, outHeight);

        const mimeType = MIME_MAP[targetFormat];
        const qualityArg = targetFormat === "png" ? undefined : quality;

        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (b) => {
                    if (b) resolve(b);
                    else reject(new Error("Không xuất được ảnh mới."));
                },
                mimeType,
                qualityArg
            );
        });

        const dataUrl = canvas.toDataURL(mimeType, qualityArg);
        const outputName = `${getBaseName(file.name)}.${EXT_MAP[targetFormat]}`;

        return {
            id: `${file.name}-${file.size}-${file.lastModified}`,
            originalName: file.name,
            inputFormat: detectInputFormat(file),
            outputName,
            dataUrl,
            blob,
            originalSize: file.size,
            convertedSize: blob.size,
            width: outWidth,
            height: outHeight,
        };
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}