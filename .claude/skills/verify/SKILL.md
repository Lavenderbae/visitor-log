---
name: verify
description: Use before saying any code change is finished. Runs all checks and collects evidence.
---
1. Run `npm run verify` (type check → lint → build → Playwright tests, in order, stopping at the first failure). Fix root causes and rerun until it passes.
2. Start the app and use the changed feature in a real browser.
   - `npm run dev` runs on port 3000; Playwright's own server uses port 3502 (distinct from mmc-next's 3500 and pcshards-site's 3501 on this machine) — don't assume any of these ports are free, check first.
   - This app talks to a real Postgres database (`lib/db.ts`) with real company/visitor data. Never run manual checks that write real rows for a fake test — use a company/slug you know is already a test fixture, or stick to read-only checks (e.g. confirming an unknown slug 404s).
   - `/super-admin/dashboard` is gated by a signed `admin_session` cookie checked in `middleware.ts` (email must end in `@pcshards.com`) — see `e2e/helpers/super-admin-session.ts` for how tests mint one without a real login.
3. Take desktop and mobile screenshots of any visual change. Save them under `.claude/verify-screenshots/` (git-ignored).
4. Check the browser console for errors.
5. Report the commands run, their results, the screenshot paths and anything not tested.

Never say "done" without this evidence.
