import { boxes, columns, escapeGrid, gap, gridRule, pixels, stage } from './grid-model.js';

export const choice = (key,label,value,options) => ({key,label,value,options});
export const range = (key,label,value,min,max,step=1) => ({key,label,value,min,max,step});
export const check = (key,label,value=false) => ({key,label,value,checkbox:true});
export const field = (key,label,value) => ({key,label,value});
export const width = (value=540) => range('width','Preview width (px)',value,160,960,10);
const count = (value=6,max=16) => range('count','Items',value,1,max);
const eventCards = ['Overview','Schedule','Venue','Travel','Contact','Speakers','Tickets','Updates'];
const more = field => ({ ...field, advanced:true });
const spacing = (value=12) => range('gap','Gap (px)',value,0,48);
const length = () => choice('length','Sample content','Short',['Short','Several ordinary words','AnUnbrokenProductIdentificationNumber']);
const tracks = ['80px','6rem','25%','1fr','2fr','auto','min-content','max-content','minmax(0, 1fr)','fit-content(10rem)'];
const flow = () => choice('flow','Auto-placement','row',['row','column','row dense','column dense']);
export const positions = ['normal','start','center','end','stretch','baseline','safe center','unsafe center'];
export const distributions = ['normal','start','center','end','stretch','space-between','space-around','space-evenly','safe center','unsafe center'];
const itemRule = props => gridRule('.item',props);
const demo = (title,note,fields,build,extras) => ({title,note,fields,build,...extras});
const paired = (variants) => ({
  html: `<div class="pair">\n${variants.map(([name,{html}])=>`<div class="${name}"><p class="specimen-label">${name}</p>${html}</div>`).join('\n')}\n</div>`,
  css:[gridRule('.pair',{display:'grid','grid-template-columns':'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))',gap:'1rem'}),
    ...variants.map(([name,{css}])=>`.${name} {\n${css.split('\n').map(line=>'  '+line).join('\n')}\n}`)].join('\n\n'),
});
const line = (key,label,value) => choice(key,label,value,['auto',1,2,3,4,5,-1,-2,'span 2','span 3']);
const content = (length) => boxes(3,['Note',length,'Reading room']);
const trackProps = (columns,rows,gapSize=12)=>({'grid-template-columns':columns,'grid-template-rows':rows,...gap(gapSize)});
const sized = (template,d) => stage(content(d.length),trackProps(template,'auto',16));
const areas = names=>names.map(name=>`<div class="item ${name}">${name}</div>`).join(' ');
const areaRules = names=>names.map(name=>gridRule('.'+name,{'grid-area':name}));
const shellNames = ['header','nav','main','aside','footer'];
const shellCss = wide => ({
  'grid-template-columns':wide?'minmax(0, 8rem) minmax(0, 1fr) minmax(0, 8rem)':'minmax(0, 1fr)',
  'grid-template-areas':wide?'"header header header" "nav main aside" "footer footer footer"':'"header" "nav" "main" "aside" "footer"',
});
const cardMarkup = (heading,body,n) => Array.from({length:n},(_,i)=>
  `<article class="item card"><div class="card-image" aria-hidden="true"></div><strong>${i===0?escapeGrid(heading):['Studio','Workshop','Reading room'][i%3]}</strong><p>${i===1?escapeGrid(body):'Open every morning.'}</p><span>Session details</span></article>`).join('\n');
const rowCards = (d,subgrid) => stage(cardMarkup(d.heading,d.description,d.count),
  {'grid-template-columns':'repeat(auto-fit, minmax(min(100%, 9rem), 1fr))',...gap(d.gap)},
  gridRule('.card',{display:'grid','grid-template-rows':'auto auto 1fr auto'}),
  subgrid ? '@supports (grid-template-rows: subgrid) {\n  .card { grid-row: span 4; grid-template-rows: subgrid; }\n}' : '');

