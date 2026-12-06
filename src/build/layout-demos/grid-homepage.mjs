import { escapeGrid, gridRule } from '../../assets/grid-model.js';

const lessons = [
  ['css-grid', 'Use three columns', ['Field notes','Reading room','Studio','Workshop'],
    { 'grid-template-columns':'repeat(2, minmax(0, 1fr))' },
    '.ad-track-demo', { 'grid-template-columns':'repeat(3, minmax(0, 1fr))' },
    'Change from two tracks to three and follow the fourth card as it wraps.',
    'The next row uses the same column lines as the first row.'],
  ['css-grid-responsive', 'Give the feature card more space', ['This week','Bookings','Availability','News'],
    { 'grid-template-columns':'repeat(2, minmax(0, 1fr))' },
    '.ad-track-demo > :first-child', { 'grid-column':'1 / -1' },
    'Span both columns with the lead card to make its summary more prominent.',
    'The lead card takes the full row and the supporting cards continue in source order.'],

];

export const gridHomepageDemos = Object.fromEntries(lessons.map(([id,label,items,base,selector,changed,help,result,extra])=>{
  const scope = '.ad-'+id;
  const input = id+'-toggle';
  const html = `<label class="ad-control"><input type="checkbox" id="${input}"><span>${label}</span></label>
    <div class="ad-track-demo">${items.map(item=>`<div class="ad-track-item">${escapeGrid(item)}</div>`).join('')}</div>`;
  const css = [
    gridRule(scope+' .ad-track-demo',{display:'grid',gap:'1rem',...base}),
    gridRule(scope+' .ad-track-item',{ 'min-inline-size':'0','overflow-wrap':'anywhere',padding:'.5rem',border:'1px solid currentColor' }),
    extra,
    gridRule(`${scope}:has(#${input}:checked) ${selector}`,changed),
    `@supports not selector(:has(*)) { ${scope} .ad-control { display: none; } }`,
  ].filter(Boolean).join('\n\n');
  return [id,{html,css,help,result,support:'selector(:has(*))',
    fallback:'The starting layout remains visible with its source when the checked-state selector is unavailable.'}];
}));
