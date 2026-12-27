"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { Dropzone } from "@/components/ui/Dropzone";
import { FieldError } from "@/components/ui/FieldError";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { useToast } from "@/hooks/useToast";
import { downloadBlob, downloadText } from "@/lib/download";
import { CopyIcon, DownloadIcon } from "@/components/icons";
import {
    Base64Mode,
    decodeBase64ToUtf8,
    decodeBytesToUtf8,
    decodeDataUrlToBytes,
    encodeUtf8ToBase64,
    extractBase64Payload,
    formatByteSize,
    getExtensionForMime,
    isTextMime,
    MAX_BASE64_FILE_BYTES,
    parseDataUrl,
} from "./base64-engine";

interface DecodedFile {
    bytes: Uint8Array;
    mime: string;
    ext: string;
    sizeLabel: string;
    isText: boolean;
}

interface Base64Result {
    outputText: string;
    hasDecodeError: boolean;
    decodedFile: DecodedFile | null;
}

export function Base64Tool() {
    const { t } = useApp();
    const b = t.base64Workspace;
    const { notice, showToast } = useToast();

    const [mode, setMode] = useState<Base64Mode>("encode");
    const [inputText, setInputText] = useState("");
    const [fileName, setFileName] = useState<string | null>(null);
    const [fileEncodedOutput, setFileEncodedOutput] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const { outputText, hasDecodeError, decodedFile } = useMemo<Base64Result>(() => {
        if (mode === "encode" && fileEncodedOutput !== null) {
            return { outputText: fileEncodedOutput, hasDecodeError: false, decodedFile: null };
        }
        if (!inputText.trim()) {
            return { outputText: "", hasDecodeError: false, decodedFile: null };
        }

        if (mode === "encode") {
            return {
                outputText: encodeUtf8ToBase64(inputText),
                hasDecodeError: false,
                decodedFile: null,
            };
        }

        const parsedDataUrl = parseDataUrl(inputText);
        if (parsedDataUrl) {
            try {
                const bytes = decodeDataUrlToBytes(parsedDataUrl);
                const textMime = isTextMime(parsedDataUrl.mime);
                return {
                    outputText: textMime ? decodeBytesToUtf8(bytes) : "",
                    hasDecodeError: false,
                    decodedFile: {
                        bytes,
                        mime: parsedDataUrl.mime,
                        ext: getExtensionForMime(parsedDataUrl.mime),
                        sizeLabel: formatByteSize(bytes.byteLength),
                        isText: textMime,
                    },
                };
            } catch {
                return { outputText: "", hasDecodeError: true, decodedFile: null };
            }
        }

        try {
            return {
                outputText: decodeBase64ToUtf8(inputText),
                hasDecodeError: false,
                decodedFile: null,
            };
        } catch {
            return { outputText: "", hasDecodeError: true, decodedFile: null };
        }
    }, [inputText, mode, fileEncodedOutput]);

    function handleFiles(files: File[]) {
        const file = files[0];
        if (!file) return;

        if (file.size > MAX_BASE64_FILE_BYTES) {
            setErrorMsg(b.fileTooLargeError);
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
        if (mode === "encode") {
            reader.readAsDataURL(file);
        } else {
            reader.readAsText(file);
        }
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
            showToast(b.copiedNotice);
        } catch {
            showToast(b.copyUnsupportedNotice);
        }
    }

    function handleDownload() {
        if (mode === "decode" && decodedFile) {
            downloadBlob(
                new Blob([new Uint8Array(decodedFile.bytes)], { type: decodedFile.mime }),
                `vubox-decoded.${decodedFile.ext}`
            );
            showToast(b.downloadedOriginalNotice);
            return;
        }
        if (!outputText) return;
        downloadText(
            outputText,
            mode === "encode" ? "vubox-encoded.txt" : "vubox-decoded.txt"
        );
        showToast(b.downloadedNotice);
    }

    const hasOutput = Boolean(outputText) || (mode === "decode" && decodedFile !== null);
    const resultMeta = decodedFile
        ? b.dataUrlBadge
              .replace("{mime}", decodedFile.mime)
              .replace("{size}", decodedFile.sizeLabel)
        : outputText
            ? b.charCountMeta.replace("{count}", String(outputText.length))
            : b.statusWaiting;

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
                                    setFileName(null);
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
                                    setFileName(null);
                                    setErrorMsg(null);
                                }}
                                className={`rp-seg-btn ${mode === "decode" ? "is-active" : ""}`}
                            >
                                {b.modeDecode}
                            </button>
                        </div>
                    </div>

                    <Dropzone
                        accept={mode === "encode" ? undefined : ".txt,.b64,text/plain"}
                        onFiles={handleFiles}
                    >
                        <span className="rp-dropzone-name">
                            {fileName
                                ? `${b.selectedFileLabel} ${fileName}`
                                : mode === "encode"
                                    ? b.dropEncodePrompt
                                    : b.dropDecodePrompt}
                        </span>
                        <span className="rp-dropzone-hint">
                            {mode === "encode" ? b.dropEncodeHint : b.dropDecodeHint}
                        </span>
                    </Dropzone>

                    <div className="rp-divider-label">{b.pasteDivider}</div>

                    <div>
                        <div className="rp-inline-actions">
                            <label htmlFor="b64-input" className="rp-label">
                                {mode === "encode" ? b.inputEncodeLabel : b.inputDecodeLabel}
                            </label>
                            {(inputText || fileEncodedOutput !== null) && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    className="rp-link-btn"
                                >
                                    {b.clearBtn}
                                </button>
                            )}
                        </div>

                        <textarea
                            id="b64-input"
                            rows={7}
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
                            className="rp-input rp-code-input"
                        />

                        <FieldError
                            message={hasDecodeError ? b.invalidBase64Error : errorMsg}
                            className="rp-helper"
                        />
                    </div>
                </div>

                <ResultPanel title={b.resultTitle} meta={resultMeta} notice={notice}>
                    <div
                        className={`rp-preview-frame${
                            decodedFile && !decodedFile.isText ? "" : " is-code"
                        }`}
                    >
                        {decodedFile && !decodedFile.isText ? (
                            <span className="rp-preview-empty">
                                <strong>
                                    {b.binarySummary
                                        .replace("{mime}", decodedFile.mime)
                                        .replace("{size}", decodedFile.sizeLabel)}
                                </strong>
                                <br />
                                {b.binaryHint}
                            </span>
                        ) : outputText ? (
                            <pre className="is-wrap">{outputText}</pre>
                        ) : (
                            <span className="rp-preview-empty">{b.emptyOutput}</span>
                        )}
                    </div>

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            disabled={!outputText}
                            onClick={handleCopy}
                            className="rp-btn-primary"
                        >
                            <CopyIcon size={15} />
                            {b.copyBtn}
                        </button>
                        <button
                            type="button"
                            disabled={!hasOutput}
                            onClick={handleDownload}
                            className="rp-btn-outline"
                        >
                            <DownloadIcon size={15} />
                            {decodedFile
                                ? b.downloadOriginalBtn.replace("{ext}", decodedFile.ext)
                                : b.downloadBtn}
                        </button>
                    </div>
                </ResultPanel>
            </div>

            <aside className="rp-note-card" aria-label={b.noteAriaLabel}>
                <h2 className="rp-note-title">{b.noteTitle}</h2>
                <ul className="rp-note-list">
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
        </div>
    );
}
