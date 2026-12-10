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

export const milestones: Milestone[] = [
  { id: "cvhs", title: "Central Valley Bears", org: "Central Valley High School", role: "#30", years: "2010 – 2014", era: "school", logo: "/logos/cv-bears.png" },
  { id: "romney-14", title: "First summer selling", org: "Romney Pest Control", role: "door to door, Texas", years: "summer 2014", era: "school", logo: "/logos/romney.png" },
  { id: "mission", title: "Utah St. George Mission", org: "Full-time missionary", years: "2014 – 2016", era: "mission", logo: "/logos/st-george.png" },
  { id: "uvu", title: "Utah Valley University", org: "BS, Biology", years: "2017 – 2021", era: "mission", logo: "/logos/uvu-wolverine.png", note: "BS in biology, with R analytics projects on basketball play effectiveness" },
  { id: "romney", title: "Summer sales", org: "Romney Pest Control", role: "Dallas, Houston, San Antonio, Austin", years: "2017 – 2020", era: "mission", logo: "/logos/romney.png" },
  { id: "uvu-mbb", title: "Head student manager", org: "Utah Valley men's basketball", years: "2020 – 2021", era: "mission", logo: "/logos/uvu-wolverine.png", note: "brought new analytics to the staff (play efficiency, half-court ball movement) and ran a crew of 5 managers" },
  { id: "isu", title: "Graduate assistant coach", org: "Idaho State men's basketball", years: "2021", era: "work", logo: "/logos/isu-bengal.png", note: "led analytics for the coaching staff, rating play and player efficiency in R, and ran road-trip logistics for a 25-person team" },
  { id: "zartico", title: "Data analyst", org: "Zartico", years: "2022 – 2024", era: "work", logo: "/logos/zartico-fox.png", note: "built an internal web app that automated data and viz delivery: 30+ minutes down to under 1" },
  { id: "cs50", title: "Harvard CS50", org: "computer science, edX", years: "2023", era: "work", tag: "CS50", note: "finished Harvard's intro to computer science" },
  { id: "redo", title: "Product analyst", org: "Redo", years: "2024 – 2026", era: "work", logo: "/logos/redo.png" },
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
