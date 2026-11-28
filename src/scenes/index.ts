import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { mount as tracelite } from "./tracelite";
import { mount as hookline } from "./hookline";
import { mount as jobtrackr } from "./jobtrackr";
import { mount as waste } from "./waste";
import { mount as insights } from "./insights";
import { mount as maks } from "./maks";
import type { Scene, SceneFactory } from "./types";

const factories: Record<string, SceneFactory> = { tracelite, hookline, jobtrackr, waste, insights, maks };

let running = false;
let lenis: Lenis | undefined;
const tick = (time: number) => lenis?.raf(time * 1000);
const scenes: Scene[] = [];
const triggers: ScrollTrigger[] = [];

function mountScenes() {
  document.querySelectorAll<HTMLElement>("[data-scene-mount]").forEach((element) => {
    const factory = factories[element.dataset.scene ?? ""];
    if (!factory) return;
    const scene = factory(element);
    scenes.push(scene);
    element.dataset.sceneState = "ready";

    const stop = element.closest<HTMLElement>(".project-stop");
    if (stop) {
      const steps = [...stop.querySelectorAll<HTMLElement>(".scene-steps li")];
      const showSteps = (progress: number) => {
        const reached = progress <= 0 ? 0 : Math.min(steps.length, Math.floor(progress * steps.length) + 1);
        steps.forEach((step, index) => step.toggleAttribute("data-active", index < reached));
      };
      showSteps(0);
      triggers.push(ScrollTrigger.create({
        trigger: stop,
        start: "top 35%",
        end: "bottom 75%",
        animation: scene.timeline(),
        scrub: 0.3,
        onUpdate: (self) => {
          element.dataset.sceneState = self.progress >= 1 ? "final" : self.progress > 0 ? "playing" : "ready";
          showSteps(self.progress >= 0.98 ? 1 : self.progress);
        },
      }));
      return;
    }

    triggers.push(ScrollTrigger.create({
      trigger: element,
      start: "top 90%",
      once: true,
      onEnter: () => {
        element.dataset.sceneState = "playing";
        scene.timeline().play().then(() => {
          element.dataset.sceneState = "final";
        });
      },
    }));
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

  triggers.push(ScrollTrigger.create({ trigger: route, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: update }));
  update();

  route.querySelectorAll<HTMLElement>(".node").forEach((node) => {
    triggers.push(ScrollTrigger.create({ trigger: node, start: "top 50%", toggleClass: { targets: node, className: "node--passed" } }));
  });
}

export function start() {
  if (running) return;
  running = true;
  document.documentElement.classList.add("motion");
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.15 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  mountScenes();
  startRequestLine();
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

export function stop() {
  if (!running) return;
  running = false;
  document.documentElement.classList.remove("motion");
  document.querySelectorAll(".scene-steps li").forEach((step) => step.setAttribute("data-active", ""));
  gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = undefined;
  triggers.splice(0).forEach((trigger) => trigger.kill());
  scenes.splice(0).forEach((scene) => scene.destroy());
  document.querySelectorAll<HTMLElement>("[data-scene-mount]").forEach((element) => {
    element.dataset.sceneState = "final";
  });
  document.querySelectorAll(".node--passed").forEach((node) => node.classList.remove("node--passed"));
  const dot = document.querySelector<HTMLElement>("[data-request-dot]");
  if (dot) {
    dot.hidden = true;
    dot.style.removeProperty("transform");
  }
}
