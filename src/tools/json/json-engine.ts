export const SAMPLE_JSON = `{
  "app": "VuBox",
  "clientSide": true,
  "tools": ["qr", "image-converter", "image-resizer", "pdf-tools", "json", "base64", "text", "password"]
}`;

export type JsonValidationResult =
    | { status: "empty" }
    | { status: "valid" }
    | { status: "invalid"; error: string };

export function validateJson(rawInput: string): JsonValidationResult {
    const trimmed = rawInput.trim();
    if (!trimmed) {
        return { status: "empty" };
    }
    try {
        JSON.parse(trimmed);
        return { status: "valid" };
    } catch (err) {
        return {
            status: "invalid",
            error: err instanceof Error ? err.message : "Invalid JSON",
        };
    }
}

export function formatJson(
    rawInput: string,
    indent: 2 | 4
): { ok: true; value: string } | { ok: false; error: string } {
    const trimmed = rawInput.trim();
    if (!trimmed) {
        return { ok: false, error: "" };
    }
    try {
        const parsed = JSON.parse(trimmed);
        return { ok: true, value: JSON.stringify(parsed, null, indent) };
    } catch (err) {
        return {
            ok: false,
            error: err instanceof Error ? err.message : "Invalid JSON",
        };
    }
}

export function minifyJson(
    rawInput: string
): { ok: true; value: string } | { ok: false; error: string } {
    const trimmed = rawInput.trim();
    if (!trimmed) {
        return { ok: false, error: "" };
    }
    try {
        const parsed = JSON.parse(trimmed);
        return { ok: true, value: JSON.stringify(parsed) };
    } catch (err) {
        return {
            ok: false,
            error: err instanceof Error ? err.message : "Invalid JSON",
        };
    }
}
