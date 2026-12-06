import { gridExamples } from './grid-examples.js';
import { gridPatterns } from './grid-patterns.js';
import { escapeGrid, rectangularAreas } from './grid-model.js';
import { inspect } from './grid-inspector.js';
import { selectFrame } from './lab-select.js';

export function control(field, value=field.value) {
  const {key,label,options,checkbox,min,max,step}=field;
  const attr=`name="${escapeGrid(key)}" data-setting`;
  let input;
  if (options) input=selectFrame(`<select ${attr}>${options.map(option=>{
    const [optionValue,caption]=Array.isArray(option)?option:[option,option];
    return `<option value="${escapeGrid(optionValue)}"${String(value)===String(optionValue)?' selected':''}>${escapeGrid(caption)}</option>`;
  }).join('')}</select>`);
  else if (checkbox) input=`<input ${attr} type="checkbox"${value?' checked':''}>`;
  else if (min!=null) input=`<input ${attr} type="range" min="${min}" max="${max}" step="${step}" value="${escapeGrid(value)}">`;
  else input=`<input ${attr} type="text" value="${escapeGrid(value)}" spellcheck="false" maxlength="240" autocomplete="off">`;
  return `<label>${checkbox?input:''}<span>${escapeGrid(label)}${min!=null?` <span data-value>${escapeGrid(value)}</span>`:''}</span>${checkbox?'':input}</label>`;
}
export const action = (id,label) => `<button type="button" data-action="${id}">${label}</button>`;
export const widths = () => [['mobile','Mobile'],['tablet','Tablet'],['desktop','Desktop'],['full','Full width']].map(([id,label])=>action(id,label)).join('');
export const previewWidths = {mobile:320,tablet:560,desktop:900,full:0};
export const announce = (status, text) => {
  status.textContent='';
  requestAnimationFrame(()=>{status.textContent=text;});
};

const sourceTokens = {
  css:/^\s*([\w-]+)(?=:\s)|([\w-]+)(?=\()|(-?\d*\.?\d+(?:[a-z]+|%)?)|("[^"\n]*")|(@[\w-]+)/gm,
  html:/(&lt;\/?[\w-]+|&gt;)|([\w-]+)(?==)|(&quot;.*?&quot;)/g,
};
function highlight(source,language) {
  if (language==='html') return escapeGrid(source).replace(sourceTokens.html,(str,tag,attr)=>
    `<span class="hljs-${tag?'tag':attr?'attribute':'string'}">${str}</span>`);
  let html='', start=0;
  for (const match of source.matchAll(sourceTokens.css)) {
    const [,property,fn,number,string]=match;
    const type=property?'attribute':fn?'built_in':number?'number':string?'string':'keyword';
    html+=escapeGrid(source.slice(start,match.index))+`<span class="hljs-${type}">${escapeGrid(match[0])}</span>`;
    start=match.index+match[0].length;
  }
  return html+escapeGrid(source.slice(start));
}

function specimen(figure,spec) {
  const host=figure.querySelector('.grid-window'), shadow=host.shadowRoot;
  if (!shadow || !('replaceSync' in CSSStyleSheet.prototype)) return null;
  const sheet=new CSSStyleSheet();
  shadow.adoptedStyleSheets=[...shadow.adoptedStyleSheets,sheet];
  const canvas=shadow.querySelector('[data-specimen]');
  const status=figure.querySelector('[data-grid-status]');
  const measure=figure.querySelector('[data-measure]');
  const panels=new Map([...figure.querySelectorAll('[data-language]')].map(panel=>[panel.dataset.language,panel.querySelector('code')]));
  let lastHtml=canvas.innerHTML, lastCss, current, frame, visits=[];
  const sync=()=> {
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if (!figure.isConnected) { observer.disconnect(); return; }
      inspect(shadow,spec,current,measure,visits);
    });
  };
  const observer=new ResizeObserver(sync);
  observer.observe(host);
  observer.observe(host.parentElement);
  if (spec.focus) {
    canvas.addEventListener('focusin',event=>{
      if (!event.target.matches('a')) return;
      const label=event.target.textContent;
      if (visits.at(-1)!==label) visits=[...visits.slice(-17),label];
      sync();
    });
  }
  shadow.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    if (!spec.focus) {
      const id=link.getAttribute('href').slice(1);
      const target=shadow.getElementById(id);
      if (target) {target.tabIndex=-1;target.focus();}
    }
  });
  function update(state) {
    current=state;
    const {html,css}=spec.build(state);
    if (lastHtml!==html) {
      // Authored specimens are local, and the model escapes any editable text.
      canvas.innerHTML=html;
      lastHtml=html;
      visits=[];
    }
    if (lastCss!==css) {
      sheet.replaceSync(css);
      host.dataset.live='';
      if (panels.has('css')) panels.get('css').innerHTML=highlight(css,'css');
      lastCss=css;
    }
    if (panels.has('html') && panels.get('html').textContent!==html) panels.get('html').innerHTML=highlight(html,'html');
    const w=state.width ?? spec.width;
    host.parentElement.style.setProperty('--preview-width',w?w+'px':'100%');
    host.toggleAttribute('data-expand',!!(spec.playground||state.expand));
    measure.hidden=false;
    sync();
  }
  return {update,status,shadow};
}

