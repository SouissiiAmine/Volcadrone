"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Rdv from "./Rdv";

// Barre fixe sur téléphone (< 768 px) : Tarifs / Prendre RDV.
// Elle s'efface quand le formulaire de contact est à l'écran.
export default function MobileBar() {
  const [hide, setHide] = useState(false);
  useEffect(() => {
    const form = document.getElementById("contact-form");
    if (!form) return;
    const io = new IntersectionObserver(([e]) => setHide(e.isIntersecting), { threshold: 0.05 });
    io.observe(form);
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Actions rapides" aria-hidden={hide || undefined} inert={hide}
      className={`fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] transition-transform duration-300 md:hidden ${hide ? "translate-y-full" : ""}`}>
      <Link href="/#tarifs" className="mono flex min-h-14 items-center justify-center">Tarifs</Link>
      <Rdv className="mono flex min-h-14 items-center justify-center bg-brand text-ink">Prendre RDV</Rdv>
    </nav>
  );
}
