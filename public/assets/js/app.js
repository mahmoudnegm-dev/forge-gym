/* FORGE GYM — public site
   Vanilla SPA: one shell, routes rendered client-side, data from /api/site.
   Arabic is the default language, English toggles instantly (dir + fonts + copy). */

const ASSET = '/assets/';
const API = '/api';

/* ------------------------------------------------------------------ i18n */
const STRINGS = {
  ar: {
    nav_home: 'الرئيسية',
    nav_classes: 'الحصص',
    nav_trainers: 'المدربين',
    nav_pricing: 'الأسعار',
    nav_schedule: 'الجدول',
    nav_contact: 'تواصل',
    nav_admin: 'لوحة التحكم',
    cta_book: 'احجز حصة تجريبية',
    cta_plans: 'شوف العضويات',
    cta_all_classes: 'كل الحصص',
    hero_eyebrow: 'جيم تدريب قوة ولياقة',
    hero_line1: 'ابنِ',
    hero_line2: 'اللي جواك',
    hero_sub: 'حصص صغيرة، مدربين بيصححوا كل تكرار، وبرنامج مبني على هدفك.',
    fact_1_t: 'حصص صغيرة',
    fact_1_s: 'أعداد محدودة في كل حصة',
    fact_2_t: 'مدربين متخصصين',
    fact_2_s: 'لكل نوع تمرين مدرب',
    fact_3_t: 'متابعة تقدم',
    fact_3_s: 'متابعة دورية مع المدرب',
    sec_programs: 'البرامج والحصص',
    sec_programs_sub: 'كل حصة بتشتغل على هدف محدد: قوة، لياقة، حركة، أو ملاكمة.',
    sec_trainers: 'فريق التدريب',
    sec_trainers_sub: 'مدربين متخصصين في كل مجال.',
    sec_pricing: 'العضويات',
    sec_pricing_sub: 'اختار اللي يناسبك، والأسعار كلها قابلة للتعديل من لوحة التحكم.',
    sec_schedule: 'جدول الأسبوع',
    sec_schedule_sub: 'الحصص بتتكرر أسبوعيًا. الحجز المسبق مطلوب.',
    sec_gallery: 'من الجيم',
    sec_reviews: 'آراء الأعضاء',
    sec_reviews_sub: 'التقييمات بتظهر هنا بعد مراجعة الإدارة.',
    sec_contact: 'تعالى زورنا',
    book_title: 'احجز حصة تجريبية',
    book_sub: 'سيب بياناتك وهنكلمك نأكد الحصة.',
    book_done: 'وصلنا طلبك. هنكلمك على الرقم اللي كتبته.',
    contact_title: 'ابعتلنا رسالة',
    contact_done: 'وصلت رسالتنا. شكرًا!',
    label_name: 'الاسم',
    label_phone: 'رقم الموبايل',
    label_email: 'الإيميل (اختياري)',
    label_class: 'الحصة',
    label_date: 'التاريخ المفضل',
    label_notes: 'ملاحظات',
    label_subject: 'الموضوع',
    label_message: 'الرسالة',
    label_rating: 'التقييم',
    label_required: 'مطلوب',
    send: 'إرسال',
    sending: 'جاري الإرسال…',
    pick_class: 'اختار حصة',
    any_class: 'أي حصة',
    day_0: 'الأحد', day_1: 'الاثنين', day_2: 'الثلاثاء', day_3: 'الأربعاء', day_4: 'الخميس', day_5: 'الجمعة', day_6: 'السبت',
    minutes: 'دقيقة',
    capacity: 'أماكن',
    per_visit: 'زيارة',
    featured: 'الأكثر طلبًا',
    choose_plan: 'اختار العضوية',
    no_reviews: 'مفيش تقييمات منشورة لسه.',
    add_review: 'اكتب تقييمك',
    review_name: 'اسمك',
    review_body: 'تقييمك',
    review_sent: 'تقييمك وصل وهينشر بعد المراجعة.',
    hours: 'المواعيد',
    address: 'العنوان',
    phone: 'تليفون',
    empty_classes: 'مفيش حصص مضافة لسه. ضيفها من لوحة التحكم.',
    empty_trainers: 'مفيش مدربين مضافين لسه.',
    empty_plans: 'مفيش عضويات مضافة لسه.',
    empty_schedule: 'مفيش حصص مجدولة النهارده.',
    filter_all: 'الكل',
    error_generic: 'حصلت مشكلة. جرب تاني.',
    error_validation: 'راجع البيانات اللي فاتت.',
    demo_note: 'محتوى ديمو — عدّله من لوحة التحكم',
    footer_rights: 'كل الحقوق محفوظة',
    view_all: 'شوف الكل',
    intensity: 'الشدة',
    coach: 'المدرب',
    today: 'النهارده',
    sign_in: 'دخول الإدارة',
  },
  en: {
    nav_home: 'Home',
    nav_classes: 'Classes',
    nav_trainers: 'Trainers',
    nav_pricing: 'Pricing',
    nav_schedule: 'Schedule',
    nav_contact: 'Contact',
    nav_admin: 'Dashboard',
    cta_book: 'Book a free trial',
    cta_plans: 'See memberships',
    cta_all_classes: 'All classes',
    hero_eyebrow: 'Strength & conditioning gym',
    hero_line1: 'FORGE THE',
    hero_line2: 'ONE INSIDE',
    hero_sub: 'Small groups, coaches who correct every rep, and a programme built around your goal.',
    fact_1_t: 'Small groups',
    fact_1_s: 'Capped numbers per class',
    fact_2_t: 'Specialist coaches',
    fact_2_s: 'A coach for every discipline',
    fact_3_t: 'Progress tracked',
    fact_3_s: 'Regular check-ins with your coach',
    sec_programs: 'Programmes & classes',
    sec_programs_sub: 'Every class has a job: strength, conditioning, movement, or boxing.',
    sec_trainers: 'The coaching floor',
    sec_trainers_sub: 'Specialists, not generalists.',
    sec_pricing: 'Memberships',
    sec_pricing_sub: 'Pick what fits. Prices are edited from the dashboard.',
    sec_schedule: 'Weekly schedule',
    sec_schedule_sub: 'Classes repeat weekly. Booking ahead is required.',
    sec_gallery: 'Inside the gym',
    sec_reviews: 'Member reviews',
    sec_reviews_sub: 'Reviews appear here once the team approves them.',
    sec_contact: 'Come and train',
    book_title: 'Book a free trial',
    book_sub: 'Leave your details and we will call to confirm.',
    book_done: 'Request received. We will call the number you left.',
    contact_title: 'Send a message',
    contact_done: 'Message received. Thank you.',
    label_name: 'Name',
    label_phone: 'Phone',
    label_email: 'Email (optional)',
    label_class: 'Class',
    label_date: 'Preferred date',
    label_notes: 'Notes',
    label_subject: 'Subject',
    label_message: 'Message',
    label_rating: 'Rating',
    label_required: 'required',
    send: 'Send',
    sending: 'Sending…',
    pick_class: 'Pick a class',
    any_class: 'Any class',
    day_0: 'Sunday', day_1: 'Monday', day_2: 'Tuesday', day_3: 'Wednesday', day_4: 'Thursday', day_5: 'Friday', day_6: 'Saturday',
    minutes: 'min',
    capacity: 'spots',
    per_visit: 'visit',
    featured: 'Most picked',
    choose_plan: 'Choose plan',
    no_reviews: 'No published reviews yet.',
    add_review: 'Leave a review',
    review_name: 'Your name',
    review_body: 'Your review',
    review_sent: 'Thanks. Your review appears after approval.',
    hours: 'Hours',
    address: 'Address',
    phone: 'Phone',
    empty_classes: 'No classes added yet. Add them from the dashboard.',
    empty_trainers: 'No trainers added yet.',
    empty_plans: 'No memberships added yet.',
    empty_schedule: 'No classes scheduled.',
    filter_all: 'All',
    error_generic: 'Something went wrong. Try again.',
    error_validation: 'Check the highlighted fields.',
    demo_note: 'Demo content — edit it from the dashboard',
    footer_rights: 'All rights reserved',
    view_all: 'View all',
    intensity: 'Intensity',
    coach: 'Coach',
    today: 'Today',
    sign_in: 'Dashboard sign-in',
  },
};

