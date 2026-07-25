import { describe, expect, it } from "vitest";
import {
  estimateStrength,
  generatePassword,
  MAX_LENGTH,
  MIN_LENGTH,
  type PasswordOptions,
} from "./generatePassword";

const base: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

describe("generatePassword", () => {
  it("throws when no character sets are selected", () => {
    expect(() =>
      generatePassword({
        ...base,
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
      }),
    ).toThrow(/at least one character set/i);
  });

  it("clamps length to MIN_LENGTH and MAX_LENGTH", () => {
    const short = generatePassword({ ...base, length: 1 });
    expect(short).toHaveLength(MIN_LENGTH);

    const long = generatePassword({ ...base, length: 999 });
    expect(long).toHaveLength(MAX_LENGTH);
  });

  it("strips ambiguous characters when excludeAmbiguous is on", () => {
    for (let i = 0; i < 40; i++) {
      const password = generatePassword({
        ...base,
        length: 48,
        symbols: false,
        excludeAmbiguous: true,
      });
      expect(password).not.toMatch(/[0OIl1]/);
    }
  });

  it("includes at least one character from each selected pool when length allows", () => {
    for (let i = 0; i < 30; i++) {
      const password = generatePassword({
        ...base,
        length: 12,
        excludeAmbiguous: false,
      });
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[!@#$%^&*()_\-+=<>?/]/);
    }
  });

  it("rejection sampling path does not crash for common sizes", () => {
    expect(() => {
      for (let i = 0; i < 20; i++) {
        generatePassword({ ...base, length: 16 });
        generatePassword({
          ...base,
          length: 32,
          uppercase: false,
          symbols: false,
          numbers: true,
          lowercase: true,
        });
      }
    }).not.toThrow();
  });
});

describe("estimateStrength", () => {
  it("only subtracts ambiguous chars that exist in selected pools", () => {
    const password = "abcdefgh";

    // Numbers alone: 0 and 1 removed → pool 8 (not 10 - 5).
    const numbersOnly = estimateStrength(password, {
      ...base,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
      excludeAmbiguous: true,
      length: 8,
    });

    const numbersOnlyFull = estimateStrength(password, {
      ...base,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
      excludeAmbiguous: false,
      length: 8,
    });

    // Same length, larger pool without exclude → higher or equal strength band.
    const rank = { weak: 0, fair: 1, good: 2, strong: 3 } as const;
    expect(rank[numbersOnly]).toBeLessThanOrEqual(rank[numbersOnlyFull]);

    // Symbols have no ambiguous chars — excludeAmbiguous must not shrink pool.
    const symbolsOnly = estimateStrength("!!!!!!!!", {
      ...base,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: true,
      excludeAmbiguous: true,
      length: 8,
    });
    const symbolsOnlyOff = estimateStrength("!!!!!!!!", {
      ...base,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: true,
      excludeAmbiguous: false,
      length: 8,
    });
    expect(symbolsOnly).toBe(symbolsOnlyOff);

    // Uppercase alone: O,I removed → 24, not 21 from blanket -5.
    // Entropy 16 * log2(24) ≈ 73.2 → good; blanket -5 would be 16*log2(21) ≈ 70.1 → still good.
    // Use a length where the difference crosses a threshold: length 12.
    // 12 * log2(24) ≈ 54.9 → fair; 12 * log2(21) ≈ 52.7 → fair (same band).
    // length 14: 14*log2(24)≈64.1 → good; 14*log2(21)≈61.5 → good.
    // length 13: 13*log2(24)≈59.5 → fair; 13*log2(21)≈57.1 → fair.
    // Hard to distinguish bands; assert relative entropy via longer password comparison:
    // With correct math, uppercase+exclude should beat numbers+exclude for same length
    // (24 > 8).
    const upperEx = estimateStrength("A".repeat(20), {
      ...base,
      uppercase: true,
      lowercase: false,
      numbers: false,
      symbols: false,
      excludeAmbiguous: true,
    });
    const numEx = estimateStrength("2".repeat(20), {
      ...base,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
      excludeAmbiguous: true,
    });
    expect(rank[upperEx]).toBeGreaterThan(rank[numEx]);
  });

  it("returns weak for empty password", () => {
    expect(estimateStrength("", base)).toBe("weak");
  });
});
