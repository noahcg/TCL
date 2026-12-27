import { cssInAction } from '../build/css-in-action.mjs';
import { formattingPreview, labAsset } from '../build/layout-demos/index.mjs';
import { detailRoutes, page } from '../build/pages.mjs';
import { readFeature, validateFeature, featureDashboard, articleDemoProposals, demoArticles, selection, demonstratedDemos } from '../build/homepage-feature.mjs';
import { atomicWrite } from './store.mjs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { extname, join, resolve, sep } from 'node:path';
import { checkedRecord, loadContent } from '../build/content.mjs';
import { imageIsCurrent, readMediaCatalog, validateArticleImage } from '../build/article-media.mjs';
import { researchSources, scanWeb, generateDraft } from './ai.mjs';
import { draftRecord, readState, persistState, saveDraft } from './store.mjs';
import { importArticle } from './article-import.mjs';
import { releaseSummary } from './live.mjs';

const security = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; img-src 'self' https: data:; form-action 'self'",
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Cache-Control': 'no-store',
};
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const idPattern = /^[a-f0-9-]{36}$/;
const authoredEntry = entry => ['article', 'quick-win'].includes(entry.type) && entry.adminDraftId == null
  && entry.authoredFile === `${entry.type}-${entry.slug}.json`;
const publicationDraft = entry => ({ id:entry.path, type:entry.type, slug:entry.slug, savedFile:entry.authoredFile,
  publishedAt:entry.status === 'published' ? entry.date || entry.updatedAt || true : null, authored:true });

const maxDraftBytes = 650_000;
class DraftTooLarge extends Error {}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxDraftBytes) throw new DraftTooLarge();
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, size)));
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch { throw new Error('Invalid request data.'); }
}

