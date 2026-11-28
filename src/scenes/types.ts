export interface Scene {
  play(progress: number): void;
  timeline(): gsap.core.Timeline;
  destroy(): void;
}

export type SceneFactory = (element: HTMLElement) => Scene;
