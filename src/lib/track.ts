// Conversions envoyées à Meta Pixel et Google Analytics 4, uniquement si les
// scripts ont été chargés (identifiants renseignés + consentement accordé).
type Conversion = "ViewContent" | "Lead" | "Schedule";

const ga4Names: Record<Conversion, string> = {
  ViewContent: "view_pricing",
  Lead: "generate_lead",
  Schedule: "schedule_appointment",
};

type W = Window & { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void };

export function track(name: Conversion, params: Record<string, string | number> = {}) {
  const w = window as W;
  w.fbq?.("track", name, params);
  w.gtag?.("event", ga4Names[name], params);
}

// Ouverture du rendez-vous Calendly en fenêtre intégrée (voir Rdv.tsx)
export const RDV_EVENT = "rdv:open";
// Réouverture du choix des cookies (lien du pied de page)
export const CONSENT_EVENT = "consent:open";
