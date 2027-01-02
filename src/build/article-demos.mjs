import { escapeHtml as e } from './content.mjs';
import { gridHomepageDemos } from './layout-demos/grid-homepage.mjs';

const check = (id, text, checked = false) => `<label class="ad-control"><input type="checkbox" id="${id}"${checked ? ' checked' : ''}><span>${text}</span></label>`;
const sample = (text = 'A little room for good ideas.') => `<div class="ad-sample">${text}</div>`;
export const articleDemos = {
  ...gridHomepageDemos,
  'css-logical-properties': {
    help: 'Switch to Arabic and watch the border follow the first word.',
    support: 'border-inline-start: 1px solid',
    fallback: 'The notices keep their reading directions even if the browser omits the border.',
    html: `<input type="checkbox" id="ad-arabic"><label class="ad-control" for="ad-arabic">Show Arabic</label>
      <p class="ad-notice" lang="en" dir="ltr">The second set starts at nine.</p>
      <p class="ad-notice" lang="ar" dir="rtl">تبدأ الفقرة الثانية في التاسعة.</p>`,
    css: `.ad-notice {
  border-inline-start: 0.375rem solid #a3440c;
  padding-inline-start: 1rem;
  text-align: start;
  overflow-wrap: anywhere;
}

#ad-arabic:checked ~ .ad-notice[lang="en"],
#ad-arabic:not(:checked) ~ .ad-notice[lang="ar"] {
  display: none;
}`,
  },
  'when-is-modern-css-ready-for-production': {
    help: 'Toggle line balancing and compare where the heading breaks. At some widths the breaks may already be even.',
    fallback: 'Ordinary wrapping keeps the full heading readable when balancing is unavailable.',
    support: 'text-wrap: balance',
    html: `<input type="checkbox" id="ad-balance"><label for="ad-balance" class="ad-control">Balance lines</label>
      <h4 class="ad-headline">When is modern CSS ready for production?</h4>`,
    css: `.ad-headline {
  max-inline-size: 32ch;
}

#ad-balance:checked ~ .ad-headline {
  text-wrap: balance;
}

@supports not (text-wrap: balance) {
  #ad-balance, #ad-balance + label { display: none; }
}`,
  },
  'scroll-state': {
    help: 'Swipe the shelf or focus it and use the arrow keys.',
    html: `<label class="ad-control ad-snap-toggle"><input type="checkbox" id="ad-snap-highlight" checked><span>Highlight the snapped card</span></label>
      <div class="ad-shelf" tabindex="0" role="region" aria-label="Scrollable CSS reading shelf">
        ${[
          ['Layout', 'Container query units', 'Size a component relative to the space it actually has.'],
          ['Interaction', 'Scroll snap', 'Give a scrollable list natural places to come to rest.'],
          ['Style', 'Color mixing', 'Blend colors in a color space you choose.'],
        ].map(([topic, title, description]) => `<div class="ad-shelf-card"><div class="ad-shelf-entry"><span class="ad-shelf-topic">${topic}</span><h4>${title}</h4><p>${description}</p><span class="ad-snap-label">Snapped into place</span></div></div>`).join('')}
      </div>`,
    css: `.ad-shelf-card {
  container-name: shelf-card;
  container-type: scroll-state;
  scroll-snap-align: center;
  flex: 0 0 var(--card-width);
}

.ad-shelf-card:first-child { scroll-snap-align: start; }
.ad-shelf-card:last-child { scroll-snap-align: end; }

.ad-shelf-entry { border: 2px solid #bca17c; }
.ad-snap-label { visibility: hidden; }

@container shelf-card scroll-state(snapped: x) {
  .ad-scroll-state:has(#ad-snap-highlight:checked) .ad-shelf-entry {
    border-color: #a3440c;
  }
  .ad-scroll-state:has(#ad-snap-highlight:checked) .ad-snap-label {
    visibility: visible;
  }
}

.ad-shelf {
  --card-width: clamp(42%, 30rem, 82%);
  display: flex;
  gap: .75rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}

@supports not (container-type: scroll-state) {
  .ad-scroll-state .ad-snap-toggle { display: none; }
}`,
    support: 'container-type: scroll-state',
    fallback: 'The cards still snap into place. The highlight requires scroll-state query support.',
  },
  specificity: {
    help: 'Enable a class rule, an ID rule, or both. The stronger selector determines the invitation’s border and message.',
    html: `${check('ad-class-rule','Enable the class rule',true)}${check('ad-id-rule','Enable the ID rule')}<div class="ad-specificity-target" id="ad-invitation"><strong>You’re always welcome.</strong><p class="ad-class-winner">Class rule wins</p><p class="ad-id-winner">ID rule wins</p></div>`,
    css: `.ad-specificity .ad-specificity-target { border: 4px solid #49604c; }

.ad-specificity:has(#ad-class-rule:checked) .ad-specificity-target {
  border-color: #a3440c;
}

.ad-specificity:has(#ad-id-rule:checked) #ad-invitation {
  border-color: #20372b;
}

.ad-class-winner, .ad-id-winner { display: none; }

.ad-specificity:has(#ad-class-rule:checked):not(:has(#ad-id-rule:checked)) .ad-class-winner,
.ad-specificity:has(#ad-id-rule:checked) .ad-id-winner { display: block; }`,
  },
  'style-queries': {
    help: 'Choose a warm context. A custom property carries that context to the nested invitation.',
    html: `${check('ad-warm','Use the warm context')}<div class="ad-style-context"><div class="ad-style-card"><h4>Make yourself at home.</h4><p>One component, styled by its surroundings.</p></div></div>`,
    css: `.ad-style-context { --lounge-mood: quiet; }

.ad-style-queries:has(#ad-warm:checked) .ad-style-context {
  --lounge-mood: warm;
}

.ad-style-context .ad-style-card { padding: 1.5rem; background: #e7ecdf; border: 3px solid #49604c; }

@container style(--lounge-mood: warm) {
  .ad-style-context .ad-style-card { padding: 2.5rem; background: #faecda; border-color: #a3440c; }
}`,
    fallback: 'The base invitation stays readable. Style-query support varies independently of size queries; compare the two states in your target browser.',
  },
  'popovers-anchors': {
    help: 'Open the reading note. Click outside or press Escape to dismiss the native popover.',
    html: `<button type="button" popovertarget="ad-reading-note" class="ad-anchor-trigger">Open reading note</button><div id="ad-reading-note" popover><h4>A note worth keeping.</h4><p>The browser handles the overlay and dismissal.</p><button type="button" popovertarget="ad-reading-note" popovertargetaction="hide">Close note</button></div>`,
    css: `.ad-anchor-trigger { anchor-name: --reading-note; }

#ad-reading-note {
  max-inline-size: min(22rem, calc(100vw - 2rem));
  padding: 1.5rem;
  background: #faecda;
  color: #20372b;
}

@supports (position-area: block-end) {
  #ad-reading-note {
    position-anchor: --reading-note;
    position-area: block-end;
    position-try-fallbacks: flip-block, flip-inline;
    margin: .5rem;
  }
}`,
    support: 'position-area: block-end',
    fallback: 'The native popover uses its default placement when anchor positioning is unavailable. Browsers without popovers show the note in normal flow.',
  },
  'page-transitions': {
    help: 'Switch between the collection and reading views. View Transitions connects the two states when available.',
    html: `<div class="ad-page-view"><p class="ad-page-caption">The collection</p><h4 class="ad-page-title">A little room for good ideas.</h4><p class="ad-page-description">An invitation to read something new.</p></div><button type="button" data-ad-action="page" hidden>Open reading view</button><noscript><p>The collection view stays readable without JavaScript.</p></noscript>`,
    css: `.ad-page-view { view-transition-name: lounge-reading-view; }

.ad-page-transitions[data-reading="true"] .ad-page-view { padding-block: 3rem; background: #20372b; color: #fff9eb; }

::view-transition-group(lounge-reading-view) { animation-duration: .3s; }

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*) { animation: none !important; }
}`,
    fallback: 'Without View Transitions, the button changes views immediately. This is a same-document navigation preview; real article routes remain normal links.',
  },
  'modern-resets': {
    help: 'Compare content-box with border-box. Both frames request the same width and padding.',
    html: `${check('ad-reset','Apply a minimal baseline')}<div class="ad-reset-frame"><div class="ad-reset-box"><h4>Room, measured.</h4><p>Padding belongs inside this frame when border-box is enabled.</p><button type="button">A native control</button></div></div><p>The baseline also removes the heading’s default margin and lets the button inherit its font.</p>`,
    css: `.ad-reset-box { box-sizing: content-box; width: 75%; padding: 1.5rem; border: 3px solid #a3440c; }

.ad-modern-resets:has(#ad-reset:checked) .ad-reset-box,
.ad-modern-resets:has(#ad-reset:checked) .ad-reset-box * { box-sizing: border-box; }

.ad-modern-resets:has(#ad-reset:checked) .ad-reset-box h4 { margin: 0; }

.ad-modern-resets:has(#ad-reset:checked) .ad-reset-box button { font: inherit; }`,
  },
  subgrid: {
    help: 'Toggle shared tracks. The longer description shows why nested cards benefit from subgrid.',
    html: `${check('ad-subgrid','Share row tracks',true)}<div class="ad-grid">${['A quiet corner','Something worth reading','Stay a while'].map((title,i)=>`<div class="ad-grid-card"><h4>${title}</h4><p>${i===1?'A longer description takes a little more room, while the other cards keep their copy short.':'A good idea, close at hand.'}</p><span>Reading notes</span></div>`).join('')}</div>`,
    css: `.ad-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }

.ad-grid-card { display: grid; grid-row: span 3; grid-template-rows: auto 1fr auto; gap: 1rem; }

.ad-subgrid:has(#ad-subgrid:checked) .ad-grid-card { grid-template-rows: subgrid; }

@media (max-width: 40rem) { .ad-grid { grid-template-columns: minmax(0, 1fr); } }`,
    support: 'grid-template-rows: subgrid',
    fallback: 'Independent grids keep all card content readable when shared subgrid tracks are unavailable.',
  },
  'text-margin-trim': {
    help: 'Toggle text-edge trimming and compare the line boxes against the specimen borders. The current CSS property is text-box-trim.',
    html: `${check('ad-trim','Trim the second specimen')}<div class="ad-type-specimen">Good ideas.</div><div class="ad-type-specimen ad-trimmed">Good ideas.</div><p>The first line box is unchanged. The second uses cap-height and alphabetic-baseline edges when supported.</p>`,
    css: `.ad-type-specimen { font: 500 2.75rem/1.7 Newsreader, Georgia, serif; border-block: 2px solid #a3440c; margin-block: 1.5rem; }

.ad-text-margin-trim:has(#ad-trim:checked) .ad-trimmed {
  text-box-trim: trim-both;
  text-box-edge: cap alphabetic;
}`,
    support: 'text-box-trim: trim-both',
    fallback: 'Both specimens retain their original line boxes in this browser. The article’s older property name needs editorial review.',
  },
  'css-custom-properties': {
    help: 'Switch the outer accent, then give the nested component an independent accent.',
    result: 'The nested border follows the outer accent until a local declaration supplies a different value.',
    fallback: 'The default accent remains visible in browsers without support for :has().',
    support: 'selector(:has(*))',
    html: `${check('ad-accent-scope','Switch the outer accent')}${check('ad-accent-override','Override the nested accent')}<div class="ad-variable-scope"><strong>Outer scope</strong><div class="ad-variable-child"><strong>Nested component</strong><span class="ad-variable-inherited">Inherits the outer accent</span><span class="ad-variable-override">Uses a local override</span></div></div>`,
    css: `.ad-variable-scope {
  --scope-accent: #a44925;
}

.ad-css-custom-properties:has(#ad-accent-scope:checked) .ad-variable-scope {
  --scope-accent: #426747;
}

.ad-css-custom-properties:has(#ad-accent-override:checked) .ad-variable-child {
  --scope-accent: #675086;
}

.ad-variable-scope, .ad-variable-child {
  border-inline-start: .4rem solid var(--scope-accent);
  padding: .65rem .8rem;
  background: #fff9eb;
}

.ad-variable-child { margin-block-start: .6rem; }
.ad-variable-inherited { display: block; }
.ad-variable-override { display: none; }
.ad-css-custom-properties:has(#ad-accent-override:checked) .ad-variable-inherited { display: none; }
.ad-css-custom-properties:has(#ad-accent-override:checked) .ad-variable-override { display: block; }

@supports not selector(:has(*)) {
  .ad-css-custom-properties .ad-control { display: none; }
}`,
  },
  'flexbox-real-world-layouts': {
    help: 'Toggle wrapping to see the same cards share one scrollable line or move onto additional lines.',
    result: 'Cards preserve their preferred width and form another line when they run out of space.',
    fallback: 'Cards wrap by default. The checkbox changes wrapping in browsers that support :has().',
    support: 'selector(:has(*))',
    html: `${check('ad-flex-wrap','Allow cards to wrap',true)}<div class="ad-flexbox-lines" tabindex="0" role="region" aria-label="Flexbox wrapping example">${['Articles', 'Quick Wins', 'Resources', 'Guides', 'Patterns'].map(label=>`<span>${label}</span>`).join('')}</div>`,
    css: `.ad-flexbox-lines {
  display: flex;
  flex-wrap: wrap;
  gap: .75rem;
  max-inline-size: 30rem;
  overflow-x: auto;
}

.ad-flexbox-lines > span {
  flex: 0 0 min(100%, 9rem);
  padding: .75rem;
  background: #e7ecdf;
}

.ad-flexbox-real-world-layouts:has(#ad-flex-wrap:not(:checked)) .ad-flexbox-lines {
  flex-wrap: nowrap;
}

@supports not selector(:has(*)) {
  .ad-flexbox-real-world-layouts .ad-control { display: none; }
}`,
  },
  'flex-safe': {
    help: 'Add more invitations, then choose safe centering. Overflow should begin where the first item stays reachable.',
    html: `${check('ad-safe','Use safe centering',true)}${check('ad-more-items','Add more invitations')}<div class="ad-flex-row" tabindex="0" role="region" aria-label="Scrollable alignment comparison">${Array.from({length:7},(_,i)=>`<span${i>2?' class="ad-extra"':''}>Idea ${i+1}</span>`).join('')}</div>`,
    css: `.ad-flex-row { display: flex; justify-content: center; gap: .75rem; overflow: auto; max-inline-size: 24rem; }

.ad-flex-row > span { flex: 0 0 6rem; padding: 1rem; background: #e7ecdf; }

.ad-flex-safe:has(#ad-safe:checked) .ad-flex-row { justify-content: safe center; }

.ad-flex-safe .ad-extra { display: none; }

.ad-flex-safe:has(#ad-more-items:checked) .ad-extra { display: block; }`,
  },
  'color-mix': {
    help: 'Adjust the amber proportion. Compare two real CSS color spaces; the labels stay readable independently of the swatches.',
    html: `<div data-ad-enhancement hidden><label class="ad-control" for="ad-mix">Amber proportion <output for="ad-mix">35%</output></label><input id="ad-mix" type="range" min="0" max="100" value="35" data-ad-property="--mix" data-ad-unit="%"></div><noscript><p>Static comparison: 35% amber in each color space.</p></noscript><div class="ad-swatches"><div><span class="ad-swatch ad-srgb"></span><strong>sRGB</strong></div><div><span class="ad-swatch ad-oklch"></span><strong>OKLCH</strong></div></div>`,
    css: `.ad-color-mix { --mix: 35%; }

.ad-swatch { display: block; block-size: 8rem; background: #49604c; border: 1px solid #49604c; }

.ad-srgb { background: color-mix(in srgb, #efb185 var(--mix), #20372b); }

.ad-oklch { background: color-mix(in oklch, #efb185 var(--mix), #20372b); }`,
    support: 'background: color-mix(in oklch, red, blue)',
    fallback: 'Fixed green swatches remain visible here. Color mixing does not guarantee text contrast; labels use a separate fixed palette.',
  },
  'smart-selectors': {
    help: 'Include a cover image. :has() notices the content; :is() groups matching elements and :where() keeps the baseline selector gentle.',
    html: `<div data-ad-enhancement hidden>${check('ad-include-image','Include a cover image',true)}</div><div class="ad-selector-card"><img src="/assets/lounge-reading-nook.webp" alt="Warm lounge reading corner" width="1440" height="960"><h4>Good ideas belong here.</h4><p>A card that notices its own content.</p></div>`,
    css: `.ad-smart-selectors :where(.ad-selector-card) { border: 2px solid #49604c; padding: 1rem; }

.ad-selector-card :is(h4, p) { margin-block: .75rem; }

.ad-selector-card:has(img) { border-color: #a3440c; border-width: 5px; }

.ad-selector-card img { max-block-size: 10rem; inline-size: 100%; object-fit: cover; }`,
  },
  'calc-size': {
    help: 'Ask for extra room around an intrinsically sized note. Supported browsers calculate from auto instead of guessing a fixed height.',
    html: `${check('ad-extra-room','Give this note extra room')}<div class="ad-intrinsic"><h4>A note worth keeping.</h4><p>The content determines the starting height.</p></div>`,
    css: `.ad-intrinsic { block-size: auto; padding: 1rem; border: 2px solid #a3440c; transition: block-size .35s; }

.ad-calc-size:has(#ad-extra-room:checked) .ad-intrinsic {
  block-size: calc-size(auto, size + 4rem);
}

@media (prefers-reduced-motion: reduce) { .ad-intrinsic { transition: none; } }`,
    support: 'block-size: calc-size(auto, size + 4rem)',
    fallback: 'calc-size() is unavailable here. The note keeps its ordinary content-based height rather than clipping content.',
  },
  'the-layer-rule': {
    help: 'Compare two declared layer orders. The selectors are identical in strength; the order of the layers decides the border.',
    html: `${check('ad-layer-order','Put the base layer last')}<div class="ad-layer-standard">Utilities last · amber border</div><div class="ad-layer-reversed">Base last · green border</div>`,
    css: `@layer lounge-base, lounge-utilities;
@layer lounge-utilities-first, lounge-base-last;

@layer lounge-base { .ad-layer-standard { border: 4px solid #20372b; } }
@layer lounge-utilities { .ad-layer-standard { border: 4px solid #a3440c; } }

@layer lounge-utilities-first { .ad-layer-reversed { border: 4px solid #a3440c; } }
@layer lounge-base-last { .ad-layer-reversed { border: 4px solid #20372b; } }

.ad-layer-reversed { display: none; }
.ad-the-layer-rule:has(#ad-layer-order:checked) .ad-layer-standard { display: none; }
.ad-the-layer-rule:has(#ad-layer-order:checked) .ad-layer-reversed { display: block; }`,
    fallback: 'This example uses normal declarations. Important declarations reverse layer precedence; unlayered normal styles also have different precedence.',
  },
  'transition-behavior': {
    help: 'Show and hide the note. Supporting browsers coordinate opacity with the discrete display change.',
    html: `${check('ad-note-open','Show reading note',true)}<div class="ad-discrete-note"><h4>Stay a little longer.</h4><p>A gentle entrance, and an unhurried goodbye.</p></div>`,
    css: `.ad-discrete-note {
  display: none;
  opacity: 0;
  transition: opacity .35s, display .35s allow-discrete;
}

.ad-transition-behavior:has(#ad-note-open:checked) .ad-discrete-note { display: block; opacity: 1; }

@starting-style {
  .ad-transition-behavior:has(#ad-note-open:checked) .ad-discrete-note { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) { .ad-discrete-note { transition: none; } }`,
    support: 'transition-behavior: allow-discrete',
    fallback: 'The checkbox still opens and closes the note immediately when discrete transitions are unsupported.',
  },
  'sibling-index': {
    help: 'Switch between seven and forty notes and replay the decorative entrance. Every line of text is readable immediately.',
    html: `<button type="button" data-ad-action="batch" hidden>Show forty notes</button><button type="button" data-ad-action="replay" hidden>Replay decoration</button><ol class="ad-notes" tabindex="0" aria-label="Reading notes">${Array.from({length:7},(_,i)=>`<li>Reading note ${i+1}: a good idea is ready.</li>`).join('')}</ol>`,
    css: `.ad-notes { max-block-size: 18rem; overflow: auto; }

.ad-notes li { position: relative; padding-inline-start: .75rem; }

@supports (animation-delay: calc(min(sibling-index(), 5) * 40ms)) {
  .ad-notes.ad-replay li::before {
    content: '';
    position: absolute;
    inset: .2rem auto .2rem 0;
    inline-size: 3px;
    background: #a3440c;
    animation: lounge-note .25s both;
    animation-delay: calc((min(sibling-index(), 5) - 1) * 40ms);
  }
}

@keyframes lounge-note { from { transform: scaleY(0); } to { transform: scaleY(1); } }

@media (prefers-reduced-motion: reduce) { .ad-notes li::before { animation: none !important; } }`,
    support: 'animation-delay: calc(min(sibling-index(), 5) * 40ms)',
    fallback: 'This browser shows a static, fully readable list. The motion budget is capped at the fifth note when sibling-index() is supported.',
  },
};

