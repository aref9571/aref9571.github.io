import { parts, sceneFrom } from "./build";
import type { SceneFactory } from "./types";

const rowCentres = [52, 110, 168];

export const mount: SceneFactory = (element) =>
  sceneFrom((timeline) => {
    timeline.from(parts(element, "issue"), { opacity: 0, x: 20, stagger: 0.12 });
    parts(element, "event").forEach((event, index) => {
      const row = Number(event.dataset.row ?? 0);
      const cx = Number(event.getAttribute("cx"));
      const cy = Number(event.getAttribute("cy"));
      timeline.to(
        event,
        { x: 128 - cx, y: (rowCentres.at(row) ?? cy) - cy, opacity: 0, duration: 0.6, ease: "power1.in" },
        0.3 + index * 0.08,
      );
    });
    timeline.from(parts(element, "count"), { scaleX: 0, transformOrigin: "100% 50%", stagger: 0.1 }, ">-0.2");
  });
