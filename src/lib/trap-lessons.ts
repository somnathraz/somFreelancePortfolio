import type { ConceptId } from "@/lib/concepts";
import type { DesignFlow } from "@/lib/trap-designs";

/**
 * Trap lessons: a bug inside a system, taught with the lesson template and played in Break the
 * Backend (`level`). Unlike the root episodes they have no recorded trace yet; the runnable code
 * lands in github.com/somnathraz/interview-traps under `sourcePath`.
 */
export interface TrapAttempt {
    label: string;
    /** One line. Full code belongs in `code` at the end of the lesson. */
    code: string;
    verdict: "fails" | "partly" | "works";
    why: string;
}

export interface TrapLessonContent {
    slug: string;
    title: string;
    question: string;
    system: string;
    /** Break the Backend level id. Omit when the trap has no playable level yet. */
    level?: string;
    /** The interview answer in one breath. Also used for the meta description. */
    rule: string;
    summary: { problem: string; cause: string; fix: string };
    why: string[];
    words: ConceptId[];
    picture: { intro: string; flows: DesignFlow[] };
    attempts: TrapAttempt[];
    fix: { paragraphs: string[]; cost: string; alsoSay?: { title: string; body: string } };
    checks: { q: string; a: string }[];
    code: { label: string; filename: string; code: string; lang?: string; note?: string }[];
    remember: string;
    sourcePath: string;
    /** ISO date, used for the sitemap. */
    updated: string;
}

const NOTE = "Example code. The tested version, with a proof test against real Postgres, lands in the repo.";

const ID_BUG = `import type { Pool } from "pg";
import { toBase62 } from "./base62";

// Read, then write: two requests can both read the same n.
export async function createLink(db: Pool, longUrl: string) {
  const { rows } = await db.query(
    "SELECT value FROM counters WHERE name = 'links'",
  );
  const n = BigInt(rows[0].value);
  await db.query(
    "UPDATE counters SET value = $1 WHERE name = 'links'",
    [String(n + 1n)],
  );

  const code = toBase62(n);
  await db.query(
    "INSERT INTO links (code, target) VALUES ($1, $2)",
    [code, longUrl],
  );
  return code;
}
`;

const ID_FIX = `import type { Pool } from "pg";
import { toBase62 } from "./base62";

// The database reads and bumps the counter in one step, so
// two requests at the same instant still get different numbers.
export async function createLink(db: Pool, longUrl: string) {
  const { rows } = await db.query("SELECT nextval('link_ids') AS n");
  const code = toBase62(BigInt(rows[0].n));

  await db.query(
    "INSERT INTO links (code, target) VALUES ($1, $2)",
    [code, longUrl],
  );
  return code;
}

// Also correct, if you keep a counters table:
//   UPDATE counters SET value = value + 1
//   WHERE name = 'links' RETURNING value - 1 AS n
`;

const ID_SCHEMA = `CREATE SEQUENCE link_ids START 1000;

CREATE TABLE links (
  code   text PRIMARY KEY, -- the safety net: a duplicate is rejected
  target text NOT NULL
);
`;

const STALE_BUG = `import type { Pool } from "pg";
import type Redis from "ioredis";

const TTL = 86_400; // one day

// Redirect: serve from Redis, fill it from Postgres on a miss.
export async function resolve(db: Pool, redis: Redis, code: string) {
  const key = \`link:\${code}\`;
  const hit = await redis.get(key);
  if (hit) return hit;

  const { rows } = await db.query(
    "SELECT target FROM links WHERE code = $1", [code],
  );
  const target: string | undefined = rows[0]?.target;
  // If an edit landed after the SELECT, this writes the old target back.
  if (target) await redis.set(key, target, "EX", TTL);
  return target;
}

// Edit: update Postgres, then drop the cached copy.
export async function updateTarget(
  db: Pool, redis: Redis, code: string, target: string,
) {
  await db.query(
    "UPDATE links SET target = $2 WHERE code = $1", [code, target],
  );
  await redis.del(\`link:\${code}\`);
}
`;

const STALE_FIX = `import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import type Redis from "ioredis";

const TTL = 86_400; // the safety net, not the fix

// Write the value only if our marker is still in the key.
const FILL_IF_OURS = \`
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("SET", KEYS[1], ARGV[2], "EX", ARGV[3])
end
return nil\`;

export async function resolve(db: Pool, redis: Redis, code: string) {
  const key = \`link:\${code}\`;
  const hit = await redis.get(key);
  if (hit && !hit.startsWith("fill:")) return hit;

  // Miss: leave a marker that expires in 5 s. An edit's DEL removes it.
  const marker = \`fill:\${randomUUID()}\`;
  const leased =
    !hit && (await redis.set(key, marker, "PX", 5000, "NX")) === "OK";

  const { rows } = await db.query(
    "SELECT target FROM links WHERE code = $1", [code],
  );
  const target: string | undefined = rows[0]?.target;
  if (leased && target) {
    await redis.eval(FILL_IF_OURS, 1, key, marker, target, TTL);
  }
  return target;
}

// The edit does not change: update Postgres, then delete the key.
// The DEL also removes any marker, so an older fill is refused.
export async function updateTarget(
  db: Pool, redis: Redis, code: string, target: string,
) {
  await db.query(
    "UPDATE links SET target = $2 WHERE code = $1", [code, target],
  );
  await redis.del(\`link:\${code}\`);
}
`;

const CLICK_BUG = `import type { Pool } from "pg";
import type Redis from "ioredis";

// Redirect, and count the click right here.
export async function redirect(db: Pool, redis: Redis, code: string) {
  // Every click writes to the same row, one transaction at a time.
  await db.query(
    "UPDATE links SET clicks = clicks + 1 WHERE code = $1",
    [code],
  );
  const dest = await redis.get(\`dest:\${code}\`);
  return \`302 → \${dest}\`;
}
`;

const CLICK_FIX = `import type { Pool } from "pg";
import type Redis from "ioredis";

// The redirect only redirects. INCR is atomic and in memory: no row lock.
export async function redirect(redis: Redis, code: string) {
  await redis.incr(\`clicks:\${code}\`);
  const dest = await redis.get(\`dest:\${code}\`);
  return \`302 → \${dest}\`;
}

// Background worker, every ~5 seconds: one write for the whole batch.
export async function flushClicks(db: Pool, redis: Redis, code: string) {
  const n = Number(await redis.getdel(\`clicks:\${code}\`));
  if (n > 0) {
    await db.query(
      "UPDATE links SET clicks = clicks + $2 WHERE code = $1",
      [code, n],
    );
  }
}
`;

const VANITY_BUG = `import type { Pool } from "pg";

export async function claimAlias(db: Pool, alias: string, dest: string, owner: string) {
  // Check…
  const taken = await db.query("SELECT 1 FROM links WHERE code = $1", [alias]);
  if (taken.rowCount! > 0) return "TAKEN";

  // …then act. Everyone who checked before the first save gets here.
  await db.query(
    \`INSERT INTO links (code, dest, owner) VALUES ($1, $2, $3)
     ON CONFLICT (code) DO UPDATE
       SET dest = EXCLUDED.dest, owner = EXCLUDED.owner\`,
    [alias, dest, owner],
  );
  return "CLAIMED"; // the upsert never complains
}
`;

const VANITY_FIX = `import type { Pool } from "pg";

export async function claimAlias(db: Pool, alias: string, dest: string, owner: string) {
  // One statement. The unique index decides who got there first.
  const won = await db.query(
    \`INSERT INTO links (code, dest, owner) VALUES ($1, $2, $3)
     ON CONFLICT (code) DO NOTHING
     RETURNING code\`,
    [alias, dest, owner],
  );
  if (won.rowCount === 1) return "CLAIMED";

  // Zero rows: taken, or my own retry. Decide by owner, never by overwriting.
  const { rows } = await db.query("SELECT owner FROM links WHERE code = $1", [alias]);
  return rows[0]?.owner === owner ? "CLAIMED" : "TAKEN";
}
`;

const VANITY_SCHEMA = `CREATE TABLE links (
  code  text PRIMARY KEY, -- the index that decides the race
  dest  text NOT NULL,
  owner text NOT NULL
);
`;

const CLEAN_BUG = `import type { Pool } from "pg";

// Nightly job: one statement for every expired link.
export async function cleanup(db: Pool) {
  // One transaction. If it runs past the statement timeout,
  // Postgres cancels it and undoes every row it deleted.
  const res = await db.query("DELETE FROM links WHERE expires_at < now()");
  return \`DELETED \${res.rowCount}\`;
}
`;

const CLEAN_FIX = `import type { Pool } from "pg";

const BATCH = 2000;

// Walk the primary key in ranges. Each range is its own short transaction.
export async function cleanup(db: Pool) {
  const { rows } = await db.query("SELECT min(id) AS lo, max(id) AS hi FROM links");
  const { lo, hi } = rows[0];
  for (let from = Number(lo); from <= Number(hi); from += BATCH) {
    await db.query(
      "DELETE FROM links WHERE id >= $1 AND id < $2 AND expires_at < now()",
      [from, from + BATCH],
    );
    // In production, sleep a little here so replicas and vacuum keep up.
  }
}
`;

const CLEAN_PARTITION = `-- At billions of rows: one partition per month.
CREATE TABLE links (
  id         bigint NOT NULL,
  code       text   NOT NULL,
  target     text   NOT NULL,
  expires_at timestamptz NOT NULL
) PARTITION BY RANGE (expires_at);

CREATE TABLE links_2026_09 PARTITION OF links
  FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');

-- Cleanup is instant: no row-by-row delete, no bloat.
DROP TABLE links_2026_09;
`;

const RL_BUG = `import type Redis from "ioredis";

export async function allow(redis: Redis, user: string, limit = 10) {
  const key = \`rate:\${user}\`;
  // Read…
  const count = Number((await redis.get(key)) ?? 0);
  if (count >= limit) return "429 Too Many Requests";
  // …then write. Everyone who read before the first write saw 0.
  await redis.set(key, count + 1, "EX", 60);
  return "200 OK";
}
`;

const RL_FIX = `import type Redis from "ioredis";

// INCR and the expiry in one atomic step, as a Lua script.
const INCR_WITH_EXPIRY = [
  'local n = redis.call("INCR", KEYS[1])',
  'if n == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end',
  "return n",
].join("\\n");

export async function allow(redis: Redis, user: string, limit = 10) {
  // Every request gets its own number: 1..10 pass, the rest are rejected.
  const count = Number(
    await redis.eval(INCR_WITH_EXPIRY, 1, \`rate:\${user}\`, 60),
  );
  if (count > limit) return "429 Too Many Requests";
  return "200 OK";
}
`;

const RL_WINDOW_BUG = `import type Redis from "ioredis";

const INCR_WITH_EXPIRY = [
  'local n = redis.call("INCR", KEYS[1])',
  'if n == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end',
  "return n",
].join("\\n");

export async function allow(redis: Redis, user: string, limit = 100) {
  // A new counter every clock minute. Atomic, so no race...
  const minute = Math.floor(Date.now() / 60_000);
  const key = \`rate:\${user}:\${minute}\`;
  const count = Number(await redis.eval(INCR_WITH_EXPIRY, 1, key, 60));
  // ...but 100 at 0:59.9 and 100 at 1:00.1 land in two different counters.
  if (count > limit) return "429 Too Many Requests";
  return "200 OK";
}
`;

const RL_WINDOW_FIX = `import type Redis from "ioredis";

// Token bucket, refill and take in one atomic step (the shape of Stripe's script).
const TAKE_TOKEN = \`
local capacity = tonumber(ARGV[1])
local rate     = tonumber(ARGV[2])        -- tokens per second
local now      = tonumber(ARGV[3])        -- milliseconds
local state    = redis.call("HMGET", KEYS[1], "tokens", "ts")
local tokens   = tonumber(state[1]) or capacity
local ts       = tonumber(state[2]) or now
tokens = math.min(capacity, tokens + (now - ts) / 1000 * rate)
local allowed = 0
if tokens >= 1 then tokens = tokens - 1; allowed = 1 end
redis.call("HSET", KEYS[1], "tokens", tokens, "ts", now)
redis.call("EXPIRE", KEYS[1], math.ceil(capacity / rate * 2))
return allowed\`;

export async function allow(redis: Redis, user: string, limit = 100) {
  // 100 tokens, refilling at 100 per minute. No clock edge to game.
  const allowed = await redis.eval(TAKE_TOKEN, 1, \`bucket:\${user}\`, limit, limit / 60, Date.now());
  return allowed === 1 ? "200 OK" : "429 Too Many Requests";
}
`;

