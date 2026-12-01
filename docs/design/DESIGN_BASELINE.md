# The Cascade Lounge design baseline

Audited December 1, 2026 against commit `f8130cc` on `article-flex-box-guide`. The baseline covers the public static publication, the local Editorial Studio, and the Flexbox guide’s draft preview where the Layout Lab lives in this checkout. It records source behavior and a representative set of rendered states. See the [preservation audit](DESIGN_PRESERVATION.md) and [component inventory](COMPONENT_INVENTORY.md).

## Visual identity

TCL reads like an independent CSS journal set in a warmly lit lounge. Forest green and cream establish the room and the reading surface. Burnt orange, amber, olive, and brass provide warmth and emphasis. The homepage pairs an atmospheric photograph with the oversized “The Cascade *Lounge*” title, an orange italic accent, and “where styles flow and ideas spill.” The same voice carries through “A Closer Look,” the Quick Wins workbench, the resource shelves, and the Studio’s “idea board.” The tone is welcoming, literate, practical, and curious.

The public signature is the four uneven gradient bars, italic stacked wordmark, eight-point gold star, and ruled “DESIGN · COLOR · LAYOUT” caption. A compact reprise in the footer pairs with “Styles flow. Ideas spill.” Most interior pages use an illustrated dark surround, cream hero text, and a broad, rounded paper sheet. In the reading areas, rules and typography carry the hierarchy. The illustrated environment, type, and paper silhouette are recognizable even as the content geometry changes by route.

### Color and typography

| Role | Current values in the public site |
| --- | --- |
| Warm text and logo accents | `--home-cream: #f5e5c7`, `--home-gold: #ef8f1d`, `--amber: #efb185`, `--white: #fff9eb` |
| Dark surfaces | `--forest: #152518`, `--pine: #20372b`, `--night: #192820`, interior stage `#0d2015`, homepage base `#111a14` |
| Reading surface and copy | `--paper: #faecda`, `--soft: #f7e9d7`, `--ink: #151c15`, `--muted: #4c5445`, `--rule: #dfc9ad` |
| Actions and focus | `--orange: #a3440c`; global focus `#9a391e`, contextual amber/cream on dark surfaces, system Highlight in forced colors |
| Syntax highlighting | Cream base, gold selectors/tags, seafoam properties, peach keywords, lavender values, yellow-green names and muted italic comments |
| Local variations | Quick Wins uses rust, olive, and teal accent/tint pairs; Studio uses paper `#faf4e8`, card `#fffcf5`, forest `#203b2d`, rust `#a84920`. Lab’s OS-driven dark palette includes local paper `#203329`, ink `#fbefdb`, and accent `#f4bb87`. |

Newsreader Variable, including a separate italic face, carries display type, the wordmark, and article prose. DM Sans Variable carries navigation, controls, decks, labels, metadata, and default text. System monospace carries source and technical readouts. All three local font files are copied at build time with `font-display: swap`. The base UI starts at `1rem/1.6`. Display headings use close tracking and approximately unit line height. The homepage title uses `clamp(3.5rem, 5.74vw, 6rem)` at base and its own narrow-screen scale. The three main collection leads cap at `4.25rem`; the topic lead uses the shared `4.5rem` cap; article prose is approximately `1.2–1.375rem/1.58` with serif subheads. Spaced uppercase kickers contrast with sentence-case titles, and italic type emphasizes the brand voice.

### Space, shape, and surfaces

- Fluid gutters, gaps, and type mix `clamp()`, `rem`, `vw`, percentages, and character measures. The shared shell caps at `87rem` with `clamp(1.1rem, 5.4vw, 5rem)` inline padding. The interior caps the upper frame at `100rem` and paper at `104rem`; the latter uses an inset of `clamp(20px, 4.75vw, 72px)` and a typical radius of `clamp(2rem, 5.2vw, 5rem)`. Collection top padding is `clamp(1.5rem, 3.1vw, 3rem)`. Article prose can reach `54rem`.
- One-pixel warm rules separate rows, sections and callouts. The paper sheet is flat. Masthead search and home buttons are pills. Article actions are circular, and covers have rounded corners and a thin cream frame. Basic inputs start at `.15rem`; the utility search input uses `.75rem`. Standard code blocks resolve to `.9rem`, Quick Wins cards use `.25rem` code corners, and larger demo, showcase, and image surfaces use more generous rounding.
- Depth comes primarily from photographic shading, masked interior stage art, and the dark-to-paper transition. Local shadow accents include the article overflow menu, homepage teaching card and source panel, and the inset edge of the secondary home action.

## Composition and navigation

