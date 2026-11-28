# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build aref9571.github.io: a static portfolio where the visit is a request flowing through Aref's backend projects, opened by a 3D project graph.

**Architecture:** Astro static site. All text, links and the CV live in HTML. GSAP scenes and the Three.js hero are progressive layers that load after content and switch off for reduced motion and no-JS.

**Tech Stack:** Astro 7.4, TypeScript, GSAP 3.15 + ScrollTrigger, three 0.187, Vitest, Playwright 1.65 + @axe-core/playwright, GitHub Actions + GitHub Pages.

**Spec:** https://claude.ai/artifact/7v52fJrvUrxfNxrS78XbPg (Portfolio website plan, approved 2026-11-28)

## Global Constraints

- No comments in source files (`.astro`, `.ts`, `.css`, `.mjs`, config).
- Tokens: paper #E9ECE6, ink #18202B, cobalt #2B55D9, amber #C98A00, moss #2F7D4F, graphite #5B6573. Every colour in components comes from `src/styles/tokens.css`.
- Type: Bricolage Grotesque (headings), Source Sans 3 (body 18px), JetBrains Mono only for code/log text. Self-hosted via @fontsource.
- Project order: TraceLite, HookLine, JobTrackr API, Waste Sorting Vision, TraceLite Insights, Maks wallet.
- No phone number, street address, birth date or ID data anywhere on the site.
- No invented numbers: every figure comes from `ALL-GITHUB-PROJECTS.md`, the CV or the transcripts.
- Home-page JS before the hero: under 120 KB gzipped. Hero chunk: under 200 KB gzipped, loaded after first paint.
- No horizontal scroll at 320 px. Text contrast at least 4.5:1. Touch targets at least 44x44 px.
- Event log is in memory only, capped at 50 entries, never stored or sent.
- Demo videos: `<video preload="none" controls>` with poster and captions track; missing video shows a "Demo coming soon" note, not a broken player.

## Review Focus

1. Reduced motion: no scroll-scrubbed animation runs, every scene shows its final state, the hero shows a still image.
2. JavaScript disabled: every section, project link, CV link and email link is present and usable.
3. Phone at 320-390 px: no horizontal scroll, hero text and contact buttons visible on first screen.
4. A case study whose demo video file does not exist yet: page renders a clear placeholder, no 404 request on load.
5. Keyboard only: skip link works, focus is visible, the event-log panel opens and closes with Enter/Escape.

---

### Task 1: Scaffold, tokens, layout, CI

**Files:** `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/styles/tokens.css`, `src/styles/base.css`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `src/pages/404.astro`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `.github/workflows/deploy.yml`, `.gitignore`

**Produces:** `BaseLayout` props `{ title: string; description: string }`; site URL `https://aref9571.github.io`.

- [ ] Test `home shows name and contact`: page has h1 "Aref Hosseini", a link `mailto:aref.hosseini.9571@gmail.com`, a link to `/cv.pdf`.
- [ ] Run, expect FAIL. Implement. Run `npx playwright test`, expect PASS. Commit.

### Task 2: Content data

**Files:** `src/data/profile.json`, `src/data/experience.json`, `src/data/education.json`, `src/data/certificates.json`, `src/content.config.ts`, `src/content/projects/*.md` (6), `tests/unit/content.test.ts`

**Produces:** collection `projects` with schema `{ title, slug, order:number, summary, stack:string[], status, tests, repo:url, demo?:string, poster?:string, scene:"tracelite"|"hookline"|"jobtrackr"|"waste"|"insights"|"maks", inProgress:boolean }`; body sections `## What it does`, `## Architecture`, `## The hard part`, `## Decisions`, `## Testing`, `## Next`.

- [ ] Test: 6 projects, orders 1..6 in the fixed order, every body has the six headings in order, no file contains a phone pattern `\+371`.
- [ ] Fail, implement, pass, commit.

### Task 3: Home page sections (no JS)

**Files:** `src/components/Hero.astro`, `ProjectStop.astro`, `MoreOnGitHub.astro`, `Experience.astro`, `BuildLog.astro`, `About.astro`, `Contact.astro`, `SiteHeader.astro`, `src/pages/index.astro`, `tests/e2e/home.spec.ts`

**Produces:** each stop `<section data-stop="<scene>">` with `[data-scene-mount]` element.

- [ ] Tests: 6 links to `/work/<slug>/` in fixed order; with `javaScriptEnabled:false` all sections visible; at 320 px `scrollWidth <= clientWidth`; axe finds no serious/critical violations.
- [ ] Fail, implement, pass, commit.

### Task 4: Case study pages

**Files:** `src/layouts/CaseStudyLayout.astro`, `src/components/DemoVideo.astro`, `src/pages/work/[slug].astro`, `tests/e2e/case-study.spec.ts`

- [ ] Tests: each `/work/<slug>/` has h1 = title, a back link to `/#work`, a next-project link (last links to first), demo placeholder text "Demo coming soon" when `demo` is unset and no `<video>` network request on load.
- [ ] Fail, implement, pass, commit.

### Task 5: Event log

**Files:** `src/lib/events.ts`, `src/components/EventLog.astro`, `tests/unit/events.test.ts`, `tests/e2e/events.spec.ts`

**Produces:** `createEventLog(limit = 50): { record(type: string, detail?: string): void; entries(): ReadonlyArray<{ at: number; type: string; detail?: string }>; subscribe(fn: () => void): () => void }`.

- [ ] Unit tests: records in order, drops oldest past limit, unsubscribe stops calls.
- [ ] E2E: panel button has accessible name, Enter opens, Escape closes and returns focus, scrolling to a stop adds `section.viewed`.
- [ ] Fail, implement, pass, commit.

### Task 6: Request line and project scenes

**Files:** `src/scenes/requestLine.ts`, `src/scenes/{tracelite,hookline,jobtrackr,waste,insights,maks}.ts`, `src/scenes/index.ts`, `tests/e2e/motion.spec.ts`

**Produces:** each scene module exports `mount(el: HTMLElement): { play(progress: number): void; destroy(): void }`; `play(1)` draws the final state.

- [ ] Tests: with `reducedMotion: "reduce"` every `[data-scene-mount]` has `data-scene-state="final"` and no element has a GSAP inline transform in progress; without it, scrolling to HookLine sets `data-scene-state` to `playing` or `final`.
- [ ] Fail, implement, pass, commit.

### Task 7: 3D project graph hero

**Files:** `src/hero/projectGraph.ts`, `src/components/HeroGraph.astro`, `public/hero-graph.png`, `tests/e2e/hero.spec.ts`

**Produces:** `startProjectGraph(canvas: HTMLCanvasElement, nodes: {slug:string; title:string}[], onSelect:(slug:string)=>void): () => void`.

- [ ] Tests: desktop 1280 px gets a `canvas` after load; 390 px and reduced motion get `img[alt^="Graph of Aref's projects"]` and no three.js request.
- [ ] Fail, implement, pass, commit.

### Task 8: Budgets, README, deploy

**Files:** `scripts/check-budget.mjs`, `README.md`, `.github/workflows/deploy.yml`

- [ ] `node scripts/check-budget.mjs` fails if home-page JS before hero > 120 KB gz or hero chunk > 200 KB gz.
- [ ] README: purpose, stack, setup, editing content, adding demo videos, tests, deploy.
- [ ] Full run: `npm run build && npx playwright test && npx vitest run && node scripts/check-budget.mjs`. Commit.
