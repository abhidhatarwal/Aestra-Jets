import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "aestra_session";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function getSecretKey(): Uint8Array | null {
  const raw = process.env.SESSION_SECRET;
  if (raw && raw.length >= 16) return new TextEncoder().encode(raw);
  if (process.env.NODE_ENV !== "production") {
    return new TextEncoder().encode("aestra-jets-dev-only-secret-change-in-production-2026");
  }
  return null;
}

/**
 * 1) Propagates pathname into request headers for per-role Admin page access guards.
 * 2) Guarantees ephemeral .dev preview sessions are strictly read-only (zero DB writes).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") &&
    MUTATING_METHODS.has(request.method) &&
    pathname !== "/api/auth/logout" &&
    pathname !== "/api/auth/login"
  ) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const secret = getSecretKey();
    if (token && secret) {
      try {
        const verified = await jwtVerify(token, secret);
        if (verified.payload.ephemeral === true) {
          return NextResponse.json(
            {
              error:
                "Temporary .dev preview sessions are read-only and never store data in the database.",
            },
            { status: 403 }
          );
        }
      } catch {
        // Invalid/expired tokens will be rejected by route auth handlers
      }
    }
  }

  const reqHeaders = new Headers(request.headers);
  reqHeaders.set("x-invoke-path", pathname);
  return NextResponse.next({
    request: { headers: reqHeaders },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
