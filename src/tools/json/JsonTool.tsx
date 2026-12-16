"use client";

import { useMemo, useState } from "react";

const SAMPLE_JSON = `{
  "app": "VuBox",
  "clientSide": true,
  "tools": ["qr", "image-converter", "image-resizer", "pdf-tools", "json", "base64", "text", "password"]
}`;

export function JsonTool() {
    const [rawInput, setRawInput] = useState("");
    const [indent, setIndent] = useState<2 | 4>(2);
    const [output, setOutput] = useState("");
    const [modeLabel, setModeLabel] = useState<"formatted" | "minified" | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [notice, setNotice] = useState("");

    const validation = useMemo(() => {
        const trimmed = rawInput.trim();
        if (!trimmed) {
            return { status: "empty" as const, message: "" };
        }
        try {
            JSON.parse(trimmed);
            return { status: "valid" as const, message: "JSON hợp lệ" };
        } catch (err) {
            return {
                status: "invalid" as const,
                message: err instanceof Error ? err.message : "JSON không hợp lệ",
            };
        }
    }, [rawInput]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    function handleFormat() {
        const trimmed = rawInput.trim();
        if (!trimmed) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg("Vui lòng nhập hoặc dán nội dung JSON trước.");
            return;
        }
        try {
            const parsed = JSON.parse(trimmed);
            setOutput(JSON.stringify(parsed, null, indent));
            setModeLabel("formatted");
            setErrorMsg(null);
        } catch (err) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg(err instanceof Error ? err.message : "JSON không hợp lệ");
        }
    }

    function handleMinify() {
        const trimmed = rawInput.trim();
        if (!trimmed) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg("Vui lòng nhập hoặc dán nội dung JSON trước.");
            return;
        }
        try {
            const parsed = JSON.parse(trimmed);
            setOutput(JSON.stringify(parsed));
            setModeLabel("minified");
            setErrorMsg(null);
        } catch (err) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg(err instanceof Error ? err.message : "JSON không hợp lệ");
        }
    }

    function handleClear() {
        setRawInput("");
        setOutput("");
        setModeLabel(null);
        setErrorMsg(null);
    }

    function handleLoadSample() {
        setRawInput(SAMPLE_JSON);
        setOutput(JSON.stringify(JSON.parse(SAMPLE_JSON), null, indent));
        setModeLabel("formatted");
        setErrorMsg(null);
    }

    async function handleCopy() {
        if (!output) return;
        try {
            await navigator.clipboard.writeText(output);
            flashNotice("Đã sao chép JSON.");
        } catch {
            flashNotice("Không thể sao chép tự động trên trình duyệt này.");
        }
    }

    function handleDownload() {
        if (!output) return;
        const blob = new Blob([output], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = modeLabel === "minified" ? "vubox-minified.json" : "vubox-formatted.json";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        flashNotice("Đã tải tệp JSON.");
    }

    return (
        <div>
            <div className="rp-eyebrow">JSON · Format · Validate · Minify</div>
            <h1 className="rp-display">JSON Formatter & Validator.</h1>
            <p className="rp-lead">
                Định dạng, thu gọn và kiểm tra cú pháp JSON trực tiếp trên trình duyệt mà không gửi dữ liệu ra ngoài.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label htmlFor="json-raw-input" className="rp-label !mb-0">
                                JSON đầu vào
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleLoadSample}
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                >
                                    Dùng mẫu
                                </button>
                                {rawInput && (
                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                    >
                                        Xóa
                                    </button>
                                )}
                            </div>
                        </div>

                        <textarea
                            id="json-raw-input"
                            rows={11}
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                            placeholder='{"key": "value"}'
                            className="rp-input font-mono text-xs leading-relaxed resize-y"
                        />

                        {validation.status === "valid" && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                ✓ {validation.message}
                            </p>
                        )}
                        {validation.status === "invalid" && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                Lỗi cú pháp: {validation.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <span className="rp-label">Khoảng cách thụt lề</span>
                        <div className="rp-chips">
                            {([2, 4] as const).map((spaces) => (
                                <button
                                    key={spaces}
                                    type="button"
                                    onClick={() => setIndent(spaces)}
                                    className={`rp-chip ${indent === spaces ? "is-active" : ""}`}
                                >
                                    {spaces} spaces
                                </button>
                            ))}
                        </div>
                    </div>

                    {errorMsg && (
                        <p
                            style={{ color: "var(--color-burnt-rust)" }}
                            className="text-xs font-medium"
                        >
                            {errorMsg}
                        </p>
                    )}

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            onClick={handleFormat}
                            className="rp-btn-primary"
                        >
                            Định dạng JSON
                        </button>
                        <button
                            type="button"
                            onClick={handleMinify}
                            className="rp-btn-outline"
                        >
                            Thu gọn (Minify)
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside className="rp-note-card !mt-0 !p-5" aria-label="Lưu ý JSON">
                        <h2 className="rp-note-title !mb-2">Lưu ý khi xử lý JSON</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>Cú pháp chuẩn:</strong> Key và chuỗi phải dùng dấu nháy kép{" "}
                                <code>"</code>, không có dấu phẩy thừa ở cuối mảng/đối tượng.
                            </li>
                            <li>
                                <strong>Format & Minify:</strong> Chọn 2 hoặc 4 spaces để dễ đọc, hoặc thu gọn thành 1 dòng.
                            </li>
                            <li>
                                <strong>100% Client-side:</strong> Dữ liệu được xử lý trực tiếp trên trình duyệt.
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                Kết quả
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {modeLabel === "formatted"
                                    ? `Formatted (${indent} spaces)`
                                    : modeLabel === "minified"
                                        ? "Minified"
                                        : "Chờ xử lý"}
                            </span>
                        </div>

                        <div className="rp-preview-frame !h-60 !items-stretch !justify-start !p-3">
                            {output ? (
                                <pre
                                    style={{ color: "var(--color-ink-black)" }}
                                    className="w-full h-full overflow-auto m-0 font-mono text-xs leading-relaxed whitespace-pre"
                                >
                                    {output}
                                </pre>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs text-center"
                                    >
                                        Bấm Định dạng JSON hoặc Thu gọn để xem kết quả.
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="rp-btn-row">
                            <button
                                type="button"
                                disabled={!output}
                                onClick={handleCopy}
                                className="rp-btn-primary"
                            >
                                Sao chép
                            </button>
                            <button
                                type="button"
                                disabled={!output}
                                onClick={handleDownload}
                                className="rp-btn-outline"
                            >
                                Tải .json
                            </button>
                        </div>

                        {notice && (
                            <p className="mt-3 text-center text-xs font-semibold">{notice}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}