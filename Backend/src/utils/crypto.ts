import crypto from 'crypto';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

/** Cryptographically secure 6-digit OTP (not Math.random). */
export function generateSecureOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

/** Hash refresh tokens before persisting — limits damage if DB is compromised. */
export async function hashToken(token: string): Promise<string> {
  return bcrypt.hash(token, SALT_ROUNDS);
}

export async function compareTokenHash(token: string, hash: string): Promise<boolean> {
  return bcrypt.compare(token, hash);
}

/** Constant-time safe string comparison for sensitive values. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
