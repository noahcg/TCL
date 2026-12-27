import { handleSuggestion } from '../src/server/suggestion-request.mjs';
import { Readable } from 'node:stream';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve('dist');
const headers = {
  'content-security-policy': "default-src 'self'; script-src 'self' https://www.googletagmanager.com; connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; img-src 'self' https:; form-action 'self'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml' };

const server = createServer(async (request, response) => {
  if (request.url === '/api/suggest/' || request.url === '/api/suggest') {
    // Keep local use validation-only, even when production credentials exist in the shell.
    const origins = ['127.0.0.1', 'localhost'].map(host => `http://${host}:${server.address().port}`);
    const origin = `http://${request.headers.host}`;
    if (!origins.includes(origin)) return response.writeHead(403, { 'Cache-Control': 'no-store' }).end();
    if (request.method !== 'POST') {
      return response.writeHead(405, { ...headers, Allow: 'POST', 'Cache-Control': 'no-store' }).end();
    }
    const result = await handleSuggestion(new Request(origin + request.url, {
      method: 'POST', headers: request.headers,
      body: Readable.toWeb(request, { strategy: { highWaterMark: 1 } }), duplex: 'half',
    }), { origins, accept: async () => {} });
    return response.writeHead(result.status, Object.fromEntries(result.headers)).end(result.body ? await result.text() : undefined);
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let url;
  try {
    url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes('\\') || pathname.includes('\0')) throw new Error('Invalid path');
    const path = resolve(root, '.' + pathname);
    if (path !== root && !path.startsWith(root + sep)) throw new Error('Invalid path');
    const filename = extname(pathname) ? path : join(path, 'index.html');
    const data = await readFile(filename);
    if (!extname(pathname) && !pathname.endsWith('/')) {
      response.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
      return;
    }
    response.writeHead(200, { ...headers, 'content-type': mime[extname(filename)] ?? 'application/octet-stream' });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch {
    const fallback = await readFile(join(root, '404.html')).catch(() => Buffer.from('Page not found.'));
    response.writeHead(404, { ...headers, 'content-type': mime['.html'] });
    response.end(request.method === 'HEAD' ? undefined : fallback);
  }
});

server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log(`Local site at http://127.0.0.1:${server.address().port}/`);
});
