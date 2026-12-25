import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AestraLogo } from "@/components/ui/brand-primitives";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-forest-deep text-ivory flex flex-col items-center justify-center p-6 text-center">
      <Link href="/" className="mb-8 hover:opacity-90 transition-opacity">
        <AestraLogo size="md" showText />
      </Link>
      <p className="text-xs font-medium text-gold-metallic tracking-[0.2em] uppercase">
        404 · Page not found
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-light mt-3 tracking-[-0.02em]">
        Off flight path.
      </h1>
      <p className="text-sm text-ivory-muted mt-3 max-w-sm leading-relaxed">
        The page you requested could not be found or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="aestra-btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Return home
        </Link>
        <Link href="/contact" className="aestra-btn-secondary">
          Contact us
        </Link>
      </div>
    </div>
  );
}
