import type { APIRoute } from "astro";
import { graphEdges, graphNodes } from "../hero/graphData";
import { readColourTokens } from "../lib/tokens";

const project = ([x, y, z]: [number, number, number]) => ({
  x: Math.round(250 + x * 78 + z * 22),
  y: Math.round(215 - y * 78 + z * 14),
});

export const GET: APIRoute = () => {
  const { ink, cobalt, graphite } = readColourTokens();
  const points = new Map(graphNodes.map((node) => [node.id, project(node.position)]));
  const lines = graphEdges
    .map(([from, to]) => {
      const a = points.get(from);
      const b = points.get(to);
      return a && b ? `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />` : "";
    })
    .join("");
  const nodes = graphNodes
    .map((node) => {
      const point = points.get(node.id);
      if (!point) return "";
      const project = node.kind === "project";
      return `<circle cx="${point.x}" cy="${point.y}" r="${project ? 11 : 7}" class="${node.kind}" /><text x="${point.x}" y="${point.y + (project ? 30 : 24)}" text-anchor="middle" class="${node.kind}">${node.label}</text>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 420"><style>line{stroke:${graphite};stroke-width:1.5;stroke-opacity:.6}circle.project{fill:${cobalt}}circle.tech{fill:${ink}}text{font-family:"Segoe UI",Helvetica,Arial,sans-serif;fill:${ink};font-size:15px;font-weight:600}text.tech{fill:${graphite};font-size:13px;font-weight:400}</style>${lines}${nodes}</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};
