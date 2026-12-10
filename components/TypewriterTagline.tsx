"use client";

import { useState, useEffect } from "react";

const words = [
  "dad 💛",
  "builder.",
  "poet.",
  "developer.",
  "hyrox racer.",
  "writer.",
  "data enthusiast.",
];

const TYPING_MS = 75;
const DELETING_MS = 38;
const PAUSE_FULL = 1600;
const PAUSE_EMPTY = 180;

export function TypewriterTagline({
  className = "text-foreground/50",
  caretClassName = "bg-foreground/40",
}: { className?: string; caretClassName?: string } = {}) {
  const [displayed, setDisplayed] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting" | "waiting">("typing");

  useEffect(() => {
    const word = Array.from(words[wordIdx]); // by character, so emoji aren't split mid-type
    const shown = Array.from(displayed);

    if (phase === "typing") {
      if (shown.length < word.length) {
        const t = setTimeout(
          () => setDisplayed(word.slice(0, shown.length + 1).join("")),
          TYPING_MS
        );
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setPhase("pausing"), PAUSE_FULL);
      return () => clearTimeout(t);
    }

    if (phase === "pausing") {
      const t = setTimeout(() => setPhase("deleting"), 80);
      return () => clearTimeout(t);
    }

    if (phase === "deleting") {
      if (shown.length > 0) {
        const t = setTimeout(
          () => setDisplayed((d) => Array.from(d).slice(0, -1).join("")),
          DELETING_MS
        );
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => {
        setWordIdx((i) => (i + 1) % words.length);
        setPhase("waiting");
      }, PAUSE_EMPTY);
      return () => clearTimeout(t);
    }

    if (phase === "waiting") {
      const t = setTimeout(() => setPhase("typing"), 80);
      return () => clearTimeout(t);
    }
  }, [displayed, wordIdx, phase]);

  return (
    <span className={`font-mono text-lg md:text-xl tracking-tight ${className}`}>
      {displayed}
      <span
        className={`inline-block w-[2px] h-[1.1em] ml-0.5 align-middle ${caretClassName}`}
        style={{ animation: "blink 1.1s step-end infinite" }}
      />
    </span>
  );
}
