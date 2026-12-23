// Run on Node 22.15+: node --experimental-strip-types --test tests/assistant-chat-limit.test.mjs
// Gemini is stubbed at fetch: nothing leaves the machine and no quota is used.
process.env.GEMINI_API_KEY = 'test-key';

import assert from 'node:assert/strict';
import test, { beforeEach, mock } from 'node:test';
import { NextRequest } from 'next/server.js';
import './helpers/app-modules.mjs';

let geminiCalls = 0;
mock.method(globalThis, 'fetch', async (url) => {
    assert.match(String(url), /^https:\/\/generativelanguage\.googleapis\.com\//);
    geminiCalls += 1;
    return Response.json({
        candidates: [{ content: { role: 'model', parts: [{ text: 'Hello' }] }, finishReason: 'STOP' }],
    });
});

const { POST } = await import('../src/app/api/assistant/chat/route.ts');

const HOUR = 60 * 60 * 1000;
mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-23T04:30:00.000Z') });

let ip = 0;
beforeEach(() => {
    geminiCalls = 0;
    ip += 1;
});

const hello = { messages: [{ role: 'user', content: 'What do you build?' }] };
const chat = async (from = `10.0.0.${ip}`, body = hello) => {
    const response = await POST(
        new NextRequest('https://example.test/api/assistant/chat', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-forwarded-for': from },
            body: JSON.stringify(body),
        })
    );
    return { status: response.status, body: await response.json() };
};
const fill = async () => {
    for (let i = 0; i < 30; i += 1) assert.equal((await chat()).status, 200);
};

test('blocks the 31st message in an hour before it reaches Gemini', async () => {
    await fill();
    const blocked = await chat();
    assert.equal(blocked.status, 429);
    assert.match(blocked.body.error, /book a call/i);
    assert.equal(geminiCalls, 30);
});

test('one visitor hitting the limit does not block another', async () => {
    await fill();
    assert.equal((await chat()).status, 429);
    assert.equal((await chat('10.9.9.9')).status, 200);
});

test('lets the visitor chat again after an hour', async () => {
    await fill();
    mock.timers.tick(HOUR - 1);
    assert.equal((await chat()).status, 429);
    mock.timers.tick(1);
    assert.equal((await chat()).status, 200);
});

test('invalid requests do not use up the allowance', async () => {
    for (let i = 0; i < 31; i += 1) {
        assert.equal((await chat(undefined, { messages: [] })).status, 400);
    }
    assert.equal((await chat()).status, 200);
});
