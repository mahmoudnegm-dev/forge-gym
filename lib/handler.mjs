// FORGE GYM — API handler (runtime-agnostic)
// Netlify and Vercel adapters both call this with their own store.
// One function serves every /api route: public site data, booking + message intake,
// member reviews, and the admin dashboard API (cookie session + CSRF header).
//
// Storage comes from the adapter: Netlify Blobs, MySQL (Vercel), or a JSON file in tests.

export const COLLECTIONS = [
  'classes', 'trainers', 'plans', 'sessions', 'bookings', 'messages', 'reviews',
  'programs', 'equipment', 'videos', 'members', 'memberships',
];

// The adapter injects the store for the current request; the helpers below use it.
let store = null;

/* ------------------------------------------------------------------ utils */

import {
  json, fail, uid, str, num, bool, EMAIL_RE, PHONE_RE, hex,
  hashPassword, verifyPassword, hmac, b64url, unb64url, parseCookies,
  rateLimited, signSession, readSession, cookieHeader, clearCookie, SESSION_MS,
} from './core.mjs';
import { PROGRAMS, EQUIPMENT, VIDEOS, PLANS } from './content.mjs';
import { handleMemberRoutes, currentMember, memberOverview, membershipWindow } from './member-api.mjs';

/* -------------------------------------------------------------- seed data */

const DEMO = {
  classes: [
    {
      slug: 'strength-foundations',
      title_en: 'Strength Foundations',
      title_ar: 'أساسيات القوة',
      desc_en: 'Barbell technique from the ground up: squat, hinge, press, pull. Small groups, coached every rep.',
      desc_ar: 'تعلم الباربل من الصفر: سكوات، ديدليفت، بنش، سحب. مجموعات صغيرة وتصحيح لكل تكرار.',
      category: 'strength',
      duration: 60,
      intensity: 3,
      image: 'img/weights.webp',
    },
    {
      slug: 'conditioning-circuit',
      title_en: 'Conditioning Circuit',
      title_ar: 'دايرة اللياقة',
      desc_en: 'Forty minutes of mixed-modal work: sleds, rowers, kettlebells. Built for a bigger engine.',
      desc_ar: 'أربعين دقيقة تمرين متنوع: سليدر، تجديف، كيتل بيل. لبناء لياقة قلبية أعلى.',
      category: 'conditioning',
      duration: 45,
      intensity: 4,
      image: 'img/interior.webp',
    },
    {
      slug: 'boxing-technique',
      title_en: 'Boxing Technique',
      title_ar: 'تكنيك الملاكمة',
      desc_en: 'Stance, footwork, combinations and pad work. No sparring required to start.',
      desc_ar: 'وقفة، حركة أرجل، كومبنيشن وشغل بادز. مش مطلوب سبارينج للبداية.',
      category: 'combat',
      duration: 50,
      intensity: 3,
      image: 'img/boxing.webp',
    },
    {
      slug: 'mobility-reset',
      title_en: 'Mobility Reset',
      title_ar: 'إعادة ضبط الحركة',
      desc_en: 'Slow, controlled joint work for desk-bound shoulders and hips, with breathing at the end.',
      desc_ar: 'شغل مفاصل بطيء ومتحكم لكتاف وأحواض الجلوس الطويل، مع تنفس في الآخر.',
      category: 'mobility',
      duration: 40,
      intensity: 1,
      image: 'img/yoga.webp',
    },
    {
      slug: 'hypertrophy-upper',
      title_en: 'Hypertrophy: Upper',
      title_ar: 'تضخيم: الجزء العلوي',
      desc_en: 'Push and pull volume with dumbbells and cables, tracked week to week.',
      desc_ar: 'حجم دفع وسحب بالدامبل والكابل، متتابع أسبوع بأسبوع.',
      category: 'strength',
      duration: 55,
      intensity: 4,
      image: 'img/dumbbells.webp',
    },
    {
      slug: 'open-floor',
      title_en: 'Open Floor',
      title_ar: 'تمرين حر',
      desc_en: 'Coached but unstructured: bring your own plan, a trainer walks the floor to help.',
      desc_ar: 'بإشراف بس من غير برنامج محدد: هات خطتك وفيه مدرب بيعدي يساعد.',
      category: 'open',
      duration: 90,
      intensity: 2,
      image: 'img/gym2.webp',
    },
  ],
  trainers: [
    {
      name_en: 'Karim Adel',
      name_ar: 'كريم عادل',
      role_en: 'Head coach · Strength',
      role_ar: 'المدرب الرئيسي · قوة',
      bio_en: 'Demo profile. Strength coach: squat, bench and deadlift, with one-to-one work on the floor. Edit this text from the dashboard.',
      bio_ar: 'بروفايل ديمو. مدرب قوة: سكوات وبنش ودايدليفت، ومتابعة فردية على الأرض. عدّل النص من لوحة التحكم.',
      photo: 'img/trainer1.webp',
      tags: ['Squat', 'Deadlift', 'Powerlifting'],
    },
    {
      name_en: 'Salma Hosny',
      name_ar: 'سلمى حسني',
      role_en: 'Conditioning · Fat loss',
      role_ar: 'لياقة · حرق دهون',
      bio_en: 'Demo profile. Conditioning blocks, heart-rate work and the first six weeks for beginners.',
      bio_ar: 'بروفايل ديمو. بلوكات لياقة، شغل على مناطق النبض، وأول ست أسابيع للمبتدئين.',
      photo: 'img/trainer2.webp',
      tags: ['HIIT', 'Cardio', 'Beginners'],
    },
    {
      name_en: 'Omar Fathy',
      name_ar: 'عمر فتحي',
      role_en: 'Functional · Mobility',
      role_ar: 'وظيفي · حركة',
      bio_en: 'Demo profile. Kettlebell work, carries and mobility for people who sit all day.',
      bio_ar: 'بروفايل ديمو. شغل كيتل بيل، حِمل، وحركة للناس اللي بتقعد كتير.',
      photo: 'img/trainer3.webp',
      tags: ['Kettlebells', 'Mobility', 'Rig'],
    },
    {
      name_en: 'Youssef Nabil',
      name_ar: 'يوسف نبيل',
      role_en: 'Hypertrophy · Technique',
      role_ar: 'تضخيم · تقنية',
      bio_en: 'Demo profile. Volume work with dumbbells and cables, plus technique reviews on camera.',
      bio_ar: 'بروفايل ديمو. شغل حجم بالدامبل والكابل، ومراجعة تقنية بالكاميرا.',
      photo: 'img/trainer4.webp',
      tags: ['Hypertrophy', 'Cables', 'Technique'],
    },
  ],
  settings: {
    gymName_en: 'FORGE',
    gymName_ar: 'فورج',
    tagline_en: 'Train with intent.',
    tagline_ar: 'اتمرن بنية.',
    phone: '',
    whatsapp: '',
    email: '',
    address_en: '',
    address_ar: '',
    hours_en: '',
    hours_ar: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    currency: 'EGP',
    defaultLocale: 'ar',
    demoMode: true,
    heroImage: 'img/hero.webp',
    about_en:
      'This is demo copy. Use the dashboard to write the gym story: who coaches here, what training looks like, and what a first visit is like.',
    about_ar:
      'ده نص ديمو. استخدم لوحة التحكم واكتب قصة الجيم: مين بيدرب، شكل التمرين، وإيه اللي بيحصل في أول زيارة.',
  },
};

