import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireRoles(["operator"]);
    if (!user.organisationId) return NextResponse.json({ saved: [] });
    const { data } = await getSupabaseAdmin()
      .from("saved_professionals")
      .select("*, professional_profiles(category, headline, current_location, verification_status, users(full_name))")
      .eq("organisation_id", user.organisationId)
      .order("created_at", { ascending: false });
    return NextResponse.json({ saved: data || [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["operator"]);
    if (!user.organisationId) return NextResponse.json({ error: "Organisation required." }, { status: 400 });
    const body = await req.json();
    const professionalId = String(body.professionalId || "");
    if (!professionalId) return NextResponse.json({ error: "professionalId required." }, { status: 400 });
    await getSupabaseAdmin().from("saved_professionals").upsert(
      {
        organisation_id: user.organisationId,
        professional_id: professionalId,
        saved_by: user.id,
        list_name: String(body.listName || "General Shortlist"),
        notes: body.notes || null,
      },
      { onConflict: "organisation_id,professional_id" }
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireRoles(["operator"]);
    const { searchParams } = new URL(req.url);
    const professionalId = searchParams.get("professionalId");
    if (!user.organisationId || !professionalId) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    await getSupabaseAdmin().from("saved_professionals").delete().eq("organisation_id", user.organisationId).eq("professional_id", professionalId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
