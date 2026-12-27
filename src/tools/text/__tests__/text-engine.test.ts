import { describe, expect, it } from "vitest";
import {
    applyTransform,
    cleanExtraSpaces,
    computeTextStats,
    toTitleWords,
    toVietnameseSlug,
} from "../text-engine";

describe("computeTextStats", () => {
    it("returns zeros for empty text", () => {
        expect(computeTextStats("")).toEqual({
            charsWithSpaces: 0,
            charsNoSpaces: 0,
            words: 0,
            lines: 0,
            sentences: 0,
            paragraphs: 0,
            readingSeconds: 0,
        });
    });

    it("counts characters, words, lines, sentences, paragraphs and reading time", () => {
        const text = "Xin chào VuBox.\n\nĐây là câu hai! Câu ba?";
        const stats = computeTextStats(text);
        expect(stats.charsWithSpaces).toBe(text.length);
        expect(stats.charsNoSpaces).toBe(text.replace(/\s/g, "").length);
        expect(stats.words).toBe(9);
        expect(stats.lines).toBe(3);
        expect(stats.sentences).toBe(3);
        expect(stats.paragraphs).toBe(2);
        expect(stats.readingSeconds).toBe(3);
    });

    it("rounds reading time to at least one second for non-empty text", () => {
        expect(computeTextStats("một").readingSeconds).toBe(1);
        expect(computeTextStats(Array.from({ length: 200 }, () => "word").join(" ")).readingSeconds).toBe(60);
    });
});

describe("transform helpers", () => {
    it("creates Vietnamese slugs with đ/Đ support", () => {
        expect(toVietnameseSlug("Đây là Tiếng Việt! 2026")).toBe("day-la-tieng-viet-2026");
        expect(toVietnameseSlug("  --Đường---phố--  ")).toBe("duong-pho");
    });

    it("title-cases each word with Vietnamese locale", () => {
        expect(toTitleWords("xin chào VUBOX")).toBe("Xin Chào Vubox");
    });

    it("cleans extra spaces per line while preserving paragraphs", () => {
        expect(cleanExtraSpaces("  a   b  \n\n\n\n c  ")).toBe("a b\n\nc");
    });

    it("applies each supported transform action", () => {
        const text = "Xin chào VuBox";
        expect(applyTransform(text, "upper")).toBe("XIN CHÀO VUBOX");
        expect(applyTransform(text, "lower")).toBe("xin chào vubox");
        expect(applyTransform(text, "capitalize")).toBe("Xin Chào Vubox");
        expect(applyTransform("Đây là VuBox", "slug")).toBe("day-la-vubox");
        expect(applyTransform("a   b\n\n\n\nc", "clean-spaces")).toBe("a b\n\nc");
    });
});
