# Tech Guide Progress (tech-guide-weekly)

Weekly practical upgrade / migration / fix guide. Not a published post. `draft-ready` means the draft and all checks are done and it is waiting for approval; it does not mean published.

| Run date (Asia/Kolkata) | Topic | Slug | Trigger + primary sources | Status | Validation | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-01 | Node.js 26 is now LTS: SaaS production upgrade plan (**refresh**) | `nodejs-26-saas-production-upgrade` | Node.js 26 promoted to Active LTS on 2026-10-28 (26.13.0 "Lithium"); Oct 21 security release. Sources: [v26.13.0 notes](https://nodejs.org/en/blog/release/v26.13.0), [Release schedule](https://github.com/nodejs/Release), [v26.0.0 notes](https://nodejs.org/en/blog/release/v26.0.0), [Oct 2026 security releases](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases), [deprecations](https://nodejs.org/api/deprecations.html) | draft-ready | validate:blog passed (2,166 prose words, 5 internal links, metaTitle 46, description 136, 3 FAQ); lint: 0 issues in content/blog (776 pre-existing errors elsewhere in src, untouched); `npx next build` passed (postbuild IndexNow hook skipped), page prerendered | Refresh in place: URL and original date 2026-07-27 kept, `updated` 2026-11-01. Existing cover reused (no new cover generated, to keep the URL's image and avoid --force). See notes below. |
| 2026-11-04 | Prisma Accelerate retires December 1: SaaS migration guide | `prisma-accelerate-retirement-migration` | Accelerate retirement on 2026-12-01; Prisma ORM 6 security patches end 2026-11-19; `prisma@latest` is the ORM 8 RC. Sources: [Prisma changelog 2026-10-02](https://www.prisma.io/changelog/2026-10-02), [Connect without Accelerate](https://www.prisma.io/docs/postgres/database/switch-from-accelerate), [Keep your existing database](https://www.prisma.io/docs/accelerate/keep-your-database), [Connection pooling](https://www.prisma.io/docs/postgres/database/connection-pooling), [Release status](https://www.prisma.io/docs/orm/release-status), npm dist-tags | draft-ready | validate:blog passed (1,975 prose words, 3 internal blog links, metaTitle 57, description 159, 3 FAQ); lint: 0 errors from this post (776 pre-existing errors elsewhere, untouched); `npx next build` passed (postbuild IndexNow hook skipped), page prerendered (build ran before three small wording edits; validate:blog re-run after them) | New post, diagram cover. Local and uncommitted. See notes below. |
| 2026-11-11 | `ubuntu-latest` moves to Ubuntu 26.04 in GitHub Actions: migration guide | `github-actions-ubuntu-latest-26-04-migration` | `ubuntu-latest` label migrates from Ubuntu 24.04 to 26.04 between 2026-10-19 and 2026-11-19 (26.04 images GA 2026-09-17). Sources: [GitHub changelog 2026-09-17](https://github.blog/changelog/2026-09-17-ubuntu-26-generally-available-and-latest-migration/), [runner-images #14748](https://github.com/actions/runner-images/issues/14748), [#14747](https://github.com/actions/runner-images/issues/14747), [Ubuntu 24.04 software list](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md), [Ubuntu 26.04 software list](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md), [Ubuntu 22.04 deprecation #14254](https://github.com/actions/runner-images/issues/14254), [runner-images README policy](https://github.com/actions/runner-images) | draft-ready | validate:blog passed (2,034 prose words, 3 internal blog links, metaTitle 55, description 158, 3 FAQ); lint: 776 errors, same pre-existing count, none from this post; `npx next build` passed (postbuild IndexNow hook skipped), page prerendered | New post, diagram cover. Local and uncommitted. See notes below. |
| 2026-11-18 | Claude Sonnet 4.5 retires November 30: SaaS migration guide | `claude-sonnet-4-5-retirement-migration` | `claude-sonnet-4-5-20250929` deprecated 2026-09-30, retired 2026-11-30 on Anthropic-operated platforms; replacement `claude-sonnet-5-5`. Sources: [Anthropic model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations), [Sonnet 5.5 migration guide](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide), [API parameter deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations#api-parameter-deprecations), [API version 2026-10-21 migration](https://platform.claude.com/docs/en/api/migration-2026-10-21) (read, not linked), [Bedrock model lifecycle](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html) | published | validate:blog passed (2,198 prose words, 4 internal blog links, metaTitle 56, description 146, 3 FAQ); lint: 776 errors, same pre-existing count, none from this post; `npx next build` passed (postbuild IndexNow hook skipped), page prerendered (build ran before a ~100-word trim; validate:blog re-run after it) | New post, diagram cover. Local and uncommitted. See notes below. |
| 2026-11-25 | PostgreSQL 19 is out: SaaS upgrade guide (**refresh**) | `postgresql-19-saas-upgrade-rehearsal` | PostgreSQL 19.0 released 2026-11-19; PostgreSQL 14 support ended 2026-11-12. Sources: [release announcement](https://www.postgresql.org/about/news/postgresql-19-released-3449/), [19 release notes](https://www.postgresql.org/docs/19/release-19.html), [versioning](https://www.postgresql.org/support/versioning/), [pg_upgrade](https://www.postgresql.org/docs/19/pgupgrade.html), [upgrading](https://www.postgresql.org/docs/19/upgrading.html), [logical replication restrictions](https://www.postgresql.org/docs/19/logical-replication-restrictions.html), [18 release notes](https://www.postgresql.org/docs/18/release-18.html), [18.6 notes](https://www.postgresql.org/docs/release/18.6/) and [btree_gist](https://www.postgresql.org/docs/19/btree-gist.html) (read, not linked), [RDS preview](https://aws.amazon.com/about-aws/whats-new/2026/11/postgresql-19-amazon-rds-database-preview-environment/), [Azure versions](https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-supported-versions), [Neon compatibility](https://neon.com/docs/reference/compatibility) | published | validate:blog passed (2,173 prose words, 6 internal blog links, metaTitle 46, description 153, 3 FAQ); lint: 776 errors, same pre-existing count, none from this post; `npx next build` passed (postbuild IndexNow hook skipped), page prerendered (one sentence reworded after the build; validate:blog re-run) | Refresh in place: URL and original date 2026-09-11 kept, `updated` 2026-11-25, existing cover reused. Published to the Studio site 2026-11-28 (commit 786b401, HTTP 200). See notes below. |
| 2026-12-02 | OpenAI shuts down GPT-5 and o3 on December 11: SaaS migration guide | `openai-gpt-5-o3-retirement-migration` | `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3`, `o3-pro` (and dated snapshots) shut down 2026-12-11 (notice 2026-06-11). Replacements `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna`, Sol `reasoning.mode: pro`. Sources: [OpenAI deprecations](https://developers.openai.com/api/docs/deprecations), [GPT-6.2 migration quickstart](https://developers.openai.com/api/docs/guides/latest-model), [reasoning guide](https://developers.openai.com/api/docs/guides/reasoning), [flex processing](https://developers.openai.com/api/docs/guides/flex-processing), [prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), [List models](https://developers.openai.com/api/reference/resources/models/methods/list), model pages for gpt-5 / gpt-5-mini / gpt-5-nano / gpt-5-pro / o3 / o3-pro / gpt-6.2-sol / gpt-6.1-terra / gpt-6-luna (read, not linked) | published | validate:blog passed (2,200 prose words after a trim, 5 internal blog links, metaTitle 56, description 151, 3 FAQ); lint: 776 errors, same pre-existing count, none from this post (the MDX file itself: 0 errors, 1 warning); `npx next build` passed (postbuild IndexNow hook skipped), page prerendered (build ran before a ~65-word trim; validate:blog re-run after it) | New post, diagram cover. Local and uncommitted. See notes below. |
| 2026-12-11 | Next.js 16.5 upgrade guide: what changes, what to test, how to roll back | `nextjs-16-5-upgrade-guide` | Next.js 16.5.0 released 2026-12-02, 16.5.1 on 2026-12-10; Dec 15 security release announced for the 16.5.x line. Sources: [16.5 release post](https://nextjs.org/blog/next-16-5), [Version 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16), [turbopackGc](https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackGc), [use cache: remote](https://nextjs.org/docs/app/api-reference/directives/use-cache-remote), [agent upgrade](https://nextjs.org/docs/app/guides/upgrading/agent-upgrade), [v16.5.1 release](https://github.com/vercel/next.js/releases/tag/v16.5.1), [Dec 15 notice](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026) | draft-ready | validate:blog passed (2,172 prose words, 5 internal blog links, metaTitle 51, description 154, 3 FAQ); lint: 776 errors, same pre-existing count, none in the post; `npx next build` passed (run directly, so the postbuild IndexNow hook didn't run), page prerendered | New post. Cover generated (diagram). Links to the uncommitted `nextjs-december-2026-security-release-16-5` draft; see notes. |
| 2026-12-16 | TypeScript 7 upgrade guide: fix your tsconfig, keep ESLint working, check Next.js | `typescript-7-upgrade-guide` | TypeScript 7.1 RC released 2026-12-04 (stable expected within about two weeks); 7.0 is npm `latest`. Sources: [7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/), [7.1 RC](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/), [6.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/), [Next.js TypeScript docs](https://nextjs.org/docs/app/api-reference/config/typescript), [Next.js 16.3](https://nextjs.org/blog/next-16-3), [typescript-eslint #10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940) | draft-ready | `validate:blog` passed (1,967 prose words, 3 internal links, metaTitle 53, description 153, 3 FAQ). Lint and build: see notes | New post. Related service `/services/production-readiness-upgrade`. Auto-publish per doc/PUBLISHING.md |
| 2026-12-23 | Stripe Endive upgrade guide: `payment_method_types` now returns a 400 | `stripe-endive-upgrade-guide` | API version `2026-12-16.endive` and stripe-node 23.4.0 (2026-12-17); breaking changes start at `2026-09-30.endive`. Sources: [Endive changelog](https://docs.stripe.com/changelog/endive), [PaymentIntent/SetupIntent removal](https://docs.stripe.com/changelog/endive/2026-09-30/removes-the-payment-method-types-parameter-from-payment-intents-and-setup-intents), [Checkout removal](https://docs.stripe.com/changelog/endive/2026-09-30/remove-payment-method-types-checkout-sessions), [dynamic payment methods](https://docs.stripe.com/payments/payment-methods/dynamic-payment-methods), [stripe-node 23 migration guide](https://github.com/stripe/stripe-node/wiki/Migration-guide-for-v23), [Stripe.js versioning](https://docs.stripe.com/sdks/stripejs-versioning), [webhook versioning](https://docs.stripe.com/webhooks/versioning) | draft-ready | `validate:blog` passed; lint: 0 issues in content/blog; build: runs in the publish guard. See notes | New post, first Stripe guide. Related service `/services/production-readiness-upgrade`. Auto-publish per doc/PUBLISHING.md |
| 2026-12-30 | Prisma 8 upgrade guide: pin version 7 first, then move one route at a time | `prisma-8-upgrade-guide` | Prisma ORM 8.0 stable for PostgreSQL (8.0.1, 2026-12-22); npm `prisma@latest` is 8.0.1 while `@prisma/client@latest` is 7.10.1. Sources: [release status](https://www.prisma.io/docs/orm/release-status), [route-by-route guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/postgresql-incremental), [Coming from Prisma ORM 7](https://www.prisma.io/docs/orm/coming-from-prisma-orm-7), [supported versions](https://www.prisma.io/docs/orm/supported-versions); read, not linked: [v8.0.1 notes](https://github.com/prisma/prisma/releases/tag/v8.0.1), [changelog 2026-12-25](https://www.prisma.io/changelog/2026-12-25), [one-pass guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/postgresql), [optional filters](https://www.prisma.io/docs/orm/fundamentals/optional-filters), [versioning policy](https://www.prisma.io/docs/versioning-and-support) | draft-ready | `validate:blog` passed; lint: 63 errors and 36 warnings in existing code, no code changed; build: runs in the publish guard. See notes | New post, diagram cover. Related service `/services/production-readiness-upgrade`. Auto-publish per doc/PUBLISHING.md |

## 2026-11-01 notes

**Why a refresh, not a new post.** The existing post's whole question was "Test now or wait for LTS?" and LTS arrived on Oct 28. Search Console already sends Node.js 26 upgrade traffic to this URL, so a new post would compete with it.

**What changed in the post.** New title ("Node.js 26 Is Now LTS: A SaaS Production Upgrade Plan"), metaTitle, description, primaryKeyword (`Node.js 26 LTS upgrade`); added support table (26 Active LTS to 2029-04-30, 24 Maintenance since 2026-10-20 to 2028-04-30, 22 EOL 2027-04-30), the Node 27 annual schedule change, libatomic warning, NODE_MODULE_VERSION 147, minimum safe patch 26.12.1 (Oct 21 security fixes), "what commonly breaks", rollback plan, FAQ (frontmatter + visible), Related Reading and Next Step. Trimmed the July-specific recommendation.

**Candidates considered and rejected this week.**
- Next.js 15 leaving maintenance LTS (reported 2026-10-21) + Next.js 16.4.1/15.5.28 security release (reported 2026-10-14): strong candidate, but only verified through secondary sites so far (CVE IDs not checked on nextjs.org / GitHub advisories). **Good pick for next week** after verifying on nextjs.org and the GitHub security advisories; different product from this week.
- Prisma 8: only a single community post claims an October GA; not verified from Prisma's changelog. Rejected.
- TypeScript 7.0: GA was July 8, 2026, outside the 30-day window. Rejected.

**Draft dev.to / Hashnode intro (not posted).**
Node.js 26 became Active LTS on October 28, 2026, so the "wait for LTS" advice no longer applies. This guide covers what actually changed (native addon rebuilds, libatomic on Linux, removed stream internals, Undici 8), which patch to deploy after the October 21 security release, and a step-by-step upgrade, test and rollback plan for production SaaS apps.

**Draft X thread outline (not posted).**
1. Node.js 26 is now LTS (26.13.0 "Lithium", Oct 28) and supported to April 2029. Node 24 moved to maintenance; Node 22 reaches end of life April 30, 2027.
2. The LTS release itself changes nothing but metadata. The breaking changes came in 26.0.0: NODE_MODULE_VERSION 147 (rebuild native addons), removed `writeHeader()` and `_stream_*` internals, runtime-deprecated `module.register()`.
3. Easy-to-miss one: official Linux binaries are linked against libatomic since Node 25. Slim images can build fine and fail at start-up.
4. Deploy 26.12.1 or newer: the Oct 21 security release fixed ten CVEs, four high (including the Brotli decoder and TLS IP checks).
5. Plan: inventory every place Node runs, baseline metrics, CI matrix 24+26, update all version sources together, canary, keep the last 24 image for rollback. Full guide: <canonical URL>

## 2026-11-04 notes

**Topic choice.** Prisma had no existing post, and the last guide was a Node.js refresh, so product and type both rotate. It is a dated forced migration, not a security advisory.

**Rejected this week.**
- Next.js Nov 3 security release (16.4.5, 15.5.29): seven advisories, a third security item in the same week as Better Auth and the GitHub Actions update. Primary sources also disagree on one severity (see NEWS_CHECK_LOG).
- PostgreSQL 19: GA is planned for Nov 19, so it is not out yet. Refresh `postgresql-19-saas-upgrade-rehearsal` after GA. Strong candidate for a later slot.
- Claude Sonnet 4.5 retirement Nov 30 (primary source: Anthropic deprecations page): a credible next candidate. OpenAI Nov 30 and Dec 11 dates were still aggregator-only here, so unverified.
- Stripe `2026-09-30.endive`: breaking items are narrow (SEPA, BLIK, PayTo) and only bite on an explicit version upgrade.
- TypeScript 7: July release, outside the window, and only secondary sources were found.
- pnpm 11: April release, outside the window.

**Recheck before publishing.**
- Prisma ORM 8 status. The release-status page still says RC and "expected in October 2026" (`prisma` 8.0.0-rc.30 on `latest`, npm checked 2026-11-04), while the docs banner says "Prisma ORM 8 is here". If GA ships, update "Pin your Prisma version first" and the third FAQ.
- The rollout table is labeled illustrative and its dates assume publication this week. Publishing later needs new dates.
- Prisma's pages do not say how requests fail after Dec 1. The post says so and tells readers to assume the URL stops working.
- "Static IP blocks the new route" and "old builds cannot roll back after Dec 1" are inferences from the docs, not Prisma statements.

**Draft dev.to / Hashnode intro (not posted).**
Prisma Accelerate retires on December 1, 2026, and only half of what it did has a replacement: connection pooling carries over, query caching does not. This guide shows how to identify your setup from the deployed URL, choose a replacement connection, sort your cached queries, test under real concurrency, and keep a rollback that still works after the cutoff.

**Draft X thread outline (not posted).**
1. Prisma Accelerate retires Dec 1, 2026, including hosted Accelerate connections to Prisma Postgres. Check your deployed DATABASE_URL: `prisma://` or `prisma+postgres://accelerate.prisma-data.net` means you are affected.
2. Only the connection has to change, and your data can stay put. Pooling carries over to Prisma Postgres, but query caching has no replacement from Prisma.
3. Pin first. `npm install prisma` now gives the ORM 8 CLI, which does not read schema.prisma. Lock to `^7`, use `npx prisma@7` in CI, and keep the ORM upgrade as separate work.
4. Sort every `cacheStrategy` query: drop it, fix the query, or cache it yourself. If you used `$accelerate.invalidate()`, your replacement cache needs invalidation too.
5. Load test, because one-user previews will not show connection exhaustion. After Dec 1, instant rollback to a pre-migration build restores a dead connection, so cut a new known-good deployment. Full guide: <canonical URL>

## 2026-11-11 notes

**Topic choice.** GitHub Actions has not had a tech-guide slot yet (Node.js, then Prisma), and this is a platform default change, not a security advisory or a product retirement. No existing post covers runner images; the three GitHub Actions posts are about execution policies, lockfiles and token formats.

**How the version table was made.** Both software lists were downloaded from the runner-images repository on 2026-11-11 (image versions 20261101.360 for 24.04 and 20261101.186 for 26.04) and compared line by line. Every version and every "no longer preinstalled" tool in the post comes from that comparison.

**Rejected this week.**
- Claude Sonnet 4.5 retirement on Nov 30 (Anthropic deprecations page): valid, but it would be the third retirement-type item in a row after Prisma Accelerate (Nov 4) and Cloudflare Workers AI (Nov 8). **Good pick for next week** if it is still unwritten; the deadline is close.
- PostgreSQL 19: still not out. RC 1 was Oct 15, RC 2 is planned for Nov 12, GA for Nov 19. Refresh `postgresql-19-saas-upgrade-rehearsal` after GA.
- Next.js Nov 3 security release (16.4.5 / 15.5.29) and the Node.js Nov 11 security release: security items, and the daily check already tracks both.
- macOS 14 runner retirement (Nov 2): already past, and narrow for a web SaaS audience. Not mentioned in the post.

**Recheck before publishing.**
- Whether the rollout has finished. On Nov 11 the runner-images README still listed `ubuntu-latest` beside Ubuntu 24.04, and the post says so. After Nov 19, update that paragraph and the first FAQ answer.
- The Java default. The announcement issues (#14747, #14748) say Java 17 is the default on both images; the 26.04 software list marks Java 25. The post reports both and tells readers to run `java -version`.
- Patch versions in the table move with each weekly image.
- `ImageOS` / `ImageVersion` are used in a snippet and in the cache-key advice. They are long-standing runner variables, but the exact 26.04 value was not confirmed from a live run. The snippets were not run.
- The "what can break" list is inference from the version changes (labelled as such in the post), except the prebuilt-binaries item, which the announcement states.
- The setup action majors in the example (setup-node v7, setup-python v7, setup-java v6) were the latest releases on Nov 11.
- **Cover:** regenerated 2026-11-12 with `--force` after the first version showed Ubuntu-style logo marks. The current cover uses generic icons (gear, server, checklist, server with an up arrow), no brand marks, and all text is spelled correctly. Two API calls in total.
- The 22.04 brownout dates in issue #14254 have no year; the post gives them next to the April 17, 2027 end date.

**Draft dev.to / Hashnode intro (not posted).**
GitHub Actions is moving `ubuntu-latest` from Ubuntu 24.04 to 26.04, with the rollout due to finish on November 19, 2026. The default Node.js, Python, Java, Docker Compose, Helm and PostgreSQL versions all change, and tools such as Miniconda, Pulumi and Java 8 are no longer preinstalled. This guide shows how to find the workflows that depend on those defaults, test on both images, pin versions, and roll back.

**Draft X thread outline (not posted).**
1. `ubuntu-latest` in GitHub Actions is moving from Ubuntu 24.04 to 26.04, gradually, between Oct 19 and Nov 19, 2026. Until it finishes, the same workflow can land on either image.
2. Defaults that change on the runner: Node.js 22 to 24, npm 10 to 11, Python 3.12 to 3.14, Java 17 to 25, Helm 3 to 4, CMake 3 to 4, Docker Compose 2 to 5, PostgreSQL 16 to 18.
3. No longer preinstalled: Java 8, Miniconda, Julia, Pulumi, Fastlane, Lerna, Parcel, Newman, Mercurial.
4. The tool cache is the same on both images, so workflows that use setup-node, setup-python or setup-java get the same runtime. Only jobs that use whatever is on the PATH see a change.
5. Fix: grep for `ubuntu-latest`, run a matrix of `ubuntu-24.04` and `ubuntu-26.04`, declare tool versions, add the image to cache keys. Rollback is `runs-on: ubuntu-24.04`. Full guide: <canonical URL>

## 2026-11-18 notes

**Topic choice.** Recommended as next week's pick in both the Nov 4 and Nov 11 notes, and the deadline is now 12 days away. It rotates the product (AI API after GitHub Actions) and the type (model retirement after a platform default change). No existing post covers Anthropic model migrations. The AI posts cover OpenAI, Cloudflare Workers AI and routing, and the guide links to them.

**Angle.** The retirement itself is one line. The value is that a plain model-ID swap to Sonnet 5.5 returns 400 errors for settings that were normal on 4.5: thinking budgets, temperature/top_p/top_k, prefill, forced `tool_choice`, `thinking: disabled`, and `output_format` without its beta header. Other changes break things silently: thinking on by default, about 30% more tokens, image tokens, text between tool calls moving into thinking blocks, and new refusal categories. Every one of these comes from the Sonnet 5.5 migration guide.

**Rejected this week.**
- PostgreSQL 19 GA: planned for Nov 19, not out on Nov 18. Refresh `postgresql-19-saas-upgrade-rehearsal` next week after GA. Strong candidate, and Postgres is a different product from this week's.
- Next.js "keeping Next.js patched" guide (from the Nov 17 Next.js security explainer, `next build` vulnerable-version warning from 16.4, `npx next@canary upgrade --agent`): plausible later slot. Weaker trigger, and the upgrade command is still canary.
- Claude Haiku 4.5: the deprecations page shows "Not sooner than October 15, 2026" and still Active, with no retirement date announced. Not mentioned in the post.
- Anthropic API version `2026-10-21` as its own guide: real and breaking, but older versions keep working, so there is no deadline yet. The post mentions it only where it affects sampling parameters.

**Recheck before publishing.**
- If publishing slips past ~Nov 25, the "less than two weeks" line and the rollout advice become tight. After Nov 30, the post needs reframing ("requests now fail").
- Bedrock/Vertex (Google managed) end dates for Sonnet 4.5 were not looked up. The post tells readers to check the platform model card. Sonnet 4.5 predates Bedrock's Sep 7, 2026 lifecycle policy, so its legacy-policy page applies.
- The TypeScript before/after snippet was not run. Field names (`output_config.effort`, `thinking.type: between_tools`, `strict: true`) are taken from the migration guide. `max_tokens: 1024` is labelled illustrative.
- "Sonnet 4.6 active, not sooner than Feb 17, 2027" is from the status table on Nov 18.
- Cover: generated once (diagram: "Claude Sonnet 4.5 retires Nov 30", nodes Find calls / Fix requests / Test outputs / Roll out). Text is spelled correctly, generic icons, no brand marks. One API call.

**Draft dev.to / Hashnode intro (not posted).**
Claude Sonnet 4.5 (`claude-sonnet-4-5-20250929`) is retired on November 30, 2026, and requests to it will fail. The recommended replacement, Claude Sonnet 5.5, rejects several settings that were normal on 4.5, including thinking budgets, temperature, prefill and forced tool use, and it thinks by default. This guide shows how to find every call, fix the request shape, re-budget tokens, test outputs and roll out before the cutoff.

**Draft X thread outline (not posted).**
1. Claude Sonnet 4.5 is retired Nov 30, 2026 on the Claude API and other Anthropic-operated platforms. Requests to `claude-sonnet-4-5-20250929` will fail. Replacement: `claude-sonnet-5-5`. Bedrock and Google-managed Vertex set their own dates.
2. A plain model-ID swap often fails. Sonnet 5.5 returns 400 for thinking budgets, temperature/top_p/top_k, assistant prefill, forced tool_choice (`any`/`tool`), and `thinking: disabled`.
3. Silent changes: thinking runs by default (so `content[0].text` can be the wrong block), about 30% more tokens for the same text, pricier images, and text between tool calls now arrives as thinking blocks.
4. Find usage first: Console usage export by API key and model, a grep for model IDs and settings, and any model names stored in tenant config or flags.
5. Plan: centralise the model ID, fix the request shape, set effort explicitly, evaluate outputs and cost, roll out per workload. After Nov 30, rolling back to 4.5 is not possible. Full guide: <canonical URL>

## 2026-11-25 notes

**Topic choice.** PostgreSQL 19 went GA on Nov 19 and the existing post still said "Beta 3, not ready for production", so this is a refresh, as the Nov 4, 11 and 18 notes planned. New product (Postgres) and new type (major-version upgrade) after last week's AI model retirement.

**Overrides the daily check's recommendation.** The Nov 23 and 24 news logs call the OpenAI Dec 11 removal (gpt-5, gpt-5-mini, gpt-5-nano, gpt-5-pro, o3, o3-pro) the strong pick for this slot. It would be the same type as last week (AI model retirement), which the rotation rule forbids. **Pick for Wed Dec 2**, nine days before the cutoff. If you want it sooner, ask for it as a live-session post. OpenAI's deprecations page was not read in this run; the dates come from those logs and a search result, and search results disagreed on replacement model names.

**Rejected this week.**
- OpenAI Dec 11 removal: rotation rule, see above.
- pnpm 12.23.0 / 11.29.0: already covered in the pnpm brief.
- Prisma 8: not checked again in this run; the Nov 24 log has it at rc.35.
- A broad search for other November breaking changes (Next.js, TypeScript, Stripe, Vercel, Chrome) returned nothing usable. Those changelogs were not read one by one.

**What changed in the post.** Rewritten from a Beta 3 rehearsal to a GA upgrade guide: new title, metaTitle, description, tags and FAQ; support table, provider status, blockers, quiet behavior changes, reindex cases, pre-flight SQL, upgrade-path table, rollback table by transfer mode. `primaryKeyword` unchanged.

**Two claims in the live post were wrong for the final release and are gone.** It listed "online checksum changes" as a PostgreSQL 19 feature (the 19 docs still describe enabling checksums as an initdb or offline operation), and it suggested sequence replication could help the upgrade (REFRESH SEQUENCES needs a publisher on 19 or later, so it does not help when the old server is the publisher). **The live page keeps both until this is deployed.**

**SQL check.** The post's SQL was run on a throwaway local PostgreSQL 17 cluster (deleted afterwards): the `btree_gist` query found both a plain index and one owned by an exclusion constraint, and the CONCURRENTLY swap worked. Nothing was run on PostgreSQL 19 itself. `pg_upgrade`, `vacuumdb` and `initdb` commands come from the docs and were not run.

**Inference, not stated by PostgreSQL.** The `256 -> 512` lock example (derived from "must now be doubled"); dashboards going silent after renames; exclusion constraints having to be recreated with `inet_ops`; reverse logical replication as a fallback; the "sensible next step" column (labelled as our recommendation). `datlocprovider` "from PostgreSQL 15" is general knowledge, not looked up in this run.

**Recheck before publishing.**
- Provider status (RDS preview, Azure preview in East Asia, Neon) was read on Nov 25 and will move. Cloud SQL's page listed nothing above 18 and Supabase's upgrade page did not mention 19, so the post leaves both out.
- Whether a 19.1 exists, and any reported 19.0 regressions (not searched).
- The related Postgres security brief (`postgresql-november-2026-security-release`) is still uncommitted, so this post does not link to it. If that brief ships first or together, link it from "Patch your current major first".
- Two posts still use the old title as link text and need a one-line edit: `prisma-accelerate-retirement-migration.mdx` line 206 (live) and `postgresql-november-2026-security-release.mdx` line 99 (uncommitted). Not changed in this run. The links themselves work.
- `src/content/assistant/blogs.json` still has the old title for this post (and for the Node.js 26 refresh). Not changed in this run; its generator was not found.
- Cover: kept (text "POSTGRES 19 REHEARSAL", Check / Load / Rollback). Still accurate. No API call.

**Draft dev.to / Hashnode intro (not posted).**
PostgreSQL 19 was released on November 19, 2026. Some schemas stop pg_upgrade outright, JIT and lock defaults changed, and the new sequence replication does not help you move from an older version. This guide gives SaaS teams pre-flight queries, an upgrade path by recovery model, a test plan and a rollback that still works after cutover.

**Draft X thread outline (not posted).**
1. PostgreSQL 19 is out (Nov 19, 2026). PostgreSQL 14 got its last release on Nov 12. If you are on 14, move to a supported version soon; it does not have to be 19.
2. pg_upgrade refuses clusters with btree_gist indexes on inet/cidr, because those indexes can miss rows. Check exclusion constraints too, not only plain indexes.
3. Quiet changes: JIT off by default, standard_conforming_strings always on, json_array() over no rows returns [] instead of NULL, explicit max_locks_per_transaction values need doubling.
4. Sequence replication does not help this upgrade. Refreshing sequences needs the publisher on 19+, and your old server is the publisher. Set the values yourself at cutover.
5. Rollback depends on mode: copy and clone keep the old cluster usable, link makes it unsafe once 19 starts, swap can during the upgrade. After writes open, going back loses them. Full guide: <canonical URL>

**Published 2026-11-28 (live session, after approval).** Before publishing, the versioning page was checked again: still 19.0, no 19.1. Local `main` had diverged from `origin/main` (ahead 4, behind 9). Three of the local commits were already on origin as rebased copies; the fourth, `eb9595f` (PaperChai links pointed at the Kritvani domains), is **local only and was not pushed**. To keep it out, the post was committed in a separate worktree on top of `origin/main` (786b401) and pushed. Local `main` was left as it was. Live URL returned 200 with the new title about 3 minutes after the push. Dev.to, Hashnode, Medium (a day later via Import), daily.dev and X not done.

## 2026-12-02 notes

**Topic choice.** The Nov 25 notes picked this for today, and the daily news log has flagged it since Nov 18. It rotates product (OpenAI after PostgreSQL) and type (model retirement after a major-version upgrade; the last retirement guide was Anthropic on Nov 18, two slots ago). No existing post covers the Dec 11 shutdown. `gpt-6-sol-luna-saas-model-routing` covers adopting GPT-6, not migrating off GPT-5/o3, so the new post links to it rather than refreshing it.

**Angle.** Changing only the model ID breaks or gets more expensive in ways the migration docs spell out: tool calling needs the Responses API on Sol and Terra (Luna only with effort `none` on Chat Completions); Sol rejects effort `none` and the guide says to replace `minimal` with `low`; sampling parameters rejected; pro models become `reasoning.mode: pro`; no Flex on Sol; top-level `instructions` billed uncached on 6.2; `prompt_cache_retention` replaced by `prompt_cache_options.ttl`; new cache-write charges; list prices (gpt-5-mini $0.25/$2 to Terra $1/$5).

**Rejected this week.**
- Next.js 16.5: still release candidate (16.5.0-rc.4 on npm, Dec 1). Good pick once stable, and Next.js is a different product from this week's.
- OpenAI Jan 14, 2027 GPT-4o / GPT-4.1 shutdowns and Jan 6 TTS / Jan 20 realtime/audio: mentioned in a "next on the list" section, not their own post. A later slot could cover the Jan 14 wave.
- Gemini 2.5 Pro/Flash redirect on Dec 1: already happened, and requests are rerouted rather than failing.
- React 19.3.1, TypeScript, Prisma: no new release that needs action found this run (npm dist-tags only; changelogs not read one by one).

**Judgment calls and inference (not stated by OpenAI).**
- "Expect calls to fail" after shutdown: OpenAI's wording is "no longer accepts requests through the standard API". The exact error code was not documented.
- Suggesting Luna as an alternative for `gpt-5-mini` workloads is our recommendation; the post says OpenAI recommends Terra.
- "Aim to finish by around Dec 8", "50 to 200 saved inputs" (labelled illustrative), the 60-day CI check, and the batch-near-cutoff warning are advice, not OpenAI statements.
- Whether the retiring models supported Flex was not checked. The post only says Flex is unavailable on Sol (from the Flex guide) and that Luna lists it.
- o3 pricing left out of the cost table: its model page shows two different price tables and it was unclear which applies. gpt-5-pro/o3-pro vs Sol pro mode cost not compared (pro mode is billed per token at Sol rates).
- Cloud-provider dates (Azure, Bedrock) not looked up; the post says it does not cover them.
- The TypeScript before/after snippet was not run. Field names come from OpenAI's migration and reasoning guides. The grep command was not run against a real project.

**Recheck before publishing.**
- Publishing after ~Dec 5 makes "nine days" and the Dec 8 target wrong; after Dec 11 the post needs reframing ("requests now fail").
- The deprecations table and replacement names, read Dec 2. Replacement names have changed before (older notices point at gpt-5.6-* models).
- Prices were read from model pages Dec 2.
- Cover: generated once (diagram: "GPT-5 and o3 shut down Dec 11", nodes Find calls / Fix requests / Test outputs / Roll out). Text spelled correctly, generic icons, no brand marks. One API call.

**Draft dev.to / Hashnode intro (not posted).**
OpenAI shuts down gpt-5, gpt-5-mini, gpt-5-nano, gpt-5-pro, o3 and o3-pro on December 11, 2026. Their replacements (GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna) need the Responses API for most tool calling, reject some old reasoning and sampling settings, and bill prompt caching differently. This guide shows how to find every call, fix the request shape, compare costs, test and roll out before the cutoff.

**Draft X thread outline (not posted).**
1. OpenAI shuts down gpt-5, gpt-5-mini, gpt-5-nano, gpt-5-pro, o3 and o3-pro on Dec 11, 2026, snapshots included. Replacements: gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna, and Sol with `reasoning.mode: pro` for the pro models.
2. A model-ID swap often isn't enough. Sol and Terra need the Responses API for tool calling. Luna does function calling on Chat Completions only with effort `none`.
3. Settings that change: Sol rejects effort `none` (use `low` instead of `minimal`), temperature/top_p are rejected, and Flex isn't available on Sol.
4. Cost: gpt-5-mini is $0.25/$2 per 1M tokens; Terra is $1/$5. New models also bill cache writes, and top-level `instructions` on 6.2 are billed uncached. Move them into a developer message.
5. Plan: usage by model, `shutdown_date` from /v1/models, grep, centralise the model ID, replay real inputs, roll out per workload by ~Dec 8. After Dec 11 there's nothing to roll back to. Full guide: <canonical URL>

**Published 2026-12-02 (live session, after approval).** The post and cover had already been committed and pushed by another session's batch commit `0cb8618` ("publish pending posts (Nov 17 - Dec 2 batch)"), byte-identical to this draft, so no new commit was made. Production deployment for 0cb8618 built in about 2 minutes; the live URL then returned 200 with the correct title, canonical and cover (the batch's other new posts, which returned 500 during the build, also return 200 now). Dev.to: https://dev.to/somnath_khadanga_2e5c2364/openai-shuts-down-gpt-5-and-o3-on-december-11-a-saas-migration-guide-1lk2 (canonical verified). Hashnode: https://buildsaas.hashnode.dev/openai-shuts-down-gpt-5-and-o3-on-december-11-a-saas-migration-guide (canonical verified). Medium due Dec 3 via Import. daily.dev and X not done.

## 2026-12-11 notes

Run date is Dec 11 (Friday). The Wednesday Dec 9 slot didn't run, and this run was started by hand ("Try again"). No catch-up post was made.

**Topic choice.** Next.js 16.5 went stable on Dec 2 (the Dec 2 notes rejected it while it was still an RC). It rotates both product (Next.js after OpenAI) and type (minor-version upgrade after two model retirements). It is also time-sensitive: the Dec 15 security release ships on the 16.5.x line. No existing post serves "how to upgrade to 16.5". `nextjs-december-2026-security-release-16-5` is a patch-day brief, `nextjs-turbopack-build-cache-ci-guide` covers the 16.3 CI cache, and `nextjs-16-app-router-caching-changes-saas` covers 16.0. So this is a new post that links to all three instead of refreshing one.

**Angle.** The release post has no breaking-changes section. The upgrade guide lists one removal (`experimental.lockDistDir`). The real risks are behavioural: `turbopackGc` is now on by default (three-day root TTL), and `'use cache: remote'` keys no longer include the build ID. That means a deploy is no longer an implicit cache flush, so the post focuses on auditing cached functions.

**Rejected this week.**
- Node.js Dec 9 security release: already covered by the Dec 10 news brief draft.
- OpenAI Jan 14, 2027 GPT-4o / GPT-4.1 shutdowns: AI API two weeks running, and a third retirement-type guide in a row.
- Stripe, TypeScript, Vercel, GitHub Actions: one broad search found no new action-required change. Changelogs weren't read one by one.

**Judgment calls (ours, not Next.js statements).**
- Pinning `next@16.5.1` with `eslint-config-next@16.5.1`. Matching eslint-config-next is our convention. `eslint-config-next@16.5.1` exists on npm, and `next` `latest` was checked on Dec 11.
- Invalidation advice for cached functions (`revalidateTag` in the release, or a version constant in the function) is our recommendation and is labelled so in the post.
- The prefetch-traffic warning, the tenant-identifier test, and "a `security` policy can be a reasonable default" are advice.
- The inventory `grep` and the commands weren't run against a real project.
- Benchmarks are quoted as Vercel's published figures (cold compile 183s to 44s, peak memory -38%, 6-27% across five other apps), with the machine described.
- "Partial Prefetching" appears in the post's intro but has no section of its own. It's left out of the guide.

**Recheck before publishing.**
- The post links to `/blog/nextjs-december-2026-security-release-16-5`, which is still **untracked/uncommitted**. Publish both together, or remove that link (intro sentence, "Who needs to pay attention" bullet, Related Reading).
- If this goes live after Dec 15, reframe the intro: the patch will be out, so name the patched 16.5.x version.
- Whether a 16.5.2 exists, and whether `next upgrade` is still canary-only.
- Cover: generated once (diagram: "Next.js 16.5 upgrade", Inventory / Upgrade / Audit cache / Test / Roll out). Text spelled correctly, generic icons, no brand marks. One API call.

**Draft dev.to / Hashnode intro (not posted).**
Next.js 16.5 shipped on December 2, and the December 15 security release lands on the 16.5.x line, so most teams need to upgrade soon. On paper it is a small upgrade with one removed flag. But disk cache cleanup is now on by default, and `'use cache: remote'` entries can now survive a deploy. This guide covers the upgrade steps, the cache audit, a test plan and a rollback.

**Draft X thread outline (not posted).**
1. Next.js 16.5 is out (Dec 2), and 16.5.1 followed on Dec 10. The Dec 15 security release ships on the 16.5.x line. If you're on 16.4 or older, that patch is a minor upgrade for you.
2. Only one removal: `experimental.lockDistDir`, and its `false` opt-out is gone. One new default: Turbopack disk cache GC is now on, and roots unused for 3 days are removed.
3. The one to audit: `'use cache: remote'` keys now come from the function's code, the Next.js version and the env vars it reads, not the build ID. A deploy no longer flushes the cache. Schema or API changes need explicit invalidation.
4. Cross-deploy reuse is turned off for webpack builds, dynamic `process.env[...]` reads and in-memory handlers. Use `next build --analyze` to compare bundles in one pass.
5. Target 16.5.1 (it fixes node-file-trace on Ubuntu 26.04 runners). Pin the old lockfile for rollback, and include the Next.js version in your CI cache key. Full guide: <canonical URL>

**Validation.** See the table row. Nothing committed, pushed or published.

**Published 2026-12-12 (live session, after approval: "Publish both").** Published together with the security brief `nextjs-december-2026-security-release-16-5`. Before publishing, the brief was updated: 16.5.0 changed to 16.5.1 (now `latest` on npm), `updated` set to 2026-12-12, and a link to this guide added. The Dec 15 notice was re-read and is unchanged (same date, 16.5.x line only, no edits). Local `main` has diverged (ahead 6, behind 14), so the two posts were committed in a separate worktree on top of `origin/main`. The guard (local copy of `scripts/publish-guard.mjs`, which isn't on origin yet) passed both. The first push was rejected because `e01054d` had landed upstream; the commit was rebased (no conflicts, no force push) and pushed as `89d8b18`. Both live URLs return 200 with the correct title and canonical; the cover returns 200. Local `main` was left untouched; the local commits (including `eb9595f`) are still unpushed. Dev.to, Hashnode, Medium, daily.dev and X: not done, waiting on approval.
**Cross-posted 2026-12-13 (after approval: "Yes, cross-post").** Dev.to: https://dev.to/somnath_khadanga_2e5c2364/nextjs-165-upgrade-guide-what-changes-what-to-test-how-to-roll-back-3bnn (front matter: canonical, cover via URL, tags nextjs/react/webdev/javascript, AI Fully Autonomous; canonical verified in live HTML). Hashnode: https://buildsaas.hashnode.dev/next-js-16-5-upgrade-guide-what-changes-what-to-test-how-to-roll-back (tags nextjs/reactjs/webdev, SEO title and description set, canonical ticked by hand and verified in live HTML; no cover, since it needs a file picker). Medium: due via Import. daily.dev and X: not done.

## 2026-12-16 notes

**Topic choice.** New product for this slot (TypeScript, after Next.js) and a compiler major upgrade rather than a retirement or security item. The trigger is the 7.1 RC (Dec 4). No existing post covers TypeScript 6 or 7.

**Angle.** Three things teams miss: options that 7.0 removes, tools that still need the 6.0 API, and which compiler `next build` runs under Microsoft's side-by-side aliases.

**Rejected this week.**
- Next.js December 15 security release: same product as last week, and the live brief was refreshed today by the daily check.
- GitHub Actions `pull_request_target` block (enforced Dec 2): already covered in `github-actions-execution-policies-saas`.
- Prisma ORM 8: still a release candidate (`8.0.0-rc.43`).
- Stripe `endive`: the breaking version is dated 2026-09-30, outside the 30-day window, and the changelog wasn't read directly. Possible later slot.
- OpenAI Jan 14, 2027 GPT-4o / GPT-4.1 shutdowns: not re-checked this run. Candidate for a January slot.

**Checked in throwaway projects (scratch folder, macOS, npm, Dec 16).** Minimal Next.js 16.5.2 app and a minimal Node.js service:
- 5.9.3 passes the old config; 6.0.3 reports `moduleResolution=node10` and `baseUrl` as deprecated; 7.0.2 reports them as removed.
- Missing `types` gives `Cannot find name 'process'`. Missing `rootDir` gives TS5011 and still writes `dist/src/index.js`.
- Plain 7.0.2, and plain 7.1.1-rc: ESLint stops with "typescript-eslint does not support TS 7.0" (8.76.0). `npm ci --dry-run` fails on peer dependencies with plain 7.0.2.
- Aliases: `tsc` = 7.0.2, `tsc6` = 6.0.3, ESLint passes. `next build` uses 6: an emoji template-literal type that only compiles on 7 passes `tsc` and fails in `next build`. The cause is visible in `next/dist/lib/typescript/runTypeScriptCli.js`, which resolves `typescript/package.json` and accepts a `tsc<N>` bin.
- The `typecheck` + `ignoreBuildErrors` setup works from a clean checkout, and a deliberate type error fails the build.
- `out6` and `out7` were identical for the one-file service. `--checkers 2` works.

**Not tested.** pnpm, Yarn, Bun, Windows, monorepos with `--builders`, ts-jest, ts5to6, any editor, and Next.js versions other than 16.5.2.

**Judgment calls (ours, not Microsoft's).** `~7.0.2` instead of `^7.0.2`; merging the 6.0 step separately; the two `next build` options; clearing `.tsbuildinfo` on rollback; the ESLint, ts-jest and ES5 rows of the table. Speed figures are quoted as Microsoft's.

**Recheck when 7.1 goes stable.** npm `latest`, typescript-eslint's peer range, and whether Next.js still resolves the alias to version 6. Then refresh the table, the 7.1 section and the FAQ.

**Cover.** One API call (diagram). Text spelled correctly, no brand marks.

**Draft dev.to / Hashnode intro (not posted).**
TypeScript 7 is a native compiler that Microsoft says is typically 8x to 12x faster on full builds, but upgrading one package can break your linting. This guide covers the tsconfig options that are now errors, how to run versions 6 and 7 side by side, and why `next build` may still be checking your code with version 6.

**Draft X thread outline (not posted).**
1. TypeScript 7 is typically 8x to 12x faster on full builds (Microsoft's figures), and 7.1 is at release candidate. Two things catch teams upgrading from 5.x: removed tsconfig options and a missing compiler API.
2. Go through 6.0 first. It warns about what 7 removes: `moduleResolution: node`, `baseUrl`, `target: es5`. Also set `types` and `rootDir`, because their defaults changed.
3. typescript-eslint doesn't support 7 yet. Use npm aliases: `tsc` runs 7, `tsc6` runs 6, and ESLint keeps loading the 6 API.
4. On Next.js with those aliases, `next build` still type-checks with 6. Keep it as a second check, or run `next typegen && tsc --noEmit` as your own gate.
5. Keep the tsconfig cleanup even if you roll back, since it works on 6 too. Full guide: <canonical URL>

**Validation.** `validate:blog` passed. `npm run lint` crashed out of memory (exit 134), as in recent runs; `npx eslint src scripts` reported 53 errors and 33 warnings, the same counts logged earlier today, and this run changed no code. The production build runs inside the publish guard without the IndexNow hook.

## 2026-12-23 notes

**Topic choice.** First Stripe guide, and a payments API upgrade after last week's compiler upgrade. No existing post covers a Stripe version upgrade.

**On the 30-day window.** The breaking changes date from 2026-09-30, which is why last week's run passed on this topic. This week's trigger is the current version, `2026-12-16.endive`, and stripe-node 23.4.0 (Dec 17). The post states both dates and says nothing forces a move today.

**Rejected this week.**
- TypeScript 7.1 stable (7.1.2 on npm, Dec 17): same product as last week. Needs a refresh of `typescript-7-upgrade-guide`.
- Next.js 16.5.3 (Dec 17): already covered by the 16.5 guide and the December security post.
- Prisma ORM 8: a search result pointed to a Dec 4 changelog about RC upgrades; that page did not load, so nothing was verified.
- OpenAI GPT-4o / GPT-4.1 January shutdowns: not checked this run. Still a January candidate.
- GitHub Actions: the changelog page did not load and a search found no December notice. pnpm and Vite: registry lookups failed. Vercel, Chrome and Bedrock were not checked.

**Checked locally (scratch folder, Dec 23, no Stripe account or API calls).**
- stripe 23.4.0 sends `2026-12-16.endive` by default; 22.6.2 sends `2026-08-26.dahlia`.
- With TypeScript 6.0.3, inline `payment_method_types` fails to compile on 23.4.0; the same object passed through a variable compiles cleanly.
- 22.6.2 types already have the allowed and excluded parameters on PaymentIntents and SetupIntents. Checkout create has only the excluded one.
- `verifyHeader()` without a tolerance accepted an hour-old signature on 22.6.2 and rejected it on 23.4.0. `constructEvent()` with tolerance 0 did the reverse.

**Not tested.** Real Stripe requests (the 400 comes from Stripe's docs), Stripe.js Endive in a browser, Connect, Terminal, and SDKs other than Node.js.

**Judgment calls (ours, not Stripe's).** Shipping PaymentIntent changes before the SDK, webhooks last, pinning `apiVersion` in code, logging the returned method list, and keeping the old endpoint for the first days.

**Cover.** One API call (diagram). Text spelled correctly, no Stripe marks.

**Draft dev.to / Hashnode intro (not posted).**
`payment_method_types: ["card"]` is in a great many Stripe integrations, and on Stripe's Endive API release it returns a 400. A major update of the `stripe` package is enough to switch you over. This guide covers what to replace it with, why TypeScript may miss some calls, and an order for upgrading server, browser and webhooks with a rollback for each.

**Draft X thread outline (not posted).**
1. `payment_method_types: ["card"]` returns a 400 on Stripe's Endive API version for Checkout Sessions, PaymentIntents and SetupIntents. stripe-node 23 sends that version by default.
2. Remove it to use dynamic payment methods, or send `allowed_payment_method_types`. It isn't a pure rename: incompatible methods are dropped silently instead of raising an error.
3. TypeScript catches the old parameter only when it's written inside the call. Build the params in a variable first and it compiles. Search for the string as well.
4. Also check `billing_cycle_anchor: "now"`, now `{ type: "now" }`, and any `constructEvent()` call with tolerance 0: in v23 that turns off the timestamp check.
5. Upgrade server, browser and webhooks separately so each can be rolled back alone. Full guide: <canonical URL>

**Validation.** `validate:blog` passed. `npm run lint` finished in a clean worktree with 63 errors and 36 warnings, all in existing `src` files and none in this post. All external links returned 200.

## 2026-12-30 notes

**Topic choice.** Prisma 8 went stable on December 22. It rotates product (Prisma after Stripe) and is a major ORM upgrade, not a security item or a model retirement. The only earlier Prisma post covers the Accelerate retirement, which is a different question.

**Angle.** An unpinned install or `npx prisma` now gives a version 8 tool that has no `generate` or `migrate deploy`. So the guide starts with pinning version 7, then covers who can move, the staged upgrade and the way back.

**Rejected this week.**
- Claude Opus 4.5 retirement (January 22, 2027): already covered in `claude-sonnet-4-5-retirement-migration`, which still needs a refresh. Would be another retirement guide.
- Next.js 17 webpack removal: per the news log, no release date yet. Not re-checked this run.
- TypeScript 7.1 stable (7.1.2): a refresh of `typescript-7-upgrade-guide` is still open.
- pnpm 12.31.0: release date seen, notes not read. GitHub Actions: one search found no new notice with a January deadline.
- Vercel, Chrome, Bedrock and OpenAI were not checked this run.

**Checked locally (scratch project, Node.js 22.19, npm 10.9.3, temporary PostgreSQL 17).**
- `npm i @prisma/client` then `npm i -D prisma` installed 7.10.1 and 8.0.1 together, with no peer dependency error from `npm ls`. `prisma generate` and `prisma migrate deploy` both exit 2 with `CLI.V7_COMMAND`.
- Prisma 7 and 8 ran side by side on one schema file. `undefined` filters: 7.10.1 `deleteMany` removed all three users; 8.0.1 threw `ORM.ARGUMENT_INVALID`.
- Cursor row, relation count key, `whereUnique` on an `@unique` field, and `sqlState` 23505 behaved as documented.
- `db sign`, `migration plan`, `db migrate` and `db verify` worked. Afterwards `prisma7 migrate status` still said the schema was up to date.
- The return path (hand-written migration, `migrate resolve --applied`, `migrate diff`) worked for one added column.

**Not tested.** `orm init` from start to finish: one run stopped for confirmation after adding packages, and a second hung on a registry connection, so steps 1 and 2 were done by hand. Also untested: the exact Step 3 example with a real route, `.with()`, `@db.Date` fields, the one-pass guide, Prisma 6, Early Access databases, pnpm, Yarn, Bun and Next.js.

**Judgment calls (ours, not Prisma's).** Deploying the rename alone, starting with a read-only route, adding up both connection pools, backing up before `db sign`, keeping `prisma/migrations` for a release or two, and the whole return-to-7 sequence.

**Cover.** One API call (diagram). Text spelled correctly, no Prisma marks.

**Draft dev.to / Hashnode intro (not posted).**
A plain `npm install prisma` now gives you version 8, and version 8 has no `prisma generate`. If your app still uses `@prisma/client`, pin version 7 before your next deploy. This guide then covers which apps can move, how to run both versions side by side, and how to hand migrations back if you need to.

**Draft X thread outline (not posted).**
1. Prisma 8 went stable on December 22. `prisma@latest` is now 8.0.1, but `@prisma/client` stays on 7.10.1. npm doesn't warn about the mismatch, and `prisma generate` stops with an error.
2. Fix it today: install `prisma@7`, and write `npx prisma@7` in CI and Dockerfiles. Prisma 7 is supported until June 22, 2028.
3. The best change in 8: a filter set to `undefined` throws. In 7, `deleteMany({ where: { id: undefined } })` deletes every row.
4. On PostgreSQL you can run both versions on one database and move a route at a time. Check `$extends`, JSON filters and `P2002` handling first.
5. After Prisma 8 owns migrations, `prisma7 migrate status` can say "up to date" when the schema has moved on. Rehearse the rollback. Full guide: <canonical URL>

**Validation.** `validate:blog` passed. `npm run lint` in a clean worktree: 63 errors and 36 warnings, the same as last week, none from this post. The 4 external links returned 200.
