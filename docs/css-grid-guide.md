# CSS Grid series

| Release order | Draft | What the reader learns |
| --- | --- | --- |
| First | CSS Grid Fundamentals at `/articles/css-grid/` | Start with a five-card layout, work through a two-column exercise and a full-width card, then explore sizing, placement, and alignment. Tabs are Start here, Sizing, Placement, and Alignment. |
| One day later | Responsive CSS Grid and Practical Layouts at `/articles/css-grid-responsive/` | Build layouts that adapt to their containers, compare independent tracks with Subgrid, and copy working patterns. Tabs are Responsive, Advanced, Layouts, and Tools. |

**CSS Grid Fundamentals** was published December 6, 2026. **Responsive CSS Grid and Practical Layouts** was added to the local site December 8 and opens from **Read the latest** there. Its opening paragraph links to Fundamentals for readers who are new to Grid.

## Editorial approach

The opening tab starts with two short, complete snippets and the matching five-card demo. The reader switches Grid off to see the starting stack, then switches it on. They predict where the fifth card lands, change the column count, and can reveal the explanation. Grid vocabulary follows the working example. The default tab carries on through unequal columns, a real sizing calculation, and making a card span the full row. Extra diagram and Flexbox controls sit under More settings.

The Sizing, Placement, and Alignment tabs each start with a diagnosis a reader can use. The overflow lab separates shrinking the track from making the content wrap. The placement and alignment examples connect the property name to the line, track, or item that actually changes.

The second article starts with a container that has room for different numbers of cards. Its examples show when automatic repetition is enough, when a container query should change the arrangement, and when shared tracks are worth using. The Layouts tab gives the reader a reason to choose each group of examples. Tools keeps the playground and the 41-entry reference together.

## Implementation and UI review

- The two authored JSON records live in `content/authored`. Both articles reuse the Flexbox guide’s route-backed tabs. Stable fragment IDs let readers jump straight to a demo or heading.
- The 35 concept demos, 15 patterns, and playground use shared figure markup, Grid model and preview styles. More settings uses a native disclosure. The first demo uses real card names and the same baseline declarations as the example above it.
- All figures retain the caption padding, contained preview and inset Lab source panels. The same specimens and source are available with scripting disabled. The browser supplies track dimensions and item measurements. Drawn annotations can be approximate when implicit tracks precede the explicit grid.
- Technical passages link to the CSS Grid, CSS Box Alignment, and accessibility specifications. Subgrid keeps an independent layout fallback. Grid Lanes uses the current draft terminology and a regular Grid fallback.
- Visual governance follows DD-01–04, DD-07–08 and DD-11. The reflow checks exercise widths from 320 to 1440 CSS pixels, enlarged text and system display modes. Live screen-reader and physical device sessions remain outside this review.

## Verification

- Node 22 verification passed 68 unit tests, the static build, and the SEO audit with zero broken internal links.
- The 33 Grid article checks and 9 Grid homepage lesson checks passed across Chromium, Firefox, and mobile WebKit. The beginner walkthrough opens the private Studio preview, switches between normal stacking and Grid with the keyboard, and checks that the fifth card starts the third row when the grid has two columns.
- Reviewed the beginner demo at desktop and phone widths. The 600px fraction specimen measured 200px, 122.7px, and 245.3px with 32px of gutters, matching the worked example after rounding.

### Grid controls review

- The Grid examples, playground, and reference now use the shared Layout Lab select frame. It reserves space for the inset chevron and restores the native indicator in forced colors. The Flexbox and Custom Properties figures share the same template.
- Compared the anatomy settings before and after at 1440px and 375px, and checked named-area selects in dark mode. The select and checkbox centers were 12.1px apart before the change and aligned after it. More settings uses aligned rules and more compact rows, with two columns at 375px when labels fit.
- The appearance changes use the existing Lab controls and palette under DD-11 and DD-12. Browser checks cover the common select markup, visible options, native selection, reflow, the forced-colors fallback where supported, and the existing Grid accessibility scans.
- The inset indicator measures 6.9:1 contrast in the light Lab and 9.4:1 in the dark Lab. All 36 Grid browser checks passed. The shared-article run passed 33 of 34 checks. The existing Flexbox scroll-restoration check passed in WebKit during that run and in Chromium on rerun, with the opposite engine intermittently timing out after navigating back.

### Local intro review

The local homepage opens the introduction with its Draft preview label. The responsive and advanced draft still opens from Editorial Studio. Verified the running local site and Studio, and checked separate production and hosted-preview builds for draft exclusion. The homepage action and archive keep their existing presentation under DD-05 and DD-07.

### Two-article merge

Verified the expanded Start here tab and the Sizing, Placement, and Alignment routes on the local site. Studio shows two Grid drafts. Node 22 verification passed all 69 unit tests, the build, and the production SEO audit. All 18 targeted browser checks passed across Chromium, Firefox, and mobile WebKit.

### Responsive article release review

The previous homepage action opened Fundamentals even after the second article was added locally. The December 8 candidate opens the responsive article from the same homepage action (DD-05), and the opening paragraph links readers back to Fundamentals. Verified the link and keyboard navigation in desktop Chromium and mobile WebKit. The same destination appears in the isolated build, along with all four guide routes.

Studio’s original release failed the related-topic check. The prepared candidate now contains the article, cover, image catalog record, search metadata and topic membership. Node 22 verification passed on the local checkout and the isolated release. The live review dialog showed the checked release and required explicit approval. Native Electron chrome and physical devices were outside this review.
