"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const TEAMS = [
  { name: "Central Valley Bears", logo: "/logos/cv-bears.png", years: "2010–14" },
  { name: "Romney Pest Control", logo: "/logos/romney.png", years: "2014–20" },
  { name: "Utah St. George Mission", logo: "/logos/st-george.png", years: "2014–16" },
  { name: "Utah Valley University", logo: "/logos/uvu-wolverine.png", years: "2017–21" },
  { name: "Idaho State", logo: "/logos/isu-bengal.png", years: "2021" },
  { name: "Zartico", logo: "/logos/zartico-fox.png", years: "2022–24" },
  { name: "Redo", logo: "/logos/redo.png", years: "2024–26" },
  { name: "PestLaunch", logo: "/logos/pestlaunch-icon.png", years: "2026–" },
];

// Logo strip that drifts on its own but can be scrolled or swiped by hand. Drift pauses while the
// pointer is over it and for a few seconds after any manual scroll; it loops seamlessly.
export function Teams() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let raf = 0;
    let last = performance.now();
    let pausedUntil = 0;
    let hover = false;
    let pos = el.scrollLeft; // fractional position; browsers round scrollLeft, which would stall a slow drift
    const tick = (t: number) => {
      const dt = Math.min(64, t - last);
      last = t;
      if (Math.abs(el.scrollLeft - pos) > 1.5) pos = el.scrollLeft; // the user scrolled
      if (!hover && t > pausedUntil) pos += dt * 0.016;
      const half = el.scrollWidth / 2;
      if (pos >= half) pos -= half;
      el.scrollLeft = pos;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => (pausedUntil = performance.now() + 2500);
    const enter = () => (hover = true);
    const leave = () => {
      hover = false;
      pause();
    };
    el.addEventListener("wheel", pause, { passive: true });
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("pointerdown", pause);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", pause);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [reduce]);

  return (
    <div
      ref={ref}
      className="overflow-x-auto [scrollbar-width:none] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-7 px-5">
        {[...TEAMS, ...TEAMS].map((t, i) => (
          <li key={i} className="flex w-[84px] shrink-0 flex-col items-center gap-2" aria-hidden={i >= TEAMS.length || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.logo} alt={t.name} title={t.name} draggable={false} className="h-16 w-20 object-contain transition-transform duration-300 hover:scale-110" />
            <span className="font-mono text-[10px] tabular-nums text-white/45">{t.years}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
