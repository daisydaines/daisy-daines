import Link from "next/link";
import { Lock } from "lucide-react";
import { LOCKER_HINT, safeNext } from "@/lib/locker";

export const metadata = { title: "locker room · daisydaines", robots: { index: false } };

export default async function Locker({ searchParams }: { searchParams: Promise<{ next?: string; e?: string }> }) {
  const { next, e } = await searchParams;
  const to = safeNext(next);
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050507] px-6 text-[#f4efe6]">
      <div className="w-full max-w-sm">
        <p className="flex items-center gap-2 font-mono text-xs tracking-[0.3em] text-white/40">
          <Lock size={12} /> LOCKER ROOM
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tighter">writing</h1>
        <p className="mt-3 text-white/50">poems and journal entries. players and family only. ask me for the code.</p>

        <form action="/api/locker" method="post" className="mt-8 space-y-3">
          <input type="hidden" name="next" value={to} />
          <input
            type="password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            placeholder="locker code"
            aria-label="locker code"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 font-mono outline-none focus:border-white/40"
          />
          {LOCKER_HINT && <p className="font-mono text-xs text-white/40">hint: {LOCKER_HINT}</p>}
          {e === "1" && <p className="text-sm text-red-400">That code didn&apos;t work. Try again.</p>}
          {e === "off" && <p className="text-sm text-amber-300">The locker room isn&apos;t open yet.</p>}
          <button className="w-full rounded-lg bg-white px-4 py-3 font-mono text-sm text-black transition-opacity hover:opacity-85">
            enter
          </button>
        </form>

        <Link href="/" className="mt-10 inline-block font-mono text-xs text-white/30 hover:text-white/60">
          ← back to the game
        </Link>
      </div>
    </main>
  );
}
