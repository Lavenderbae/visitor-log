import { signPayload } from "../../lib/session";

// Mirrors Next's own precedence (.env, then .env.local overriding) so this
// picks up the same SESSION_SECRET the running app is actually signing with
// — see middleware.ts's verifySession(). Never logs the secret's value.
for (const file of [".env", ".env.local"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // File doesn't exist — fine, matches Next's own optional-file behavior.
  }
}

const SESSION_SECRET = process.env.SESSION_SECRET || "visitor-log-default-secret-change-me";

/**
 * Mints a cookie value that middleware.ts's verifySession() will accept,
 * without touching the database or any real admin account. Used only to
 * reach /super-admin/dashboard in tests, which otherwise mocks every API
 * response at the network layer.
 */
export async function signSuperAdminSession(email = "e2e-test@pcshards.com"): Promise<string> {
  const payload = Buffer.from(JSON.stringify({ email })).toString("base64");
  const signature = await signPayload(payload, SESSION_SECRET);
  return `${payload}.${signature}`;
}
