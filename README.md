# Brian Mungai — Portfolio

A multidisciplinary portfolio covering software engineering, data science, AI and visual design, built as
one editorial system: a cinematic hero, case studies with live charts, and a design gallery in which every
piece moves in its own way.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Motion 13 · React Router 7.
No UI kit, charting library or 3D library — the charts are hand-built SVG and the hero's 3D forms are drawn
on a plain canvas.

Repository: [github.com/BrianGatit/2026_Portfolio](https://github.com/BrianGatit/2026_Portfolio)

---

## Contents

- [Quick start](#quick-start)
- [What's on the site](#whats-on-the-site)
- [Editing content](#editing-content)
- [The hero](#the-hero)
- [The design gallery](#the-design-gallery)
- [The design system](#the-design-system)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Accessibility and performance](#accessibility-and-performance)
- [Before launch](#before-launch)
- [Deploying](#deploying)

---

## Quick start

You need **Node.js 22 or newer** and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then build the static site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run typecheck` | TypeScript only |
| `npm run smoke` | Render every route and fail on errors (see [Testing](#testing)) |

---

## What's on the site

| Route | Page |
|---|---|
| `/` | Home — the hero, the system drawing, disciplines, selected work, writing |
| `/work` and `/work/:slug` | All projects, and one case study per project |
| `/engineering` | Software engineering work |
| `/data-science` | Data science and AI work, with live charts |
| `/design` | Design case study and the motion gallery |
| `/writing` and `/writing/:slug` | Articles |
| `/about` | Story, disciplines, timeline |
| `/contact` | Contact details and form |

Light and dark themes are both hand-tuned; the theme toggle is in the navigation.

---

## Editing content

**All content lives in `src/data`.** You should not need to touch a component to publish something.

| File | What it holds |
|---|---|
| `data/site.ts` | **Start here.** Name, role, email, location, availability, the hero's identity statements, socials, navigation, stats, services, story |
| `data/projects/engineering.ts` | Engineering case studies |
| `data/projects/science.ts` | Data science and AI case studies, including chart data |
| `data/projects/design.ts` | Design case studies |
| `data/projects/index.ts` | Reading order, and the layout span of each card in the work mosaic |
| `data/design.ts` | Design gallery pieces and their motion treatments |
| `data/designLayers.ts` | Layer maps for gallery pieces that are cut into separate elements |
| `data/writing.ts` | Articles, including their body blocks |
| `data/skills.ts` | Skill groups and the tool marquee |

Everything is typed against `src/types/index.ts`, so a missing field is a build error rather than a blank
space on the page.

### Your name and details

`src/data/site.ts` is the single source of truth. Changing `site.name`, `site.initials`, `site.email` and
`socials` updates the navigation, footer, contact page, structured data and every meta tag. Also update the
hard-coded fallbacks in `index.html` (`<title>`, the Open Graph tags and the JSON-LD block), since those are
what a crawler sees before JavaScript runs.

### Availability

The hero shows a live **Open to opportunities** indicator only while `site.openToOpportunities` is `true`.
Set it to `false` when you are not taking work and the indicator disappears.

### The portrait

`public/portrait.jpg` is used in the hero and on the about page via `src/components/visual/Portrait.tsx`. It
is rendered unmodified — no filters, no duotone, no generated substitute. Only the frame and crop are
adjustable, in `site.portrait`:

```ts
ratio: '4 / 5',                 // frame shape; '39 / 64' matches the file exactly (no crop)
objectPosition: 'center 70%',   // which part survives the crop; a higher % keeps more of the top
```

To swap the photograph, overwrite `public/portrait.jpg` and update `width` and `height` to the new file's
dimensions. The current file is 390×640, which looks soft on high-density screens; a 1200px-wide original
would be better.

### Adding a project

Add an object to the relevant file in `data/projects/`, then add its slug to the `mosaic` array in
`data/projects/index.ts` with the span you want it to take:

```ts
const mosaic: [slug: string, span: CardSpan][] = [
  ['your-new-project', 'wide'],   // 8 of 12 columns
  ['another-project', 'tall'],    // 4 of 12 columns
]
```

Keep each row summing to 12 (`full` · `wide + tall` · `half + half`) and the mosaic stays tidy.

A project with a `study.analysis` block gets the data-science treatment: dataset, questions, method, live
charts, findings and conclusion. A project with `study.architecture` gets the architecture diagram. Both are
optional; leave them out and those sections, and their numbering, adjust automatically.

### Adding images

Every image slot falls back to a generated, seeded visual, so the layout never breaks. To use a real asset:

1. Put the file in `public/` (for example `public/work/atlas-board.webp`).
2. Set `cover: '/work/atlas-board.webp'` on the project.

Export at about 2000px wide and prefer WebP or AVIF.

### Charts

Charts are hand-built SVG and are declared as data:

```ts
{
  kind: 'columns',
  title: 'Churn is concentrated in the first quarter of life',
  subtitle: '90-day churn rate by tenure cohort',
  unit: '%',
  source: 'n = 138,400 accounts',
  data: [{ label: '0–3 mo', value: 31.4, emphasis: true }, …],
}
```

`kind` can be `line`, `bars`, `columns` or `scatter`. Charts can also go in an article body with
`{ type: 'chart', chart: { … } }`.

---

## The hero

The home page opens on the **SOFTWARE ENGINEER** headline, built from these parts:

| Part | File |
|---|---|
| Name, headline and rotating roles | `components/ui/HeroHeading.tsx` |
| The headline itself: masked word reveal, orange rule, square cap, corner crosshairs, hover | `components/ui/SignatureHeading.tsx` |
| The floating 3D forms (canvas) | `components/hero/HeroForms.tsx` |
| Grid, particles, ambient light and cursor glow | `components/hero/HeroAtmosphere.tsx` |
| Rotating identity statements and the availability indicator | `components/hero/IdentityLine.tsx` |
| Scroll indicator | `components/hero/ScrollCue.tsx` |
| Shared canvas loop, pointer and theme colours | `components/hero/scene.ts` |

**The entrance**, in order: the whole block pushes in from slightly close; SOFTWARE then ENGINEER rise out of
their masks, starting blurred and large and snapping into focus; the orange rule draws across; the four
crosshairs settle in; the square pops onto the end of the rule and then breathes. Timings are in the `T`
table at the top of `SignatureHeading.tsx`.

**The 3D forms** are four low-poly solids (crystal, tetrahedron, diamond, icosahedron) drawn on a 2D canvas
with per-face lighting from an orange key light that follows the cursor. They tumble on a spring, zoom slowly
forward, fade and return, and drift against the mouse for depth. Positions, sizes and timings are in the
`FORMS` table in `HeroForms.tsx`.

**Edit the hero's text** in `data/site.ts` (`statements`, `openToOpportunities`) and in the `HeroHeading`
props in `src/pages/Home.tsx` (name, headline, roles).

### The headline motion block in `index.html`

`index.html` also contains a self-contained block of CSS and vanilla JavaScript between these comments:

```html
<!-- ============ START: headline motion … ============ -->
…
<!-- ============ END: headline motion ============ -->
```

It adds to the headline: letter-by-letter rises, a glow wave, a passing light, an occasional RGB glitch,
letters that lift toward the cursor, a 3D tilt, a grid spotlight, rising embers, pulsing crosshairs and film
grain. Its options are in the `CONFIG` object at the top of the script:

- `letterIntro: false` turns off its letter rise, if it doubles up with the React entrance;
- `grain: false` turns off its film grain, since the site already has a faint grain of its own.

To remove it entirely, delete everything from `START` to `END`.

---

## The design gallery

The gallery on `/design` (`components/design/`) treats each design file as a short motion piece. Cards play
only while on screen. Selecting one opens a presentation with pause, replay and previous/next (arrow keys
work too).

Each piece has a `motion` treatment in `data/design.ts`, chosen from how the artwork is built:

| `kind` | What it does | Used for |
|---|---|---|
| `live` | The design rebuilt as SVG and HTML from the real logo paths and the design's exact text, so every letter and shape animates | Primary logo, Convergence Point, construction grid, "Have you seen it?" |
| `layers` | The file cut along its real boundaries (panels, lines of type, photo tiles, icons, a seal's ring) with each part animating on its own; at rest the frame is the original file | Identity slides, Kachiliba emblem |
| `board` | A grid board split into its panels, which assemble and then take turns in focus | Brand board |
| `iris` | A circular reveal from the heart of the mark, with a drawn ring | Keyring |
| `spotlight` | A dark photograph lit by a moving pool of light | Black cap |
| `product` | Letterbox opening, slow push-in and a passing highlight | Bottles, bucket hat |
| `pan` | A slow camera move: `track`, `drift`, `breathe` or `push` | Mural, pattern, silk, cap portrait |
| `sequence` | Revealed band by band in reading order, on a loop | Hidden M sheet |

Live recreations have an **Original file** button in the presentation, so the untouched file is always one
click away.

### Adding a gallery piece

1. Put the image in `public/design/` (for example `public/design/munga/new-piece.jpg`).
2. Add an entry to `designPieces` in `data/design.ts` with:
   - `ratio`: the file's own pixel dimensions, for example `'1080 / 1350'`, so it is never cropped;
   - `alt`: what the piece *says* — these layouts carry their meaning in words;
   - `motion`: one of the treatments above. If you leave it out, the piece gets `product`.

Photographs and mockups suit `product`, `pan`, `spotlight` or `iris`. A `layers` treatment needs a layer map
in `data/designLayers.ts`; each region is measured in the file's own pixels.

---

## The design system

`src/index.css` holds the visual language: palette, type scale, spacing and a small set of component classes
(`u-shell`, `u-eyebrow`, `u-clip`, `u-link`, `u-grain`).

- **Colour.** Two hand-picked modes rather than one inverted into the other. The accent has a different step
  in each mode so it passes WCAG AA as text in both (4.69:1 on paper, 6.36:1 on ink). Charts use four fixed
  categorical colours, checked for colour-vision deficiency and contrast against both backgrounds.
- **Type.** Space Grotesk for display, Inter for body text and charts, Instrument Serif for italic accents,
  JetBrains Mono for labels and code. The gallery's live recreations also load Montserrat and Poppins, the
  Munga Design identity's own typefaces, on the design page only.
- **Motion.** Shared easing and timing in `src/utils/motion.ts`. `MotionConfig reducedMotion="user"` strips
  transforms for visitors who prefer reduced motion, and the stylesheets disable CSS animation for them too.

To re-brand, change the `--accent` steps in `:root` and `.dark`, and the font families in the `@theme` block.

---

## Project structure

```
index.html            page shell, meta tags, structured data, the headline motion block
public/               portrait, design files, favicon, robots.txt, sitemap.xml, _redirects
scripts/              the smoke test
src/
  components/
    charts/           hand-built SVG charts, with legend and table view
    content/          renderer for long-form blocks (articles, case-study prose)
    design/           motion gallery, presentation, live recreations, layer cut-outs
    hero/             3D forms, atmosphere, identity line, scroll cue
    layout/           navbar, mobile menu, footer, page shell, routing
    project/          project cards, grid, case-study template, metrics, architecture diagram
    skills/           skill groups
    ui/               primitives: headline, magnetic buttons, cursor, reveals, tags, theme toggle
    visual/           generated cover art and media frames
  data/               all content
  hooks/              theme, SEO, media queries, parallax, scroll lock
  pages/              one file per route
  types/              the content model
  utils/              class merging, formatting, seeded randomness, motion tokens
```

Only the home page is in the initial bundle; every other route is loaded on demand.

---

## Testing

```bash
npm run typecheck
npm run smoke
```

`npm run smoke` renders all 24 routes through Vite's server-side loader. It imports pages directly, so
nothing hides behind a loading state, and fails if a route throws, comes back suspiciously short, leaks
`undefined` or `NaN` into the markup, or is missing content it is expected to show. Run it after editing
data.

---

## Accessibility and performance

- Semantic landmarks, one `h1` per page, ordered headings, a skip link and visible focus rings.
- The hero headline is real, selectable text; screen readers hear one stable sentence rather than rotating
  copy.
- Charts carry `role="img"` with a label, and every chart has a table view.
- The custom cursor sits on top of the normal pointer rather than replacing it, and is off on touch devices
  and under reduced motion.
- **Reduced motion:** the hero, gallery and headline block all fall back to the finished design, still.
- Animations use transform and opacity. Canvas loops and gallery animations run only while they are on
  screen and pause in background tabs.
- Per-route title, description, canonical and Open Graph tags are set by `useSeo`.

---

## Before launch

1. **Real contact details.** The email, domain and social handles are placeholders built from the name
   (`hello@brianmungai.com`, `github.com/brianmungai`, …).
2. **Domain.** Replace `https://brianmungai.com` in `index.html`, `data/site.ts`, `public/robots.txt` and
   `public/sitemap.xml`.
3. **Social preview image.** `public/og-image.svg` is a placeholder, and most platforms will not show SVG
   previews. Export a 1200×630 `og-image.png` and update the `og:image` and `twitter:image` tags in
   `index.html`.
4. **Gallery details to confirm** in `data/design.ts`:
   - the Kachiliba emblem's `year` is a placeholder (`2025`);
   - the "Have you seen it?" recreation keeps the source file's text "DEEP HIEL", which looks like it should
     read "DEEP TEAL".

---

## Deploying

`npm run build` produces a static site in `dist/`. Any static host works, as long as unknown paths are
rewritten to `index.html` so client-side routes resolve. Without that, a deep link such as
`/work/atlas-freight-os` returns 404 on refresh. The repository already includes both common configurations:

- **Vercel**: `vercel.json`
- **Netlify**: `public/_redirects`
- **Nginx**: add `try_files $uri $uri/ /index.html;` to the site's `location /` block.
