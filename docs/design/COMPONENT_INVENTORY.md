# The Cascade Lounge component inventory

Source and rendered baseline for `f8130cc`. Class names identify current implementations. The [baseline](DESIGN_BASELINE.md) lists capture conditions and links to the PNGs. The [preservation record](DESIGN_PRESERVATION.md) records which patterns carry the identity and which variations need review.

## Shared publication components

The build templates live in [pages.mjs](../../src/build/pages.mjs), base styles in [site.css](../../src/assets/site.css), and shared enhancements in [site.js](../../src/assets/site.js).

| Component | Markup and styling hooks | States and use |
| --- | --- | --- |
| Masthead and wordmark | `masthead()`, `loungeBrand()`, `.masthead-inner`, `.lounge-brand` | Shared public header. Home link carries an accessible name independent of the decorative bars, lettering and star. Main nav marks collection landing pages and detail locations. Hover uses gold and underline; the responsive grid changes row count. |
| Masthead search | `.masthead-search` and `icon('search')` | Labeled, required input in a named GET form. Dark translucent pill with visible focus treatment and a native search field. Search results restore the query in both inputs. |
| Footer | `footer()`, `.footer-inner`, `.footer-tagline` | Reduced-size wordmark, italic tagline and independently labeled navigation. Includes Search and CSS Topics. Grid yields to a stacked arrangement on small screens. |
| Stage, lead and paper | `.page-art`, `.interior-lead`, `.article-lead`, `.page-lead`, `.interior-paper` | Used by collection, detail, topic and utility pages. Dark art crops, gradients and cream text precede paper. Lead types adapt title sizing, copy and detail metadata. Forced colors and print have dedicated rules. |
| Actions and icons | `.button`, `.text-link`, `.link-icon`, `icon()` | Solid orange actions and underlined text links share hover and focus treatments. Adjacent decorative stroke icons inherit text color. An icon-only control uses an accessible name on its parent. |
| Reading content | `.prose`, `.credit`, `.table-scroll`, `.callout`, `.note`, `.editorial-correction` | Serif body and subheads, rules for asides and source credit, monospaced inline code and keyboard-focusable table overflow. Imported HTML and authored articles enter the shared template. |
| Source blocks | `codeControls()`, `.code-block`, `.copy`, `.copy-feedback`, [highlight.mjs](../../src/build/highlight.mjs) | Build-time highlighting for supported languages. Scrollable source; original text is copied. Clipboard support reveals a control and success or manual-copy feedback. Quick Wins and homepage feature have specialized toolbars. |
| Topic links and related reading | `topicNavigation()`, `relatedReading()`, `.topic-navigation`, `.related-reading` | Repeated topic rail on Home, Articles and topic guides, with container-dependent geometry. Content-aware related suggestions and links appear below detail prose. |
| Editorial result rows | `.editorial-line`, `.line-meta`, `.result-group` | Ruled, title-led rows with metadata. Mobile stacks title and metadata. Search renders grouped TCL and MDN CSS entries with labels, and reference syntax where available. |
| Status and recovery | `.status`, `[hidden]`, `.visually-hidden`, `.skip` | Native validation, visible empty states, contextual copy messages and result counts. Skip link appears on keyboard focus. ARIA labels name icon controls and live regions announce dynamic changes. |

## Route components

