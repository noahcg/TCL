import { parseFragment } from 'parse5';
import { assert, htmlText, nodeText, walk } from './content.mjs';
import { examples, indexes, markersIn } from './layout-demos/registry.mjs';

const attr = (node, name) => node.attrs?.find(item => item.name === name)?.value;
const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const validSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const text = value => typeof value === 'string' && value.trim();
const heading = node => /^h[2-6]$/.test(node.tagName || '');

export function compileGuide(entry) {
  const definition = entry.visualGuide;
  const check = (ok, message) => assert(ok, `${entry.slug} guide: ${message}`);
  check(entry.type === 'article' && entry.format === 'markdown' && !entry.provenance, 'expected authored Markdown article');
  check(Array.isArray(definition?.sections) && definition.sections.length > 1, 'expected at least two sections');
  check(definition.chapterLayout == null || definition.chapterLayout === 'article', 'invalid chapter layout');

  const document = parseFragment(entry.html, { sourceCodeLocationInfo: true });
  const headingOffsets = new Map(document.childNodes.filter(heading).map(node => [attr(node, 'id'), node.sourceCodeLocation.startOffset]));
  const used = new Set(['']);
  const sections = definition.sections.map((section, index) => {
    check(text(section?.label), 'each section needs a navigation label');
    check(index === 0 ? section.slug === '' && !section.anchor && !section.categories
      : validSlug(section.slug) && !used.has(section.slug) && text(section.anchor) && headingOffsets.has(section.anchor) && text(section.title) && text(section.summary),
    'invalid route, heading anchor, or metadata');
    used.add(section.slug);
    const path = entry.path + (section.slug ? section.slug + '/' : '');
    return { ...section, path, offset:index === 0 ? 0 : headingOffsets.get(section.anchor) };
  });

  const pages = [];
  for (const [index, section] of sections.entries()) {
    const end = sections[index + 1]?.offset ?? entry.html.length;
    check(end > section.offset, 'section anchors must follow body order');
    const { categories, indexDemo } = section;
    const { offset, ...view } = section;
    if (!categories) {
      check(!indexDemo, 'a pattern index requires categories');
      pages.push({ ...view, html:entry.html.slice(offset, end) });
      continue;
    }
    const registry = indexes.get(indexDemo);
    check(registry && Array.isArray(categories) && categories.length, 'expected a registered index and categories');
    const expected = new Map(registry.entries.map(pattern => [pattern.anchor, pattern.demo]));
    const patternSlugs = new Set();
    const patterns = [];
    const grouped = categories.map(category => {
      check(text(category?.title) && Array.isArray(category.patterns) && category.patterns.length, 'invalid pattern category');
      return { title:category.title, patterns:category.patterns.map(pattern => {
        const demo = expected.get(pattern?.anchor);
        const start = headingOffsets.get(pattern?.anchor);
        check(demo && start > offset && start < end && validSlug(pattern.slug) && !patternSlugs.has(pattern.slug)
          && text(pattern.summary) && (pattern.seoTitle == null || text(pattern.seoTitle))
          && (pattern.accessibility == null || text(pattern.accessibility)), 'invalid or duplicate pattern registration');
        expected.delete(pattern.anchor);
        patternSlugs.add(pattern.slug);
        const registered = { ...pattern, demo, title:examples.get(demo).title, path:section.path + pattern.slug + '/', offset:start };
        patterns.push(registered);
        return registered;
      }) };
    });
    check(expected.size === 0, 'pattern categories must include every registered index entry');
    patterns.sort((a,b) => a.offset - b.offset);
    const introduction = entry.html.slice(offset, patterns[0].offset);
    check(markersIn(introduction).some(marker => marker.id === indexDemo), 'missing pattern index marker');
    pages.push({ ...view, categories:grouped, html:introduction });
    for (const [position, pattern] of patterns.entries()) {
      const html = entry.html.slice(pattern.offset, patterns[position + 1]?.offset ?? end);
      check(markersIn(html).some(marker => marker.id === pattern.demo), `missing specimen for ${pattern.slug}`);
      const category = grouped.find(group => group.patterns.includes(pattern));
      pages.push({ ...pattern, sectionPath:section.path, related:category.patterns.filter(item => item !== pattern), html });
    }
  }
  const anchors = new Map();
  for (const view of pages) {
    for (const node of walk(parseFragment(view.html))) {
      const id = attr(node, 'id');
      if (id) anchors.set(id, { path:view.path, label:heading(node) ? nodeText(node).trim() : id });
    }
    view.demoIds = markersIn(view.html).map(marker => marker.id);
    view.searchText = htmlText(view.html.replace(/<p>::demo\[[^\]]+\]<\/p>/g, ''));
  }
  return { sections, pages, anchors, chapterLayout:definition.chapterLayout };
}

export function outlineGuide(html) {
  const tree = parseFragment(html, { sourceCodeLocationInfo: true });
  const ids = new Set(walk(tree).map(node => attr(node, 'id')).filter(Boolean));
  const names = [];
  const insertions = [];
  for (const node of tree.childNodes.filter(node => ['h2','h3'].includes(node.tagName))) {
    const title = nodeText(node).trim();
    let id = attr(node, 'id');
    if (!id) {
      const base = slug(title) || 'section';
      id = base;
      for (let suffix = 2; ids.has(id); suffix++) id = `${base}-${suffix}`;
      ids.add(id);
      insertions.push([node.sourceCodeLocation.startTag.endOffset - 1, ` id="${id}"`]);
    }
    names.push({ id, title, level:Number(node.tagName[1]) });
  }
  for (const [offset, insertion] of insertions.reverse()) {
    html = html.slice(0, offset) + insertion + html.slice(offset);
  }
  return { html, names };
}
