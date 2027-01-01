# SEO Refresh Log

Monthly refresh of titles, descriptions and outdated facts, driven by Search Console. Not a published post. Task: `top-posts-monthly-refresh` (1st of each month, 10:00). Pages changed in the last 30 days are skipped so results can show.

## 2026-11-17 (manual run)

Search Console, last 28 days (Oct 19 – Nov 16): **35 clicks, 4,310 impressions, 0.8% CTR, average position 10.7.** The previous three months together had about 35 clicks.

Meta-only changes (frontmatter `metaTitle` and `description`; URL, H1, `date` and `updated` unchanged):

| Page | Clicks / impressions / CTR / position before | Old metaTitle | New metaTitle | Matching queries |
| --- | --- | --- | --- | --- |
| /blog/chrome-unload-event-migration | 4 / 675 / 0.6% / 7.4 | Chrome Unload Event Migration Guide for SaaS | Chrome Unload Event Deprecation: Migration Guide | chrome unload, deprecate the unload event chrome, chrome deprecate unload |
| /blog/vercel-deployment-retention-rollback-plan | 4 / 503 / 0.8% / 8.1 | Vercel Deployment Retention and Rollback Plan | Vercel Deployment Retention, Storage and Rollback | vercel deployment storage, vercel rollback, instant rollback |
| /blog/github-actions-execution-policies-saas | 4 / 402 / 1.0% / 9.4 | GitHub Actions Execution Policies for SaaS Teams | GitHub Actions Policies: Execution Rules for SaaS CI | github actions policies, github actions policy, github actions permissions |
| /blog/nodejs-26-saas-production-upgrade | 2 / 361 / 0.6% / 7.4 | Node.js 26 LTS Upgrade: A SaaS Production Plan | Node.js 26 Breaking Changes and LTS Upgrade Plan | node.js 26 breaking changes from node 24 (lts / migration guide) |
| /blog/react-19-3-saas-upgrade-guide | 3 / 223 / 1.3% / 7.7 | React 19.3 for SaaS: A Practical Upgrade Guide | React 19.3: New Features and a Practical Upgrade | react 19.3, react 19.3 release notes |
| /blog/github-app-token-format-migration | 0 / 200 / 0% / 6.7 | GitHub App Token Migration for SaaS Teams | GitHub App Token Format Change: What to Fix | (mostly long-tail) |
| /blog/vercel-websockets-realtime-saas | 0 / 116 / 0% / 8.3 | Vercel WebSockets for Realtime SaaS | Vercel WebSockets: Server Support for Realtime Apps | vercel functions websocket server support, why does my websocket connection die on vercel |
| /blog/npm-release-control-oidc-dist-tags | 0 / 112 / 0% / 8.3 | npm Release Controls With OIDC and Dist-Tags | npm Dist-Tags and OIDC: Safer Release Promotion | npm dist tag |
| /tools/saas-mvp-cost-calculator | 0 / 87 / 0% / 44.9 | SaaS MVP Cost Calculator \| Free Estimate Tool | MVP Cost Calculator: SaaS Cost and Timeline Estimator | mvp cost calculator, mvp estimation, mvp cost and timeline estimator |

Descriptions were rewritten to match; see git history for exact text.

Structural fixes so the posts pass `validate:blog`: added `## Related Reading` and `## Next Step` to react-19-3-saas-upgrade-guide (plus a link to /services/react-development) and npm-release-control-oidc-dist-tags.

Other observations:
- New service pages are indexed and getting impressions but rank deep: /services/react-development 146 impressions at position 42.9 (queries: custom react js development services, react development services). Too early to change; recheck Dec 1.
- Buyer posts still earn almost nothing: freelancer-vs-agency 81 impressions at 18.9, outsource-saas-development-agency-guide 22 at 42.8.
- Recent news briefs are picking up impressions quickly at good positions: better-auth (65 / 6.4), mongoose (38 / 6.2), openssh (33 / 8.4), nodejs-november-security (58 / 8.3).

Check on Dec 1: CTR for the nine pages above versus the "before" column.

## 2026-12-01 (scheduled run)

