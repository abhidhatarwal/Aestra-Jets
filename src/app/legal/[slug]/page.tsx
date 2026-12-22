import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

const LEGAL_DOCS: Record<string, { title: string; sections: string[] }> = {
  privacy: {
    title: "Privacy Policy (Template — Legal Review Required)",
    sections: [
      "Aestra Jets collects personal, professional, and organisational information strictly necessary to operate the aviation workforce marketplace, verify uploaded documents, administer bookings, and process payments.",
      "Sensitive identity documents, pilot licences, and medical certificates are stored inside access-controlled private storage buckets and are never exposed in public search results.",
      "You may request access, correction, export, or deletion of your personal data subject to applicable legal, tax, and aviation audit-retention obligations.",
    ],
  },
  terms: {
    title: "Terms & Conditions (Template — Legal Review Required)",
    sections: [
      "Aestra Jets operates a technology-enabled marketplace connecting aviation professionals with independent aviation operators. Aestra Jets does not operate aircraft, hold an Air Operator Certificate, issue aviation licences, or act as a regulatory authority.",
      "Final confirmation of regulatory compliance, licence validity, medical fitness, duty-time limits, and operational suitability remains the sole responsibility of authorised operator personnel.",
      "Users must provide accurate information and may not misrepresent credentials, bypass verification workflows, or attempt unauthorised access to other accounts.",
    ],
  },
  cookies: {
    title: "Cookie Policy (Template — Legal Review Required)",
    sections: [
      "Aestra Jets uses strictly necessary HTTP-only session cookies to authenticate users securely and protect private portal routes.",
      "Optional analytics or preference cookies are disabled unless explicitly configured and consented to by the user.",
    ],
  },
  "operator-agreement": {
    title: "Operator Agreement (Template — Legal Review Required)",
    sections: [
      "Operators must hold legitimate authority to engage aviation personnel and submit accurate organisational credentials for verification prior to full marketplace access.",
      "Operators agree to honour confirmed commercial terms, respect booking conflict policies, and conduct independent pre-flight regulatory checks prior to every mission.",
    ],
  },
  "professional-agreement": {
    title: "Professional Registration Agreement (Template — Legal Review Required)",
    sections: [
      "Aviation professionals warrant that all uploaded licences, ratings, medical certificates, logbook totals, and employment histories are genuine and current.",
      "Expired or superseded credentials must be promptly updated. Document verification by Aestra Jets does not constitute an employment guarantee or regulatory approval.",
    ],
  },
  "refund-policy": {
    title: "Payment & Refund Policy (Template — Legal Review Required)",
    sections: [
      "All assignment pricing, platform service fees, applicable taxes, and payout amounts are presented transparently prior to booking confirmation.",
      "Transactions are confirmed exclusively through verified payment provider webhooks. Cancellation and refund eligibility follows the agreed booking terms and applicable commercial policy.",
    ],
  },
};

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug] || LEGAL_DOCS.terms;

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
          <div>
            <Eyebrow>Legal & Governance</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-ivory mt-3">
              {doc.title}
            </h1>
            <GoldDivider className="my-6" />
            <p className="text-xs uppercase tracking-[0.16em] text-gold-metallic border border-gold-antique/35 bg-gold-antique/10 px-4 py-2.5 inline-block rounded-[2px]">
              Draft Template — Must be reviewed by qualified legal counsel before production publication
            </p>
          </div>
          <div className="aestra-card p-8 sm:p-10 space-y-6 text-sm text-ivory-muted leading-relaxed">
            {doc.sections.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
