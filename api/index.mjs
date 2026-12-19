// Vercel entry point for every /api/* request.
//
// vercel.json rewrites /api/:path* to this function. Some Vercel setups only
// match a single path segment with a catch-all file (api/[...path].mjs), so the
// rewrite targets this fixed file and the original route is carried in __route.
// The request URL is rebuilt here before it reaches the shared handler.

import handler from '../lib/handler.mjs';
import { mysqlStore, vercelBlobStore } from '../lib/stores.mjs';

let storePromise;
function getStore() {
  const make = process.env.DATABASE_URL
    ? () => mysqlStore(process.env.DATABASE_URL)
    : () => vercelBlobStore();
  if (!storePromise) {
    storePromise = Promise.resolve()
      .then(make)
      .catch((err) => {
        storePromise = null;
        throw err;
      });
  }
  return storePromise;
}

function routeUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const url = new URL(req.url, `${proto}://${host}`);
  const raw = url.searchParams.get('__route');
  url.searchParams.delete('__route');
  // Keep the path the browser asked for. With the rewrite in place url.pathname
  // is already /api/<route>; otherwise rebuild it from the __route parameter.
  if (!/^\/api\/(?!index$)/.test(url.pathname) || url.pathname === '/api/index') {
    const route = String(raw || '').replace(/^\/+/, '');
    url.pathname = `/api/${route}`;
  }
  return url;
}

export default async function vercel(req, res) {
  try {
    const url = routeUrl(req);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;

    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
    });

    const response = await handler(request, { store: await getStore() });

    res.statusCode = response.status;
    for (const [key, value] of response.headers.entries()) {
      if (key.toLowerCase() === 'set-cookie') continue;
      res.setHeader(key, value);
    }
    const cookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
    if (cookies.length) res.setHeader('set-cookie', cookies);

    const buffer = Buffer.from(await response.arrayBuffer());
    res.end(buffer);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'server_error', detail: String(err && err.message ? err.message : err).slice(0, 300) }));
  }
}
