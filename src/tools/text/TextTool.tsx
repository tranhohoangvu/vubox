"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import {
    applyTransform,
    computeTextStats,
    type TextTransformAction,
} from "./text-engine";

export function TextTool() {
    const { t } = useApp();
    const tx = t.textWorkspace;

    const [sourceText, setSourceText] = useState("");
    const [transformedText, setTransformedText] = useState("");
    const [activeAction, setActiveAction] = useState<TextTransformAction | null>(null);
    const [notice, setNotice] = useState("");

    const stats = useMemo(() => computeTextStats(sourceText), [sourceText]);

    const actionLabels: Record<TextTransformAction, string> = {
        upper: tx.actionUpper,
        lower: tx.actionLower,
        capitalize: tx.actionCapitalize,
        slug: tx.actionSlug,
        "clean-spaces": tx.actionCleanSpaces,
    };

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
            flashNotice(tx.copiedNotice);
        } catch {
            flashNotice(tx.copyUnsupportedNotice);
        }
    }

    const displayOutput = transformedText || sourceText;

    function handleDownload() {
        if (!displayOutput) return;
        const blob = new Blob([displayOutput], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = activeAction === "slug" ? "vubox-slug.txt" : "vubox-text.txt";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        flashNotice(tx.downloadedNotice);
    }

    return (
        <div>
            <div className="rp-eyebrow">{tx.eyebrow}</div>
            <h1 className="rp-display">{tx.title}</h1>
            <p className="rp-lead">{tx.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label htmlFor="text-tool-input" className="rp-label !mb-0">
                                {tx.inputLabel}
                            </label>
                            {sourceText && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    style={{ color: "var(--color-warm-gray)" }}
                                    className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                >
                                    {tx.clearBtn}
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
                            placeholder={tx.placeholder}
                            className="rp-input text-sm leading-relaxed resize-y"
                        />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                            { label: tx.statWords, value: stats.words },
                            { label: tx.statChars, value: stats.charsWithSpaces },
                            { label: tx.statNoSpaces, value: stats.charsNoSpaces },
                            { label: tx.statLines, value: stats.lines },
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
                        <span className="rp-label">{tx.transformLabel}</span>
                        <div className="rp-chips">
                            {(Object.keys(actionLabels) as TextTransformAction[]).map((id) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => handleTransform(id)}
                                    className={`rp-chip ${activeAction === id ? "is-active" : ""}`}
                                >
                                    {actionLabels[id]}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="rp-card-coral rp-result-sticky">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                            {tx.resultTitle}
                        </span>
                        <span className="text-xs font-medium opacity-80">
                            {activeAction
                                ? tx.appliedPrefix.replace("{action}", actionLabels[activeAction])
                                : tx.currentTextLabel}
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
                                    {tx.emptyOutput}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            disabled={!displayOutput}
                            onClick={handleCopyResult}
                            className="rp-btn-primary"
                        >
                            {tx.copyBtn}
                        </button>
                        <button
                            type="button"
                            disabled={!displayOutput}
                            onClick={handleDownload}
                            className="rp-btn-outline"
                        >
                            {tx.downloadBtn}
                        </button>
                    </div>

                    {notice && (
                        <p
                            role="status"
                            aria-live="polite"
                            className="mt-3 text-center text-xs font-semibold"
                        >
                            {notice}
                        </p>
                    )}
                </div>
            </div>

            <aside className="rp-note-card" aria-label={tx.noteAriaLabel}>
                <h2 className="rp-note-title">{tx.noteTitle}</h2>
                <ul className="rp-note-list">
                    <li>
                        <strong>{tx.note1Lead}</strong> {tx.note1Body}
                    </li>
                    <li>
                        <strong>{tx.note2Lead}</strong> {tx.note2Body}
                    </li>
                    <li>
                        <strong>{tx.note3Lead}</strong> {tx.note3Body}
                    </li>
                </ul>
            </aside>
        </div>
    );
}
