"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ERAS, placeMilestones, type Era } from "@/lib/career";

// Career as an ESPN-style 3D play-by-play: a full court seen from a low broadcast camera, stands and an LED
// ribbon board behind it (showing the current milestone), and each milestone as a shot into the right hoop.
// Everything is CSS 3D: the floor is the baked play3d court (public/court-full.webp), the arena pieces are
// planes stood up off the floor, the ball is a billboard that flies in x/y/z.

// ---- design units
const SW = 640;
const SH = 330;
const FT = 6; // px per foot on the floor
const FW = 110 * FT; // floor image covers 110 x 66 ft (court + 8 ft apron)
const FH = 66 * FT;
const TILT = 70; // floor tilt; the camera looks down about 20°
const ft = (fx: number, fz: number) => ({ x: FW / 2 + fx * FT, y: FH / 2 + fz * FT }); // court feet -> floor px
const HOOP_X = 41.75;

const Q: Record<Era, string> = { school: "Q1", mission: "Q2", work: "Q3", building: "Q4" };
const STEP_MS = 4400;
const END_HOLD_MS = 7000;
const FLIGHT = 1.5;

function shotName(dist: number) {
  if (dist < 5) return "layup";
  if (dist < 10) return `${Math.round(dist)}-foot floater`;
  if (dist < 22) return `${Math.round(dist)}-foot jumper`;
  return `${Math.round(dist)}-foot three`;
}

function buildPlays() {
  const dots = placeMilestones();
  const perQ: Record<string, number> = {};
  dots.forEach((d) => (perQ[d.era] = (perQ[d.era] ?? 0) + 1));
  const seen: Record<string, number> = {};
  const line: Record<string, number> = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
  let score = 0;
  let seed = 1314;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return dots.map((d) => {
    const k = (seen[d.era] = (seen[d.era] ?? 0) + 1);
    // real-looking game clock: spread through the quarter with jitter, never on a round number
    const slot = 720 / (perQ[d.era] + 1);
    let sec = Math.round(720 - slot * k + (rnd() - 0.5) * slot * 0.7);
    sec = Math.min(711, Math.max(9, sec));
    if (sec % 5 === 0) sec += 3;
    const clock = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
    const dist = Math.hypot(d.x, d.y);
    const pts = d.next ? 0 : dist >= 22 ? 3 : 2;
    score += pts;
    line[Q[d.era]] += pts;
    // chart coords (x across, y out from the basket) -> court feet at the right-hand hoop
    const fx = HOOP_X - d.y;
    const fz = d.x;
    const spot = ft(fx, fz);
    const peak = 4 + dist * 0.25;
    const N = 24;
    const stop = d.next ? 0.6 : 1;
    const path = Array.from({ length: N + 1 }, (_, i) => {
      const t = (i / N) * stop;
      const p = ft(fx + (HOOP_X - fx) * t, fz * (1 - t));
      return { x: p.x, y: p.y, h: (7 + 3 * t + peak * 4 * t * (1 - t)) * FT };
    });
    return {
      ...d,
      q: Q[d.era],
      clock,
      pts,
      score,
      line: { ...line },
      spot,
      path,
      call: d.next ? `Daines pulls up from ${Math.round(dist)} feet…` : `Daines makes ${shotName(dist)}`,
    };
  });
}

const PLAYS = buildPlays();

