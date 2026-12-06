import { gridRule, escapeGrid } from './grid-model.js';
import { width } from './grid-examples.js';

const cards = (content, tag='div') => content.map(([title,body])=>`<${tag} class="item"><strong>${title}</strong><p>${body}</p></${tag}>`).join('\n  ');
const skin = '.item { padding: .65rem; border: 1px solid currentColor; border-radius: .25rem; min-inline-size: 0; overflow-wrap: anywhere; }\n.item p { margin: .4rem 0 0; }';
const fluid = min => `repeat(auto-fit, minmax(min(100%, ${min}), 1fr))`;
const frame = (selector, html, base, ...rules) => ({html,css:[
  gridRule(selector,{display:'grid',gap:'1rem',...base}),skin,...rules,
].join('\n\n')});
const query = (min, selector, declarations) => `@container (min-width: ${min}) {\n${gridRule(selector,declarations)}\n}`;
const wrapper = html => `<div class="example">\n  ${html}\n</div>`;
const container = gridRule('.example',{'container-type':'inline-size'});
const regions = (parts) => parts.map(([tag,cls,html])=>`<${tag} class="item ${cls}">${html}</${tag}>`).join('\n    ');
const named = names => names.map(name=>gridRule('.'+name,{'grid-area':name})).join('\n');
const pattern = (title,note,create,widthValue=620) => ({title,note,fields:[width(widthValue)],width:widthValue,build:create});
const shell = (parts,wideAreas,wideTracks,min) => {
  const names=parts.map(part=>part[1]);
  return frame('.grid',wrapper(`<div class="grid">\n    ${regions(parts)}\n  </div>`),
    {'grid-template-columns':'minmax(0, 1fr)','grid-template-areas':names.map(n=>`"${n}"`).join(' ')},
    container,named(names),query(min,'.grid',{'grid-template-columns':wideTracks,'grid-template-areas':wideAreas}));
};
const table = (caption,headers,rows) => `<table>
    <caption>${caption}</caption>
    <thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${name}</th>${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('\n    ')}</tbody>
  </table>`;
const scrollTables=[
  '.table-window { overflow: auto; }',
  'table { border-collapse: collapse; inline-size: 100%; }',
  'caption { font-weight: 700; text-align: start; padding-block: .5rem; }',
  'th, td { border: 1px solid currentColor; padding: .4rem; text-align: start; }',
].join('\n');
const tableWindow = (name,html) => `<div class="table-window" tabindex="0" role="region" aria-label="${escapeGrid(name)}">\n  ${html}\n</div>`;

