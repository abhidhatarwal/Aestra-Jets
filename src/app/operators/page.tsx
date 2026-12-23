import Link from "next/link";
import {
  Plane,
  Compass,
  Building2,
  Briefcase,
  HeartPulse,
  Award,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { loadHomepageContent } from "@/lib/cms/load-homepage";

export const revalidate = 60;

const SERVE_ICONS = [Plane, Compass, Building2, Briefcase, HeartPulse, Award];

export default async function OperatorsInfoPage() {
  const c = await loadHomepageContent(false);
  const operatorBenefits = c.benefits.columns[0]?.items || [];

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10 sm:space-y-14 lg:space-y-16">
          <div>
            <Eyebrow>For Aviation Operators</Eyebrow>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-ivory mt-2.5 sm:mt-3 lg:whitespace-nowrap">
              Your Crew Bench, Without the Overhead.
            </h1>
            <GoldDivider className="my-5 sm:my-7" />
            <p className="text-sm sm:text-base text-ivory-muted leading-relaxed max-w-3xl">
              Source qualified pilots, senior cabin crew, and aviation specialists through a
              structured, verified marketplace with transparent match scoring, booking conflict
              protection, and gateway-ready invoicing.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Link href="/register?role=operator" className="aestra-btn-primary">
                Register Organisation
              </Link>
              <Link href="/how-it-works" className="aestra-btn-secondary">
                See How It Works
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {c.whoWeServe.items.map((s, idx) => {
              const Icon = SERVE_ICONS[idx % SERVE_ICONS.length];
              return (
                <div
                  key={s.title}
                  className="aestra-card p-5 sm:p-6 flex flex-col h-full hover:border-gold-antique/50 transition-colors"
                >
                  <Icon className="w-5 h-5 text-gold-metallic mb-3 sm:mb-4 stroke-[1.5] shrink-0" />
                  <h3 className="font-serif text-xl text-ivory mb-1.5 sm:mb-2">{s.title}</h3>
                  <p className="text-xs text-ivory-muted leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="luxury-frame bg-emerald-dark p-6 sm:p-10">
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory mb-4 sm:mb-6">
              Operational Advantages
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-sm text-ivory-muted">
              {operatorBenefits.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="text-gold-antique shrink-0">◆</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <PublicFooter footerContent={c.footer} />
    </div>
  );
}
