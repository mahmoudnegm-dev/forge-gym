/* FORGE GYM — dashboard
   Cookie-session admin SPA: overview, classes, trainers, plans, schedule,
   bookings, messages, reviews, settings. Talks to /api/admin/*. */

const A = {
  user: null,
  data: null,
  tab: 'overview',
  lang: localStorage.getItem('fg_lang') || 'ar',
  csrf: '1',
};

const isArA = () => A.lang === 'ar';

const TXT = {
  ar: {
    signin: 'دخول لوحة التحكم',
    email: 'الإيميل',
    password: 'الباسورد',
    login: 'دخول',
    logout: 'خروج',
    bad_login: 'الإيميل أو الباسورد غلط',
    overview: 'نظرة عامة',
    classes: 'الحصص',
    programs: 'البرامج',
    equipment: 'الأجهزة',
    videos: 'الفيديوهات',
    members: 'الأعضاء',
    memberships: 'العضويات',
    category_ar: 'التصنيف',
    category_en: 'Category (EN)',
    created: 'تاريخ التسجيل',
    days: 'أيام/أسبوع',
    weeks: 'أسابيع',
    goal: 'الهدف',
    level_ar: 'المستوى',
    level_en: 'Level (EN)',
    poster: 'صورة الفيديو',
    tag_ar: 'الوسم',
    units: 'عدد الوحدات',
    video_src: 'ملف الفيديو',
    facebook: 'فيسبوك',
    status: 'الحالة',
    activate: 'تفعيل',
    expire: 'إنهاء',
    member: 'العضو',
    plan: 'الباقة',
    months: 'الشهور',
    ends: 'ينتهي',
    trainers: 'المدربين',
    plans: 'العضويات',
    schedule: 'الجدول',
    bookings: 'الحجوزات',
    messages: 'الرسائل',
    reviews: 'التقييمات',
    settings: 'الإعدادات',
    view_site: 'افتح الموقع',
    new: 'جديد',
    total: 'إجمالي',
    add: 'إضافة',
    edit: 'تعديل',
    del: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    confirm_del: 'متأكد إنك عايز تحذف؟',
    saved: 'اتحفظ',
    deleted: 'اتحذف',
    empty: 'مفيش بيانات هنا لسه.',
    name_ar: 'الاسم (عربي)',
    name_en: 'الاسم (إنجليزي)',
    title_ar: 'العنوان (عربي)',
    title_en: 'العنوان (إنجليزي)',
    desc_ar: 'الوصف (عربي)',
    desc_en: 'الوصف (إنجليزي)',
    category: 'النوع',
    duration: 'المدة (دقيقة)',
    intensity: 'الشدة (1-5)',
    image: 'مسار الصورة',
    active: 'مفعّل',
    sort: 'الترتيب',
    role_ar: 'الدور (عربي)',
    role_en: 'الدور (إنجليزي)',
    bio_ar: 'نبذة (عربي)',
    bio_en: 'نبذة (إنجليزي)',
    photo: 'مسار الصورة',
    tags: 'وسوم (كل واحد في سطر)',
    instagram: 'إنستجرام',
    price: 'السعر',
    period_ar: 'المدة (عربي)',
    period_en: 'المدة (إنجليزي)',
    features_ar: 'المميزات (كل واحدة في سطر)',
    features_en: 'المميزات إنجليزي',
    featured: 'مميز',
    class: 'الحصة',
    trainer: 'المدرب',
    day: 'اليوم',
    start: 'من',
    end: 'إلى',
    capacity: 'الأماكن',
    status: 'الحالة',
    customer: 'العميل',
    phone: 'الموبايل',
    date: 'التاريخ',
    notes: 'ملاحظات',
    subject: 'الموضوع',
    message: 'الرسالة',
    rating: 'التقييم',
    approve: 'موافقة',
    hide: 'إخفاء',
    mark_read: 'مقروءة',
    gym_name_ar: 'اسم الجيم (عربي)',
    gym_name_en: 'اسم الجيم (إنجليزي)',
    tagline_ar: 'الشعار (عربي)',
    tagline_en: 'الشعار (إنجليزي)',
    about_ar: 'نبذة (عربي)',
    about_en: 'نبذة (إنجليزي)',
    address_ar: 'العنوان (عربي)',
    address_en: 'العنوان (إنجليزي)',
    hours_ar: 'المواعيد (عربي)',
    hours_en: 'المواعيد (إنجليزي)',
    email_f: 'الإيميل',
    whatsapp: 'واتساب',
    map_query: 'بحث الخريطة (عنوان أو مكان)',
    currency: 'العملة',
    default_locale: 'اللغة الافتراضية',
    demo_mode: 'شريط الديمو ظاهر',
    hero_image: 'صورة الهيرو',
    status_new: 'جديد',
    status_confirmed: 'مؤكد',
    status_cancelled: 'ملغي',
    status_done: 'تم',
    status_read: 'مقروءة',
    status_replied: 'تم الرد',
    status_archived: 'مؤرشف',
    status_pending: 'بانتظار المراجعة',
    status_approved: 'منشور',
    status_hidden: 'مخفي',
    none: '—',
    loading: 'جاري التحميل…',
    error: 'حصلت مشكلة، جرب تاني.',
    no_access: 'الجلسة انتهت، سجل دخول تاني.',
  },
  en: {
    signin: 'Dashboard sign-in',
    email: 'Email',
    password: 'Password',
    login: 'Sign in',
    logout: 'Sign out',
    bad_login: 'Wrong email or password',
    overview: 'Overview',
    classes: 'Classes',
    programs: 'Programmes',
    equipment: 'Equipment',
    videos: 'Videos',
    members: 'Members',
    memberships: 'Memberships',
    category_ar: 'Category (AR)',
    category_en: 'Category',
    created: 'Joined',
    days: 'Days/week',
    weeks: 'Weeks',
    goal: 'Goal',
    level_ar: 'Level (AR)',
    level_en: 'Level',
    poster: 'Poster',
    tag_ar: 'Tag (AR)',
    units: 'Units',
    video_src: 'Video file',
    facebook: 'Facebook',
    status: 'Status',
    activate: 'Activate',
    expire: 'End',
    member: 'Member',
    plan: 'Plan',
    months: 'Months',
    ends: 'Ends',
    trainers: 'Trainers',
    plans: 'Memberships',
    schedule: 'Schedule',
    bookings: 'Bookings',
    messages: 'Messages',
    reviews: 'Reviews',
    settings: 'Settings',
    view_site: 'Open site',
    new: 'New',
    total: 'Total',
    add: 'Add',
    edit: 'Edit',
    del: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    confirm_del: 'Delete this for good?',
    saved: 'Saved',
    deleted: 'Deleted',
    empty: 'Nothing here yet.',
    name_ar: 'Name (Arabic)',
    name_en: 'Name (English)',
    title_ar: 'Title (Arabic)',
    title_en: 'Title (English)',
    desc_ar: 'Description (Arabic)',
    desc_en: 'Description (English)',
    category: 'Category',
    duration: 'Duration (min)',
    intensity: 'Intensity (1-5)',
    image: 'Image path',
    active: 'Active',
    sort: 'Order',
    role_ar: 'Role (Arabic)',
    role_en: 'Role (English)',
    bio_ar: 'Bio (Arabic)',
    bio_en: 'Bio (English)',
    photo: 'Photo path',
    tags: 'Tags (one per line)',
    instagram: 'Instagram',
    price: 'Price',
    period_ar: 'Period (Arabic)',
    period_en: 'Period (English)',
    features_ar: 'Features (one per line)',
    features_en: 'Features (English)',
    featured: 'Featured',
    class: 'Class',
    trainer: 'Trainer',
    day: 'Day',
    start: 'From',
    end: 'To',
    capacity: 'Capacity',
    status: 'Status',
    customer: 'Customer',
    phone: 'Phone',
    date: 'Date',
    notes: 'Notes',
    subject: 'Subject',
    message: 'Message',
    rating: 'Rating',
    approve: 'Approve',
    hide: 'Hide',
    mark_read: 'Mark read',
    gym_name_ar: 'Gym name (Arabic)',
    gym_name_en: 'Gym name (English)',
    tagline_ar: 'Tagline (Arabic)',
    tagline_en: 'Tagline (English)',
    about_ar: 'About (Arabic)',
    about_en: 'About (English)',
    address_ar: 'Address (Arabic)',
    address_en: 'Address (English)',
    hours_ar: 'Hours (Arabic)',
    hours_en: 'Hours (English)',
    email_f: 'Email',
    whatsapp: 'WhatsApp',
    map_query: 'Map search (address or place)',
    currency: 'Currency',
    default_locale: 'Default language',
    demo_mode: 'Show demo ribbon',
    hero_image: 'Hero image',
    status_new: 'New',
    status_confirmed: 'Confirmed',
    status_cancelled: 'Cancelled',
    status_done: 'Done',
    status_read: 'Read',
    status_replied: 'Replied',
    status_archived: 'Archived',
    status_pending: 'Pending',
    status_approved: 'Published',
    status_hidden: 'Hidden',
    none: '—',
    loading: 'Loading…',
    error: 'Something went wrong, try again.',
    no_access: 'Session ended. Sign in again.',
  },
};

