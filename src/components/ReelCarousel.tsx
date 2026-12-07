"use client";

import { useEffect, useRef } from "react";
import type { reels as Reels } from "../lib/site";

// Carrousel des vidéos clients 9:16 : lecture auto en boucle, son coupé.
// Seule la première vidéo se charge à l'arrivée ; les suivantes quand on
// s'en approche en faisant glisser, et seule la vidéo visible se lit.
export default function ReelCarousel({ reels }: { reels: typeof Reels }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const vids = [...list.current!.querySelectorAll("video")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && !v.src && v.dataset.src) { v.src = v.dataset.src; near.unobserve(v); }
    }), { root: list.current, rootMargin: "0px 60%" });
    const play = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && !still) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else v.pause();
    }), { threshold: 0.6 });
    vids.slice(1).forEach((v) => near.observe(v));
    vids.forEach((v) => play.observe(v));
    return () => { near.disconnect(); play.disconnect(); };
  }, []);

  return (
    <ul ref={list} aria-label="Vidéos clients" className="snapx -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
      {reels.map((r, i) => (
        <li key={r.src} className="w-[72%] max-w-[20rem] shrink-0 snap-center sm:w-[44%] lg:w-[18rem]">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[1.5rem] border-[5px] border-[#0b0a09] bg-ink shadow-2xl">
            <video muted loop playsInline preload={i === 0 ? "metadata" : "none"} poster={r.poster.src}
              src={i === 0 ? r.src : undefined} data-src={r.src}
              aria-label={`${r.sector}, ${r.place}`} className="absolute inset-0 size-full object-cover" />
          </div>
          <p className="mono mt-3 text-accent">{r.sector}</p>
          <p className="text-mute">{r.place}{r.result && <> · <span className="text-fg">{r.result}</span></>}</p>
        </li>
      ))}
    </ul>
  );
}
