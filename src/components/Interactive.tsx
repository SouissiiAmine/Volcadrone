"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { travel } from "../lib/geo";
import { pricing } from "../lib/site";

/* ---------- Avant / après : glisser pour comparer ---------- */
export function Compare({ src, alt }: { src: StaticImageData; alt: string }) {
  const [x, setX] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const touched = useRef(false);

  // Premier passage à l'écran : le curseur fait un aller-retour pour montrer qu'il se glisse.
  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min((t - t0) / 1800, 1);
        if (touched.current) return;
        setX(50 - Math.sin(k * Math.PI * 2) * 22 * (1 - k * 0.3));
        if (k < 1) raf = requestAnimationFrame(tick);
        else setX(50);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const at = (cx: number) => {
    touched.current = true;
    const r = box.current!.getBoundingClientRect();
    setX(Math.min(Math.max(((cx - r.left) / r.width) * 100, 0), 100));
  };
  return (
    <div ref={box} className="cmp relative aspect-[4/3] touch-pan-y select-none overflow-hidden bg-bg2 sm:aspect-[16/9]"
      style={{ "--x": `${x}%` } as React.CSSProperties}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); at(e.clientX); }}
      onPointerMove={(e) => drag.current && at(e.clientX)}
      onPointerUp={() => { drag.current = false; }}>
      <Image src={src} alt={alt} fill placeholder="blur" sizes="(min-width: 1472px) 1376px, 100vw" className="object-cover" />
      <div className="raw absolute inset-0">
        <Image src={src} alt="" fill sizes="(min-width: 1472px) 1376px, 100vw" className="object-cover" />
      </div>
      <span className="mono absolute left-3 top-3 bg-ink/80 px-2 py-1 text-[#ece8de]">Brut · profil plat</span>
      <span className="mono absolute right-3 top-3 bg-brand px-2 py-1 text-ink">Étalonné</span>
      <div className="bar pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-brand">
        <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center bg-brand text-ink">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
        </span>
      </div>
      <input type="range" min={0} max={100} value={Math.round(x)} onChange={(e) => { touched.current = true; setX(+e.target.value); }}
        aria-label="Comparer l'image brute et l'image étalonnée" className="absolute inset-0 size-full cursor-ew-resize opacity-0" />
    </div>
  );
}

/* ---------- Carte des zones de déplacement ---------- */
const R = 135; // demi-côté du cadre, en km
const at = (v: number) => ((v + R) / (2 * R)) * 100;
const fee = (zone: number) => travel.zones[zone - 1].label;
const tip = (t: (typeof travel.towns)[number]) => `${t.name} · ${t.km} km · ${fee(t.zone)}`;
// Sur téléphone, seules ces villes gardent leur nom (les autres : au toucher)
const onPhone = new Set(["Vichy", "Montluçon", "Moulins", "Roanne", "Ambert", "Ussel", "Aurillac", "Saint-Flour", "Le Puy-en-Velay", "Saint-Étienne", "Brioude", "Feurs"]);

