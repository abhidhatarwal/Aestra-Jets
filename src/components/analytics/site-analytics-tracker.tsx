"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "aestra_anon_sid_v1";
const INTERNAL_PREFIXES = ["/admin", "/operator", "/professional", "/api"];

function getSessionId(): string {
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `mem-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function detectDevice(): "desktop" | "mobile" | "tablet" {
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function detectSource(): { source: string; campaign: string } {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    const utmCampaign = params.get("utm_campaign") || "";
    if (utmSource) return { source: utmSource.trim(), campaign: utmCampaign.trim() };

    const ref = document.referrer;
    if (!ref) return { source: "Direct", campaign: utmCampaign };
    const refUrl = new URL(ref);
    if (refUrl.hostname === window.location.hostname) {
      return { source: "Direct", campaign: utmCampaign };
    }
    const host = refUrl.hostname.replace(/^www\./, "");
    if (/google\./.test(host)) return { source: "Google Search", campaign: utmCampaign };
    if (/bing\./.test(host)) return { source: "Bing Search", campaign: utmCampaign };
    if (/linkedin\./.test(host)) return { source: "LinkedIn", campaign: utmCampaign };
    if (/instagram\./.test(host)) return { source: "Instagram", campaign: utmCampaign };
    if (/facebook\.|fb\./.test(host)) return { source: "Facebook", campaign: utmCampaign };
    if (/twitter\.|x\.com|t\.co/.test(host)) return { source: "X / Twitter", campaign: utmCampaign };
    if (/whatsapp/.test(host)) return { source: "WhatsApp", campaign: utmCampaign };
    if (/youtube\./.test(host)) return { source: "YouTube", campaign: utmCampaign };
    return { source: host, campaign: utmCampaign };
  } catch {
    return { source: "Direct", campaign: "" };
  }
}

function sendEvent(payload: Record<string, unknown>, preferBeacon = false) {
  const body = JSON.stringify(payload);
  if (preferBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/track", blob)) return;
    } catch {
      // fall through to fetch
    }
  }
  fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function SiteAnalyticsTracker() {
  const pathname = usePathname() || "/";
  const startRef = useRef<number>(Date.now());
  const activeMsRef = useRef<number>(0);
  const maxScrollRef = useRef<number>(0);
  const sentForPathRef = useRef<boolean>(false);

  useEffect(() => {
    if (INTERNAL_PREFIXES.some((p) => pathname.startsWith(p))) return;

    const sid = getSessionId();
    const device = detectDevice();
    const { source, campaign } = detectSource();

    startRef.current = Date.now();
    activeMsRef.current = 0;
    maxScrollRef.current = 0;
    sentForPathRef.current = false;

    sendEvent({
      type: "pageview",
      sid,
      path: pathname,
      source,
      device,
      utmCampaign: campaign,
    });

    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        maxScrollRef.current = 100;
        return;
      }
      const pct = Math.round((window.scrollY / total) * 100);
      if (pct > maxScrollRef.current) maxScrollRef.current = Math.min(pct, 100);
    };

    const flushEngagement = (preferBeacon = false) => {
      if (sentForPathRef.current) return;
      if (document.visibilityState === "visible") {
        activeMsRef.current += Date.now() - startRef.current;
        startRef.current = Date.now();
      }
      const durationSec = Math.round(activeMsRef.current / 1000);
      if (durationSec < 1 && maxScrollRef.current < 10) return;
      activeMsRef.current = 0;
      sentForPathRef.current = true;
      sendEvent(
        {
          type: "engage",
          sid,
          path: pathname,
          source,
          device,
          durationSec,
          scrollPct: maxScrollRef.current,
        },
        preferBeacon
      );
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        activeMsRef.current += Date.now() - startRef.current;
        flushEngagement(true);
      } else {
        startRef.current = Date.now();
        sentForPathRef.current = false;
      }
    };

    const onPageHide = () => flushEngagement(true);

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest("a, button") as HTMLElement | null;
      if (!el) return;
      const explicit = el.getAttribute("data-track-label");
      const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") || "" : "";
      const text = (explicit || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (!text) return;

      // Capture high-signal interactions (CTAs, brochure, email, register, key nav)
      const isInteresting =
        Boolean(explicit) ||
        el.className.toString().includes("aestra-btn") ||
        href.includes("/register") ||
        href.includes("/api/brochure") ||
        href.startsWith("mailto:") ||
        href.startsWith("/contact");
      if (!isInteresting) return;

      sendEvent({
        type: "click",
        sid,
        path: pathname,
        source,
        device,
        label: text,
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("click", onClick);

    return () => {
      flushEngagement(true);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("click", onClick);
    };
  }, [pathname]);

  return null;
}
