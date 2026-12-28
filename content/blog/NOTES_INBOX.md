# Notes inbox

The scheduled post run (Mon and Thu 9:00) only writes from entries marked `ready`. Your real notes are what make a post yours. Rough bullets or a voice-memo transcript are fine; typos are fine.

Status values: `draft` (I'm still collecting), `ready` (write it), `used` (already turned into a post).

Slots: Monday = buyer/evergreen post. Thursday = developer post from your own build work.

## Template (copy this block)

### <working title>
status: draft
slot: Monday | Thursday
what I built or did:
-
what broke or surprised me:
-
one real number (with unit, date, tool):
-
what I would do differently:
-
my honest opinion (one or two sentences):
-
screenshots or files (paths):
-

---

## Entries

### The double-booked seat (trap 01 of the booking series)
status: used (post drafted 2026-10-29 as content/blog/double-booked-seat-booking-race-condition.mdx, awaiting approval; was: ready, facts confirmed by the author on 2026-10-28; gotchas are common developer experience, not personal; one open item: 'what I would do differently' may stay blank)
slot: Thursday (first traps post)
not before: 2026-10-29 (released: the author is ready to post this on Thursday 2026-10-29)
framing: educational scenario. Do NOT say it happened to me or that I experienced it. Write about what developers commonly experience ("developers often...", "a common mistake is..."). Label the scenario as a scenario. First person is only for my own opinions and for what I actually built and tested.
what I built or did:
- A growing list of "traps": known, popular bugs that many developers run into. Each has broken code, the fix and a test that proves it, so developers, especially new ones, can learn and avoid them.
- Series plan: first "how to design a bulletproof booking management system" (all booking traps), then the next topic. See doc/BOOKING_TRAPS_SERIES.md.
- Trap 01, from repo `somnathraz/interview-traps/01-booking-race-condition` (bug.ts, fix.ts, episode.ts, proof.test.ts, trace.json, schema.sql) and the replay at /labs/traps/booking-race-condition.
how I proved the fix (source: repo `proof.test.ts` and README; author to confirm):
- The test runs 50 concurrent users against one seat on a real Postgres.
- Bug test asserts: more than one booking row exists, and every booking row was told CONFIRMED.
- Fix test asserts: exactly one booking, exactly one CONFIRMED, the other 49 get SOLD_OUT, and the seat's owner matches the booking row.
- README run output: bug "Seat A1 sold 50 times. 50 users were told CONFIRMED."; fix "Seat A1 sold exactly once. 49 user(s) got SOLD_OUT."
- The recorded replay (2 users): the bug path ends with "Seat A1 sold 2 times. 2 users were told CONFIRMED."; the fix path ends with "Seat A1 sold exactly once. 1 user(s) got SOLD_OUT."
common gotchas (what many developers run into; NOT my personal experience, so never write "I hit this" or "it surprised me"):
- Race tests need a warmed-up connection pool. In this repo's own test run, a cold pool showed the bug only about 2 times out of 50, so a race test can look fine when the bug is still there (source: repo HANDOFF.md).
- The UPDATE in the buggy version overwrites booked_by with whoever wrote last, so the seat's owner and the bookings table do not even agree.
- With the slow step removed (the ~80 ms payment call) the bug still exists, just rarer, which is worse because it ships (README).
one real number (with unit, date, tool):
- 50 concurrent users, one seat, real Postgres, node:test (repo proof.test.ts). Payment call simulated at about 80 ms (README).
the fix (source: repo):
- Make the check part of the write: UPDATE seats SET status = 'booked', booked_by = $2 WHERE id = $1 AND status = 'available' RETURNING id; zero rows means SOLD_OUT. Then add a UNIQUE constraint on bookings(seat_id) as the safety net; the repo schema leaves it out on purpose so the bug is visible.
- Other accepted fixes (README table): SELECT ... FOR UPDATE inside a short transaction, UNIQUE constraint plus catching the violation, optimistic locking with a version column, a distributed lock (usually overkill).
what I would do differently:
- (not answered yet)
my honest opinion (one or two sentences):
- Most developers face the same problems, so listing the known bugs up front helps developers, especially new ones, avoid them.
- Rule from the repo: never check-then-act across two statements.
already published reels of this trap (from the tech pipeline, episode movie-ticket-race-condition-v2, published 2026-10-21):
- YouTube Short: https://www.youtube.com/shorts/IL_yaTJ-g3c ("This Code Sold One Seat To Two People. Find The Bug.")
- Instagram Reel: https://www.instagram.com/reel/18075774254741055/ ("INTERVIEW: BUILD BOOKING MANAGER. YOUR CODE HAS A BUG.")
- Facebook: not posted (confirmed by the author). Do not link a Facebook reel; the pipeline has a ready Facebook caption in output/packaging/movie-ticket-race-condition-v2/facebook.txt if he wants to post the video there.
- Script points already covered in the reel (claims reviewed as supported in the pipeline; verify against the PostgreSQL docs before publishing): code that passes one-request-at-a-time tests races under concurrent requests; "just add a transaction" is a common but incomplete answer (the READ COMMITTED trap); fix by putting the condition inside the write; other options: SELECT FOR UPDATE, optimistic locking with a version column, a unique constraint on show plus seat; interview rule: never do check and update in two separate round trips.
- Next-episode tease used in the reel: payment succeeded but the response timed out; retry or charge twice (idempotency).
screenshots or files (paths):
- content/traps/booking-race-condition.json (replay), repo: https://github.com/somnathraz/interview-traps/tree/main/01-booking-race-condition

---

### Should you rebuild or repair your SaaS?
status: draft (material collected from the site on 2026-10-28; needs the author's own opinion before it is ready)
slot: Monday (buyer post, target Monday 2026-11-02; editorial guide queue week 5)
brief (editorial guide): compare repair, incremental replacement and rebuild using risks, downtime and migration costs; link to /saas-mvp-audit and /services/production-readiness-upgrade.
what the Studio site already says (his published position, to confirm):
- /services/production-readiness-upgrade FAQ: "Usually not. In most cases the best result comes from focused upgrades and targeted cleanup, not rebuilding everything from scratch."
- Related existing posts to link: firebase-technical-debt, vercel-security-incident-production-readiness.
what I would say (author to fill in, even rough bullets):
- When I would repair:
-
- When I would replace one part at a time:
-
- When I would rebuild:
-
- The first thing I check before deciding (for example tests, deploys, data model, auth):
-
one real number or example (only if true, with unit and date; otherwise leave blank):
-
my honest opinion (one or two sentences):
-

---

### What a SaaS technical audit includes
status: used (auto-written 2026-11-23 as content/blog/saas-technical-audit-what-it-includes.mdx, awaiting approval; was: draft, entry added by the Monday run on 2026-11-02; editorial guide queue week 6)
slot: Monday (buyer post)
brief (editorial guide): explain inputs, review scope, deliverables and remediation priorities; link to /saas-mvp-audit and /services/production-readiness-upgrade.
related existing post to link: what-to-audit-in-a-vibe-coded-mvp-before-real-users-see-it.
questions (rough one-line answers are enough):
1. What do you ask a founder to hand over before you start (repo access, hosting, database, env/secrets list, error logs, analytics)?
2. Which areas do you actually review, in the order you look at them (for example auth, data model, deploys, tests, payments, performance)?
3. What does the founder get at the end: a written report, a call, a prioritised fix list, effort estimates? Roughly how long is it?
4. How long does an audit usually take you, in days, for a typical small SaaS? (only if true)
5. What is the most common serious problem you find, and how do you decide what gets fixed first?
6. One real example you can share without naming the client (what you found, what changed). Leave blank if none.
7. Your honest opinion: when is an audit NOT worth paying for?

---

### Five bugs in one URL shortener (traps: URL Shortener world rollup)
status: used (auto-written 2026-11-12 as content/blog/url-shortener-five-bugs-system-design.mdx, awaiting approval; was: draft, entry added by the Thursday run on 2026-11-05)
slot: Thursday (traps post, next possible Thursday 2026-11-12)
framing: not set yet, author to confirm. Default until then: educational scenario. Traps are common developer mistakes, never "it happened to me". First person only for what I built and tested and for my opinions.
what the repo already says (from interview-traps systems/url-shortener, author to confirm these are the numbers to quote):
- A 7-day build (commits 2026-10-28 to 2026-11-03): one design lesson, five runnable traps, a rollup, and `npm run shortener:all`.
- Scoreboard: "5/5 naive versions broke. 5/5 fixes held." 50 concurrent users each, real Postgres. Exact counts move between runs.
- Rollup output: 42.7 ms slowest redirect with the click counter on the hot path vs 0.8 ms batched. One DELETE of 300,000 expired rows hit the statement timeout and rolled back; the batched version cleared them and left 30,000 live links untouched.
- The cleanup demo scales the timeout to the laptop (production would be 30 s against billions of rows), so that number is a demo, not a benchmark.
- Latest commit in the rollup: two of the five bugs share the check-then-act shape, not three.
- Links: /labs/systems/url-shortener, https://github.com/somnathraz/interview-traps/tree/main/systems/url-shortener
questions (rough one-line answers are enough):
1. Why did you make this a week of one system instead of one-off traps? What did that change in how you built them?
2. Which of the five traps took you longest to make reproducible, and what was wrong with the first attempt? (You can only count what really happened while building the demo.)
3. The rollup was corrected from three check-then-act bugs to two. What made you recheck it, and which bug had been counted wrongly?
4. Which single number from `npm run shortener:all` do you want the post to lead with, and why that one? Run it once and paste the output with the date and your machine.
5. Scaling the statement timeout down for the cleanup trap: are you comfortable explaining that as a scaled demo, and is there anything you would change about it?
6. How have the reels and trap pages done so far: one real number each (views, repo stars, page visits, with date)? Leave blank if you have not checked.
7. Your honest opinion: which of the five would most candidates miss in an interview, and which is really a production problem and not an interview one?
8. What would you do differently in the Rate Limiter week now that this one is finished?
screenshots or files (paths):
-

---

### The coupon the AI wrote (trap 05, root episode)
status: used (auto-written 2026-11-19 as content/blog/ai-coupon-api-usage-limit-race.mdx, awaiting approval)
slot: Thursday
framing: educational scenario; AI-written code as the common case, never "it happened to me". First person only for what was built and run in the repo.
source: interview-traps 05-coupon-race (README, proof.test.ts, episode.ts), commit 6206ccb on 2026-11-17. README output: bug "applied 50 times by 50 users: ₹20,000"; fix "10 got ₹500 off, 40 told Coupon expired". Proof test asserts bug > 20 applied, fix exactly 10.
why this topic: newest finished trap with no post. The Rate Limiter world (complete 2026-11-12) also has no post yet and is the next Thursday candidate.

---

### The OTP the AI wrote (trap 06, root episode)
status: used (auto-written 2026-11-26 as content/blog/otp-brute-force-attempt-limit.mdx, awaiting approval)
slot: Thursday
framing: educational scenario; AI-written auth code as the common case, never "it happened to me". First person only for what was built and run in the repo.
source: interview-traps 06-otp-bruteforce (README, proof.test.ts, episode.ts, fix.ts), commit 0b20ece on 2026-11-23. README output: bug "guessed OTP 7316 after 7,350 tries in 0.7s"; fix "5 wrong guesses allowed, then every guess got 429". Caveat stated in the post: 0.7s is a local number; at 100 guesses/s over a network, 10,000 codes take under 2 minutes. Proof test asserts bug cracked in < 300 s, fix exactly 5 wrong guesses and attempts = 5.
external sources: CWE-307; NIST SP 800-63B-4 section 3.2.2 (#throttle) and the out-of-band rule that a new secret shall not reset the failed count.
why this topic: newest finished trap with no post. The Rate Limiter world (complete 2026-11-12) still has no rollup post and stays the next Thursday candidate.

---

### Five ways a Redis rate limiter breaks (traps: Rate Limiter world rollup)
status: used (auto-written 2026-12-03 as content/blog/rate-limiter-five-bugs-system-design.mdx, awaiting approval)
slot: Thursday
framing: educational scenario; common developer mistakes, never "it happened to me". First person only for what was built and run in the repo.
source: interview-traps systems/rate-limiter (rollup README and day READMEs), commit 1821ec1 on 2026-11-12. `npm run limiter:all` output quoted: counter race "Limit 10, 50 of 50 requests got through. The counter says 1." vs "exactly 10 of 50"; immortal key "blocked for 4 of 6 minutes ... 99 of 300 allowed" vs "all 300"; per-server "48 of 50" with limit 12 on 4 servers; Redis down "100 of 100 requests failed with 500" vs "50 of 50 catalog reads served, 50 OTP sends refused with 503". Caveat stated: Redis is the in-process stand-in shared/kv.ts, clock pinned, crash injected.
external sources: Stripe "Scaling your API with rate limiters" (fail open, 429/503, kill switch, dark launch), Stripe's gist (Lua token bucket), Redis INCR and EVAL docs.
why this topic: Rate Limiter world finished 2026-11-12 with no post; no new traps in the repo since 2026-11-23. Next Thursday candidate: Payments week rollup once days 5+ land, or a Payments days 1-4 post.

---

### How to rescue an unfinished SaaS project
status: used (auto-written 2026-11-30 as content/blog/rescue-unfinished-saas-project.mdx, awaiting approval)
slot: Monday (buyer post, editorial guide queue week 7)
framing: educational; the "80% done" example is labelled as an illustrative scenario. No personal or client stories.
sources: ICANN registrant FAQ; GitHub docs on repository transfer and removing sensitive data; Fowler strangler fig; Studio /saas-mvp-audit and /services/production-readiness-upgrade.
optional for the author: one real takeover you can describe without naming the client would make this post stronger; add it here and the post can be updated.

---

### SaaS MVP cost in India vs US
status: used (auto-written 2026-12-07 as content/blog/saas-mvp-cost-india-vs-us.mdx, awaiting approval; content/blog/saas-mvp-cost-2026.mdx refreshed the same run)
slot: Monday (buyer post, editorial guide queue week 8)
framing: educational; the worked cost table is labelled illustrative; Somanath Studio's India base is disclosed in the post. No personal or client stories.
sources: BLS OOH software developers; US Copyright Office Circular 30; Copyright Act 1957 s.19; CBIC IGST Act s.16; Studio service pages.
optional for the author: your real typical rate range or a real (anonymised) quote comparison would make this post stronger; add it here and the post can be updated.


---

### The charge inside the transaction (traps: Payments day 4)
status: used (auto-written 2026-12-10 as content/blog/api-call-inside-database-transaction.mdx; published 2026-12-12 after approval, commit e01054d)
slot: Thursday
framing: educational scenario; a common developer mistake, never "it happened to me". First person only for what was built and run in the repo.
source: interview-traps systems/payments/03-charge-in-transaction (README, bug.ts, fix.ts, episode.ts, proof.test.ts), commit 996c087 on 2026-11-16. README output quoted: bug "10 charges with no record, 10 customers charged twice ... ₹20,000 extra"; fix "50 of 50 orders paid". Caveats stated: in-process bank stand-in, Postgres timeout scaled to 150 ms, and the remaining gap (process dies between charge and record leaves a pending row).
external sources: PostgreSQL docs (idle_in_transaction_session_timeout), Airbnb "Avoiding double payments" (2019), Stripe idempotent requests, microservices.io transactional outbox.
why this topic: newest finished trap with no post; no repo commits since 2026-11-23. Next Thursday candidates: the idempotency race (Payments day 3), the double charge on retry (day 2), or the Payments rollup once days 5-7 land.


---

### White-label development for agencies
status: used (auto-written 2026-12-14 as content/blog/white-label-development-for-agencies.mdx)
slot: Monday (buyer post, editorial guide queue week 11; weeks 9 and 10 are blocked on evidence, see BUYER_POST_PROGRESS.md)
framing: educational; the broken-data-chain example is labelled illustrative. No personal or client stories. Not legal advice (stated in the post).
sources: US Copyright Office Circular 30; GDPR Art. 28; ICO controller-processor contract guidance; Studio /white-label-web-development page.
optional for the author: for week 9 send one project's real before/after performance numbers; for week 10 the auth platform facts you can verify.


---

### The idempotency race (traps: Payments day 3)
status: used (auto-written 2026-12-17 as content/blog/idempotency-key-race-condition.mdx)
slot: Thursday
framing: educational scenario; a common developer mistake, never "it happened to me". First person only for what was built in the repo.
source: interview-traps systems/payments/02-idempotency-race (README, bug.ts, fix.ts, episode.ts, proof.test.ts), commit bed071e on 2026-11-15. README output quoted: bug "25 of 50 apps retried ... 25 charged twice, ₹50,000 extra, every one told PAID"; fix "Every customer charged once: ₹1,00,000". Caveats stated: in-process bank stand-in at 60 ms, retries timed at 10 ms to land in the gap, pending rows left when the process dies.
external sources: PostgreSQL docs (INSERT ON CONFLICT, Read Committed), IETF draft-ietf-httpapi-idempotency-key-header-09 (409 for a concurrent retry), Stripe low-level error guide.
why this topic: newest finished trap with no post; no repo commits since 2026-11-23. Next Thursday candidates: the double charge on retry (Payments day 2, overlaps with this post, so a short one or skip), or the Payments rollup once days 5-7 land.

### Fractional CTO vs a technical partner
status: used (auto-written 2026-12-21 as content/blog/fractional-cto-vs-technical-partner.mdx)
slot: Monday (buyer post, editorial guide queue week 12, the last campaign slot; weeks 9 and 10 stay blocked on evidence)
framing: educational; comparison table labelled qualitative; the common mistake is a general pattern, not a client story. Studio disclosed as a hands-on technical partner, not a fractional CTO service. Not legal or tax advice (stated in the post).

### Fixed price vs time and materials for SaaS
status: used (auto-written 2026-12-28 as content/blog/fixed-price-vs-time-and-materials-saas.mdx)
slot: Monday (buyer post, chosen by the run: the 12-week queue is finished except weeks 9 and 10, which are blocked on evidence)
framing: educational; the invoicing-app scenario and the 300/375/450-hour table are labelled illustrative. No personal or client stories. Not legal advice (stated in the post).
sources: FAR 16.202-1 and FAR overhaul part 16 (acquisition.gov); GOV.UK Service Manual, how the discovery phase works; Studio SaaS MVP service FAQ.
optional for the author: a real (anonymised) example of a scope change and how it was priced would make this post stronger.