const effects = {
  'scroll-state': 'When a card snaps into place, a scroll-state query highlights it and shows a “Snapped into place” label.',
  specificity: 'The invitation border and winner label reveal which of the two competing selectors wins.',
  'page-transitions': 'The collection changes into a reading preview, with a shared named view and a native transition when supported.',
  'modern-resets': 'The box changes how it accounts for padding and borders; heading margins and the native control font adopt a minimal baseline.',
  'color-mix': 'Two swatches respond to the same amber proportion, showing the difference between sRGB and OKLCH mixing.',
  'smart-selectors': 'Adding a cover changes the border through :has(); the CSS shows :is() grouping and a low-specificity :where() baseline.',
};
for (const [id,result] of Object.entries(effects)) articleDemos[id].result = result;

export function renderArticleDemo(id) {
  const demo = articleDemos[id];
  return `<div class="article-demo ad-${id}" data-article-demo="${id}"><p class="ad-help">${e(demo.help)}</p><div class="ad-workbench">${demo.html}</div>${demo.fallback ? `<p class="ad-fallback"${demo.support ? ` data-ad-support="${e(demo.support)}"` : ''}>${e(demo.fallback)}</p>` : ''}</div>`;
}

export const demoStyles = `
.article-demo { padding:clamp(1rem,3vw,2.5rem); border:1px solid #7e8b6d; border-radius:1rem; background:#faecda; color:#20372b; min-width:0; }
.article-demo .ad-help { max-width:70ch; margin-bottom:1.5rem; }
.article-demo .ad-workbench { min-width:0; }
.article-demo h4 { font:500 1.7rem/1.15 Newsreader,Georgia,serif; margin:0 0 .75rem; overflow-wrap:anywhere; }
.article-demo p { margin-block:.75rem; }
.article-demo .ad-control { display:inline-flex; gap:.65rem; align-items:center; min-height:44px; margin:0 1rem 1rem 0; font-size:1rem; }
.article-demo .ad-control { max-inline-size:100%; flex-wrap:wrap; }
.article-demo .ad-control > span { flex:1; min-inline-size:0; }
.article-demo input[type=checkbox] { flex:none; padding:0; inline-size:1.2rem; min-height:1.2rem; block-size:1.2rem; accent-color:#a3440c; }
.article-demo button { padding:.65rem 1rem; min-height:44px; border:1px solid #49604c; border-radius:.5rem; background:#20372b; color:#fff9eb; font:600 1rem/1.3 'DM Sans',sans-serif; margin:.25rem .5rem .75rem 0; cursor:pointer; }
.article-demo .ad-fallback { font-size:.875rem; border-top:1px solid #b4b799; padding-top:1rem; }
.article-demo input[type=range] { inline-size:min(100%,28rem); padding:0; accent-color:#a3440c; min-height:44px; }
.article-demo .ad-specificity-target,.article-demo .ad-style-card,.article-demo .ad-grid-card,.article-demo .ad-selector-card,.article-demo .ad-discrete-note,.article-demo .ad-page-view,.article-demo .ad-layer-standard,.article-demo .ad-layer-reversed { padding:1.5rem; background:#fff9eb; border-radius:.6rem; }
.article-demo .ad-reset-frame { overflow:auto; padding:1rem; background:#e7ecdf; }
.article-demo .ad-reset-box h4 { margin-block:1.33em; }
.article-demo .ad-reset-box button { font:13px Arial,sans-serif; }
.article-demo .ad-grid-card { min-width:0; }
.article-demo .ad-swatches { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; margin-block:1rem; }
.article-demo .ad-notes { padding-inline:1.5rem; }
.article-demo .ad-notes li { margin-block:.75rem; }
.home-composition .article-demo :focus-visible { outline-color:#a3440c; }
@media(forced-colors:active) { .article-demo,.article-demo .ad-workbench,.article-demo .ad-workbench * { background:Canvas; color:CanvasText; border-color:CanvasText; } }
` + Object.values(articleDemos).map(demo => demo.css).join('\n\n');