// a plane stood straight up off the floor; (x, y) is where its bottom-left sits on the floor, in floor px
function Stand({
  x,
  y,
  w,
  h,
  z = 0,
  turn = 0,
  className = "",
  style,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  turn?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`absolute ${className}`}
      style={{
        left: x,
        top: y - h,
        width: w,
        height: h,
        transformOrigin: "0 100%",
        transform: `translateZ(${z}px) rotateZ(${turn}deg) rotateX(-90deg)`,
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Hoop({ side }: { side: 1 | -1 }) {
  const rim = ft(side * HOOP_X, 0);
  const R = 1.1 * FT; // rim drawn a little big so it reads at this size
  return (
    <>
      {/* stanchion: base, pole, arm */}
      <Stand x={ft(side * 50.5, 0).x - 2 * FT} y={ft(0, 1.6).y} w={4 * FT} h={3 * FT} className="rounded-sm bg-[#16161b]" />
      <Stand x={ft(side * 50.5, 0).x - 0.6 * FT} y={ft(0, 0.3).y} w={1.2 * FT} h={12.6 * FT} className="bg-[#1d1d23]" />
      <Stand
        x={Math.min(ft(side * 50.5, 0).x, ft(side * 43, 0).x)}
        y={ft(0, 0.3).y}
        w={7.5 * FT}
        h={0.6 * FT}
        z={11.8 * FT}
        className="bg-[#1d1d23]"
      />
      {/* backboard, turned to face down the court */}
      <Stand
        x={ft(side * 43, 0).x}
        y={ft(0, 3).y}
        w={6 * FT}
        h={3.5 * FT}
        z={9.5 * FT}
        turn={-90}
        className="border-2 border-white/85 bg-white/15"
      >
        <span className="absolute left-1/2 bottom-[0.5px] h-[9px] w-[12px] -translate-x-1/2 border-[1.5px] border-white/90" />
      </Stand>
      {/* net (faces the camera) */}
      <Stand
        x={rim.x - R * 0.8}
        y={rim.y}
        w={R * 1.6}
        h={1.6 * FT}
        z={8.4 * FT}
        style={{
          clipPath: "polygon(0 0, 100% 0, 80% 100%, 20% 100%)",
          background: "repeating-linear-gradient(60deg, rgba(255,255,255,.75) 0 1px, transparent 1px 3px), repeating-linear-gradient(-60deg, rgba(255,255,255,.75) 0 1px, transparent 1px 3px)",
        }}
      />
      {/* rim: a flat ring at 10 ft */}
      <div
        className="absolute rounded-full border-[2.5px] border-[#ff6a1a]"
        style={{ left: rim.x - R, top: rim.y - R, width: R * 2, height: R * 2, transform: `translateZ(${10 * FT}px)` }}
      />
    </>
  );
}

function useCover() {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / SW));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, k };
}

function Badge({ logo, tag, size }: { logo?: string; tag?: string; size: string }) {
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt="" className={`${size} shrink-0 rounded-md bg-white/10 object-contain p-0.5`} />
  ) : (
    <span className={`${size} grid shrink-0 place-items-center rounded-md bg-[#f5c542] font-mono text-[7px] font-black text-black`}>{tag ?? "•"}</span>
  );
}

type PlayT = (typeof PLAYS)[number];