const state = { lang: 'ar', site: null, route: '/', scheduleDay: new Date().getDay(), filter: 'all' };

const t = (key) => (STRINGS[state.lang] && STRINGS[state.lang][key]) || STRINGS.en[key] || key;
const isAr = () => state.lang === 'ar';

/* --------------------------------------------------------------- helpers */
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
};

const icon = (name, size = 18) => {
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    star: '<path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3Z"/>',
  };
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.innerHTML = paths[name] || '';
  return svg;
};

const logo = (size = 30) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'brand__mark');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('viewBox', '0 0 40 40');
  svg.innerHTML = `
    <defs>
      <linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#FF4D1C"/>
      </linearGradient>
    </defs>
    <path d="M6 34 18 6h6l6 12-4 2-4-8-9 22H6Z" fill="url(#fg)"/>
    <path d="M20 34l6-14 4 2-5 12h-5Z" fill="#F3F0EA" opacity=".85"/>`;
  return svg;
};

const money = (value, currency) => {
  const n = Number(value || 0);
  // Western digits in both languages: prices read as 900, not ٩٠٠.
  return n % 1 === 0 ? n.toLocaleString('en-US') : n.toFixed(2);
};

const pick = (row, base) => {
  const ar = row[`${base}_ar`];
  const en = row[`${base}_en`];
  return isAr() ? (ar || en || '') : (en || ar || '');
};

const imgSrc = (path, fallback = 'img/interior.webp') => `${ASSET}${path || fallback}`;

// A missing image leaves a designed panel behind instead of a broken-image icon.
document.addEventListener('error', (event) => {
  const img = event.target;
  if (!img || img.tagName !== 'IMG') return;
  img.style.visibility = 'hidden';
  if (img.parentElement) img.parentElement.style.background = 'linear-gradient(140deg,#1b1b1f,#101012)';
}, true);

const site = () => state.site || { settings: {}, classes: [], trainers: [], plans: [], sessions: [], reviews: [] };

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'request_failed'), { status: res.status, data });
  return data;
}

