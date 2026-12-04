# Public layout stability and motion review

The December 4, 2026 review covers the public templates, including the masthead and footer, article reading guide, Quick Wins filters, Resources directory, search results, and shared interactive controls. The design decisions are DD-02, DD-03, DD-05, DD-07 through DD-12. The relevant catalog checks are 53, 79–80, 86–87, and 93–94. This change preserves the publication’s established brand and teaching examples.

## Before and after

| Check | Evidence |
| --- | --- |
| Initial layout | Chromium with delayed fonts, scripts and search data measured a maximum cumulative shift of 0.391 across 14 baseline route and URL-state checks. Quick Wins inserted its controls after paint, narrow article layouts collapsed the reading guide after paint, Resources inserted filter and shortlist controls, and search moved the footer as results arrived. |
| Candidate layout | Chromium recorded zero unexpected shifts across 70 release routes and URL states at each of 390, 820 and 1440 CSS pixels with fonts, images, scripts and search data delayed. The sample included direct fragments, filtered URLs and the missing-page response. The working copy, which includes unpublished editorial changes, also recorded zero across its 75 checks per width. |
| Brand and composition | Comparing masthead captures at 390, 820 and 1440 pixels confirmed the four gradient bars, italic lettering, star, ruled caption and existing navigation layout. The SVG reserves its responsive masthead or compact footer dimensions before the asset loads. WebKit captures confirmed the gradients, and Chromium forced-colors captures confirmed the system-colored lettering and star. |

## Checklist evidence

- Fonts are still served locally. First-paint faces are preloaded, and optional display keeps fallback text in place if a font misses its initial loading window. The three font URLs have a seven-day freshness lifetime followed by revalidation on both hosts.
- Quick Wins and Resources restore filter state before paint in browsers that support render blocking. The article reading guide initializes at its current breakpoint before paint. Search results fill space above the footer without waiting for their network request to render the page. Existing native links, fragment targets, GET forms, and no-JavaScript reading and browsing paths remain available.
- The crossfade was exercised on real document navigation in Chromium and WebKit with motion enabled and reduced. The transition overlay allows pointer events to reach the new page, and browser coverage includes JavaScript-disabled navigation. Hover tests check color feedback, stable target geometry and clean button and icon decoration. Keyboard focus stays immediate, and embedded teaching examples retain their own interaction styles.
- The repository browser coverage includes WCAG scans, 320-pixel reflow, text enlargement, keyboard use, reduced motion, forced colors, clipboard fallback, unavailable storage and the Home WebGL fallback. The Studio interface, editorial content, and specimen controls are outside the change scope. Physical-device testing, assistive-technology testing and real-user layout-shift telemetry were outside this review. WebKit does not expose the Layout Instability API, so its visual review and interaction checks complement Chromium’s measurements.

Release checks use the production build and browser suites. The [deployment guide](../deployment.md) describes the live verification and release path.

## Form hover follow-up

The masthead, search page, Quick Wins workbench and Resources directory use the existing 150 ms color transition for field borders and secondary actions. Before this change the fields had static borders, and recovery buttons had no distinct hover color. Desktop Chromium and WebKit checks verified hover and pointer exit with stable control bounds on fields, topic controls and recovery buttons. The targeted browser suite passed all 18 checks, including form actions and 320 px accessibility scans. Keyboard focus appeared immediately, touch emulation kept the native behavior, reduced motion used instant feedback, and Chromium forced-colors mode used system colors. This follows DD-01 and DD-12 and catalog checks 79–80, 86–87 and 93–94. The change is limited to public UI styles. Physical-device and assistive-technology checks were outside this review.
