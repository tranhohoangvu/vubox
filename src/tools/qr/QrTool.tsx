"use client";

import { useEffect, useState } from "react";
import { generateQrOutputs, QrMode } from "./qr-engine";

const PRESETS = [
    { name: "Ink", fg: "#0e0e0f", bg: "#ffffff" },
    { name: "Ember", fg: "#ff3c00", bg: "#ffffff" },
    { name: "Charcoal", fg: "#312e2e", bg: "#faf6f1" },
];

export function QrTool() {
    const [mode, setMode] = useState<QrMode>("url");
    const [input, setInput] = useState("https://example.com");
    const [fgColor, setFgColor] = useState("#0e0e0f");
    const [bgColor, setBgColor] = useState("#ffffff");
    const [notice, setNotice] = useState("");
    const [qrData, setQrData] = useState<{
        formattedValue: string;
        pngDataUrl: string;
        svgString: string;
    } | null>(null);

    useEffect(() => {
        let active = true;
        generateQrOutputs({ rawValue: input, mode, fgColor, bgColor }).then((res) => {
            if (active) setQrData(res);
        });
        return () => {
            active = false;
        };
    }, [input, mode, fgColor, bgColor]);

    function download(format: "png" | "svg") {
        if (!qrData) return;
        if (format === "png") {
            const a = document.createElement("a");
            a.href = qrData.pngDataUrl;
            a.download = "vubox-qr.png";
            a.click();
        } else {
            const blob = new Blob([qrData.svgString], {
                type: "image/svg+xml;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "vubox-qr.svg";
            a.click();
            URL.revokeObjectURL(url);
        }
        setNotice(`Đã tải ${format.toUpperCase()}`);
        window.setTimeout(() => setNotice(""), 2000);
    }

    return (
        <div>
            <div className="rp-eyebrow">Mã QR tĩnh · PNG & SVG</div>
            <h1 className="rp-display">Dán link. Ra mã QR ngay.</h1>
            <p className="rp-lead">
                Tạo mã QR tĩnh trực tiếp trên trình duyệt cho liên kết hoặc văn bản, không hết hạn và không lưu dữ liệu.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <span className="rp-label">Loại nội dung</span>
                        <div className="rp-seg">
                            <button
                                type="button"
                                onClick={() => setMode("url")}
                                className={`rp-seg-btn ${mode === "url" ? "is-active" : ""}`}
                            >
                                Link (URL)
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode("text")}
                                className={`rp-seg-btn ${mode === "text" ? "is-active" : ""}`}
                            >
                                Văn bản
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="rp-label !mb-0">
                                {mode === "url" ? "Đường dẫn" : "Văn bản"}
                            </label>
                            {input && (
                                <button
                                    type="button"
                                    onClick={() => setInput("")}
                                    className="text-xs font-medium text-[#76716f] underline cursor-pointer bg-transparent border-0"
                                >
                                    Xóa
                                </button>
                            )}
                        </div>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={mode === "url" ? "example.com" : "Nhập nội dung..."}
                            className="rp-input"
                        />
                        {qrData?.formattedValue && (
                            <p className="mt-2 truncate text-xs text-[#76716f]">
                                {qrData.formattedValue}
                            </p>
                        )}
                    </div>

                    <div>
                        <span className="rp-label">Màu mã QR</span>
                        <div className="rp-chips">
                            {PRESETS.map((p) => {
                                const active = fgColor.toLowerCase() === p.fg.toLowerCase();
                                return (
                                    <button
                                        key={p.name}
                                        type="button"
                                        onClick={() => {
                                            setFgColor(p.fg);
                                            setBgColor(p.bg);
                                        }}
                                        className={`rp-chip ${active ? "is-active" : ""}`}
                                    >
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: p.fg }}
                                        />
                                        <span>{p.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="rp-card-coral">
                    <div className="flex items-center justify-between text-xs font-medium text-[#1a1919]">
                        <span>Xem trước trực tiếp</span>
                        <span>512 × 512px</span>
                    </div>

                    <div className="rp-preview-frame">
                        {qrData?.pngDataUrl ? (
                            <img src={qrData.pngDataUrl} alt="Mã QR" />
                        ) : (
                            <span className="text-xs text-[#76716f]">Nhập nội dung để tạo QR</span>
                        )}
                    </div>

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            onClick={() => download("png")}
                            disabled={!qrData}
                            className="rp-btn-primary"
                        >
                            Tải PNG
                        </button>
                        <button
                            type="button"
                            onClick={() => download("svg")}
                            disabled={!qrData}
                            className="rp-btn-outline"
                        >
                            Tải SVG
                        </button>
                    </div>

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