Search Console, last 28 days (Nov 2 – Nov 29): **61 clicks, 11.6K impressions, 0.5% CTR, average position 14.2.** Previous run (Oct 19 – Nov 16): 35 clicks, 4,310 impressions, 0.8% CTR, position 10.7. The two windows overlap by 15 days. Impressions grew about 2.7x; CTR and position fell because many new pages rank deep (services, tools, news briefs).

**Important:** the nine meta changes from the 2026-11-17 run are still uncommitted in the working tree (`git diff` shows them; no commit since Nov 16 touches those files). They were never deployed, so there is no "after" result yet. Commit and deploy them before the next run, or the comparison stays meaningless.

### Top 40 pages (clicks / impressions / CTR / position)

| # | Page | Clicks | Impr. | CTR | Pos. |
| --- | --- | --- | --- | --- | --- |
| 1 | /blog/github-actions-ubuntu-latest-26-04-migration | 19 | 1,907 | 1.0% | 7.9 |
| 2 | /blog/chrome-unload-event-migration | 7 | 1,181 | 0.6% | 10.8 |
| 3 | /blog/vercel-deployment-retention-rollback-plan | 5 | 704 | 0.7% | 10.1 |
| 4 | / | 4 | 44 | 9.1% | 6.0 |
| 5 | /templates | 4 | 17 | 23.5% | 7.0 |
| 6 | /blog/github-actions-execution-policies-saas | 3 | 509 | 0.6% | 13.8 |
| 7 | /blog/nodejs-26-saas-production-upgrade | 2 | 2,277 | 0.1% | 16.8 |
| 8 | /blog/nextjs-turbopack-build-cache-ci-guide | 2 | 118 | 1.7% | 6.8 |
| 9 | /blog/nodejs-november-2026-security-release-http2-tls | 1 | 418 | 0.2% | 11.1 |
| 10 | /blog/mongoose-sanitizefilter-security-advisories-november-2026 | 1 | 344 | 0.3% | 9.5 |
| 11 | /blog/double-booked-seat-booking-race-condition | 1 | 192 | 0.5% | 8.0 |
| 12 | /blog/react-19-3-saas-upgrade-guide | 1 | 191 | 0.5% | 16.4 |
| 13 | /blog/better-auth-november-2026-security-release | 1 | 159 | 0.6% | 9.9 |
| 14 | /blog/pnpm-12-global-virtual-store-advisory | 1 | 148 | 0.7% | 9.3 |
| 15 | /blog/ai-saas-fraud-abuse-controls | 1 | 141 | 0.7% | 14.8 |
| 16 | /blog/prisma-accelerate-retirement-migration | 1 | 126 | 0.8% | 12.4 |
| 17 | /blog/gpt-6-sol-luna-saas-model-routing | 1 | 75 | 1.3% | 7.9 |
| 18 | /labs/traps/url-shortener-core-design | 1 | 34 | 2.9% | 25.0 |
| 19 | /blog/rebuild-or-repair-your-saas | 1 | 13 | 7.7% | 14.7 |
| 20 | /services/ai-saas-development | 1 | 13 | 7.7% | 18.8 |
| 21 | /blog/first-mcp-server-saas-founder-guide | 1 | 10 | 10% | 8.8 |
| 22 | /labs | 1 | 9 | 11.1% | 6.3 |
| 23 | /about | 1 | 4 | 25% | 42.5 |
| 24 | /templates/flux | 1 | 3 | 33.3% | 19.7 |
| 25 | /blog/github-app-token-format-migration | 0 | 288 | 0% | 11.5 |
| 26 | /blog/npm-release-control-oidc-dist-tags | 0 | 286 | 0% | 27.6 |
| 27 | /blog/openai-aws-bedrock-ai-saas-provider-shift | 0 | 284 | 0% | 7.3 |
| 28 | /blog/what-to-audit-in-a-vibe-coded-mvp-before-real-users-see-it | 0 | 270 | 0% | 16.4 |
| 29 | /services/react-development | 0 | 257 | 0% | 35.9 |
| 30 | /tools/saas-mvp-cost-calculator | 0 | 181 | 0% | 48.3 |
| 31 | /blog/freelancer-vs-agency-saas-development | 0 | 177 | 0% | 15.8 |
| 32 | /blog/claude-sonnet-4-5-retirement-migration | 0 | 149 | 0% | 9.6 |
| 33 | /blog/vercel-websockets-realtime-saas | 0 | 135 | 0% | 20.3 |
| 34 | /blog/regional-ai-inference-data-residency-saas | 0 | 111 | 0% | 10.4 |
| 35 | /blog/microsoft-agent-framework-pypi-compromise | 0 | 107 | 0% | 20.2 |
| 36 | /blog/openssh-sshole-alpine-sshd-check | 0 | 98 | 0% | 13.1 |
| 37 | /services/nextjs-development | 0 | 92 | 0% | 38.5 |
| 38 | /blog/saas-background-jobs-queue-cron-workflow | 0 | 63 | 0% | 34.5 |
| 39 | /blog/production-ready-saas-mvp | 0 | 55 | 0% | 24.7 |
| 40 | /blog/kubernetes-node-swap-saas-production | 0 | 36 | 0% | 25.6 |