export const gridPatterns = {
  'grid-pattern-cards':pattern('Responsive card collection','Use auto-fit when the remaining cards should grow into free space. Keep each card in source order and reduce the preferred minimum when translated titles need more room.',()=>frame('.grid',
    `<ul class="grid">\n  ${cards([['Field recording','Saturday · 10 a.m.'],['Print workshop','Sunday · Noon'],['Open rehearsal','Tuesday · 6 p.m.']], 'li')}\n</ul>`,
    {'grid-template-columns':fluid('10rem'),padding:'0',margin:'0','list-style':'none'})),
  'grid-pattern-dashboard':pattern('Application dashboard','Use named areas to keep the overview, alerts and navigation readable as a shell. Preserve the meaning of labels as the panels move.',()=>shell([
    ['header','header','<strong>Operations</strong> · Weekly dashboard'],
    ['nav','nav','Reports · Teams · Settings'],
    ['section','main','<strong>Bookings</strong><p>42 confirmed this week</p>'],
    ['aside','alerts','<strong>Alerts</strong><p>Two rooms need review.</p>'],
  ],'"header header header" "nav main alerts"','minmax(0, 7rem) minmax(0, 1fr) minmax(0, 9rem)','33rem')),
  'grid-pattern-holy-grail':pattern('Holy Grail layout','Put the flexible reading track between two support columns. Set a zero minimum on the flexible track so a long URL can wrap instead of expanding the layout.',()=>shell([
    ['header','header','<strong>Local Architecture Archive</strong>'],
    ['nav','nav','Collections · Timeline'],
    ['article','main','<strong>Restoring the central library</strong><p>Notes from the city’s planning archive.</p>'],
    ['aside','aside','<strong>Archive credits</strong><p>Research desk</p>'],
    ['footer','footer','Reading room open weekdays'],
  ],'"header header header" "nav main aside" "footer footer footer"','minmax(0, 8rem) minmax(0, 1fr) minmax(0, 8rem)','32rem')),
  'grid-pattern-products':pattern('Product collection','Use a fluid minimum when the same collection appears in a catalogue and a narrow recommendation panel. Keep prices and names as text.',()=>frame('.grid',
    `<ul class="grid">\n  ${cards([['Desk lamp','Amber glass · $46'],['Studio stool','Solid ash · $84'],['Grip tray','Glazed stoneware · $26'],['Reading light','Brass finish · $62']],'li')}\n</ul>`,
    {'grid-template-columns':fluid('9rem'),padding:0,margin:0,'list-style':'none'},'.item { border-block-start-width: .35rem; }')),
  'grid-pattern-pricing':pattern('Pricing comparison cards','A row subgrid aligns prices, descriptions and plan terms across cards. Use a real table when customers must compare individual feature rows.',()=>frame('.grid',
    `<div class="grid">\n  ${[['Day pass','$24','One visit','Reserve ahead'],['Monthly','$85','Access to all weekday sessions and two lockers','Billed monthly'],['Team','$190','Three members','Billed monthly']].map(([title,price,desc,term])=>`<article class="item plan"><strong>${title}</strong><b>${price}</b><p>${desc}</p><small>${term}</small></article>`).join('\n  ')}\n</div>`,
    {'grid-template-columns':fluid('9rem')},gridRule('.plan',{display:'grid','grid-template-rows':'auto auto 1fr auto',gap:'inherit'}),
    '@supports (grid-template-rows: subgrid) { .plan { grid-row: span 4; grid-template-rows: subgrid; } }')),
  'grid-pattern-editorial':pattern('Editorial article','Name the lines by their purpose. Full-bleed figures still need meaningful alternative text when they carry information.',()=>frame('.grid',
    '<article class="grid"><header class="item">City guide · Walking the waterfront</header><p class="item">Start at the old ferry terminal, then follow the footpath east toward the library.</p><figure class="item bleed"><div class="card-image" aria-hidden="true"></div><figcaption>The waterfront route starts beside the ferry terminal.</figcaption></figure><blockquote class="item">Leave time for the footpath at dusk.</blockquote></article>',
    {'grid-template-columns':'[full-start] minmax(.5rem, 1fr) [text-start] minmax(0, 26rem) [text-end] minmax(.5rem, 1fr) [full-end]'},
    gridRule('.grid > *',{'grid-column':'text',margin:'0'}),gridRule('.grid > .bleed',{'grid-column':'full'}))),
  'grid-pattern-gallery':pattern('Image gallery','Reserve image space using aspect-ratio and widen the lead image at a container breakpoint. Keep captions in HTML and choose alternative text based on context.',()=>frame('.grid',wrapper(
    `<div class="grid">\n  ${[['Reading nook','lounge-reading-nook.webp','Caramel lounge chair in a softly lit olive-green room'],['Lounge','lounge.webp','Warm interior of The Cascade Lounge'],['Layout study','tcl-cq-cover.webp','Still life with objects arranged in nested frames'],['Resource shelf','tcl-resources-hero.webp','Books and objects arranged on a warm reading shelf']].map(([label,image,alt],i)=>`<figure class="item photo${i===0?' lead':''}"><img src="/assets/${image}" alt="${alt}" loading="lazy"><figcaption>${label}</figcaption></figure>`).join('\n  ')}\n</div>`),
    {'grid-template-columns':fluid('9rem')},container,'.photo { margin: 0; } .photo > img { display: block; inline-size: 100%; aspect-ratio: 4 / 3; object-fit: cover; } .lead > img { aspect-ratio: 2 / 1; }',
    query('30rem','.lead',{'grid-column':'span 2'}))),
  'grid-pattern-bento':pattern('Bento layout','Make the overview prominent through a named span. The rest of the cards follow source order so sparse packing can safely leave space.',()=>frame('.grid',wrapper(
    `<div class="grid">\n  ${cards([['This week','Six sessions and two new arrivals.'],['Bookings','12 reserved'],['Availability','Three rooms free'],['News','Next opening is Friday']],'section')}\n</div>`),
    {'grid-template-columns':fluid('9rem')},container,query('30rem','.item:first-child',{'grid-column':'span 2','grid-row':'span 2'}))),
  'grid-pattern-shell':pattern('Application shell','Use a container query to move navigation alongside the content and keep support links after the main content in the document.',()=>shell([
    ['header','header','<strong>Workshop planner</strong>'],
    ['nav','nav','Schedule · Rooms'],
    ['section','main','<strong>Schedule</strong><p>Studio drawing · 4 p.m.</p>'],
    ['aside','aside','<strong>Room notes</strong><p>Bring a sketchbook.</p>'],
    ['footer','footer','Help · Account'],
  ],'"header header" "nav main" "nav aside" "footer footer"','minmax(0, 9rem) minmax(0, 1fr)','27rem')),
  'grid-pattern-form':pattern('Form with aligned fields','A column subgrid aligns each label and control with their parent tracks. Keep the explicit label associations when copying the HTML.',()=>frame('.grid',wrapper(
    '<form class="grid"><div class="group"><label for="workshop-name">Full name</label><input id="workshop-name" name="name" autocomplete="name"></div><div class="group"><label for="workshop-email">Email address</label><input id="workshop-email" name="email" type="email" autocomplete="email"></div><div class="group"><label for="workshop-notes">Access needs</label><textarea id="workshop-notes" name="notes"></textarea></div></form>'),
    {'grid-template-columns':'minmax(0, 1fr)'},container,
    '.group { display: grid; gap: inherit; grid-column: 1 / -1; } .group :is(input, textarea) { min-inline-size: 0; font: inherit; }',
    query('26rem','.grid',{'grid-template-columns':'minmax(0, 9rem) minmax(0, 1fr)'}),
    '@container (min-width: 26rem) { .group { grid-template-columns: minmax(0, 9rem) minmax(0, 1fr); } @supports (grid-template-columns: subgrid) { .group { grid-template-columns: subgrid; } } }')),
  'grid-pattern-hero':pattern('Layered hero','Give the art and the copy the same grid area. Put text on its own opaque surface so the contrast stays predictable across image crops.',()=>frame('.grid',
    '<header class="grid"><div class="card-image art" aria-hidden="true"></div><div class="item cover-copy"><strong>Evening at the studio</strong><p>Open house on the first Friday.</p></div></header>',
    {'min-block-size':'12rem'},'.grid > * { grid-area: 1 / 1; } .art { background: linear-gradient(135deg, #183629, #a55936); } .cover-copy { place-self: end start; margin: 1rem; background: #fff8e8; color: #242d24; }')),
  'grid-pattern-footer':pattern('Site footer','Let groups wrap into as many columns as fit. Use lists inside each group for real destinations and retain a consistent reading sequence.',()=>frame('.grid',
    '<footer class="grid"><section><strong>Visit</strong><ul><li>Hours</li><li>Directions</li></ul></section><section><strong>Learn</strong><ul><li>Workshops</li><li>Reading room</li></ul></section><section><strong>Get in touch</strong><ul><li>Membership</li><li>Accessibility</li></ul></section></footer>',
    {'grid-template-columns':fluid('9rem')},'ul { padding-inline-start: 1.25rem; }')),
  'grid-pattern-calendar':pattern('Calendar and upcoming events','Use Grid for the calendar workspace and a table for days, where row and column relationships carry meaning. The schedule can add implicit rows without changing the table.',()=>frame('.grid',wrapper(
    `<div class="grid">\n  ${tableWindow('Workshop calendar',table('May workshop dates',['Week','Mon','Tue','Wed','Thu','Fri'],[['Week 1','5','6','7','8','9'],['Week 2','12','13','14','15','16']]))}\n  <aside class="events"><strong>Upcoming</strong><div class="item">May 8 · Print studio</div><div class="item">May 12 · Drawing</div></aside>\n</div>`),
    {'grid-template-columns':'minmax(0, 1fr)'},container,scrollTables,
    '.events { display: grid; align-content: start; grid-auto-rows: minmax(2.5rem, auto); gap: .5rem; }',
    query('34rem','.grid',{'grid-template-columns':'minmax(0, 2fr) minmax(0, 1fr)'}))),
  'grid-pattern-navigation':pattern('Navigation and content','Let the chapter navigation stack before the example when labels would squeeze the reading column. Use real links in the navigation.',()=>frame('.grid',wrapper(
    '<div class="grid"><nav class="item" aria-label="Workshop handbook"><ul><li><a href="#arriving">Arriving</a></li><li><a href="#materials">Materials</a></li></ul></nav><section class="item"><strong id="arriving">Arriving</strong><p>Enter at the courtyard on Oak Street.</p><strong id="materials">Materials</strong><p>Bring a pencil and a notebook.</p></section></div>'),
    {'grid-template-columns':'minmax(0, 1fr)'},container,'.grid ul { margin: 0; padding-inline-start: 1.25rem; } .grid nav a { display: inline-flex; align-items: center; min-block-size: 2rem; }',query('24rem','.grid',{'grid-template-columns':'minmax(0, 1fr) minmax(0, 2fr)'}))),
  'grid-pattern-comparison':pattern('Feature comparison','Grid aligns the supporting summary and the shared comparison region. A native table gives each value its row and column headers.',()=>frame('.grid',wrapper(
    `<div class="grid"><aside class="item"><strong>Choosing a plan</strong><p>Start with the hours you can attend.</p></aside>${tableWindow('Membership features',table('Membership features',['Feature','Day pass','Monthly'],[['Access','One session','Weekdays'],['Locker','On request','Included'],['Guests','One','Two']]))}</div>`),
    {'grid-template-columns':'minmax(0, 1fr)'},container,scrollTables,query('35rem','.grid',{'grid-template-columns':'minmax(0, 1fr) minmax(0, 2fr)'}))),
};
