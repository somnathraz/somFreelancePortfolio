// Run on Node 22.15+: node --experimental-strip-types --test tests/calendar-booking.test.mjs
// Email goes to nodemailer's JSON transport and Google Calendar is stubbed:
// nothing leaves the machine.
process.env.TZ = 'UTC'; // same as Vercel

import assert from 'node:assert/strict';
import test, { beforeEach, mock } from 'node:test';
import nodemailer from 'nodemailer';
import { NextRequest } from 'next/server.js';
import './helpers/app-modules.mjs';
import { calendar } from './helpers/google-calendar-stub.mjs';

const sent = [];
let transportOptions;
const createTransport = nodemailer.createTransport;
mock.method(nodemailer, 'createTransport', (options) => {
    transportOptions = options;
    const transport = createTransport({ jsonTransport: true });
    return {
        async sendMail(mail) {
            const info = await transport.sendMail(mail);
            sent.push({ ...JSON.parse(info.message), envelope: info.envelope });
            return info;
        },
    };
});

const { sendBookingConfirmation } = await import('../src/lib/email.ts');
const { POST } = await import('../src/app/api/calendar/book/route.ts');
const { GET } = await import('../src/app/api/calendar/availability/route.ts');

// Thursday 17 December 2026, 10:00 IST
mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-17T04:30:00.000Z') });

const valid = {
    name: 'Asha Rao',
    email: 'asha@example.com',
    phone: '+91 98765 43210',
    projectDetails: 'A booking tool.\nTwo user roles.',
    startTime: '2026-12-18T03:30:00.000Z', // Friday 09:00 IST
    timezone: 'America/New_York',
};

function post(body) {
    return POST(new NextRequest('http://localhost/api/calendar/book', {
        method: 'POST',
        body: typeof body === 'string' ? body : JSON.stringify(body),
    }));
}

async function assertRejected(body, label) {
    const response = await post(body);
    assert.equal(response.status, 400, label);
    assert.equal(typeof (await response.json()).error, 'string', label);
    assert.equal(calendar.events.length, 0, `${label}: no event`);
    assert.equal(sent.length, 0, `${label}: no email`);
}

beforeEach(() => {
    calendar.busy = [];
    calendar.events.length = 0;
    sent.length = 0;
});

test('a valid booking creates one event and emails only the client', async () => {
    const response = await post(valid);
    assert.equal(response.status, 200);
    assert.equal(calendar.events.length, 1);
    assert.equal(calendar.events[0].start.toISOString(), valid.startTime);
    assert.equal(calendar.events[0].end.toISOString(), '2026-12-18T03:50:00.000Z');
    assert.deepEqual(sent.map((mail) => mail.envelope.to), [['asha@example.com']]);
});

test('optional fields may be missing, null or blank', async () => {
    const { name, email, startTime } = valid;
    for (const extra of [
        {},
        { phone: null, projectDetails: null, timezone: null },
        { phone: ' ', projectDetails: '', timezone: '' },
    ]) {
        assert.equal((await post({ name, email, startTime, ...extra })).status, 200);
    }
});

test('surrounding whitespace is trimmed from text fields', async () => {
    assert.equal((await post({ ...valid, name: ' Asha Rao ', email: ' asha@example.com ' })).status, 200);
    assert.equal(calendar.events[0].summary, 'Project Discussion: Asha Rao');
    assert.equal(calendar.events[0].attendeeEmail, 'asha@example.com');
});

test('rejects bodies that are not a JSON object', async () => {
    for (const body of ['{', '', 'null', '[]', '"text"', '1']) await assertRejected(body, `body ${body}`);
});

test('rejects missing or blank required fields', async () => {
    for (const field of ['name', 'email', 'startTime']) {
        for (const value of [undefined, null, '', '   ']) {
            await assertRejected({ ...valid, [field]: value }, `${field}=${value}`);
        }
    }
});

test('rejects fields that are not strings', async () => {
    for (const field of Object.keys(valid)) {
        for (const value of [1, true, {}, [valid[field]]]) {
            await assertRejected({ ...valid, [field]: value }, `${field}=${JSON.stringify(value)}`);
        }
    }
});

test('accepts fields at their length limit and rejects one character more', async () => {
    for (const [field, max] of [['name', 120], ['phone', 40], ['projectDetails', 2000]]) {
        await assertRejected({ ...valid, [field]: '1'.repeat(max + 1) }, `${field} too long`);
        assert.equal((await post({ ...valid, [field]: '1'.repeat(max) })).status, 200, field);
        calendar.events.length = 0;
        sent.length = 0;
    }
});

test('rejects line breaks and control characters in single-line fields', async () => {
    for (const field of ['name', 'phone']) {
        for (const char of ['\n', '\r', '\0', String.fromCharCode(0x2028)]) {
            await assertRejected({ ...valid, [field]: `1${char}2` }, `${field} ${JSON.stringify(char)}`);
        }
    }
});

test('accepts ordinary email addresses', async () => {
    for (const email of ["o'brien+calls@mail.example.co.uk", 'a_b-c.d@xn--bcher-kva.example', 'A1@example.io']) {
        assert.equal((await post({ ...valid, email })).status, 200, email);
        assert.deepEqual(sent.at(-1).envelope.to, [email]);
    }
});