export function Coverage() {
  const [act, setAct] = useState<number | null>(null);
  const t = act === null ? null : travel.towns[act];
  const x = t ? at(t.x) : 0;
  return (
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
      <div className="zmap relative mx-auto aspect-square w-full max-w-[44rem] select-none" onClick={(e) => { if (e.target === e.currentTarget) setAct(null); }}>
        <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} className="absolute inset-0 size-full" aria-hidden="true" onClick={() => setAct(null)}>
          <defs><clipPath id="zclip"><rect x={-R} y={-R} width={2 * R} height={2 * R} /></clipPath></defs>
          <g clipPath="url(#zclip)">
            <image href="/media/auvergne.webp" x={travel.relief.x} y={travel.relief.y} width={travel.relief.w} height={travel.relief.h} preserveAspectRatio="none" className="relief" />
            <circle r="120" className="z3" />
            <circle r="80" className="z2" />
            <circle r="40" className="z1" />
            <path d="M-84 -106L-29 -29" className="lead" />
          </g>
          <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="none" className="frame-line" />
        </svg>
        <span className="ztag left-[3%] top-[3%] border-brand bg-brand text-ink">
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M7.5 12.5l3 3 6-6.5" /></svg>
          Déplacement gratuit · 40 km
        </span>
        <span className="ztag -translate-x-1/2 -translate-y-1/2" style={{ left: `${at(80 * Math.cos(-1))}%`, top: `${at(80 * Math.sin(-1))}%` }}>+40 €</span>
        <span className="ztag -translate-x-1/2 -translate-y-1/2" style={{ left: `${at(120 * Math.cos(-1))}%`, top: `${at(120 * Math.sin(-1))}%` }}>+80 €</span>
        <span className="ztag bottom-[2%] right-[2%] border-dashed">France entière · sur devis</span>

        {travel.towns.map((tw, i) => (
          <button key={tw.name} type="button" aria-label={`${tw.name}, ${tw.km} km, déplacement ${fee(tw.zone).toLowerCase()}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setAct(i)} onFocus={() => setAct(i)} onClick={() => setAct(i)}
            className={`town z${tw.zone}${i === 0 ? " home" : ""}${act === i ? " on" : ""}${tw.x > 70 ? " l" : ""}`} style={{ left: `${at(tw.x)}%`, top: `${at(tw.y)}%` }}>
            <i />
            {tw.named && i > 0 && <span className={onPhone.has(tw.name) ? undefined : "hidden sm:block"}>{"label" in tw ? tw.label : tw.name}</span>}
          </button>
        ))}
        {t && (
          <p role="status" className="mono pointer-events-none absolute z-20 whitespace-nowrap bg-ink px-2.5 py-1.5 text-[#ece8de] shadow-xl"
            style={{ left: `${x}%`, top: `${at(t.y)}%`, transform: `translate(${x < 28 ? "-8%" : x > 72 ? "-92%" : "-50%"}, calc(-100% - 12px))` }}>
            {tip(t)}
          </p>
        )}
      </div>

      <div>
        <p className="mono text-mute">Légende</p>
        <ul className="mt-4 border-b border-line2">
          {travel.zones.map((z) => (
            <li key={z.id} className="flex items-center gap-4 border-t border-line2 py-3">
              <i className={`zsw z${z.id}`} />
              <span className="grow text-lg">{z.range}</span>
              <span className="mono text-accent">{z.label}</span>
            </li>
          ))}
          <li className="flex items-center gap-4 border-t border-line2 py-3">
            <i className="zsw zx" />
            <span className="grow text-lg">{travel.beyond}</span>
            <span className="mono text-accent">Devis</span>
          </li>
        </ul>
        <div className="mt-8 min-h-40">
          {t ? (
            <>
              <p className="display text-5xl sm:text-6xl">{t.name}</p>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-4">
                <span className="display text-7xl leading-none text-accent sm:text-8xl">{t.km}</span>
                <span className="serif text-2xl">km à vol d&apos;oiseau</span>
              </p>
              <p className="mono mt-3">Zone {t.zone} · déplacement {fee(t.zone).toLowerCase()}</p>
            </>
          ) : (
            <p className="text-lg leading-relaxed text-mute">
              <span className="hover-only">Survolez</span><span className="touch-only">Touchez</span> une ville pour voir sa distance et le tarif de déplacement.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Simulateur de prix ---------- */
const eur = (n: number) => new Intl.NumberFormat("fr-FR").format(Math.round(n));
export const ESTIMATE_EVENT = "estimate";
export type Estimate = { formule: string; city: string; price: string; msg: string };

export function Estimator() {
  const [type, setType] = useState(pricing.types[0].id);
  const [town, setTown] = useState(0); // -1 = au-delà de 120 km
  const [opts, setOpts] = useState<string[]>([]);
  const T = pricing.types.find((x) => x.id === type)!;
  const custom = type === "custom";
  const tw = town >= 0 ? travel.towns[town] : null;
  const zone = tw ? travel.zones[tw.zone - 1] : null;

  const lines: { label: string; value: string; n: number }[] = [];
  let sub = T.price;
  if (zone) { lines.push({ label: `Déplacement zone ${zone.id}`, value: zone.fee ? `${zone.fee} €` : "offert", n: zone.fee }); sub += zone.fee; }
  else lines.push({ label: "Déplacement au-delà de 120 km", value: "sur devis", n: 0 });
  for (const o of pricing.options) if (opts.includes(o.id) && o.price) { lines.push({ label: o.label, value: `${o.price} €`, n: o.price }); sub += o.price; }
  const express = pricing.options.find((o) => o.pct && opts.includes(o.id));
  const extra = express ? Math.round((sub * express.pct) / 100) : 0;
  if (express) lines.push({ label: `${express.label} (+${express.pct} %)`, value: `${eur(extra)} €`, n: extra });
  const total = sub + extra;
  const unit = `${pricing.tax}${T.unit}`;

  const [shown, setShown] = useState(total);
  useEffect(() => {
    let raf = 0;
    const tick = () => setShown((s) => {
      const n = s + (total - s) * 0.2;
      const done = Math.abs(total - n) < 1;
      if (!done) raf = requestAnimationFrame(tick);
      return done ? total : n;
    });
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  const send = () => {
    const city = tw ? tw.name : "Au-delà de 120 km";
    const price = custom ? "sur devis" : `${eur(total)} € ${unit}${zone ? "" : " + déplacement sur devis"}`;
    const o = pricing.options.filter((x) => opts.includes(x.id)).map((x) => x.label).join(", ");
    const detail: Estimate = {
      formule: custom ? `Sur mesure · ${city}` : `${T.label} · ${city} · ${eur(total)} € ${unit}`,
      city, price,
      msg: custom || !o ? "" : `Options : ${o}.`,
    };
    dispatchEvent(new CustomEvent(ESTIMATE_EVENT, { detail }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const Arrow = <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
  return (
    <div className="grid border border-line2 lg:grid-cols-[1.4fr_1fr]">
      <div className="grid content-start gap-9 p-6 sm:p-10">
        <fieldset>
          <legend className="mono mb-3 text-mute">Prestation</legend>
          <div className="flex flex-wrap gap-2">
            {pricing.types.map((it) => (
              <button key={it.id} type="button" aria-pressed={type === it.id} onClick={() => setType(it.id)}
                className={`min-h-12 border px-4 transition-colors ${type === it.id ? "border-brand bg-brand text-ink" : "border-line2 hover:border-fg"}`}>
                {it.label} · {it.price ? `${eur(it.price)} €${it.unit}` : "sur devis"}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="est-city" className="mono mb-3 block text-mute">Lieu</label>
          <div className="flex items-end gap-4">
            <select id="est-city" value={town} onChange={(e) => setTown(+e.target.value)} className="field grow">
              {travel.zones.map((z) => (
                <optgroup key={z.id} label={`Zone ${z.id} · ${z.range} · ${z.label}`}>
                  {travel.towns.map((c, i) => c.zone === z.id && <option key={c.name} value={i}>{c.name} ({c.km} km)</option>)}
                </optgroup>
              ))}
              <option value={-1}>Au-delà de 120 km ({travel.beyond})</option>
            </select>
            <span className="mono shrink-0 pb-3 text-accent">{zone ? `Zone ${zone.id} · ${zone.label}` : "Sur devis"}</span>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[...travel.zones.map((z) => ({ k: z.id, t: `Zone ${z.id} · ${z.range}`, v: z.label })), { k: 0, t: "Au-delà", v: "Sur devis" }].map((z) => {
              const on = zone ? zone.id === z.k : z.k === 0;
              return (
                <li key={z.k} className={`border p-3 transition-colors ${on ? "border-accent text-accent" : "border-line2 text-mute"}`}>
                  <p className="mono">{z.t}</p><p className={on ? "" : "text-fg"}>{z.v}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <fieldset disabled={custom} className="disabled:opacity-40">
          <legend className="mono mb-1 text-mute">Options</legend>
          <ul>
            {pricing.options.map((o) => {
              const on = opts.includes(o.id);
              return (
                <li key={o.id} className="border-b border-dotted border-line2">
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => setOpts(on ? opts.filter((x) => x !== o.id) : [...opts, o.id])}
                    className="flex min-h-12 w-full items-center gap-3 text-left">
                    <i className={`size-3.5 shrink-0 border ${on ? "border-brand bg-brand" : "border-line2"}`} />
                    <span className="grow">{o.label}</span>
                    <span className="mono shrink-0 whitespace-nowrap text-mute">{o.pct ? `+${o.pct} %` : `+${o.price} €`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>
      </div>

      <div className="flex flex-col justify-between gap-8 bg-ink p-6 text-[#ece8de] sm:p-10">
        {custom ? (
          <div>
            <p className="mono text-[#9c9588]">Estimation</p>
            <p className="display mt-4 text-[clamp(3.5rem,7vw,5.5rem)] text-brand">Sur devis</p>
            <p className="mt-4 leading-relaxed text-[#9c9588]">On fixe l&apos;objectif ensemble, je construis le plan de vol.</p>
          </div>
        ) : (
          <div>
            <p className="mono text-[#9c9588]">Estimation</p>
            <p className="display mt-4 text-[clamp(3.5rem,7vw,5.5rem)] tabular-nums text-brand" aria-live="polite">
              {eur(shown)} €<span className="text-[0.5em]"> {unit}</span>
            </p>
            <ul className="mt-6 grid gap-1.5 text-sm text-[#cfc9bd]">
              <li className="flex justify-between gap-4"><span>{T.label}</span><span className="tabular-nums">{eur(T.price)} €{T.unit}</span></li>
              {lines.map((l) => <li key={l.label} className="flex justify-between gap-4"><span>+ {l.label}</span><span className="shrink-0 tabular-nums">{l.value}</span></li>)}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-[#9c9588]">Estimation indicative HT, déplacement selon zone. Devis définitif après un appel de 30 min.</p>
          </div>
        )}
        <button type="button" onClick={send} className="btn btn-solid w-full">
          {custom ? "On en parle maintenant" : "Envoyer mon estimation"}{Arrow}
        </button>
      </div>
    </div>
  );
}
