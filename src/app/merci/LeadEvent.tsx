"use client";

import { useEffect } from "react";
import { track } from "../../lib/track";

// Conversion « Lead » : seulement à l'arrivée depuis le formulaire envoyé.
// Léger délai pour laisser les scripts de mesure se charger.
export default function LeadEvent() {
  useEffect(() => {
    let from = false;
    try { from = sessionStorage.getItem("lead") === "1"; sessionStorage.removeItem("lead"); } catch {}
    if (!from) return;
    setTimeout(() => track("Lead"), 1200);
  }, []);
  return null;
}