/* ---------------------------------------------------------------- layout */
function renderHeader() {
  const links = [
    ['/', 'nav_home'],
    ['/classes', 'nav_classes'],
    ['/trainers', 'nav_trainers'],
    ['/pricing', 'nav_pricing'],
    ['/schedule', 'nav_schedule'],
    ['/contact', 'nav_contact'],
  ];
  const nav = el('nav', { class: 'nav', 'aria-label': 'Main' },
    links.map(([href, key]) => el('a', { href, 'aria-current': state.route === href ? 'page' : null, text: t(key) })),
  );
  const mobileNav = el('div', { class: 'mobile-nav', id: 'mobile-nav' },
    links.map(([href, key]) => el('a', { href, text: t(key) })),
    el('a', { class: 'btn btn--block', href: '/book', text: t('cta_book') }),
  );

  return el('header', { class: 'site-header' },
    el('div', { class: 'wrap' },
      el('a', { class: 'brand', href: '/', 'aria-label': pick(site().settings, 'gymName') || 'FORGE' },
        logo(),
        el('span', { class: 'brand__name', html: `${escapeHtml(pick(site().settings, 'gymName') || 'FORGE')}` }),
      ),
      nav,
      el('div', { class: 'header-actions' },
        el('div', { class: 'lang-toggle', role: 'group', 'aria-label': 'Language' },
          el('button', { type: 'button', 'aria-pressed': state.lang === 'ar', text: 'AR', onclick: () => setLang('ar') }),
          el('button', { type: 'button', 'aria-pressed': state.lang === 'en', text: 'EN', onclick: () => setLang('en') }),
        ),
        el('a', { class: 'btn btn--sm', href: '/book', text: t('cta_book') }),
        el('button', { class: 'burger', type: 'button', 'aria-label': 'Menu', 'aria-expanded': 'false', onclick: toggleMenu },
          el('span'),
        ),
      ),
    ),
    mobileNav,
  );
}

function renderFooter() {
  const s = site().settings;
  const socials = [
    ['instagram', s.instagram],
    ['facebook', s.facebook],
    ['tiktok', s.tiktok],
  ].filter(([, url]) => url);
  return el('footer', { class: 'site-footer' },
    el('div', { class: 'wrap' },
      el('div', { class: 'footer-grid' },
        el('div', {},
          el('a', { class: 'brand', href: '/' }, logo(26), el('span', { class: 'brand__name', text: pick(s, 'gymName') || 'FORGE' })),
          el('p', { class: 'muted small', text: pick(s, 'tagline'), style: 'margin-top:14px;max-width:34ch' }),
        ),
        el('div', {},
          el('h4', { text: t('nav_schedule') }),
          [['/classes', 'nav_classes'], ['/trainers', 'nav_trainers'], ['/pricing', 'nav_pricing'], ['/book', 'cta_book']]
            .map(([href, key]) => el('a', { href, text: t(key) })),
        ),
        el('div', {},
          el('h4', { text: t('nav_contact') }),
          s.phone ? el('a', { href: `tel:${s.phone}`, text: s.phone }) : null,
          s.email ? el('a', { href: `mailto:${s.email}`, text: s.email }) : null,
          pick(s, 'address') ? el('a', { href: '#map', text: pick(s, 'address') }) : null,
          socials.map(([name, url]) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: name })),
          el('a', { href: '/admin', text: t('sign_in') }),
        ),
      ),
      el('div', { class: 'footer-bottom' },
        el('span', { text: `© ${new Date().getFullYear()} ${pick(s, 'gymName') || 'FORGE'} — ${t('footer_rights')}` }),
        el('span', { text: 'FORGE GYM · demo build' }),
      ),
    ),
  );
}

