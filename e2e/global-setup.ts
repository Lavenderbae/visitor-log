import { BASE_URL } from "./port";

// ensureTables() uses CREATE TABLE/COLUMN IF NOT EXISTS, so this is a no-op
// against a database that already has the schema (e.g. local dev) — no rows
// are ever touched, only schema. CI has no database at all (see
// kiosk-badge-404.spec.ts), so there's nothing to set up there.
export default async function globalSetup() {
  if (process.env.CI) return;

  const res = await fetch(`${BASE_URL}/api/setup`, { method: "POST" });
  if (!res.ok) {
    throw new Error(`POST /api/setup failed: ${res.status} ${await res.text()}`);
  }
}
