// API tests — run with: node --test tests/
// Exercises the real handler against a local JSON store (FG_LOCAL_STORE).

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { rm, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let dir;
let handler;
const ADMIN = { email: 'owner@forgegym.test', password: 'TestPass-9f3k2' };
let cookie = '';

const call = async (path, { method = 'GET', body, headers = {} } = {}) => {
  const req = new Request(`http://localhost:8888/api${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const res = await handler(req, {});
  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data, headers: res.headers };
};

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'forge-'));
  process.env.FG_LOCAL_STORE = join(dir, 'store.json');
  process.env.ADMIN_EMAIL = ADMIN.email;
  process.env.ADMIN_PASSWORD = ADMIN.password;
  const { default: apiHandler } = await import('../lib/handler.mjs');
  const { jsonStore } = await import('../lib/stores.mjs');
  const store = jsonStore(process.env.FG_LOCAL_STORE);
  handler = (req, ctx = {}) => apiHandler(req, { ...ctx, store });
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
});

test('public site payload seeds demo content and hides the session secret', async () => {
  const { status, data } = await call('/site');
  assert.equal(status, 200);
  assert.ok(data.classes.length >= 6, 'seeded classes');
  assert.ok(data.trainers.length >= 4, 'seeded trainers');
  assert.ok(data.plans.length >= 3, 'seeded plans');
  assert.ok(data.sessions.length >= 10, 'seeded sessions');
  assert.equal(data.settings.secret, undefined, 'secret must never leave the server');
  assert.equal(data.settings.demoMode, true);
});

test('admin routes reject anonymous calls', async () => {
  const { status } = await call('/admin/all');
  assert.equal(status, 401);
});

test('login rejects a wrong password', async () => {
  const { status } = await call('/admin/login', { method: 'POST', body: { email: ADMIN.email, password: 'nope' } });
  assert.equal(status, 401);
});

test('login sets an HttpOnly session cookie', async () => {
  const res = await call('/admin/login', { method: 'POST', body: ADMIN });
  assert.equal(res.status, 200);
  const setCookie = res.headers.get('set-cookie');
  assert.match(setCookie, /fg_session=/);
  assert.match(setCookie, /HttpOnly/);
  cookie = setCookie.split(';')[0];
});

test('admin payload exposes stats and settings without the secret', async () => {
  const { status, data } = await call('/admin/all');
  assert.equal(status, 200);
  assert.equal(data.settings.secret, undefined);
  assert.equal(typeof data.stats.classes, 'number');
  assert.ok(Array.isArray(data.bookings));
});

test('mutations require the CSRF header', async () => {
  const { status } = await call('/admin/classes', { method: 'POST', body: { title_en: 'No CSRF' } });
  assert.equal(status, 403);
});

test('class create, update and delete round-trip', async () => {
  const created = await call('/admin/classes', {
    method: 'POST',
    headers: { 'x-fg-csrf': '1' },
    body: { title_en: 'Test Row', title_ar: 'صف تجربة', duration: 45, category: 'strength' },
  });
  assert.equal(created.status, 201);
  const id = created.data.item.id;

  const patched = await call(`/admin/classes/${id}`, {
    method: 'PATCH',
    headers: { 'x-fg-csrf': '1' },
    body: { title_en: 'Test Row v2' },
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.data.item.title_en, 'Test Row v2');

  const removed = await call(`/admin/classes/${id}`, { method: 'DELETE', headers: { 'x-fg-csrf': '1' } });
  assert.equal(removed.status, 200);

  const list = await call('/admin/classes');
  assert.ok(!list.data.items.some((c) => c.id === id));
});

test('booking validation rejects a bad phone and a missing name', async () => {
  const { status, data } = await call('/bookings', { method: 'POST', body: { name: '', phone: 'abc' } });
  assert.equal(status, 422);
  assert.equal(data.fields.name, 'name_required');
  assert.equal(data.fields.phone, 'phone_invalid');
});

test('a valid booking lands in the admin list with status new', async () => {
  const created = await call('/bookings', {
    method: 'POST',
    body: { name: 'Sara Test', phone: '+201000000001', email: 'sara@example.com', notes: 'evening' },
  });
  assert.equal(created.status, 201);

  const all = await call('/admin/all');
  const booking = all.data.bookings.find((b) => b.id === created.data.id);
  assert.ok(booking, 'booking visible to admin');
  assert.equal(booking.status, 'new');

  const updated = await call(`/admin/bookings/${booking.id}`, {
    method: 'PATCH',
    headers: { 'x-fg-csrf': '1' },
    body: { status: 'confirmed' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.item.status, 'confirmed');
});

test('contact messages validate and store', async () => {
  const bad = await call('/messages', { method: 'POST', body: { name: 'X', body: 'hi' } });
  assert.equal(bad.status, 422);

  const ok = await call('/messages', {
    method: 'POST',
    body: { name: 'Omar Test', email: 'omar@example.com', subject: 'Trial', body: 'I want to try the 7am class.' },
  });
  assert.equal(ok.status, 201);

  const all = await call('/admin/all');
  assert.ok(all.data.messages.some((m) => m.id === ok.data.id));
});

test('reviews stay hidden until approved', async () => {
  const created = await call('/reviews', {
    method: 'POST',
    body: { name: 'Nour', rating: 5, body: 'Great coaching, small groups, no waiting for racks.' },
  });
  assert.equal(created.status, 201);

  const site = await call('/site');
  assert.ok(!site.data.reviews.some((r) => r.id === created.data.id), 'pending review is not public');

  const approved = await call(`/admin/reviews/${created.data.id}`, {
    method: 'PATCH',
    headers: { 'x-fg-csrf': '1' },
    body: { status: 'approved' },
  });
  assert.equal(approved.status, 200);

  const site2 = await call('/site');
  assert.ok(site2.data.reviews.some((r) => r.id === created.data.id), 'approved review is public');
});

test('settings patch updates public copy and keeps the secret', async () => {
  const patched = await call('/admin/settings', {
    method: 'PATCH',
    headers: { 'x-fg-csrf': '1' },
    body: { gymName_en: 'FORGE TEST', phone: '+20 100 000 0000', demoMode: false },
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.data.settings.gymName_en, 'FORGE TEST');
  assert.equal(patched.data.settings.secret, undefined);

  const site = await call('/site');
  assert.equal(site.data.settings.gymName_en, 'FORGE TEST');
  assert.equal(site.data.settings.demoMode, false);
});

test('a forged session cookie is rejected', async () => {
  const saved = cookie;
  cookie = 'fg_session=eyJ1aWQiOiJ4IiwiZXhwIjo5OTk5OTk5OTk5OTk5fQ.deadbeef';
  const { status } = await call('/admin/all');
  assert.equal(status, 401);
  cookie = saved;
});

test('logout clears the cookie', async () => {
  const res = await call('/admin/logout', { method: 'POST', headers: { 'x-fg-csrf': '1' } });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('set-cookie'), /Max-Age=0/);
});

test('unknown API paths 404', async () => {
  const { status } = await call('/nope');
  assert.equal(status, 404);
});

test('bookings, messages and reviews can be deleted by the owner', async () => {
  const login = await call('/admin/login', { method: 'POST', body: ADMIN });
  cookie = login.headers.get('set-cookie').split(';')[0];

  const booking = await call('/bookings', { method: 'POST', body: { name: 'Delete Me', phone: '+201000000009' } });
  const message = await call('/messages', { method: 'POST', body: { name: 'Delete Me', email: 'd@example.com', body: 'please remove this record' } });
  const review = await call('/reviews', { method: 'POST', body: { name: 'Delete Me', rating: 5, body: 'this review should be removable' } });

  for (const [collection, id] of [['bookings', booking.data.id], ['messages', message.data.id], ['reviews', review.data.id]]) {
    const removed = await call(`/admin/${collection}/${id}`, { method: 'DELETE', headers: { 'x-fg-csrf': '1' } });
    assert.equal(removed.status, 200, `${collection} delete`);
    const list = await call(`/admin/${collection}`);
    assert.ok(!list.data.items.some((row) => row.id === id), `${collection} row is gone`);
  }
});