function toggleMenu(event) {
  const nav = document.getElementById('mobile-nav');
  const open = nav.classList.toggle('is-open');
  event.currentTarget.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function setLang(lang) {
  state.lang = lang;
  localStorage.setItem('fg_lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = `${pick(site().settings, 'gymName') || 'FORGE'} — ${t('nav_home')}`;
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ----------------------------------------------------------------- views */
function sectionHead(eyebrow, title, sub, action) {
  return el('div', { class: 'section-head reveal' },
    el('div', {},
      el('span', { class: 'eyebrow', text: eyebrow }),
      el('h2', { class: 'section-title', text: title }),
      sub ? el('p', { class: 'lead', text: sub }) : null,
    ),
    action || null,
  );
}

function programCard(cls) {
  const cat = (cls.category || 'strength');
  return el('article', { class: 'card program reveal' },
    el('div', { class: 'program__media' },
      el('span', { class: 'program__chip', text: catLabel(cat) }),
      el('img', { src: imgSrc(cls.image), alt: pick(cls, 'title'), loading: 'lazy', decoding: 'async' }),
    ),
    el('div', { class: 'program__body' },
      el('h3', { class: 'program__title', text: pick(cls, 'title') }),
      el('p', { class: 'program__desc', text: pick(cls, 'desc') }),
      el('div', { class: 'program__meta' },
        el('span', {}, icon('clock', 15), ' ', `${cls.duration || 60} ${t('minutes')}`),
        el('span', { class: 'dots', title: `${t('intensity')}: ${cls.intensity || 3}/5` },
          [1, 2, 3, 4, 5].map((i) => el('i', { class: i <= (cls.intensity || 3) ? 'on' : '' })),
        ),
        el('a', { class: 'link-arrow small', href: `/book?class=${encodeURIComponent(cls.id)}`, text: t('cta_book'), style: 'margin-inline-start:auto' }),
      ),
    ),
  );
}

const CATS = {
  strength: { ar: 'قوة', en: 'Strength' },
  conditioning: { ar: 'لياقة', en: 'Conditioning' },
  combat: { ar: 'قتال', en: 'Combat' },
  mobility: { ar: 'حركة', en: 'Mobility' },
  open: { ar: 'مفتوح', en: 'Open floor' },
};
const catLabel = (cat) => (CATS[cat] ? CATS[cat][state.lang] : cat);

function trainerCard(coach) {
  const words = (pick(coach, 'name') || 'FG').split(' ').filter(Boolean);
  // One glyph in Arabic (two Arabic initials read as stray strokes), two in Latin.
  const initials = isAr() ? (words[0] || 'ف').slice(0, 1) : words.map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const media = coach.photo
    ? el('img', { src: imgSrc(coach.photo), alt: pick(coach, 'name'), loading: 'lazy', decoding: 'async' })
    : el('div', { class: 'trainer__initials' }, el('span', { text: initials }));
  return el('article', { class: 'card reveal' },
    el('div', { class: 'trainer__media' }, media),
    el('div', { class: 'trainer__body' },
      el('h3', { text: pick(coach, 'name') }),
      el('div', { class: 'trainer__role', text: pick(coach, 'role') }),
      el('p', { class: 'muted small', text: pick(coach, 'bio'), style: 'margin-top:12px' }),
      el('div', { class: 'trainer__tags' }, (coach.tags || []).map((tag) => el('span', { class: 'tag', text: tag }))),
    ),
  );
}

function planCard(plan) {
  return el('article', { class: `card plan reveal ${plan.featured ? 'plan--featured' : ''}` },
    plan.featured ? el('span', { class: 'plan__badge', text: t('featured') }) : null,
    el('h3', { text: pick(plan, 'name') }),
    el('div', { class: 'plan__price' },
      el('span', { class: 'plan__amount', text: money(plan.price, site().settings.currency) }),
      el('span', { class: 'plan__cur', text: `${site().settings.currency || 'EGP'} · ${pick(plan, 'period')}` }),
    ),
    el('ul', { class: 'plan__list' }, (isAr() ? plan.features_ar : plan.features_en).length
      ? (isAr() ? plan.features_ar : plan.features_en).map((f) => el('li', {}, icon('check', 16), el('span', { text: f })))
      : (plan.features_en || []).map((f) => el('li', {}, icon('check', 16), el('span', { text: f })))),
    el('a', { class: 'btn btn--block', href: '/book', text: t('choose_plan') }),
  );
}

function scheduleBlock(sessions) {
  const tabs = el('div', { class: 'schedule__tabs', role: 'tablist' });
  const body = el('div', { id: 'schedule-body' });

  const draw = () => {
    tabs.replaceChildren(...[0, 1, 2, 3, 4, 5, 6].map((day) =>
      el('button', {
        class: 'daytab', type: 'button', role: 'tab',
        'aria-selected': state.scheduleDay === day ? 'true' : 'false',
        text: t(`day_${day}`),
        onclick: () => { state.scheduleDay = day; draw(); },
      }),
    ));
    const rows = sessions
      .filter((s) => s.day === state.scheduleDay)
      .sort((a, b) => String(a.start).localeCompare(String(b.start)));
    if (!rows.length) {
      body.replaceChildren(el('div', { class: 'empty', style: 'margin:18px' }, el('b', { text: t('empty_schedule') })));
      return;
    }
    body.replaceChildren(...rows.map((s) => {
      const cls = site().classes.find((c) => c.id === s.classId);
      const coach = site().trainers.find((c) => c.id === s.trainerId);
      return el('div', { class: 'slot' },
        el('div', { class: 'slot__time', text: s.start }),
        el('div', {},
          el('div', { class: 'slot__title', text: cls ? pick(cls, 'title') : '—' }),
          el('div', { class: 'slot__coach', text: coach ? pick(coach, 'name') : '' }),
        ),
        el('div', { class: 'slot__cap', text: `${s.capacity} ${t('capacity')}` }),
      );
    }));
  };
  draw();
  return el('div', { class: 'schedule reveal' }, tabs, body);
}

/* ------------------------------------------------------------- home view */
function viewHome() {
  const { settings, classes, trainers, plans, sessions, reviews } = site();
  const heroImg = settings.heroImage || 'img/hero.webp';

  const hero = el('section', { class: 'hero' },
    el('div', { class: 'hero__media' }, el('img', { src: imgSrc(heroImg), alt: '', 'aria-hidden': 'true' })),
    el('div', { class: 'wrap' },
      el('div', { class: 'hero__grid' },
        el('div', {},
          el('span', { class: 'eyebrow', text: t('hero_eyebrow') }),
          el('h1', { class: 'display' },
            el('span', { text: t('hero_line1') }), el('br'),
            el('em', { text: t('hero_line2') }),
          ),
          el('p', { class: 'hero__sub', text: pick(settings, 'tagline') || t('hero_sub') }),
          el('div', { class: 'hero__cta' },
            el('a', { class: 'btn', href: '/book' }, el('span', { text: t('cta_book') }), icon('arrow', 18)),
            el('a', { class: 'btn btn--ghost', href: '/pricing', text: t('cta_plans') }),
          ),
          el('div', { class: 'hero__facts' },
            [['fact_1_t', 'fact_1_s'], ['fact_2_t', 'fact_2_s'], ['fact_3_t', 'fact_3_s']].map(([a, b]) =>
              el('div', { class: 'hero__fact' }, el('b', { text: t(a) }), el('span', { text: t(b) })),
            ),
          ),
        ),
        el('div'),
      ),
    ),
  );

  const marquee = el('div', { class: 'marquee' },
    el('div', { class: 'marquee__track' },
      [...classes, ...classes].map((c) => el('span', { class: 'marquee__item', text: pick(c, 'title') })),
    ),
  );

  const programs = el('section', { class: 'section', id: 'programs' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_programs'), t('sec_programs'), t('sec_programs_sub'),
        el('a', { class: 'link-arrow', href: '/classes' }, el('span', { text: t('cta_all_classes') }), icon('arrow', 16))),
      classes.length
        ? el('div', { class: 'grid grid--3' }, classes.slice(0, 6).map(programCard))
        : el('div', { class: 'empty' }, el('b', { text: t('empty_classes') })),
    ),
  );

  const trainerSection = el('section', { class: 'section section--line' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_trainers'), t('sec_trainers'), t('sec_trainers_sub')),
      trainers.length
        ? el('div', { class: 'grid grid--4' }, trainers.slice(0, 4).map(trainerCard))
        : el('div', { class: 'empty' }, el('b', { text: t('empty_trainers') })),
    ),
  );

  const pricing = el('section', { class: 'section section--line', id: 'pricing' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_pricing'), t('sec_pricing'), t('sec_pricing_sub')),
      plans.length
        ? el('div', { class: 'grid grid--3' }, plans.map(planCard))
        : el('div', { class: 'empty' }, el('b', { text: t('empty_plans') })),
    ),
  );

  const schedule = el('section', { class: 'section section--line', id: 'schedule' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_schedule'), t('sec_schedule'), t('sec_schedule_sub')),
      scheduleBlock(sessions),
    ),
  );

  const gallery = el('section', { class: 'section section--line' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_gallery'), t('sec_gallery')),
      el('div', { class: 'gallery reveal' },
        ['img/hero.webp', 'img/weights.webp', 'img/boxing.webp', 'img/interior.webp', 'img/dumbbells.webp', 'img/gym2.webp'].map((src) =>
          el('figure', {}, el('img', { src: imgSrc(src), alt: '', loading: 'lazy', decoding: 'async' })),
        ),
      ),
    ),
  );

  const reviewSection = el('section', { class: 'section section--line' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_reviews'), t('sec_reviews'), t('sec_reviews_sub')),
      reviews.length
        ? el('div', { class: 'grid grid--3' }, reviews.slice(0, 6).map((r) =>
            el('article', { class: 'card review reveal' },
              el('div', { class: 'review__stars', text: '★★★★★'.slice(0, r.rating) + '☆☆☆☆☆'.slice(0, 5 - r.rating) }),
              el('p', { class: 'review__body', text: r.body }),
              el('div', { class: 'review__who', text: r.name }),
            ),
          ))
        : el('div', { class: 'empty' }, el('b', { text: t('no_reviews') })),
      reviewForm(),
    ),
  );

  const contact = el('section', { class: 'section section--line', id: 'contact' },
    el('div', { class: 'wrap' },
      sectionHead(t('sec_contact'), t('sec_contact')),
      el('div', { class: 'split' },
        el('div', { class: 'panel' },
          contactRows(),
          el('a', { class: 'btn btn--block', href: '/book', style: 'margin-top:18px', text: t('cta_book') }),
        ),
        el('div', { class: 'map-embed', id: 'map' }, mapEmbed()),
      ),
    ),
  );

  return [hero, marquee, programs, trainerSection, pricing, schedule, gallery, reviewSection, contact];
}

function contactRows() {
  const s = site().settings;
  const rows = [];
  if (s.phone) rows.push(el('div', { class: 'info-row' }, icon('phone'), el('div', {}, el('b', { text: t('phone') }), el('span', { text: s.phone }))));
  if (s.email) rows.push(el('div', { class: 'info-row' }, icon('mail'), el('div', {}, el('b', { text: t('label_email') }), el('span', { text: s.email }))));
  if (pick(s, 'address')) rows.push(el('div', { class: 'info-row' }, icon('pin'), el('div', {}, el('b', { text: t('address') }), el('span', { text: pick(s, 'address') }))));
  if (pick(s, 'hours')) rows.push(el('div', { class: 'info-row' }, icon('clock'), el('div', {}, el('b', { text: t('hours') }), el('span', { text: pick(s, 'hours') }))));
  if (!rows.length) {
    rows.push(el('div', { class: 'empty' }, el('b', { text: isAr() ? 'بيانات التواصل هتظهر هنا بعد ما تضيفها من لوحة التحكم.' : 'Contact details appear here once you add them in the dashboard.' })));
  }
  return el('div', {}, rows);
}

function mapEmbed() {
  const s = site().settings;
  const q = s.mapQuery || pick(s, 'address');
  if (!q) {
    return el('div', { class: 'empty', style: 'margin:16px' },
      el('b', { text: isAr() ? 'الخريطة هتظهر بعد إضافة العنوان.' : 'The map appears once an address is set.' }));
  }
  const iframe = el('iframe', {
    src: `https://www.openstreetmap.org/export/embed.html?search=${encodeURIComponent(q)}`,
    loading: 'lazy',
    title: 'Map',
  });
  return iframe;
}

/* --------------------------------------------------------------- classes */
function viewClasses() {
  const { classes } = site();
  const cats = ['all', ...new Set(classes.map((c) => c.category).filter(Boolean))];
  const list = el('div', { class: 'grid grid--3' });

  const draw = () => {
    const rows = state.filter === 'all' ? classes : classes.filter((c) => c.category === state.filter);
    list.replaceChildren(...(rows.length ? rows.map(programCard) : [el('div', { class: 'empty' }, el('b', { text: t('empty_classes') }))]));
    observeReveals();
  };

  const chips = el('div', { class: 'schedule__tabs', style: 'border:0;padding:0;margin-bottom:26px' },
    cats.map((cat) => el('button', {
      class: 'daytab', type: 'button',
      'aria-selected': state.filter === cat ? 'true' : 'false',
      text: cat === 'all' ? t('filter_all') : catLabel(cat),
      onclick: (e) => {
        state.filter = cat;
        [...e.currentTarget.parentElement.children].forEach((b) => b.setAttribute('aria-selected', 'false'));
        e.currentTarget.setAttribute('aria-selected', 'true');
        draw();
      },
    })),
  );
  draw();

  return [
    el('section', { class: 'page-head' },
      el('div', { class: 'wrap' },
        el('span', { class: 'eyebrow', text: t('nav_classes') }),
        el('h1', { class: 'display section-title', text: t('sec_programs') }),
        el('p', { class: 'lead', text: t('sec_programs_sub') }),
      ),
    ),
    el('section', { class: 'section section--tight' }, el('div', { class: 'wrap' }, chips, list)),
  ];
}

/* -------------------------------------------------------------- trainers */
function viewTrainers() {
  const { trainers } = site();
  return [
    el('section', { class: 'page-head' },
      el('div', { class: 'wrap' },
        el('span', { class: 'eyebrow', text: t('nav_trainers') }),
        el('h1', { class: 'display section-title', text: t('sec_trainers') }),
        el('p', { class: 'lead', text: t('sec_trainers_sub') }),
      ),
    ),
    el('section', { class: 'section section--tight' },
      el('div', { class: 'wrap' },
        trainers.length
          ? el('div', { class: 'grid grid--4' }, trainers.map(trainerCard))
          : el('div', { class: 'empty' }, el('b', { text: t('empty_trainers') })),
      ),
    ),
  ];
}

/* --------------------------------------------------------------- pricing */
function viewPricing() {
  const { plans } = site();
  return [
    el('section', { class: 'page-head' },
      el('div', { class: 'wrap' },
        el('span', { class: 'eyebrow', text: t('nav_pricing') }),
        el('h1', { class: 'display section-title', text: t('sec_pricing') }),
        el('p', { class: 'lead', text: t('sec_pricing_sub') }),
      ),
    ),
    el('section', { class: 'section section--tight' },
      el('div', { class: 'wrap' },
        plans.length
          ? el('div', { class: 'grid grid--3' }, plans.map(planCard))
          : el('div', { class: 'empty' }, el('b', { text: t('empty_plans') })),
        el('p', { class: 'form-note center', style: 'margin-top:26px', text: t('sec_pricing_sub') }),
      ),
    ),
  ];
}

/* -------------------------------------------------------------- schedule */
function viewSchedule() {
  return [
    el('section', { class: 'page-head' },
      el('div', { class: 'wrap' },
        el('span', { class: 'eyebrow', text: t('nav_schedule') }),
        el('h1', { class: 'display section-title', text: t('sec_schedule') }),
        el('p', { class: 'lead', text: t('sec_schedule_sub') }),
      ),
    ),
    el('section', { class: 'section section--tight' }, el('div', { class: 'wrap' }, scheduleBlock(site().sessions))),
  ];
}

/* ------------------------------------------------------------------ book */
function viewBook() {
  const { classes, sessions } = site();
  const params = new URLSearchParams(location.search);
  const preset = params.get('class') || '';

  const form = el('form', { class: 'form-grid form-grid--2', novalidate: true });
  const status = el('div', { class: 'field__error', role: 'status' });

  const nameField = field(t('label_name'), el('input', { class: 'input', name: 'name', required: true, autocomplete: 'name' }));
  const phoneField = field(t('label_phone'), el('input', { class: 'input', name: 'phone', type: 'tel', required: true, autocomplete: 'tel', placeholder: '+20 1XX XXX XXXX' }));
  const emailField = field(t('label_email'), el('input', { class: 'input', name: 'email', type: 'email', autocomplete: 'email' }));
  const classField = field(t('label_class'), el('select', { class: 'select', name: 'classId' },
    el('option', { value: '', text: t('any_class') }),
    classes.map((c) => el('option', { value: c.id, text: pick(c, 'title'), selected: c.id === preset })),
  ));
  const dateField = field(t('label_date'), el('input', { class: 'input', name: 'date', type: 'date' }));
  const notesField = field(t('label_notes'), el('textarea', { class: 'textarea', name: 'notes', rows: '3' }), 'span-2');

  form.append(
    nameField.node, phoneField.node, emailField.node, classField.node, dateField.node, notesField.node,
    el('div', { class: 'span-2' },
      el('button', { class: 'btn btn--block', type: 'submit', text: t('send') }),
      status,
      el('p', { class: 'form-note', text: isAr() ? 'بياناتك بتستخدم للتأكيد بس.' : 'Your details are only used to confirm the booking.' }),
    ),
  );

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);
    const button = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.classId) {
      const match = sessions.find((s) => s.classId === data.classId);
      if (match) data.sessionId = match.id;
    }
    button.disabled = true;
    button.textContent = t('sending');
    try {
      await api('/bookings', { method: 'POST', body: JSON.stringify(data) });
      form.replaceWith(el('div', { class: 'panel center' },
        el('div', { style: 'font-size:34px', text: '✓' }),
        el('h3', { text: t('book_done') }),
        el('a', { class: 'btn btn--ghost', href: '/', style: 'margin-top:18px', text: t('nav_home') }),
      ));
      toast(t('book_done'));
    } catch (err) {
      if (err.data && err.data.fields) showErrors(form, err.data.fields);
      status.textContent = err.status === 422 ? t('error_validation') : t('error_generic');
      button.disabled = false;
      button.textContent = t('send');
    }
  });

  return [
    el('section', { class: 'page-head' },
      el('div', { class: 'wrap' },
        el('span', { class: 'eyebrow', text: t('nav_classes') }),
        el('h1', { class: 'display section-title', text: t('book_title') }),
        el('p', { class: 'lead', text: t('book_sub') }),
      ),
    ),
    el('section', { class: 'section section--tight' },
      el('div', { class: 'wrap' },
        el('div', { class: 'split' },
          el('div', { class: 'panel' }, form),
          el('div', { class: 'panel' }, contactRows()),
        ),
      ),
    ),
  ];
}

