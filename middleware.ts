import { NextRequest, NextResponse } from "next/server";
import { verifyPayload } from "@/lib/session";

const SESSION_SECRET = process.env.SESSION_SECRET || "visitor-log-default-secret-change-me";

async function verifySession(raw: string): Promise<Record<string, unknown> | null> {
  try {
    const dotIndex = raw.lastIndexOf(".");
    if (dotIndex === -1) return null;

    const payload = raw.substring(0, dotIndex);
    const signature = raw.substring(dotIndex + 1);

    if (!(await verifyPayload(payload, signature, SESSION_SECRET))) {
      return null;
    }

    return JSON.parse(Buffer.from(payload, "base64").toString());
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protect super admin dashboard and API — require logged-in pcshards.com user
  if (path.startsWith("/super-admin/dashboard") || path.startsWith("/api/super-admin/companies") || path.startsWith("/api/super-admin/admins")) {
    const raw = request.cookies.get("admin_session")?.value;
    let isPcshards = false;

    if (raw) {
      const session = await verifySession(raw);
      if (session && typeof session.email === "string" && session.email.endsWith("@pcshards.com")) {
        isPcshards = true;
      }
    }

    if (!isPcshards) {
      if (path.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/super-admin/dashboard/:path*", "/api/super-admin/companies/:path*", "/api/super-admin/admins/:path*"],
};
