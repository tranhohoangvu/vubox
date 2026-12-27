import { describe, expect, it } from "vitest";
import { DICTIONARIES } from "../dictionaries";

type Leaf = string | number | boolean | null | undefined;

function flatten(value: unknown, prefix = "", out: Map<string, Leaf> = new Map()): Map<string, Leaf> {
    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            flatten(item, `${prefix}[${index}]`, out);
        });
        return out;
    }
    if (value !== null && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
            flatten(child, prefix ? `${prefix}.${key}` : key, out);
        }
        return out;
    }
    out.set(prefix, value as Leaf);
    return out;
}

const vi = flatten(DICTIONARIES.vi);
const en = flatten(DICTIONARIES.en);

describe("i18n dictionaries", () => {
    it("has identical key structures for VI and EN", () => {
        const missingInEn = [...vi.keys()].filter((key) => !en.has(key));
        const missingInVi = [...en.keys()].filter((key) => !vi.has(key));

        expect(missingInEn).toEqual([]);
        expect(missingInVi).toEqual([]);
    });

    it("has no empty or non-string leaf values", () => {
        for (const [locale, map] of [
            ["vi", vi],
            ["en", en],
        ] as const) {
            for (const [key, value] of map) {
                expect(typeof value, `${locale}.${key} should be a string`).toBe("string");
                expect((value as string).trim().length, `${locale}.${key} should not be empty`).toBeGreaterThan(0);
            }
        }
    });

    it("keeps interpolation placeholders in sync between locales", () => {
        const tokenPattern = /\{[a-zA-Z0-9_]+\}/g;

        for (const [key, viValue] of vi) {
            const enValue = en.get(key);
            if (typeof viValue !== "string" || typeof enValue !== "string") continue;

            const viTokens = (viValue.match(tokenPattern) ?? []).sort();
            const enTokens = (enValue.match(tokenPattern) ?? []).sort();

            expect(enTokens, `placeholders mismatch at "${key}"`).toEqual(viTokens);
        }
    });
});
