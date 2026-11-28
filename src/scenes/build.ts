import { gsap } from "gsap";
import type { Scene } from "./types";

export function sceneFrom(build: (timeline: gsap.core.Timeline) => void): Scene {
  const timeline = gsap.timeline({ paused: true, defaults: { ease: "power2.out", duration: 0.5 } });
  build(timeline);
  return {
    play(progress) {
      timeline.progress(progress);
    },
    timeline() {
      return timeline;
    },
    destroy() {
      timeline.revert();
    },
  };
}

export function parts(element: HTMLElement, name: string): SVGElement[] {
  return [...element.querySelectorAll<SVGElement>(`[data-anim="${name}"]`)];
}
