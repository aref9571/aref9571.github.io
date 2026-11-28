# aref9571.github.io

My portfolio site. Scrolling down the home page sends a "request" along a line, and each project is a stop on the way. The page opens with a 3D graph of my projects and the technology they share.

Live at https://aref9571.github.io once GitHub Pages is switched on (see Deploy).

## Stack

- [Astro](https://astro.build) 7, TypeScript, plain CSS with design tokens in `src/styles/tokens.css`
- GSAP with ScrollTrigger for the request line and the project animations
- three.js for the hero graph
- Vitest for unit tests, Playwright and axe for browser and accessibility tests
- GitHub Actions builds, tests and deploys to GitHub Pages

The site is static. All text and links are plain HTML, so it works with JavaScript turned off. The animations and the 3D graph load afterwards, and only when they make sense: the 3D graph only on screens at least 960 px wide, and nothing moves if the visitor's system asks for reduced motion.

## Run it locally

Requires Node 22.

```bash
npm ci
npm run dev        # http://localhost:4321
```

## Editing content

| What | Where |
| --- | --- |
| Name, role, email, links, About text, skills | `src/data/profile.json` |
| Jobs | `src/data/experience.json` |
| Degrees, grades, top courses, thesis | `src/data/education.json` |
| Certificates | `src/data/certificates.json` |
| Case studies | `src/content/projects/<slug>.md` |
| The nodes and links in the 3D graph | `src/hero/graphData.ts` |
| CV | `public/cv.pdf` |

Each case study has front matter (title, order, summary, stack, status, tests, repo link, which animation to show) and six sections in this order: What it does, Architecture, The hard part, Decisions, Testing, Next. A unit test checks the order, so the build fails if one is missing.

`order` sets the position on the home page. Right now it's TraceLite, HookLine, JobTrackr API, Waste Sorting Vision, TraceLite Insights, Maks wallet.

### Adding a demo video

1. Export the video as MP4 (H.264), 720p, ideally 8 MB or less.
2. Put it in `public/demos/`, for example `public/demos/hookline.mp4`. Add a poster frame (`hookline.jpg`) and English captions (`hookline.vtt`).
3. Add these lines to the front matter of `src/content/projects/hookline.md`:

   ```yaml
   demo: /demos/hookline.mp4
   poster: /demos/hookline.jpg
   captions: /demos/hookline.vtt
   ```

Until a project has a `demo`, its page shows a "Demo coming soon" box. Videos load only when someone presses play.

### Adding a photo

Save it as `public/photo.jpg` (portrait, 4:5, about 800 × 1000 px). The About section shows it automatically when the file exists.

## Tests and checks

```bash
npm run build
npm run test:unit       # content rules and the visit log
npx playwright test     # pages, links, keyboard, phones, reduced motion, no-JS, accessibility
npx astro check         # TypeScript
npm run budget          # JavaScript size limits
```

Playwright uses the local Chrome (`channel: "chrome"`) and starts `astro preview` by itself. If a preview server is already running, it reuses it, so run `npm run build` first or you'll test an old build.

The budget is 120 KB gzipped of JavaScript before the 3D graph and 200 KB for the graph itself.

## Deploy

The workflow in `.github/workflows/deploy.yml` runs on every push and pull request. On `main` it also deploys.

One-time setup: in the repository on GitHub, open Settings, then Pages, and set Source to "GitHub Actions".

## Privacy

The site shows my email but not my phone number or address. The visit log in the corner only keeps the events of the current tab in memory and never sends them anywhere. There's no analytics.
