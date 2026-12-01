const choice = (key, label, values, group, technical) => ({ key, label, values, group, technical });
const property = (key, label, values, group) => choice(key, label, values, group, true);
const distribution = ['flex-start','center','flex-end','space-between','space-around','space-evenly'];
const alignment = ['stretch','flex-start','center','flex-end','baseline'];
const letters = ['A','B','C','D','E','F'];
const items = (labels, classes = '') => labels.map(text => `<span class="item ${classes}">${text}</span>`).join('');
const row = (content, cls='container') => `<div class="${cls}">${content}</div>`;
const strip = (label, content) => `<div class="strip"><b>${label}</b>${content}</div>`;
const three = items(['1','2','3']);
const terms = ['A','Longer B','Even longer C'];
const pair = '<div class="container"><span class="item-a">A</span><span class="item-b">B</span></div>';
const attachment = '<div class="attachment"><div class="attachment-details"><strong>Invoice attachment</strong><span class="filename">annual-financial-reconciliation-2026-final.pdf</span></div><button type="button">Download</button></div>';
const diagram = (title,html,css,caption) => ({ title,html,css,caption });
const experiment = (title,html,css,controls,caption,options={}) => ({ title,html,css,controls,caption,code:'css',...options });
const corrected = (problem, correction) => choice('fix','Compare CSS',[{label:'Problem',fix:problem},{label:'Correction',fix:correction}]);
const nested = '<div class="app-shell"><b>Shell ↓</b><div class="app-body"><div class="sidebar">Sidebar ↓</div><div class="content"><b>Content ↓</b><div class="toolbar"><span>Search →</span><span>Filter</span></div><div class="panels"><span>Projects →</span><span>Activity</span></div></div></div><small>Footer</small></div>';
const lineItems = items(['A','B','C','D']);
const axisHTML = (direction,horizontal,vertical) => strip('flex-direction: '+direction,
  `<div class="axis-canvas" dir="ltr">
    <div class="axis-guide axis-horizontal ${horizontal}">${horizontal} axis <span aria-hidden="true"></span><span class="axis-description">points right</span></div>
    <div class="axis-guide axis-vertical ${vertical}">${vertical} axis <span aria-hidden="true"></span><span class="axis-description">points down</span></div>
    <div class="axes ${direction}">${three}</div>
  </div>`);
