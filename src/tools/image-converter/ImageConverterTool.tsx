"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import {
    ConvertedImageItem,
    convertSingleImage,
    detectInputFormat,
    formatBytes,
    ImageFormat,
} from "./image-engine";

const FORMATS: { id: ImageFormat; label: string }[] = [
    { id: "webp", label: "WEBP" },
    { id: "jpeg", label: "JPG" },
    { id: "png", label: "PNG" },
];

export function ImageConverterTool() {
    const [files, setFiles] = useState<File[]>([]);
    const [targetFormat, setTargetFormat] = useState<ImageFormat>("webp");
    const [quality, setQuality] = useState<number>(0.85);
    const [results, setResults] = useState<ConvertedImageItem[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number>(0);
    const [isDragging, setIsDragging] = useState(false);
    const [notice, setNotice] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (files.length === 0) {
            setResults([]);
            return;
        }

        let cancelled = false;
        Promise.all(
            files.map((f) => convertSingleImage(f, targetFormat, quality))
        ).then((items) => {
            if (!cancelled) {
                setResults(items);
                setSelectedIndex((prev) => (prev < items.length ? prev : 0));
            }
        });

        return () => {
            cancelled = true;
        };
    }, [files, targetFormat, quality]);

    function addFiles(picked: FileList | null) {
        if (!picked) return;
        const valid = Array.from(picked).filter((f) => f.type.startsWith("image/"));
        if (valid.length === 0) return;
        setFiles(valid);
        setSelectedIndex(0);
    }

    function onChange(e: ChangeEvent<HTMLInputElement>) {
        addFiles(e.target.files);
    }

    function onDrop(e: DragEvent<HTMLLabelElement>) {
        e.preventDefault();
        setIsDragging(false);
        addFiles(e.dataTransfer.files);
    }

    function clearFiles() {
        setFiles([]);
        setResults([]);
        setSelectedIndex(0);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    function downloadItem(item: ConvertedImageItem) {
        const url = URL.createObjectURL(item.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = item.outputName;
        a.click();
        URL.revokeObjectURL(url);
    }

    function downloadAll() {
        if (results.length === 0) return;
        results.forEach((item, idx) => {
            window.setTimeout(() => downloadItem(item), idx * 140);
        });
        setNotice(`Đã tải ${results.length} ảnh`);
        window.setTimeout(() => setNotice(""), 2200);
    }

    const activeItem = results[selectedIndex] ?? null;

    const diffPercent =
        activeItem && activeItem.originalSize > 0
            ? Math.round(
                ((activeItem.convertedSize - activeItem.originalSize) /
                    activeItem.originalSize) *
                100
            )
            : null;

    return (
        <div>
            <div className="rp-eyebrow">PNG · JPG · WEBP · Hàng loạt</div>
            <h1 className="rp-display">Đổi đuôi & nén ảnh.</h1>
            <p className="rp-lead">
                Chọn một hoặc nhiều ảnh cùng lúc, đổi định dạng, chỉnh chất lượng nén và tải về ngay trên trình duyệt.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="rp-label !mb-0">Ảnh đầu vào</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearFiles}
                                    className="text-xs font-medium text-[#76716f] underline cursor-pointer bg-transparent border-0"
                                >
                                    Xóa
                                </button>
                            )}
                        </div>

                        <label
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={onDrop}
                            className={`rp-dropzone ${isDragging ? "is-dragging" : ""}`}
                        >
                            <span className="rp-dropzone-name">
                                {files.length === 0
                                    ? "Kéo thả một hoặc nhiều ảnh vào đây"
                                    : files.length === 1
                                        ? files[0].name
                                        : `Đã chọn ${files.length} ảnh`}
                            </span>
                            <span className="rp-dropzone-hint">
                                {files.length > 0
                                    ? `Tổng gốc: ${formatBytes(
                                        files.reduce((sum, f) => sum + f.size, 0)
                                    )} · Bấm để chọn lại`
                                    : "Hỗ trợ chọn nhiều tệp PNG, JPG, WEBP cùng lúc"}
                            </span>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={onChange}
                                className="hidden"
                            />
                        </label>

                        {files.length > 0 && (
                            <p className="mt-2 text-xs text-[#52545a]">
                                Định dạng đầu vào:{" "}
                                <strong className="font-medium text-[#0e0e0f]">
                                    {Array.from(new Set(files.map(detectInputFormat))).join(", ")}
                                </strong>
                            </p>
                        )}
                    </div>

                    {/* Định dạng đích */}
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

                    {/* Chất lượng nén */}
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
                                style={{ accentColor: "#ff764c" }}
                            />
                        </div>
                    )}

                    {/* Danh sách nếu chọn nhiều ảnh */}
                    {results.length > 1 && (
                        <div>
                            <span className="rp-label">
                                Danh sách ảnh ({results.length})
                            </span>
                            <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                {results.map((item, idx) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setSelectedIndex(idx)}
                                        className={`w-full flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-left text-xs transition cursor-pointer ${idx === selectedIndex
                                            ? "border-[#0e0e0f] bg-[#faf6f1] font-medium"
                                            : "border-[#dfddd8] bg-white hover:bg-[#faf6f1]"
                                            }`}
                                    >
                                        <span className="truncate text-[#0e0e0f]">
                                            {item.outputName}{" "}
                                            <span className="text-[#76716f]">
                                                ({item.inputFormat})
                                            </span>
                                        </span>
                                        <span className="shrink-0 text-[#52545a]">
                                            {formatBytes(item.originalSize)} →{" "}
                                            {formatBytes(item.convertedSize)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Khung preview & tải */}
                <div className="rp-card-coral">
                    <div className="space-y-1 text-xs font-medium text-[#1a1919]">
                        <div className="flex items-center justify-between gap-2">
                            <span>
                                {activeItem
                                    ? `${activeItem.inputFormat} → ${targetFormat === "jpeg" ? "JPG" : targetFormat.toUpperCase()}`
                                    : "Xem trước"}
                            </span>
                            <span className="text-[#52545a]">
                                {activeItem ? `${activeItem.width} × ${activeItem.height}px` : "—"}
                            </span>
                        </div>
                        <div className="text-[#52545a]">
                            {activeItem
                                ? `Dung lượng: ${formatBytes(activeItem.originalSize)} → ${formatBytes(
                                    activeItem.convertedSize
                                )}${diffPercent !== null
                                    ? ` (${diffPercent > 0 ? `+${diffPercent}%` : `${diffPercent}%`})`
                                    : ""
                                }`
                                : "Chưa có ảnh"}
                        </div>
                    </div>

                    <div className="rp-preview-frame">
                        {activeItem ? (
                            <img src={activeItem.dataUrl} alt={activeItem.outputName} />
                        ) : (
                            <span className="text-xs text-[#76716f]">
                                Chọn ảnh bên trái để xem trước
                            </span>
                        )}
                    </div>

                    {results.length > 1 ? (
                        <div className="rp-btn-row">
                            <button
                                type="button"
                                onClick={() => activeItem && downloadItem(activeItem)}
                                disabled={!activeItem}
                                className="rp-btn-outline"
                            >
                                Tải ảnh này
                            </button>
                            <button
                                type="button"
                                onClick={downloadAll}
                                className="rp-btn-primary"
                            >
                                Tải tất cả ({results.length})
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => activeItem && downloadItem(activeItem)}
                            disabled={!activeItem}
                            className="rp-btn-primary w-full"
                        >
                            {activeItem
                                ? `Tải ${targetFormat === "jpeg" ? "JPG" : targetFormat.toUpperCase()}`
                                : "Tải ảnh"}
                        </button>
                    )}

                    {notice && (
                        <p className="mt-3 text-center text-xs font-medium text-[#0e0e0f]">
                            {notice}
                        </p>
                    )}
                </div>
            </div>

            <aside className="rp-note-card" aria-label="Lưu ý về định dạng và nền ảnh">
                <h2 className="rp-note-title">Lưu ý khi đổi định dạng & nền ảnh</h2>
                <ul className="rp-note-list">
                    <li>
                        <strong>Có nền → đổi sang PNG hoặc WEBP:</strong> Giữ nguyên là có
                        nền.
                    </li>
                    <li>
                        <strong>
                            Không có nền (trong suốt) → đổi sang PNG hoặc WEBP:
                        </strong>{" "}
                        Giữ nguyên là không có nền.
                    </li>
                    <li>
                        <strong>Không có nền (trong suốt) → đổi sang JPG:</strong> JPG không
                        hỗ trợ trong suốt nên sẽ tự lót nền (mặc định màu trắng) thành ảnh
                        có nền.
                    </li>
                </ul>
            </aside>
        </div>
    );
}