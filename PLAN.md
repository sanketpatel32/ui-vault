# UI Vault — Build Plan

> A personal, frontend-only React hub that aggregates UI components from 15 free, vendorable sources (originally 12 hand-picked in `source.txt`) into one categorized, searchable, previewable library. No backend — all data lives in static TypeScript registry files, all personal state in localStorage.

**Status: v0.7.0 SHIPPED (2026-08-30) — 814 entries · 15 sources · 23 categories, 100% live-preview coverage (814/814 real vendored previews). Clean Vite+ build, oxlint/oxfmt green, type-safe, lazy-loaded, ErrorBoundary wrapped. Later 0.7.x releases are docs-only; `package.json` holds the current version.**

---

## 1. What the research found (2026-08-29, via tinyfish subagents)

Full research is summarized in `AGENTS.md` → "Sources & licensing". The decisions that follow from it:

1. **Not everything can be embedded.** The original research found only 6 of the 12 `source.txt` sources ship free, legally vendorable code, so v0.1–v0.2 carried two kinds of entries (live entries + link-out metadata cards). **Since v0.3.0 the registry carries only vendorable sources** — the link-out sources were removed from `src/data/` entirely, and every entry is a live entry (free code + install command + vendored preview). v0.4.0 added 6 more MIT libraries and v0.6.0 added 3 more, for 15 sources.
2. **The ecosystem is homogeneous**: React + TypeScript + Tailwind CSS + Motion (Framer Motion) + shadcn-style copy-paste/CLI distribution. Building the hub on the same stack means vendored components drop in with near-zero adaptation.
3. **Every source has its own taxonomy.** We define ONE unified taxonomy (§4) and map every entry into it; the source's own category is kept as a tag (`sourceCategory`).

### Source classification

Current registry (see `AGENTS.md` → "Sources & licensing" for install commands and notes):

| Source                 | SourceId           | License                         | Entries | Policy in this app              |
| ---------------------- | ------------------ | ------------------------------- | ------- | ------------------------------- |
| reactbits.dev          | `reactbits`        | MIT (free tier)                 | 25      | ✅ Vendor & preview             |
| motion-primitives.com  | `motionprimitives` | MIT (free tier)                 | 18      | ✅ Vendor & preview             |
| fancycomponents.dev    | `fancy`            | MIT                             | 16      | ✅ Vendor & preview             |
| number-flow.barvian.me | `numberflow`       | MIT (npm: `@number-flow/react`) | 4       | ✅ Vendor & preview             |
| watermelon.sh          | `watermelon`       | Open source, free               | 12      | ✅ Vendor & preview (curated)   |
| ui.aceternity.com      | `aceternity`       | Free tier + paid Pro            | 15      | ✅ Free tier only; Pro excluded |
| ui.shadcn.com          | `shadcn`           | MIT                             | 65      | ✅ Vendor & preview             |
| magicui.design         | `magicui`          | MIT (templates paid)            | 76      | ✅ Vendor & preview             |
| animata.design         | `animata`          | MIT                             | 154     | ✅ Vendor & preview             |
| animate-ui.com         | `animateui`        | MIT + Commons Clause            | 154     | ✅ Vendor & preview             |
| launchuicomponents.com | `launchui`         | MIT (+ $99 Pro sections)        | 16      | ✅ Free set only                |
| coss.com/origin        | `originui`         | MIT (legacy snapshot in coss)   | 31      | ✅ Vendor & preview (families)  |
| coss.com/ui            | `cossui`           | MIT (apps/ui carve-out)         | 111     | ✅ Vendor & preview             |
| cult-ui.com            | `cultui`           | MIT (Cult Pro is paid)          | 77      | ✅ Free set only                |
| kibo-ui.com            | `kiboui`           | MIT                             | 40      | ✅ Vendor & preview             |

Removed in v0.3.0 (paid/gated/gallery — not carried as entries): 21st.dev, shadcnstudio.com, pro.ui-layouts.com, cuedesign.space, collectui.com, component.gallery.

---

## 2. Tech stack (decided)

| Concern        | Choice                                                     | Why                                                                                                                                                                              |
| -------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | **Vite+ (`vp` unified toolchain) + React 19 + TypeScript** | Frontend-only personal tool; VoidZero's Vite+ gives dev/build/lint/format/typecheck in one CLI (rolldown + oxc underneath). Switched from plain Vite mid-build at owner request. |
| Styling        | **Tailwind CSS v4**                                        | What 11/12 sources assume; vendored code works as-is.                                                                                                                            |
| Component base | **shadcn-style hand-rolled kit** (`src/components/ui`)     | Same conventions (cn(), design tokens, copy-paste) without the CLI dependency; shadcn CLI can be added later if Radix primitives are needed.                                     |
| Animation      | **Motion** (`motion` package)                              | What React Bits / Motion Primitives / FancyComponents are built on.                                                                                                              |
| Icons          | **lucide-react**                                           | Used by every source; avoids icon duplication.                                                                                                                                   |
| Routing        | **React Router v7** (library mode)                         | SPA with deep links to components/categories/sources.                                                                                                                            |
| Search         | **fuse.js** (client-side)                                  | Fuzzy search over the registry, no backend.                                                                                                                                      |
| State          | localStorage (favorites, recents)                          | Zero backend requirement.                                                                                                                                                        |
| Deploy         | Static host (Vercel/Netlify/GitHub Pages)                  | It's a pure SPA.                                                                                                                                                                 |

