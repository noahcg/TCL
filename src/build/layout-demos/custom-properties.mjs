import { readFileSync } from 'node:fs';
import { highlightCode } from '../highlight.mjs';
import { codePanel, selectFrame } from './chrome.mjs';

const sections = readFileSync(new URL('../../assets/custom-properties.css', import.meta.url), 'utf8')
  .split(/^\/\* Source: ([a-z-]+) \*\/\s*/m);
const sources = Object.fromEntries(sections.slice(1).flatMap((part, index, parts) =>
  index % 2 === 0 ? [[part, parts[index + 1].trim()]] : []));

const options = entries => entries.map(entry => {
  const [value, label] = Array.isArray(entry) ? entry : [entry, entry];
  return `<option value="${value}">${label}</option>`;
}).join('');
const select = (name, label, entries) => `<label>${label}${selectFrame(`<select name="${name}">${options(entries)}</select>`)}</label>`;
const range = (name, label, value, min, max, step = 1) =>
  `<label class="lab-range"><span class="lab-range-label">${label}<bdi class="lab-measure" data-value="${name}" aria-hidden="true">${value}</bdi></span><input type="range" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
const color = (name, label, value) => `<label>${label}<input type="color" name="${name}" value="${value}"></label>`;
const check = (name, label, checked = false) => `<label class="cp-check"><input type="checkbox" name="${name}"${checked ? ' checked' : ''}>${label}</label>`;
const action = (name, label, value = '') => `<button type="button" data-${name}="${value}">${label}</button>`;
const presets = (label, entries) => `<div class="lab-presets" role="group" aria-label="${label}">${entries.map(entry => {
  const [value, name] = Array.isArray(entry) ? entry : [entry, entry];
  return `<button type="button" data-preset="${value}" aria-pressed="false">${name}</button>`;
}).join('')}</div>`;
const group = (legend, content) => `<fieldset class="lab-group"><legend>${legend}</legend><div class="lab-fields">${content}</div></fieldset>`;
const controls = (title, content, readout) => `<form class="lab-controls cp-controls" aria-label="${title} controls" hidden>${content}<div class="lab-final-controls"><button type="reset" data-reset aria-label="Reset ${title.toLowerCase()}">Reset</button></div>${readout}</form>`;
const themes = [['daylight', 'Daylight'], ['golden', 'Golden Hour'], ['after', 'After Hours'], ['espresso', 'Espresso']];
const widths = ['280', '400', '480', '640', '800'];
const progress = `<div class="cp-record cp-registered" role="img" aria-label="Registered progress, 35%"><span>35%</span></div>`;
const inspection = text => text ? `<div class="lab-readout" data-readout>${text}</div>` : '';
const card = (draggable = false) => `<div class="cp-container"><div class="cp-card"><div class="cp-card-art" aria-hidden="true"></div><div><strong>Layout that fits</strong><p>Give the card room and its image moves beside the text.</p><span class="cp-badge">Layout</span></div></div>${draggable ? '<span class="cp-resize" data-drag aria-hidden="true" hidden>↔</span>' : ''}</div>`;
const collection = `<div class="cp-collection"><strong class="cp-demo-title">Listening shelf</strong><div class="cp-toolbar"><label hidden>Find a record<input type="search" data-search placeholder="Filter by name"></label><span class="cp-badge" data-count>3 records</span><button type="button" data-clear hidden>Clear search</button></div><ul>${[['Blue in Green', 'Ballad · 1959'], ['Maiden Voyage', 'Post-bop · 1965'], ['The Sidewinder', 'Hard bop · 1964']].map(([name, info]) => `<li data-record><strong>${name}</strong><small>${info}</small></li>`).join('')}</ul></div>`;

function app(title) {
  return `<section class="cp-theme cp-app" data-theme="daylight" aria-label="${title}"><header><strong class="cp-demo-title">${title}</strong><nav aria-label="${title} links"><a href="/articles/">Articles</a><a href="/quick-wins/">Quick Wins</a></nav></header>
  <div class="cp-app-content">${card()}
  <div class="cp-tile"><strong>CSS techniques</strong><p>Save a pattern or browse the collection.</p><a class="cp-button" href="/topics/">Browse topics</a> <a class="cp-button cp-secondary" href="/resources/">References</a></div></div>
  <label class="cp-signals" hidden>Reading goal <input type="range" min="0" max="100" value="35" data-goal></label>${progress}<p class="cp-message">The theme applies to this interface.</p></section>`;
}

const demos = {
  inheritance: {
    title: 'Custom property inheritance',
    settings: group('Declarations', color('root', 'Document root', '#a44925') + check('parent-on', 'Override on parent') + color('parent', 'Parent value', '#487053') + check('component-on', 'Override on component') + color('component', 'Component value', '#72548b')),
    stage: `<div class="cp-root"><strong>Document root</strong><span data-node="root">Declared here · #a44925</span><div class="cp-parent"><strong>Parent container</strong><span data-node="parent">Inherited · #a44925</span><div class="cp-component"><strong>Component</strong><span data-node="component">Inherited · #a44925</span></div></div></div>`,
  },
  button: {
    title: 'Button configuration',
    settings: presets('Button presets', ['Primary', 'Secondary', 'Outline', 'Compact', 'Large', 'Pill']) +
      group('Button properties', color('bg', 'Background', '#963c20') + color('fg', 'Text', '#ffffff') +
      range('inline', 'Inline padding (rem)', 1.25, .5, 2, .05) + range('block', 'Block padding (rem)', .75, .25, 1.25, .05) +
      range('radius', 'Radius (rem)', .5, 0, 4, .1) + range('border', 'Border width (px)', 1, 0, 4) +
      range('size', 'Font size (rem)', 1, .875, 1.5, .025) + check('icon', 'Show icon', true) + range('gap', 'Icon spacing (rem)', .5, 0, 1.25, .05)),
    stage: `<div class="cp-button-stage"><a class="cp-button cp-config-button" href="/articles/"><span class="cp-button-icon" aria-hidden="true">→</span> Browse articles</a></div>`,
    readout: 'The sample button uses the default styling.',
  },
  theme: {
    title: 'Theme inheritance',
    settings: group('Theme controls', select('outer', 'Parent theme', themes) + select('inner', 'Nested theme', [['inherit', 'Inherit from parent'], ...themes])),
    controlsFirst: true,
    stage: `<div class="cp-theme cp-theme-boundary" data-theme="daylight">
      <strong>Parent scope <span data-parent-theme>· Daylight</span></strong>
      <div class="cp-theme-samples">
        <div class="cp-theme-sample"><strong>Parent preview</strong><p>Uses the parent theme.</p><span class="cp-theme-accent">--accent</span></div>
        <div class="cp-theme cp-theme-sample cp-nested"><strong>Nested preview</strong><p data-nested-theme role="status">Inherits Daylight from the parent.</p><span class="cp-theme-accent">--accent</span></div>
      </div>
    </div>`,
    source: ['theme', 'theme-example'],
  },
  density: {
    title: 'Layout density',
    settings: range('density', 'Density', 1, .65, 1.5, .05) +
      presets('Density presets', [['.65', 'Compact'], ['1', 'Comfortable'], ['1.5', 'Spacious']]),
    stage: `${collection}`,
    readout: 'Collection padding: 16px. Row padding: 12px. Toolbar gap: 8px at a 16px root size.',
  },
  states: {
    title: 'Component states',
    stage: `<div class="cp-states"><label class="cp-state cp-check" data-state="option"><input type="checkbox">Save this article</label>
      <form class="cp-state cp-validation" data-state="field"><label>Email address<input type="email" required placeholder="you@example.com"></label><button>Check email</button><span data-validation>Enter a valid email address.</span></form>
      <label class="cp-check" data-state-switch hidden><input type="checkbox" checked>Disable sample action</label>
      <button class="cp-state" type="button" data-state="disabled" disabled>Sample action</button><span data-action-status role="status"></span>
      <details class="cp-state" data-state="disclosure"><summary>Reading notes</summary><p>The native disclosure owns the expanded state.</p></details>
      <button type="button" class="cp-state cp-expand" aria-expanded="false" aria-controls="cp-extra-notes" hidden>Extra notes</button><div class="cp-state" id="cp-extra-notes" hidden>JavaScript sets the disclosure state. CSS reads it.</div>
      <nav class="cp-state-nav" aria-label="State example navigation"><a href="#styling-component-states" aria-current="page">Overview</a><a href="#styling-component-states">Examples</a></nav></div>
      `,
    readout: 'Disabled action and current navigation item are styled by their states.',
  },
  typed: {
    title: 'Typed property animation',
    settings: group('Animation', range('progress', 'Target progress (%)', 70, 0, 100) + range('duration', 'Animation duration (ms)', 600, 0, 2000, 50) +
      select('easing', 'Easing', ['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out']) + check('reduce', 'Demonstrate reduced motion') +
      action('play', 'Play animation') + action('angle', 'Rotate gradient')),
    stage: `<div class="cp-records"><div>${progress}<strong>Registered percentage</strong></div><div><div class="cp-record cp-unregistered" role="img" aria-label="Unregistered progress, 35%"><span>35%</span></div><strong>Unregistered percentage</strong></div></div><div class="cp-angle" role="img" aria-label="Decorative gradient angle sample"></div>`,
    readout: 'Both records start at 35%.',
  },
  container: {
    title: 'Container query layout',
    settings: range('width', 'Preview width (px)', 480, 280, 800, 1) +
      presets('Width presets', widths.map(width => [width, width + 'px'])),
    stage: `${card(true)}`,
    readout: 'The layout follows the measured card container.',
  },
  palette: {
    title: 'Accent palette and contrast',
    settings: presets('Accent presets', [['#a44925', 'Terracotta'], ['#326749', 'Forest'], ['#526c9d', 'Slate'], ['#ad7b20', 'Brass']]) +
      group('Accent', color('accent', 'Base accent', '#a44925') + '<label>Hexadecimal color<input name="hex" value="#a44925" maxlength="7" pattern="#[0-9A-Fa-f]{6}" spellcheck="false" aria-describedby="cp-hex-hint"></label><small id="cp-hex-hint">Enter # followed by six hexadecimal digits.</small>'),
    stage: `<div class="cp-palette"><div class="cp-swatches">${['Subtle', 'Muted', 'Base', 'Strong', 'Deep'].map((name, index) => `<div><span data-swatch="${name.toLowerCase()}"></span><strong>${name}</strong><span data-color="${name.toLowerCase()}">${['#f5e3db', '#d6ae9d', '#a44925', '#793417', '#47200f'][index]}</span></div>`).join('')}</div>
      <div class="cp-palette-ui"><strong>New reading list</strong><p>Dark text on the subtle surface</p><a class="cp-button" href="/articles/">White text on deep</a></div></div>`,
    readout: 'The contrast inspector compares the actual preview colors.',
  },
  tokens: {
    title: 'Design token dependencies',
    settings: group('Primitive token', color('primitive', 'Primitive color', '#a44925') + action('reset-group', 'Reset primitive', 'primitive')) +
      group('Semantic token', check('semantic-on', 'Override action color') + color('semantic', 'Action color', '#35694a') + action('reset-group', 'Reset semantic', 'semantic')) +
      group('Component token', check('local-on', 'Override button background') + color('local', 'Button background', '#594784') + action('reset-group', 'Reset component', 'local')),
    stage: `<div class="cp-tokens"><ol><li><strong>Primitive · --orange-600</strong><span data-token="primitive">Declared · #a44925</span></li><li><strong>Semantic · --color-action</strong><span data-token="semantic">Uses primitive · #a44925</span></li><li><strong>Component · --button-bg</strong><span data-token="local">Uses semantic · #a44925</span></li></ol><a class="cp-button cp-token-button" href="/articles/">Rendered button</a></div>`,
    source: ['tokens', 'button'],
  },
  pitfalls: {
    title: 'Custom property pitfalls',
    settings: group('Compare substitutions', check('invalid', 'Supply 20px as a color', true) + check('cycle', 'Create the circular dependency', true) + color('alias', 'Local accent', '#e5af40')),
    stage: `<div class="cp-pitfalls" data-invalid="true" data-cycle="true"><div class="cp-type-comparison"><strong>Unregistered color</strong><span data-pitfall="untyped">Inherited text color</span><strong>Registered color</strong><span data-pitfall="typed">Registered initial color</span></div>
      <div class="cp-alias-comparison"><strong>Alias declared on root</strong><span class="cp-old-alias">Root accent</span><strong>Fallback resolved locally</strong><span class="cp-local-alias">Local accent</span></div>
      <div><strong>Circular dependency</strong><span data-pitfall="cycle">Fallback outline</span></div></div>`,
    readout: 'The browser resolves each value in its declaration scope.',
  },
  system: {
    title: 'Design system playground',
    settings: presets('Configuration presets', [['reading', 'Reading room'], ['night', 'After-hours desk'], ['compact', 'Compact catalogue']]) +
      group('Appearance', select('theme', 'Theme', themes) + check('accent-on', 'Override theme accent') + color('accent', 'Custom accent', '#a44925') + action('reset-group', 'Reset appearance', 'appearance')) +
      group('Layout', range('density', 'Density', 1, .65, 1.5, .05) + range('space', 'Base spacing (px)', 16, 10, 24) + range('radius', 'Corner radius (px)', 0, 0, 24) +
      range('type', 'Typography scale (%)', 100, 90, 125, 5) + range('padding', 'Component padding (px)', 12, 8, 22) + range('width', 'Requested width (px)', 640, 280, 800) + action('reset-group', 'Reset layout', 'layout')) +
      group('Motion', range('duration', 'Animation duration (ms)', 600, 0, 2000, 50) + check('reduce', 'Demonstrate reduced motion') + action('reset-group', 'Reset motion', 'motion')),
    stage: `<div class="cp-system">${app('The Cascade Lounge preview')}</div>`,
    readout: 'Daylight uses its theme accent and the default layout and motion settings.',
    source: ['theme', 'theme-app', 'button', 'container', 'typed', 'system'],
  },
};

