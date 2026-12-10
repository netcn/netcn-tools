import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SITE, ASSET, SHELL_JS, SHELL_CSS, esc, isEn, urlFor, label, page, breadcrumb, pageHead, faq,
  sourceList, relatedLinks, toolCard, hubCard, icon, converter, formulaCard,
  conversionTable, currencyConverterCard, statusPill, chartCard,
  relatedHubLinks, metaChip, convertLinear, convertTemperature,
  temperatureFormula
} from './layout.mjs';

const BUILD_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(BUILD_DIR, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', p), 'utf8'));
const toolsData = read('tools.json');
const unitsData = read('units.json');
const sizesData = read('sizes.json');
const currenciesData = read('currencies.json');
const timeData = read('time-tools.json');
const currencyToolsData = read('currency-tools.json');
const textData = read('text-tools.json');
const imageData = read('image-tools.json');
const pdfData = read('pdf-tools.json');
const calcData = read('calc-tools.json');

const HUBS = toolsData.hubs;
const TOOLS = toolsData.tools;
const CATS = unitsData.categories;
const SIZES = sizesData.sizes;
const CURRENCIES = currenciesData.currencies;
const PAIRS = currenciesData.pairs;
const TIME_TOOLS = timeData.tools;
const CURRENCY_TOOLS = currencyToolsData.tools;
const TEXT_TOOLS = textData.tools;
const IMAGE_TOOLS = imageData.tools;
const PDF_TOOLS = pdfData.tools;
const CALC_TOOLS = calcData.tools;

const DEFAULTS = {
  length: ['in', 'cm'],
  area: ['m2', 'mu_cn'],
  volume: ['l', 'gal_us'],
  weight: ['kg', 'lb'],
  temperature: ['c', 'f'],
  speed: ['kmh', 'mph'],
  pressure: ['bar', 'psi'],
  energy: ['kcal', 'kj'],
  power: ['hp', 'kw'],
  fuel: ['l100', 'mpg_us'],
  time: ['h', 'min'],
  data: ['mb', 'mib'],
  angle: ['deg', 'rad'],
  density: ['gcm3', 'kgm3'],
  force: ['kgf', 'n'],
  torque: ['lbfft', 'nm']
};
const TABLE_VALUES = {
  length: [1, 2, 5, 10, 12, 20, 36, 55, 100],
  area: [1, 10, 100, 500, 1000],
  volume: [1, 2, 5, 10, 20, 50, 100],
  weight: [1, 2, 5, 10, 20, 50, 100],
  temperature: [-40, 0, 20, 37, 100, 212],
  speed: [1, 10, 20, 50, 100, 200],
  pressure: [1, 2, 5, 10, 20, 50, 100],
  energy: [1, 10, 100, 500, 1000],
  power: [1, 2, 5, 10, 50, 100, 500],
  fuel: [1, 2, 5, 8, 10, 15, 20, 30],
  time: [1, 2, 5, 10, 24, 60, 168],
  data: [1, 10, 100, 500, 1000],
  angle: [1, 15, 30, 45, 90, 180, 360],
  density: [0.5, 1, 2, 5, 10, 100],
  force: [1, 10, 50, 100, 500, 1000],
  torque: [1, 10, 50, 100, 200, 500]
};
const UPDATED = '2026-12-07';
const HOME_POPULAR = [
  'currency', 'units/length', 'units/weight', 'units/temperature', 'sizes/shoes-men',
  'time/date-diff', 'time/timezone', 'time/countdown', 'money/loan', 'money/compound',
  'money/discount', 'money/tip', 'money/down-payment', 'money/inflation', 'body/bmi',
  'body/bmr', 'body/body-fat', 'body/pregnancy', 'body/pace', 'body/sleep',
  'life/recipe', 'life/oven', 'life/paint', 'life/electricity', 'files/image-compress',
  'files/pdf-merge', 'files/image-to-pdf', 'text/word-count', 'text/json', 'study/percentage'
];
const indexable = [];

function num(value, digits = 4, lang = 'zh') {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs !== 0 && abs < Math.pow(10, -digits)) return value.toExponential(Math.min(8, Math.max(2, digits)));
  return new Intl.NumberFormat(isEn(lang) ? 'en-US' : 'zh-CN', {
    maximumFractionDigits: digits, minimumFractionDigits: 0
  }).format(value);
}

function writePage(lang, pagePath, html) {
  const rel = pagePath ? (isEn(lang) ? path.join('en', pagePath) : pagePath) : (isEn(lang) ? 'en' : '');
  const dir = path.join(ROOT, rel);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

function writeFile(rel, content) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function abs(lang, pagePath) { return SITE + urlFor(lang, pagePath); }

function crumbs(lang, items) {
  return items.map(([p, text]) => [urlFor(lang, p), text]);
}

function breadcrumbLd(lang, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([p, text], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: text,
      item: abs(lang, p)
    }))
  };
}

function faqLd(items, lang) {
  if (!items || !items.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: label(item.q, lang),
      acceptedAnswer: { '@type': 'Answer', text: label(item.a, lang) }
    }))
  };
}

function appLd(lang, pagePath, title, desc) {
  return {
    '@type': 'WebApplication',
    name: title,
    description: desc,
    url: abs(lang, pagePath),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  };
}

function unitObj(u) {
  return { id: u.id, name: { zh: u.zh, en: u.en }, symbol: u.symbol, factor: u.factor };
}

function buildUnitConfig(cat, fromId, toId) {
  const from = cat.units.find((u) => u.id === fromId) || cat.units[0];
  const to = cat.units.find((u) => u.id === toId) || cat.units[1];
  return {
    type: cat.type,
    categoryId: cat.id,
    precision: 4,
    from: unitObj(from),
    to: unitObj(to),
    units: cat.units.map(unitObj),
    tableValues: TABLE_VALUES[cat.id] || [1, 2, 5, 10, 20, 50, 100]
  };
}

function fuelToL100(value, id) {
  if (!(value > 0)) return NaN;
  if (id === 'l100') return value;
  if (id === 'kml') return 100 / value;
  if (id === 'mpg_us') return 235.214583333 / value;
  if (id === 'mpg_uk') return 282.480936 / value;
  return NaN;
}

function fuelFromL100(value, id) {
  if (!(value > 0)) return NaN;
  if (id === 'l100') return value;
  if (id === 'kml') return 100 / value;
  if (id === 'mpg_us') return 235.214583333 / value;
  if (id === 'mpg_uk') return 282.480936 / value;
  return NaN;
}

function convert(cat, fromId, toId, value) {
  const from = cat.units.find((u) => u.id === fromId);
  const to = cat.units.find((u) => u.id === toId);
  if (!from || !to) return NaN;
  if (cat.type === 'temperature') return convertTemperature(value, from.id, to.id);
  if (cat.type === 'fuel') return fuelFromL100(fuelToL100(value, from.id), to.id);
  return convertLinear(value, from.factor, to.factor);
}

function factorText(cat, fromId, toId, lang) {
  const from = cat.units.find((u) => u.id === fromId);
  const to = cat.units.find((u) => u.id === toId);
  if (cat.type === 'temperature') return temperatureFormula(lang, from.id, to.id);
  return `${num(from.factor / to.factor, 8, lang)}`;
}

function unitLabel(u, lang) {
  return u.name ? label(u.name, lang) : label({ zh: u.zh, en: u.en }, lang);
}

function fuelFormula(from, to, lang) {
  const key = from.id + '-' + to.id;
  const map = {
    'l100-mpg_us': 'MPG US = 235.214583 ÷ (L/100km)',
    'mpg_us-l100': 'L/100km = 235.214583 ÷ MPG US',
    'l100-mpg_uk': 'MPG UK = 282.480936 ÷ (L/100km)',
    'mpg_uk-l100': 'L/100km = 282.480936 ÷ MPG UK',
    'l100-kml': 'km/L = 100 ÷ (L/100km)',
    'kml-l100': 'L/100km = 100 ÷ (km/L)'
  };
  return map[key] || `1 ${from.symbol} = ${num(convert({ type: 'fuel', units: [from, to] }, from.id, to.id, 1), 6, lang)} ${to.symbol}${isEn(lang) ? ' (non-linear)' : '（非线性）'}`;
}

function unitFormula(cat, from, to, lang) {
  if (cat.type === 'temperature') return temperatureFormula(lang, from.id, to.id);
  if (cat.type === 'fuel') return fuelFormula(from, to, lang);
  return `1 ${unitLabel(from, lang)} = ${factorText(cat, from.id, to.id, lang)} ${unitLabel(to, lang)}`;
}

function unitFormulaBox(cat, from, to, lang) {
  if (cat.type === 'temperature') return temperatureFormula(lang, from.id, to.id);
  if (cat.type === 'fuel') return fuelFormula(from, to, lang);
  const factor = from.factor / to.factor;
  return `1 ${from.symbol} = ${num(factor, 8, lang)} ${to.symbol}\n1 ${to.symbol} = ${num(1 / factor, 8, lang)} ${from.symbol}`;
}

function tableRows(cat, from, to, lang) {
  return (TABLE_VALUES[cat.id] || [1, 2, 5, 10, 20, 50, 100]).map((v) => [
    num(v, 4, lang), num(convert(cat, from.id, to.id, v), 4, lang)
  ]);
}

function examplesForPair(cat, pair, lang) {
  const from = cat.units.find((u) => u.id === pair.from);
  const to = cat.units.find((u) => u.id === pair.to);
  const values = cat.type === 'temperature' ? [-40, 0, 37, 100] : [1, 2, 5, 10];
  return `<ul class="example-list">${values.map((v) => `<li><strong>${num(v, 4, lang)} ${esc(from.symbol)} = ${num(convert(cat, from.id, to.id, v), 4, lang)} ${esc(to.symbol)}</strong><br><span>${isEn(lang) ? 'Converted with the exact formula or factor shown above.' : '按上方公式/精确因子换算。'}</span></li>`).join('')}</ul>`;
}

function examplesForCategory(cat, lang) {
  const items = [];
  for (const pair of cat.pairs) {
    const from = cat.units.find((u) => u.id === pair.from);
    const to = cat.units.find((u) => u.id === pair.to);
    const v = cat.type === 'temperature' ? 0 : 10;
    items.push(`<li><strong>${num(v, 4, lang)} ${esc(from.symbol)} = ${num(convert(cat, pair.from, pair.to, v), 4, lang)} ${esc(to.symbol)}</strong><br><span>${esc(label({ zh: pair.zh, en: pair.en }, lang))}</span></li>`);
  }
  return `<ul class="example-list">${items.join('')}</ul>`;
}

function notesCard(lang, text) {
  return `<section class="card card-pad"><div class="card-kicker">${isEn(lang) ? 'NOTES' : '说明'}</div><h2>${isEn(lang) ? 'Good to know' : '使用提示'}</h2><p>${esc(text)}</p></section>`;
}

function sourceCard(lang, sources) {
  return `<section class="card card-pad"><div class="card-kicker">${isEn(lang) ? 'SOURCES' : '来源'}</div><h2>${isEn(lang) ? 'Data basis' : '数据依据'}</h2>${sourceList(sources, lang)}</section>`;
}

function unitRelated(cat, lang) {
  const items = cat.pairs.map((p) => ({ path: p.slug, title: { zh: p.zh, en: p.en }, code: 'PAIR' }));
  items.push({ path: 'units', title: { zh: '单位换算总览', en: 'All unit converters' }, code: 'HUB' });
  items.push({ path: 'sizes', title: { zh: '尺码对照', en: 'Size charts' }, code: 'SIZES' });
  return `<section class="card content-card" style="margin-top:18px"><div class="card-kicker">${isEn(lang) ? 'RELATED' : '相关工具'}</div><h2>${isEn(lang) ? 'Keep converting' : '继续换算'}</h2>${relatedLinks(items, lang)}</section>`;
}

function unitPageHead(lang, cat, pair) {
  const kicker = pair ? String(cat.en || cat.id).toUpperCase() : 'UNITS';
  const title = pair ? label({ zh: pair.zh, en: pair.en }, lang) : `${label({ zh: cat.zh, en: cat.en }, lang)}${isEn(lang) ? ' Converter' : '换算'}`;
  const lead = esc(label(pair ? pair.intro : cat.intro, lang));
  const from = cat.units.find((u) => u.id === (pair ? pair.from : DEFAULTS[cat.id][0]));
  const to = cat.units.find((u) => u.id === (pair ? pair.to : DEFAULTS[cat.id][1]));
  const formula = unitFormula(cat, from, to, lang);
  return pageHead({
    lang,
    kicker,
    title,
    lead,
    meta: [
      metaChip(formula),
      metaChip(`${isEn(lang) ? 'Source' : '来源'} ${cat.sources[0] || 'NIST'}`),
      metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)
    ]
  });
}