App name (changeable): **UI Vault**.

---

## 3. Site map & routes

```
/                        Home — stats (N components, M sources), favorites, recently viewed, category grid
/browse                  All entries + filters (category, source, license, tags) + search
/c/:category             Category page (reuses browse view, pre-filtered)
/source/:sourceId        Source page — what it is, license, install command, its entries, outbound link
/component/:id           Detail page — live preview, install command w/ copy,
                         tags, source, license, related entries
/favorites               Saved entries (localStorage)
```

Global chrome: left sidebar (category tree grouped by section), top bar (search ⌘K, source dropdown, dark-mode toggle). Dark mode is default — most source components are designed dark-first.

---

## 4. Unified category taxonomy

Three groups → 23 categories. Slugs are permanent IDs. Lives in `src/data/categories.ts`.

**Group: Components**

| Slug                 | Name                      | Examples from research                                         |
| -------------------- | ------------------------- | -------------------------------------------------------------- |
| `text-animation`     | Text & Typography Effects | SplitText, BlurText, Decrypted Text, Text Morph, Letter Swap   |
| `backgrounds`        | Backgrounds & Gradients   | Aurora Background, Silk, Hyperspeed, Iridescence, Dither       |
| `3d-webgl`           | 3D & WebGL                | GitHub Globe, Lanyard, Meta Balls, 3D Book Carousel            |
| `buttons`            | Buttons & Actions         | Moving Border, Star Border, Magnet, Click Spark, Slide-to-Book |
| `cards`              | Cards & Bento             | 3D Card Effect, Bento Grid, Spotlight, Tilt, Stacking Cards    |
| `navigation`         | Navigation                | Floating Dock, Dynamic Island Nav, Sidebars, Tabs, Breadcrumbs |
| `forms`              | Forms & Inputs            | OTP input, file upload, sliders, date pickers, toggles, search |
| `overlays`           | Overlays                  | Morphing Dialog, Drawer, Popover, Tooltip, Command Bar         |
| `feedback`           | Loading & Feedback        | Spinners, progress, skeletons, empty states, toasts            |
| `data-display`       | Data Display              | Tables, charts, badges, avatars, stats/KPI                     |
| `numbers`            | Numbers & Counters        | NumberFlow, NumberFlowGroup, Number Ticker, Animated Number    |
| `micro-interactions` | Micro-interactions & Fun  | Gravity, Elastic Line, Gooey Filter, Cursor, Screensaver       |
| `chat`               | Chat & AI                 | Chat bubbles, message streams, attachments, AI prompt inputs   |

**Group: Blocks (page sections)**
`hero` · `features` · `pricing` · `testimonials` · `cta` · `faq` · `footers` · `sections-misc` (team, blog, contact, stats, logo clouds, announcements)

**Group: Templates**
`dashboards` · `auth` (login/signup)

(The early `navbars`, `landing-pages`, `full-templates` and Inspiration/`galleries` slugs were never shipped / were dropped with the v0.3.0 link-out removal.)

Rules: an entry has exactly ONE primary category + any number of tags. The source's own category name is preserved as the `sourceCategory` field. New categories require editing `categories.ts` deliberately — never invent slugs inline.

---

## 5. Data model (the "backend")

`src/data/` — static, typed, tree-shakeable. This registry IS the product; the UI is a view over it.

```ts
// src/data/types.ts
type SourceId =
  | "reactbits"
  | "motionprimitives"
  | "fancy"
  | "numberflow"
  | "watermelon"
  | "aceternity"
  | "shadcn"
  | "magicui"
  | "animata"
  | "animateui"
  | "launchui"
  | "originui"
  | "cossui"
  | "cultui"
  | "kiboui";

type License = "mit" | "free" | "freemium" | "paid";
type PreviewMode = "live" | "linkout"; // every registry entry is "live" since v0.3.0

interface Source {
  id: SourceId;
  name: string;
  url: string;
  tagline: string;
  license: License;
  previewMode: PreviewMode;
  stack: string[]; // ['react','tailwind','motion',...]
  install?: string; // e.g. "npx motion-primitives@latest add text-effect"
  notes?: string; // pricing/gating caveats
}

interface UIEntry {
  id: string; // kebab, prefixed by source: "reactbits-blur-text"
  name: string;
  description: string; // 1–2 sentences, written for future-you
  source: SourceId;
  sourceUrl: string; // deep link to the component on the source site
  sourceCategory: string; // the source's own category (verbatim)
  category: string; // one slug from §4
  tags: string[]; // free-form: 'gsap','webgl','scroll','hover',...
  license: License;
  previewMode: PreviewMode;
  install?: string; // per-component install/copy command
  previewKey?: string; // lazy-import key into src/showcase/ (live entries only)
  featured?: boolean; // homepage "start here" picks
}
```

Registry files: one file per source (`src/data/components/<source>.ts`), merged by `src/data/index.ts`. Seed target for v1 was ~150–200 entries; the registry now holds 3,157.

---

## 6. File structure

