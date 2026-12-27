"use client";

import { useEffect } from "react";

const RELOAD_KEY = "aestra_css_reload_ts";

/**
 * Recovers automatically if Safari/browser serves stale cached HTML pointing
 * to a previous Vercel deployment's removed CSS chunk (404).
 * Guarded by sessionStorage so it can trigger at most once per 30 seconds.
 */
export function CssChunkGuard() {
  useEffect(() => {
    const triggerSafeReload = () => {
      try {
        const lastReload = Number(window.sessionStorage.getItem(RELOAD_KEY) || "0");
        if (Date.now() - lastReload < 30_000) return;
        window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
      } catch {
        // Ignore storage errors
      }
    };

    const checkMissingStyles = () => {
      try {
        const links = Array.from(
          document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href*="/_next/static/css/"]')
        );
        if (links.length === 0) return;

        // Every linked Next.js CSS chunk should have loaded rules in document.styleSheets
        const loadedCount = Array.from(document.styleSheets).filter((sheet) => {
          if (!sheet.href || !sheet.href.includes("/_next/static/css/")) return false;
          try {
            return sheet.cssRules.length > 0;
          } catch {
            // Same-origin sheets shouldn't throw; treat inaccessible as loaded to avoid loops
            return true;
          }
        }).length;

        if (loadedCount === 0) {
          triggerSafeReload();
        }
      } catch {
        // Ignore errors
      }
    };

    const onError = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (
        target instanceof HTMLLinkElement &&
        target.rel === "stylesheet" &&
        target.href.includes("/_next/static/css/")
      ) {
        triggerSafeReload();
      }
    };

    window.addEventListener("error", onError, true);
    const timer = window.setTimeout(checkMissingStyles, 600);
    return () => {
      window.removeEventListener("error", onError, true);
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
