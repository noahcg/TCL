# The Cascade Lounge design preservation

Companion to the [design baseline](DESIGN_BASELINE.md) and [component inventory](COMPONENT_INVENTORY.md). This record describes what gives TCL its identity and where later work needs judgment. Brand characteristics are based on repeated patterns and the owner's preservation brief. Intentional decisions are supported by markup, component behavior, source comments, or browser expectations. The owner’s preference for individual exceptions remains open where the source gives little guidance.

## Established brand characteristics

| Characteristic | Evidence to preserve |
| --- | --- |
| Warm publication palette | Forest and pine surroundings, cream paper, near-black green text, burnt-orange actions, and quieter olive, amber and brass accents. The relationship between stage and paper carries across homepage, interior routes, and local Studio. |
| Publication typography | Newsreader headlines and prose, italic emphasis for the voice of the brand, DM Sans for navigation and interface copy, and monospace for source and technical metadata. |
| Recognizable marks | Four graduated bars, the italic public wordmark, gold star and caption, the smaller footer reprise, and the compact Studio mark. |
| Lounge atmosphere | Warm photography, plants and objects associated with reading, the visual transition into darker green, and reflected textures in article art. The publication’s wording keeps the same tone from the welcome to the footer. |
| Practical editorial voice | Articles teach in depth, Quick Wins put a technique in reach, and Resources curates useful paths through the web. “A Closer Look” treats executable examples as editorial material. |

## Intentional design decisions

- The homepage uses a cinematic opening and a slower transition into teaching content. The narrow crop, additional shading, and removal of the scroll cue at phone widths let the introduction and actions fit the device. Preserve the static fallback and treat the WebGL effect as an enhancement.
- Interior pages cap the header and upper composition inside a slightly wider rounded paper sheet on wide screens. Mobile paper extends to the viewport edges. The art blends into the dark stage, and the footer clears the content sheet. These relationships are exercised by the existing browser specs.
- The Article archive gives one image-led feature room to breathe and uses ruled, title-led rows for the rest. Titles and attached arrows are the active link area. Article detail pairs custom art with editorial metadata and a distinct reading area.
- The reading rail follows the active article section and stays sticky on desktop. A native disclosure takes its place in the mobile reading flow. The stable fragment is part of the reader’s navigation.
- Quick Wins gives many techniques equal visual weight in a compact grid, with selected filters, CSS previews, and code within reach. Resources uses a shelf hierarchy and native fragment navigation. Density and control shape follow each task.
- The Studio carries the public type and warm palette into a more compact workspace. Its grouping and form controls support research, composition, scheduling, and publication review. The Flexbox lab uses a local OS-dark palette inside the draft so samples adapt without changing the surrounding article.

## Reusable design conventions

| Convention | Existing application |
| --- | --- |
| Orient, then read | Wordmark and search establish location, a clear lead states the purpose, and a paper surface carries the primary content. |
| Keep hierarchy editorial | Display serifs, small kickers, quiet deck and metadata colors, text measures, and thin rules establish the reading order. Cards or panels appear where code, grouping or an interactive example benefits from its own surface. |
| Share affordances | Main nav and directional links reuse stroke icons and underlines. Current/pressed/expanded states have semantic attributes or native disclosure state. Focus rings adapt to the backdrop. |
| Show working CSS | Dark code panels, warm syntax colors, original source on copy, native scroll regions, and nearby copy status are established teaching patterns. Lab examples add scoped controls and source disclosures. |
| Build on native navigation | Anchor links, GET search, details/summary, and ordinary content links create stable paths. Script adds in-place updates, persistence and richer controls. |

## Implementation inconsistencies

These are observations, with their current scope and evidence. Motive or impact may vary by component.

| Observation | Current evidence |
| --- | --- |
| Color roles repeat at several levels | Public root and interior declarations repeat base colors. The ruled surfaces, focus accents, state colors, Quick Wins tints and Studio colors also include local literals. Equality of two current values does not establish a shared role. |
| Equivalent control roles have different geometry | Utility search pairs a 52px rounded field with a pill submit, masthead search is a cream-outlined pill, Quick Wins uses a small-radius boxed field, and Resources uses a line-based search. Copy controls span compact text, large icon, and dedicated demo variants. |
| Shared CSS contains layered generations of rules | The same stylesheet sets earlier and later versions of code, interior lead, nav sizing, and focus styles. Final computed styles rely on source order and route-specific selectors. Public, Studio, and Lab also use different breakpoint families. |
| Detail pages carry different hierarchy and navigation | Articles get a breadcrumb and independent art; Quick Wins gets a compact stats row; Resource details use a back link and, in the captured MDN example, imported headings and prose. Equivalent external actions can read “Visit site,” an explicit title, or a printed hostname. |
| Small text and targets vary by context | The Quick Wins collection combines small monospace counts and tokens with full-size primary filters. Ordinary article copy controls have a 36px minimum height, the showcase uses 44px, and Lab controls start at 2.35rem. This is source evidence about geometry, with touch impact still open. |
| Art prominence varies by route and width | At desktop the archive and Resources motifs remain visible from the lead. The mobile topic guide places the title and deck over a brighter crop, while the MDN detail and 404 lead mainly read against dark green. The screenshot set records the variation. |

Gradients, pill shapes, badges, rounded paper, illustration, and emphasis are evaluated here by their role in TCL. Familiarity as a design pattern alone gives no evidence for removal.

## Areas requiring further human review

- Confirm which variation in search, copy, and metadata is useful to each surface and which variation simply grew through separate implementations.
- Review copy size, target spacing, focus visibility, and contrast over actual image crops across long titles and enlarged text. The topic-guide phone capture is a useful sample for checking text over brighter art.
- Read a broader sample of imported article and resource bodies for headings, callouts, links, and table flow. Choose which variation belongs to the author’s voice.
- Evaluate the full homepage motion in a live browser and on low-power or mobile hardware. Review usability with assistive technologies and Windows high-contrast settings beyond the captured sample.
- Review populated Studio views, editor and publication dialogs, native desktop chrome, and the lab’s different sample windows in context. The empty Studio workspace and one lab figure are the visual references captured here.
