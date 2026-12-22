import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: CurrencyCode | string = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function daysUntil(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr).getTime();
  if (Number.isNaN(target)) return null;
  return Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
}

export function humanizeStatus(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

const PERMISSION_LABELS: Record<string, string> = {
  "users.manage": "Users Manage",
  "roles.manage": "Roles Manage",
  "verifications.review": "Verifications Review",
  "operators.verify": "Operators Verify",
  "marketplace.moderate": "Marketplace Moderate",
  "finance.view": "Finance View",
  "finance.manage": "Finance Manage",
  "cms.manage": "Website Manage",
  "settings.manage": "Settings Manage",
  "audit.view": "Audit View",
};

export function formatPermissionLabel(code: string): string {
  if (PERMISSION_LABELS[code]) return PERMISSION_LABELS[code];
  return code
    .replace(/[._]/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export function generateReference(prefix: string): string {
  const yr = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${yr}-${rand}`;
}

export function safeJsonParse<T>(input: unknown, fallback: T): T {
  if (typeof input !== "string" || !input) return fallback;
  try {
    return JSON.parse(input) as T;
  } catch {
    return fallback;
  }
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}