| Surface | Components and source | States and responsive behavior |
| --- | --- | --- |
| Home welcome | `home()`, `.home-intro`, `.home-actions`, `.home-scroll-cue`, [home-background/](../../src/assets/home-background/) | Italic welcome title, two reading actions and desktop downward link. Optional WebGL overlay tracks the photograph; static image supports reduced motion and rendering failure. Narrow viewports stack actions as space requires. |
| Homepage teaching feature | `.css-in-action`, [css-in-action.mjs](../../src/build/css-in-action.mjs), [css-in-action.css](../../src/assets/css-in-action.css), [css-in-action.js](../../src/assets/css-in-action.js), [article-demos.mjs](../../src/build/article-demos.mjs) | Rotating topic, source and related article. Container-query example has a native width slider and measured readout, side-by-side and stacked compositions, and a stacked fallback. Other rotation entries have topic-specific interactions, such as scrolling, replay or options. Copy uses live feedback. |
| Article archive | `articlesPage()`, `.archive-feature`, `.archive-row`, `.archive-arrow` | Featured thumbnail and text share the first row. Ruled entries use concise metadata and title links. At narrow widths the feature stacks, arrows can disappear, and titles show underlines. |
| Article hero and actions | `articleHero()`, `articleActions()`, `.article-breadcrumbs`, `.article-cover`, `.article-actions` | Cover and title composition, breadcrumb, author/date/read time where available, bookmark, share and a native more disclosure. Bookmark uses browser-local state and fill plus pressed state; share falls back to clipboard or a selectable URL. More includes print and closes with Escape. |
| Reading guide | `outline()`, `.contents`, `.contents-progress` | Articles normally show the guide with more than two named entries. Visual guides using the article chapter layout show it on each chapter with headings. Native fragment navigation and a return link. On desktop the guide stays sticky and highlights the current section. On narrower screens it starts collapsed with scripting. |
| Quick Wins workbench | `quickPage()`, `quickPreview()`, `.quick-controls`, `.quick-card`, [quick-wins.css](../../src/assets/quick-wins.css) | Native counted topic radios and keyword search combine via URL parameters. Cards include property token, metadata, source, preview where curated, optional “Good to know” disclosure, and a detail link. Three, two, then one column. Empty state clears filters and restores query focus. |
| Quick Wins previews | `.quick-visual`, `.qp-snap`, `.qp-scroll`, `.qp-has`, other `.qp-*` selectors | Interactive snap/scroll regions, image-inclusion checkbox, focus field, and static diagrams of viewport, heading balance, gutter, edge trim, and fluid sizing. Illustrative previews are hidden from the accessibility tree where their meaning is supplied by surrounding text. |
| Quick Win detail | `quickHero()`, `quickShowcase()`, `.quick-hero-meta`, `.showcase-code` | Clock and difficulty treatment above prose. Scroll Snap has a two-column idea/code showcase that stacks on phones. Code copy is the large icon variant. |
| Resources directory | `resourcesPage()`, `resourceItem()`, `.reading-room`, `.resource-record`, [resources.css](../../src/assets/resources.css), [resources.js](../../src/assets/resources.js) | Category anchors and current-shelf marker, directory search, result count, status and empty state. Shortlist toggles and item save buttons use pressed states and browser-local storage. Search and saved-only state can be represented in the URL. Category anchors and resource links work without JavaScript. |
| Resource detail | `detail()`, `.back-link`, `.article-layout`, `.prose` | Simpler single reading column with back link, imported resource body and outbound action. |
| Topic index and guide | `topicsPage()`, `topicPage()`, `.topic-grid`, `.topic-breadcrumbs`, `.topic-reading-list` | Linked index cards; guides add breadcrumb, editorial starting points, and grouped article and Quick Win suggestions. Multi-column layouts reduce on small screens. |
| Search and missing page | `searchPage()`, `notFound()`, `.search-layout` | Query field, status, TCL and CSS reference groups, loading/empty/failure paths, and noscript browse links. Unknown routes retain the shared frame and offer a recovery link to Articles. |

## Local Editorial Studio

[Studio markup](../../src/admin/index.html) · [Studio styles](../../src/admin/studio.css) · [Studio interactions](../../src/admin/studio.js) · [Electron host](../../desktop/main.cjs)

| Component | Existing behavior |
| --- | --- |
| Top bar and workspace introduction | Compact bar mark, editorial title/deck, privacy label and local-site link. “Your editor’s desk” date accent hides as space narrows. |
| A Closer Look manager | Dark illustrated hero with a compact feature switcher, overview, rotation details, scheduling, copy form and article demo browser. Pressed buttons identify the active section. Form changes and save operations report status. |
| Research desk | Native source checkboxes, focus notes and date-range select, scan action, and disclosure for usage details. Connection and job feedback cover setup and work in progress. |
| Idea board and history | Discoveries, Drafts, Published, and Set aside views with counts and a type filter. Cards expose source links and relevant actions. History uses disclosure and groups coverage. The board has empty and busy states. |
| Draft editor and live review | Named native modal dialogs with forms, close controls, status feedback and review-dependent actions. Draft review and production submission are distinct steps. |
| Desktop wrapper | The desktop app provides native window/menu lifecycle and local project/server orchestration, then hosts the Studio UI. Baseline captures show the rendered web workspace. |

## Flexbox Layout Lab

[Build templates](../../src/build/layout-demos/index.mjs) · [Lab styles](../../src/layout-lab/lab.css) · [Lab interactions](../../src/layout-lab/lab.js) · [Flexbox examples](../../src/build/layout-demos/flexbox.mjs)

The [Custom Properties figures](../../src/build/layout-demos/custom-properties.mjs) share the Lab stage, controls, measured readout, and source disclosure. The Grid figures and reference reuse the [Lab select frame](../../src/assets/lab-select.js) for native selects with an inset chevron and the system indicator in forced colors. Use this frame for new Layout Lab selects, including options generated in the browser. The [source templates](../../src/build/layout-demos/chrome.mjs) serve all three figure families.

| Component | Existing behavior |
| --- | --- |
| Pattern index | Thumbnail grid of named variants linking to article sections. Demos and index use local light/dark tokens and system forced colors. |
| Figure and sample window | Framed CSS specimen with declarative Shadow DOM, figure caption and a responsive sizing stage. CSS markup supplies the default example before enhancement. |
| Lab controls | Depending on the figure, range, size presets, property selects, writing direction, reset and measured width. Controls wrap inside the available space and change the active sample. |
| Anatomy and source disclosures | Native expandable Anatomy, HTML and CSS panels. Example updates can synchronize the controls and the active source. Anatomy uses distinct line treatments to annotate regions. Print hides interactive size controls. |
