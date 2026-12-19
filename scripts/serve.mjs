// Local dev server: static files from public/ plus the real API handler backed
// by a JSON store. Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import handler from '../lib/handler.mjs';
import { jsonStore } from '../lib/stores.mjs';

const PORT = Number(process.argv[2] || 4173);
const ROOT = new URL('../public', import.meta.url).pathname;
const STORE = process.env.FG_LOCAL_STORE || '/tmp/forge-dev-store.json';
await mkdir(dirname(STORE), { recursive: true });
process.env.ADMIN_EMAIL ||= 'owner@forgegym.test';
process.env.ADMIN_PASSWORD ||= 'TestPass-9f3k2';

const store = jsonStore(STORE);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith('/api')) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
    });
    const response = await handler(request, { store });
    res.statusCode = response.status;
    for (const [k, v] of response.headers.entries()) if (k.toLowerCase() !== 'set-cookie') res.setHeader(k, v);
    const cookies = response.headers.getSetCookie?.() || [];
    if (cookies.length) res.setHeader('set-cookie', cookies);
    res.end(Buffer.from(await response.arrayBuffer()));
    return;
  }
  let file = join(ROOT, decodeURIComponent(url.pathname));
  try {
    const info = await stat(file);
    if (info.isDirectory()) file = join(file, 'index.html');
  } catch {
    file = join(ROOT, 'index.html');
  }
  try {
    const data = await readFile(file);
    res.setHeader('content-type', TYPES[extname(file)] || 'application/octet-stream');
    res.setHeader('cache-control', 'no-store');
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end('not found');
  }
});

server.listen(PORT, () => console.log(`forge dev server on http://localhost:${PORT}`));