test('rejects anything other than one plain email address', async () => {
    for (const email of [
        'plain',
        'a@b',
        '@example.com',
        'a@',
        'a@example.com,b@example.com',
        'a@example.com;b@example.com',
        'a@example.com b@example.com',
        'a@example.com\nb@example.com',
        'Asha <a@example.com>',
        '<a@example.com>',
        '"a b"@example.com',
        'group:a@example.com;',
        'a@example.com(b@example.com)',
        'a@b@example.com',
        '.a@example.com',
        'a.@example.com',
        'a..b@example.com',
        'a@-example.com',
        'a@example-.com',
        'a@example..com',
        'a@[127.0.0.1]',
        'a@127.0.0.1',
        `${'a'.repeat(65)}@example.com`,
        `a@${'b'.repeat(64)}.com`,
        `a@${'b.'.repeat(130)}com`,
    ]) await assertRejected({ ...valid, email }, email);
});

test('rejects addresses that nodemailer 8 parses into other recipients or parses slowly', async () => {
    for (const email of [
        'a@x.com, b@y.com',
        ['a@x.com', 'b@y.com'],
        { name: 'n', address: 'a@x.com' },
        'ok@x.com (a (b) evil@y.com)',
        'g:"a; evil@y.com" <ok@x.com>;',
        '<"a>b@evil.com"@x.com>',
        'a@x.com\r\nBcc: evil@y.com',
        `a${' '.repeat(40000)}b`,
    ]) await assertRejected({ ...valid, email }, JSON.stringify(email).slice(0, 60));
});

test('rejects unknown time zones', async () => {
    for (const timezone of ['Mars/Olympus', 'not a zone', '<b>', 'A'.repeat(500)]) {
        await assertRejected({ ...valid, timezone }, timezone);
    }
});

test('rejects start times that are malformed, past or outside the offered slots', async () => {
    for (const [startTime, label] of [
        ['tomorrow', 'not a date'],
        ['2026-12-18', 'date only'],
        ['2026-12-18T03:30:00', 'no UTC marker'],
        ['2026-02-30T03:30:00.000Z', 'impossible date'],
        ['2026-12-16T03:30:00.000Z', 'yesterday'],
        ['2026-12-17T04:20:00.000Z', 'earlier today'],
        ['2026-12-18T03:31:00.000Z', 'off the slot grid by a minute'],
        ['2026-12-18T03:30:01.000Z', 'off the slot grid by a second'],
        ['2026-12-18T03:30:00.001Z', 'off the slot grid by a millisecond'],
        ['2026-12-18T02:40:00.000Z', 'before opening'],
        ['2026-12-18T16:00:00.000Z', 'after closing'],
        ['2026-12-19T03:30:00.000Z', 'Saturday'],
        ['2026-12-20T03:30:00.000Z', 'Sunday'],
        ['2027-01-01T03:30:00.000Z', 'beyond the 14-day window'],
    ]) await assertRejected({ ...valid, startTime }, label);
});

test('booking accepts exactly the slots that availability offers', async () => {
    let offered = 0;
    for (const startDate of ['2026-12-17', '2026-12-24', '2026-12-31']) {
        const response = await GET(new NextRequest(`http://localhost/api/calendar/availability?startDate=${startDate}`));
        for (const slot of (await response.json()).days.flatMap((day) => day.slots)) {
            const { status } = await post({ ...valid, startTime: slot.start });
            assert.equal(status, slot.available ? 200 : 400, slot.start);
            if (slot.available) offered += 1;
        }
    }
    assert.ok(offered > 100, `${offered} slots offered`);
});

test('a slot that has been taken is refused with 409', async () => {
    calendar.busy = [{ start: '2026-12-18T03:40:00.000Z', end: '2026-12-18T04:00:00.000Z' }];
    assert.equal((await post(valid)).status, 409);
    assert.equal(calendar.events.length, 0);
    assert.equal(sent.length, 0);
});

test('the confirmation email escapes every user value in its HTML', async () => {
    await sendBookingConfirmation({
        clientName: '<b>N&"</b>',
        clientEmail: 'asha@example.com',
        clientPhone: '<i>P</i>',
        projectDetails: '<a href="https://evil.example">D</a>',
        meetLink: 'https://meet.example/?a=1&b="><u>L</u>',
        startTime: new Date(valid.startTime),
        endTime: new Date('2026-12-18T03:50:00.000Z'),
        timezone: 'UTC',
    });
    const { html, text } = sent[0];
    for (const raw of ['<b>', '<i>', 'href="https://evil.example"', '<u>']) {
        assert.ok(!html.includes(raw), `raw ${raw} in HTML`);
    }
    assert.ok(html.includes('Hi &lt;b&gt;N&amp;&quot;&lt;/b&gt;,'));
    assert.ok(html.includes('&lt;i&gt;P&lt;/i&gt;'));
    assert.ok(html.includes('&lt;a href=&quot;https://evil.example&quot;&gt;D&lt;/a&gt;'));
    assert.ok(html.includes('href="https://meet.example/?a=1&amp;b=&quot;&gt;&lt;u&gt;L&lt;/u&gt;"'));
    assert.ok(text.includes('Hi <b>N&"</b>,'), 'plain text stays unescaped');
});

test('the SES transport refuses to send without TLS', () => {
    assert.equal(transportOptions.port, 587);
    assert.equal(transportOptions.requireTLS, true);
});
