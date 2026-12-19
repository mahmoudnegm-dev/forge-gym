// Member-facing API: registration, sign-in, the member dashboard and membership
// requests. Mounted by handler.mjs before the admin block; every route here is
// either public (register/login) or scoped to the signed-in member's own record.

import {
  json, fail, uid, str, num, EMAIL_RE, PHONE_RE,
  hashPassword, verifyPassword, rateLimited,
  signSession, readSession, cookieHeader, clearCookie,
} from './core.mjs';

export const MEMBER_COOKIE = 'fg_member';

const clean = (member) => {
  if (!member) return null;
  const { password, ...rest } = member;
  return rest;
};

export async function currentMember(store, req) {
  const data = await readSession(store, req, MEMBER_COOKIE);
  if (!data || data.kind !== 'member') return null;
  return (await store.get(`members:${data.uid}`)) || null;
}

async function issueMemberSession(store, member, secure) {
  const token = await signSession(store, { kind: 'member', uid: member.id });
  return cookieHeader(MEMBER_COOKIE, token, secure);
}

async function membersIndex(store) {
  const keys = await store.list('members:');
  const rows = await Promise.all(keys.map((k) => store.get(k)));
  return rows.filter(Boolean);
}

function validateRegister(body) {
  const errors = {};
  const name = str(body.name, 80);
  const email = str(body.email, 160).toLowerCase();
  const phone = str(body.phone, 30);
  const password = typeof body.password === 'string' ? body.password : '';
  if (name.length < 2) errors.name = 'name_required';
  if (!EMAIL_RE.test(email)) errors.email = 'email_invalid';
  if (!PHONE_RE.test(phone)) errors.phone = 'phone_invalid';
  if (password.length < 8) errors.password = 'password_short';
  return { errors, value: { name, email, phone, password } };
}

function planMonths(plan) {
  const months = num(plan?.months, 0);
  if (months > 0) return months;
  const days = num(plan?.duration_days, 0);
  if (days > 0) return Math.round(days / 30);
  return 1;
}

export function membershipWindow(membership, plan, from = Date.now()) {
  const months = planMonths(plan);
  const start = new Date(from);
  const end = new Date(start);
  end.setMonth(end.getMonth() + months);
  return { startedAt: start.toISOString(), endsAt: end.toISOString(), months };
}

export async function memberOverview(store, member) {
  const [plans, memberships, bookings, programs] = await Promise.all([
    store.list('plans:').then((keys) => Promise.all(keys.map((k) => store.get(k)))),
    store.list('memberships:').then((keys) => Promise.all(keys.map((k) => store.get(k)))),
    store.list('bookings:').then((keys) => Promise.all(keys.map((k) => store.get(k)))),
    store.list('programs:').then((keys) => Promise.all(keys.map((k) => store.get(k)))),
  ]);
  const mine = memberships
    .filter((m) => m && m.memberId === member.id)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const now = Date.now();
  const active = mine.find((m) => m.status === 'active' && (!m.endsAt || Date.parse(m.endsAt) > now)) || null;
  const planById = Object.fromEntries(plans.filter(Boolean).map((p) => [p.id, p]));
  const current = active || mine.find((m) => m.status === 'pending') || mine[0] || null;
  const plan = current ? planById[current.planId] || null : null;
  const program = programs.find((p) => p && p.id === member.programId) || null;
  const myBookings = bookings
    .filter((b) => b && b.memberId === member.id)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 20);
  return {
    member: clean(member),
    membership: current,
    plan,
    program,
    bookings: myBookings,
    history: mine.slice(0, 10).map((m) => ({ ...m, planName: planById[m.planId]?.name_ar || planById[m.planId]?.title_ar || planById[m.planId]?.name_en || planById[m.planId]?.title_en || '' })),
    daysLeft: current?.endsAt ? Math.max(0, Math.ceil((Date.parse(current.endsAt) - now) / 86400000)) : null,
  };
}

/**
 * Handles every member route. Returns null when the path is not ours so the
 * caller can continue routing.
 */