function seededSessions(classes, trainers) {
  const byClass = Object.fromEntries(classes.map((c) => [c.slug, c.id]));
  const rows = [
    ['strength-foundations', 0, '07:00', '08:00', 12],
    ['conditioning-circuit', 0, '18:00', '18:45', 16],
    ['boxing-technique', 1, '19:00', '19:50', 14],
    ['mobility-reset', 1, '08:00', '08:40', 12],
    ['strength-foundations', 2, '07:00', '08:00', 12],
    ['hypertrophy-upper', 2, '18:30', '19:25', 14],
    ['conditioning-circuit', 3, '18:00', '18:45', 16],
    ['boxing-technique', 3, '20:00', '20:50', 14],
    ['strength-foundations', 4, '07:00', '08:00', 12],
    ['mobility-reset', 4, '17:00', '17:40', 12],
    ['open-floor', 5, '10:00', '11:30', 30],
    ['hypertrophy-upper', 5, '12:00', '12:55', 14],
    ['open-floor', 6, '10:00', '11:30', 30],
    ['conditioning-circuit', 6, '18:00', '18:45', 16],
  ];
  return rows.map(([slug, day, start, end, capacity], i) => ({
    id: `ses_seed${i}`,
    classId: byClass[slug],
    trainerId: trainers[i % trainers.length].id,
    day,
    start,
    end,
    capacity,
    active: true,
  }));
}

const CONTENT_VERSION = 7;

async function seedMissingCollection(name, rows, prefix) {
  const keys = await store.list(`${name}:`);
  if (keys.length) return 0;
  await Promise.all(rows.map((row, i) => {
    const item = { id: uid(prefix), ...row, active: true, sort: i, demo: true };
    return store.set(`${name}:${item.id}`, item);
  }));
  return rows.length;
}

