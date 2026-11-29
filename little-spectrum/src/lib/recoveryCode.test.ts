import { describe, expect, it } from "vitest";
import {
  formatRecoveryCode,
  generateRecoveryCode,
  hashRecoveryCode,
  isGuestEmail,
  normalizeRecoveryCode,
} from "./recoveryCode";

describe("recovery codes", () => {
  it("generates sixteen characters from the code alphabet and formats them in four groups", () => {
    const code = generateRecoveryCode();
    expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{16}$/);
    expect(formatRecoveryCode(code)).toMatch(/^[0-9A-Z]{4}(-[0-9A-Z]{4}){3}$/);
  });

  it("normalizes typed codes with dashes, spaces, lowercase, and look alike letters", () => {
    expect(normalizeRecoveryCode("abcd-efgh jkmn pqrs")).toBe("ABCDEFGHJKMNPQRS");
    expect(normalizeRecoveryCode("0O1I-LLLL-2222-3333")).toBe("0011" + "1111" + "2222" + "3333");
  });

  it("rejects codes with the wrong length or characters", () => {
    expect(normalizeRecoveryCode("ABCD-EFGH-JKMN")).toBeNull();
    expect(normalizeRecoveryCode("ABCD-EFGH-JKMN-PQRSX")).toBeNull();
    expect(normalizeRecoveryCode("ABCD-EFGH-JKMN-PQR!")).toBeNull();
    expect(normalizeRecoveryCode("")).toBeNull();
  });

  it("hashes a code the same way whatever its formatting, once normalized", async () => {
    const normalized = normalizeRecoveryCode("abcd-efgh-jkmn-pqrs")!;
    expect(await hashRecoveryCode(normalized)).toBe(await hashRecoveryCode("ABCDEFGHJKMNPQRS"));
    expect(await hashRecoveryCode(normalized)).not.toBe(await hashRecoveryCode("ABCDEFGHJKMNPQRT"));
  });

  it("recognizes only guest placeholder addresses as guests", () => {
    expect(isGuestEmail("0f1e2d3c-0000-4000-8000-000000000000@guest.invalid")).toBe(true);
    expect(isGuestEmail("ada@example.com")).toBe(false);
    expect(isGuestEmail("ada@guest.invalid.example.com")).toBe(false);
    expect(isGuestEmail(null)).toBe(false);
  });
});
