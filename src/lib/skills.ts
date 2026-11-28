export interface ProjectStack {
  slug: string;
  title: string;
  stack: string[];
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function projectsUsing(skill: string, projects: ProjectStack[]): ProjectStack[] {
  const pattern = new RegExp(`^${escape(skill)}( \\d[\\d.]*)?$`, "i");
  return projects.filter((project) => project.stack.some((item) => pattern.test(item)));
}
