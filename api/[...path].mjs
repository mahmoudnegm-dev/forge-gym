// Vercel adapter: Node request/response -> Web Request/Response, MySQL (TiDB) storage.
// DATABASE_URL is a mysql:// URL, set as a Vercel environment variable.

import handler from '../lib/handler.mjs';
import { mysqlStore, vercelBlobStore } from '../lib/stores.mjs';

let storePromise;
function getStore() {
  // MySQL (TiDB) when a connection string is set, otherwise Vercel Blob.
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

export default async function vercel(req, res) {
  try {
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
    const url = new URL(req.url, `${proto}://${host}`);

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
