# Interactive layout articles

## Review the Flexbox draft

Use Node 22 and run `npm run admin`. In Studio, use **Drafts → Preview draft** while the guide is a draft. Its private route is `/admin/draft-preview/articles/flexbox-real-world-layouts/`. After adding it to the local site, use **Published → View local preview** to open the guide. An already-running desktop Studio loads server changes when restarted.

The source of record is `content/authored/article-flexbox-real-world-layouts.json`. Edit its Markdown body, guide sections and metadata there. The draft-page handler reads the saved record on each request. Open all nineteen views through the same Studio draft card using the guide navigation. Restart Studio after changing first-party renderers and rebuild after changing shared site assets. Studio-managed drafts also have an inline formatting preview that labels registered demos.

The full-page preview uses the article shell, heading navigation, highlighter and code-copy controls used for publication. It has a draft label, no-store caching and a noindex directive. Current cataloged artwork appears in the hero and is served from the private draft route. The public build filters by publication status before generating routes, search, feeds and sitemaps. A site containing only ordinary published articles also omits the layout-demo assets.

After editorial approval, choose **Add to local site** on the authored draft card. Studio records the publication date and rebuilds the local site. Use **View local preview** and then **Review live publication** from the Published card. The production base must already support the guide’s routes. The search title and description are in `content/seo/metadata.json`. [Editorial Studio](editorial-studio.md) · [Article artwork](article-images.md) · [Deployment](deployment.md)

## Visual Guide format

A Visual Guide is an authored Markdown article with optional `visualGuide.sections` metadata. Use one file, title, author, cover and publication status. The compiler slices rendered Markdown at explicit top-level heading IDs. This keeps the body in one editable document and lets each route render just its own slice. Normal articles continue through the conventional article template.

### Flexbox route inventory

All public paths start with `/articles/flexbox-real-world-layouts/`. In Studio, prepend `/admin/draft-preview` to the whole path.

| Section or pattern category | Suffixes |
| --- | --- |
| Fundamentals | Original article path with no suffix |
| Layout Patterns | `patterns/` |
| Navigation & Controls | `patterns/navigation-header/`, `patterns/search-toolbar/`, `patterns/action-bars/`, `patterns/tags-and-chips/` |
| Content & Collections | `patterns/equal-width-cards/`, `patterns/card-actions/`, `patterns/media-objects/`, `patterns/dashboard-panels/` |
| Page & Application Layouts | `patterns/sidebar/`, `patterns/application-shell/`, `patterns/split-screen/` |
| Forms & Interface States | `patterns/responsive-forms/`, `patterns/dialogs/`, `patterns/empty-states/` |
| Deep Dive | `deep-dive/` |
| Troubleshooting and accessibility | `troubleshooting/` |
| Cheat Sheet and further reading | `cheat-sheet/` |

### Register a future guide

1. Add `visualGuide.sections` to an authored Markdown article. Start with `{ "slug": "", "label": "Fundamentals" }` for the original article URL. For each subsequent section, supply a unique lowercase `slug`, a navigation `label`, an `anchor` that matches a top-level heading ID, a page `title`, and a unique search `summary`. List sections in body order. The final section runs to the end of the body.
2. Put standalone demonstration markers in the Markdown and register their code and preview skins in the existing Layout Lab registry. For an optional pattern index, register an index with `{ demo, anchor }` entries. Supply that identifier as the section’s `indexDemo`, place its marker in the section introduction, and add `categories` with a `title` and a `patterns` array. Each pattern defines a distinct `slug`, its registered heading `anchor`, a unique `summary`, and optional `seoTitle` and `accessibility` notes. Cover every registered pattern exactly once. The category order controls browsing and the source heading order determines body boundaries.
3. Put each pattern’s short description first, then its specimen and supporting explanation. Keep guidance about responsive behavior, common mistakes and accessibility close to that specimen. Pattern thumbnails use the inert default sample. Use explicit IDs for headings that should remain bookmarkable after edits.
4. Check the draft and every section URL in Studio before approving the parent record for publication. A future guide reuses the compiler and shell without changes to the collection navigation.

### Rendering, publishing and accessibility

