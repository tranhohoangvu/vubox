/// <reference lib="webworker" />

import { MIME_MAP } from "./image-utils";
import type {
    ImageWorkerRequest,
    ImageWorkerResponse,
} from "./image-worker-protocol";

const workerScope = self as unknown as DedicatedWorkerGlobalScope;

async function processRequest(
    request: ImageWorkerRequest
): Promise<ImageWorkerResponse> {
    const { id, file, format, quality, targetWidth, targetHeight, preserveOwnRatio } =
        request;

    try {
        const bitmap = await createImageBitmap(file);
        try {
            const originalWidth = bitmap.width;
            const originalHeight = bitmap.height;
            const width = Math.max(1, Math.round(targetWidth || originalWidth));
            const widthBasedHeight =
                originalWidth > 0 && originalHeight > 0
                    ? Math.max(1, Math.round((width * originalHeight) / originalWidth))
                    : Math.max(1, Math.round(targetHeight || originalHeight));
            const height = preserveOwnRatio
                ? widthBasedHeight
                : Math.max(1, Math.round(targetHeight || originalHeight));

            const canvas = new OffscreenCanvas(width, height);
            const ctx = canvas.getContext("2d");
            if (!ctx) {
                throw new Error("OffscreenCanvas 2D is not supported.");
            }

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";

            if (format === "jpeg") {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, width, height);
            }

            ctx.drawImage(bitmap, 0, 0, width, height);

            const blob = await canvas.convertToBlob(
                format === "png"
                    ? { type: MIME_MAP[format] }
                    : { type: MIME_MAP[format], quality }
            );

            return {
                id,
                ok: true,
                blob,
                width,
                height,
                originalWidth,
                originalHeight,
            };
        } finally {
            bitmap.close();
        }
    } catch (error) {
        return {
            id,
            ok: false,
            error: error instanceof Error ? error.message : "Image worker failed.",
        };
    }
}

// Xử lý tuần tự trong worker để tránh decode/encode quá nhiều ảnh lớn cùng lúc.
let queue: Promise<void> = Promise.resolve();

workerScope.onmessage = (event: MessageEvent<ImageWorkerRequest>) => {
    const request = event.data;
    queue = queue
        .then(async () => {
            const response = await processRequest(request);
            workerScope.postMessage(response);
        })
        .catch(() => {
            // Giữ queue luôn tiếp tục chạy kể cả khi có lỗi ngoài dự kiến.
        });
};
