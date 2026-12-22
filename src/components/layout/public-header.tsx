"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, User } from "lucide-react";
import { AestraLogo } from "@/components/ui/brand-primitives";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/operators", label: "Operators" },
  { href: "/professionals", label: "Crew" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/safety", label: "Safety" },
  { href: "/contact", label: "Contact" },
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/80 bg-forest-deep/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="hover:opacity-90 transition-opacity shrink-0">
          <AestraLogo size="sm" showText />
        </Link>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors",
                pathname === item.href
                  ? "text-gold-champagne"
                  : "text-ivory-muted hover:text-ivory"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/login"
            aria-label="Sign In"
            title="Sign In"
            className="h-10 w-10 flex items-center justify-center rounded-full border border-gold-antique/55 bg-forest-rich/70 text-gold-champagne hover:bg-gold-antique hover:text-forest-deep hover:border-gold-champagne transition-colors"
          >
            <User className="w-4 h-4 stroke-[1.75]" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden h-10 w-10 flex items-center justify-center text-ivory-muted hover:text-gold-champagne border border-border-subtle rounded-[2px]"
            aria-label="Toggle navigation"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border-subtle bg-forest-rich px-5 py-6">
          <nav className="flex flex-col space-y-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-xs uppercase tracking-[0.18em] text-ivory-muted hover:text-gold-champagne py-1.5"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
