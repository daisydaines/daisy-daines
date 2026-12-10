import { ArrowUpRight, Github, Linkedin, Lock } from "lucide-react";
import { XIcon } from "@/components/XIcon";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Tile } from "@/components/bento/Tile";
import { Gamecast } from "@/components/bento/Gamecast";
import { Countdown } from "@/components/Countdown";
import { social, personalProjects, clientProjects } from "@/lib/data";

const TEAMS = [
  { name: "Central Valley Bears", logo: "/logos/cv-bears.png" },
  { name: "Romney Pest Control", logo: "/logos/romney.png" },
  { name: "Utah St. George Mission", logo: "/logos/st-george.png" },
  { name: "Utah Valley University", logo: "/logos/uvu-wolverine.png" },
  { name: "Idaho State", logo: "/logos/isu-bengal.png" },
  { name: "Zartico", logo: "/logos/zartico-fox.png" },
  { name: "Redo", logo: "/logos/redo.png" },
  { name: "PestLaunch", logo: "/logos/pestlaunch-icon.png" },
];

// 8 runs + 8 stations
const STATIONS = ["run", "ski", "run", "sled push", "run", "sled pull", "run", "burpees", "run", "row", "run", "farmers", "run", "lunges", "run", "wall balls"];

export default function Home() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 pt-24 pb-16 md:px-8 md:pt-28">
        <div className="grid auto-rows-[168px] grid-cols-2 gap-3 md:auto-rows-[190px] md:grid-cols-4 md:gap-4">
          {/* intro */}
          <Tile i={0} className="col-span-2 row-span-2 bg-[#0f0f12] p-6 md:p-8">
            {/* faded portrait, right side, like the player cut-outs on the shot-chart posters */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/me.webp"
              alt=""
              aria-hidden
              className="pointer-events-none absolute right-0 bottom-0 h-[92%] translate-x-[10.5%] w-auto object-contain object-right-bottom opacity-20 md:opacity-[0.36] grayscale transition-all duration-700 group-hover:opacity-50 group-hover:grayscale-[40%]"
              style={{
                maskImage: "linear-gradient(to left, #000 70%, transparent 100%), linear-gradient(to top, transparent 0%, #000 24%)",
                maskComposite: "intersect",
                WebkitMaskImage: "linear-gradient(to left, #000 70%, transparent 100%), linear-gradient(to top, transparent 0%, #000 24%)",
                WebkitMaskComposite: "source-in",
              }}
            />
            <div className="relative flex h-full flex-col">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-white/70">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                building pestlaunch os
              </span>
              <h1 className="mt-auto font-mono text-5xl leading-[0.9] font-semibold tracking-tighter text-white md:text-7xl">
                daisy
                <br />
                daines
              </h1>
              <p className="mt-4 max-w-[62%] text-[15px] leading-relaxed text-white/60 md:max-w-none">
                i build things for the internet, write poems to express myself and pursue fitness goals that stretch me.
              </p>
              <div className="mt-5 flex gap-2">
                {social.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/60 transition-colors hover:bg-white hover:text-black"
                  >
                    {s.label === "github" ? <Github size={16} /> : s.label === "linkedin" ? <Linkedin size={16} /> : <XIcon size={14} />}
                  </a>
                ))}
              </div>
            </div>
          </Tile>

          {/* hyrox */}
          <Tile i={1} className="col-span-1 row-span-2 border-transparent bg-[#f5c542] p-5 text-black md:p-6">
            <div className="flex h-full flex-col">
              <p className="font-mono text-[11px] font-semibold tracking-widest">HYROX · LAS VEGAS</p>
              <p className="font-mono text-[11px] text-black/55">mar 13, 2027</p>
              <p className="mt-auto font-mono text-7xl font-bold leading-none tracking-tighter tabular-nums md:text-8xl">
                <Countdown />
              </p>
              <p className="mt-1 font-mono text-xs text-black/60">days to the start line</p>
              <div className="mt-5 flex h-8 items-end gap-[3px]" aria-hidden>
                {STATIONS.map((s, i) => (
                  <span
                    key={i}
                    title={s}
                    className={`flex-1 rounded-sm transition-all duration-300 group-hover:opacity-100 ${
                      s === "run" ? "h-3 bg-black/80" : "h-full bg-black/35"
                    }`}
                    style={{ transitionDelay: `${i * 25}ms` }}
                  />
                ))}
              </div>
              <p className="mt-3 font-mono text-[11px] text-black/60">race 01 · SLC mixed doubles ✓</p>
            </div>
          </Tile>

          {/* pestlaunch */}
          <Tile i={2} href="https://victory-pest.vercel.app" className="col-span-1 border-transparent bg-[#38b6ff] p-5 text-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logos/pestlaunch-icon.png"
              alt=""
              className="absolute -right-6 -bottom-8 h-36 w-36 rotate-12 opacity-90 transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-0"
            />
            <p className="relative text-lg font-bold tracking-tight">PestLaunch OS</p>
            <p className="relative font-mono text-[11px] text-black/60">os for pest-control companies</p>
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-1 rounded-full bg-black px-2.5 py-1 font-mono text-[11px] text-white">
              live <ArrowUpRight size={12} />
            </span>
          </Tile>

          {/* god first */}
          <Tile i={3} className="col-span-1 bg-black p-5">
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-2xl font-semibold leading-tight tracking-[0.25em] text-[#d4b595] transition-all duration-500 group-hover:tracking-[0.35em]">
                GOD
                <br />
                FIRST
              </p>
              <p className="mt-3 font-mono text-[11px] text-white/40">app · launching soon</p>
            </div>
          </Tile>

          {/* career gamecast */}
          <Tile i={4} className="col-span-2 row-span-3 bg-[#0b0b0d] p-5 md:p-6">
            <Gamecast />
          </Tile>

          {/* teams marquee */}
          <Tile i={5} className="col-span-2 flex flex-col justify-between bg-[#121216] py-5">
            <p className="px-5 font-mono text-[11px] tracking-widest text-white/40">8 TEAMS · 2010 → NOW</p>
            <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
              <div className="animate-marquee flex w-max gap-4">
                {[...TEAMS, ...TEAMS].map((t, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={t.logo}
                    alt={i < TEAMS.length ? t.name : ""}
                    title={t.name}
                    className="h-[88px] w-[120px] shrink-0 rounded-2xl bg-white/[0.06] object-contain p-4 grayscale transition-all duration-300 hover:grayscale-0"
                  />
                ))}
              </div>
            </div>
            <p className="px-5 font-mono text-[11px] text-white/30">hs → mission → college → coaching → data → building</p>
          </Tile>

          {/* writing, locked */}
          <Tile i={6} href="/writing" className="col-span-1 bg-[#141018] p-5 md:row-span-2">
            <div className="space-y-2 blur-[3px] transition-all duration-500 group-hover:blur-[1.5px]" aria-hidden>
              {[92, 70, 84, 55, 76, 0, 88, 64, 80, 47, 0, 90, 72, 58, 83, 66].map((w, i) => (
                <div key={i} className={w ? "h-2 rounded-full bg-white/25" : "h-3"} style={{ width: `${w}%` }} />
              ))}
            </div>
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-white">
                  <Lock size={14} /> writing
                </p>
                <p className="font-mono text-[11px] text-white/40">locker room · ask for the code</p>
              </div>
              <ArrowUpRight size={16} className="text-white/40 transition-colors group-hover:text-white" />
            </div>
          </Tile>

          {/* countitprints */}
          <Tile i={7} href="https://countitprints.com" className="col-span-1 border-transparent bg-[#f4efe6] p-5 text-black md:row-span-2">
            <div className="flex items-start gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/countitprints.png" alt="" className="h-8 w-8 object-contain" />
              <div>
                <p className="text-lg leading-tight font-bold tracking-tight">countitprints</p>
                <p className="font-mono text-[11px] text-black/55">shot chart posters</p>
              </div>
              <ArrowUpRight size={16} className="ml-auto text-black/40" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/poster-kobe.webp"
              alt="Kobe Bryant career shot chart poster"
              className="absolute -right-3 -bottom-10 hidden w-[78%] rotate-[5deg] rounded-sm shadow-[0_18px_40px_rgba(0,0,0,.35)] transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-[2deg] md:block"
            />
          </Tile>

          {/* more builds */}
          <Tile i={8} className="col-span-2 row-span-2 bg-[#0f0f12] p-5 md:col-span-4 md:row-span-1 md:px-6 md:py-5">
            <div className="flex h-full flex-col">
              <p className="font-mono text-[11px] tracking-widest text-white/40">MORE BUILDS</p>
              <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 content-start gap-2 overflow-hidden sm:grid-cols-2 md:grid-cols-3">
                {[...personalProjects.filter((p) => p.name !== "countitprints"), ...clientProjects]
                  .filter((p) => p.isLive)
                  .map((p) => (
                    <a
                      key={p.name}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/b flex items-start justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-white">{p.name}</span>
                        <span className="block truncate text-[11px] text-white/45">{p.description}</span>
                      </span>
                      <span className="mt-0.5 flex shrink-0 items-center gap-1 font-mono text-[10px] text-white/35 group-hover/b:text-white/70">
                        {p.tag}
                        <ArrowUpRight size={11} />
                      </span>
                    </a>
                  ))}
              </div>
            </div>
          </Tile>
        </div>
      </main>
      <Footer />
    </>
  );
}
