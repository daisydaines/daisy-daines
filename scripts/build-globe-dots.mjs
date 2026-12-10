// Builds public/globe-dots.json: a dotted world (land only) for the countries globe, with visited
// countries flagged. Run after changing the list in lib/travel.ts:  node scripts/build-globe-dots.mjs
// Output: { dots: [[lat, lon, visited 0|1], ...] }, rounded to 0.1°.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoContains, geoBounds } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const world = require("world-atlas/countries-50m.json");
const countries = feature(world, world.objects.countries).features;

// visited country names, as world-atlas spells them (kept in sync with lib/travel.ts)
const src = readFileSync(new URL("../lib/travel.ts", import.meta.url), "utf8");
const VISITED = new Set([...src.matchAll(/atlas: "([^"]+)"/g)].map((m) => m[1]));
const BOX = Object.fromEntries([...src.matchAll(/atlas: "([^"]+)"[^}\n]*?box: \[([^\]]+)\]/g)].map((m) => [m[1], m[2].split(",").map(Number)]));
const inBox = (name, [lon, lat]) => {
  const b = BOX[name];
  return !b || (lon >= b[0] && lat >= b[1] && lon <= b[2] && lat <= b[3]);
};
const missing = [...VISITED].filter((n) => !countries.some((c) => c.properties.name === n));
if (missing.length) throw new Error("not in world-atlas: " + missing.join(", "));

const STEP = 1.15; // degrees of latitude between rows; columns are widened toward the poles to keep spacing even
const out = new Map();
const key = (lat, lon) => `${lat.toFixed(1)},${lon.toFixed(1)}`;

const visitedFeatures = countries.filter((c) => VISITED.has(c.properties.name));

// coarse grid over the whole world
for (let lat = -58; lat <= 82; lat += STEP) {
  const n = Math.max(1, Math.round((360 / STEP) * Math.cos((lat * Math.PI) / 180)));
  for (let i = 0; i < n; i++) {
    const lon = -180 + (360 * i) / n;
    const pt = [lon, lat];
    const c = countries.find((f) => geoContains(f, pt));
    if (!c) continue;
    out.set(key(lat, lon), [+lat.toFixed(1), +lon.toFixed(1), VISITED.has(c.properties.name) && inBox(c.properties.name, pt) ? 1 : 0]);
  }
}
// finer grid inside visited countries so small ones (Jamaica) still light up
for (const c of visitedFeatures) {
  const b = BOX[c.properties.name];
  const [[w, s], [e, n]] = b ? [[b[0], b[1]], [b[2], b[3]]] : geoBounds(c);
  const step = Math.max(0.35, Math.min(STEP, (n - s) / 6));
  for (let lat = s; lat <= n; lat += step) {
    for (let lon = w; lon <= (e < w ? e + 360 : e); lon += step / Math.max(0.3, Math.cos((lat * Math.PI) / 180))) {
      const L = lon > 180 ? lon - 360 : lon;
      if (geoContains(c, [L, lat])) out.set(key(lat, L), [+lat.toFixed(1), +L.toFixed(1), 1]);
    }
  }
}

// tiny islands: a small lit cluster at the given spot
for (const m of src.matchAll(/lat: ([-\d.]+), lon: ([-\d.]+), pin: true/g)) {
  const [lat, lon] = [+m[1], +m[2]];
  for (const [dy, dx] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) out.set(key(lat + dy, lon + dx), [+(lat + dy).toFixed(1), +(lon + dx).toFixed(1), 1]);
}

const dots = [...out.values()];
writeFileSync(new URL("../public/globe-dots.json", import.meta.url), JSON.stringify({ dots }));
console.log(`dots: ${dots.length}, visited: ${dots.filter((d) => d[2]).length}`);
