import { parts, sceneFrom } from "./build";
import type { SceneFactory } from "./types";

export const mount: SceneFactory = (element) =>
  sceneFrom((timeline) => {
    timeline.from(parts(element, "bar"), {
      scaleY: 0,
      transformOrigin: "50% 100%",
      stagger: 0.04,
      duration: 0.3,
    });
    timeline.from(parts(element, "flag"), { opacity: 0, y: 12 });
  });
