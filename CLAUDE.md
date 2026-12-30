# Visitor Log

Multi-tenant visitor check-in/kiosk system — companies register visitors, admins manage
workers/agreements/settings, a super-admin (any `@pcshards.com` account) manages
companies and admin accounts.

## STACK

- Next.js 15.1, React 19, Tailwind v3
- Postgres via the `postgres` package directly (no ORM) — `lib/db.ts`. Schema is created
  via `ensureTables()` (`CREATE TABLE/COLUMN IF NOT EXISTS`), triggered by `POST /api/setup`
- Email via Resend, file storage via Vercel Blob
- Auth is one shared mechanism: a signed `admin_session` cookie, HMAC'd with
  `lib/session.ts` (Web Crypto — works in both the Node and Edge runtimes, unlike Node's
  own `crypto` module, which doesn't work in `middleware.ts`'s Edge runtime)
  - Regular admins: `getAdminSession()` (`auth.ts`) checks the cookie per-request in each
    `/api/admin/*` route — not gated by middleware
  - Super-admin: `middleware.ts` additionally gates `/super-admin/dashboard` and
    `/api/super-admin/{companies,admins}` on the same cookie's email ending in
    `@pcshards.com`

## KEY ROUTES

- `/` — unified login (routes to kiosk choice, admin dashboard, or super-admin by domain)
- `/c/[slug]` — kiosk check-in wizard (Server Component, queries Postgres directly)
- `/badge/[id]` — printable visitor badge (same, direct DB query)
- `/admin/dashboard` — company admin (visitors/workers/agreements/settings tabs)
- `/super-admin/dashboard` — manage companies and admin accounts (pcshards.com only)

## VERIFICATION

`npm run verify` runs, in order, stopping at the first failure: `tsc --noEmit` →
`eslint .` → `next build` → `playwright test` (`e2e/`).

- Playwright's own server runs on port **3502** — distinct from mmc-next's 3500 and
  pcshards-site's 3501 on this machine. `npm run dev` uses port 3000.
- `/c/[slug]` and `/badge/[id]` can't be tested via `page.route()` mocking — they query
  Postgres directly during server render. e2e coverage for them is limited to the
  data-free path (unknown slug/id → 404); the real kiosk wizard UI isn't covered.
  Everything else (login, admin dashboard, super-admin dashboard) mocks `/api/*` at the
  network layer and touches no real data.
- `e2e/kiosk-badge-404.spec.ts` is skipped in CI (needs a real Postgres connection,
  which CI doesn't have) — it only runs locally, against your own dev DB.
- `/super-admin/dashboard` needs a signed `admin_session` cookie to reach — tests mint
  one with `e2e/helpers/super-admin-session.ts`'s `signSuperAdminSession()` rather than
  logging in for real.
- This app talks to a real Postgres database with real company/visitor data — never run
  a manual check that writes real rows for throwaway test data.

## Working rules
- Restate the problem and read the relevant code before editing.
- For bugs, reproduce the bug before fixing it.
- Fix root causes. Do not add workarounds or disable checks.
- Copy existing patterns. Ask before adding a new pattern or dependency.
- Keep changes small and limited to one purpose.
- Use the verify skill before saying work is done.
- Never merge a PR. A human merges.
- Never read or output secrets or client security data.

## When a mistake repeats
If the same correction is needed twice, prevent it with the strongest option that works:
1. Change the code structure so the mistake is impossible
2. Add a type, lint rule or test
3. Add a rule to this file, only if it cannot be automated
Then fix the existing cases so they are not copied.
