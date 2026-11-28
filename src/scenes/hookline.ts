import { parts, sceneFrom } from "./build";
import type { SceneFactory } from "./types";

export const mount: SceneFactory = (element) =>
  sceneFrom((timeline) => {
    const waits = parts(element, "wait");
    parts(element, "attempt").forEach((attempt, index) => {
      timeline.from(attempt, { opacity: 0, scale: 0.6, transformOrigin: "50% 50%" });
      const wait = waits.at(index);
      if (wait) timeline.from(wait, { opacity: 0, duration: 0.4 + index * 0.4, ease: "none" });
    });
    timeline.from(parts(element, "signature"), { opacity: 0, y: 10 });
  });
