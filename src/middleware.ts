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

const ALLOWED_ORIGINS = new Set([
  "https://www.aestrajets.com",
  "https://aestrajets.com",
]);

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser / same-origin requests without Origin header
  if (origin === request.nextUrl.origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (appUrl) {
    try {
      if (origin === new URL(appUrl).origin) return true;
    } catch {
      // ignore invalid env
    }
  }
  if (process.env.NODE_ENV !== "production") {
    try {
      const host = new URL(origin).hostname;
      if (host === "localhost" || host === "127.0.0.1") return true;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * 1) CSRF / cross-origin protection for mutating API routes (excludes payment webhooks).
 * 2) Instant Edge redirect on /login when user is already authenticated.
 * 3) Propagates pathname into request headers for per-role Admin page access guards.
 * 4) Guarantees zero-storage .dev test sessions remain strictly read-only.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = getSecretKey();

  // Reject cross-origin mutating API requests (CSRF / unauthorized CORS defense)
  if (
    pathname.startsWith("/api/") &&
    MUTATING_METHODS.has(request.method) &&
    pathname !== "/api/payments/webhook" &&
    !isAllowedOrigin(request)
  ) {
    return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 });
  }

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