- Use `visualGuide.chapterLayout: "article"` for primary chapters that share the article hero and show a reading rail whenever chapter headings are available.
- `src/build/visual-guides.mjs` validates the route definitions and partitions the original HTML. `detailRoutes()` in `src/build/pages.mjs` renders the same route data for the static build and private Studio preview.
- The main section is the original article hero. Secondary routes share a compact header and breadcrumbs. Native links drive navigation and browser history. Layout Patterns remains marked as the current location on a pattern page, where the breadcrumb identifies the exact page. Local contents use actual headings. Legacy fragments on the original URL direct readers to the new anchor, with a real link at the fragment target when scripting is disabled.
- The guide bar scrolls horizontally when its links exceed the available width. It sticks only when viewport height leaves room for reading, tracks its height for anchor and focus clearance, and uses native link focus and history. Check hover, focus, active underlines, theme contrast, reduced motion and reflow at 320 CSS px and zoom.
- The static build expands routes only from published records. The archive, topic links, related reading and Atom still identify the parent article. The sitemap and search index include substantive child pages once the parent is published. Each route has a self-canonical URL and separate metadata. Structured data represents the parent as the editorial article, the pattern index as a collection, and its independently addressable pages as parts of the parent. The existing page-view integration uses these URLs. Published bookmarks share the parent identity, while share actions use the current route.
- The pattern index provides static thumbnails without live models or the Lab script. Other pages render only their own figures and load the Lab interaction script only for live controls. Shared Lab styles, static source disclosures and selectable code serve no-script readers.

## Author a demo

Place a registered identifier in a standalone Markdown paragraph in an authored article.

```markdown
### Where does the extra space go?

::demo[flex-grow]
```

Identifiers use lowercase letters, digits and single hyphens. The normal Markdown sanitizer runs first. The registry resolves markers in top-level paragraphs, validates the identifier and supplies the accessible title for search. Fences, inline code and blockquotes can illustrate the syntax literally. Unknown identifiers fail validation. Authored content supplies names only. All executable behavior and specimen markup come from reviewed repository code.

Use explicit HTML heading IDs when an anchor must survive a title change. The article renderer derives its contents from H2s. The visual index links to H3s, and the compact recipe directory links to H4s. Thumbnails reuse each pattern’s default specimen in an inert, scaled window.

## Register a pattern or comparison

| File or directory | Responsibility |
| --- | --- |
| `src/build/layout-demos/registry.mjs` | Register families of examples and named visual indexes. |
| `src/build/layout-demos/flexbox-sources.mjs` | Edit the standalone HTML and CSS of a pattern or recipe. |
| `src/build/layout-demos/flexbox.mjs` | Configure pattern controls, captions, anatomy selectors, sizing and bounded viewport substitutions. |
| `src/build/layout-demos/mechanics.mjs` | Define the smaller diagrams, comparisons, playground and problem/correction examples. |
| `src/build/layout-demos/index.mjs` | Render the static specimen, controls, highlighted code and index. Serve the same allowlisted assets in Studio and the static build. |
| `src/layout-lab/` | Width/height controls, example styling, measurements and browser enhancement. |

An example has a title, semantic HTML and CSS. Set `code` to `both` or `css` to include source panels. Set `width` for a slider with three presets, `height` for a bounded window, and `scroll` for a named, keyboard-reachable overflow region. Use `scrollRegions` to name focusable scrolling regions inside a specimen. Supply up to three ordered selector/description pairs in `anatomy` to associate solid, dashed and double outlines with elements in the live layout.

A slot can appear in HTML, CSS or both. For example, a CSS declaration `justify-content: LABalignment` reads a control with `key: 'alignment'`. The first option sets the default. String choices supply their own values. An object choice supplies a visible `label` and one or more named replacements. Keep replacement values in the trusted configuration.

Set a control's `group` to give related settings a shared fieldset legend. Use `technical: true` when the label and values are CSS syntax. The inspector groups width, height, presets and actual size automatically. Set `boundary: true` when a square dashed edge demonstrates the specimen's actual sizing boundary.

```js
{
  title: 'Group alignment',
  html: '<div class="actions"><span>Cancel</span><span>Save</span></div>',
  css: '.actions { display: flex; gap: .5rem; justify-content: LABalignment; }',
  controls: [{
    key: 'alignment',
    label: 'Group alignment',
    values: ['flex-end', 'center', 'flex-start'],
  }],
  width: 520,
  code: 'both',
}
```

