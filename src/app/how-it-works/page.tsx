import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { WORKFLOW_STEPS } from "@/lib/cms/defaults";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-deep">
      <PublicHeader />
      <main className="flex-1 py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <Eyebrow>How It Works</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-6xl font-light text-ivory mt-3">
            A Streamlined Path to Every Mission
          </h1>
          <GoldDivider className="my-7" />
          <div className="space-y-5 mt-10">
            {WORKFLOW_STEPS.map((step, i) => (
              <div key={step.num} className="aestra-card p-7 flex flex-col sm:flex-row gap-6 items-start">
                <span className="font-serif text-4xl text-gold-metallic w-14 shrink-0 tabular-nums">
                  {step.num}.
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-ivory-subtle mb-1">
                    Stage {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="font-serif text-2xl text-ivory mb-2">{step.title}</h2>
                  <p className="text-sm text-ivory-muted leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-4">
            <Link href="/register?role=operator" className="aestra-btn-primary">Submit a Requirement</Link>
            <Link href="/register?role=professional" className="aestra-btn-secondary">Join the Network</Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
