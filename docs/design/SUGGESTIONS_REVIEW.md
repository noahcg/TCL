# Article suggestions · local review

## Scope and baseline

The owner requested a dedicated homepage invitation below “Under the Surface” and above “CSS topics.” The section gives the suggestion a heading, a short explanation and one action. The archive and article invitations provide entry from reading routes. The form uses an open two-column layout based on “The CSS behind it.” It sits directly on a forest background and stacks beneath its introduction on phones.

Compared the prior homepage header with Chromium captures at 390 and 1440 CSS pixels. The small editorial note returns beside “A Closer Look.” The invitation uses the same margins as the teaching feature and begins at a horizontal rule below the code. The button aligns to the right on desktop and sits beneath the copy on phones. The form uses cream Newsreader, muted copy, ruled fields and a solid burnt-orange action. Form labels remain visible during input, and the email hint is associated with its field.

Relevant decisions are DD-01 through DD-05, DD-07, DD-08 and DD-12. Catalog entries 19, 29, 32, 76, 88, 90–95 and 98 informed the open composition, action hierarchy, feedback and reuse.

## Checks

- Node 22 `npm run verify` passed with 70 unit tests and zero broken internal links. Mail routing is exercised using a mock. No mail configuration appears in generated assets.
- Chromium and mobile WebKit checks cover the homepage section order, native homepage and archive navigation, article entry, footer exclusion, validation, keyboard submission, retry with values retained, Back, confirmation and anonymous submission without JavaScript. The homepage and teaching-feature suites also exercise the scroll cue, reduced motion, source and example interaction.
- Scoped axe checks cover the invitations, form and confirmation. Reflow checks span 320 to 1440 pixels, including 200% text at 320 pixels and increased spacing at 768 pixels. The release review caught a narrow archive action that now wraps within the available width. Forced-colors checks cover the homepage and form. Primary suggestion actions are 52 pixels high or taller. Cream on the main forest background measures 14.31:1, muted copy on forest 10.28:1, input rules against their fill 4.13:1, and cream on the primary action 5.90:1.
- Studio, Lab, and the CSS examples require no implementation changes for this review. Physical devices, screen readers and provider delivery remain unverified. This build is for local review.

## Delivery feedback

Production recorded a 503 when the three mail settings were absent. The enhanced form identifies the temporary outage and keeps the reader’s entries. Rate limiting gives its own retry guidance. The native fallback still reports an unsuccessful submission. Runtime logs record missing setting names, the provider’s status, or a transport failure. Visitor input, addresses, and credentials stay out of those logs and responses.

## Confirmation layout

The owner asked to remove both links from the confirmation and keep the original wording aligned to the left. The original two-column layout put the article action beside a narrow heading. The new screen gives the full thank-you and delivery message one column under a short amber rule. The forest background, Newsreader heading, and shared navigation preserve DD-01, DD-02, and DD-12. The confirmation uses a page heading and text without additional controls.

Compared the original desktop screenshot with renders at 1458 and 390 CSS pixels. At 320 pixels, enlarged text at 200% and forced colors stay within the viewport. Chromium and mobile WebKit checks cover success after keyboard and native form submission, Back navigation, heading structure, link removal, and scoped axe scans. The local preview identifies simulated delivery. This visual change requires no edits to the email function or delivery settings.

## Suggestion page return link

The owner requested removal of “Back to the Lounge” from `/suggest/`. The heading now starts at the top of the introduction and aligns with the form rule on desktop. The masthead and footer wordmarks still link home. Compared the prior security-review captures with the updated suggestion-link-review captures at 390 and 1440 pixels. Both widths fit without horizontal overflow and retain the forest background, Newsreader heading, and shared controls under DD-01, DD-02, and DD-12.

All 10 suggestion tests passed in Chromium and mobile WebKit. The checks cover entry from reading routes, keyboard focus and submission, error recovery, browser Back, submission without JavaScript, scoped axe scans, reflow from 320 to 1440 pixels, forced colors, reduced motion, and enlarged text and spacing. The existing contrast and control dimensions apply to the remaining controls. Screen-reader and physical-device testing were outside this local review.