export async function createAdminServer({ root = process.cwd(), apiKey = process.env.OPENAI_API_KEY,
  homepageBuilder = root => promisify(execFile)(process.execPath, ['scripts/build.mjs'], { cwd: root, timeout: 120000 }),
  model = process.env.TCL_EDITOR_MODEL || 'gpt-6.2-astra', scanner = scanWeb, generator = generateDraft,
  inventoryLoader = () => loadContent(null, { includeUnpublished: true }), publisher, livePreparer, liveSubmitter } = {}) {
  const token = randomBytes(32).toString('hex');
  const state = await readState(root);
  state.releases ??= [];
  // A stopped process may have submitted only one of the two Git pushes. Allow an explicit retry.
  for (const release of state.releases) if (release.status === 'publishing') {
    release.status = 'failed'; release.error = 'Publication was interrupted. Review the release and retry to finish any remaining push.';
  }
  let job = null;
  let pendingJob = Promise.resolve();
  let mutating = false;
  const options = { apiKey, model };
  const findIdea = id => state.scans.flatMap(scan => scan.ideas).find(idea => idea.id === id);
  const findDraft = id => state.drafts.find(draft => draft.id === id);
  const runJob = (type, work) => {
    if (job?.status === 'running') throw new Error('Another task is running. Wait for it to finish.');
    job = { type, status: 'running', startedAt: new Date().toISOString() };
    pendingJob = Promise.resolve().then(work).then(async result => {
      await persistState(root, state);
      job = { ...job, status: 'complete', resultId: result?.id };
    }).catch(error => {
      job = { ...job, status: 'error', error: error.message };
    });
  };
  const server = createServer({ headersTimeout: 10_000, requestTimeout: 30_000 }, async (request, response) => {
    const send = (status, data, type = 'application/json') => {
      response.writeHead(status, { ...security, 'Content-Type': type });
      response.end(request.method === 'HEAD' ? undefined : type === 'application/json' ? JSON.stringify(data) : data);
    };
    // Exact loopback Host validation also blocks DNS rebinding. Never bind this server publicly.
    const expectedHost = `127.0.0.1:${server.address()?.port}`;
    if (request.headers.host !== expectedHost || request.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'Local studio access only.' });
    let url;
    try { url = new URL(request.url, `http://${expectedHost}`); } catch { return send(400, { error: 'Invalid URL.' }); }
    if (['GET', 'HEAD'].includes(request.method) && url.pathname === '/admin/health') {
      return send(200, { app: 'cascade-lounge-editorial-studio', workspace: resolve(root), pid: process.pid, busy: job?.status === 'running' || mutating });
    }
    if (url.pathname.startsWith('/admin/api/')) {
      const supplied = Buffer.from(request.headers['x-admin-token'] || '');
      if (supplied.length !== token.length || !timingSafeEqual(supplied, Buffer.from(token))) return send(403, { error: 'Refresh the studio to reconnect.' });
      if (request.headers['sec-fetch-site'] === 'same-site' ||
          (request.headers.origin && request.headers.origin !== `http://${expectedHost}`)) {
        return send(403, { error: 'Invalid request origin.' });
      }
      if (request.method === 'GET' && url.pathname === '/admin/api/state') {
        try {
          const inventory = await inventoryLoader();
          return send(200, { ...state, releases: state.releases.map(releaseSummary), localPublishing: Boolean(publisher),
            livePublishing: Boolean(livePreparer && liveSubmitter), job, sources: researchSources, configured: Boolean(apiKey), model,
            inventory: inventory.map(entry => {
              const { title, type, path, status, date } = entry;
              return { title, type, path, status, date, authored:authoredEntry(entry) };
            }) });
        } catch { return send(500, { error: 'Could not load content. Check the studio terminal.' }); }
      }
      if (request.method === 'GET' && url.pathname === '/admin/api/homepage-feature') {
        try { const config = await readFeature(root); return send(200, { ...featureDashboard(config), proposals: await articleDemoProposals(await inventoryLoader(), config) }); }
        catch (error) { return send(400, { error: error.message }); }
      }
      if (request.method !== 'POST') return send(405, { error: 'Method not allowed.' });
      if (request.headers['content-type']?.split(';', 1)[0].trim().toLowerCase() !== 'application/json' ||
          (request.headers['content-encoding'] && request.headers['content-encoding'].toLowerCase() !== 'identity')) {
        return send(415, { error: 'JSON is required.' });
      }
      if (Number(request.headers['content-length']) > maxDraftBytes) return send(413, { error: 'The draft is too large.' });
      if (job?.status === 'running' || mutating) return send(409, { error: 'Another task is running. Wait for it to finish.' });
      mutating = true;
      try {
        const body = await readJson(request);
        if (url.pathname === '/admin/api/homepage-feature') {
          const previous = await readFeature(root);
          if (JSON.stringify(body.expected) !== JSON.stringify(previous)) throw new Error('The homepage settings changed. Reload this panel before saving.');
          let edited = body.config;
          if (body.activate) {
            if (!Object.hasOwn(previous.features, body.activate)) throw new Error('Choose a working demo.');
            edited = { ...previous, mode: 'manual', pinned: body.activate };
            const seen = [...demonstratedDemos(previous), selection(previous).id, body.activate];
            edited.usedDemos = [...new Set([...previous.usedDemos, ...seen])];
            edited.usedArticles = [...new Set([...previous.usedArticles, ...seen.map(id => demoArticles[id]).filter(Boolean)])];
          }
          if (body.demonstratedArticle) {
            const articles = await inventoryLoader();
            if (!articles.some(item => item.type === 'article' && item.slug === body.demonstratedArticle && !['draft','archived'].includes(item.status))) throw new Error('Choose a published article.');
            edited = { ...previous, usedArticles: [...new Set([...previous.usedArticles, body.demonstratedArticle])] };
          }
          const config = validateFeature(edited);
          const alreadyUsed = new Set(demonstratedDemos(previous));
          for (const [month, id] of Object.entries(config.schedule)) {
            if (previous.schedule[month] !== id && alreadyUsed.has(id)) throw new Error('That demo has already been demonstrated. Use the manual switcher to revisit it deliberately.');
          }
          // History is append-only: copy edits and stale clients cannot resurrect used ideas.
          config.usedDemos = [...new Set([...previous.usedDemos, ...config.usedDemos])];
          config.usedArticles = [...new Set([...previous.usedArticles, ...config.usedArticles])];
          const file = join(root, 'content/homepage-feature.json');
          await atomicWrite(file, config);
          try { const build = homepageBuilder(root); pendingJob = build.catch(() => {}); await build; }
          catch {
            if (JSON.stringify(await readFeature(root)) !== JSON.stringify(config)) throw new Error('The build failed and settings changed outside Studio. Your newer changes were preserved.');
            await atomicWrite(file, previous); throw new Error('The preview build failed. Settings were restored.');
          }
          return send(200, { ...featureDashboard(config), proposals: await articleDemoProposals(await inventoryLoader(), config) });
        }
        if (url.pathname === '/admin/api/scan') {
          if (!apiKey) throw new Error('Set OPENAI_API_KEY in .env.local, then restart the studio.');
          runJob('scan', async () => {
            const scan = await scanner({ sourceIds: body.sourceIds, days: body.days, focus: body.focus,
              inventory: await inventoryLoader(), previousIdeas: state.scans.flatMap(scan => scan.ideas), ...options });
            state.scans.unshift(scan);
            return scan;
          });
          return send(202, { accepted: true });
        }
        if (url.pathname === '/admin/api/import-article') {
          const inventory = await inventoryLoader();
          const occupiedSlugs = new Set([...inventory, ...state.drafts].filter(entry => entry.type === 'article').map(entry => entry.slug));
          const draft = importArticle(body.markdown, occupiedSlugs);
          draftRecord(draft);
          const drafts = [draft, ...state.drafts];
          await persistState(root, { ...state, drafts });
          state.drafts = drafts;
          return send(201, { id: draft.id });
        }
        if (url.pathname === '/admin/api/publish-authored') {
          const entry = (await inventoryLoader()).find(item => item.path === body.id && item.status === 'draft' && authoredEntry(item));
          if (!entry) throw new Error('Choose a saved authored draft.');
          if (!publisher) throw new Error('Local publishing is unavailable. Restart Editorial Studio.');
          const draft = publicationDraft(entry);
          runJob('publish', async () => { await publisher(draft, { root, apiKey }); return draft; });
          return send(202, { accepted: true });
        }
        if (url.pathname === '/admin/api/prepare-live') {
          const entry = !idPattern.test(body.id || '') && (await inventoryLoader()).find(item =>
            item.path === body.id && item.status === 'published' && authoredEntry(item));
          const draft = entry ? publicationDraft(entry) : findDraft(body.id);
          if (!draft?.publishedAt) throw new Error('Add the draft to your local site before preparing a live publication.');
          if (!livePreparer) throw new Error('Live publishing is unavailable. Restart the studio with npm run admin.');
          runJob('prepare-live', async () => {
            const release = await livePreparer(draft, { root });
            state.releases.unshift(release);
            return release;
          });
          return send(202, { accepted: true });
        }
        if (!idPattern.test(body.id || '')) throw new Error('Choose a valid idea or draft.');
        if (url.pathname === '/admin/api/deploy-live') {
          const release = state.releases.find(release => release.id === body.id);
          if (!release || body.approved !== true) throw new Error('Review and explicitly approve this release before publishing live.');
          if (!liveSubmitter) throw new Error('Live publishing is unavailable. Restart the studio with npm run admin.');
          runJob('deploy-live', async () => {
            await liveSubmitter(release, { root, onChange: () => persistState(root, state) });
            return release;
          });
          return send(202, { accepted: true });
        }
        if (url.pathname === '/admin/api/generate') {
          if (!apiKey) throw new Error('Set OPENAI_API_KEY in .env.local, then restart the studio.');
          const idea = findIdea(body.id);
          if (!idea) throw new Error('Idea not found.');
          const existing = state.drafts.find(draft => draft.ideaId === idea.id);
          if (existing) return send(200, { id: existing.id });
          runJob('generate', async () => {
            const draft = await generator(idea, { ...options, researchBrief: state.scans.find(scan => scan.ideas.some(entry => entry.id === idea.id))?.brief || '' });
            checkedRecord(draftRecord(draft));
            state.drafts.unshift(draft);
            idea.status = 'drafted';
            return draft;
          });
          return send(202, { accepted: true });
        }
        if (url.pathname === '/admin/api/dismiss') {
          const idea = findIdea(body.id);
          if (!idea) throw new Error('Idea not found.');
          idea.status = body.restore ? 'new' : 'dismissed';
          await persistState(root, state);
          return send(200, { ok: true });
        }
        const previous = findDraft(body.id);
        if (!previous) throw new Error('Draft not found.');
        if (previous.publishedAt && url.pathname !== '/admin/api/preview') throw new Error('This draft has already been added to the site. Edit its content file for further changes.');
        const edited = { ...previous };
        for (const key of ['title', 'slug', 'summary', 'body', 'code', 'note', 'difficulty']) {
          if (key in body) {
            if (typeof body[key] !== 'string') throw new Error('Invalid draft field.');
            edited[key] = body[key];
          }
        }
        if (body.tags !== undefined) {
          if (!Array.isArray(body.tags) || !body.tags.every(tag => typeof tag === 'string')) throw new Error('Invalid tags.');
          edited.tags = body.tags;
        }
        const record = draftRecord(edited);
        if (url.pathname === '/admin/api/preview') return send(200, { html: formattingPreview(checkedRecord(record)) });
        if (!['/admin/api/save', '/admin/api/publish'].includes(url.pathname)) return send(404, { error: 'Unknown action.' });
        const saved = await saveDraft(root, edited, await inventoryLoader());
        Object.assign(previous, saved);
        await persistState(root, state);
        if (url.pathname === '/admin/api/save') return send(200, { id: saved.id, file: `content/authored/${saved.savedFile}` });
        if (!publisher) throw new Error('Local publishing is unavailable. Your draft is saved.');
        runJob('publish', async () => {
          await publisher(saved, { root, apiKey });
          previous.publishedAt = new Date().toISOString();
          return previous;
        });
        return send(202, { accepted: true });
      } catch (error) {
        if (error instanceof DraftTooLarge) return send(413, { error: 'The draft is too large.' });
        return send(400, { error: error.code ? 'Could not save studio data. Check file permissions and try again.' : error.message });
      } finally { mutating = false; }
    }
    if (!['GET', 'HEAD'].includes(request.method)) return send(405, { error: 'Method not allowed.' });
    try {
      if (url.pathname === '/admin') {
        response.writeHead(308, { ...security, Location: '/admin/' }).end();
        return;
      }
      const contentPreview = /^(\/admin\/(draft|local)-preview)(\/(?:articles|quick-wins)\/[a-z0-9-]+\/)(cover\.jpg|(?:[a-z0-9-]+\/){1,2})?$/.exec(url.pathname);
      if (contentPreview) {
        const [, prefix, kind, entryPath, suffix] = contentPreview;
        const isDraft = kind === 'draft';
        const status = isDraft ? 'draft' : 'published';
        const entries = await inventoryLoader();
        const record = entries.find(item => item.status === status && item.path === entryPath);
        if (!record) return send(404, 'Preview not found.', 'text/plain');
        const cover = suffix === 'cover.jpg';
        const path = entryPath + (cover ? '' : suffix || '');
        if (path !== entryPath && !record.guide?.pages.some(view => view.path === path)) return send(404, 'Guide page not found.', 'text/plain');
        let image;
        if (record.type === 'article' && (path === entryPath || record.guide?.chapterLayout === 'article')) {
          const { images } = await readMediaCatalog();
          const candidate = images[record.slug];
          if (imageIsCurrent(record, candidate)) image = await validateArticleImage(record, candidate);
        }
        if (cover) {
          return image
            ? send(200, await readFile(image.source), mime['.jpg'])
            : send(404, 'Draft cover not found.', 'text/plain');
        }
        const entry = image ? { ...record, image: { ...image, path: prefix + entryPath + 'cover.jpg' } } : record;
        const seriesStart = record.seriesStart || record.slug;
        const seriesDrafts = isDraft ? entries.filter(item => item.status === 'draft' && item.type === 'article'
          && (item.slug === seriesStart || item.seriesStart === seriesStart)) : [];
        const previewPaths = new Set([entry, ...seriesDrafts].flatMap(item => item.guide?.pages.map(view=>view.path) || [item.path]));
        const [route] = detailRoutes(entry,[...entries.filter(item=>item.status==='published'), ...seriesDrafts],{ prefix, path });
        const body = route.body.replace(/href="(\/articles\/[^"#]+)(#[^"]*)?"/g, (link, target, fragment='') =>
          previewPaths.has(target) ? `href="${prefix}${target}${fragment}"` : link);
        return send(200, page({ ...route, body, robots:'noindex, nofollow', studioReturn: isDraft ? '/admin/#studio-drafts' : '/admin/#studio-published' }), mime['.html']);
      }
      if (url.pathname.startsWith('/assets/layout-lab/')) {
        const asset = await labAsset(url.pathname.slice('/assets/layout-lab/'.length));
        return asset === null ? send(404, 'Not found.', 'text/plain') : send(200,asset,mime[extname(url.pathname)]);
      }
      const preview = /^\/admin\/demo-preview\/([a-z0-9-]+)\/$/.exec(url.pathname);
      if (preview) {
        const config = await readFeature(root);
        if (!Object.hasOwn(config.features, preview[1])) return send(404, 'Demo not found.', 'text/plain');
        const articles = (await inventoryLoader()).filter(item => item.type === 'article' && !['draft','archived'].includes(item.status));
        return send(200, page({ path: '/', homepage: true, robots:'noindex, nofollow', studioReturn:'/admin/#homepage-demos',
          body: cssInAction(articles, { config: { ...config, mode: 'manual', pinned: preview[1] } }) }), mime['.html']);
      }
      if (url.pathname === '/admin/') {
        const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
        return send(200, html.replace('STUDIO_SESSION_TOKEN', token), mime['.html']);
      }
      if (['/admin/studio.css', '/admin/studio.js', '/admin/preview.css'].includes(url.pathname)) {
        return send(200, await readFile(new URL(`.${url.pathname.slice(6)}`, import.meta.url)), mime[extname(url.pathname)]);
      }
      if (url.pathname.startsWith('/admin/')) return send(404, 'Not found.', 'text/plain');
      const directory = resolve(root, 'dist');
      const pathname = decodeURIComponent(url.pathname);
      if (pathname.includes('\\') || pathname.includes('\0')) throw new Error('Invalid path');
      const path = resolve(directory, `.${pathname}`);
      if (!path.startsWith(directory + sep) && path !== directory) throw new Error('Invalid path');
      const file = extname(path) ? path : join(path, 'index.html');
      return send(200, await readFile(file), mime[extname(file)] || 'application/octet-stream');
    } catch { return send(404, 'Page not found. Run npm run build to preview the site.', 'text/plain'); }
  });
  server.waitForIdle = () => pendingJob;
  return server;
}
