export interface GraphNode {
  id: string;
  label: string;
  kind: "project" | "tech";
  position: [number, number, number];
}

export const graphNodes: GraphNode[] = [
  { id: "java", label: "Java", kind: "tech", position: [-1.6, 0.3, 0] },
  { id: "python", label: "Python", kind: "tech", position: [1.6, 0.2, 0.3] },
  { id: "postgres", label: "PostgreSQL", kind: "tech", position: [0, -1.3, -0.4] },
  { id: "tracelite", label: "TraceLite", kind: "project", position: [-0.4, 1.4, 0.8] },
  { id: "hookline", label: "HookLine", kind: "project", position: [0.9, -0.5, 1.4] },
  { id: "jobtrackr", label: "JobTrackr API", kind: "project", position: [-2.0, -1.0, 0.7] },
  { id: "waste-sorting", label: "Waste Sorting", kind: "project", position: [2.2, 1.2, -0.3] },
  { id: "tracelite-insights", label: "TraceLite Insights", kind: "project", position: [1.0, 1.9, -1.0] },
  { id: "maks", label: "Maks wallet", kind: "project", position: [-1.1, -0.6, -1.6] },
];

export const graphEdges: Array<[string, string]> = [
  ["tracelite", "java"],
  ["tracelite", "postgres"],
  ["tracelite", "tracelite-insights"],
  ["hookline", "python"],
  ["hookline", "postgres"],
  ["jobtrackr", "java"],
  ["jobtrackr", "postgres"],
  ["waste-sorting", "python"],
  ["tracelite-insights", "python"],
  ["maks", "java"],
  ["maks", "postgres"],
];

export const graphDescription =
  "Graph of Aref's projects and the technology they share. TraceLite, JobTrackr API and Maks wallet are built with Java. HookLine, Waste Sorting and TraceLite Insights are built with Python. TraceLite, HookLine, JobTrackr API and Maks wallet store data in PostgreSQL. TraceLite Insights reads TraceLite's data.";
