import type { ImageFormat } from "./image-utils";
import type {
    ImageWorkerRequest,
    ImageWorkerResponse,
} from "./image-worker-protocol";

export interface WorkerImageTask {
    file: File;
    format: ImageFormat;
    quality: number;
    targetWidth?: number;
    targetHeight?: number;
    preserveOwnRatio?: boolean;
}

export interface WorkerImageResult {
    blob: Blob;
    width: number;
    height: number;
    originalWidth: number;
    originalHeight: number;
}

interface PendingEntry {
    resolve: (result: WorkerImageResult) => void;
    reject: (error: Error) => void;
}

let worker: Worker | null = null;
let workerUnavailable = false;
let nextRequestId = 1;
const pending = new Map<number, PendingEntry>();

export function supportsImageWorker(): boolean {
    return (
        typeof window !== "undefined" &&
        typeof Worker !== "undefined" &&
        typeof OffscreenCanvas !== "undefined" &&
        typeof createImageBitmap !== "undefined"
    );
}

function rejectAllPending(message: string): void {
    const entries = Array.from(pending.values());
    pending.clear();
    for (const entry of entries) {
        entry.reject(new Error(message));
    }
}

function terminateWorker(message: string): void {
    if (worker) {
        worker.terminate();
        worker = null;
    }
    rejectAllPending(message);
}

function getWorker(): Worker | null {
    if (workerUnavailable || !supportsImageWorker()) return null;
    if (worker) return worker;

    try {
        const created = new Worker(new URL("./image-worker.ts", import.meta.url));
        created.onmessage = (event: MessageEvent<ImageWorkerResponse>) => {
            const data = event.data;
            const entry = pending.get(data.id);
            if (!entry) return;
            pending.delete(data.id);
            if (data.ok) {
                entry.resolve({
                    blob: data.blob,
                    width: data.width,
                    height: data.height,
                    originalWidth: data.originalWidth,
                    originalHeight: data.originalHeight,
                });
            } else {
                entry.reject(new Error(data.error));
            }
        };
        created.onerror = () => {
            workerUnavailable = true;
            terminateWorker("Image worker failed to load.");
        };
        created.onmessageerror = () => {
            workerUnavailable = true;
            terminateWorker("Image worker message error.");
        };
        worker = created;
        return created;
    } catch {
        workerUnavailable = true;
        worker = null;
        return null;
    }
}

export async function processImageWithWorker(
    task: WorkerImageTask
): Promise<WorkerImageResult | null> {
    const activeWorker = getWorker();
    if (!activeWorker) return null;

    const id = nextRequestId++;
    return new Promise<WorkerImageResult | null>((resolve) => {
        const entry: PendingEntry = {
            resolve: (result) => resolve(result),
            reject: () => resolve(null),
        };
        pending.set(id, entry);

        const request: ImageWorkerRequest = {
            id,
            file: task.file,
            format: task.format,
            quality: task.quality,
            targetWidth: task.targetWidth,
            targetHeight: task.targetHeight,
            preserveOwnRatio: task.preserveOwnRatio,
        };

        try {
            activeWorker.postMessage(request);
        } catch {
            pending.delete(id);
            resolve(null);
        }
    });
}
