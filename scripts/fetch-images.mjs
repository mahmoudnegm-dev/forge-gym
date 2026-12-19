// Download real, licensed photos from Wikimedia Commons and convert them to webp.
// Usage: node scripts/fetch-images.mjs [--out public/assets/img] [--width 1400]
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const UA = 'ForgeGymSiteBuilder/1.0 (gym website; contact mahmoud.mohammed.24117@gmail.com)';
const args = process.argv.slice(2);
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'public/assets/img';
const width = args.includes('--width') ? Number(args[args.indexOf('--width') + 1]) : 1400;

const TOPICS = JSON.parse(await readFile(new URL('./image-topics.json', import.meta.url), 'utf8'));

const api = async (params) => {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6',
    gsrlimit: '12', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '1800',
    ...params,
  });
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { 'user-agent': UA } });
    if (res.ok) return Object.values((await res.json()).query?.pages || {}).map((p) => {
      const info = (p.imageinfo || [])[0] || {};
      const meta = info.extmetadata || {};
      return {
        title: p.title.replace(/^File:/, ''),
        width: info.width, height: info.height,
        url: info.thumburl || info.url,
        page: info.descriptionurl,
        license: (meta.LicenseShortName?.value || '').replace(/<[^>]+>/g, ''),
        artist: (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 90),
      };
    });
    if (res.status !== 429) throw new Error(`commons ${res.status}`);
    await new Promise((r) => setTimeout(r, 6000 * (attempt + 1)));
  }
  throw new Error('commons 429');
  /* c8 ignore next */
  const data = null;
  return Object.values(data.query?.pages || {}).map((p) => {
    const info = (p.imageinfo || [])[0] || {};
    const meta = info.extmetadata || {};
    return {
      title: p.title.replace(/^File:/, ''),
      width: info.width, height: info.height,
      url: info.thumburl || info.url,
      page: info.descriptionurl,
      license: (meta.LicenseShortName?.value || '').replace(/<[^>]+>/g, ''),
      artist: (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 90),
    };
  });
};

await mkdir(outDir, { recursive: true });
const credits = [];

const skipExisting = !args.includes('--force');
const { access } = await import('node:fs/promises');
for (const [slug, spec] of Object.entries(TOPICS)) {
  if (skipExisting) { try { await access(`${outDir}/${slug}.webp`); console.log(`· ${slug} exists`); continue; } catch {} }
  await new Promise((r) => setTimeout(r, 2500));
  const query = typeof spec === 'string' ? spec : spec.q;
  const want = typeof spec === 'string' ? {} : spec;
  let picked = null;
  try {
    const hits = await api({ gsrsearch: `filetype:bitmap ${query}` });
    const ok = hits.filter((h) => h.width >= 1000 && h.height >= 700 && /^(CC0|Public domain|CC BY|CC BY-SA)/i.test(h.license));
    // Prefer landscape images close to 3:2, then the widest.
    ok.sort((a, b) => {
      const score = (h) => Math.abs(h.width / h.height - 1.5) + (h.width < 1400 ? 0.4 : 0);
      return score(a) - score(b);
    });
    picked = want.index ? ok[want.index] || ok[0] : ok[0];
  } catch (err) {
    console.error(`! ${slug}: ${err.message}`);
  }
  if (!picked) { console.error(`! ${slug}: no image`); continue; }
  const tmp = `/tmp/img-${slug}`;
  try {
    const res = await fetch(picked.url, { headers: { 'user-agent': 'forge-gym-site/1.0' } });
    if (!res.ok) throw new Error(`download ${res.status}`);
    await writeFile(tmp, Buffer.from(await res.arrayBuffer()));
    const dest = `${outDir}/${slug}.webp`;
    await run('convert', [tmp, '-resize', `${width}x>`, '-quality', '82', '-strip', dest]);
    credits.push({ slug, file: `${slug}.webp`, ...picked });
    console.log(`✓ ${slug}  ${picked.license}  ${picked.title.slice(0, 60)}`);
  } catch (err) {
    console.error(`! ${slug}: ${err.message}`);
  }
}

await writeFile(`${outDir}/CREDITS.json`, JSON.stringify(credits, null, 2));
console.log(`\n${credits.length} images -> ${outDir}`);