export const gridExamples = {
  'grid-anatomy':demo('Read the grid lines','Pick an item. Follow the numbered column and row lines that enclose it.',[
    choice('item','Inspect item',5,[1,2,3,4,5,6,7,8,9]),
    check('numbers','Show line numbers',true),
    ...[['lines','Grid lines'],['rows','Row tracks'],['columns','Column tracks'],['cells','Grid cells'],['areas','Grid area'],
      ['gaps','Gaps'],['explicit','Declared tracks'],['implicit','Added tracks']].map(([key,label])=>more(check(key,label))),
  ],()=>stage(boxes(9),{...trackProps(columns(3),'repeat(2, 3rem)'), 'grid-auto-rows':'3.5rem'},itemRule({display:'grid','place-items':'center'})),
  {inspect:true,explicit:[3,2],guides:{selected:true}}),
  'grid-versus-flex':demo('Grid and Flexbox','Add or remove a card and watch what happens to the last row.',[
    count(5,8),width(720),more(length()),more(spacing()),more(choice('wrap','Flex wrapping','wrap',['wrap','nowrap'])),
  ],d=>{const html=boxes(d.count,d.length==='Short'?eventCards:Array(d.count).fill(d.length));
    return paired([['Grid',stage(html,{'grid-template-columns':columns(3),...gap(d.gap)})],
      ['Flexbox',stage(html,{display:'flex','flex-wrap':d.wrap,...gap(d.gap)},itemRule({flex:'1 1 6rem'}))]]);}),
  'grid-first':demo('Your first grid','Switch Grid off and back on. Then try two columns.',[
    check('enabled','Use Grid',true),range('countColumns','Columns',3,1,5),count(5,8),choice('gap','Space between cards','1rem',[
      ['0','None'],['.5rem','Small'],['1rem','Medium'],['2rem','Large'],
    ]),
  ],d=>stage(boxes(d.count,eventCards),d.enabled?{'grid-template-columns':`repeat(${d.countColumns}, 1fr)`,gap:d.gap}:{display:'block'})),
  'grid-track-lab':demo('Track sizing laboratory','Read the used widths reported by your browser. Try an intrinsic track beside a flexible track.',[
    choice('first','Column one','80px',tracks),choice('second','Column two','1fr',tracks),choice('third','Column three','2fr',tracks),width(),length(),
  ],d=>sized(`${d.first} ${d.second} ${d.third}`,d)),
  'grid-fractions':demo('Distributing fractional space','Compare the resolved tracks with the budget after subtracting the 200px fixed track and two 16px gaps.',[
    width(600),length(),check('zero','Use zero minimums on flexible tracks'),
  ],d=>sized(d.zero?'200px minmax(0, 1fr) minmax(0, 2fr)':'200px 1fr 2fr',d),{fractions:true}),
  'grid-intrinsic':demo('Intrinsic sizing','Edit the middle cell, then switch track definitions. The longest unbreakable segment is often the deciding contribution.',[
    width(),choice('template','Track definition','auto auto auto',['auto auto auto','min-content min-content min-content','max-content max-content max-content','repeat(3, 1fr)','repeat(3, minmax(0, 1fr))']),
    field('length','Middle cell content','AnUnbrokenProductIdentificationNumber'),
  ],d=>sized(d.template,d)),
  'grid-overflow':demo('The 1fr overflow problem','Isolate the effects of a zero track minimum, a zero item minimum and text wrapping.',[
    width(360),check('zero','Use minmax(0, 1fr)'),check('item','Set min-inline-size to 0'),check('wrap','Allow unbroken text to wrap'),
  ],d=>stage(boxes(2,['AnUnbrokenProductIdentificationNumber','Details']),trackProps(d.zero?columns(2):'1fr 1fr','auto'),
    gridRule('.item-1',{'min-inline-size':d.item?'0':'auto','overflow-wrap':d.wrap?'anywhere':'normal'}))),
  'grid-minmax':demo('Minimum and maximum track sizes','A flexible second track takes room after the first track is sized. Try a maximum below the minimum.',[
    width(),range('min','Minimum (px)',100,40,240),choice('max','Maximum','1fr',['60px','180px','260px','1fr','max-content']),length(),
  ],d=>sized(`minmax(${pixels(d.min)}, ${d.max}) minmax(0, 1fr) auto`,d)),
  'grid-fit-content':demo('Capping an intrinsic track','Lower the cap with a long unbroken word in the clamped column. The automatic minimum can still win.',[
    width(),range('max','Growth limit (px)',130,50,280),range('itemMin','Middle item minimum (px)',0,0,260),length(),
  ],d=>stage(content(d.length),trackProps(`auto fit-content(${pixels(d.max)}) minmax(0, 1fr)`,'auto',16),
    gridRule('.item-2',{'min-inline-size':Number(d.itemMin)?pixels(d.itemMin):'auto'}))),
  'grid-repeat':demo('Repeated and expanded templates','Both grids receive the same tracks. Switch to a pattern that repeats a pair of track sizes and names.',[
    check('mixed','Repeat a mixed, named pattern'),width(),
  ],d=>paired([
    ['Expanded',stage(boxes(4),trackProps(d.mixed?'[label] 70px [entry] 1fr [label] 70px [entry] 1fr':'1fr 1fr 1fr 1fr','auto'))],
    ['Repeated',stage(boxes(4),trackProps(d.mixed?'repeat(2, [label] 70px [entry] 1fr)':'repeat(4, 1fr)','auto'))],
  ])),
  'grid-placement':demo('Grid placement editor','Choose a numbered item. Set either an end line or a span on each axis. Items can occupy the same area.',[
    choice('item','Selected item',1,[1,2,3]),line('cs','Column start',1),line('ce','Column end',3),line('rs','Row start',1),line('re','Row end',3),
    range('cspan','Column span override (0 uses end line)',0,0,4),range('rspan','Row span override (0 uses end line)',0,0,4),
  ],d=>stage(boxes(3),trackProps(columns(4),'repeat(4, 3rem)',8),...Array.from({length:3},(_,i)=> {
    const pos = d.placements?.[i+1] ?? (i===0?{cs:1,ce:3,rs:1,re:3}:i===1?{cs:3,ce:5,rs:2,re:4}:{cs:1,ce:3,rs:4,re:5});
    return gridRule(`.item-${i+1}`,{'grid-column-start':pos.cs,'grid-column-end':pos.cspan?`span ${pos.cspan}`:pos.ce,
      'grid-row-start':pos.rs,'grid-row-end':pos.rspan?`span ${pos.rspan}`:pos.re,'z-index':Number(d.item)===i+1?'1':''});
  })),{inspect:true,explicit:[4,4],guides:{numbers:true,lines:true,selected:true}}),
  'grid-named-lines':demo('Named grid lines','Move the cover from edge to edge or constrain it to the reading column.',[
    width(),check('full','Cover spans full width',true),
  ],d=>stage(boxes(3,['Lead story','Cover','Article body']),
    trackProps('[full-start] 1fr [content-start] minmax(0, 60rem) [content-end] 1fr [full-end]','auto',0),
    itemRule({'grid-column':'content-start / content-end'}),
    gridRule('.item-2',{'grid-column':d.full?'full-start / full-end':'content-start / content-end'}))),
  'grid-area-builder':demo('Named grid area builder','Change cells in reading order. Each name must occupy one rectangle. An empty cell uses a period.',[
    ...['header','header','nav','main','footer','footer'].map((name,i)=>choice('cell'+i,`Row ${1+Math.floor(i/2)}, column ${1+i%2}`,name,['header','nav','main','aside','footer','.'])),
  ],d=>{const cells=Array.from({length:6},(_,i)=>d['cell'+i]);const names=[...new Set(cells)].filter(n=>n!=='.');
    return stage(areas(names),{'grid-template-columns':'minmax(0, 200px) minmax(0, 1fr)',
      'grid-template-areas':`"${cells.slice(0,2).join(' ')}" "${cells.slice(2,4).join(' ')}" "${cells.slice(4).join(' ')}"`,...gap(8)},...areaRules(names));},{areaBuilder:true}),
  'grid-overlap':demo('Layering items in a shared area','Put the text or the badge on top. The layers share a cell and can still use self-alignment.',[
    choice('top','Top layer','caption',['caption','badge','image']),
  ],d=>stage('<div class="item card-image" aria-hidden="true"></div><div class="item caption">Evening sessions</div><div class="item badge">New</div>',
    {'grid-template-columns':columns(1),'min-block-size':'11rem'},
    itemRule({'grid-area':'1 / 1'}),gridRule('.card-image',{'z-index':d.top==='image'?2:0}),
    gridRule('.caption',{'place-self':'end start','z-index':d.top==='caption'?2:1}),
    gridRule('.badge',{'place-self':'start end','z-index':d.top==='badge'?2:1}))),
  'grid-auto-placement':demo('Auto-placement visualizer','Compare sparse and dense packing. Item labels show source order. Dashed cells mark empty spaces.',[
    flow(),count(8,20),
  ],d=>stage(boxes(d.count),{...trackProps(columns(3),'repeat(3, 3rem)',8),'grid-auto-flow':d.flow,'grid-auto-rows':'3rem','grid-auto-columns':'7rem'},
    gridRule('.item-1, .item-2',{'grid-column-end':'span 2'}),gridRule('.item-5',{'grid-row-end':'span 2'})),
  {inspect:true,explicit:[3,3],guides:{empty:true,implicit:true}}),
  'grid-implicit':demo('Implicit track sizing','Keep adding items until the automatic track sizes repeat. Switch flow to create columns instead.',[
    range('rows','Explicit rows',1,1,4),range('cols','Explicit columns',3,1,5),count(10,20),
    choice('autoRows','Implicit rows','34px 64px',['34px 64px','100px 200px','minmax(36px, auto)']),
    choice('autoCols','Implicit columns','48px 96px',['48px 96px','100px 200px','minmax(56px, auto)']),flow(),
  ],d=>stage(boxes(d.count),{...trackProps(columns(d.cols),`repeat(${d.rows}, 3rem)`,8),
    'grid-auto-flow':d.flow,'grid-auto-rows':d.autoRows,'grid-auto-columns':d.autoCols}),{inspect:true,explicit:d=>[+d.cols,+d.rows],guides:{implicit:true,numbers:true}}),
  'grid-item-alignment':demo('Aligning items inside their areas','Change the defaults, then override the first item. With fixed item dimensions, stretch has no size to adjust.',[
    choice('ai','Align items','start',positions),choice('ji','Justify items','center',positions),
    choice('as','Align first item','auto',['auto',...positions]),choice('js','Justify first item','auto',['auto',...positions]),
    width(),range('height','Container height (px)',180,100,330),range('size','Item inline size (0 is auto)',50,0,140),range('block','Item block size (0 is auto)',34,0,88),
  ],d=>stage(boxes(2),{...trackProps(columns(2),'1fr'),'block-size':pixels(d.height),'align-items':d.ai,'justify-items':d.ji},
    itemRule({'inline-size':d.size==='0'||d.size===0?'auto':pixels(d.size),'block-size':d.block==='0'||d.block===0?'auto':pixels(d.block)}),
    gridRule('.item-1',{'align-self':d.as,'justify-self':d.js})),{inspect:true,guides:{cells:true}}),
  'grid-track-alignment':demo('Aligning the collection of tracks','These fixed-size tracks leave spare room in the grid container. Compare edge alignment with distributed space.',[
    choice('ac','Align content','center',distributions),choice('jc','Justify content','space-between',distributions),
    width(400),range('height','Container height (px)',180,100,320),spacing(),
  ],d=>stage(boxes(4),{...trackProps('repeat(2, 55px)','repeat(2, 44px)',d.gap),'block-size':pixels(d.height),'align-content':d.ac,'justify-content':d.jc})),
  'grid-place':demo('Alignment shorthands','Compare equivalent CSS using the block-axis setting first and the inline-axis setting second.',[
    choice('kind','Shorthand','items',['items','content','self']),choice('align','Block alignment','center',['center','start','end']),choice('justify','Inline alignment','start',['start','center','end']),
  ],d=>paired([['Longhands',aligned(d,false)],['Shorthand',aligned(d,true)]])),
  'grid-writing-mode':demo('Writing modes and direction','Use the inline and block direction readout to predict the position of item 1.',[
    choice('mode','Writing mode','horizontal-tb',['horizontal-tb','vertical-rl','vertical-lr']),choice('direction','Direction','ltr',['ltr','rtl']),
    choice('align','Align items','start',['start','center','end']),choice('justify','Justify items','start',['start','center','end']),
  ],d=>stage(boxes(4),{...trackProps('repeat(2, 76px)','repeat(2, 76px)'),'writing-mode':d.mode,direction:d.direction,
    'align-items':d.align,'justify-items':d.justify}),{inspect:true,explicit:[2,2],guides:{axes:true,numbers:true,lines:true}}),
  'grid-fit-fill':demo('Auto-fit versus auto-fill','A zero-width track in the computed values marks a collapsed track. Add enough cards and both previews converge.',[
    width(720),range('min','Minimum track (px)',150,50,240),spacing(),count(1,12),
  ],d=>paired(['auto-fit','auto-fill'].map(mode=>[mode,stage(boxes(d.count),{'grid-template-columns':`repeat(${mode}, minmax(${pixels(d.min)}, 1fr))`,...gap(d.gap)})])),
  {inspect:true,guides:{empty:true, dimensions:true}}),
  'grid-responsive-cards':demo('Responsive card collection','Set a preview width or pick a device-size preset. The minimum is capped at the available width.',[
    width(560),choice('minimum','Preferred minimum','16rem',['12rem','16rem','20rem']),count(6),
  ],d=>stage(boxes(d.count,['Field notes','Workshop','Open studio','Gallery','Reading room','Patio']),{'grid-template-columns':`repeat(auto-fit, minmax(min(100%, ${d.minimum}), 1fr))`,gap:'1rem'}),{widthPresets:true}),
  'grid-queries':demo('Viewport and container queries','Change each parent independently. Resize the browser itself to change the media query result.',[
    range('media','Media-query parent width (px)',280,170,800,10),range('container','Container-query parent width (px)',510,170,800,10),
  ],d=>({html:`<div class="media parent"><p class="specimen-label">Media query</p><div class="grid">${boxes(2,['Featured session','Dates and details'])}</div></div><div class="container parent"><p class="specimen-label">Container query</p><div class="grid">${boxes(2,['Featured session','Dates and details'])}</div></div>`,
    css:[gridRule('.grid',{display:'grid',gap:'8px'}),gridRule('.media',{'inline-size':pixels(d.media)}),gridRule('.container',{'inline-size':pixels(d.container),'container-type':'inline-size'}),
      '@media (min-width: 56rem) { .media .grid { grid-template-columns: 1fr 1fr; } }',
      '@container (min-width: 25rem) { .grid { grid-template-columns: 1fr 1fr; } }'].join('\n\n')}),{width:800}),
  'grid-responsive-shell':demo('Responsive application shell','A query on the preview’s wrapper switches to three columns while the markup stays in the same order.',[
    width(570),
  ],d=>shellExample(d)),
  'grid-nested-subgrid':demo('Nested grids and row Subgrid','Lengthen one heading or description. Compare the shared rows with the independently sized cards.',[
    width(680),field('heading','First heading','Studio with a north-facing window'),field('description','Second description','Two work tables and room for a visiting team.'),count(3,8),spacing(),
    check('subgrid','Enable row Subgrid in the second collection',true),
  ],d=>paired([['Independent',rowCards(d,false)],['Shared',rowCards(d,d.subgrid)]])),
  'grid-column-subgrid':demo('Shared form columns','Resize the label track. A column subgrid follows the parent lines across nested form groups.',[
    width(540),choice('tracks','Parent columns','8rem minmax(0, 1fr)',['5rem minmax(0, 1fr)','8rem minmax(0, 1fr)','minmax(0, 1fr) minmax(0, 2fr)']),check('enabled','Use column Subgrid',true),
  ],d=>stage('<div class="group"><span>Name</span><div class="item">Sam Chen</div></div><div class="group"><span>Membership email</span><div class="item">studio@example.com</div></div>',
    {'grid-template-columns':d.tracks,...gap(10)},gridRule('.group',{display:'grid','grid-column':'1 / -1','grid-template-columns':'minmax(0, 1fr) minmax(0, 1fr)',gap:'inherit'}),
    d.enabled?'@supports (grid-template-columns: subgrid) { .group { grid-template-columns: subgrid; } }':'')),
  'grid-subgrid-gap':demo('Subgrid gaps','Change the parent gap or supply a smaller child gap. The shared lines retain their relationship to the parent.',[
    width(),spacing(24),choice('override','Child gap','normal',['normal','0px','8px','32px']),
  ],d=>stage(boxes(3,['Parent A','Parent B','Parent C'])+`<div class="group">${boxes(3,['Nested A','Nested B','Nested C'])}</div>`,
    {'grid-template-columns':columns(3),...gap(d.gap)},
    gridRule('.group',{display:'grid','grid-column':'1 / -1','grid-template-columns':columns(3),gap:d.override}),
    '@supports (grid-template-columns: subgrid) { .group { grid-template-columns: subgrid; } }')),
  'grid-full-bleed':demo('Named lines for editorial layouts','Adjust the text measure and gutter. The image takes the full span while the callout uses its own wider lines.',[
    width(620),range('measure','Text measure (px)',330,140,520),range('gutter','Outer gutter (px)',20,0,48),
  ],d=>stage('<div class="item">A room for reading</div><div class="item card-image bleed" aria-hidden="true"></div><p class="item">Light falls across the west windows in the afternoon.</p><blockquote class="item wide">Give the reading column room to breathe.</blockquote><pre class="item">grid-column: text;</pre>',
    {'grid-template-columns':`[full-start] minmax(${pixels(d.gutter)}, 1fr) [wide-start] minmax(0, 2rem) [text-start] minmax(0, ${pixels(d.measure)}) [text-end] minmax(0, 2rem) [wide-end] minmax(${pixels(d.gutter)}, 1fr) [full-end]`, 'row-gap':'12px'},
    itemRule({'grid-column':'text',margin:'0'}),gridRule('.bleed',{'grid-column':'full','aspect-ratio':'5 / 2'}),gridRule('.wide',{'grid-column':'wide'}))),
  'grid-sidebar':demo('Collapsible sidebar','Toggle between two matching two-track definitions. The sidebar stays reachable through this control.',[
    width(520),check('collapsed','Collapse navigation'),
  ],d=>stage('<nav class="item side" aria-label="Sample navigation">Navigation</nav><div class="item">Project overview</div>',
    {'grid-template-columns':`${d.collapsed?'0rem':'8rem'} minmax(0, 1fr)`},
    '@media (prefers-reduced-motion: no-preference) { .grid { transition: grid-template-columns 240ms ease; } }',
    gridRule('.side',{overflow:'clip',padding:d.collapsed?'0':'.5rem',border:d.collapsed?'0':'','visibility':d.collapsed?'hidden':'visible'}))),
  'grid-twelve':demo('Configurable column system','A span or start that extends past the explicit grid can create additional tracks.',[
    width(570),range('columns','Explicit columns',12,2,12),spacing(8),range('start','Feature start',1,1,12),range('span','Feature span',8,1,12),range('aside','Aside span',4,1,12),
  ],d=>stage(boxes(3,['Feature','Aside','Notes']),{...trackProps(columns(d.columns),'repeat(2, 3.5rem)',d.gap),'grid-auto-columns':'2rem'},
    gridRule('.item-1',{'grid-column':`${d.start} / span ${d.span}`}),gridRule('.item-2',{'grid-column-end':`span ${d.aside}`}),gridRule('.item-3',{'grid-column':'1 / -1'})),
  {inspect:true,explicit:d=>[+d.columns,2],guides:{numbers:true,implicit:true}}),
  'grid-custom-values':demo('Grid with custom properties','The controls change the public values of a component. The grid rule reads them in two places.',[
    width(),range('columns','Columns',3,1,8),spacing(16),range('min','Minimum (px)',0,0,150),
  ],d=>stage(boxes(6),{'--columns':d.columns,'--gap':pixels(d.gap),'--minimum':pixels(d.min),
    'grid-template-columns':'repeat(var(--columns), minmax(var(--minimum), 1fr))',gap:'var(--gap)'})),
  'grid-lanes':demo('Grid Lanes with a regular Grid fallback','Toggle the enhancement. Where supported, items stack by lane without sharing strict row tracks.',[
    width(),check('lanes','Use Grid Lanes when supported',true),
  ],d=>stage(boxes(7,['Workshop','Reading room','Archive','Field notes','Classes','Events','Studio']),{'grid-template-columns':'repeat(auto-fill, minmax(min(100%, 8rem), 1fr))',gap:'10px','align-items':'start'},
    gridRule('.item:nth-child(3n + 1)',{'min-block-size':'7rem'}),gridRule('.item:nth-child(3n + 2)',{'min-block-size':'4.5rem'}),
    d.lanes?'@supports (display: grid-lanes) { .grid { display: grid-lanes; } }':''),{lanes:true}),
  'grid-focus-order':demo('Visual placement and keyboard order','Tab through the six links. The readout lists their visual positions and records visits to the preview.',[
    check('reverse','Reverse visual placement'),
  ],d=>focusGrid(d.reverse?'.item-1 { grid-area: 2 / 3; } .item-2 { grid-area: 2 / 2; } .item-3 { grid-area: 2 / 1; } .item-4 { grid-area: 1 / 3; } .item-5 { grid-area: 1 / 2; } .item-6 { grid-area: 1 / 1; }':''),{focus:true}),
  'grid-dense-focus':demo('Dense packing and keyboard order','Item three fits into the first row only in dense mode. Tab from item one through item six.',[
    check('dense','Pack densely'),
  ],d=>focusGrid('.item-1, .item-2 { grid-column-end: span 2; }',{'grid-auto-flow':d.dense?'row dense':'row'}),{focus:true}),
  'grid-a11y-shell':demo('Accessible responsive rearrangement','On a narrow preview, compare the documents’ focus path with where the links appear.',[
    width(340),
  ],()=>paired([['Problem',focusGrid('@container (max-width: 25rem) { .item-1 { grid-row: 3; } }',{'grid-template-columns':'1fr'},3)],
    ['Improved',focusGrid('',{'grid-template-columns':'1fr'},3)]]),{focus:true}),
};