// Idempotent content upgrade: new collections get seeded, canonical plans are
// added/updated by slug. Nothing is deleted.
async function migrateContent(settings) {
  // Claim first: a second instance seeing the new version will skip the seed
  // instead of racing this one and duplicating every collection.
  await store.set('settings', { ...settings, contentVersion: CONTENT_VERSION });
  const programs = await seedMissingCollection('programs', PROGRAMS, 'prg');
  const equipment = await seedMissingCollection('equipment', EQUIPMENT, 'eqp');
  const videos = await seedMissingCollection('videos', VIDEOS, 'vid');
  const planKeys = await store.list('plans:');
  const plans = (await Promise.all(planKeys.map((k) => store.get(k)))).filter(Boolean);
  let plansTouched = 0;
  for (const [i, canonical] of PLANS.entries()) {
    const match = plans.find((p) => (p.slug && p.slug === canonical.slug) || p.name_en === canonical.name_en);
    if (match) {
      const next = { ...match, ...canonical, id: match.id, sort: match.sort ?? i };
      if (JSON.stringify(next) !== JSON.stringify(match)) {
        await store.set(`plans:${match.id}`, next);
        plansTouched += 1;
      }
    } else {
      const item = { id: uid('pln'), ...canonical, active: true, sort: i, demo: true };
      await store.set(`plans:${item.id}`, item);
      plansTouched += 1;
    }
  }
  // Trainers that still carry the original placeholder copy get the demo
  // profiles; a coach the owner has edited is left alone.
  const trainerKeys = await store.list('trainers:');
  const trainers = (await Promise.all(trainerKeys.map((k) => store.get(k)))).filter(Boolean);
  let trainersTouched = 0;
  const placeholder = (coach) => !coach.photo || /^Replace this/i.test(coach.bio_en || '') || /^Coach (Two|Three|Four)$|^Head Coach$/.test(coach.name_en || '');
  const usedNames = new Set(trainers.filter((c) => !placeholder(c)).map((c) => c.name_en));
  let slot = 0;
  for (const coach of trainers) {
    if (!placeholder(coach)) continue;
    while (slot < DEMO.trainers.length && usedNames.has(DEMO.trainers[slot].name_en)) slot += 1;
    const demo = DEMO.trainers[slot % DEMO.trainers.length];
    slot += 1;
    usedNames.add(demo.name_en);
    await store.set(`trainers:${coach.id}`, {
      ...coach,
      name_ar: coach.name_ar && !/^المدرب/.test(coach.name_ar) ? coach.name_ar : demo.name_ar,
      name_en: demo.name_en,
      role_ar: demo.role_ar,
      role_en: demo.role_en,
      bio_ar: demo.bio_ar,
      bio_en: demo.bio_en,
      photo: coach.photo || demo.photo,
      tags: (coach.tags || []).length ? coach.tags : demo.tags,
    });
    trainersTouched += 1;
  }

  // Demo bios that still read like an instruction to the owner are rewritten;
  // the demo label stays so nobody mistakes them for real coach claims.
  let biosFixed = 0;
  {
    const keys = await store.list('trainers:');
    const rows = (await Promise.all(keys.map((k) => store.get(k)))).filter(Boolean);
    for (const coach of rows) {
      if (!/اكتب هنا|Replace with the real coach story/.test(`${coach.bio_ar || ''} ${coach.bio_en || ''}`)) continue;
      const demo = DEMO.trainers.find((d) => d.name_en === coach.name_en);
      if (!demo) continue;
      await store.set(`trainers:${coach.id}`, { ...coach, bio_ar: demo.bio_ar, bio_en: demo.bio_en });
      biosFixed += 1;
    }
  }
  trainersTouched += biosFixed;

  // Demo rows follow the canonical content file; rows the owner created or
  // edited are never touched.
  const refreshDemo = async (collection, canonical, prefix) => {
    const keys = await store.list(`${collection}:`);
    const rows = (await Promise.all(keys.map((k) => store.get(k)))).filter(Boolean);
    let updated = 0;
    for (const row of rows) {
      if (!row.demo) continue;
      const next = canonical.find((c) => c.slug && c.slug === row.slug);
      if (!next) {
        await store.del(`${collection}:${row.id}`);
        continue;
      }
      const merged = { ...row, ...next, id: row.id, sort: row.sort ?? 0, demo: true, active: row.active !== false };
      if (JSON.stringify(merged) !== JSON.stringify(row)) {
        await store.set(`${collection}:${row.id}`, merged);
        updated += 1;
      }
    }
    return updated;
  };
  await refreshDemo('videos', VIDEOS, 'vid');
  await refreshDemo('programs', PROGRAMS, 'prg');
  await refreshDemo('equipment', EQUIPMENT, 'eqp');
  // A demo row whose slug left the canonical list is removed above, so top the
  // collections back up afterwards.
  await seedMissingCollection('videos', VIDEOS, 'vid');
  await seedMissingCollection('programs', PROGRAMS, 'prg');
  await seedMissingCollection('equipment', EQUIPMENT, 'eqp');

  // Drop duplicate plans/videos left by an earlier racing migration, keeping
  // the oldest record of each slug.
  const dedupe = async (collection) => {
    const keys = await store.list(`${collection}:`);
    const rows = (await Promise.all(keys.map((k) => store.get(k)))).filter(Boolean);
    const seen = new Map();
    let removed = 0;
    for (const row of rows.sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))) {
      const key = row.slug || row.id;
      if (seen.has(key)) {
        await store.del(`${collection}:${row.id}`);
        removed += 1;
      } else {
        seen.set(key, row.id);
      }
    }
    return removed;
  };
  const dupes = (await dedupe('plans')) + (await dedupe('videos')) + (await dedupe('programs')) + (await dedupe('equipment'));
  await store.set('settings', { ...settings, contentVersion: CONTENT_VERSION });
  return { programs, equipment, videos, plansTouched, trainersTouched, dupes };
}

