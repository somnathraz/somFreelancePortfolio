import { addDays } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

// The slot grid, shared by /api/calendar/availability and /api/calendar/book.
export const MEETING_DURATION = 20; // minutes
export const BUFFER_TIME = 30; // minutes between meetings
export const WORK_START_HOUR = 9; // 9 AM
export const WORK_END_HOUR = 21; // 9 PM
export const YOUR_TIMEZONE = 'Asia/Kolkata';
export const MAX_BOOKING_DAYS = 14;

const MINUTE = 60_000;

/** Whether the availability route would offer this start time, busy slots aside. */
export function isOfferedSlot(start: Date, now: Date): boolean {
    if (start <= now) return false;

    const date = formatInTimeZone(start, YOUR_TIMEZONE, 'yyyy-MM-dd');
    const day = new Date(`${date}T00:00:00Z`);
    if (day > addDays(now, MAX_BOOKING_DAYS)) return false;

    const weekday = day.getUTCDay();
    if (weekday === 0 || weekday === 6) return false;

    const opening = fromZonedTime(`${date}T00:00:00`, YOUR_TIMEZONE).getTime() + WORK_START_HOUR * 60 * MINUTE;
    const sinceOpening = start.getTime() - opening;
    return (
        sinceOpening >= 0 &&
        sinceOpening < (WORK_END_HOUR - WORK_START_HOUR) * 60 * MINUTE &&
        sinceOpening % ((MEETING_DURATION + BUFFER_TIME) * MINUTE) === 0
    );
}

export interface BookingRequest {
    name: string;
    email: string;
    phone?: string;
    projectDetails?: string;
    timezone?: string;
    start: Date;
}

type ParseResult =
    | { ok: true; booking: BookingRequest }
    | { ok: false; error: string };

// One bare address: no display name, quotes, comments, lists or IP literals.
const EMAIL_LOCAL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const UTC_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const CONTROL_CHARS = /[\p{Cc}\p{Zl}\p{Zp}]/u;

function isPlainEmail(value: string): boolean {
    if (value.length > 254) return false;
    const [local, domain, ...rest] = value.split('@');
    if (!domain || rest.length > 0) return false;
    const labels = domain.split('.');
    return (
        local.length <= 64 &&
        EMAIL_LOCAL.test(local) &&
        labels.length > 1 &&
        labels.every((label) => DOMAIN_LABEL.test(label)) &&
        /^[a-z]/i.test(labels[labels.length - 1])
    );
}

function isTimezone(value: string): boolean {
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: value });
        return true;
    } catch {
        return false;
    }
}

/** Trimmed text; '' when absent; null when it is not a string. */
function readText(value: unknown): string | null {
    if (value === undefined || value === null) return '';
    return typeof value === 'string' ? value.trim() : null;
}

export function parseBookingRequest(body: unknown, now: Date): ParseResult {
    const fail = (error: string): ParseResult => ({ ok: false, error });

    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request.');

    const input = body as Record<string, unknown>;
    const name = readText(input.name);
    const email = readText(input.email);
    const phone = readText(input.phone);
    const projectDetails = readText(input.projectDetails);
    const startTime = readText(input.startTime);
    const timezone = readText(input.timezone);

    if (
        name === null || email === null || phone === null ||
        projectDetails === null || startTime === null || timezone === null
    ) {
        return fail('Invalid request.');
    }
    if (!name || !email || !startTime) return fail('Name, email, and start time are required');
    if (name.length > 120 || CONTROL_CHARS.test(name)) {
        return fail('Please enter a name of up to 120 characters.');
    }
    if (!isPlainEmail(email)) return fail('Please enter one valid email address.');
    if (phone.length > 40 || CONTROL_CHARS.test(phone)) {
        return fail('Please enter a phone number of up to 40 characters.');
    }
    if (projectDetails.length > 2000) {
        return fail('Please keep the project details to 2,000 characters or fewer.');
    }
    if (timezone && !isTimezone(timezone)) return fail('Invalid time zone.');

    const start = new Date(startTime);
    if (!UTC_TIMESTAMP.test(startTime) || Number.isNaN(start.getTime())) return fail('Invalid start time');
    if (!isOfferedSlot(start, now)) {
        return fail('That time cannot be booked. Please select another time.');
    }

    return {
        ok: true,
        booking: {
            name,
            email,
            phone: phone || undefined,
            projectDetails: projectDetails || undefined,
            timezone: timezone || undefined,
            start,
        },
    };
}
