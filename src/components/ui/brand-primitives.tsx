import Image from "next/image";
import Link from "next/link";
import { cn, humanizeStatus } from "@/lib/utils";
import { ShieldCheck, Clock, AlertCircle, XCircle, CheckCircle2 } from "lucide-react";

/**
 * Preserves the exact supplied Aestra Jets metallic gold logo without redesigning or altering proportions.
 */
export function AestraLogo({
  size = "md",
  showText = false,
  className,
}: {
  size?: "sm" | "md" | "lg" | "hero";
  showText?: boolean;
  className?: string;
}) {
  const dims =
    size === "sm"
      ? "h-10 w-10"
      : size === "lg"
        ? "h-16 w-16"
        : size === "hero"
          ? "h-24 w-24 sm:h-28 sm:w-28"
          : "h-12 w-12";

  return (
    <span className={cn("inline-flex items-center gap-3 min-w-0 max-w-full", className)}>
      <span
        className={cn(
          "relative overflow-hidden rounded-[2px] border border-gold-antique/35 bg-[#091810] flex items-center justify-center shrink-0",
          dims
        )}
      >
        <Image
          src="/images/aestra-logo.jpg"
          alt="Aestra Jets Logo"
          fill
          className="object-cover scale-[1.05]"
          priority={size === "hero" || size === "md"}
        />
      </span>
      {showText && (
        <span className="flex flex-col leading-none min-w-0 flex-1">
          <span className="font-serif text-lg sm:text-xl tracking-[0.05em] text-ivory font-medium leading-tight">
            Aestra <span className="text-gold-metallic">Jets</span>
          </span>
          <span className="text-[8.5px] uppercase tracking-[0.06em] text-ivory-muted mt-1 leading-[1.25] break-words">
            Connecting Aviation&rsquo;s Finest
          </span>
        </span>
      )}
    </span>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-[11px] uppercase tracking-[0.24em] text-gold-metallic font-medium",
        className
      )}
    >
      {children}
    </p>
  );
}

export function GoldDivider({ align = "left", className }: { align?: "left" | "center"; className?: string }) {
  if (align === "center") {
    return <div className={cn("gold-rule w-32 mx-auto", className)} />;
  }
  return <div className={cn("gold-rule-left", className)} />;
}

export function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  const variant =
    ["approved", "verified", "confirmed", "completed", "succeeded", "active", "published", "accepted", "verified_match", "paid"].includes(s)
      ? "bg-emerald-muted/80 text-gold-champagne border-gold-antique/50"
      : ["submitted", "under_review", "pending", "pending_confirmation", "terms_review", "checks_pending", "awaiting_gateway", "pending_provider_config", "shortlisted", "selected", "applied", "qualification_match"].includes(s)
        ? "bg-gold-antique/10 text-gold-metallic border-gold-antique/35"
        : ["rejected", "suspended", "expired", "cancelled", "failed", "disputed", "deactivated"].includes(s)
          ? "bg-red-950/60 text-red-200 border-red-700/50"
          : "bg-forest-rich text-ivory-muted border-border-subtle";

  const Icon =
    ["approved", "verified", "completed", "succeeded"].includes(s)
      ? ShieldCheck
      : ["rejected", "suspended", "failed", "expired", "cancelled"].includes(s)
        ? XCircle
        : ["additional_info_required", "reverification_required", "disputed"].includes(s)
          ? AlertCircle
          : ["confirmed", "active"].includes(s)
            ? CheckCircle2
            : Clock;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 border rounded-[2px] text-[10px] uppercase tracking-[0.14em] font-medium whitespace-nowrap",
        variant
      )}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {humanizeStatus(status)}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="aestra-card p-10 text-center">
      <div className="gold-rule w-20 mx-auto mb-5" />
      <h3 className="font-serif text-2xl text-ivory mb-2">{title}</h3>
      <p className="text-sm text-ivory-muted max-w-md mx-auto leading-relaxed">{description}</p>
      {actionLabel && actionHref && (
        <div className="mt-6">
          <Link href={actionHref} className="aestra-btn-secondary">
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "aestra-card p-5 transition-colors hover:border-gold-antique/50",
        accent && "border-gold-antique/45"
      )}
    >
      <p className="text-[10px] uppercase tracking-[0.18em] text-ivory-muted mb-2">{label}</p>
      <p className="text-2xl sm:text-3xl font-sans font-light text-ivory tabular-nums">{value}</p>
      {hint && <p className="text-xs text-ivory-subtle mt-2">{hint}</p>}
    </div>
  );
}
