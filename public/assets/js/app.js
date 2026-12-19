(() => {
'use strict';
// FORGE GYM — front end.
// One renderer, one router, one motion layer. Every page is a view function
// that returns markup; data always comes from /api so the dashboard stays the
// single source of truth.

const API = '/api';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const state = {
  lang: localStorage.getItem('fg-lang') || 'ar',
  site: null,
  member: null,
  overview: null,
};

const T = (ar, en) => (state.lang === 'ar' ? ar : en);
const pick = (obj, base) => (state.lang === 'ar' ? obj[`${base}_ar`] : obj[`${base}_en`]) || obj[`${base}_en`] || obj[`${base}_ar`] || '';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(n) || 0);
const EAGER = new URLSearchParams(location.search).has('eager');
const img = (src, alt = '', cls = '') => {
  if (!src) return `<div class="media-fallback">${esc(T('صورة قريباً', 'Image soon'))}</div>`;
  const loading = EAGER ? 'eager' : 'lazy';
  return `<img src="/assets/${esc(src)}" alt="${esc(alt)}" loading="${loading}" decoding="async" class="${cls}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'media-fallback',textContent:'—'}))">`;
};

/* ------------------------------------------------------------------ i18n */
const STR = {
  nav_home: ['الرئيسية', 'Home'],
  nav_programs: ['البرامج', 'Programs'],
  nav_equipment: ['الأجهزة', 'Equipment'],
  nav_trainers: ['المدربين', 'Coaches'],
  nav_plans: ['العضويات', 'Memberships'],
  nav_videos: ['فيديوهات', 'Videos'],
  nav_schedule: ['الجدول', 'Schedule'],
  nav_contact: ['تواصل', 'Contact'],
  nav_account: ['حسابي', 'Account'],
  nav_login: ['دخول', 'Sign in'],
  nav_book: ['احجز حصة', 'Book a session'],
  hero_eyebrow: ['جيم قوة ولياقة — القاهرة', 'Strength & conditioning — Cairo'],
  hero_lead: ['حصص صغيرة، مدربين متخصصين، وأجهزة كاملة. ابدأ بحصة تجريبية مجانية وشوف الفرق في أول أسبوع.', 'Small groups, specialist coaches and a full floor. Start with a free trial session and feel the difference in week one.'],
  hero_cta: ['احجز حصة تجريبية', 'Book a trial session'],
  hero_secondary: ['شوف البرامج', 'See the programmes'],
  scroll: ['اتمرر', 'Scroll'],
  demo_note: ['أرقام الجيم دي ديمو قابلة للتعديل من اللوحة.', 'Gym figures below are demo values you can edit from the dashboard.'],
  programs_title: ['برامج التدريب', 'Training programmes'],
  programs_sub: ['كل برنامج له مدة ومستوى وعدد أيام واضح. اختار اللي يناسب هدفك وسجّل عليه من حسابك.', 'Every programme has a clear length, level and weekly load. Pick the one that fits your goal and attach it to your account.'],
  equipment_title: ['الأجهزة والقاعة', 'Equipment & floor'],
  equipment_sub: ['كل جهاز في القاعة موصوف بوضوح، وعدد الوحدات قابل للتحديث من لوحة التحكم.', 'Every machine on the floor is described, and unit counts stay editable from the dashboard.'],
  trainers_title: ['المدربين', 'Coaches'],
  trainers_sub: ['مدربين متخصصين في القوة والكارديو والوظيفي والحركة.', 'Specialists in strength, cardio, functional work and mobility.'],
  plans_title: ['العضويات', 'Memberships'],
  plans_sub: ['اختر مدة العضوية، وسجّل طلبك من حسابك. التفعيل بيحصل في الاستقبال بعد المراجعة.', 'Choose a term and request it from your account. Activation happens at the front desk after review.'],
  videos_title: ['مكتبة الفيديوهات', 'Video library'],
  videos_sub: ['مقاطع قصيرة من القاعة: تقنية، إحماء، ودوائر لياقة.', 'Short clips from the floor: technique, warm-ups and conditioning circuits.'],
  schedule_title: ['جدول الأسبوع', 'Weekly schedule'],
  schedule_sub: ['الحصص الأسبوعية بالمواعيد والمدرب والسعة.', 'Weekly classes with times, coach and capacity.'],
  classes_title: ['الحصص الجماعية', 'Group classes'],
  classes_sub: ['حصص صغيرة بتركيز واضح، من القوة للملاكمة والحركة.', 'Small classes with a clear focus, from strength to boxing and mobility.'],
  book_title: ['احجز حصتك', 'Book your session'],
  book_sub: ['سيب بياناتك وفريقنا يتواصل معاك لتأكيد الميعاد.', 'Leave your details and our team will confirm your slot.'],
  contact_title: ['تواصل معانا', 'Get in touch'],
  contact_sub: ['أي سؤال عن العضويات أو الجدول أو الحصص الفردية.', 'Anything about memberships, the schedule or 1:1 coaching.'],
  account_title: ['حسابي', 'My account'],
  login_title: ['تسجيل الدخول', 'Sign in'],
  register_title: ['حساب جديد', 'Create account'],
  form_name: ['الاسم', 'Name'],
  form_phone: ['الموبايل', 'Phone'],
  form_email: ['الإيميل', 'Email'],
  form_password: ['الباسورد', 'Password'],
  form_notes: ['ملاحظات', 'Notes'],
  form_message: ['رسالتك', 'Message'],
  form_subject: ['الموضوع', 'Subject'],
  form_goal: ['هدفك', 'Your goal'],
  send: ['إرسال', 'Send'],
  sending: ['جاري الإرسال…', 'Sending…'],
  login: ['دخول', 'Sign in'],
  register: ['إنشاء الحساب', 'Create account'],
  logout: ['خروج', 'Sign out'],
  saved: ['تم الحفظ', 'Saved'],
  error_generic: ['حصلت مشكلة، جرب تاني.', 'Something went wrong. Try again.'],
  error_network: ['مش قادر أوصل للسيرفر. اتأكد من النت وجرب تاني.', 'Cannot reach the server. Check your connection and try again.'],
  error_email_taken: ['الإيميل ده مسجل قبل كده.', 'That email is already registered.'],
  error_invalid_credentials: ['الإيميل أو الباسورد غلط.', 'Wrong email or password.'],
  error_too_many: ['محاولات كتير. استنى شوية وجرب تاني.', 'Too many attempts. Wait a moment and try again.'],
  error_membership_exists: ['عندك عضوية مفتوحة بالفعل.', 'You already have an open membership.'],
  empty_bookings: ['مفيش حجوزات لسه.', 'No bookings yet.'],
  empty_messages: ['مفيش رسائل لسه.', 'No messages yet.'],
  empty_reviews: ['مفيش تقييمات منشورة لسه.', 'No published reviews yet.'],
  no_membership: ['مفيش عضوية نشطة', 'No active membership'],
  choose_plan: ['اختار عضوية', 'Choose a membership'],
  request_membership: ['اطلب العضوية', 'Request membership'],
  pending_note: ['طلبك اتبعت للاستقبال. التفعيل بعد المراجعة.', 'Your request is with the front desk. Activation follows review.'],
  tab_overview: ['نظرة عامة', 'Overview'],
  tab_bookings: ['حجوزاتي', 'My bookings'],
  tab_profile: ['البروفايل', 'Profile'],
  view_all: ['كل الحصص', 'All classes'],
  book_now: ['احجز', 'Book'],
  from: ['من', 'from'],
  per_month: ['/ شهر', '/ month'],
  footer_tag: ['جيم قوة ولياقة. تدريب جاد في بيئة محترمة.', 'Strength and conditioning. Serious training in a respectful room.'],
  footer_explore: ['الموقع', 'Explore'],
  footer_gym: ['الجيم', 'The gym'],
  footer_contact: ['تواصل', 'Contact'],
  footer_rights: ['كل الحقوق محفوظة', 'All rights reserved'],
  designed: ['تصميم وتطوير', 'Designed & built by'],
};

const t = (key) => {
  const row = STR[key];
  if (!row) return key;
  return state.lang === 'ar' ? row[0] : row[1];
};

/* ------------------------------------------------------------------- api */
async function api(path, { method = 'GET', body, headers = {} } = {}) {
  try {
    const res = await fetch(`${API}${path}`, {
      method,
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: 'network' } };
  }
}

function errorText(code) {
  if (code === 'network') return t('error_network');
  if (code === 'email_taken') return t('error_email_taken');
  if (code === 'invalid_credentials') return t('error_invalid_credentials');
  if (code === 'too_many_requests') return t('error_too_many');
  if (code === 'membership_exists') return t('error_membership_exists');
  return t('error_generic');
}

/* ----------------------------------------------------------------- toast */
function toast(message, kind = 'ok') {
  let host = $('.toast-host');
  if (!host) {
    host = document.createElement('div');
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = `toast${kind === 'err' ? ' toast--err' : ''}`;
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

/* --------------------------------------------------------------- helpers */
const icon = (name) => {
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    pin: '<path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/>',
    spark: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
    dumbbell: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  };
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
};

const fmtDuration = (seconds) => {
  const s = Number(seconds) || 0;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(state.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const DAY_NAMES = () => (state.lang === 'ar'
  ? ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت']
  : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);

/* ---------------------------------------------------------------- layout */
const NAV = [
  ['/', 'nav_home'],
  ['/programs/', 'nav_programs'],
  ['/equipment/', 'nav_equipment'],
  ['/trainers/', 'nav_trainers'],
  ['/memberships/', 'nav_plans'],
  ['/videos/', 'nav_videos'],
  ['/schedule/', 'nav_schedule'],
  ['/contact/', 'nav_contact'],
];

function brandMarkup() {
  const name = state.site?.settings?.gymName_ar || 'FORGE';
  const nameEn = state.site?.settings?.gymName_en || 'FORGE';
  return `<a class="brand" href="/" aria-label="${esc(state.lang === 'ar' ? name : nameEn)}">
    <span class="brand__mark">F</span>
    <span>${esc(state.lang === 'ar' ? name : nameEn)}<small>GYM · CAIRO</small></span>
  </a>`;
}

function renderHeader(path) {
  const links = NAV.map(([href, key]) => {
    const active = href === '/' ? path === '/' : path.startsWith(href);
    return `<a href="${href}"${active ? ' aria-current="page"' : ''}>${esc(t(key))}</a>`;
  }).join('');
  const accountHref = state.member ? '/account/' : '/login/';
  return `<header class="site-header" id="siteHeader">
    <div class="wrap">
      ${brandMarkup()}
      <nav class="nav" aria-label="${esc(T('التنقل', 'Main navigation'))}">${links}</nav>
      <div class="header-actions">
        <div class="lang-toggle" role="group" aria-label="${esc(T('اللغة', 'Language'))}">
          <button type="button" data-lang="ar" aria-pressed="${state.lang === 'ar'}">ع</button>
          <button type="button" data-lang="en" aria-pressed="${state.lang === 'en'}">EN</button>
        </div>
        <a class="btn btn--ghost btn--sm" href="${accountHref}">${state.member ? esc(state.member.name.split(' ')[0]) : esc(t('nav_login'))}</a>
        <a class="btn btn--sm" href="/book/">${esc(t('nav_book'))}</a>
        <button class="menu-btn" type="button" id="menuBtn" aria-expanded="false" aria-controls="drawer" aria-label="${esc(T('القائمة', 'Menu'))}"><span></span></button>
      </div>
    </div>
  </header>
  <div class="drawer" id="drawer" hidden>
    ${NAV.map(([href, key]) => `<a href="${href}">${esc(t(key))}<span>→</span></a>`).join('')}
    <a href="${accountHref}">${esc(state.member ? t('nav_account') : t('nav_login'))}<span>→</span></a>
    <a class="btn btn--block" href="/book/" style="margin-top:18px">${esc(t('nav_book'))}</a>
  </div>`;
}

function renderFooter() {
  const s = state.site?.settings || {};
  const phone = s.phone ? `<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : `<span class="muted">${esc(T('هيتضاف من اللوحة', 'Add it in the dashboard'))}</span>`;
  const email = s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : '';
  const address = pick(s, 'address') || T('العنوان هيتضاف من اللوحة', 'Address is added from the dashboard');
  const socials = [
    ['instagram', 'IG'], ['facebook', 'FB'], ['tiktok', 'TT'],
  ].filter(([k]) => s[k]).map(([k, label]) => `<a href="${esc(s[k])}" target="_blank" rel="noopener noreferrer" aria-label="${k}">${label}</a>`).join('');

  return `<footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          ${brandMarkup()}
          <p class="muted small" style="margin-top:14px;max-width:34ch">${esc(t('footer_tag'))}</p>
          <div class="social" style="margin-top:16px">${socials}</div>
        </div>
        <div>
          <h4>${esc(t('footer_explore'))}</h4>
          <ul>${NAV.slice(0, 4).map(([href, key]) => `<li><a href="${href}">${esc(t(key))}</a></li>`).join('')}</ul>
        </div>
        <div>
          <h4>${esc(t('footer_gym'))}</h4>
          <ul>
            <li><a href="/memberships/">${esc(t('nav_plans'))}</a></li>
            <li><a href="/classes/">${esc(t('classes_title'))}</a></li>
            <li><a href="/videos/">${esc(t('nav_videos'))}</a></li>
            <li><a href="/account/">${esc(t('nav_account'))}</a></li>
          </ul>
        </div>
        <div>
          <h4>${esc(t('footer_contact'))}</h4>
          <ul>
            <li>${phone}</li>
            ${email ? `<li>${email}</li>` : ''}
            <li class="muted small">${esc(address)}</li>
            ${s.hours_ar || s.hours_en ? `<li class="muted small">${esc(pick(s, 'hours'))}</li>` : ''}
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(state.site?.settings?.gymName_en || 'FORGE')}. ${esc(t('footer_rights'))}.</span>
        <span class="credit">${esc(t('designed'))} <b>Eng. Mahmoud Negm</b></span>
      </div>
    </div>
  </footer>`;
}

/* ---------------------------------------------------------------- motion */
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;

function initSmoothScroll() {
  if (reduced() || typeof Lenis === 'undefined' || lenis) return;
  lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.95 });
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

function initReveals(root = document) {
  const nodes = $$('[data-reveal]', root);
  if (!nodes.length) return;
  if (reduced() || typeof IntersectionObserver === 'undefined') {
    nodes.forEach((n) => n.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  nodes.forEach((n) => io.observe(n));
}

function initCounters(root = document) {
  const nodes = $$('[data-count]', root);
  if (!nodes.length || reduced()) {
    nodes.forEach((n) => { n.textContent = n.dataset.count; });
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.dataset.count) || 0;
      const start = performance.now();
      const dur = 900;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  nodes.forEach((n) => io.observe(n));
}

function initParallax() {
  if (reduced()) return;
  const layers = $$('[data-parallax]');
  if (!layers.length) return;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    layers.forEach((el) => {
      const speed = Number(el.dataset.parallax) || 0.15;
      el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking && window.innerWidth > 900) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
}

function initHeroTimeline() {
  if (reduced() || typeof gsap === 'undefined') return;
  const hero = $('.hero');
  if (!hero) return;
  const bits = $$('.hero .eyebrow, .hero h1, .hero__lead, .hero__cta > *, .hero__panel', hero);
  if (!bits.length) return;
  gsap.from(bits, {
    y: 26,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.09,
    delay: 0.05,
    clearProps: 'opacity,transform',
  });
  const bg = $('.hero__bg img', hero);
  if (bg) {
    gsap.to(bg, {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
    });
  }
}

function initScrollProgress() {
  if (typeof ScrollTrigger === 'undefined') return;
  let bar = $('.scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
  }
  bar.style.transform = 'scaleX(0)';
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => { bar.style.transform = `scaleX(${self.progress})`; },
  });
}

function afterRender() {
  initReveals();
  initCounters();
  initParallax();
  initHeroTimeline();
  initScrollProgress();
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
}

/* -------------------------------------------------------------- partials */
const sectionHead = (eyebrow, title, sub, extra = '') => `
  <div class="section-head" data-reveal>
    <span class="eyebrow">${esc(eyebrow)}</span>
    <h2>${esc(title)}</h2>
    ${sub ? `<p>${esc(sub)}</p>` : ''}
    ${extra}
  </div>`;

const programCard = (p, i = 0) => `
  <article class="card program-card" data-reveal style="--i:${i}">
    <div class="card__media">
      ${img(p.image, pick(p, 'title'))}
      <span class="chip chip--brand program-card__tag">${esc(pick(p, 'tag'))}</span>
      <span class="chip program-card__level">${esc(pick(p, 'level'))}</span>
    </div>
    <div class="card__body">
      <h3 class="card__title">${esc(pick(p, 'title'))}</h3>
      <p class="muted small">${esc(pick(p, 'summary'))}</p>
      <div class="program-card__focus">${(state.lang === 'ar' ? p.focus_ar : p.focus_en || []).slice(0, 3).map((f) => `<span>${esc(f)}</span>`).join('')}</div>
      <div class="program-card__foot">
        <span class="small muted">${p.days} ${esc(T('أيام/أسبوع', 'days/week'))} · ${p.weeks} ${esc(T('أسبوع', 'weeks'))} · ${p.minutes} ${esc(T('دقيقة', 'min'))}</span>
        <a class="link-arrow small" href="/account/">${esc(T('سجّل', 'Join'))}</a>
      </div>
    </div>
  </article>`;

const trainerCard = (coach, i = 0) => `
  <article class="trainer" data-reveal style="--i:${i}">
    <div class="trainer__photo">${img(coach.photo, coach.name_ar || coach.name_en)}</div>
    <div class="trainer__body">
      <span class="trainer__role">${esc(pick(coach, 'role'))}</span>
      <h3 class="card__title">${esc(pick(coach, 'name'))}</h3>
      <p class="trainer__bio">${esc(pick(coach, 'bio'))}</p>
      <div class="trainer__tags">${(coach.tags || []).slice(0, 3).map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}</div>
    </div>
  </article>`;

const planCard = (plan, i = 0) => {
  const isPass = plan.type === 'pass';
  return `<article class="plan${plan.featured ? ' plan--featured' : ''}" data-badge="${esc(T('الأكثر اختياراً', 'Most chosen'))}" data-reveal style="--i:${i}">
    <div class="plan__name">${esc(pick(plan, 'name'))}</div>
    <div class="plan__price">${money(plan.price)}<small>${esc(plan.currency || 'EGP')}</small></div>
    <div class="plan__period">${esc(pick(plan, 'period'))}</div>
    <ul>${(state.lang === 'ar' ? plan.features_ar : plan.features_en || []).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
    <a class="btn ${plan.featured ? '' : 'btn--ghost'} btn--block" href="${isPass ? '/book/' : '/account/'}" data-plan="${esc(plan.id)}">${esc(isPass ? T('احجز زيارة', 'Book a visit') : t('request_membership'))}</a>
  </article>`;
};

const videoCard = (v, i = 0) => `
  <button class="video-card" type="button" data-video="${esc(v.src)}" data-title="${esc(pick(v, 'title'))}" data-reveal style="--i:${i}">
    <span class="video-card__poster">
      ${img(v.poster, pick(v, 'title'))}
      <span class="video-card__play"><i>${icon('play')}</i></span>
      <span class="video-card__time">${fmtDuration(v.duration)}</span>
    </span>
    <span class="video-card__body">
      <span class="chip chip--brand">${esc(pick(v, 'tag'))}</span>
      <strong style="font-size:var(--step-1)">${esc(pick(v, 'title'))}</strong>
      <span class="muted small">${esc(pick(v, 'desc'))}</span>
    </span>
  </button>`;

const emptyState = (title, sub = '') => `<div class="empty"><strong>${esc(title)}</strong>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;

/* ------------------------------------------------------------------ home */
function viewHome() {
  const s = state.site || {};
  const settings = s.settings || {};
  const programs = (s.programs || []).slice(0, 3);
  const equipment = (s.equipment || []).slice(0, 4);
  const trainers = (s.trainers || []).slice(0, 4);
  const plans = (s.plans || []).filter((p) => p.type !== 'pass');
  const videos = (s.videos || []).slice(0, 3);
  const reviews = s.reviews || [];
  const cheapest = plans.slice().sort((a, b) => a.price - b.price)[0];

  return `
  <section class="hero">
    <div class="hero__bg" data-parallax="0.08">${img(settings.heroImage || 'img/hero.webp', '', '')}</div>
    <div class="wrap">
      <div class="hero__grid">
        <div>
          <span class="eyebrow" data-reveal>${esc(t('hero_eyebrow'))}</span>
          <h1 data-reveal style="--i:1">${esc(T('اتمرن بنية.', 'Train with intent.'))}<em>${esc(T('ابني نتيجة.', 'Build the result.'))}</em></h1>
          <p class="hero__lead" data-reveal style="--i:2">${esc(t('hero_lead'))}</p>
          <div class="hero__cta" data-reveal style="--i:3">
            <a class="btn btn--lg" href="/book/">${esc(t('hero_cta'))} ${icon('arrow')}</a>
            <a class="btn btn--ghost btn--lg" href="/programs/">${esc(t('hero_secondary'))}</a>
          </div>
        </div>
        <aside class="hero__panel" data-reveal style="--i:4">
          <h3>${esc(T('القاعة في رقم', 'The floor in numbers'))}</h3>
          <div class="hero__stat"><b data-count="${(s.programs || []).length}">0</b><span>${esc(T('برنامج تدريبي', 'training programmes'))}</span></div>
          <div class="hero__stat"><b data-count="${(s.equipment || []).length}">0</b><span>${esc(T('نوع جهاز', 'equipment types'))}</span></div>
          <div class="hero__stat"><b>${cheapest ? `${money(cheapest.price)}` : '—'}</b><span>${esc(T('أقل سعر عضوية شهرياً', 'lowest monthly membership'))}</span></div>
          <p class="small muted">${esc(t('demo_note'))}</p>
        </aside>
      </div>
    </div>
    <span class="scroll-cue" aria-hidden="true">${esc(t('scroll'))}<i></i></span>
  </section>

  <div class="marquee" aria-hidden="true">
    <div class="marquee__track">
      ${Array.from({ length: 2 }).map(() => `<span>${['STRENGTH', 'CONDITIONING', 'MOBILITY', 'BOXING', 'HYPERTROPHY', 'FUNCTIONAL'].map((w) => `<span>${w}</span>`).join('')}</span>`).join('')}
    </div>
  </div>

  <section class="section">
    <div class="wrap">
      <div class="section-head section-head--split" data-reveal>
        <div>
          <span class="eyebrow">${esc(T('برامج', 'Programmes'))}</span>
          <h2>${esc(t('programs_title'))}</h2>
          <p>${esc(t('programs_sub'))}</p>
        </div>
        <a class="link-arrow" href="/programs/">${esc(T('كل البرامج', 'All programmes'))} ${icon('arrow')}</a>
      </div>
      <div class="grid-cards grid-cards--3">${programs.map(programCard).join('')}</div>
    </div>
  </section>

  <section class="section section--tight">
    <div class="wrap">
      <div class="stat-row" data-reveal>
        <div class="stat"><em>${esc(T('الحصص', 'Classes'))}</em><b data-count="${(s.classes || []).length}">0</b><span>${esc(T('حصة جماعية أسبوعياً', 'group classes weekly'))}</span></div>
        <div class="stat"><em>${esc(T('المدربين', 'Coaches'))}</em><b data-count="${(s.trainers || []).length}">0</b><span>${esc(T('مدرب متخصص', 'specialist coaches'))}</span></div>
        <div class="stat"><em>${esc(T('الأجهزة', 'Equipment'))}</em><b data-count="${(s.equipment || []).reduce((a, e) => a + (e.units || 0), 0)}">0</b><span>${esc(T('وحدة على الأرض', 'units on the floor'))}</span></div>
        <div class="stat"><em>${esc(T('الجلسات', 'Sessions'))}</em><b data-count="${(s.sessions || []).length}">0</b><span>${esc(T('جلسة في الجدول', 'scheduled sessions'))}</span></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head section-head--split" data-reveal>
        <div>
          <span class="eyebrow">${esc(T('القاعة', 'The floor'))}</span>
          <h2>${esc(t('equipment_title'))}</h2>
          <p>${esc(t('equipment_sub'))}</p>
        </div>
        <a class="link-arrow" href="/equipment/">${esc(T('كل الأجهزة', 'All equipment'))} ${icon('arrow')}</a>
      </div>
      <div class="equip-grid">
        ${equipment.map((e, i) => `<a class="equip" href="/equipment/" data-reveal style="--i:${i}">
          ${img(e.image, pick(e, 'name'))}
          <span class="equip__count">${e.units}</span>
          <h3>${esc(pick(e, 'name'))}</h3>
          <p>${esc(pick(e, 'category'))}</p>
        </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head section-head--split" data-reveal>
        <div>
          <span class="eyebrow">${esc(T('الفريق', 'The team'))}</span>
          <h2>${esc(t('trainers_title'))}</h2>
          <p>${esc(t('trainers_sub'))}</p>
        </div>
        <a class="link-arrow" href="/trainers/">${esc(T('كل المدربين', 'All coaches'))} ${icon('arrow')}</a>
      </div>
      <div class="grid-cards grid-cards--4">${trainers.map(trainerCard).join('')}</div>
    </div>
  </section>

  <section class="section" id="plans">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <span class="eyebrow">${esc(T('العضويات', 'Memberships'))}</span>
        <h2>${esc(t('plans_title'))}</h2>
        <p>${esc(t('plans_sub'))}</p>
      </div>
      <div class="plans">${plans.map(planCard).join('')}</div>
    </div>
  </section>

  ${videos.length ? `<section class="section">
    <div class="wrap">
      <div class="section-head section-head--split" data-reveal>
        <div>
          <span class="eyebrow">${esc(T('فيديو', 'Video'))}</span>
          <h2>${esc(t('videos_title'))}</h2>
          <p>${esc(t('videos_sub'))}</p>
        </div>
        <a class="link-arrow" href="/videos/">${esc(T('كل الفيديوهات', 'All videos'))} ${icon('arrow')}</a>
      </div>
      <div class="video-grid">${videos.map(videoCard).join('')}</div>
    </div>
  </section>` : ''}

  <section class="section">
    <div class="wrap">
      <div class="section-head" data-reveal>
        <span class="eyebrow">${esc(T('كلام الأعضاء', 'Member words'))}</span>
        <h2>${esc(T('تقييمات حقيقية فقط', 'Only real reviews'))}</h2>
        <p>${esc(T('التقييمات بتظهر هنا بعد المراجعة. مفيش تقييمات مكتوبة من عندنا.', 'Reviews appear here after moderation. Nothing on this page is written by us.'))}</p>
      </div>
      ${reviews.length
        ? `<div class="grid-cards grid-cards--3">${reviews.slice(0, 3).map((r, i) => `<article class="card" data-reveal style="--i:${i}"><div class="card__body">
            <div class="row" style="gap:6px">${'★'.repeat(r.rating)}<span class="muted small">${'☆'.repeat(5 - r.rating)}</span></div>
            <p>${esc(r.body)}</p>
            <span class="muted small">— ${esc(r.name)}</span>
          </div></article>`).join('')}</div>`
        : emptyState(t('empty_reviews'), T('أول تقييم يظهر هنا بعد موافقة الفريق.', 'The first approved review will show here.'))}
    </div>
  </section>

  <section class="section section--tight">
    <div class="wrap">
      <div class="cta-band" data-reveal>
        ${img(settings.heroImage || 'img/hero.webp', '')}
        <span class="eyebrow">${esc(T('ابدأ', 'Start'))}</span>
        <h2>${esc(T('حصة تجريبية واحدة تكفي تعرف الفرق.', 'One trial session is enough to feel the difference.'))}</h2>
        <p class="muted" style="max-width:46ch">${esc(T('سيب رقمك وفريقنا هيكلمك لتأكيد الميعاد والبرنامج المناسب.', 'Leave your number and the team will call to confirm a slot and the right programme.'))}</p>
        <a class="btn btn--lg" href="/book/">${esc(t('hero_cta'))} ${icon('arrow')}</a>
      </div>
    </div>
  </section>`;
}

/* -------------------------------------------------------------- programmes */
function viewPrograms() {
  const programs = state.site?.programs || [];
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('برامج', 'Programmes'), t('programs_title'), t('programs_sub'))}
      ${programs.length ? `<div class="grid-cards grid-cards--3">${programs.map(programCard).join('')}</div>` : emptyState(t('error_generic'))}
    </div>
  </section>`;
}

/* --------------------------------------------------------------- equipment */
function viewEquipment() {
  const items = state.site?.equipment || [];
  const groups = items.reduce((acc, e) => {
    const key = pick(e, 'category');
    (acc[key] = acc[key] || []).push(e);
    return acc;
  }, {});
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('القاعة', 'The floor'), t('equipment_title'), t('equipment_sub'))}
      ${Object.entries(groups).map(([cat, list], gi) => `
        <div style="margin-bottom:var(--space-6)">
          <h3 data-reveal style="font-size:var(--step-2);margin-bottom:var(--space-3)">${esc(cat)}</h3>
          <div class="grid-cards">
            ${list.map((e, i) => `<article class="card" data-reveal style="--i:${i}">
              <div class="card__media">${img(e.image, pick(e, 'name'))}</div>
              <div class="card__body">
                <div class="row" style="justify-content:space-between">
                  <h4 class="card__title">${esc(pick(e, 'name'))}</h4>
                  <span class="chip chip--brand">${e.units} ${esc(T('وحدة', 'units'))}</span>
                </div>
                <p class="muted small">${esc(pick(e, 'desc'))}</p>
              </div>
            </article>`).join('')}
          </div>
        </div>`).join('')}
    </div>
  </section>`;
}

/* ---------------------------------------------------------------- trainers */
function viewTrainers() {
  const coaches = state.site?.trainers || [];
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('الفريق', 'The team'), t('trainers_title'), t('trainers_sub'))}
      ${coaches.length ? `<div class="grid-cards grid-cards--4">${coaches.map(trainerCard).join('')}</div>` : emptyState(t('error_generic'))}
    </div>
  </section>`;
}

/* ------------------------------------------------------------- memberships */
function viewMemberships() {
  const plans = state.site?.plans || [];
  const memberships = plans.filter((p) => p.type !== 'pass');
  const passes = plans.filter((p) => p.type === 'pass');
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('العضويات', 'Memberships'), t('plans_title'), t('plans_sub'))}
      <div class="plans">${memberships.map(planCard).join('')}</div>
      ${passes.length ? `<div style="margin-top:var(--space-6)">
        <h3 style="font-size:var(--step-2);margin-bottom:var(--space-3)">${esc(T('زيارة واحدة', 'Single visits'))}</h3>
        <div class="plans">${passes.map(planCard).join('')}</div>
      </div>` : ''}
      <div class="panel" style="margin-top:var(--space-6)" data-reveal>
        <h3 style="font-size:var(--step-1);margin-bottom:8px">${esc(T('إزاي العضوية بتتفعّل؟', 'How activation works'))}</h3>
        <ol class="muted" style="margin:0;padding-inline-start:20px;display:grid;gap:6px">
          <li>${esc(T('تعمل حساب وتختار الباقة من صفحة حسابك.', 'Create an account and request a plan from your account page.'))}</li>
          <li>${esc(T('الطلب يوصل للاستقبال بحالة "قيد المراجعة" — مفيش تفعيل تلقائي.', 'The request reaches the front desk as pending — nothing activates automatically.'))}</li>
          <li>${esc(T('بعد الدفع في الاستقبال، الفريق بيفعّل العضوية وتظهر مدتها في حسابك.', 'After payment at the desk the team activates it and the term shows in your account.'))}</li>
        </ol>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ videos */
function viewVideos() {
  const videos = state.site?.videos || [];
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('فيديو', 'Video'), t('videos_title'), t('videos_sub'))}
      ${videos.length ? `<div class="video-grid">${videos.map(videoCard).join('')}</div>` : emptyState(t('error_generic'))}
      <p class="small muted" style="margin-top:var(--space-4)">${esc(T('المقاطع مرخّصة للاستخدام (CC BY 3.0) ومصدرها Wikimedia Commons.', 'Clips are CC BY 3.0 licensed, sourced from Wikimedia Commons.'))}</p>
    </div>
  </section>`;
}

/* ---------------------------------------------------------------- schedule */
function viewSchedule() {
  const s = state.site || {};
  const classes = Object.fromEntries((s.classes || []).map((c) => [c.id, c]));
  const trainers = Object.fromEntries((s.trainers || []).map((tr) => [tr.id, tr]));
  const sessions = s.sessions || [];
  const days = DAY_NAMES();
  const grouped = days.map((name, day) => ({ name, day, rows: sessions.filter((x) => x.day === day).sort((a, b) => String(a.start).localeCompare(String(b.start))) })).filter((d) => d.rows.length);

  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('الجدول', 'Schedule'), t('schedule_title'), t('schedule_sub'))}
      ${grouped.length ? `<div class="schedule">${grouped.map((d, i) => `
        <div class="day" data-reveal style="--i:${i}">
          <div class="day__head"><h3>${esc(d.name)}</h3><span class="chip">${d.rows.length} ${esc(T('حصص', 'sessions'))}</span></div>
          ${d.rows.map((row) => {
            const cls = classes[row.classId] || {};
            const coach = trainers[row.trainerId] || {};
            return `<div class="session">
              <span class="session__time">${esc(row.start)}</span>
              <div>
                <div class="session__name">${esc(pick(cls, 'title'))}</div>
                <div class="session__meta">${esc(pick(coach, 'name') || T('مفتوح', 'Open floor'))} · ${row.capacity} ${esc(T('مكان', 'spots'))} · ${cls.duration || 60}${esc(T('د', 'm'))}</div>
              </div>
              <a class="btn btn--ghost btn--sm" href="/book/?class=${esc(row.classId)}&session=${esc(row.id)}">${esc(t('book_now'))}</a>
            </div>`;
          }).join('')}
        </div>`).join('')}</div>` : emptyState(T('مفيش حصص في الجدول لسه.', 'No sessions scheduled yet.'))}
    </div>
  </section>`;
}

