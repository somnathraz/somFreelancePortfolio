// Needs a local MongoDB. Run on Node 22.15+:
// MONGODB_TEST_URI=mongodb://127.0.0.1:27017 node --experimental-strip-types --test tests/leads.test.mjs
// Email and Google Calendar are stubbed: nothing leaves the machine.
import assert from 'node:assert/strict';
import test, { after, beforeEach, mock } from 'node:test';
import { MongoClient } from 'mongodb';
import nodemailer from 'nodemailer';
import { NextRequest } from 'next/server.js';
import './helpers/app-modules.mjs';
import { calendar } from './helpers/google-calendar-stub.mjs';

const uri = process.env.MONGODB_TEST_URI;
if (!uri) throw new Error('Set MONGODB_TEST_URI to a local MongoDB');
process.env.MONGODB_DB = 'somsite_test';

let emailFails = false;
let statusWhenEmailing;
const db = (await new MongoClient(uri).connect());
const leads = db.db('somsite_test').collection('leads');
mock.method(nodemailer, 'createTransport', () => ({
    async sendMail() {
        statusWhenEmailing = (await leads.findOne())?.status;
        if (emailFails) throw new Error('SES is down');
    },
}));
mock.method(console, 'error', () => {});

const { POST: enquiry } = await import('../src/app/api/enquiry/route.ts');
const { POST: calculator } = await import('../src/app/api/tools/cost-calculator-lead/route.ts');
const { POST: book } = await import('../src/app/api/calendar/book/route.ts');
const { GET: availability } = await import('../src/app/api/calendar/availability/route.ts');
const { listLeads, saveLead } = await import('../src/lib/leads.ts');
const { CALCULATOR_QUESTIONS } = await import('../src/lib/mvp-cost-calculator.ts');
const auth = await import('../src/lib/leads-auth.ts');

const send = (route, body) =>
    route(new NextRequest('http://localhost/api', { method: 'POST', body: JSON.stringify(body) }));

const validEnquiry = {
    name: 'Asha Rao', contact: 'asha@example.com', building: 'A booking tool',
    stage: 'New product', budget: '$5k', source: 'contact',
};

beforeEach(async () => {
    process.env.MONGODB_URI = uri;
    emailFails = false;
    statusWhenEmailing = undefined;
    calendar.busy = [];
    calendar.events.length = 0;
    await leads.deleteMany({});
});
after(async () => {
    await db.db('somsite_test').dropDatabase();
    process.nextTick(() => process.exit());
});

test('an enquiry is saved before the email goes out', async () => {
    assert.equal((await send(enquiry, validEnquiry)).status, 200);
    assert.equal(statusWhenEmailing, 'received');
    const [lead] = await leads.find().toArray();
    assert.equal(lead.status, 'email_sent');
    assert.equal(lead.name, 'Asha Rao');
    assert.equal(lead.details.Project, 'A booking tool');
});

test('an enquiry is kept when the email fails', async () => {
    emailFails = true;
    assert.equal((await send(enquiry, validEnquiry)).status, 500);
    assert.equal((await leads.findOne()).status, 'email_failed');
});

test('an invalid enquiry is not saved', async () => {
    assert.equal((await send(enquiry, { ...validEnquiry, name: '' })).status, 400);
    assert.equal(await leads.countDocuments(), 0);
});

test('a calculator lead is saved with its estimate', async () => {
    const answers = Object.fromEntries(CALCULATOR_QUESTIONS.map((q) => [q.field, q.options[0].value]));
    assert.equal((await send(calculator, { email: 'sam@example.com', answers })).status, 200);
    const lead = await leads.findOne();
    assert.equal(lead.contact, 'sam@example.com');
    assert.equal(lead.status, 'email_sent');
    assert.match(lead.summary, /\$.*weeks/);
});

test('bookings record booked, slot taken and failed', async () => {
    const days = [];
    for (const add of [1, 4]) {
        const startDate = new Date(Date.now() + add * 86400000).toISOString().slice(0, 10);
        const url = `http://localhost/api/calendar/availability?startDate=${startDate}`;
        days.push(...(await (await availability(new NextRequest(url))).json()).days);
    }
    const slot = days.flatMap((day) => day.slots).find((s) => s.available);
    const booking = { name: 'John', email: 'john@example.com', startTime: slot.start };

    assert.equal((await send(book, booking)).status, 200);
    assert.equal((await leads.findOne()).status, 'booked');

    await leads.deleteMany({});
    calendar.busy = [{ start: slot.start, end: slot.end }];
    assert.equal((await send(book, booking)).status, 409);
    assert.equal((await leads.findOne()).status, 'slot_taken');

    await leads.deleteMany({});
    calendar.busy = null; // makes the availability check throw
    assert.equal((await send(book, booking)).status, 500);
    assert.equal((await leads.findOne()).status, 'booking_failed');
});

test('forms still work with no database configured', async () => {
    delete process.env.MONGODB_URI;
    assert.equal((await send(enquiry, validEnquiry)).status, 200);
});

test('very long values are cut', async () => {
    await saveLead({ type: 'enquiry', contact: 'a', summary: 'b', details: { Source: 'x'.repeat(100_000) } });
    assert.equal((await leads.findOne()).details.Source.length, 4000);
});

test('the list is newest first, filtered and paged', async () => {
    for (let i = 0; i < 52; i += 1) {
        await saveLead({ type: i % 2 ? 'booking' : 'enquiry', contact: `c${i}`, summary: 's', details: {} });
    }
    const first = await listLeads(undefined, 1);
    assert.equal(first.total, 52);
    assert.equal(first.leads.length, 50);
    assert.equal(first.leads[0].contact, 'c51');
    assert.equal((await listLeads(undefined, 2)).leads.length, 2);
    assert.equal((await listLeads('booking', 1)).total, 26);
});

test('sign-in needs a long password and a genuine unexpired session', () => {
    const now = Date.now();
    for (const weak of ['', 'short']) {
        process.env.LEADS_PASSWORD = weak;
        assert.equal(auth.isCorrectPassword(weak), false);
        assert.equal(auth.isValidSession(`${now + 1000}.abc`, now), false);
    }
    process.env.LEADS_PASSWORD = 'test-only-password-1';
    assert.equal(auth.isCorrectPassword('test-only-password-1'), true);
    assert.equal(auth.isCorrectPassword('test-only-password-2'), false);

    const session = auth.createSession(now);
    assert.equal(auth.isValidSession(session, now), true);
    assert.equal(auth.isValidSession(session, now + auth.SESSION_SECONDS * 1000), false);
    const [expires, signature] = session.split('.');
    assert.equal(auth.isValidSession(`${Number(expires) + 1}.${signature}`, now), false);
    assert.equal(auth.isValidSession(undefined, now), false);

    process.env.LEADS_PASSWORD = 'a-different-password';
    assert.equal(auth.isValidSession(session, now), false);
});