function aligned(d,shorthand) {
  const props = shorthand ? {['place-'+d.kind]:`${d.align} ${d.justify}`} : {['align-'+d.kind]:d.align,['justify-'+d.kind]:d.justify};
  return stage(boxes(2),{...trackProps(d.kind==='content'?'60px 60px':columns(2),d.kind==='content'?'60px':'1fr'),
    'block-size':'100px',...(d.kind==='self'?{}:props)},itemRule({'inline-size':'fit-content','block-size':'fit-content',...(d.kind==='self'?props:{})}));
}

function shellExample() {
  const example=stage(areas(shellNames),{...shellCss(false),...gap(8)},...areaRules(shellNames));
  return {html:`<div class="query">${example.html}</div>`,css:[gridRule('.query',{'container-type':'inline-size'}),example.css,
    `@container (min-width: 30rem) {\n${gridRule('.grid',shellCss(true))}\n}`].join('\n\n')};
}

function focusGrid(rule, extra={},n=6) {
  const names=['Overview','Schedule','Speakers','Venue','Travel','Contact'];
  return stage(Array.from({length:n},(_,i)=>`<a class="item item-${i+1}" href="#${names[i].toLowerCase()}">${names[i]}</a>`).join(''),
    {'grid-template-columns':columns(3),...gap(10),...extra},rule);
}