export async function handleMemberRoutes({ req, path, method, ip, secure, store }) {
  /* ---------------------------------------------------------------- auth */

  if (path === '/auth/register' && method === 'POST') {
    if (rateLimited(`reg:${ip}`, 6, 30 * 60 * 1000)) return fail('too_many_requests', 429);
    const body = await req.json().catch(() => ({}));
    const { errors, value } = validateRegister(body);
    if (Object.keys(errors).length) return fail('validation_failed', 422, { fields: errors });
    const existing = await membersIndex(store);
    if (existing.some((m) => m.email === value.email)) return fail('email_taken', 409);
    const member = {
      id: uid('mbr'),
      name: value.name,
      email: value.email,
      phone: value.phone,
      password: await hashPassword(value.password),
      goal: '',
      programId: '',
      createdAt: new Date().toISOString(),
    };
    await store.set(`members:${member.id}`, member);
    return json({ ok: true, member: clean(member) }, 201, { 'set-cookie': await issueMemberSession(store, member, secure) });
  }

  if (path === '/auth/login' && method === 'POST') {
    if (rateLimited(`mlogin:${ip}`, 10, 15 * 60 * 1000)) return fail('too_many_requests', 429);
    const body = await req.json().catch(() => ({}));
    const email = str(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const members = await membersIndex(store);
    const member = members.find((m) => m.email === email);
    if (!member || !(await verifyPassword(password, member.password))) return fail('invalid_credentials', 401);
    return json({ ok: true, member: clean(member) }, 200, { 'set-cookie': await issueMemberSession(store, member, secure) });
  }

  if (path === '/auth/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'set-cookie': clearCookie(MEMBER_COOKIE) });
  }

  if (path === '/auth/session' && method === 'GET') {
    const member = await currentMember(store, req);
    return json({ member: clean(member) });
  }

  /* -------------------------------------------------------------- member */

  if (path.startsWith('/member')) {
    const member = await currentMember(store, req);
    if (!member) return fail('unauthorized', 401);

    if (path === '/member/overview' && method === 'GET') {
      return json(await memberOverview(store, member));
    }

    if (path === '/member/profile' && (method === 'PATCH' || method === 'PUT')) {
      const body = await req.json().catch(() => ({}));
      const next = { ...member };
      if (body.name !== undefined) {
        const name = str(body.name, 80);
        if (name.length < 2) return fail('validation_failed', 422, { fields: { name: 'name_required' } });
        next.name = name;
      }
      if (body.phone !== undefined) {
        const phone = str(body.phone, 30);
        if (!PHONE_RE.test(phone)) return fail('validation_failed', 422, { fields: { phone: 'phone_invalid' } });
        next.phone = phone;
      }
      if (body.goal !== undefined) next.goal = str(body.goal, 200);
      if (body.programId !== undefined) next.programId = str(body.programId, 60);
      next.updatedAt = new Date().toISOString();
      await store.set(`members:${member.id}`, next);
      return json({ ok: true, member: clean(next) });
    }

    if (path === '/member/memberships' && method === 'POST') {
      if (rateLimited(`mem:${member.id}`, 6, 60 * 60 * 1000)) return fail('too_many_requests', 429);
      const body = await req.json().catch(() => ({}));
      const planId = str(body.planId, 60);
      const plan = planId ? await store.get(`plans:${planId}`) : null;
      if (!plan || plan.active === false) return fail('plan_not_found', 404);
      const existing = await membersIndex(store).then(() => store.list('memberships:')).then((keys) => Promise.all(keys.map((k) => store.get(k))));
      const open = existing.find((m) => m && m.memberId === member.id && (m.status === 'pending' || m.status === 'active'));
      if (open) return fail('membership_exists', 409, { membershipId: open.id, status: open.status });
      const membership = {
        id: uid('msh'),
        memberId: member.id,
        memberName: member.name,
        memberEmail: member.email,
        memberPhone: member.phone,
        planId: plan.id,
        planName_ar: plan.name_ar || plan.title_ar || '',
        planName_en: plan.name_en || plan.title_en || '',
        price: num(plan.price, 0),
        currency: plan.currency || 'EGP',
        months: planMonths(plan),
        status: 'pending',
        note: str(body.note, 200),
        createdAt: new Date().toISOString(),
      };
      await store.set(`memberships:${membership.id}`, membership);
      return json({ ok: true, membership }, 201);
    }

    return fail('not_found', 404);
  }

  return null;
}
