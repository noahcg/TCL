# The Cascade Lounge anti-AI slop standard

TCL’s established visual identity takes precedence over generic anti-AI design advice. Familiarity with a criticized pattern alone gives no basis to remove, replace, or substantially alter an established TCL design characteristic. Get owner approval before changing a protected characteristic. Functionality, editorial accuracy and applicable accessibility requirements still apply.

Use the catalog when reviewing changes to the public publication, local Editorial Studio and interactive CSS examples, including the Flexbox Layout Lab. The 100 numbered patterns retain the names and classifications from the *Research AI Slop Patterns* conversation. The TCL application column applies them to the audited design. A pattern match is a prompt for examining the UI in context. The functional rows are production quality requirements.

- **Avoid** covers strong design clichés and quality failures. Avoid introducing the described problem. An established decision can preserve a visual technique in a specific role. It cannot waive a production or accessibility requirement.
- **Restrict** covers techniques that become problems through overuse or misuse. Keep them scoped to a clear purpose, with the existing decision or the reason recorded in review.
- **Review** covers techniques that need an explicit rationale and evidence that they serve the task. Record that rationale in the change review.

Start with the [design philosophy](DESIGN_PHILOSOPHY.md), [decision register](DESIGN_DECISIONS.md) and [audited baseline](DESIGN_BASELINE.md). Use the [UI review checklist](UI_REVIEW_CHECKLIST.md) to document findings. Automated flags are advisory. Record the user impact, affected state and evidence before proposing changes. A review may conclude that the current design should be retained.

## TCL requirements

