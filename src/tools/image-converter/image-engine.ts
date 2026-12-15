export type ImageFormat = "png" | "jpeg" | "webp";

export interface ConvertedImageResult {
    dataUrl: string;
    blob: Blob;
    fileName: string;
    mimeType: string;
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

function getBaseFileName(fileName: string): string {
    const lastDot = fileName.lastIndexOf(".");
    return lastDot > 0 ? fileName.slice(0, lastDot) : fileName || "vubox-image";
}

export function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function convertImageFile(
    file: File,
    targetFormat: ImageFormat,
    quality: number // 0.1 -> 1.0 (áp dụng cho jpeg / webp)
): Promise<ConvertedImageResult> {
    const objectUrl = URL.createObjectURL(file);

    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("Không đọc được file ảnh này."));
            el.src = objectUrl;
        });

        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
            throw new Error("Trình duyệt không khởi tạo được Canvas.");
        }

        // JPG không hỗ trợ nền trong suốt nên lót nền trắng để tránh bị đen nền
        if (targetFormat === "jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);

        const mimeType = MIME_MAP[targetFormat];
        const qualityArg = targetFormat === "png" ? undefined : quality;

        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (b) => {
                    if (b) resolve(b);
                    else reject(new Error("Không xuất được ảnh định dạng mới."));
                },
                mimeType,
                qualityArg
            );
        });

        const dataUrl = canvas.toDataURL(mimeType, qualityArg);
        const fileName = `${getBaseFileName(file.name)}-vubox.${EXT_MAP[targetFormat]}`;

        return {
            dataUrl,
            blob,
            fileName,
            mimeType,
            originalSize: file.size,
            convertedSize: blob.size,
            width,
            height,
        };
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}