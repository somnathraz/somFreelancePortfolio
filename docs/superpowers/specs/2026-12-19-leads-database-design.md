# Leads database: design and plan

Approved by Somanath on 2026-12-19.

**Why:** leads lived only in Gmail and Google Calendar. If an email failed to send, the lead was lost.

**Goal:** save every website lead in one free database and show them on a private page.

## Approaches
- **MongoDB Atlas, free cluster (picked):** flexible shape for different lead types, reusable for other data.
- Google Sheets: easier setup, weaker for a private page and future data.
- Neon / Supabase Postgres: equally capable, no advantage here.

## Rules
- Save before the email or calendar step, then record how that step went.
- The database is never allowed to block a visitor: unset, down or slow (4 s cap) means the form carries on as before.
- `/leads` needs `LEADS_PASSWORD` (16+ characters). Without it, nobody can sign in.
- `/leads` is noindex and loads no Google Analytics, Microsoft Clarity or chat widget, because Clarity records screens.

## Not included
Importing old leads, WhatsApp, calls, direct emails, editing or deleting leads.

## Parts
1. `src/lib/leads.ts`: `saveLead`, `setLeadStatus`, `listLeads`. Used by the enquiry, calculator and booking routes.
2. `src/lib/leads-auth.ts`: password check and signed 7-day session.
3. `src/app/leads/`: sign-in and list page.
4. `src/components/PublicOnly.tsx`: hides tracking and chat on `/leads`.
5. Tests: `tests/leads.test.mjs` against a local MongoDB.
