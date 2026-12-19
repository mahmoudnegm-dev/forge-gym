// Member account + membership flow tests — run with: node --test tests/
// Drives the real handler against a throwaway JSON store.

import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let handler;
let memberCookie = '';
let adminCookie = '';
const ADMIN = { email: 'owner@forgegym.test', password: 'TestPass-9f3k2' };
const MEMBER = { name: 'Nour Test', email: 'nour@example.test', phone: '+201000000123', password: 'MemberPass-1' };

const call = async (path, { method = 'GET', body, headers = {}, cookie } = {}) => {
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
  const dir = await mkdtemp(join(tmpdir(), 'forge-member-'));
  process.env.FG_LOCAL_STORE = join(dir, 'store.json');
  process.env.ADMIN_EMAIL = ADMIN.email;
  process.env.ADMIN_PASSWORD = ADMIN.password;
  const { default: apiHandler } = await import('../lib/handler.mjs');
  const { jsonStore } = await import('../lib/stores.mjs');
  const store = jsonStore(process.env.FG_LOCAL_STORE);
  handler = (req, ctx = {}) => apiHandler(req, { ...ctx, store });
});

test('site payload carries programs, equipment and videos', async () => {
  const { status, data } = await call('/site');
  assert.equal(status, 200);
  assert.ok(data.programs.length >= 7, 'programs seeded');
  assert.ok(data.equipment.length >= 9, 'equipment seeded');
  assert.ok(data.videos.length >= 2, 'videos seeded');
  assert.ok(data.plans.length >= 4, 'plans seeded');
  assert.ok(data.programs[0].title_ar && data.programs[0].title_en);
  assert.ok(data.videos[0].src.startsWith('video/'), 'video has a real source');
});

test('plans expose duration and type', async () => {
  const { data } = await call('/site');
  const annual = data.plans.find((p) => p.slug === 'annual');
  assert.ok(annual, 'annual plan exists');
  assert.equal(annual.months, 12);
  assert.equal(annual.type, 'membership');
  const pass = data.plans.find((p) => p.slug === 'day-pass');
  assert.equal(pass.type, 'pass');
});

test('registration validates and rejects a bad email', async () => {
  const bad = await call('/auth/register', { method: 'POST', body: { ...MEMBER, email: 'nope' } });
  assert.equal(bad.status, 422);
  assert.equal(bad.data.fields.email, 'email_invalid');
});

test('registration creates a member and sets an HttpOnly cookie', async () => {
  const res = await call('/auth/register', { method: 'POST', body: MEMBER });
  assert.equal(res.status, 201);
  assert.equal(res.data.member.email, MEMBER.email);
  assert.equal(res.data.member.password, undefined, 'password hash never leaves the server');
  const setCookie = res.headers.get('set-cookie');
  assert.match(setCookie, /fg_member=/);
  assert.match(setCookie, /HttpOnly/);
  memberCookie = setCookie.split(';')[0];
});

test('the same email cannot register twice', async () => {
  const res = await call('/auth/register', { method: 'POST', body: MEMBER });
  assert.equal(res.status, 409);
});

test('session endpoint returns the signed-in member', async () => {
  const res = await call('/auth/session', { cookie: memberCookie });
  assert.equal(res.data.member.email, MEMBER.email);
});

test('member dashboard starts empty and honest', async () => {
  const res = await call('/member/overview', { cookie: memberCookie });
  assert.equal(res.status, 200);
  assert.equal(res.data.membership, null);
  assert.equal(res.data.daysLeft, null);
  assert.deepEqual(res.data.bookings, []);
});

test('member routes reject anonymous requests', async () => {
  const res = await call('/member/overview');
  assert.equal(res.status, 401);
});

test('membership request is created as pending, not as a fake success', async () => {
  const { data } = await call('/site');
  const monthly = data.plans.find((p) => p.slug === 'monthly');
  const res = await call('/member/memberships', { method: 'POST', body: { planId: monthly.id }, cookie: memberCookie });
  assert.equal(res.status, 201);
  assert.equal(res.data.membership.status, 'pending');
  assert.equal(res.data.membership.price, monthly.price);

  const again = await call('/member/memberships', { method: 'POST', body: { planId: monthly.id }, cookie: memberCookie });
  assert.equal(again.status, 409, 'one open membership at a time');
});

test('admin activates the membership and the member sees the term', async () => {
  const login = await call('/admin/login', { method: 'POST', body: ADMIN });
  assert.equal(login.status, 200);
  adminCookie = login.headers.get('set-cookie').split(';')[0];

  const all = await call('/admin/all', { cookie: adminCookie });
  const membership = all.data.memberships[0];
  assert.ok(membership, 'membership visible to admin');
  assert.equal(all.data.members[0].password, undefined, 'admin never receives password hashes');

  const patched = await call(`/admin/memberships/${membership.id}`, {
    method: 'PATCH',
    body: { status: 'active' },
    headers: { 'x-fg-csrf': '1' },
    cookie: adminCookie,
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.data.item.status, 'active');
  assert.ok(patched.data.item.endsAt, 'term end is set on activation');

  const overview = await call('/member/overview', { cookie: memberCookie });
  assert.equal(overview.data.membership.status, 'active');
  assert.ok(overview.data.daysLeft > 25, 'about a month of membership left');
  assert.equal(overview.data.plan.slug, 'monthly');
});

test('member can update their profile and pick a programme', async () => {
  const { data } = await call('/site');
  const program = data.programs[1];
  const res = await call('/member/profile', {
    method: 'PATCH',
    body: { name: 'Nour A.', goal: 'Lose 5 kg by March', programId: program.id },
    cookie: memberCookie,
  });
  assert.equal(res.status, 200);
  assert.equal(res.data.member.name, 'Nour A.');
  const overview = await call('/member/overview', { cookie: memberCookie });
  assert.equal(overview.data.program.id, program.id);
});

test('a signed-in booking is attached to the member record', async () => {
  const res = await call('/bookings', { method: 'POST', body: { name: 'Nour A.', phone: '+201000000123' }, cookie: memberCookie });
  assert.equal(res.status, 201);
  const overview = await call('/member/overview', { cookie: memberCookie });
  assert.equal(overview.data.bookings.length, 1);
  assert.equal(overview.data.bookings[0].id, res.data.id);
});

test('logout clears the member cookie', async () => {
  const res = await call('/auth/logout', { method: 'POST', cookie: memberCookie });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('set-cookie'), /Max-Age=0/);
});

test('a member cookie cannot reach admin endpoints', async () => {
  const res = await call('/admin/all', { cookie: memberCookie });
  assert.equal(res.status, 401);
});
