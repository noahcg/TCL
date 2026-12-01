# Interactive layout articles

## Review the Flexbox draft

Use Node 22 and run `npm run admin`. Open the Studio URL printed in the terminal, select **Drafts**, then **Preview draft** on *CSS Flexbox: A Visual Guide to Real-World Layouts*. The private route is `/admin/draft-preview/articles/flexbox-real-world-layouts/`. An already-running desktop Studio loads server changes when restarted.

The source of record is `content/authored/article-flexbox-real-world-layouts.json`. Edit its Markdown body or metadata there. The draft-page handler reads the saved record on each request. Restart Studio after changing first-party renderers and rebuild after changing shared site assets. Studio-managed drafts also have an inline formatting preview that labels registered demos and a full-page preview for the saved version.

The full-page preview uses the article shell, heading navigation, highlighter and code-copy controls used for publication. It has a draft label, no-store caching and a noindex directive. Current cataloged artwork appears in the hero and is served from the private draft route. The public build filters by publication status before generating routes, search, feeds and sitemaps. A site containing only ordinary published articles also omits the layout-demo assets.

After editorial approval, use the file-authored publication workflow. Set the approved date and status on the record, add the slug to the Responsive CSS Layout reading path in `content/seo/topics.json`, and confirm its cataloged hero/share artwork is current. The search title and description are already in `content/seo/metadata.json`. Review the local build before authorizing a separate release. [Authoring](authoring.md) · [Article artwork](article-images.md) · [Deployment](deployment.md)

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
