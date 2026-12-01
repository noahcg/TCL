import { patterns, recipes } from './flexbox-sources.mjs';
import { comparisons } from './mechanics.mjs';

const choose = (key, label, values, group) => ({ key, label, values, group });
const binary = (key, label, first, second, group) => choose(key, label, [first, second], group);
const extra = '<p>Review the design notes, confirm the next milestone and share the revised brief with the project team.</p>';
const metrics = [['Total users','1,248'], ['Active users','846'], ['New accounts','126'], ['Sessions','3,482'], ['Articles read','5,891'], ['Saved articles','274']];
const ratio = (a,b) => `@media (min-width: 50rem) {
  .split-layout { flex-wrap: nowrap; }
  .split-feature { flex: ${a} 1 0; }
  .split-content { flex: ${b} 1 0; }
}`;
const bounded = [['100dvh','100cqh'], ['100vh','100cqh'], ['4vi','4cqi'], ['@media (max-height:', '@container lab (max-height:'], ['@media (min-width:', '@container lab (min-width:']];
const patternSettings = {
  navigation: {
    inspector: 'inlineSpace',
    caption: 'Brand → navigation → account. The inline-start margin before My account takes the spare space on its line. Link text remains in reading order in both directions.',
    controls: [choose('direction','Writing direction',['ltr','rtl'],'Direction')],
  },
  toolbar: {
    caption: 'Search grows from 12rem. Filter and Export keep their natural widths until a new line is needed. The input has a label independent of its placeholder.',
    controls: [choose('export','Export label',['Export','Export all invoices'],'Sample content')],
  },
  actions: {
    caption: 'Cancel and Save move as a group. Add Delete to absorb space after it on a shared line. Keep the DOM order meaningful for keyboard users.',
    controls: [choose('alignment','Group alignment',['flex-end','center','flex-start'],'Alignment'),
      binary('separation','Action grouping',{label:'Cancel and Save',delete:'',margin:'0'},{label:'Separate Delete',delete:'  <button class="delete-action" type="button">Delete</button>',margin:'auto'},'Sample content'),
      choose('save','Save label',['Save','Save all project changes'],'Sample content')],
  },
  'equal-cards': {
    caption: 'Compare the bottom edges within one line, then resize until the third card sits alone. A maximum limits how far it can grow. Card titles identify each article.',
    controls: [choose('maximum','Maximum card width',['none','24rem'],'Flexible sizing')],
  },
  'card-footers': {
    inspector: 'footerSpace',
    caption: 'The dashed guide above a footer marks spare block space. Turn off the automatic margin to let the link follow the text. Each link names its article.',
    controls: [choose('margin','Footer block-start margin',['auto','0'])],
  },
  sidebar: { caption: 'Workspace navigation starts at 15rem. Overview starts at 30rem and receives almost all extra width. Stacking preserves the navigation-first reading order.' },
  dialog: {
    scrollRegions: { dialog:'Edit project preview', 'dialog-body':'Project details' },
    height: 460, substitute: bounded, scroll: true,
    caption: 'Header → scrolling body → actions. Below 25rem of available height, the whole dialog scrolls. The inline specimen uses the preview height for viewport units and its height query.',
    controls: [binary('extra','Body content',{label:'Short',extra:''},{label:'Long project notes',extra:extra.repeat(10)},'Sample content')],
  },
  people: {
    caption: 'Initials stand in for decorative photos. Name and role grow between the avatar and the named profile link. To see avatar shrinking, choose nowrap and narrow the preview. With wrapping enabled, the link can move to another line.',
    scroll: true, controls: [choose('wrap','Line behavior',['wrap','nowrap'],'Wrapping and spacing'),choose('shrink','Avatar shrink factor',['0','1'],'Flexible sizing'),choose('name','First profile name',['Alex Morgan','Alexandria Morgan-Santiago'],'Sample content')],
  },
  tags: {
    caption: 'Each pill is one list item with a link. Compare natural sizes with growth on the final line. Text labels identify every topic.',
    controls: [choose('grow','Pill growth factor',['0','1'],'Flexible sizing')],
  },
  shell: {
    height: 270, substitute: bounded, scroll: true,
    caption: 'Header → growing Dashboard → status footer. The bounded window supplies the viewport height. Add activity to scroll the whole page and reach its footer.',
    controls: [binary('extra','Recent activity',{label:'One update',extra:''},{label:'Full activity log',extra:extra.repeat(7)},'Sample content')],
  },
  dashboard: {
    caption: 'Illustrative metrics. Each panel groups a name and value. Change the count to see the final line redistribute its own space.',
    controls: [choose('metrics','Panel count',[6,1,2,3,4,5].map(n=>({label:String(n),metrics:metrics.slice(0,n).map(([name,value])=>`  <article class="metric"><h2>${name}</h2><p>${value}</p></article>`).join('\n')})),'Sample content'),
      choose('sizing','Panel sizing',['1 1 12rem','0 1 12rem','1 1 auto'],'Flexible sizing')],
  },
  form: { caption: 'Form ↓ · name row → · label and field ↓. Fields wrap at their 12rem preferred bases. Labels remain attached to their inputs after wrapping.' },
  split: {
    height: 370, substitute: bounded, scroll: true,
    caption: 'Feature → sign-in panel. The preview supplies the viewport units and query width. At 50rem or wider, compare zero-basis growth. Equal padding still contributes to the outer widths. Fields are illustrative.',
    controls: [choose('ratio','Panel proportions',[{label:'Wrap from 25rem bases',ratio:''}, ...[[1,1],[2,1],[1,2]].map(([a,b])=>({label:`${a}∶${b} growth`,ratio:ratio(a,b)}))],'Flexible sizing')],
  },
  empty: {
    caption: 'Main axis ↓ centers the group vertically. Cross axis ↔ centers each item horizontally. The decorative folder is omitted from the reading order.',
    controls: [choose('height','Minimum height',['18rem','12rem','24rem'],'Flexible sizing'),choose('message','Description',[
      {label:'Short description',message:'Create your first project to start organizing your work.'},
      {label:'Long description',message:'Invite your teammates, gather your research and create your first project to start organizing your work in one shared place.'},
    ],'Sample content')],
  },
};
// In order, these regions get solid, dashed and double outlines when Anatomy opens.
const anatomy = {
  navigation: [['.brand','Brand at inline-start'],['.site-nav','Links wrap as a group'],['.account','Automatic margin before the account link']],
  toolbar: [['.toolbar-search','Search grows from 12rem'],['.toolbar > button','The action buttons start at their content widths']],
  actions: [['.action-bar','Container aligns the group'],['.action-bar > button:last-child','Save follows Cancel in source order'],['.delete-action','Delete takes the separating margin when enabled']],
  'equal-cards': [['.card-list','Each flex line distributes its own space'],['.card','Auto cross sizes stretch to the tallest card on each line']],
  'card-footers': [['.card','Column container inside a wrapping row'],['.card > p','Descriptions take different amounts of space'],['.card-actions','The footer collects the remaining space above it']],
  sidebar: [['.workspace','Wrapping row'],['.sidebar','Navigation starts at 15rem'],['.workspace-content','Overview starts at 30rem and grows preferentially']],
  dialog: [['.dialog-header','Header keeps its content height'],['.dialog-body','Body can shrink and scroll'],['.dialog-footer','Actions wrap and remain reachable']],
  people: [['.person-avatar','Decorative avatar'],['.person-details','Flexible name and role'],['.person > a','Named profile action']],
  tags: [['.tag-list','Wrapping list'],['.tag-list > li','One flex item per topic']],
  shell: [['.app-header','Header keeps its natural height'],['.app-content','Main area fills unused height'],['.app-footer','Footer follows all activity']],
  dashboard: [['.dashboard','Flex lines group the panels'],['.metric','Each metric is also a column container']],
  form: [['.profile-form','Outer column'],['.form-row','Wrapping row for related names'],['.form-field','Column keeps a label with its field']],
  split: [['.split-feature','Feature panel'],['.split-content','Welcome panel'],['.login-form','Independent column for the fields']],
  empty: [['.empty-state','Column centers the group on both axes'],['.empty-state-icon','Decorative folder'],['.empty-state-action','The action follows the explanation']],
};
export const patternIds = Object.keys(patterns);
const patternDemos = Object.fromEntries(patternIds.map(id=>['flex-'+id,{...patterns[id],...patternSettings[id],anatomy:anatomy[id],width:960,code:'both'}]));
const recipeDemos = Object.fromEntries(Object.entries(recipes).map(([id,recipe]) => {
  let html = '<div class="container"><span class="item">One</span><span class="item">Two</span><span class="item last-item">Three</span></div>';
  if (id === 'center') html = '<div class="container"><span>Centered</span></div>';
  if (id === 'icon-content') html = '<div class="container"><span class="icon">✳</span><span class="content">Flexible description</span></div>';
  if (id === 'footer') html = '<div class="container"><span>Card title</span><span class="footer">Footer</span></div>';
  return ['recipe-'+id,{...recipe,html,code:'css',compact:true}];
}));
export const flexboxDemos = { ...patternDemos, ...comparisons, ...recipeDemos };
