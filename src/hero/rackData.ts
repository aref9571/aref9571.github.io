export interface Rack {
  slug: string;
  label: string;
  angle: number;
}

export const racks: Rack[] = [
  { slug: "tracelite", label: "TraceLite", angle: -80 },
  { slug: "hookline", label: "HookLine", angle: -48 },
  { slug: "jobtrackr", label: "JobTrackr", angle: -16 },
  { slug: "waste-sorting", label: "Waste Sorting", angle: 16 },
  { slug: "tracelite-insights", label: "Insights", angle: 48 },
  { slug: "maks", label: "Maks", angle: 80 },
];

export const heroDescription =
  "A small data center with six server racks, one for each of Aref's projects: TraceLite, HookLine, JobTrackr API, Waste Sorting, TraceLite Insights and Maks wallet. Glowing packets travel along cables from a central switch to each rack.";