```
/
├── AGENTS.md               # agent guide (canonical operating manual)
├── PLAN.md                 # this file — checklist of record
├── README.md               # human-facing intro
├── source.txt              # original inspiration list (provenance — keep forever)
├── package.json            # scripts: dev/build/preview/lint/check/format/llms/registry:check (vp-powered)
├── vite.config.ts          # Vite+ unified config: plugins + fmt + lint (oxlint) settings
├── tsconfig.json           # references: app / node / scripts
├── scripts/
│   ├── generate-llms.ts    # builds all llms.txt artifacts from the registry (tsx)
│   └── registry-check.ts   # validates ids, categories, licensing policy, preview loaders
├── src/
│   ├── main.tsx  App.tsx   # router + layout shell (sidebar, topbar, ⌘K palette)
│   ├── data/               # types.ts, sources.ts, categories.ts, components/*.ts (15), index.ts
│   ├── lib/                # utils (cn), registry (queries), search (fuse), store (favorites/recents), theme
│   ├── components/         # hub's own UI: ui/ primitives, sidebar, topbar, command-palette,
│   │                       # entry-card, preview-frame, filter-bar, badges…
│   ├── showcase/           # vendored live previews — <source>/<name>/preview.tsx + index.ts loaders
│   ├── pages/              # home, browse, category, source, component-detail, favorites, not-found
│   └── index.css           # Tailwind v4 + tokens (light/dark) + showcase keyframes
└── public/                 # GENERATED by npm run llms — do not hand-edit
    ├── llms.txt  llms-full.txt
    └── llms/{sources,categories}/*.md
```

---

## 7. llms.txt strategy ("llm.txt for everything")

Machine-readable docs for the whole site, **generated — never hand-edited** — so they can't drift from the registry.

| Artifact                           | Content                                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `public/llms.txt`                  | Site index (llmstxt.org format): what the hub is, all 15 sources + licenses, all categories, links below |
| `public/llms/sources/<id>.md`      | One page per source: entries, install commands, licensing policy                                         |
| `public/llms/categories/<slug>.md` | One page per category: every entry, source, links                                                        |
| `public/llms-full.txt`             | Everything concatenated in one file                                                                      |

`npm run llms` regenerates all of them from `src/data/` (fast, pure Node, no deps). **Rule: any registry change is followed by `npm run llms` + commit** — enforced in AGENTS.md and wired as a `predev`/`prebuild` npm hook so it can't be forgotten.

---

## 8. Build phases — the checklist

### Phase 0 — Scaffold ✅-able in one sitting

- [x] `npm create vite@latest . -- --template react-ts`
- [x] Tailwind v4 (`@tailwindcss/vite`), `src/index.css` with theme tokens (dark default)
- [x] shadcn-style hand-rolled kit in `src/components/ui/` instead of `npx shadcn@latest init` (no shadcn CLI installed): button, badge, card, dialog, input, tabs, tooltip, separator, sheet, scroll-area, popover, …
- [x] Deps: `react-router`, `motion`, `lucide-react`, `fuse.js`, `clsx`, `tailwind-merge`
- [x] Lint/format via Vite+ (oxlint + oxfmt + tsgolint — replaced the initial ESLint + Prettier); `engines.node >= 20`
- [x] App shell renders: sidebar + topbar + router with stub pages
- [x] Init git; first commit

### Phase 1 — Data layer (the real work)

- [x] `types.ts`, `sources.ts` (originally 12, now 15 — table §1), `categories.ts` (§4)
- [x] Registry seed files per source — flagships + top categories (~150–200 entries):
  - [x] reactbits (~25: SplitText, BlurText, Glitch, Decrypted, Circular Text, Meta Balls, Silk, Liquid Chrome, Hyperspeed, Iridescence, Ballpit, Dither, Lanyard, Star Border, Magnet, Click Spark, Elastic Mesh…)
  - [x] motionprimitives (~15: Text Effect/Scramble/Morph, Border Trail, Spotlight, Tilt, Magnetic, Dock, Infinite Slider, Morphing Dialog, Progressive Blur, Glow, Scroll Progress, Cursor)
  - [x] fancy (~15: Letter Swap, Scramble Hover, Text Highlighter, Gravity, Elastic Line, Image/Pixel Trail, Gooey/Pixelate filters, Marquee Along Path, Screensaver, Stacking Cards, Typewriter, Number Ticker, CSS Box, Media Between Text)
  - [x] aceternity free (~15: 3D Pin, 3D Card, Hero Parallax, Lamp, Macbook Scroll, Moving Border, Background Beams, Aurora, Wavy, Infinite Moving Cards, Tracing Beam, Text Generate, Floating Dock, Bento Grid, GitHub Globe)
  - [x] numberflow (4: NumberFlow, NumberFlowGroup, Input stepper, Countdown/Activity recipes)
  - [x] watermelon (curated ~15 from Hero/Footer families + micro-interactions)
  - [x] Link-out seeds: 21st.dev, shadcnstudio, uilayouts, cue, collectui, componentgallery — **removed in v0.3.0** (registry is vendorable-only)
- [x] `lib/registry.ts`: selectors (byCategory, bySource, byTag, search, stats, related)
- [x] `lib/search.ts`: fuse.js index
- [x] Unit-check script (`npm run registry:check`): unique ids, valid category slugs, valid source ids, live entries have previewKey

### Phase 2 — Browse experience

- [x] Home page: stats, category grid, featured picks, recently viewed (localStorage)
- [x] Browse page: responsive card grid; filters (category, source, license, live/link-out); tag chips; fuzzy search; URL-synced filter state (`/browse?cat=hero&src=reactbits`)
- [x] Sidebar: grouped category tree with counts; collapse on mobile (Sheet)
- [x] Entry card: name, source badge (color-coded per source), license dot (green=MIT/free, amber=freemium, red=paid), category, short description, ⭐ favorite toggle

