import { test as base, expect } from "@playwright/test";

/**
 * Two auto-fixtures, applied to every test that imports from this file (not
 * "@playwright/test" directly):
 *
 * - Fails the test if the page logs a console error/warning or throws an
 *   uncaught exception.
 * - `allowedFailedStatuses`: an opt-in escape hatch for tests that
 *   deliberately navigate to or mock a non-2xx response (a 404 page, a
 *   rejected login) — the browser logs its own "Failed to load resource"
 *   console error for any non-OK response, which would otherwise be
 *   indistinguishable from a real broken request.
 */
export const test = base.extend<{
  _failOnConsoleErrors: void;
  allowedFailedStatuses: Set<number>;
}>({
  allowedFailedStatuses: [
    async ({}, use) => {
      await use(new Set());
    },
    {},
  ],
  _failOnConsoleErrors: [
    async ({ page, allowedFailedStatuses }, use) => {
      const issues: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() !== "error" && msg.type() !== "warning") return;

        const text = msg.text();
        const statusMatch = /responded with a status of (\d+)/.exec(text);
        if (statusMatch && allowedFailedStatuses.has(Number(statusMatch[1]))) return;

        issues.push(`[console.${msg.type()}] ${text}`);
      });
      page.on("pageerror", (err) => {
        issues.push(`[pageerror] ${err.message}`);
      });

      await use();

      expect(issues, `Unexpected console/page errors:\n${issues.join("\n")}`).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
