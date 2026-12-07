import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skip = new Set(['data', 'build', 'shell', 'assets']);
const pages = [];
const errors = [];
const warnings = [];
const titles = new Map();
const canonicals = new Map();

function walk(dir, isRoot) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (isRoot && skip.has(entry.name)) continue;
      walk(full, false);
    } else if (entry.name === 'index.html') {
      pages.push(full);
    }
  }
}
walk(ROOT, true);

for (const file of pages) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '';
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/i) || [])[1] || '';
  const hreflang = (html.match(/rel="alternate" hreflang=/g) || []).length;
  const h1 = (html.match(/<h1[\s>]/gi) || []).length;
  const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
  if (!title.trim()) errors.push(`${rel}: missing title`);
  if (!desc.trim()) errors.push(`${rel}: missing description`);
  if (!canonical) errors.push(`${rel}: missing canonical`);
  if (hreflang < 3) errors.push(`${rel}: expected 3 hreflang links, got ${hreflang}`);
  if (h1 !== 1) errors.push(`${rel}: expected 1 h1, got ${h1}`);
  if (/undefined|NaN|\[object Object\]/.test(html)) errors.push(`${rel}: contains undefined/NaN/[object Object]`);
  if (title) {
    if (titles.has(title)) errors.push(`${rel}: duplicate title with ${titles.get(title)}`);
    else titles.set(title, rel);
  }
  if (canonical) {
    if (canonicals.has(canonical)) errors.push(`${rel}: duplicate canonical with ${canonicals.get(canonical)}`);
    else canonicals.set(canonical, rel);
  }
  if (noindex && !/^en\//.test(rel) && !/search|time|body|text|files|life|study|fun/.test(rel)) {
    warnings.push(`${rel}: noindex outside planned/search pages`);
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const idSet = new Set();
  for (const id of ids) {
    if (idSet.has(id)) errors.push(`${rel}: duplicate id ${id}`);
    idSet.add(id);
  }
  const hrefs = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (/^\/(assets|shell|favicon|sitemap|robots)/.test(href) || /\.(xml|json|txt|ico|png|jpg|jpeg|webp|svg|css|js)$/i.test(href)) continue;
    const p = href.replace(/^\//, '').replace(/\/$/, '');
    if (!p) continue;
    const target = path.join(ROOT, p, 'index.html');
    if (!fs.existsSync(target) && !fs.existsSync(path.join(ROOT, p))) errors.push(`${rel}: broken internal link ${href}`);
  }
}

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) errors.push('sitemap: duplicate loc');
for (const loc of locs) {
  const p = loc.replace('https://tools.netcn.org', '').replace(/^\//, '').replace(/\/$/, '');
  const file = path.join(ROOT, p, 'index.html');
  if (!fs.existsSync(file)) errors.push(`sitemap: missing page ${loc}`);
}
const hubsData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'tools.json'), 'utf8'));
const plannedHubs = hubsData.hubs.filter((h) => h.status !== 'live').map((h) => '/' + h.slug + '/');
for (const bad of ['/search/', ...plannedHubs]) {
  if (locs.some((loc) => loc === 'https://tools.netcn.org' + bad)) errors.push(`sitemap: planned/search page included ${bad}`);
}

const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'search-index.json'), 'utf8'));
if (!index.entries || !index.entries.length) errors.push('search-index: empty');
for (const entry of index.entries || []) {
  for (const lang of ['zh', 'en']) {
    const b = entry[lang];
    if (!b || !b.title) errors.push(`search-index ${entry.id}: missing ${lang}.title`);
    if (b && b.url) {
      const p = b.url.replace(/^\//, '').replace(/\/$/, '');
      if (!fs.existsSync(path.join(ROOT, p, 'index.html'))) errors.push(`search-index ${entry.id}: bad url ${b.url}`);
    }
  }
}

const notFound = path.join(ROOT, '404.html');
if (!fs.existsSync(notFound)) warnings.push('missing 404.html');

console.log(JSON.stringify({
  pages: pages.length,
  canonicalPages: canonicals.size,
  sitemapUrls: locs.length,
  searchEntries: (index.entries || []).length,
  warnings: warnings.length,
  errors: errors.length
}, null, 2));
for (const w of warnings) console.warn('WARN ' + w);
for (const e of errors) console.error('ERROR ' + e);
if (errors.length) process.exit(1);
