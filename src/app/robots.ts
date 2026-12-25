import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/operator", "/professional", "/api", "/login", "/register"],
      },
    ],
    sitemap: "https://www.aestrajets.com/sitemap.xml",
  };
}
