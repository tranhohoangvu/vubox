"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import {
    generateQrOutputs,
    normalizeAndValidateUrl,
    QrMode,
    WifiEncryption,
} from "./qr-engine";
import { AppSelect } from "@/components/ui/AppSelect";
import { FieldError } from "@/components/ui/FieldError";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { useToast } from "@/hooks/useToast";
import { downloadBlob, downloadUrl } from "@/lib/download";
import { CopyIcon, DownloadIcon } from "@/components/icons";

const SIZES = [512, 1024, 2048];

export function QrTool() {
    const { t } = useApp();
    const q = t.qrWorkspace;

    const codeColors = [
        { name: q.colorBlack, value: "#0e0e0f" },
        { name: q.colorCoral, value: "#e25d33" },
    ];

    const bgColors = [
        { name: q.colorWhite, value: "#ffffff" },
        { name: q.colorCream, value: "#faf6f1" },
    ];

    const [mode, setMode] = useState<QrMode>("url");
    const [input, setInput] = useState("");
    const [ssid, setSsid] = useState("");
    const [wifiPassword, setWifiPassword] = useState("");
    const [encryption, setEncryption] = useState<WifiEncryption>("WPA");
    const [wifiHidden, setWifiHidden] = useState(false);

    const [fgColor, setFgColor] = useState("#0e0e0f");
    const [bgColor, setBgColor] = useState("#ffffff");
    const [size, setSize] = useState<number>(512);
    const { notice, showToast } = useToast(2200);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
        const timer = window.setTimeout(() => {
            generateQrOutputs({
                mode,
                rawValue: input,
                wifi: {
                    ssid,
                    password: wifiPassword,
                    encryption,
                    hidden: wifiHidden,
                },
                fgColor,
                bgColor,
                size,
            })
                .then((res) => {
                    if (!active) return;
                    setQrData(res);
                    setErrorMsg(null);
                })
                .catch(() => {
                    if (!active) return;
                    setQrData(null);
                    setErrorMsg(q.generateError);
                });
        }, 120);

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [mode, input, ssid, wifiPassword, encryption, wifiHidden, fgColor, bgColor, size, q.generateError]);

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
            downloadUrl(qrData.pngDataUrl, `vubox-qr-${size}px.png`);
        } else {
            downloadBlob(
                new Blob([qrData.svgString], { type: "image/svg+xml;charset=utf-8" }),
                "vubox-qr.svg"
            );
        }
        showToast(q.downloadedNotice.replace("{format}", format.toUpperCase()));
    }

    async function copyImage() {
        if (!qrData?.pngDataUrl) return;
        try {
            const res = await fetch(qrData.pngDataUrl);
            const blob = await res.blob();
            await navigator.clipboard.write([
                new ClipboardItem({ [blob.type]: blob }),
            ]);
            showToast(q.copiedNotice);
        } catch {
            showToast(q.copyUnsupportedNotice);
        }
    }

    return (
        <div>
            <div className="rp-eyebrow">{q.eyebrow}</div>
            <h1 className="rp-display">{q.title}</h1>
            <p className="rp-lead">{q.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <span className="rp-label">{q.typeLabel}</span>
                        <div className="rp-seg">
                            <button
                                type="button"
                                aria-pressed={mode === "url"}
                                onClick={() => setMode("url")}
                                className={`rp-seg-btn ${mode === "url" ? "is-active" : ""}`}
                            >
                                {q.modeUrl}
                            </button>
                            <button
                                type="button"
                                aria-pressed={mode === "text"}
                                onClick={() => setMode("text")}
                                className={`rp-seg-btn ${mode === "text" ? "is-active" : ""}`}
                            >
                                {q.modeText}
                            </button>
                            <button
                                type="button"
                                aria-pressed={mode === "wifi"}
                                onClick={() => setMode("wifi")}
                                className={`rp-seg-btn ${mode === "wifi" ? "is-active" : ""}`}
                            >
                                {q.modeWifi}
                            </button>
                        </div>
                    </div>

                    {mode === "wifi" ? (
                        <div className="rp-stack">
                            <div>
                                <label htmlFor="qr-wifi-ssid" className="rp-label">{q.ssidLabel}</label>
                                <input
                                    id="qr-wifi-ssid"
                                    type="text"
                                    value={ssid}
                                    onChange={(e) => setSsid(e.target.value)}
                                    placeholder={q.ssidPlaceholder}
                                    className="rp-input"
                                />
                            </div>

                            <div className="rp-num-inputs">
                                <div>
                                    <label htmlFor="qr-wifi-security" className="rp-label">{q.securityLabel}</label>
                                    <AppSelect
                                        id="qr-wifi-security"
                                        ariaLabel={q.securityLabel}
                                        value={encryption}
                                        onChange={(val) => setEncryption(val as WifiEncryption)}
                                        options={[
                                            { value: "WPA", label: q.secWpa },
                                            { value: "WEP", label: q.secWep },
                                            { value: "nopass", label: q.secNone },
                                        ]}
                                    />
                                </div>

                                {encryption !== "nopass" && (
                                    <div>
                                        <label htmlFor="qr-wifi-password" className="rp-label">{q.passwordLabel}</label>
                                        <input
                                            id="qr-wifi-password"
                                            type="text"
                                            value={wifiPassword}
                                            onChange={(e) => setWifiPassword(e.target.value)}
                                            placeholder={q.passwordPlaceholder}
                                            className="rp-input"
                                        />
                                    </div>
                                )}
                            </div>

                            <label htmlFor="qr-wifi-hidden" className="rp-check is-full">
                                <input
                                    id="qr-wifi-hidden"
                                    type="checkbox"
                                    checked={wifiHidden}
                                    onChange={(e) => setWifiHidden(e.target.checked)}
                                    className="rp-check-input"
                                />
                                <span>{q.hiddenNetworkLabel}</span>
                            </label>
                        </div>
                    ) : (
                        <div>
                            <div className="rp-inline-actions">
                                <label htmlFor="qr-main-input" className="rp-label">
                                    {mode === "url" ? q.urlFieldLabel : q.textFieldLabel}
                                </label>
                                {input && (
                                    <button
                                        type="button"
                                        onClick={() => setInput("")}
                                        className="rp-link-btn"
                                    >
                                        {q.clearBtn}
                                    </button>
                                )}
                            </div>
                            <input
                                id="qr-main-input"
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={
                                    mode === "url" ? q.urlPlaceholder : q.textPlaceholder
                                }
                                className="rp-input"
                            />
                            {mode === "url" && input.trim().length > 0 && !urlCheck.valid && (
                                <FieldError message={q.invalidUrl} className="rp-helper" />
                            )}
                        </div>
                    )}

                    <div>
                        <div className="rp-inline-actions">
                            <span className="rp-label">{q.colorsLabel}</span>
                            <button
                                type="button"
                                onClick={resetColors}
                                disabled={isDefaultColors}
                                className="rp-link-btn"
                            >
                                {q.resetColors}
                            </button>
                        </div>

                        <div className="rp-color-group">
                            <div>
                                <span className="rp-color-label">{q.fgLabel}</span>
                                <div className="rp-chips">
                                    {codeColors.map((c) => {
                                        const active =
                                            fgColor.toLowerCase() === c.value.toLowerCase();
                                        return (
                                            <button
                                                key={c.name}
                                                type="button"
                                                aria-pressed={active}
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

                                    <label htmlFor="qr-fg-color" className="rp-chip cursor-pointer">
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: fgColor }}
                                        />
                                        <span>{q.customColor}</span>
                                        <input
                                            id="qr-fg-color"
                                            type="color"
                                            value={fgColor}
                                            onChange={(e) => setFgColor(e.target.value)}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <span className="rp-color-label">{q.bgLabel}</span>
                                <div className="rp-chips">
                                    {bgColors.map((b) => {
                                        const active =
                                            bgColor.toLowerCase() === b.value.toLowerCase();
                                        return (
                                            <button
                                                key={b.name}
                                                type="button"
                                                aria-pressed={active}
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

                                    <label htmlFor="qr-bg-color" className="rp-chip cursor-pointer">
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: bgColor }}
                                        />
                                        <span>{q.customColor}</span>
                                        <input
                                            id="qr-bg-color"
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
                        <span className="rp-label">{q.sizeLabel}</span>
                        <div className="rp-chips">
                            {SIZES.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    aria-pressed={size === s}
                                    onClick={() => setSize(s)}
                                    className={`rp-chip ${size === s ? "is-active" : ""}`}
                                >
                                    {s} × {s}px
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <ResultPanel
                    title={q.previewTitle}
                    meta={`${size} × ${size}px`}
                    error={errorMsg}
                    notice={notice}
                >
                    <div className="rp-preview-frame">
                        {qrData?.pngDataUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- data URL rendered locally
                            <img src={qrData.pngDataUrl} alt={q.previewAlt} />
                        ) : (
                            <span className="rp-preview-empty">
                                {mode === "wifi"
                                    ? q.emptyWifi
                                    : mode === "url"
                                        ? q.emptyUrl
                                        : q.emptyText}
                            </span>
                        )}
                    </div>

                    <div className="rp-btn-row">
                        <button
                            type="button"
                            onClick={() => download("png")}
                            disabled={!qrData}
                            className="rp-btn-primary"
                        >
                            <DownloadIcon size={15} />
                            {q.downloadPng}
                        </button>
                        <button
                            type="button"
                            onClick={() => download("svg")}
                            disabled={!qrData}
                            className="rp-btn-outline"
                        >
                            <DownloadIcon size={15} />
                            {q.downloadSvg}
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={copyImage}
                        disabled={!qrData}
                        className="rp-btn-outline w-full"
                    >
                        <CopyIcon size={15} />
                        {q.copyImage}
                    </button>
                </ResultPanel>
            </div>
        </div>
    );
}
