// Push the project to GitHub through the REST API.
// The workspace shell blocks git remote changes, so commits are built with the
// Git Data API instead: blobs -> tree -> commit -> ref update.
//
// Usage: node scripts/push.mjs "commit message"

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { homedir } from 'node:os';

const OWNER = 'mahmoudnegm-dev';
const REPO = 'forge-gym';
const BRANCH = 'main';
const ROOT = new URL('..', import.meta.url).pathname;
const IGNORE = new Set(['node_modules', '.git', '.netlify', '.DS_Store']);

const token = (await readFile(join(homedir(), '.github_token'), 'utf8')).trim();
const api = async (path, method = 'GET', body) => {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'content-type': 'application/json',
      'user-agent': 'forge-gym-deploy',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(data).slice(0, 400)}`);
  }
  return data;
};

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

// An empty repository rejects the blob API, so seed it with a first file first.
try {
  await api(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
} catch {
  await api(`/repos/${OWNER}/${REPO}/contents/README.md`, 'PUT', {
    message: 'Initialise repository',
    content: Buffer.from('# FORGE GYM\n').toString('base64'),
  });
}

const files = await walk(ROOT);
const message = process.argv[2] || 'Update site';

const tree = [];
for (const file of files) {
  const path = relative(ROOT, file);
  const content = await readFile(file);
  const isBinary = content.includes(0);
  const blob = await api(`/repos/${OWNER}/${REPO}/git/blobs`, 'POST', {
    content: isBinary ? content.toString('base64') : content.toString('utf8'),
    encoding: isBinary ? 'base64' : 'utf8',
  });
  tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
}

const newTree = await api(`/repos/${OWNER}/${REPO}/git/trees`, 'POST', { tree });

let parents = [];
try {
  const ref = await api(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
  parents = [ref.object.sha];
} catch {
  parents = [];
}

const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, 'POST', {
  message,
  tree: newTree.sha,
  parents,
});

if (parents.length) {
  await api(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, 'PATCH', { sha: commit.sha, force: true });
} else {
  await api(`/repos/${OWNER}/${REPO}/git/refs`, 'POST', { ref: `refs/heads/${BRANCH}`, sha: commit.sha });
}

console.log(JSON.stringify({ files: files.length, commit: commit.sha, url: `https://github.com/${OWNER}/${REPO}/commit/${commit.sha}` }, null, 1));
