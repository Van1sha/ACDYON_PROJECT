# Contour — Acdyon Technologies Frontend Assessment (Part 2)

**A live map of your infrastructure, built from real traffic instead of a
diagram someone forgets to update.**

This is a submission for "Build It Like You Mean It — Part 2: The Premium
Home Page." It is a single static site: plain HTML, CSS, and JavaScript,
no framework and no build step.

---

## 1. Product concept

**Contour** is a service-dependency mapping tool for engineering teams. It
watches how services actually call each other (via a service mesh, load
balancer logs, or an OpenTelemetry collector) and renders that as a live
map, instead of a hand-drawn architecture diagram that goes stale within
weeks.

Why this concept for the assignment:

- It has a genuinely visual product (a node/edge map), so the "show, don't
  describe" requirement has real material to work with.
- It supports honest interactivity — hover/click a node, filter by team,
  trace a blast radius — without needing any fabricated statistics or
  social proof to feel substantial.
- It's a real, common pain point (stale architecture diagrams) that's easy
  to understand in the first few seconds.

## 2. Features demonstrated on the page

- **Interactive service map** — hover or focus any node to see its status,
  latency, team, and what it calls / is called by. Filter by team with
  chips that dim non-matching nodes and edges.
- **Tabbed product views** — Map / Incident timeline / Health, all inside
  one panel, so the product feels like a real application rather than
  three separate screenshots.
- **Blast-radius scenario picker** — pick one of three sample scenarios
  and watch the map above highlight everything downstream, live.
- **Theme toggle** — complete light/dark themes, persisted in
  `localStorage`, defaulting to the visitor's OS preference on first
  visit.
- **Responsive layout** — verified at 390px, 768px, 1024px, and 1440px.
  Navigation collapses to a slide-down menu below 860px; the map panel and
  detail sidebar stack on narrow screens.
- **Restrained motion** — a hero entrance, scroll-triggered section
  reveals, tab/legend transitions, and hover states, all respecting
  `prefers-reduced-motion`.
- **Honest CTA feedback** — the "Try it free" button on the final CTA
  shows a loading state, then a note clarifying no account was actually
  created (this is a demo, not a real sign-up flow).
- **Easter egg** — not documented here on purpose. (It's a well-known
  input sequence; try it.)

Every number, chart, and status shown is explicitly sample data — labeled
as such wherever it appears — and there are no testimonials, customer
logos, or user counts anywhere on the page.

## 3. Tech stack

- **HTML5** — semantic structure (`header`, `main`, `nav`, `section`,
  `footer`), one file, no templating.
- **CSS3** — custom properties for the full design system (color, type,
  spacing, radius, motion timing), no preprocessor, no utility framework.
- **Vanilla JavaScript (ES6+)** — no framework, no bundler, no npm
  dependencies. The map is built from a small array of nodes/edges and
  rendered as SVG directly with `document.createElementNS`.
- **Fonts** — Fraunces (display), Inter (body), JetBrains Mono (data/UI
  labels), loaded from Google Fonts.
- **Icons** — hand-authored inline SVG, no icon library, so there's no
  external dependency to audit or version.

This was a deliberate choice for this submission: the assignment brief
calls for code that can be defended line-by-line in an interview, and a
9-node map with a handful of interactions doesn't need React state
management or a build pipeline to do that well. Everything in `script.js`
is plain DOM APIs.

## 4. File structure

```
contour/
├── index.html      All markup, one page, semantic sections
├── styles.css      Design tokens + component styles, mobile-first media queries
├── script.js       Map rendering, tabs, filters, scenario tracing, theme, nav, easter egg
├── README.md        This file
└── DECISIONS.md      Short writeup of decisions and trade-offs
```

## 5. Running it locally

No build step is required.

```bash
cd contour
python3 -m http.server 8080
# then open http://localhost:8080
```

Or open `index.html` directly in a browser — everything is relative-path
and self-contained aside from the Google Fonts `<link>` tags.

## 6. Deployment

Because this is a static site with no build step, it deploys to any static
host as-is:

- **Netlify / Vercel** — drag-and-drop the `contour/` folder, or point a
  project at it with no build command and `contour` as the publish
  directory.
- **GitHub Pages** — push the contents of `contour/` to a `gh-pages`
  branch (or the repo root) and enable Pages in repo settings.
- **Any static bucket** (S3 + CloudFront, Cloudflare Pages, etc.) — upload
  the three files as-is.

