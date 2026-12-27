import { describe, expect, it } from "vitest";
import {
    formatJson,
    locateJsonError,
    minifyJson,
    sortJsonKeys,
    validateJson,
} from "../json-engine";

describe("locateJsonError", () => {
    it("reads line and column when present", () => {
        expect(
            locateJsonError('{\n  "a": }', "Unexpected token } in JSON at position 9 (line 2 column 9)")
        ).toEqual({ line: 2, column: 9 });
    });

    it("computes line and column from a position-only message", () => {
        expect(locateJsonError("abc\ndef", "Unexpected token at position 4")).toEqual({
            line: 2,
            column: 1,
        });
        expect(locateJsonError('{\n  "a": }', "Unexpected end at position 9")).toEqual({
            line: 2,
            column: 8,
        });
    });

    it("returns undefined for unknown error formats", () => {
        expect(locateJsonError("{}", "Something else")).toBeUndefined();
    });
});

describe("validateJson", () => {
    it("treats whitespace-only input as empty", () => {
        expect(validateJson("   \n  ")).toEqual({ status: "empty" });
    });

    it("validates valid JSON primitives and objects", () => {
        expect(validateJson("{}")).toEqual({ status: "valid" });
        expect(validateJson('{"a":[1,2,3]}')).toEqual({ status: "valid" });
        expect(validateJson("true")).toEqual({ status: "valid" });
        expect(validateJson("null")).toEqual({ status: "valid" });
    });

    it("reports invalid JSON with an error message", () => {
        const result = validateJson("{ invalid }");
        expect(result.status).toBe("invalid");
        if (result.status === "invalid") {
            expect(result.error.length).toBeGreaterThan(0);
        }
    });
});

describe("sortJsonKeys", () => {
    it("sorts object keys recursively and preserves arrays and primitives", () => {
        const sorted = sortJsonKeys({
            z: 1,
            a: { d: 4, b: 2 },
            list: [{ y: 1, x: 2 }],
            flag: true,
        });
        expect(JSON.stringify(sorted)).toBe(
            '{"a":{"b":2,"d":4},"flag":true,"list":[{"x":2,"y":1}],"z":1}'
        );
        expect(sortJsonKeys("text")).toBe("text");
        expect(sortJsonKeys(null)).toBeNull();
    });
});

describe("formatJson and minifyJson", () => {
    it("formats with 2 or 4 spaces and optional key sorting", () => {
        const input = '{"b":1,"a":{"c":2}}';
        expect(formatJson(input, 2)).toEqual({
            ok: true,
            value: '{\n  "b": 1,\n  "a": {\n    "c": 2\n  }\n}',
        });
        const sorted4 = formatJson(input, 4, true);
        expect(sorted4.ok).toBe(true);
        if (sorted4.ok) {
            expect(sorted4.value).toBe(
                '{\n    "a": {\n        "c": 2\n    },\n    "b": 1\n}'
            );
        }
    });

    it("minifies and optionally sorts keys", () => {
        const input = '{ "b": 1, "a": [1, 2] }';
        expect(minifyJson(input)).toEqual({ ok: true, value: '{"b":1,"a":[1,2]}' });
        expect(minifyJson(input, true)).toEqual({ ok: true, value: '{"a":[1,2],"b":1}' });
    });

    it("returns empty error for blank input", () => {
        expect(formatJson("   ", 2)).toEqual({ ok: false, error: "" });
        expect(minifyJson("")).toEqual({ ok: false, error: "" });
    });

    it("returns parse errors for invalid JSON", () => {
        const formatted = formatJson("{ bad }", 2);
        expect(formatted.ok).toBe(false);
        if (!formatted.ok) {
            expect(formatted.error.length).toBeGreaterThan(0);
        }
        const minified = minifyJson('{"a": }');
        expect(minified.ok).toBe(false);
    });
});
