"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { coulisses } from "../media/coulisses";

// Slider des coulisses : on fait glisser au doigt, flèches au clavier et à la souris.
export default function PhotoSlider() {
  const track = useRef<HTMLUListElement>(null);
  const [i, setI] = useState(0);
  const n = coulisses.length;
  const pad = (k: number) => String(k).padStart(2, "0");

  const go = (dir: number) => {
    const el = track.current!;
    const card = el.firstElementChild as HTMLElement;
    el.scrollBy({ left: dir * (card.offsetWidth + 12), behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current!;
    const card = el.firstElementChild as HTMLElement;
    setI(Math.min(n - 1, Math.round(el.scrollLeft / (card.offsetWidth + 12))));
  };

  const btn = (dir: number, label: string) => (
    <button type="button" onClick={() => go(dir)} aria-label={label}
      className="grid size-12 place-items-center border border-line2 transition-colors hover:border-brand hover:bg-brand hover:text-ink">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={dir < 0 ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
      </svg>
    </button>
  );

  return (
    <div role="region" aria-roledescription="carrousel" aria-label="Photos des coulisses">
      <ul ref={track} onScroll={onScroll} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}
        className="snapx -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 outline-none sm:-mx-8 sm:px-8 xl:mx-0 xl:px-0">
        {coulisses.map((p, k) => (
          <li key={p.alt} className="crop w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[30%] xl:w-[23.5%]">
            <i className="cm" /><i className="cm" /><i className="cm" /><i className="cm" />
            <div className="relative aspect-[4/5] overflow-hidden bg-bg2">
              <Image src={p.src} alt={p.alt} fill placeholder="blur" sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 44vw, 78vw" className="object-cover" />
            </div>
            <p className="mono mt-2 flex justify-between gap-3 text-mute"><span><span className="text-accent">Fig. {pad(k + 1)}</span> · {p.tag}</span></p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="mono text-mute" aria-live="polite"><span className="text-fg">{pad(i + 1)}</span> / {pad(n)}</p>
        <div className="h-px grow bg-line2"><div className="h-px bg-accent transition-[width] duration-300" style={{ width: `${((i + 1) / n) * 100}%` }} /></div>
        <div className="flex gap-2">{btn(-1, "Photo précédente")}{btn(1, "Photo suivante")}</div>
      </div>
    </div>
  );
}
