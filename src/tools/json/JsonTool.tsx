"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { Dropzone } from "@/components/ui/Dropzone";
import { FieldError } from "@/components/ui/FieldError";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { useToast } from "@/hooks/useToast";
import { downloadText } from "@/lib/download";
import {
    CheckIcon,
    CodeIcon,
    CopyIcon,
    DownloadIcon,
} from "@/components/icons";
import {
    formatJson,
    minifyJson,
    SAMPLE_JSON,
    validateJson,
} from "./json-engine";

export function JsonTool() {
    const { t } = useApp();
    const j = t.jsonWorkspace;
    const { notice, showToast } = useToast();

    const [rawInput, setRawInput] = useState("");
    const [indent, setIndent] = useState<2 | 4>(2);
    const [sortKeys, setSortKeys] = useState(false);
    const [output, setOutput] = useState("");
    const [modeLabel, setModeLabel] = useState<"formatted" | "minified" | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const validation = useMemo(() => validateJson(rawInput), [rawInput]);

    function handleFormat() {
        const res = formatJson(rawInput, indent, sortKeys);
        if (!res.ok) {
            setOutput("");
            setModeLabel(null);
            // Syntax errors are already shown live with line/column under the input.
            setErrorMsg(res.error ? null : j.emptyError);
            return;
        }
        setOutput(res.value);
        setModeLabel("formatted");
        setErrorMsg(null);
    }

    function handleMinify() {
        const res = minifyJson(rawInput, sortKeys);
        if (!res.ok) {
            setOutput("");
            setModeLabel(null);
            setErrorMsg(res.error ? null : j.emptyError);
            return;
        }
        setOutput(res.value);
        setModeLabel("minified");
        setErrorMsg(null);
    }

    function refreshOutput(nextIndent: 2 | 4, nextSort: boolean) {
        if (!modeLabel || !rawInput.trim()) return;
        const res =
            modeLabel === "formatted"
                ? formatJson(rawInput, nextIndent, nextSort)
                : minifyJson(rawInput, nextSort);
        if (res.ok) {
            setOutput(res.value);
            setErrorMsg(null);
        } else {
            setOutput("");
        }
    }

    function handleIndentChange(spaces: 2 | 4) {
        setIndent(spaces);
        refreshOutput(spaces, sortKeys);
    }

    function handleToggleSortKeys() {
        const next = !sortKeys;
        setSortKeys(next);
        refreshOutput(indent, next);
    }

    function handleClear() {
        setRawInput("");
        setOutput("");
        setModeLabel(null);
        setErrorMsg(null);
        setFileName(null);
    }

    function handleLoadSample() {
        setRawInput(SAMPLE_JSON);
        setFileName(null);
        const res = formatJson(SAMPLE_JSON, indent, sortKeys);
        if (res.ok) {
            setOutput(res.value);
            setModeLabel("formatted");
            setErrorMsg(null);
        }
    }

    function handleFiles(files: File[]) {
        const file = files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onerror = () => setErrorMsg(j.fileReadError);
        reader.onload = () => {
            const text = typeof reader.result === "string" ? reader.result : "";
            setRawInput(text);
            setFileName(file.name);
            setOutput("");
            setModeLabel(null);
            setErrorMsg(null);
        };
        reader.readAsText(file);
    }

    async function handleCopy() {
        if (!output) return;
        try {
            await navigator.clipboard.writeText(output);
            showToast(j.copiedNotice);
        } catch {
            showToast(j.copyUnsupportedNotice);
        }
    }

    function handleDownload() {
        if (!output) return;
        downloadText(
            output,
            modeLabel === "minified" ? "vubox-minified.json" : "vubox-formatted.json",
            "application/json;charset=utf-8"
        );
        showToast(j.downloadedNotice);
    }

    const validationMessage =
        validation.status === "invalid"
            ? validation.line
                ? `${j.invalidPrefix} ${j.errorAtLine
                      .replace("{line}", String(validation.line))
                      .replace("{column}", String(validation.column ?? 1))} — ${validation.error}`
                : `${j.invalidPrefix} ${validation.error}`
            : null;

    return (
        <div>
            <div className="rp-eyebrow">{j.eyebrow}</div>
            <h1 className="rp-display">{j.title}</h1>
            <p className="rp-lead">{j.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <Dropzone accept=".json,application/json" onFiles={handleFiles}>
                        <span className="rp-dropzone-name">
                            {fileName ? j.loadedFile.replace("{name}", fileName) : j.dropPrompt}
                        </span>
                        <span className="rp-dropzone-hint">{j.dropHint}</span>
                    </Dropzone>

                    <div>
                        <div className="rp-inline-actions">
                            <label htmlFor="json-raw-input" className="rp-label">
                                {j.inputLabel}
                            </label>
                            <div className="rp-inline-actions-group">
                                <button
                                    type="button"
                                    onClick={handleLoadSample}
                                    className="rp-link-btn"
                                >
                                    {j.loadSampleBtn}
                                </button>
                                {rawInput && (
                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        className="rp-link-btn"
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
                            onChange={(e) => {
                                setRawInput(e.target.value);
                                setFileName(null);
                                setErrorMsg(null);
                            }}
                            placeholder={j.placeholder}
                            className="rp-input rp-code-input"
                        />

                        {validation.status === "valid" && (
                            <p className="rp-success rp-helper">
                                <CheckIcon size={14} />
                                {j.validMsg}
                            </p>
                        )}
                        {validationMessage && (
                            <p role="alert" className="rp-alert rp-helper">
                                {validationMessage}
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
                                    aria-pressed={indent === spaces}
                                    onClick={() => handleIndentChange(spaces)}
                                    className={`rp-chip ${indent === spaces ? "is-active" : ""}`}
                                >
                                    {spaces} {j.spacesUnit}
                                </button>
                            ))}
                            <button
                                type="button"
                                aria-pressed={sortKeys}
                                onClick={handleToggleSortKeys}
                                className={`rp-chip ${sortKeys ? "is-active" : ""}`}
                            >
                                {sortKeys && <CheckIcon size={13} />}
                                {j.sortKeysLabel}
                            </button>
                        </div>
                    </div>

                    <FieldError message={errorMsg} />

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            onClick={handleFormat}
                            className="rp-btn-primary"
                        >
                            <CodeIcon size={15} />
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

                <ResultPanel
                    title={j.resultTitle}
                    meta={
                        modeLabel === "formatted"
                            ? j.statusFormatted.replace("{indent}", String(indent))
                            : modeLabel === "minified"
                                ? j.statusMinified
                                : j.statusWaiting
                    }
                    notice={notice}
                >
                    <div className="rp-preview-frame is-code">
                        {output ? (
                            <pre>{output}</pre>
                        ) : (
                            <span className="rp-preview-empty">{j.emptyOutput}</span>
                        )}
                    </div>

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            disabled={!output}
                            onClick={handleCopy}
                            className="rp-btn-primary"
                        >
                            <CopyIcon size={15} />
                            {j.copyBtn}
                        </button>
                        <button
                            type="button"
                            disabled={!output}
                            onClick={handleDownload}
                            className="rp-btn-outline"
                        >
                            <DownloadIcon size={15} />
                            {j.downloadBtn}
                        </button>
                    </div>
                </ResultPanel>
            </div>

            <aside className="rp-note-card" aria-label={j.noteAriaLabel}>
                <h2 className="rp-note-title">{j.noteTitle}</h2>
                <ul className="rp-note-list">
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
        </div>
    );
}
