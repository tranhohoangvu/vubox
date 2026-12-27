export function downloadBlob(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(
    text: string,
    fileName: string,
    mimeType = "text/plain;charset=utf-8"
) {
    downloadBlob(new Blob([text], { type: mimeType }), fileName);
}

export function downloadUrl(url: string, fileName: string) {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
}
