import { parts, sceneFrom } from "./build";
import type { SceneFactory } from "./types";

export const mount: SceneFactory = (element) =>
  sceneFrom((timeline) => {
    const states = parts(element, "state");
    const token = parts(element, "token");
    timeline.from(states, { opacity: 0.25, stagger: 0.5, duration: 0.3 }, 0);
    timeline.fromTo(token, { x: -255, y: 36 }, { x: -125, y: 36, duration: 0.5 }, 0.2);
    timeline.to(token, { x: 0, y: 36, duration: 0.5 }, 0.7);
    timeline.to(token, { y: 0, duration: 0.3 }, 1.2);
  });
