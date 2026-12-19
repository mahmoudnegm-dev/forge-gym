// Store adapters. Every adapter implements the same four methods:
//   get(key) -> object | null, set(key, value), del(key), list(prefix) -> key[]
// Keys look like "settings" or "classes:cls_abc"; the MySQL adapter splits them
// into (collection, id) so one table holds every record.

/* --------------------------------------------------------------- JSON file */
// Used by the test suite and `npm run serve` so nothing external is needed.

import { readFile, writeFile } from 'node:fs/promises';

export function jsonStore(file) {
  let cache = null;
  const read = async () => {
    if (cache) return cache;
    try {
      cache = JSON.parse(await readFile(file, 'utf8'));
    } catch {
      cache = {};
    }
    return cache;
  };
  const flush = async () => writeFile(file, JSON.stringify(cache, null, 1));

  return {
    async get(key) {
      const data = await read();
      return data[key] === undefined ? null : data[key];
    },
    async set(key, value) {
      await read();
      cache[key] = value;
      await flush();
    },
    async del(key) {
      await read();
      delete cache[key];
      await flush();
    },
    async list(prefix) {
      const data = await read();
      return Object.keys(data).filter((key) => key.startsWith(prefix));
    },
  };
}

/* ------------------------------------------------------------------- MySQL */
// TiDB Cloud (MySQL protocol). One table, JSON documents, strong consistency.

export async function mysqlStore(connectionString) {
  const mysql = await import('mysql2/promise');
  const pool = mysql.createPool({
    uri: connectionString,
    waitForConnections: true,
    connectionLimit: 4,
    enableKeepAlive: true,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    timezone: 'Z',
  });

  const split = (key) => {
    const i = key.indexOf(':');
    return i === -1 ? ['_meta', key] : [key.slice(0, i), key.slice(i + 1)];
  };

  let schemaReady = null;
  const ensureSchema = () => {
    if (!schemaReady) {
      schemaReady = pool
        .query(
          `CREATE TABLE IF NOT EXISTS records (
             collection VARCHAR(32) NOT NULL,
             id VARCHAR(64) NOT NULL,
             body JSON NOT NULL,
             updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
             PRIMARY KEY (collection, id)
           )`,
        )
        .catch((err) => {
          schemaReady = null;
          throw err;
        });
    }
    return schemaReady;
  };

  return {
    async get(key) {
      await ensureSchema();
      const [collection, id] = split(key);
      const [rows] = await pool.query('SELECT body FROM records WHERE collection = ? AND id = ?', [collection, id]);
      if (!rows.length) return null;
      const body = rows[0].body;
      return typeof body === 'string' ? JSON.parse(body) : body;
    },
    async set(key, value) {
      await ensureSchema();
      const [collection, id] = split(key);
      await pool.query(
        'INSERT INTO records (collection, id, body) VALUES (?, ?, CAST(? AS JSON)) ON DUPLICATE KEY UPDATE body = VALUES(body)',
        [collection, id, JSON.stringify(value)],
      );
    },
    async del(key) {
      await ensureSchema();
      const [collection, id] = split(key);
      await pool.query('DELETE FROM records WHERE collection = ? AND id = ?', [collection, id]);
    },
    async list(prefix) {
      await ensureSchema();
      if (!prefix.includes(':')) {
        const [rows] = await pool.query('SELECT collection, id FROM records WHERE collection = ?', [prefix]);
        return rows.map((row) => `${row.collection}:${row.id}`);
      }
      const [collection, idPrefix] = split(prefix);
      const [rows] = await pool.query('SELECT id FROM records WHERE collection = ? AND id LIKE ?', [
        collection,
        `${idPrefix}%`,
      ]);
      return rows.map((row) => `${collection}:${row.id}`);
    },
  };
}

/* ------------------------------------------------------------ Netlify Blobs */
// Kept so the Netlify deployment keeps working while the Vercel one is verified.

export async function blobsStore(name = 'forge-gym') {
  const { getStore } = await import('@netlify/blobs');
  const store = getStore({ name, consistency: 'strong' });
  return {
    async get(key) {
      return await store.get(key, { type: 'json' });
    },
    async set(key, value) {
      await store.setJSON(key, value);
    },
    async del(key) {
      await store.delete(key);
    },
    async list(prefix) {
      const res = await store.list({ prefix });
      return res.blobs.map((blob) => blob.key);
    },
  };
}

/* ------------------------------------------------------------ Vercel Blob */
// KV over Vercel Blob: one JSON object per record, private access, read back
// with the project's read-write token.

export async function vercelBlobStore(token = process.env.BLOB_READ_WRITE_TOKEN, prefixRoot = 'forge-gym') {
  if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is not set');
  const api = 'https://blob.vercel-storage.com';
  const pathFor = (key) => `${prefixRoot}/${key.replace(/:/g, '/')}.json`;
  const headers = { authorization: `Bearer ${token}`, 'x-api-version': '7' };

  const readJson = async (url) => {
    const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) return null;
    return await res.json();
  };

  const findUrl = async (key) => {
    const pathname = pathFor(key);
    const res = await fetch(`${api}?prefix=${encodeURIComponent(pathname)}&limit=1`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    const hit = (data.blobs || []).find((b) => b.pathname === pathname);
    return hit ? hit.url : null;
  };

  return {
    async get(key) {
      const url = await findUrl(key);
      return url ? await readJson(url) : null;
    },
    async set(key, value) {
      const url = `${api}/${pathFor(key)}`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          ...headers,
          'content-type': 'application/json',
          'x-add-random-suffix': '0',
          'x-allow-overwrite': '1',
          'x-cache-control-max-age': '0',
          'x-access': 'private',
        },
        body: JSON.stringify(value),
      });
      if (!res.ok) throw new Error(`blob put failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
    },
    async del(key) {
      const url = await findUrl(key);
      if (!url) return;
      await fetch(`${api}/delete`, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ urls: [url] }),
      });
    },
    async list(prefix) {
      const base = `${prefixRoot}/${prefix.replace(/:/g, '/')}`;
      const res = await fetch(`${api}?prefix=${encodeURIComponent(base)}&limit=1000`, { headers });
      if (!res.ok) return [];
      const data = await res.json();
      return (data.blobs || []).map((blob) =>
        blob.pathname.slice(prefixRoot.length + 1).replace(/\.json$/, '').replace(/\//g, ':'),
      );
    },
  };
}
