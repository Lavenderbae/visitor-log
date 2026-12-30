import { cookies } from "next/headers";
import { signPayload, verifyPayload } from "@/lib/session";

const SESSION_SECRET = process.env.SESSION_SECRET || "visitor-log-default-secret-change-me";

interface AdminSession {
  email: string;
  companyId: number;
  companyName: string;
  companySlug: string;
  mustChangePassword?: boolean;
}

export async function createSessionCookie(session: AdminSession): Promise<string> {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64");
  const signature = await signPayload(payload, SESSION_SECRET);
  return `${payload}.${signature}`;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("admin_session")?.value;
  if (!raw) return null;

  try {
    // Support signed format: payload.signature
    const dotIndex = raw.lastIndexOf(".");
    if (dotIndex === -1) return null; // Reject unsigned cookies

    const payload = raw.substring(0, dotIndex);
    const signature = raw.substring(dotIndex + 1);

    if (!(await verifyPayload(payload, signature, SESSION_SECRET))) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(payload, "base64").toString());
    if (decoded.companyId && decoded.email) {
      return decoded as AdminSession;
    }
  } catch {}

  return null;
}
