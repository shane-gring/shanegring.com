# Design system guide (for porting agents)

Source of truth: Paper file `01M91RJSYHHCRYNQBXZA9BH4EG`, page `p-2-0`. Tokens live in `src/styles/tokens.css` (one file); component classes in `src/styles/global.css`. Never hard-code colours, radii or canvas gradients in pages.

## Wrap a page

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import Section from '../components/Section.astro';
import TwoCol from '../components/TwoCol.astro';
import H1 from '../components/H1.astro';
import Eyebrow from '../components/Eyebrow.astro';
---
<BaseLayout title="…" description="…" canonical="https://shanegring.com/slug" canvas="approach" jsonLd={[…]}>
  <Section class="hero"><div class="hero__stack">
    <Eyebrow>Eyebrow</Eyebrow><H1 pre="Start " u="underlined" post=" end." />
    <p class="lede hero__lede">…</p>
  </div></Section>
  <Section><TwoCol eyebrow="…" title="…"> …right column… </TwoCol></Section>
</BaseLayout>
```

Route = file path (`src/pages/foo.astro` -> `/foo`; `build.format: 'preserve'` keeps `foo.html` and `dir/index.html`). Copy the old page's `<head>` SEO (title, description, canonical, OG, JSON-LD) into the props; extract JSON-LD to `src/data/jsonld-<page>.json` like the existing pages. Update the page's `public/<page>.md` twin. When a page is ported, delete its `public/<page>.html`.

## BaseLayout props
`title`, `description`, `canonical` (absolute) required. Optional: `canvas` (`home|approach|work|about|contact|case`, default `home`), `ogType`, `ogTitle`, `ogDescription`, `twitterTitle`, `twitterDescription`, `twitterCard`, `ogImage`, `keywords`, `noindex`, `jsonLd` (object or array). Slot `head` adds extra tags. The layout adds GTM, LinkedIn Insight, favicons, nav, skip link, footer and `/track.js`.

The canvas wraps nav + `<main>` and fades to `#1d2c41` where the footer starts. No section backgrounds, borders or hard seams anywhere. Sections that land on the dusk end of the page use `<Section dark>` (white text).

## Components (`src/components/`)
- `Nav`, `Footer`: used by BaseLayout. Book URL is https://cal.com/shane-gring/30min.
- `Section` `{id?, dark?, class?, tight?: 'top'|'bottom'|'none'}`: 136px (fluid) block padding, content inside the 1200px frame.
- `TwoCol` `{eyebrow?, title?, wide?, bold?, flush?}` + slot `head` override: 360px heading column left, content right (`wide` = 420px head / 120px gap, `bold` = 700 H2, `flush` = no 34px top offset on the right column).
- `Eyebrow` `{small?}`, `H1` `{pre?, u, post?}` (the single rust underline per page), `Button` `{href, large?}`, `Card` `{variant?: 'soft'|'strong'|'raised', as?}`.
- `BookingCard` `{variant?: 'home'|'contact'}`: days and times are a static preview, slots link to cal.com.
- Case study: `CaseStudy` `{study}` renders `case-study/CaseStudyHero` `{eyebrow,h1,sub,logo,hero}`, `KeyNumbers` `{numbers[3]}`, `BeforeAfter` `{eyebrow,heading,body,beforeLabel,beforeBody,afterLabel,afterBody}`, `WorkRows` `{eyebrow,heading,rows[≤4]}`, `Slideshow` `{slides[6], eyebrow?, heading?}` (vanilla JS island), `Quote` `{text,name,role,placeholder}` (placeholder renders grey with `data-placeholder`).
- Layout classes: `.wrap` (frame + gutters), `.two-col*`, `.row`/`.row__label`/`.row__body` (hairline-free lists), `.step-grid`/`.step`, `.terms`, `.hero`/`.hero__stack`/`.hero__lede`, `.on-dark`.

## Type scale (desktop; fluid below)
| Role | Class | Size / line | Weight |
|---|---|---|---|
| Eyebrow | `.eyebrow` | 13/16, +0.14em, uppercase, #707070 | 600 |
| H1 | `.h1` | 50/56, -0.025em | 600 |
| H2 | `.h2` (`.h2--bold` on the homepage) | 44/50, -0.025em | 600 |
| Lede | `.lede` | 21/33, #404040 | 400 |
| Body XL / L / M / S | `.body-xl` `.body-lg` `.body-md` `.body-sm` | 22/34, 20/32, 18/28, 16/25 | 400 |
| Item title | `.item-title` | 20/30, -0.025em | 600 |
| Key number | `.cs-numbers__value` | 56/60 | 600 |

Colours: text `#111` / `#404040` / `#707070`; rust underline `#b0433b` (one per page, on the H1). Buttons `#111` bg, 8px radius. Cards `rgba(255,255,255,.72)` (`.94` for quotes), 14px radius, shadow `--card-shadow`. Grid texture 32px is part of every canvas.

## Content collection
`src/content/case-studies/<slug>.json`, schema in `src/content.config.ts`, rendered by `src/pages/work/[slug].astro`. Order on `/work/` is `src/data/work-order.ts`. Images: `public/images/work/<slug>/` (WebP).

## Rules
Copy exactly as in Paper. No invented quotes: placeholders stay grey with `data-placeholder`. No em-dash asides. One `h1` per page. Dev servers run on the mini, not here.

## Motion
Ambient, stepped, quiet. Shared code: `src/styles/motion.css` (all CSS) and `src/scripts/motion.ts` (runtime, loaded by BaseLayout). Everything is gated on `html.mo`, which an inline head script sets only when `prefers-reduced-motion` is not `reduce`; with it on the page is static (CSS also wraps the rules in a `no-preference` query). Only `transform`, `translate`, `opacity` (plus a mask for reveals) animate, always with `steps()`.
- **Pause off-screen:** `motion.ts` marks watched blocks `.mo-watch` and toggles `.mo-on` through an IntersectionObserver; CSS pauses animations inside any `.mo-watch:not(.mo-on)`.
- **Reveal + idle float:** art matching `.cs-hero__scene, .om-hero-img, .about-hero__portrait, [data-mo-reveal]` starts hidden behind a Bayer-dither mask, steps to full over 700ms on first view (`.is-in`), then floats 3px over 6s. Add `data-mo-reveal` to any new pixel image. Keep the selector list in `motion.css` and the `REVEAL` constant in `motion.ts` in sync.
- **Footer skyline:** `src/data/footer-lights.json` holds ~54 window/bridge light points, a red beacon and the river polygon as percentages of the 1584x672 skyline. `Footer.astro` renders them into `.ft-fx`, which is sized to the art (full box on desktop, centred 4:1 box on narrow screens). To re-pick points after changing the image, re-run the PIL analysis and rewrite the JSON.
- **Clouds:** home hero `.cloud` SVGs drift across the hero (75 to 110s). `/groundwork` has `.mo-clouds` over the sky (grid area `art`, under the loop video).
- **Step icons / offer marks:** two-frame 2px bob, staggered; steps lift 3px on hover.
- **Scan lighthouse:** `.mo-beam` overlay sized like the image, wedge sweeps from the lamp (82.4%, 18.3%) every 8s.
- **Slideshow:** crossfade kept, plus a 1.01 scale settle on each active slide.