/* ----------------------------------------------------------------- classes */
function viewClasses() {
  const classes = state.site?.classes || [];
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('الحصص', 'Classes'), t('classes_title'), t('classes_sub'))}
      ${classes.length ? `<div class="grid-cards grid-cards--3">${classes.map((c, i) => `
        <article class="card" data-reveal style="--i:${i}">
          <div class="card__media">${img(c.image, pick(c, 'title'))}</div>
          <div class="card__body">
            <div class="card__meta">
              <span class="chip chip--brand">${esc(c.category || '')}</span>
              <span class="chip">${c.duration || 60} ${esc(T('دقيقة', 'min'))}</span>
              <span class="chip">${esc(T('شدة', 'Intensity'))} ${c.intensity || 3}/5</span>
            </div>
            <h3 class="card__title">${esc(pick(c, 'title'))}</h3>
            <p class="muted small">${esc(pick(c, 'desc'))}</p>
            <a class="link-arrow small" href="/book/?class=${esc(c.id)}">${esc(t('book_now'))} ${icon('arrow')}</a>
          </div>
        </article>`).join('')}</div>` : emptyState(t('error_generic'))}
      <div style="margin-top:var(--space-6)"><a class="btn btn--ghost" href="/schedule/">${esc(t('schedule_title'))} ${icon('arrow')}</a></div>
    </div>
  </section>`;
}

/* -------------------------------------------------------------------- book */
function viewBook() {
  const classes = state.site?.classes || [];
  const sessions = state.site?.sessions || [];
  const q = new URLSearchParams(location.search);
  const preClass = q.get('class') || '';
  const preSession = q.get('session') || '';
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      <div class="auth-shell">
        <div>
          ${sectionHead(T('احجز', 'Book'), t('book_title'), t('book_sub'))}
          <div class="panel" data-reveal>
            <div class="kv"><span>${esc(T('الحصص المتاحة', 'Available classes'))}</span><b>${classes.length}</b></div>
            <div class="kv"><span>${esc(T('مواعيد الأسبوع', 'Weekly slots'))}</span><b>${sessions.length}</b></div>
            <div class="kv"><span>${esc(T('التأكيد', 'Confirmation'))}</span><b>${esc(T('مكالمة من الفريق', 'Call from the team'))}</b></div>
            <p class="small muted" style="margin-top:12px">${esc(T('الحجز مش مؤكد تلقائياً. الفريق بيتواصل معاك لتأكيد الميعاد.', 'Bookings are not auto-confirmed. The team calls you to confirm the slot.'))}</p>
          </div>
        </div>
        <div class="panel auth-card" data-reveal>
          <form id="bookForm" class="form-grid" novalidate>
            <div class="field">
              <label for="bkName">${esc(t('form_name'))}</label>
              <input class="input" id="bkName" name="name" required minlength="2" autocomplete="name" value="${esc(state.member?.name || '')}" />
              <span class="field__error" data-error="name"></span>
            </div>
            <div class="field">
              <label for="bkPhone">${esc(t('form_phone'))}</label>
              <input class="input" id="bkPhone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="+20 100 000 0000" value="${esc(state.member?.phone || '')}" />
              <span class="field__error" data-error="phone"></span>
            </div>
            <div class="field">
              <label for="bkClass">${esc(T('الحصة', 'Class'))}</label>
              <select class="select" id="bkClass" name="classId">
                <option value="">${esc(T('اختار حصة (اختياري)', 'Choose a class (optional)'))}</option>
                ${classes.map((c) => `<option value="${esc(c.id)}"${preClass === c.id ? ' selected' : ''}>${esc(pick(c, 'title'))}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="bkSession">${esc(T('الميعاد', 'Session'))}</label>
              <select class="select" id="bkSession" name="sessionId">
                <option value="">${esc(T('اختار ميعاد (اختياري)', 'Choose a slot (optional)'))}</option>
                ${sessions.map((row) => {
                  const cls = (state.site.classes || []).find((c) => c.id === row.classId) || {};
                  return `<option value="${esc(row.id)}"${preSession === row.id ? ' selected' : ''}>${esc(DAY_NAMES()[row.day])} · ${esc(row.start)} · ${esc(pick(cls, 'title'))}</option>`;
                }).join('')}
              </select>
            </div>
            <div class="field">
              <label for="bkNotes">${esc(t('form_notes'))}</label>
              <textarea class="textarea" id="bkNotes" name="notes" rows="3" placeholder="${esc(T('هدفك أو أي إصابة قديمة', 'Your goal or any old injury'))}"></textarea>
            </div>
            <button class="btn btn--block" type="submit">${esc(t('send'))}</button>
            <p class="small muted" id="bookNote" role="status"></p>
          </form>
        </div>
      </div>
    </div>
  </section>`;
}

/* ----------------------------------------------------------------- contact */
function viewContact() {
  const s = state.site?.settings || {};
  const rows = [
    ['phone', s.phone, 'phone'],
    ['email', s.email, 'mail'],
    ['address', pick(s, 'address'), 'pin'],
    ['hours', pick(s, 'hours'), 'clock'],
  ].filter(([, v]) => v);
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      <div class="auth-shell">
        <div>
          ${sectionHead(T('تواصل', 'Contact'), t('contact_title'), t('contact_sub'))}
          <div class="panel" data-reveal>
            ${rows.length ? rows.map(([label, value, ico]) => `<div class="kv"><span class="row" style="gap:8px">${icon(ico)} ${esc(T(label === 'phone' ? 'الموبايل' : label === 'email' ? 'الإيميل' : label === 'address' ? 'العنوان' : 'المواعيد', label))}</span><b>${esc(value)}</b></div>`).join('')
              : `<p class="muted">${esc(T('بيانات التواصل هتتضاف من لوحة التحكم.', 'Contact details are added from the dashboard.'))}</p>`}
          </div>
        </div>
        <div class="panel auth-card" data-reveal>
          <form id="contactForm" class="form-grid" novalidate>
            <div class="field">
              <label for="ctName">${esc(t('form_name'))}</label>
              <input class="input" id="ctName" name="name" required minlength="2" autocomplete="name" />
              <span class="field__error" data-error="name"></span>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="ctEmail">${esc(t('form_email'))}</label>
                <input class="input" id="ctEmail" name="email" type="email" autocomplete="email" />
                <span class="field__error" data-error="email"></span>
              </div>
              <div class="field">
                <label for="ctPhone">${esc(t('form_phone'))}</label>
                <input class="input" id="ctPhone" name="phone" inputmode="tel" autocomplete="tel" />
                <span class="field__error" data-error="phone"></span>
              </div>
            </div>
            <div class="field">
              <label for="ctSubject">${esc(t('form_subject'))}</label>
              <input class="input" id="ctSubject" name="subject" />
            </div>
            <div class="field">
              <label for="ctBody">${esc(t('form_message'))}</label>
              <textarea class="textarea" id="ctBody" name="body" required minlength="10" rows="5"></textarea>
              <span class="field__error" data-error="body"></span>
            </div>
            <button class="btn btn--block" type="submit">${esc(t('send'))}</button>
            <p class="small muted" id="contactNote" role="status"></p>
          </form>
        </div>
      </div>
    </div>
  </section>`;
}

