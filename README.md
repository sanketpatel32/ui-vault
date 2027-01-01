<div align="center">

# UI Vault

**Browse, compare, and reuse free React components from one searchable catalog.**

[Live catalog](https://sanketpatel32.github.io/ui-vault/) · [Browse source](src/data/) · [Operating guide](AGENTS.md)

**3343 entries · 25 categories · 45 sources · 1223 live previews**

</div>

UI Vault groups free React components from 45 libraries by purpose. It keeps favorites in your browser and publishes machine-readable indexes for developers and AI agents.

## What it does

- **Updates** appear in the top bar when a newer catalog is available. Finish or save any unsaved work, then choose Reload and update. If an older page cannot load its app files, use Retry with the latest version.

- **Preview styles** load inside the demo frames. Browsing the catalog uses a smaller stylesheet, including the templates used directly by Gallery Studio and Chart Studio.
- **One registry** — every component from the vendorable sources, categorized into a
  unified taxonomy (text effects, backgrounds, buttons, cards, forms, overlays, data display,
  chat, heroes, dashboards, …), each with description, tags, license, deep link and install
  command. Every entry ships free code — paid/gated/gallery sources are not carried as
  entries (v0.3.0 policy).
- **Explore** opens directly to the catalog. The first 18 cards have illustrations. Other
  images are captures of local demos, including open menus, drawers and hover cards. If a cover fails to load, the card shows its description. Hover or focus a Generative Loaders tile to replay the effect for up to four seconds. Reduced motion keeps the still image. Open a card for the interactive example. Seven demos use local sample artwork if the original image is unavailable. Demo code preserves the upstream URLs.
- **Runnable results** appear first among equally relevant search matches. Download a starter from the ZIP button on an example or in Quick view. For loading indicators, choose **Test timing** to open the selected design in Loading Lab.
- **Search** with a component name, tags or a library and a name together. To limit results to one or more libraries, type `@baseui @radix switch` or choose **@ Library** in Quick jump. Type `@` in the search field to see library names. Select with the arrow keys and Enter or choose a library by touch. Press / to search
  this view, or Ctrl/⌘ K to jump to components, libraries, categories, kits, collections and pinned searches. Alt+Enter opens a live result in the playground. Ctrl/⌘+Enter shows all matching components. Filter by library, category, license,
  tag, library stack or live preview availability. Search tags and check result counts before applying filters. The stack describes the library as a whole. The URL keeps the query, filters, layout and page.
- **Empty results** show how many components you can recover by changing one filter. Resetting filters on a shared list keeps its compact link and component order.
- **Exact name** removes matches that only mention a control in their descriptions. Quotes work too, as in `@baseui @radix "switch"`. Choose Compare above the results to open matching live controls side by side, one per library, and share a pair. Framework suffixes count as the same control.
- **[Hero Heatmap](https://sanketpatel32.github.io/ui-vault/component/cultui-hero-heatmap/)** and **[Hero Liquid Metal](https://sanketpatel32.github.io/ui-vault/component/cultui-hero-liquid-metal/)** accept local logo images. Transparent PNGs work best. Adjust the speed, pause and restore the sample mark.
- **[Dither Image](https://sanketpatel32.github.io/ui-vault/component/cultui-dither-image/)** applies a CSS dither to a local image. Try different cell sizes, contrast, color and reveal directions. Copy the JSX and Tailwind import to recreate the settings.
- **Magic UI effects** let you change the colors and settings of [Shine Border](https://sanketpatel32.github.io/ui-vault/component/magicui-shine-border/), [Light Rays](https://sanketpatel32.github.io/ui-vault/component/magicui-light-rays/), [Noise Texture](https://sanketpatel32.github.io/ui-vault/component/magicui-noise-texture/) and [Glyph Matrix](https://sanketpatel32.github.io/ui-vault/component/magicui-glyph-matrix/). Toggle the effect to compare, then copy the JSX.
- **[Tools](https://sanketpatel32.github.io/ui-vault/tools/)** opens image editors, mockups, code generators and effects at the width of your screen. Search for a task like `pixel diff` or `browser mockup`, bookmark tools and use Saved to find them again.
- **Image input** accepts local PNG, JPEG and WebP files. Paste a screenshot or drop it on the preview. In [Compare screenshots](https://sanketpatel32.github.io/ui-vault/tools/kiboui-comparison/), drop two files together or drop one on Before or After to replace that side.
- **[Marquee](https://sanketpatel32.github.io/ui-vault/component/kiboui-marquee/)** turns a comma-separated list or pasted lines into a scrolling strip. Adjust speed, direction and edge fades, then copy the TSX. Match the import path to your Kibo UI installation.
- **[Avatar](https://sanketpatel32.github.io/ui-vault/component/originui-avatar/)** shows your image or initials at 32, 48 and 80 px. Choose a shape and copy the 48 px JSX. Replace `/avatar.png` with your own image path.
- **[Image Cropper](https://sanketpatel32.github.io/ui-vault/component/originui-image-cropper/)** lets you frame a local image with drag, pinch, zoom or arrow keys and save a transparent avatar, square, social card, banner or portrait PNG. Check the source dimensions before enlarging a small crop.
- **[Image comparison](https://sanketpatel32.github.io/ui-vault/component/kiboui-comparison/)** lets you compare two local screenshots with touch, a mouse or the arrow keys. Load only After to preview the same image in grayscale. With two equal-sized images up to 8 megapixels, choose Show changes to count changed pixels, adjust per-channel tolerance and save a highlighted PNG. The worker compares the original dimensions. [Image Zoom](https://sanketpatel32.github.io/ui-vault/component/kiboui-image-zoom/) also accepts local images.
- **[QR Code](https://sanketpatel32.github.io/ui-vault/component/kiboui-qr-code/)** turns text or a URL into a PNG, SVG or Kibo UI JSX snippet locally. Choose the correction level and scan the result before printing.
- **Device mockups** let you open, drop or paste a PNG, JPEG or WebP screenshot in the Magic UI iPhone, Android and Safari previews. Fit it or choose a crop. Download a transparent PNG of the frame at double resolution. Images stay local and clear when the preview closes or restarts.
- **Expand** in Quick view fills the screen with a live demo. Switch results with the arrows, or restore the smaller view to see details. Expanding and restoring keep the current demo’s inputs. Escape restores the smaller view first, including from inside a demo. Open menus and controls that handle Escape get the key first.
- **Compare alternatives** in Quick view or component details finds other libraries with the same component name and category. Live examples appear first. When a demo is missing, choose a live alternative by library to try it and get its own install command. You can bookmark and organize either option while comparing.
- **Pin search** saves the current query, category, library, filters, layout and sort order to the sidebar. Open a pin and choose Pinned to rename or remove it.
- **Libraries** lets you try examples directly, sort by component, demo or project count, and filter by technology or live availability. [Project ZIP](https://sanketpatel32.github.io/ui-vault/libraries/?mode=zip) limits the directory and its quick previews to libraries with runnable projects. Open the preview count to see only working demos from a source.
- **[Match libraries](https://sanketpatel32.github.io/ui-vault/libraries/match/)** checks up to 12 controls from your shortlist or a custom list. It groups variants by control name and category. When a single library falls short, get the smallest combination for the available controls, optionally starting with a library you already use. See missing components, filter for live previews or project ZIPs, copy installs and share a link containing the controls and filters.
- **Compare libraries** in Libraries finds matching controls with live previews on both sides. Blind test hides the source labels and randomizes the sides for each round. Progress and picks save per library pair in this browser. Revisit any round, review totals, save a collection or build a project from compatible winners. Shared comparison links omit your votes.
- **Select** builds a shortlist across searches, categories, libraries and pages. Select this page adds or removes just the visible page. Compare any two picks and copy a link to the pair. Choose Review to bookmark all, create a collection, export or copy install commands. Done keeps the picks in this browser. Choose Resume to continue after reloading, or Review → Clear selection to start fresh.
- **Shortlist** appears in the sidebar when you have picks. Add or remove items from Quick view, full details or comparison. Open the shortlist to filter your picks, try them in Live view or share the current results. Review all manages the full list, including items hidden by filters.
- **Starter kits** offer six project checklists for a product launch, analytics, checkout, chat, project tracking and developer docs. Swap any component for a live demo, try the selected demos together, then save or copy commands. Share & export preserves swaps and checkboxes in the kit link. Importing that link into a collection adds the checked components.
- **Playground** opens any live demo at a chosen width and height. Switch device presets, rotate, try a different theme and copy a link to that setup. Compare devices opens two or three independent, interactive viewports. Select a device name to expand it and keep that preview’s inputs. Share links keep the chosen devices. Compare themes runs two independent examples at the same dimensions. The link remembers the comparison. Accent swatches affect demos using shared accent tokens. Use Custom to adjust the accent and text color, check contrast or copy CSS variables. Links and saved setups remember both colors. Choosing a preset restores automatic text. Use Background to test a custom color, a saved gradient or a swatch from Color Lab. Saved palettes can also supply an accent and its text color. Backgrounds appear behind the demo and travel in links and setups independently of the saved library.
- **[Saved colors](https://sanketpatel32.github.io/ui-vault/colors/saved/)** keeps named palettes and gradients in your browser. Find one by name or hex color, reopen it in Color Lab, copy CSS or share its settings. Backups include saved colors. Names stay out of shared links and source images stay out of both.
- **Gradient editor** in [Color Lab](https://sanketpatel32.github.io/ui-vault/colors/) starts with the sampled colors. Adjust the direction, reorder up to six stops, sample text contrast and copy CSS or a link. Contrast checks sample 32 intervals per pair of stops. Check your final design at the text position. Export the background as PNG or SVG with a preset or custom size.
- **Color Lab** samples individual pixels and extracts up to six colors from a catalog preview or a local screenshot. Choose background and text colors, check WCAG text contrast, copy or download CSS and open the exact pair in a new playground tab. Readable pairs ranks swatches by contrast. Pick a target to preview text or background adjustments. When neither color can meet the target alone, try changing both. Undo fix restores the previous pair. Palette links include only the selected pair and extracted hex values. Local images stay in this tab.
- **[Project builder](https://sanketpatel32.github.io/ui-vault/builder)** lets you search standalone examples, preview, select and reorder them, then share the selection or download one project. Filter examples by category, library, current selection, bookmarks, shortlist or collection. The builder preserves the order of personal lists. Find selected examples by name or library. Select a name to move it to the first, last or any numbered position. Use **Add to project** in Quick view or on a component page to append the original example. The folder count opens the draft. Your draft saves automatically in this browser. A shared link opens separately so you can add only new examples to the draft. Save named projects as collections to include them in library backups. Use Build project from Saved, a collection or a shortlist to bring compatible entries along. Your notes stay local.
- In Explore, **[Project ZIP](https://sanketpatel32.github.io/ui-vault/?zip=1)** limits results to runnable examples. Combine it with a search, library, category or tag. Choose Build project to bring all matching examples into the builder.
- **Check package.json** in Project builder compares a local file or pasted JSON with the versions in each example. Filter by version match, manual review or missing packages. After a check, the Packages command includes only missing example dependencies. React and Tailwind are checked separately. Results stay in memory until you clear them or leave the builder. Shared links and ZIPs omit your file and check results.
- **Components ZIP** in Project builder → Packages gives you a single `ui-vault` folder to place inside your existing app’s `src` folder. Copy the matching imports or use the example in the included README. The ZIP leaves out the starter’s app shell, build settings and package.json.
- **Packages** shows the exact libraries and pinned versions for a project or split workspace. Expand a package to see which examples use it, copy one install command or download the same package.json as the starter ZIP.
- **Split workspace** in Project builder opens two selected examples at once. Choose either example, swap the panes, drag the divider or use the keyboard. The workspace ZIP includes the selected pair, size, orientation and the rest of the project list. It opens stacked on small screens. Copy pair link shares only the two visible examples and the split ratio. Open the link to try them without changing your current project. Compatible pairs in Compare libraries have this option too. Changes inside the demos stay local.
- **Download project ZIP** on a project-ready example, a compatible pair or a custom chart to get a runnable React and TypeScript project. Unzip the folder, run `npm install`, then `npm run dev`. For spinners, loaders and Amicro entrances, use ZIP inside the preview to keep your edits. Each Amicro project also includes standalone CSS. Projects with more than six examples include search and load examples in groups of six. A chart project contains the plotted data.
- **[Amicro loaders](https://sanketpatel32.github.io/ui-vault/source/amicro/?tag=loader)** include 132 MIT indicators with editable labels, scale, pause and standalone TSX. Copy TSX or use ZIP inside a preview to preserve changes. With reduced motion enabled the status text replaces the animation.
- **[Amicro transitions](https://sanketpatel32.github.io/ui-vault/source/amicro/?live=1)** let you tune duration and delay, replay the effect and export the exact timing as JSX or CSS. The CSS works without React and honors reduced motion.
- **[Skullet](https://sanketpatel32.github.io/ui-vault/component/skullet-skeleton/)** measures a file list to draw its loading placeholder. Try the empty state, trigger an error, retry and compare reveal styles.
- **[Loading Lab](https://sanketpatel32.github.io/ui-vault/loaders/)** compares immediate and delayed indicators on simulated requests. Browse a searchable grid of 239 spinners and loaders from Loading.dev, Generative Loaders and Amicro, tune the minimum visible time and share a link to the settings. Export `LoadingContent.tsx` for real requests or download a project ZIP that includes a simulated request.
- **[Gallery Studio](https://sanketpatel32.github.io/ui-vault/gallery/)** turns up to 12 local JPEG, PNG or WebP images into a React gallery. Reorder photos, add alt text and captions, and choose a frame. TSX embeds the images and ZIPs keep them in a folder. Exports use static copies up to 2,048 px. Use Drafts to save unfinished edits locally and reopen a draft or the original exported MyGallery.tsx (up to 64 MB). Drafts include embedded images. Unsaved edits clear when you leave.
- **Chart Studio** accepts pasted spreadsheet data and local CSV or TSV files with headers. Switch between eight Recharts examples and a searchable TanStack table. Open Colors to edit each series or donut slice by hex or apply a saved Color Lab palette or gradient in order. Slice colors follow positions after sorting or grouping. Drafts and chart templates keep these color settings. Group repeated labels by sum, average, minimum, maximum or count. Rank the chart by the first value, sort labels or limit the results. Donut charts combine overflow into Other. The table keeps the full sheet. Choose which table columns to include and how many rows to display per page. TSX and project exports include only the selected columns. Save a private JSON draft to keep the entire sheet, including hidden columns, and both sets of settings. Save a template to reuse only the current view’s title, styling and selected column names. Open a new sheet first, then apply the template by column name. Unsaved edits clear when you leave.
- **Open both in playground** from a comparison to run two live examples with shared dimensions, theme, direction and accent. Each demo stays independently interactive. Inspect and pin to compare elements, copy the link or open just one preview by its heading. Comparing devices or themes switches back to the first component.
- **Open on a phone** generates a QR code locally for a component, a playground setup, a split pair, a project or a shared list. Scan the link, save a PNG or copy the URL. Long projects and shortlists use the same compact links for copying and QR codes. Permanent catalog numbers preserve your order across library updates. Older links still open. For dense codes, try the full-size PNG. On localhost, choose GitHub Pages to point the code at the published site.
- **Playground setups** save named combinations of sizes, theme, accent, font size and direction in this browser. Apply a setup to another component or restore it from a library backup.
- **Inspect** in the playground lets you pick an element in any active preview without triggering it. Use the arrows to step through visible elements, move up to a parent and copy computed CSS. Measurements show the bounding box before preview zoom. CSS excludes fixed dimensions, text content and form values. Pin an element to compare it with another across devices, themes or components. Copy changes lists only the differing measurements. Pins stay in this playground session until unpinned or reset. Press Escape to interact with the demo again.
- **Layout tools** in the playground test root font sizes up to 200% and right-to-left direction. Run check measures the current document in each frame before zoom. Copy a report with a reproducible link, without form contents. Fixed-pixel text may not scale and internally clipped elements are outside this check.
- **Live view** lets you try four demos per results page. Each has its own interactive preview, replay, theme and source controls. Switch back to the grid or list to restore your previous availability filter.
- **Quick view** opens from a card thumbnail or the eye in list view. Use the left and right arrows to move through results or Escape to return to the grid. Component names still open full details.
- **Try a component** at phone width or full width, change its theme, replay animations
  and inspect, copy or download individual demo files. Highlight some code and choose **Lines**, or enter the first and last line numbers. Copy just those lines or link directly to the file and range. The link points to the current version of the file. Find in file matches lines case-insensitively. Enter and Shift+Enter jump between matches. On examples with a project ZIP, Demo code opens the standalone TSX with the original settings, package versions and a usage example. Amicro also offers plain CSS. Local preview files can include UI Vault imports.
  Each entry also links to the original documentation and includes a copyable install command.
- **[Currency formatter](https://sanketpatel32.github.io/ui-vault/component/numberflow-currency/)** previews six locales, six currencies and compact prices. Select React or Intl to copy the code. The [countdown timer](https://sanketpatel32.github.io/ui-vault/component/numberflow-timer/) includes five presets, pause, resume and reset. Both examples support project ZIPs.
- **[Streamdown](https://sanketpatel32.github.io/ui-vault/source/streamdown/)** lets you scrub a streaming message, try syntax highlighting, adjust a live equation, inspect diagrams and compare East Asian emphasis. Project ZIPs include the selected plugins and their Tailwind setup.
- **Generative Loaders** previews 39 effects. Try your own text, adjust playback speed and copy a working React component with the required CSS import. Eight older entries explain which variants are unavailable in version 0.1.1.
- **Its Hover** has 263 animated icons with adjustable size and color. Use Play on a touch screen, or copy or download a static SVG with attribution. Icon-only grids also offer direct SVG copying. Use Export icons on a filtered library, selection or collection to download the SVG files, sprite, usage guide and license in a ZIP. Demo code includes the upstream component and its types.
- **Spinner previews** let you adjust size, duration and color on all 68 loading.dev indicators and copy a React component with those settings.
- **Package manager** in the sidebar or an install snippet sets the command format for this browser. Choose Original, npm, pnpm, Yarn 2+ or Bun. This also applies to batch copies and Markdown.
- **Saved** keeps bookmarks in the browser. Compare two saved components side by side or
  copy distinct install commands for the current selection. Recently viewed keeps the last
  twelve components you opened.
- **Import list** in Collections turns install commands, component IDs, documentation links and UI Vault links into a project. Review matches by name, library or match type. Select or clear all filtered matches across pages while keeping the other choices intact. Shared packages leave their variants unchecked until you choose them.
- **Back up & restore** in Saved or Collections downloads bookmarks, pinned searches, playground setups, projects and notes, the current builder draft, shortlist and blind tests to a local JSON file. Draft and shortlist additions append in order. Current blind-test answers win conflicts. Review additions before importing. Conflicting collections are kept separately, and exact duplicates are skipped.
- **Collections** group components by project in this browser. Use the folder button to file a component in multiple collections, then compare, filter or copy commands within a project. Add project notes under Edit collection or write a note on any component card. Collection searches include those notes. Notes stay out of share links and appear in Markdown only if you opt in. Your bookmarks stay independent. Add a selection, starter kit, shared link or filtered bookmarks to an existing collection without duplicates. Organize sets the default order for browsing and exports. On phones, open Actions for organizing, comparison and export tools.
- **Share & export** creates a read-only link to the current results in Saved or a collection. Links contain only public component IDs. Large selections stay compact across refreshes and project edits. Paste a shared shortlist or project link into Import to recover the same component order. Save a copy in another browser or download a Markdown guide with docs, licenses, setup and install commands. Project notes are opt-in for Markdown and never travel in the link. Choose Install commands to review unique commands, skip packages you already have and copy or download a plain text list. This selection only affects the command export.
- **llms.txt for everything** — `/llms.txt`, `/llms-full.txt`, `/llms/sources/*`, `/llms/categories/*`
  are generated from the registry on every `npm run llms` (runs automatically before dev/build).

## Sources

[Base UI](https://base-ui.com/react/overview/quick-start) and [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/getting-started) each have 14 live examples with standalone React and Tailwind CSS files. The first 12 examples cover the same interactions in both libraries.

[Recharts](https://recharts.github.io/) has eight live chart examples with standalone TSX files.

[dnd kit](https://dndkit.com/legacy/presets/sortable/overview/) has three [sortable examples](https://sanketpatel32.github.io/ui-vault/source/dndkit/). Prioritize tasks, rearrange table columns or edit a CSS gradient with the legacy React packages.

[Sonner](https://sonner.emilkowal.ski/) has three [notification examples](https://sanketpatel32.github.io/ui-vault/source/sonner/). Compose a toast, undo an archive action or handle clipboard errors.

[React Dropzone](https://react-dropzone.js.org/) has three [local file examples](https://sanketpatel32.github.io/ui-vault/source/dropzone/). Validate attachments, build an image tag or inspect JSON without sending files to a server.

[Headless UI](https://headlessui.com/) adds 15 original examples using the [MIT package](https://github.com/tailwindlabs/headlessui/blob/main/LICENSE).

[TanStack Table](https://tanstack.com/table) adds five interactive tables with filtering, sorting, selection, column visibility and expandable details.

[Embla Carousel](https://www.embla-carousel.com/docs/v8/get-started/react) adds four keyboard-accessible examples for looping slides, thumbnail galleries, feature walkthroughs and testimonials. [React DayPicker](https://daypicker.dev/) adds four examples for appointments, hotel stays, multi-date scheduling and typed dates. [React Resizable Panels](https://github.com/bvaughn/react-resizable-panels/tree/4.12.3) adds a split view, collapsible sidebar and live note editor. These eight libraries, Skullet, loading.dev, the seven Amicro entrances and the working Generative Loaders examples are available in Project builder.

All vendorable (free code + install command): [React Bits](https://reactbits.dev) ·
[Motion Primitives](https://motion-primitives.com) ·
[FancyComponents](https://fancycomponents.dev) · [NumberFlow](https://number-flow.barvian.me) ·
[Watermelon UI](https://watermelon.sh) · [Aceternity UI](https://ui.aceternity.com) (free tier) ·
[shadcn/ui](https://ui.shadcn.com) · [Magic UI](https://magicui.design) ·
[Animata](https://animata.design) · [Animate UI](https://animate-ui.com) (MIT + Commons Clause) ·
[Launch UI](https://www.launchuicomponents.com) (free sections) ·
[Origin UI](https://coss.com/origin) (MIT legacy snapshot, 599 variants) ·
[COSS UI](https://coss.com/ui) · [Cult UI](https://cult-ui.com) (MIT set; Cult Pro excluded) · [Kibo UI](https://www.kibo-ui.com) ·
[Streamdown](https://streamdown.ai) (Apache-2.0) · [Generative Loaders](https://generativeloaders.com) ·
[UI SDK](https://ui-sdk.dev) (Apache-2.0, beta) · [wterm](https://wterm.dev) (Apache-2.0) ·
[Skullet](https://skullet.lochie.me) ·
[EasyUI](https://easyui.site) · [editorcn](https://www.rtecn.space) (Tiptap) ·
[loading.dev](https://loading.dev) · [Its Hover](https://itshover.com) (Apache-2.0) ·
[Amicro](https://amicro.vercel.app) ·
[Kokonut UI](https://kokonutui.com) (free set, 18 live demos and [standalone React projects](https://sanketpatel32.github.io/ui-vault/source/kokonutui/?zip=1) including booking, shopping and simulated AI workflows) ·
[Arc UI](https://uiarc.dev) (free set) ·
[snapcn](https://snapcn.dev) (free set, Remotion video) ·
[beUI](https://beui.dev) (free set) ·
[assistant-ui](https://www.assistant-ui.com) (AI chat) ·
[Remocn](https://remocn.dev) (Remotion video components) ·
[pdfcn](https://pdfcn.dev) (PDF components, Takumi/Forme) ·
[Bklit UI](https://bklit.com) (d3 + Motion charts)

Not carried as entries (paid/gated/gallery — see `AGENTS.md`): 21st.dev, shadcnStudio,
UI Layouts Pro, Cue, CollectUI, The Component Gallery; Launch UI Pro sections; Cult Pro.

## Tech

[Vite+](https://viteplus.dev) (`vp` unified toolchain) · React 19 · TypeScript · Tailwind CSS v4 ·
Motion · fuse.js · React Router v7. The catalog itself is TypeScript data in `src/data/` — see
`AGENTS.md` for the full operating guide and `PLAN.md` for the build plan.

## Commands

```bash
npm install          # first time
npm run dev          # dev server (regenerates llms.txt first)
npm run build        # typecheck + production build
npm run check        # format + lint + typecheck (vp check)
npm run llms         # regenerate llms.txt artifacts
npm run registry:check
```

## Hosting

GitHub Pages serves the site at `/ui-vault/`. The workflow runs `npm run build` and then
`npm run pages` to create directory indexes with titles, descriptions and available cover
images for public links. Browser-only collection IDs use the existing 404 fallback.
The production build groups shared icons and spinners to cut requests. If a module fails
to download, reloading fetches fresh HTML and keeps the current route and filters.

For a root-hosted copy, use `npm run build -- --base=/` and serve `dist/` with a fallback
to `index.html` for client routes. The included `vercel.json` sets this up for Vercel.
Saved items belong to the current origin. Export a backup before moving to another domain.
