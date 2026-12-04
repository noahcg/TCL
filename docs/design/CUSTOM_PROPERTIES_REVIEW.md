# CSS custom properties article review

## Scope and visual evidence

The original local article used the long slug produced by paste import. The replacement uses `/articles/css-custom-properties/`, retains the original publication date, and keeps its Editorial Studio identity. The old source, cover, and Studio state snapshot are backed up under `.tcl-admin/backups/`. The review covers the article route, its entry in the article archive, the eleven inline figures, and the eligible homepage inheritance specimen. The article is linked from the Cascade and Typography and Color topic paths. It uses the article and Flexbox specimens in the [design baseline](DESIGN_BASELINE.md#visual-references) and the reading, code, and Lab patterns in the [component inventory](COMPONENT_INVENTORY.md).

The article uses TCL’s forest surround, cream paper, four-bar masthead, Newsreader and DM Sans, existing hero cover treatment, reading guide, and source disclosure. It preserves DD-01–04, DD-07–08, and DD-11–12. The diagrams are part of each working example. The inheritance tree, themed interface, record list, vinyl sheets, swatches, and dependency diagram share controls and code without using a single repeated composition. No approval of a protected change was required.

Rendered desktop hero and 320px, 768px and 1360px playground captures are produced by the article browser test in `artifacts/test-results/`. Inspecting the captures confirmed a stacked card and controls at the smallest width, columns where the container permits them, working visual hierarchy at each width, and the established stage and reading surfaces.

## Cover and supporting graphics

The 1200 × 630 JPEG is used for the cover and social art. It was produced with the built-in ImageGen tool and processed by the existing article media pipeline. Prompt used:

> Stylized concept. Original editorial hero illustration for The Cascade Lounge, an independent CSS publication. Extra-wide landscape 1.91:1 crop-safe. Premium mid-century modern graphic design, subtle 1960s jazz record sleeve influence, restrained screen-print grain. On deep espresso, one large terracotta circular node sends thin muted-gold paths down into smaller cream, orange, and muted-gold circular nodes and modular rectangular interface-like shapes. A clear visual hierarchy shows inheritance and one alternate branch shows a local override. Sophisticated geometric composition with crisp shapes, moderately dark edges, understated tactility. Keep important motifs within middle 80% of frame. Warm cream, espresso, terracotta, muted gold. No text, letters, numbers, watermarks, logos or cartoons. Render a flat edge-to-edge artwork.

The article media catalog supplies intrinsic dimensions and alt text. Supporting diagrams use CSS and HTML. Decorative card art is hidden from the accessibility tree, while progress reports the target percentage as visible text and in its accessible name.

## Functional and accessibility checks

- Chromium and mobile WebKit exercise all eleven examples, covering the documented presets, editable values, individual and global resets, native validation, native and scripted disclosures, explicit selection, clipboard invocation and payload, pointer resizing, and keyboard slider activation. The responsive card reads the result of the actual CSS container query.
- No-script coverage checks the static preview and matching source. The non-scripted article and its internal links remain readable. The color and container examples retain fallback styles, and registered animations degrade to immediate updates in older browsers.
- Checked reduced-motion behavior, forced-colors rendering where the browser supports it, brightly and darkly themed previews, the figure at 200% text size, and page overflow at 320px, 768px, and 1360px. Tests check the route, archive link, loaded raster cover and failing local requests. Figure-scoped axe checks use WCAG 2.2 AA and preceding A/AA rule sets in Chromium and WebKit. Native controls provide accessible labels and min-size settings. Status changes are reported in text. Continuous readouts avoid a live announcement on every slider movement.
- Palette readouts use the rendered sRGB pairs and WCAG relative luminance. Theme foreground roles are paired with their backgrounds. In the two freeform color experiments, readers can intentionally choose poor contrast, so the controls and inspection text stay on stable paper outside the custom-colored specimen. The route reuses tested article chrome and keeps source text and the copy action in the established code panel.
- MDN and W3C references in the article cover computed-value behavior, registration, color mixing, container queries, and contrast. The article avoids browser version claims and describes progressive fallbacks. The tests compare a typed intermediate value with an unregistered jump, computed colors and declarations, and source output with the applied settings.
- Applicable [TCL catalog](ANTI_AI_SLOP_STANDARD.md) entries include 18, 42, 88, and 90–100. The feature reuses the marker, highlighting and clipboard pipeline, with its own route-loaded stylesheet and control behavior. Registered property names use a TCL prefix. No general theme or site styling changes are required.

Browser emulation and automated accessibility checks cover the local publication. Physical touch hardware, manual assistive-technology sessions, and an external production deployment are outside this review.

`npm run verify:all` passed 64 unit tests, 254 browser tests, the production build, and the SEO checks. A separate loopback smoke test confirmed the article appears once in the real Studio workspace and its new URL returns 200. An isolated production export confirmed the canonical URL and social image metadata.

## Implementation inventory

- Created the [article record](../../content/authored/article-css-custom-properties.json), [cover JPEG](../../src/assets/articles/css-custom-properties-c3dd0585c19c825e.jpg), [figure renderer](../../src/build/layout-demos/custom-properties.mjs), [figure styles](../../src/assets/custom-properties.css), [interactions](../../src/assets/custom-properties.js), and [browser tests](../../tests/browser/custom-properties.spec.mjs).
- Updated the [article image catalog](../../content/media/article-images.json), [SEO metadata](../../content/seo/metadata.json), [topic paths](../../content/seo/topics.json), [homepage copy](../../content/homepage-feature.json), and [homepage proposals](../../content/homepage-demo-proposals.json).
- Extended the existing [page](../../src/build/pages.mjs), [SEO](../../src/build/seo.mjs), [marker registry](../../src/build/layout-demos/registry.mjs), and [Lab renderer](../../src/build/layout-demos/index.mjs) to serve the article and its figures. Added the [homepage inheritance specimen](../../src/build/article-demos.mjs) and [its browser check](../../tests/browser/article-demos.spec.mjs).
- Reused the same configurable button across the button example, the two theme scopes, the palette, the token diagram, and the final playground. The responsive card, typed progress gauge, preset controls, and code disclosures also share their implementations.

## Flexbox visual alignment review

The initial figures used the Lab wrapper with article-specific styling for their stages, form layouts and source panels. Desktop, tablet, and phone captures in `artifacts/custom-properties-ui/before/` show the result. The revision applies the Flexbox Lab stage, window, controls, select frame, preset group, reset treatment, measured values, and inset source disclosure to all eleven figures. The density and width examples arrange the slider, presets, and reset together using the compact Lab layout. Preview regions use Lab paper, tint, rules, and contrast roles, with semantic theme tokens in the theming exercises. This applies DD-01, DD-02, DD-08, DD-11, and DD-12 and addresses catalog entries 18, 42, 91, 93, 95–99.

The browser comparison checks computed window, control, and source styles against the Flexbox navigation figure in light and dark modes. The gallery in `artifacts/custom-properties-ui/parity/` records the paired Chromium figures. The desktop, tablet, and phone revisions are in `artifacts/custom-properties-ui/after/`. Control labels measure 5.99:1 in light mode and 10.92:1 in dark mode. Control edges against paper measure 4.37:1 and 4.17:1, and focus against paper measures 7.47:1 and 7.85:1. Compared controls use the shared 40px minimum block size at the default root size.

Browser coverage exercises 320px reflow, keyboard input, copy, resets, reduced motion, forced colors, the 200% text-size check, and the unenhanced preview. The reviewed captures show the active preset through an underline as well as its fill. Manual screen readers and physical devices are outside this review.

The refinement run passed 64 unit tests, the build and SEO checks, and 255 browser tests including both light and dark comparisons. The homepage clipboard-unavailable test timed out once in mobile WebKit and passed three isolated reruns.

## Five-page guide review

The single-page article placed all eleven figures in one reading flow. The shared Flexbox guide bar now links to five pages. Fundamentals stays at the original URL. Themes & Layout groups contextual theming, density, and container sizing. States & Motion covers the native state and typed value examples. Color & Tokens groups palettes, dependencies, and pitfalls. Playground contains the final demo and conclusion.

The guide follows DD-01, DD-02, DD-04, DD-08, DD-11, and DD-12. It uses the existing guide navigation, breadcrumbs, current-page underline, mobile overflow hint, and Lab source and controls. Explicit heading IDs retain prior fragment links through the guide's legacy links. The shared navigation schedules scroll-hint size updates outside resize observer delivery, which avoids a WebKit warning when the hint affects the bar's height.

The browser checks exercise all five tabs, current-page state, browser history, legacy fragments with and without script, and the eleven demos on their assigned routes. The inspected tab bar captures at 320, 768, and 1360 CSS pixels are in `artifacts/custom-properties-ui/tabs/`. The tests check reflow and axe rules. All five chapters returned 200 with the correct active tab and noindex in the private Studio preview. An isolated production export confirmed distinct descriptions, self-canonical chapter URLs, search and sitemap inclusion, and a single parent guide in the feed.

The build, SEO checks, and 64 unit tests passed. The full browser run passed 254 checks. The featured article's heading-link test assumed every page had a reading outline. After updating the test to use the direct heading link on short chapters, both heading-link checks and both chapter checks passed in the targeted rerun.

## Chapter header and reading rail review

The reported baseline shows the Fundamentals cover and balanced title grid alongside the compact Color & Tokens lead. Short chapters also fell below the usual three-heading threshold for the reading rail. The guide now uses the article hero and breadcrumb spacing across all five tabs, with the guide's existing cover and each chapter's own title, summary, and estimated reading time. Each chapter has a sticky desktop reading rail and the native mobile disclosure. This applies DD-01, DD-02, DD-04, DD-08, and DD-12 and addresses catalog entries 24, 26, 91, and 95–98.

The reviewed Chromium captures are in `artifacts/custom-properties-ui/chapter-layout/`. Desktop computed spacing matched Fundamentals for all chapter headers. The browser checks cover desktop rail placement, narrow and intermediate reflow, keyboard activation of the mobile disclosure and heading links, chapter-specific share URLs, and the existing Lab interaction and accessibility checks. Physical devices and manual screen readers are outside this review.

The build, SEO checks, 64 unit tests, and 42 targeted browser checks passed. A loopback Studio check confirmed that all five private preview routes display the reading rail and serve the correct cover.

## Theme inheritance refinement

The Themes & Layout example previously showed two full mock interfaces, with the nested theme already overridden and the controls below both previews. The revised figure puts the native selects above two compact previews inside the visible parent scope. The nested preview starts by inheriting the parent theme. Choosing a local theme makes the override visible in the preview and its status text. Choosing **Inherit from parent** again removes the local declaration from the copied CSS. The surrounding article directs the reader through this comparison. The Lab frame and source disclosure follow DD-01, DD-08, DD-11 and DD-12 and catalog entries 18, 88, 91–99.

Before and after Chromium captures and the mobile WebKit capture show the compact comparison, which stacks on narrow screens. Both engines verified keyboard focus and reflow at 320, 390, 768 and 1360 CSS pixels, including 200% text size at 320 pixels. The lowest measured text contrast across the four preview palettes was 7.28:1. Chromium verified the forced-colors swatch boundary, and the figure adds no motion. The 14 targeted browser checks covered inheritance, local override, returning to inheritance, reset, current CSS, the static no-script state, and the guide’s scoped axe audit. Physical-device and manual screen-reader checks were outside scope.
