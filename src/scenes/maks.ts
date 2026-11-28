import { parts, sceneFrom } from "./build";
import type { SceneFactory } from "./types";

export const mount: SceneFactory = (element) =>
  sceneFrom((timeline) => {
    timeline.from(parts(element, "entry"), { opacity: 0, x: -16, stagger: 0.25 });
    timeline.from(parts(element, "sum"), { opacity: 0 });
    timeline.from(parts(element, "outbox"), { opacity: 0, x: -16 });
    timeline.from(parts(element, "publish"), { opacity: 0, duration: 0.4 });
  });
