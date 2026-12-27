import type { ImageFormat } from "./image-utils";

export interface ImageWorkerRequest {
    id: number;
    file: File;
    format: ImageFormat;
    quality: number;
    targetWidth?: number;
    targetHeight?: number;
    preserveOwnRatio?: boolean;
}

export interface ImageWorkerSuccess {
    id: number;
    ok: true;
    blob: Blob;
    width: number;
    height: number;
    originalWidth: number;
    originalHeight: number;
}

export interface ImageWorkerFailure {
    id: number;
    ok: false;
    error: string;
}

export type ImageWorkerResponse = ImageWorkerSuccess | ImageWorkerFailure;
