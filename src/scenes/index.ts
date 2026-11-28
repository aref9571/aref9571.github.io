import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { mount as tracelite } from "./tracelite";
import { mount as hookline } from "./hookline";
import { mount as jobtrackr } from "./jobtrackr";
import { mount as waste } from "./waste";
import { mount as insights } from "./insights";
import { mount as maks } from "./maks";
import type { SceneFactory } from "./types";

const factories: Record<string, SceneFactory> = { tracelite, hookline, jobtrackr, waste, insights, maks };

function mountScenes() {
  document.querySelectorAll<HTMLElement>("[data-scene-mount]").forEach((element) => {
    const factory = factories[element.dataset.scene ?? ""];
    if (!factory) return;
    const scene = factory(element);
    element.dataset.sceneState = "ready";

    if (element.closest(".route")) {
      ScrollTrigger.create({
        trigger: element,
        start: "top 85%",
        end: "center 45%",
        animation: scene.timeline(),
        scrub: 0.5,
        onUpdate: (self) => {
          element.dataset.sceneState = self.progress >= 1 ? "final" : self.progress > 0 ? "playing" : "ready";
        },
      });
      return;
    }

    ScrollTrigger.create({
      trigger: element,
      start: "top 90%",
      once: true,
      onEnter: () => {
        element.dataset.sceneState = "playing";
        scene.timeline().play().then(() => {
          element.dataset.sceneState = "final";
        });
      },
    });
  });
}

function startRequestLine() {
  const route = document.querySelector<HTMLElement>(".route");
  const dot = route?.querySelector<HTMLElement>("[data-request-dot]");
  if (!route || !dot) return;

  dot.hidden = false;
  const lineTop = parseFloat(getComputedStyle(dot).top);
  const setY = gsap.quickSetter(dot, "y", "px");

  const update = () => {
    const routeTop = route.getBoundingClientRect().top + window.scrollY;
    const maxY = route.offsetHeight - lineTop - parseFloat(getComputedStyle(route, "::before").bottom);
    const target = window.scrollY + window.innerHeight * 0.5 - routeTop - lineTop;
    setY(gsap.utils.clamp(0, maxY, target));
  };

  ScrollTrigger.create({ trigger: route, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: update });
  update();

  route.querySelectorAll<HTMLElement>(".node").forEach((node) => {
    ScrollTrigger.create({ trigger: node, start: "top 50%", toggleClass: { targets: node, className: "node--passed" } });
  });
}

export function start() {
  gsap.registerPlugin(ScrollTrigger);
  mountScenes();
  startRequestLine();
}
