import { NextResponse, type NextRequest } from "next/server";

/**
 * Propagates pathname into request headers so Server Component layouts can enforce
 * per-role Admin page access guards before rendering unauthorized routes.
 */
export function middleware(request: NextRequest) {
  const reqHeaders = new Headers(request.headers);
  reqHeaders.set("x-invoke-path", request.nextUrl.pathname);
  return NextResponse.next({
    request: { headers: reqHeaders },
  });
}

export const config = {
  matcher: ["/admin/:path*"],
};
