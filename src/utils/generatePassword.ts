export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

/** Shared length bounds — keep UI, persistence, and generation in sync. */
export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_-+=<>?/";
const AMBIGUOUS = /[0OIl1]/g;

function stripAmbiguous(charset: string) {
  return charset.replace(AMBIGUOUS, "");
}

function poolFor(
  charset: string,
  excludeAmbiguous: boolean,
): string {
  return excludeAmbiguous ? stripAmbiguous(charset) : charset;
}

/** Unbiased index into `max` using rejection sampling. */
function secureIndex(max: number): number {
  if (max <= 0) {
    throw new Error("Invalid charset length");
  }

  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);

  for (;;) {
    crypto.getRandomValues(buffer);
    if (buffer[0] < limit) {
      return buffer[0] % max;
    }
  }
}

function pickChar(charset: string): string {
  return charset.charAt(secureIndex(charset.length));
}

function shuffle(chars: string[]): string[] {
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars;
}

export type StrengthLevel = "weak" | "fair" | "good" | "strong";

export function estimateStrength(
  password: string,
  options: PasswordOptions,
): StrengthLevel {
  if (!password) {
    return "weak";
  }

  let pool = 0;
  if (options.uppercase) {
    pool += poolFor(UPPER, options.excludeAmbiguous).length;
  }
  if (options.lowercase) {
    pool += poolFor(LOWER, options.excludeAmbiguous).length;
  }
  if (options.numbers) {
    pool += poolFor(NUMBERS, options.excludeAmbiguous).length;
  }
  if (options.symbols) {
    pool += SYMBOLS.length;
  }

  const entropy = password.length * Math.log2(Math.max(pool, 2));

  if (entropy < 40) return "weak";
  if (entropy < 60) return "fair";
  if (entropy < 80) return "good";
  return "strong";
}

export function generatePassword(options: PasswordOptions): string {
  const length = Math.min(
    MAX_LENGTH,
    Math.max(MIN_LENGTH, Math.floor(options.length)),
  );

  const pools: string[] = [];
  if (options.uppercase) {
    pools.push(poolFor(UPPER, options.excludeAmbiguous));
  }
  if (options.lowercase) {
    pools.push(poolFor(LOWER, options.excludeAmbiguous));
  }
  if (options.numbers) {
    pools.push(poolFor(NUMBERS, options.excludeAmbiguous));
  }
  if (options.symbols) {
    pools.push(SYMBOLS);
  }

  const nonEmpty = pools.filter((p) => p.length > 0);
  if (nonEmpty.length === 0) {
    throw new Error("Select at least one character set.");
  }

  const charset = nonEmpty.join("");
  const chars: string[] = nonEmpty.map((pool) => pickChar(pool));

  while (chars.length < length) {
    chars.push(pickChar(charset));
  }

  return shuffle(chars).slice(0, length).join("");
}
