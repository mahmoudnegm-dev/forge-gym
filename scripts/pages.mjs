// Generates the HTML shells for every public route. One template, per-page
// metadata. Run after changing titles or the shell: node scripts/pages.mjs
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const PUBLIC = join(ROOT, 'public');

const PAGES = [
  ['', 'FORGE — جيم قوة ولياقة', 'FORGE — Strength & conditioning gym',
    'جيم قوة ولياقة: برامج تدريب، أجهزة كاملة، مدربين متخصصين، وعضويات واضحة. احجز حصة تجريبية.',
    'Strength and conditioning gym: training programmes, a full floor, specialist coaches and clear memberships. Book a trial.'],
  ['programs', 'برامج التدريب — FORGE', 'Training programmes — FORGE',
    'سبعة برامج تدريب بمدة ومستوى وعدد أيام واضح: قوة، أوزان أولمبي، كارديو، وظيفي، شخصي، مبتدئين، لياقة.',
    'Seven training programmes with clear length, level and weekly load: strength, weightlifting, cardio, functional, personal, beginners, conditioning.'],
  ['equipment', 'الأجهزة والقاعة — FORGE', 'Equipment & floor — FORGE',
    'كل جهاز في القاعة: مشايات، دراجات، دمبل، بار، كابل، سكوات راك، بنش، كيتل بيل وريج وظيفي.',
    'Everything on the floor: treadmills, bikes, dumbbells, barbells, cable stations, squat racks, benches, kettlebells and a functional rig.'],
  ['trainers', 'المدربين — FORGE', 'Coaches — FORGE',
    'مدربين متخصصين في القوة والكارديو والوظيفي والحركة، ببروفايل وتخصص لكل مدرب.',
    'Coaches specialised in strength, cardio, functional work and mobility, with a profile and focus for each.'],
  ['memberships', 'العضويات والأسعار — FORGE', 'Memberships & pricing — FORGE',
    'عضويات شهرية وربع سنوية ونصف سنوية وسنوية بأسعار واضحة ومزايا مفصلة.',
    'Monthly, quarterly, half-year and annual memberships with clear prices and itemised benefits.'],
  ['videos', 'مكتبة الفيديو — FORGE', 'Video library — FORGE',
    'مقاطع تدريب قصيرة من القاعة: تقنية، إحماء، ودوائر لياقة.',
    'Short training clips from the floor: technique, warm-ups and conditioning circuits.'],
  ['schedule', 'جدول الأسبوع — FORGE', 'Weekly schedule — FORGE',
    'جدول الحصص الأسبوعي بالمواعيد والمدرب والسعة.',
    'The weekly class schedule with times, coaches and capacity.'],
  ['classes', 'الحصص الجماعية — FORGE', 'Group classes — FORGE',
    'حصص جماعية صغيرة بتركيز واضح: قوة، لياقة، ملاكمة وحركة.',
    'Small group classes with a clear focus: strength, conditioning, boxing and mobility.'],
  ['book', 'احجز حصتك — FORGE', 'Book your session — FORGE',
    'احجز حصة تجريبية أو حصة جماعية. الفريق بيتواصل معاك لتأكيد الميعاد.',
    'Book a trial or a group class. The team calls you back to confirm the slot.'],
  ['contact', 'تواصل معانا — FORGE', 'Contact — FORGE',
    'تواصل مع فريق الجيم: عضويات، جدول، حصص فردية.',
    'Reach the gym team about memberships, the schedule or 1:1 coaching.'],
  ['login', 'تسجيل الدخول — FORGE', 'Sign in — FORGE',
    'ادخل على حسابك لمتابعة العضوية والبرنامج والحجوزات.',
    'Sign in to follow your membership, programme and bookings.'],
  ['register', 'حساب جديد — FORGE', 'Create account — FORGE',
    'اعمل حساب في دقيقة: اختار برنامج وعضوية وتابع كل حاجة من مكان واحد.',
    'Create an account in a minute: choose a programme and membership, track everything in one place.'],
  ['account', 'حسابي — FORGE', 'My account — FORGE',
    'حالة العضوية، البرنامج التدريبي، والبروفايل والحجوزات.',
    'Membership status, training programme, profile and bookings.'],
];

const shell = ({ title, desc, path }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <meta name="description" content="${desc}" />
  <meta name="theme-color" content="#08090a" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="/assets/img/hero.webp" />
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
  <link rel="preload" href="/assets/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/assets/fonts/bebas-neue-400-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/assets/img/hero.webp" as="image" />
  <link rel="stylesheet" href="/assets/css/app.css?v=__V__" />
</head>
<body>
  <a class="skip" href="#main">تخطي إلى المحتوى</a>
  <div id="app"></div>
  <noscript>
    <div style="padding:40px;font-family:system-ui;color:#f3f0ea;background:#08090a">
      <h1>FORGE GYM</h1>
      <p>This site needs JavaScript for the programme, schedule and account pages. Enable it and reload.</p>
    </div>
  </noscript>
  <script src="/assets/vendor/gsap.min.js" defer></script>
  <script src="/assets/vendor/ScrollTrigger.min.js" defer></script>
  <script src="/assets/vendor/lenis.min.js" defer></script>
  <script src="/assets/js/app.js?v=__V__" defer></script>
</body>
</html>
`;

let count = 0;
for (const [dir, titleAr, titleEn, descAr, descEn] of PAGES) {
  const target = dir ? join(PUBLIC, dir) : PUBLIC;
  await mkdir(target, { recursive: true });
  await writeFile(join(target, 'index.html'), shell({ title: titleAr, desc: descAr, path: dir }));
  count += 1;
}
console.log(`${count} pages written`);
