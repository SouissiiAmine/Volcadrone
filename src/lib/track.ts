// Conversions envoyées à Meta Pixel et Google Analytics 4, uniquement si les
// scripts ont été chargés (identifiants renseignés + consentement accordé).
// Avant le choix du visiteur, elles attendent en mémoire : envoyées s'il
// accepte (flush), oubliées s'il refuse ou quitte la page.
type Conversion = "ViewContent" | "Lead" | "Schedule";

const ga4Names: Record<Conversion, string> = {
  ViewContent: "view_pricing",
  Lead: "generate_lead",
  Schedule: "schedule_appointment",
};

type W = Window & { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void };

type Params = Record<string, string | number>;
let pending: [Conversion, Params][] = [];

export function track(name: Conversion, params: Params = {}) {
  const w = window as W;
  if (!w.fbq && !w.gtag) { pending.push([name, params]); return; }
  w.fbq?.("track", name, params);
  w.gtag?.("event", ga4Names[name], params);
}

export function flush() {
  const q = pending;
  pending = [];
  q.forEach(([n, p]) => track(n, p));
}

// Ouverture du rendez-vous Calendly en fenêtre intégrée (voir Rdv.tsx)
export const RDV_EVENT = "rdv:open";
// Réouverture du choix des cookies (lien du pied de page)
export const CONSENT_EVENT = "consent:open";
