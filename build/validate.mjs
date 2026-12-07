import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', p), 'utf8'));
const tools = read('tools.json');
const units = read('units.json');
const sizes = read('sizes.json');
const currencies = read('currencies.json');
const timeTools = read('time-tools.json');

function dup(values, label) {
  const seen = new Set();
  for (const v of values) {
    if (!v) errors.push(`${label}: empty value`);
    else if (seen.has(v)) errors.push(`${label}: duplicate ${v}`);
    else seen.add(v);
  }
}
function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) errors.push(`${label}: missing text`);
}

dup(tools.hubs.map((h) => h.id), 'hub id');
dup(tools.hubs.map((h) => h.slug), 'hub slug');
dup(tools.tools.map((t) => t.id), 'tool id');
dup(tools.tools.map((t) => t.slug), 'tool slug');
const hubIds = new Set(tools.hubs.map((h) => h.id));
for (const t of tools.tools) {
  if (!hubIds.has(t.hub)) errors.push(`tool ${t.id}: unknown hub ${t.hub}`);
  requireText(t.zh, `tool ${t.id}.zh`);
  requireText(t.en, `tool ${t.id}.en`);
  if (!Array.isArray(t.aliases) || !t.aliases.length) warnings.push(`tool ${t.id}: no aliases`);
  if (!['live', 'planned'].includes(t.status)) errors.push(`tool ${t.id}: bad status ${t.status}`);
  if (!['P0', 'P1', 'P2', 'P3', 'P4', 'P5'].includes(t.phase)) errors.push(`tool ${t.id}: bad phase ${t.phase}`);
}

const allSlugs = [];
for (const c of units.categories) {
  requireText(c.id, 'unit category id');
  requireText(c.slug, 'unit category slug');
  allSlugs.push(c.slug);
  dup(c.units.map((u) => u.id), `unit ${c.id} unit id`);
  if (c.type === 'linear') {
    for (const u of c.units) {
      if (typeof u.factor !== 'number' || !(u.factor > 0)) errors.push(`unit ${c.id}/${u.id}: bad factor`);
    }
  } else if (c.type === 'temperature') {
    const ids = c.units.map((u) => u.id).sort().join(',');
    if (ids !== 'c,f,k') errors.push(`temperature units must be c,f,k, got ${ids}`);
  } else if (c.type === 'fuel') {
    const ids = c.units.map((u) => u.id).sort().join(',');
    if (ids !== 'kml,l100,mpg_uk,mpg_us') errors.push(`fuel units must be kml,l100,mpg_uk,mpg_us, got ${ids}`);
  } else errors.push(`unit category ${c.id}: unknown type ${c.type}`);
  for (const p of c.pairs) {
    allSlugs.push(p.slug);
    if (!c.units.some((u) => u.id === p.from)) errors.push(`pair ${p.slug}: bad from ${p.from}`);
    if (!c.units.some((u) => u.id === p.to)) errors.push(`pair ${p.slug}: bad to ${p.to}`);
    requireText(p.zh, `pair ${p.slug}.zh`);
    requireText(p.en, `pair ${p.slug}.en`);
    if (!Array.isArray(p.faq) || !p.faq.length) warnings.push(`pair ${p.slug}: no FAQ`);
  }
}

for (const s of sizes.sizes) {
  allSlugs.push(s.slug);
  requireText(s.zh, `size ${s.id}.zh`);
  requireText(s.en, `size ${s.id}.en`);
  if (!Array.isArray(s.columns) || !s.columns.length) errors.push(`size ${s.id}: no columns`);
  if (!Array.isArray(s.rows) || !s.rows.length) errors.push(`size ${s.id}: no rows`);
  for (const row of s.rows) {
    if (row.length !== s.columns.length) errors.push(`size ${s.id}: row/column mismatch (${row.length}/${s.columns.length})`);
  }
  if (!Array.isArray(s.faq) || !s.faq.length) warnings.push(`size ${s.id}: no FAQ`);
}

dup(currencies.currencies.map((c) => c.code), 'currency code');
const currencyCodes = new Set(currencies.currencies.map((c) => c.code));
for (const p of currencies.pairs) {
  allSlugs.push(`currency/${p.slug}`);
  if (!currencyCodes.has(p.from)) errors.push(`currency pair ${p.slug}: bad from ${p.from}`);
  if (!currencyCodes.has(p.to)) errors.push(`currency pair ${p.slug}: bad to ${p.to}`);
  requireText(p.zh, `currency pair ${p.slug}.zh`);
  requireText(p.en, `currency pair ${p.slug}.en`);
}

dup(timeTools.tools.map((t) => t.id), 'time tool id');
dup(timeTools.tools.map((t) => t.slug), 'time tool slug');
for (const t of timeTools.tools) {
  allSlugs.push(t.slug);
  requireText(t.zh, `time tool ${t.id}.zh`);
  requireText(t.en, `time tool ${t.id}.en`);
  if (!t.intro || !t.intro.zh || !t.intro.en) errors.push(`time tool ${t.id}: missing intro`);
  if (!t.notes || !t.notes.zh || !t.notes.en) errors.push(`time tool ${t.id}: missing notes`);
  if (!Array.isArray(t.faq) || t.faq.length < 3) warnings.push(`time tool ${t.id}: fewer than 3 FAQ`);
  if (!Array.isArray(t.sources) || !t.sources.length) errors.push(`time tool ${t.id}: missing sources`);
}
const timeSlugs = new Set(timeTools.tools.map((t) => t.slug));
for (const t of tools.tools.filter((x) => x.hub === 'time' && x.status === 'live')) {
  if (!timeSlugs.has(t.slug)) errors.push(`tool ${t.id}: live time tool has no page definition ${t.slug}`);
}
for (const slug of timeSlugs) {
  if (!tools.tools.some((x) => x.status === 'live' && x.slug === slug)) errors.push(`time page ${slug}: not registered as a live tool`);
}

