import { test, expect } from "./fixtures";
import { signSuperAdminSession } from "./helpers/super-admin-session";

test("super admin dashboard lists companies once past the middleware auth gate", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: "admin_session", value: await signSuperAdminSession(), url: baseURL },
  ]);
  await page.route("**/api/super-admin/companies", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: 1,
          name: "Acme Test Co",
          slug: "acme-test",
          domain: "acme-test.com",
          logo_url: null,
          welcome_message: null,
          created_at: new Date().toISOString(),
        },
      ]),
    })
  );
  await page.route("**/api/super-admin/admins", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );

  await page.goto("/super-admin/dashboard");

  await expect(page.getByRole("heading", { name: "Super Admin" })).toBeVisible();
  await expect(page.getByText("Acme Test Co")).toBeVisible();
});

test("without a valid session, middleware redirects away from the dashboard", async ({ page }) => {
  await page.goto("/super-admin/dashboard");
  await page.waitForURL("**/");
  await expect(page.getByRole("heading", { name: "Super Admin" })).toHaveCount(0);
});
