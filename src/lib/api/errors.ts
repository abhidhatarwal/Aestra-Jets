import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth/session";
import { ZodError } from "zod";

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: err.errors[0]?.message || "Validation failed.",
        issues: err.errors.map((e) => ({ path: e.path.join("."), message: e.message })),
      },
      { status: 400 }
    );
  }
  // Never leak raw internal stack traces, schema names, or provider messages in production
  if (process.env.NODE_ENV !== "production" && err instanceof Error) {
    console.error("[API Error]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
  console.error("[API Error]", err instanceof Error ? err.name : "UnknownError");
  return NextResponse.json(
    { error: "An unexpected server error occurred. Please try again." },
    { status: 500 }
  );
}

export function clientIp(req: Request): string | null {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
}
