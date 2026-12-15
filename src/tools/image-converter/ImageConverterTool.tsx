"use client";

import { ChangeEvent, DragEvent, useEffect, useState } from "react";
import {
    convertImageFile,
    ConvertedImageResult,
    formatBytes,
    ImageFormat,
} from "./image-engine";

const FORMATS: { id: ImageFormat; label: string }[] = [
    { id: "webp", label: "WEBP" },
    { id: "jpeg", label: "JPG" },
    { id: "png", label: "PNG" },
];

export function ImageConverterTool() {
    const [sourceFile, setSourceFile] = useState<File | null>(null);
    const [targetFormat, setTargetFormat] = useState<ImageFormat>("webp");
    const [quality, setQuality] = useState<number>(0.85);
    const [result, setResult] = useState<ConvertedImageResult | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (!sourceFile) {
            setResult(null);
            return;
        }
        let cancelled = false;
        convertImageFile(sourceFile, targetFormat, quality).then((res) => {
            if (!cancelled) setResult(res);
        });
        return () => {
            cancelled = true;
        };
    }, [sourceFile, targetFormat, quality]);

    function handleFile(file: File | undefined) {
        if (!file || !file.type.startsWith("image/")) return;
        setSourceFile(file);
    }

    function onChange(e: ChangeEvent<HTMLInputElement>) {
        handleFile(e.target.files?.[0]);
    }

    function onDrop(e: DragEvent<HTMLLabelElement>) {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
    }

    function download() {
        if (!result) return;
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = result.fileName;
        a.click();
        URL.revokeObjectURL(url);
        setNotice(`Đã tải ${result.fileName}`);
        window.setTimeout(() => setNotice(""), 2000);
    }

    return (
        <div>
            <div className="rp-eyebrow">PNG · JPG · WEBP · Client-side</div>
            <h1 className="rp-display">Kéo ảnh vào. Đổi đuôi ngay.</h1>
            <p className="rp-lead">
                Chuyển đổi định dạng ảnh ngay trên trình duyệt của bạn, không tải ảnh lên máy chủ.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <label
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={onDrop}
                        className={`rp-dropzone ${isDragging ? "is-dragging" : ""}`}
                    >
                        <span className="rp-dropzone-name" title={sourceFile?.name}>
                            {sourceFile ? sourceFile.name : "Kéo thả ảnh hoặc bấm để chọn"}
                        </span>
                        <span className="rp-dropzone-hint">
                            {sourceFile
                                ? `Gốc: ${formatBytes(sourceFile.size)}`
                                : "PNG · JPG · WEBP"}
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={onChange}
                            className="hidden"
                        />
                    </label>

                    <div>
                        <span className="rp-label">Định dạng đầu ra</span>
                        <div className="rp-chips">
                            {FORMATS.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => setTargetFormat(f.id)}
                                    className={`rp-chip ${targetFormat === f.id ? "is-active" : ""}`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {targetFormat !== "png" && (
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="rp-label !mb-0">Chất lượng nén</span>
                                <span className="text-xs font-medium text-[#52545a]">
                                    {Math.round(quality * 100)}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min={30}
                                max={100}
                                step={5}
                                value={Math.round(quality * 100)}
                                onChange={(e) => setQuality(Number(e.target.value) / 100)}
                                className="w-full cursor-pointer"
                                style={{ accentColor: "#ff3c00" }}
                            />
                        </div>
                    )}
                </div>

                <div className="rp-card-coral">
                    <div className="flex items-center justify-between text-xs font-medium text-[#1a1919]">
                        <span>
                            {result ? `${result.width} × ${result.height}px` : "Xem trước"}
                        </span>
                        <span>{result ? formatBytes(result.convertedSize) : "—"}</span>
                    </div>

                    <div className="rp-preview-frame">
                        {result ? (
                            <img src={result.dataUrl} alt="Ảnh chuyển đổi" />
                        ) : (
                            <span className="text-xs text-[#76716f]">Chọn ảnh để xem trước</span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={download}
                        disabled={!result}
                        className="rp-btn-primary w-full"
                    >
                        {result
                            ? `Tải ${targetFormat === "jpeg" ? "JPG" : targetFormat.toUpperCase()}`
                            : "Tải ảnh"}
                    </button>

                    {notice && (
                        <p className="mt-3 text-center text-xs font-medium text-[#0e0e0f]">
                            {notice}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}