The server expands the default slots, generates external default CSS and highlights the source with the existing highlight.js installation. Each specimen has its own declarative shadow root, so copied selectors and local IDs can match the standalone example. CSS options compose independently. Only choices that change HTML require alternate markup templates. The browser swaps those prebuilt fragments and updates the highlighted CSS value slots. Copy reads the currently displayed code.

Viewport substitutions are explicit pairs in `substitute`. For the shell, split screen and dialog, container units and container queries stand in for viewport units and media queries inside the bounded window. The copied stylesheet retains the standalone rules. Each affected caption identifies the substitution. Width readouts use the rendered box. A single ResizeObserver follows the available width, and the browser performs all Flexbox sizing.

For another layout guide, register another family and visual index alongside the Flexbox entries. Reuse the existing renderer, slots, controls, panels and default-CSS generator. Add family styling to the asset allowlist and use the example’s `skin` setting. The optional inspectors in `flexbox-annotations.js` measure Flexbox geometry independently of the controls. A static recipe needs only markup and CSS.

## Accessibility conventions

- Keep meaningful source order in standalone HTML. The preview converts app landmarks, forms and dialogs into inline illustrations, retains names and labels, disables entry and submission, and removes demo link destinations.
- Keep controls outside the illustrative interface. Native selects, buttons, ranges and disclosures support keyboard access. Reset and copy have concise status feedback. Repeated size updates stay out of live announcements.
- Give diagrams text equivalents. Pair anatomy descriptions with distinguishable line patterns, identify both writing direction and axes, and keep a long filename available when demonstrating ellipsis.
- Use scoped border-box sizing. The shared specimen skin supplies type and color. Decorative initials and a CSS folder keep the examples self-contained. With scripting disabled, the default layouts, anatomy disclosures, anchor navigation and selectable code work.
- Test the full page at 320 CSS pixels, with enlarged text, right-to-left direction and custom spacing. Inspect scrollable bodies and footers, as well as the surrounding masthead. The demo surfaces follow the system color preference and support forced colors.

## Flexbox decisions and checks

