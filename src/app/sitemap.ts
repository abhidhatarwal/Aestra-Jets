import type { MetadataRoute } from "next";
import { LEGAL_NAV_LIST } from "@/lib/legal/documents";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.aestrajets.com";
  const now = new Date();

  const staticRoutes = [
    { path: "", priority: 1.0, freq: "weekly" as const },
    { path: "/about", priority: 0.8, freq: "monthly" as const },
    { path: "/services", priority: 0.85, freq: "monthly" as const },
    { path: "/operators", priority: 0.9, freq: "monthly" as const },
    { path: "/aircraft", priority: 0.9, freq: "monthly" as const },
    { path: "/how-it-works", priority: 0.85, freq: "monthly" as const },
    { path: "/careers", priority: 0.6, freq: "monthly" as const },
    { path: "/contact", priority: 0.8, freq: "monthly" as const },
    { path: "/faq", priority: 0.7, freq: "monthly" as const },
    { path: "/legal", priority: 0.4, freq: "yearly" as const },
  ];

  const legalRoutes = LEGAL_NAV_LIST.map((item) => ({
    url: `${baseUrl}/legal/${item.slug}`,
    lastModified: now,
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${baseUrl}${r.path}`,
      lastModified: now,
      changeFrequency: r.freq,
      priority: r.priority,
    })),
    ...legalRoutes,
  ];
}
