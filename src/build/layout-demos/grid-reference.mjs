import { escapeHtml as e } from '../content.mjs';
import { selectFrame } from './chrome.mjs';

const guides = {
  sizing:['css-grid/sizing','Track sizing','#track-sizing'],
  placement:['css-grid/placement','Item placement','#placement'],
  flow:['css-grid/placement','Auto-placement','#auto-placement-algo'],
  alignment:['css-grid/alignment','Alignment and accessibility','#alignment'],
  responsive:['css-grid-responsive','Responsive layouts','#auto-repeat'],
  subgrid:['css-grid-responsive/advanced','Subgrid and nested grids','#subgrids'],
  advanced:['css-grid-responsive/advanced','Advanced Grid techniques','#grid-shorthand'],
};
const entries = [
  ['display','container','sizing','grid','Establishes a grid formatting context, with block-level or inline-level outer display.'],
  ['grid-template-columns','container','sizing','repeat(3, minmax(0, 1fr))','Defines the explicit column tracks and their line names.'],
  ['grid-template-rows','container','sizing','auto 1fr auto','Defines the explicit row tracks and their line names.'],
  ['grid-template-areas','container','placement','"header header" "nav main"','Names rectangular groups of cells and creates corresponding start and end lines.'],
  ['grid-template','container','sizing','auto 1fr / 12rem 1fr','Sets the explicit rows, columns and areas together.'],
  ['grid-auto-columns','container','flow','8rem 12rem','Sizes implicit columns using a repeating list of track sizes.'],
  ['grid-auto-rows','container','flow','minmax(3rem, auto)','Sizes implicit rows using a repeating list of track sizes.'],
  ['grid-auto-flow','container','flow','row dense','Selects the placement direction and whether earlier holes may be filled.'],
  ['grid','container','advanced','auto-flow 5rem / repeat(3, 1fr)','Sets explicit and implicit grid properties together. Values omitted by the syntax reset to their initial values.'],
  ['gap','container','alignment','1rem 2rem','Sets row and column gutters in that order.'],
  ['row-gap','container','alignment','1rem','Sets the gutter between rows.'],
  ['column-gap','container','alignment','2rem','Sets the gutter between columns.'],
  ['justify-items','container','alignment','start','Sets the default inline-axis alignment of items inside their areas.'],
  ['align-items','container','alignment','baseline','Sets the default block-axis alignment of items inside their areas.'],
  ['place-items','container','alignment','center start','Sets align-items and justify-items together.'],
  ['justify-content','container','alignment','space-between','Distributes the grid tracks in available inline-axis space.'],
  ['align-content','container','alignment','center','Distributes the grid tracks in available block-axis space.'],
  ['place-content','container','alignment','center space-between','Sets align-content and justify-content together.'],
  ['grid-column-start','item','placement','content-start','Places the inline-start edge or contributes a span.'],
  ['grid-column-end','item','placement','span 2','Places the inline-end edge or contributes a span.'],
  ['grid-row-start','item','placement','2','Places the block-start edge or contributes a span.'],
  ['grid-row-end','item','placement','-1','Places the block-end edge or contributes a span.'],
  ['grid-column','item','placement','1 / -1','Sets the start and end column line together.'],
  ['grid-row','item','placement','2 / span 3','Sets the start and end row line together.'],
  ['grid-area','item','placement','main','Places an item by name or sets up to four line values in row-start, column-start, row-end, column-end order.'],
  ['justify-self','item','alignment','end','Overrides the inline-axis alignment for this item.'],
  ['align-self','item','alignment','center','Overrides the block-axis alignment for this item.'],
  ['place-self','item','alignment','start end','Sets align-self and justify-self together.'],
  ['order','item','advanced','1','Changes order-modified document order for placement and painting. Preserve meaningful document order.'],
  ['z-index','item','advanced','2','Controls stacking where items overlap. Grid items can use it without positioned layout.'],
];

