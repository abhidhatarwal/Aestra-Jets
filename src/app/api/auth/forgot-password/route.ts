import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAuthClient, isSupabaseMode } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(req: Request) {
  try {
    const { email } = schema.parse(await req.json());
    if (!isSupabaseMode()) {
      return NextResponse.json({
        ok: true,
        message: "Password reset emails require Supabase Auth configuration.",
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://aestrajets.vercel.app";
    await getSupabaseAuthClient().auth.resetPasswordForEmail(email.toLowerCase(), {
      redirectTo: `${appUrl}/login`,
    });

    // Always return generic success message to prevent email enumeration
    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a password recovery link has been dispatched.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
