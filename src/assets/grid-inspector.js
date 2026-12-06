export function resolvedTracks(value) {
  const bare = value.replace(/\[[^\]]*\]/g,'').trim();
  if (!/^(?:\d+(?:\.\d+)?px\s*)+$/.test(bare)) return [];
  return bare.split(/\s+/).map(parseFloat);
}
const numbers = tracks => tracks.map(n=>Math.round(n*10)/10);
const dimensions = tracks => tracks.length ? numbers(tracks).join(', ')+' px' : 'unavailable';
const bounds = (tracks,size,gap,alignment) => {
  const extra=size-tracks.reduce((sum,n)=>sum+n,0)-Math.max(0,tracks.filter(Boolean).length-1)*gap;
  const usable=Math.max(0,extra);
  let start=0, between=0;
  switch (alignment) {
    case 'end': case 'flex-end': case 'unsafe end': start=extra; break;
    case 'center': case 'unsafe center': start=extra/2; break;
    case 'safe center': start=usable/2; break;
    case 'space-between': between=usable/Math.max(1,tracks.filter(Boolean).length-1); break;
    case 'space-around': between=usable/Math.max(1,tracks.filter(Boolean).length); start=between/2; break;
    case 'space-evenly': between=usable/(tracks.filter(Boolean).length+1); start=between; break;
  }
  return tracks.map((value,i)=>{
    const offset=start;
    if (value) start+=value+(tracks[i+1]||tracks.slice(i+1).some(Boolean)?gap+between:0);
    return [offset,value];
  });
};