/* --------------------------------------------------------------- contact */
function viewContact() {
  const form = el('form', { class: 'form-grid', novalidate: true });
  const status = el('div', { class: 'field__error', role: 'status' });
  const nameField = field(t('label_name'), el('input', { class: 'input', name: 'name', required: true, autocomplete: 'name' }));
  const emailField = field(t('label_email'), el('input', { class: 'input', name: 'email', type: 'email', autocomplete: 'email' }));
  const phoneField = field(t('label_phone'), el('input', { class: 'input', name: 'phone', type: 'tel', autocomplete: 'tel' }));
  const subjectField = field(t('label_subject'), el('input', { class: 'input', name: 'subject' }));
  const bodyField = field(t('label_message'), el('textarea', { class: 'textarea', name: 'body', rows: '5', required: true }));

  form.append(nameField.node, emailField.node, phoneField.node, subjectField.node, bodyField.node,
    el('div', {}, el('button', { class: 'btn btn--block', type: 'submit', text: t('send') }), status));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);
    const button = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    button.textContent = t('sending');
    try {
      await api('/messages', { method: 'POST', body: JSON.stringify(data) });
      form.replaceChildren(el('div', { class: 'panel center' },
        el('div', { style: 'font-size:34px', text: '✓' }),
        el('h3', { text: t('contact_done') })));
      toast(t('contact_done'));
    } catch (err) {
      if (err.data && err.data.fields) showErrors(form, err.data.fields);
      status.textContent = err.status === 422 ? t('error_validation') : t('error_generic');
      button.disabled = false;
      button.textContent = t('send');
    }
  });

  return [
    el('section', { class: 'page-head' },
      el('div', { class: 'wrap' },
        el('span', { class: 'eyebrow', text: t('nav_contact') }),
        el('h1', { class: 'display section-title', text: t('sec_contact') }),
        el('p', { class: 'lead', text: pick(site().settings, 'address') || '' }),
      ),
    ),
    el('section', { class: 'section section--tight' },
      el('div', { class: 'wrap' },
        el('div', { class: 'split' },
          el('div', { class: 'panel' }, el('h3', { text: t('contact_title'), style: 'margin-bottom:18px' }), form),
          el('div', {},
            el('div', { class: 'panel', style: 'margin-bottom:18px' }, contactRows()),
            el('div', { class: 'map-embed' }, mapEmbed()),
          ),
        ),
      ),
    ),
  ];
}