| Surface | Composition and navigation |
| --- | --- |
| Shared public frame | Home-linked wordmark, three primary collection links and native GET search. Current page/section uses an underline. The footer repeats the mark and adds Search and CSS Topics. Native fragments and scoped landmark labels support in-page navigation. |
| Home | A full-bleed lounge scene, left-aligned welcome, paired reading actions, and a desktop downward cue. “A Closer Look” follows with a rotating CSS example, its source and article link, then topic navigation. The demo is part of the publication’s editorial rhythm. |
| Articles | Illustrated lead, one featured image/text pairing, then ruled title-led archive rows with metadata and directional arrows. Detail pages combine breadcrumb, cover, deck, metadata and utility actions over the dark stage, then paper with prose and, where there are enough headings, a reading guide. Related guides and topic links follow the article. |
| Quick Wins | Short hero, paper workbench with counted topic filters and keyword search, followed by a compact grid of practice examples. A detail uses a quick-reading hero and prose/code. Scroll Snap adds a dedicated idea-and-code showcase. |
| Resources | A shelf navigator and optional shortlist sit beside grouped directory entries, counts and keyword search. Entries link to detail or external reference. Resource details use the simpler back-link and reading template. |
| Topics, Search, 404 | Topic index and guide pages use the illustrated collection frame with topic cards, breadcrumb, and grouped learning paths. Search and 404 use the utility lead and paper frame. Search groups local results and MDN CSS reference results. |
| Editorial Studio | A local workspace with a compact four-bar brand, an introductory editorial header, “A Closer Look” management, and a research desk beside the idea board. Controls cover rotation, article demo proposals, copy editing, and editorial workflow. |
| Flexbox draft | Existing article frame with a visual example index and inline Layout Lab figures. Each lab combines a sample, natural or controlled sizing, a caption, and optional source or anatomy disclosures. |

## Imagery, icons, and motion

- Public stage art lives in `src/assets/tcl-*-hero.webp` plus `tcl-homepage-background.webp`. CSS background placement, gradients, and masks keep art subordinate to text. Individual article covers and social images are managed through the media catalog. A cover can also appear as the archive feature. Meaningful editorial images receive descriptive alt text and explicit dimensions. Decorative background layers are outside the accessible reading order.
- Public UI uses inline 24 × 24 SVG line icons with rounded strokes and `currentColor` through `icon()`, with local marks for the wordmark, down cue, and some demos. Shared symbols include search, directional arrows, clock, difficulty, bookmark, share, more, and copy. Resource shelves use book, tool, layers, and people. Many teaching graphics are CSS/HTML, including scroll panels, viewport silhouettes, and typography diagrams.
- The home WebGL enhancement animates local parts of the original artwork, including steam and plant motion. It fades in over 1.2 seconds, targets 30 fps, and suspends drawing while offscreen or hidden. Reduced motion, forced colors, or WebGL failure use the static artwork or system-color presentation. The homepage’s scroll cue has smooth navigation under a no-preference motion query. Quick Wins demonstrates smooth scrolling and scroll snap inside its samples. Open/checked/pressed states are generally expressed through borders, underlines, fills, or disclosure icons. The imported transition example demonstrates an opacity and discrete display transition. The rotating feature catalog also includes a native view transition, intrinsic sizing, and staggered notes with feature checks or reduced-motion handling where applicable. Studio’s busy spinner honors reduced motion.

## Reflow and accessibility

- Desktop mastheads place logo, navigation and search inline where space permits. Public CSS revises the grid and logo around `92rem`, `75rem`, `58rem`, and `45rem`, ending in a stacked masthead with wrapped navigation. Under 768px the paper takes the viewport width while keeping rounded corners. Art crops and shades independently. Wordmark text can wrap on narrow screens.
- The article reading guide is sticky from `64rem` and becomes an inline, initially collapsed disclosure below that threshold when enhanced. The article hero cover and Quick Win showcase stack on narrow widths. Quick Wins goes from three columns to two at `75rem` and one at `45rem`; the Resources rail moves above content at `46rem` and shelf links can stack at `24rem`. Topic navigation and the homepage demo also respond to their own container widths. The Studio research and board columns stack at 720px.
- Shared markup includes a skip link, a focusable main target, landmarks, named searches, labeled native inputs, heading structure, current-location indicators, and decorative SVGs hidden from assistive technology. Status regions announce search/filter changes and copy results. Interactive components use native buttons, radio inputs, details/summary, range controls, and Studio dialogs where appropriate. Many primary controls specify 44px minimum targets; size varies for compact actions.
- Code and table overflow remain inside scroll regions. Reading content and fragment links render without JavaScript. Search provides a scripted index plus a noscript browsing path. Filters and local save/clipboard/share controls progressively reveal where available, with error or manual copy paths where implemented. Forced-colors rules restore system-color outlines and boundaries. Print rules simplify article, Quick Wins, Resources, and Lab presentation.
- The public shell and Studio declare a light color scheme. Dark surfaces within that design are present in the default composition. Layout Lab panels and their index have an OS-driven dark scheme. Forced colors, reduced motion, and print are separately defined rendering modes. Existing browser specs cover examples such as narrow reflow, text enlargement, keyboard interaction, reduced motion, fallback behavior, and selected axe checks. The baseline’s captures and source review are narrower than a complete accessibility evaluation.

