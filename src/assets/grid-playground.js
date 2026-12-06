import { action, announce, control, previewWidths, widths } from './grid-guide.js';
import { choice, distributions, field, positions, range } from './grid-examples.js';
import {
  baseGrid, escapeGrid, itemFields, playgroundExample, playgroundState, presets, rectangularAreas, validGridValue,
} from './grid-model.js';

const storageKey='tcl-grid-playground-v1';
const axes={columns:'grid-template-columns',rows:'grid-template-rows'};
const guides={
  lines:'Grid lines', numbers:'Line numbers', dimensions:'Track dimensions', labels:'Track labels',
  areas:'Named areas', explicit:'Explicit tracks', implicit:'Implicit tracks', gaps:'Gaps',
  selected:'Selected item boundaries', source:'Item source order', axes:'Inline and block axes',
};
const labels={
  display:'Display', 'grid-template-columns':'Column template', 'grid-template-rows':'Row template',
  'grid-template-areas':'Named areas', 'grid-auto-columns':'Implicit columns', 'grid-auto-rows':'Implicit rows',
  'grid-auto-flow':'Auto-placement', gap:'Gap', 'row-gap':'Row gap override', 'column-gap':'Column gap override',
  'justify-items':'Justify items', 'align-items':'Align items', 'justify-content':'Justify content',
  'align-content':'Align content', direction:'Direction', 'writing-mode':'Writing mode',
};
const choices={
  display:['grid','inline-grid'], 'grid-auto-flow':['row','column','row dense','column dense'],
  'justify-items':positions,'align-items':positions,'justify-content':distributions,'align-content':distributions,
  direction:['ltr','rtl'],'writing-mode':['horizontal-tb','vertical-rl','vertical-lr'],
  'align-self':['','auto',...positions],'justify-self':['','auto',...positions],
};
const commonTracks=['4rem','100px','1fr','2fr','25%','auto','min-content','max-content','minmax(0, 1fr)','fit-content(8rem)','[content-start] 1fr [content-end]','repeat(3, minmax(0, 1fr))'];
const clamp=(value,max)=>Number.isInteger(Number(value))?Math.min(max,Math.max(0,Number(value))):0;
const subgroup=(title,fields)=>`<fieldset><legend>${title}</legend><div>${fields}</div></fieldset>`;
const disclosure=(id,title,content,open=false)=>`<details data-group="${id}"${open?' open':''}><summary>${title}</summary>${content}</details>`;
const propControl=(name,label,value,prefix='')=>control(choices[name]?choice(prefix+name,label,value,choices[name]):field(prefix+name,label,value));

export function splitTracks(value) {
  if (!value || value==='none') return [];
  const tracks=[];
  let token='', nesting=0;
  for (const char of value) {
    if (/\s/.test(char) && nesting===0) {
      if (token) tracks.push(token);
      token='';
      continue;
    }
    if (char==='['||char==='(') nesting++;
    if (char===']'||char===')') nesting--;
    token+=char;
  }
  if (token) tracks.push(token);
  return tracks;
}

function explicitTracks(value) {
  if (/\b(?:auto-fit|auto-fill|subgrid)\b/.test(value)) return undefined;
  return splitTracks(value).reduce((total,token)=>{
    if (token.startsWith('[')) return total;
    const repeated=/^repeat\((\d+),\s*(.*)\)$/.exec(token);
    return total+(repeated?Number(repeated[1])*explicitTracks(repeated[2]):1);
  },0);
}

export const playgroundSpec={
  build:playgroundExample, inspect:true, playground:true,
  explicit:state=>Object.values(axes).map(key=>explicitTracks(state.grid[key])),
};

function areaIsValid(value) {
  if (!value || value==='none') return true;
  const rows=[...value.matchAll(/"([^"]*)"|'([^']*)'/g)].map(([,a,b])=>(a??b).trim().split(/\s+/));
  return rectangularAreas(rows);
}

function allowed(key,value) {
  return typeof value==='string' && validGridValue(key,value,CSS.supports.bind(CSS)) &&
    (key!=='grid-template-areas' || areaIsValid(value));
}

function restore() {
  try {
    const saved=JSON.parse(sessionStorage.getItem(storageKey));
    if (!saved || !Object.hasOwn(presets,saved.preset)) return playgroundState();
    const state=playgroundState(saved.preset);
    for (const [key,value] of Object.entries(saved.grid || {})) {
      if (Object.hasOwn(baseGrid,key) && allowed(key,value) && (!choices[key] || choices[key].includes(value))) state.grid[key]=value;
    }
    if (Array.isArray(saved.items) && saved.items.length>=1 && saved.items.length<=24) state.items=saved.items.map(raw=>{
      const item={label:String(raw.label ?? 'Grid item').slice(0,120)};
      if (raw.body) item.body=String(raw.body).slice(0,240);
      for (const key of Object.keys(itemFields)) if (!['label','body'].includes(key) && allowed(key,raw[key])) item[key]=raw[key];
      return item;
    });
    state.selected=clamp(saved.selected,state.items.length-1);
    state.width=clamp(saved.width,1200);
    state.height=clamp(saved.height,720);
    for (const key of Object.keys(guides)) if (saved.guides?.[key]===true) state.guides[key]=true;
    return state;
  } catch {
    return playgroundState();
  }
}

