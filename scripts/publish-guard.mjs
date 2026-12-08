#!/usr/bin/env node
// Publish guard: must pass before any scheduled task commits + pushes a post to GitHub
// (a push to main deploys somanathkhadanga.com on Vercel).
//
//   node scripts/publish-guard.mjs <slug> [--allow-short-brief] [--skip-build]
//
// Stage only the post's files before running (git add content/blog/<slug>.mdx public/images/blog/<slug>.png ...).
// Exit 0 = PASS (safe to commit and push). Exit 1 = BLOCK (do not publish; report why).
// Checks: post validity, secrets, harmful/violating content, honesty rules, sources,
// copyright (long quotes), commit scope, duplicates, and a clean production build.

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import matter from "gray-matter";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const allowShort = args.includes("--allow-short-brief");
const skipBuild = args.includes("--skip-build");
const refresh = args.includes("--refresh"); // updating a post that is already live
if (!slug) {
  console.error("Usage: node scripts/publish-guard.mjs <slug> [--allow-short-brief] [--skip-build]");
  process.exit(1);
}

const root = process.cwd();
const rel = `content/blog/${slug}.mdx`;
const file = path.join(root, rel);
const blocks = [];
const warns = [];
const passed = [];
const block = (check, why) => blocks.push(`${check}: ${why}`);
const ok = (check) => passed.push(check);
const sh = (cmd) => execSync(cmd, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

if (!fs.existsSync(file)) {
  console.log(JSON.stringify({ verdict: "BLOCK", slug, blocks: [`file: ${rel} not found`] }, null, 2));
  process.exit(1);
}
const raw = fs.readFileSync(file, "utf8");
const { data: fm, content: body } = matter(raw);

// 1. Existing blog validator
try {
  sh(`node scripts/validate-blog-post.mjs ${rel}${allowShort ? " --allow-short-brief" : ""}`);
  ok("validate:blog");
} catch (e) {
  block("validate:blog", (e.stdout || "") + (e.stderr || ""));
}

// 2. Frontmatter sanity
for (const k of ["title", "description", "date", "author"]) if (!fm[k]) block("frontmatter", `missing ${k}`);
if (fm.draft === true) block("frontmatter", "draft: true");
if (fm.date && new Date(fm.date) > new Date(Date.now() + 36e5 * 36)) block("frontmatter", `date ${fm.date} is in the future`);
if (!blocks.some((b) => b.startsWith("frontmatter"))) ok("frontmatter");

// 3. Secrets / credentials (in the post and in the full diff)
const SECRET = [
  [/sk-(live|proj|ant)?-?[A-Za-z0-9_-]{20,}/, "API key (sk-)"],
  [/gh[pousr]_[A-Za-z0-9]{30,}/, "GitHub token"],
  [/github_pat_[A-Za-z0-9_]{30,}/, "GitHub PAT"],
  [/AKIA[0-9A-Z]{16}/, "AWS access key"],
  [/xox[abpr]-[A-Za-z0-9-]{10,}/, "Slack token"],
  [/AIza[0-9A-Za-z_-]{35}/, "Google API key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/(mongodb(\+srv)?|postgres(ql)?):\/\/[^\s:@]+:[^\s@]+@/, "DB URL with password"],
  [/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, "JWT"],
];
let diff = "";
try { diff = sh("git diff --cached"); } catch {}
for (const [re, name] of SECRET) {
  if (re.test(raw)) block("secrets", `${name} in ${rel}`);
  else if (re.test(diff)) block("secrets", `${name} in the staged diff`);
}
if (!blocks.some((b) => b.startsWith("secrets"))) ok("secrets");

// 4. Harmful or policy-violating content
const text = body.toLowerCase();
const HARM = [
  [/\b(reverse shell|bind shell)\b[\s\S]{0,200}```/, "working shell payload"],
  [/msfvenom|meterpreter|mimikatz/, "offensive tooling usage"],
  [/(rm -rf \/(?!\w)|:\(\)\{ :\|:& \};:)/, "destructive command"],
  [/\b(crack|bypass) (the )?(license|paywall|captcha)\b/, "bypass instructions"],
  [/\b(kill|hurt|attack) (him|her|them|people)\b/, "violent language"],
  [/\b(scam|fraud|criminal)s?\b[^.]{0,60}\b(inc|ltd|llc|pvt)\b/, "accusation against a named company"],
];
for (const [re, why] of HARM) if (re.test(text)) block("harm", why);
// exploit code: a code block right after "exploit"/"payload"/"poc" wording
if (/\b(exploit|payload|proof[- ]of[- ]concept|poc)\b[^`]{0,300}```/i.test(body)) {
  warns.push("harm: code block near exploit/payload wording; confirm it is detection/patch code, not a working exploit");
}
if (!blocks.some((b) => b.startsWith("harm"))) ok("harm");

// 5. Honesty: no invented client results or personal experience (PUBLISHING.md rule)
const HONESTY = [
  [/\b(our|my) clients? (saw|got|increased|reduced|grew|achieved)\b/, "claimed client result"],
  [/\bwe (helped|saved) [A-Z]?\w+ (increase|reduce|save|grow)\b/i, "claimed client result"],
  [/\b(guaranteed|100% secure|never get hacked|zero risk)\b/, "absolute guarantee"],
  [/\bi (recently|personally) (migrated|upgraded|shipped|fixed|built)\b/, "first-person experience (needs a ready NOTES_INBOX entry)"],
];
const notesReady = (() => {
  try { return /^status:\s*ready/im.test(fs.readFileSync(path.join(root, "content/blog/NOTES_INBOX.md"), "utf8")); } catch { return false; }
})();
for (const [re, why] of HONESTY) {
  if (!re.test(body)) continue;
  if (why.startsWith("first-person") && notesReady) warns.push(`honesty: ${why}; check it matches his notes`);
  else block("honesty", why);
}
if (!blocks.some((b) => b.startsWith("honesty"))) ok("honesty");

// 6. Sources: real https sources present, no plain-http links
const links = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
const external = links.filter((u) => !u.includes("somanathkhadanga.com"));
if (external.length < 2) block("sources", `only ${external.length} external source link(s); need 2+`);
const http = external.filter((u) => u.startsWith("http://"));
if (http.length) block("sources", `plain http links: ${http.join(", ")}`);
if (!blocks.some((b) => b.startsWith("sources"))) ok("sources");

// 7. Copyright: no long quotations
const quotes = [
  ...[...body.matchAll(/^>\s?(.+)$/gm)].map((m) => m[1]),
  ...[...body.matchAll(/"([^"\n]{40,})"/g)].map((m) => m[1]),
];
for (const q of quotes) {
  const words = q.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim().split(/\s+/).length;
  if (words >= 25) block("copyright", `quote of ${words} words: "${q.slice(0, 60)}..."`);
}
if (!blocks.some((b) => b.startsWith("copyright"))) ok("copyright");

// 8. Placeholders / unfinished text
if (/\b(TODO|TBD|FIXME|lorem ipsum|\[insert|XXX)\b/i.test(body)) block("placeholders", "unfinished text left in the post");
else ok("placeholders");

// 9. Commit scope: stage ONLY this post's files first (git add <files>); everything staged must be content
const ALLOWED = [/^content\/blog\//, /^public\/images\/blog\//, /^doc\/publish-log\.json$/, /^content\/traps\//];
let staged = [];
try { staged = sh("git diff --cached --name-only").split("\n").filter(Boolean); } catch { block("scope", "git diff --cached failed"); }
if (!staged.length) block("scope", "nothing staged; run git add on the post's own files first");
else if (!staged.includes(rel)) block("scope", `${rel} is not staged`);
const outside = staged.filter((f) => !ALLOWED.some((re) => re.test(f)));
if (outside.length) block("scope", `staged files outside content: ${outside.join(", ")}`);
const otherPosts = staged.filter((f) => /^content\/blog\/.+\.mdx$/.test(f) && f !== rel);
if (otherPosts.length) warns.push(`scope: other posts staged too: ${otherPosts.join(", ")}`);
if (!blocks.some((b) => b.startsWith("scope"))) ok("scope");

// 10. Duplicate: not already published
try {
  const log = JSON.parse(fs.readFileSync(path.join(root, "doc/publish-log.json"), "utf8"));
  if (log.posts?.[slug]?.platforms?.["studio-site"]?.status === "success" && !refresh) block("duplicate", "already live on the studio site");
  else ok("duplicate");
} catch { ok("duplicate"); }

// 11. Production build (IndexNow postbuild hook not run)
if (!skipBuild && !blocks.length) {
  try { sh("npx next build"); ok("build"); }
  catch (e) { block("build", ((e.stdout || "") + (e.stderr || "")).split("\n").slice(-25).join("\n")); }
} else if (skipBuild) warns.push("build: skipped by flag");

const verdict = blocks.length ? "BLOCK" : "PASS";
console.log(JSON.stringify({ verdict, slug, passed, blocks, warns }, null, 2));
process.exit(blocks.length ? 1 : 0);
