// Run on Node 22.15+: node --experimental-strip-types --test tests/enquiry-code.test.mjs
// Email goes to nodemailer's JSON transport: nothing leaves the machine.
process.env.ENQUIRY_CODE_SECRET = 'test-secret';

import assert from 'node:assert/strict';
import test, { beforeEach, mock } from 'node:test';
import nodemailer from 'nodemailer';
import { NextRequest } from 'next/server.js';
import './helpers/app-modules.mjs';

const sent = [];
let failNext = false;
const createTransport = nodemailer.createTransport;
mock.method(nodemailer, 'createTransport', () => {
    const transport = createTransport({ jsonTransport: true });
    return {
        async sendMail(mail) {
            if (failNext) {
                failNext = false;
                throw new Error('SMTP down');
            }
            sent.push(JSON.parse((await transport.sendMail(mail)).message));
        },
    };
});
mock.method(console, 'error', () => {});

const { POST: requestCode } = await import('../src/app/api/enquiry/code/route.ts');
const { POST: submit } = await import('../src/app/api/enquiry/route.ts');

mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-23T04:30:00.000Z') });

let ip = 0;
beforeEach(() => {
    sent.length = 0;
    ip += 1;
});

const call = async (handler, body, from = `10.0.0.${ip}`) => {
    const response = await handler(
        new NextRequest('http://localhost/api/enquiry', {
            method: 'POST',
            headers: { 'x-forwarded-for': from },
            body: JSON.stringify(body),
        })
    );
    return { status: response.status, body: await response.json() };
};
const enquiry = (extra) => ({
    name: 'Asha Rao', building: 'A booking tool', stage: 'New product',
    budget: 'Prefer to discuss', source: 'contact', ...extra,
});
const getCode = async (email) => {
    const { status, body } = await call(requestCode, { email });
    assert.equal(status, 200);
    return { codeToken: body.token, code: sent.at(-1).subject.slice(0, 6) };
};
const wrong = (code) => (code === '000000' ? '000001' : '000000');

test('a verified enquiry is sent, with Reply going to the client', async () => {
    const proof = await getCode('Asha@Example.com ');
    assert.equal(sent[0].to[0].address, 'asha@example.com');
    const result = await call(submit, enquiry({ email: 'asha@example.com', phone: '+91 98765 43210', ...proof }));
    assert.equal(result.status, 200);
    assert.equal(sent[1].replyTo[0].address, 'asha@example.com');
    assert.match(sent[1].text, /98765 43210/);
});

test('the response never contains the code', async () => {
    const { body } = await call(requestCode, { email: 'leak@example.com' });
    assert.deepEqual(Object.keys(body), ['token']);
    assert.equal(body.token.split('.').length, 3);
});

test('phone-only, unverified and mismatched enquiries are refused', async () => {
    const proof = await getCode('one@example.com');
    sent.length = 0;
    for (const body of [
        enquiry({ contact: '(250) 555-0100' }),
        enquiry({ email: '(250) 555-0100', ...proof }),
        enquiry({ email: 'one@example.com' }),
        enquiry({ email: 'other@example.com', ...proof }),
        enquiry({ email: 'one@example.com', ...proof, code: wrong(proof.code) }),
    ]) {
        assert.equal((await call(submit, body)).status, 400);
    }
    assert.equal(sent.length, 0);
});

test('a code works once, but survives a failed send', async () => {
    const body = enquiry({ email: 'once@example.com', ...(await getCode('once@example.com')) });
    failNext = true;
    assert.equal((await call(submit, body)).status, 500);
    assert.equal((await call(submit, body)).status, 200);
    assert.equal((await call(submit, body)).status, 400);
});

test('five wrong tries lock the code', async () => {
    const proof = await getCode('lock@example.com');
    for (let i = 0; i < 5; i += 1) {
        await call(submit, enquiry({ email: 'lock@example.com', ...proof, code: wrong(proof.code) }));
    }
    const result = await call(submit, enquiry({ email: 'lock@example.com', ...proof }));
    assert.equal(result.status, 400);
    assert.match(result.body.error, /Too many/);
});

test('a code expires after 10 minutes', async () => {
    const proof = await getCode('late@example.com');
    mock.timers.tick(10 * 60 * 1000);
    const result = await call(submit, enquiry({ email: 'late@example.com', ...proof }));
    assert.match(result.body.error, /expired/);
});

test('code emails are limited per address and per IP', async () => {
    for (let i = 0; i < 5; i += 1) await getCode('flood@example.com');
    assert.equal((await call(requestCode, { email: 'flood@example.com' }, '10.9.9.9')).status, 429);
    for (let i = 0; i < 10; i += 1) await getCode(`user${i}@example.com`);
    assert.equal((await call(requestCode, { email: 'fresh@example.com' })).status, 429);
});

test('addresses that could reach several people are refused', async () => {
    for (const email of ['a@example.com,b@example.com', 'A <a@example.com>', 'a@example.com\nBcc: b@example.com', 'a@b', '', null]) {
        assert.equal((await call(requestCode, { email })).status, 400);
    }
    assert.equal(sent.length, 0);
});
