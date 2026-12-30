import { test, expect } from "./fixtures";

test("admin dashboard renders stats once the session check resolves", async ({ page }) => {
  await page.route("**/api/admin/session", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          email: "admin@acme-test.com",
          companyId: 1,
          companyName: "Acme Test Co",
          companySlug: "acme-test",
        },
      }),
    })
  );
  await page.route("**/api/admin/stats", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ checkedInNow: 2, today: 5, thisWeek: 11, workers: 3 }),
    })
  );
  // Whichever tab mounts first (Visitors) fetches its own list — keep it
  // empty rather than tracking every tab's shape in this smoke test.
  await page.route("**/api/visitors**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );

  await page.goto("/admin/dashboard");

  await expect(page.getByRole("heading", { name: "Acme Test Co" })).toBeVisible();
  const todayLabel = page.getByText("Today", { exact: true });
  await expect(todayLabel).toBeVisible();
  await expect(todayLabel.locator("xpath=following-sibling::div[1]")).toHaveText("5");
});