function axis(style) {
  const vertical=style.writingMode!=='horizontal-tb';
  return {vertical, inlineReverse:style.direction==='rtl', blockReverse:style.writingMode==='vertical-rl',
    names:vertical ? [style.direction==='rtl'?'bottom to top':'top to bottom',style.writingMode==='vertical-rl'?'right to left':'left to right']
      :[style.direction==='rtl'?'right to left':'left to right','top to bottom']};
}
const px=value=>Number.parseFloat(value)||0;
const intersects = (a,b) => a.left < b.right-1 && a.right > b.left+1 && a.top < b.bottom-1 && a.bottom > b.top+1;
function overlayGrid(overlay, grid, guides, explicit, selected, cols, rows, mode, style) {
  if (!cols.length || !rows.length) return;
  const base=overlay.getBoundingClientRect(), g=grid.getBoundingClientRect();
  const inSize=mode.vertical?g.height:g.width, blockSize=mode.vertical?g.width:g.height;
  const inline=bounds(cols,inSize,px(style.columnGap),style.justifyContent);
  const block=bounds(rows,blockSize,px(style.rowGap),style.alignContent);
  const physical=(i,b,w,h)=> {
    const a=mode.inlineReverse?inSize-i-w:i, z=mode.blockReverse?blockSize-b-h:b;
    const left=g.left+(mode.vertical?z:a), top=g.top+(mode.vertical?a:z);
    const width=mode.vertical?h:w, height=mode.vertical?w:h;
    return {left,top,width,height,right:left+width,bottom:top+height};
  };
  const draw=(type,rect,label)=> {
    const mark=document.createElement('span');
    mark.className='grid-guide-'+type;
    Object.assign(mark.style,{left:(rect.left-base.left)+'px',top:(rect.top-base.top)+'px'});
    if (label) mark.textContent=label;
    else Object.assign(mark.style,{width:rect.width+'px',height:rect.height+'px'});
    overlay.append(mark);
  };
  const items=[...grid.children].map(el=>({el,rect:el.getBoundingClientRect()}));
  if (guides.empty || guides.cells) {
    // The browser already placed the items. Mark cells by intersection with the actual boxes.
    for (const [i,w] of inline.slice(0,32)) for (const [b,h] of block.slice(0,32)) {
      if (w<=0 || h<=0) continue;
      const rect=physical(i,b,w,h);
      if (guides.cells) draw('outline',rect);
      if (guides.empty && !items.some(item=>intersects(item.rect,rect))) draw('empty',rect);
    }
  }
  function drawTracks(tracks, isColumn) {
    const cross=isColumn?blockSize:inSize;
    const toRect=(start,size)=>isColumn?physical(start,0,size,cross):physical(0,start,cross,size);
    const labelRect=(start)=>isColumn?physical(start,0,0,0):physical(0,start,0,0);
    const explicitCount=explicit?.[isColumn?0:1];
    tracks.slice(0,32).forEach(([start,size],i)=>{
      const implicit=Number.isFinite(explicitCount)&&i>=explicitCount;
      if (guides.lines || (isColumn?guides.columns:guides.rows) ||
          (guides.explicit && !implicit && Number.isFinite(explicitCount))) draw('outline',toRect(start,size));
      if (guides.implicit && implicit) draw('implicit',toRect(start,size));
      if (guides.gaps && size>0 && i>0 && start>tracks[i-1][0]+tracks[i-1][1]) {
        const edge=tracks[i-1][0]+tracks[i-1][1];
        draw('gap',toRect(edge,start-edge));
      }
      if (guides.numbers) {
        const offset=isColumn?0:Math.min(24,inSize/8);
        const pos=isColumn?physical(start,0,0,0):physical(offset,start,0,0);
        draw('label',pos,(isColumn?'C':'R')+(i+1));
        if (i===tracks.length-1) {
          const end=isColumn?physical(Math.max(0,start+size-24),0,0,0):physical(offset,Math.max(0,start+size-15),0,0);
          draw('label',end,(isColumn?'C':'R')+(i+2));
        }
      }
      if (guides.dimensions || guides.labels) draw('label',labelRect(start+size*.4),
        [guides.labels?(isColumn?'Column ':'Row ')+(i+1):'',guides.dimensions?Math.round(size)+'px':''].filter(Boolean).join(' · '));
    });
  }
  drawTracks(inline,true);
  drawTracks(block,false);
  if (guides.selected || guides.areas || guides.source) {
    const chosen=items[Math.max(0,selected-1)];
    if (chosen && (guides.selected || guides.areas)) draw('selected',chosen.rect);
    items.forEach(({el,rect},i)=>{
      if (guides.source) draw('label',rect,'Source '+(i+1));
      if (guides.areas && el.style.gridArea) draw('label',rect,el.style.gridArea);
      if (guides.areas && style.gridTemplateAreas!=='none') {
        const value=getComputedStyle(el).gridArea;
        if (/^[a-z][\w-]*\s*\//i.test(value) && !value.startsWith('auto')) draw('label',rect,value.split('/')[0].trim());
      }
    });
  }
}

export function inspect(shadow, spec, state, target, visits) {
  const overlay=shadow.querySelector('[data-overlay]');
  overlay.replaceChildren();
  const host=shadow.host.getBoundingClientRect();
  const grids=[...shadow.querySelectorAll('.grid')];
  const guides={...spec.guides,...state.guides};
  const explicit=typeof spec.explicit==='function'?spec.explicit(state):spec.explicit;
  const selected=state.item || (state.selected ?? 0)+1;
  const info=grids.map(grid=>{
    const style=getComputedStyle(grid), mode=axis(style);
    const cols=resolvedTracks(style.gridTemplateColumns), rows=resolvedTracks(style.gridTemplateRows);
    const rect=grid.getBoundingClientRect();
    const axes=guides.axes?` Inline axis: ${mode.names[0]}. Block axis: ${mode.names[1]}.`:'';
    const used=cols.length ? ` ${cols.filter(Boolean).length} visible columns (${dimensions(cols)}). Rows: ${dimensions(rows)}.`:'';
    const fractions=spec.fractions?` Track budget: ${Math.max(0,Math.round(rect.width)-232)} px after 200 px fixed + 32 px gaps.`:'';
    const position=grid.children[selected-1]?.getBoundingClientRect();
    const selectedInfo=position && (spec.inspect || guides.selected)?` Item ${selected}: ${Math.round(position.width)} × ${Math.round(position.height)} px, ${Math.round(position.left-rect.left)} px from left, ${Math.round(position.top-rect.top)} px from top.`:'';
    if (spec.inspect || Object.values(guides).some(Boolean)) overlayGrid(overlay,grid,guides,explicit,selected,cols,rows,mode,style);
    const focusables=[...grid.querySelectorAll('a')];
    let order='';
    if (spec.focus) {
      const placed=focusables.map(node=>({label:node.textContent,rect:node.getBoundingClientRect()}));
      placed.sort((a,b)=>a.rect.top-b.rect.top || a.rect.left-b.rect.left);
      order=` Source and default tab sequence: ${focusables.map(a=>a.textContent).join(', ')}. Visual sequence: ${placed.map(x=>x.label).join(', ')}.`;
    }
    const actual=grids.length>1 ? `${grid.previousElementSibling?.textContent||''} · ${Math.round(rect.width)} px wide.`:'';
    return actual+used+axes+fractions+selectedInfo+order;
  });
  const support=spec.lanes&&state.lanes?(CSS.supports('display','grid-lanes')?' Grid Lanes syntax is supported here.':' Regular Grid fallback is active.'):'';
  const overflow=shadow.host.parentElement.scrollWidth > shadow.host.parentElement.clientWidth+2 ? ' Preview scrolls within this frame.' : '';
  const trace=visits.length?' Focus visits: '+visits.join(' → ')+'.':'';
  const message=`Preview: ${Math.round(host.width)} × ${Math.round(host.height)} px.${info.join(' ')}${support}${overflow}${trace}`;
  if (target.textContent!==message) target.textContent=message;
}
