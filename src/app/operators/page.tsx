import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { BENEFITS_COLUMNS, WHO_WE_SERVE } from "@/lib/cms/defaults";

export default function OperatorsInfoPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="max-w-3xl">
            <Eyebrow>For Aviation Operators</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-6xl font-light text-ivory mt-3">
              Your Crew Bench, Without the Overhead.
            </h1>
            <GoldDivider className="my-7" />
            <p className="text-base text-ivory-muted leading-relaxed">
              Source qualified pilots, senior cabin crew, and aviation specialists through a
              structured, verified marketplace with transparent match scoring, booking conflict
              protection, and gateway-ready invoicing.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/register?role=operator" className="aestra-btn-primary">Register Organisation</Link>
              <Link href="/login" className="aestra-btn-secondary">Operator Portal Sign In</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHO_WE_SERVE.map((s) => (
              <div key={s.title} className="aestra-card p-6">
                <h3 className="font-serif text-xl text-ivory mb-2">{s.title}</h3>
                <p className="text-xs text-ivory-muted leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="luxury-frame bg-emerald-dark p-10">
            <h2 className="font-serif text-3xl text-ivory mb-6">Operational Advantages</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-ivory-muted">
              {BENEFITS_COLUMNS[0].items.map((item) => (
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
