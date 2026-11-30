// Crockford base32: no I, L, O, or U, so typed codes stay readable.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_RE = /^[0-9A-HJKMNP-TV-Z]{16}$/;
export const GUEST_EMAIL_DOMAIN = "guest.invalid";

export function generateRecoveryCode(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => ALPHABET[byte % 32]).join("");
}

export function formatRecoveryCode(code: string): string {
  return code.match(/.{4}/g)!.join("-");
}

export function normalizeRecoveryCode(input: string): string | null {
  const cleaned = input.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return CODE_RE.test(cleaned) ? cleaned : null;
}

export async function hashRecoveryCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function isGuestEmail(email: string | null | undefined): boolean {
  return Boolean(email?.endsWith(`@${GUEST_EMAIL_DOMAIN}`));
}
