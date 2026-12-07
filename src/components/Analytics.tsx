"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "../lib/site";
import { CONSENT_EVENT, flush, track } from "../lib/track";

const { metaPixel, ga4 } = site.analytics;
const enabled = !!(metaPixel || ga4);
const KEY = "consent";
// Durée de validité du choix (recommandations CNIL) : 13 mois si accepté,
// 6 mois si refusé, puis la question est reposée.
const MONTH = 30 * 24 * 3600 * 1000;
const TTL = { granted: 13 * MONTH, denied: 6 * MONTH };
type Choice = keyof typeof TTL;

function readChoice(): Choice | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as { v: Choice; t: number } | null;
    if (c && c.v in TTL && Date.now() - c.t < TTL[c.v]) return c.v;
  } catch {}
  return null;
}

type W = Window & { fbq?: unknown; _fbq?: unknown; dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };

function load() {
  const w = window as W;
  if (ga4 && !w.gtag) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() { (w.dataLayer as unknown[]).push(arguments); }; // eslint-disable-line prefer-rest-params
    // Consent Mode v2 : le script n'est chargé qu'après acceptation
    w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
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
  flush();
}

// Mesure : bannière de consentement (CNIL), Meta Pixel, GA4 et conversions.
// Sans identifiant renseigné dans site.analytics, rien n'est chargé ni affiché.
export default function Analytics() {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const v = readChoice();
    let raf = 0;
    if (v === "granted") load();
    else if (!v) raf = requestAnimationFrame(() => setAsk(true));
    const reopen = () => setAsk(true);
    addEventListener(CONSENT_EVENT, reopen);
    return () => { cancelAnimationFrame(raf); removeEventListener(CONSENT_EVENT, reopen); };
  }, []);

  // ViewContent : haut de la section tarifs arrivé à mi-écran (la section
  // dépasse 5 écrans sur téléphone : pas de seuil en pourcentage)
  // Schedule : rendez-vous Calendly pris
  useEffect(() => {
    const t = document.getElementById("tarifs");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { track("ViewContent", { content_name: "Tarifs" }); io.disconnect(); } }, { rootMargin: "0px 0px -50% 0px" });
    if (t) io.observe(t);
    const onMsg = (e: MessageEvent) => {
      if (e.origin === "https://calendly.com" && (e.data as { event?: string })?.event === "calendly.event_scheduled") track("Schedule");
    };
    addEventListener("message", onMsg);
    return () => { io.disconnect(); removeEventListener("message", onMsg); };
  }, []);

  const choose = (ok: boolean) => {
    try { localStorage.setItem(KEY, JSON.stringify({ v: ok ? "granted" : "denied", t: Date.now() })); } catch {}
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
        <button type="button" onClick={() => choose(true)} className="btn min-h-11 justify-center">Accepter</button>
      </div>
    </div>
  );
}

export function CookieLink({ className }: { className?: string }) {
  if (!enabled) return null;
  return <button type="button" onClick={() => dispatchEvent(new Event(CONSENT_EVENT))} className={className}>Cookies</button>;
}
