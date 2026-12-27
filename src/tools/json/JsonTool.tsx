"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { formatJson, minifyJson, SAMPLE_JSON, validateJson } from "./json-engine";

export function JsonTool() {
    const { t } = useApp();
    const j = t.jsonWorkspace;

    const [rawInput, setRawInput] = useState("");
    const [indent, setIndent] = useState<2 | 4>(2);
    const [output, setOutput] = useState("");
    const [modeLabel, setModeLabel] = useState<"formatted" | "minified" | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [notice, setNotice] = useState("");

    const validation = useMemo(() => validateJson(rawInput), [rawInput]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    function handleFormat() {
        const res = formatJson(rawInput, indent);
        if (!res.ok) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg(res.error || j.emptyError);
            return;
        }
        setOutput(res.value);
        setModeLabel("formatted");
        setErrorMsg(null);
    }

    function handleMinify() {
        const res = minifyJson(rawInput);
        if (!res.ok) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg(res.error || j.emptyError);
            return;
        }
        setOutput(res.value);
        setModeLabel("minified");
        setErrorMsg(null);
    }

    function handleClear() {
        setRawInput("");
        setOutput("");
        setModeLabel(null);
        setErrorMsg(null);
    }

    function handleLoadSample() {
        setRawInput(SAMPLE_JSON);
        const res = formatJson(SAMPLE_JSON, indent);
        if (res.ok) {
            setOutput(res.value);
            setModeLabel("formatted");
            setErrorMsg(null);
        }
    }

    async function handleCopy() {
        if (!output) return;
        try {
            await navigator.clipboard.writeText(output);
            flashNotice(j.copiedNotice);
        } catch {
            flashNotice(j.copyUnsupportedNotice);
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
        flashNotice(j.downloadedNotice);
    }

    return (
        <div>
            <div className="rp-eyebrow">{j.eyebrow}</div>
            <h1 className="rp-display">{j.title}</h1>
            <p className="rp-lead">{j.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label htmlFor="json-raw-input" className="rp-label !mb-0">
                                {j.inputLabel}
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleLoadSample}
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                >
                                    {j.loadSampleBtn}
                                </button>
                                {rawInput && (
                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                    >
                                        {j.clearBtn}
                                    </button>
                                )}
                            </div>
                        </div>

                        <textarea
                            id="json-raw-input"
                            rows={11}
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                            placeholder={j.placeholder}
                            className="rp-input font-mono text-xs leading-relaxed resize-y"
                        />

                        {validation.status === "valid" && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                ✓ {j.validMsg}
                            </p>
                        )}
                        {validation.status === "invalid" && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                {j.invalidPrefix} {validation.error}
                            </p>
                        )}
                    </div>

                    <div>
                        <span className="rp-label">{j.indentLabel}</span>
                        <div className="rp-chips">
                            {([2, 4] as const).map((spaces) => (
                                <button
                                    key={spaces}
                                    type="button"
                                    onClick={() => setIndent(spaces)}
                                    className={`rp-chip ${indent === spaces ? "is-active" : ""}`}
                                >
                                    {spaces} {j.spacesUnit}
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
                            {j.formatBtn}
                        </button>
                        <button
                            type="button"
                            onClick={handleMinify}
                            className="rp-btn-outline"
                        >
                            {j.minifyBtn}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside className="rp-note-card !mt-0 !p-5" aria-label={j.noteAriaLabel}>
                        <h2 className="rp-note-title !mb-2">{j.noteTitle}</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>{j.note1Lead}</strong> {j.note1Body}
                            </li>
                            <li>
                                <strong>{j.note2Lead}</strong> {j.note2Body}
                            </li>
                            <li>
                                <strong>{j.note3Lead}</strong> {j.note3Body}
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                {j.resultTitle}
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {modeLabel === "formatted"
                                    ? j.statusFormatted.replace("{indent}", String(indent))
                                    : modeLabel === "minified"
                                        ? j.statusMinified
                                        : j.statusWaiting}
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
                                        {j.emptyOutput}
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
                                {j.copyBtn}
                            </button>
                            <button
                                type="button"
                                disabled={!output}
                                onClick={handleDownload}
                                className="rp-btn-outline"
                            >
                                {j.downloadBtn}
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