/* ------------------------------------------------------------ review form */
function reviewForm() {
  const form = el('form', { class: 'form-grid form-grid--2', style: 'margin-top:28px;max-width:640px', novalidate: true });
  const nameField = field(t('review_name'), el('input', { class: 'input', name: 'name', required: true }));
  const ratingField = field(t('label_rating'), el('select', { class: 'select', name: 'rating' },
    [5, 4, 3, 2, 1].map((n) => el('option', { value: String(n), text: '★'.repeat(n) })),
  ));
  const bodyField = field(t('review_body'), el('textarea', { class: 'textarea', name: 'body', rows: '3', required: true }), 'span-2');
  const status = el('div', { class: 'field__error span-2', role: 'status' });
  form.append(nameField.node, ratingField.node, bodyField.node,
    el('div', { class: 'span-2' }, el('button', { class: 'btn', type: 'submit', text: t('add_review') }), status));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);
    const button = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    try {
      await api('/reviews', { method: 'POST', body: JSON.stringify(data) });
      form.reset();
      status.style.color = 'var(--ok)';
      status.textContent = t('review_sent');
    } catch (err) {
      status.style.color = 'var(--bad)';
      status.textContent = t('error_generic');
    }
    button.disabled = false;
  });
  return form;
}

/* ------------------------------------------------------------ form utils */
function field(label, control, extraClass = '') {
  const error = el('div', { class: 'field__error' });
  const wrap = el('div', { class: `field ${extraClass}`, dataset: { field: control.getAttribute('name') } },
    el('label', { for: control.id || (control.id = `f_${Math.random().toString(36).slice(2, 7)}`), text: label }),
    control, error);
  return { node: wrap, control, error };
}

