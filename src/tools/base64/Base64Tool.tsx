"use client";

import { ChangeEvent, useMemo, useState } from "react";

type Base64Mode = "encode" | "decode";

function encodeUtf8ToBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function decodeBase64ToUtf8(b64: string): string {
    const cleaned = b64.includes(",") ? b64.split(",")[1].trim() : b64.trim();
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
}

export function Base64Tool() {
    const [mode, setMode] = useState<Base64Mode>("encode");
    const [inputText, setInputText] = useState("");
    const [fileName, setFileName] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [notice, setNotice] = useState("");

    const outputText = useMemo(() => {
        if (!inputText.trim()) return "";
        try {
            const res =
                mode === "encode"
                    ? encodeUtf8ToBase64(inputText)
                    : decodeBase64ToUtf8(inputText);
            return res;
        } catch {
            return "";
        }
    }, [inputText, mode]);

    const hasDecodeError = useMemo(() => {
        if (mode !== "decode" || !inputText.trim()) return false;
        try {
            decodeBase64ToUtf8(inputText);
            return false;
        } catch {
            return true;
        }
    }, [inputText, mode]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setErrorMsg(null);
        setFileName(file.name);

        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === "string" ? reader.result : "";
            if (mode === "encode") {
                const base64Part = result.includes(",") ? result.split(",")[1] : result;
                setInputText(base64Part);
            } else {
                setInputText(result);
            }
        };
        reader.readAsDataURL(file);
    }

    function handleClear() {
        setInputText("");
        setFileName(null);
        setErrorMsg(null);
    }

    async function handleCopy() {
        if (!outputText) return;
        try {
            await navigator.clipboard.writeText(outputText);
            flashNotice("Đã sao chép kết quả Base64.");
        } catch {
            flashNotice("Không thể sao chép tự động trên trình duyệt này.");
        }
    }

    function handleDownload() {
        if (!outputText) return;
        const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = mode === "encode" ? "vubox-encoded.txt" : "vubox-decoded.txt";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        flashNotice("Đã tải tệp kết quả.");
    }

    return (
        <div>
            <div className="rp-eyebrow">Base64 · UTF-8 · Encode & Decode</div>
            <h1 className="rp-display">Base64 Encode & Decode.</h1>
            <p className="rp-lead">
                Mã hóa và giải mã chuỗi văn bản UTF-8 (hỗ trợ tiếng Việt) hoặc tệp nhỏ ngay trên trình duyệt.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <span className="rp-label">Chế độ xử lý</span>
                        <div className="rp-seg" role="tablist">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === "encode"}
                                onClick={() => {
                                    setMode("encode");
                                    setErrorMsg(null);
                                }}
                                className={`rp-seg-btn ${mode === "encode" ? "is-active" : ""}`}
                            >
                                Mã hóa (Encode)
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === "decode"}
                                onClick={() => {
                                    setMode("decode");
                                    setErrorMsg(null);
                                }}
                                className={`rp-seg-btn ${mode === "decode" ? "is-active" : ""}`}
                            >
                                Giải mã (Decode)
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label htmlFor="b64-input" className="rp-label !mb-0">
                                {mode === "encode" ? "Văn bản cần mã hóa" : "Chuỗi Base64 cần giải mã"}
                            </label>
                            <div className="flex items-center gap-3">
                                <label
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-xs font-medium underline cursor-pointer"
                                >
                                    Chọn tệp
                                    <input
                                        type="file"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </label>
                                {inputText && (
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

                        {fileName && (
                            <p
                                style={{ color: "var(--color-pewter)" }}
                                className="mb-2 text-xs"
                            >
                                Tệp đã chọn: <strong>{fileName}</strong>
                            </p>
                        )}

                        <textarea
                            id="b64-input"
                            rows={9}
                            value={inputText}
                            onChange={(e) => {
                                setInputText(e.target.value);
                                setErrorMsg(null);
                            }}
                            placeholder={
                                mode === "encode"
                                    ? "Nhập nội dung văn bản..."
                                    : "Dán chuỗi Base64 vào đây..."
                            }
                            className="rp-input font-mono text-xs leading-relaxed resize-y"
                        />

                        {hasDecodeError && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                Chuỗi Base64 không hợp lệ hoặc bị thiếu ký tự padding.
                            </p>
                        )}
                        {errorMsg && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                {errorMsg}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside className="rp-note-card !mt-0 !p-5" aria-label="Lưu ý Base64">
                        <h2 className="rp-note-title !mb-2">Lưu ý khi dùng Base64</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>Hỗ trợ UTF-8:</strong> Mã hóa/giải mã đầy đủ tiếng Việt có dấu và ký tự đặc biệt.
                            </li>
                            <li>
                                <strong>Tiền tố Data URL:</strong> Khi giải mã chuỗi có dạng{" "}
                                <code>data:...;base64,</code>, công cụ tự tách phần dữ liệu sau dấu phẩy.
                            </li>
                            <li>
                                <strong>Kích thước tệp:</strong> Nên dùng với tệp nhẹ để trình duyệt xử lý mượt.
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                Kết quả
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {outputText ? `${outputText.length} ký tự` : "Chờ xử lý"}
                            </span>
                        </div>

                        <div className="rp-preview-frame !h-60 !items-stretch !justify-start !p-3">
                            {outputText ? (
                                <pre
                                    style={{ color: "var(--color-ink-black)" }}
                                    className="w-full h-full overflow-auto m-0 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap"
                                >
                                    {outputText}
                                </pre>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs text-center"
                                    >
                                        Nhập nội dung bên trái để xem kết quả.
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="rp-btn-row">
                            <button
                                type="button"
                                disabled={!outputText}
                                onClick={handleCopy}
                                className="rp-btn-primary"
                            >
                                Sao chép
                            </button>
                            <button
                                type="button"
                                disabled={!outputText}
                                onClick={handleDownload}
                                className="rp-btn-outline"
                            >
                                Tải .txt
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