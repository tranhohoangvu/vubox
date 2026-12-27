export const SAMPLE_JSON = `{
  "app": "VuBox",
  "clientSide": true,
  "tools": ["qr", "image-converter", "image-resizer", "pdf-tools", "json", "base64", "text", "password"]
}`;

export interface JsonErrorLocation {
    line: number;
    column: number;
}

export type JsonValidationResult =
    | { status: "empty" }
    | { status: "valid" }
    | { status: "invalid"; error: string; line?: number; column?: number };

export type JsonParseResult =
    | { ok: true; value: unknown }
    | { ok: false; error: string; line?: number; column?: number };

export function locateJsonError(
    rawInput: string,
    message: string
): JsonErrorLocation | undefined {
    const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
        return {
            line: Number(lineColMatch[1]),
            column: Number(lineColMatch[2]),
        };
    }

    const positionMatch = message.match(/position\s+(\d+)/i);
    if (positionMatch) {
        const pos = Math.max(0, Number(positionMatch[1]));
        const before = rawInput.slice(0, pos);
        const lines = before.split("\n");
        return {
            line: lines.length,
            column: lines[lines.length - 1].length + 1,
        };
    }

    return undefined;
}

function parseJson(rawInput: string): JsonParseResult {
    try {
        return { ok: true, value: JSON.parse(rawInput) };
    } catch (err) {
        const error = err instanceof Error ? err.message : "Invalid JSON";
        const location = locateJsonError(rawInput, error);
        return {
            ok: false,
            error,
            line: location?.line,
            column: location?.column,
        };
    }
}

export function validateJson(rawInput: string): JsonValidationResult {
    if (!rawInput.trim()) {
        return { status: "empty" };
    }
    const parsed = parseJson(rawInput);
    if (parsed.ok) {
        return { status: "valid" };
    }
    return {
        status: "invalid",
        error: parsed.error,
        line: parsed.line,
        column: parsed.column,
    };
}

export function sortJsonKeys(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map(sortJsonKeys);
    }
    if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        const sorted: Record<string, unknown> = {};
        Object.keys(record)
            .sort((a, b) => a.localeCompare(b))
            .forEach((key) => {
                sorted[key] = sortJsonKeys(record[key]);
            });
        return sorted;
    }
    return value;
}

export function formatJson(
    rawInput: string,
    indent: 2 | 4,
    sortKeys = false
): { ok: true; value: string } | { ok: false; error: string; line?: number; column?: number } {
    if (!rawInput.trim()) {
        return { ok: false, error: "" };
    }
    const parsed = parseJson(rawInput);
    if (!parsed.ok) {
        return {
            ok: false,
            error: parsed.error,
            line: parsed.line,
            column: parsed.column,
        };
    }
    const value = sortKeys ? sortJsonKeys(parsed.value) : parsed.value;
    return { ok: true, value: JSON.stringify(value, null, indent) };
}

export function minifyJson(
    rawInput: string,
    sortKeys = false
): { ok: true; value: string } | { ok: false; error: string; line?: number; column?: number } {
    if (!rawInput.trim()) {
        return { ok: false, error: "" };
    }
    const parsed = parseJson(rawInput);
    if (!parsed.ok) {
        return {
            ok: false,
            error: parsed.error,
            line: parsed.line,
            column: parsed.column,
        };
    }
    const value = sortKeys ? sortJsonKeys(parsed.value) : parsed.value;
    return { ok: true, value: JSON.stringify(value) };
}
