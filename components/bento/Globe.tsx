"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// Dotted globe: land as dots, visited countries in orange, an ember halo, slow spin, drag to turn.
// Data from public/globe-dots.json (scripts/build-globe-dots.mjs).

const ORANGE = [255, 106, 26];
const DOT = [150, 150, 158];

export function Globe({ focus }: { focus?: { lat: number; lon: number } | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const focusRef = useRef(focus);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let dots: [number, number, number][] = [];
    let raf = 0;
    let lon0 = -40; // view centre
    let lat0 = 18;
    let drag: { x: number; y: number; lon: number; lat: number } | null = null;
    let alive = true;
    let last = performance.now();
    let spin = 0; // current spin speed, deg/s; eases toward SPIN so it picks up smoothly after hover or drag
    const SPIN = 7;

    fetch("/globe-dots.json")
      .then((r) => r.json())
      .then((j) => alive && (dots = j.dots));

    const size = () => {
      const r = cv.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = r.width * d;
      cv.height = r.height * d;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const W = cv.width;
      const H = cv.height;
      const R = Math.min(W, H) * 0.42;
      const cx = W / 2;
      const cy = H / 2;
      ctx.clearRect(0, 0, W, H);

      // halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.22);
      halo.addColorStop(0, "rgba(255,106,26,0.28)");
      halo.addColorStop(0.35, "rgba(120,45,10,0.14)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
      ctx.fill();
      // sphere body
      const body = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      body.addColorStop(0, "#1d1c1f");
      body.addColorStop(1, "#0b0b0d");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      const l0 = (lon0 * Math.PI) / 180;
      const p0 = (lat0 * Math.PI) / 180;
      const sp0 = Math.sin(p0);
      const cp0 = Math.cos(p0);
      const base = Math.max(1, R / 210);
      for (const [lat, lon, v] of dots) {
        const p = (lat * Math.PI) / 180;
        const l = (lon * Math.PI) / 180 - l0;
        const cp = Math.cos(p);
        const sp = Math.sin(p);
        const cosc = sp0 * sp + cp0 * cp * Math.cos(l);
        if (cosc < 0) continue; // back of the globe
        const x = cx + R * cp * Math.sin(l);
        const y = cy - R * (cp0 * sp - sp0 * cp * Math.cos(l));
        const a = 0.25 + 0.75 * cosc;
        const c = v ? ORANGE : DOT;
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(v ? 0.95 : 0.55) * a})`;
        ctx.beginPath();
        ctx.arc(x, y, base * (v ? 1.45 : 1.1) * (0.6 + 0.4 * cosc), 0, Math.PI * 2);
        ctx.fill();
      }
      // rim light
      const rim = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R);
      rim.addColorStop(0, "rgba(0,0,0,0)");
      rim.addColorStop(1, "rgba(255,120,50,0.10)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // motion: ease toward a hovered country, otherwise spin slowly
      const f = focusRef.current;
      if (drag) {
        spin = 0;
      } else if (f) {
        spin = 0;
        const dl = ((((f.lon - lon0) % 360) + 540) % 360) - 180;
        lon0 += dl * 0.06;
        lat0 += (Math.max(-30, Math.min(45, f.lat)) - lat0) * 0.06;
      } else if (!reduce) {
        spin += (SPIN - spin) * Math.min(1, dt * 2.5); // back to full speed in about a second, no pause
        lon0 += spin * dt;
        lat0 += (18 - lat0) * Math.min(1, dt * 0.6);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, lon: lon0, lat: lat0 };
      cv.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      lon0 = drag.lon - (e.clientX - drag.x) * 0.35;
      lat0 = Math.max(-60, Math.min(70, drag.lat + (e.clientY - drag.y) * 0.35));
    };
    const up = () => {
      drag = null;
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, [reduce]);

  return <canvas ref={ref} className="h-full w-full cursor-grab touch-none active:cursor-grabbing" aria-label="Globe of countries visited" role="img" />;
}
