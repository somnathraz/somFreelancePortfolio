// node --experimental-strip-types --test tests/leads-db-down.test.mjs
import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import './helpers/app-modules.mjs';

test('an unreachable database gives up quickly without throwing', async () => {
    mock.method(console, 'error', () => {});
    process.env.MONGODB_URI = 'mongodb://127.0.0.1:1';
    const { saveLead, setLeadStatus } = await import('../src/lib/leads.ts');
    const started = Date.now();
    const id = await saveLead({ type: 'enquiry', contact: 'a', summary: 'b', details: {} });
    assert.equal(id, null);
    await setLeadStatus(id, 'email_sent');
    assert.ok(Date.now() - started < 5000);
});
