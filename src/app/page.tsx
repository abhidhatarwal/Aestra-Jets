import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  Globe,
  Plane,
  Building2,
  Briefcase,
  HeartPulse,
  Award,
  ArrowRight,
  Check,
  Users,
  Compass,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { AestraLogo, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { getDb } from "@/lib/db/sqlite";
import { safeJsonParse } from "@/lib/utils";
import {
  INDUSTRY_CHALLENGES,
  WORKFLOW_STEPS,
  WHO_WE_SERVE,
  PLATFORM_SERVICES,
  WHY_AESTRA_POINTS,
  BENEFITS_COLUMNS,
} from "@/lib/cms/defaults";

export const dynamic = "force-dynamic";

async function loadCmsSection(key: string) {
  try {
    if (isSupabaseMode()) {
      const { data } = await getSupabaseAdmin()
        .from("website_content")
        .select("title, subtitle, body_json, image_url")
        .eq("section_key", key)
        .eq("status", "published")
        .maybeSingle();
      if (!data) return null;
      return {
        title: data.title,
        subtitle: data.subtitle,
        body: (data.body_json || {}) as Record<string, unknown>,
        imageUrl: data.image_url,
      };
    }
    const db = getDb();
    const row = db
      .prepare("SELECT title, subtitle, body_json, image_url FROM website_content WHERE section_key = ? AND status = 'published' LIMIT 1")
      .get(key) as { title: string; subtitle: string; body_json: string; image_url: string | null } | undefined;
    if (!row) return null;
    return {
      title: row.title,
      subtitle: row.subtitle,
      body: safeJsonParse<Record<string, unknown>>(row.body_json, {}),
      imageUrl: row.image_url,
    };
  } catch {
    return null;
  }
}

const SERVE_ICONS = [Plane, Compass, Building2, Briefcase, Users, HeartPulse, Award];

export default async function HomePage() {
  const [hero, intro, vision, ctaFinal] = await Promise.all([
    loadCmsSection("hero"),
    loadCmsSection("intro"),
    loadCmsSection("vision"),
    loadCmsSection("cta_final"),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />

      <main className="flex-1">
        {/* SECTION 1: CINEMATIC HERO */}
        <section className="relative min-h-[88vh] flex items-center overflow-hidden border-b border-gold-antique/25">
          <Image
            src={hero?.imageUrl || "/images/hero-jet.jpg"}
            alt="Ultra-long-range business jet on tarmac at twilight"
            fill
            priority
            className="object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-deep/85 via-forest-deep/65 to-forest-deep" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/60 to-transparent" />

          {/* Brochure-inspired double gold corner frame */}
          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 w-full">
            <div className="luxury-frame max-w-3xl bg-forest-deep/55 backdrop-blur-[2px] p-8 sm:p-14">
              <div className="flex items-center gap-4 mb-8">
                <AestraLogo size="lg" />
                <div>
                  <Eyebrow>Private Aviation Workforce Solutions</Eyebrow>
                  <p className="text-xs text-ivory-muted tracking-[0.14em] mt-1">
                    Verified pilots. Verified crew. Global standards.
                  </p>
                </div>
              </div>

              <h1 className="font-serif text-4xl sm:text-6xl lg:text-[64px] font-light leading-[1.05] text-ivory tracking-[-0.01em]">
                {hero?.title || "Redefining Aviation Workforce."}
              </h1>

              <p className="mt-6 text-base sm:text-lg text-ivory-muted font-light leading-relaxed max-w-2xl">
                {hero?.subtitle ||
                  "Connecting exceptional aviation professionals with the world's most discerning aviation operators."}
              </p>

              <p className="mt-6 font-serif italic text-gold-metallic text-lg sm:text-xl">
                &ldquo;We do not sell flights. We supply the people who make them possible.&rdquo;
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <Link href="/register?role=operator" className="aestra-btn-primary">
                  Find Aviation Professionals
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/register?role=professional" className="aestra-btn-secondary">
                  Join Our Professional Network
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: INTRODUCTION */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl">
              <Eyebrow>The Platform</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {intro?.title || "Aviation Workforce, On Demand."}
              </h2>
              <GoldDivider className="my-6" />
              <p className="text-base text-ivory-muted leading-relaxed">
                {intro?.subtitle ||
                  "Aestra Jets connects verified pilots, cabin crew and aviation professionals with aviation operators through a flexible, technology-enabled workforce platform."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14">
              {[
                {
                  icon: Clock,
                  label: "OPERATIONAL TEMPO",
                  title: "24/7 Availability",
                  desc: "Digital requirement publishing, structured search, and scheduling workflows built around round-the-clock business aviation demands.",
                },
                {
                  icon: ShieldCheck,
                  label: "HUMAN REVIEW STANDARD",
                  title: "Verified Professionals",
                  desc: "Uploaded licences, medicals, type ratings, training records, and identity documents undergo authorised human review before approval.",
                },
                {
                  icon: Globe,
                  label: "EXPANDING INFRASTRUCTURE",
                  title: "Global Network",
                  desc: "Architected across DGCA, EASA, FAA, and ICAO compliance fields to support regional and international aviation staffing as the network grows.",
                },
              ].map((item) => (
                <div key={item.title} className="aestra-card p-8 hover:border-gold-antique/50 transition-colors">
                  <item.icon className="w-6 h-6 text-gold-metallic mb-6 stroke-[1.5]" />
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-antique mb-2">
                    {item.label}
                  </p>
                  <h3 className="font-serif text-2xl text-ivory mb-3">{item.title}</h3>
                  <p className="text-sm text-ivory-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: THE INDUSTRY CHALLENGE */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <Eyebrow>Industry Context</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                What&rsquo;s Holding Business Aviation Back?
              </h2>
              <GoldDivider align="center" className="mt-6" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {INDUSTRY_CHALLENGES.map((c) => (
                <div
                  key={c.num}
                  className="bg-forest-surface border border-border-subtle p-7 rounded-[2px] hover:border-gold-antique/45 transition-colors"
                >
                  <span className="font-serif italic text-3xl text-gold-metallic tabular-nums">
                    {c.num}
                  </span>
                  <h3 className="font-serif text-2xl text-ivory mt-4 mb-2">{c.title}</h3>
                  <p className="text-sm text-ivory-muted leading-relaxed">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: OUR SOLUTION (6-STEP WORKFLOW) */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
              <div>
                <Eyebrow>Our Solution</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                  A Streamlined Path to Every Mission.
                </h2>
                <GoldDivider className="mt-6" />
              </div>
              <Link href="/how-it-works" className="aestra-btn-secondary shrink-0">
                Explore Full Lifecycle
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              {WORKFLOW_STEPS.map((step, i) => (
                <div key={step.num} className="relative aestra-card p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-serif text-2xl text-gold-champagne">{step.num}.</span>
                      <span className="text-[10px] tracking-[0.16em] text-ivory-subtle tabular-nums">
                        0{i + 1}/06
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-ivory mb-2 leading-snug">{step.title}</h3>
                    <p className="text-xs text-ivory-muted leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="h-[1px] w-8 bg-gold-antique/40 mt-5" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* VISUAL EDITORIAL SPLIT */}
        <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-border-subtle">
          <div className="relative min-h-[380px] lg:min-h-[500px]">
            <Image
              src="/images/cockpit-crew.jpg"
              alt="Private business jet cockpit crew at night"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-forest-deep/75 lg:to-forest-deep/90" />
          </div>
          <div className="bg-forest-deep p-10 sm:p-16 flex flex-col justify-center">
            <Eyebrow>Built on Trust</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-3 leading-tight">
              Rigorous Screening. Zero Shortcuts. Complete Audit Trails.
            </h2>
            <GoldDivider className="my-6" />
            <p className="text-sm text-ivory-muted leading-relaxed max-w-lg mb-8">
              Every uploaded licence, medical certificate, simulator check, and identity document is
              logged under immutable reviewer audit history with expiry tracking. A high match score
              never overrides mandatory safety requirements — final operational suitability is
              always confirmed by authorised operator personnel.
            </p>
            <div>
              <Link href="/safety" className="aestra-btn-secondary">
                Read Safety & Verification Standard
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 5: WHO WE SERVE */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <Eyebrow>Who We Serve</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                Tailored for Business Aviation Operations.
              </h2>
              <GoldDivider className="mt-6" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WHO_WE_SERVE.map((cat, idx) => {
                const Icon = SERVE_ICONS[idx % SERVE_ICONS.length];
                return (
                  <div
                    key={cat.title}
                    className="aestra-card p-6 hover:border-gold-antique/50 transition-colors"
                  >
                    <Icon className="w-5 h-5 text-gold-metallic mb-4 stroke-[1.5]" />
                    <h3 className="font-serif text-xl text-ivory mb-2">{cat.title}</h3>
                    <p className="text-xs text-ivory-muted leading-relaxed">{cat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 6: TEN SERVICES */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <Eyebrow>Our Services</Eyebrow>
                <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                  A Complete Workforce Ecosystem.
                </h2>
                <GoldDivider className="mt-6" />
              </div>
              <Link href="/services" className="text-xs uppercase tracking-[0.18em] text-gold-champagne hover:text-ivory inline-flex items-center gap-2">
                View All Services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {PLATFORM_SERVICES.map((svc, idx) => (
                <Link
                  key={svc.slug}
                  href={`/services#${svc.slug}`}
                  className="bg-forest-surface border border-border-subtle p-5 rounded-[2px] hover:border-gold-antique/55 transition-colors group"
                >
                  <span className="text-[10px] text-gold-antique tabular-nums tracking-[0.2em]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif text-xl text-ivory mt-2 mb-2 group-hover:text-gold-champagne transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-ivory-muted leading-relaxed">{svc.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7: WHY AESTRA JETS */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <Eyebrow>Why Aestra Jets</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                Precision Engineered for Discerning Flight Departments.
              </h2>
              <GoldDivider className="my-6" />
              <div className="relative h-64 w-full border border-gold-antique/25 rounded-[2px] overflow-hidden">
                <Image
                  src="/images/jet-cabin.jpg"
                  alt="Luxury private business jet cabin interior"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WHY_AESTRA_POINTS.map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-3.5 border border-border-subtle bg-forest-surface px-5 py-4 rounded-[2px]"
                >
                  <Check className="w-4 h-4 text-gold-metallic shrink-0" />
                  <span className="text-sm text-ivory tracking-[0.02em]">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: BENEFITS (3 COLUMNS) */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <Eyebrow>Two Sides of One Standard</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                Built for Operators. Trusted by Professionals.
              </h2>
              <GoldDivider align="center" className="mt-6" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {BENEFITS_COLUMNS.map((col) => (
                <div key={col.heading} className="luxury-frame bg-emerald-dark p-8">
                  <h3 className="font-serif text-2xl text-ivory mb-2">{col.heading}</h3>
                  <p className="font-serif italic text-gold-metallic text-base mb-6">
                    &ldquo;{col.tagline}&rdquo;
                  </p>
                  <ul className="space-y-3">
                    {col.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-ivory-muted">
                        <span className="text-gold-antique mt-1 text-[10px]">◆</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 9: HOW TO JOIN — DUAL CTA PANELS */}
        <section className="py-24 bg-forest-deep border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="aestra-card p-10 sm:p-12 flex flex-col justify-between">
              <div>
                <Eyebrow>For Aviation Operators</Eyebrow>
                <h3 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-3">
                  Find the Right Crew for Your Next Mission.
                </h3>
                <p className="text-sm text-ivory-muted mt-4 leading-relaxed">
                  Register your flight department or charter organisation, complete verification,
                  and unlock structured crew search, transparent match scoring, and end-to-end
                  booking management.
                </p>
              </div>
              <div className="mt-8">
                <Link href="/register?role=operator" className="aestra-btn-primary">
                  Register as Operator
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="aestra-card p-10 sm:p-12 flex flex-col justify-between border-gold-antique/35">
              <div>
                <Eyebrow>For Pilots & Cabin Crew</Eyebrow>
                <h3 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-3">
                  Your Next Aviation Opportunity Starts Here.
                </h3>
                <p className="text-sm text-ivory-muted mt-4 leading-relaxed">
                  Build your verified professional dossier, manage document expiry dates, publish
                  your availability calendar, and connect directly with verified operators.
                </p>
              </div>
              <div className="mt-8">
                <Link href="/register?role=professional" className="aestra-btn-secondary">
                  Join as Professional
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10: VISION */}
        <section className="py-24 bg-forest-rich border-b border-border-subtle">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <Eyebrow>{vision?.title || "Our Vision"}</Eyebrow>
            <GoldDivider align="center" className="my-7" />
            <blockquote className="font-serif text-2xl sm:text-4xl font-light text-ivory leading-relaxed">
              &ldquo;
              {vision?.subtitle ||
                "To become the world's most trusted aviation workforce platform — connecting exceptional aviation professionals with operators across the globe, while redefining how business aviation manages its workforce."}
              &rdquo;
            </blockquote>
            <p className="font-serif italic text-gold-metallic text-lg mt-8">
              Every professional, verified. Every flight, assured.
            </p>
          </div>
        </section>

        {/* SECTION 11: FINAL CTA */}
        <section className="py-24 bg-forest-deep">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="luxury-frame bg-emerald-dark p-10 sm:p-16 text-center">
              <Eyebrow>Begin the Conversation</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl text-ivory font-light mt-3">
                {ctaFinal?.title || "Every Mission Deserves the Right Crew."}
              </h2>
              <p className="text-sm text-ivory-muted max-w-xl mx-auto mt-5 leading-relaxed">
                {ctaFinal?.subtitle ||
                  "Connect with the Aestra Jets platform to source qualified flight crew or position yourself for flexible global assignments."}
              </p>
              <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/register?role=operator" className="aestra-btn-primary">
                  Find Professionals
                </Link>
                <Link href="/register?role=professional" className="aestra-btn-secondary">
                  Join Aestra Jets
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