function clearErrors(form) {
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('has-error'));
  form.querySelectorAll('.field__error').forEach((e) => (e.textContent = ''));
}

function showErrors(form, fields) {
  for (const [name, code] of Object.entries(fields)) {
    const wrap = form.querySelector(`[data-field="${name}"]`);
    if (!wrap) continue;
    wrap.classList.add('has-error');
    const err = wrap.querySelector('.field__error');
    if (err) err.textContent = errorText(code);
  }
}

function errorText(code) {
  const map = {
    name_required: isAr() ? 'اكتب الاسم' : 'Enter your name',
    phone_invalid: isAr() ? 'رقم الموبايل مش صحيح' : 'Phone number looks wrong',
    email_invalid: isAr() ? 'الإيميل مش صحيح' : 'Email looks wrong',
    contact_required: isAr() ? 'سيب إيميل أو رقم موبايل' : 'Leave an email or a phone number',
    message_required: isAr() ? 'اكتب الرسالة' : 'Write a message',
    rating_invalid: isAr() ? 'اختار تقييم' : 'Pick a rating',
  };
  return map[code] || (isAr() ? 'قيمة غير صحيحة' : 'Invalid value');
}

function toast(message, kind = 'ok') {
  let host = document.querySelector('.toast-host');
  if (!host) {
    host = el('div', { class: 'toast-host' });
    document.body.append(host);
  }
  const node = el('div', { class: `toast ${kind === 'bad' ? 'toast--bad' : ''}`, text: message });
  host.append(node);
  setTimeout(() => node.remove(), 4200);
}

