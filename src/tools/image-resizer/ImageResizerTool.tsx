"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import { detectInputFormat, formatBytes } from "../image-converter/image-engine";
import {
    calcHeightFromWidth,
    calcWidthFromHeight,
    readImageDimensions,
    ResizeImageResult,
    ResizeOutputFormat,
    resizeSingleImage,
} from "./resizer-engine";

const OUTPUT_FORMATS: { id: ResizeOutputFormat; label: string }[] = [
    { id: "webp", label: "WEBP" },
    { id: "jpeg", label: "JPG" },
    { id: "png", label: "PNG" },
];

export function ImageResizerTool() {
    const [files, setFiles] = useState<File[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number>(0);

    const [originalDims, setOriginalDims] = useState<{ width: number; height: number } | null>(null);
    const [baseRatio, setBaseRatio] = useState<number>(1);
    const [lockRatio, setLockRatio] = useState<boolean>(true);
    const [targetWidth, setTargetWidth] = useState<number>(1200);
    const [targetHeight, setTargetHeight] = useState<number>(800);

    const [outputFormat, setOutputFormat] = useState<ResizeOutputFormat>("webp");
    const [quality, setQuality] = useState<number>(0.9);

    const [results, setResults] = useState<ResizeImageResult[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [notice, setNotice] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    async function applyFileDimensions(file: File, keepCurrentLock = true) {
        const dims = await readImageDimensions(file);
        const ratio = dims.width && dims.height ? dims.width / dims.height : 1;
        setOriginalDims(dims);
        setBaseRatio(ratio);
        setTargetWidth(dims.width);
        setTargetHeight(dims.height);
        if (!keepCurrentLock) {
            setLockRatio(true);
        }
    }

    function addFiles(picked: FileList | null) {
        if (!picked) return;
        const valid = Array.from(picked).filter((f) => f.type.startsWith("image/"));
        if (valid.length === 0) return;

        setFiles(valid);
        setSelectedIndex(0);
        void applyFileDimensions(valid[0], true);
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
        setOriginalDims(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    function handleWidthChange(raw: string) {
        const nextW = Math.max(1, Number(raw) || 1);
        setTargetWidth(nextW);
        if (lockRatio) {
            setTargetHeight(calcHeightFromWidth(nextW, baseRatio));
        }
    }

    function handleHeightChange(raw: string) {
        const nextH = Math.max(1, Number(raw) || 1);
        setTargetHeight(nextH);
        if (lockRatio) {
            setTargetWidth(calcWidthFromHeight(nextH, baseRatio));
        }
    }

    function handleToggleLock() {
        const nextLock = !lockRatio;
        setLockRatio(nextLock);
        if (nextLock) {
            setTargetHeight(calcHeightFromWidth(targetWidth, baseRatio));
        }
    }

    async function resetToOriginalSize() {
        if (files.length === 0) return;
        const targetFile = files[selectedIndex] ?? files[0];
        await applyFileDimensions(targetFile, false);
    }

    useEffect(() => {
        if (files.length === 0) {
            setResults([]);
            return;
        }

        let cancelled = false;
        Promise.all(
            files.map((f) =>
                resizeSingleImage(f, targetWidth, targetHeight, outputFormat, quality)
            )
        ).then((items) => {
            if (!cancelled) {
                setResults(items);
                setSelectedIndex((prev) => (prev < items.length ? prev : 0));
            }
        });

        return () => {
            cancelled = true;
        };
    }, [files, targetWidth, targetHeight, outputFormat, quality]);

    function downloadItem(item: ResizeImageResult) {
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

    return (
        <div>
            <div className="rp-eyebrow">Resize · Tỉ lệ khung hình · Hàng loạt</div>
            <h1 className="rp-display">Thay đổi kích thước ảnh.</h1>
            <p className="rp-lead">
                Nhập chiều rộng hoặc chiều cao tùy chỉnh, chọn cặp tỉ lệ gợi ý và giữ tỉ lệ mặc định an toàn ngay trên trình duyệt.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="rp-label !mb-0">Ảnh đầu vào</span>
                            {files.length > 0 && (
                                <p className="mt-2 text-xs text-[#52545a]">
                                    Định dạng gốc:{" "}
                                    <strong className="font-medium text-[#0e0e0f]">
                                        {Array.from(new Set(files.map(detectInputFormat))).join(", ")}
                                    </strong>
                                    {originalDims && (
                                        <>
                                            {" · "}Kích thước gốc:{" "}
                                            <strong className="font-medium text-[#0e0e0f]">
                                                {originalDims.width} × {originalDims.height}px
                                            </strong>
                                        </>
                                    )}
                                </p>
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

                    {/* Nhập chiều rộng & chiều cao + checkbox giữ tỉ lệ */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="rp-label !mb-0">Kích thước mong muốn (px)</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={resetToOriginalSize}
                                    className="text-xs font-medium text-[#76716f] underline cursor-pointer bg-transparent border-0"
                                >
                                    Kích thước gốc
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="rp-label text-xs text-[#52545a]">Chiều rộng</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={targetWidth}
                                    onChange={(e) => handleWidthChange(e.target.value)}
                                    className="rp-input"
                                />
                            </div>
                            <div>
                                <label className="rp-label text-xs text-[#52545a]">Chiều cao</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={targetHeight}
                                    onChange={(e) => handleHeightChange(e.target.value)}
                                    className="rp-input"
                                />
                            </div>
                        </div>

                        <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#312e2e] cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={lockRatio}
                                onChange={handleToggleLock}
                                className="h-4 w-4 rounded cursor-pointer"
                                style={{ accentColor: "#ff764c" }}
                            />
                            <span>Giữ tỉ lệ khung hình</span>
                        </label>
                    </div>

                    {/* Định dạng xuất */}
                    <div>
                        <span className="rp-label">Định dạng xuất</span>
                        <div className="rp-chips">
                            {OUTPUT_FORMATS.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => setOutputFormat(f.id)}
                                    className={`rp-chip ${outputFormat === f.id ? "is-active" : ""}`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {outputFormat !== "png" && (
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

                    {results.length > 1 && (
                        <div>
                            <span className="rp-label">Danh sách ảnh ({results.length})</span>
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
                                            <span className="text-[#76716f]">({item.inputFormat})</span>
                                        </span>
                                        <span className="shrink-0 text-[#52545a]">
                                            {item.width}×{item.height}px
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="rp-card-coral">
                    <div className="space-y-1 text-xs font-medium text-[#1a1919]">
                        <div className="flex items-center justify-between gap-2">
                            <span>
                                {activeItem
                                    ? `${activeItem.inputFormat} → ${outputFormat === "jpeg" ? "JPG" : outputFormat.toUpperCase()}`
                                    : "Xem trước"}
                            </span>
                            <span className="text-[#52545a]">
                                {activeItem ? `${activeItem.width} × ${activeItem.height}px` : "—"}
                            </span>
                        </div>
                        <div className="text-[#52545a]">
                            {activeItem
                                ? `Gốc: ${activeItem.originalWidth}×${activeItem.originalHeight}px · ${formatBytes(
                                    activeItem.originalSize
                                )} → ${formatBytes(activeItem.resizedSize)}`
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
                                ? `Tải ${outputFormat === "jpeg" ? "JPG" : outputFormat.toUpperCase()}`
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

            <aside className="rp-note-card" aria-label="Gợi ý kích thước theo tỉ lệ phổ biến">
                <h2 className="rp-note-title">Gợi ý kích thước theo tỉ lệ phổ biến (rộng × cao)</h2>
                <ul className="rp-note-list">
                    <li>
                        <strong>Vuông (1:1):</strong> 500 × 500px; 800 × 800px; 1080 × 1080px; 2048 × 2048px.
                    </li>
                    <li>
                        <strong>Ngang phổ thông (4:3) [rộng × cao]:</strong> 800 × 600px; 1024 × 768px; 1200 × 900px; 1600 × 1200px.
                    </li>
                    <li>
                        <strong>Màn hình / Ảnh bìa ngang (16:9) [rộng × cao]:</strong> 1280 × 720px; 1600 × 900px; 1920 × 1080px.
                    </li>
                    <li>
                        <strong>Ảnh dọc (3:4) [rộng × cao]:</strong> 750 × 1000px; 900 × 1200px; 1080 × 1440px.
                    </li>
                </ul>
            </aside>
        </div>
    );
}