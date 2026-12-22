import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { BENEFITS_COLUMNS } from "@/lib/cms/defaults";

export default function ProfessionalsInfoPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="max-w-3xl">
            <Eyebrow>For Pilots & Cabin Crew</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-6xl font-light text-ivory mt-3">
              Fly Further, On Your Own Terms.
            </h1>
            <GoldDivider className="my-7" />
            <p className="text-base text-ivory-muted leading-relaxed">
              Manage your licences, aircraft type ratings, medical certificates, and availability
              calendar inside a single discreet portal built for business aviation professionals.
              Sensitive documents and licence numbers are never exposed publicly.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/register?role=professional" className="aestra-btn-primary">Create Crew Profile</Link>
              <Link href="/login" className="aestra-btn-secondary">Crew Portal Sign In</Link>
            </div>
          </div>

          <div className="luxury-frame bg-emerald-dark p-10">
            <h2 className="font-serif text-3xl text-ivory mb-6">Built Around Your Career</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-ivory-muted">
              {BENEFITS_COLUMNS[1].items.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="text-gold-antique">◆</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
