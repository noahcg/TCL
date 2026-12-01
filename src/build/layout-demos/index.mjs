import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseFragment, serialize } from 'parse5';
import { escapeHtml as e, walk } from '../content.mjs';
import { highlightCode } from '../highlight.mjs';
import { fillSlots, previewCSS, tokenPattern } from '../../layout-lab/slots.js';
import { examples as registry, indexes, markersIn } from './registry.mjs';

const base = '/assets/layout-lab/';
export const usesDemos = entry => Boolean(entry?.demoIds?.length);
const options = spec => (spec.controls || []).map(({key,label,values,group,technical})=>({
  key,label,group,technical,values:values.map(value=>typeof value === 'string' ? { label:value, [key]:value } : value),
}));
const defaults = spec => Object.assign({},...options(spec).map(control=>control.values[0]));
function defaultStyles() {
  return [...registry].map(([id,spec]) => {
    const scoped = `:where(:host([data-example="${id}"]))`;
    const css = previewCSS(fillSlots(spec.css,defaults(spec)),spec.substitute);
    const guides = (spec.anatomy || []).map(([selector],i) =>
      `${scoped} { ${selector} { outline:var(--lab-guide-${i}, none); outline-offset:-3px; } }`);
    return [`:where(:host([data-example="${id}"]:not([data-live]))) {
${css}
}`, ...guides].join('\n');
  }).join('\n');
}

// Keep real app semantics in the copy panel. The inline specimen is an illustration:
// no navigation, submissions, editable fields, modal, page landmarks or extra heading levels.
function specimen(html,id) {
  const regions = registry.get(id).scrollRegions || {};
  const fragment = parseFragment(html);
  for (const node of walk(fragment)) {
    if (!node.tagName) continue;
    const tag = node.tagName;
    if (['a','button','input','textarea','form','dialog'].includes(tag)) {
      node.attrs = node.attrs.filter(a=>!['href','name','method','action','autocomplete'].includes(a.name));
      if (['input','textarea','button'].includes(tag)) node.attrs.push({name:'disabled',value:''});
    }
    if (['main','form','dialog'].includes(tag)) node.tagName = node.nodeName = 'div';
    if (['header','footer','aside','nav','section','article','h1','h2','h3'].includes(tag)) node.attrs.push({name:'role',value:'presentation'});
    const classes = node.attrs.find(a=>a.name==='class')?.value.split(/\s+/) || [];
    const region = classes.find(name=>Object.hasOwn(regions,name));
    if (region) {
      node.attrs.push({name:'tabindex',value:'0'}, {name:'role',value:'region'}, {name:'aria-label',value:regions[region]});
    }
  }
  return serialize(fragment);
}

function host(id,html) {
  const skin = registry.get(id).skin;
  const decoration = skin ? `<link rel="stylesheet" href="${base}${e(skin)}">` : '';
  return `<div class="lab-host" data-example="${id}"><template shadowrootmode="open"><link rel="stylesheet" href="${base}sample.css">${decoration}<link rel="stylesheet" href="${base}defaults.css"><div class="sample">${specimen(html,id)}</div></template></div>`;
}
function codePanel(language, highlighted, open = false) {
  const label = language.toUpperCase();
  return `<details class="lab-code code-block" data-language="${language}"${open ? ' open' : ''}><summary>${label}</summary><button class="copy" type="button" hidden>Copy ${label}</button><div data-copy-feedback></div><pre tabindex="0" aria-label="${label} example">${highlighted}</pre></details>`;
}

function anatomyPanel(regions) {
  if (!regions) return '';
  const rows = regions.map(([selector,note]) =>
    `<li><code>${e(selector)}</code> ${e(note)}</li>`).join('');
  return `<details class="lab-anatomy"><summary>Anatomy</summary><ol>${rows}</ol></details>`;
}

function controlsPanel(spec, controls) {
  const width = spec.width ? `<label class="lab-range">
    <span class="lab-range-label">Preview width <bdi class="lab-measure" dir="ltr" aria-hidden="true"></bdi></span>
    <input type="range" data-width min="${spec.minWidth||160}" max="${spec.maxWidth||960}" value="${spec.width}">
  </label>
  <div class="lab-presets" role="group" aria-label="Width presets">${['Narrow','Medium','Wide'].map((name,i)=>
    `<button type="button" data-preset="${i}" aria-pressed="false">${name}</button>`).join('')}</div>` : '';
  const height = spec.height ? `<label class="lab-range">Preview height <input type="range" data-height min="160" max="650" value="${spec.height}"></label>` : '';
  const groups = new Map();
  for (const control of controls) {
    const group = control.group || 'Layout settings';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(control);
  }
  const settings = [...groups].map(([group, fields]) => {
    const selects = fields.map(({key,label,technical,values}) => `<label>
      ${technical ? `<code>${e(label)}</code>` : e(label)}
      <span class="lab-select">
        <select${technical?' class="lab-technical"':''} data-choice="${e(key)}">${values.map((v,i)=>`<option value="${i}">${e(v.label)}</option>`).join('')}</select>
        <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="m2 5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
      </span>
    </label>`).join('');
    return `<fieldset class="lab-group"><legend${fields.length === 1 ? ' class="visually-hidden"' : ''}>${e(group)}</legend><div class="lab-fields">${selects}</div></fieldset>`;
  });
  const reset = '<button type="button" data-reset>Reset</button>';
  const finalGroup = settings.pop();
  return `<div class="lab-controls" hidden>
    ${width}${height}${settings.join('')}
    ${finalGroup ? `<div class="lab-final-controls">${finalGroup}${reset}</div>` : reset}
    <div class="lab-readout"></div>
    <span class="visually-hidden" data-status role="status"></span>
  </div>`;
}

