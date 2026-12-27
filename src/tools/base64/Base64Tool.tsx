"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import {
    Base64Mode,
    decodeBase64ToUtf8,
    encodeUtf8ToBase64,
    extractBase64Payload,
    MAX_BASE64_FILE_BYTES,
} from "./base64-engine";

export function Base64Tool() {
    const { t } = useApp();
    const b = t.base64Workspace;

    const [mode, setMode] = useState<Base64Mode>("encode");
    const [inputText, setInputText] = useState("");
    const [fileName, setFileName] = useState<string | null>(null);
    const [fileEncodedOutput, setFileEncodedOutput] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [notice, setNotice] = useState("");

    const { outputText, hasDecodeError } = useMemo(() => {
        if (mode === "encode" && fileEncodedOutput !== null) {
            return { outputText: fileEncodedOutput, hasDecodeError: false };
        }
        if (!inputText.trim()) {
            return { outputText: "", hasDecodeError: false };
        }
        try {
            const res =
                mode === "encode"
                    ? encodeUtf8ToBase64(inputText)
                    : decodeBase64ToUtf8(inputText);
            return { outputText: res, hasDecodeError: false };
        } catch {
            return {
                outputText: "",
                hasDecodeError: mode === "decode",
            };
        }
    }, [inputText, mode, fileEncodedOutput]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_BASE64_FILE_BYTES) {
            setErrorMsg(b.fileTooLargeError);
            e.target.value = "";
            return;
        }

        setErrorMsg(null);
        setFileName(file.name);

        const reader = new FileReader();
        reader.onerror = () => {
            setFileName(null);
            setFileEncodedOutput(null);
            setErrorMsg(b.fileReadError);
        };
        reader.onload = () => {
            const result = typeof reader.result === "string" ? reader.result : "";
            if (mode === "encode") {
                setInputText("");
                setFileEncodedOutput(extractBase64Payload(result));
            } else {
                setFileEncodedOutput(null);
                setInputText(result);
            }
        };
        reader.readAsDataURL(file);
        e.target.value = "";
    }

    function handleClear() {
        setInputText("");
        setFileName(null);
        setFileEncodedOutput(null);
        setErrorMsg(null);
    }

    async function handleCopy() {
        if (!outputText) return;
        try {
            await navigator.clipboard.writeText(outputText);
            flashNotice(b.copiedNotice);
        } catch {
            flashNotice(b.copyUnsupportedNotice);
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
        flashNotice(b.downloadedNotice);
    }

    return (
        <div>
            <div className="rp-eyebrow">{b.eyebrow}</div>
            <h1 className="rp-display">{b.title}</h1>
            <p className="rp-lead">{b.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <span className="rp-label">{b.modeLabel}</span>
                        <div className="rp-seg" role="tablist">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === "encode"}
                                onClick={() => {
                                    setMode("encode");
                                    setFileEncodedOutput(null);
                                    setErrorMsg(null);
                                }}
                                className={`rp-seg-btn ${mode === "encode" ? "is-active" : ""}`}
                            >
                                {b.modeEncode}
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === "decode"}
                                onClick={() => {
                                    setMode("decode");
                                    setFileEncodedOutput(null);
                                    setErrorMsg(null);
                                }}
                                className={`rp-seg-btn ${mode === "decode" ? "is-active" : ""}`}
                            >
                                {b.modeDecode}
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <label htmlFor="b64-input" className="rp-label !mb-0">
                                {mode === "encode" ? b.inputEncodeLabel : b.inputDecodeLabel}
                            </label>
                            <div className="flex items-center gap-3">
                                <label
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-xs font-medium underline cursor-pointer"
                                >
                                    {b.pickFileBtn}
                                    <input
                                        type="file"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </label>
                                {(inputText || fileEncodedOutput !== null) && (
                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                    >
                                        {b.clearBtn}
                                    </button>
                                )}
                            </div>
                        </div>

                        {fileName && (
                            <p
                                style={{ color: "var(--color-pewter)" }}
                                className="mb-2 text-xs"
                            >
                                {b.selectedFileLabel} <strong>{fileName}</strong>
                            </p>
                        )}

                        <textarea
                            id="b64-input"
                            rows={9}
                            value={inputText}
                            onChange={(e) => {
                                setInputText(e.target.value);
                                setFileEncodedOutput(null);
                                setFileName(null);
                                setErrorMsg(null);
                            }}
                            placeholder={
                                mode === "encode" ? b.placeholderEncode : b.placeholderDecode
                            }
                            className="rp-input font-mono text-xs leading-relaxed resize-y"
                        />

                        {hasDecodeError && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="mt-2 text-xs font-medium"
                            >
                                {b.invalidBase64Error}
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
                    <aside className="rp-note-card !mt-0 !p-5" aria-label={b.noteAriaLabel}>
                        <h2 className="rp-note-title !mb-2">{b.noteTitle}</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>{b.note1Lead}</strong> {b.note1Body}
                            </li>
                            <li>
                                <strong>{b.note2Lead}</strong> {b.note2Body}
                            </li>
                            <li>
                                <strong>{b.note3Lead}</strong> {b.note3Body}
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                {b.resultTitle}
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {outputText
                                    ? b.charCountMeta.replace("{count}", String(outputText.length))
                                    : b.statusWaiting}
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
                                        {b.emptyOutput}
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
                                {b.copyBtn}
                            </button>
                            <button
                                type="button"
                                disabled={!outputText}
                                onClick={handleDownload}
                                className="rp-btn-outline"
                            >
                                {b.downloadBtn}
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
