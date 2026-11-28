export interface DemoFields {
  demo?: string;
  poster?: string;
  captions?: string;
}

export interface ResolvedDemo {
  video?: string;
  poster?: string;
  captions?: string;
}

export function resolveDemo(fields: DemoFields, fileExists: (path: string) => boolean): ResolvedDemo {
  if (!fields.demo || !fileExists(fields.demo)) return {};
  const resolved: ResolvedDemo = { video: fields.demo };
  if (fields.poster && fileExists(fields.poster)) resolved.poster = fields.poster;
  if (fields.captions && fileExists(fields.captions)) resolved.captions = fields.captions;
  return resolved;
}