## Implementation map

The public app is built from `src/build/pages.mjs` and authored/imported content. Plain CSS and custom properties drive presentation, with ordered shared and route-specific overrides. `src/assets/site.css` carries the shell, prose, component foundations, page variants, and utility rules. Homepage background and “A Closer Look,” Quick Wins, and Resources load dedicated styles. The build emits `article-demos.css` from `src/build/article-demos.mjs` and demo-window styles from the Layout Lab registry when needed. Shared behaviors live in `site.js`; homepage, Resources, and Lab use local enhancement modules. Lab uses declarative Shadow DOM for isolated samples and authored CSS/HTML examples. The private Studio has separate markup, CSS and JS under `src/admin/`. Desktop Electron hosts the Studio UI and adds native window/menu behavior. [Architecture](../architecture.md) · [Studio](../editorial-studio.md) · [Layout demos](../article-layout-demos.md)

## Visual references

The [baseline folder](baseline/) contains 24 PNGs from the local build. Chromium 147 used desktop (1440 × 1000), tablet (820 × 1180) and narrow phone (390 × 844) viewports. The three marked WebKit 26.4 captures use iPhone 13 emulation at 390 × 844. All are saved at 1×. Unless indicated, the capture shows the first viewport with OS light settings. Full-page images extend the same viewport width. The current homepage feature is **Scroll state** from the repository’s rotation settings.

| Surface | Captured views |
| --- | --- |
| Home | [Desktop, full page with the WebGL layer active](baseline/home-desktop.png) · [Tablet, full page, reduced motion](baseline/home-tablet.png) · [Mobile WebKit, full page, reduced motion](baseline/home-mobile.png) |
| Article archive | [Desktop lead and featured entry](baseline/articles-desktop.png) |
| Container Query Units article | [Desktop hero](baseline/article-desktop.png) · [Desktop reading area and rail](baseline/article-reading-desktop.png) · [Tablet reading area and disclosure](baseline/article-tablet.png) · [Mobile WebKit hero](baseline/article-mobile.png) · [Desktop forced colors](baseline/article-forced-colors.png) |
| Quick Wins | [Desktop workbench entrance](baseline/quick-wins-desktop.png) · [Tablet workbench, scrolled](baseline/quick-wins-tablet.png) · [Mobile Scroll Snap detail, scrolled to showcase](baseline/quick-win-mobile.png) |
| Resources | [Desktop directory, full page](baseline/resources-desktop.png) · [Mobile WebKit directory, scrolled](baseline/resources-mobile.png) · [Mobile MDN detail](baseline/resource-detail-mobile.png) |
| CSS Topics | [Desktop topic index](baseline/topics-desktop.png) · [Mobile Responsive Layout guide](baseline/topic-guide-mobile.png) |
| Utilities | [Desktop search for “subgrid”](baseline/search-desktop.png) · [Mobile unknown route, HTTP 404](baseline/not-found-mobile.png) |
| Editorial Studio | [Desktop full workspace](baseline/studio-desktop.png) · [Mobile-width full workspace](baseline/studio-mobile.png) |
| Flexbox draft preview | [Navigation figure, desktop light](baseline/flexbox-lab-light.png) · [Navigation figure, desktop dark](baseline/flexbox-lab-dark.png) · [Navigation figure, mobile width](baseline/flexbox-lab-mobile.png) |

The capture used a temporary build and the repository’s normal loopback server. The Studio ran with empty temporary workflow state, the checked-in rotation settings, and research disabled, so its captures show initial workspace states. Existing Studio data, credentials, and external destinations were outside the capture. The normal sandbox prevented loopback binding and headless Chromium startup. Both worked after the existing local tools were run with narrowly scoped approval.

Native Electron window chrome, populated or destructive Studio workflows, device hardware, Firefox, print, alternate rotations, and a matrix of hover, focus, error, and filter states have no screenshots in this sample. Motion timing and assistive technology behavior call for live review. The screenshot checks confirmed expected route responses, loaded images, and viewport-width fit on the captured pages. Browser console monitoring recorded no uncaught page errors or failed subresource responses in those captures.
