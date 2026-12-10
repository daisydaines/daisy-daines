// Countries visited. `atlas` is the name world-atlas uses (scripts/build-globe-dots.mjs reads it to light
// the globe); `label` is what the site shows. Re-run the script after editing:
//   node scripts/build-globe-dots.mjs

export interface Place {
  label: string;
  flag: string;
  atlas: string;
  lat: number; // where the globe turns to show it
  lon: number;
  box?: [number, number, number, number]; // only light dots inside [west, south, east, north] (e.g. mainland France)
  pin?: boolean; // too small for the dot grid: force a small cluster of lit dots at lat/lon
}

export const places: Place[] = [
  { label: "United States", flag: "🇺🇸", atlas: "United States of America", lat: 39, lon: -98 },
  { label: "Mexico", flag: "🇲🇽", atlas: "Mexico", lat: 23, lon: -102 },
  { label: "Saint Maarten", flag: "🇸🇽", atlas: "Sint Maarten", lat: 18.04, lon: -63.07, pin: true },
  { label: "Jamaica", flag: "🇯🇲", atlas: "Jamaica", lat: 18.1, lon: -77.3 },
  { label: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", atlas: "United Kingdom", lat: 52.5, lon: -1.5 },
  { label: "France", flag: "🇫🇷", atlas: "France", lat: 46.6, lon: 2.4, box: [-6, 41, 10, 52] },
  { label: "Netherlands", flag: "🇳🇱", atlas: "Netherlands", lat: 52.2, lon: 5.3 },
  { label: "Czech Republic", flag: "🇨🇿", atlas: "Czechia", lat: 49.8, lon: 15.5 },
  { label: "Kenya", flag: "🇰🇪", atlas: "Kenya", lat: 0.2, lon: 37.9 },
  { label: "Tanzania & Zanzibar", flag: "🇹🇿", atlas: "Tanzania", lat: -6.4, lon: 35 },
  { label: "Japan", flag: "🇯🇵", atlas: "Japan", lat: 36.2, lon: 138.3 },
  { label: "South Korea", flag: "🇰🇷", atlas: "South Korea", lat: 36.5, lon: 127.9 },
];
