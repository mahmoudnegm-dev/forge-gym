// FORGE GYM — API (Netlify Function v2)
// One function serves every /api route: public site data, booking + message intake,
// member reviews, and the admin dashboard API (cookie session + CSRF header).
//
// Storage: Netlify Blobs in production, a JSON file when FG_LOCAL_STORE is set (tests/local dev).

import { getStore } from '@netlify/blobs';

/* ------------------------------------------------------------------ store */

const COLLECTIONS = ['classes', 'trainers', 'plans', 'sessions', 'bookings', 'messages', 'reviews'];
const LOCAL_FILE = process.env.FG_LOCAL_STORE || '';

let localData = null;

async function readLocal() {
  if (localData) return localData;
  try {
    const { readFile } = await import('node:fs/promises');
    localData = JSON.parse(await readFile(LOCAL_FILE, 'utf8'));
  } catch {
    localData = {};
  }
  return localData;
}

async function writeLocal() {
  const { writeFile } = await import('node:fs/promises');
  await writeFile(LOCAL_FILE, JSON.stringify(localData, null, 1));
}

function blobStore() {
  return getStore({ name: 'forge-gym', consistency: 'strong' });
}

const store = {
  async get(key) {
    if (LOCAL_FILE) {
      const d = await readLocal();
      return d[key] === undefined ? null : d[key];
    }
    return await blobStore().get(key, { type: 'json' });
  },
  async set(key, value) {
    if (LOCAL_FILE) {
      await readLocal();
      localData[key] = value;
      await writeLocal();
      return;
    }
    await blobStore().setJSON(key, value);
  },
  async del(key) {
    if (LOCAL_FILE) {
      await readLocal();
      delete localData[key];
      await writeLocal();
      return;
    }
    await blobStore().delete(key);
  },
  async list(prefix) {
    if (LOCAL_FILE) {
      const d = await readLocal();
      return Object.keys(d).filter((k) => k.startsWith(prefix));
    }
    const out = [];
    const res = await blobStore().list({ prefix });
    for (const b of res.blobs) out.push(b.key);
    return out;
  },
};

/* ------------------------------------------------------------------ utils */

const enc = new TextEncoder();

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

const fail = (message, status = 400, extra = {}) => json({ error: message, ...extra }, status);

const uid = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE_RE = /^[+0-9][0-9\s()-]{6,24}$/;
const DAYS = [0, 1, 2, 3, 4, 5, 6];

function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, saltHex) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/../g).map((h) => parseInt(h, 16))) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
  return { salt: hex(salt), hash: hex(bits) };
}

async function verifyPassword(password, stored) {
  if (!stored || !stored.salt) return false;
  const { hash: candidate } = await hashPassword(password, stored.salt);
  if (candidate.length !== stored.hash.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) diff |= candidate.charCodeAt(i) ^ stored.hash.charCodeAt(i);
  return diff === 0;
}

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

