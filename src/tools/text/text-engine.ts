export type TextTransformAction =
    | "upper"
    | "lower"
    | "capitalize"
    | "slug"
    | "clean-spaces";

export interface TextStats {
    charsWithSpaces: number;
    charsNoSpaces: number;
    words: number;
    lines: number;
    sentences: number;
    paragraphs: number;
    readingSeconds: number;
}

const WORDS_PER_MINUTE = 200;

export function computeTextStats(sourceText: string): TextStats {
    const charsWithSpaces = sourceText.length;
    const charsNoSpaces = sourceText.replace(/\s/g, "").length;
    const trimmed = sourceText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const lines = sourceText ? sourceText.split("\n").length : 0;
    const sentences = trimmed
        ? trimmed.split(/[.!?…]+/).filter((part) => part.trim().length > 0).length
        : 0;
    const paragraphs = trimmed
        ? trimmed.split(/\n\s*\n+/).filter((part) => part.trim().length > 0).length
        : 0;
    const readingSeconds =
        words === 0
            ? 0
            : Math.max(1, Math.round((words / WORDS_PER_MINUTE) * 60));

    return {
        charsWithSpaces,
        charsNoSpaces,
        words,
        lines,
        sentences,
        paragraphs,
        readingSeconds,
    };
}

export function toVietnameseSlug(input: string): string {
    return input
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export function toTitleWords(input: string): string {
    return input.replace(/\S+/g, (word) => {
        const first = word.charAt(0).toLocaleUpperCase("vi-VN");
        const rest = word.slice(1).toLocaleLowerCase("vi-VN");
        return `${first}${rest}`;
    });
}

export function cleanExtraSpaces(input: string): string {
    return input
        .split("\n")
        .map((line) => line.replace(/[ \t]+/g, " ").trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

export function applyTransform(
    text: string,
    action: TextTransformAction
): string {
    switch (action) {
        case "upper":
            return text.toLocaleUpperCase("vi-VN");
        case "lower":
            return text.toLocaleLowerCase("vi-VN");
        case "capitalize":
            return toTitleWords(text);
        case "slug":
            return toVietnameseSlug(text);
        case "clean-spaces":
            return cleanExtraSpaces(text);
    }
}
