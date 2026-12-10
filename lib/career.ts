// Career milestones. Each one is a "make" on the home-page shot chart: time sweeps around the
// basket from the left corner to the right, and range grows by era (rim → midrange → deep three).

export type Era = "school" | "mission" | "work" | "building";

export const ERAS: Record<Era, { label: string; color: string; range: [number, number] }> = {
  school: { label: "18 & under", color: "#6fa8dc", range: [3, 9] },
  mission: { label: "mission & college", color: "#d9734e", range: [10, 16] },
  work: { label: "work", color: "#5b7cff", range: [16.5, 22] },
  building: { label: "building", color: "#f5c542", range: [24, 27] },
};

export interface Milestone {
  id: string;
  title: string;
  org: string;
  role?: string;
  years: string;
  era: Era;
  logo?: string;
  href?: string;
  next?: boolean; // the shot that hasn't gone up yet
  note?: string; // what got produced, shown on the play card and the LED ribbon
  tag?: string; // badge text when there's no logo
}

// short version for the LED ribbon board in the gamecast
export const LED: Record<string, string> = {
  cvhs: "CV BEARS · #30 · 2010–14",
  "romney-14": "ROMNEY PEST · FIRST SUMMER SELLING",
  mission: "ST. GEORGE MISSION · 2014–16",
  uvu: "UTAH VALLEY · BS BIOLOGY",
  romney: "ROMNEY PEST · $500K+ CLOSED",
  "uvu-mbb": "UVU HOOPS · WAC TITLE SEASON",
  isu: "IDAHO STATE · ANALYTICS + COACHING",
  zartico: "ZARTICO · REPORTS 98% FASTER",
  cs50: "HARVARD CS50",
  "zartico-eng": "ZARTICO · 90% FEWER BUGS",
  redo: "REDO · $4M+ FROM A/B TESTS",
  pestlaunch: "PESTLAUNCH OS · LIVE",
  godfirst: "GOD FIRST · COMING SOON",
  courts: "COUNT IT PRINTS · SHOT CHARTS",
  "hyrox-slc": "HYROX SLC · FINISHED",
  "hyrox-lv": "HYROX LAS VEGAS · 3.13.27",
};

export const milestones: Milestone[] = [
  { id: "cvhs", title: "Central Valley Bears", org: "Central Valley High School", role: "#30", years: "2010 – 2014", era: "school", logo: "/logos/cv-bears.png" },
  { id: "romney-14", title: "First summer selling", org: "Romney Pest Control", role: "door to door, Texas", years: "summer 2014", era: "school", logo: "/logos/romney.png" },
  { id: "mission", title: "Utah St. George Mission", org: "Full-time missionary", years: "2014 – 2016", era: "mission", logo: "/logos/st-george.png" },
  { id: "uvu", title: "Utah Valley University", org: "BS, Biology", years: "2017 – 2021", era: "mission", logo: "/logos/uvu-wolverine.png", note: "BS in biology, plus a 'Moneyball' R study of NBA salary vs. winning" },
  { id: "romney", title: "Summer sales", org: "Romney Pest Control", role: "Dallas, Houston, San Antonio, Austin", years: "2017 – 2020", era: "mission", logo: "/logos/romney.png", note: "closed over $500K in revenue door to door across Dallas, Houston, San Antonio and Austin" },
  { id: "uvu-mbb", title: "Analytics lead", org: "Utah Valley men's basketball", years: "2020 – 2021", era: "mission", logo: "/logos/uvu-wolverine.png", note: "play-effectiveness and lineup models for a WAC title season; play-by-play tagging 36% faster" },
  { id: "isu", title: "Analytics & assistant coach", org: "Idaho State men's basketball", years: "2021", era: "work", logo: "/logos/isu-bengal.png", note: "ran all practice and game data; built player ratings, play ratings and scouting reports used in-game" },
  { id: "zartico", title: "Data analyst", org: "Zartico", years: "2022 – 2023", era: "work", logo: "/logos/zartico-fox.png", note: "automated Python/SQL pipelines cut monthly client report time 98%; built a visitor segmentation model" },
  { id: "cs50", title: "Harvard CS50", org: "computer science, edX", years: "2023", era: "work", logo: "/logos/harvard.png", tag: "CS50", note: "finished Harvard's intro to computer science" },
  { id: "zartico-eng", title: "Analytics & software engineer", org: "Zartico", years: "2023 – 2024", era: "work", logo: "/logos/zartico-fox.png", note: "shipped data products to hundreds of destination orgs; React rebuild cut bugs 90% and code 51%" },
  { id: "redo", title: "Product analyst", org: "Redo", years: "2024 – 2026", era: "work", logo: "/logos/redo.png", note: "A/B tests on the top product lifted attachment 11%, over $4M in annualized revenue" },
  { id: "pestlaunch", title: "PestLaunch OS", org: "the operating system for pest-control companies", years: "live", era: "building", logo: "/logos/pestlaunch-icon.png", href: "https://victory-pest.vercel.app" },
  { id: "godfirst", title: "God First", org: "connect with God before your apps", years: "launching soon", era: "building", logo: "/logos/god-first.png" },
  { id: "courts", title: "countitprints", org: "3D shot charts and posters", years: "shipped", era: "building", logo: "/logos/countitprints.png", href: "https://countitprints.com" },
  { id: "hyrox-slc", title: "Hyrox Salt Lake City", org: "mixed doubles", years: "finished", era: "building", tag: "HYROX" },
  { id: "hyrox-lv", title: "Hyrox Las Vegas", org: "next race", years: "mar 13, 2027", era: "building", next: true, tag: "HYROX" },
];

export const RACE_DATE = new Date("2027-03-13T08:00:00-08:00");

// chart coordinates in feet: basket at (0, 0), x across the court (±25), y out from the basket
export function placeMilestones() {
  let s = 30;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = milestones.length;
  return milestones.map((m, i) => {
    const [lo, hi] = ERAS[m.era].range;
    const ang = (-0.43 + (0.86 * i) / (n - 1)) * Math.PI + (r() - 0.5) * 0.08;
    const dist = m.next ? 29 : lo + r() * (hi - lo);
    let x = Math.sin(ang) * dist;
    let y = Math.cos(ang) * dist;
    if (Math.abs(x) > 23.5) x = Math.sign(x) * 23.5;
    if (y < -3) y = -3;
    return { ...m, x, y };
  });
}