/* -------------------------------------------------------------- auth pages */
function viewAuth(mode = 'login') {
  const isRegister = mode === 'register';
  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      <div class="auth-shell">
        <div>
          ${sectionHead(T('الحساب', 'Account'), isRegister ? t('register_title') : t('login_title'),
            T('حسابك بيخليك تتابع العضوية والبرنامج والحجوزات في مكان واحد.', 'Your account keeps membership, programme and bookings in one place.'))}
          <ul class="muted small" style="display:grid;gap:8px;padding-inline-start:18px">
            <li>${esc(T('حالة العضوية وعدد الأيام المتبقية', 'Membership status and days remaining'))}</li>
            <li>${esc(T('البرنامج التدريبي المرتبط بحسابك', 'The training programme attached to you'))}</li>
            <li>${esc(T('كل حجوزاتك السابقة', 'All your past bookings'))}</li>
          </ul>
        </div>
        <div class="panel auth-card" data-reveal>
          <div class="auth-switch" role="tablist">
            <button type="button" data-auth="login" aria-pressed="${!isRegister}">${esc(t('login'))}</button>
            <button type="button" data-auth="register" aria-pressed="${isRegister}">${esc(t('register'))}</button>
          </div>
          <form id="authForm" class="form-grid" novalidate data-mode="${isRegister ? 'register' : 'login'}">
            ${isRegister ? `<div class="field">
              <label for="auName">${esc(t('form_name'))}</label>
              <input class="input" id="auName" name="name" required minlength="2" autocomplete="name" />
              <span class="field__error" data-error="name"></span>
            </div>
            <div class="field">
              <label for="auPhone">${esc(t('form_phone'))}</label>
              <input class="input" id="auPhone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="+20 100 000 0000" />
              <span class="field__error" data-error="phone"></span>
            </div>` : ''}
            <div class="field">
              <label for="auEmail">${esc(t('form_email'))}</label>
              <input class="input" id="auEmail" name="email" type="email" required autocomplete="email" />
              <span class="field__error" data-error="email"></span>
            </div>
            <div class="field">
              <label for="auPassword">${esc(t('form_password'))}</label>
              <input class="input" id="auPassword" name="password" type="password" required minlength="8" autocomplete="${isRegister ? 'new-password' : 'current-password'}" />
              <span class="field__error" data-error="password"></span>
            </div>
            <button class="btn btn--block" type="submit">${esc(isRegister ? t('register') : t('login'))}</button>
            <p class="small muted" id="authNote" role="status"></p>
          </form>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------------------------------------------------------------- account */
function viewAccount() {
  const m = state.member;
  if (!m) return viewAuth('login');
  const o = state.overview || {};
  const membership = o.membership;
  const plan = o.plan;
  const program = o.program;
  const plans = (state.site?.plans || []).filter((p) => p.type !== 'pass');
  const programs = state.site?.programs || [];
  const active = membership?.status === 'active';
  const pct = active && membership.startsAt ? Math.min(100, Math.round(((Date.parse(membership.endsAt) - Date.now()) / (Date.parse(membership.endsAt) - Date.parse(membership.startsAt))) * 100)) : 0;

  return `<section class="section" style="padding-top:calc(var(--header-h) + 56px)">
    <div class="wrap">
      ${sectionHead(T('حسابي', 'My account'), `${T('أهلاً', 'Welcome back,')} ${m.name}`, '')}
      <div class="account-grid">
        <aside class="panel account-card" data-reveal>
          <div class="account-card__head">
            <span class="avatar">${esc((m.name || 'F').trim().charAt(0).toUpperCase())}</span>
            <div>
              <strong>${esc(m.name)}</strong>
              <div class="muted small">${esc(m.email)}</div>
            </div>
          </div>
          <div class="member-status">
            <div class="row" style="justify-content:space-between">
              <span class="chip ${active ? 'chip--lime chip--live' : ''}">${esc(active ? T('عضوية نشطة', 'Active membership') : membership ? T('قيد المراجعة', 'Pending review') : t('no_membership'))}</span>
              ${plan ? `<span class="small muted">${esc(pick(plan, 'name'))}</span>` : ''}
            </div>
            ${active ? `<div class="member-status__bar"><i style="width:${pct}%"></i></div>
              <div class="row" style="justify-content:space-between"><span class="small muted">${esc(T('متبقي', 'Remaining'))}</span><b>${o.daysLeft} ${esc(T('يوم', 'days'))}</b></div>
              <div class="kv"><span>${esc(T('بينتهي', 'Ends'))}</span><b>${fmtDate(membership.endsAt)}</b></div>` : ''}
            <div class="kv"><span>${esc(T('البرنامج', 'Programme'))}</span><b>${esc(program ? pick(program, 'title') : T('غير محدد', 'Not set'))}</b></div>
            <div class="kv"><span>${esc(T('الحجوزات', 'Bookings'))}</span><b>${(o.bookings || []).length}</b></div>
          </div>
          <button class="btn btn--ghost btn--sm" type="button" id="logoutBtn">${esc(t('logout'))}</button>
        </aside>

        <div>
          <div class="tabs" role="tablist">
            <button role="tab" aria-selected="true" data-tab="overview">${esc(t('tab_overview'))}</button>
            <button role="tab" aria-selected="false" data-tab="membership">${esc(T('العضوية', 'Membership'))}</button>
            <button role="tab" aria-selected="false" data-tab="bookings">${esc(t('tab_bookings'))}</button>
            <button role="tab" aria-selected="false" data-tab="profile">${esc(t('tab_profile'))}</button>
          </div>

          <div data-panel="overview">
            ${program ? `<article class="card" data-reveal>
              <div class="card__media">${img(program.image, pick(program, 'title'))}</div>
              <div class="card__body">
                <span class="chip chip--brand">${esc(T('برنامجك', 'Your programme'))}</span>
                <h3 class="card__title">${esc(pick(program, 'title'))}</h3>
                <p class="muted small">${esc(pick(program, 'summary'))}</p>
                <div class="row"><span class="chip">${program.days} ${esc(T('أيام/أسبوع', 'days/week'))}</span><span class="chip">${program.weeks} ${esc(T('أسبوع', 'weeks'))}</span><span class="chip">${program.minutes} ${esc(T('دقيقة', 'min'))}</span></div>
              </div>
            </article>` : `<div class="panel"><p class="muted">${esc(T('اختار برنامج من تاب البروفايل عشان يظهر هنا.', 'Pick a programme from the profile tab and it shows here.'))}</p></div>`}
          </div>

          <div data-panel="membership" hidden>
            ${membership ? `<div class="panel" data-reveal>
              <div class="kv"><span>${esc(T('الحالة', 'Status'))}</span><b>${esc(membership.status)}</b></div>
              <div class="kv"><span>${esc(T('الباقة', 'Plan'))}</span><b>${esc(pick(plan || {}, 'name') || membership.planName_ar || membership.planName_en)}</b></div>
              <div class="kv"><span>${esc(T('السعر', 'Price'))}</span><b>${money(membership.price)} ${esc(membership.currency || 'EGP')}</b></div>
              <div class="kv"><span>${esc(T('تاريخ الطلب', 'Requested'))}</span><b>${fmtDate(membership.createdAt)}</b></div>
              ${membership.endsAt ? `<div class="kv"><span>${esc(T('بينتهي', 'Ends'))}</span><b>${fmtDate(membership.endsAt)}</b></div>` : ''}
            </div>` : `<div class="panel"><p class="muted">${esc(t('no_membership'))}</p></div>`}
            ${!active && !membership ? `<div style="margin-top:var(--space-4)">
              <h3 style="font-size:var(--step-1);margin-bottom:12px">${esc(t('choose_plan'))}</h3>
              <div class="plans">${plans.map((p) => `<article class="plan${p.featured ? ' plan--featured' : ''}" data-badge="${esc(T('الأكثر اختياراً', 'Most chosen'))}">
                <div class="plan__name">${esc(pick(p, 'name'))}</div>
                <div class="plan__price">${money(p.price)}<small>${esc(p.currency || 'EGP')}</small></div>
                <div class="plan__period">${esc(pick(p, 'period'))}</div>
                <ul>${(state.lang === 'ar' ? p.features_ar : p.features_en || []).slice(0, 3).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
                <button class="btn btn--block ${p.featured ? '' : 'btn--ghost'}" type="button" data-request="${esc(p.id)}">${esc(t('request_membership'))}</button>
              </article>`).join('')}</div>
            </div>` : ''}
          </div>

          <div data-panel="bookings" hidden>
            ${(o.bookings || []).length ? `<div class="table-wrap"><table class="table">
              <thead><tr><th>${esc(T('التاريخ', 'Date'))}</th><th>${esc(T('الحصة', 'Class'))}</th><th>${esc(T('الحالة', 'Status'))}</th></tr></thead>
              <tbody>${o.bookings.map((b) => `<tr><td>${fmtDate(b.createdAt)}</td><td>${esc(b.classId ? pick((state.site.classes || []).find((c) => c.id === b.classId) || {}, 'title') : T('حصة حرة', 'Open session'))}</td><td><span class="chip">${esc(b.status)}</span></td></tr>`).join('')}</tbody>
            </table></div>` : emptyState(t('empty_bookings'), T('احجز من صفحة الحجز.', 'Book one from the booking page.'))}
          </div>

          <div data-panel="profile" hidden>
            <form id="profileForm" class="panel form-grid" novalidate>
              <div class="field-row">
                <div class="field">
                  <label for="pfName">${esc(t('form_name'))}</label>
                  <input class="input" id="pfName" name="name" value="${esc(m.name)}" required minlength="2" />
                  <span class="field__error" data-error="name"></span>
                </div>
                <div class="field">
                  <label for="pfPhone">${esc(t('form_phone'))}</label>
                  <input class="input" id="pfPhone" name="phone" value="${esc(m.phone)}" required />
                  <span class="field__error" data-error="phone"></span>
                </div>
              </div>
              <div class="field">
                <label for="pfGoal">${esc(t('form_goal'))}</label>
                <input class="input" id="pfGoal" name="goal" value="${esc(m.goal || '')}" placeholder="${esc(T('مثال: خسارة 5 كجم قبل مارس', 'e.g. lose 5 kg by March'))}" />
              </div>
              <div class="field">
                <label for="pfProgram">${esc(T('البرنامج', 'Programme'))}</label>
                <select class="select" id="pfProgram" name="programId">
                  <option value="">${esc(T('بدون', 'None'))}</option>
                  ${programs.map((p) => `<option value="${esc(p.id)}"${m.programId === p.id ? ' selected' : ''}>${esc(pick(p, 'title'))}</option>`).join('')}
                </select>
              </div>
              <button class="btn" type="submit">${esc(t('saved'))}</button>
              <p class="small muted" id="profileNote" role="status"></p>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ forms */
function setError(form, field, message) {
  const host = form.querySelector(`[data-error="${field}"]`);
  const wrap = form.querySelector(`[name="${field}"]`)?.closest('.field');
  if (host) host.textContent = message || '';
  if (wrap) wrap.dataset.invalid = message ? 'true' : 'false';
}

function clearErrors(form) {
  $$('[data-error]', form).forEach((n) => { n.textContent = ''; });
  $$('.field', form).forEach((n) => { n.dataset.invalid = 'false'; });
}

function busy(button, on, label) {
  if (!button) return;
  if (on) {
    button.dataset.label = button.textContent;
    button.disabled = true;
    button.textContent = label || t('sending');
  } else {
    button.disabled = false;
    if (button.dataset.label) button.textContent = button.dataset.label;
  }
}

async function handleBook(form) {
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form).entries());
  const btn = form.querySelector('button[type="submit"]');
  const note = $('#bookNote');
  if (!data.name || data.name.trim().length < 2) return setError(form, 'name', T('اكتب اسمك', 'Enter your name'));
  if (!/^[+0-9][0-9\s()-]{6,24}$/.test(data.phone || '')) return setError(form, 'phone', T('رقم غير صالح', 'Invalid number'));
  busy(btn, true);
  const res = await api('/bookings', { method: 'POST', body: data });
  busy(btn, false);
  if (!res.ok) {
    const fields = res.data.fields || {};
    Object.entries(fields).forEach(([k, v]) => setError(form, k, errorText(v)));
    note.textContent = errorText(res.data.error);
    return;
  }
  form.reset();
  note.textContent = T('تم استلام طلبك. الفريق هيتواصل معاك لتأكيد الميعاد.', 'Request received. The team will call to confirm.');
  toast(T('تم إرسال الحجز', 'Booking sent'));
}

async function handleContact(form) {
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form).entries());
  const btn = form.querySelector('button[type="submit"]');
  const note = $('#contactNote');
  if (!data.name || data.name.trim().length < 2) return setError(form, 'name', T('اكتب اسمك', 'Enter your name'));
  if (!data.body || data.body.trim().length < 10) return setError(form, 'body', T('اكتب رسالة أطول شوية', 'Write a slightly longer message'));
  busy(btn, true);
  const res = await api('/messages', { method: 'POST', body: data });
  busy(btn, false);
  if (!res.ok) {
    const fields = res.data.fields || {};
    Object.entries(fields).forEach(([k, v]) => setError(form, k, errorText(v)));
    note.textContent = errorText(res.data.error);
    return;
  }
  form.reset();
  note.textContent = T('وصلتنا رسالتك. هنرد عليك في أقرب وقت.', 'Message received. We will reply soon.');
  toast(T('تم إرسال الرسالة', 'Message sent'));
}

async function handleAuth(form, mode) {
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form).entries());
  const btn = form.querySelector('button[type="submit"]');
  const note = $('#authNote');
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(data.email || '')) return setError(form, 'email', T('إيميل غير صالح', 'Invalid email'));
  if ((data.password || '').length < 8) return setError(form, 'password', T('8 حروف على الأقل', 'At least 8 characters'));
  if (mode === 'register') {
    if (!data.name || data.name.trim().length < 2) return setError(form, 'name', T('اكتب اسمك', 'Enter your name'));
    if (!/^[+0-9][0-9\s()-]{6,24}$/.test(data.phone || '')) return setError(form, 'phone', T('رقم غير صالح', 'Invalid number'));
  }
  busy(btn, true);
  const res = await api(mode === 'register' ? '/auth/register' : '/auth/login', { method: 'POST', body: data });
  busy(btn, false);
  if (!res.ok) {
    const fields = res.data.fields || {};
    Object.entries(fields).forEach(([k, v]) => setError(form, k, errorText(v)));
    note.textContent = errorText(res.data.error);
    return;
  }
  state.member = res.data.member;
  await loadMember();
  navigate('/account/');
  toast(mode === 'register' ? T('تم إنشاء الحساب', 'Account created') : T('أهلاً بيك', 'Welcome back'));
}

async function handleProfile(form) {
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form).entries());
  const btn = form.querySelector('button[type="submit"]');
  busy(btn, true);
  const res = await api('/member/profile', { method: 'PATCH', body: data });
  busy(btn, false);
  if (!res.ok) {
    const fields = res.data.fields || {};
    Object.entries(fields).forEach(([k, v]) => setError(form, k, errorText(v)));
    return;
  }
  state.member = res.data.member;
  await loadMember();
  render();
  toast(t('saved'));
}

async function requestMembership(planId, button) {
  busy(button, true);
  const res = await api('/member/memberships', { method: 'POST', body: { planId } });
  busy(button, false);
  if (!res.ok) {
    toast(errorText(res.data.error), 'err');
    return;
  }
  await loadMember();
  render();
  toast(t('pending_note'));
}

/* --------------------------------------------------------------- lightbox */
function openVideo(src, title) {
  let box = $('.lightbox');
  if (!box) {
    box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = `<div class="lightbox__inner"><button class="lightbox__close" type="button" aria-label="${esc(T('إغلاق', 'Close'))}">✕</button><video controls playsinline preload="metadata"></video><p class="small muted"></p></div>`;
    document.body.appendChild(box);
    box.addEventListener('click', (e) => {
      if (e.target === box || e.target.classList.contains('lightbox__close')) closeVideo();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideo(); });
  }
  const video = $('video', box);
  video.src = `/assets/${src}`;
  $('.small', box).textContent = title || '';
  box.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  video.play().catch(() => {});
}

function closeVideo() {
  const box = $('.lightbox');
  if (!box) return;
  const video = $('video', box);
  video.pause();
  video.removeAttribute('src');
  box.classList.remove('is-open');
  document.body.style.overflow = '';
}

/* ----------------------------------------------------------------- router */
const ROUTES = {
  '/': viewHome,
  '/programs/': viewPrograms,
  '/equipment/': viewEquipment,
  '/trainers/': viewTrainers,
  '/memberships/': viewMemberships,
  '/pricing/': viewMemberships,
  '/videos/': viewVideos,
  '/schedule/': viewSchedule,
  '/classes/': viewClasses,
  '/book/': viewBook,
  '/contact/': viewContact,
  '/login/': () => viewAuth('login'),
  '/register/': () => viewAuth('register'),
  '/account/': viewAccount,
};

function normalisePath(pathname) {
  let p = pathname.replace(/\/index\.html$/, '/');
  if (!p.endsWith('/')) p += '/';
  return p;
}

function render() {
  const path = normalisePath(location.pathname);
  const view = ROUTES[path] || viewHome;
  const app = $('#app');
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  app.innerHTML = `${renderHeader(path)}<main id="main">${view()}</main>${renderFooter()}`;
  wire();
  afterRender();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function navigate(href) {
  history.pushState({}, '', href);
  render();
}

/* ------------------------------------------------------------------- wire */
function wire() {
  $$('[data-lang]').forEach((btn) => btn.addEventListener('click', () => {
    state.lang = btn.dataset.lang;
    localStorage.setItem('fg-lang', state.lang);
    render();
  }));

  const menuBtn = $('#menuBtn');
  const drawer = $('#drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.toggle('is-open', !open));
      document.body.style.overflow = open ? '' : 'hidden';
    });
    $$('a', drawer).forEach((a) => a.addEventListener('click', () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
    }));
  }

  $$('[data-video]').forEach((btn) => btn.addEventListener('click', () => openVideo(btn.dataset.video, btn.dataset.title)));

  $$('[data-auth]').forEach((btn) => btn.addEventListener('click', () => navigate(btn.dataset.auth === 'register' ? '/register/' : '/login/')));

  const bookForm = $('#bookForm');
  if (bookForm) bookForm.addEventListener('submit', (e) => { e.preventDefault(); handleBook(bookForm); });

  const contactForm = $('#contactForm');
  if (contactForm) contactForm.addEventListener('submit', (e) => { e.preventDefault(); handleContact(contactForm); });

  const authForm = $('#authForm');
  if (authForm) authForm.addEventListener('submit', (e) => { e.preventDefault(); handleAuth(authForm, authForm.dataset.mode); });

  const profileForm = $('#profileForm');
  if (profileForm) profileForm.addEventListener('submit', (e) => { e.preventDefault(); handleProfile(profileForm); });

  const logoutBtn = $('#logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', async () => {
    await api('/auth/logout', { method: 'POST' });
    state.member = null;
    state.overview = null;
    navigate('/login/');
    toast(t('logout'));
  });

  $$('[data-tab]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    $$('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== btn.dataset.tab; });
  }));

  $$('[data-request]').forEach((btn) => btn.addEventListener('click', () => requestMembership(btn.dataset.request, btn)));

  $$('a[href^="/"]').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('/assets') || href.includes('.')) return;
    e.preventDefault();
    navigate(normalisePath(href.split('?')[0]) + (href.includes('?') ? `?${href.split('?')[1]}` : ''));
  }));

  const header = $('#siteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}

/* ------------------------------------------------------------------- boot */
async function loadSite() {
  const res = await api('/site');
  if (res.ok) state.site = res.data;
}

async function loadMember() {
  const session = await api('/auth/session');
  state.member = session.ok ? session.data.member : null;
  if (state.member) {
    const overview = await api('/member/overview');
    state.overview = overview.ok ? overview.data : null;
    if (overview.ok) state.member = overview.data.member;
  } else {
    state.overview = null;
  }
}

async function boot() {
  const app = $('#app');
  app.innerHTML = `<div class="wrap" style="padding-top:140px;display:grid;gap:16px">
    <div class="skeleton skeleton--line" style="width:180px"></div>
    <div class="skeleton skeleton--line" style="width:60%;height:52px"></div>
    <div class="skeleton skeleton--card"></div>
  </div>`;
  await Promise.all([loadSite(), loadMember()]);
  render();
  initSmoothScroll();
}

window.addEventListener('popstate', render);
document.addEventListener('DOMContentLoaded', boot);
})();
