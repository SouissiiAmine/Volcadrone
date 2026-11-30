import type { Metadata } from "next";
import Link from "next/link";
import { CalendlyInline } from "../../components/Rdv";
import LeadEvent from "./LeadEvent";

export const metadata: Metadata = {
  title: "Merci",
  description: "Votre demande est bien arrivée : Volcadrone vous rappelle sous 24 h.",
  robots: { index: false, follow: false },
};

export default function Merci() {
  return (
    <div className="wrap pb-24 pt-32">
      <LeadEvent />
      <p className="mono flex items-center gap-4 border-t border-line2 pt-3 text-mute"><span className="text-accent">✓ Demande reçue</span></p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <h1 className="display text-[clamp(3.2rem,9vw,8.5rem)]">Merci, je vous rappelle <span className="serif text-accent">sous 24 h.</span></h1>
        <p className="max-w-md text-lg leading-relaxed text-mute lg:justify-self-end">Envie d&apos;aller plus vite ? Réservez directement un appel de 30 min dans mon agenda.</p>
      </div>
      <div className="mt-12"><CalendlyInline /></div>
      <Link href="/" className="btn mt-10">← Retour à l&apos;accueil</Link>
    </div>
  );
}