function generateUnitCategory(cat) {
  for (const lang of ['zh', 'en']) {
    const pagePath = `units/${cat.id}`;
    const [fromId, toId] = DEFAULTS[cat.id];
    const from = cat.units.find((u) => u.id === fromId);
    const to = cat.units.find((u) => u.id === toId);
    const config = buildUnitConfig(cat, fromId, toId);
    const title = `${label({ zh: cat.zh, en: cat.en }, lang)}${isEn(lang) ? ' Converter' : '换算'} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(cat.intro, lang);
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['units', isEn(lang) ? 'Units' : '单位'], [pagePath, label({ zh: cat.zh, en: cat.en }, lang)]]))}
${unitPageHead(lang, cat)}
<div class="tool-layout">
  ${converter({ lang, category: cat, config, formulaText: unitFormula(cat, from, to, lang), formulaBoxText: unitFormulaBox(cat, from, to, lang), initialResult: num(convert(cat, from.id, to.id, 1), 4, lang), initialRows: tableRows(cat, from, to, lang) })}
  <aside class="side-stack">${formulaCard({ lang, formulaBoxText: unitFormulaBox(cat, from, to, lang) })}${notesCard(lang, label(cat.notes, lang))}${sourceCard(lang, cat.sources)}</aside>
</div>
${conversionTable({ lang, initialRows: tableRows(cat, from, to, lang), fromName: label(from.name, lang), toName: label(to.name, lang), pairLabel: `${from.symbol} → ${to.symbol}` })}
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'EXAMPLES' : '例子'}</div><h2>${isEn(lang) ? 'Common conversions' : '常见换算'}</h2>${examplesForCategory(cat, lang)}</section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(cat.faq, lang)}</section>
</div>
${unitRelated(cat, lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['units', 'Units'], [pagePath, label({ zh: cat.zh, en: cat.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(cat.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/units.js?v=${ASSET}`], jsonld, activeHub: 'units' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function generateUnitPair(cat, pair) {
  for (const lang of ['zh', 'en']) {
    const pagePath = pair.slug;
    const from = cat.units.find((u) => u.id === pair.from);
    const to = cat.units.find((u) => u.id === pair.to);
    const config = buildUnitConfig(cat, pair.from, pair.to);
    const title = `${label({ zh: pair.zh, en: pair.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(pair.intro, lang);
    const faqs = [...(pair.faq || []), ...(cat.faq || []).slice(0, 2)];
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['units', isEn(lang) ? 'Units' : '单位'], [`units/${cat.id}`, label({ zh: cat.zh, en: cat.en }, lang)], [pagePath, label({ zh: pair.zh, en: pair.en }, lang)]]))}
${unitPageHead(lang, cat, pair)}
<div class="tool-layout">
  ${converter({ lang, category: cat, pair, config, formulaText: unitFormula(cat, from, to, lang), formulaBoxText: unitFormulaBox(cat, from, to, lang), initialResult: num(convert(cat, pair.from, pair.to, 1), 4, lang), initialRows: tableRows(cat, from, to, lang) })}
  <aside class="side-stack">${formulaCard({ lang, formulaBoxText: unitFormulaBox(cat, from, to, lang) })}${notesCard(lang, label(cat.notes, lang))}${sourceCard(lang, cat.sources)}</aside>
</div>
${conversionTable({ lang, initialRows: tableRows(cat, from, to, lang), fromName: label(from.name, lang), toName: label(to.name, lang), pairLabel: `${from.symbol} → ${to.symbol}` })}
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'EXAMPLES' : '例子'}</div><h2>${isEn(lang) ? 'Common conversions' : '常见换算'}</h2>${examplesForPair(cat, pair, lang)}</section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(faqs, lang)}</section>
</div>
${unitRelated(cat, lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['units', 'Units'], [`units/${cat.id}`, label({ zh: cat.zh, en: cat.en }, lang)], [pagePath, label({ zh: pair.zh, en: pair.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(faqs, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/units.js?v=${ASSET}`], jsonld, activeHub: 'units' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function generateSize(size) {
  for (const lang of ['zh', 'en']) {
    const pagePath = size.slug;
    const title = `${label({ zh: size.zh, en: size.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(size.intro, lang);
    const table = `<section class="card table-card"><div class="table-head"><div><div class="card-kicker">${isEn(lang) ? 'SIZE CHART' : '尺码表'}</div><h2>${isEn(lang) ? 'Reference chart' : '参考对照'}</h2></div><span class="badge">${isEn(lang) ? 'Reference only' : '仅供参考'}</span></div><div class="table-wrap"><table class="data-table"><thead><tr>${size.columns.map((c) => `<th>${esc(label(c, lang))}</th>`).join('')}</tr></thead><tbody>${size.rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['sizes', isEn(lang) ? 'Sizes' : '尺码'], [pagePath, label({ zh: size.zh, en: size.en }, lang)]]))}
${pageHead({ lang, kicker: isEn(lang) ? 'SIZES' : '尺码', title: label({ zh: size.zh, en: size.en }, lang), lead: esc(label(size.intro, lang)), meta: [metaChip(isEn(lang) ? 'Reference only' : '仅作参考'), metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)] })}
${table}
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'MEASURE' : '测量'}</div><h2>${isEn(lang) ? 'How to measure' : '怎么量'}</h2><p>${esc(label(size.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(size.faq, lang)}</section>
</div>
${relatedLinks([{ path: 'sizes', title: { zh: '全部尺码', en: 'All size charts' }, code: 'SIZES' }, { path: 'units', title: { zh: '单位换算', en: 'Unit converters' }, code: 'UNITS' }], lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['sizes', 'Sizes'], [pagePath, label({ zh: size.zh, en: size.en }, lang)]]);
    const jsonld = [breadcrumbLd(lang, crumbItems), faqLd(size.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, jsonld, activeHub: 'units' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function sizeHub() {
  for (const lang of ['zh', 'en']) {
    const pagePath = 'sizes';
    const title = `${isEn(lang) ? 'Size Charts' : '尺码对照'} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = isEn(lang) ? 'Shoe, clothing, paper, TV, ring, mattress, photo and luggage size charts with regional standards and caveats.' : '鞋码、服装、纸张、电视、戒指、床垫、照片和行李箱尺寸对照，含地区标准和使用提示。';
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], [pagePath, isEn(lang) ? 'Sizes' : '尺码']]))}
${pageHead({ lang, kicker: isEn(lang) ? 'SIZES' : '尺码', title: isEn(lang) ? 'Size charts' : '尺码对照', lead: isEn(lang) ? 'Shoes, clothing, paper, TV, rings, mattresses, photos and luggage. Charts are references; brands and standards vary.' : '鞋码、服装、纸张、电视、戒指、床垫、照片和行李箱尺寸。尺码表只作参考，品牌和标准会有差异。', meta: [metaChip(`${SIZES.length} ` + (isEn(lang) ? 'charts' : '个对照'))] })}
<div class="tool-grid">${SIZES.map((s) => `<a class="tool-card" href="${urlFor(lang, s.slug)}"><h3>${esc(label({ zh: s.zh, en: s.en }, lang))}</h3><p>${esc(label(s.intro, lang)).slice(0, 90)}…</p><div class="tool-foot"><span class="badge live">${isEn(lang) ? 'Live' : '可用'}</span><span class="tool-arrow">→</span></div></a>`).join('')}</div>
${relatedLinks([{ path: 'units', title: { zh: '单位换算', en: 'Unit converters' }, code: 'UNITS' }, { path: 'money', title: { zh: '算钱', en: 'Money' }, code: 'MONEY' }], lang)}`;
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, activeHub: 'units' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function generateCurrencyPair(pair) {
  const from = CURRENCIES.find((c) => c.code === pair.from);
  const to = CURRENCIES.find((c) => c.code === pair.to);
  for (const lang of ['zh', 'en']) {
    const pagePath = `currency/${pair.slug}`;
    const title = `${label({ zh: pair.zh, en: pair.en }, lang)}${isEn(lang) ? ' Exchange Rate' : '汇率'} · ${pair.from}/${pair.to} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(pair.intro, lang);
    const tableRows = [1, 10, 50, 100, 500, 1000, 5000];
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['money', isEn(lang) ? 'Money' : '算钱'], ['currency', isEn(lang) ? 'Currency' : '汇率'], [pagePath, label({ zh: pair.zh, en: pair.en }, lang)]]))}
${pageHead({
  lang, kicker: isEn(lang) ? 'EXCHANGE RATES' : '汇率',
  title: label({ zh: pair.zh, en: pair.en }, lang),
  lead: `<strong>1 ${esc(pair.from)} = <span id="leadRate">—</span> ${esc(pair.to)}</strong> <span>${isEn(lang) ? 'Reference rate from public data; actual exchange rates vary by provider.' : '参考汇率，按公开数据源更新；实际换汇以银行/支付机构为准。'}</span>`,
  meta: [statusPill(lang), metaChip(isEn(lang) ? 'Reference' : '参考价'), `<span class="chip">${isEn(lang) ? 'Source' : '来源'} <strong id="sourceName">—</strong></span>`, `<span class="chip">${isEn(lang) ? 'Data date' : '数据日期'} <strong id="dataDate">—</strong></span>`]
})}
<div class="tool-layout">
  ${currencyConverterCard({ lang, from: pair.from, to: pair.to, currencies: CURRENCIES })}
  <aside class="side-stack">
    <section class="card card-pad"><div class="card-kicker">${isEn(lang) ? 'RATE BOARD' : '汇率板'}</div><h2>${isEn(lang) ? 'Current rate' : '当前汇率'}</h2><div class="formula-box"><div id="boardRate">1 ${esc(pair.from)} = — ${esc(pair.to)}</div><div id="boardInverse">1 ${esc(pair.to)} = — ${esc(pair.from)}</div></div><table class="mini-table"><tbody><tr><td id="boardBase">100 ${esc(pair.from)}</td><td id="board100">— ${esc(pair.to)}</td></tr></tbody></table></section>
    <section class="card card-pad"><div class="card-kicker">${isEn(lang) ? 'NOTES' : '说明'}</div><h2>${isEn(lang) ? 'Three things to know' : '先看这三条'}</h2><ul class="source-list"><li>${isEn(lang) ? 'This is a reference rate, not a bank buy/sell rate.' : '这是参考价，不是银行买入/卖出价。'}</li><li>${isEn(lang) ? 'ECB reference rates usually update once per business day.' : 'ECB 参考价通常每个工作日更新一次。'}</li><li>${isEn(lang) ? 'If every online source fails, the page reports a failure and gives no estimate.' : '所有在线数据源都失败时，页面直接提示失败，不给出估算结果。'}</li></ul></section>
    <section class="card card-pad"><div class="card-kicker">${isEn(lang) ? 'SOURCES' : '来源'}</div><h2>${isEn(lang) ? 'Data basis' : '数据依据'}</h2><ul class="source-list"><li>ECB reference rates</li><li>Frankfurter API (primary)</li><li>currency-api (online backup)</li><li>${isEn(lang) ? 'No local snapshot or old rates are used.' : '不使用本地快照或旧汇率。'}</li></ul></section>
  </aside>
</div>
${chartCard(lang, `${pair.from}/${pair.to} · 1 ${pair.from} = ${pair.to}`)}
<section class="card table-card"><div class="table-head"><div><div class="card-kicker">${isEn(lang) ? 'COMMON AMOUNTS' : '常用金额'}</div><h2>${isEn(lang) ? 'Quick reference' : '快速对照'}</h2></div><span class="badge" id="fxTablePair">${esc(pair.from)} → ${esc(pair.to)}</span></div><div class="table-wrap"><table class="data-table" id="fxTable"><thead><tr><th id="fxThFrom">${esc(pair.from)}</th><th id="fxThTo">${esc(pair.to)}</th></tr></thead><tbody>${tableRows.map((v) => `<tr><td>${num(v, 2, lang)}</td><td>—</td></tr>`).join('')}</tbody></table></div></section>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'CONTEXT' : '说明'}</div><h2>${isEn(lang) ? 'How to use this number' : '这个数字怎么用'}</h2><p>${esc(label(pair.intro, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(pair.faq, lang)}</section>
</div>
${relatedLinks(PAIRS.filter((p) => p.slug !== pair.slug).slice(0, 6).map((p) => ({ path: `currency/${p.slug}`, title: { zh: p.zh, en: p.en }, code: p.from + '/' + p.to })), lang)}`;
    const crumbsLd = [['', 'Home'], ['money', 'Money'], ['currency', 'Currency'], [pagePath, label({ zh: pair.zh, en: pair.en }, lang)]];
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbs(lang, crumbsLd)), faqLd(pair.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/fx-core.js?v=${ASSET}`, `/assets/fx.js?v=${ASSET}`], jsonld, activeHub: 'money' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function currencyHub() {
  for (const lang of ['zh', 'en']) {
    const pagePath = 'currency';
    const title = `${isEn(lang) ? 'Currency Converter' : '汇率换算'} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = isEn(lang) ? 'Convert 10 common currencies with live reference rates; failures are shown, never faked.' : '10 个常用币种汇率换算，在线参考价；失败时直接提示，不伪造数据。';
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['money', isEn(lang) ? 'Money' : '算钱'], [pagePath, isEn(lang) ? 'Currency' : '汇率']]))}
${pageHead({ lang, kicker: isEn(lang) ? 'EXCHANGE RATES' : '汇率', title: isEn(lang) ? 'Currency conversion' : '汇率换算', lead: isEn(lang) ? '10 common currencies, live reference rates and a 30-day trend. If every online source fails, the page reports it and gives no result.' : '10 个常用币种、在线参考价和近 30 天走势。所有在线源失败时直接提示，不给出结果。', meta: [metaChip(`${PAIRS.length} ${isEn(lang) ? 'pairs' : '个货币对'}`), metaChip(isEn(lang) ? 'No local snapshot' : '无本地快照')] })}
<div class="tool-grid">${PAIRS.map((p) => `<a class="tool-card" href="${urlFor(lang, `currency/${p.slug}`)}"><h3>${esc(p.from)} → ${esc(p.to)}</h3><p>${esc(label({ zh: p.zh, en: p.en }, lang))}</p><div class="tool-foot"><span class="badge live">${isEn(lang) ? 'Live' : '在线'}</span><span class="tool-arrow">→</span></div></a>`).join('')}</div>
${relatedLinks([{ path: 'currency/rates', title: { zh: '汇率表：一次看 10 个币种', en: 'Rate table: 10 currencies at once' }, code: 'RATES' }, { path: 'currency/travel-budget', title: { zh: '旅行预算', en: 'Travel budget' }, code: 'TRIP' }], lang)}
${notesCard(lang, isEn(lang) ? 'Reference rates only; actual exchange rates vary by provider. All online sources failing means no result, not an old snapshot.' : '仅参考价，实际换汇以银行/支付机构为准。所有在线源失败时不给结果，也不会使用旧快照。')}
${relatedLinks([{ path: 'money', title: { zh: '算钱', en: 'Money' }, code: 'MONEY' }, { path: 'units', title: { zh: '单位换算', en: 'Unit converters' }, code: 'UNITS' }], lang)}`;
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, activeHub: 'money' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function currencyOptions(lang, selected) {
  return CURRENCIES.map((c) => `<option value="${c.code}"${c.code === selected ? ' selected' : ''}>${esc(c.code + ' · ' + label({ zh: c.zh, en: c.en }, lang))}</option>`).join('');
}

function generateRateTable() {
  const tool = CURRENCY_TOOLS.find((t) => t.id === 'currency-rates');
  for (const lang of ['zh', 'en']) {
    const pagePath = tool.slug;
    const title = `${label({ zh: tool.zh, en: tool.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(tool.intro, lang);
    const rows = CURRENCIES.map((c) => `<tr data-code="${c.code}"><td><strong>${c.code}</strong></td><td>${esc(label({ zh: c.zh, en: c.en }, lang))}</td><td data-rate>—</td><td data-inverse>—</td></tr>`).join('');
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['money', isEn(lang) ? 'Money' : '算钱'], ['currency', isEn(lang) ? 'Currency' : '汇率'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]))}
${pageHead({
  lang, kicker: isEn(lang) ? 'EXCHANGE RATES' : '汇率',
  title: label({ zh: tool.zh, en: tool.en }, lang),
  lead: esc(desc),
  meta: [statusPill(lang), `<span class="chip">${isEn(lang) ? 'Source' : '来源'} <strong id="sourceName">—</strong></span>`, `<span class="chip">${isEn(lang) ? 'Data date' : '数据日期'} <strong id="dataDate">—</strong></span>`]
})}
<div class="tool-layout">
  <section class="card card-pad">
    <div class="card-kicker">${isEn(lang) ? 'RATE TABLE' : '汇率表'}</div>
    <h2>${isEn(lang) ? 'One base, ten currencies' : '一个基准，十个币种'}</h2>
    <div class="calc-form cols-1"><div class="field"><label for="ratesBase">${isEn(lang) ? 'Base currency' : '基准币种'}</label><div class="input-row"><select id="ratesBase">${currencyOptions(lang, 'CNY')}</select></div></div></div>
    <div class="table-wrap" style="margin-top:16px"><table class="data-table">
      <thead><tr><th>${isEn(lang) ? 'Currency' : '币种'}</th><th>${isEn(lang) ? 'Name' : '名称'}</th><th>1 ${isEn(lang) ? 'base' : '基准'} =</th><th>1 ${isEn(lang) ? 'unit' : '该币种'} = ${isEn(lang) ? 'base' : '基准'}</th></tr></thead>
      <tbody id="ratesBody">${rows}</tbody>
    </table></div>
    <div class="converter-foot"><div class="formula" id="ratesFormula">${isEn(lang) ? 'Reference rates only; not transaction rates.' : '仅参考价，非交易价。'}</div><button class="btn" id="ratesRefresh" type="button">${isEn(lang) ? 'Refresh' : '刷新'}</button></div>
  </section>
  <aside class="side-stack">${notesCard(lang, label(tool.notes, lang))}${sourceCard(lang, tool.sources)}${relatedLinks([{ path: 'currency', title: { zh: '汇率换算', en: 'Currency converter' }, code: 'FX' }, { path: 'currency/travel-budget', title: { zh: '旅行预算', en: 'Travel budget' }, code: 'TRIP' }], lang)}</aside>
</div>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'HOW TO READ' : '怎么读'}</div><h2>${isEn(lang) ? 'Reference, not a quote' : '参考价，不是报价'}</h2><p>${esc(label(tool.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(tool.faq, lang)}</section>
</div>`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['money', 'Money'], ['currency', 'Currency'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(tool.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/fx-core.js?v=${ASSET}`, `/assets/rates.js?v=${ASSET}`], jsonld, activeHub: 'money' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function generateTravelBudget() {
  const tool = CURRENCY_TOOLS.find((t) => t.id === 'travel-budget');
  for (const lang of ['zh', 'en']) {
    const pagePath = tool.slug;
    const title = `${label({ zh: tool.zh, en: tool.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(tool.intro, lang);
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['money', isEn(lang) ? 'Money' : '算钱'], ['currency', isEn(lang) ? 'Currency' : '汇率'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]))}
${pageHead({
  lang, kicker: isEn(lang) ? 'TRAVEL BUDGET' : '旅行预算',
  title: label({ zh: tool.zh, en: tool.en }, lang),
  lead: esc(desc),
  meta: [statusPill(lang), `<span class="chip">${isEn(lang) ? 'Source' : '来源'} <strong id="sourceName">—</strong></span>`, `<span class="chip">${isEn(lang) ? 'Data date' : '数据日期'} <strong id="dataDate">—</strong></span>`]
})}
<div class="tool-layout">
  <section class="card card-pad calc-card">
    <div class="card-kicker">${isEn(lang) ? 'BUDGET' : '预算'}</div>
    <h2>${isEn(lang) ? 'Plan the trip cost' : '算一次旅行的花费'}</h2>
    <div class="calc-form cols-2">
      <div class="field"><label for="homeCurrency">${isEn(lang) ? 'Home currency' : '出发地货币'}</label><div class="input-row"><select id="homeCurrency">${currencyOptions(lang, 'CNY')}</select></div></div>
      <div class="field"><label for="destCurrency">${isEn(lang) ? 'Destination currency' : '目的地货币'}</label><div class="input-row"><select id="destCurrency">${currencyOptions(lang, 'JPY')}</select></div></div>
    </div>
    <div class="calc-form cols-3">
      <div class="field"><label for="dailyBudget">${isEn(lang) ? 'Daily budget (destination)' : '每日预算（目的地货币）'}</label><div class="input-row"><input id="dailyBudget" type="number" min="0" step="any" value="10000"></div></div>
      <div class="field"><label for="travelDays">${isEn(lang) ? 'Days' : '天数'}</label><div class="input-row"><input id="travelDays" type="number" min="1" step="1" value="7"></div></div>
      <div class="field"><label for="fixedCosts">${isEn(lang) ? 'Fixed costs (home, paid)' : '固定费用（出发地货币，已付）'}</label><div class="input-row"><input id="fixedCosts" type="number" min="0" step="any" value="0"></div></div>
    </div>
    <div class="calc-error" id="travelError" hidden></div>
    <div class="calc-result">
      <div class="calc-big"><strong id="totalHome">—</strong><span id="totalHomeCode">CNY</span></div>
      <div class="calc-stats">
        <div><span>${isEn(lang) ? 'Destination total' : '目的地总花费'}</span><strong id="totalDest">—</strong></div>
        <div><span>${isEn(lang) ? 'Daily, in home currency' : '每日花费（出发地货币）'}</span><strong id="dailyHome">—</strong></div>
        <div><span>${isEn(lang) ? 'Per day incl. fixed' : '含固定费用日均'}</span><strong id="perDayAll">—</strong></div>
        <div><span>${isEn(lang) ? 'Fixed costs' : '固定费用'}</span><strong id="fixedHome">—</strong></div>
        <div><span>${isEn(lang) ? 'Reference rate' : '参考汇率'}</span><strong id="travelRate">—</strong></div>
      </div>
    </div>
    <div class="converter-foot"><div class="formula">${isEn(lang) ? 'Reference rates only; excludes shopping, insurance and exchange fees.' : '仅参考汇率；不含购物、保险和换汇手续费。'}</div><button class="btn" id="travelRefresh" type="button">${isEn(lang) ? 'Refresh rates' : '刷新汇率'}</button></div>
  </section>
  <aside class="side-stack">${notesCard(lang, label(tool.notes, lang))}${sourceCard(lang, tool.sources)}${relatedLinks([{ path: 'currency', title: { zh: '汇率换算', en: 'Currency converter' }, code: 'FX' }, { path: 'currency/rates', title: { zh: '汇率表', en: 'Rate table' }, code: 'RATES' }], lang)}</aside>
</div>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'HOW IT WORKS' : '怎么算'}</div><h2>${isEn(lang) ? 'Daily budget × days + fixed' : '每日预算 × 天数 + 固定费用'}</h2><p>${esc(label(tool.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(tool.faq, lang)}</section>
</div>`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['money', 'Money'], ['currency', 'Currency'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(tool.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/fx-core.js?v=${ASSET}`, `/assets/travel.js?v=${ASSET}`], jsonld, activeHub: 'money' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function imageCalculator(tool, lang) {
  const zh = !isEn(lang);
  const drop = `<label class="file-drop">
    <input id="imgFile" type="file" accept="image/*">
    <span class="file-drop-ic">${icon('files')}</span>
    <strong>${zh ? '选择图片' : 'Choose an image'}</strong>
    <span>${zh ? 'JPG / PNG / WebP · 文件不上传' : 'JPG / PNG / WebP · no upload'}</span>
  </label>`;
  const stage = `<div class="img-stage"><canvas id="imgPreview" class="img-preview-canvas"></canvas><p class="calc-note" id="imgMeta">${zh ? '尚未选择图片' : 'No image selected'}</p></div>`;
  const err = `<div class="calc-error" id="imgError" hidden></div>`;
  const footer = `<div class="converter-foot"><div class="formula" id="imgOutMeta">—</div><button class="btn" id="imgDownload" type="button" disabled>${zh ? '下载图片' : 'Download image'}</button></div>`;
  const quality = `<div class="field"><label for="imgQuality">${zh ? '质量' : 'Quality'} <span id="imgQualityVal">80%</span></label><input id="imgQuality" type="range" min="10" max="100" value="80"></div>`;
  const format = (withPng = true) => `<div class="field"><label for="imgFormat">${zh ? '输出格式' : 'Output format'}</label><div class="input-row"><select id="imgFormat">${withPng ? '<option value="jpeg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option>' : '<option value="jpeg">JPEG</option><option value="webp">WebP</option>'}</select></div></div>`;
  let controls = '';

  if (tool.id === 'image-compress') {
    controls = `<div class="calc-form cols-3">${quality}<div class="field"><label for="imgMaxWidth">${zh ? '最大宽度 px（0 = 原宽）' : 'Max width px (0 = original)'}</label><div class="input-row"><input id="imgMaxWidth" type="number" min="0" step="1" value="0"></div></div>${format()}</div>`;
  } else if (tool.id === 'image-convert') {
    controls = `<div class="calc-form cols-2">${format()}${quality}</div>`;
  } else if (tool.id === 'image-resize') {
    controls = `<div class="calc-form cols-2"><div class="field"><label for="imgWidth">${zh ? '宽度 px' : 'Width px'}</label><div class="input-row"><input id="imgWidth" type="number" min="1" step="1"></div></div><div class="field"><label for="imgHeight">${zh ? '高度 px' : 'Height px'}</label><div class="input-row"><input id="imgHeight" type="number" min="1" step="1"></div></div></div>
    <label class="check-row"><input id="imgLock" type="checkbox" checked> <span>${zh ? '锁定宽高比' : 'Lock aspect ratio'}</span></label>
    <div class="calc-form cols-2">${format()}${quality}</div>`;
  } else if (tool.id === 'image-rotate') {
    controls = `<div class="text-actions"><button class="btn" type="button" data-rotate="270">↺ 90°</button><button class="btn" type="button" data-rotate="90">↻ 90°</button><button class="btn" type="button" data-rotate="180">180°</button><button class="btn" type="button" data-flip="h">${zh ? '水平翻转' : 'Flip H'}</button><button class="btn" type="button" data-flip="v">${zh ? '垂直翻转' : 'Flip V'}</button><button class="btn" type="button" id="imgReset">${zh ? '重置' : 'Reset'}</button></div><div class="calc-form cols-1">${format()}</div>`;
  } else if (tool.id === 'image-filter') {
    controls = `<div class="calc-form cols-3"><div class="field"><label for="imgPreset">${zh ? '滤镜' : 'Filter'}</label><div class="input-row"><select id="imgPreset"><option value="none">${zh ? '无' : 'None'}</option><option value="grayscale">${zh ? '黑白' : 'Grayscale'}</option><option value="sepia">${zh ? '复古' : 'Sepia'}</option><option value="invert">${zh ? '反色' : 'Invert'}</option></select></div></div><div class="field"><label for="imgBrightness">${zh ? '亮度' : 'Brightness'} <span id="imgBrightnessVal">100%</span></label><input id="imgBrightness" type="range" min="40" max="180" value="100"></div><div class="field"><label for="imgContrast">${zh ? '对比度' : 'Contrast'} <span id="imgContrastVal">100%</span></label><input id="imgContrast" type="range" min="40" max="180" value="100"></div></div><div class="calc-form cols-1">${format()}</div>`;
  } else if (tool.id === 'image-crop') {
    controls = `<div class="calc-form cols-2"><div class="field"><label for="imgCropAspect">${zh ? '裁剪比例' : 'Crop ratio'}</label><div class="input-row"><select id="imgCropAspect"><option value="original">${zh ? '原图比例' : 'Original'}</option><option value="1:1">1 : 1</option><option value="4:3">4 : 3</option><option value="16:9">16 : 9</option><option value="3:2">3 : 2</option></select></div></div>${format()}</div>`;
  } else if (tool.id === 'image-watermark') {
    controls = `<div class="calc-form cols-2"><div class="field"><label for="imgWmText">${zh ? '水印文字' : 'Watermark text'}</label><div class="input-row"><input id="imgWmText" type="text" value="© netcn.org" autocomplete="off"></div></div><div class="field"><label for="imgWmPosition">${zh ? '位置' : 'Position'}</label><div class="input-row"><select id="imgWmPosition"><option value="tl">${zh ? '左上' : 'Top left'}</option><option value="tc">${zh ? '中上' : 'Top center'}</option><option value="tr">${zh ? '右上' : 'Top right'}</option><option value="ml">${zh ? '左中' : 'Middle left'}</option><option value="mc" selected>${zh ? '居中' : 'Center'}</option><option value="mr">${zh ? '右中' : 'Middle right'}</option><option value="bl">${zh ? '左下' : 'Bottom left'}</option><option value="bc">${zh ? '中下' : 'Bottom center'}</option><option value="br">${zh ? '右下' : 'Bottom right'}</option></select></div></div><div class="field"><label for="imgWmOpacity">${zh ? '透明度' : 'Opacity'} <span id="imgWmOpacityVal">60%</span></label><input id="imgWmOpacity" type="range" min="10" max="100" value="60"></div><div class="field"><label for="imgWmSize">${zh ? '字号（图宽 %）' : 'Size (% of width)'} <span id="imgWmSizeVal">5%</span></label><input id="imgWmSize" type="range" min="2" max="12" value="5"></div><div class="field"><label for="imgWmColor">${zh ? '颜色' : 'Color'}</label><div class="input-row"><input id="imgWmColor" type="color" value="#ffffff"></div></div></div><div class="calc-form cols-1">${format()}</div>`;
  }

  return `<section class="card card-pad calc-card" data-image-tool="${tool.id}">
  <div class="card-kicker">${zh ? '图片工具' : 'IMAGE TOOL'}</div>
  <h2>${zh ? '选择图片后开始' : 'Choose an image to start'}</h2>
  ${drop}
  ${stage}
  ${controls}
  ${err}
  ${footer}
  <script type="application/json" id="image-config">${JSON.stringify({ tool: tool.id })}</script>
</section>`;
}

function pdfCalculator(tool, lang) {
  const zh = !isEn(lang);
  const err = `<div class="calc-error" id="pdfError" hidden></div>`;
  const footer = `<div class="converter-foot"><div class="formula" id="pdfOutMeta">—</div><button class="btn" id="pdfDownload" type="button" disabled>${zh ? '下载 PDF' : 'Download PDF'}</button></div>`;
  const meta = `<p class="calc-note" id="pdfMeta">${zh ? '尚未选择文件' : 'No file selected'}</p>`;
  const dropSingle = `<label class="file-drop"><input id="pdfFile" type="file" accept="application/pdf"><span class="file-drop-ic">${icon('files')}</span><strong>${zh ? '选择 PDF' : 'Choose a PDF'}</strong><span>${zh ? 'PDF 文件 · 不上传' : 'PDF file · no upload'}</span></label>`;
  const dropMulti = (id, accept, title, sub) => `<label class="file-drop"><input id="${id}" type="file" multiple accept="${accept}"><span class="file-drop-ic">${icon('files')}</span><strong>${title}</strong><span>${sub}</span></label><ul class="file-list" id="pdfList"></ul>`;

  let form = '';
  if (tool.id === 'pdf-merge') {
    form = `${dropMulti('pdfFiles', 'application/pdf', zh ? '选择多个 PDF' : 'Choose PDFs', zh ? '按列表顺序合并 · 不上传' : 'Merge in list order · no upload')}
    <div class="text-actions"><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '合并 PDF' : 'Merge PDFs'}</button><button class="btn" id="pdfClear" type="button">${zh ? '清空' : 'Clear'}</button></div>`;
  } else if (tool.id === 'pdf-split') {
    form = `${dropSingle}${meta}
    <div class="calc-form cols-2"><div class="field"><label for="pdfRange">${zh ? '页码范围（如 2-5 或 1,3,7）' : 'Page range (e.g. 2-5 or 1,3,7)'}</label><div class="input-row"><input id="pdfRange" type="text" placeholder="2-5"></div></div><div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '提取页面' : 'Extract pages'}</button></div></div>`;
  } else if (tool.id === 'pdf-rotate') {
    form = `${dropSingle}${meta}
    <div class="calc-form cols-2"><div class="field"><label for="pdfAngle">${zh ? '顺时针旋转' : 'Rotate clockwise'}</label><div class="input-row"><select id="pdfAngle"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></div></div><div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '旋转并生成' : 'Rotate and create'}</button></div></div>`;
  } else if (tool.id === 'pdf-remove-pages') {
    form = `${dropSingle}${meta}
    <div class="calc-form cols-2"><div class="field"><label for="pdfRange">${zh ? '要删除的页码（如 2,5-7）' : 'Pages to delete (e.g. 2,5-7)'}</label><div class="input-row"><input id="pdfRange" type="text" placeholder="2,5-7"></div></div><div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '删除页面' : 'Remove pages'}</button></div></div>`;
  } else if (tool.id === 'pdf-page-numbers') {
    form = `${dropSingle}${meta}
    <div class="calc-form cols-3"><div class="field"><label for="pdfStart">${zh ? '起始页码' : 'Start number'}</label><div class="input-row"><input id="pdfStart" type="number" min="1" step="1" value="1"></div></div><div class="field"><label for="pdfPos">${zh ? '位置' : 'Position'}</label><div class="input-row"><select id="pdfPos"><option value="bc">${zh ? '底部居中' : 'Bottom center'}</option><option value="br">${zh ? '底部右侧' : 'Bottom right'}</option><option value="tc">${zh ? '顶部居中' : 'Top center'}</option></select></div></div><div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '添加页码' : 'Add numbers'}</button></div></div>`;
  } else if (tool.id === 'pdf-watermark') {
    form = `${dropSingle}${meta}
    <div class="calc-form cols-2"><div class="field"><label for="pdfWmText">${zh ? '水印文字' : 'Watermark text'}</label><div class="input-row"><input id="pdfWmText" type="text" value="CONFIDENTIAL" autocomplete="off"></div></div><div class="field"><label for="pdfWmOpacity">${zh ? '透明度' : 'Opacity'} <span id="pdfWmOpacityVal">15%</span></label><input id="pdfWmOpacity" type="range" min="5" max="50" value="15"></div><div class="field"><label for="pdfWmSize">${zh ? '字号' : 'Font size'} <span id="pdfWmSizeVal">48</span></label><input id="pdfWmSize" type="range" min="20" max="96" value="48"></div><div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '添加水印' : 'Add watermark'}</button></div></div>`;
  } else if (tool.id === 'image-to-pdf') {
    form = `${dropMulti('pdfImages', 'image/*', zh ? '选择多张图片' : 'Choose images', zh ? '按列表顺序生成 PDF · 不上传' : 'Create a PDF in list order · no upload')}
    <div class="calc-form cols-2"><div class="field"><label for="pdfPageSize">${zh ? '页面尺寸' : 'Page size'}</label><div class="input-row"><select id="pdfPageSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="fit">${zh ? '按图片原尺寸' : 'Fit to image'}</option></select></div></div><div class="field"><label for="pdfMargin">${zh ? '页边距' : 'Margin'}</label><div class="input-row"><select id="pdfMargin"><option value="0">0 mm</option><option value="10" selected>10 mm</option><option value="20">20 mm</option></select></div></div></div>
    <div class="text-actions"><button class="btn btn-primary" id="pdfRun" type="button">${zh ? '生成 PDF' : 'Create PDF'}</button><button class="btn" id="pdfClear" type="button">${zh ? '清空' : 'Clear'}</button></div>`;
  }

  return `<section class="card card-pad calc-card" data-pdf-tool="${tool.id}">
  <div class="card-kicker">${zh ? 'PDF 工具' : 'PDF TOOL'}</div>
  <h2>${zh ? '文件在浏览器本地处理' : 'Files are processed locally'}</h2>
  ${form}
  ${err}
  ${footer}
  <script type="application/json" id="pdf-config">${JSON.stringify({ tool: tool.id })}</script>
</section>`;
}

function generateFileTool(tool, kind) {
  for (const lang of ['zh', 'en']) {
    const pagePath = tool.slug;
    const title = `${label({ zh: tool.zh, en: tool.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(tool.intro, lang);
    const all = kind === 'image' ? IMAGE_TOOLS : PDF_TOOLS;
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['files', isEn(lang) ? 'Files' : '图片 / PDF'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]))}
${pageHead({
  lang,
  kicker: isEn(lang) ? 'FILE TOOL' : '文件工具',
  title: label({ zh: tool.zh, en: tool.en }, lang),
  lead: esc(desc),
  meta: [metaChip(isEn(lang) ? 'Local processing' : '本地处理'), metaChip(isEn(lang) ? 'No upload' : '不上传'), metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)]
})}
<div class="tool-layout">
  ${kind === 'image' ? imageCalculator(tool, lang) : pdfCalculator(tool, lang)}
  <aside class="side-stack">${notesCard(lang, label(tool.notes, lang))}${sourceCard(lang, tool.sources)}</aside>
</div>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'HOW IT WORKS' : '怎么处理'}</div><h2>${isEn(lang) ? 'Good to know' : '使用提示'}</h2><p>${esc(label(tool.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(tool.faq, lang)}</section>
</div>
${relatedLinks(all.filter((x) => x.id !== tool.id).map((x) => ({ path: x.slug, title: { zh: x.zh, en: x.en }, code: kind.toUpperCase() })), lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['files', 'Files'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(tool.faq, lang)].filter(Boolean);
    const scripts = kind === 'image'
      ? [`/assets/image-tools.js?v=${ASSET}`]
      : [`/assets/vendor/pdf-lib.min.js?v=${ASSET}`, `/assets/pdf-tools.js?v=${ASSET}`];
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts, jsonld, activeHub: 'files' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function genericCalc(tool, lang) {
  const zh = !isEn(lang);
  const ui = tool.ui;
  const text = (x) => label(x, lang);
  const field = (spec) => {
    const id = spec.id;
    let control;
    if (spec.type === 'select') {
      control = `<div class="input-row"><select id="${id}">${spec.options.map((o) => `<option value="${esc(o.value)}"${o.selected ? ' selected' : ''}>${esc(text(o.label))}</option>`).join('')}</select></div>`;
    } else if (spec.type === 'date' || spec.type === 'time' || spec.type === 'text') {
      control = `<div class="input-row"><input id="${id}" type="${spec.type}"${spec.value != null ? ` value="${esc(spec.value)}"` : ''} autocomplete="off"></div>`;
    } else if (spec.type === 'textarea') {
      const value = spec.value && typeof spec.value === 'object' ? text(spec.value) : (spec.value || '');
      control = `<textarea id="${id}" class="text-area code" rows="${spec.rows || 5}">${esc(value)}</textarea>`;
    } else {
      const min = spec.min != null ? ` min="${esc(spec.min)}"` : '';
      const max = spec.max != null ? ` max="${esc(spec.max)}"` : '';
      control = `<div class="input-row"><input id="${id}" type="number" inputmode="decimal"${min}${max} step="${esc(spec.step || 'any')}" value="${esc(spec.value)}"></div>`;
    }
    return `<div class="field"><label for="${id}">${esc(text(spec.label))}</label>${control}</div>`;
  };
  const big = ui.big || {};
  const unit = big.unit && text(big.unit) ? `<span>${esc(text(big.unit))}</span>` : '';
  const table = ui.table
    ? `<div class="table-wrap" style="margin-top:16px"><table class="data-table"><thead><tr>${ui.table.head.map((h) => `<th>${esc(text(h))}</th>`).join('')}</tr></thead><tbody id="${ui.table.bodyId}"></tbody></table></div>`
    : '';
  return `<section class="card card-pad calc-card" data-calc-tool="${tool.id}">
  <div class="card-kicker">${zh ? '计算器' : 'CALCULATOR'}</div>
  <h2>${esc(text(ui.title))}</h2>
  <div class="calc-form cols-${ui.cols || 2}">${(ui.fields || []).map(field).join('')}</div>
  <div class="calc-error" id="${tool.id}Error" hidden></div>
  <div class="calc-result">
    <div class="calc-big${big.text ? ' is-text' : ''}"><strong id="${big.id}">—</strong>${unit}</div>
    <div class="calc-stats">${(ui.stats || []).map((s) => `<div><span>${esc(text(s.label))}</span><strong id="${s.id}">—</strong></div>`).join('')}</div>
  </div>
  ${table}
  <script type="application/json" id="calc-config">${JSON.stringify({ tool: tool.id })}</script>
</section>`;
}

function calcCalculator(tool, lang) {
  const zh = !isEn(lang);
  if (tool.ui) return genericCalc(tool, lang);
  const open = () => `<section class="card card-pad calc-card" data-calc-tool="${tool.id}">
  <div class="card-kicker">${zh ? '计算器' : 'CALCULATOR'}</div>`;
  const config = `<script type="application/json" id="calc-config">${JSON.stringify({ tool: tool.id })}</script>
</section>`;
  const err = (id) => `<div class="calc-error" id="${id}" hidden></div>`;
  const num = (id, value, step = 'any', min = '0') => `<div class="input-row"><input id="${id}" type="number" inputmode="decimal" min="${min}" step="${step}" value="${value}"></div>`;
  const select = (id, options) => `<div class="input-row"><select id="${id}">${options}</select></div>`;

  if (tool.id === 'loan') {
    return `${open()}
  <h2>${zh ? '算月供和总利息' : 'Payment and total interest'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="loanAmount">${zh ? '贷款金额（元）' : 'Loan amount'}</label>${num('loanAmount', '1000000')}</div>
    <div class="field"><label for="loanRate">${zh ? '年利率（%）' : 'Annual rate (%)'}</label>${num('loanRate', '3.1', '0.01')}</div>
    <div class="field"><label for="loanYears">${zh ? '期限（年）' : 'Term (years)'}</label>${num('loanYears', '30', '1', '1')}</div>
    <div class="field"><label for="loanMethod">${zh ? '还款方式' : 'Repayment method'}</label>${select('loanMethod', `<option value="equal-payment">${zh ? '等额本息' : 'Equal payment'}</option><option value="equal-principal">${zh ? '等额本金' : 'Equal principal'}</option>`)}</div>
  </div>
  ${err('loanError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="loanMonthly">—</strong><span>${zh ? '元 / 月' : 'per month'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '总利息' : 'Total interest'}</span><strong id="loanTotalInterest">—</strong></div>
      <div><span>${zh ? '还款总额' : 'Total payment'}</span><strong id="loanTotal">—</strong></div>
      <div><span>${zh ? '首月 / 末月' : 'First / last month'}</span><strong id="loanFirstLast">—</strong></div>
    </div>
  </div>
  <div class="table-wrap" style="margin-top:16px"><table class="data-table"><thead><tr><th>${zh ? '年份' : 'Year'}</th><th>${zh ? '年供' : 'Paid'}</th><th>${zh ? '本金' : 'Principal'}</th><th>${zh ? '利息' : 'Interest'}</th><th>${zh ? '剩余本金' : 'Balance'}</th></tr></thead><tbody id="loanTable"></tbody></table></div>
  ${config}`;
  }

  if (tool.id === 'compound') {
    return `${open()}
  <h2>${zh ? '看复利增长' : 'See compound growth'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="compInitial">${zh ? '初始本金（元）' : 'Initial amount'}</label>${num('compInitial', '100000')}</div>
    <div class="field"><label for="compMonthly">${zh ? '每月追加（元）' : 'Monthly contribution'}</label>${num('compMonthly', '2000')}</div>
    <div class="field"><label for="compRate">${zh ? '年利率（%）' : 'Annual rate (%)'}</label>${num('compRate', '3.5', '0.01')}</div>
    <div class="field"><label for="compYears">${zh ? '年限（年）' : 'Years'}</label>${num('compYears', '20', '1', '1')}</div>
    <div class="field"><label for="compFreq">${zh ? '复利频率' : 'Compounding'}</label>${select('compFreq', `<option value="12">${zh ? '每月' : 'Monthly'}</option><option value="4">${zh ? '每季' : 'Quarterly'}</option><option value="1">${zh ? '每年' : 'Yearly'}</option>`)}</div>
  </div>
  ${err('compError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="compFinal">—</strong><span>${zh ? '元' : 'balance'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '累计投入' : 'Contributions'}</span><strong id="compContrib">—</strong></div>
      <div><span>${zh ? '利息收益' : 'Interest'}</span><strong id="compInterest">—</strong></div>
      <div><span>${zh ? '终值 / 投入' : 'Final / contributed'}</span><strong id="compMultiple">—</strong></div>
    </div>
  </div>
  <div class="table-wrap" style="margin-top:16px"><table class="data-table"><thead><tr><th>${zh ? '年末' : 'Year'}</th><th>${zh ? '累计投入' : 'Contributed'}</th><th>${zh ? '余额' : 'Balance'}</th><th>${zh ? '利息' : 'Interest'}</th></tr></thead><tbody id="compTable"></tbody></table></div>
  ${config}`;
  }

  if (tool.id === 'discount') {
    return `${open()}
  <h2>${zh ? '算实付和人均' : 'Final price and per person'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="discPrice">${zh ? '原价（元）' : 'Original price'}</label>${num('discPrice', '299')}</div>
    <div class="field"><label for="discPercent">${zh ? '折扣百分比（减 20%）' : 'Discount percent (20% off)'}</label>${num('discPercent', '20', '0.1')}</div>
    <div class="field"><label for="discCoupon">${zh ? '优惠券（元）' : 'Coupon amount'}</label>${num('discCoupon', '0')}</div>
    <div class="field"><label for="discPeople">${zh ? '人数' : 'People'}</label>${num('discPeople', '1', '1', '1')}</div>
  </div>
  ${err('discError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="discFinal">—</strong><span>${zh ? '元' : 'final'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '节省' : 'Saved'}</span><strong id="discSaved">—</strong></div>
      <div><span>${zh ? '实付比例' : 'Paid ratio'}</span><strong id="discPaidRatio">—</strong></div>
      <div><span>${zh ? '人均' : 'Per person'}</span><strong id="discPerPerson">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'unit-price') {
    return `${open()}
  <h2>${zh ? '哪个更便宜？' : 'Which is cheaper?'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="upPriceA">${zh ? '商品 A 价格' : 'Product A price'}</label>${num('upPriceA', '19.9')}</div>
    <div class="field"><label for="upQtyA">${zh ? '商品 A 数量（克/毫升/片）' : 'Product A quantity'}</label>${num('upQtyA', '500')}</div>
    <div class="field"><label for="upPriceB">${zh ? '商品 B 价格' : 'Product B price'}</label>${num('upPriceB', '29.9')}</div>
    <div class="field"><label for="upQtyB">${zh ? '商品 B 数量（同单位）' : 'Product B quantity (same unit)'}</label>${num('upQtyB', '750')}</div>
  </div>
  ${err('upError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="upCheaper">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? 'A 单位价格' : 'A unit price'}</span><strong id="upUnitA">—</strong></div>
      <div><span>${zh ? 'B 单位价格' : 'B unit price'}</span><strong id="upUnitB">—</strong></div>
      <div><span>${zh ? '便宜多少' : 'Difference'}</span><strong id="upDiff">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'bmi') {
    return `${open()}
  <h2>${zh ? '算 BMI' : 'Calculate BMI'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="bmiHeight">${zh ? '身高（cm）' : 'Height (cm)'}</label>${num('bmiHeight', '170', '0.1', '50')}</div>
    <div class="field"><label for="bmiWeight">${zh ? '体重（kg）' : 'Weight (kg)'}</label>${num('bmiWeight', '65', '0.1', '10')}</div>
  </div>
  ${err('bmiError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="bmiValue">—</strong><span>BMI</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '分类' : 'Category'}</span><strong id="bmiCategory">—</strong></div>
      <div><span>${zh ? '该身高健康体重' : 'Healthy weight range'}</span><strong id="bmiRange">—</strong></div>
      <div><span>${zh ? '公式' : 'Formula'}</span><strong>kg ÷ m²</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'bmr') {
    return `${open()}
  <h2>${zh ? '估算每日消耗' : 'Estimate daily energy'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="bmrGender">${zh ? '性别' : 'Sex'}</label>${select('bmrGender', `<option value="male">${zh ? '男' : 'Male'}</option><option value="female">${zh ? '女' : 'Female'}</option>`)}</div>
    <div class="field"><label for="bmrAge">${zh ? '年龄' : 'Age'}</label>${num('bmrAge', '30', '1', '10')}</div>
    <div class="field"><label for="bmrHeight">${zh ? '身高（cm）' : 'Height (cm)'}</label>${num('bmrHeight', '170', '0.1', '100')}</div>
    <div class="field"><label for="bmrWeight">${zh ? '体重（kg）' : 'Weight (kg)'}</label>${num('bmrWeight', '65', '0.1', '20')}</div>
    <div class="field"><label for="bmrActivity">${zh ? '活动水平' : 'Activity level'}</label>${select('bmrActivity', `<option value="1.2">${zh ? '久坐（1.2）' : 'Sedentary (1.2)'}</option><option value="1.375">${zh ? '轻度（1.375）' : 'Light (1.375)'}</option><option value="1.55" selected>${zh ? '中度（1.55）' : 'Moderate (1.55)'}</option><option value="1.725">${zh ? '高度（1.725）' : 'Very active (1.725)'}</option><option value="1.9">${zh ? '极高（1.9）' : 'Extreme (1.9)'}</option>`)}</div>
  </div>
  ${err('bmrError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="bmrBmr">—</strong><span>kcal BMR</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '每日总消耗 TDEE' : 'Daily TDEE'}</span><strong id="bmrTdee">—</strong></div>
      <div><span>${zh ? '减脂 −15%' : 'Cut −15%'}</span><strong id="bmrCut">—</strong></div>
      <div><span>${zh ? '维持' : 'Maintain'}</span><strong id="bmrMaintain">—</strong></div>
      <div><span>${zh ? '增肌 +10%' : 'Bulk +10%'}</span><strong id="bmrBulk">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'body-fat') {
    return `${open()}
  <h2>${zh ? '用围度估算体脂' : 'Estimate body fat from measurements'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="bfGender">${zh ? '性别' : 'Sex'}</label>${select('bfGender', `<option value="male">${zh ? '男' : 'Male'}</option><option value="female">${zh ? '女' : 'Female'}</option>`)}</div>
    <div class="field"><label for="bfHeight">${zh ? '身高（cm）' : 'Height (cm)'}</label>${num('bfHeight', '170', '0.1', '100')}</div>
    <div class="field"><label for="bfWeight">${zh ? '体重（kg）' : 'Weight (kg)'}</label>${num('bfWeight', '65', '0.1', '20')}</div>
    <div class="field"><label for="bfNeck">${zh ? '颈围（cm）' : 'Neck (cm)'}</label>${num('bfNeck', '38', '0.1', '20')}</div>
    <div class="field"><label for="bfWaist">${zh ? '腰围（cm）' : 'Waist (cm)'}</label>${num('bfWaist', '80', '0.1', '40')}</div>
    <div class="field" id="bfHipField" hidden><label for="bfHip">${zh ? '臀围（cm，女性）' : 'Hip (cm, female)'}</label>${num('bfHip', '95', '0.1', '40')}</div>
  </div>
  ${err('bfError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="bfPercent">—</strong><span>%</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '脂肪量' : 'Fat mass'}</span><strong id="bfFatMass">—</strong></div>
      <div><span>${zh ? '瘦体重' : 'Lean mass'}</span><strong id="bfLeanMass">—</strong></div>
      <div><span>${zh ? '参考分类' : 'Reference category'}</span><strong id="bfCategory">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'pregnancy') {
    return `${open()}
  <h2>${zh ? '估算预产期' : 'Estimate the due date'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="pregLmp">${zh ? '末次月经第一天' : 'First day of last period'}</label><div class="input-row"><input id="pregLmp" type="date"></div></div>
    <div class="field"><label for="pregCycle">${zh ? '平均周期（天）' : 'Average cycle (days)'}</label>${num('pregCycle', '28', '1', '20')}</div>
  </div>
  ${err('pregError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="pregDue">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '当前孕周' : 'Gestational age'}</span><strong id="pregWeek">—</strong></div>
      <div><span>${zh ? '孕期阶段' : 'Trimester'}</span><strong id="pregTrimester">—</strong></div>
      <div><span>${zh ? '距离预产期' : 'Days remaining'}</span><strong id="pregDaysLeft">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'percentage') {
    return `${open()}
  <h2>${zh ? '三种百分比算法' : 'Three percentage calculators'}</h2>
  <div class="calc-subsection"><h3>${zh ? '1. X% 的 Y 是多少' : '1. What is X% of Y'}</h3><div class="calc-form cols-2"><div class="field"><label for="pctA">${zh ? '百分比 X（%）' : 'Percent X (%)'}</label>${num('pctA', '20')}</div><div class="field"><label for="pctB">${zh ? '数值 Y' : 'Value Y'}</label>${num('pctB', '150')}</div></div><div class="calc-inline"><span>${zh ? '结果' : 'Result'}</span><strong id="pctResultA">—</strong></div></div>
  <div class="calc-subsection"><h3>${zh ? '2. X 是 Y 的百分之几' : '2. What percent is X of Y'}</h3><div class="calc-form cols-2"><div class="field"><label for="pctX">${zh ? '数值 X' : 'Value X'}</label>${num('pctX', '30')}</div><div class="field"><label for="pctY">${zh ? '总数 Y' : 'Total Y'}</label>${num('pctY', '150')}</div></div><div class="calc-inline"><span>${zh ? '结果' : 'Result'}</span><strong id="pctResultB">—</strong></div></div>
  <div class="calc-subsection"><h3>${zh ? '3. 从 X 到 Y 变化多少' : '3. Percent change from X to Y'}</h3><div class="calc-form cols-2"><div class="field"><label for="pctFrom">${zh ? '原值 X' : 'Original X'}</label>${num('pctFrom', '100')}</div><div class="field"><label for="pctTo">${zh ? '新值 Y' : 'New Y'}</label>${num('pctTo', '120')}</div></div><div class="calc-inline"><span>${zh ? '结果' : 'Result'}</span><strong id="pctResultC">—</strong></div></div>
  ${config}`;
  }

  if (tool.id === 'paint') {
    return `${open()}
  <h2>${zh ? '估算墙漆用量' : 'Estimate wall paint'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="paintLength">${zh ? '房间长（m）' : 'Length (m)'}</label>${num('paintLength', '5', '0.1', '0.1')}</div>
    <div class="field"><label for="paintWidth">${zh ? '房间宽（m）' : 'Width (m)'}</label>${num('paintWidth', '4', '0.1', '0.1')}</div>
    <div class="field"><label for="paintHeight">${zh ? '层高（m）' : 'Height (m)'}</label>${num('paintHeight', '2.8', '0.1', '0.1')}</div>
    <div class="field"><label for="paintCoats">${zh ? '涂刷遍数' : 'Coats'}</label>${num('paintCoats', '2', '1', '1')}</div>
    <div class="field"><label for="paintCoverage">${zh ? '涂布率（m²/L/遍）' : 'Coverage (m²/L/coat)'}</label>${num('paintCoverage', '10', '0.1', '1')}</div>
    <div class="field"><label for="paintOpenings">${zh ? '门窗面积（m²）' : 'Doors/windows (m²)'}</label>${num('paintOpenings', '3', '0.1')}</div>
  </div>
  <label class="check-row"><input id="paintCeiling" type="checkbox"> <span>${zh ? '包含天花板' : 'Include ceiling'}</span></label>
  ${err('paintError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="paintLiters">—</strong><span>${zh ? '升' : 'liters'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '涂刷面积' : 'Paint area'}</span><strong id="paintArea">—</strong></div>
      <div><span>${zh ? '5L 桶数' : '5 L cans'}</span><strong id="paintCans">—</strong></div>
      <div><span>${zh ? '建议多买' : 'Suggested extra'}</span><strong id="paintExtra">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'tip') {
    return `${open()}
  <h2>${zh ? '算小费和人均' : 'Tip and per-person total'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="tipBill">${zh ? '账单金额' : 'Bill amount'}</label>${num('tipBill', '300')}</div>
    <div class="field"><label for="tipRate">${zh ? '小费比例（%）' : 'Tip (%)'}</label>${num('tipRate', '15', '0.1')}</div>
    <div class="field"><label for="tipPeople">${zh ? '人数' : 'People'}</label>${num('tipPeople', '2', '1', '1')}</div>
  </div>
  ${err('tipError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="tipAmount">—</strong><span>${zh ? '小费' : 'tip'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '总额' : 'Total'}</span><strong id="tipTotal">—</strong></div>
      <div><span>${zh ? '人均' : 'Per person'}</span><strong id="tipPerPerson">—</strong></div>
      <div><span>${zh ? '小费比例' : 'Tip rate'}</span><strong id="tipPercent">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'tax') {
    return `${open()}
  <h2>${zh ? '含税与不含税互换' : 'Add or remove tax'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="taxAmount">${zh ? '金额' : 'Amount'}</label>${num('taxAmount', '100')}</div>
    <div class="field"><label for="taxRate">${zh ? '税率（%）' : 'Tax rate (%)'}</label>${num('taxRate', '13', '0.1')}</div>
    <div class="field"><label for="taxMode">${zh ? '计算方向' : 'Direction'}</label>${select('taxMode', `<option value="add">${zh ? '不含税 → 含税' : 'Net → gross'}</option><option value="remove">${zh ? '含税 → 不含税' : 'Gross → net'}</option>`)}</div>
  </div>
  ${err('taxError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="taxValue">—</strong><span>${zh ? '税额' : 'tax'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '不含税价' : 'Net price'}</span><strong id="taxNet">—</strong></div>
      <div><span>${zh ? '含税价' : 'Gross price'}</span><strong id="taxGross">—</strong></div>
      <div><span>${zh ? '税率' : 'Rate'}</span><strong id="taxRateOut">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'electricity') {
    return `${open()}
  <h2>${zh ? '估算耗电和电费' : 'Estimate energy and cost'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="elecWatts">${zh ? '功率（W）' : 'Power (W)'}</label>${num('elecWatts', '2000', '1', '1')}</div>
    <div class="field"><label for="elecHours">${zh ? '每天使用（小时）' : 'Hours per day'}</label>${num('elecHours', '8', '0.1')}</div>
    <div class="field"><label for="elecDays">${zh ? '天数' : 'Days'}</label>${num('elecDays', '30', '1', '1')}</div>
    <div class="field"><label for="elecPrice">${zh ? '电价（元/kWh）' : 'Price per kWh'}</label>${num('elecPrice', '0.6', '0.01')}</div>
  </div>
  ${err('elecError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="elecKwh">—</strong><span>kWh</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '电费' : 'Cost'}</span><strong id="elecCost">—</strong></div>
      <div><span>${zh ? '每天耗电' : 'kWh per day'}</span><strong id="elecKwhDay">—</strong></div>
      <div><span>${zh ? '每天电费' : 'Cost per day'}</span><strong id="elecCostDay">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'fuel-cost') {
    return `${open()}
  <h2>${zh ? '估算油费' : 'Estimate fuel cost'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="fuelDist">${zh ? '里程（km）' : 'Distance (km)'}</label>${num('fuelDist', '500', '1')}</div>
    <div class="field"><label for="fuelCons">${zh ? '油耗（L/100km）' : 'Consumption (L/100km)'}</label>${num('fuelCons', '8', '0.1')}</div>
    <div class="field"><label for="fuelPrice">${zh ? '油价（元/L）' : 'Fuel price per L'}</label>${num('fuelPrice', '8', '0.01')}</div>
  </div>
  ${err('fuelError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="fuelCost">—</strong><span>${zh ? '油费' : 'fuel cost'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '耗油量' : 'Fuel used'}</span><strong id="fuelLiters">—</strong></div>
      <div><span>${zh ? '每公里' : 'Per km'}</span><strong id="fuelPerKm">—</strong></div>
      <div><span>${zh ? '每 100 km' : 'Per 100 km'}</span><strong id="fuelPer100">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'pace') {
    return `${open()}
  <h2>${zh ? '算配速和速度' : 'Pace and speed'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="paceDist">${zh ? '距离（km）' : 'Distance (km)'}</label>${num('paceDist', '10', '0.01', '0.01')}</div>
    <div class="field"><label>${zh ? '时间' : 'Time'}</label><div class="calc-time-row"><input id="paceH" type="number" min="0" step="1" value="0" aria-label="${zh ? '小时' : 'Hours'}"><span>:</span><input id="paceM" type="number" min="0" max="59" step="1" value="50" aria-label="${zh ? '分钟' : 'Minutes'}"><span>:</span><input id="paceS" type="number" min="0" max="59" step="1" value="0" aria-label="${zh ? '秒' : 'Seconds'}"></div></div>
  </div>
  ${err('paceError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="pacePace">—</strong><span>${zh ? '分钟 / 公里' : 'min / km'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '时速' : 'Speed'}</span><strong id="paceSpeed">—</strong></div>
      <div><span>${zh ? '5K 用时' : '5K time'}</span><strong id="pace5k">—</strong></div>
      <div><span>${zh ? '10K 用时' : '10K time'}</span><strong id="pace10k">—</strong></div>
      <div><span>${zh ? '半马用时' : 'Half marathon'}</span><strong id="paceHalf">—</strong></div>
      <div><span>${zh ? '全马用时' : 'Marathon'}</span><strong id="paceFull">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'water') {
    return `${open()}
  <h2>${zh ? '估算每日饮水' : 'Estimate daily water'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="waterWeight">${zh ? '体重（kg）' : 'Weight (kg)'}</label>${num('waterWeight', '65', '0.1', '20')}</div>
    <div class="field"><label for="waterExercise">${zh ? '每天运动（分钟）' : 'Exercise per day (min)'}</label>${num('waterExercise', '30', '5')}</div>
    <div class="field"><label for="waterClimate">${zh ? '气候' : 'Climate'}</label>${select('waterClimate', `<option value="temperate">${zh ? '温和' : 'Temperate'}</option><option value="hot">${zh ? '炎热' : 'Hot'}</option>`)}</div>
  </div>
  ${err('waterError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="waterRange">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '约多少杯（250ml）' : '250 ml cups'}</span><strong id="waterCups">—</strong></div>
      <div><span>${zh ? '每公斤体重' : 'Per kg'}</span><strong id="waterPerKg">—</strong></div>
      <div><span>${zh ? '运动中额外' : 'Exercise extra'}</span><strong id="waterExerciseExtra">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'fraction') {
    return `${open()}
  <h2>${zh ? '约分与转换' : 'Simplify and convert'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="fracNum">${zh ? '分子' : 'Numerator'}</label>${num('fracNum', '3', '1')}</div>
    <div class="field"><label for="fracDen">${zh ? '分母' : 'Denominator'}</label>${num('fracDen', '4', '1')}</div>
  </div>
  ${err('fracError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="fracSimplified">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '小数' : 'Decimal'}</span><strong id="fracDecimal">—</strong></div>
      <div><span>${zh ? '百分比' : 'Percent'}</span><strong id="fracPercent">—</strong></div>
      <div><span>${zh ? '最大公约数' : 'GCD'}</span><strong id="fracGcd">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'statistics') {
    return `${open()}
  <h2>${zh ? '粘贴一组数字' : 'Paste a set of numbers'}</h2>
  <div class="field"><label for="statInput">${zh ? '数字（逗号、空格或换行分隔）' : 'Numbers (comma, space or newline separated)'}</label><textarea id="statInput" class="text-area code" rows="5" placeholder="12, 15, 18, 20, 22">12, 15, 18, 20, 22</textarea></div>
  ${err('statError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="statMean">—</strong><span>${zh ? '平均值' : 'mean'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '数量' : 'Count'}</span><strong id="statCount">—</strong></div>
      <div><span>${zh ? '总和' : 'Sum'}</span><strong id="statSum">—</strong></div>
      <div><span>${zh ? '中位数' : 'Median'}</span><strong id="statMedian">—</strong></div>
      <div><span>${zh ? '最小 / 最大' : 'Min / max'}</span><strong id="statMinMax">—</strong></div>
      <div><span>${zh ? '样本标准差' : 'Sample SD'}</span><strong id="statSd">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'base') {
    return `${open()}
  <h2>${zh ? '整数进制转换' : 'Convert an integer base'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="baseValue">${zh ? '数值' : 'Value'}</label><div class="input-row"><input id="baseValue" type="text" value="255" autocomplete="off" spellcheck="false"></div></div>
    <div class="field"><label for="baseFrom">${zh ? '原进制' : 'From base'}</label>${select('baseFrom', `<option value="10">${zh ? '十进制' : 'Decimal'}</option><option value="2">${zh ? '二进制' : 'Binary'}</option><option value="8">${zh ? '八进制' : 'Octal'}</option><option value="16">${zh ? '十六进制' : 'Hexadecimal'}</option>`)}</div>
  </div>
  ${err('baseError')}
  <div class="calc-result">
    <div class="calc-stats calc-stats-wide">
      <div><span>${zh ? '二进制' : 'Binary'}</span><strong id="baseBin">—</strong></div>
      <div><span>${zh ? '八进制' : 'Octal'}</span><strong id="baseOct">—</strong></div>
      <div><span>${zh ? '十进制' : 'Decimal'}</span><strong id="baseDec">—</strong></div>
      <div><span>${zh ? '十六进制' : 'Hexadecimal'}</span><strong id="baseHex">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'download-time') {
    return `${open()}
  <h2>${zh ? '估算下载时间' : 'Estimate download time'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="dlSize">${zh ? '文件大小' : 'File size'}</label><div class="calc-time-row"><input id="dlSize" type="number" min="0" step="any" value="1"><select id="dlSizeUnit"><option value="mb">MB</option><option value="gb">GB</option></select></div></div>
    <div class="field"><label for="dlSpeed">${zh ? '网络速度' : 'Network speed'}</label><div class="calc-time-row"><input id="dlSpeed" type="number" min="0" step="any" value="100"><select id="dlSpeedUnit"><option value="mbps">Mbps</option><option value="mbs">MB/s</option></select></div></div>
  </div>
  ${err('dlError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="dlTime">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '换算速度' : 'Effective speed'}</span><strong id="dlSpeedMb">—</strong></div>
      <div><span>${zh ? '文件大小' : 'File size'}</span><strong id="dlTotalMb">—</strong></div>
      <div><span>${zh ? '总比特' : 'Total bits'}</span><strong id="dlBits">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'savings-goal') {
    return `${open()}
  <h2>${zh ? '多久能存到目标' : 'How long to reach the goal'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="goalTarget">${zh ? '目标金额' : 'Target amount'}</label>${num('goalTarget', '100000')}</div>
    <div class="field"><label for="goalCurrent">${zh ? '当前存款' : 'Current savings'}</label>${num('goalCurrent', '20000')}</div>
    <div class="field"><label for="goalMonthly">${zh ? '每月存入' : 'Monthly deposit'}</label>${num('goalMonthly', '3000')}</div>
    <div class="field"><label for="goalRate">${zh ? '年利率（%）' : 'Annual rate (%)'}</label>${num('goalRate', '2', '0.01')}</div>
  </div>
  ${err('goalError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="goalMonths">—</strong><span>${zh ? '个月' : 'months'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '约合年数' : 'Years'}</span><strong id="goalYears">—</strong></div>
      <div><span>${zh ? '累计投入' : 'Contributions'}</span><strong id="goalContrib">—</strong></div>
      <div><span>${zh ? '利息收益' : 'Interest'}</span><strong id="goalInterest">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'installment') {
    return `${open()}
  <h2>${zh ? '估算分期月供' : 'Estimate installment payments'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="instAmount">${zh ? '商品金额' : 'Purchase amount'}</label>${num('instAmount', '6000')}</div>
    <div class="field"><label for="instDown">${zh ? '首付' : 'Down payment'}</label>${num('instDown', '0')}</div>
    <div class="field"><label for="instMonths">${zh ? '分期期数' : 'Months'}</label>${num('instMonths', '12', '1', '1')}</div>
    <div class="field"><label for="instFee">${zh ? '月费率（%）' : 'Monthly fee (%)'}</label>${num('instFee', '0.6', '0.01')}</div>
  </div>
  ${err('instError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="instMonthly">—</strong><span>${zh ? '元 / 月' : 'per month'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '分期本金' : 'Financed principal'}</span><strong id="instPrincipal">—</strong></div>
      <div><span>${zh ? '总手续费' : 'Total fees'}</span><strong id="instTotalFee">—</strong></div>
      <div><span>${zh ? '总支付' : 'Total paid'}</span><strong id="instTotal">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'tile') {
    return `${open()}
  <h2>${zh ? '估算瓷砖数量' : 'Estimate tile quantity'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="tileArea">${zh ? '铺贴面积（m²）' : 'Area (m²)'}</label>${num('tileArea', '30', '0.1', '0.1')}</div>
    <div class="field"><label for="tileL">${zh ? '瓷砖长（cm）' : 'Tile length (cm)'}</label>${num('tileL', '60', '0.1', '1')}</div>
    <div class="field"><label for="tileW">${zh ? '瓷砖宽（cm）' : 'Tile width (cm)'}</label>${num('tileW', '60', '0.1', '1')}</div>
    <div class="field"><label for="tileWaste">${zh ? '损耗率（%）' : 'Waste (%)'}</label>${num('tileWaste', '8', '1')}</div>
    <div class="field"><label for="tilePerBox">${zh ? '每箱片数' : 'Tiles per box'}</label>${num('tilePerBox', '4', '1', '1')}</div>
  </div>
  ${err('tileError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="tileCount">—</strong><span>${zh ? '片' : 'tiles'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '箱数' : 'Boxes'}</span><strong id="tileBoxes">—</strong></div>
      <div><span>${zh ? '含损耗面积' : 'Area with waste'}</span><strong id="tileCoverage">—</strong></div>
      <div><span>${zh ? '单片面积' : 'Tile area'}</span><strong id="tileOneArea">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'wallpaper') {
    return `${open()}
  <h2>${zh ? '估算壁纸卷数' : 'Estimate wallpaper rolls'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="wpArea">${zh ? '墙面面积（m²）' : 'Wall area (m²)'}</label>${num('wpArea', '40', '0.1', '0.1')}</div>
    <div class="field"><label for="wpWidth">${zh ? '卷宽（m）' : 'Roll width (m)'}</label>${num('wpWidth', '0.53', '0.01', '0.1')}</div>
    <div class="field"><label for="wpLength">${zh ? '卷长（m）' : 'Roll length (m)'}</label>${num('wpLength', '10', '0.1', '1')}</div>
    <div class="field"><label for="wpWaste">${zh ? '损耗率（%）' : 'Waste (%)'}</label>${num('wpWaste', '10', '1')}</div>
  </div>
  ${err('wpError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="wpRolls">—</strong><span>${zh ? '卷' : 'rolls'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '每卷面积' : 'Area per roll'}</span><strong id="wpPerRoll">—</strong></div>
      <div><span>${zh ? '含损耗面积' : 'Area with waste'}</span><strong id="wpTotalArea">—</strong></div>
      <div><span>${zh ? '实际覆盖' : 'Coverage'}</span><strong id="wpCoverage">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'floor') {
    return `${open()}
  <h2>${zh ? '估算地板数量' : 'Estimate flooring planks'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="floorArea">${zh ? '铺设面积（m²）' : 'Area (m²)'}</label>${num('floorArea', '50', '0.1', '0.1')}</div>
    <div class="field"><label for="floorL">${zh ? '地板长（cm）' : 'Plank length (cm)'}</label>${num('floorL', '121', '0.1', '1')}</div>
    <div class="field"><label for="floorW">${zh ? '地板宽（cm）' : 'Plank width (cm)'}</label>${num('floorW', '19', '0.1', '1')}</div>
    <div class="field"><label for="floorWaste">${zh ? '损耗率（%）' : 'Waste (%)'}</label>${num('floorWaste', '8', '1')}</div>
    <div class="field"><label for="floorPerBox">${zh ? '每箱片数' : 'Planks per box'}</label>${num('floorPerBox', '8', '1', '1')}</div>
  </div>
  ${err('floorError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="floorPlanks">—</strong><span>${zh ? '片' : 'planks'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '箱数' : 'Boxes'}</span><strong id="floorBoxes">—</strong></div>
      <div><span>${zh ? '含损耗面积' : 'Area with waste'}</span><strong id="floorCoverage">—</strong></div>
      <div><span>${zh ? '单片面积' : 'Plank area'}</span><strong id="floorOneArea">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'coffee') {
    return `${open()}
  <h2>${zh ? '算粉水比' : 'Calculate brew ratio'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="coffeeDose">${zh ? '咖啡粉（g）' : 'Coffee dose (g)'}</label>${num('coffeeDose', '15', '0.1', '1')}</div>
    <div class="field"><label for="coffeeRatio">${zh ? '粉水比 1 :' : 'Ratio 1 :'}</label>${num('coffeeRatio', '16', '0.1', '1')}</div>
    <div class="field"><label for="coffeeCup">${zh ? '每杯（ml）' : 'Cup size (ml)'}</label>${num('coffeeCup', '240', '1', '30')}</div>
  </div>
  ${err('coffeeError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="coffeeWater">—</strong><span>${zh ? '克水' : 'g water'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '约几杯' : 'Cups'}</span><strong id="coffeeCups">—</strong></div>
      <div><span>${zh ? '浓度参考' : 'Strength'}</span><strong id="coffeeStrength">—</strong></div>
      <div><span>${zh ? '每杯粉量' : 'Dose per cup'}</span><strong id="coffeePerCup">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'ppi') {
    return `${open()}
  <h2>${zh ? '算屏幕像素密度' : 'Calculate pixel density'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="ppiDiagonal">${zh ? '对角线（英寸）' : 'Diagonal (inches)'}</label>${num('ppiDiagonal', '27', '0.1', '1')}</div>
    <div class="field"><label for="ppiW">${zh ? '宽度（像素）' : 'Width (px)'}</label>${num('ppiW', '3840', '1', '1')}</div>
    <div class="field"><label for="ppiH">${zh ? '高度（像素）' : 'Height (px)'}</label>${num('ppiH', '2160', '1', '1')}</div>
  </div>
  ${err('ppiError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="ppiValue">—</strong><span>PPI</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '总像素' : 'Total pixels'}</span><strong id="ppiPixels">—</strong></div>
      <div><span>${zh ? '宽高比' : 'Aspect ratio'}</span><strong id="ppiRatio">—</strong></div>
      <div><span>${zh ? '每英寸像素' : 'Pixels per inch'}</span><strong id="ppiNote">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'color') {
    return `${open()}
  <h2>${zh ? 'HEX 颜色转换' : 'Convert a HEX color'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="colorHex">${zh ? 'HEX 颜色' : 'HEX color'}</label><div class="input-row"><input id="colorHex" type="text" value="#0e7490" autocomplete="off" spellcheck="false"></div></div>
    <div class="field"><label>${zh ? '预览' : 'Preview'}</label><span id="colorSwatch" class="color-swatch"></span></div>
  </div>
  ${err('colorError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="colorRgb">—</strong></div>
    <div class="calc-stats">
      <div><span>RGB</span><strong id="colorRgbText">—</strong></div>
      <div><span>HSL</span><strong id="colorHsl">—</strong></div>
      <div><span>${zh ? '相对亮度' : 'Luminance'}</span><strong id="colorLum">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'dice') {
    return `${open()}
  <h2>${zh ? '掷骰子' : 'Roll dice'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="diceCount">${zh ? '数量（1–10）' : 'Count (1–10)'}</label>${num('diceCount', '2', '1', '1')}</div>
    <div class="field"><label for="diceSides">${zh ? '面数' : 'Sides'}</label>${select('diceSides', '<option value="4">D4</option><option value="6" selected>D6</option><option value="8">D8</option><option value="10">D10</option><option value="12">D12</option><option value="20">D20</option>')}</div>
    <div class="field"><label for="diceMod">${zh ? '修正值' : 'Modifier'}</label>${num('diceMod', '0', '1', '-99')}</div>
  </div>
  <div class="text-actions"><button class="btn btn-primary" id="diceRoll" type="button">${zh ? '掷骰子' : 'Roll'}</button></div>
  ${err('diceError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="diceTotal">—</strong><span>${zh ? '总和' : 'total'}</span></div>
    <div class="dice-results" id="diceResults"></div>
  </div>
  ${config}`;
  }

  if (tool.id === 'coin') {
    return `${open()}
  <h2>${zh ? '抛硬币' : 'Flip coins'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="coinCount">${zh ? '硬币数量（1–100）' : 'Coins (1–100)'}</label>${num('coinCount', '10', '1', '1')}</div>
    <div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="coinFlip" type="button">${zh ? '抛一次' : 'Flip'}</button></div>
  </div>
  ${err('coinError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="coinHeads">—</strong><span>${zh ? '正面' : 'heads'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '反面' : 'Tails'}</span><strong id="coinTails">—</strong></div>
      <div><span>${zh ? '正面比例' : 'Heads rate'}</span><strong id="coinRatio">—</strong></div>
      <div><span>${zh ? '总次数' : 'Total'}</span><strong id="coinTotal">—</strong></div>
    </div>
    <div class="coin-results" id="coinResults"></div>
  </div>
  ${config}`;
  }

  if (tool.id === 'recipe') {
    return `${open()}
  <h2>${zh ? '按份数缩放食材' : 'Scale ingredients by servings'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="recipeOriginal">${zh ? '原份数' : 'Original servings'}</label>${num('recipeOriginal', '4', '0.1', '0.1')}</div>
    <div class="field"><label for="recipeDesired">${zh ? '想做的份数' : 'Desired servings'}</label>${num('recipeDesired', '6', '0.1', '0.1')}</div>
  </div>
  <div class="field"><label for="recipeInput">${zh ? '食材（每行一个，数字会被缩放）' : 'Ingredients (one per line, first number scales)'}</label><textarea id="recipeInput" class="text-area code" rows="7">${zh ? '面粉 200 g\n牛奶 150 ml\n鸡蛋 2 个\n糖 30 g' : 'Flour 200 g\nMilk 150 ml\nEggs 2\nSugar 30 g'}</textarea></div>
  ${err('recipeError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="recipeFactor">—</strong><span>${zh ? '倍' : '× scale'}</span></div>
    <div class="field" style="margin-top:14px"><label for="recipeOutput">${zh ? '缩放结果' : 'Scaled ingredients'}</label><textarea id="recipeOutput" class="text-area code" rows="7" readonly></textarea></div>
  </div>
  ${config}`;
  }

  if (tool.id === 'oven') {
    return `${open()}
  <h2>${zh ? '换算烤箱温度' : 'Convert oven temperature'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="ovenValue">${zh ? '温度' : 'Temperature'}</label>${num('ovenValue', '180', '1')}</div>
    <div class="field"><label for="ovenUnit">${zh ? '单位' : 'Unit'}</label>${select('ovenUnit', `<option value="c">°C</option><option value="f">°F</option><option value="gas">${zh ? '燃气档位' : 'Gas mark'}</option>`)}</div>
  </div>
  <label class="check-row"><input id="ovenFan" type="checkbox"> <span>${zh ? '热风炉（约降 20°C）' : 'Fan oven (about 20°C lower)'}</span></label>
  ${err('ovenError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="ovenC">—</strong><span>°C</span></div>
    <div class="calc-stats">
      <div><span>°F</span><strong id="ovenF">—</strong></div>
      <div><span>${zh ? '燃气档位' : 'Gas mark'}</span><strong id="ovenGas">—</strong></div>
      <div><span>${zh ? '热风参考' : 'Fan reference'}</span><strong id="ovenFanC">—</strong></div>
    </div>
  </div>
  <div class="table-wrap" style="margin-top:16px"><table class="data-table"><thead><tr><th>Gas</th><th>°C</th><th>°F</th></tr></thead><tbody>${[['1','140','275'],['2','150','300'],['3','160','325'],['4','180','350'],['5','190','375'],['6','200','400'],['7','220','425'],['8','230','450'],['9','240','475']].map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join('')}</tbody></table></div>
  ${config}`;
  }

  if (tool.id === 'heart-rate') {
    return `${open()}
  <h2>${zh ? '估算训练心率' : 'Estimate training heart rate'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="hrAge">${zh ? '年龄' : 'Age'}</label>${num('hrAge', '30', '1', '10')}</div>
    <div class="field"><label for="hrRest">${zh ? '静息心率（次/分）' : 'Resting HR (bpm)'}</label>${num('hrRest', '60', '1', '30')}</div>
  </div>
  ${err('hrError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="hrMax">—</strong><span>bpm ${zh ? '最大心率' : 'max'}</span></div>
    <div class="calc-stats">
      <div><span>50–60%</span><strong id="hrZ1">—</strong></div>
      <div><span>60–70%</span><strong id="hrZ2">—</strong></div>
      <div><span>70–80%</span><strong id="hrZ3">—</strong></div>
      <div><span>80–90%</span><strong id="hrZ4">—</strong></div>
      <div><span>90–100%</span><strong id="hrZ5">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'steps') {
    return `${open()}
  <h2>${zh ? '步数换距离和消耗' : 'Steps to distance and calories'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="stepsCount">${zh ? '步数' : 'Steps'}</label>${num('stepsCount', '10000', '1', '1')}</div>
    <div class="field"><label for="stepsHeight">${zh ? '身高（cm）' : 'Height (cm)'}</label>${num('stepsHeight', '170', '0.1', '100')}</div>
    <div class="field"><label for="stepsWeight">${zh ? '体重（kg）' : 'Weight (kg)'}</label>${num('stepsWeight', '65', '0.1', '20')}</div>
  </div>
  ${err('stepsError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="stepsDistance">—</strong><span>km</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '估算消耗' : 'Calories'}</span><strong id="stepsCalories">—</strong></div>
      <div><span>${zh ? '步行时间' : 'Walking time'}</span><strong id="stepsTime">—</strong></div>
      <div><span>${zh ? '步长' : 'Stride'}</span><strong id="stepsStride">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'final-grade') {
    return `${open()}
  <h2>${zh ? '期末需要考多少' : 'What final score is needed'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="fgCurrent">${zh ? '当前成绩（%）' : 'Current grade (%)'}</label>${num('fgCurrent', '80', '0.1')}</div>
    <div class="field"><label for="fgTarget">${zh ? '目标成绩（%）' : 'Target grade (%)'}</label>${num('fgTarget', '90', '0.1')}</div>
    <div class="field"><label for="fgWeight">${zh ? '期末占比（%）' : 'Final weight (%)'}</label>${num('fgWeight', '30', '0.1', '1')}</div>
  </div>
  ${err('fgError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="fgNeeded">—</strong><span>%</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '当前成绩权重' : 'Current weight'}</span><strong id="fgCurrentWeight">—</strong></div>
      <div><span>${zh ? '目标与当前差' : 'Gap'}</span><strong id="fgGap">—</strong></div>
      <div><span>${zh ? '状态' : 'Status'}</span><strong id="fgStatus">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'aspect-ratio') {
    return `${open()}
  <h2>${zh ? '算宽高比并缩放' : 'Calculate ratio and scale'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="arW">${zh ? '原始宽' : 'Original width'}</label>${num('arW', '1920', '1', '1')}</div>
    <div class="field"><label for="arH">${zh ? '原始高' : 'Original height'}</label>${num('arH', '1080', '1', '1')}</div>
    <div class="field"><label for="arTW">${zh ? '目标宽度' : 'Target width'}</label>${num('arTW', '1280', '1', '0')}</div>
  </div>
  ${err('arError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="arRatio">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '小数比例' : 'Decimal ratio'}</span><strong id="arDecimal">—</strong></div>
      <div><span>${zh ? '目标高度' : 'Target height'}</span><strong id="arTargetH">—</strong></div>
      <div><span>${zh ? '缩放比例' : 'Scale'}</span><strong id="arScale">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'cagr') {
    return `${open()}
  <h2>${zh ? '算年复合增长率' : 'Calculate CAGR'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="cagrStart">${zh ? '期初值' : 'Start value'}</label>${num('cagrStart', '100', '0.01')}</div>
    <div class="field"><label for="cagrEnd">${zh ? '期末值' : 'End value'}</label>${num('cagrEnd', '200', '0.01')}</div>
    <div class="field"><label for="cagrYears">${zh ? '年数' : 'Years'}</label>${num('cagrYears', '5', '0.1', '0.01')}</div>
  </div>
  ${err('cagrError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="cagrValue">—</strong><span>% / ${zh ? '年' : 'yr'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '总增长' : 'Total growth'}</span><strong id="cagrTotal">—</strong></div>
      <div><span>${zh ? '期末 / 期初' : 'End / start'}</span><strong id="cagrMultiple">—</strong></div>
      <div><span>${zh ? '年数' : 'Years'}</span><strong id="cagrYearsOut">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'random-number') {
    return `${open()}
  <h2>${zh ? '生成随机整数' : 'Generate random integers'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="rnMin">${zh ? '最小值' : 'Minimum'}</label>${num('rnMin', '1', '1', '-999999')}</div>
    <div class="field"><label for="rnMax">${zh ? '最大值' : 'Maximum'}</label>${num('rnMax', '100', '1', '-999999')}</div>
    <div class="field"><label for="rnCount">${zh ? '数量' : 'Count'}</label>${num('rnCount', '5', '1', '1')}</div>
  </div>
  <label class="check-row"><input id="rnUnique" type="checkbox"> <span>${zh ? '不重复' : 'Unique'}</span></label>
  <div class="text-actions"><button class="btn btn-primary" id="rnRun" type="button">${zh ? '生成' : 'Generate'}</button></div>
  ${err('rnError')}
  <pre id="rnOutput" class="code-area" aria-live="polite"></pre>
  ${config}`;
  }

  if (tool.id === 'picker') {
    return `${open()}
  <h2>${zh ? '从名单中抽签' : 'Pick from a list'}</h2>
  <div class="field"><label for="pickList">${zh ? '候选项（每行一个）' : 'Options (one per line)'}</label><textarea id="pickList" class="text-area code" rows="7">${zh ? '火锅\n烧烤\n日料\n面馆\n轻食' : 'Pizza\nSushi\nBurgers\nNoodles\nSalad'}</textarea></div>
  <div class="calc-form cols-2">
    <div class="field"><label for="pickCount">${zh ? '抽取数量' : 'How many'}</label>${num('pickCount', '1', '1', '1')}</div>
    <div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="pickRun" type="button">${zh ? '抽签' : 'Pick'}</button></div>
  </div>
  ${err('pickError')}
  <div class="picker-result" id="pickResult">—</div>
  ${config}`;
  }

  if (tool.id === 'zodiac') {
    return `${open()}
  <h2>${zh ? '查星座和生肖' : 'Find zodiac signs'}</h2>
  <div class="calc-form cols-1">
    <div class="field"><label for="zodiacDate">${zh ? '出生日期' : 'Birth date'}</label><div class="input-row"><input id="zodiacDate" type="date"></div></div>
  </div>
  ${err('zodiacError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="zodiacWestern">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '西方星座' : 'Western sign'}</span><strong id="zodiacWesternText">—</strong></div>
      <div><span>${zh ? '中国生肖' : 'Chinese zodiac'}</span><strong id="zodiacChinese">—</strong></div>
  ${config}`;
  }

  if (tool.id === 'rps') {
    return `${open()}
  <h2>${zh ? '和电脑猜拳' : 'Play against the computer'}</h2>
  <div class="text-actions">
    <button class="btn btn-primary" type="button" data-rps="rock">${zh ? '石头' : 'Rock'}</button>
    <button class="btn btn-primary" type="button" data-rps="paper">${zh ? '布' : 'Paper'}</button>
    <button class="btn btn-primary" type="button" data-rps="scissors">${zh ? '剪刀' : 'Scissors'}</button>
  </div>
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="rpsResult">${zh ? '选择出拳' : 'Choose a move'}</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '你' : 'You'}</span><strong id="rpsYou">—</strong></div>
      <div><span>${zh ? '电脑' : 'Computer'}</span><strong id="rpsCpu">—</strong></div>
      <div><span>${zh ? '胜 / 平 / 负' : 'Wins / draws / losses'}</span><strong id="rpsScore">0 / 0 / 0</strong></div>
    </div>
  </div>
  <div class="text-actions"><button class="btn" id="rpsReset" type="button">${zh ? '重置比分' : 'Reset score'}</button></div>
  ${config}`;
  }

  if (tool.id === 'magic-8') {
    return `${open()}
  <h2>${zh ? '问一个问题，摇一摇' : 'Ask a question and shake'}</h2>
  <div class="field"><label for="m8Question">${zh ? '你的问题' : 'Your question'}</label><textarea id="m8Question" class="text-area" rows="3" placeholder="${zh ? '例如：今天适合出门吗？' : 'e.g. Should I go out today?'}"></textarea></div>
  <div class="text-actions"><button class="btn btn-primary" id="m8Ask" type="button">${zh ? '摇一摇' : 'Shake'}</button></div>
  ${err('m8Error')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="m8Answer">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '已摇次数' : 'Shakes'}</span><strong id="m8Count">0</strong></div>
      <div><span>${zh ? '答案类型' : 'Answer type'}</span><strong id="m8Type">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  return `${open()}<h2>${esc(label({ zh: tool.zh, en: tool.en }, lang))}</h2>${config}`;
}

function generateCalcTool(tool) {
  const hubDef = HUBS.find((h) => h.id === tool.hub);
  const hubLabel = hubDef ? { zh: hubDef.zh, en: hubDef.en } : { zh: '工具', en: 'Tools' };
  const related = CALC_TOOLS
    .filter((x) => x.id !== tool.id)
    .sort((a, b) => (a.hub === tool.hub ? 0 : 1) - (b.hub === tool.hub ? 0 : 1))
    .slice(0, 10);

  for (const lang of ['zh', 'en']) {
    const pagePath = tool.slug;
    const title = `${label({ zh: tool.zh, en: tool.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(tool.intro, lang);
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], [tool.hub, label(hubLabel, lang)], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]))}
${pageHead({
  lang,
  kicker: isEn(lang) ? 'CALCULATOR' : '计算器',
  title: label({ zh: tool.zh, en: tool.en }, lang),
  lead: esc(desc),
  meta: [metaChip(isEn(lang) ? 'Local calculation' : '本地计算'), metaChip(isEn(lang) ? 'No upload' : '不上传'), metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)]
})}
${tool.id === 'pregnancy' ? `<div class="calc-warning">${isEn(lang) ? 'This is an estimate, not medical advice. Follow your clinician and prenatal checks.' : '结果只是估算，不构成医疗建议；请以医生和产检为准。'}</div>` : ''}
<div class="tool-layout">
  ${calcCalculator(tool, lang)}
  <aside class="side-stack">${notesCard(lang, label(tool.notes, lang))}${sourceCard(lang, tool.sources)}</aside>
</div>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'HOW IT WORKS' : '怎么算'}</div><h2>${isEn(lang) ? 'Good to know' : '使用提示'}</h2><p>${esc(label(tool.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(tool.faq, lang)}</section>
</div>
${relatedLinks(related.map((x) => ({ path: x.slug, title: { zh: x.zh, en: x.en }, code: 'CALC' })), lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], [tool.hub, label(hubLabel, lang)], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(tool.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/calc-tools.js?v=${ASSET}`], jsonld, activeHub: tool.hub }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function textCalculator(tool, lang) {
  const zh = !isEn(lang);
  const kicker = zh ? '文本工具' : 'TEXT TOOL';
  const open = () => `<section class="card card-pad calc-card" data-text-tool="${tool.id}">
  <div class="card-kicker">${kicker}</div>`;
  const config = `<script type="application/json" id="text-config">${JSON.stringify({ tool: tool.id })}</script>
</section>`;
  const err = (id) => `<div class="calc-error" id="${id}" hidden></div>`;
  const copyBtn = (id) => `<button class="btn" id="${id}" type="button">${zh ? '复制结果' : 'Copy result'}</button>`;
  const num = (id, value, step = 'any', min = '0') => `<div class="input-row"><input id="${id}" type="number" inputmode="decimal" min="${min}" step="${step}" value="${value}"></div>`;
  const select = (id, options) => `<div class="input-row"><select id="${id}">${options}</select></div>`;

  if (tool.id === 'word-count') {
    return `${open()}
  <h2>${zh ? '粘贴文本，立即统计' : 'Paste text for an instant count'}</h2>
  <div class="field"><label for="wcInput">${zh ? '文本' : 'Text'}</label><textarea id="wcInput" class="text-area" rows="9" placeholder="${zh ? '在这里输入或粘贴中文、英文……' : 'Type or paste Chinese or English text…'}"></textarea></div>
  <div class="calc-result">
    <div class="calc-big"><strong id="wcChars">0</strong><span>${zh ? '字符' : 'characters'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '不含空格' : 'Without spaces'}</span><strong id="wcCharsNoSpace">0</strong></div>
      <div><span>${zh ? '英文单词' : 'English words'}</span><strong id="wcWords">0</strong></div>
      <div><span>${zh ? '行数' : 'Lines'}</span><strong id="wcLines">0</strong></div>
      <div><span>${zh ? '预计阅读' : 'Reading time'}</span><strong id="wcReading">0 ${zh ? '分钟' : 'min'}</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'case') {
    return `${open()}
  <h2>${zh ? '英文大小写转换' : 'Convert English letter case'}</h2>
  <div class="field"><label for="caseInput">${zh ? '原文' : 'Input'}</label><textarea id="caseInput" class="text-area" rows="6" placeholder="${zh ? '输入英文文本……' : 'Enter English text…'}"></textarea></div>
  <div class="text-actions">
    <button class="btn" type="button" data-case="upper">${zh ? '全部大写' : 'UPPER CASE'}</button>
    <button class="btn" type="button" data-case="lower">${zh ? '全部小写' : 'lower case'}</button>
    <button class="btn" type="button" data-case="title">${zh ? '标题格式' : 'Title Case'}</button>
    <button class="btn" type="button" data-case="sentence">${zh ? '句首大写' : 'Sentence case'}</button>
  </div>
  <div class="field" style="margin-top:14px"><label for="caseOutput">${zh ? '结果' : 'Output'}</label><textarea id="caseOutput" class="text-area code" rows="6" readonly></textarea></div>
  <div class="converter-foot">${copyBtn('caseCopy')}</div>
  ${config}`;
  }

  if (tool.id === 'json') {
    return `${open()}
  <h2>${zh ? 'JSON 格式化与校验' : 'Format and validate JSON'}</h2>
  <div class="field"><label for="jsonInput">${zh ? 'JSON 输入' : 'JSON input'}</label><textarea id="jsonInput" class="text-area code" rows="9" placeholder='{"name":"netcn","tools":35}'></textarea></div>
  <div class="text-actions">
    <button class="btn btn-primary" type="button" data-json="format">${zh ? '格式化' : 'Format'}</button>
    <button class="btn" type="button" data-json="minify">${zh ? '压缩' : 'Minify'}</button>
    <button class="btn" type="button" data-json="validate">${zh ? '只校验' : 'Validate only'}</button>
    <select id="jsonIndent" class="text-select" aria-label="${zh ? '缩进' : 'Indent'}"><option value="2">2 ${zh ? '空格' : 'spaces'}</option><option value="4">4 ${zh ? '空格' : 'spaces'}</option></select>
  </div>
  ${err('jsonError')}
  <pre id="jsonOutput" class="code-area" aria-live="polite"></pre>
  <div class="converter-foot">${copyBtn('jsonCopy')}</div>
  ${config}`;
  }

  if (tool.id === 'json-csv') {
    return `${open()}
  <h2>${zh ? 'JSON 与 CSV 双向转换' : 'Convert JSON and CSV both ways'}</h2>
  <div class="field"><label for="jcInput">${zh ? '输入 JSON 数组或 CSV' : 'Input JSON array or CSV'}</label><textarea id="jcInput" class="text-area code" rows="8" placeholder='[{"name":"A","value":1}]'></textarea></div>
  <div class="text-actions">
    <button class="btn" type="button" data-jc="json2csv">JSON → CSV</button>
    <button class="btn" type="button" data-jc="csv2json">CSV → JSON</button>
  </div>
  ${err('jcError')}
  <div class="field" style="margin-top:14px"><label for="jcOutput">${zh ? '结果' : 'Output'}</label><textarea id="jcOutput" class="text-area code" rows="8" readonly></textarea></div>
  <div class="converter-foot">${copyBtn('jcCopy')}</div>
  ${config}`;
  }

  if (tool.id === 'base64') {
    return `${open()}
  <h2>${zh ? 'UTF-8 文本与 Base64 互转' : 'Convert UTF-8 text and Base64'}</h2>
  <div class="field"><label for="b64Input">${zh ? '输入' : 'Input'}</label><textarea id="b64Input" class="text-area code" rows="7" placeholder="${zh ? '文本或 Base64 字符串' : 'Text or Base64 string'}"></textarea></div>
  <div class="text-actions">
    <button class="btn" type="button" data-b64="encode">${zh ? '编码为 Base64' : 'Encode to Base64'}</button>
    <button class="btn" type="button" data-b64="decode">${zh ? '解码为文本' : 'Decode to text'}</button>
  </div>
  ${err('b64Error')}
  <div class="field" style="margin-top:14px"><label for="b64Output">${zh ? '结果' : 'Output'}</label><textarea id="b64Output" class="text-area code" rows="7" readonly></textarea></div>
  <div class="converter-foot">${copyBtn('b64Copy')}</div>
  ${config}`;
  }

  if (tool.id === 'url') {
    return `${open()}
  <h2>${zh ? 'URL 参数百分号编解码' : 'Percent-encode URL values'}</h2>
  <div class="field"><label for="urlInput">${zh ? '输入' : 'Input'}</label><textarea id="urlInput" class="text-area code" rows="6" placeholder="${zh ? '中文搜索词或 %E4%B8%AD 编码' : 'Text or %E4%B8%AD encoded value'}"></textarea></div>
  <div class="text-actions">
    <button class="btn" type="button" data-url="encode">${zh ? '编码' : 'Encode'}</button>
    <button class="btn" type="button" data-url="decode">${zh ? '解码' : 'Decode'}</button>
  </div>
  ${err('urlError')}
  <div class="field" style="margin-top:14px"><label for="urlOutput">${zh ? '结果' : 'Output'}</label><textarea id="urlOutput" class="text-area code" rows="6" readonly></textarea></div>
  <div class="converter-foot">${copyBtn('urlCopy')}</div>
  ${config}`;
  }

  if (tool.id === 'hash') {
    return `${open()}
  <h2>${zh ? '计算文本摘要' : 'Compute a text digest'}</h2>
  <div class="field"><label for="hashInput">${zh ? '文本' : 'Text'}</label><textarea id="hashInput" class="text-area" rows="7" placeholder="${zh ? '输入要计算哈希的文本……' : 'Enter text to hash…'}"></textarea></div>
  <div class="calc-form cols-2">
    <div class="field"><label for="hashAlgo">${zh ? '算法' : 'Algorithm'}</label><div class="input-row"><select id="hashAlgo"><option value="SHA-256">SHA-256</option><option value="SHA-1">SHA-1</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select></div></div>
    <div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="hashRun" type="button">${zh ? '计算哈希' : 'Compute hash'}</button></div>
  </div>
  ${err('hashError')}
  <pre id="hashOutput" class="code-area" aria-live="polite"></pre>
  <div class="converter-foot">${copyBtn('hashCopy')}</div>
  ${config}`;
  }

  if (tool.id === 'uuid') {
    return `${open()}
  <h2>${zh ? '批量生成 UUID v4' : 'Generate UUID v4 in bulk'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="uuidCount">${zh ? '数量' : 'Count'}</label><div class="input-row"><select id="uuidCount"><option value="1">1</option><option value="5">5</option><option value="10" selected>10</option><option value="50">50</option></select></div></div>
    <div class="field"><label>${zh ? '选项' : 'Options'}</label><label class="check-row"><input id="uuidUpper" type="checkbox"> <span>${zh ? '大写' : 'Uppercase'}</span></label></div>
  </div>
  <div class="text-actions"><button class="btn btn-primary" id="uuidRun" type="button">${zh ? '生成' : 'Generate'}</button>${copyBtn('uuidCopy')}</div>
  ${err('uuidError')}
  <pre id="uuidOutput" class="code-area" aria-live="polite"></pre>
  ${config}`;
  }

  if (tool.id === 'regex') {
    return `${open()}
  <h2>${zh ? '测试正则表达式' : 'Test a regular expression'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="regexPattern">${zh ? '正则表达式' : 'Pattern'}</label><div class="input-row"><input id="regexPattern" type="text" placeholder="\\b\\w+@\\w+\\.com\\b"></div></div>
    <div class="field"><label>${zh ? '标志' : 'Flags'}</label><div class="regex-flags"><label><input type="checkbox" value="g" checked> g</label><label><input type="checkbox" value="i"> i</label><label><input type="checkbox" value="m"> m</label><label><input type="checkbox" value="s"> s</label><label><input type="checkbox" value="u"> u</label></div></div>
  </div>
  <div class="field"><label for="regexText">${zh ? '测试文本' : 'Test text'}</label><textarea id="regexText" class="text-area" rows="7" placeholder="${zh ? '粘贴要匹配的文本……' : 'Paste text to match…'}"></textarea></div>
  ${err('regexError')}
  <div class="calc-summary"><span>${zh ? '匹配数量' : 'Matches'}</span><strong id="regexCount">0</strong></div>
  <pre id="regexOutput" class="code-area" aria-live="polite"></pre>
  ${config}`;
  }

  if (tool.id === 'diff') {
    return `${open()}
  <h2>${zh ? '逐行比较两段文本' : 'Compare two texts line by line'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="diffA">${zh ? '原文本' : 'Original'}</label><textarea id="diffA" class="text-area code" rows="8"></textarea></div>
    <div class="field"><label for="diffB">${zh ? '修改后' : 'Modified'}</label><textarea id="diffB" class="text-area code" rows="8"></textarea></div>
  </div>
  <div class="text-actions"><button class="btn btn-primary" id="diffRun" type="button">${zh ? '比较' : 'Compare'}</button></div>
  ${err('diffError')}
  <pre id="diffOutput" class="code-area diff-output" aria-live="polite"></pre>
  ${config}`;
  }

  if (tool.id === 'dedupe') {
    return `${open()}
  <h2>${zh ? '删除重复行' : 'Remove duplicate lines'}</h2>
  <div class="field"><label for="dedupeInput">${zh ? '输入文本' : 'Input'}</label><textarea id="dedupeInput" class="text-area code" rows="8"></textarea></div>
  <div class="text-actions"><label class="check-row"><input id="dedupeIgnoreCase" type="checkbox"> <span>${zh ? '忽略大小写' : 'Ignore case'}</span></label><label class="check-row"><input id="dedupeTrim" type="checkbox" checked> <span>${zh ? '忽略首尾空格' : 'Trim edges'}</span></label><button class="btn btn-primary" id="dedupeRun" type="button">${zh ? '去重' : 'Dedupe'}</button></div>
  ${err('dedupeError')}
  <div class="field" style="margin-top:14px"><label for="dedupeOutput">${zh ? '结果' : 'Output'}</label><textarea id="dedupeOutput" class="text-area code" rows="8" readonly></textarea></div>
  <p class="calc-note" id="dedupeStats">—</p>
  ${config}`;
  }

  if (tool.id === 'sort-lines') {
    return `${open()}
  <h2>${zh ? '给文本行排序' : 'Sort text lines'}</h2>
  <div class="field"><label for="sortInput">${zh ? '输入文本' : 'Input'}</label><textarea id="sortInput" class="text-area code" rows="8"></textarea></div>
  <div class="calc-form cols-2"><div class="field"><label for="sortMode">${zh ? '排序方式' : 'Sort mode'}</label>${select('sortMode', `<option value="asc">${zh ? '字母升序' : 'A → Z'}</option><option value="desc">${zh ? '字母降序' : 'Z → A'}</option><option value="num">${zh ? '数字升序' : 'Numeric'}</option><option value="len">${zh ? '按长度' : 'By length'}</option>`)}</div><div class="field"><label>&nbsp;</label><button class="btn btn-primary" id="sortRun" type="button">${zh ? '排序' : 'Sort'}</button></div></div>
  <div class="field" style="margin-top:14px"><label for="sortOutput">${zh ? '结果' : 'Output'}</label><textarea id="sortOutput" class="text-area code" rows="8" readonly></textarea></div>
  <p class="calc-note" id="sortStats">—</p>
  ${config}`;
  }

  if (tool.id === 'trim') {
    return `${open()}
  <h2>${zh ? '整理空格和空行' : 'Clean spaces and blank lines'}</h2>
  <div class="field"><label for="trimInput">${zh ? '输入文本' : 'Input'}</label><textarea id="trimInput" class="text-area code" rows="8"></textarea></div>
  <div class="text-actions"><label class="check-row"><input id="trimLines" type="checkbox" checked> <span>${zh ? '删除空行' : 'Remove blank lines'}</span></label><label class="check-row"><input id="trimSpaces" type="checkbox" checked> <span>${zh ? '合并连续空格' : 'Collapse spaces'}</span></label><button class="btn btn-primary" id="trimRun" type="button">${zh ? '整理' : 'Clean'}</button></div>
  <div class="field" style="margin-top:14px"><label for="trimOutput">${zh ? '结果' : 'Output'}</label><textarea id="trimOutput" class="text-area code" rows="8" readonly></textarea></div>
  ${config}`;
  }

  if (tool.id === 'reverse') {
    return `${open()}
  <h2>${zh ? '反转文本' : 'Reverse text'}</h2>
  <div class="field"><label for="reverseInput">${zh ? '输入文本' : 'Input'}</label><textarea id="reverseInput" class="text-area code" rows="7"></textarea></div>
  <div class="text-actions"><button class="btn" type="button" data-reverse="chars">${zh ? '反转字符' : 'Reverse characters'}</button><button class="btn" type="button" data-reverse="words">${zh ? '反转单词' : 'Reverse words'}</button><button class="btn" type="button" data-reverse="lines">${zh ? '反转行序' : 'Reverse lines'}</button></div>
  <div class="field" style="margin-top:14px"><label for="reverseOutput">${zh ? '结果' : 'Output'}</label><textarea id="reverseOutput" class="text-area code" rows="7" readonly></textarea></div>
  ${config}`;
  }

  if (tool.id === 'slug') {
    return `${open()}
  <h2>${zh ? '生成 URL slug' : 'Generate a URL slug'}</h2>
  <div class="field"><label for="slugInput">${zh ? '标题或短语' : 'Title or phrase'}</label><div class="input-row"><input id="slugInput" type="text" value="${zh ? 'netcn 工具站使用指南' : 'netcn Tools User Guide'}" autocomplete="off"></div></div>
  <div class="calc-result"><div class="calc-big is-text"><strong id="slugOutput">—</strong></div></div>
  <div class="converter-foot">${copyBtn('slugCopy')}</div>
  ${config}`;
  }

  if (tool.id === 'lorem') {
    return `${open()}
  <h2>${zh ? '生成占位文本' : 'Generate placeholder text'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="loremCount">${zh ? '数量' : 'Count'}</label>${num('loremCount', '3', '1', '1')}</div>
    <div class="field"><label for="loremType">${zh ? '类型' : 'Type'}</label>${select('loremType', `<option value="paragraphs">${zh ? '段落' : 'Paragraphs'}</option><option value="sentences">${zh ? '句子' : 'Sentences'}</option><option value="words">${zh ? '单词' : 'Words'}</option>`)}</div>
  </div>
  <div class="text-actions"><button class="btn btn-primary" id="loremRun" type="button">${zh ? '生成' : 'Generate'}</button>${copyBtn('loremCopy')}</div>
  <div class="field" style="margin-top:14px"><label for="loremOutput">${zh ? '结果' : 'Output'}</label><textarea id="loremOutput" class="text-area" rows="8" readonly></textarea></div>
  ${config}`;
  }

  if (tool.id === 'password') {
    return `${open()}
  <h2>${zh ? '生成随机密码' : 'Generate random passwords'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="pwLength">${zh ? '长度' : 'Length'} <span id="pwLengthVal">16</span></label><input id="pwLength" type="range" min="8" max="64" value="16"></div>
    <div class="field"><label for="pwCount">${zh ? '数量' : 'Count'}</label>${num('pwCount', '1', '1', '1')}</div>
  </div>
  <div class="text-actions"><label class="check-row"><input id="pwUpper" type="checkbox" checked> <span>A–Z</span></label><label class="check-row"><input id="pwLower" type="checkbox" checked> <span>a–z</span></label><label class="check-row"><input id="pwDigits" type="checkbox" checked> <span>0–9</span></label><label class="check-row"><input id="pwSymbols" type="checkbox" checked> <span>!@#</span></label><button class="btn btn-primary" id="pwRun" type="button">${zh ? '生成' : 'Generate'}</button>${copyBtn('pwCopy')}</div>
  ${err('pwError')}
  <div class="field" style="margin-top:14px"><label for="pwOutput">${zh ? '密码' : 'Passwords'}</label><textarea id="pwOutput" class="text-area code" rows="5" readonly></textarea></div>
  ${config}`;
  }

  if (tool.id === 'password-strength') {
    return `${open()}
  <h2>${zh ? '检查密码强度' : 'Check password strength'}</h2>
  <div class="field"><label for="pwsInput">${zh ? '密码（只在本地计算）' : 'Password (local only)'}</label><div class="input-row"><input id="pwsInput" type="password" autocomplete="new-password"></div></div>
  <div class="calc-result">
    <div class="calc-big"><strong id="pwsBits">—</strong><span>bits</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '强度' : 'Strength'}</span><strong id="pwsLabel">—</strong></div>
      <div><span>${zh ? '字符集' : 'Charset'}</span><strong id="pwsCharset">—</strong></div>
      <div><span>${zh ? '离线破解估算' : 'Offline crack estimate'}</span><strong id="pwsCrack">—</strong></div>
    </div>
    <p class="calc-note" id="pwsNote">${zh ? '熵只是理论上限，常见密码和复用会显著降低安全性。' : 'Entropy is a theoretical ceiling; common passwords and reuse reduce real security.'}</p>
  </div>
  ${config}`;
  }

  if (tool.id === 'roman') {
    return `${open()}
  <h2>${zh ? '数字与罗马数字互转' : 'Convert numbers and Roman numerals'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="romanInput">${zh ? '输入（1–3999 或罗马数字）' : 'Input (1–3999 or Roman)'}</label><div class="input-row"><input id="romanInput" type="text" value="2026" autocomplete="off" spellcheck="false"></div></div>
    <div class="field"><label for="romanMode">${zh ? '方向' : 'Direction'}</label>${select('romanMode', `<option value="toRoman">${zh ? '数字 → 罗马' : 'Number → Roman'}</option><option value="fromRoman">${zh ? '罗马 → 数字' : 'Roman → number'}</option>`)}</div>
  </div>
  <div class="text-actions"><button class="btn btn-primary" id="romanRun" type="button">${zh ? '转换' : 'Convert'}</button></div>
  ${err('romanError')}
  <div class="calc-result"><div class="calc-big is-text"><strong id="romanOutput">—</strong></div></div>
  ${config}`;
  }

  if (tool.id === 'morse') {
    return `${open()}
  <h2>${zh ? '摩斯电码编解码' : 'Morse encode and decode'}</h2>
  <div class="field"><label for="morseInput">${zh ? '输入' : 'Input'}</label><textarea id="morseInput" class="text-area code" rows="6"></textarea></div>
  <div class="text-actions"><button class="btn" type="button" data-morse="encode">${zh ? '编码为摩斯' : 'Encode'}</button><button class="btn" type="button" data-morse="decode">${zh ? '解码为文本' : 'Decode'}</button></div>
  ${err('morseError')}
  <div class="field" style="margin-top:14px"><label for="morseOutput">${zh ? '结果' : 'Output'}</label><textarea id="morseOutput" class="text-area code" rows="6" readonly></textarea></div>
  ${config}`;
  }

  return `${open()}<h2>${esc(label({ zh: tool.zh, en: tool.en }, lang))}</h2>${config}`;
}

function generateTextTool(tool) {
  for (const lang of ['zh', 'en']) {
    const pagePath = tool.slug;
    const title = `${label({ zh: tool.zh, en: tool.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(tool.intro, lang);
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['text', isEn(lang) ? 'Text' : '处理文字'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]))}
${pageHead({
  lang,
  kicker: isEn(lang) ? 'TEXT TOOL' : '文本工具',
  title: label({ zh: tool.zh, en: tool.en }, lang),
  lead: esc(desc),
  meta: [metaChip(isEn(lang) ? 'Local processing' : '本地处理'), metaChip(isEn(lang) ? 'No upload' : '不上传'), metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)]
})}
<div class="tool-layout">
  ${textCalculator(tool, lang)}
  <aside class="side-stack">${notesCard(lang, label(tool.notes, lang))}${sourceCard(lang, tool.sources)}</aside>
</div>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'HOW TO USE' : '怎么用'}</div><h2>${isEn(lang) ? 'Good to know' : '使用提示'}</h2><p>${esc(label(tool.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(tool.faq, lang)}</section>
</div>
${relatedLinks(TEXT_TOOLS.filter((x) => x.id !== tool.id).map((x) => ({ path: x.slug, title: { zh: x.zh, en: x.en }, code: 'TEXT' })), lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['text', 'Text'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(tool.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/text-tools.js?v=${ASSET}`], jsonld, activeHub: 'text' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function timeCalculator(tool, lang) {
  const zh = !isEn(lang);
  const kicker = zh ? '计算器' : 'CALCULATOR';
  const open = (extra = '') => `<section class="card card-pad calc-card" data-time-tool="${tool.id}"${extra}>
  <div class="card-kicker">${kicker}</div>`;
  const config = `<script type="application/json" id="time-config">${JSON.stringify({ tool: tool.id })}</script>
</section>`;
  const err = (id) => `<div class="calc-error" id="${id}" hidden></div>`;

  if (tool.id === 'date-diff') {
    return `${open()}
  <h2>${zh ? '两个日期相差多久' : 'Gap between two dates'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="startDate">${zh ? '开始日期' : 'Start date'}</label><div class="input-row"><input id="startDate" type="date"></div></div>
    <div class="field"><label for="endDate">${zh ? '结束日期' : 'End date'}</label><div class="input-row"><input id="endDate" type="date"></div></div>
  </div>
  <label class="check-row"><input id="includeEnd" type="checkbox"> <span>${zh ? '包含结束日（多算一天）' : 'Include the end date (adds one day)'}</span></label>
  ${err('diffError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="diffDays">—</strong><span>${zh ? '天' : 'days'}</span></div>
    <div class="calc-stats">
      <div><span>${zh ? '周 + 天' : 'Weeks + days'}</span><strong id="diffWeeks">—</strong></div>
      <div><span>${zh ? '日历年月' : 'Calendar'}</span><strong id="diffMonths">—</strong></div>
      <div><span>${zh ? '工作日（周一至周五）' : 'Workdays (Mon–Fri)'}</span><strong id="diffWorkdays">—</strong></div>
      <div><span>${zh ? '总小时（按 24 小时/天）' : 'Total hours (24/day)'}</span><strong id="diffHours">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'age') {
    return `${open()}
  <h2>${zh ? '按出生日期算年龄' : 'Age from a birth date'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="birthDate">${zh ? '出生日期' : 'Birth date'}</label><div class="input-row"><input id="birthDate" type="date"></div></div>
    <div class="field"><label for="asOfDate">${zh ? '计算到哪一天' : 'Reference date'}</label><div class="input-row"><input id="asOfDate" type="date"></div></div>
  </div>
  ${err('ageError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="ageText">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '总天数' : 'Total days'}</span><strong id="ageDays">—</strong></div>
      <div><span>${zh ? '总周数' : 'Total weeks'}</span><strong id="ageWeeks">—</strong></div>
      <div><span>${zh ? '下次生日' : 'Next birthday'}</span><strong id="nextBirthday">—</strong></div>
      <div><span>${zh ? '距离下次生日' : 'Days to birthday'}</span><strong id="birthdayIn">—</strong></div>
      <div><span>${zh ? '出生星期' : 'Born on a'}</span><strong id="birthWeekday">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'timezone') {
    return `${open()}
  <h2>${zh ? '换算另一个时区的时间' : 'Convert to another time zone'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="tzDate">${zh ? '日期' : 'Date'}</label><div class="input-row"><input id="tzDate" type="date"></div></div>
    <div class="field"><label for="tzTime">${zh ? '时间' : 'Time'}</label><div class="input-row"><input id="tzTime" type="time"></div></div>
    <div class="field"><label for="tzFrom">${zh ? '源时区' : 'From time zone'}</label><div class="input-row"><select id="tzFrom"></select></div></div>
    <div class="field"><label for="tzTo">${zh ? '目标时区' : 'To time zone'}</label><div class="input-row"><select id="tzTo"></select></div></div>
  </div>
  ${err('tzError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="tzTimeOut">—</strong><span id="tzToName">—</span></div>
    <p class="calc-sub" id="tzDateOut">—</p>
    <div class="calc-stats">
      <div><span>${zh ? 'UTC 时刻' : 'UTC instant'}</span><strong id="tzUtcOut">—</strong></div>
      <div><span>${zh ? '目标偏移' : 'Target offset'}</span><strong id="tzOffsetOut">—</strong></div>
      <div><span>${zh ? '时差' : 'Difference'}</span><strong id="tzDiffOut">—</strong></div>
      <div><span>${zh ? '源时区' : 'Source zone'}</span><strong id="tzFromName">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'meeting') {
    return `${open()}
  <h2>${zh ? '10 个城市一起看' : 'See 10 cities at once'}</h2>
  <div class="calc-form cols-3">
    <div class="field"><label for="meetingDate">${zh ? '日期' : 'Date'}</label><div class="input-row"><input id="meetingDate" type="date"></div></div>
    <div class="field"><label for="meetingTime">${zh ? '基准时间' : 'Base time'}</label><div class="input-row"><input id="meetingTime" type="time"></div></div>
    <div class="field"><label for="meetingBase">${zh ? '基准时区' : 'Base time zone'}</label><div class="input-row"><select id="meetingBase"></select></div></div>
  </div>
  ${err('meetingError')}
  <div class="calc-summary"><span>${zh ? '工作时间城市' : 'Cities in working hours'}</span><strong id="meetingCount">—</strong></div>
  <div class="table-wrap"><table class="data-table meeting-table">
    <thead><tr><th>${zh ? '城市' : 'City'}</th><th>${zh ? '当地时间' : 'Local time'}</th><th>${zh ? '日期' : 'Date'}</th><th>${zh ? '状态' : 'Status'}</th></tr></thead>
    <tbody id="meetingBody"><tr><td colspan="4">—</td></tr></tbody>
  </table></div>
  <p class="calc-note" id="meetingNote"></p>
  ${config}`;
  }

  if (tool.id === 'countdown') {
    return `${open()}
  <h2>${zh ? '距离目标还有多久' : 'How long until the target'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="countdownTarget">${zh ? '目标日期时间' : 'Target date and time'}</label><div class="input-row"><input id="countdownTarget" type="datetime-local"></div></div>
    <div class="field"><label for="countdownName">${zh ? '事件名称（可选）' : 'Event name (optional)'}</label><div class="input-row"><input id="countdownName" type="text" placeholder="${zh ? '例如：出发去机场' : 'e.g. Flight departure'}"></div></div>
  </div>
  ${err('countdownError')}
  <div class="calc-result">
    <p class="calc-event-name" id="countdownNameOut">—</p>
    <div class="calc-big is-text"><strong id="countdownText">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '目标本地时间' : 'Target (local)'}</span><strong id="countdownTargetText">—</strong></div>
      <div><span>${zh ? '星期' : 'Weekday'}</span><strong id="countdownWeekday">—</strong></div>
      <div><span>${zh ? '总小时' : 'Total hours'}</span><strong id="countdownHours">—</strong></div>
      <div><span>${zh ? '状态' : 'Status'}</span><strong id="countdownState">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'timestamp') {
    return `${open()}
  <h2>${zh ? '时间戳与日期互转' : 'Timestamp and date conversion'}</h2>
  <div class="calc-now"><span>${zh ? '当前 Unix 时间戳' : 'Current Unix timestamp'}</span><strong id="tsNow">—</strong></div>
  <div class="calc-form cols-2">
    <div class="field"><label for="tsInput">${zh ? '时间戳' : 'Timestamp'}</label><div class="input-row"><input id="tsInput" type="number" step="1" inputmode="numeric" placeholder="1765000000"><select id="tsUnit"><option value="s">${zh ? '秒' : 'seconds'}</option><option value="ms">${zh ? '毫秒' : 'milliseconds'}</option></select></div></div>
    <div class="field"><label>&nbsp;</label><button class="btn" id="tsUseNow" type="button">${zh ? '使用当前时间' : 'Use current time'}</button></div>
  </div>
  ${err('tsError')}
  <div class="calc-stats calc-stats-wide">
    <div><span>${zh ? '本地时间' : 'Local time'}</span><strong id="tsLocal">—</strong></div>
    <div><span>UTC</span><strong id="tsUtc">—</strong></div>
    <div><span>ISO 8601</span><strong id="tsIso">—</strong></div>
  </div>
  <div class="calc-divider"></div>
  <h3>${zh ? '日期时间 → 时间戳' : 'Date and time → timestamp'}</h3>
  <div class="field"><label for="dtInput">${zh ? '本地日期时间' : 'Local date and time'}</label><div class="input-row"><input id="dtInput" type="datetime-local"></div></div>
  ${err('dtError')}
  <div class="calc-stats calc-stats-wide">
    <div><span>${zh ? 'Unix 秒' : 'Unix seconds'}</span><strong id="dtOutputSec">—</strong></div>
    <div><span>${zh ? 'Unix 毫秒' : 'Unix milliseconds'}</span><strong id="dtOutputMs">—</strong></div>
  </div>
  ${config}`;
  }

  if (tool.id === 'week-number') {
    return `${open()}
  <h2>${zh ? '这一天是第几周' : 'Which week is this date'}</h2>
  <div class="calc-form cols-1">
    <div class="field"><label for="weekDate">${zh ? '日期' : 'Date'}</label><div class="input-row"><input id="weekDate" type="date"></div></div>
  </div>
  ${err('weekError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="weekNumber">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? 'ISO 周年' : 'ISO week-year'}</span><strong id="weekYear">—</strong></div>
      <div><span>${zh ? '本周起止' : 'Week range'}</span><strong id="weekRange">—</strong></div>
      <div><span>${zh ? '星期' : 'Weekday'}</span><strong id="weekWeekday">—</strong></div>
      <div><span>${zh ? '一年第几天' : 'Day of year'}</span><strong id="weekDayOfYear">—</strong></div>
      <div><span>${zh ? '季度' : 'Quarter'}</span><strong id="weekQuarter">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'day-of-year') {
    return `${open()}
  <h2>${zh ? '这一天是一年第几天' : 'Which day of the year'}</h2>
  <div class="calc-form cols-1">
    <div class="field"><label for="doyDate">${zh ? '日期' : 'Date'}</label><div class="input-row"><input id="doyDate" type="date"></div></div>
  </div>
  ${err('doyError')}
  <div class="calc-result">
    <div class="calc-big"><strong id="doyNumber">—</strong></div>
    <div class="progress" aria-hidden="true"><span id="doyBar"></span></div>
    <div class="calc-stats">
      <div><span>${zh ? '全年天数' : 'Days in year'}</span><strong id="doyTotal">—</strong></div>
      <div><span>${zh ? '还剩' : 'Remaining'}</span><strong id="doyRemaining">—</strong></div>
      <div><span>${zh ? '年进度' : 'Year progress'}</span><strong id="doyProgress">—</strong></div>
      <div><span>${zh ? 'ISO 周' : 'ISO week'}</span><strong id="doyWeek">—</strong></div>
      <div><span>${zh ? '季度' : 'Quarter'}</span><strong id="doyQuarter">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'date-add') {
    return `${open()}
  <h2>${zh ? '日期加减' : 'Add or subtract dates'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="dateAddBase">${zh ? '起始日期' : 'Start date'}</label><div class="input-row"><input id="dateAddBase" type="date"></div></div>
    <div class="field"><label for="dateAddYears">${zh ? '年（可负）' : 'Years (can be negative)'}</label><div class="input-row"><input id="dateAddYears" type="number" step="1" value="0"></div></div>
    <div class="field"><label for="dateAddMonths">${zh ? '月（可负）' : 'Months (can be negative)'}</label><div class="input-row"><input id="dateAddMonths" type="number" step="1" value="0"></div></div>
    <div class="field"><label for="dateAddWeeks">${zh ? '周（可负）' : 'Weeks (can be negative)'}</label><div class="input-row"><input id="dateAddWeeks" type="number" step="1" value="0"></div></div>
    <div class="field"><label for="dateAddDays">${zh ? '天（可负）' : 'Days (can be negative)'}</label><div class="input-row"><input id="dateAddDays" type="number" step="1" value="30"></div></div>
  </div>
  ${err('dateAddError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="dateAddResult">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '星期' : 'Weekday'}</span><strong id="dateAddWeekday">—</strong></div>
      <div><span>${zh ? 'ISO 周' : 'ISO week'}</span><strong id="dateAddWeek">—</strong></div>
      <div><span>${zh ? '相对今天' : 'From today'}</span><strong id="dateAddShift">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  if (tool.id === 'duration') {
    return `${open()}
  <h2>${zh ? '算两个时刻的间隔' : 'Measure the gap between two times'}</h2>
  <div class="calc-form cols-2">
    <div class="field"><label for="durStart">${zh ? '开始日期时间' : 'Start date-time'}</label><div class="input-row"><input id="durStart" type="datetime-local"></div></div>
    <div class="field"><label for="durEnd">${zh ? '结束日期时间' : 'End date-time'}</label><div class="input-row"><input id="durEnd" type="datetime-local"></div></div>
  </div>
  ${err('durError')}
  <div class="calc-result">
    <div class="calc-big is-text"><strong id="durText">—</strong></div>
    <div class="calc-stats">
      <div><span>${zh ? '总天数' : 'Days'}</span><strong id="durDays">—</strong></div>
      <div><span>${zh ? '总小时' : 'Hours'}</span><strong id="durHours">—</strong></div>
      <div><span>${zh ? '总分钟' : 'Minutes'}</span><strong id="durMinutes">—</strong></div>
    </div>
  </div>
  ${config}`;
  }

  return `${open()}<h2>${esc(label({ zh: tool.zh, en: tool.en }, lang))}</h2>${config}`;
}

function generateTimeTool(tool) {
  for (const lang of ['zh', 'en']) {
    const pagePath = tool.slug;
    const title = `${label({ zh: tool.zh, en: tool.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(tool.intro, lang);
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], ['time', isEn(lang) ? 'Time' : '算时间'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]))}
${pageHead({
  lang,
  kicker: isEn(lang) ? 'DATE & TIME' : '日期时间',
  title: label({ zh: tool.zh, en: tool.en }, lang),
  lead: esc(desc),
  meta: [metaChip(isEn(lang) ? 'Local calculation' : '本地计算'), metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)]
})}
<div class="tool-layout">
  ${timeCalculator(tool, lang)}
  <aside class="side-stack">${notesCard(lang, label(tool.notes, lang))}${sourceCard(lang, tool.sources)}</aside>
</div>
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'HOW TO USE' : '怎么用'}</div><h2>${isEn(lang) ? 'Reading the result' : '怎么看结果'}</h2><p>${esc(label(tool.notes, lang))}</p></section>
  <section class="card content-card faq"><div class="card-kicker">${isEn(lang) ? 'FAQ' : '常见问题'}</div><h2>${isEn(lang) ? 'You may also ask' : '你可能还想问'}</h2>${faq(tool.faq, lang)}</section>
</div>
${relatedLinks(TIME_TOOLS.filter((x) => x.id !== tool.id).map((x) => ({ path: x.slug, title: { zh: x.zh, en: x.en }, code: 'TIME' })), lang)}`;
    const crumbItems = crumbs(lang, [['', 'Home'], ['time', 'Time'], [pagePath, label({ zh: tool.zh, en: tool.en }, lang)]]);
    const jsonld = [appLd(lang, pagePath, title, desc), breadcrumbLd(lang, crumbItems), faqLd(tool.faq, lang)].filter(Boolean);
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/time-core.js?v=${ASSET}`, `/assets/time.js?v=${ASSET}`], jsonld, activeHub: 'time' }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function hubPage(hub) {
  const hubTools = TOOLS.filter((t) => t.hub === hub.id);
  for (const lang of ['zh', 'en']) {
    const pagePath = hub.slug;
    const live = hubTools.filter((t) => t.status === 'live');
    const planned = hubTools.filter((t) => t.status !== 'live');
    const title = `${label({ zh: hub.zh, en: hub.en }, lang)} | netcn ${isEn(lang) ? 'Tools' : '工具'}`;
    const desc = label(hub.desc, lang);
    const extra = hub.id === 'money'
      ? `<section class="card content-card" style="margin-top:18px"><div class="card-kicker">${isEn(lang) ? 'CURRENCY' : '汇率'}</div><h2>${isEn(lang) ? 'Exchange rates' : '汇率换算'}</h2><p>${isEn(lang) ? '10 currencies, live reference rates and a 30-day trend.' : '10 个币种、在线参考价和近 30 天走势。'}</p>${relatedLinks([{ path: 'currency', title: { zh: '进入汇率换算', en: 'Open currency converter' }, code: 'FX' }], lang)}</section>`
      : '';
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], [pagePath, label({ zh: hub.zh, en: hub.en }, lang)]]))}
${pageHead({ lang, kicker: isEn(lang) ? 'HUB' : '场景', title: label({ zh: hub.zh, en: hub.en }, lang), lead: esc(desc), meta: [metaChip(`${live.length} ${isEn(lang) ? 'live' : '可用'}`), metaChip(isEn(lang) ? 'Local calculation' : '本地计算'), metaChip(`${isEn(lang) ? 'Updated' : '更新'} ${UPDATED}`)] })}
${live.length ? `<div class="tool-grid">${live.map((t) => toolCard(t, lang)).join('')}</div>` : ''}
${planned.length ? `<section class="section" style="padding-top:24px"><div class="section-head"><div><p class="kicker">${isEn(lang) ? 'ROADMAP' : '规划'}</p><h2>${isEn(lang) ? 'Coming next' : '即将上线'}</h2></div><p>${isEn(lang) ? 'Planned tools are not clickable yet.' : '规划中的工具暂不可用。'}</p></div><div class="tool-grid">${planned.map((t) => toolCard(t, lang)).join('')}</div></section>` : ''}
${hub.status !== 'live' ? `<div class="card card-pad" style="margin-top:18px"><div class="card-kicker">${isEn(lang) ? 'STATUS' : '状态'}</div><h2>${isEn(lang) ? 'This hub is being built' : '这个分类正在建设'}</h2><p>${isEn(lang) ? `Planned: about ${hub.plannedCount} tools. The live list will appear as each tool passes data and QA checks.` : `规划约 ${hub.plannedCount} 个工具。每个工具通过数据和质检后才会开放。`}</p></div>` : ''}
${extra}
${relatedHubLinks(lang, HUBS.filter((h) => h.id !== hub.id).slice(0, 4))}`;
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, noindex: hub.status !== 'live', activeHub: hub.slug }));
    if (hub.status === 'live' && !isEn(lang)) indexable.push(pagePath);
  }
}

function homePage() {
  for (const lang of ['zh', 'en']) {
    const pagePath = '';
    const hubList = HUBS;
    const allLive = TOOLS.filter((t) => t.status === 'live');
    const liveTools = HOME_POPULAR.map((slug) => allLive.find((t) => t.slug === slug)).filter(Boolean);
    const title = isEn(lang) ? 'netcn Tools · Units, Sizes & Everyday Calculators' : 'netcn 工具 · 度量衡、尺寸与日常计算';
    const desc = isEn(lang) ? 'Units, sizes, exchange rates and everyday tools. Calculations run in your browser; files are never uploaded.' : '度量衡、尺寸、汇率与日常工具。计算在浏览器完成，文件不上传。';
    const body = `<section class="hero">
  <div class="hero-copy reveal">
    <p class="kicker">${isEn(lang) ? 'NETCN TOOLS · EVERYDAY UTILITIES' : 'NETCN TOOLS · 日常工具'}</p>
    <h1>${isEn(lang) ? 'Measure.<br><span class="accent">Compare.</span>' : '算得准，<br><span class="accent">比得清。</span>'}</h1>
    <p class="lead">${isEn(lang) ? 'Units, sizes, exchange rates and everyday calculators. All calculations run in your browser; files are never uploaded. Important network data fails visibly—no fake snapshots.' : '度量衡、尺寸、汇率和日常计算。所有计算在浏览器完成，文件不上传；重要网络数据失败时会直接提示，不伪造快照。'}</p>
    <form class="search-box" action="${urlFor(lang, 'search')}" method="get" role="search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
      <input type="search" name="q" autocomplete="off" placeholder="${isEn(lang) ? 'Search tools, e.g. inches, shoe size, USD…' : '搜索工具，如 英寸、鞋码、USD…'}" aria-label="${isEn(lang) ? 'Search tools' : '搜索工具'}">
      <button class="search-go" type="submit">${isEn(lang) ? 'Search' : '搜索'}</button>
    </form>
    <p class="search-hint">${isEn(lang) ? 'Try: inches, shoe size, USD, BMI, PDF, percentile.' : '试试：英寸、鞋码、美元、BMI、PDF、百分比。'}</p>
  </div>
  <div class="hero-visual reveal d1" aria-hidden="true"><div class="sample-card"><div class="sample-top"><span>${isEn(lang) ? 'LENGTH · EXAMPLE' : '长度 · 示例'}</span><span class="dot"></span></div><div class="sample-conversion"><span class="sample-value">12</span><span class="sample-unit">in</span><span class="sample-arrow">→</span><span class="sample-value">30.48</span><span class="sample-unit">cm</span></div><p class="sample-note">${isEn(lang) ? '1 inch = 2.54 cm · exact conversion' : '1 英寸 = 2.54 厘米 · 精确换算'}</p><div class="ruler"></div></div></div>
</section>
<div class="stats-strip reveal d2"><div class="stat"><strong>${allLive.length}</strong><span>${isEn(lang) ? 'live tools' : '个可用工具'}</span></div><div class="stat"><strong>${hubList.length}</strong><span>${isEn(lang) ? 'scenario hubs' : '个场景分类'}</span></div><div class="stat"><strong>0</strong><span>${isEn(lang) ? 'file uploads' : '文件上传'}</span></div><div class="stat"><strong>100%</strong><span>${isEn(lang) ? 'local calculation' : '本地计算'}</span></div></div>
<section class="section"><div class="section-head"><div><p class="kicker">${isEn(lang) ? 'START HERE' : '从这里开始'}</p><h2>${isEn(lang) ? 'What do you need?' : '你现在要解决什么？'}</h2></div><p>${isEn(lang) ? 'Pick a scenario. Each hub groups the most common tools for that situation.' : '按场景选。每个 Hub 把同一类问题下最常用的工具放在一起。'}</p></div><div class="cat-grid">${hubList.map((h) => hubCard(h, lang)).join('')}</div></section>
<section class="section"><div class="section-head"><div><p class="kicker">${isEn(lang) ? 'POPULAR TOOLS' : '热门工具'}</p><h2>${isEn(lang) ? 'Live now' : '现在就能用'}</h2></div><p>${isEn(lang) ? 'A curated 30; browse every tool by hub above or use search.' : '精选 30 个常用工具；全部工具见上方分类或搜索。'}</p></div><div class="tool-grid">${liveTools.map((t) => toolCard(t, lang)).join('')}</div></section>
<section class="section"><div class="section-head"><div><p class="kicker">${isEn(lang) ? 'LOCAL FIRST' : '本地优先'}</p><h2>${isEn(lang) ? 'The math stays on your device' : '计算留在你的设备里'}</h2></div><p>${isEn(lang) ? 'No server processing, no file uploads, no accounts.' : '没有服务器处理、没有文件上传、没有账号。'}</p></div><div class="local-grid"><div class="local-item"><span class="local-ic">${icon('files')}</span><div><h3>${isEn(lang) ? 'Browser processing' : '浏览器内计算'}</h3><p>${isEn(lang) ? 'Converters, text and file tools run locally.' : '换算、文字和文件工具都在本机运行。'}</p></div></div><div class="local-item"><span class="local-ic">${icon('measure')}</span><div><h3>${isEn(lang) ? 'No uploads' : '文件不上传'}</h3><p>${isEn(lang) ? 'Files stay in your browser.' : '文件不经过网站服务器。'}</p></div></div><div class="local-item"><span class="local-ic">${icon('money')}</span><div><h3>${isEn(lang) ? 'Failures are visible' : '失败可见'}</h3><p>${isEn(lang) ? 'Network data fails with a clear message, not a fake rate.' : '网络数据失败会明确提示，不用假汇率。'}</p></div></div></div></section>`;
    const jsonld = [{ '@type': 'ItemList', itemListElement: hubList.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: label({ zh: h.zh, en: h.en }, lang), url: abs(lang, h.slug) })) }];
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, jsonld }));
  }
}

function aboutPage() {
  for (const lang of ['zh', 'en']) {
    const pagePath = 'about';
    const title = isEn(lang) ? 'About netcn Tools' : '关于 netcn 工具';
    const desc = isEn(lang) ? 'How netcn Tools works: local processing, data sources, no fake network data, bilingual pages.' : 'netcn 工具的工作方式：本地处理、数据来源、网络数据失败即报错、中英双语。';
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], [pagePath, isEn(lang) ? 'About' : '关于']]))}
${pageHead({ lang, kicker: isEn(lang) ? 'ABOUT' : '关于', title, lead: desc })}
<div class="content-grid">
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'LOCAL FIRST' : '本地优先'}</div><h2>${isEn(lang) ? 'No server, no uploads' : '没有服务器，不上传文件'}</h2><p>${isEn(lang) ? 'Unit, size, date, text, image, PDF and audio/video tools run in the browser. Files never pass through a server. The only network requests are for data that must be live, such as exchange rates.' : '单位、尺寸、日期、文字、图片、PDF 和音视频工具都在浏览器中运行，文件不经过服务器。只有必须实时的数据才会请求网络，例如汇率。'}</p></section>
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'NETWORK DATA' : '网络数据'}</div><h2>${isEn(lang) ? 'Failures are explicit' : '失败就明确失败'}</h2><p>${isEn(lang) ? 'Exchange rates must come from live sources. If every online source fails, the page shows “Data fetch failed” and gives no result. We do not use local snapshots, old rates or sample values.' : '汇率必须来自在线数据源。所有在线源都失败时，页面显示“数据获取失败”，不给出结果。我们不使用本地快照、旧汇率或示例值。'}</p></section>
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'SOURCES' : '来源'}</div><h2>${isEn(lang) ? 'Traceable data' : '数据可追溯'}</h2><p>${isEn(lang) ? 'Unit factors follow NIST/ISO definitions; size charts cite regional standards; currency pages show the actual source and data date when available.' : '单位因子遵循 NIST/ISO 定义；尺码表标注地区标准；汇率页在成功时显示实际来源和数据日期。'}</p></section>
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'BILINGUAL' : '中英双语'}</div><h2>${isEn(lang) ? 'Written for each language' : '两种语言分别写'}</h2><p>${isEn(lang) ? 'English pages are not machine translations. Examples, units, currencies and caveats are localized; Chinese-specific units are explained.' : '英文页不是机翻。例子、单位、货币和注意事项会本地化；中国特有单位会在英文页解释。'}</p></section>
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'PRIVACY & LEGAL' : '隐私与法律'}</div><h2>${isEn(lang) ? 'Local by default, open content' : '默认本地，内容开放'}</h2><p>${isEn(lang) ? 'No account, no uploads and no email gate. Files processed by the tools stay in your browser. All original content and source code are licensed CC BY 4.0; reuse is allowed with credit to netcn.org. Read the ' : '不要求账号、不上传文件、不要求邮箱；工具处理的文件留在浏览器本地。原创内容与源代码均采用 CC BY 4.0；可复用但必须署名 netcn.org。请阅读 '}<a href="https://netcn.org/disclaimer/">${isEn(lang) ? 'netcn legal page' : 'netcn 法律页'}</a>${isEn(lang) ? '. Financial, health and construction results are estimates, not professional advice.' : '。财务、健康和建筑类结果仅供参考，不构成专业建议。'}</p></section>
  <section class="card content-card"><div class="card-kicker">${isEn(lang) ? 'FEEDBACK' : '反馈'}</div><h2>${isEn(lang) ? 'Report a problem in public' : '发现问题，公开反馈'}</h2><p>${isEn(lang) ? 'For data-source, calculation or page issues, use the ' : '如发现数据来源、计算结果或页面问题，请通过 '}<a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">${isEn(lang) ? 'netcn public feedback channel' : 'netcn 公开反馈渠道'}</a>${isEn(lang) ? '. Do not post sensitive personal information.' : ' 反馈；请勿提交敏感个人信息。'}</p></section>
</div>
<p class="foot-note">${isEn(lang) ? `Updated ${UPDATED}.` : `更新于 ${UPDATED}。`}</p>`;
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, activeHub: null }));
    if (!isEn(lang)) indexable.push(pagePath);
  }
}

function searchPage() {
  for (const lang of ['zh', 'en']) {
    const pagePath = 'search';
    const title = isEn(lang) ? 'Search tools' : '搜索工具';
    const desc = isEn(lang) ? 'Search all netcn tools by name or alias.' : '按名称或别名搜索全部 netcn 工具。';
    const body = `${breadcrumb(lang, crumbs(lang, [['', isEn(lang) ? 'Home' : '首页'], [pagePath, isEn(lang) ? 'Search' : '搜索']]))}
${pageHead({ lang, kicker: isEn(lang) ? 'SEARCH' : '搜索', title, lead: isEn(lang) ? 'Search by tool name, alias or common question.' : '按工具名、别名或常见问句搜索。' })}
<form class="search-box" action="${urlFor(lang, 'search')}" method="get"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="searchInput" type="search" name="q" placeholder="${isEn(lang) ? 'Search tools...' : '搜索工具...'}" aria-label="${isEn(lang) ? 'Search' : '搜索'}"><button class="search-go" type="submit">${isEn(lang) ? 'Search' : '搜索'}</button></form>
<p class="search-hint" id="searchStatus">${isEn(lang) ? 'Type a keyword to search.' : '输入关键词开始搜索。'}</p>
<div class="tool-grid" id="searchResults" aria-live="polite"></div>
<div class="empty-state" id="searchEmpty"><strong>${isEn(lang) ? 'No matching tools' : '没有找到匹配的工具'}</strong><span>${isEn(lang) ? 'Try a shorter keyword or browse a hub from the homepage.' : '试试更短的关键词，或从首页场景分类进入。'}</span></div>`;
    writePage(lang, pagePath, page({ lang, path: pagePath, title, description: desc, body, scripts: [`/assets/search.js?v=${ASSET}`], noindex: true, activeHub: null }));
  }
}

function buildSearchIndex() {
  const entries = [];
  const add = (id, type, status, hub, zh, en) => entries.push({ id, type, status, hub, zh, en });
  for (const h of HUBS) {
    add('hub-' + h.id, 'hub', h.status, h.id,
      { title: h.zh, desc: h.desc.zh, url: urlFor('zh', h.slug), aliases: [h.zh, h.en, '工具', '计算器'] },
      { title: h.en, desc: h.desc.en, url: urlFor('en', h.slug), aliases: [h.zh, h.en, 'tools', 'calculator'] });
  }
  add('hub-currency', 'hub', 'live', 'money',
    { title: '汇率换算', desc: '10 个常用币种、在线参考价和走势。', url: urlFor('zh', 'currency'), aliases: ['汇率', '货币', '美元', '人民币'] },
    { title: 'Currency Converter', desc: '10 currencies, live reference rates and trends.', url: urlFor('en', 'currency'), aliases: ['currency', 'exchange rate', 'USD', 'CNY'] });
  add('hub-sizes', 'hub', 'live', 'measure',
    { title: '尺码对照', desc: '鞋码、服装、纸张、电视、戒指、床垫、照片和行李箱尺寸。', url: urlFor('zh', 'sizes'), aliases: ['尺码', '鞋码', '服装', '纸张', '电视', '戒指', '床垫', '照片', '行李箱'] },
    { title: 'Size Charts', desc: 'Shoe, clothing, paper, TV, ring, mattress, photo and luggage sizes.', url: urlFor('en', 'sizes'), aliases: ['size', 'shoe size', 'clothing', 'paper', 'TV', 'ring', 'mattress', 'photo', 'luggage'] });
  for (const t of TOOLS) {
    add('tool-' + t.id, 'tool', t.status, t.hub,
      { title: t.zh, desc: t.desc.zh, url: t.status === 'live' ? urlFor('zh', t.slug) : null, aliases: [...(t.aliases || []), t.zh] },
      { title: t.en, desc: t.desc.en, url: t.status === 'live' ? urlFor('en', t.slug) : null, aliases: [...(t.aliases || []), t.en] });
  }
  for (const c of CATS) {
    add('cat-' + c.id, 'page', 'live', 'measure',
      { title: c.zh + '换算', desc: c.intro.zh, url: urlFor('zh', `units/${c.id}`), aliases: [c.zh, c.en, ...c.units.flatMap((u) => u.aliases || [])] },
      { title: c.en + ' Converter', desc: c.intro.en, url: urlFor('en', `units/${c.id}`), aliases: [c.zh, c.en, ...c.units.flatMap((u) => u.aliases || [])] });
    for (const p of c.pairs) {
      add('pair-' + p.slug.replace(/\//g, '-'), 'page', 'live', 'measure',
        { title: p.zh, desc: p.intro.zh, url: urlFor('zh', p.slug), aliases: [...(p.aliases || []), p.zh, c.zh] },
        { title: p.en, desc: p.intro.en, url: urlFor('en', p.slug), aliases: [...(p.aliases || []), p.en, c.en] });
    }
  }
  for (const s of SIZES) {
    add('size-' + s.id, 'page', 'live', 'measure',
      { title: s.zh, desc: s.intro.zh, url: urlFor('zh', s.slug), aliases: [...(s.aliases || []), s.zh] },
      { title: s.en, desc: s.intro.en, url: urlFor('en', s.slug), aliases: [...(s.aliases || []), s.en] });
  }
  for (const p of PAIRS) {
    add('fx-' + p.slug, 'page', 'live', 'money',
      { title: p.zh, desc: p.intro.zh, url: urlFor('zh', `currency/${p.slug}`), aliases: [...(p.aliases || []), p.zh] },
      { title: p.en, desc: p.intro.en, url: urlFor('en', `currency/${p.slug}`), aliases: [...(p.aliases || []), p.en] });
  }
  writeFile('search-index.json', JSON.stringify({ generated: UPDATED, entries }, null, 2));
}

function buildManifest() {
  writeFile('manifest.webmanifest', JSON.stringify({
    id: '/',
    name: 'netcn 工具 · netcn Tools',
    short_name: 'netcn Tools',
    description: '度量衡、尺寸、汇率与日常工具；计算在浏览器完成，文件不上传。Units, sizes, exchange rates and everyday tools with local processing.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f6f7f7',
    theme_color: '#0e7490',
    lang: 'zh-CN',
    dir: 'ltr',
    categories: ['utilities', 'productivity', 'reference'],
    icons: [
      { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      { src: '/assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }
    ],
    shortcuts: [
      { name: '汇率换算 · Currency', url: '/currency/' },
      { name: '单位换算 · Units', url: '/units/' },
      { name: 'PDF 合并 · Merge PDF', url: '/files/pdf-merge/' }
    ]
  }, null, 2) + '\n');
}

function buildServiceWorker() {
  const core = [
    '/', '/en/', '/offline.html', '/manifest.webmanifest', '/favicon.ico',
    `/assets/tools.css?v=${ASSET}`, `/assets/tools.js?v=${ASSET}`,
    `/assets/units.js?v=${ASSET}`, `/assets/fx-core.js?v=${ASSET}`,
    `/assets/fx.js?v=${ASSET}`, `/assets/rates.js?v=${ASSET}`,
    `/assets/travel.js?v=${ASSET}`, `/assets/time-core.js?v=${ASSET}`,
    `/assets/time.js?v=${ASSET}`, `/assets/text-tools.js?v=${ASSET}`,
    `/assets/image-tools.js?v=${ASSET}`, `/assets/pdf-tools.js?v=${ASSET}`,
    `/assets/calc-tools.js?v=${ASSET}`, `/assets/search.js?v=${ASSET}`,
    '/assets/icon-192.png', '/assets/icon-512.png', '/assets/icon.svg',
    `/shell/shell.js?v=${SHELL_JS}`, `/shell/netcn-shell.css?v=${SHELL_CSS}`,
    `/shell/netcn-ui.css?v=${SHELL_CSS}`
  ];
  writeFile('sw.js', `/* netcn tools service worker · ${ASSET} */
const CACHE = 'web-tools-calculators-${SHELL_JS}';
const CORE = ${JSON.stringify(core, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('/offline.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
      }
      return response;
    }))
  );
});
`);
}

function buildLlms() {
  const lines = [
    '# netcn 工具 · netcn Tools',
    '',
    '> 度量衡、尺寸、汇率与日常工具。计算在浏览器完成，文件不上传；汇率只用在线源，全部失败时明确报错，不使用本地快照。',
    '> Units, sizes, exchange rates and everyday tools. Calculations run in the browser, files are never uploaded, and exchange rates fail visibly instead of using local snapshots.',
    '',
    `Canonical: ${SITE}/`,
    `Chinese: ${SITE}/`,
    `English: ${SITE}/en/`,
    `Sitemap: ${SITE}/sitemap.xml`,
    '',
    '## Hubs',
    ''
  ];
  for (const hub of HUBS) {
    lines.push(`- ${hub.zh} / ${hub.en}: ${SITE}${urlFor('zh', hub.slug)} | ${SITE}${urlFor('en', hub.slug)}`);
  }
  lines.push('', '## Tools', '');
  for (const hub of HUBS) {
    const items = TOOLS.filter((t) => t.hub === hub.id && t.status === 'live');
    if (!items.length) continue;
    lines.push(`### ${hub.zh} / ${hub.en}`, '');
    for (const t of items) {
      lines.push(`- ${t.zh} / ${t.en}: ${SITE}${urlFor('zh', t.slug)} | ${SITE}${urlFor('en', t.slug)}`);
    }
    lines.push('');
  }
  lines.push(
    '## Policies',
    '',
    '- File tools process files locally in the browser and never upload them.',
    '- Exchange rates come from online sources only. If every source fails, the page shows a visible failure and no conversion result.',
    '- Health, finance and size tools are references, not medical, investment or purchasing advice.',
    ''
  );
  writeFile('llms.txt', lines.join('\n'));
}

function offlinePage() {
  writeFile('offline.html', `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, follow">
<title>离线 · Offline | netcn 工具</title>
<style>
:root{color-scheme:light dark;--bg:#f6f7f7;--ink:#12262b;--muted:#5b7075;--card:#fff;--line:#dce4e5;--teal:#0e7490}
@media (prefers-color-scheme:dark){:root{--bg:#05080d;--ink:#e9eff6;--muted:#98a6b7;--card:#0b1219;--line:#1a2733;--teal:#22d3ee}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--ink);font:16px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}
.card{max-width:560px;width:100%;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:34px 30px;box-shadow:0 18px 50px rgba(11,20,22,.08)}
.badge{display:inline-flex;align-items:center;gap:8px;color:var(--teal);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.badge img{width:28px;height:28px;border-radius:8px}
h1{font-size:28px;line-height:1.25;margin:18px 0 10px}
p{margin:0 0 14px;color:var(--muted)}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:11px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600}
a.primary{background:var(--teal);border-color:var(--teal);color:#fff}
.small{font-size:13px;margin-top:16px}
</style>
</head>
<body>
<main class="card">
  <span class="badge"><img src="/assets/icon-192.png" alt="">netcn tools</span>
  <h1>现在处于离线状态<br>You are offline</h1>
  <p>网络恢复后刷新即可继续。已缓存的计算器仍可打开；汇率需要联网，离线时会明确显示数据获取失败。</p>
  <p>Refresh when you are back online. Cached calculators still work; exchange rates need the network and will show a visible failure while offline.</p>
  <div class="actions"><a class="primary" href="/">返回首页 · Home</a><a href="/en/">English</a></div>
  <p class="small">netcn 工具 · 本地计算，文件不上传 / Local processing, no file uploads.</p>
</main>
</body>
</html>
`);
}


function buildSitemap() {
  const urls = [];
  const seen = new Set();
  const add = (p) => { if (!seen.has(p)) { seen.add(p); urls.push(p); } };
  indexable.forEach(add);
  const rows = [];
  for (const p of urls) {
    for (const lang of ['zh', 'en']) {
      rows.push(`  <url>
    <loc>${abs(lang, p)}</loc>
    <lastmod>${UPDATED}</lastmod>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${abs('zh', p)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${abs('en', p)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs('zh', p)}"/>
  </url>`);
    }
  }
  writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n`);
  writeFile('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
}

indexable.push('');
homePage();
for (const hub of HUBS) hubPage(hub);
for (const cat of CATS) { generateUnitCategory(cat); for (const pair of cat.pairs) generateUnitPair(cat, pair); }
sizeHub();
for (const s of SIZES) generateSize(s);
currencyHub();
for (const p of PAIRS) generateCurrencyPair(p);
generateRateTable();
generateTravelBudget();
for (const tool of TIME_TOOLS) generateTimeTool(tool);
for (const tool of TEXT_TOOLS) generateTextTool(tool);
for (const tool of IMAGE_TOOLS) generateFileTool(tool, 'image');
for (const tool of PDF_TOOLS) generateFileTool(tool, 'pdf');
for (const tool of CALC_TOOLS) generateCalcTool(tool);
aboutPage();
searchPage();
buildManifest();
buildServiceWorker();
buildLlms();
offlinePage();
buildSearchIndex();
buildSitemap();

console.log(JSON.stringify({
  hubs: HUBS.length,
  tools: TOOLS.length,
  liveTools: TOOLS.filter((t) => t.status === 'live').length,
  unitCategories: CATS.length,
  unitPairs: CATS.reduce((n, c) => n + c.pairs.length, 0),
  sizes: SIZES.length,
  currencyPairs: PAIRS.length,
  currencyTools: CURRENCY_TOOLS.length,
  timeTools: TIME_TOOLS.length,
  textTools: TEXT_TOOLS.length,
  imageTools: IMAGE_TOOLS.length,
  pdfTools: PDF_TOOLS.length,
  calcTools: CALC_TOOLS.length,
  indexablePaths: indexable.length,
  pages: indexable.length * 2 + 2 + 1
}, null, 2));
