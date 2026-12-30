import { test, expect } from "./fixtures";
import { signSuperAdminSession } from "./helpers/super-admin-session";

test("regular company admin signs in and reaches the check-in / admin-panel choice", async ({
  page,
}) => {
  await page.route("**/api/admin/auth", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
  );
  await page.route("**/api/kiosk/lookup**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ slug: "acme-test", name: "Acme Test Co" }),
    })
  );

  await page.goto("/");
  await page.getByPlaceholder("you@company.com").fill("admin@acme-test.com");
  await page.getByPlaceholder("Enter your password").fill("correct-password");
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Visitor Check-In" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Admin Panel" })).toBeVisible();
});

test("invalid credentials show an error instead of proceeding", async ({
  page,
  allowedFailedStatuses,
}) => {
  allowedFailedStatuses.add(401);
  await page.route("**/api/admin/auth", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Invalid email or password" }),
    })
  );

  await page.goto("/");
  await page.getByPlaceholder("you@company.com").fill("admin@acme-test.com");
  await page.getByPlaceholder("Enter your password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page.getByText("Invalid email or password")).toBeVisible();
});

test("a pcshards.com login goes straight to the super-admin dashboard", async ({
  page,
  context,
  baseURL,
}) => {
  // middleware.ts gates /super-admin/dashboard on this cookie regardless of
  // how the browser got there, so it has to be present before the client
  // redirect fires — this spec is testing the login page's domain-based
  // redirect decision, not middleware itself (that's super-admin-dashboard.spec.ts).
  await context.addCookies([
    { name: "admin_session", value: await signSuperAdminSession(), url: baseURL },
  ]);
  await page.route("**/api/admin/auth", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
  );
  await page.route("**/api/super-admin/companies", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );
  await page.route("**/api/super-admin/admins", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );

  await page.goto("/");
  await page.getByPlaceholder("you@company.com").fill("someone@pcshards.com");
  await page.getByPlaceholder("Enter your password").fill("whatever");
  await page.getByRole("button", { name: "Sign In" }).click();

  await page.waitForURL("**/super-admin/dashboard");
  await expect(page.getByRole("heading", { name: "Super Admin" })).toBeVisible();
});