### Candidate screen

Rule: 80+ impressions, position 3–12, CTR under 2%, not changed in the last 30 days (since Nov 1).

- Eligible and changed: openai-aws-bedrock-ai-saas-provider-shift, regional-ai-inference-data-residency-saas.
- Eligible, skipped: nextjs-turbopack-build-cache-ci-guide (118 / 6.8 / 1.7%). Search Console shows no query data for it, so a rewrite would be guesswork, and no newer Next.js release with a verified change to the build cache was found (16.4 shipped in October; its post doesn't describe build-cache changes).
- Fit the numbers, but skipped because they were published or changed after Nov 1: github-actions-ubuntu-latest-26-04-migration (first eligible ~Dec 12; queries "ubuntu-latest github actions", "github ubuntu-latest", "github actions ubuntu-latest" at positions 7–16), nodejs-november-2026-security-release-http2-tls, mongoose-sanitizefilter, double-booked-seat-booking (Nov 3), better-auth, pnpm-12, claude-sonnet-4-5-retirement-migration, plus the nine pages from 2026-11-17.

### Changes

**1. /blog/openai-aws-bedrock-ai-saas-provider-shift: version drift and low CTR** (284 impr. / pos. 7.3 / 0 clicks). Queries: bedrock openai, openai aws bedrock, bedrock openai compatible api, bedrock gpt 5.4, amazon bedrock openai.
- Drift: the post still said OpenAI on Bedrock was in limited preview. AWS made GPT-5.5, GPT-5.4 and Codex generally available on Jun 1, 2026, with pricing that matches OpenAI first-party rates, usage counting toward AWS commitments, access through the Responses API, and US East (N. Virginia) added Jun 11. Sources: [AWS What's New, Jun 1](https://aws.amazon.com/about-aws/whats-new/2026/06/amazon-bedrock-openai-models-codex-generally-available/), [AWS What's New, Jun 11](https://aws.amazon.com/about-aws/whats-new/2026/06/openai-gpt-us-east-virginia-amazon/). Added an update note; updated the announcement list, the provider table, the cost comparisons (removed the "Bedrock markup" claim), the Codex advice, the FAQ and the closing section. Managed Agents status wasn't verified, so it now reads "announced as a limited preview, check the console". `updated` → 2026-12-01; URL, H1 and `date` unchanged.
- metaTitle: "OpenAI on AWS Bedrock: AI SaaS Provider Guide" → "OpenAI on AWS Bedrock: GPT-5.5, GPT-5.4 and Codex" (49)
- description: "OpenAI ended Microsoft exclusivity. GPT-5.5 and Codex are now on AWS Bedrock alongside Claude. What changed, when Bedrock makes sense, and what to ignore." → "GPT-5.5, GPT-5.4 and Codex are generally available on Amazon Bedrock at OpenAI list prices. When Bedrock beats the direct API or a gateway." (139)
- Compliance fixes for validate:blog: added `author`, cut tags to 6 (dropped "Infrastructure"), copied the cover to `/images/blog/openai-aws-bedrock-ai-saas-provider-shift.png` and pointed the hero and `shareImage` at it (the old `OpenAI on AWS Bedrock.png` is still on disk), moved the lucide import below the hero image, added `## Related Reading` and `## Next Step`.

**2. /blog/regional-ai-inference-data-residency-saas: low CTR, meta only** (111 impr. / pos. 10.4 / 0 clicks). Queries are long questions: "how do we validate that a vendor's ai inference layer respects regional data boundaries…", "which ai gateways can route requests to in-region models…", "which ai inference hosting providers support … regional data residency".
- metaTitle: "Regional AI Inference: SaaS Data Residency Guide" → "Regional AI Inference: How to Verify Data Residency" (51)
- description: "A practical audit for regional AI inference: processing, storage, retention, failover, logs and the controls SaaS teams need before making residency claims." → "How to verify that AI inference stays in-region: gateway routing, response checks, logs, retention and failover tests to run before promising residency." (152). The body covers every term: gateway routing, the "Verify the Response" section, retention/logging, fail-closed behavior and the test sections.
- Structure fix for validate:blog: added `## Related Reading` and moved the closing CTA under `## Next Step`. No content change, so `updated` and `date` are unchanged.

### Last month's pages (Oct 19–Nov 16 → Nov 2–29). Changes NOT deployed, so this is a baseline, not a result.

| Page | Before (clicks / impr. / CTR / pos.) | Now | Note |
| --- | --- | --- | --- |
| chrome-unload-event-migration | 4 / 675 / 0.6% / 7.4 | 7 / 1,181 / 0.6% / 10.8 | old meta still live |
| vercel-deployment-retention-rollback-plan | 4 / 503 / 0.8% / 8.1 | 5 / 704 / 0.7% / 10.1 | old meta still live |
| github-actions-execution-policies-saas | 4 / 402 / 1.0% / 9.4 | 3 / 509 / 0.6% / 13.8 | old meta still live |
| nodejs-26-saas-production-upgrade | 2 / 361 / 0.6% / 7.4 | 2 / 2,277 / 0.1% / 16.8 | impressions up 6x, position slipping |
| react-19-3-saas-upgrade-guide | 3 / 223 / 1.3% / 7.7 | 1 / 191 / 0.5% / 16.4 | old meta still live |
| github-app-token-format-migration | 0 / 200 / 0% / 6.7 | 0 / 288 / 0% / 11.5 | old meta still live |
| vercel-websockets-realtime-saas | 0 / 116 / 0% / 8.3 | 0 / 135 / 0% / 20.3 | old meta still live |
| npm-release-control-oidc-dist-tags | 0 / 112 / 0% / 8.3 | 0 / 286 / 0% / 27.6 | old meta still live |
| /tools/saas-mvp-cost-calculator | 0 / 87 / 0% / 44.9 | 0 / 181 / 0% / 48.3 | old meta still live |

### Validation

- `npm run validate:blog` passed for both changed posts (Bedrock: 2,771 words, 4 internal blog links; regional: 2,132 words, 3 internal blog links).
- `npx next build` (runs the build without the `postbuild` IndexNow ping): passed.
- `npm run lint`: fails with 776 errors and 7,803 warnings that were already in `src/` (for example `src/hooks/use-outside-click.tsx`, `src/features/visitor-guide/helper-store.ts`). None are in files this run changed; this run touched no TS.
- Nothing committed, pushed or deployed.

Check on Jan 1: deploy status of both runs; then CTR for the 11 pages above. github-actions-ubuntu-latest-26-04-migration becomes eligible after ~Dec 12 and is the biggest opportunity (1,907 impressions).

## 2027-01-01 (scheduled run)

Search Console, last 28 days (Dec 3 – Dec 30): **30 clicks, 12K impressions, 0.2% CTR, average position 15.3.** Previous run (Nov 2 – Nov 29): 61 clicks, 11.6K impressions, 0.5% CTR, position 14.2. Clicks halved on flat impressions. The ubuntu-latest guide accounts for 10 of the 31 lost clicks (19 → 9) as its migration window closed; chrome-unload lost 6 and vercel-deployment-retention 4. The daily chart shows impressions dropping sharply after the first days of December and staying lower.

### Top 40 pages (clicks / impressions / CTR / position)

| # | Page | Clicks | Impr. | CTR | Pos. |
| --- | --- | --- | --- | --- | --- |
| 1 | /blog/github-actions-ubuntu-latest-26-04-migration | 9 | 1,542 | 0.6% | 8.0 |
| 2 | /templates | 3 | 35 | 8.6% | 10.6 |
| 3 | / | 3 | 30 | 10% | 4.9 |
| 4 | /blog/polinrider-github-repo-poisoning-check | 2 | 42 | 4.8% | 12.7 |
| 5 | /blog/chrome-unload-event-migration | 1 | 1,178 | 0.1% | 17.5 |
| 6 | /blog/vercel-deployment-retention-rollback-plan | 1 | 836 | 0.1% | 12.3 |
| 7 | /blog/github-actions-execution-policies-saas | 1 | 394 | 0.3% | 16.0 |
| 8 | /blog/github-app-token-format-migration | 1 | 266 | 0.4% | 12.7 |
| 9 | /blog/node-tar-8-security-advisories-december-2026 | 1 | 207 | 0.5% | 5.6 |
| 10 | /blog/better-auth-november-2026-security-release | 1 | 165 | 0.6% | 16.6 |
| 11 | /blog/nextjs-turbopack-build-cache-ci-guide | 1 | 145 | 0.7% | 9.2 |
| 12 | /blog/mongoose-sanitizefilter-security-advisories-november-2026 | 1 | 133 | 0.8% | 9.8 |
| 13 | /blog/gpt-6-sol-luna-saas-model-routing | 1 | 116 | 0.9% | 7.2 |
| 14 | /blog/pnpm-12-global-virtual-store-advisory | 1 | 95 | 1.1% | 8.5 |
| 15 | /labs/traps/url-shortener-core-design | 1 | 54 | 1.9% | 16.7 |
| 16 | /blog/openai-decisions-api-saas-routing | 1 | 13 | 7.7% | 6.8 |
| 17 | demo.somanathkhadanga.com/ | 1 | 5 | 20% | 4.6 |
| 18 | /blog/nodejs-26-saas-production-upgrade | 0 | 1,732 | 0% | 21.1 |
| 19 | /blog/cloudflare-workers-ai-model-retirement-november-2026 | 0 | 396 | 0% | 7.3 |
| 20 | /blog/nodejs-november-2026-security-release-http2-tls | 0 | 381 | 0% | 26.6 |
| 21 | /blog/npm-release-control-oidc-dist-tags | 0 | 338 | 0% | 25.1 |
| 22 | /blog/openai-gpt-5-o3-retirement-migration | 0 | 300 | 0% | 8.1 |
| 23 | /blog/claude-sonnet-4-5-retirement-migration | 0 | 270 | 0% | 7.4 |
| 24 | /blog/double-booked-seat-booking-race-condition | 0 | 223 | 0% | 10.2 |
| 25 | /blog/saas-background-jobs-queue-cron-workflow | 0 | 213 | 0% | 17.9 |
| 26 | /blog/openai-aws-bedrock-ai-saas-provider-shift | 0 | 191 | 0% | 9.1 |
| 27 | /blog/prisma-accelerate-retirement-migration | 0 | 191 | 0% | 12.7 |
| 28 | /blog/ai-saas-fraud-abuse-controls | 0 | 189 | 0% | 16.7 |
| 29 | /blog/vercel-websockets-realtime-saas | 0 | 184 | 0% | 19.0 |
| 30 | /blog/react-19-3-saas-upgrade-guide | 0 | 173 | 0% | 16.8 |
| 31 | /tools/saas-mvp-cost-calculator | 0 | 126 | 0% | 36.1 |
| 32 | /blog/regional-ai-inference-data-residency-saas | 0 | 104 | 0% | 12.8 |
| 33 | /services/nextjs-development | 0 | 100 | 0% | 44.7 |
| 34 | /blog/production-ready-saas-mvp | 0 | 93 | 0% | 17.2 |
| 35 | /blog/nextjs-avif-windows-rce-exposure-audit | 0 | 89 | 0% | 15.4 |
| 36 | /blog/kubernetes-node-swap-saas-production | 0 | 83 | 0% | 16.5 |
| 37 | /blog/freelancer-vs-agency-saas-development | 0 | 76 | 0% | 15.9 |
| 38 | /blog/what-to-audit-in-a-vibe-coded-mvp-before-real-users-see-it | 0 | 73 | 0% | 18.8 |
| 39 | /blog/openai-gpt-4o-gpt-4-1-shutdown-january-2027 | 0 | 71 | 0% | 7.7 |
| 40 | /labs/traps/payments-double-charge | 0 | 57 | 0% | 11.3 |

Top queries: ubuntu-latest github actions (58 impr., pos. 9.7), vercel rollback (52, 30.3), github actions ubuntu-latest (48, 10.9), saas mvp cost calculator (47, 27.1), ghsa-288g-9q44-phgg (39, 8.1), npm tar (35, 6.3), node 26 lts (35, 23.7). All had 0 clicks.

### Candidate screen

- Fit the low-CTR rule and changed: ubuntu-latest, cloudflare-workers-ai, turbopack-build-cache, gpt-6-sol-luna. All four also had outdated facts.
- Changed for version drift only: nodejs-26 (pos. 21.1), prisma-accelerate (pos. 12.7).
- Fit the numbers, skipped: double-booked-seat (223 / 10.2; only one query shown, so a rewrite would be guesswork, and the six-page cap was used); changed or published since Dec 2: openai-gpt-5-o3, openai-aws-bedrock, claude-sonnet-4-5, node-tar-8, mongoose, pnpm-12.

### Results of earlier changes

The Nov 17 commit `62d1b2a` is in the history of origin/main, so the Dec 1 note that those nine changes were never committed was wrong. This is a real "after" reading for them. Bedrock and regional-ai went live on Dec 2.

| Page | Nov 2–29 (clicks / impr. / CTR / pos.) | Dec 3–30 |
| --- | --- | --- |
| chrome-unload-event-migration | 7 / 1,181 / 0.6% / 10.8 | 1 / 1,178 / 0.1% / 17.5 |
| vercel-deployment-retention-rollback-plan | 5 / 704 / 0.7% / 10.1 | 1 / 836 / 0.1% / 12.3 |
| github-actions-execution-policies-saas | 3 / 509 / 0.6% / 13.8 | 1 / 394 / 0.3% / 16.0 |
| nodejs-26-saas-production-upgrade | 2 / 2,277 / 0.1% / 16.8 | 0 / 1,732 / 0% / 21.1 |
| react-19-3-saas-upgrade-guide | 1 / 191 / 0.5% / 16.4 | 0 / 173 / 0% / 16.8 |
| github-app-token-format-migration | 0 / 288 / 0% / 11.5 | 1 / 266 / 0.4% / 12.7 |
| vercel-websockets-realtime-saas | 0 / 135 / 0% / 20.3 | 0 / 184 / 0% / 19.0 |
| npm-release-control-oidc-dist-tags | 0 / 286 / 0% / 27.6 | 0 / 338 / 0% / 25.1 |
| /tools/saas-mvp-cost-calculator | 0 / 181 / 0% / 48.3 | 0 / 126 / 0% / 36.1 |
| openai-aws-bedrock-ai-saas-provider-shift | 0 / 284 / 0% / 7.3 | 0 / 191 / 0% / 9.1 |
| regional-ai-inference-data-residency-saas | 0 / 111 / 0% / 10.4 | 0 / 104 / 0% / 12.8 |

The title and description rewrites have not raised CTR. Most of these pages also lost position, which would lower CTR anyway, so the data cannot separate the two effects. Ranking looks like the bigger problem than the snippet.

### Changes

**1. /blog/nodejs-26-saas-production-upgrade: version drift (0 / 1,732 / 0% / 21.1).** Queries: node 26 lts; latest lts version of node.js december 2026; node.js 26 breaking changes from node 24.
- The post named 26.13.1 as the minimum safe version. 26.15.1 (Dec 17) fixes the critical JSON.parse() bug CVE-2026-143945 that affects earlier 26.x. Updated the patch section, support table, FAQ and checklist. Sources: nodejs.org advisories and release index, nodejs/Release schedule.
- metaTitle: unchanged, "Node.js 26 Breaking Changes and LTS Upgrade Plan"
- description: "Node.js 26 is LTS. Breaking changes from Node 24 (native addons, libatomic, stream internals), the patch to deploy, and a tested upgrade and rollback plan." → "Node.js 26 is LTS, and 26.15.1 is the minimum safe version. Breaking changes from Node 24, a step-by-step upgrade plan, tests and rollback." (139)
- `updated` → 2027-01-01; URL and `date` unchanged. validate:blog passed.

**2. /blog/github-actions-ubuntu-latest-26-04-migration: low CTR and version drift (9 / 1,542 / 0.6% / 8.0).** Queries: ubuntu-latest github actions; github actions ubuntu-latest; github ubuntu 26.04.
- The migration is complete; the post still described it as upcoming. Refreshed the version table and tool cache (Node.js 26 is now cached, with an old version on the 24.04 image). Sources: actions/runner-images README, issue 14748 and both image lists.
- metaTitle: "GitHub Actions ubuntu-latest to Ubuntu 26.04: Fix Guide" → "GitHub Actions ubuntu-latest Is Now Ubuntu 26.04: Fixes" (55)
- description: "GitHub Actions is moving ubuntu-latest to Ubuntu 26.04 by November 19, 2026. See which default tools changed or were removed, and how to test, pin and fix CI." → "ubuntu-latest in GitHub Actions now runs Ubuntu 26.04. See which tool versions changed, what was removed, and how to fix CI or pin ubuntu-24.04." (144)
- `updated` → 2027-01-01; URL and `date` unchanged. validate:blog passed.

**3. /blog/cloudflare-workers-ai-model-retirement-november-2026: low CTR and version drift (0 / 396 / 0% / 7.3).** Queries: none shown by Search Console.
- The cutoff has passed, embeddinggemma-2 shipped on Nov 12, and the recommended DeepSeek model is now the 1214 version. H1 changed from "Retires" to "Retired". Source: Cloudflare changelog and model page.
- metaTitle: "Workers AI Model Retirement Nov 20: What to Change" → "Workers AI Model Deprecation: Fix 410 Error 5028" (48)
- description: "Cloudflare retires 24 Workers AI models on Nov 20, 2026, and calls then fail with HTTP 410. Find affected calls, pick replacements and verify before the cutoff." → "Cloudflare Workers AI retired 24 models on November 20, 2026. Calls to them fail with HTTP 410 and error 5028. See the full list and each replacement." (150)
- `updated` → 2027-01-01; URL and `date` unchanged. validate:blog passed.

**4. /blog/nextjs-turbopack-build-cache-ci-guide: low CTR and version drift (1 / 145 / 0.7% / 9.2).** Queries: none shown by Search Console.
- The post said the build cache is opt-in; the Next.js docs list it as on by default since 16.3.0, with cleanup on by default since 16.5. Added Related Reading. Source: Next.js config reference and 16.3 Turbopack post.
- metaTitle: "Next.js Turbopack Build Cache: A Practical CI Guide" → "Next.js Turbopack Build Cache in CI: Setup and Cache Keys" (57)
- description: "Use Next.js 16.3's Turbopack build cache safely in CI: choose cache keys, measure warm builds, prevent stale outputs, and keep a clean-build escape hatch." → "The Turbopack build cache is on by default since Next.js 16.3, but CI must persist .next/cache. Set it up, pick safe cache keys, measure it, or opt out." (152)
- `updated` → 2027-01-01; URL and `date` unchanged. validate:blog passed.

**5. /blog/gpt-6-sol-luna-saas-model-routing: low CTR and version drift (1 / 116 / 0.9% / 7.2).** Queries: luna route (1 impression).
- Current models are GPT-6.2 Sol, GPT-6.3 Astra, GPT-6.1 Terra and GPT-6 Luna. Updated IDs, prices, reasoning settings and tool-calling limits. Added Related Reading, Next Step and the relatedService link. Source: OpenAI changelog, pricing and model pages.
- metaTitle: "GPT-6 Sol and Luna: A SaaS Model Routing Guide" → "GPT-6 Luna vs Sol vs Astra: SaaS Model Routing Guide" (52)
- description: "A practical model-routing plan for SaaS teams adopting GPT-6 Sol and Luna: classify tasks, measure quality, control cost, and roll out safely." → "Which GPT-6 model fits which SaaS task: Luna for bounded work, Sol for judgment, Astra for the hardest cases. Current prices, evals and safe rollout." (149)
- `updated` → 2027-01-01; URL and `date` unchanged. validate:blog passed.