let seedPromise = null;

// One seed run per process: concurrent first requests would otherwise race and
// duplicate every collection.
async function ensureSeed() {
  if (!seedPromise) {
    seedPromise = seedOnce().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function seedOnce() {
  const existing = await store.get('settings');
  if (existing) {
    if ((existing.contentVersion || 0) < CONTENT_VERSION) await migrateContent(existing);
    return;
  }
  const classes = DEMO.classes.map((c, i) => ({ id: uid('cls'), ...c, active: true, sort: i, demo: true }));
  const trainers = DEMO.trainers.map((t, i) => ({ id: uid('trn'), ...t, active: true, sort: i, demo: true }));
  const plans = PLANS.map((p, i) => ({ id: uid('pln'), ...p, active: true, sort: i, demo: true }));
  const sessions = seededSessions(classes, trainers);
  const settings = {
    ...DEMO.settings,
    secret: hex(crypto.getRandomValues(new Uint8Array(32))),
    contentVersion: CONTENT_VERSION,
    createdAt: new Date().toISOString(),
  };
  const adminEmail = str(process.env.ADMIN_EMAIL || 'admin@forgegym.local', 120);
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const users = [];
  if (adminPassword) {
    users.push({ id: uid('usr'), email: adminEmail.toLowerCase(), name: 'Owner', ...(await hashPassword(adminPassword)), role: 'owner', createdAt: new Date().toISOString() });
  }
  await Promise.all([
    store.set('settings', settings),
    store.set('users', users),
    ...classes.map((c) => store.set(`classes:${c.id}`, c)),
    ...trainers.map((t) => store.set(`trainers:${t.id}`, t)),
    ...plans.map((p) => store.set(`plans:${p.id}`, p)),
    ...sessions.map((s) => store.set(`sessions:${s.id}`, s)),
  ]);
  await seedMissingCollection('programs', PROGRAMS, 'prg');
  await seedMissingCollection('equipment', EQUIPMENT, 'eqp');
  await seedMissingCollection('videos', VIDEOS, 'vid');
}

async function all(collection) {
  const keys = await store.list(`${collection}:`);
  const rows = await Promise.all(keys.map((k) => store.get(k)));
  return rows.filter(Boolean);
}

/* -------------------------------------------------------------- validation */

function validateBooking(body, classes, sessions) {
  const errors = {};
  const name = str(body.name, 80);
  const phone = str(body.phone, 30);
  const email = str(body.email, 120);
  const notes = str(body.notes, 600);
  const classId = str(body.classId, 60);
  const sessionId = str(body.sessionId, 60);
  const date = str(body.date, 20);
  if (name.length < 2) errors.name = 'name_required';
  if (!PHONE_RE.test(phone)) errors.phone = 'phone_invalid';
  if (email && !EMAIL_RE.test(email)) errors.email = 'email_invalid';
  if (classId && !classes.some((c) => c.id === classId)) errors.classId = 'class_unknown';
  if (sessionId && !sessions.some((s) => s.id === sessionId)) errors.sessionId = 'session_unknown';
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = 'date_invalid';
  return { errors, value: { name, phone, email, notes, classId, sessionId, date } };
}

function validateMessage(body) {
  const errors = {};
  const name = str(body.name, 80);
  const email = str(body.email, 120);
  const phone = str(body.phone, 30);
  const subject = str(body.subject, 140);
  const text = str(body.body, 2000);
  if (name.length < 2) errors.name = 'name_required';
  if (!EMAIL_RE.test(email) && !PHONE_RE.test(phone)) errors.contact = 'contact_required';
  if (email && !EMAIL_RE.test(email)) errors.email = 'email_invalid';
  if (text.length < 5) errors.body = 'message_required';
  return { errors, value: { name, email, phone, subject, body: text } };
}

function validateReview(body) {
  const errors = {};
  const name = str(body.name, 60);
  const text = str(body.body, 800);
  const rating = Number(body.rating);
  if (name.length < 2) errors.name = 'name_required';
  if (!(rating >= 1 && rating <= 5)) errors.rating = 'rating_invalid';
  if (text.length < 10) errors.body = 'message_required';
  return { errors, value: { name, body: text, rating: Math.round(rating) } };
}

/* ------------------------------------------------------------------- auth */

const COOKIE = 'fg_session';

async function sessionSecret() {
  const settings = await store.get('settings');
  return settings?.secret || 'insecure-development-secret';
}

async function currentUser(req) {
  const token = parseCookies(req.headers.get('cookie'))[COOKIE];
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const secret = await sessionSecret();
  const expected = await hmac(secret, payload);
  if (expected !== sig) return null;
  let data;
  try {
    data = JSON.parse(unb64url(payload));
  } catch {
    return null;
  }
  if (!data.exp || data.exp < Date.now()) return null;
  const users = (await store.get('users')) || [];
  return users.find((u) => u.id === data.uid) || null;
}

async function issueSession(user, secure) {
  const secret = await sessionSecret();
  const payload = b64url(JSON.stringify({ uid: user.id, exp: Date.now() + SESSION_MS }));
  const token = `${payload}.${await hmac(secret, payload)}`;
  const attrs = [`${COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${SESSION_MS / 1000}`];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

/* ---------------------------------------------------------------- routing */

const PUBLIC_SETTINGS = [
  'gymName_en', 'gymName_ar', 'tagline_en', 'tagline_ar', 'phone', 'whatsapp', 'email',
  'address_en', 'address_ar', 'hours_en', 'hours_ar', 'instagram', 'facebook', 'tiktok',
  'currency', 'defaultLocale', 'demoMode', 'heroImage', 'about_en', 'about_ar',
];

function publicSettings(settings) {
  const out = {};
  for (const k of PUBLIC_SETTINGS) out[k] = settings?.[k] ?? '';
  return out;
}

export default async function handler(req, context = {}) {
  if (!context.store) throw new Error('store is required');
  store = context.store;
  const url = new URL(req.url);
  const path = url.pathname
    .replace(/^\/\.netlify\/functions\/api/, '')
    .replace(/^\/api(?=\/|$)/, '')
    .replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();
  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'local';
  const secure = url.protocol === 'https:';

  if (method === 'OPTIONS') return new Response(null, { status: 204 });

  try {
    await ensureSeed();

    /* ---------------- public ---------------- */
    if (path === '/site' && method === 'GET') {
      const [settings, classes, trainers, plans, sessions, reviews, programs, equipment, videos] = await Promise.all([
        store.get('settings'),
        all('classes'),
        all('trainers'),
        all('plans'),
        all('sessions'),
        all('reviews'),
        all('programs'),
        all('equipment'),
        all('videos'),
      ]);
      return json({
        settings: publicSettings(settings),
        classes: classes.filter((c) => c.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        trainers: trainers.filter((t) => t.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        plans: plans.filter((p) => p.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        sessions: sessions.filter((s) => s.active !== false),
        reviews: reviews.filter((r) => r.status === 'approved'),
        programs: programs.filter((p) => p.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        equipment: equipment.filter((e) => e.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        videos: videos.filter((v) => v.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
      });
    }

    if (path === '/bookings' && method === 'POST') {
      if (rateLimited(`book:${ip}`, 12, 10 * 60 * 1000)) return fail('too_many_requests', 429);
      const body = await req.json().catch(() => ({}));
      const [classes, sessions] = await Promise.all([all('classes'), all('sessions')]);
      const { errors, value } = validateBooking(body, classes, sessions);
      if (Object.keys(errors).length) return fail('validation_failed', 422, { fields: errors });
      const member = await currentMember(store, req);
      const booking = {
        id: uid('bkg'), ...value, status: 'new',
        memberId: member?.id || '', memberName: member?.name || '',
        createdAt: new Date().toISOString(),
      };
      await store.set(`bookings:${booking.id}`, booking);
      return json({ ok: true, id: booking.id }, 201);
    }

    if (path === '/messages' && method === 'POST') {
      if (rateLimited(`msg:${ip}`, 12, 10 * 60 * 1000)) return fail('too_many_requests', 429);
      const body = await req.json().catch(() => ({}));
      const { errors, value } = validateMessage(body);
      if (Object.keys(errors).length) return fail('validation_failed', 422, { fields: errors });
      const message = { id: uid('msg'), ...value, status: 'new', createdAt: new Date().toISOString() };
      await store.set(`messages:${message.id}`, message);
      return json({ ok: true, id: message.id }, 201);
    }

    if (path === '/reviews' && method === 'POST') {
      if (rateLimited(`rev:${ip}`, 6, 60 * 60 * 1000)) return fail('too_many_requests', 429);
      const body = await req.json().catch(() => ({}));
      const { errors, value } = validateReview(body);
      if (Object.keys(errors).length) return fail('validation_failed', 422, { fields: errors });
      const review = { id: uid('rev'), ...value, status: 'pending', createdAt: new Date().toISOString() };
      await store.set(`reviews:${review.id}`, review);
      return json({ ok: true, id: review.id, status: 'pending' }, 201);
    }

    /* ---------------- admin auth ---------------- */
    if (path === '/admin/login' && method === 'POST') {
      if (rateLimited(`login:${ip}`, 8, 15 * 60 * 1000)) return fail('too_many_requests', 429);
      const body = await req.json().catch(() => ({}));
      const email = str(body.email, 120).toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';
      let users = (await store.get('users')) || [];
      // Bootstrap the owner account from env when the store has no users yet
      // (data seeded before ADMIN_PASSWORD was configured on this host).
      if (!users.length && process.env.ADMIN_PASSWORD) {
        const owner = {
          id: uid('usr'),
          email: str(process.env.ADMIN_EMAIL || 'admin@forgegym.local', 120).toLowerCase(),
          name: 'Owner',
          ...(await hashPassword(process.env.ADMIN_PASSWORD)),
          role: 'owner',
          createdAt: new Date().toISOString(),
        };
        users = [owner];
        await store.set('users', users);
      }
      const user = users.find((u) => u.email === email);
      if (!user || !(await verifyPassword(password, user))) return fail('invalid_credentials', 401);
      const cookie = await issueSession(user, secure);
      return json({ ok: true, user: { email: user.email, name: user.name, role: user.role } }, 200, { 'set-cookie': cookie });
    }

    if (path === '/admin/logout' && method === 'POST') {
      return json({ ok: true }, 200, { 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });
    }

    /* ---------------- member accounts ---------------- */
    const memberResponse = await handleMemberRoutes({ req, path, method, ip, secure, store });
    if (memberResponse) return memberResponse;

    /* ---------------- admin (authenticated) ---------------- */
    if (path.startsWith('/admin')) {
      const user = await currentUser(req);
      if (!user) return fail('unauthorized', 401);
      const mutating = method !== 'GET';
      if (mutating && req.headers.get('x-fg-csrf') !== '1') return fail('csrf_required', 403);

      if (path === '/admin/session' && method === 'GET') {
        return json({ user: { email: user.email, name: user.name, role: user.role } });
      }

      if (path === '/admin/all' && method === 'GET') {
        const [settings, ...lists] = await Promise.all([
          store.get('settings'),
          ...COLLECTIONS.map((c) => all(c)),
        ]);
        const [classes, trainers, plans, sessions, bookings, messages, reviews, programs, equipment, videos, members, memberships] = lists;
        const safeMembers = members.map(({ password, ...rest }) => rest);
        const { secret, ...safeSettings } = settings || {};
        return json({
          settings: safeSettings,
          classes: classes.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
          trainers: trainers.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
          plans: plans.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
          sessions: sessions.sort((a, b) => a.day - b.day || String(a.start).localeCompare(String(b.start))),
          bookings: bookings.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
          messages: messages.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
          reviews: reviews.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
          programs: programs.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
          equipment: equipment.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
          videos: videos.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
          members: safeMembers.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
          memberships: memberships.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
          stats: {
            classes: classes.length,
            trainers: trainers.length,
            plans: plans.length,
            sessions: sessions.length,
            bookingsNew: bookings.filter((b) => b.status === 'new').length,
            bookingsTotal: bookings.length,
            messagesNew: messages.filter((m) => m.status === 'new').length,
            reviewsPending: reviews.filter((r) => r.status === 'pending').length,
            programs: programs.length,
            equipment: equipment.length,
            videos: videos.length,
            members: members.length,
            membershipsActive: memberships.filter((m) => m.status === 'active').length,
            membershipsPending: memberships.filter((m) => m.status === 'pending').length,
          },
        });
      }

      if (path === '/admin/settings' && method === 'PATCH') {
        const body = await req.json().catch(() => ({}));
        const settings = (await store.get('settings')) || {};
        const allowed = PUBLIC_SETTINGS.concat(['mapQuery']);
        const next = { ...settings };
        for (const key of allowed) {
          if (body[key] !== undefined) next[key] = typeof body[key] === 'boolean' ? body[key] : str(body[key], 400);
        }
        await store.set('settings', next);
        const { secret, ...safe } = next;
        return json({ ok: true, settings: safe });
      }

      // /admin/<collection>            GET list | POST create
      // /admin/<collection>/<id>       PATCH update | DELETE remove
      const parts = path.split('/').filter(Boolean); // ['admin', coll, id?]
      const collection = parts[1];
      if (COLLECTIONS.includes(collection)) {
        const id = parts[2];

        if (method === 'GET' && !id) {
          const items = await all(collection);
          return json({ items: collection === 'members' ? items.map(({ password, ...rest }) => rest) : items });
        }

        if (method === 'POST' && !id) {
          const body = await req.json().catch(() => ({}));
          const record = normalize(collection, body);
          if (record.error) return fail(record.error, 422);
          const item = { id: uid(collection.slice(0, 3)), ...record.value, createdAt: new Date().toISOString() };
          await store.set(`${collection}:${item.id}`, item);
          return json({ ok: true, item }, 201);
        }

        if (id && (method === 'PATCH' || method === 'PUT')) {
          const existing = await store.get(`${collection}:${id}`);
          if (!existing) return fail('not_found', 404);
          const body = await req.json().catch(() => ({}));
          const record = normalize(collection, body, existing);
          if (record.error) return fail(record.error, 422);
          let item = { ...existing, ...record.value, updatedAt: new Date().toISOString() };
          if (collection === 'memberships' && item.status === 'active' && !item.startedAt) {
            const plan = await store.get(`plans:${item.planId}`);
            Object.assign(item, membershipWindow(item, plan));
          }
          if (collection === 'memberships' && item.status !== 'active') {
            delete item.startedAt;
            delete item.endsAt;
          }
          await store.set(`${collection}:${id}`, item);
          return json({ ok: true, item });
        }

        if (id && method === 'DELETE') {
          const existing = await store.get(`${collection}:${id}`);
          if (!existing) return fail('not_found', 404);
          await store.del(`${collection}:${id}`);
          return json({ ok: true });
        }
      }

      return fail('not_found', 404);
    }

    return fail('not_found', 404);
  } catch (err) {
    return json({ error: 'server_error', detail: String(err && err.message ? err.message : err).slice(0, 300) }, 500);
  }
};

/* ------------------------------------------------------------- normalizing */

function normalize(collection, body, existing = {}) {
  const pick = (key, max = 400, fallback) => (body[key] === undefined ? (fallback !== undefined ? fallback : existing[key]) : str(body[key], max));
  const pickBool = (key, fallback) => (body[key] === undefined ? (fallback !== undefined ? fallback : existing[key]) : Boolean(body[key]));
  const pickNum = (key, fallback) => {
    if (body[key] === undefined) return fallback !== undefined ? fallback : existing[key];
    const n = Number(body[key]);
    return Number.isFinite(n) ? n : fallback;
  };
  const pickList = (key) => {
    if (body[key] === undefined) return existing[key] || [];
    const v = body[key];
    if (Array.isArray(v)) return v.map((x) => str(x, 160)).filter(Boolean).slice(0, 12);
    return str(v, 400).split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12);
  };

  if (collection === 'classes') {
    const value = {
      slug: pick('slug', 80, existing.slug || `class-${Math.random().toString(36).slice(2, 7)}`).toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      title_en: pick('title_en', 120),
      title_ar: pick('title_ar', 120),
      desc_en: pick('desc_en', 600),
      desc_ar: pick('desc_ar', 600),
      category: pick('category', 40, 'strength'),
      duration: pickNum('duration', 60),
      intensity: pickNum('intensity', 3),
      image: pick('image', 300, ''),
      active: pickBool('active', true),
      sort: pickNum('sort', existing.sort ?? 0),
    };
    if (!value.title_en && !value.title_ar) return { error: 'title_required' };
    return { value };
  }

  if (collection === 'trainers') {
    const value = {
      name_en: pick('name_en', 120),
      name_ar: pick('name_ar', 120),
      role_en: pick('role_en', 120),
      role_ar: pick('role_ar', 120),
      bio_en: pick('bio_en', 900),
      bio_ar: pick('bio_ar', 900),
      photo: pick('photo', 300, ''),
      tags: pickList('tags'),
      instagram: pick('instagram', 200, ''),
      active: pickBool('active', true),
      sort: pickNum('sort', existing.sort ?? 0),
    };
    if (!value.name_en && !value.name_ar) return { error: 'name_required' };
    return { value };
  }

  if (collection === 'plans') {
    const price = pickNum('price', 0);
    const value = {
      name_en: pick('name_en', 120),
      name_ar: pick('name_ar', 120),
      price: price === undefined || price === null ? 0 : Math.max(0, Math.round(price * 100) / 100),
      slug: (pick('slug', 60, existing.slug || '') || '').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      type: pick('type', 20, existing.type || 'membership') === 'pass' ? 'pass' : 'membership',
      months: Math.max(0, Math.min(36, Math.round(pickNum('months', existing.months ?? 1)))),
      duration_days: Math.max(0, Math.min(1100, Math.round(pickNum('duration_days', existing.duration_days ?? 30)))),
      period_en: pick('period_en', 80),
      period_ar: pick('period_ar', 80),
      features_en: pickList('features_en'),
      features_ar: pickList('features_ar'),
      featured: pickBool('featured', false),
      active: pickBool('active', true),
      sort: pickNum('sort', existing.sort ?? 0),
    };
    if (!value.name_en && !value.name_ar) return { error: 'name_required' };
    return { value };
  }

  if (collection === 'programs') {
    const value = {
      slug: (pick('slug', 80, existing.slug || '') || '').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      title_ar: pick('title_ar', 120),
      title_en: pick('title_en', 120),
      tag_ar: pick('tag_ar', 40),
      tag_en: pick('tag_en', 40),
      level_ar: pick('level_ar', 40),
      level_en: pick('level_en', 40),
      days: Math.max(1, Math.min(7, Math.round(pickNum('days', existing.days ?? 3)))),
      weeks: Math.max(1, Math.min(52, Math.round(pickNum('weeks', existing.weeks ?? 8)))),
      minutes: Math.max(10, Math.min(180, Math.round(pickNum('minutes', existing.minutes ?? 45)))),
      summary_ar: pick('summary_ar', 700),
      summary_en: pick('summary_en', 700),
      focus_ar: pickList('focus_ar'),
      focus_en: pickList('focus_en'),
      image: pick('image', 200, existing.image || 'img/program-strength.webp'),
      active: pickBool('active', true),
      sort: pickNum('sort', existing.sort ?? 0),
    };
    if (!value.title_ar && !value.title_en) return { error: 'title_required' };
    return { value };
  }

  if (collection === 'equipment') {
    const value = {
      slug: (pick('slug', 80, existing.slug || '') || '').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      name_ar: pick('name_ar', 120),
      name_en: pick('name_en', 120),
      category_ar: pick('category_ar', 60),
      category_en: pick('category_en', 60),
      units: Math.max(0, Math.min(999, Math.round(pickNum('units', existing.units ?? 1)))),
      desc_ar: pick('desc_ar', 600),
      desc_en: pick('desc_en', 600),
      image: pick('image', 200, existing.image || 'img/functional.webp'),
      active: pickBool('active', true),
      sort: pickNum('sort', existing.sort ?? 0),
    };
    if (!value.name_ar && !value.name_en) return { error: 'name_required' };
    return { value };
  }

  if (collection === 'videos') {
    const value = {
      slug: (pick('slug', 80, existing.slug || '') || '').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      title_ar: pick('title_ar', 140),
      title_en: pick('title_en', 140),
      tag_ar: pick('tag_ar', 40),
      tag_en: pick('tag_en', 40),
      desc_ar: pick('desc_ar', 400),
      desc_en: pick('desc_en', 400),
      duration: Math.max(0, Math.min(7200, Math.round(pickNum('duration', existing.duration ?? 0)))),
      poster: pick('poster', 200, existing.poster || 'img/video-squat.webp'),
      src: pick('src', 200, existing.src || ''),
      active: pickBool('active', true),
      sort: pickNum('sort', existing.sort ?? 0),
    };
    if (!value.src) return { error: 'video_src_required' };
    return { value };
  }

  if (collection === 'members') {
    const value = {
      name: pick('name', 80),
      email: pick('email', 160).toLowerCase(),
      phone: pick('phone', 30),
      goal: pick('goal', 200, ''),
      programId: pick('programId', 60, ''),
      note: pick('note', 400, ''),
      active: pickBool('active', true),
    };
    if (!value.name) return { error: 'name_required' };
    return { value };
  }

  if (collection === 'memberships') {
    const status = pick('status', 20, existing.status || 'pending');
    const value = {
      status: ['pending', 'active', 'expired', 'cancelled'].includes(status) ? status : 'pending',
      note: pick('note', 400, ''),
    };
    return { value };
  }

  if (collection === 'sessions') {
    const value = {
      classId: pick('classId', 60),
      trainerId: pick('trainerId', 60, ''),
      day: Math.min(6, Math.max(0, Math.round(pickNum('day', 0)))),
      start: pick('start', 5, '07:00'),
      end: pick('end', 5, '08:00'),
      capacity: Math.max(1, Math.round(pickNum('capacity', 12))),
      active: pickBool('active', true),
    };
    if (!value.classId) return { error: 'class_required' };
    if (!/^\d{2}:\d{2}$/.test(value.start) || !/^\d{2}:\d{2}$/.test(value.end)) return { error: 'time_invalid' };
    return { value };
  }

  if (collection === 'bookings') {
    const value = {
      name: pick('name', 80),
      phone: pick('phone', 30),
      email: pick('email', 120),
      classId: pick('classId', 60, ''),
      sessionId: pick('sessionId', 60, ''),
      date: pick('date', 20, ''),
      notes: pick('notes', 600, ''),
      status: pick('status', 20, 'new'),
    };
    if (!['new', 'confirmed', 'cancelled', 'done'].includes(value.status)) value.status = 'new';
    return { value };
  }

  if (collection === 'messages') {
    const value = {
      name: pick('name', 80),
      email: pick('email', 120, ''),
      phone: pick('phone', 30, ''),
      subject: pick('subject', 140, ''),
      body: pick('body', 2000, ''),
      status: pick('status', 20, 'new'),
    };
    if (!['new', 'read', 'replied', 'archived'].includes(value.status)) value.status = 'new';
    return { value };
  }

  if (collection === 'reviews') {
    const value = {
      name: pick('name', 60),
      body: pick('body', 800),
      rating: Math.min(5, Math.max(1, Math.round(pickNum('rating', 5)))),
      status: pick('status', 20, 'pending'),
    };
    if (!['pending', 'approved', 'hidden'].includes(value.status)) value.status = 'pending';
    return { value };
  }

  return { error: 'unknown_collection' };
}

