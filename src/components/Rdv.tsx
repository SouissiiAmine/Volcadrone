"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "../lib/site";
import { RDV_EVENT } from "../lib/track";

const embed = (inline: boolean) =>
  `${site.calendly}?embed_domain=${location.host}&embed_type=${inline ? "Inline" : "PopupWidget"}&hide_gdpr_banner=1&primary_color=5ceb0f`;

// Lien « Prendre RDV » : ouvre Calendly dans une fenêtre du site (le visiteur
// reste sur la page). Sans JavaScript, le lien ouvre Calendly dans un onglet.
export default function Rdv({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <a href={site.calendly} target="_blank" rel="noopener noreferrer" className={className}
      onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); dispatchEvent(new Event(RDV_EVENT)); }}>
      {children}
    </a>
  );
}

// Fenêtre unique, montée une fois dans le layout
export function RdvDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState("");

  useEffect(() => {
    const open = () => { setSrc((s) => s || embed(false)); ref.current?.showModal(); };
    addEventListener(RDV_EVENT, open);
    return () => removeEventListener(RDV_EVENT, open);
  }, []);

  return (
    <dialog ref={ref} aria-label="Prendre rendez-vous" className="rdv m-auto h-[min(46rem,92svh)] w-[min(64rem,94vw)] max-w-none border border-line2 bg-bg p-0 text-fg backdrop:bg-black/70"
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="flex h-full flex-col">
        <div className="mono flex items-center justify-between gap-4 border-b border-line px-4 py-2 text-mute">
          <span><span className="text-accent">●</span> Appel de 30 min · gratuit</span>
          <button type="button" onClick={() => ref.current?.close()} className="grid size-11 place-items-center text-fg" aria-label="Fermer">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {src && <iframe src={src} title="Réserver un appel de 30 min avec Volcadrone" className="w-full grow bg-white" />}
      </div>
    </dialog>
  );
}

export function CalendlyInline() {
  const live = useSyncExternalStore(() => () => {}, () => true, () => false);
  const src = live ? embed(true) : "";
  return (
    <div className="h-[46rem] border border-line2 bg-white">
      {src && <iframe src={src} title="Réserver un appel de 30 min avec Volcadrone" className="size-full" />}
    </div>
  );
}
