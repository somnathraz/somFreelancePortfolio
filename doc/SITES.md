# Sites for dev posts — sign-in status and process

Checked 2026-10-28 in the **in-app browser** (the browser pane in the Claude app). Use this browser from now on: it holds your sign-ins and you can watch every step.

Legend: OK = signed in and ready. NO = not signed in. ? = could not verify. BLOCKED = the in-app browser refuses the site.

## A. Article platforms (full dev posts)

| Site | Status | How we post | Notes |
|---|---|---|---|
| somanathkhadanga.com | OK | commit + deploy (you approve) | canonical copy, always first |
| Dev.to | OK | dev.to/new, fill title/tags/canonical, publish | canonical in Advanced Options |
| Hashnode (BuildSaas) | OK | hashnode.com/drafts > New draft (markdown editor), then Publish > Discovery: tags (type + Enter takes the top suggestion), SEO title/description, canonical | canonical box is far down the Discovery tab. 2026-12-02: tick "Add a canonical URL" with a real click and type the URL; a value set by script is not saved (post goes out with a self canonical). Verify with curl on the live page |
| Medium | OK (import broken since 2026-11-08) | Import (medium.com/p/import) stopped sending any request from the in-app browser. Fallback that works: new story, click the body line, insert the article as HTML with a synthetic paste (tables converted to lists first, hero image dropped), type the title into the empty first line, then story settings > Advanced Settings > "originally published elsewhere" > canonical URL, then Publish with 3 topics (type + Enter adds the top suggestion; Down+Enter skips it) | set and verify the canonical by hand; import set it automatically. 2026-11-18: Medium's CSP blocks fetch() to the site, and the pane blocks popups, so hand the HTML over by opening the site post in a tab, building cleaned HTML from `.mdx-content` there, then navigating that same tab to `medium.com/new-story#xp=<encoded JSON>` and reading it back from `performance.getEntriesByType("navigation")[0].name` |
| Substack | OK | new post, paste rich text, uncheck email, publish | no canonical field; add "Originally published at" line |
| Hackernoon | OK | Start Draft (Editor 3.0), insert HTML, settings, you press Submit | editors review; you tick consent and submit |
| DZone | ? | Cloudflare check blocked the pane | verify manually |
| Tumblr | NO | skip (low value for dev posts) | |

## B. Dev communities (short posts and links)

| Site | Status | How we post | Notes |
|---|---|---|---|
| Peerlist | OK | Scroll post with a link | tag #show (the word "Book" switches it to #book). Read peerlist.io/somanath/posts before AND after posting: the list is lazy, so scroll it. Never retry until the list shows the post is missing (a blind retry made a duplicate on 2026-11-19) |
| Indie Hackers | BLOCKED (2026-11-23) | cannot publish: "open to established members" | needs genuine comments from you first, or a paid IH+ plan |
| daily.dev | OK | app.daily.dev/squads/create opens the composer; switch "Free form" to "Share a link", type the URL, wait for the preview card, add a short original comment, Post (toast "shared to your squad") | picks up well-formed titles and images. First used 2026-12-03. Not a platform in `scripts/publish-log.mjs`, so note it in another entry |
| Product Hunt | OK | launches only (not articles) | use for products, not blog posts |
| Reddit | BLOCKED | in-app browser refuses reddit.com | you post, or use Chrome extension later |
| Hacker News | NO | needs an account; I will not create one | Show HN for traps later |

## C. Social

| Site | Status | Rule |
|---|---|---|
| Facebook Page (Buildwithsom) | OK | every dev post, with the cover link card |
| Facebook personal profile | OK | Labs and traps posts only |
| EpicAstra | OK | never used for dev posts |
| LinkedIn | OK | Labs and traps build posts only, you post |
| X | OK (probably) | short post with link and cover; confirm before first use |
| Bluesky | ? | page loaded but sign-in not confirmed |
| Instagram | OK | you post; Claude only observes |
| YouTube | ? | youtube.com shows signed in; Studio asked to sign in again; you post, Claude observes |
| GitHub | OK | READMEs, releases, Discussions for traps and labs |

## Standard run (see doc/PUBLISHING.md for the full routing table)

Monday buyer post: Studio site, then Dev.to, Hashnode, Medium (a day later, Import), Facebook Page, short Peerlist post.
Thursday traps post: Studio site, then Dev.to, Hashnode, Medium, daily.dev, Indie Hackers, Peerlist, Facebook Page and personal profile, X if confirmed; LinkedIn is yours.
Thursday (after the traps post): Substack digest of the week's two posts, web only.
Hackernoon: only original first-person pieces, about monthly; you press Submit.
Log every result: `node scripts/publish-log.mjs set <slug> <platform> <status> --url ...`.

## What we learned (so it goes faster next time)

- The in-app browser blocks clipboard paste. For rich editors (Hackernoon) insert formatted HTML with a synthetic paste event; for markdown editors (Hashnode) set the textarea value, then type a space so the editor registers it.
- Never tick consent, ownership or terms boxes for you; you do those.
- Substack: uncheck "Send via email" unless you want the newsletter sent.
- Facebook: check which profile is active before posting (menu top right); EpicAstra is the default.
- File uploads (cover images) need you; the in-app browser cannot pick files.
- Set the viewport to 1280x800 for editors that need a desktop layout, then reset to desktop.
