export type ImageFormat = "png" | "jpeg" | "webp";

export const MIME_MAP: Record<ImageFormat, string> = {
    png: "image/png",
    jpeg: "image/jpeg",
    webp: "image/webp",
};

export const EXT_MAP: Record<ImageFormat, string> = {
    png: "png",
    jpeg: "jpg",
    webp: "webp",
};

export function getBaseName(fileName: string, fallback = "vubox-image"): string {
    const idx = fileName.lastIndexOf(".");
    return idx > 0 ? fileName.slice(0, idx) : fileName || fallback;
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

export async function withLoadedImage<T>(
    file: File,
    fn: (img: HTMLImageElement, width: number, height: number) => Promise<T> | T
): Promise<T> {
    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error(`Cannot load image: ${file.name}`));
            el.src = objectUrl;
        });
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;
        return await fn(img, width, height);
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

export async function exportCanvasToBlob(
    img: HTMLImageElement,
    outWidth: number,
    outHeight: number,
    targetFormat: ImageFormat,
    quality: number
): Promise<Blob> {
    const canvas = document.createElement("canvas");
    canvas.width = outWidth;
    canvas.height = outHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not supported in this browser.");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (targetFormat === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outWidth, outHeight);
    }

    ctx.drawImage(img, 0, 0, outWidth, outHeight);

    const mimeType = MIME_MAP[targetFormat];
    const qualityArg = targetFormat === "png" ? undefined : quality;

    return new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (b) => {
                if (b) resolve(b);
                else reject(new Error("Failed to export image blob."));
            },
            mimeType,
            qualityArg
        );
    });
}