const currencyTools = read('currency-tools.json');
dup(currencyTools.tools.map((t) => t.id), 'currency tool id');
dup(currencyTools.tools.map((t) => t.slug), 'currency tool slug');
for (const t of currencyTools.tools) {
  allSlugs.push(t.slug);
  requireText(t.zh, `currency tool ${t.id}.zh`);
  requireText(t.en, `currency tool ${t.id}.en`);
  if (!t.intro || !t.intro.zh || !t.intro.en) errors.push(`currency tool ${t.id}: missing intro`);
  if (!t.notes || !t.notes.zh || !t.notes.en) errors.push(`currency tool ${t.id}: missing notes`);
  if (!Array.isArray(t.faq) || t.faq.length < 3) warnings.push(`currency tool ${t.id}: fewer than 3 FAQ`);
  if (!Array.isArray(t.sources) || !t.sources.length) errors.push(`currency tool ${t.id}: missing sources`);
  if (!tools.tools.some((x) => x.status === 'live' && x.slug === t.slug)) errors.push(`currency page ${t.slug}: not registered as a live tool`);
}

const textTools = read('text-tools.json');
dup(textTools.tools.map((t) => t.id), 'text tool id');
dup(textTools.tools.map((t) => t.slug), 'text tool slug');
for (const t of textTools.tools) {
  allSlugs.push(t.slug);
  requireText(t.zh, `text tool ${t.id}.zh`);
  requireText(t.en, `text tool ${t.id}.en`);
  if (!t.intro || !t.intro.zh || !t.intro.en) errors.push(`text tool ${t.id}: missing intro`);
  if (!t.notes || !t.notes.zh || !t.notes.en) errors.push(`text tool ${t.id}: missing notes`);
  if (!Array.isArray(t.faq) || t.faq.length < 3) warnings.push(`text tool ${t.id}: fewer than 3 FAQ`);
  if (!Array.isArray(t.sources) || !t.sources.length) errors.push(`text tool ${t.id}: missing sources`);
  if (!tools.tools.some((x) => x.status === 'live' && x.slug === t.slug)) errors.push(`text page ${t.slug}: not registered as a live tool`);
}

for (const file of ['image-tools.json', 'pdf-tools.json']) {
  const group = read(file);
  dup(group.tools.map((t) => t.id), file + ' id');
  dup(group.tools.map((t) => t.slug), file + ' slug');
  for (const t of group.tools) {
    allSlugs.push(t.slug);
    requireText(t.zh, `${file} ${t.id}.zh`);
    requireText(t.en, `${file} ${t.id}.en`);
    if (!t.intro || !t.intro.zh || !t.intro.en) errors.push(`${file} ${t.id}: missing intro`);
    if (!t.notes || !t.notes.zh || !t.notes.en) errors.push(`${file} ${t.id}: missing notes`);
    if (!Array.isArray(t.faq) || t.faq.length < 3) warnings.push(`${file} ${t.id}: fewer than 3 FAQ`);
    if (!Array.isArray(t.sources) || !t.sources.length) errors.push(`${file} ${t.id}: missing sources`);
    if (!tools.tools.some((x) => x.status === 'live' && x.slug === t.slug)) errors.push(`${file} ${t.slug}: not registered as a live tool`);
  }
}

const calcTools = read('calc-tools.json');
dup(calcTools.tools.map((t) => t.id), 'calc tool id');
dup(calcTools.tools.map((t) => t.slug), 'calc tool slug');
for (const t of calcTools.tools) {
  allSlugs.push(t.slug);
  requireText(t.zh, `calc tool ${t.id}.zh`);
  requireText(t.en, `calc tool ${t.id}.en`);
  if (!hubIds.has(t.hub)) errors.push(`calc tool ${t.id}: unknown hub ${t.hub}`);
  if (!t.intro || !t.intro.zh || !t.intro.en) errors.push(`calc tool ${t.id}: missing intro`);
  if (!t.notes || !t.notes.zh || !t.notes.en) errors.push(`calc tool ${t.id}: missing notes`);
  if (!Array.isArray(t.faq) || t.faq.length < 3) warnings.push(`calc tool ${t.id}: fewer than 3 FAQ`);
  if (!Array.isArray(t.sources) || !t.sources.length) errors.push(`calc tool ${t.id}: missing sources`);
  if (!tools.tools.some((x) => x.status === 'live' && x.slug === t.slug)) errors.push(`calc page ${t.slug}: not registered as a live tool`);
}

dup(allSlugs, 'page slug');

if (fs.existsSync(path.join(ROOT, 'data', 'fx-fallback.json'))) {
  errors.push('policy violation: data/fx-fallback.json must not exist (no local currency snapshot)');
}

const liveTools = tools.tools.filter((t) => t.status === 'live');
console.log(JSON.stringify({
  hubs: tools.hubs.length,
  tools: tools.tools.length,
  liveTools: liveTools.length,
  unitCategories: units.categories.length,
  unitPairs: units.categories.reduce((n, c) => n + c.pairs.length, 0),
  sizes: sizes.sizes.length,
  currencies: currencies.currencies.length,
  currencyPairs: currencies.pairs.length,
  timeTools: timeTools.tools.length,
  currencyTools: currencyTools.tools.length,
  textTools: textTools.tools.length,
  fileTools: read('image-tools.json').tools.length + read('pdf-tools.json').tools.length,
  calcTools: calcTools.tools.length,
  warnings: warnings.length,
  errors: errors.length
}, null, 2));

for (const w of warnings) console.warn('WARN ' + w);
for (const e of errors) console.error('ERROR ' + e);
if (errors.length) process.exit(1);
