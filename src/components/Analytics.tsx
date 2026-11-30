"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "../lib/site";
import { CONSENT_EVENT, track } from "../lib/track";

const { metaPixel, ga4 } = site.analytics;
const enabled = !!(metaPixel || ga4);
const KEY = "consent";

type W = Window & { fbq?: unknown; _fbq?: unknown; dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };

function load() {
  const w = window as W;
  if (ga4 && !w.gtag) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() { (w.dataLayer as unknown[]).push(arguments); }; // eslint-disable-line prefer-rest-params
    w.gtag("js", new Date());
    w.gtag("config", ga4);
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${ga4}`;
    document.head.append(s);
  }
  if (metaPixel && !w.fbq) {
    // Code de base Meta Pixel (file d'attente avant chargement du script)
    const q: { (...a: unknown[]): void; queue: unknown[]; callMethod?: (...a: unknown[]) => void; push?: unknown; loaded?: boolean; version?: string } =
      Object.assign((...a: unknown[]) => { if (q.callMethod) q.callMethod(...a); else q.queue.push(a); }, { queue: [] as unknown[] });
    q.push = q; q.loaded = true; q.version = "2.0";
    w.fbq = w._fbq = q;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/fr_FR/fbevents.js";
    document.head.append(s);
    q("init", metaPixel);
    q("track", "PageView");
  }
}

// Mesure : bannière de consentement (CNIL), Meta Pixel, GA4 et conversions.
// Sans identifiant renseigné dans site.analytics, rien n'est chargé ni affiché.
export default function Analytics() {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let v: string | null = null;
    try { v = localStorage.getItem(KEY); } catch {}
    let raf = 0;
    if (v === "granted") load();
    else if (v !== "denied") raf = requestAnimationFrame(() => setAsk(true));
    const reopen = () => setAsk(true);
    addEventListener(CONSENT_EVENT, reopen);
    return () => { cancelAnimationFrame(raf); removeEventListener(CONSENT_EVENT, reopen); };
  }, []);

  // ViewContent : section tarifs vue / Schedule : rendez-vous Calendly pris
  useEffect(() => {
    const t = document.getElementById("tarifs");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { track("ViewContent", { content_name: "Tarifs" }); io.disconnect(); } }, { threshold: 0.25 });
    if (t) io.observe(t);
    const onMsg = (e: MessageEvent) => {
      if (e.origin === "https://calendly.com" && (e.data as { event?: string })?.event === "calendly.event_scheduled") track("Schedule");
    };
    addEventListener("message", onMsg);
    return () => { io.disconnect(); removeEventListener("message", onMsg); };
  }, []);

  const choose = (ok: boolean) => {
    try { localStorage.setItem(KEY, ok ? "granted" : "denied"); } catch {}
    setAsk(false);
    if (ok) load();
    else if ((window as W).fbq || (window as W).gtag) location.reload();
  };

  if (!ask) return null;
  return (
    <div role="dialog" aria-label="Cookies" className="fixed inset-x-3 bottom-[4.25rem] z-[60] border border-line2 bg-bg p-4 shadow-2xl sm:inset-x-auto sm:right-6 sm:max-w-md md:bottom-6">
      <p className="mono text-accent">Cookies</p>
      <p className="mt-2 text-sm leading-relaxed">
        Avec votre accord, nous mesurons l&apos;audience (Google Analytics) et l&apos;efficacité de nos publicités (Meta).
        Rien n&apos;est déposé si vous refusez.{" "}
        <Link href="/mentions-legales#cookies" className="underline underline-offset-2 hover:text-accent">En savoir plus</Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => choose(false)} className="btn min-h-11 justify-center">Refuser</button>
        <button type="button" onClick={() => choose(true)} className="btn btn-solid min-h-11 justify-center">Accepter</button>
      </div>
    </div>
  );
}

export function CookieLink({ className }: { className?: string }) {
  if (!enabled) return null;
  return <button type="button" onClick={() => dispatchEvent(new Event(CONSENT_EVENT))} className={className}>Cookies</button>;
}
