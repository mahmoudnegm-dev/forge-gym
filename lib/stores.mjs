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
