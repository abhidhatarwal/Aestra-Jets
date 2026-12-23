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

function dashboardForRole(role: string | undefined): string {
  if (role === "super_admin" || role === "admin_staff") return "/admin";
  if (role === "operator") return "/operator";
  return "/professional";
}

/**
 * 1) Instant Edge redirect on /login when user is already authenticated (zero login-form flash!).
 * 2) Propagates pathname into request headers for per-role Admin page access guards.
 * 3) Guarantees zero-storage .dev test sessions remain strictly read-only.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = getSecretKey();

  // Instant redirect if an already signed-in user clicks /login
  if (pathname === "/login" && token && secret) {
    try {
      const verified = await jwtVerify(token, secret);
      const role = verified.payload.role as string | undefined;
      if (role) {
        return NextResponse.redirect(new URL(dashboardForRole(role), request.url));
      }
    } catch {
      // Expired/invalid cookie — let them view /login normally
    }
  }

  if (
    pathname.startsWith("/api/") &&
    MUTATING_METHODS.has(request.method) &&
    pathname !== "/api/auth/logout" &&
    pathname !== "/api/auth/login" &&
    token &&
    secret
  ) {
    try {
      const verified = await jwtVerify(token, secret);
      if (verified.payload.ephemeral === true) {
        return NextResponse.json(
          { error: "This test account does not save changes to the database." },
          { status: 403 }
        );
      }
    } catch {
      // Invalid/expired tokens will be rejected by route auth handlers
    }
  }

  const reqHeaders = new Headers(request.headers);
  reqHeaders.set("x-invoke-path", pathname);
  return NextResponse.next({
    request: { headers: reqHeaders },
  });
}

export const config = {
  matcher: ["/login", "/admin/:path*", "/api/:path*"],
};