### Phase 3 — Detail & source pages

- [x] Component detail: live preview (lazy-mounted in a sandboxed preview frame with light/dark + width controls) OR link-out card with big outbound button
- [x] Install command block with copy button (npm / CLI tab)
- [x] "Open at source" (deep link), tags, related entries (shared category/tag)
- [x] Source pages: the §1 table content per source + their entries
- [x] Favorites page (localStorage persistence)

### Phase 4 — Live showcase vendoring (the fun part)

- [x] `showcase/` conventions: one folder per component, `preview.tsx` default-exports a self-contained demo, `React.lazy` mount, no cross-folder imports
- [x] Vendor batch 1 — zero-dep Motion ones (motionprimitives ~10, reactbits text ~10)
- [x] Vendor batch 2 — fancycomponents (~10, incl. matter-js ones: Gravity, Elastic Line)
- [x] Vendor batch 3 — numberflow (`@number-flow/react`), aceternity free picks (~10 incl. one shader)
- [x] Vendor batch 4 — watermelon curated blocks (hero, footer)
- [x] Guard: every vendored file carries upstream LICENSE attribution header; keep `showcase/README.md` listing origin URL + commit/date per component
- [x] Performance: route-level + preview-level lazy loading; no Motion/WebGL on non-preview routes

### Phase 5 — llms.txt generation

- [x] `scripts/generate-llms.ts` → all artifacts in §7
- [x] Wire `predev`/`prebuild` npm hooks + `npm run llms`
- [x] Regenerate root `llms.txt` seed into `public/` (replacing the hand-written one)
- [x] Footer link to `/llms.txt` (humans too can read it)

### Phase 6 — Polish

- [x] ⌘K command palette (browse + jump-to-component)
- [x] Dark/light/system toggle; reduced-motion respected (`useReducedMotion` in previews)
- [x] Responsive pass (mobile sidebar → Sheet; grid 1→2→3 cols)
- [x] A11y: keyboard nav, focus states, aria labels on interactive previews
- [x] Empty/error states; 404 with a fun component
- [x] README.md (for humans)

### Phase 7 — Ship

