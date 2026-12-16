"use client";

import { useMemo, useState } from "react";

type TextTransformAction =
    | "upper"
    | "lower"
    | "capitalize"
    | "slug"
    | "clean-spaces";

function toVietnameseSlug(input: string): string {
    return input
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

function toTitleWords(input: string): string {
    return input.replace(/\S+/g, (word) => {
        const first = word.charAt(0).toLocaleUpperCase("vi-VN");
        const rest = word.slice(1).toLocaleLowerCase("vi-VN");
        return `${first}${rest}`;
    });
}

function cleanExtraSpaces(input: string): string {
    return input
        .split("\n")
        .map((line) => line.replace(/[ \t]+/g, " ").trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function applyTransform(text: string, action: TextTransformAction): string {
    switch (action) {
        case "upper":
            return text.toLocaleUpperCase("vi-VN");
        case "lower":
            return text.toLocaleLowerCase("vi-VN");
        case "capitalize":
            return toTitleWords(text);
        case "slug":
            return toVietnameseSlug(text);
        case "clean-spaces":
            return cleanExtraSpaces(text);
    }
}

export function TextTool() {
    const [sourceText, setSourceText] = useState("");
    const [transformedText, setTransformedText] = useState("");
    const [activeAction, setActiveAction] = useState<TextTransformAction | null>(null);
    const [notice, setNotice] = useState("");

    const stats = useMemo(() => {
        const charsWithSpaces = sourceText.length;
        const charsNoSpaces = sourceText.replace(/\s/g, "").length;
        const trimmed = sourceText.trim();
        const words = trimmed ? trimmed.split(/\s+/).length : 0;
        const lines = sourceText ? sourceText.split("\n").length : 0;
        return { charsWithSpaces, charsNoSpaces, words, lines };
    }, [sourceText]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    function handleTransform(action: TextTransformAction) {
        if (!sourceText.trim()) return;
        setActiveAction(action);
        setTransformedText(applyTransform(sourceText, action));
    }

    function handleClear() {
        setSourceText("");
        setTransformedText("");
        setActiveAction(null);
    }

    async function handleCopyResult() {
        const target = transformedText || sourceText;
        if (!target) return;
        try {
            await navigator.clipboard.writeText(target);
            flashNotice("Đã sao chép văn bản.");
        } catch {
            flashNotice("Không thể sao chép tự động trên trình duyệt này.");
        }
    }

    const displayOutput = transformedText || sourceText;

    return (
        <div>
            <div className="rp-eyebrow">Text · Word Counter · Case · Slug</div>
            <h1 className="rp-display">Đếm chữ & Xử lý văn bản.</h1>
            <p className="rp-lead">
                Đếm số từ, ký tự, số dòng và chuyển đổi chữ hoa/thường, tạo slug tiếng Việt hoặc dọn khoảng trắng.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label htmlFor="text-tool-input" className="rp-label !mb-0">
                                Văn bản đầu vào
                            </label>
                            {sourceText && (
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

                        <textarea
                            id="text-tool-input"
                            rows={9}
                            value={sourceText}
                            onChange={(e) => {
                                setSourceText(e.target.value);
                                if (activeAction) {
                                    setTransformedText(applyTransform(e.target.value, activeAction));
                                }
                            }}
                            placeholder="Nhập hoặc dán đoạn văn bản vào đây..."
                            className="rp-input text-sm leading-relaxed resize-y"
                        />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                            { label: "Từ", value: stats.words },
                            { label: "Ký tự", value: stats.charsWithSpaces },
                            { label: "Không dấu cách", value: stats.charsNoSpaces },
                            { label: "Số dòng", value: stats.lines },
                        ].map((item) => (
                            <div
                                key={item.label}
                                style={{
                                    backgroundColor: "var(--color-warm-canvas)",
                                    borderColor: "var(--color-sand)",
                                }}
                                className="rounded-2xl border px-3 py-2.5"
                            >
                                <div
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-[11px] font-medium"
                                >
                                    {item.label}
                                </div>
                                <div
                                    style={{ color: "var(--color-ink-black)" }}
                                    className="text-base font-semibold mt-0.5"
                                >
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <span className="rp-label">Biến đổi nhanh</span>
                        <div className="rp-chips">
                            {[
                                { id: "upper" as const, label: "VIẾT HOA" },
                                { id: "lower" as const, label: "viết thường" },
                                { id: "capitalize" as const, label: "Viết Hoa Chữ Đầu" },
                                { id: "slug" as const, label: "Tạo slug" },
                                { id: "clean-spaces" as const, label: "Dọn khoảng trắng" },
                            ].map((btn) => (
                                <button
                                    key={btn.id}
                                    type="button"
                                    onClick={() => handleTransform(btn.id)}
                                    className={`rp-chip ${activeAction === btn.id ? "is-active" : ""}`}
                                >
                                    {btn.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside className="rp-note-card !mt-0 !p-5" aria-label="Lưu ý xử lý văn bản">
                        <h2 className="rp-note-title !mb-2">Lưu ý đếm & xử lý văn bản</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>Cách đếm từ:</strong> Tách theo khoảng trắng/xuống dòng sau khi loại bỏ khoảng trắng đầu/cuối.
                            </li>
                            <li>
                                <strong>Tạo slug:</strong> Tự bỏ dấu tiếng Việt, chuyển <code>đ/Đ</code> thành <code>d</code> và nối bằng dấu gạch ngang.
                            </li>
                            <li>
                                <strong>Cập nhật trực tiếp:</strong> Khi đã chọn một kiểu biến đổi, sửa văn bản bên trái sẽ tự cập nhật kết quả.
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                Kết quả
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {activeAction ? `Đã áp dụng: ${activeAction}` : "Văn bản hiện tại"}
                            </span>
                        </div>

                        <div className="rp-preview-frame !h-60 !items-stretch !justify-start !p-3">
                            {displayOutput ? (
                                <pre
                                    style={{ color: "var(--color-ink-black)" }}
                                    className="w-full h-full overflow-auto m-0 text-xs leading-relaxed whitespace-pre-wrap break-words"
                                >
                                    {displayOutput}
                                </pre>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs text-center"
                                    >
                                        Nhập văn bản hoặc chọn kiểu biến đổi để xem kết quả.
                                    </span>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            disabled={!displayOutput}
                            onClick={handleCopyResult}
                            className="rp-btn-primary w-full"
                        >
                            Sao chép kết quả
                        </button>

                        {notice && (
                            <p className="mt-3 text-center text-xs font-semibold">{notice}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}