export function initPlayground(figure,preview) {
  const panel=figure.querySelector('.grid-controls');
  let state=restore();
  function refresh() {
    preview.update(state);
    try { sessionStorage.setItem(storageKey,JSON.stringify(state)); } catch { /* The editor works with storage disabled. */ }
  }
  const setMessage=(text,input)=>{
    const message=panel.querySelector('.grid-message');
    message.textContent=text;
    if (input) {
      input.setAttribute('aria-invalid',String(Boolean(text)));
      input.setAttribute('aria-describedby',message.id);
    }
    if (text) announce(preview.status,text);
  };

  const prefixField=(name,label)=>propControl(name,label,state.grid[name],'grid:');
  const createAxis=(axis,property)=>{
    const tracks=splitTracks(state.grid[property]);
    const toolbox=tracks.map((value,index)=>`<div class="grid-actions">${control(field(`track:${axis}:${index}`,`${axis==='columns'?'Column':'Row'} token ${index+1}`,value))}
      ${action(`earlier:${axis}:${index}`,`Move token ${index+1} earlier`)}
      ${action(`later:${axis}:${index}`,`Move token ${index+1} later`)}
      ${action(`remove:${axis}:${index}`,`Remove token ${index+1}`)}</div>`).join('');
    return subgroup(axis==='columns'?'Column tracks':'Row tracks',
      toolbox+control(choice('add:'+axis,'New track type','1fr',commonTracks))+
      `<div class="grid-actions">${action('append:'+axis,'Add '+(axis==='columns'?'column':'row')+' track')}</div>`);
  };
  const render=(focus)=>{
    const open=new Set([...panel.querySelectorAll('details[open]')].map(el=>el.dataset.group));
    const fresh=!panel.firstElementChild;
    const item=state.items[state.selected];
    const group=(id,title,html)=>disclosure(id,title,html,open.has(id)||(fresh&&id==='container'));
    panel.innerHTML=
      control(choice('preset','Layout preset',state.preset,Object.keys(presets)))+
      control(range('width','Preview width (0 uses available space)',state.width,0,1200,1))+
      control(range('height','Preview block size (0 is auto)',state.height,0,720,1))+
      `<div class="grid-actions">${widths()}</div>`+
      group('container','Grid container',subgroup('Layout',Object.entries(labels).map(([name,label])=>prefixField(name,label)).join('')))+
      group('tracks','Structured track editor',`<p class="grid-measure">Bracketed names and repeat() patterns are editable tokens. Read the full authored track list in Grid container.</p>${Object.entries(axes).map(([axis,property])=>createAxis(axis,property)).join('')}`)+
      group('items','Grid items',subgroup('Item selection and placement',
        control(choice('selected','Selected item',state.selected,state.items.map(({label},i)=>[i,`${i+1}. ${label}`])))+
        Object.entries(itemFields).map(([name,label])=>propControl(name,label,item[name]??'','item:')).join('')+
        `<div class="grid-actions">${action('add','Add item')}${action('duplicate','Duplicate item')}${action('delete','Remove item')}${action('up','Move item earlier')}${action('down','Move item later')}${action('clear','Reset this item')}</div>`))+
      group('inspect','Visualization overlays',subgroup('Annotations',Object.entries(guides).map(([key,label])=>
        control({key:'guide:'+key,label,value:!!state.guides[key],checkbox:true})).join('')))+
      `<p id="grid-playground-message" class="grid-message"></p><div class="grid-actions">${action('download','Copy complete example')}${action('reset','Reset playground')}</div>`;
    const buttons=panel.querySelectorAll('button[data-action]');
    for (const button of buttons) {
      const [name,axis,index]=button.dataset.action.split(':');
      if (axis && Object.hasOwn(axes,axis)) {
        const n=splitTracks(state.grid[axes[axis]]).length;
        button.disabled=name==='earlier'&&+index===0||name==='later'&&+index===n-1||name==='append'&&n>=24;
      } else button.disabled=name==='up'&&state.selected===0||name==='down'&&state.selected===state.items.length-1||
        name==='delete'&&state.items.length===1||['add','duplicate'].includes(name)&&state.items.length>=24;
    }
    if (focus) {
      const preferred=[...panel.querySelectorAll('button, input, select')].find(el=>(el.name===focus||el.dataset.action===focus)&&!el.disabled);
      (preferred||panel.querySelector('[name="selected"]'))?.focus();
    }
  };

  panel.addEventListener('input',event=>{
    const input=event.target;
    if (!input.matches('[data-setting]')) return;
    const {name,value}=input;
    const [kind,key,index]=name.split(':');
    if (input.type==='range') input.closest('label').querySelector('[data-value]').textContent=value;
    if (kind==='preset') {
      state=playgroundState(value);
      render('preset');
      announce(preview.status,value+' loaded.');
    } else if (kind==='selected') {
      state.selected=Number(value);
      render('selected');
    } else if (kind==='guide') state.guides[key]=input.checked;
    else if (kind==='width'||kind==='height') state[kind]=Number(value);
    else if (kind==='grid'||kind==='item'||kind==='track') {
      if (kind==='item'&&['label','body'].includes(key)) {
        state.items[state.selected][key]=value;
        if (key==='label') {
          const option=panel.querySelector('[name="selected"]').options[state.selected];
          option.textContent=`${state.selected+1}. ${value}`;
        }
      } else {
        const tracks=kind==='track'?splitTracks(state.grid[axes[key]]):null;
        if (tracks) tracks[Number(index)]=value.trim();
        const property=tracks?axes[key]:key;
        const proposed=tracks?tracks.join(' ').trim()||'none':value.trim();
        if (!allowed(property,proposed)) {
          setMessage(property==='grid-template-areas'?'Enter equal-width quoted rows with rectangular named areas, or use none.':'This value is unavailable or invalid for '+property+'. The preview keeps the last valid value.',input);
          return;
        }
        setMessage('',input);
        if (kind==='item') state.items[state.selected][key]=proposed;
        else state.grid[property]=proposed;
        if (kind==='track') panel.querySelector(`[name="grid:${property}"]`).value=proposed;
      }
    } else return;
    refresh();
  });

  function syncTrackEditor(editor) {
    editor.querySelectorAll('fieldset').forEach(el=>el.remove());
    editor.insertAdjacentHTML('beforeend',Object.entries(axes).map(([axis,property])=>createAxis(axis,property)).join(''));
  }
  panel.addEventListener('change',event=>{
    if (Object.values(axes).some(property=>'grid:'+property===event.target.name) &&
        !event.target.matches('[aria-invalid="true"]')) syncTrackEditor(panel.querySelector('[data-group="tracks"]'));
  });

  panel.addEventListener('click',async event=>{
    const button=event.target.closest('button[data-action]');
    if (!button) return;
    const id=button.dataset.action;
    const [name,axis,index]=id.split(':');
    let focus=id, message='';
    if (id==='download') {
      const example=playgroundExample(state);
      try {
        await navigator.clipboard.writeText(`<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Grid example</title>\n<style>\n${example.css}\n</style>\n${example.html}\n</html>`);
        announce(preview.status,'Complete example copied.');
      } catch { setMessage('Clipboard unavailable. Select and copy HTML and CSS in the source panels.'); }
      return;
    }
    if (id==='reset') { state=playgroundState(); message='Playground reset.'; }
    else if (Object.hasOwn(previewWidths,id)) {state.width=previewWidths[id]; message=button.textContent+' preview.';}
    else if (axis) {
      const property=axes[axis];
      const tracks=splitTracks(state.grid[property]);
      if (name==='append') tracks.push(panel.querySelector(`[name="add:${axis}"]`).value);
      else if (name==='remove') tracks.splice(Number(index),1);
      else {
        const next=Number(index)+(name==='earlier'?-1:1);
        tracks.splice(next,0,tracks.splice(Number(index),1)[0]);
        focus=`track:${axis}:${next}`;
      }
      const proposed=tracks.join(' ')||'none';
      if (!allowed(property,proposed)) {setMessage('That combination cannot form a valid track list. Try editing the complete template.');return;}
      state.grid[property]=proposed;
      if (name==='remove') focus=tracks.length?`track:${axis}:${Math.min(Number(index),tracks.length-1)}`:'add:'+axis;
      message='Track list updated.';
    } else {
      const i=state.selected;
      if (id==='add'||id==='duplicate') {
        state.items.splice(i+1,0,id==='add'?{label:'Grid item '+(state.items.length+1)}:{...state.items[i],label:(state.items[i].label+' copy').slice(0,120)});
        state.selected=i+1;
        message=id==='add'?'Item added.':'Item duplicated.';
      } else if (id==='delete') {
        state.items.splice(i,1);
        state.selected=Math.min(i,state.items.length-1);
        message='Item removed.';
      } else if (id==='up'||id==='down') {
        const next=i+(id==='up'?-1:1);
        state.items.splice(next,0,state.items.splice(i,1)[0]);
        state.selected=next;
        message='Item moved to source position '+(next+1)+'.';
      } else if (id==='clear') {
        state.items[i]={label:'Grid item '+(i+1)};
        message='Item reset.';
      }
      focus='selected';
    }
    render(focus);
    refresh();
    if (message) announce(preview.status,message);
  });
  render();
  panel.hidden=false;
  refresh();
}