- [x] `npm run build` clean; bundle-size budget (< 300KB initial JS gz — actual: 119 KB)
- [x] Deploy to GitHub Pages via Actions (.github/workflows/deploy.yml); SPA fallback = dist/404.html
- [x] Verified in production: /, /llms.txt, /llms/sources/*.md all 200 (2026-08-29)
- [x] Final commit: mark Phase 0–7 done in this file

---

## 9. Non-goals / constraints (do not drift)

- **No backend, ever.** No API, no DB, no auth. Static build + localStorage.
- **Never vendor paid/gated code.** 21st.dev, Cue+, Aceternity Pro, ui-layouts Pro, shadcnstudio Pro, Launch UI Pro and Cult Pro are not carried at all (v0.3.0 policy). When in doubt, leave it out.
- **Don't scrape builds a crawler** — the registry is hand-curated from research/docs, not auto-scraped.
- **Vendored components are frozen snapshots** — we don't maintain forks; we record origin + date.

## Catalog update (0.10.0)

- [x] Open directly to the searchable grid on both / and /browse. Keep filters and pagination in the URL.
- [x] Add /libraries and /recent. Keep /favorites for saved components, comparison and batch install commands.
- [x] Isolate local demos in their own viewport and expose local example files on demand.
- [x] Keep 3,157 entries across 33 libraries and 25 categories. Exclude generic Animate UI placeholders from the 612 available local demos.
- [x] Associate static thumbnails by registry ID in public/covers. The optional cover field orders the illustrated picks.

## Project collections (0.11.0)

- [x] Add /collections and /collections/:collectionId with local project notes, multi-collection membership and optional seeding from bookmarks.

## Shortlists (0.12.0)

- [x] Share filtered results as a read-only list of component IDs. Offer a local import and Markdown export with optional project notes.

## Quick view (0.13.0)

- [x] Browse filtered results in a dialog with keyboard navigation and preserve the underlying grid.

## Starter kits (0.14.0)

- [x] Add /kits and /kits/:slug with curated component checklists, previews, selection, saving and export.

## Playground (0.15.0)

- [x] Add /playground/:id with shareable viewport, appearance and zoom settings.

## Personal library backups (0.16.0)

- [x] Back up and merge local bookmarks and projects. Keep them intact during crash recovery.

## Cross-library selection (0.17.0)

- [x] Select components while exploring, compare any pair, and share, collect or bookmark the selection.

## Searchable filters (0.18.0)

- [x] Search tags, filter by library stack and count matches before applying filters.

## Package managers (0.19.0)

- [x] Switch install snippets, batch copies and Markdown between the original command, npm, pnpm, modern Yarn and Bun.

## Spinner previews (0.20.0)

- [x] Render the 36 loading.dev indicators and let the user copy a customized React component.

## Generative loader previews (0.21.0)

- [x] Preview all 39 variants in the published package, keep existing links and flag the eight unsupported variants.

## Demo source viewer (0.22.0)

- [x] Highlight JSX, TypeScript and CSS on demand. Search matching lines, toggle wrapping and download individual files.

## Collection management (0.23.0)

- [x] Merge selections into existing projects and arrange or remove items before sharing.

## Compare alternatives (0.24.0)

- [x] Match names across libraries in the same category and offer direct side-by-side comparisons.

## Library discovery (0.25.0)

- [x] Preview examples directly in the directory. Filter libraries by stack and availability and sort by catalog or demo count.

## Pinned searches (0.26.0)

- [x] Save reusable catalog filters to the sidebar and include them in local library backups.

## Quick jump (0.27.0)

- [x] Search destinations, recent components, pinned searches and local collections. Offer shortcuts to the full results and playground.

## Icon previews (0.28.0)

- [x] Preview 89 interface icons and export customized static SVGs with attribution.

## Compact icon gallery (0.29.0)

- [x] Browse icon-only pages in a denser grid and copy SVGs without opening a modal.

## Complete icon coverage (0.30.0)

- [x] Provide live previews, editable SVGs and static thumbnails for all 263 cataloged Its Hover icons.

## Icon packs (0.31.0)

- [x] Export filtered or selected icons as a ZIP with color and size settings, individual SVGs, sprite, usage examples and original license.

## Collection imports (0.32.0)

- [x] Match pasted links, IDs and installation commands to local catalog entries, review ambiguities and save the selection.

## Playground theme comparison (0.33.0)

- [x] Compare light and dark examples side by side or stacked on narrow screens, with shared viewport controls and links.

## Custom playground colors (0.34.0)

- [x] Accept custom accent colors, choose contrasting text automatically, and export the CSS variables.

## Component notes (0.35.0)

- [x] Attach searchable, project-specific notes to components, back them up and export them to Markdown on request.

## Live view (0.36.0)

- [x] Try up to four interactive demos at a time directly inside filtered catalog results and personal collections.

## Resumable selection (0.37.0)

- [x] Keep a working shortlist in this browser and select a page without losing picks from other searches.

## Custom starter kits (0.38.0)

- [x] Preview and replace kit components, try the selection in Live view and share or import the customized kit.

## Live alternatives (0.39.0)

- [x] Try matching examples from other libraries on entries without previews and rank related components by name, tags and section.

## Install command picker (0.40.0)

- [x] Review grouped commands by package manager, skip unneeded packages and copy or download the selection as plain text.

## Shortlist workspace (0.41.0)

- [x] Add picks directly from previews and comparisons, then filter, compare and export the working shortlist from its own page.

## Headless controls (0.42.0)

- [x] Add 14 Base UI and 14 Radix Primitives demos with 12 matching interaction examples.

## Compare libraries (0.43.0)

- [x] Find matching live controls across libraries and run a blind test with a reviewable, exportable list of picks.

## Recharts (0.44.0)

- [x] Add eight responsive chart examples with tooltips and standalone React code.

## Chart Studio (0.45.0)

- [x] Paste or import tabular data, map columns and download a standalone Recharts example without sending the data to a server.

## Device comparison (0.46.0)

- [x] Compare up to three interactive device sizes, expand one and share the viewport selection.

## Layout tools (0.47.0)

- [x] Try larger root fonts and RTL, then measure the active viewports and copy an overflow report.

## Playground setups (0.48.0)

- [x] Save named viewport combinations, apply them across previews and merge them through library backups.

## Color Lab (0.49.0)

- [x] Sample screenshots and preview covers, check a foreground and background pair, export CSS variables and try the accent in the playground.

## Palette pairing and sharing (0.50.0)

- [x] Suggest high-contrast foreground and background pairs and share only the colors in a link.

## Public links (0.51.0)

- [x] Generate static pages and link previews for the public catalog and tools, and support a root build for Vercel.

## Contrast adjustments (0.52.0)

- [x] Preview fixes for unreadable color pairs, keep one color when possible and undo a fix.

## Custom text colors (0.53.0)

- [x] Carry both Color Lab colors into every playground viewport, CSS export, setup, backup and shared link.

## Style inspector (0.54.0)

- [x] Select a rendered element in a playground, measure its unscaled box and copy its computed layout, type and appearance.

## Style comparisons (0.55.0)

- [x] Pin a measurement across demo changes and copy the differences in size, typography, appearance and layout.

## Library search (0.56.0)

- [x] Filter search with one or more @library names, autocomplete them in Quick jump and prioritize exact library and component names.

## Compare search results (0.57.0)

- [x] Narrow to exact component names and compare live examples from the matching libraries without building a shortlist.

## Paired playground (0.58.0)

- [x] Open two live components from a comparison in the same playground, sync their preview settings, inspect differences and share the pair.

## Runnable project downloads (0.59.0)

- [x] Export standalone Vite projects from Base UI, Radix and Recharts examples, including pairs and Chart Studio data.

## Project builder (0.60.0)

- [x] Build and share an ordered project from compatible search results, saved components, collections or a shortlist.

## Headless UI (0.61.0)

- [x] Add 15 interactive Headless UI examples, with captured previews, cross-library comparison and project ZIP support.

## Searchable project galleries (0.62.0)

- [x] Split larger project ZIPs into on-demand examples, with local search and six-at-a-time loading.

## Grouped project downloads (0.63.0)

- [x] Bundle examples by gallery page so the first six controls share their dependencies.

## Catalog cover quality (0.64.0)

- [x] Add 75 checked demo captures, validate WebP files and show a description when a cover fails to load.

## Portable loading states (0.65.0)

- [x] Package all 36 current loading.dev spinners and 39 supported Generative Loaders as standalone examples.

## Complete loading.dev catalog (0.66.0)

- [x] Cover all 68 indicators in loading-dev 0.6.2 with verified live demos, style tags and standalone project support.

## Loading Lab (0.67.0)

- [x] Simulate a request with 107 live indicators, compare immediate and delayed feedback, and share the exact timing settings.

## Reusable loading states (0.68.0)

- [x] Export the selected indicator and timing as a standalone pending-state wrapper and runnable project. Keep simulated duration out of application code.

## Generative loader gallery (0.69.0)

- [x] Give all 39 live Generative Loaders a preview image and replay the effect briefly on hover or keyboard focus, with a reduced-motion fallback.

## TanStack Table (0.70.0)

- [x] Add five original, downloadable TanStack Table demos with keyboard controls, responsive previews and individual covers.

## Spreadsheet to React table (0.71.0)

- [x] Switch Chart Studio between charts and a searchable TanStack table. Choose columns and page size, download TSX or a runnable ZIP, and avoid mapping notes as chart values.

## Resumable projects (0.72.0)

- [x] Save an ordered local draft, isolate shared and imported projects, merge new examples without duplication, undo changes and save named projects as collections.

## Project discovery (0.73.0)

- [x] Show all seven project libraries early, browse examples in batches and bring in compatible entries from personal lists without changing the originals.

## Customized indicator downloads (0.74.0)

- [x] Keep spinner size, duration, color and loader speed or sample text in TSX and runnable ZIP downloads directly from the live editor.

## Find runnable examples (0.75.0)

- [x] Filter Explore and personal lists to project ZIPs, combine the filter with tags and library searches, pin the results or open the full matching set in Project builder.

## Smaller catalog and deferred search (0.76.0)

- [x] Share repeated registry metadata in the generated catalog, build search indexes only on demand, compare all summaries with source entries and guard generated data in CI.

## Reliable demo images (0.77.0)

- [x] Use bundled sample artwork when known image URLs fail in seven demos, explain the difference in Demo code and add eleven reviewed covers.

## Responsive sidebar preview (0.78.0)

- [x] Give the sidebar a real trigger, three navigable task lists, a desktop collapse control, mobile dismissal and keyboard focus return. Keep the upstream files intact.

## Amicro entrance editor (0.79.0)

- [x] Make all seven entrance effects interactive with editable duration and delay, replay, reduced-motion guards, JSX examples and dependency-free CSS export.

## Amicro project downloads (0.80.0)

- [x] Build runnable React examples for each entrance, include the upstream MIT notice, and ship a matching CSS file for use without React.

## Resumable blind tests (0.81.0)

- [x] Remember shuffled choices per library pair, including skipped rounds. Show scores, revisit individual votes and send compatible picks to Project builder.

## Embla Carousel (0.82.0)

- [x] Add four original Embla examples with illustrations, keyboard navigation, direct slide controls, reduced motion and standalone React project exports.

## Gallery Studio (0.83.0)

- [x] Build an Embla gallery from local photos, edit ordering, captions, alt text and crop settings, then export self-contained TSX or a runnable ZIP with image assets.

## Interactive Skullet demo (0.84.0)

- [x] Model loading, loaded, empty and error states with Skullet, retry a simulated request and download a reusable React file list.

## Portable progress (0.85.0)

- [x] Include the shortlist, project draft and blind tests in library backups. Preview additions and preserve local answers, list order and compatibility with earlier backups.

## Build a project while browsing (0.86.0)

- [x] Add or remove runnable examples directly in Quick view and on details pages. Show the current draft count, surface storage failures and route builder previews through the current selection and its Undo history.

## Portable demo files (0.87.0)

- [x] Open project-ready examples on their standalone TSX with pinned dependencies, a usage snippet and optional Amicro CSS. Keep local preview files accessible and defer ZIP compression until export.

## Match a list of components to libraries (0.88.0)

- [x] Choose up to 12 controls or use the shortlist, then rank libraries by exact name and category coverage. Inspect gaps, require live previews or runnable examples, choose a stack, share the requirements and build from the matches.

## Smallest library combination (0.89.0)

- [x] If no single library covers the list, calculate the fewest that do. Start with a preferred source, see unavailable controls, preview the combination and download a runnable project in the original order.

## React DayPicker (0.90.0)

- [x] Add a weekday appointment calendar, weekend booking range, multiple session dates and a validated date field. Each one has a live preview, standalone TypeScript source and a runnable project ZIP.

## Project discovery in Libraries (0.91.0)

- [x] Filter libraries by runnable examples, sort by project count and jump to each source’s ZIPs. Open all live demos from a library card, including icons and spinners.

## Load showcase styles only for previews (0.92.0)

- [x] Limit the initial Tailwind scan to the catalog and Gallery Studio. Compile showcase utilities with the shared theme and load them inside demo frames so browsing avoids the full preview stylesheet.

## Reopen gallery work (0.93.0)

- [x] Save partially captioned galleries as private local drafts. Reopen drafts and previous standalone TSX exports without running code. Check all images and confirm replacement before changing the active gallery.

## Preview themes and interactive covers (0.94.0)

- [x] Define missing raw color and radius tokens in the isolated preview theme, fix the menu group in the COSS UI demo wrapper and capture six examples with their interactive content visible.

## Chart Studio table styling (0.95.0)

- [x] Include the templates rendered directly in Chart Studio in the catalog stylesheet. Keep table headers, rows and controls legible in both themes without loading the entire showcase.

## Portable Chart Studio drafts and templates (0.96.0)

- [x] Download a private working draft or a template with only selected column names, title and styling. Validate file structure, preview changes before replacing the sheet and map template columns by name even after a reorder.

## Grouping and ranking in Chart Studio (0.97.0)

- [x] Combine repeated labels across both chart series, count text categories, sort and limit points. Keep the full donut denominator, share grouping settings in templates and export the transformed points only.

## React Resizable Panels (0.98.0)

- [x] Add an adjustable palette browser, collapsible project sidebar and live note editor with keyboard separators and direct controls. Export any example as standalone TSX or as a runnable project.

## Split workspace projects (0.99.0)

- [x] Open two project examples together. Swap and resize panes, switch between side-by-side and stacked views, and download the chosen layout with the full example list and keyboard controls.

## Share a resizable pair (0.100.0)

- [x] Copy the visible workspace pair and its dimensions without exposing the rest of a project. Reopen it from a link or a compatible library comparison. Keep the existing draft untouched.

## Open on a phone (0.101.0)

- [x] Generate a QR code in the browser for a component, a playground setup, a split pair, a project or a shareable list. Offer a published link for local testing, PNG downloads and a copy fallback for large selections.

## Compact phone links (0.102.0)

- [x] Compress only the ordered component IDs in long QR links, keep existing links working and reject malformed or oversized selections without changing local data.

## Live Streamdown examples (0.103.0)

- [x] Add scrubbable Markdown, highlighted code, a live equation, locally rendered diagrams and side-by-side CJK parsing. Generate runnable projects with scoped plugin dependencies and style instructions.

## Smaller shared selections (0.104.0)

- [x] Use permanent catalog numbers and consecutive ranges to shorten copied project links, shortlist links and dense QR codes. Keep older links working with bounded decoding.

## Working NumberFlow examples (0.105.0)

- [x] Separate activity counters from the countdown, keep existing IDs, and add timer controls and locale-aware currency formatting with portable code and ZIPs.

## Recover from stale deployments (0.106.0)

- [x] Offer new releases without reloading open tabs automatically. Keep the current route and selection, version preview and registry URLs, and provide a retry if old HTML cannot start the app.

## Copy and link to demo lines (0.107.0)

- [x] Open a demo directly at a file and line range. Use text selection, a search match or line numbers to copy reusable code and share a link without any private context.

## Inspect project packages (0.108.0)

- [x] Show exact runtime packages before download, including shared dependencies and the optional resizable workspace. Copy one command or the dependencies as JSON and download the full starter manifest.

## Check an existing project's dependencies (0.109.0)

- [x] Compare a pasted or selected package.json locally. Filter examples by declared version ranges and copy a command for missing packages while keeping existing declarations intact.

## Local file tools with React Dropzone (0.110.0)

- [x] Add a document picker with validation, image details with a reusable React tag and a searchable JSON tree. Keep all files on device and include only example code in ZIPs.

## Components-only exports (0.111.0)

- [x] Export the chosen example files, license and setup notes and reusable imports in a separate folder for an existing React project. Leave the host’s configuration alone.

## Amicro loading indicators (0.112.0)

- [x] Expose 132 licensed snapshots with scalable previews, editable status text, reduced-motion fallbacks and self-contained React exports. Keep entrance timing and CSS separate from loading animations.

## Amicro in Loading Lab (0.113.0)

- [x] Compare immediate and delayed feedback with 239 indicators. Wait for the selected animation before timing it and export its licensed React code with the same timing and dependencies.

## Visual indicator search (0.114.0)

- [x] Filter the Loading Lab grid by library and search for a design by name or kind. Select a preview without losing request settings or starting 239 animations.

## Fewer startup requests and clearer recovery (0.115.0)

- [x] Group shared icons and loading.dev spinners. Preserve the link and saved data on a download failure and keep long error messages readable on phones.

## Lighter editable previews (0.116.0)

- [x] Read the installer setting only in the package dialog that needs it. Rendering a download button in an isolated preview no longer loads the catalog or subscribes to personal stores.

## Search and reorder selected examples (0.117.0)

- [x] Keep the project summary manageable with eight rows per page. Find an example by library or name and move it directly to any position, with keyboard controls and Undo.

## Compact selection links that stay compact (0.118.0)

- [x] Keep large lists out of the address bar, even after reordering a linked project. Shorten selections before enforcing the share limit and accept shared links in Import without requesting pasted URLs.

## Review imported selections in batches (0.119.0)

- [x] Find imported examples by name and library, distinguish exact from multiple matches, and change only filtered results across pages. Preserve overrides when editing a list.

## Sonner notifications (0.120.0)

- [x] Add a toast composer with reusable React code, reversible inbox actions and clipboard feedback with a manual fallback. Keep notifications scoped per example and include all three in project and component exports.

## Runnable search results (0.121.0)

- [x] Prioritize reusable examples and live previews at equal relevance. Download projects from the grid, list or Quick view. Test loader timing directly from Quick view or a filtered library.

## Library completion in catalog search (0.122.0)

- [x] Complete @library filters by name or alias with the keyboard or pointer. Keep the current results while choosing a library and allow multiple scopes in one query.

## Recover filtered searches (0.123.0)

- [x] Count real matches when relaxing a filter. Keep compatible filters, list order and compact share codes. Recover from unknown library names without losing other scopes.

## dnd kit sortable examples (0.124.0)

- [x] Add a task priority list, configurable table columns and a CSS gradient editor. Provide drag handles, keyboard sorting and direct move buttons, and keep each React export standalone.

## Palette gradients in Color Lab (0.125.0)

- [x] Build linear and radial gradients using extracted swatches, reorder up to six stops, sample text contrast between stops and undo adjustments. Export CSS and share a palette and gradient without the input image.

## Gradient image downloads (0.126.0)

- [x] Export just the gradient as SVG or PNG, matching CSS angles and radial sizing. Include common aspect ratios, bounded custom dimensions, SVG copy and a background-only preview.

## Saved colors (0.127.0)

- [x] Name palettes and gradients, reopen them from a searchable local library and back them up without the original images. Merge restores without replacing existing colors or importing duplicates.

## Chart colors (0.128.0)

- [x] Edit each plotted series and donut position, apply local Color Lab palettes or gradient stops, and preserve chosen colors in drafts, chart templates, TSX files and React projects.

## Playground backgrounds (0.129.0)

- [x] Apply custom backgrounds, saved gradients, accent pairs and individual swatches without remounting interactive demos. Share validated values through existing setup and comparison links.

## Kokonut UI live demos (0.130.0)

- [x] Add 18 lazy-loaded, MIT-licensed interactive previews and WebP covers across chat, forms, feedback, shopping and data displays. Include the upstream license and revision. Keep all actions inside the demos.

## Portable Kokonut UI examples (0.131.0)

- [x] Make the 18 live Kokonut UI examples available as standalone TSX, component bundles and full starter projects. Embed the upstream MIT notice in each file and use only the dependencies that example needs.

## Expanded Quick view (0.132.0)

- [x] Give complex demos the full available screen without leaving search or resetting their state. Keep navigation, theme and source controls available, and return focus to Expand on Escape.

## Keyboard exit from embedded previews (0.133.0)

- [x] Let Escape restore an expanded demo or dismiss its containing dialog after interacting inside the iframe. Leave keyboard handling to open menus and other controls that consume Escape.

## Interactive device mockups (0.134.0)

- [x] Populate Magic UI phone and browser frames with local sample screenshots. Accept dropped, pasted or selected images and let users fit or crop without saving the image.

## Device PNG export (0.135.0)

- [x] Export just the framed screenshot as a double-resolution transparent PNG with the current theme and crop. Reuse the gradient rasterizer.

## Complete Animata covers (0.136.0)

- [x] Show actual component images on the remaining 19 Animata live cards. Repair missing art and contrast, fit the action menu on small screens, control progress with a slider and replay locally loaded reveals.

## Interactive QR Code (0.137.0)

- [x] Replace oversized static links with a local QR generator, encoder-based validation, correction levels and reusable SVG, PNG and JSX output.

## Screenshot comparison and zoom (0.138.0)

- [x] Compare local images, reverse them, fit the complete canvas or fill the viewport. Keep the divider keyboard and touch accessible. Zoom into local screenshots and release object URLs on reset or close.

## Screenshot differences (0.139.0)

- [x] Compare local screenshots in a worker and count pixels that exceed an adjustable RGBA threshold. Export the marked pixels at their original dimensions. Keep the slider available when dimensions differ.

## Working Dither Image demo (0.140.0)

- [x] Load the existing CSS plugin in the preview stylesheet. Replace broken external sample paths with a local illustration, adjustable controls and JSX export.

## Interactive shader previews (0.141.0)

- [x] Fix missing shader artwork on GitHub Pages. Show a single hero instead of three sets of looping examples. Offer local logo tests, play and pause controls and speed settings.

## Cult UI gallery and interaction fixes (0.142.0)

- [x] Replace the external side panel video and dock thumbnails with local art, keep the dock in view on phones, support keyboard toggling in Family Button, improve feedback and canvas contrast, and add 14 checked covers.

## Local image crops for avatars and cards (0.143.0)

- [x] Use the Origin UI cropper with local images, five exact export sizes, arrow key and touch positioning, a zoom control, transparent avatar masking and a warning for upscaling.

## Kibo marquee builder (0.144.0)

- [x] Edit a scrolling label strip, reverse its direction, tune speed, pause playback and copy matching TSX. Keep the labels in a static list for reduced motion.

## Avatar sizing and responsive block previews (0.145.0)

- [x] Try local profile images at three sizes, switch shapes, test initials and copy 48 px avatar JSX. Improve narrow Watermelon blocks, label demo quotes and finish the Origin UI and Watermelon covers.

## Editable Magic UI effects (0.146.0)

- [x] Set up a sized canvas for Shine Border, Light Rays, Noise Texture and Glyph Matrix. Tune parameters, toggle the layer and copy matching JSX. Preserve existing preview hosts during upstream refreshes.

## Searchable tools (0.147.0)

- [x] Open 16 tools at full size from Explore, Quick jump or a direct link. Find a task by name, filter by group and keep frequent tools in Saved.

## Paste and drop local images (0.148.0)

- [x] Share image import handling across photo, logo and device tools. Drop two screenshots for a comparison or paste them one at a time. Keep the previous image on validation errors.

## 10. Later ideas (out of scope for v1)

- One-click "copy install command" per source registry (shadcn.json deep integration)
- Screenshot/thumbnail capture for link-out entries (Playwright batch script)
- Tag taxonomy page generated from tag frequency
- Import CollectUI's 147-category structure as an "inspiration browse" mirror
- Optional "new drops" checker that diffs source sites via tinyfish and flags registry candidates