function Play({ p, big }: { p: PlayT; big?: boolean }) {
  const c = ERAS[p.era].color;
  return (
    <div className={`relative flex items-center gap-2.5 overflow-hidden rounded-xl border border-white/10 ${big ? "bg-white/[0.06] py-2 pr-3 pl-3.5" : "bg-white/[0.03] py-1.5 pr-3 pl-3"}`}>
      <span className="absolute top-0 bottom-0 left-0 w-[3px]" style={{ background: c }} />
      <span className="w-[52px] shrink-0 font-mono text-[10px] tabular-nums text-white/45">{p.next ? "Q4 live" : `${p.q} ${p.clock}`}</span>
      <Badge logo={p.logo} tag={p.tag} size={big ? "h-8 w-8" : "h-6 w-6"} />
      <div className="min-w-0 flex-1">
        <p className={`truncate leading-tight font-semibold text-white ${big ? "text-[13px]" : "text-[12px]"}`}>{p.call}</p>
        <p className="truncate font-mono text-[10px] text-white/55">
          {p.title} · {p.org}
          {big ? ` · ${p.years}` : ""}
        </p>
        {big && p.note && <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/80">{p.note}</p>}
      </div>
      <div className="shrink-0 text-right font-mono leading-tight">
        <p className="text-[13px] font-black tabular-nums" style={{ color: c }}>
          {p.next ? "IN AIR" : `+${p.pts}`}
        </p>
        <p className="text-[10px] tabular-nums text-white/50">{p.next ? "next" : p.score}</p>
      </div>
    </div>
  );
}

export function Gamecast() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? PLAYS.length : 1);
  const [open, setOpen] = useState(false);
  const { ref, k } = useCover();

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setN((v) => (v >= PLAYS.length ? 1 : v + 1)), n >= PLAYS.length ? END_HOLD_MS : STEP_MS);
    return () => clearTimeout(t);
  }, [n, reduce]);

  const cur = PLAYS[Math.min(n, PLAYS.length) - 1];
  const feed = PLAYS.slice(0, n).reverse().slice(0, 4);
  const col = ERAS[cur.era].color;
  const ribbon = `${cur.org.toUpperCase()} · ${cur.title.toUpperCase()} · ${(cur.note ?? cur.years).toUpperCase()}`;
  const rimTop = ft(HOOP_X, 0);

  return (
    <div className="relative flex h-full flex-col">
      {/* scorebug */}
      <div className="flex items-stretch gap-2">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] py-1.5 pr-3 pl-1.5">
          <motion.div key={cur.logo ?? "hrx"} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
            <Badge logo={cur.logo} tag={cur.tag} size="h-8 w-8" />
          </motion.div>
          <div className="leading-none">
            <p className="font-mono text-[10px] tracking-widest text-white/45">DAINES</p>
            <motion.p key={cur.score} initial={{ y: -6, color: "#f5c542" }} animate={{ y: 0, color: "#ffffff" }} transition={{ duration: 0.5 }} className="text-2xl font-black tabular-nums">
              {cur.score}
            </motion.p>
          </div>
        </div>
        <table className="hidden rounded-xl bg-white/[0.04] font-mono text-[10px] text-white/45 sm:table">
          <thead>
            <tr>
              {["Q1", "Q2", "Q3", "Q4", "T"].map((h) => (
                <th key={h} className={`px-2 pt-1.5 font-normal ${h === cur.q ? "text-white" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="text-center text-[12px] tabular-nums text-white/80">
              {(["Q1", "Q2", "Q3", "Q4"] as const).map((q) => (
                <td key={q} className="px-2 pb-1.5">
                  {cur.line[q] || (q <= cur.q ? 0 : "–")}
                </td>
              ))}
              <td className="px-2 pb-1.5 font-bold text-white">{cur.score}</td>
            </tr>
          </tbody>
        </table>
        <div className="ml-auto flex flex-col items-end justify-center gap-1">
          <span className="flex items-center gap-1.5 rounded-md bg-red-500/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest text-red-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" /> LIVE
          </span>
          <span className="font-mono text-[11px] tabular-nums text-white/70">{cur.next ? "Q4 · live" : `${cur.q} ${cur.clock}`}</span>
        </div>
      </div>

      {/* arena */}
      <div ref={ref} className="relative mt-3 aspect-[640/290] shrink-0 overflow-hidden rounded-2xl bg-[#060608]">
        <div className="absolute top-0 left-1/2" style={{ width: SW, height: SH, transformOrigin: "50% 0", transform: `translateX(-50%) scale(${k})` }}>
          {/* arena glow behind the stands */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_10%,#2a2a36_0%,#060608_70%)]" />
          <div className="absolute inset-0" style={{ perspective: 760, perspectiveOrigin: "50% 12%" }}>
            <div
              className="absolute"
              style={{
                left: SW / 2 - FW / 2,
                top: SH / 2 - FH / 2 + 2,
                width: FW,
                height: FH,
                transform: `rotateX(${TILT}deg)`,
                transformStyle: "preserve-3d",
              }}
            >
              {/* floor */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/court-full.webp" alt="" className="absolute inset-0 h-full w-full" style={{ filter: "brightness(0.9) contrast(1.05)" }} />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_45%,rgba(255,240,215,.16),transparent_60%,rgba(0,0,0,.55))]" />

              {/* shot spots on the floor */}
              <svg viewBox={`0 0 ${FW} ${FH}`} className="absolute inset-0 h-full w-full">
                {PLAYS.slice(0, n).map((p, i) => {
                  const last = i === n - 1;
                  const c = ERAS[p.era].color;
                  return (
                    <g key={p.id}>
                      {last && !reduce && (
                        <motion.circle cx={p.spot.x} cy={p.spot.y} fill="none" stroke={c} strokeWidth={3} initial={{ r: 8, opacity: 0.9 }} animate={{ r: 26, opacity: 0 }} transition={{ duration: 1.4, repeat: Infinity }} />
                      )}
                      <circle
                        cx={p.spot.x}
                        cy={p.spot.y}
                        r={last ? 11 : 8.5}
                        fill={p.next ? "rgba(0,0,0,.45)" : c}
                        stroke={p.next ? c : "#fff"}
                        strokeWidth={p.next ? 3 : 2}
                        strokeDasharray={p.next ? "5 4" : undefined}
                        opacity={last ? 1 : 0.85}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* LED ribbon board along the far sideline */}
              <Stand x={-60} y={0} w={FW + 120} h={2.6 * FT} className="overflow-hidden bg-black">
                <div className="flex h-full items-center bg-[linear-gradient(180deg,rgba(255,255,255,.08),transparent)]">
                  <motion.div
                    key={ribbon}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`flex w-max gap-10 whitespace-nowrap font-mono text-[11px] font-black tracking-[0.25em] ${reduce ? "" : "animate-marquee"}`}
                    style={{ color: col, textShadow: `0 0 6px ${col}`, animationDuration: `${Math.round(((ribbon.length + 22) * 4 * 9.5) / 30)}s` }}
                  >
                    {Array.from({ length: 8 }, (_, i) => (
                      <span key={i}>
                        {ribbon} <span className="text-white/70">●</span> DAISYDAINES.COM
                      </span>
                    ))}
                  </motion.div>
                </div>
              </Stand>
              {/* stands: rake back from the top of the ribbon */}
              <div
                className="absolute"
                style={{
                  left: -220,
                  top: -230,
                  width: FW + 440,
                  height: 230,
                  transformOrigin: "50% 100%",
                  transform: `translateZ(${2.6 * FT}px) rotateX(-38deg)`,
                  background:
                    "radial-gradient(circle at 50% 50%, rgba(255,255,255,.10) 0 1.2px, transparent 1.6px) 0 0/7px 8px, repeating-linear-gradient(0deg, rgba(0,0,0,.55) 0 2px, transparent 2px 9px), linear-gradient(0deg, #1a1a22, #0b0b10 70%)",
                }}
              >
                {/* upper-deck ribbon */}
                <div className="absolute inset-x-0 top-[46%] h-[10px] bg-black" style={{ boxShadow: `0 0 10px ${col}55` }}>
                  <div className="h-full w-full opacity-70" style={{ background: `linear-gradient(90deg, transparent, ${col}, transparent)` }} />
                </div>
              </div>
              {/* baseline stands, both ends */}
              {[-1, 1].map((s) => (
                <Stand
                  key={s}
                  x={s < 0 ? 0 : FW}
                  y={s < 0 ? FH : 0}
                  w={FH}
                  h={7 * FT}
                  turn={s < 0 ? -90 : 90}
                  style={{ background: "linear-gradient(0deg, #0d0d12, #16161d)" }}
                >
                  <div className="h-[15px] w-full bg-black" style={{ boxShadow: `inset 0 0 8px ${col}66` }} />
                </Stand>
              ))}

              <Hoop side={-1} />
              <Hoop side={1} />

              {/* the shot */}
              {!reduce && (
                <div key={`shot-${n}`} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
                  {/* floor shadow */}
                  <motion.div
                    className="absolute top-0 left-0 h-[10px] w-[10px] rounded-full bg-black/60 blur-[1px]"
                    initial={false}
                    animate={{ x: cur.path.map((p) => p.x - 5), y: cur.path.map((p) => p.y - 5), scale: cur.path.map((p) => 1.1 - p.h / (FT * 40)) }}
                    transition={{ duration: FLIGHT, ease: "linear" }}
                  />
                  {/* ball: billboarded toward the camera */}
                  <motion.div
                    className="absolute top-0 left-0 h-[13px] w-[13px] rounded-full"
                    style={{
                      background: "radial-gradient(circle at 35% 30%, #ffb070, #e5641c 60%, #7a2a05)",
                      boxShadow: "0 0 8px rgba(255,140,60,.6)",
                      rotateX: -TILT,
                    }}
                    initial={false}
                    animate={{
                      x: cur.path.map((p) => p.x - 6.5),
                      y: cur.path.map((p) => p.y - 6.5),
                      z: cur.path.map((p) => p.h),
                      opacity: cur.next ? 1 : [...cur.path.map(() => 1).slice(0, -1), 0],
                    }}
                    transition={{ duration: FLIGHT, ease: "linear" }}
                  />
                  {/* make: rim flash + points */}
                  {!cur.next && (
                    <>
                      <motion.div
                        className="absolute rounded-full border-2 border-[#f5c542]"
                        style={{ left: rimTop.x - 10, top: rimTop.y - 10, width: 20, height: 20, z: 10 * FT }}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: [0.6, 0.6, 3], opacity: [0, 1, 0] }}
                        transition={{ duration: FLIGHT + 0.7, times: [0, 0.62, 1] }}
                      />
                      <motion.div
                        className="absolute text-[22px] font-black"
                        style={{ left: rimTop.x - 20, top: rimTop.y - 15, width: 40, textAlign: "center", color: col, rotateX: -TILT, textShadow: "0 2px 8px #000" }}
                        initial={{ z: 13 * FT, opacity: 0 }}
                        animate={{ z: [13 * FT, 13 * FT, 20 * FT], opacity: [0, 1, 0] }}
                        transition={{ duration: FLIGHT + 1.2, times: [0, 0.52, 1] }}
                      >
                        +{cur.pts}
                      </motion.div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          {/* lens vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_50%_50%,transparent_55%,rgba(6,6,8,.9))]" />
        </div>

      </div>

      {/* play-by-play, under the court: newest on top, older ones pushed down and faded */}
      <div className="relative mt-3 min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_62%,transparent)]">
        <ol className="flex flex-col gap-1.5">
          <AnimatePresence initial={false} mode="popLayout">
            {feed.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.98 }}
                animate={{ opacity: i === 0 ? 1 : Math.max(0.15, 0.6 - (i - 1) * 0.22), y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <Play p={p} big={i === 0} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
      {n > 1 && (
        <button
          onClick={() => setOpen(true)}
          className="relative mt-1 self-center rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-widest text-white/60 transition-colors hover:bg-white hover:text-black"
        >
          SEE FULL PLAY-BY-PLAY · {n}
        </button>
      )}

      {/* full play-by-play */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-20 flex flex-col rounded-3xl bg-[#0b0b0d]/95 p-5 backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono text-[11px] tracking-widest text-white/50">PLAY-BY-PLAY · DAINES {cur.score}</p>
              <button onClick={() => setOpen(false)} className="font-mono text-[11px] text-white/60 hover:text-white">
                close ✕
              </button>
            </div>
            <ol className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
              {PLAYS.slice(0, n)
                .slice()
                .reverse()
                .map((p) => (
                  <li key={p.id}>
                    <Play p={p} big />
                  </li>
                ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