export function patternThumbnail(id) {
  const spec = registry.get(id);
  return `<div class="lab-thumb" inert aria-hidden="true"><div>${host(id,fillSlots(spec.html,defaults(spec)))}</div></div>`;
}

export const hasLiveDemos = ids => ids.some(id => {
  const spec = registry.get(id);
  return spec && (spec.width || spec.height || spec.controls?.length);
});

function patternIndex(index) {
  return `<nav class="lab-index" aria-label="${e(index.title)}">${index.entries.map(({demo,anchor},i)=>{
    const spec = registry.get(demo);
    return `<a href="#${e(anchor)}">${patternThumbnail(demo)}<span><small>${String(i+1).padStart(2,'0')}</small>${e(spec.title)}</span></a>`;
  }).join('')}</nav>`;
}

// Only markup-changing choices need additional static templates. CSS controls compose
// independently, so a six-property playground does not produce six-dimensional markup.
function htmlVariants(id, spec, controls, values) {
  const used = new Set([...spec.html.matchAll(tokenPattern)].map(m=>m[1]));
  const varying = controls.filter(control=>Object.keys(control.values[0]).some(key=>used.has(key)));
  let variants = [{key:'', values}];
  for (const control of varying) {
    variants = variants.flatMap(variant=>control.values.map((value,i)=>({
      key:variant.key+`/${i}`, values:{...variant.values,...value},
    })));
  }
  const templates = variants.slice(1).map(variant=>{
    const html = fillSlots(spec.html,variant.values);
    return `<template data-variant="${variant.key}"><div>${specimen(html,id)}</div>${spec.code==='both'?highlightCode(html,'html'):''}</template>`;
  }).join('');
  return {keys:varying.map(c=>c.key),templates};
}
export function renderDemo(id) {
  if (indexes.has(id)) return patternIndex(indexes.get(id));
  const spec = registry.get(id);
  if (!spec) throw new Error(`Unknown article demo: ${id}`);
  const controls = options(spec), values = defaults(spec);
  const html = fillSlots(spec.html,values);
  const variants = htmlVariants(id,spec,controls,values);
  // Keep highlight.js's token markup around static declarations when a value changes.
  const highlighted = highlightCode(spec.css,'css').replace(tokenPattern,(_,key)=>
    `<span data-slot="${key}">${e(values[key])}</span>`);
  const interactive = Boolean(spec.width || spec.height || controls.length);
  const model = {controls,inspector:spec.inspector,htmlKeys:variants.keys,css:spec.css,substitute:spec.substitute||[],width:spec.width,height:spec.height,min:spec.minWidth||160,max:spec.maxWidth||960};
  const scrollLabel = spec.scroll ? ` tabindex="0" role="region" aria-label="${e(spec.title)} scrollable preview"` : '';
  return `<figure class="layout-demo${spec.compact?' lab-compact':''}${spec.width?' lab-resizable':''}${spec.boundary?' lab-boundary':''}" data-demo="${id}" aria-label="${e(spec.title)}">
    <div class="lab-stage${spec.scroll && !spec.height ? ' lab-track' : ''}"${!spec.height ? scrollLabel : ''}><div class="lab-window${spec.height?' lab-height':''}"${spec.height ? scrollLabel : ''}>${host(id,html)}</div></div>
    ${interactive ? controlsPanel(spec,controls) : ''}
    ${spec.code?`<div class="lab-panels">${anatomyPanel(spec.anatomy)}<div class="lab-source">${spec.code==='both'?codePanel('html',highlightCode(html,'html')):''}${codePanel('css',highlighted,spec.liveCode)}</div></div>`:''}
    ${interactive?`<template class="lab-model">${e(JSON.stringify(model))}</template>${variants.templates}`:''}
    ${spec.caption?`<figcaption>${e(spec.caption)}</figcaption>`:''}</figure>`;
}

export function enhanceArticle(html,entry,render = renderDemo) {
  if (!usesDemos(entry)) return html;
  for (const {id, startOffset, endOffset} of markersIn(html).toReversed()) {
    html = html.slice(0,startOffset) + render(id) + html.slice(endOffset);
  }
  return html;
}

// Studio's inline formatting preview has no article document shell. A saved
// draft opens the full interactive renderer in its own private page.
export function formattingPreview(entry) {
  return enhanceArticle(entry.html,entry,id=>{
    const component = registry.get(id) || indexes.get(id);
    if (!component) throw new Error(`Unknown article demo: ${id}`);
    return `<p><strong>Layout demonstration</strong> · ${e(component.title)}</p>`;
  });
}

const files = ['lab.css','sample.css','flexbox.css','flexbox-annotations.js','lab.js','slots.js','defaults.css','windows.css'];
export async function labAsset(name) {
  if (!files.includes(name)) return null;
  if (name === 'defaults.css') return defaultStyles();
  if (name === 'windows.css') return [...registry].map(([id,s])=>`.layout-demo[data-demo="${id}"] .lab-window { ${s.width?`inline-size: min(100%, ${s.width}px);`:''} ${s.height?`block-size: ${s.height}px;`:''} }`).join('\n');
  return readFile(new URL('../../layout-lab/'+name,import.meta.url),'utf8');
}
export async function writeLabAssets(directory) {
  const dest = join(directory,base);
  await mkdir(dest,{recursive:true});
  await Promise.all(files.map(async name=>writeFile(join(dest,name),await labAsset(name))));
}
