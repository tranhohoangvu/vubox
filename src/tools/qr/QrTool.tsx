"use client";

import { useEffect, useState } from "react";
import {
    generateQrOutputs,
    normalizeAndValidateUrl,
    QrMode,
    WifiEncryption,
} from "./qr-engine";

const CODE_COLORS = [
    { name: "Đen", value: "#0e0e0f" },
    { name: "San hô", value: "#e25d33" },
];

const BG_COLORS = [
    { name: "Trắng", value: "#ffffff" },
    { name: "Kem", value: "#faf6f1" },
];

const SIZES = [512, 1024, 2048];

export function QrTool() {
    const [mode, setMode] = useState<QrMode>("url");
    const [input, setInput] = useState("");
    const [ssid, setSsid] = useState("");
    const [wifiPassword, setWifiPassword] = useState("");
    const [encryption, setEncryption] = useState<WifiEncryption>("WPA");

    const [fgColor, setFgColor] = useState("#0e0e0f");
    const [bgColor, setBgColor] = useState("#ffffff");
    const [size, setSize] = useState<number>(512);
    const [notice, setNotice] = useState("");

    const [qrData, setQrData] = useState<{
        formattedValue: string;
        pngDataUrl: string;
        svgString: string;
    } | null>(null);

    const urlCheck =
        mode === "url" && input.trim().length > 0
            ? normalizeAndValidateUrl(input)
            : { valid: true, normalizedUrl: "" };

    useEffect(() => {
        let active = true;
        generateQrOutputs({
            mode,
            rawValue: input,
            wifi: { ssid, password: wifiPassword, encryption },
            fgColor,
            bgColor,
            size,
        }).then((res) => {
            if (active) setQrData(res);
        });
        return () => {
            active = false;
        };
    }, [mode, input, ssid, wifiPassword, encryption, fgColor, bgColor, size]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2200);
    }

    function resetColors() {
        setFgColor("#0e0e0f");
        setBgColor("#ffffff");
    }

    const isDefaultColors =
        fgColor.toLowerCase() === "#0e0e0f" &&
        bgColor.toLowerCase() === "#ffffff";

    function download(format: "png" | "svg") {
        if (!qrData) return;
        if (format === "png") {
            const a = document.createElement("a");
            a.href = qrData.pngDataUrl;
            a.download = `vubox-qr-${size}px.png`;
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
        flashNotice(`Đã tải ${format.toUpperCase()}`);
    }

    async function copyImage() {
        if (!qrData?.pngDataUrl) return;
        try {
            const res = await fetch(qrData.pngDataUrl);
            const blob = await res.blob();
            await navigator.clipboard.write([
                new ClipboardItem({ [blob.type]: blob }),
            ]);
            flashNotice("Đã copy ảnh QR vào clipboard");
        } catch {
            flashNotice("Trình duyệt chưa hỗ trợ copy ảnh trực tiếp");
        }
    }

    return (
        <div>
            <div className="rp-eyebrow">Mã QR tĩnh · URL · Văn bản · Wi-Fi</div>
            <h1 className="rp-display">Tạo mã QR linh hoạt.</h1>
            <p className="rp-lead">
                Tạo mã QR tĩnh vĩnh viễn cho đường dẫn, văn bản hoặc kết nối Wi-Fi. Tùy chỉnh màu, kích thước xuất và copy nhanh.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <span className="rp-label">Loại mã QR</span>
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
                            <button
                                type="button"
                                onClick={() => setMode("wifi")}
                                className={`rp-seg-btn ${mode === "wifi" ? "is-active" : ""}`}
                            >
                                Wi-Fi
                            </button>
                        </div>
                    </div>

                    {mode === "wifi" ? (
                        <div className="rp-stack">
                            <div>
                                <label className="rp-label">Tên mạng Wi-Fi (SSID)</label>
                                <input
                                    type="text"
                                    value={ssid}
                                    onChange={(e) => setSsid(e.target.value)}
                                    placeholder="Ví dụ: VuBox_5G"
                                    className="rp-input"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="rp-label">Bảo mật</label>
                                    <select
                                        value={encryption}
                                        onChange={(e) =>
                                            setEncryption(e.target.value as WifiEncryption)
                                        }
                                        className="rp-input"
                                    >
                                        <option value="WPA">WPA / WPA2</option>
                                        <option value="WEP">WEP</option>
                                        <option value="nopass">Không mật khẩu</option>
                                    </select>
                                </div>

                                {encryption !== "nopass" && (
                                    <div>
                                        <label className="rp-label">Mật khẩu Wi-Fi</label>
                                        <input
                                            type="text"
                                            value={wifiPassword}
                                            onChange={(e) => setWifiPassword(e.target.value)}
                                            placeholder="Nhập mật khẩu..."
                                            className="rp-input"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="rp-label !mb-0">
                                    {mode === "url" ? "Đường dẫn" : "Nội dung văn bản"}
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
                                placeholder={
                                    mode === "url"
                                        ? "Ví dụ: https://example.com"
                                        : "Nhập nội dung bất kỳ..."
                                }
                                className="rp-input"
                            />
                            {mode === "url" && input.trim().length > 0 && !urlCheck.valid && (
                                <p className="mt-2 text-xs text-[#e25d33]">
                                    Vui lòng nhập đường dẫn hợp lệ (ví dụ: example.com hoặc https://example.com).
                                </p>
                            )}
                        </div>
                    )}

                    {/* Màu sắc: phân cấp rõ mục cha và hai mục con */}
                    <div className="rp-stack !gap-3">
                        <div className="flex items-center justify-between">
                            <span className="rp-label !mb-0">Màu sắc</span>
                            <button
                                type="button"
                                onClick={resetColors}
                                disabled={isDefaultColors}
                                className="text-xs font-medium text-[#52545a] underline cursor-pointer bg-transparent border-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                            >
                                Mặc định đen trắng
                            </button>
                        </div>

                        <div className="pl-3.5 border-l border-[#dfddd8] space-y-3.5">
                            <div>
                                <span className="rp-label text-xs text-[#52545a]">
                                    · Màu mã
                                </span>
                                <div className="rp-chips items-center">
                                    {CODE_COLORS.map((c) => {
                                        const active =
                                            fgColor.toLowerCase() === c.value.toLowerCase();
                                        return (
                                            <button
                                                key={c.name}
                                                type="button"
                                                onClick={() => setFgColor(c.value)}
                                                className={`rp-chip ${active ? "is-active" : ""}`}
                                            >
                                                <span
                                                    className="rp-chip-dot"
                                                    style={{ backgroundColor: c.value }}
                                                />
                                                <span>{c.name}</span>
                                            </button>
                                        );
                                    })}

                                    <label className="rp-chip cursor-pointer">
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: fgColor }}
                                        />
                                        <span>Tùy chọn</span>
                                        <input
                                            type="color"
                                            value={fgColor}
                                            onChange={(e) => setFgColor(e.target.value)}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <span className="rp-label text-xs text-[#52545a]">
                                    · Màu nền
                                </span>
                                <div className="rp-chips items-center">
                                    {BG_COLORS.map((b) => {
                                        const active =
                                            bgColor.toLowerCase() === b.value.toLowerCase();
                                        return (
                                            <button
                                                key={b.name}
                                                type="button"
                                                onClick={() => setBgColor(b.value)}
                                                className={`rp-chip ${active ? "is-active" : ""}`}
                                            >
                                                <span
                                                    className="rp-chip-dot"
                                                    style={{ backgroundColor: b.value }}
                                                />
                                                <span>{b.name}</span>
                                            </button>
                                        );
                                    })}

                                    <label className="rp-chip cursor-pointer">
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: bgColor }}
                                        />
                                        <span>Tùy chọn</span>
                                        <input
                                            type="color"
                                            value={bgColor}
                                            onChange={(e) => setBgColor(e.target.value)}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <span className="rp-label">Độ phân giải PNG</span>
                        <div className="rp-chips">
                            {SIZES.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setSize(s)}
                                    className={`rp-chip ${size === s ? "is-active" : ""}`}
                                >
                                    {s} × {s}px
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="rp-card-coral">
                    <div className="flex items-center justify-between text-xs font-medium text-[#1a1919]">
                        <span>Xem trước trực tiếp</span>
                        <span>{size} × {size}px</span>
                    </div>

                    <div className="rp-preview-frame">
                        {qrData?.pngDataUrl ? (
                            <img src={qrData.pngDataUrl} alt="Mã QR" />
                        ) : (
                            <span className="text-xs text-[#76716f]">
                                {mode === "wifi"
                                    ? "Nhập tên Wi-Fi để tạo mã QR"
                                    : mode === "url"
                                        ? "Nhập đường dẫn hợp lệ để tạo mã QR"
                                        : "Nhập nội dung để tạo QR"}
                            </span>
                        )}
                    </div>

                    <div className="space-y-2.5">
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

                        <button
                            type="button"
                            onClick={copyImage}
                            disabled={!qrData}
                            className="rp-btn-outline w-full"
                        >
                            Copy ảnh QR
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