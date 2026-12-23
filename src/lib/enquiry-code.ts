import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

// The code is never stored or returned to the browser. The browser holds a token
// signed over email + expiry + code, so checking needs the server's secret.
// Limits are kept in memory, so they apply per server instance, not globally.

export const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_WRONG_TRIES = 5;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_EMAIL = 5;
const MAX_SENDS_PER_IP = 15;

const sends = new Map<string, number[]>();
const wrongTries = new Map<string, { count: number; expires: number }>();
const used = new Map<string, number>();

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 160) return null;
  return /^[^\s@<>(),;:"[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z0-9-]{2,}$/.test(email) ? email : null;
}

function sign(email: string, expires: number, nonce: string, code: string): Buffer {
  const secret = process.env.ENQUIRY_CODE_SECRET || process.env.SES_SMTP_PASS;
  if (!secret) throw new Error("No secret available to sign enquiry codes");
  return createHmac("sha256", secret)
    .update(["enquiry-code-v1", email, expires, nonce, code].join("\n"))
    .digest();
}

function prune(now: number) {
  for (const [key, times] of sends) {
    if (times.every((time) => now - time >= SEND_WINDOW_MS)) sends.delete(key);
  }
  for (const [key, entry] of wrongTries) if (entry.expires <= now) wrongTries.delete(key);
  for (const [key, expires] of used) if (expires <= now) used.delete(key);
}

/** Counts this send, or returns false when the email or IP has asked too often. */
export function allowCodeSend(email: string, ip: string): boolean {
  const now = Date.now();
  prune(now);
  const limits: [string, number][] = [
    [`email:${email}`, MAX_SENDS_PER_EMAIL],
    [`ip:${ip}`, MAX_SENDS_PER_IP],
  ];
  const recent = limits.map(([key]) =>
    (sends.get(key) ?? []).filter((time) => now - time < SEND_WINDOW_MS)
  );
  if (recent.some((times, i) => times.length >= limits[i][1])) return false;
  limits.forEach(([key], i) => sends.set(key, [...recent[i], now]));
  return true;
}

export function createCode(email: string): { code: string; token: string } {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expires = Date.now() + CODE_TTL_MS;
  const nonce = randomBytes(12).toString("hex");
  return { code, token: `${expires}.${nonce}.${sign(email, expires, nonce, code).toString("hex")}` };
}

export type CodeCheck = { ok: true; release: () => void } | { ok: false; error: string };

/** Checks a code and claims it. Call release() if the enquiry then fails to send. */
export function claimCode(email: string, code: unknown, token: unknown): CodeCheck {
  const expired = { ok: false, error: "That code has expired. Please request a new one." } as const;
  const match = typeof token === "string" ? /^(\d{13})\.([0-9a-f]{24})\.([0-9a-f]{64})$/.exec(token) : null;
  if (!match) return { ok: false, error: "Please verify your email address first." };

  const expires = Number(match[1]);
  const nonce = match[2];
  const now = Date.now();
  prune(now);
  if (expires <= now || used.has(nonce)) return expired;

  const tries = wrongTries.get(nonce)?.count ?? 0;
  if (tries >= MAX_WRONG_TRIES) {
    return { ok: false, error: "Too many wrong codes. Please request a new one." };
  }

  const digits = typeof code === "string" ? code.replace(/\s/g, "") : "";
  const valid =
    /^\d{6}$/.test(digits) &&
    timingSafeEqual(sign(email, expires, nonce, digits), Buffer.from(match[3], "hex"));
  if (!valid) {
    wrongTries.set(nonce, { count: tries + 1, expires: now + CODE_TTL_MS });
    return { ok: false, error: "That code is not correct. Check the email and try again." };
  }

  used.set(nonce, expires);
  return { ok: true, release: () => used.delete(nonce) };
}
