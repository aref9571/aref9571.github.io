import { parts, sceneFrom } from "./build";
import type { SceneFactory } from "./types";

export const mount: SceneFactory = (element) =>
  sceneFrom((timeline) => {
    timeline.from(parts(element, "photo"), { x: -30, opacity: 0 });
    timeline.from(parts(element, "bin"), { opacity: 0, duration: 0.3 });
    timeline.from(parts(element, "confidence"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.8, ease: "power1.out" });
  });
