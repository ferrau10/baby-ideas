import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/** A long random secret (32 bytes) that is safe to put in a cookie or a link. */
export function newSecret(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Only this hash of the owner secret is saved. The secret is already long and random,
 * so a plain SHA-256 is enough (there is nothing to guess).
 */
export function hashSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