const RL_SERVER_BUG = `// Each API server process has its own copy of this Map.
const counts = new Map<string, { n: number; resetAt: number }>();

export function allow(user: string, limit = 100) {
  const now = Date.now();
  const entry = counts.get(user);
  if (!entry || entry.resetAt <= now) {
    counts.set(user, { n: 1, resetAt: now + 60_000 });
    return "200 OK";
  }
  entry.n += 1;
  // Correct for the requests THIS server saw. The load balancer sent the rest elsewhere.
  return entry.n > limit ? "429 Too Many Requests" : "200 OK";
}
`;

const RL_SERVER_FIX = `import type Redis from "ioredis";

const INCR_WITH_EXPIRY = [
  'local n = redis.call("INCR", KEYS[1])',
  'if n == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end',
  "return n",
].join("\\n");

// Same logic, one shared Redis: every server increments the same key.
export async function allow(redis: Redis, user: string, limit = 100) {
  const count = Number(await redis.eval(INCR_WITH_EXPIRY, 1, \`rate:\${user}\`, 60));
  if (count > limit) return "429 Too Many Requests";
  return "200 OK";
}
`;

const RL_IMMORTAL_BUG = `import type Redis from "ioredis";

export async function allow(redis: Redis, user: string, limit = 100) {
  const key = \`rate:\${user}\`;
  const count = await redis.incr(key);
  if (count === 1) {
    // Second call. If the process dies before this line runs,
    // the key exists forever: no TTL, no reset.
    await redis.expire(key, 60);
  }
  if (count > limit) return "429 Too Many Requests";
  return "200 OK";
}
`;

const RL_IMMORTAL_FIX = `import type Redis from "ioredis";

// INCR and its expiry in one atomic step: both happen or neither does.
const INCR_WITH_EXPIRY = [
  'local n = redis.call("INCR", KEYS[1])',
  'if n == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end',
  "return n",
].join("\\n");

export async function allow(redis: Redis, user: string, limit = 100) {
  const count = Number(await redis.eval(INCR_WITH_EXPIRY, 1, \`rate:\${user}\`, 60));
  if (count > limit) return "429 Too Many Requests";
  return "200 OK";
}
`;

const RL_DOWN_BUG = `import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL!);
const LIMITS = { "GET /catalog": 20, "POST /otp/send": 3 }; // per user per minute

// INCR + EXPIRE in one Lua script (day 5's fix).
const incrWithExpiry = (key: string) =>
  redis.eval('local n = redis.call("INCR", KEYS[1]) if n == 1 then redis.call("EXPIRE", KEYS[1], 60) end return n', 1, key).then(Number);

// Express middleware. Atomic, TTL set: the counter itself is right.
export async function rateLimit(req, res, next) {
  const route = \`\${req.method} \${req.route.path}\`;
  // If Redis is down this throws, the error handler returns 500,
  // and every endpoint behind the limiter goes down with it.
  const count = await incrWithExpiry(\`rate:\${route}:\${req.user.id}\`);
  if (count > LIMITS[route]) return res.status(429).send("Too Many Requests");
  next();
}
`;

const RL_DOWN_FIX = `import Redis from "ioredis";

// Fail fast: without a command timeout, an outage hangs instead of throwing.
const redis = new Redis(process.env.REDIS_URL!, { commandTimeout: 50, maxRetriesPerRequest: 0 });
const LIMITS = { "GET /catalog": 20, "POST /otp/send": 3 };
const SERVERS = 2;

// INCR + EXPIRE in one Lua script (day 5's fix).
const incrWithExpiry = (key: string) =>
  redis.eval('local n = redis.call("INCR", KEYS[1]) if n == 1 then redis.call("EXPIRE", KEYS[1], 60) end return n', 1, key).then(Number);

// Decided ahead of time: what each endpoint does when the limiter can't answer.
const IF_LIMITER_DOWN = { "GET /catalog": "local", "POST /otp/send": "reject" };
const local = new Map<string, number>(); // this server only (reset every minute in real code)

export async function rateLimit(req, res, next) {
  const route = \`\${req.method} \${req.route.path}\`;
  const key = \`rate:\${route}:\${req.user.id}\`;
  let count: number;
  let limit = LIMITS[route];
  try {
    count = await incrWithExpiry(key);
  } catch {
    if (IF_LIMITER_DOWN[route] === "reject") {
      return res.status(503).set("Retry-After", "5").send("Limiter unavailable");
    }
    count = (local.get(key) ?? 0) + 1;
    local.set(key, count);
    limit = Math.floor(limit / SERVERS); // all servers together stay under the real limit
  }
  if (count > limit) return res.status(429).send("Too Many Requests");
  next();
}
`;

const PAY_DOUBLE_BUG = `import type { Pool } from "pg";

// POST /pay. Charge, save, respond. Every step is right.
export async function pay(db: Pool, bank: Bank, req: PayRequest) {
  const charge = await bank.charge(req.orderId, req.amount);
  await db.query(
    "INSERT INTO payments (order_id, amount, status, charge_id) VALUES ($1, $2, 'succeeded', $3)",
    [req.orderId, req.amount, charge.id],
  );
  // If this response is lost on the way to the phone, the app retries,
  // and the retry runs every line above again: a second charge.
  return { status: "PAID", chargeId: charge.id };
}
`;

const PAY_DOUBLE_FIX = `import type { Pool } from "pg";

// The app makes req.idempotencyKey once per payment and reuses it on every retry.
export async function pay(db: Pool, bank: Bank, req: PayRequest) {
  // Claim the key in one statement. The unique index lets only one request win.
  const claimed = await db.query(
    \`INSERT INTO payments (idempotency_key, order_id, amount, status)
     VALUES ($1, $2, $3, 'pending')
     ON CONFLICT (idempotency_key) DO NOTHING RETURNING id\`,
    [req.idempotencyKey, req.orderId, req.amount],
  );

  if (claimed.rowCount === 0) {
    // A retry: answer from what's stored. Never charge again.
    const { rows } = await db.query(
      "SELECT status, charge_id FROM payments WHERE idempotency_key = $1",
      [req.idempotencyKey],
    );
    return rows[0].status === "succeeded"
      ? { status: "PAID", chargeId: rows[0].charge_id }
      : { status: "PROCESSING" };
  }

  // Pass the key to the processor too (Stripe's Idempotency-Key header).
  const charge = await bank.charge(req.orderId, req.amount, { idempotencyKey: req.idempotencyKey });
  await db.query(
    "UPDATE payments SET status = 'succeeded', charge_id = $2 WHERE idempotency_key = $1",
    [req.idempotencyKey, charge.id],
  );
  return { status: "PAID", chargeId: charge.id };
}
`;

const PAY_RACE_BUG = `import type { Pool } from "pg";

// The idempotency key the way most people add it.
export async function pay(db: Pool, bank: Bank, req: PayRequest) {
  const seen = await db.query(
    "SELECT charge_id FROM payments WHERE idempotency_key = $1",
    [req.idempotencyKey],
  );
  if (seen.rows.length > 0) return { status: "PAID", chargeId: seen.rows[0].charge_id };

  // A retry that arrives while we wait here also found nothing above.
  const charge = await bank.charge(req.orderId, req.amount);

  await db.query(
    \`INSERT INTO payments (idempotency_key, order_id, amount, status, charge_id)
     VALUES ($1, $2, $3, 'succeeded', $4)
     ON CONFLICT (idempotency_key) DO NOTHING\`, // hides the second charge
    [req.idempotencyKey, req.orderId, req.amount, charge.id],
  );
  return { status: "PAID", chargeId: charge.id };
}
`;

const PAY_RACE_FIX = `import type { Pool } from "pg";

// Claim the key before the charge. Exactly one request can insert the row.
export async function pay(db: Pool, bank: Bank, req: PayRequest) {
  const claimed = await db.query(
    \`INSERT INTO payments (idempotency_key, order_id, amount, status)
     VALUES ($1, $2, $3, 'pending')
     ON CONFLICT (idempotency_key) DO NOTHING RETURNING id\`,
    [req.idempotencyKey, req.orderId, req.amount],
  );

  if (claimed.rowCount === 0) {
    const { rows } = await db.query(
      "SELECT status, charge_id FROM payments WHERE idempotency_key = $1",
      [req.idempotencyKey],
    );
    // Still at the bank? The app shows "in progress" and polls. It never charges.
    return rows[0].status === "succeeded"
      ? { status: "PAID", chargeId: rows[0].charge_id }
      : { status: "PROCESSING" };
  }

  const charge = await bank.charge(req.orderId, req.amount, { idempotencyKey: req.idempotencyKey });
  await db.query(
    "UPDATE payments SET status = 'succeeded', charge_id = $2 WHERE idempotency_key = $1",
    [req.idempotencyKey, charge.id],
  );
  return { status: "PAID", chargeId: charge.id };
}
`;

const PAY_TX_BUG = `import type { Pool } from "pg";

// "Make it atomic": one transaction around the whole payment.
export async function pay(db: Pool, bank: Bank, req: PayRequest) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      \`INSERT INTO payments (idempotency_key, order_id, amount, status)
       VALUES ($1, $2, $3, 'pending')\`,
      [req.idempotencyKey, req.orderId, req.amount],
    );
    // The transaction stays open while we wait on the bank.
    // If it dies here (timeout, failover, dropped connection), the ROLLBACK
    // erases both writes. The bank's charge is not a database write: it stays.
    const charge = await bank.charge(req.orderId, req.amount, { idempotencyKey: req.idempotencyKey });
    await client.query("UPDATE payments SET status = 'succeeded', charge_id = $2 WHERE idempotency_key = $1", [req.idempotencyKey, charge.id]);
    await client.query("UPDATE orders SET status = 'paid' WHERE id = $1", [req.orderId]);
    await client.query("COMMIT");
    return { status: "PAID", chargeId: charge.id };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err; // the app shows "Payment failed, try again"
  } finally {
    client.release();
  }
}
`;

const PAY_TX_FIX = `import type { Pool } from "pg";

// Airbnb's three phases: no network call inside a transaction.
export async function pay(db: Pool, bank: Bank, req: PayRequest) {
  // 1. Claim the key. One statement, committed at once:
  //    from here on there's a record that a charge was attempted.
  const claimed = await db.query(
    \`INSERT INTO payments (idempotency_key, order_id, amount, status)
     VALUES ($1, $2, $3, 'pending')
     ON CONFLICT (idempotency_key) DO NOTHING RETURNING id\`,
    [req.idempotencyKey, req.orderId, req.amount],
  );
  if (claimed.rowCount === 0) return { status: "PROCESSING" };

  // 2. Call the bank with nothing open.
  const charge = await bank.charge(req.orderId, req.amount, { idempotencyKey: req.idempotencyKey });

  // 3. Record the result in a short transaction: database writes only.
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE payments SET status = 'succeeded', charge_id = $2 WHERE idempotency_key = $1", [req.idempotencyKey, charge.id]);
    await client.query("UPDATE orders SET status = 'paid' WHERE id = $1", [req.orderId]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err; // the pending row still says a charge was attempted: reconcile it
  } finally {
    client.release();
  }
  return { status: "PAID", chargeId: charge.id };
}
`;

const COUPON_BUG = `import type { Pool } from "pg";

// Prompt: "Write an Express + Postgres endpoint to apply a coupon code.
// Each coupon has max_uses. Reject it when it's used up."
// The answer AI assistants typically give:
export async function applyCoupon(db: Pool, code: string, userId: string) {
  const { rows } = await db.query(
    "SELECT discount, max_uses, used FROM coupons WHERE code = $1",
    [code],
  );
  const coupon = rows[0];
  if (!coupon) return { status: 404, error: "Invalid coupon" };
  if (coupon.used >= coupon.max_uses) return { status: 410, error: "Coupon expired" };

  // 50 requests at once all got here with used = 0.
  await db.query("UPDATE coupons SET used = used + 1 WHERE code = $1", [code]);
  await db.query("INSERT INTO redemptions (code, user_id) VALUES ($1, $2)", [code, userId]);
  return { status: 200, discount: coupon.discount };
}
`;

const COUPON_FIX = `import type { Pool } from "pg";

// The check moves inside the write: one statement, one row lock per request.
export async function applyCoupon(db: Pool, code: string, userId: string) {
  const { rows } = await db.query(
    \`UPDATE coupons SET used = used + 1
     WHERE code = $1 AND used < max_uses
     RETURNING discount\`,
    [code],
  );

  if (rows.length === 0) {
    const exists = await db.query("SELECT 1 FROM coupons WHERE code = $1", [code]);
    return exists.rows.length
      ? { status: 410, error: "Coupon expired" }
      : { status: 404, error: "Invalid coupon" };
  }

  await db.query("INSERT INTO redemptions (code, user_id) VALUES ($1, $2)", [code, userId]);
  return { status: 200, discount: rows[0].discount };
}
`;

