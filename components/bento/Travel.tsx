"use client";

import { useState } from "react";
import { places } from "@/lib/travel";
import { Globe } from "./Globe";

// "So far, N countries" with the dotted globe. Hovering a country turns the globe to it.
export function Travel() {
  const [focus, setFocus] = useState<number | null>(null);
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:grid-rows-1">
      <div className="flex min-w-0 flex-col justify-center">
        <p className="font-mono text-[11px] tracking-widest text-white/40">SO FAR</p>
        <h2 className="mt-2 text-5xl leading-none font-semibold tracking-tighter text-white md:text-6xl">
          {places.length} countries.
        </h2>
        <p className="mt-5 text-[15px] leading-[2] text-white/80">
          {places.map((p, i) => (
            <span key={p.label}>
              <span
                onMouseEnter={() => setFocus(i)}
                onMouseLeave={() => setFocus(null)}
                className={`cursor-default whitespace-nowrap transition-colors ${focus === i ? "text-[#ff6a1a]" : ""}`}
              >
                <span className="mr-1.5">{p.flag}</span>
                {p.label}
                {i < places.length - 1 ? "," : "."}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>
      <div className="relative min-h-[260px]">
        <Globe focus={focus === null ? null : places[focus]} />
      </div>
    </div>
  );
}
