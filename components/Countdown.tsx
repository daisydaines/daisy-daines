"use client";

import { useSyncExternalStore } from "react";
import { RACE_DATE } from "@/lib/career";

const noop = () => () => {};
const daysLeft = () => Math.max(0, Math.ceil((RACE_DATE.getTime() - Date.now()) / 86400000));

// days until the next Hyrox race; renders "—" on the server so there's no hydration mismatch
export function Countdown() {
  const days = useSyncExternalStore(noop, daysLeft, () => null);
  return <>{days ?? "—"}</>;
}