function initDemo(figure,spec) {
  const preview=specimen(figure,spec);
  if (!preview) return;
  const panel=figure.querySelector('.grid-controls');
  const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,f.value]));
  const placement={1:{cs:1,ce:3,rs:1,re:3,cspan:0,rspan:0},2:{cs:3,ce:5,rs:2,re:4,cspan:0,rspan:0},3:{cs:1,ce:3,rs:4,re:5,cspan:0,rspan:0}};
  let state;
  const reset=()=>{
    state=defaults();
    if (figure.id==='grid-placement') state.placements=structuredClone(placement);
    if (figure.id==='grid-anatomy') state.guides={...state};
    const primary = spec.fields.filter(field=>!field.advanced).map(field=>control(field)).join('');
    const advanced = spec.fields.filter(field=>field.advanced).map(field=>control(field)).join('');
    panel.innerHTML=primary+(advanced?`<details class="grid-more-settings"><summary><span>More settings</span></summary><div>${advanced}</div></details>`:'')+
      `<p class="grid-message" id="${figure.id}-message"></p><div class="grid-actions">${spec.widthPresets?widths():''}${action('reset','Reset')}</div>`;
    preview.update(state);
  };
  reset();
  panel.hidden=false;
  panel.addEventListener('input',event=>{
    const el=event.target;
    if (!el.matches('[data-setting]')) return;
    const key=el.name;
    state[key]=el.type==='checkbox'?el.checked:el.value;
    if (key==='width') state.expand=true;
    if (el.type==='range') el.closest('label').querySelector('[data-value]').textContent=el.value;
    if (state.placements) {
      if (key==='item') {
        const fields=state.placements[state.item];
        for (const [name,value] of Object.entries(fields)) {
          const selected=panel.querySelector(`[name="${name}"]`);
          selected.value=value;
          const output=selected.closest('label').querySelector('[data-value]');
          if (output) output.textContent=value;
        }
      } else state.placements[state.item][key]=state[key];
    }
    if (figure.id==='grid-anatomy') state.guides={...state,selected:state.guides.selected||key==='item'};
    if (spec.areaBuilder) {
      const rows=[[state.cell0,state.cell1],[state.cell2,state.cell3],[state.cell4,state.cell5]];
      const valid=rectangularAreas(rows);
      const message=panel.querySelector('.grid-message');
      const error=valid?'':'Each named area must make one rectangle. The preview keeps the last valid layout.';
      if (message.textContent!==error) announce(preview.status,error||'The template is valid.');
      message.textContent=error;
      panel.querySelectorAll('[data-setting]').forEach(input=>{
        input.setAttribute('aria-invalid',String(!valid));
        input.setAttribute('aria-describedby',message.id);
      });
      if (!valid) return;
    }
    preview.update(state);
  });
  panel.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');
    if (!button) return;
    if (button.dataset.action==='reset') {
      reset();
      panel.querySelector('[data-action="reset"]').focus();
      announce(preview.status,'Example reset.');
      return;
    }
    const w=previewWidths[button.dataset.action];
    if (w===undefined) return;
    state.width=w;
    state.expand=Boolean(w);
    panel.querySelector('[name="width"]').value=w || 960;
    panel.querySelector('[name="width"]').closest('label').querySelector('[data-value]').textContent=w||'Full';
    preview.update(state);
    announce(preview.status,button.textContent+' preview.');
  });
}

function initReference(reference) {
  const region=reference.querySelector('.grid-reference-controls');
  const input=region.querySelector('input'), select=region.querySelector('select'), status=region.querySelector('[role="status"]');
  const entries=[...reference.querySelectorAll('[data-facets]')];
  const texts=entries.map(entry=>entry.textContent.toLowerCase());
  const filter=()=>{
    const words=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count=0;
    entries.forEach((entry,i)=>{
      const show=(!select.value||entry.dataset.facets.split(' ').includes(select.value))&&words.every(word=>texts[i].includes(word));
      entry.hidden=!show;
      count+=Number(show);
    });
    status.textContent=count===1?'1 entry':`${count} entries`;
  };
  region.hidden=false;
  region.addEventListener('input',filter);
  const reveal=()=>{
    const target=entries.find(entry=>'#'+entry.id===location.hash);
    if (!target?.hidden) return;
    input.value='';
    select.value='';
    filter();
    target.scrollIntoView();
  };
  addEventListener('hashchange',reveal);
  filter();
}

for (const figure of document.querySelectorAll('[data-grid-demo]')) {
  const id=figure.dataset.gridDemo;
  if (id==='grid-playground') {
    import('./grid-playground.js').then(({initPlayground,playgroundSpec})=>{
      const preview=specimen(figure,playgroundSpec);
      if (preview) initPlayground(figure,preview);
    });
  } else {
    initDemo(figure,gridExamples[id] || gridPatterns[id]);
  }
}
const reference=document.querySelector('.grid-reference');
if (reference) initReference(reference);
