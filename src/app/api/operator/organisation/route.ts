import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { operatorOrgSchema } from "@/lib/validation/schemas";
import { logAudit, notifyAdmins } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireRoles(["operator", "super_admin", "admin_staff"]);
    if (!user.organisationId) return NextResponse.json({ organisation: null, documents: [], members: [] });
    const sb = getSupabaseAdmin();
    const [{ data: org }, { data: documents }, { data: members }] = await Promise.all([
      sb.from("operator_organisations").select("*").eq("id", user.organisationId).maybeSingle(),
      sb.from("professional_documents").select("*").eq("organisation_id", user.organisationId).is("deleted_at", null).order("created_at", { ascending: false }),
      sb.from("organisation_members").select("id, member_role, users(full_name, email, status)").eq("organisation_id", user.organisationId),
    ]);
    return NextResponse.json({ organisation: org, documents: documents || [], members: members || [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRoles(["operator"]);
    if (!user.organisationId) return NextResponse.json({ error: "Organisation not found." }, { status: 404 });
    const body = await req.json();
    const sb = getSupabaseAdmin();

    if (body.action === "submit_for_verification") {
      await sb.from("operator_organisations").update({ verification_status: "submitted" }).eq("id", user.organisationId);
      await notifyAdmins("verification", "Operator Organisation Submitted", `${user.fullName} submitted their organisation for review.`, "/admin/verifications");
      await logAudit({ actorUserId: user.id, action: "operator.submitted_for_verification", entityType: "operator_organisation", entityId: user.organisationId });
      return NextResponse.json({ ok: true, verificationStatus: "submitted" });
    }

    const parsed = operatorOrgSchema.parse(body);
    const { error } = await sb.from("operator_organisations").update({
      company_name: parsed.companyName,
      registration_number: parsed.registrationNumber ?? null,
      organisation_type: parsed.organisationType,
      country: parsed.country,
      office_address: parsed.officeAddress ?? null,
      website: parsed.website ?? null,
      company_email: parsed.companyEmail.toLowerCase(),
      authorised_representative: parsed.authorisedRepresentative,
      contact_number: parsed.contactNumber ?? null,
      aoc_number: parsed.aocNumber ?? null,
      tax_identifier: parsed.taxIdentifier ?? null,
    }).eq("id", user.organisationId);
    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });

    await logAudit({ actorUserId: user.id, action: "operator.organisation_updated", entityType: "operator_organisation", entityId: user.organisationId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