- Grow and shrink report measured item widths, starting bases, changes and a separate gap. The worked 480px example applies when the outer width is 490px. The unequal-basis shrink case uses 200px and 120px bases. With 300px for the items and equal shrink factors, the browser produces 187.5px and 112.5px. [Flex layout algorithm](https://www.w3.org/TR/css-flexbox-1/#resolve-flexible-lengths)
- The split-screen ratio variants use zero bases above a width query. The panel labels describe growth factors because padding contributes to outer sizes. The dialog keeps its explicit border, steady field heights and short-height scrolling fallback.
- The people example offers a single-line constraint to make avatar shrinkage visible. The nested workspace wraps its sidebar. The card-footer annotation measures remaining space between real elements, after subtracting the gap.
- The order diagram uses numbered, non-focusable labels. No credentials, project edits or destructive actions are collected by the demos. The article’s Further reading section includes the verified MDN and W3C sources.

Run the project checks with Node 22.

```sh
npm run verify
npm run test:browser -- --workers=3
TCL_TEST_FIREFOX=1 npx playwright test tests/browser/flexbox-guide.spec.mjs --project=Firefox --workers=2
```

Install any missing test engines with `npx playwright install chromium webkit firefox`. The guide tests start a temporary loopback Studio, exercise the private draft, open the fourteen copied snippets as independent documents, compare live CSS with browser stylesheets, and measure all six troubleshooting fixes. They also check no-JavaScript rendering, copy, keyboard navigation, reflow, RTL, text spacing and axe rules. The project has no standalone lint or type-check script.

For visual review, use a desktop viewport of 1280px and browser zoom at 200% and 400%. At 400%, a 320-CSS-pixel viewport should retain every article control. Compare the visual index, card footers, dialog, axis diagrams and size bars in light and dark appearances. Test with a screen reader on the intended devices as part of editorial accessibility review.

### Initial draft verification

On Node 22.23.5, verification passed all 59 unit tests and the production SEO audit found 42 indexable pages, zero orphaned pages and zero broken internal links. A separate production-output check confirmed that the draft slug was absent from the article archive, home page, search index, feed, sitemap and responsive-layout topic page.

The repository browser suite passed 222 checks across Chromium and mobile WebKit. All eight guide tests also passed in Firefox. The full guide axe scans reported zero violations for the selected WCAG A/AA rules. Visual review covered the index, anatomy outlines, footer space, dialog, split screen, axes, measured bars and mobile controls. Actual Chromium tab zoom reduced a 1280px viewport to 640px and 320px. At 400% with RTL, forced colors and WCAG text-spacing overrides together, document width equaled viewport width.

Two fixes came out of verification. The shared wordmark now wraps when enlarged spacing exhausts its available width. The Studio preview regression test captures the current monthly selection before opening a preview, so it still tests selection preservation after the calendar changes. Assistive-technology review with a human screen-reader user remains outstanding.

### Flexbox UI refinement review

| Checklist area | Evidence and result |
| --- | --- |
| Scope and brand | The draft article, its visual index and all 46 figures were reviewed, including the 14 real-world patterns. The work follows DD-01, DD-02, DD-08, DD-11 and DD-12. It addresses catalog entries 19, 26, 54, 91, 93, 95 and 97. Lab controls use 6px corners, preview and source surfaces use 8px, and the outer figure uses 12px. Teaching boundaries stay square where necessary. The article remains a private draft. |
| Visual evidence | The private preview supplied the baseline. Before and after captures cover the entire article and individual figures at 320, 390, 768, 1024 and 1440 CSS px, with a dark desktop capture as well. Local evidence is in `artifacts/flexbox-refinement/`. The review corrected early stacking, segmented preset wrapping at 200% text size, and narrow cheat-sheet cells. |
| Function and editorial accuracy | Browser checks exercised every option and preset, reset, fragment navigation, synchronized source, width announcements, all six troubleshooting fixes and all fourteen standalone snippets. Keyboard review covered the slider, a preset, code disclosure and the copy/read sequence. Clipboard denial produced manual-copy feedback. Without JavaScript, the default examples, source disclosures and article anchors remained usable. |
| Responsive behavior and accessibility | The article fit all five viewports, and code, cheat-sheet tables and specific specimens retained local overflow where needed. Chromium passed native 200% and 400% tab zoom, 200% text at 320 CSS px, and combined 400% zoom, RTL, WCAG text spacing, reduced motion and forced colors. The 318 rendered Lab and source controls checked at each width met the 24px target minimum. The guide's light and dark WCAG-tagged axe scans reported zero violations. |
| Contrast and state | Caption text measured 6.87:1 in light and 9.39:1 in dark. Control borders measured at least 3.81:1 against their adjacent panel or field. The lowest-contrast syntax token measured 6.57:1 on the source background. Focus uses visible outlines, presets expose pressed state and underline the selected label, and the axis labels pair solid and dashed directional guides. |
| Implementation and verification | On Node 22.23.3, the repository verification passed content, build, SEO, 59 unit tests and 234 Chromium and mobile WebKit checks. The final guide-specific run passed 27 checks across Chromium, mobile WebKit and Firefox. Shared source and copy behavior is reused, and the preview skin stays separate from runnable CSS. |
| Remaining coverage | Manual screen-reader and physical-device review remain open. The implementation has been verified locally for draft review. |

Changed files include `src/layout-lab/{lab.css,lab.js,sample.css,flexbox.css}`, `src/build/layout-demos/{index.mjs,mechanics.mjs,flexbox.mjs}`, `src/build/pages.mjs`, `src/assets/{site.css,site.js}`, `tests/browser/flexbox-guide.spec.mjs` and this review record.

### Targeted square-corner and control review

| Checklist area | Evidence and result |
| --- | --- |
| Scope and brand | Shared Layout Lab controls, preview skins, thumbnail links and source panels use square corners. The folder icon is also square in its copied specimen styles. Circular avatars, tag pills and native range tracks and thumbs retain their shapes. DD-01, DD-02, DD-04, DD-08, DD-11 and DD-12 apply. The public article frame and publication status remain intact. |
| Visual evidence | Compared the previous draft with desktop and phone renders of all 46 figures, including the fourteen real-world patterns, as well as the index and cheat sheet. The control labels and readouts share a line where space permits. Reset shares a row in the audited standard-width layouts. Educational preview dimensions and space still follow the specimen CSS. Evidence is under `artifacts/flexbox-refinement/`. |
| Computed styles and accessibility | Chromium, WebKit and Firefox inspected the rendered corners, including inside shadow roots, at 320, 390, 768 and 1440 CSS px. The only nonzero element radii belonged to avatars and tag links. All 43 measured select indicators occupied 14px boxes with an approximately 14px logical end inset and were vertically centered in light, dark and RTL checks. The select retains keyboard focus and the decorative indicator leaves clearance for the selected text. Chromium emulation verified the native forced-colors fallback. Visible control targets met the 24px minimum, with no page-level overflow at the audited widths or in the 200% text test. |
| Function and verification | The repository verification passed content, build, SEO, 59 unit tests and 234 browser tests. The Flexbox guide passed separately in Firefox. Tested native selection, slider and preset measurements, Reset, source synchronization, copy success and clipboard denial, and no-script source access. A separate Firefox homepage style-query check failed in both the committed baseline and the working tree. |
| Remaining coverage | Physical Windows high-contrast rendering and manual screen-reader testing remain open. |

### Multi-page Visual Guide review

| Checklist area | Evidence and result |
| --- | --- |
| Scope and brand | Reviewed Fundamentals, the categorized pattern index, a pattern detail, Deep Dive, Troubleshooting and Cheat Sheet. The guide uses the existing cream reading paper, dark stage, type system, square Lab controls and protected article hero. DD-01, DD-02, DD-04, DD-08, DD-11 and DD-12 apply. The new layout addresses the reading length and leaves the author’s Markdown byte-for-byte intact. |
| Before and after | The single-page Flexbox captures in `artifacts/flexbox-refinement/` are the baseline. The multi-page gallery in `artifacts/visual-guide/` records the five primary routes and a pattern at 320, 390, 768, 1024 and 1440 CSS px. Breadcrumb wrapping and pattern row alignment were refined after reviewing the first captures. |
| Routing and behavior | Exercised all 19 draft routes, invalid children, history, scroll restoration, refresh, mobile overflow, native keyboard links, active parent and child states, focus and anchors. Verified legacy links and static source without JavaScript, copy of live CSS, all fourteen standalone snippets, all six troubleshooting fixes and preset synchronization. |
| Accessibility | Tested light and dark, RTL, text spacing, focus, sticky offsets and short viewports. Native Chromium zoom at 200% and 400% retained reflow and kept the active link in view. At 400%, RTL, forced colors and text spacing also passed together. Scoped WCAG-tagged axe scans passed on the five sections and a pattern. Manual screen-reader and physical-device evaluation remain open. |
| Test suites | Node 22 verification passed 60 unit tests and 236 Chromium and mobile WebKit tests. The separate Firefox guide suite passed all 10 tests. |
| Publication and release gate | The working article stays a private draft. A disposable production build with the parent status set to published generated 19 canonical sitemap and search entries, one guide Atom entry, 61 indexable pages overall, and zero orphaned pages or broken internal links. |

Created `src/build/visual-guides.mjs` and `src/assets/visual-guide.{css,js}`. Updated the Flexbox authored record, `scripts/build.mjs`, `src/admin/server.mjs`, `src/assets/site.js`, `src/build/{content,pages,seo}.mjs`, `src/build/layout-demos/index.mjs`, the Flexbox browser and unit tests, and this document.

### Flexbox hero review

The Fundamentals hero uses a shorter display summary, a smaller balanced headline and a wider image column at desktop widths. The title and reading metadata retain their existing semantics. The new ImageGen cover uses two rows of glazed ceramic on forest-green plaster to suggest wrapping and free space. The media catalog records its prompt, provenance, alternative text, dimensions and checksum. The cover follows DD-01, DD-02 and DD-04 and leaves the guide's draft publication status intact.

Compared the baseline in `artifacts/visual-guide/` with the updated hero in `artifacts/flexbox-hero/`. Chromium checks at 320, 390, 768, 1024 and 1440 CSS px verified that the image loaded at 1200×630 and the document fit the viewport. The guide suite checked the draft cover and WCAG-tagged rules in Chromium and mobile WebKit.
