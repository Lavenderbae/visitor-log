import { test, expect } from "./fixtures";

// /c/[slug] and /badge/[id] are server components that query Postgres
// directly during render (lib/db.ts) — Playwright's page.route() can't
// intercept that. Only the data-free path is covered here: an unknown
// slug/id resolves to nothing in the real (but untouched) database and
// should 404, same as it would for any nonexistent company or visitor.
// The real multi-step kiosk wizard UI is not covered by this suite.
//
// Skipped in CI: these need a real Postgres connection (lib/db.ts hardcodes
// SSL), and provisioning one just for a read-only 404 check isn't worth it —
// run `npm run verify` locally (against your own dev DB) to exercise these.
test.skip(!!process.env.CI, "requires a real Postgres connection, not provisioned in CI");

test("an unknown company slug 404s instead of crashing", async ({ page, allowedFailedStatuses }) => {
  allowedFailedStatuses.add(404);
  const response = await page.goto("/c/definitely-not-a-real-company-e2e-test");
  expect(response?.status()).toBe(404);
  await expect(page.getByText(/this page could not be found/i)).toBeVisible();
});

test("an unknown badge id 404s instead of crashing", async ({ page, allowedFailedStatuses }) => {
  allowedFailedStatuses.add(404);
  const response = await page.goto("/badge/999999999");
  expect(response?.status()).toBe(404);
  await expect(page.getByText(/this page could not be found/i)).toBeVisible();
});
