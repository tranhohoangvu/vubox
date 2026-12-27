export const UPPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz";
export const NUMBER_CHARS = "0123456789";
export const SYMBOL_CHARS = "!@#$%^&*()-_=+[]{};:,.?";

export interface PasswordOptions {
    upper: boolean;
    lower: boolean;
    numbers: boolean;
    symbols: boolean;
}

/**
 * Sinh số nguyên ngẫu nhiên đồng đều trong [0, max) bằng rejection sampling
 * để loại bỏ modulo bias.
 */
function cryptoRandomInt(max: number): number {
    if (max <= 0) return 0;
    const range = 0x100000000; // 2^32
    const limit = range - (range % max);
    const buf = new Uint32Array(1);
    do {
        window.crypto.getRandomValues(buf);
    } while (buf[0] >= limit);
    return buf[0] % max;
}

export function generateSinglePassword(
    length: number,
    options: PasswordOptions
): string {
    const pools: string[] = [];
    if (options.upper) pools.push(UPPER_CHARS);
    if (options.lower) pools.push(LOWER_CHARS);
    if (options.numbers) pools.push(NUMBER_CHARS);
    if (options.symbols) pools.push(SYMBOL_CHARS);

    if (pools.length === 0 || length <= 0) return "";

    const combined = pools.join("");
    const result: string[] = [];

    pools.forEach((pool, idx) => {
        if (idx < length) {
            result.push(pool[cryptoRandomInt(pool.length)]);
        }
    });

    for (let i = result.length; i < length; i += 1) {
        result.push(combined[cryptoRandomInt(combined.length)]);
    }

    for (let i = result.length - 1; i > 0; i -= 1) {
        const j = cryptoRandomInt(i + 1);
        const tmp = result[i];
        result[i] = result[j];
        result[j] = tmp;
    }

    return result.join("");
}

export function generatePasswordBatch(
    length: number,
    count: number,
    options: PasswordOptions
): string[] {
    if (!options.upper && !options.lower && !options.numbers && !options.symbols) {
        return [];
    }
    return Array.from({ length: count }, () =>
        generateSinglePassword(length, options)
    );
}