export const customPropertiesDemos = new Map(Object.entries(demos).map(([id, spec]) => ['cp-' + id, spec]));
export const hasCustomPropertiesDemos = entry => entry?.demoIds?.some(id => customPropertiesDemos.has(id));

export function renderCustomPropertiesDemo(id) {
  const spec = customPropertiesDemos.get(id);
  const css = (spec.source || [id.slice(3)]).map(section => sources[section]).join('\n\n');
  const readout = inspection(spec.readout);
  const panel = codePanel('css', highlightCode(css, 'css') + '<span data-configuration></span>', {
    open: id === 'cp-inheritance',
    copyLabel: id === 'cp-system' ? 'Copy complete CSS' : 'Copy CSS',
    exampleLabel: spec.title + ' CSS',
  });
  const resizable = ['cp-container', 'cp-system'].includes(id);
  const stage = `<div class="lab-stage"><div class="lab-window cp-stage">${spec.stage}</div></div>`;
  const inspector = spec.settings ? controls(spec.title, spec.settings, readout) : `<div class="lab-controls cp-inspector">${readout}</div>`;
  return `<figure class="layout-demo cp-demo${resizable ? ' lab-resizable' : ''}" data-cp="${id.slice(3)}" aria-label="${spec.title}">
    ${spec.controlsFirst ? inspector + stage : stage + inspector}
    <div class="lab-panels"><div class="lab-source">${panel}</div></div>
  </figure>`;
}
