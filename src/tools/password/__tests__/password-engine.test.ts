import { describe, expect, it } from "vitest";
import {
    AMBIGUOUS_CHARS,
    calculatePasswordEntropy,
    generatePasswordBatch,
    generateSinglePassword,
    getCharsetSize,
    LOWER_CHARS,
    NUMBER_CHARS,
    SYMBOL_CHARS,
    UPPER_CHARS,
} from "../password-engine";

const ALL_OPTIONS = { upper: true, lower: true, numbers: true, symbols: true };

describe("getCharsetSize", () => {
    it("counts character pools", () => {
        expect(getCharsetSize({ upper: true, lower: false, numbers: false, symbols: false })).toBe(
            UPPER_CHARS.length
        );
        expect(getCharsetSize(ALL_OPTIONS)).toBe(
            UPPER_CHARS.length + LOWER_CHARS.length + NUMBER_CHARS.length + SYMBOL_CHARS.length
        );
        expect(getCharsetSize({ upper: false, lower: false, numbers: false, symbols: false })).toBe(0);
    });

    it("removes ambiguous characters when requested", () => {
        const withAmbiguous = getCharsetSize(ALL_OPTIONS);
        const withoutAmbiguous = getCharsetSize({ ...ALL_OPTIONS, excludeAmbiguous: true });
        expect(withAmbiguous - withoutAmbiguous).toBe(5);
        expect(
            getCharsetSize({
                upper: true,
                lower: true,
                numbers: true,
                symbols: false,
                excludeAmbiguous: true,
            })
        ).toBe(57);
    });
});

describe("calculatePasswordEntropy", () => {
    it("returns zero for empty pools or non-positive length", () => {
        expect(calculatePasswordEntropy(12, { upper: false, lower: false, numbers: false, symbols: false })).toBe(0);
        expect(calculatePasswordEntropy(0, ALL_OPTIONS)).toBe(0);
    });

    it("computes length * log2(pool size)", () => {
        const options = { upper: true, lower: true, numbers: false, symbols: false };
        expect(calculatePasswordEntropy(10, options)).toBeCloseTo(10 * Math.log2(52), 6);
    });
});

describe("generateSinglePassword", () => {
    it("returns an empty string when no pool is selected", () => {
        expect(
            generateSinglePassword(12, { upper: false, lower: false, numbers: false, symbols: false })
        ).toBe("");
        expect(generateSinglePassword(0, ALL_OPTIONS)).toBe("");
    });

    it("includes at least one character from each selected pool", () => {
        const password = generateSinglePassword(12, ALL_OPTIONS);
        expect(password).toHaveLength(12);
        expect(UPPER_CHARS).toMatch(new RegExp(`[${password.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}]`));
        expect([...password].some((ch) => UPPER_CHARS.includes(ch))).toBe(true);
        expect([...password].some((ch) => LOWER_CHARS.includes(ch))).toBe(true);
        expect([...password].some((ch) => NUMBER_CHARS.includes(ch))).toBe(true);
        expect([...password].some((ch) => SYMBOL_CHARS.includes(ch))).toBe(true);
    });

    it("respects length shorter than pool count without crashing", () => {
        const password = generateSinglePassword(2, ALL_OPTIONS);
        expect(password).toHaveLength(2);
    });

    it("never emits ambiguous characters when excluded", () => {
        const password = generateSinglePassword(64, { ...ALL_OPTIONS, excludeAmbiguous: true });
        expect(password).toHaveLength(64);
        for (const ch of password) {
            expect(AMBIGUOUS_CHARS.includes(ch)).toBe(false);
        }
    });
});

describe("generatePasswordBatch", () => {
    it("returns the requested number of passwords", () => {
        const batch = generatePasswordBatch(16, 5, ALL_OPTIONS);
        expect(batch).toHaveLength(5);
        for (const password of batch) {
            expect(password).toHaveLength(16);
        }
    });

    it("returns an empty array when no pool is selected", () => {
        expect(
            generatePasswordBatch(16, 3, { upper: false, lower: false, numbers: false, symbols: false })
        ).toEqual([]);
    });
});
