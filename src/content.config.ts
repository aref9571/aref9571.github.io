import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().min(1),
    summary: z.string(),
    stack: z.array(z.string()).min(1),
    status: z.string(),
    tests: z.string(),
    repo: z.url(),
    scene: z.enum(["tracelite", "hookline", "jobtrackr", "waste", "insights", "maks"]),
    steps: z.array(z.string()).min(4),
    inProgress: z.boolean(),
    demo: z.string().optional(),
    poster: z.string().optional(),
    captions: z.string().optional(),
    videoText: z.array(z.object({ at: z.string().regex(/^\d+:\d{2}$/), text: z.string() })).optional(),
  }),
});

export const collections = { projects };
