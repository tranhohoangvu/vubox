"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { Dropzone } from "@/components/ui/Dropzone";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { useToast } from "@/hooks/useToast";
import { downloadText } from "@/lib/download";
import {
    applyTransform,
    computeTextStats,
    type TextTransformAction,
} from "./text-engine";

export function TextTool() {
    const { t } = useApp();
    const tx = t.textWorkspace;
    const { notice, showToast } = useToast();

    const [sourceText, setSourceText] = useState("");
    const [transformedText, setTransformedText] = useState("");
    const [activeAction, setActiveAction] = useState<TextTransformAction | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const stats = useMemo(() => computeTextStats(sourceText), [sourceText]);

    const actionLabels: Record<TextTransformAction, string> = {
        upper: tx.actionUpper,
        lower: tx.actionLower,
        capitalize: tx.actionCapitalize,
        slug: tx.actionSlug,
        "clean-spaces": tx.actionCleanSpaces,
    };

    function formatReadingTime(seconds: number) {
        if (seconds < 60) {
            return tx.readingSeconds.replace("{seconds}", String(seconds));
        }
        const minutes = Math.floor(seconds / 60);
        const rest = seconds % 60;
        return tx.readingMinutes
            .replace("{minutes}", String(minutes))
            .replace("{seconds}", String(rest));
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
        setFileName(null);
        setErrorMsg(null);
    }

    function handleFiles(files: File[]) {
        const file = files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onerror = () => setErrorMsg(tx.fileReadError);
        reader.onload = () => {
            const text = typeof reader.result === "string" ? reader.result : "";
            setSourceText(text);
            setFileName(file.name);
            setErrorMsg(null);
            if (activeAction) {
                setTransformedText(applyTransform(text, activeAction));
            } else {
                setTransformedText("");
            }
        };
        reader.readAsText(file);
    }

    async function handleCopyResult() {
        const target = transformedText || sourceText;
        if (!target) return;
        try {
            await navigator.clipboard.writeText(target);
            showToast(tx.copiedNotice);
        } catch {
            showToast(tx.copyUnsupportedNotice);
        }
    }

    const displayOutput = transformedText || sourceText;

    function handleDownload() {
        if (!displayOutput) return;
        downloadText(
            displayOutput,
            activeAction === "slug" ? "vubox-slug.txt" : "vubox-text.txt"
        );
        showToast(tx.downloadedNotice);
    }

    const statCards = [
        { label: tx.statWords, value: stats.words },
        { label: tx.statChars, value: stats.charsWithSpaces },
        { label: tx.statNoSpaces, value: stats.charsNoSpaces },
        { label: tx.statLines, value: stats.lines },
        { label: tx.statSentences, value: stats.sentences },
        { label: tx.statParagraphs, value: stats.paragraphs },
        { label: tx.statReadingTime, value: formatReadingTime(stats.readingSeconds) },
    ];

    return (
        <div>
            <div className="rp-eyebrow">{tx.eyebrow}</div>
            <h1 className="rp-display">{tx.title}</h1>
            <p className="rp-lead">{tx.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <Dropzone accept=".txt,text/plain" onFiles={handleFiles}>
                        <span className="rp-dropzone-name">
                            {fileName ? tx.loadedFile.replace("{name}", fileName) : tx.dropPrompt}
                        </span>
                        <span className="rp-dropzone-hint">{tx.dropHint}</span>
                    </Dropzone>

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
                                setFileName(null);
                                setErrorMsg(null);
                                if (activeAction) {
                                    setTransformedText(applyTransform(e.target.value, activeAction));
                                }
                            }}
                            placeholder={tx.placeholder}
                            className="rp-input text-sm leading-relaxed resize-y"
                        />
                        {errorMsg && (
                            <p role="alert" className="rp-alert mt-2 text-xs font-medium">
                                {errorMsg}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {statCards.map((item) => (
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

                <ResultPanel
                    title={tx.resultTitle}
                    meta={
                        activeAction
                            ? tx.appliedPrefix.replace("{action}", actionLabels[activeAction])
                            : tx.currentTextLabel
                    }
                    notice={notice}
                >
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
                </ResultPanel>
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
