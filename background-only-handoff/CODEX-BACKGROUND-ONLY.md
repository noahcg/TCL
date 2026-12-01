# Codex handoff: animate the existing background only

## Non-negotiable scope

**The only permitted user-visible change is animation within the existing homepage background image: coffee steam, warm lamp illumination, and very slight leaf movement. Everything else must remain exactly as it is.**

This is a background enhancement to the existing site. Do not replace the homepage, rebuild the hero, or reproduce a demonstration page or screenshot. This restriction overrides any earlier handoff or example that suggests a redesign, typography change, new content, or a different layout.

Do not modify, replace, add, remove, restyle, or reposition:

- Any text, headline, tagline, article, card, section, or other content.
- The logo, wordmark, decorative brand marks, or icons.
- Fonts, font files, font imports, font weights, sizes, spacing, or line heights.
- Navigation, search, links, buttons, labels, routes, forms, or their behavior.
- Page/hero dimensions, margins, padding, alignment, content order, breakpoints, or responsive layout.
- Global styles, design tokens, foreground colors, borders, theme settings, metadata, or unrelated functionality.

Do not add visible controls, a pause button, explanatory copy, badges, a new status message, or other interface elements. Do not install a new animation dependency. Preserve existing unrelated work.

## What may change

Change only the existing background image implementation and the minimum background-specific assets, rendering code, styles, and initialization imports needed to animate it. Editing the current hero file is allowed only for that narrowly scoped wiring; its content and layout must stay unchanged.

Use the included original `tcl-homepage-background.webp` without re-encoding or redesigning it. Its dimensions are 1672 × 941 and its SHA-256 is:

```text
de6b6704ade7358f5bfbe429944ae1c951ff954fd3340a62ee88c207ad39bc95
```

Retain the existing background crop, scale, position, opacity, sizing, and responsive behavior. Align the effect layer to those existing settings. Do not change the crop or move content to accommodate the animation. The original static image must remain the fallback.

The supplied code is background rendering material:

- `background-renderer.js`: renders into a supplied canvas; it creates no page content, controls, or styles.
- `scene-shaders.js` and `scene-config.js`: localized steam, light, and leaf effects in original-image coordinates.
- `assets/scene-masks.svg`: optional tuning reference; do not display it on the site.

These files are references/helpers for integration into the actual existing background. They are not a replacement page or hero template. No demo page, logo, font, presentation stylesheet, or content template is included or authorized.

## Implement the animation

1. Read applicable repository instructions and inspect the current homepage/background before editing. Record the current appearance and existing changes.
2. Locate the actual background layer. Reuse its existing structure and styling wherever possible. Add only decorative background elements when needed, behind the existing content. They must be hidden from assistive technology, non-focusable, and unable to intercept clicks or touches.
3. Animate clearly visible rising/curling steam, discernible warm brightness fluctuations localized to the lamp/nearby reflection, and gentle but visible independent leaf swaying. All three effects must read at normal viewing size; do not tune them so low that movement is apparent only in pixel comparisons or enlarged crops. Use the revised supplied motion settings: up to 7.5 source pixels of leaf displacement, broader leaf fields, a taller/faster steam plume, and stronger localized lamp exposure changes. Keep the pot, furniture, artwork, room, and all foreground content fixed. Avoid whole-image motion, global recoloring, abrupt flashes, and exaggerated pulsing.
4. Scope any new CSS exclusively to the new background elements. Do not apply a new class or rule that changes inherited font, color, line height, layout, stacking of existing content, or page dimensions. Read existing image-fit and positioning rules and match them exactly.
5. Preserve reduced-motion and static fallbacks. Suspend drawing offscreen and in hidden tabs, and release resources when the page unmounts. Keep rendering bounded and lightweight.

## Accessibility without changing the interface

Respect `prefers-reduced-motion` on load and live changes. Reduced motion, JavaScript failure, or GPU failure must leave the original static background.

If the site already provides a suitable accessible pause/motion setting, connect the background to its existing behavior without changing its text, appearance, placement, or other functionality. Do not introduce a new visible control or a hidden keyboard-only substitute.

If no suitable existing pause mechanism is available, do not silently ship an automatically looping animation longer than five seconds. Use a static fallback or an animation that stops within five seconds, and report that limitation. Do not expand the interface to solve it. See [WCAG 2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide).

Treat TCL specification v2.15, its roadmap through v3.0, and WCAG 2.2 AA as compatibility and accessibility requirements within this background-only scope. They do not authorize redesigns, additional content, or roadmap features.

## Required verification

- Review the final diff: changes must be limited to background assets/rendering and essential background wiring. Remove unrelated edits before delivery.
- Compare the page before and after with animation disabled: the page must look identical, including background crop and all foreground content.
- Confirm that all non-background text, markup, attributes, fonts, computed styles, sizes, positions, links, and interactions remain unchanged. A background data hook or essential module import is the only permitted incidental markup change.
- With animation enabled, visible differences must be confined to the cup steam, lamp illumination, and leaves. Verify alignment at the site's existing desktop, tablet, and phone breakpoints without changing those breakpoints.
- Run the repository's applicable checks. Check reduced motion, static fallback, suspension, and any existing pause integration. Report checks that could not be performed.

Deliver a minimal patch and a short list of background-related files changed. Explicitly confirm that no content, logo, font, foreground styling, navigation, or layout was changed. Do not publish or deploy unless the owner separately requests it.
