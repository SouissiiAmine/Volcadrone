"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formulas, type ContactState } from "../lib/site";
import { ESTIMATE_EVENT, type Estimate } from "./Interactive";

const initial: ContactState = { status: "idle", message: "" };

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} className="mt-1 text-sm text-[#e5484d]">{msg}</p> : null;
}

// Envoi vers contact.php (hébergement OVH). Sans JavaScript, le formulaire
// est posté normalement et le script redirige vers /merci.
export default function ContactForm() {
  const router = useRouter();
  const [state, setState] = useState<ContactState>(initial);
  const [pending, setPending] = useState(false);
  const err = state.errors ?? {};
  const [est, setEst] = useState<Estimate | null>(null);
  const formule = useRef<HTMLInputElement>(null);
  const msg = useRef<HTMLTextAreaElement>(null);

  // Pré-remplissage depuis le simulateur de prix
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Estimate>).detail;
      setEst(d);
      if (formule.current) formule.current.value = d.formule;
      if (msg.current && d.msg && !msg.current.value.includes(d.msg)) msg.current.value = `${d.msg} ${msg.current.value}`.trim();
    };
    addEventListener(ESTIMATE_EVENT, on);
    return () => removeEventListener(ESTIMATE_EVENT, on);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    let res: ContactState;
    try {
      const r = await fetch("/contact.php", { method: "POST", body: new FormData(e.currentTarget), headers: { Accept: "application/json" } });
      res = await r.json();
    } catch {
      res = { status: "error", message: "L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez." };
    }
    if (res.status === "ok") {
      try { sessionStorage.setItem("lead", "1"); } catch {}
      router.push("/merci");
      return;
    }
    setState(res);
    setPending(false);
  }

  const lbl = "mono block text-mute";
  return (
    <form action="/contact.php" method="post" onSubmit={submit} className="grid gap-8">
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={lbl}>Nom *</label>
          <input id="name" name="name" required autoComplete="name" placeholder="Votre nom" className="field"
            aria-invalid={!!err.name} aria-describedby={err.name ? "e-name" : undefined} />
          <Err id="e-name" msg={err.name} />
        </div>
        <div>
          <label htmlFor="phone" className={lbl}>Téléphone *</label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="06 …" className="field"
            aria-invalid={!!err.phone} aria-describedby={err.phone ? "e-phone" : undefined} />
          <Err id="e-phone" msg={err.phone} />
        </div>
        <div>
          <label htmlFor="company" className={lbl}>Entreprise *</label>
          <input id="company" name="company" required autoComplete="organization" placeholder="Nom de l'entreprise" className="field"
            aria-invalid={!!err.company} aria-describedby={err.company ? "e-company" : undefined} />
          <Err id="e-company" msg={err.company} />
        </div>
        <div>
          <label htmlFor="formule" className={`${lbl} ${est ? "!text-accent" : ""}`}>Formule{est ? " (pré-remplie)" : ""}</label>
          <input ref={formule} id="formule" name="formule" list="formules" autoComplete="off" placeholder="Reel FPV, Pack, Abonnement…"
            className={`field ${est ? "!border-b-accent" : ""}`} onChange={() => setEst(null)} />
          <datalist id="formules">{formulas.map((f) => <option key={f} value={f} />)}</datalist>
        </div>
      </div>
      <div>
        <label htmlFor="message" className={lbl}>Message (facultatif)</label>
        <textarea ref={msg} id="message" name="message" rows={3} className="field" placeholder="Votre projet en quelques mots" />
      </div>
      <input type="hidden" name="city" value={est?.city ?? ""} />
      <input type="hidden" name="price" value={est?.price ?? ""} />
      {/* Champ piège anti-robots, invisible pour les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Site web<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm text-mute">
          <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-[#5ceb0f]"
            aria-invalid={!!err.consent} aria-describedby={err.consent ? "e-consent" : undefined} />
          <span>
            J&apos;accepte que mes données soient utilisées pour me recontacter.{" "}
            <Link href="/mentions-legales#donnees" className="underline underline-offset-2 hover:text-accent">En savoir plus</Link>
          </span>
        </label>
        <Err id="e-consent" msg={err.consent} />
      </div>
      <div className="grid gap-3">
        <button type="submit" disabled={pending} className="btn btn-solid w-full disabled:opacity-60">
          {pending ? "Envoi en cours…" : "Envoyer ma demande"}
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        <p role="status" aria-live="polite" className="text-sm text-[#e5484d]">
          {state.status === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