const values = [
  ['fr','Unit','sizing','1fr','A share of leftover space in the grid sizing algorithm.','grid-template-columns','flex_value'],
  ['repeat()','Function','sizing','repeat(3, 1fr)','Repeats a track pattern. In an auto-repeat, the number of repetitions depends on available space and the track definition.','grid-template-columns','repeat'],
  ['minmax()','Function','sizing','minmax(0, 1fr)','Sets track minimum and maximum sizing functions. The minimum cannot be a flex value.','grid-template-columns','minmax'],
  ['fit-content()','Function','sizing','fit-content(12rem)','Caps growth towards max-content while respecting the automatic minimum.','grid-template-columns','fit-content_function'],
  ['auto-fit','Keyword','responsive','repeat(auto-fit, minmax(8rem, 1fr))','Collapses empty repeated tracks after placement.','grid-template-columns','repeat.auto-fit'],
  ['auto-fill','Keyword','responsive','repeat(auto-fill, minmax(8rem, 1fr))','Fills the available space with as many repetitions as fit, retaining empty tracks.','grid-template-columns','repeat.auto-fill'],
  ['auto','Keyword','sizing','auto 1fr','Uses an automatic track minimum and a max-content-like maximum that can stretch. Other Grid properties assign their own meaning to this keyword.','grid-template-columns','auto'],
  ['min-content','Keyword','sizing','min-content 1fr','Uses the largest minimum content contribution for a track, often driven by the longest unbreakable segment.','grid-template-columns','min-content'],
  ['max-content','Keyword','sizing','max-content 1fr','Uses the largest maximum content contribution for a track, often the size needed without soft wrapping.','grid-template-columns','max-content'],
  ['span','Keyword','placement','span 2','Counts tracks away from the opposite placement edge or declares an automatic span.','grid-column','span'],
  ['subgrid','Keyword','subgrid','subgrid','Shares the parent tracks spanned by this grid item on the specified axis.','grid-template-rows','subgrid'],
];

const resolveInitial = (prop,data, ancestry = []) => {
  const initial = data[prop]?.initial;
  if (!Array.isArray(initial)) return initial ?? 'See constituent properties';
  return initial.map(name=>ancestry.includes(name)?name:`${name} (${resolveInitial(name,data,[...ancestry,prop])})`).join(', ');
};
const mdn = prop=>`https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/${prop}`;
const spec = (group) => group==='alignment'?'https://www.w3.org/TR/css-align-3/':group==='subgrid'?'https://www.w3.org/TR/css-grid-2/#subgrids':'https://www.w3.org/TR/css-grid-1/'+guides[group][2];
const sectionLink = group=>`<a href="/articles/${guides[group][0]}/${guides[group][2]}">${guides[group][1]}</a>`;
const related = (property,index) => entries.filter(([name,,group])=>group===entries[index][2] && name!==property).slice(0,3).map(([name])=>`<a href="#ref-${name}"><code>${name}</code></a>`).join(', ');
const category = {sizing:'sizing',responsive:'sizing',placement:'placement',flow:'placement',alignment:'alignment',advanced:'advanced',subgrid:'advanced'};
const filters=[['','All entries'],['container','Container properties'],['item','Item properties'],['alignment','Alignment'],['placement','Placement'],['sizing','Track sizing'],['function','Functions'],['unit','Units'],['keyword','Keywords'],['advanced','Advanced features']];
export function gridReference(data) {
  const properties = entries.map(([name,scope,group,example,description],i)=>{
    const property = data[name];
    return `<section class="grid-reference-entry" id="ref-${name}" data-facets="${scope} ${category[group]}">
      <h3><code>${name}</code></h3><p>${description}</p>
      <dl><dt>Syntax and accepted values</dt><dd><code>${e(property.syntax)}</code></dd><dt>Initial value</dt><dd><code>${e(resolveInitial(name,data))}</code></dd>
      <dt>Applies to</dt><dd>${name==='display'?'All elements':scope==='item'?'Grid items in this guide':'Grid containers in this guide'}. Inherited: ${property.inherited?'yes':'no'}.</dd>
      <dt>Example</dt><dd><code>${name}: ${e(example)}</code></dd>
      <dt>Related</dt><dd>${related(name,i)} · ${sectionLink(group)}</dd></dl>
      <p>Grid behavior ships across Chromium, Firefox and Safari. Check individual value support in the <a href="${mdn(name)}#browser_compatibility">compatibility table</a> and read the <a href="${spec(group)}">specification</a>.</p>
    </section>`;
  });
  const terms = values.map(([name,type,group,example,description,property])=>`<section class="grid-reference-entry" id="ref-${name.replace('()','')}" data-facets="${type.toLowerCase()} ${category[group]}">
    <h3><code>${name}</code></h3><p>${type}. ${description}</p>
    <p><code>${property}: ${e(example)}</code></p><p>${sectionLink(group)} · <a href="#ref-${property}">Related property</a> ·
    <a href="${mdn(property)}#browser_compatibility">Browser compatibility by value</a> · <a href="${spec(group)}">Specification</a></p>
  </section>`);
  return `<div id="grid-reference" class="grid-reference">
    <div class="grid-reference-controls" hidden><label>Search Grid reference <input type="search"></label>
    <label>Filter by ${selectFrame(`<select>${filters.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select>`)}</label>
    <p role="status"></p></div>${properties.join('')}${terms.join('')}</div>`;
}
