# The Cascade Lounge · Background animation only

Give Codex `CODEX-BACKGROUND-ONLY.md` and this folder. The guide authorizes only the existing background animation; all content, logo, fonts, foreground styling, layout and functionality must stay unchanged.

This package contains only the guide, original background image, effect fields and background renderer helpers. It includes no replacement page, hero content, logo, fonts, stylesheet or new controls. The renderer takes an existing canvas and image; the receiving Codex must integrate it into the existing background without changing the surrounding site.

For reference: `const renderer = new PhotoRenderer(canvas, image)` after the image loads, followed by `renderer.render(seconds, amount)` where amount is 0–1; call `renderer.destroy()` on unmount. Import `PhotoRenderer` from `./background-renderer.js`. All helpers are native ES modules with no runtime packages. Preserve the host image fit/crop and follow the guide’s lifecycle and accessibility constraints.

Motion revision 2 makes all three effects visible at normal viewing size: taller, faster steam; stronger warm lamp exposure and reflected illumination; and leaf-outline sway capped at 7.5 source pixels. It keeps the original background image unchanged and protects nearby fixed objects. No content, logo, font, layout or control changes are authorized. The rendering helpers are checked in Chrome and WebKit. Integration into the production site still requires the preservation checks in the guide; this package does not claim that host integration has already been tested.