const OTP_BUG = `import type { Pool } from "pg";

// Prompt: "Write an Express + Postgres endpoint to verify a 4-digit login OTP.
// OTPs expire after 5 minutes."
export async function verifyOtp(db: Pool, phone: string, code: string) {
  const { rows } = await db.query(
    "SELECT code, expires_at FROM otps WHERE phone = $1",
    [phone],
  );
  const otp = rows[0];
  if (!otp || otp.expires_at < new Date()) return { status: 400, error: "OTP expired" };

  // Wrong guess? Rejected... and the caller can simply try the next one.
  if (otp.code !== code) return { status: 401, error: "Wrong OTP" };

  await db.query("DELETE FROM otps WHERE phone = $1", [phone]);
  return { status: 200, loggedIn: true };
}
`;

const OTP_FIX = `import type { Pool } from "pg";

const MAX_ATTEMPTS = 5;

// Every guess spends an attempt first, in one atomic statement.
export async function verifyOtp(db: Pool, phone: string, code: string) {
  const { rows } = await db.query(
    \`UPDATE otps SET attempts = attempts + 1
     WHERE phone = $1 AND attempts < $2 AND expires_at > now()
     RETURNING code\`,
    [phone, MAX_ATTEMPTS],
  );
  if (rows.length === 0) return { status: 429, error: "Too many attempts, request a new OTP" };

  if (rows[0].code !== code) return { status: 401, error: "Wrong OTP" };

  await db.query("DELETE FROM otps WHERE phone = $1", [phone]);
  return { status: 200, loggedIn: true };
}
`;

