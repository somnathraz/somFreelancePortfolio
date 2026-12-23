import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'leads_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 7;
export const MIN_PASSWORD_LENGTH = 16;

/** The configured password, or null when it is missing or too short to be safe. */
function configuredPassword(): string | null {
    const password = process.env.LEADS_PASSWORD ?? '';
    return password.length >= MIN_PASSWORD_LENGTH ? password : null;
}

export function isSignInConfigured(): boolean {
    return configuredPassword() !== null;
}

function safeEqual(a: string, b: string): boolean {
    const hash = (value: string) => createHash('sha256').update(value).digest();
    return timingSafeEqual(hash(a), hash(b));
}

const sign = (expires: string, password: string) =>
    createHmac('sha256', password).update(`leads-session:${expires}`).digest('hex');

export function isCorrectPassword(attempt: string): boolean {
    const password = configuredPassword();
    return password !== null && safeEqual(attempt, password);
}

/** A signed expiry time. Changing LEADS_PASSWORD signs everyone out. */
export function createSession(now: number): string {
    const password = configuredPassword();
    if (!password) throw new Error('LEADS_PASSWORD is not set');
    const expires = String(now + SESSION_SECONDS * 1000);
    return `${expires}.${sign(expires, password)}`;
}

export function isValidSession(token: string | undefined, now = Date.now()): boolean {
    const password = configuredPassword();
    if (!password || !token) return false;
    const [expires, signature, ...rest] = token.split('.');
    if (!signature || rest.length > 0 || !/^\d+$/.test(expires)) return false;
    return safeEqual(signature, sign(expires, password)) && Number(expires) > now;
}