| ID | Requirement |
| --- | --- |
| TCL-01 | Preserve the project’s recognizable identity on each surface. |
| TCL-02 | Choose layout from the content and the reader’s task. |
| TCL-03 | Use cards where comparison, grouping, or independent interaction benefits from a panel. |
| TCL-04 | Use approved color roles and scoped palettes. Document and get approval for new brand colors. |
| TCL-05 | Use the established type system. Document and get approval for changes to brand typography. |
| TCL-06 | Keep search and CSS discovery easy to reach. |
| TCL-07 | Give documentation readable line lengths, clear hierarchy and task-appropriate information density. |
| TCL-08 | Give decorative elements a role in the established identity or the teaching material. |
| TCL-09 | Verify CSS examples work and accurately demonstrate the technique. |
| TCL-10 | Prefer native HTML and CSS where practical and progressively enhance them where needed. |
| TCL-11 | Reuse components and behaviors for shared roles. Preserve justified surface-specific variants. |
| TCL-12 | Meet all applicable WCAG 2.2 Level A and AA success criteria. [W3C recommendation](https://www.w3.org/TR/WCAG22/) |
| TCL-13 | Implement and verify each applicable interaction and recovery state. |
| TCL-14 | Verify AI-generated technical content before publication. |
| TCL-15 | Give any new visual pattern a concrete user, editorial or brand purpose. |

## A. Color, backgrounds and visual effects

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 1 | Generic purple-to-blue gradients | Avoid | Use forest, paper and orange in their existing roles. |
| 2 | Gradient-filled headline text | Avoid | Set headlines in readable Newsreader and retain intentional italic emphasis. |
| 3 | Gradient-filled primary buttons | Restrict | Use the established solid orange primary action. The wordmark gradients have a separate role. |
| 4 | Random glowing background blobs | Avoid | Use the lounge artwork and its existing shading. |
| 5 | Aurora and mesh gradients | Restrict | Review any atmospheric treatment against the existing photographic composition. |
| 6 | Excessive glassmorphism | Restrict | Keep translucency local to supported uses such as masthead search. |
| 7 | Decorative neon borders | Avoid | Use warm rules and contextual focus colors. |
| 8 | Excessive ambient shadows | Restrict | Use depth where separation matters, as in the article overflow menu. |
| 9 | Glowing elements on dark backgrounds | Restrict | Keep the glow in the lounge artwork and its enhancement. |
| 10 | Decorative gradients on functional surfaces | Restrict | Retain contrast scrims where they serve legibility. |
| 11 | Random pastel colors assigned to cards | Avoid | Use the Quick Wins accent pairs where their roles are defined. |
| 12 | Decorative dot-grid backgrounds | Review | Consider a dot grid only where it supports an actual CSS specimen or diagram. |
| 13 | Decorative engineering grid backgrounds | Review | Reserve a visible grid for teaching when the layout grid itself matters. |
| 14 | Arbitrary alternating section colors | Restrict | Let stage, paper and code surface roles drive transitions. |
| 15 | Unmodified Tailwind color palettes | Avoid | Use the TCL palette by semantic role. |

## B. Layout and composition

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 16 | The same centered hero followed by three feature cards | Avoid | Retain the left-aligned Home welcome and the transition into A Closer Look. |
| 17 | Every content section presented as a card grid | Avoid | Keep archive rows and resource shelves. Use cards where examples benefit from comparison. |
| 18 | Cards nested inside other cards | Avoid | Use a single surface for each content group. A code panel can carry a separate teaching function. |
| 19 | Unnecessary containers surrounding content | Avoid | Use spacing and rules when they provide sufficient grouping. |
| 20 | Bento grids used regardless of content | Restrict | Demonstrate how each cell serves the content hierarchy. |
| 21 | Identical layouts repeated across unrelated pages | Avoid | Use the archive, workbench and directory layouts for their respective tasks. |
| 22 | Excessive vertical whitespace | Restrict | Keep editorial breathing room and check that actions and content remain discoverable. |
| 23 | Excessive centering of text and content | Restrict | Use the layout’s reading direction and alignment to guide scanning. |
| 24 | Every section forced into equal-width columns | Restrict | Give prose, rails and examples widths suited to their jobs. |
| 25 | Full-viewport heroes that hide useful content | Avoid | Preserve Home’s cinematic composition while keeping actions and access to the next section usable. |
| 26 | Generic sidebar, topbar and dashboard card architecture | Review | Studio panels and the Resources rail earn their places through workflow and navigation. |
| 27 | Oversized rounded wrappers around entire sections | Avoid | Retain TCL’s rounded editorial paper silhouette. Review additional wrappers on their own merits. |
| 28 | Repeated alternating image/text marketing sections | Restrict | Use image and text pairings when the image adds editorial meaning. |
| 29 | Uniform visual weight across all content | Avoid | Give the featured story, archive rows and metadata different weights. |
| 30 | Arbitrary asymmetry introduced to appear creative | Restrict | Use asymmetry where it aids reading, orientation or composition. |

## C. Components and decorative elements

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 31 | Default shadcn/ui styling left unchanged | Avoid | Reuse TCL markup, styles and states. |
| 32 | Pill-shaped buttons everywhere | Restrict | Retain the Home actions and masthead search pills. Choose new geometry by role. |
| 33 | Excessively rounded corners on everything | Restrict | Keep paper, code blocks and controls distinct. |
| 34 | Decorative badges above every heading | Avoid | Retain editorial kickers and real metadata where they aid orientation. |
| 35 | Sparkle icons representing intelligence or quality | Restrict | Preserve the gold brand star in its established role. |
| 36 | Emojis used as functional UI icons | Avoid | Use shared stroke icons with accessible names where needed. |
| 37 | Icons inside colored rounded squares on feature cards | Restrict | Use the shared icon treatment for meaningful actions and categories. |
| 38 | An icon preceding every heading and label | Restrict | Give icons work such as identifying navigation, difficulty or resource type. |
| 39 | Mixing unrelated icon libraries | Avoid | Extend the shared stroke icon system when needed. |
| 40 | Decorative colored stripes along card edges | Restrict | Use a rule or framed callout where it communicates a hierarchy. |
| 41 | Floating glass-effect navigation bars | Review | Review navigation against the existing masthead and its reflow behavior. |
| 42 | Unnecessary segmented controls and tabs | Restrict | Keep filtering and view switches where they represent real choices, as in Quick Wins and Studio. |
| 43 | Tooltips explaining self-explanatory controls | Restrict | Make labels carry the essential information. |
| 44 | Fake status indicators such as decorative green dots | Avoid | Tie status indicators to real state and communicate that state in text or semantics. |
| 45 | Borders, shadows and tinted backgrounds simultaneously applied to every component | Avoid | Choose the minimum surface treatment that communicates the component’s role. |

## D. Typography

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 46 | Default AI-selected typography without brand consideration | Avoid | Use Newsreader, DM Sans and system monospace in their established roles. |
| 47 | Oversized headlines paired with tiny body copy | Avoid | Check headline, deck and metadata together at narrow widths and enlarged text. |
| 48 | Arbitrarily italicizing one word in every headline | Restrict | Preserve the signature italic emphasis and use emphasis purposefully elsewhere. |
| 49 | Excessive negative letter spacing | Restrict | Check the established close display tracking at actual sizes. |
| 50 | Tiny uppercase section labels with wide tracking | Restrict | Use kickers as orientation. Check legibility in compact examples. |
| 51 | Excessive use of muted gray secondary text | Restrict | Use the muted text role where appropriate and verify contrast on its actual surface. |
| 52 | Inconsistent heading scales across pages | Avoid | Reuse the type roles of the relevant lead or reading template. |
| 53 | Unnatural headline wrapping | Avoid | Try long titles, font fallback and narrow screens. |
| 54 | Monospace typography used to manufacture a developer aesthetic | Restrict | Use monospace for code, syntax and meaningful technical readouts. |
| 55 | Unnecessarily bold text throughout the interface | Restrict | Use weight to distinguish actual information hierarchy. |
| 56 | Excessive mixing of font families | Restrict | Extend the established type roles before introducing another family. |
| 57 | Generic luxury serif typography unrelated to the brand | Review | Preserve Newsreader as TCL’s editorial face. |

## E. Branding, imagery and artwork

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 58 | Generic geometric startup logos | Restrict | Retain the four-bar mark, wordmark and star. |
| 59 | Unmodified framework favicons | Avoid | Use the TCL identity for page and browser branding. |
| 60 | Generic AI-generated illustrations | Restrict | Judge artwork by editorial relevance and fit with the established lounge imagery. |
| 61 | Abstract 3D shapes with no relevance to the product | Avoid | Use objects or geometry that support the topic or lounge setting. |
| 62 | Inconsistent illustration styles across pages | Avoid | Check new covers and stage art against adjacent TCL pages. |
| 63 | Fake product screenshots | Avoid | Use actual product captures where documentation requires them. |
| 64 | Decorative mock dashboards displaying meaningless data | Avoid | Label instructional sample data and give it a learning purpose. |
| 65 | Generic stock photography unrelated to the subject | Restrict | Select images for their connection to the story or setting. |
| 66 | Inconsistent visual identity between marketing and application | Avoid | Keep the public site and Studio recognizably related at their respective densities. |
| 67 | Adopting a trendy aesthetic instead of the established brand | Avoid | Use the baseline and the decision register to evaluate visual changes. |

## F. Copywriting and content

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 68 | Generic "Unlock your potential" headlines | Avoid | Name the CSS task or material the reader can explore. |
| 69 | Excessive use of words like seamless, elevate and revolutionize | Avoid | Use concrete verbs and describe observable benefits. |
| 70 | Meaningless claims of being next-generation | Avoid | Explain what the learner can do or verify. |
| 71 | Marketing copy that could describe any product | Avoid | Describe a technique, reference or example specific to TCL. |
| 72 | Repetitive three-part marketing statements | Restrict | Let the content determine the sentence and section structure. |
| 73 | Fabricated customer testimonials | Avoid | Publish only authentic, attributable testimonials. |
| 74 | Fabricated usage statistics | Avoid | Check statistics against recorded sources before publishing. |
| 75 | Invented trust badges or customer logos | Avoid | Use only marks and endorsements with a real basis. |
| 76 | Repeated calls to action without purpose | Restrict | Give each action a clear destination and a distinct purpose in context. |
| 77 | Artificially enthusiastic interface messages | Restrict | Write feedback that names the outcome and the next available action. |

## G. Animation and interaction

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 78 | Every section animating into view on scroll | Restrict | Use motion selectively and keep content immediately available. |
| 79 | Every card floating upward on hover | Restrict | Provide hover, focus and pressed feedback appropriate to the control. |
| 80 | Excessive hover scaling | Restrict | Keep interactive geometry stable while reading and targeting controls. |
| 81 | Animated gradient borders | Restrict | Use static rules and native focus treatments for essential boundaries. |
| 82 | Constantly moving decorative backgrounds | Avoid | Keep the established local Home WebGL enhancement within its documented guardrails. |
| 83 | Typewriter animations on important headings | Restrict | Keep headings readable immediately. Use teaching motion inside an example where appropriate. |
| 84 | Custom cursors without functional justification | Avoid | Preserve familiar pointer and text-selection behavior. |
| 85 | Artificial loading delays to simulate processing | Avoid | Report real work in progress and allow recovery where applicable. |
| 86 | Animations that delay navigation or interaction | Avoid | Keep links and controls responsive throughout transitions. |
| 87 | Ignoring user motion preferences | Avoid | Test reduced motion and preserve the Home static fallback. |

## H. Functional, accessibility and engineering quality

| # | Anti-pattern | Policy | TCL application |
| --- | --- | --- | --- |
| 88 | Buttons that do not actually work | Avoid | Exercise controls through their normal entry points. |
| 89 | Placeholder links shipped to production | Avoid | Verify internal, outbound and fragment destinations. |
| 90 | Missing empty, error and loading states | Avoid | Exercise relevant search, filter, clipboard and Studio states. |
| 91 | Missing keyboard focus indicators | Avoid | Test visible and unobscured focus through the whole changed flow. |
| 92 | Clickable `div` elements instead of semantic controls | Avoid | Use links, buttons, inputs and disclosures according to their semantics. |
| 93 | Insufficient text and control contrast | Avoid | Measure foreground and relevant UI contrast against actual backgrounds. |
| 94 | Status communicated solely through color | Avoid | Pair visual feedback with text, shape or semantics as appropriate. |
| 95 | Mobile layouts that merely squeeze the desktop design | Avoid | Check masthead wrapping, the reading disclosure and collection reflow. |
| 96 | Horizontal overflow and clipped content | Avoid | Keep page width stable and contained code or table scrolling usable. |
| 97 | Hardcoded design values scattered throughout components | Avoid | Reuse a token when the semantic role is shared. Keep scoped Lab and Studio roles where justified. |
| 98 | Multiple implementations of the same UI component | Avoid | Reuse shared behavior for the same role. Review context before merging search or copy variants. |
| 99 | Unnecessary JavaScript for native browser functionality | Review | Prefer native navigation, CSS layout and disclosure. Justify enhancement and fallback. |
| 100 | Unverified CSS documentation and nonfunctional code examples | Avoid | Run the examples and verify claims, output, copy and source against the published behavior. |