function b64url(text) {
  return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(text) {
  const pad = text.length % 4 ? '='.repeat(4 - (text.length % 4)) : '';
  return decodeURIComponent(escape(atob(text.replace(/-/g, '+').replace(/_/g, '/') + pad)));
}

function parseCookies(header) {
  const out = {};
  for (const part of (header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

/* ------------------------------------------------------------- rate limits */

const buckets = new Map();

function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const b = buckets.get(key) || { count: 0, reset: now + windowMs };
  if (now > b.reset) {
    b.count = 0;
    b.reset = now + windowMs;
  }
  b.count += 1;
  buckets.set(key, b);
  return b.count > limit;
}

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
      name_en: 'Head Coach',
      name_ar: 'المدرب الرئيسي',
      role_en: 'Strength & Conditioning',
      role_ar: 'قوة وإعداد بدني',
      bio_en: 'Replace this with your coach profile: certifications, years on the floor, and what they coach best.',
      bio_ar: 'استبدل ده ببروفايل المدرب: الشهادات، سنوات الخبرة، وإيه اللي بيقدمه أحسن.',
      photo: 'img/coach1.webp',
      tags: ['Strength', 'Olympic lifts'],
    },
    {
      name_en: 'Coach Two',
      name_ar: 'المدرب التاني',
      role_en: 'Boxing & Conditioning',
      role_ar: 'ملاكمة ولياقة',
      bio_en: 'Replace this with your coach profile. Keep it short and specific.',
      bio_ar: 'استبدل ده ببروفايل المدرب. خليه قصير ومحدد.',
      photo: 'img/coach2.webp',
      tags: ['Boxing', 'Conditioning'],
    },
    {
      name_en: 'Coach Three',
      name_ar: 'المدربة التالتة',
      role_en: 'Mobility & Rehab',
      role_ar: 'حركة وتأهيل',
      bio_en: 'Replace this with your coach profile.',
      bio_ar: 'استبدل ده ببروفايل المدربة.',
      photo: 'img/coach3.webp',
      tags: ['Mobility', 'Prehab'],
    },
    {
      name_en: 'Coach Four',
      name_ar: 'المدرب الرابع',
      role_en: 'Group Fitness',
      role_ar: 'لياقة جماعية',
      bio_en: 'Replace this with your coach profile.',
      bio_ar: 'استبدل ده ببروفايل المدرب.',
      photo: 'img/coach4.webp',
      tags: ['Circuits', 'Kettlebells'],
    },
  ],
  plans: [
    {
      name_en: 'Day Pass',
      name_ar: 'زيارة يوم',
      price: 150,
      period_en: 'one visit',
      period_ar: 'زيارة واحدة',
      features_en: ['Full floor access', 'One group class', 'Locker room'],
      features_ar: ['دخول الصالة كامل', 'حصة جماعية واحدة', 'غرفة تبديل'],
      featured: false,
    },
    {
      name_en: 'Monthly',
      name_ar: 'شهري',
      price: 900,
      period_en: 'per month',
      period_ar: 'في الشهر',
      features_en: ['Unlimited classes', 'Programme check-ins', 'Locker room', 'Freeze up to 7 days'],
      features_ar: ['حصص غير محدودة', 'متابعة برنامج', 'غرفة تبديل', 'تجميد لحد 7 أيام'],
      featured: true,
    },
    {
      name_en: 'Quarterly',
      name_ar: 'ربع سنوي',
      price: 2400,
      period_en: 'every 3 months',
      period_ar: 'كل 3 شهور',
      features_en: ['Everything in Monthly', 'One 1:1 session a month', 'Guest pass each month'],
      features_ar: ['كل حاجة في الشهري', 'حصة فردية كل شهر', 'دعوة صاحب كل شهر'],
      featured: false,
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

async function ensureSeed() {
  const existing = await store.get('settings');
  if (existing) return;
  const classes = DEMO.classes.map((c, i) => ({ id: uid('cls'), ...c, active: true, sort: i, demo: true }));
  const trainers = DEMO.trainers.map((t, i) => ({ id: uid('trn'), ...t, active: true, sort: i, demo: true }));
  const plans = DEMO.plans.map((p, i) => ({ id: uid('pln'), ...p, active: true, sort: i, demo: true }));
  const sessions = seededSessions(classes, trainers);
  const settings = { ...DEMO.settings, secret: hex(crypto.getRandomValues(new Uint8Array(32))), createdAt: new Date().toISOString() };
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
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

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

export default async (req, context) => {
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
      const [settings, classes, trainers, plans, sessions, reviews] = await Promise.all([
        store.get('settings'),
        all('classes'),
        all('trainers'),
        all('plans'),
        all('sessions'),
        all('reviews'),
      ]);
      return json({
        settings: publicSettings(settings),
        classes: classes.filter((c) => c.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        trainers: trainers.filter((t) => t.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        plans: plans.filter((p) => p.active !== false).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
        sessions: sessions.filter((s) => s.active !== false),
        reviews: reviews.filter((r) => r.status === 'approved'),
      });
    }

    if (path === '/bookings' && method === 'POST') {
      if (rateLimited(`book:${ip}`, 12, 10 * 60 * 1000)) return fail('too_many_requests', 429);
      const body = await req.json().catch(() => ({}));
      const [classes, sessions] = await Promise.all([all('classes'), all('sessions')]);
      const { errors, value } = validateBooking(body, classes, sessions);
      if (Object.keys(errors).length) return fail('validation_failed', 422, { fields: errors });
      const booking = { id: uid('bkg'), ...value, status: 'new', createdAt: new Date().toISOString() };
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
      const users = (await store.get('users')) || [];
      const user = users.find((u) => u.email === email);
      if (!user || !(await verifyPassword(password, user))) return fail('invalid_credentials', 401);
      const cookie = await issueSession(user, secure);
      return json({ ok: true, user: { email: user.email, name: user.name, role: user.role } }, 200, { 'set-cookie': cookie });
    }

    if (path === '/admin/logout' && method === 'POST') {
      return json({ ok: true }, 200, { 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });
    }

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
        const [classes, trainers, plans, sessions, bookings, messages, reviews] = lists;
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
          stats: {
            classes: classes.length,
            trainers: trainers.length,
            plans: plans.length,
            sessions: sessions.length,
            bookingsNew: bookings.filter((b) => b.status === 'new').length,
            bookingsTotal: bookings.length,
            messagesNew: messages.filter((m) => m.status === 'new').length,
            reviewsPending: reviews.filter((r) => r.status === 'pending').length,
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

        if (method === 'GET' && !id) return json({ items: await all(collection) });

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
          const item = { ...existing, ...record.value, updatedAt: new Date().toISOString() };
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

export const config = { path: '/api/*' };