const a = (key) => (TXT[A.lang] && TXT[A.lang][key]) || TXT.en[key] || key;

const h = (tag, props = {}, ...children) => {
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

const arText = (row, base) => (isArA() ? row[`${base}_ar`] || row[`${base}_en`] || '' : row[`${base}_en`] || row[`${base}_ar`] || '');

async function adminApi(path, options = {}) {
  const res = await fetch(`/api/admin${path}`, {
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json', 'x-fg-csrf': A.csrf, ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    A.user = null;
    paintLogin();
    throw new Error('unauthorized');
  }
  if (!res.ok) throw Object.assign(new Error(data.error || 'failed'), { data });
  return data;
}

/* ------------------------------------------------------------------ login */
function paintLogin() {
  document.body.replaceChildren(
    h('div', { class: 'admin-auth' },
      h('form', { class: 'admin-auth__card', onsubmit: handleLogin },
        h('div', { class: 'brand', style: 'margin-bottom:6px' }, h('span', { class: 'brand__name', text: 'FORGE' })),
        h('h1', { style: 'font-size:26px;margin-bottom:6px', text: a('signin') }),
        h('p', { class: 'muted small', style: 'margin-bottom:22px', text: 'FORGE GYM dashboard' }),
        h('div', { class: 'field' },
          h('label', { for: 'email', text: a('email') }),
          h('input', { class: 'input', id: 'email', name: 'email', type: 'email', required: true, autocomplete: 'username' })),
        h('div', { class: 'field', style: 'margin-top:14px' },
          h('label', { for: 'password', text: a('password') }),
          h('input', { class: 'input', id: 'password', name: 'password', type: 'password', required: true, autocomplete: 'current-password' })),
        h('div', { class: 'field__error', id: 'login-error', style: 'margin-top:10px' }),
        h('button', { class: 'btn btn--block', type: 'submit', style: 'margin-top:12px', text: a('login') }),
        h('a', { href: '/', class: 'link-arrow', style: 'margin-top:18px;justify-content:center;display:flex', text: a('view_site') }),
      ),
    ),
  );
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const error = form.querySelector('#login-error');
  button.disabled = true;
  error.textContent = '';
  try {
    const data = await adminApi('/login', {
      method: 'POST',
      body: JSON.stringify({ email: form.email.value, password: form.password.value }),
    });
    A.user = data.user;
    await loadAll();
  } catch (err) {
    error.textContent = err.message === 'invalid_credentials' ? a('bad_login') : a('error');
  }
  button.disabled = false;
}

/* ------------------------------------------------------------------- data */
async function loadAll() {
  A.data = await adminApi('/all');
  paintApp();
}

/* ------------------------------------------------------------------ shell */
const TABS = [
  ['overview', 'overview'],
  ['classes', 'classes'],
  ['trainers', 'trainers'],
  ['plans', 'plans'],
  ['programs', 'programs'],
  ['equipment', 'equipment'],
  ['videos', 'videos'],
  ['schedule', 'schedule'],
  ['members', 'members'],
  ['memberships', 'memberships'],
  ['bookings', 'bookings'],
  ['messages', 'messages'],
  ['reviews', 'reviews'],
  ['settings', 'settings'],
];

function paintApp() {
  const badges = {
    bookings: A.data.stats.bookingsNew,
    messages: A.data.stats.messagesNew,
    reviews: A.data.stats.reviewsPending,
  };
  document.body.replaceChildren(
    h('div', { class: 'admin' },
      h('aside', { class: 'admin__side' },
        h('a', { class: 'brand', href: '/', style: 'padding:8px 10px 18px' },
          h('span', { class: 'brand__name', text: 'FORGE' }),
          h('span', { class: 'small muted', style: 'margin-inline-start:auto', text: 'admin' })),
        h('nav', { class: 'admin__nav' },
          TABS.map(([key, label]) => h('button', {
            type: 'button',
            class: `admin__tab ${A.tab === key ? 'is-active' : ''}`,
            onclick: () => { A.tab = key; paintApp(); },
          },
            h('span', { text: a(label) }),
            badges[key] ? h('span', { class: 'pill', text: String(badges[key]) }) : null,
          )),
        ),
        h('div', { class: 'admin__side-foot' },
          h('a', { class: 'btn btn--ghost btn--sm btn--block', href: '/', target: '_blank', text: a('view_site') }),
          h('button', { class: 'btn btn--ghost btn--sm btn--block', type: 'button', style: 'margin-top:8px', onclick: logout, text: a('logout') }),
        ),
      ),
      h('main', { class: 'admin__main' },
        h('header', { class: 'admin__top' },
          h('div', {},
            h('h1', { style: 'font-size:22px', text: a(A.tab) }),
            h('span', { class: 'muted small', text: A.user ? A.user.email : '' })),
          h('div', { class: 'lang-toggle' },
            h('button', { type: 'button', 'aria-pressed': A.lang === 'ar', text: 'AR', onclick: () => setAdminLang('ar') }),
            h('button', { type: 'button', 'aria-pressed': A.lang === 'en', text: 'EN', onclick: () => setAdminLang('en') })),
        ),
        h('div', { class: 'admin__body' }, renderTab()),
      ),
    ),
  );
}

function setAdminLang(lang) {
  A.lang = lang;
  localStorage.setItem('fg_lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  paintApp();
}

async function logout() {
  await adminApi('/logout', { method: 'POST' });
  A.user = null;
  paintLogin();
}

function renderTab() {
  switch (A.tab) {
    case 'overview': return overviewTab();
    case 'classes': return listTab('classes', classForm, ['title', 'category', 'duration'], (row) => [
      arText(row, 'title'), arText(row, 'category') || row.category, `${row.duration || 60}′`, row.active ? '✓' : '—',
    ]);
    case 'trainers': return listTab('trainers', trainerForm, ['name', 'role'], (row) => [
      arText(row, 'name'), arText(row, 'role'), (row.tags || []).join(', '), row.active ? '✓' : '—',
    ]);
    case 'plans': return listTab('plans', planForm, ['name', 'price'], (row) => [
      arText(row, 'name'), `${row.price} ${A.data.settings.currency || ''}`, arText(row, 'period'), row.featured ? '★' : '—',
    ]);
    case 'schedule': return listTab('sessions', sessionForm, ['day', 'start', 'end'], (row) => [
      dayName(row.day), `${row.start}–${row.end}`, className(row.classId), row.capacity, row.active ? '✓' : '—',
    ]);
    case 'programs': return listTab('programs', programForm, ['title_ar', 'level_ar', 'days'], (row) => [
      arText(row, 'title'), arText(row, 'level'), `${row.days}/${row.weeks}`, `${row.minutes}′`, row.active ? '✓' : '—',
    ]);
    case 'equipment': return listTab('equipment', equipmentForm, ['name_ar', 'category_ar', 'units'], (row) => [
      arText(row, 'name'), arText(row, 'category'), row.units, row.active ? '✓' : '—',
    ]);
    case 'videos': return listTab('videos', videoForm, ['title_ar', 'tag_ar', 'src'], (row) => [
      arText(row, 'title'), arText(row, 'tag'), row.src || '—', row.active ? '✓' : '—',
    ]);
    case 'members': return listTab('members', memberForm, ['name_ar', 'email', 'phone'], (row) => [
      row.name, row.email, row.phone || '—', (row.createdAt || '').slice(0, 10),
    ]);
    case 'memberships': return membershipsTab();
    case 'bookings': return bookingsTab();
    case 'messages': return messagesTab();
    case 'reviews': return reviewsTab();
    case 'settings': return settingsTab();
    default: return overviewTab();
  }
}

const dayName = (d) => ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][Number(d) || 0];
const dayNameEn = (d) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][Number(d) || 0];
const dayLabel = (d) => (isArA() ? dayName(d) : dayNameEn(d));
const className = (id) => {
  const row = A.data.classes.find((c) => c.id === id);
  return row ? arText(row, 'title') : '—';
};
const trainerName = (id) => {
  const row = A.data.trainers.find((c) => c.id === id);
  return row ? arText(row, 'name') : '—';
};
const fmtDate = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(isArA() ? 'ar-EG' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return iso;
  }
};

