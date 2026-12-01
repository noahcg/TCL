# The Cascade Lounge design decision register

TCL’s established visual identity takes precedence over generic anti-AI design advice. Familiarity with a criticized pattern alone gives no basis to remove, replace, or substantially alter an established characteristic. Get owner approval before changing a protected characteristic. All applicable functionality and accessibility requirements apply to decisions in this register.

The protected and established entries document the preservation brief and implementation at audit commit `f8130cc`. They record existing direction and scoped uses. Open entries document questions for review.

## Protected and established decisions

| ID | Status | Decision and rationale | Evidence | Catalog |
| --- | --- | --- | --- | --- |
| DD-01 | Protected | Preserve the forest and pine surrounds, cream paper, burnt-orange actions and warm accents. These roles tie the publication and Studio together. Scoped Quick Wins, Studio and Lab colors serve local needs. | [Baseline palette](DESIGN_BASELINE.md#color-and-typography) | 11, 14, 15, 67, 97 |
| DD-02 | Protected | Preserve Newsreader display and prose, editorial italics, DM Sans interface type and system monospace for technical material. Kickers and close display tracking are established uses and should remain legible at their actual sizes. | [Baseline type](DESIGN_BASELINE.md#color-and-typography) | 46, 48–50, 54, 56–57 |
| DD-03 | Protected | Preserve the four-bar mark, public italic wordmark, gold star and ruled caption, including the compact footer and Studio variants. The mark’s gradient and star are specific brand artwork. | [Home](baseline/home-desktop.png), [Studio](baseline/studio-desktop.png) | 1–2, 35, 58, 67 |
| DD-04 | Protected | Preserve the warm lounge imagery, illustrated leads, dark stage and broad rounded paper. Local shading protects legibility. The large paper radius frames a reading or working surface. | [Archive](baseline/articles-desktop.png), [Article hero](baseline/article-desktop.png) | 10, 19, 27, 33, 60, 65 |
| DD-05 | Established | Keep Home’s cinematic entrance, paired pill actions and desktop scroll cue, with narrow-screen adaptation and “A Closer Look” following the welcome. Masthead search is an established pill on the dark stage. These shapes and proportions serve the existing compositions. | [Desktop](baseline/home-desktop.png), [Mobile](baseline/home-mobile.png) | 16, 25, 32, 41 |
| DD-06 | Established | Keep Home’s localized WebGL treatment as progressive enhancement. Preserve static artwork on reduced motion or rendering failure, system-color treatment in forced colors, and suspension when hidden or offscreen. Measure performance when changing the effect. | [Motion baseline](DESIGN_BASELINE.md#imagery-icons-and-motion), [Reduced-motion tablet](baseline/home-tablet.png) | 4, 9, 82, 86–87 |
| DD-07 | Protected | Keep the archive’s single image-led feature and ruled, title-led rows. The hierarchy gives the feature breathing room and makes the rest quick to scan. | [Archive](baseline/articles-desktop.png) | 16–17, 21, 29 |
| DD-08 | Established | Preserve the cream article reading surface, serif prose, source panels and stable reading-guide fragments. The guide sits beside prose at wide widths and becomes an inline disclosure at narrower widths. | [Reading layout](baseline/article-reading-desktop.png), [Tablet disclosure](baseline/article-tablet.png) | 18–19, 26, 42, 95 |
| DD-09 | Established | Keep the Quick Wins filterable compact grid for comparing techniques. Bounded topic controls, previews and scoped tints support practice. | [Workbench](baseline/quick-wins-desktop.png), [Inventory](COMPONENT_INVENTORY.md#route-components) | 11, 17, 24, 42 |
| DD-10 | Established | Keep the Resources shelf hierarchy, grouped entries and fragment navigation. The rail moves above the content at narrow widths. Shortlisting and filtering enhance an already navigable directory. | [Desktop](baseline/resources-desktop.png), [Mobile](baseline/resources-mobile.png) | 17, 21, 26, 99 |
| DD-11 | Protected | Keep working CSS examples near their source. Keep the Lab’s local light/dark treatment, sample windows, real controls and native source disclosures. The Studio uses denser panels and view switches for actual editorial tasks. | [Lab light](baseline/flexbox-lab-light.png), [Lab dark](baseline/flexbox-lab-dark.png), [Studio](baseline/studio-desktop.png) | 18, 26, 42, 99–100 |
| DD-12 | Established | Preserve shared stroke icons, native links, GET search, disclosure state and contextual focus. Provide textual or semantic status as appropriate and retain system treatments in forced colors. | [Component inventory](COMPONENT_INVENTORY.md#shared-publication-components), [Forced colors](baseline/article-forced-colors.png) | 36, 39, 88–94, 99 |

## Open review items

| ID | Question | Evidence and next check | Catalog |
| --- | --- | --- | --- |
| DR-01 | Which search and copy variants reflect their setting? | Compare masthead, utility, Quick Wins and Resources search, plus article, showcase and Lab copy controls. Compare labels, states, target spacing and feedback before proposing consolidation. | 32, 91, 98 |
| DR-02 | Which repeated values have the same semantic role? | Inspect the public root and interior declarations, focus accents, surface rules and route styles. Compare computed styles across affected routes before proposing a shared token or removing an override. | 97–98 |
| DR-03 | Are compact text, focus treatments and pointer targets comfortable across contexts? | Check Quick Wins metadata, article copy controls and Lab controls with enlargement, keyboard, pointer and touch. Use the rendered target and spacing, and document any applicable WCAG criterion or exception. | 50–51, 91, 93–96 |
| DR-04 | Does art preserve contrast through reflow and title changes? | Measure against actual crops, including the [mobile topic guide](baseline/topic-guide-mobile.png). Include long titles, enlarged text and applicable forced-colors behavior. | 47, 53, 93, 95 |
| DR-05 | Which imported content differences serve the author and reader? | Sample article and Resource detail pages for heading hierarchy, tables, callouts and outbound labels before proposing common treatment. | 52, 90, 96, 98 |
| DR-06 | How does Home motion behave on representative hardware? | Observe live motion, fallback and interaction on mobile or low-power hardware, and check visibility suspension and reduced motion. The still captures establish composition. | 82, 86–87 |
| DR-07 | What changes in populated Studio and other Lab variants? | Use representative Studio states and native Electron chrome, and exercise additional Lab windows with keyboard and assistive technology where relevant. The baseline has an empty Studio and one Lab figure. | 90–96, 100 |

When proposing a decision or scoped exception, record the affected surface and states, the user task, catalog IDs, rationale, evidence, applicable quality checks, status, and approval reference if needed. For protected changes, record owner approval before implementation. A resolved review can keep the existing pattern and record the evidence for doing so.

[Preservation audit](DESIGN_PRESERVATION.md) · [Anti-AI slop standard](ANTI_AI_SLOP_STANDARD.md) · [UI review checklist](UI_REVIEW_CHECKLIST.md)