const LESSONS: TrapLessonContent[] = [
    {
        slug: "url-shortener-id-collision",
        title: "The ID collision",
        question: "A counter hands out a new number for every link. So how do two links end up with the same code?",
        system: "URL Shortener",
        level: "id-collision",
        rule: "Never read a counter and write it back in two steps. Let the database hand out the number in one statement, a sequence or UPDATE … RETURNING, and keep a unique index on the code as the safety net.",
        summary: {
            problem: "Two different long URLs get the same short code, so one of them sends visitors to the wrong page.",
            cause: "The handler reads the counter, then writes counter + 1. Two requests that overlap both read the same number before either one writes.",
            fix: "Let the database read and bump the counter in one step: nextval() on a sequence, or UPDATE … RETURNING.",
        },
        why: [
            "In the previous step we picked a counter because it can never collide. That promise only holds if each number is handed out exactly once. Written the obvious way, it is not.",
            "It never shows up on your laptop, where you send one request at a time. Do the maths with our own numbers instead: 40 new links a second. If the gap between reading and writing the counter is 5 ms (two trips to the database), the chance that another request reads inside that gap is about 1 in 5 (1 − e^−0.2 ≈ 18%). Not a rare edge case: it happens all day.",
        ],
        words: ["race-condition", "read-modify-write", "atomic", "sequence", "unique-index"],
        picture: {
            intro: "The counter is at 1,000. Alice and Bob shorten two different URLs.",
            flows: [
                {
                    title: "One at a time (what your tests do)",
                    steps: ["Alice reads 1000", "writes 1001", "Bob reads 1001", "writes 1002"],
                    outcome: "Alice gets g8, Bob gets g9. Every test passes.",
                    tone: "fix",
                },
                {
                    title: "Overlapping (what production does)",
                    steps: ["Alice reads 1000", "Bob reads 1000", "Alice writes 1001", "Bob writes 1001"],
                    outcome: "Both encode 1000, so both get g8, and the counter moved by one instead of two. Without a unique index both rows are saved and g8 goes to whichever the lookup finds. With one, Bob's request fails.",
                    tone: "bug",
                },
            ],
        },
        attempts: [
            { label: "A mutex in the API", code: "await mutex.acquire()", verdict: "fails", why: "A mutex lives inside one process. Two servers have two mutexes, and their requests never wait for each other." },
            { label: "A unique index on code", code: "code text PRIMARY KEY", verdict: "partly", why: "Stops the silent duplicate, but the second request now fails with a duplicate-key error. Keep it as the safety net; it is not the fix." },
            { label: "Lock the counter row", code: "SELECT value … FOR UPDATE", verdict: "works", why: "Correct, but every new link queues on one row for a whole transaction." },
            { label: "UPDATE … RETURNING", code: "SET value = value + 1 RETURNING value", verdict: "works", why: "Reads and bumps in one statement. The row is locked only for that statement." },
            { label: "A sequence", code: "SELECT nextval('link_ids')", verdict: "works", why: "Built for exactly this. Never hands out the same number twice, and callers do not wait for each other." },
        ],
        fix: {
            paragraphs: [
                "Use a Postgres sequence. nextval() is atomic: two requests can call it at the same instant and still get different numbers, without queueing behind each other.",
                "Keep the unique index on code anyway. If a bug ever slips through again, the database refuses the duplicate instead of quietly sending visitors to the wrong page.",
            ],
            cost: "A sequence never goes backwards, even when a transaction rolls back, so some numbers are skipped. For short codes that is fine: nobody needs them to be gapless.",
            alsoSay: {
                title: "Interviewers also listen for: many servers",
                body: "One sequence is still one counter. At higher write rates, create it with INCREMENT BY 1000 so each call reserves a block of 1,000 numbers that a server hands out from memory, as in the previous step.",
            },
        },
        checks: [
            {
                q: "Why do the tests pass while production breaks?",
                a: "Tests usually send one request at a time, so the read and the write never overlap. Production sends many at once, and the gap between them is where two requests read the same number.",
            },
            {
                q: "Why doesn't a mutex in the API fix it?",
                a: "It only blocks requests inside the same process. Two servers have two separate mutexes, so their requests still overlap.",
            },
            {
                q: "With a unique index on code, what happens instead?",
                a: "The second insert is rejected with a duplicate-key error. No visitor goes to the wrong page, but that request fails. Better, still not fixed.",
            },
        ],
        code: [
            { label: "The bug · read, then write", filename: "create-link.bug.ts", code: ID_BUG, note: NOTE },
            { label: "The fix · sequence", filename: "create-link.fix.ts", code: ID_FIX, note: NOTE },
            { label: "Schema", filename: "schema.sql", code: ID_SCHEMA, lang: "sql" },
        ],
        remember: "If the database does the read and the write in one step, two requests can't get the same number. If your code does them, they can.",
        sourcePath: "systems/url-shortener",
        updated: "2026-10-30",
    },
    {
        slug: "url-shortener-stale-redirect",
        title: "The stale redirect",
        question: "The owner changed where the link points. Why do visitors still land on the old page?",
        system: "URL Shortener",
        level: "stale-redirect",
        rule: "Update the database, then delete the cache, and expect a slow reader to put the old value back. Fill the cache with a lease, keep a TTL as the safety net, and redirect editable links with 302.",
        summary: {
            problem: "After the owner edits a link, visitors keep going to the old destination for as long as the cached copy lives.",
            cause: "A visitor misses the cache and reads the old target from Postgres. The edit and the cache delete happen. Then the visitor writes the old target into Redis.",
            fix: "Fill the cache with a lease, so a fill that started before an edit is refused. Keep a TTL as the backstop.",
        },
        why: [
            "Redirects are read-heavy, so they go through a cache: about 4,000 redirects a second against a handful of edits. Without the cache, Postgres would serve every click.",
            "The usual recipe, update the database and then delete the cached copy, is right almost every time. The gap is small: a cache miss and an edit on the same link at the same moment. But when it happens nothing repairs it. The wrong copy stays until its TTL runs out, a whole day with our settings.",
        ],
        words: ["cache", "cache-aside", "invalidation", "ttl", "race-condition", "lease"],
        picture: {
            intro: "sho.rt/g8 points to old-site.com, and its cached copy has just expired. A visitor opens it while the owner changes it to new-site.com.",
            flows: [
                {
                    title: "The usual order",
                    steps: ["Owner saves new-site.com", "Owner deletes the cache", "Visitor misses", "reads new-site.com", "caches it"],
                    outcome: "Correct. This is why the recipe looks safe.",
                    tone: "fix",
                },
                {
                    title: "The unlucky order",
                    steps: ["Visitor misses", "reads old-site.com", "Owner saves new-site.com", "Owner deletes the cache", "Visitor caches old-site.com"],
                    outcome: "Postgres says new-site.com and Redis says old-site.com. Every visitor gets the old page for the next 24 hours.",
                    tone: "bug",
                },
            ],
        },
        attempts: [
            { label: "Delete first, then update", code: "redis.del(); db.update()", verdict: "fails", why: "A visitor can miss right after the delete, read the old value, and write it back. The gap moves; it does not close." },
            { label: "Delete twice", code: "del; update; sleep(500); del", verdict: "fails", why: "Shrinks the gap. A visitor slower than the sleep still writes the old value after the second delete." },
            { label: "Write the new value into the cache", code: "db.update(); redis.set(new)", verdict: "fails", why: "Two writers, and the last one wins. The slow visitor's old value can land after the owner's new one." },
            { label: "A short TTL", code: 'redis.set(key, target, "EX", 60)', verdict: "partly", why: "Caps how long a wrong copy lives, but every link expires sooner, so Postgres serves more misses. A good backstop, not a fix." },
            { label: "Lock the row for misses and edits", code: "SELECT target … FOR UPDATE", verdict: "works", why: "Correct, but every cache miss holds a database lock while it talks to Redis, on your busiest path." },
            { label: "Fill with a lease", code: "SET key fill:<id> NX, fill only if still ours", verdict: "works", why: "An edit's delete removes the marker, so a fill that started before the edit is refused. No locks on the redirect path." },
        ],
        fix: {
            paragraphs: [
                "Keep the usual recipe, update Postgres and then delete from Redis, and add a lease to the fill. On a miss, the visitor first writes a marker into the empty key. Then it reads Postgres and fills the cache with a tiny Lua script that writes only if its own marker is still there.",
                "If an edit happened in between, its delete removed the marker and the old value is thrown away. The next visitor misses and reads the new target. Facebook described this idea as leases in its 2013 paper on scaling memcache.",
                "Keep a TTL as the safety net for anything else that goes wrong, like a failed delete. Pick it from how long a wrong redirect is acceptable, not from habit.",
            ],
            cost: "More code on the miss path, and while a marker is in place other visitors read Postgres directly. Give the marker a short expiry, a few seconds, so a crashed request cannot block the cache.",
            alsoSay: {
                title: "Interviewers also listen for: 301 or 302",
                body: "Browsers can cache a 301 (permanent) redirect for a long time, so repeat visitors skip your servers and your cache entirely. Links that can be edited should redirect with 302 or 307.",
            },
        },
        checks: [
            {
                q: "Update the database, then delete the cache. How can the cache still end up wrong?",
                a: "A visitor that missed the cache reads the old target before the update, then writes it into the cache after the delete.",
            },
            {
                q: "Why doesn't deleting twice fix it?",
                a: "It shrinks the gap, but a visitor slower than the wait still writes the old value after the second delete.",
            },
            {
                q: "How does a lease stop the stale fill?",
                a: "The edit's delete also removes the visitor's marker, and the fill only writes while its marker is there. A value read before the edit can't be written after it.",
            },
        ],
        code: [
            { label: "The bug · cache-aside", filename: "redirect.bug.ts", code: STALE_BUG, note: NOTE },
            { label: "The fix · lease", filename: "redirect.fix.ts", code: STALE_FIX, note: NOTE },
        ],
        remember: "Deleting the cache after a write is not enough: a slow reader can put the old value back. Make the fill prove nothing changed since it read.",
        sourcePath: "systems/url-shortener",
        updated: "2026-10-30",
    },
    {
        slug: "url-shortener-analytics-hot-path",
        title: "Analytics on the hot path",
        question: "The owner wants a click count, so the redirect adds one to a column. Why does a viral link make every redirect slow?",
        system: "URL Shortener",
        rule: "The hot path does only what the user is waiting for. Count in memory, flush to the database in batches, and say the trade-off out loud: counts lag by a few seconds.",
        summary: {
            problem: "After the redirect starts counting clicks in Postgres, it gets slower with every click on a popular link, and can take unrelated links down with it.",
            cause: "Every click runs an UPDATE on the same row, and Postgres lets one transaction change a row at a time. Click number 50 waits for the 49 ahead of it.",
            fix: "Count in Redis with INCR on each click, and let a background worker add the total to Postgres every few seconds.",
        },
        why: [
            "We cached the destination so a redirect never touches the database. The click counter puts a database write back on every single click, on the one row everyone shares.",
            "In our run, 50 simultaneous clicks took about 68 ms at the median and 79 ms for the slowest, against a 50 ms budget for a redirect. That is 50 clicks on a laptop with an idle database. A real viral link is thousands a second on a database that is busy with other work, and each waiting click also holds a connection from the pool. When the pool runs dry, every other link waits too.",
        ],
        words: ["hot-path", "row-lock", "bottleneck", "batching", "atomic"],
        picture: {
            intro: "Three people click the same link in the same instant.",
            flows: [
                {
                    title: "Counting inside the redirect",
                    steps: ["Click 1 locks the row", "Click 2 waits", "Click 3 waits", "Click 1 commits", "Click 2 runs", "Click 3 runs"],
                    outcome: "The count is right, but every redirect now waits for its turn on one row. The more clicks, the longer the queue.",
                    tone: "bug",
                },
                {
                    title: "Counting off the hot path",
                    steps: ["Click 1 INCR in Redis", "Click 2 INCR in Redis", "Click 3 INCR in Redis", "Worker adds 3 to Postgres"],
                    outcome: "Each redirect finishes in under a millisecond. Postgres gets one write for the whole batch.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "UPDATE in the redirect", code: "UPDATE links SET clicks = clicks + 1", verdict: "fails", why: "Correct count, but every click queues on one row and holds a connection while it waits." },
            { label: "Fire and forget the UPDATE", code: "db.query(…) // no await", verdict: "partly", why: "The redirect stops waiting, but the writes still pile up on the same row and still use the pool. You moved the queue, not removed it." },
            { label: "Insert a row per click", code: "INSERT INTO clicks (code, at) …", verdict: "partly", why: "Inserts do not fight over one row, so it scales much further. It is still a database write on every click." },
            { label: "Spread over N counter rows", code: "clicks_shard = random(0, 9)", verdict: "works", why: "Spreads the lock across several rows and sums them on read. Good when the count has to stay in Postgres." },
            { label: "Redis INCR and a periodic flush", code: "INCR clicks:<code>; flush every ~5s", verdict: "works", why: "No row lock, no disk, no queue on the redirect. Ten thousand clicks become one write." },
            { label: "Click events to a queue", code: "queue.send({ code, at, country })", verdict: "works", why: "The right answer when you need per-click data (country, referrer), durability, or replays." },
        ],
        fix: {
            paragraphs: [
                "Make the redirect do only the redirect. On each click, run INCR on a Redis key: it is atomic, in memory, and takes no row lock. A background worker reads and clears the key every few seconds with GETDEL and adds the total to Postgres in one UPDATE.",
                "This is the same idea as the cache we already have: keep the slow, shared thing off the path the user is waiting on.",
            ],
            cost: "Counts lag by the flush interval, so analytics can be a few seconds late. If the worker crashes between GETDEL and the UPDATE, that batch is lost. Fine for click counts, not for money.",
            alsoSay: {
                title: "Interviewers also listen for: durability and 301",
                body: "If losing a batch is not acceptable, push click events to a durable queue (Kafka, SQS) and aggregate from there. And counting only works with 302 redirects: a browser caches a 301, so repeat clicks never reach you.",
            },
        },
        checks: [
            {
                q: "The count is correct. Why is this still a bug?",
                a: "The cost is the problem, not the number. The read path now writes, and every click waits on one row lock and holds a connection while it does.",
            },
            {
                q: "Why can one hot link slow down other links?",
                a: "Waiting clicks each hold a database connection. When the pool runs out, requests for every other link wait for a free one.",
            },
            {
                q: "What do you give up with the Redis counter?",
                a: "Freshness: counts lag by the flush interval, and a crash between reading and flushing loses that batch. For click counts that is acceptable, and you say so before the interviewer asks.",
            },
        ],
        code: [
            { label: "The bug · count in the redirect", filename: "redirect.bug.ts", code: CLICK_BUG, note: NOTE },
            { label: "The fix · count off the hot path", filename: "redirect.fix.ts", code: CLICK_FIX, note: NOTE },
        ],
        remember: "Whatever you add to the redirect is paid on every click. Count off the path, flush in batches, and say that counts lag.",
        sourcePath: "systems/url-shortener/03-click-counter",
        updated: "2026-11-02",
    },
    {
        slug: "url-shortener-vanity-alias-race",
        title: "The vanity alias race",
        question: "Two people claim the same custom alias at the same second, and both are told it is theirs. Who gets it?",
        system: "URL Shortener",
        level: "vanity-alias",
        rule: "Let the unique index decide, in one statement. Zero rows back means taken, or your own retry. Never let an upsert turn a conflict into an overwrite.",
        summary: {
            problem: "Every request that claims /launch at the same time is told it got it, but only one of them owns it. The others now share a link that sends their clicks to a stranger.",
            cause: "The handler checks that the alias is free and then saves it with an upsert. The check and the save are separate moments, and the upsert quietly overwrites instead of failing.",
            fix: "Insert with ON CONFLICT DO NOTHING RETURNING and let the unique index pick one winner.",
        },
        why: [
            "A custom alias is a promise: /launch is yours. Checking that it is free and then saving it feels safe, and with one request at a time it is: the second person gets TAKEN. That is why it passes QA.",
            "In our run, 50 users claimed /launch at once against a real Postgres with a primary key on the alias the whole time. All 50 were told CLAIMED. The alias belonged to one of them, and the other 49 were sharing a link that now sent every click to the winner's site. The index was there. The upsert walked straight through it.",
        ],
        words: ["race-condition", "unique-index", "upsert", "idempotent", "atomic"],
        picture: {
            intro: "Alice and Bob both want /launch. Nobody has it yet.",
            flows: [
                {
                    title: "One at a time (what QA does)",
                    steps: ["Alice checks: free", "Alice saves", "Bob checks: taken"],
                    outcome: "Alice gets CLAIMED, Bob gets TAKEN. Correct.",
                    tone: "fix",
                },
                {
                    title: "At the same moment (what launch day does)",
                    steps: ["Alice checks: free", "Bob checks: free", "Alice saves", "Bob's upsert overwrites Alice"],
                    outcome: "Both are told CLAIMED. The row now says Bob owns it, and Alice's link sends her visitors to Bob's site.",
                    tone: "bug",
                },
            ],
        },
        attempts: [
            { label: "Read back after saving", code: "save; SELECT owner; compare", verdict: "fails", why: "The last write wins and each request reads back its own write, so both see themselves as the owner and both report success." },
            { label: "A mutex in the API", code: "await mutex.acquire()", verdict: "fails", why: "A mutex lives inside one process. Two servers have two mutexes, and their requests never wait for each other." },
            { label: "SELECT … FOR UPDATE", code: "SELECT 1 FROM links … FOR UPDATE", verdict: "fails", why: "You cannot lock a row that does not exist yet. There is nothing to lock until someone has saved." },
            { label: "Advisory lock on the alias", code: "pg_advisory_xact_lock(hashtext(alias))", verdict: "works", why: "The second request waits, then sees the first one's save. Correct, but it is extra machinery for something the index already does." },
            { label: "INSERT … ON CONFLICT DO NOTHING", code: "… DO NOTHING RETURNING code", verdict: "works", why: "Claiming and checking are one statement. Exactly one insert gets a row back; every other one gets zero." },
            { label: "A plain INSERT, catch the duplicate", code: "catch (e) { e.code === '23505' }", verdict: "works", why: "Same guarantee when your ORM has no ON CONFLICT: an exception instead of zero rows." },
        ],
        fix: {
            paragraphs: [
                "Drop the pre-check. Run one INSERT … ON CONFLICT DO NOTHING RETURNING code. Postgres serializes the inserts on the index: exactly one gets a row back, and everyone else gets zero rows and nothing changes.",
                "The upsert was added so a retried request would not error, and that is a real need. Handle it by owner: if zero rows came back, read who owns the alias. Your own retry is a success; anyone else's claim is TAKEN. That is idempotency done right: decide by who owns the row, never by overwriting it.",
            ],
            cost: "The losing requests need one extra read to tell a retry from a real conflict. If aliases are paid or need a confirmation step, hold the alias in a reservation table with an expiry instead.",
            alsoSay: {
                title: "Interviewers also listen for: when an upsert is right",
                body: "ON CONFLICT DO UPDATE is fine when overwriting is the feature, such as \"update my own link\". Then add WHERE links.owner = EXCLUDED.owner, so it can only overwrite your own row.",
            },
        },
        checks: [
            {
                q: "The alias column is a primary key. Why didn't that stop the duplicate?",
                a: "The upsert turns the conflict into an update. The one thing that would have caught the race was converted into a silent overwrite.",
            },
            {
                q: "Why doesn't SELECT … FOR UPDATE work here?",
                a: "It locks existing rows. Before anyone claims the alias there is no row, so there is nothing to lock.",
            },
            {
                q: "A user clicks Claim twice because of a slow network. How should that behave?",
                a: "The second request gets zero rows back, reads that the owner is the same user, and returns CLAIMED. A retry from the owner succeeds; a claim from anyone else is TAKEN.",
            },
        ],
        code: [
            { label: "The bug · check, then upsert", filename: "claim-alias.bug.ts", code: VANITY_BUG, note: NOTE },
            { label: "The fix · the index decides", filename: "claim-alias.fix.ts", code: VANITY_FIX, note: NOTE },
            { label: "Schema", filename: "schema.sql", code: VANITY_SCHEMA, lang: "sql" },
        ],
        remember: "A check followed by a save is two moments. Make it one statement and let the unique index decide.",
        sourcePath: "systems/url-shortener/04-vanity-alias-race",
        updated: "2026-11-02",
    },
    {
        slug: "url-shortener-expired-cleanup",
        title: "Cleanup at scale",
        question: "A nightly job deletes expired links. One morning you check and not a single row was deleted, and the same last night. Why?",
        system: "URL Shortener",
        rule: "Never delete millions of rows in one statement. Delete in short batches over the primary key, and at real scale partition by time so cleanup is DROP PARTITION.",
        summary: {
            problem: "The nightly cleanup deletes nothing, night after night, and the table keeps growing.",
            cause: "One DELETE is one transaction. It runs past the statement timeout, so Postgres cancels it and undoes every row it had deleted. Tomorrow's run is longer still.",
            fix: "Delete in short batches over the primary key, each its own tiny transaction, so progress sticks.",
        },
        why: [
            "Links expire, so old rows have to go. The obvious job is one line of SQL, and it works on staging with 2,000 rows.",
            "In our run, scaled down to a laptop, 300,000 expired links sat next to 30,000 live ones. The timeout was set between the time one 2,000-row batch takes and the time the one-shot DELETE takes. The one-shot hit it and rolled back: all 300,000 expired links were still there. Production is the same story with a 30-second timeout and billions of rows.",
            "It did not block redirects: reads in Postgres never wait on a DELETE, and 50 visitors were redirected fine during the run. The damage is quieter. The job never finishes, and while it runs it locks every row it touches, writes a mountain of log that makes replicas fall behind, and holds back vacuum.",
        ],
        words: ["transaction", "statement-timeout", "batching", "partition"],
        picture: {
            intro: "300,000 links have expired. The cleanup starts at midnight.",
            flows: [
                {
                    title: "One DELETE for everything",
                    steps: ["DELETE starts", "Deletes rows for a while", "Hits the statement timeout", "Postgres rolls everything back"],
                    outcome: "0 rows deleted. Tomorrow there are more rows, so it fails again.",
                    tone: "bug",
                },
                {
                    title: "Short batches",
                    steps: ["Delete ids 1 to 2,000", "Commit", "Delete ids 2,001 to 4,000", "Commit", "And so on"],
                    outcome: "Each batch takes milliseconds. If the job dies at batch 80, batches 1 to 79 are already done.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "One DELETE for everything", code: "DELETE FROM links WHERE expires_at < now()", verdict: "fails", why: "One transaction. It runs past the statement timeout or the next deploy, and Postgres undoes every row." },
            { label: "A bigger timeout", code: "SET statement_timeout = 0", verdict: "partly", why: "Lets it finish, once. Meanwhile every deleted row stays locked until the end, the log balloons, replicas fall behind and vacuum is held back. Tomorrow's table is bigger." },
            { label: "Batches with LIMIT", code: "WHERE id IN (SELECT id … WHERE expires_at < now() LIMIT 2000)", verdict: "partly", why: "Progress sticks, but every batch rescans the dead index entries the earlier batches left, so it slows down as it goes. Fine for small tables." },
            { label: "Check expiry when a link is opened", code: "if (link.expires_at < now()) return 404", verdict: "partly", why: "Expired links stop working at once, but their rows are still there and storage keeps growing. Pair it with a cleanup, not instead of one." },
            { label: "Primary-key range batches", code: "DELETE … WHERE id >= $1 AND id < $2 AND expires_at < now()", verdict: "works", why: "Each batch is a short transaction, and walking the key never revisits a range. If the job is killed, it can resume." },
            { label: "Partition by month, drop the old one", code: "DROP TABLE links_2026_09", verdict: "works", why: "The real answer at billions of rows. Dropping a whole month is instant, with no row-by-row delete and no bloat." },
        ],
        fix: {
            paragraphs: [
                "Walk the primary key in ranges of a couple of thousand ids and delete the expired rows in each range. Every range is its own transaction: a few milliseconds, then commit. In production add a short sleep between batches so replicas and vacuum can keep up.",
                "Why ranges and not LIMIT? A LIMIT subquery has to skip the dead index entries earlier batches left behind, so each batch is slower than the last, and in our prototype it crept toward the timeout. Walking the primary key never revisits a range.",
            ],
            cost: "Cleanup now takes longer on the clock, and it is a loop with a position to resume from instead of one statement. At billions of rows even batches are slow, so partition the table by month and drop old partitions instead.",
            alsoSay: {
                title: "Interviewers also listen for: lazy expiry",
                body: "Check expires_at when a link is opened and return 404, so an expired link stops working at once. The cleanup job then only reclaims space, which means it is allowed to be slow.",
            },
        },
        checks: [
            {
                q: "The DELETE is correct SQL. Why did it delete nothing?",
                a: "It is one transaction. It ran past the statement timeout, so Postgres cancelled it and rolled back every row, not just the unfinished part.",
            },
            {
                q: "Does it block redirects while it runs?",
                a: "No. Reads in Postgres do not wait on a DELETE. The cost is load, replicas falling behind, held-back vacuum, and a job that never catches up.",
            },
            {
                q: "Why walk the primary key and not use LIMIT?",
                a: "A LIMIT subquery rescans the dead index entries the previous batches left, so it gets slower as it goes. Key ranges never revisit a range.",
            },
        ],
        code: [
            { label: "The bug · one DELETE", filename: "cleanup.bug.ts", code: CLEAN_BUG, note: NOTE },
            { label: "The fix · key-range batches", filename: "cleanup.fix.ts", code: CLEAN_FIX, note: NOTE },
            { label: "At scale · partitions", filename: "partitions.sql", code: CLEAN_PARTITION, lang: "sql" },
        ],
        remember: "One statement is all or nothing. Delete in short batches, and say partitions when the table is huge.",
        sourcePath: "systems/url-shortener/05-cleanup-at-scale",
        updated: "2026-11-05",
    },
    {
        slug: "rate-limiter-counter-race",
        title: "The counter race",
        question: "Your limiter allows 10 requests a minute. A script fires 50 at once. How many get through?",
        system: "Rate Limiter",
        rule: "Never GET-then-SET a counter. Increment and check in one atomic step, and set the key's expiry in that same step.",
        summary: {
            problem: "The limit is 10 and all 50 requests get through. Afterwards the counter says 1.",
            cause: "The limiter reads the count, checks it, then writes count + 1. Every request that reads before the first write lands sees 0, passes, and writes 1.",
            fix: "Increment first and check the number you get back. INCR is atomic, so every request gets a number of its own.",
        },
        why: [
            "A limiter stands between a runaway script and your database, and this one fails exactly when it is needed: in a burst.",
            "One request at a time it is perfect: 10 pass and the 11th gets a 429. That is why it survives QA. In our run, with a limit of 10, 50 of 50 concurrent requests got through and the counter said 1, because every write overwrote the others. The fix let exactly 10 through and counted all 50.",
        ],
        words: ["rate-limit", "race-condition", "read-modify-write", "atomic", "ttl"],
        picture: {
            intro: "The limit is 10 a minute. 50 requests arrive together and the counter is at 0.",
            flows: [
                {
                    title: "One at a time (what QA does)",
                    steps: ["Request 1 reads 0", "Writes 1", "Request 2 reads 1", "Writes 2"],
                    outcome: "Requests 1 to 10 pass. The 11th reads 10 and gets a 429.",
                    tone: "fix",
                },
                {
                    title: "All at once (what a script does)",
                    steps: ["All 50 read 0", "All 50 pass the check", "All 50 write 1"],
                    outcome: "50 of 50 get through, and the counter says 1.",
                    tone: "bug",
                },
            ],
        },
        attempts: [
            { label: "GET, check, SET", code: "count = GET; if count >= limit …; SET count + 1", verdict: "fails", why: "Two round trips with a gap between them. Every request that reads inside the gap sees the same count." },
            { label: "A lock around GET and SET", code: "await lock.acquire()", verdict: "partly", why: "Correct if every API server shares the lock, but every request now queues on it, and you have a lock to manage." },
            { label: "WATCH, then retry", code: "WATCH key; MULTI … EXEC", verdict: "partly", why: "Works, but the retries pile up under exactly the burst you are trying to limit." },
            { label: "MULTI / EXEC", code: "MULTI; INCR; EXPIRE; EXEC", verdict: "partly", why: "Applies commands together, but you cannot branch on a value you read inside it." },
            { label: "INCR, then compare", code: "n = INCR key; if n > limit …", verdict: "works", why: "One atomic call, and the number you get back is yours alone. The default for a fixed-window counter." },
            { label: "A Lua script", code: "EVAL check-and-spend", verdict: "works", why: "Check and spend in one atomic step. What Stripe does, and what you need once the limiter has more than one key or field." },
        ],
        fix: {
            paragraphs: [
                "Increment first, then check. Redis runs INCR one at a time, so each request gets its own number: 1 to 10 pass, 11 to 50 are rejected. There is no read-then-write gap to race through.",
                "Set the expiry in the same atomic step. INCR followed by a separate EXPIRE is two calls again, and that gap is a trap of its own, later this week.",
            ],
            cost: "Rejected requests are counted too, so a user who keeps hammering keeps the counter high. For a token bucket, or anything with more than one field, move the whole check into a Lua script.",
            alsoSay: {
                title: "Interviewers also listen for: Stripe's version",
                body: "Stripe describes running the check-and-spend as a Lua script inside Redis, so no other operation can run between reading the count and writing the new one.",
            },
        },
        checks: [
            {
                q: "Why does it pass QA and fail under a script?",
                a: "One request at a time, each read sees the previous write. A script sends them together, so many read the same count before any write lands.",
            },
            {
                q: "Why does the counter say 1 after 50 requests?",
                a: "Every request wrote count + 1 from the same starting count, so each write overwrote the others.",
            },
            {
                q: "Why not INCR and then a separate EXPIRE?",
                a: "That is two calls again. If the process dies between them, the key never expires, and the user stays blocked. Set the expiry in the same atomic step.",
            },
        ],
        code: [
            { label: "The bug · GET, check, SET", filename: "limiter.bug.ts", code: RL_BUG, note: NOTE },
            { label: "The fix · increment first", filename: "limiter.fix.ts", code: RL_FIX, note: NOTE },
        ],
        remember: "If your code reads a counter and writes it back, requests can overlap in between. Let Redis increment it in one step.",
        sourcePath: "systems/rate-limiter/01-counter-race",
        updated: "2026-11-05",
    },
    {
        slug: "rate-limiter-window-burst",
        title: "The window boundary burst",
        question: "Your limit is 100 requests a minute, counted per clock minute. A client sends 100 at 0:59.9 and 100 more at 1:00.1. How many get through?",
        system: "Rate Limiter",
        rule: "A fixed window limits each clock minute, not any 60 seconds. If a burst at the edge matters, use a token bucket or a sliding window, and say the trade-off.",
        summary: {
            problem: "The limit is 100 a minute and 200 requests get through in 0.2 seconds.",
            cause: "The counter resets at the top of every minute. The first burst fills minute 0's counter, the second lands in a brand-new counter for minute 1.",
            fix: "Use a token bucket. It refills continuously, so there is no clock edge to time requests around.",
        },
        why: [
            "This one has no race. The count is atomic and every number is correct. The flaw is the window itself, so code review and load tests both pass.",
            "In our run, with the clock pinned, a limit of 100 a minute let 200 requests through in 0.2 seconds: 100 at 0:59.9 and 100 at 1:00.1. The token bucket let the first 100 through and none of the second burst.",
        ],
        words: ["rate-limit", "fixed-window", "sliding-window", "token-bucket", "atomic"],
        picture: {
            intro: "The limit is 100 a minute. A client times two bursts of 100 either side of 1:00.",
            flows: [
                {
                    title: "Fixed window",
                    steps: ["0:59.9: 100 requests", "Minute 0's counter reaches 100", "1:00.1: a new counter starts at 0", "100 more are allowed"],
                    outcome: "200 requests in 0.2 seconds, and each minute looks within its limit.",
                    tone: "bug",
                },
                {
                    title: "Token bucket",
                    steps: ["0:59.9: 100 requests empty the bucket", "0.2s later about 0.3 tokens have dripped back", "1:00.1: the bucket is empty"],
                    outcome: "100 get through. The second burst gets 429s.",
                    tone: "fix",
                },
                {
                    title: "A normal client",
                    steps: ["100 requests spread evenly over the minute"],
                    outcome: "Both versions allow all 100. The fix does not punish ordinary traffic.",
                    tone: "info",
                },
            ],
        },
        attempts: [
            { label: "Fixed window", code: "INCR rate:{user}:{minute}", verdict: "fails", why: "Bounds each clock minute, not any 60 seconds. A burst that straddles the edge gets twice the limit." },
            { label: "Smaller windows", code: "100 per minute → 2 per second", verdict: "partly", why: "Shrinks the edge burst but blocks normal bursts too, like a page load that fires 20 requests at once." },
            { label: "Sliding window counter", code: "weight last minute + this minute", verdict: "works", why: "Two counters and a weighted sum. Close to exact, and cheap." },
            { label: "Sliding window log", code: "ZADD every timestamp, count the last 60s", verdict: "works", why: "Exact, but stores one entry per request." },
            { label: "Token bucket", code: "EVAL take-token", verdict: "works", why: "Refills continuously, so no edge exists. Allows a burst up to the bucket size, then the steady rate. Stripe's choice." },
        ],
        fix: {
            paragraphs: [
                "A token bucket holds up to 100 tokens and refills at 100 a minute, a little at a time. Each request takes one. The first burst empties it; 0.2 seconds later only about a third of a token is back, so the second burst is rejected.",
                "Refill and take happen in one Lua script, so concurrent requests can never spend the same token.",
            ],
            cost: "A token bucket still allows a burst up to its size at once. That is on purpose for real clients, but if you need a hard cap on every rolling 60 seconds, use a sliding window log and pay for it in memory.",
            alsoSay: {
                title: "Interviewers also listen for: why Stripe picked it",
                body: "Stripe's post explains that real traffic is bursty, like a flash sale, and a token bucket lets those short bursts through while the average stays capped.",
            },
        },
        checks: [
            {
                q: "Why does this pass code review?",
                a: "Nothing is wrong with the counting. Every number is correct; the window resets at the edge exactly as written.",
            },
            {
                q: "What is the worst case for a fixed window?",
                a: "Twice the limit, sent as one burst just before the edge and one just after.",
            },
            {
                q: "Does the token bucket block normal users?",
                a: "No. A client spreading 100 requests over a minute gets all 100, because tokens refill as fast as it spends them.",
            },
        ],
        code: [
            { label: "The bug · fixed window", filename: "limiter.bug.ts", code: RL_WINDOW_BUG, note: NOTE },
            { label: "The fix · token bucket", filename: "limiter.fix.ts", code: RL_WINDOW_FIX, note: NOTE },
        ],
        remember: "A fixed window counts clock minutes. Bursts can live on the edge between two of them.",
        sourcePath: "systems/rate-limiter/02-window-burst",
        updated: "2026-11-07",
    },
    {
        slug: "rate-limiter-per-server",
        title: "One limiter per server",
        question: "Your limit is 100 requests a minute and it works perfectly in testing. Production has 4 API servers behind a load balancer. One user sends 400 requests. How many get through?",
        system: "Rate Limiter",
        rule: "A limit is only as global as the place its count lives. Keep the counter in one shared store, like Redis, or the limit multiplies by your server count.",
        summary: {
            problem: "The limit is 100 a minute and all 400 requests get through.",
            cause: "Each server keeps the count in its own memory and only sees the requests sent to it. Round-robin gives each server 100, so no server ever crosses the limit.",
            fix: "Keep the count in one shared Redis. The code stays the same; only the place the number lives changes.",
        },
        why: [
            "It is correct on a laptop, where there is one server. In our run, one server with 150 requests allowed exactly 100.",
            "Behind a load balancer with 4 servers, the same code let 400 of 400 through: 100 per server, each one sure it had enforced the limit. With the counter in shared Redis, exactly 100 of 400 got through. Add servers and the limit grows with them.",
        ],
        words: ["rate-limit", "load-balancer", "atomic", "ttl"],
        picture: {
            intro: "The limit is 100 a minute. One user sends 400 requests through a load balancer to 4 servers.",
            flows: [
                {
                    title: "A counter in each server's memory",
                    steps: ["The load balancer sends 100 requests to each server", "Each server counts to 100", "No server crosses the limit"],
                    outcome: "400 of 400 get through: the limit, once per server.",
                    tone: "bug",
                },
                {
                    title: "One counter in shared Redis",
                    steps: ["Every server increments the same key", "The 101st request sees 101, wherever it lands"],
                    outcome: "100 of 400 get through. The rest get 429s.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "In-memory counter", code: "new Map() per process", verdict: "fails", why: "Each server sees only its share of the traffic. The limit multiplies by the number of servers." },
            { label: "Divide the limit by server count", code: "limit / 4 per server", verdict: "partly", why: "Only works with a fixed server count and a perfectly even load balancer. Autoscaling breaks it." },
            { label: "Sticky sessions", code: "pin each user to one server", verdict: "partly", why: "Breaks on deploys, scaling and failover, and a client can open new connections." },
            { label: "Shared Redis counter", code: "INCR rate:{user} in one Redis", verdict: "works", why: "Every server reads and writes the same number. Where Stripe keeps its buckets." },
            { label: "Limit at the edge", code: "API gateway or proxy", verdict: "works", why: "One component sees all traffic before it fans out to servers." },
        ],
        fix: {
            paragraphs: [
                "Move the count out of the server. Every API server increments the same key in one Redis, so it does not matter which server the load balancer picks.",
                "The code is the same atomic increment as before. Only the place the number lives is different.",
            ],
            cost: "Redis is now on every request: one extra round trip, and a Redis outage is now the limiter's problem. That is the next trap: should the limiter block or allow when Redis is down?",
            alsoSay: {
                title: "Interviewers also listen for: local plus global",
                body: "At very high volume, each server can take a small slice of the budget locally and sync with Redis in batches. Say it as an optimisation with approximate limits, not as the default.",
            },
        },
        checks: [
            {
                q: "Why does it pass every test?",
                a: "Tests run on one server, where the in-memory count sees every request.",
            },
            {
                q: "What happens to the limit when you autoscale from 4 servers to 10?",
                a: "With an in-memory counter it grows to 10 times the limit. With a shared counter it stays the same.",
            },
            {
                q: "What new risk does the fix add?",
                a: "Every request now depends on Redis being reachable, so decide what the limiter does when it is not.",
            },
        ],
        code: [
            { label: "The bug · a counter in each process", filename: "limiter.bug.ts", code: RL_SERVER_BUG, note: NOTE },
            { label: "The fix · one shared Redis counter", filename: "limiter.fix.ts", code: RL_SERVER_FIX, note: NOTE },
        ],
        remember: "If the count lives in a server, the limit is per server. Put it where every server can see it.",
        sourcePath: "systems/rate-limiter/03-limiter-per-server",
        updated: "2026-11-07",
    },
    {
        slug: "rate-limiter-immortal-key",
        title: "The key that never expires",
        question: "Your limiter does INCR, then EXPIRE on the first request of each minute. During a sale, a deploy restarts a server right between those two calls. What happens to that user?",
        system: "Rate Limiter",
        rule: "Never create a counter and its expiry in two calls. Set the TTL in the same atomic step, and alert on limiter keys that have no TTL.",
        summary: {
            problem: "A user sending half the limit is blocked from the third minute on, and never unblocked.",
            cause: "The request that created the key died before its EXPIRE ran. The key has no TTL, so it never resets and the count adds up across minutes.",
            fix: "Create the key and its TTL in one atomic step, so no crash can land between them.",
        },
        why: [
            "It works every day you test it. Run it for three minutes with no crash and all 150 requests pass, because the first request of each minute sets the expiry.",
            "In our run, a 6-minute sale with 50 requests a minute against a limit of 100: a deploy killed one request between INCR and EXPIRE in minute 1. From minute 3 on, every request got a 429, and the counter climbed to 300 with no TTL. The atomic version allowed all 300 under the same deploy.",
        ],
        words: ["rate-limit", "fixed-window", "ttl", "atomic"],
        picture: {
            intro: "The limit is 100 a minute. A user sends 50 a minute during a sale. In minute 1, a deploy restarts a server.",
            flows: [
                {
                    title: "INCR, then EXPIRE",
                    steps: ["Minute 1: INCR creates the key (count 1)", "The process is killed before EXPIRE", "The key has no TTL", "Minute 2: count reaches 100", "Minute 3: 101, 102, …"],
                    outcome: "Blocked from minute 3, forever, while sending half the limit.",
                    tone: "bug",
                },
                {
                    title: "INCR and TTL in one step",
                    steps: ["Minute 1: the key is created with its TTL", "The same deploy happens", "The key expires after 60 seconds", "Every minute starts from 0"],
                    outcome: "All 300 requests allowed.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "INCR, then EXPIRE", code: "INCR key; if n == 1: EXPIRE key 60", verdict: "fails", why: "Two calls. A crash, deploy or timeout between them leaves a key that never expires." },
            { label: "EXPIRE on every request", code: "INCR key; EXPIRE key 60", verdict: "partly", why: "Heals a missing TTL, but keeps pushing the window back, so a busy user's window never resets." },
            { label: "MULTI / EXEC", code: "MULTI; INCR; EXPIRE … NX; EXEC", verdict: "partly", why: "Atomic, but EXPIRE without NX resets the window on every request; EXPIRE NX needs Redis 7." },
            { label: "SET NX EX, then INCR", code: "SET key 0 EX 60 NX; INCR key", verdict: "works", why: "The key is born with its TTL, and INCR keeps it. No moment without an expiry." },
            { label: "A Lua script", code: "EVAL incr-with-expiry", verdict: "works", why: "INCR and EXPIRE in one atomic step: both happen or neither does." },
        ],
        fix: {
            paragraphs: [
                "Give the key its TTL in the same atomic step that creates it. A Lua script runs INCR and EXPIRE together, so there is no gap for a crash to land in.",
                "Under the same deploy and the same traffic, every minute starts from zero and all 300 requests pass.",
            ],
            cost: "Nothing at request time: it is one round trip, same as before. Add a backstop anyway: a periodic scan for limiter keys with no TTL catches anything that slipped through.",
            alsoSay: {
                title: "Interviewers also listen for: why peak traffic makes it worse",
                body: "Deploys, autoscaling and OOM kills cluster around traffic spikes, so this tends to hit during the sale, and the users it locks out are the most active ones.",
            },
        },
        checks: [
            {
                q: "Why is the user blocked while sending only half the limit?",
                a: "The key never resets, so the count is a lifetime total. Once it passes the limit, every request is rejected.",
            },
            {
                q: "Why not just call EXPIRE on every request?",
                a: "It fixes a missing TTL but keeps extending the window, so a busy user's counter never goes back to zero.",
            },
            {
                q: "How would you find this in production?",
                a: "Scan for limiter keys whose TTL is -1, and alert. Users stuck on 429 with low traffic are the symptom.",
            },
        ],
        code: [
            { label: "The bug · INCR, then EXPIRE", filename: "limiter.bug.ts", code: RL_IMMORTAL_BUG, note: NOTE },
            { label: "The fix · one atomic step", filename: "limiter.fix.ts", code: RL_IMMORTAL_FIX, note: NOTE },
        ],
        remember: "A key that is created in one call and given a TTL in another can lose its TTL. Do both at once.",
        sourcePath: "systems/rate-limiter/04-immortal-key",
        updated: "2026-11-08",
    },
    {
        slug: "rate-limiter-redis-down",
        title: "Redis goes down, API goes down",
        question: "Your rate limiter keeps its counters in Redis. Redis goes down for a minute. The database is fine, the servers are fine. What happens to your API?",
        system: "Rate Limiter",
        rule: "A rate limiter must never be the reason the API is down. Decide per endpoint what happens when it can't answer: cheap reads fail open to a local limit, costly actions fail closed with a 503, and the limiter call times out fast.",
        summary: {
            problem: "Redis goes down and every endpoint returns 500, including ones that only read from a healthy database.",
            cause: "Every request asks the limiter first, and the limiter awaits Redis with no plan for Redis being gone. The error bubbles up as a 500.",
            fix: "An explicit failure policy per endpoint: cheap reads fall back to a stricter per-server limit, costly actions return 503. Plus a short timeout on the Redis call.",
        },
        why: [
            "The limiter itself is right: atomic, with a TTL. It passes every test, because in tests Redis is always up.",
            "In our run, 50 shoppers each sent a catalog read and an OTP request on two servers. With Redis down, the naive limiter failed all 100 with 500. With the per-endpoint policy, all 50 catalog reads were served on a local limit and all 50 OTP sends got a 503, so no SMS went out without a real limit.",
        ],
        words: ["rate-limit", "fail-open", "cache", "load-balancer"],
        picture: {
            intro: "Two endpoints behind one limiter: a catalog read that only touches the database, and an OTP send that costs an SMS. Redis goes down.",
            flows: [
                {
                    title: "Await Redis, no plan B",
                    steps: ["GET /catalog → limiter", "Redis call throws", "Error handler returns 500", "POST /otp/send: same", "Database was healthy all along"],
                    outcome: "100 of 100 requests fail. The limiter is now an off switch for the API.",
                    tone: "bug",
                },
                {
                    title: "Per-endpoint policy",
                    steps: ["Redis call times out fast", "GET /catalog: count locally at limit ÷ servers", "Served, still rate-limited", "POST /otp/send: 503, retry later", "No SMS sent without a real limit"],
                    outcome: "Catalog stays up, OTP stays safe, nothing 500s.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "No try/catch", code: "await redis.incr(key)", verdict: "fails", why: "Redis down means every request 500s, on every endpoint behind the limiter." },
            { label: "Fail closed everywhere", code: "catch { return 429 }", verdict: "fails", why: "Same outage with a nicer status code. And 429 lies: the user didn't exceed anything." },
            { label: "Fail open everywhere", code: "catch { next() }", verdict: "partly", why: "The API stays up, but with no limit at all. A script can burn your SMS budget on the OTP endpoint in a minute." },
            { label: "Per-endpoint policy", code: "catalog → local limit; OTP → 503", verdict: "works", why: "Availability where it's cheap, safety where it's expensive." },
            { label: "Circuit breaker on top", code: "after N failures, skip Redis for 10s", verdict: "works", why: "Stops every request paying the timeout while Redis is down. Goes straight to the fallback." },
        ],
        fix: {
            paragraphs: [
                "Write the policy down per endpoint before the outage. Cheap, safe reads fail open, but not to zero protection: they count in each server's memory, with the limit divided by the number of servers, so all servers together stay under the real limit. A scraper during the outage still hits a wall.",
                "Costly or abusable actions fail closed: OTP, login, payments. They return 503, not 429, because the user did nothing wrong. Your limiter is unavailable, and 503 tells the client to retry later.",
                "Give the Redis call a short timeout. Many clients have no command timeout by default, so an outage makes every request hang instead of throwing, and the policy never runs.",
            ],
            cost: "A few extra lines and a decision per endpoint. During an outage, cheap endpoints run on a stricter, per-server limit, so a heavy user may see 429 earlier than usual.",
            alsoSay: {
                title: "Interviewers also listen for: 429 vs 503",
                body: "429 means you, the client, sent too much. 503 means we can't serve this right now. Mixing them up sends the wrong signal to every client's retry logic.",
            },
        },
        checks: [
            {
                q: "Why does the catalog fail when only Redis is down?",
                a: "The limiter runs before the handler and awaits Redis. Its error becomes a 500 before the catalog code ever runs.",
            },
            {
                q: "Why not just fail open everywhere?",
                a: "Some endpoints cost money or are abuse targets, like OTP sends. With no limit, one script can do real damage during the outage.",
            },
            {
                q: "Why divide the limit by the number of servers in the fallback?",
                a: "Each server only sees its own share of traffic. Dividing keeps the total across all servers under the real limit.",
            },
        ],
        code: [
            { label: "The bug · no plan B", filename: "limiter.bug.ts", code: RL_DOWN_BUG, note: NOTE },
            { label: "The fix · per-endpoint policy", filename: "limiter.fix.ts", code: RL_DOWN_FIX, note: NOTE },
        ],
        remember: "Your limiter protects the API. Make sure it can't take the API down. Decide per endpoint: local limit or 503.",
        sourcePath: "systems/rate-limiter/05-redis-down",
        updated: "2026-11-12",
    },
    {
        slug: "payments-double-charge",
        title: "The double charge on retry",
        question: "A customer pays ₹2,000. The charge goes through, but the response never reaches their phone, so the app retries. How much did they pay?",
        system: "Payments",
        rule: "A lost response looks exactly like a failed payment, so retries will happen. Give every payment an idempotency key the client reuses on retry, claim it in one INSERT before calling the bank, and answer a retry from what you stored.",
        summary: {
            problem: "Customers get charged twice for one order, and nothing in the logs looks wrong.",
            cause: "The response is lost on the way to the phone, the app retries, and the server can't tell a retry from a new payment. It charges again.",
            fix: "An idempotency key per payment, claimed with INSERT … ON CONFLICT DO NOTHING before the charge. A retry gets the stored result back.",
        },
        why: [
            "Every step of the naive version is right: charge, save, respond. It passes every test, because in tests the response always arrives.",
            "In our run, 50 customers paid ₹2,000 at once and a flaky network dropped every 5th response. The 10 apps that retried got their customers charged twice: ₹20,000 taken that nobody owed. With an idempotency key, the same 10 retries got the stored PAID back, and every customer paid exactly once.",
        ],
        words: ["idempotent", "idempotency-key", "timeout", "unique-index"],
        picture: {
            intro: "Priya pays ₹2,000. The bank charges her card, but the response is lost on the mobile network.",
            flows: [
                {
                    title: "Charge, save, respond",
                    steps: ["POST /pay → bank charges ₹2,000", "Response lost on the way to the phone", "App sees an error, retries", "Server charges ₹2,000 again"],
                    outcome: "₹4,000 taken for one order. \"Failed dikha, paise do baar kate.\"",
                    tone: "bug",
                },
                {
                    title: "Idempotency key, claimed first",
                    steps: ["POST /pay with key k1 → key claimed", "Bank charges ₹2,000, response lost", "App retries with the same k1", "Key already claimed → stored PAID returned"],
                    outcome: "Charged once. The retry is free and safe.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "No key", code: "charge(); insert(); respond()", verdict: "fails", why: "A retry after a lost response is a second charge." },
            { label: "Don't retry in the app", code: "retries: 0", verdict: "fails", why: "The customer taps Pay again. Same double charge, now from a human." },
            { label: "One payment per order", code: "UNIQUE (order_id)", verdict: "partly", why: "Stops this case, but breaks part payments and a real retry after a declined card." },
            { label: "SELECT the key, then charge", code: "if (!exists(key)) charge()", verdict: "partly", why: "Works one request at a time. Two retries arriving together both find nothing. That's the next trap." },
            { label: "Claim the key first", code: "INSERT … ON CONFLICT DO NOTHING", verdict: "works", why: "The unique index makes the claim atomic. A retry finds the key and gets the stored answer." },
        ],
        fix: {
            paragraphs: [
                "The app generates a key once per payment, a UUID, saves it before sending, and reuses it on every retry. A new key means a new payment.",
                "The server claims the key with one INSERT … ON CONFLICT DO NOTHING before calling the bank. Zero rows back means it's a retry: read the stored row and return the same answer. Then pass the same key to the processor, so even a retry that slips past your database can't charge twice where the money moves.",
                "This is the core of Airbnb's Orpheus: record the request and its key before the network call, record the result after.",
            ],
            cost: "One unique column, one extra write per payment, and a cleanup job for old keys. The app has to keep the key until it gets an answer.",
            alsoSay: {
                title: "Interviewers also listen for: who makes the key",
                body: "The client, once per payment, before the first attempt. If the server made it, a retry would arrive without it and look new.",
            },
        },
        checks: [
            {
                q: "Why can't the server just notice the retry?",
                a: "Without a key, a retry is byte-for-byte a new payment request. Same order, same amount, nothing to tell them apart.",
            },
            {
                q: "Why claim the key before calling the bank, not after?",
                a: "If you save the key after the charge, a retry that arrives in between finds nothing and charges again.",
            },
            {
                q: "Why also send the key to the payment processor?",
                a: "Defence in depth. If anything slips past your database, the processor still returns the first charge instead of making a new one.",
            },
        ],
        code: [
            { label: "The bug · charge, save, respond", filename: "pay.bug.ts", code: PAY_DOUBLE_BUG, note: NOTE },
            { label: "The fix · idempotency key", filename: "pay.fix.ts", code: PAY_DOUBLE_FIX, note: NOTE },
        ],
        remember: "A lost response looks like a failed payment. Give every payment a key, claim it before the charge, answer retries from what you stored.",
        sourcePath: "systems/payments/01-double-charge",
        updated: "2026-11-15",
    },
    {
        slug: "payments-idempotency-race",
        title: "The idempotency race",
        question: "Your payment API checks the idempotency key and returns the stored result for a retry. The app retries while the first request is still at the bank. How many times is the customer charged?",
        system: "Payments",
        rule: "Don't check the idempotency key, claim it. One INSERT … ON CONFLICT DO NOTHING before the charge: whoever inserts the row charges, everyone else reads it. A retry that finds it pending gets PROCESSING, not a second charge.",
        summary: {
            problem: "Customers are charged twice even though the API has idempotency keys, and the database shows one payment.",
            cause: "The key is checked with a SELECT and saved after the charge. A retry that arrives while the first request is at the bank finds nothing too, so both charge.",
            fix: "Claim the key with INSERT … ON CONFLICT DO NOTHING before calling the bank. Only the request that inserts the row charges.",
        },
        why: [
            "This version passes review and every sequential test: retry after the first request finished, and the SELECT finds the row. Our proof does it 50 times and the bank sees 50 charges.",
            "In our run, 50 customers paid during a slow sale and every 2nd app retried while its first request was still at the bank. All 25 retries passed the key check: 25 customers charged twice, ₹50,000 extra, and every request answered PAID. With the claim moved first, each key reached the bank once and the retries got PROCESSING.",
        ],
        words: ["idempotency-key", "race-condition", "unique-index", "atomic"],
        picture: {
            intro: "Priya taps Pay. The bank is slow, so her app retries with the same key while the first request is still waiting.",
            flows: [
                {
                    title: "SELECT the key, charge, then save",
                    steps: ["Request 1: SELECT key → nothing", "Request 1 waits at the bank", "Retry: SELECT key → still nothing", "Both charge; second INSERT does nothing"],
                    outcome: "Charged twice, both told PAID, one row in the table.",
                    tone: "bug",
                },
                {
                    title: "Claim the key first",
                    steps: ["Request 1: INSERT key, pending → wins", "Request 1 waits at the bank", "Retry: INSERT key → 0 rows, reads pending", "Retry answers PROCESSING"],
                    outcome: "Charged once. The app polls instead of paying again.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "SELECT, then charge, then INSERT", code: "if (!exists(key)) charge(); insert()", verdict: "fails", why: "A retry mid-charge passes the same check. The bank call sits right inside the gap." },
            { label: "Add ON CONFLICT DO NOTHING to the save", code: "INSERT … ON CONFLICT DO NOTHING (after charge)", verdict: "fails", why: "Stops the error, hides the evidence. Two charges, one row." },
            { label: "Wrap it in a transaction", code: "BEGIN; SELECT; charge; INSERT; COMMIT", verdict: "fails", why: "At the default isolation level both transactions still see no row. And the bank call doesn't belong in a transaction." },
            { label: "SELECT … FOR UPDATE", code: "SELECT … WHERE key = $1 FOR UPDATE", verdict: "partly", why: "Locks a row that exists. A brand-new key has no row to lock yet." },
            { label: "Claim the key first", code: "INSERT … 'pending' ON CONFLICT DO NOTHING RETURNING id", verdict: "works", why: "The unique index lets exactly one request insert the row, and only that request calls the bank." },
        ],
        fix: {
            paragraphs: [
                "Same ON CONFLICT DO NOTHING, opposite position. Moved before the charge, it stops being a way to swallow errors and becomes the lock: whoever inserts the row owns the payment.",
                "A request that gets zero rows back reads the row instead. Succeeded means return the stored result. Pending means the first request is still at the bank, so answer PROCESSING and let the app poll. Never charge from that branch.",
                "This is Airbnb's pre-RPC phase in Orpheus: record the request and its key before the network call.",
            ],
            cost: "A pending state the app has to handle, and a plan for payments stuck in pending if the first request dies mid-charge. That is a later trap this week.",
            alsoSay: {
                title: "Interviewers also listen for: why the check looked fine",
                body: "Check-then-act is safe only when nothing else can act in between. Here the slowest step, the bank call, sits between the check and the write, so the window is as long as the bank is slow.",
            },
        },
        checks: [
            {
                q: "Why does the SELECT check work in tests but not in production?",
                a: "Tests retry after the first request finishes. In production a retry can arrive while the first is still at the bank, before anything was saved.",
            },
            {
                q: "Why does the table show only one payment?",
                a: "The second INSERT hits the unique key and ON CONFLICT DO NOTHING quietly drops it. The second charge exists only at the bank.",
            },
            {
                q: "What should a retry get while the first request is still in progress?",
                a: "PROCESSING. The app shows payment in progress and checks again later. It must not start a second charge.",
            },
        ],
        code: [
            { label: "The bug · check the key", filename: "pay.bug.ts", code: PAY_RACE_BUG, note: NOTE },
            { label: "The fix · claim the key", filename: "pay.fix.ts", code: PAY_RACE_FIX, note: NOTE },
        ],
        remember: "Don't check the key, claim it. INSERT before the charge, and a pending row means PROCESSING, never a second charge.",
        sourcePath: "systems/payments/02-idempotency-race",
        updated: "2026-11-15",
    },
    {
        slug: "payments-charge-in-transaction",
        title: "The charge inside the transaction",
        question: "To make payment atomic, you wrap it in one database transaction: save the payment, charge the card, mark the order paid. The bank is slow and the transaction dies while waiting. What's left?",
        system: "Payments",
        rule: "Never call the network inside a database transaction. A rollback can't take back a charge. Commit a pending record, call the bank with nothing open, then record the result in a short transaction.",
        summary: {
            problem: "Customers are charged and your database has no record of it. Then they pay again.",
            cause: "The bank call sits inside the transaction. When the transaction dies mid-wait, the rollback erases the payment row and the order, but the bank's charge isn't a database write, so it stays.",
            fix: "Airbnb's three phases: commit a pending row, call the bank with no transaction open, then record the result in a short transaction.",
        },
        why: [
            "Wrapping it all in a transaction is a good instinct, and it works whenever the bank answers fast. Our proof runs 50 payments against a fast bank and every one commits.",
            "In our run, every 5th charge took 400ms during a sale, and Postgres's idle_in_transaction_session_timeout killed transactions idle longer than 150ms. Those 10 transactions rolled back after the bank had charged: 10 charges with no record. The customers saw \"Payment failed\", tried again, and paid twice: ₹20,000 extra. With the three phases, the same slow charges left every payment recorded once.",
        ],
        words: ["transaction", "timeout", "idempotency-key", "atomic"],
        picture: {
            intro: "Priya pays ₹2,000 during a sale. The bank takes 400ms to answer.",
            flows: [
                {
                    title: "One transaction around the bank call",
                    steps: ["BEGIN, insert payment", "Call the bank, transaction idle", "Postgres kills the idle transaction", "ROLLBACK: payment row gone, order unpaid", "Bank already charged ₹2,000"],
                    outcome: "Money taken, no record. Priya taps \"try again\" and pays twice.",
                    tone: "bug",
                },
                {
                    title: "Claim, charge, record",
                    steps: ["Insert pending row, committed", "Call the bank, nothing open", "Short transaction: payment succeeded, order paid"],
                    outcome: "Charged once, recorded once. A slow bank is just slow.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "One big transaction", code: "BEGIN; insert; charge(); update; COMMIT", verdict: "fails", why: "A rollback undoes database writes only. The charge survives it with no record." },
            { label: "Raise the timeout", code: "idle_in_transaction_session_timeout = 0", verdict: "fails", why: "A failover or dropped connection still kills it. And long open transactions hold locks and connections under load." },
            { label: "Refund in the catch block", code: "catch { bank.refund() }", verdict: "partly", why: "Only if the process survives to run it. The one that died usually doesn't." },
            { label: "Claim, charge, record", code: "commit pending → charge → short transaction", verdict: "works", why: "There's always a record that a charge was attempted, and nothing waits on the network with a transaction open." },
            { label: "Transactional outbox", code: "insert 'charge requested' + worker", verdict: "works", why: "Good when the charge can happen in the background. The worker retries with the same key." },
        ],
        fix: {
            paragraphs: [
                "A transaction promises all-or-nothing for the database. The bank isn't in the database, so wrapping the call doesn't make it part of the promise. It just keeps a connection and its locks idle while you wait.",
                "Split it the way Airbnb's Orpheus does: no network calls in the pre-RPC and post-RPC phases, no database work in the RPC phase. Commit a pending row first, call the bank with nothing open, then mark the payment succeeded and the order paid in one short transaction.",
                "If something dies between the charge and the final write, the pending row is still there saying a charge was attempted, which is exactly what you need to reconcile it.",
            ],
            cost: "Payments can sit in pending, so you need a way to resolve them: ask the processor for the charge's status and finish the record. That's the next trap.",
            alsoSay: {
                title: "Interviewers also listen for: what atomic covers",
                body: "Atomic means all-or-nothing inside one system. Across your database and a bank, there is no shared transaction, so you design for the gap: record intent first, then reconcile.",
            },
        },
        checks: [
            {
                q: "Why doesn't the rollback undo the charge?",
                a: "A rollback undoes database writes. The charge happened at the bank over the network, which the transaction knows nothing about.",
            },
            {
                q: "Why is the pending row committed before calling the bank?",
                a: "So that whatever happens during the call, there's a record that a charge was attempted, and a retry with the same key can find it.",
            },
            {
                q: "Why does the customer end up paying twice?",
                a: "They see \"Payment failed\" and start a new payment. A new attempt has a new key, so nothing stops the second charge.",
            },
        ],
        code: [
            { label: "The bug · charge inside the transaction", filename: "pay.bug.ts", code: PAY_TX_BUG, note: NOTE },
            { label: "The fix · claim, charge, record", filename: "pay.fix.ts", code: PAY_TX_FIX, note: NOTE },
        ],
        remember: "A rollback can't take back a charge. Commit a pending record, call the bank with nothing open, record the result after.",
        sourcePath: "systems/payments/03-charge-in-transaction",
        updated: "2026-11-16",
    },
    {
        slug: "coupon-race",
        title: "The coupon the AI wrote",
        question: "You ask an AI for a coupon API: WELCOME500, ₹500 off, valid for the first 10 uses. It works in every test. Then the sale starts and 50 people apply it in the same second. How many get ₹500 off?",
        system: "AI-written code",
        rule: "A limit check and the write that uses it must be one statement. UPDATE … SET used = used + 1 WHERE used < max_uses RETURNING …: zero rows back means the coupon is gone.",
        summary: {
            problem: "A coupon limited to 10 uses gets used 50 times during a sale.",
            cause: "The AI-written endpoint reads the usage count, checks it, then increments in a second statement. Concurrent requests all read the same old count, so they all pass.",
            fix: "One conditional UPDATE that checks and increments together. Zero rows back means expired.",
        },
        why: [
            "The code is clean and the test the AI writes with it passes: apply the coupon 11 times in a row and the 11th is rejected.",
            "In our run, 50 users applied WELCOME500 at the same moment against real Postgres. All 50 got ₹500 off: ₹20,000 of discount nobody meant to give, the same result on every run. With the conditional UPDATE, exactly 10 got it and 40 were told it expired.",
        ],
        words: ["race-condition", "read-modify-write", "atomic", "row-lock"],
        picture: {
            intro: "WELCOME500 has 10 uses. The sale starts and 50 people tap Apply together.",
            flows: [
                {
                    title: "The AI's version: read, check, write",
                    steps: ["All 50 run SELECT → used = 0", "All 50 pass used < 10", "All 50 run UPDATE used = used + 1", "Counter ends at 50"],
                    outcome: "50 discounts for a 10-use coupon, and no error anywhere.",
                    tone: "bug",
                },
                {
                    title: "One conditional UPDATE",
                    steps: ["Each request: UPDATE … WHERE used < max_uses", "Row lock makes them take turns", "Requests 1–10 match and increment", "Request 11 sees used = 10, matches nothing"],
                    outcome: "Exactly 10 discounts. 40 people told it expired.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "The AI's version", code: "SELECT used; if (used < max) UPDATE", verdict: "fails", why: "Every concurrent request reads the same count before anyone writes." },
            { label: "Ask the AI to \"make it safe\"", code: "wrap it in a transaction", verdict: "fails", why: "At the default isolation level, both transactions still read used = 0. A transaction alone doesn't lock what you SELECT." },
            { label: "SELECT … FOR UPDATE", code: "BEGIN; SELECT … FOR UPDATE; UPDATE; COMMIT", verdict: "works", why: "Locks the row while you decide. More code and a longer lock than you need here." },
            { label: "CHECK (used <= max_uses)", code: "ALTER TABLE coupons ADD CHECK …", verdict: "partly", why: "A good backstop: the extra increment errors. You still need to handle that error cleanly." },
            { label: "Conditional UPDATE", code: "UPDATE … WHERE used < max_uses RETURNING", verdict: "works", why: "The check is part of the write. One statement, and Postgres serialises it on the row." },
        ],
        fix: {
            paragraphs: [
                "Move the check into the write. UPDATE coupons SET used = used + 1 WHERE code = $1 AND used < max_uses RETURNING discount. Postgres takes a row lock for each UPDATE, so concurrent requests queue: the 11th one re-checks used = 10, the WHERE fails, and it gets zero rows back.",
                "It's the same check-then-act race as a double-booked seat, just written by an AI. Nothing in the prompt says concurrent, and nothing in a one-user test shows the gap, so the generated code looks finished.",
            ],
            cost: "Nothing extra. One statement instead of two, and a second lookup only on the rejection path to tell expired from invalid.",
            alsoSay: {
                title: "Interviewers also listen for: how to review AI code",
                body: "For any endpoint that spends something limited (stock, seats, coupons, quota), ask what happens if 50 of these arrive at once. If the answer depends on a value read earlier, it's a race.",
            },
        },
        checks: [
            {
                q: "Why does the counter end at exactly 50 if the code is broken?",
                a: "used = used + 1 is atomic, so no increment is lost. The bug is the check before it, which every request passed with a stale count.",
            },
            {
                q: "Why doesn't the AI's own test catch it?",
                a: "It applies the coupon one request at a time. The race needs requests that overlap.",
            },
            {
                q: "What does zero rows from the conditional UPDATE mean?",
                a: "Either the coupon is used up or the code doesn't exist. A quick lookup tells which one to report.",
            },
        ],
        code: [
            { label: "The bug · what the AI wrote", filename: "coupon.bug.ts", code: COUPON_BUG, note: NOTE },
            { label: "The fix · one conditional UPDATE", filename: "coupon.fix.ts", code: COUPON_FIX, note: NOTE },
        ],
        remember: "If AI code reads a count, decides, then writes, ask what 50 requests at once would do. Put the check inside the write.",
        sourcePath: "05-coupon-race",
        updated: "2026-11-17",
    },
    {
        slug: "otp-bruteforce",
        title: "The OTP the AI wrote",
        question: "You ask an AI for a login OTP check: 4 digits, expires in 5 minutes. It rejects wrong codes and expired codes. A bot starts guessing. How long until it's in?",
        system: "AI-written code",
        rule: "Every secret a human can type needs an attempt limit, counted atomically: UPDATE … SET attempts = attempts + 1 WHERE attempts < 5 RETURNING code. Five wrong guesses kill the code.",
        summary: {
            problem: "A bot logs into someone else's account by guessing their OTP.",
            cause: "The AI-written check handles expiry and wrong codes but never counts guesses. A 4-digit code has 10,000 values, and a script can try them all inside the 5-minute window.",
            fix: "Spend one of 5 attempts on every guess, in the same atomic UPDATE that reads the code. After 5 wrong guesses the OTP is dead.",
        },
        why: [
            "The code does everything the prompt asked: expired codes are rejected, wrong codes are rejected, the right code logs in. Every test passes.",
            "In our run, a bot walked 0000 to 9999 with 50 guesses in flight and found the code after about 7,300 tries, in under 2 seconds on one machine. Over a real network at 100 guesses a second, 10,000 codes still take under 2 minutes. With the attempt limit, exactly 5 wrong guesses got through and everything after that got 429.",
        ],
        words: ["rate-limit", "atomic", "read-modify-write", "race-condition"],
        picture: {
            intro: "Priya requests an OTP. A bot that knows her phone number starts guessing.",
            flows: [
                {
                    title: "The AI's version: no attempt limit",
                    steps: ["Bot sends 0000, 0001, 0002…", "Each wrong guess: 401, try the next", "50 guesses in flight at a time", "Guess 7316 matches: 200 Logged in"],
                    outcome: "Account taken over in seconds, inside the 5-minute window.",
                    tone: "bug",
                },
                {
                    title: "5 attempts, spent atomically",
                    steps: ["Every guess spends an attempt first", "Guesses 1–5: 401 Wrong OTP", "attempts = 5, the row stops matching", "Every later guess: 429, request a new OTP"],
                    outcome: "A 5-in-10,000 chance, and the real user just asks for a new code.",
                    tone: "fix",
                },
            ],
        },
        attempts: [
            { label: "The AI's version", code: "check expiry; compare code", verdict: "fails", why: "Nothing counts guesses. 10,000 values is a for-loop." },
            { label: "6 digits instead of 4", code: "1,000,000 possible codes", verdict: "partly", why: "Slows the bot down, doesn't stop it. Still needs a limit." },
            { label: "SELECT attempts, then UPDATE", code: "if (attempts < 5) attempts++", verdict: "fails", why: "50 parallel guesses all read attempts = 0 and all get through. The same race as the coupon." },
            { label: "Atomic attempt counter", code: "UPDATE … WHERE attempts < 5 RETURNING code", verdict: "works", why: "The check and the spend are one statement, so exactly 5 guesses get through even in parallel." },
            { label: "Rate-limit sends and verifies", code: "per phone and per IP", verdict: "works", why: "On top of the counter. Stops a bot requesting a fresh OTP every 5 tries." },
        ],
        fix: {
            paragraphs: [
                "Spend an attempt before comparing. UPDATE otps SET attempts = attempts + 1 WHERE phone = $1 AND attempts < 5 AND expires_at > now() RETURNING code. Zero rows back means the code is used up or expired: answer 429 and make the user request a new one.",
                "The counter has to be in the same statement. A separate SELECT and UPDATE lets 50 parallel guesses all read attempts = 0. Then rate-limit OTP sends per phone, or the bot just requests a new code every 5 tries.",
            ],
            cost: "One column and one statement. Real users who mistype 5 times have to request a new code, which is the point.",
            alsoSay: {
                title: "Interviewers also listen for: who calls this endpoint",
                body: "Not just the phone's owner. Any endpoint that checks a secret will be called by a script, so ask: what happens if this runs 10,000 times?",
            },
        },
        checks: [
            {
                q: "Why doesn't the 5-minute expiry protect the account?",
                a: "10,000 guesses take seconds locally and a couple of minutes over a network. The expiry is far longer than the attack.",
            },
            {
                q: "Why must the attempt counter be atomic?",
                a: "With a separate read and write, parallel guesses all see the same old count and all pass. One UPDATE with the condition lets exactly 5 through.",
            },
            {
                q: "Why also limit how often OTPs are sent?",
                a: "Otherwise the bot requests a fresh code every 5 guesses, and you pay for every SMS.",
            },
        ],
        code: [
            { label: "The bug · what the AI wrote", filename: "otp.bug.ts", code: OTP_BUG, note: NOTE },
            { label: "The fix · 5 attempts, atomic", filename: "otp.fix.ts", code: OTP_FIX, note: NOTE },
        ],
        remember: "Every secret a human can type needs an attempt limit. Spend the attempt in the same statement that reads the code.",
        sourcePath: "06-otp-bruteforce",
        updated: "2026-11-23",
    },
];

export function getAllTrapLessons(): TrapLessonContent[] {
    return LESSONS;
}

export function getTrapLessonBySlug(slug: string): TrapLessonContent | undefined {
    return LESSONS.find((lesson) => lesson.slug === slug);
}