/* -------------------------------------------------------------- overview */
function overviewTab() {
  const s = A.data.stats;
  const cards = [
    ['classes', s.classes], ['trainers', s.trainers], ['plans', s.plans], ['schedule', s.sessions],
  ];
  return h('div', {},
    h('div', { class: 'admin__stats' },
      cards.map(([label, value]) => h('div', { class: 'stat' },
        h('span', { class: 'muted small', text: a(label) }),
        h('b', { text: String(value) }))),
      h('div', { class: 'stat' },
        h('span', { class: 'muted small', text: a('bookings') }),
        h('b', { text: String(s.bookingsNew) }),
        h('span', { class: 'small muted', text: `/ ${s.bookingsTotal}` })),
      h('div', { class: 'stat' },
        h('span', { class: 'muted small', text: a('messages') }),
        h('b', { text: String(s.messagesNew) })),
      h('div', { class: 'stat' },
        h('span', { class: 'muted small', text: a('reviews') }),
        h('b', { text: String(s.reviewsPending) })),
    ),
    h('div', { class: 'admin__split' },
      h('section', { class: 'panel' },
        h('h3', { style: 'margin-bottom:14px', text: a('bookings') }),
        A.data.bookings.length
          ? h('div', { class: 'admin__list' }, A.data.bookings.slice(0, 6).map((b) => h('div', { class: 'admin__row' },
              h('div', {}, h('b', { text: b.name }), h('span', { class: 'small muted', text: `${b.phone} · ${className(b.classId)}` })),
              h('span', { class: `badge badge--${b.status}`, text: a(`status_${b.status}`) }))))
          : h('p', { class: 'muted small', text: a('empty') }),
      ),
      h('section', { class: 'panel' },
        h('h3', { style: 'margin-bottom:14px', text: a('messages') }),
        A.data.messages.length
          ? h('div', { class: 'admin__list' }, A.data.messages.slice(0, 6).map((m) => h('div', { class: 'admin__row' },
              h('div', {}, h('b', { text: m.name }), h('span', { class: 'small muted', text: (m.body || '').slice(0, 60) })),
              h('span', { class: `badge badge--${m.status}`, text: a(`status_${m.status}`) }))))
          : h('p', { class: 'muted small', text: a('empty') }),
      ),
    ),
  );
}

