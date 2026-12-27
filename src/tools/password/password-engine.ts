export const UPPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz";
export const NUMBER_CHARS = "0123456789";
export const SYMBOL_CHARS = "!@#$%^&*()-_=+[]{};:,.?";
export const AMBIGUOUS_CHARS = "0O1lI";

export interface PasswordOptions {
    upper: boolean;
    lower: boolean;
    numbers: boolean;
    symbols: boolean;
    excludeAmbiguous?: boolean;
}

function filterAmbiguous(chars: string, exclude: boolean): string {
    if (!exclude) return chars;
    return Array.from(chars)
        .filter((ch) => !AMBIGUOUS_CHARS.includes(ch))
        .join("");
}

function getActivePools(options: PasswordOptions): string[] {
    const exclude = Boolean(options.excludeAmbiguous);
    const pools: string[] = [];
    if (options.upper) pools.push(filterAmbiguous(UPPER_CHARS, exclude));
    if (options.lower) pools.push(filterAmbiguous(LOWER_CHARS, exclude));
    if (options.numbers) pools.push(filterAmbiguous(NUMBER_CHARS, exclude));
    if (options.symbols) pools.push(filterAmbiguous(SYMBOL_CHARS, exclude));
    return pools.filter((pool) => pool.length > 0);
}

export function getCharsetSize(options: PasswordOptions): number {
    return getActivePools(options).reduce((total, pool) => total + pool.length, 0);
}

export function calculatePasswordEntropy(
    length: number,
    options: PasswordOptions
): number {
    const poolSize = getCharsetSize(options);
    if (poolSize <= 0 || length <= 0) return 0;
    return length * Math.log2(poolSize);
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
    const pools = getActivePools(options);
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
    if (getActivePools(options).length === 0) {
        return [];
    }
    return Array.from({ length: count }, () =>
        generateSinglePassword(length, options)
    );
}