const inspect = row(items(['A · 8rem','B · 8rem','C · 8rem']));
export const comparisons = {
  'flex-axes': diagram('Reading the axes',axisHTML('row','Main','Cross')+axisHTML('column','Cross','Main'),
    '.axes { display: flex; gap: .5rem; align-items: flex-start; } .column { flex-direction: column; }','Horizontal, left-to-right writing. The solid guide follows the main axis. The dashed guide follows the cross axis.'),
  'flex-playground': experiment('Flexbox playground',row('LABitems'),
    `.container {
  display: flex;
  flex-direction: LABdirection;
  justify-content: LABjustify;
  align-items: LABalign;
  flex-wrap: LABwrap;
  align-content: LABcontent;
  gap: LABgap;
  block-size: 18rem;
}
.item { flex: 0 1 5rem; min-inline-size: 0; }`,
    [property('direction','flex-direction',['row','column','row-reverse','column-reverse'],'Direction'),
      property('justify','justify-content',['space-between',...distribution.filter(v=>v!=='space-between')],'Alignment and distribution'),
      property('align','align-items',['center',...alignment.filter(v=>v!=='center')],'Alignment and distribution'),
      property('content','align-content',['stretch',...distribution],'Alignment and distribution'),
      property('wrap','flex-wrap',['nowrap','wrap','wrap-reverse'],'Wrapping and spacing'),
      property('gap','gap',['12px','0px','8px','24px','40px'],'Wrapping and spacing'),
      choice('items','Items',[3,6,12].map(n=>({label:String(n),items:items(Array.from({length:n},(_,i)=>String.fromCharCode(65+i)))})),'Sample content')],
    'Try twelve items, wrap and space-between for align-content. With nowrap, align-content is inactive. Justification needs spare main-axis space.',{width:620,scroll:true,liveCode:true,boundary:true}),
  'flex-shorthand': diagram('Reading flex: 1 1 auto',row(strip('1','grow')+strip('1','shrink')+strip('auto','basis')),
    '.container { display: flex; flex-wrap: wrap; gap: 1rem; }','Read left to right. Grow distributes surplus space, shrink shares a deficit, and basis sets the starting size.'),
  'flex-justify': diagram('Six ways to distribute spare space', distribution.map(v=>strip(v,row(three,'line '+v))).join(''),
    '.line { display: flex; } .item { flex: 0 0 2rem; }\n'+distribution.map(v=>`.${v} { justify-content: ${v}; }`).join('\n'),'Equal-width items, zero gap. The spaces around and between them come entirely from justify-content.'),
  'flex-align': diagram('Cross-axis alignment',alignment.map(v=>strip(v,row(items(['$','48','.00']),'line '+v))).join(''),
    '.line { display: flex; min-block-size: 4.5rem; gap: .4rem; } .item:nth-child(2) { font-size: 2rem; } .item:nth-child(3) { font-size: .85rem; }\n'+alignment.map(v=>`.${v} { align-items: ${v}; }`).join('\n'),
    'Compare the top, middle and bottom edges. In the baseline row, dashed markers meet at the text baseline. Stretch uses automatic cross sizes.'),
  'flex-lines': diagram('Items within lines and space between lines',strip('align-items: center',row(lineItems,'lines centered'))+strip('align-content: space-between',row(lineItems,'lines spaced')),
    '.lines { display: flex; flex-wrap: wrap; height: 10rem; align-items: center; align-content: stretch; } .item { flex: 0 0 45%; } .item:nth-child(odd) { font-size: 1.6rem; } .spaced { align-content: space-between; }',
    'A and B form the first line, C and D the second. B and D stretch as dashed rulers marking each line’s extent. Extra cross space stretches the lines in the first example or separates them in the second.',),
  'flex-grow': experiment('Measure positive free space',pair,`.container { display: flex; gap: 10px; }
.item-a { flex: LABgrowa 1 LABbasis; min-inline-size: 0; }
.item-b { flex: LABgrowb 1 LABbasis; min-inline-size: 0; }`,
    [choice('growa','A growth factor',['2','1','3','4','5'],'Flexible sizing'),choice('growb','B growth factor',['1','2','3','4','5'],'Flexible sizing'),choice('basis','Both starting bases',['100px','0px','200px'],'Flexible sizing')],
    'At 490px the two items share 480px after the gap. The dashed marks show the starting bases. The readout measures the final widths. These bars have no padding or border.',{width:490,inspector:'pair',liveCode:true}),
  'flex-shrink': experiment('Measure scaled shrinkage',pair,`.container { display: flex; gap: 6px; }
.item-a { flex: 0 LABshrinka 200px; min-inline-size: 0; }
.item-b { flex: 0 LABshrinkb LABbasis; min-inline-size: 0; }`,
    [choice('shrinka','A shrink factor',['1','2','3','4'],'Flexible sizing'),choice('shrinkb','B shrink factor',['1','2','3','4'],'Flexible sizing'),choice('basis','B starting basis',['200px','120px','260px'],'Flexible sizing')],
    'The 6px gap sits outside the item budget. Vary the width or B’s basis and compare how much each item gives up.',{width:306,minWidth:226,maxWidth:406,inspector:'pair',liveCode:true}),
  'flex-basis': experiment('Compare starting sizes',strip('Natural sizes',row(items(terms),'natural'))+strip('Flexible sizes',row(items(terms))),
    '.natural, .container { display: flex; gap: .5rem; }\n.natural .item { flex: 0 1 auto; }\n.container .item { flex: LABbasis; min-inline-size: 0; }',
    [choice('basis','Flexible row',['1 1 0','auto','1'],'Flexible sizing')],'The upper row shows intrinsic starting sizes. Compare explicit zero, auto and the single-number shorthand in the lower row.',{width:520}),
  'flex-wrap': experiment('Wrap at a fixed boundary',row(items(['1','2','3','4'])),'.container { display: flex; flex-wrap: LABwrap; gap: 8px; }\n.item { flex: 0 0 70px; }',
    [choice('wrap','Wrapping mode',['nowrap','wrap','wrap-reverse'],'Wrapping and spacing')],'Four 70px items plus three 8px gaps need 304px. With nowrap they extend beyond the 250px boundary. Wrapping places the fourth item on a new line.',{width:250,scroll:true,boundary:true}),
  'flex-margins': experiment('Where the remaining space goes',row('<span class="item">1</span><span class="item">2</span><span class="last-item item">3</span>'),
    '.container { display: flex; gap: 1rem; }\n.last-item { margin-inline-start: LABmargin; }',[choice('margin','Last inline-start margin',['auto','0'])],
    'The first two items stay one gap apart. The dashed guide before item 3 marks the automatic margin in addition to the gap.',{width:500,inspector:'inlineSpace'}),
  'flex-attachment': experiment('Fit an invoice attachment',attachment,`.attachment { display: flex; gap: 1rem; }
.attachment-details { flex: 1 1 auto; min-inline-size: LABmin; }
.attachment > button { flex: 0 0 auto; }
.filename { display: block; overflow: hidden; text-overflow: ellipsis; white-space: LABspace; overflow-wrap: LABbreak; }`,
    [choice('min','Details minimum',['auto','0']),choice('text','Filename handling',[{label:'Truncate',space:'nowrap',break:'normal'},{label:'Wrap',space:'normal',break:'anywhere'}])],
    'Full filename: annual-financial-reconciliation-2026-final.pdf. Set the minimum to zero, then choose whether the name wraps or truncates.',{width:320,scroll:true}),
  'flex-nested': experiment('Inspect nested containers',nested,`.app-shell, .sidebar, .content { display: flex; flex-direction: column; }
.app-body { display: flex; flex-wrap: wrap; gap: 1rem; min-block-size: 0; }
.sidebar { flex: 0 1 15rem; min-inline-size: 0; }
.content { flex: 1 1 14rem; min-inline-size: 0; }
.toolbar, .panels { display: flex; flex-wrap: wrap; gap: .5rem; }
.app-shell, .app-body, .sidebar, .content, .toolbar, .panels { outline: LABoutline; }`,
    [choice('outline','Container outlines',['1px dashed currentColor','none'])],'Arrows mark the direction inside each container. The body wraps the sidebar and content at narrow widths.',{width:660}),
  'fix-minimum': experiment('Content minimum',row('<span class="flex-item">annualfinancialreconciliation2026final.pdf</span><b>PDF</b>'),
    '.container { display: flex; gap: .75rem; }\n.flex-item { LABfix }',[corrected('min-inline-size: auto; overflow-wrap: normal;','min-inline-size: 0; overflow-wrap: anywhere;')],'Compare the filename with the dashed boundary.',{width:220,scroll:true,boundary:true}),
  'fix-icon': experiment('Compressed icon',row('<span class="icon">✳</span><span class="content">Attachment description</span>'),
    '.container { display: flex; gap: .75rem; }\n.icon { flex: 0 LABfix 3rem; min-inline-size: 0; }\n.content { flex: 1 1 13rem; min-inline-size: 0; }',[corrected('1','0')],'The icon starts at 3rem. Preserving its width leaves the description to wrap.',{width:185}),
  'fix-wrap': experiment('A single flex line',row(items(['Notes','Files','Inbox'])),'.container { display: flex; flex-wrap: LABfix; gap: .5rem; }\n.item { flex: 0 0 5rem; }',[corrected('nowrap','wrap')],'The last label stays inside the boundary when additional lines are allowed.',{width:220,scroll:true,boundary:true}),
  'fix-widths': experiment('Unequal starting widths',row(items(terms)),'.container { display: flex; gap: .5rem; }\n.item { flex: LABfix; min-inline-size: 0; }',[corrected('1 1 auto','1 1 0')],'Equal padding and zero bases give each item the same share.',{width:410}),
  'fix-scroll': experiment('Constrain the scrolling region',row('<b>Activity</b><div class="content">'+Array.from({length:9},(_,i)=>`<p>Update ${i+1}</p>`).join('')+'</div><b>End of panel</b>'),
    '.container { display: flex; flex-direction: column; block-size: 11rem; }\n.content { flex: 1 1 auto; LABfix }',
    [corrected('min-block-size: auto; overflow: visible;','min-block-size: 0; overflow: auto;')],'With the correction, the activity list scrolls while the panel footer remains visible.',{scroll:true,scrollRegions:{content:'Activity log'}}),
  'fix-margin': experiment('Separate the final action',row('<span class="item">Back</span><span class="item last-item">Next</span>'),'.container { display: flex; gap: .5rem; }\n.last-item { margin-inline-start: LABfix; }',[corrected('0','auto')],'The inline-start margin absorbs remaining space on the row.',{width:420}),
  'flex-inspect': diagram('Inspect a wrapping row',inspect,'.container { display: flex; flex-wrap: wrap; gap: 1rem; } .item { flex: 1 1 8rem; }','Dashed outer boundary → flex container. Outlined children → direct items. Each starts at 8rem, with a 1rem gap between neighbors.'),
  'flex-order': diagram('Document order and focus sequence',strip('Document and visual order',row(items(['① Name','② Email','③ Submit'])))+strip('Visually reordered',row(items(['① Name','② Email','③ Submit']),'reordered')),
    '.container, .reordered { display: flex; flex-wrap: wrap; gap: .5rem; } .reordered > :last-child { order: -1; }','Numbers show keyboard sequence. Moving Submit to the visual start gives ③ → ① → ② on screen. These labels are static.'),
  'flex-logical': diagram('Logical margins in both directions',['ltr','rtl'].map(dir=>strip(dir==='ltr'?'LTR →':'← RTL',`<div class="container" dir="${dir}"><b>Lounge</b><span class="account">My account</span></div>`)).join(''),
    '.container { display: flex; flex-wrap: wrap; gap: 1rem; } .account { margin-inline-start: auto; }','The brand starts each row. The account action follows the same source order and reaches the opposite edge.'),
  'flex-reflow': diagram('Same content at two widths',['wide','narrow'].map(size=>strip(size,row(items(['Lounge','Articles','Account']),'bar '+size))).join(''),
    '.bar { display: flex; flex-wrap: wrap; gap: .5rem; } .bar > span { flex: 1 1 6rem; } .narrow { max-inline-size: 10rem; }','Both windows contain the same three labels. Each item moves to its own line in the narrow window.'),
};
