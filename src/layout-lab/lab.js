import { inspections } from './flexbox-annotations.js';
import { fillSlots, previewCSS } from './slots.js';

const observers = new Map();
const resize = new ResizeObserver(entries => {
  for (const {target} of entries) observers.get(target)?.();
});
const px = n => Number(n.toFixed(1));
function initialize(figure) {
  const host = figure.querySelector('.lab-host');
  const sample = host.shadowRoot?.querySelector('.sample');
  if (!sample || !('adoptedStyleSheets' in host.shadowRoot)) return;
  const model = JSON.parse(figure.querySelector('.lab-model').content.textContent);
  const controls = figure.querySelector('.lab-controls');
  const stage = figure.querySelector('.lab-stage');
  const viewport = figure.querySelector('.lab-window');
  const width = controls.querySelector('[data-width]');
  const height = controls.querySelector('[data-height]');
  const presets = Array.from(controls.querySelectorAll('[data-preset]'));
  const selects = model.controls.map(({key}) => controls.querySelector(`[data-choice="${CSS.escape(key)}"]`));
  const htmlCode = figure.querySelector('[data-language="html"] code');
  const slots = Array.from(figure.querySelectorAll('[data-slot]'));
  const widthMeasure = controls.querySelector('.lab-measure');
  const readout = controls.querySelector('.lab-readout');
  const status = controls.querySelector('[data-status]');
  const announceItemWidths = figure.dataset.demo === 'flex-grow';
  const original = document.createElement('template');
  const copy = document.createElement('div');
  copy.append(...Array.from(sample.childNodes,node=>node.cloneNode(true)));
  original.content.append(copy);
  if (htmlCode) original.content.append(htmlCode.cloneNode(true));
  const variants = new Map(Array.from(figure.querySelectorAll('template[data-variant]'),t=>[t.dataset.variant,t]));
  const initialKey = '/0'.repeat(model.htmlKeys.length);
  variants.set(initialKey,original);
  let activeKey = initialKey;
  let desiredWidth = model.width;
  let selectedPreset = -1;
  let currentCSS = null;
  let itemWidths;
  let widthsBeforeInput;
  let widthAnnouncement;
  let measurement = '';
  const sheet = new CSSStyleSheet();

  function presetWidths() {
    const min = Number(width.min), max = Number(width.max);
    return max > 560 ? [Math.max(min,280),Math.max(min,560),max] : [min,Math.round((min+max)/2),max];
  }

  function measure() {
    const room = Math.floor(stage.clientWidth);
    if (!room) return;
    if (width) {
      width.max = Math.min(model.max,room);
      width.min = Math.min(model.min,Number(width.max));
      width.value = Math.min(desiredWidth,Number(width.max));
      viewport.style.inlineSize = width.value+'px';
    }
    const measured = px(host.getBoundingClientRect().width);
    const parts = [`Preview ${measured} CSS px wide`];
    if (height) parts.push(`${px(viewport.getBoundingClientRect().height)} px high`);
    if (width) {
      widthMeasure.textContent = `${measured} CSS px`;
      const sizes = presetWidths();
      const actual = Number(width.value);
      const active = sizes[selectedPreset] === actual ? selectedPreset : sizes.lastIndexOf(actual);
      width.setAttribute('aria-valuetext',`${measured} CSS pixels`);
      presets.forEach((button,i) => button.setAttribute('aria-pressed',String(i === active)));
    }
    if (height) height.setAttribute('aria-valuetext',height.value+' CSS pixels');
    itemWidths = inspections[model.inspector]?.(sample,measured,parts);
    measurement = parts.join(' · ');
    readout.textContent = width ? parts.slice(1).join(' · ') : measurement;
  }
  function update() {
    const values = {};
    const indices = {};
    for (const [i,control] of model.controls.entries()) {
      const index = Number(selects[i].value);
      indices[control.key] = index;
      Object.assign(values,control.values[index]);
    }
    const key = model.htmlKeys.map(k=>'/'+indices[k]).join('');
    if (key!==activeKey) {
      const [markup,highlighted] = variants.get(key).content.children;
      sample.replaceChildren(...Array.from(markup.childNodes,n=>n.cloneNode(true)));
      if (htmlCode) htmlCode.replaceChildren(...Array.from(highlighted.childNodes,n=>n.cloneNode(true)));
      activeKey = key;
    }
    const css = fillSlots(model.css,values);
    if (css!==currentCSS) {
      sheet.replaceSync(previewCSS(css,model.substitute));
      host.shadowRoot.adoptedStyleSheets = [sheet];
      host.dataset.live = '';
      for (const slot of slots) slot.textContent = values[slot.dataset.slot];
      currentCSS = css;
    }
    if (height) viewport.style.blockSize = height.value+'px';
    measure();
  }
  function cancelWidthAnnouncement() {
    clearTimeout(widthAnnouncement);
    widthsBeforeInput = undefined;
  }

  controls.addEventListener('input',event=>{
    const previousWidths = itemWidths;
    if (event.target===width) {
      desiredWidth = Number(width.value);
      selectedPreset = -1;
    }
    update();
    if (!announceItemWidths) return;
    if (event.target!==width) {
      cancelWidthAnnouncement();
    } else if (itemWidths!==previousWidths) {
      widthsBeforeInput ??= previousWidths;
      clearTimeout(widthAnnouncement);
      widthAnnouncement = setTimeout(() => {
        if (itemWidths!==widthsBeforeInput && itemWidths!==status.textContent) status.textContent = itemWidths;
        widthsBeforeInput = undefined;
      },350);
    }
  });
  controls.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-reset')) {
      selects.forEach(select=>{select.selectedIndex=0;});
      desiredWidth = model.width;
      selectedPreset = -1;
      if (height) height.value = model.height;
      for (const scroller of [stage,viewport]) scroller.scrollTo(0,0);
    } else if (button.hasAttribute('data-preset')) {
      selectedPreset = Number(button.dataset.preset);
      desiredWidth = presetWidths()[selectedPreset];
    } else return;
    if (announceItemWidths) cancelWidthAnnouncement();
    update();
    status.textContent = (button.hasAttribute('data-reset')?'Reset. ':'')+measurement;
  });
  update();
  observers.set(stage,measure);
  resize.observe(stage);
  // Font loading and content changes can also change the space above card footers.
  document.fonts.ready.then(measure);
  controls.hidden = false;
}
for (const figure of document.querySelectorAll('figure[data-demo]:has(.lab-model)')) initialize(figure);