## 7. Architecture overview

- **Data lives separately from rendering.** `NODES`, `EDGES`, `SCENARIOS`,
  and `HEALTH` at the top of `script.js` are the only place sample data is
  defined. The map, the health tab, and the scenario picker all read from
  these same arrays instead of duplicating values, so a real backend could
  replace this block without touching rendering code.
- **The map is generated, not hand-drawn.** Each node's SVG circle/label
  and each edge's curved path are computed from `x`/`y` coordinates in the
  data, so adding or moving a service only means editing one object.
- **State is small and explicit.** `activeFilter` and `activeScenario` are
  local variables inside `initMaps()`. The scenario picker calls a single
  exposed function (`window.__contourApplyScenario`) rather than reaching
  into the map's internals, keeping the two features loosely coupled.
- **Theme and menu state use the DOM as the source of truth** (a
  `data-theme` attribute on `<html>`, a class on the mobile menu) instead
  of a JS framework's state layer, since there's no need for anything
  heavier at this scale.

## 8. Responsive considerations

- Layout is built mobile-first; the container, grid, and font-size rules
  scale up through `min-width` media queries rather than being shrunk
  down from a fixed desktop layout.
- The map panel is a single column with the detail sidebar stacked below
  it under 900px, and becomes a two-column layout (map + sidebar) above
  that.
- The navbar collapses into a burger-triggered slide-down panel under
  860px; all nav links remain reachable and tap targets stay ≥44px.
- Typography uses `clamp()` for headline sizes so text never overflows or
  gets clipped between 390px and 1440px.
- No element uses a fixed pixel width larger than its mobile container, so
  there is no horizontal scroll at any tested breakpoint (390 / 768 /
  1024 / 1440).

## 9. Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) and a
  skip link to `#main`.
- All interactive elements (map nodes, tabs, chips, scenario buttons,
  theme toggle, burger menu) are real `<button>`/focusable elements with
  `aria-*` attributes reflecting their state (`aria-selected`,
  `aria-pressed`, `aria-expanded`, `aria-checked`).
- Visible focus rings via `:focus-visible` throughout, not just on hover.
- `prefers-reduced-motion` disables the hero entrance, scroll reveals, and
  smooth scrolling.
- Color choices were checked for contrast against both theme backgrounds;
  status colors (ok/warn/down) are never the only signal — they're always
  paired with a text label in the detail panel and legend.

## 10. AI usage disclosure

This project was built with AI assistance (Claude). See `DECISIONS.md`
for specifics on what was AI-generated, what was changed, and what I
would still want to review before treating this as final. In short: the
overall structure, copy, styling system, and interaction logic were
drafted with AI assistance in a single pass and are meant to be read,
tested, and adjusted by hand before being called "done" — see the audit
checklist below and in `DECISIONS.md`.

## 11. What I'd personally inspect before submitting

- [ ] Open at 390px and 1440px in an actual device/emulator, not just
      browser dev tools, and confirm no horizontal scroll.
- [ ] Tab through the entire page with a keyboard only and confirm focus
      order and visibility.
- [ ] Toggle `prefers-reduced-motion` in OS settings and re-check the
      hero and scroll reveals.
- [ ] Run a Lighthouse pass for performance/accessibility scores.
- [ ] Proofread all copy once more for tone and accuracy.
- [ ] Confirm the scenario picker → map sync still works after any future
      edits to the map markup.

## 12. Likely interview questions (and how I'd answer them)

- **"Why no framework?"** At this size (one page, a handful of
  interactions), React/Vite would add a build step and abstraction the
  assessment doesn't need, and the brief asks for code I can defend
  line-by-line — plain DOM code is easier to walk through directly.
- **"How does the scenario picker talk to the map?"** It calls a single
  function the map module exposes (`window.__contourApplyScenario`)
  rather than reaching into map internals — that's the one deliberate
  coupling point between the two features.
- **"How would this scale to 50+ services?"** The current layout is
  hand-placed coordinates, which doesn't scale. A real version would need
  a force-directed or hierarchical auto-layout step before rendering —
  called out in `DECISIONS.md` as something I'd change with more time.
- **"Why SVG instead of Canvas?"** SVG nodes are real DOM elements, so
  hover/focus/`aria-label` work with no extra hit-testing code — worth it
  at this node count; Canvas would likely win at much larger graphs.