/* ------------------------------------------------------------- list tabs */
const COLS = {
  classes: () => [a('title_en'), a('category'), a('duration'), a('active')],
  programs: () => [a('title_ar'), a('level_ar'), a('days'), a('weeks'), a('active')],
  equipment: () => [a('name_ar'), a('category_ar'), a('units'), a('active')],
  videos: () => [a('title_ar'), a('tag_ar'), a('duration'), a('active')],
  members: () => [a('name_ar'), a('email'), a('phone'), a('created')],
  memberships: () => [a('member'), a('plan'), a('status'), a('ends')],
  trainers: () => [a('name_en'), a('role_en'), a('tags'), a('active')],
  plans: () => [a('name_en'), a('price'), a('period_en'), a('featured')],
  sessions: () => [a('day'), `${a('start')}–${a('end')}`, a('class'), a('capacity'), a('active')],
};

function listTab(collection, formFn, fields, rowFn) {
  const rows = A.data[collection] || [];
  const headers = collection === 'sessions'
    ? [a('day'), `${a('start')}–${a('end')}`, a('class'), a('capacity'), a('active')]
    : COLS[collection]();

  return h('div', {},
    h('div', { class: 'admin__toolbar' },
      h('span', { class: 'muted small', text: `${rows.length}` }),
      h('button', { class: 'btn btn--sm', type: 'button', text: `+ ${a('add')}`, onclick: () => openForm(collection, formFn, null) }),
    ),
    rows.length
      ? h('div', { class: 'table-wrap' },
          h('table', { class: 'table' },
            h('thead', {}, h('tr', {}, headers.map((label) => h('th', { text: label })), h('th', { text: '' }))),
            h('tbody', {}, rows.map((row) => h('tr', {},
              rowFn(row).map((cell) => h('td', { text: String(cell ?? '—') })),
              h('td', { class: 'table__actions' },
                h('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: a('edit'), onclick: () => openForm(collection, formFn, row) }),
                h('button', { class: 'btn btn--danger btn--sm', type: 'button', text: a('del'), onclick: () => removeRow(collection, row.id) }),
              ),
            ))),
          ),
        )
      : h('div', { class: 'empty' }, h('b', { text: a('empty') })),
  );
}

async function removeRow(collection, id) {
  if (!confirm(a('confirm_del'))) return;
  try {
    await adminApi(`/${collection}/${id}`, { method: 'DELETE' });
    await loadAll();
    toast(a('deleted'));
  } catch {
    toast(a('error'), 'bad');
  }
}

function programForm(row = {}) {
  return formShell('programs', [
    inputField(a('title_ar'), 'title_ar', row.title_ar),
    inputField(a('title_en'), 'title_en', row.title_en),
    inputField(a('level_ar'), 'level_ar', row.level_ar),
    inputField(a('level_en'), 'level_en', row.level_en),
    inputField(a('tag_ar'), 'tag_ar', row.tag_ar),
    textareaField(a('desc_ar'), 'summary_ar', row.summary_ar),
    textareaField(a('desc_en'), 'summary_en', row.summary_en),
    inputField(a('days'), 'days', row.days ?? 3, 'number', { min: '1', max: '7' }),
    inputField(a('weeks'), 'weeks', row.weeks ?? 8, 'number', { min: '1', max: '52' }),
    inputField(a('duration'), 'minutes', row.minutes ?? 45, 'number', { min: '10', max: '180' }),
    inputField(a('image'), 'image', row.image || 'img/program-strength.webp'),
    inputField(a('sort'), 'sort', row.sort ?? 0, 'number'),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function equipmentForm(row = {}) {
  return formShell('equipment', [
    inputField(a('name_ar'), 'name_ar', row.name_ar),
    inputField(a('name_en'), 'name_en', row.name_en),
    inputField(a('category_ar'), 'category_ar', row.category_ar),
    inputField(a('category_en'), 'category_en', row.category_en),
    inputField(a('units'), 'units', row.units ?? 1, 'number', { min: '0', max: '999' }),
    textareaField(a('desc_ar'), 'desc_ar', row.desc_ar),
    textareaField(a('desc_en'), 'desc_en', row.desc_en),
    inputField(a('image'), 'image', row.image || 'img/functional.webp'),
    inputField(a('sort'), 'sort', row.sort ?? 0, 'number'),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function videoForm(row = {}) {
  return formShell('videos', [
    inputField(a('title_ar'), 'title_ar', row.title_ar),
    inputField(a('title_en'), 'title_en', row.title_en),
    inputField(a('tag_ar'), 'tag_ar', row.tag_ar),
    textareaField(a('desc_ar'), 'desc_ar', row.desc_ar),
    inputField(a('duration'), 'duration', row.duration ?? 60, 'number', { min: '0', max: '7200' }),
    inputField(a('poster'), 'poster', row.poster || 'img/video-squat.webp'),
    inputField(a('video_src'), 'src', row.src || ''),
    inputField(a('sort'), 'sort', row.sort ?? 0, 'number'),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function memberForm(row = {}) {
  return formShell('members', [
    inputField(a('name_ar'), 'name', row.name),
    inputField(a('email'), 'email', row.email),
    inputField(a('phone'), 'phone', row.phone),
    inputField(a('goal'), 'goal', row.goal || ''),
    textareaField(a('notes'), 'note', row.note || ''),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function membershipsTab() {
  const rows = A.data.memberships || [];
  const setStatus = async (id, status) => {
    try {
      await adminApi(`/memberships/${id}`, { method: 'PATCH', body: { status } });
      await loadAll();
      toast(a('saved'));
    } catch {
      toast(a('error'), 'bad');
    }
  };
  return h('div', {},
    h('div', { class: 'admin__toolbar' },
      h('span', { class: 'muted small', text: `${rows.length}` }),
    ),
    rows.length
      ? h('div', { class: 'table-wrap' },
          h('table', { class: 'table' },
            h('thead', {}, h('tr', {},
              h('th', { text: a('member') }), h('th', { text: a('plan') }), h('th', { text: a('status') }),
              h('th', { text: a('months') }), h('th', { text: a('ends') }), h('th', { text: '' }))),
            h('tbody', {}, rows.map((row) => h('tr', {},
              h('td', { text: `${row.memberName || '—'} · ${row.memberPhone || ''}` }),
              h('td', { text: row.planName_ar || row.planName_en || '—' }),
              h('td', {}, h('span', { class: `pill ${row.status === 'active' ? 'pill--ok' : ''}`, text: row.status })),
              h('td', { text: String(row.months ?? '—') }),
              h('td', { text: row.endsAt ? String(row.endsAt).slice(0, 10) : '—' }),
              h('td', { class: 'table__actions' },
                row.status !== 'active'
                  ? h('button', { class: 'btn btn--sm', type: 'button', text: a('activate'), onclick: () => setStatus(row.id, 'active') })
                  : h('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: a('expire'), onclick: () => setStatus(row.id, 'expired') }),
                h('button', { class: 'btn btn--danger btn--sm', type: 'button', text: a('del'), onclick: () => removeRow('memberships', row.id) }),
              ),
            ))),
          ),
        )
      : h('div', { class: 'empty' }, h('b', { text: a('empty') })),
  );
}

/* ----------------------------------------------------------------- forms */
function modal(title, formNode) {
  const close = () => document.querySelector('.modal')?.remove();
  document.body.append(
    h('div', { class: 'modal', onclick: (e) => { if (e.target.classList.contains('modal')) close(); } },
      h('div', { class: 'modal__card' },
        h('div', { class: 'modal__head' }, h('h3', { text: title }), h('button', { class: 'modal__x', type: 'button', onclick: close, text: '×' })),
        formNode,
      ),
    ),
  );
}

function inputField(label, name, value = '', type = 'text', extra = {}) {
  return h('div', { class: 'field' },
    h('label', { for: `f_${name}`, text: label }),
    h('input', { class: 'input', id: `f_${name}`, name, type, value: value ?? '', ...extra }),
  );
}

function textareaField(label, name, value = '') {
  return h('div', { class: 'field' },
    h('label', { for: `f_${name}`, text: label }),
    h('textarea', { class: 'textarea', id: `f_${name}`, name, rows: '3' }, value ?? ''),
  );
}

function selectField(label, name, options, value) {
  return h('div', { class: 'field' },
    h('label', { for: `f_${name}`, text: label }),
    h('select', { class: 'select', id: `f_${name}`, name },
      options.map(([val, text]) => h('option', { value: val, selected: String(val) === String(value), text }))),
  );
}

function checkboxField(label, name, checked) {
  return h('label', { class: 'switch' },
    h('input', { type: 'checkbox', name, checked: checked ? true : null }),
    h('span', { text: label }),
  );
}

function formShell(collection, fields, row) {
  const form = h('form', { class: 'form-grid form-grid--2', onsubmit: async (event) => {
    event.preventDefault();
    const data = {};
    for (const [key, value] of new FormData(event.currentTarget).entries()) {
      data[key] = value;
    }
    for (const box of event.currentTarget.querySelectorAll('input[type="checkbox"]')) {
      data[box.name] = box.checked;
    }
    try {
      if (row) await adminApi(`/${collection}/${row.id}`, { method: 'PATCH', body: JSON.stringify(data) });
      else await adminApi(`/${collection}`, { method: 'POST', body: JSON.stringify(data) });
      document.querySelector('.modal')?.remove();
      await loadAll();
      toast(a('saved'));
    } catch {
      toast(a('error'), 'bad');
    }
  } },
    fields,
    h('div', { class: 'span-2', style: 'display:flex;gap:10px;justify-content:flex-end' },
      h('button', { class: 'btn btn--ghost', type: 'button', text: a('cancel'), onclick: () => document.querySelector('.modal')?.remove() }),
      h('button', { class: 'btn', type: 'submit', text: a('save') })),
  );
  return form;
}

function openForm(collection, formFn, row) {
  modal(row ? `${a('edit')} — ${a(collection)}` : `${a('add')} — ${a(collection)}`, formFn(row));
}

function classForm(row = {}) {
  return formShell('classes', [
    inputField(a('title_ar'), 'title_ar', row.title_ar),
    inputField(a('title_en'), 'title_en', row.title_en),
    textareaField(a('desc_ar'), 'desc_ar', row.desc_ar),
    textareaField(a('desc_en'), 'desc_en', row.desc_en),
    selectField(a('category'), 'category', [['strength', 'strength'], ['conditioning', 'conditioning'], ['combat', 'combat'], ['mobility', 'mobility'], ['open', 'open']], row.category || 'strength'),
    inputField(a('duration'), 'duration', row.duration ?? 60, 'number', { min: '15', max: '180' }),
    inputField(a('intensity'), 'intensity', row.intensity ?? 3, 'number', { min: '1', max: '5' }),
    inputField(a('image'), 'image', row.image || 'img/weights.jpg'),
    inputField(a('sort'), 'sort', row.sort ?? 0, 'number'),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function trainerForm(row = {}) {
  return formShell('trainers', [
    inputField(a('name_ar'), 'name_ar', row.name_ar),
    inputField(a('name_en'), 'name_en', row.name_en),
    inputField(a('role_ar'), 'role_ar', row.role_ar),
    inputField(a('role_en'), 'role_en', row.role_en),
    textareaField(a('bio_ar'), 'bio_ar', row.bio_ar),
    textareaField(a('bio_en'), 'bio_en', row.bio_en),
    inputField(a('photo'), 'photo', row.photo || ''),
    inputField(a('instagram'), 'instagram', row.instagram || ''),
    textareaField(a('tags'), 'tags', (row.tags || []).join('\n')),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function planForm(row = {}) {
  return formShell('plans', [
    inputField(a('name_ar'), 'name_ar', row.name_ar),
    inputField(a('name_en'), 'name_en', row.name_en),
    inputField(a('price'), 'price', row.price ?? 0, 'number', { min: '0', step: '0.01' }),
    inputField(a('period_ar'), 'period_ar', row.period_ar),
    inputField(a('period_en'), 'period_en', row.period_en),
    textareaField(a('features_ar'), 'features_ar', (row.features_ar || []).join('\n')),
    textareaField(a('features_en'), 'features_en', (row.features_en || []).join('\n')),
    inputField(a('sort'), 'sort', row.sort ?? 0, 'number'),
    checkboxField(a('featured'), 'featured', row.featured),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

function sessionForm(row = {}) {
  return formShell('sessions', [
    selectField(a('class'), 'classId', A.data.classes.map((c) => [c.id, arText(c, 'title')]), row.classId),
    selectField(a('trainer'), 'trainerId', [['', a('none')], ...A.data.trainers.map((t) => [t.id, arText(t, 'name')])], row.trainerId || ''),
    selectField(a('day'), 'day', [0, 1, 2, 3, 4, 5, 6].map((d) => [String(d), dayLabel(d)]), String(row.day ?? 0)),
    inputField(a('start'), 'start', row.start || '07:00', 'time'),
    inputField(a('end'), 'end', row.end || '08:00', 'time'),
    inputField(a('capacity'), 'capacity', row.capacity ?? 12, 'number', { min: '1', max: '200' }),
    checkboxField(a('active'), 'active', row.active !== false),
  ], row);
}

/* --------------------------------------------------------------- bookings */
function statusSelect(collection, row, options) {
  return h('select', {
    class: 'select select--sm',
    onchange: async (event) => {
      try {
        await adminApi(`/${collection}/${row.id}`, { method: 'PATCH', body: JSON.stringify({ status: event.target.value }) });
        await loadAll();
        toast(a('saved'));
      } catch {
        toast(a('error'), 'bad');
      }
    },
  }, options.map((opt) => h('option', { value: opt, selected: row.status === opt, text: a(`status_${opt}`) })));
}

function deleteButton(collection, row) {
  return h('button', {
    class: 'btn btn--danger btn--sm',
    type: 'button',
    text: a('del'),
    onclick: () => removeRow(collection, row.id),
  });
}

function bookingsTab() {
  const rows = A.data.bookings;
  if (!rows.length) return h('div', { class: 'empty' }, h('b', { text: a('empty') }));
  return h('div', { class: 'table-wrap' },
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {},
        h('th', { text: a('customer') }), h('th', { text: a('phone') }), h('th', { text: a('class') }),
        h('th', { text: a('date') }), h('th', { text: a('notes') }), h('th', { text: a('status') }), h('th', { text: '' }))),
      h('tbody', {}, rows.map((row) => h('tr', {},
        h('td', {}, h('b', { text: row.name }), h('div', { class: 'small muted', text: row.email || '' })),
        h('td', { text: row.phone }),
        h('td', { text: className(row.classId) }),
        h('td', { class: 'small', text: fmtDate(row.createdAt) }),
        h('td', { class: 'small', text: row.notes || '—' }),
        h('td', {}, statusSelect('bookings', row, ['new', 'confirmed', 'cancelled', 'done'])),
        h('td', { class: 'table__actions' }, deleteButton('bookings', row)),
      ))),
    ),
  );
}

function messagesTab() {
  const rows = A.data.messages;
  if (!rows.length) return h('div', { class: 'empty' }, h('b', { text: a('empty') }));
  return h('div', { class: 'admin__list admin__list--cards' }, rows.map((row) => h('article', { class: 'panel', style: 'margin-bottom:14px' },
    h('div', { style: 'display:flex;justify-content:space-between;gap:12px;align-items:center' },
      h('div', {}, h('b', { text: row.name }), h('div', { class: 'small muted', text: [row.email, row.phone, fmtDate(row.createdAt)].filter(Boolean).join(' · ') })),
      h('div', { style: 'display:flex;gap:8px;align-items:center' },
        statusSelect('messages', row, ['new', 'read', 'replied', 'archived']),
        deleteButton('messages', row))),
    row.subject ? h('h4', { style: 'margin-top:12px', text: row.subject }) : null,
    h('p', { class: 'muted', style: 'margin-top:8px;white-space:pre-wrap', text: row.body }),
  )));
}

function reviewsTab() {
  const rows = A.data.reviews;
  if (!rows.length) return h('div', { class: 'empty' }, h('b', { text: a('empty') }));
  return h('div', { class: 'admin__list admin__list--cards' }, rows.map((row) => h('article', { class: 'panel', style: 'margin-bottom:14px' },
    h('div', { style: 'display:flex;justify-content:space-between;gap:12px;align-items:center' },
      h('div', {}, h('b', { text: row.name }), h('div', { class: 'small muted', text: `★ ${row.rating} · ${fmtDate(row.createdAt)}` })),
      h('div', { style: 'display:flex;gap:8px;align-items:center' },
        statusSelect('reviews', row, ['pending', 'approved', 'hidden']),
        deleteButton('reviews', row))),
    h('p', { class: 'muted', style: 'margin-top:10px;white-space:pre-wrap', text: row.body }),
  )));
}

/* --------------------------------------------------------------- settings */
function settingsTab() {
  const s = A.data.settings;
  const form = h('form', { class: 'form-grid form-grid--2', onsubmit: async (event) => {
    event.preventDefault();
    const data = {};
    for (const [key, value] of new FormData(event.currentTarget).entries()) data[key] = value;
    data.demoMode = event.currentTarget.demoMode.checked;
    try {
      const res = await adminApi('/settings', { method: 'PATCH', body: JSON.stringify(data) });
      A.data.settings = res.settings;
      toast(a('saved'));
      paintApp();
    } catch {
      toast(a('error'), 'bad');
    }
  } },
    inputField(a('gym_name_ar'), 'gymName_ar', s.gymName_ar),
    inputField(a('gym_name_en'), 'gymName_en', s.gymName_en),
    inputField(a('tagline_ar'), 'tagline_ar', s.tagline_ar),
    inputField(a('tagline_en'), 'tagline_en', s.tagline_en),
    textareaField(a('about_ar'), 'about_ar', s.about_ar),
    textareaField(a('about_en'), 'about_en', s.about_en),
    inputField(a('phone'), 'phone', s.phone),
    inputField(a('whatsapp'), 'whatsapp', s.whatsapp),
    inputField(a('email_f'), 'email', s.email),
    inputField(a('address_ar'), 'address_ar', s.address_ar),
    inputField(a('address_en'), 'address_en', s.address_en),
    inputField(a('hours_ar'), 'hours_ar', s.hours_ar),
    inputField(a('hours_en'), 'hours_en', s.hours_en),
    inputField(a('map_query'), 'mapQuery', s.mapQuery),
    inputField(a('instagram'), 'instagram', s.instagram),
    inputField(a('facebook'), 'facebook', s.facebook),
    inputField(a('currency'), 'currency', s.currency || 'EGP'),
    selectField(a('default_locale'), 'defaultLocale', [['ar', 'العربية'], ['en', 'English']], s.defaultLocale || 'ar'),
    inputField(a('hero_image'), 'heroImage', s.heroImage || 'img/hero.jpg'),
    checkboxField(a('demo_mode'), 'demoMode', s.demoMode),
    h('div', { class: 'span-2', style: 'display:flex;justify-content:flex-end' },
      h('button', { class: 'btn', type: 'submit', text: a('save') })),
  );
  return h('div', { class: 'panel' }, form);
}

function toast(message, kind = 'ok') {
  let host = document.querySelector('.toast-host');
  if (!host) {
    host = h('div', { class: 'toast-host' });
    document.body.append(host);
  }
  const node = h('div', { class: `toast ${kind === 'bad' ? 'toast--bad' : ''}`, text: message });
  host.append(node);
  setTimeout(() => node.remove(), 3500);
}

/* ------------------------------------------------------------------- boot */
async function bootAdmin() {
  document.documentElement.lang = A.lang;
  document.documentElement.dir = A.lang === 'ar' ? 'rtl' : 'ltr';
  try {
    const session = await adminApi('/session');
    A.user = session.user;
    await loadAll();
  } catch {
    paintLogin();
  }
}

bootAdmin();
