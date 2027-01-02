import { usesDemos, writeLabAssets } from '../src/build/layout-demos/index.mjs';
import { demoStyles } from '../src/build/article-demos.mjs';
import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import mdnData from 'mdn-data';
import { loadContent, sourceUrl } from '../src/build/content.mjs';
import { buildEnvironment } from '../src/build/environment.mjs';
import { compareArticlePublication, loadArticleImages } from '../src/build/article-media.mjs';
import { loadHomeShareImage } from '../src/build/site-media.mjs';
import { articlesPage, curateResource, detailRoutes, home, notFound, page, quickPage, resourcesPage, searchPage, suggestionPage, suggestionThanks, topicsPage, topicPage } from '../src/build/pages.mjs';

import { topics, topicPath, topicEntries, seoMetadata, sitemapXml, atomFeed } from '../src/build/seo.mjs';

const directory = resolve(process.env.TCL_OUTPUT_DIRECTORY || 'dist');
const { publishing, siteUrl, gaMeasurementId } = buildEnvironment();
const analytics = publishing && process.env.VERCEL_ENV === 'production';

const inventory = await loadContent(null, { includeUnpublished:true });
const published = inventory.filter(entry => entry.status === 'published');
const editorial = JSON.parse(await readFile(new URL('../content/editorial.json', import.meta.url), 'utf8'));
// Hosted preview builds must use the same publication boundary as production.
const isLocal = !siteUrl && !process.env.VERCEL_ENV && !process.env.VERCEL_TARGET_ENV && !process.env.CONTEXT;
const localDraft = isLocal && inventory.find(entry =>
  entry.type === 'article' && entry.status === 'draft' && entry.slug === editorial.localArticlePreview);
const artworkEntries = published.filter(entry => entry.type === 'article');
if (localDraft) artworkEntries.push(localDraft);
const images = await loadArticleImages(artworkEntries);
const content = published.map(entry => {
  if (entry.type === 'article') return { ...entry, image: images.get(entry.slug) };
  if (entry.type === 'resource') return curateResource(entry);
  return entry;
});
const previewArticle = localDraft ? { ...localDraft, image:images.get(localDraft.slug) } : null;
const byType = (type) => content.filter(record => record.type === type);
const articles = byType('article').sort(compareArticlePublication);
const quick = byType('quick-win');
const resources = byType('resource');

const homeShareImage = await loadHomeShareImage();

const details = content.flatMap(entry => detailRoutes(entry,content));
const routes = [
  { path: '/', body: home(articles,{ previewArticle }), homepage: true, image: homeShareImage },
  { path: '/articles/', title: 'Articles', body: articlesPage(articles), items:articles },
  { path: '/quick-wins/', title: 'Quick Wins', body: quickPage(quick), items:quick },
  { path: '/resources/', title: 'Resources', body: resourcesPage(resources), items:resources },
  { path:'/topics/', title:'Learn CSS by Topic', body:topicsPage(), items:topics.map(topic => ({ title:topic.title, path:topicPath(topic) })) },
  ...topics.map(topic => ({ path:topicPath(topic), title:topic.title, intro:topic.description, body:topicPage(topic,content), items:topicEntries(topic,content), breadcrumbs:[{title:'CSS Topics',path:'/topics/'},{title:topic.title,path:topicPath(topic)}] })),
  { path: '/suggest/', title: 'Suggest a topic', intro: 'Send The Cascade Lounge a CSS question or an idea for a future article, with an optional email address for a reply.', body: suggestionPage(), noIndex: true },
  { path: '/suggest/thanks/', title: 'Thanks for the idea', intro: 'Thank you for suggesting an article topic for The Cascade Lounge. Explore more CSS articles and guides.', body: suggestionThanks(!publishing), noIndex: true },
  { path: '/search/', title: 'Search', body: searchPage(), noIndex: true },
  { path: null, title: 'Page not found', body: notFound(), noIndex: true },
  ...details,
  ...(previewArticle ? detailRoutes(previewArticle,content).map(route=>({ ...route,noIndex:true })) : []),
];

