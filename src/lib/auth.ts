import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "mini_card_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 horas

interface SessionPayload {
  role: "admin";
  exp: number;
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 5 * 60 * 1000;

function getSigningKey(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  const pin = process.env.ADMIN_PIN?.trim() ?? "";
  return crypto
    .createHash("sha256")
    .update(`mini-card-session:${pin}`)
    .digest("hex");
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    const paddedB = Buffer.alloc(bufA.length);
    bufB.copy(paddedB, 0, 0, Math.min(bufB.length, bufA.length));
    crypto.timingSafeEqual(bufA, paddedB);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPin(inputPin: string): {
  ok: boolean;
  misconfigured?: boolean;
} {
  const expectedPin = process.env.ADMIN_PIN?.trim();
  if (!expectedPin) {
    return { ok: false, misconfigured: true };
  }
  return { ok: safeCompareStrings(inputPin.trim(), expectedPin) };
}

export function createSessionToken(): string {
  const payload: SessionPayload = {
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getSigningKey())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSigningKey())
    .update(encodedPayload)
    .digest("base64url");

  if (!safeCompareStrings(providedSig, expectedSig)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as SessionPayload;
    return (
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record || record.resetAt <= now) {
    return { allowed: true };
  }

  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((record.resetAt - now) / 1000),
    };
  }

  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    record.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}
