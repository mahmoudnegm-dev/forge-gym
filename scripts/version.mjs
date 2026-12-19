// Rewrite ?v=<hash> on CSS/JS links so a deploy never serves a stale asset
// from the immutable /assets/* cache rule in netlify.toml.
// Run before every deploy: node scripts/version.mjs

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const PUBLIC = join(ROOT, 'public');

async function assets(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await assets(full, out);
    else if (/\.(css|js)$/.test(entry.name)) out.push(full);
  }
  return out;
}

async function htmlFiles(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await htmlFiles(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const hash = createHash('sha256');
for (const file of (await assets(PUBLIC)).sort()) {
  hash.update(relative(PUBLIC, file));
  hash.update(await readFile(file));
}
const version = hash.digest('hex').slice(0, 8);

let touched = 0;
for (const page of await htmlFiles(PUBLIC)) {
  const before = await readFile(page, 'utf8');
  const after = before
    .replace(/(href="\/assets\/css\/[a-z-]+\.css)(\?v=[A-Za-z0-9_]+)?"/g, `$1?v=${version}"`)
    .replace(/(src="\/assets\/js\/[a-z-]+\.js)(\?v=[A-Za-z0-9_]+)?"/g, `$1?v=${version}"`);
  if (after !== before) {
    await writeFile(page, after);
    touched += 1;
  }
}

console.log(JSON.stringify({ version, pages: touched }));