const reference = new Map();
const mdnGroups = {
  properties: 'CSS property',
  selectors: 'CSS selector',
  atRules: 'CSS at-rule',
  functions: 'CSS function',
  types: 'CSS type',
};
for (const [group, kind] of Object.entries(mdnGroups)) {
  for (const [title, entry] of Object.entries(mdnData.css[group])) {
    if (!sourceUrl(entry.mdn_url) || new URL(entry.mdn_url).hostname !== 'developer.mozilla.org' || entry.status === 'obsolete') continue;
    reference.set(title, { title, kind, syntax: entry.syntax, url: entry.mdn_url });
  }
}
const labels = { article: 'Article', 'quick-win': 'Quick Win', resource: 'Resource' };
const index = {
  content: details.map(({ path, title, intro, entry, guideParent, guideView }) => {
    const seo = seoMetadata(path,title,intro,entry);
    return {
      title, type:guideView ? 'Visual Guide' : labels[entry.type], url:path, summary:seo.description,
      text:[guideView?.searchText ?? entry.searchText, seo.title, ...(entry || guideParent).tags].join(' '),
    };
  }),
  reference: [...reference.values()],
};

await rm(directory, { recursive: true, force: true });
await mkdir(join(directory, 'assets'), { recursive: true });
for (const route of routes) {
  const output = route.path ? join(directory, route.path, 'index.html') : join(directory, '404.html');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, page({
    ...route, image: route.image || homeShareImage, siteUrl: publishing ? siteUrl : null,
    analytics, gaMeasurementId,
    robots: route.noIndex || !publishing ? 'noindex, follow' : null,
  }));
}
// Preserve links from the first local Grid preview without creating extra archive entries.
const gridPreviewAliases = new Map([
  ['/articles/css-grid-layouts/', '/articles/css-grid/'],
  ...['advanced','patterns','tools'].map(tab=>[
    `/articles/css-grid-layouts/${tab}/`, `/articles/css-grid-responsive/${tab}/`,
  ]),
]);
for (const [oldPath,target] of gridPreviewAliases) {
  if (!routes.some(route=>route.path===target)) continue;
  const output=join(directory,oldPath,'index.html');
  await mkdir(dirname(output),{recursive:true});
  await writeFile(output,`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0;url=${target}">
<title>CSS Grid article moved</title>
<h1>CSS Grid article moved</h1>
<p><a href="${target}">Open the CSS Grid article</a></p>
</html>
`);
}

await cp('src/assets', join(directory, 'assets'), {
  recursive: true,
  filter: source => basename(source) !== 'articles' && basename(source) !== '.DS_Store',
});
if (content.some(usesDemos) || usesDemos(previewArticle)) await writeLabAssets(directory);
await mkdir(join(directory, 'assets/articles'), { recursive: true });
for (const image of images.values()) {
  await copyFile(image.source, join(directory, image.path));
}
await writeFile(join(directory, 'assets/article-demos.css'), demoStyles);
await copyFile('src/assets/favicon.ico', join(directory, 'favicon.ico'));
const fonts = [
  ['newsreader', 'newsreader-latin-wght-normal.woff2', 'newsreader.woff2'],
  ['newsreader', 'newsreader-latin-wght-italic.woff2', 'newsreader-italic.woff2'],
  ['dm-sans', 'dm-sans-latin-wght-normal.woff2', 'dm-sans.woff2'],
];
for (const [font, source, target] of fonts) {
  const root = join('node_modules', '@fontsource-variable', font);
  await copyFile(join(root, 'files', source), join(directory, 'assets', target));
  await copyFile(join(root, 'LICENSE'), join(directory, 'assets', `${font}-license.txt`));
}
await copyFile(join('node_modules', 'mdn-data', 'LICENSE'), join(directory, 'assets', 'mdn-data-license.txt'));
await copyFile(join('node_modules', '@vercel/analytics', 'dist/index.mjs'), join(directory, 'assets', 'vercel-analytics.js'));
await copyFile(join('node_modules', '@vercel/analytics', 'dist/index.mjs.map'), join(directory, 'assets', 'index.mjs.map'));
await copyFile(join('node_modules', '@vercel/analytics', 'LICENSE'), join(directory, 'assets', 'vercel-analytics-license.txt'));
await writeFile(join(directory, 'search-index.json'), JSON.stringify(index));
if (publishing) {
  await writeFile(join(directory, 'sitemap.xml'), sitemapXml(routes,siteUrl));
  await writeFile(join(directory, 'feed.xml'), atomFeed(content,siteUrl));
}
await writeFile(join(directory, 'robots.txt'), `User-agent: *\nAllow: /\n${publishing ? `Sitemap: ${new URL('/sitemap.xml', siteUrl).href}\n` : ''}`);
console.log(`Built ${routes.length - 1} routes and a 404 page in dist/.`);