/* ---------------------------------------------------------------- router */
const ROUTES = {
  '/': { view: viewHome, title: 'nav_home' },
  '/classes': { view: viewClasses, title: 'nav_classes' },
  '/trainers': { view: viewTrainers, title: 'nav_trainers' },
  '/pricing': { view: viewPricing, title: 'nav_pricing' },
  '/schedule': { view: viewSchedule, title: 'nav_schedule' },
  '/book': { view: viewBook, title: 'cta_book' },
  '/contact': { view: viewContact, title: 'nav_contact' },
};

let revealObserver = null;
function observeReveals() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  }
  document.querySelectorAll('.reveal:not(.is-in)').forEach((node) => revealObserver.observe(node));
}

function render() {
  const path = state.route;
  const route = ROUTES[path] || ROUTES['/'];
  document.body.replaceChildren();
  document.body.classList.remove('no-scroll');

  if (site().settings.demoMode) {
    document.body.append(el('div', { class: 'demo-ribbon' },
      el('span', { text: `${t('demo_note')} · ` }),
      el('a', { href: '/admin', text: t('nav_admin') })));
  }
  document.body.append(renderHeader());

  const main = el('main', { id: 'view' });
  route.view().forEach((node) => main.append(node));
  document.body.append(main);
  document.body.append(renderFooter());

  document.title = `${pick(site().settings, 'gymName') || 'FORGE'} — ${t(route.title)}`;
  observeReveals();
  onScroll();
}

function onScroll() {
  const header = document.querySelector('.site-header');
  if (header) header.classList.toggle('is-stuck', window.scrollY > 12);
}

function navigate(href) {
  history.pushState({}, '', href);
  state.route = location.pathname.replace(/\/+$/, '') || '/';
  state.filter = 'all';
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="/"]');
  if (!link || event.metaKey || event.ctrlKey || link.target) return;
  if (link.getAttribute('href').startsWith('/admin')) return;
  event.preventDefault();
  navigate(link.getAttribute('href'));
});
window.addEventListener('popstate', () => {
  state.route = location.pathname.replace(/\/+$/, '') || '/';
  render();
});
window.addEventListener('scroll', onScroll, { passive: true });

/* ------------------------------------------------------------------- boot */
async function boot() {
  state.lang = localStorage.getItem('fg_lang') || 'ar';
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  state.route = location.pathname.replace(/\/+$/, '') || '/';

  try {
    state.site = await api('/site');
  } catch {
    state.site = { settings: {}, classes: [], trainers: [], plans: [], sessions: [], reviews: [] };
    toast(t('error_generic'), 'bad');
  }
  if (!localStorage.getItem('fg_lang') && state.site.settings.defaultLocale) {
    state.lang = state.site.settings.defaultLocale === 'en' ? 'en' : 'ar';
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  }
  render();
}

boot();
