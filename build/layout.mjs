import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/* 版本常量唯一源：core/sites.json（批次 1 收编；改版本只改 sites.json） */
const SITE_CFG = JSON.parse(fs.readFileSync(path.resolve(HERE, '../../core/sites.json'), 'utf8'));

const SITE = 'https://tools.netcn.org';
const ASSET = SITE_CFG.version;
const SHELL_JS = SITE_CFG.version;
const SHELL_CSS = SITE_CFG.version;

export { SITE, ASSET, SHELL_JS, SHELL_CSS };

export function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isEn(lang) { return lang === 'en'; }

export function urlFor(lang, path = '') {
  const clean = String(path || '').replace(/^\/+|\/+$/g, '');
  if (!clean) return isEn(lang) ? '/en/' : '/';
  return isEn(lang) ? `/en/${clean}/` : `/${clean}/`;
}

export function label(obj, lang) {
  return obj && (obj[lang] != null ? obj[lang] : obj.zh) || '';
}

const ICONS = {
  money: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 12h6M12 8v8"/>',
  time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  body: '<path d="M12 20s-7-4.2-7-9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.8c0 5-7 9.2-7 9.2Z"/><path d="M8 12h2l1-2 1.5 4L14 12h2"/>',
  measure: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7 7v3M11 7v5M15 7v3M19 7v5"/>',
  text: '<path d="M4 6h16M4 10h12M4 14h16M4 18h9"/>',
  files: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 15 3-3 2 2 3-4 2 5"/>',
  life: '<path d="m3 11 9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/>',
  study: '<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 11v5c2 1 3 2 5 2s3-1 5-2v-5"/>',
  fun: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".8"/><circle cx="15" cy="9" r=".8"/><circle cx="9" cy="15" r=".8"/><circle cx="15" cy="15" r=".8"/><circle cx="12" cy="12" r=".8"/>'
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.measure}</svg>`;
}

function navLinks(lang) {
  return [
    ['https://netcn.org/', 'nav', isEn(lang) ? 'Nav' : '导航'],
    ['https://ask.netcn.org/', 'ask', isEn(lang) ? 'Science Q&A' : '科学问答'],
    ['https://quiz.netcn.org/', 'quiz', isEn(lang) ? 'Brain Teasers' : '头脑体操'],
    [urlFor(lang, ''), 'tools', isEn(lang) ? 'Tools' : '工具箱'],
    ['https://res.netcn.org/' + (isEn(lang) ? 'en/' : ''), 'template', isEn(lang) ? 'Resources' : '素材库'],
    ['https://sky.netcn.org/', 'sky', isEn(lang) ? 'Sky Watch' : '火烧云'],
    ['https://game.netcn.org/', 'game', isEn(lang) ? 'Games' : '玩游戏']
  ];
}

function head({ lang, path, title, description, noindex, jsonld = [], activeHub }) {
  const home = urlFor(lang, '');
  const alt = urlFor(isEn(lang) ? 'zh' : 'en', path);
  const canonical = SITE + urlFor(lang, path);
  const lock = isEn(lang) ? 'en' : 'zh';
  const siteName = isEn(lang) ? 'netcn Tools' : 'netcn 工具';
  const graph = [
    {
      '@type': 'WebSite',
      '@id': SITE + '/#website',
      name: siteName,
      url: SITE + '/',
      inLanguage: isEn(lang) ? 'en' : 'zh-CN'
    },
    ...jsonld
  ];
  return `<!DOCTYPE html>
<html lang="${isEn(lang) ? 'en' : 'zh-CN'}" data-alt-href="${alt}">
<head>
  <meta charset="UTF-8">
  <script id="ncn-theme-boot">(function(){try{var d=document.documentElement,t="";var m=(document.cookie||"").match(/(?:^|; )ncn_theme=(dark|light)/g);if(m&&m.length){t=m[m.length-1].split("=")[1]||""}if(t!=="dark"&&t!=="light"){try{t=localStorage.getItem("theme")||""}catch(e){}}if(t!=="dark"&&t!=="light"){t=(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}d.setAttribute("data-theme",t);if(t==="dark"){d.classList.add("dark")}else{d.classList.remove("dark")}}catch(e){}})();</script>
  <script>try{localStorage.setItem('lang','${lock}');document.cookie='ncn_lang=${lock};path=/;max-age=31536000;samesite=lax';}catch(e){}</script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex, follow">' : ''}
  <title>${esc(title)}</title>
  <link rel="icon" href="/favicon.ico" sizes="16x16 24x24 32x32 48x48">
  <link rel="apple-touch-icon" href="/assets/icon-192.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <meta name="theme-color" content="#0e7490">
  <meta name="application-name" content="${siteName}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-CN" href="${SITE + urlFor('zh', path)}">
  <link rel="alternate" hreflang="en" href="${SITE + urlFor('en', path)}">
  <link rel="alternate" hreflang="x-default" href="${SITE + urlFor('zh', path)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${siteName}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  <link rel="stylesheet" href="/assets/tools.css?v=${ASSET}">
  <link rel="stylesheet" href="/shell/netcn-shell.css?v=${SHELL_CSS}">
  <link rel="stylesheet" href="/shell/netcn-ui.css?v=${SHELL_CSS}">
  <script src="/shell/shell.js?v=${SHELL_JS}"></script>
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>`;
}

function shell(lang, activeHub) {
  const home = urlFor(lang, '');
  const links = navLinks(lang).map(([href, key, text]) => {
    const current = key === 'tools' ? ' aria-current="page"' : '';
    return `<a href="${href}" data-nc-to="${key}"${current}>${esc(text)}</a>`;
  }).join('');
  return `<nav class="nc-shell" data-nc="tools" aria-label="${isEn(lang) ? 'netcn site navigation' : 'netcn 站点导航'}">
  <a class="nc-brand" href="${home}" aria-label="${isEn(lang) ? 'Back to home' : '返回首页'}"><span class="nc-mk" aria-hidden="true"></span><span class="nc-brand-txt">${isEn(lang) ? 'Tools' : '工具'}</span></a>
  <nav class="nc-sw" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">${links}</nav>
  <form class="nc-search has-icon" action="${urlFor(lang, 'search')}" method="get">
    <span class="search-icon" aria-hidden="true">⌕</span>
    <input type="search" name="q" placeholder="${isEn(lang) ? 'Search tools...' : '搜索工具...'}" aria-label="${isEn(lang) ? 'Search' : '搜索'}">
  </form>
  <div class="nc-tools">
    <button class="nc-tool" id="ncTheme" type="button" aria-label="${isEn(lang) ? 'Toggle theme' : '切换明暗'}">☾</button>
    <button class="nc-tool" id="ncLang" type="button" aria-label="${isEn(lang) ? 'Switch to Chinese' : 'Switch to English'}">${isEn(lang) ? 'ZH' : 'EN'}</button>
  </div>
</nav>
${subnav(lang, activeHub)}`;
}

function subnav(lang, activeHub) {
  const hubs = [
    ['money', isEn(lang) ? 'Money' : '算钱'],
    ['time', isEn(lang) ? 'Time' : '算时间'],
    ['body', isEn(lang) ? 'Body' : '算身体'],
    ['units', isEn(lang) ? 'Measure' : '算尺寸 / 单位'],
    ['sizes', isEn(lang) ? 'Sizes' : '尺码'],
    ['text', isEn(lang) ? 'Text' : '处理文字'],
    ['files', isEn(lang) ? 'Files' : '图片 / PDF'],
    ['life', isEn(lang) ? 'Life' : '生活 / 家居'],
    ['study', isEn(lang) ? 'Study' : '学习 / 办公'],
    ['fun', isEn(lang) ? 'Fun' : '趣味 / 随机']
  ];
  return `<nav class="tools-subnav" aria-label="${isEn(lang) ? 'Tool categories' : '工具分类'}"><div class="tools-subnav-inner">
${hubs.map(([slug, text]) => `<a href="${urlFor(lang, slug)}" class="${slug === activeHub ? 'is-active' : ''}">${esc(text)}</a>`).join('')}
</div></nav>`;
}

function footer(lang) {
  const links = [
    ['https://netcn.org/', 'nav', isEn(lang) ? 'Nav' : '导航'],
    ['https://ask.netcn.org/', 'ask', isEn(lang) ? 'Science Q&A' : '科学问答'],
    ['https://quiz.netcn.org/', 'quiz', isEn(lang) ? 'Brain Teasers' : '头脑体操'],
    [urlFor(lang, ''), 'tools', isEn(lang) ? 'Tools' : '工具箱'],
    ['https://res.netcn.org/' + (isEn(lang) ? 'en/' : ''), 'template', isEn(lang) ? 'Resources' : '素材库'],
    ['https://sky.netcn.org/', 'sky', isEn(lang) ? 'Sky Watch' : '火烧云'],
    ['https://game.netcn.org/', 'game', isEn(lang) ? 'Games' : '玩游戏']
  ];
  return `<footer class="nc-foot">
  <nav class="nc-foot-nav" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">
${links.map(([href, key, text]) => `<a href="${href}" data-nc-to="${key}"${key === 'tools' ? ' aria-current="page"' : ''}>${esc(text)}</a>`).join('')}
  </nav>
  <span class="nc-foot-note">CC BY 4.0 · netcn.org</span>
  <a class="nc-foot-legal" href="https://netcn.org/disclaimer/">${isEn(lang) ? 'Disclaimer' : '免责声明'}</a>
  <span class="nc-foot-site">${isEn(lang) ? 'Tools · local processing' : '工具站 · 本地计算'}</span>
</footer>`;
}

export function page({ lang, path, title, description, body, scripts = [], noindex = false, jsonld = [], activeHub = null }) {
  return `${head({ lang, path, title, description, noindex, jsonld, activeHub })}
<body class="tools-page">
${shell(lang, activeHub)}
<main>
${body}
</main>
${footer(lang)}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="/assets/tools.js?v=${ASSET}"></script>
${scripts.map((src) => `<script src="${src}"></script>`).join('\n')}
<script>if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}</script>
</body>
</html>`;
}

export function breadcrumb(lang, items) {
  return `<nav class="breadcrumb" aria-label="${isEn(lang) ? 'Breadcrumb' : '面包屑'}">
${items.map(([href, text], i) => i === items.length - 1 ? `<span>${esc(text)}</span>` : `<a href="${href}">${esc(text)}</a><span class="sep">/</span>`).join('')}
</nav>`;
}

export function pageHead({ lang, kicker, title, lead, meta = [] }) {
  return `<header class="page-head">
  <p class="kicker">${esc(kicker)}</p>
  <h1>${esc(title)}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
  ${meta.length ? `<div class="meta-row">${meta.join('')}</div>` : ''}
</header>`;
}

export function faq(items, lang) {
  if (!items || !items.length) return '';
  return `<div class="faq">${items.map((item, i) => `<details${i === 0 ? ' open' : ''}>
  <summary>${esc(label(item.q, lang))}</summary>
  <p>${esc(label(item.a, lang))}</p>
</details>`).join('')}</div>`;
}

export function sourceList(sources, lang) {
  if (!sources || !sources.length) return '';
  return `<ul class="source-list">${sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
}

export function relatedLinks(items, lang) {
  if (!items || !items.length) return '';
  return `<div class="related-grid">${items.map((it) => `<a class="related-link" href="${urlFor(lang, it.path)}"><span>${esc(label(it.title, lang))}</span><span class="code">${esc(it.code || '')}</span></a>`).join('')}</div>`;
}

export function toolCard(tool, lang) {
  const isLive = tool.status === 'live';
  const title = label({ zh: tool.zh, en: tool.en }, lang);
  const desc = label(tool.desc, lang);
  if (!isLive) {
    return `<button class="tool-card is-soon" type="button" data-coming>
  <h3>${esc(title)}</h3><p>${esc(desc)}</p>
  <div class="tool-foot"><span class="badge soon">${isEn(lang) ? 'Planned' : '建设中'}</span><span class="tool-arrow">→</span></div>
</button>`;
  }
  return `<a class="tool-card" href="${urlFor(lang, tool.slug)}">
  <h3>${esc(title)}</h3><p>${esc(desc)}</p>
  <div class="tool-foot"><span class="badge live">${isEn(lang) ? 'Live' : '可用'}</span><span class="tool-arrow">→</span></div>
</a>`;
}

export function hubCard(hub, lang) {
  const live = hub.status === 'live';
  const title = label({ zh: hub.zh, en: hub.en }, lang);
  const desc = label(hub.desc, lang);
  return `<a class="cat-card" href="${urlFor(lang, hub.slug)}">
  <div class="cat-top"><span class="cat-icon" aria-hidden="true">${icon(hub.icon)}</span><span class="badge ${live ? 'live' : 'soon'}">${live ? (isEn(lang) ? 'Live' : '可用') : (isEn(lang) ? 'Building' : '建设中')}</span></div>
  <h3>${esc(title)}</h3><p>${esc(desc)}</p>
  <div class="cat-meta"><span class="badge">${live ? (isEn(lang) ? 'Tools ready' : '已有工具') : (isEn(lang) ? `${hub.plannedCount}+ planned` : `规划 ${hub.plannedCount}+`)}</span></div>
  <span class="cat-link">${isEn(lang) ? 'Open hub' : '进入分类'}</span>
</a>`;
}

export function converter({ lang, category, pair, config, formulaText, formulaBoxText, initialResult, initialRows, tableValuesLabel }) {
  const from = config.from;
  const to = config.to;
  const fromName = label(from.name, lang);
  const toName = label(to.name, lang);
  const precision = config.precision || 4;
  return `<section class="card card-pad" aria-label="${isEn(lang) ? 'Converter' : '换算器'}">
  <div class="card-kicker">${isEn(lang) ? 'CONVERTER' : '换算器'}</div>
  <h2>${isEn(lang) ? 'Enter a value' : '输入一个数值'}</h2>
  <div class="convert-grid">
    <div class="field">
      <label for="fromValue">${isEn(lang) ? 'From' : '从'}</label>
      <div class="input-row">
        <input id="fromValue" type="number" inputmode="decimal" value="1" step="any" aria-label="${isEn(lang) ? 'Value' : '数值'}">
        <select id="fromUnit" aria-label="${isEn(lang) ? 'Source unit' : '源单位'}"></select>
      </div>
    </div>
    <button class="swap-btn" id="swapBtn" type="button" aria-label="${isEn(lang) ? 'Swap units' : '交换单位'}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>
    </button>
    <div class="field">
      <label for="toValue">${isEn(lang) ? 'To' : '到'}</label>
      <div class="input-row result-row">
        <output id="toValue" aria-live="polite">${esc(initialResult)}</output>
        <select id="toUnit" aria-label="${isEn(lang) ? 'Target unit' : '目标单位'}"></select>
      </div>
    </div>
  </div>
  <div class="converter-foot">
    <div class="formula" id="formula">${esc(formulaText)}</div>
    <div class="seg" role="group" aria-label="${isEn(lang) ? 'Precision' : '精度'}">
      ${[2, 4, 6, 8].map((p) => `<button type="button" data-precision="${p}" aria-pressed="${p === precision ? 'true' : 'false'}">${p}</button>`).join('')}
    </div>
    <button class="btn" id="copyBtn" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
      <span>${isEn(lang) ? 'Copy result' : '复制结果'}</span>
    </button>
  </div>
  <script type="application/json" id="unit-config">${JSON.stringify(config)}</script>
</section>`;
}

export function formulaCard({ lang, formulaBoxText }) {
  return `<section class="card card-pad">
  <div class="card-kicker">${isEn(lang) ? 'FORMULA' : '公式'}</div>
  <h2>${isEn(lang) ? 'The relationship' : '换算关系'}</h2>
  <div class="formula-box" id="formulaBox">${esc(formulaBoxText)}</div>
</section>`;
}

export function conversionTable({ lang, initialRows, fromName, toName, pairLabel, valuesLabel }) {
  return `<section class="card table-card">
  <div class="table-head">
    <div><div class="card-kicker">${isEn(lang) ? 'COMMON VALUES' : '常用值'}</div><h2>${isEn(lang) ? 'Quick reference' : '快速对照'}</h2></div>
    <span class="badge" id="tablePair">${esc(pairLabel)}</span>
  </div>
  <div class="table-wrap"><table class="data-table" id="conversionTable">
    <thead><tr><th id="thFrom">${esc(fromName)}</th><th id="thTo">${esc(toName)}</th></tr></thead>
    <tbody>${initialRows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
  </table></div>
</section>`;
}

export function currencyConverterCard({ lang, from, to, currencies }) {
  const fromCode = from;
  const toCode = to;
  return `<section class="card card-pad" aria-label="${isEn(lang) ? 'Currency converter' : '汇率换算器'}">
  <div class="card-kicker">${isEn(lang) ? 'CONVERTER' : '换算器'}</div>
  <h2>${isEn(lang) ? 'Enter an amount' : '输入金额'}</h2>
  <div class="convert-grid">
    <div class="field">
      <label for="amount">${isEn(lang) ? 'From' : '从'}</label>
      <div class="input-row">
        <input id="amount" type="number" inputmode="decimal" value="100" min="0" step="any" aria-label="${isEn(lang) ? 'Amount' : '金额'}">
        <select id="fromCurrency" aria-label="${isEn(lang) ? 'Source currency' : '源币种'}"></select>
      </div>
    </div>
    <button class="swap-btn" id="swapBtn" type="button" aria-label="${isEn(lang) ? 'Swap currencies' : '交换币种'}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>
    </button>
    <div class="field">
      <label for="resultValue">${isEn(lang) ? 'To' : '到'}</label>
      <div class="input-row result-row">
        <output id="resultValue" aria-live="polite">—</output>
        <span class="result-unit" id="resultCurrency">${esc(toCode)}</span>
        <select id="toCurrency" aria-label="${isEn(lang) ? 'Target currency' : '目标币种'}"></select>
      </div>
    </div>
  </div>
  <div class="rate-line">
    <strong id="rateNow">1 ${esc(fromCode)} = — ${esc(toCode)}</strong>
    <span class="muted" id="inverseRate">1 ${esc(toCode)} = — ${esc(fromCode)}</span>
  </div>
  <div class="converter-foot">
    <div class="formula">${isEn(lang) ? 'Reference rate, not a transaction rate; the source is shown above.' : '参考价，非交易价；数据源会显示在页头。'}</div>
    <button class="btn" id="refreshBtn" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 9a7 7 0 0 1 11.5-2.6L20 9M4 15l2.4 2.6A7 7 0 0 0 17.9 15"/></svg><span>${isEn(lang) ? 'Refresh' : '刷新'}</span></button>
    <button class="btn" id="copyBtn" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg><span>${isEn(lang) ? 'Copy result' : '复制结果'}</span></button>
  </div>
  <script type="application/json" id="fx-config">${JSON.stringify({ from: fromCode, to: toCode })}</script>
</section>`;
}

export function statusPill(lang) {
  return `<span class="status-pill" id="statusPill" data-state="loading"><span class="status-dot" aria-hidden="true"></span><span id="statusText">${isEn(lang) ? 'Fetching the latest rate…' : '正在获取最新汇率…'}</span></span>`;
}

export function chartCard(lang, pairLabel) {
  return `<section class="card chart-card">
  <div class="chart-head"><div><div class="card-kicker">${isEn(lang) ? 'TREND' : '走势'}</div><h2>${isEn(lang) ? 'Last 30 days' : '近 30 天'}</h2><p id="chartPair">${esc(pairLabel)}</p></div><span class="badge" id="chartRange">—</span></div>
  <div class="chart-body"><div class="chart-plot" id="chartBody"></div><div class="chart-empty" id="chartEmpty">${isEn(lang) ? 'Loading chart…' : '正在获取走势…'}</div></div>
  <div class="chart-legend" id="chartLegend"></div>
</section>`;
}

export function relatedHubLinks(lang, hubs) {
  return `<section class="card content-card" style="margin-top:18px">
  <div class="card-kicker">${isEn(lang) ? 'RELATED' : '相关'}</div>
  <h2>${isEn(lang) ? 'Other categories' : '其他分类'}</h2>
  <div class="related-grid">${hubs.map((h) => `<a class="related-link" href="${urlFor(lang, h.slug)}"><span>${esc(label({zh:h.zh,en:h.en}, lang))}</span><span class="code">HUB</span></a>`).join('')}</div>
</section>`;
}

export function metaChip(text) { return `<span class="chip">${esc(text)}</span>`; }

export function formatNumber(value, digits = 4) {
  const abs = Math.abs(value);
  if (abs !== 0 && abs < Math.pow(10, -digits)) return value.toExponential(Math.min(8, Math.max(2, digits)));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
}

export function convertLinear(value, fromFactor, toFactor) {
  return value * fromFactor / toFactor;
}

export function convertTemperature(value, from, to) {
  let c;
  if (from === 'c') c = value;
  else if (from === 'f') c = (value - 32) * 5 / 9;
  else c = value - 273.15;
  if (to === 'c') return c;
  if (to === 'f') return c * 9 / 5 + 32;
  return c + 273.15;
}

export function temperatureFormula(lang, from, to) {
  const zh = { c: '摄氏度', f: '华氏度', k: '开尔文' };
  const en = { c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin' };
  const z = zh[from] + ' → ' + zh[to];
  const e = en[from] + ' → ' + en[to];
  const lines = {
    cf: ['°F = °C × 9/5 + 32', '°F = °C × 9/5 + 32'],
    fc: ['°C = (°F - 32) × 5/9', '°C = (°F - 32) × 5/9'],
    ck: ['K = °C + 273.15', 'K = °C + 273.15'],
    kc: ['°C = K - 273.15', '°C = K - 273.15'],
    fk: ['K = (°F - 32) × 5/9 + 273.15', 'K = (°F - 32) × 5/9 + 273.15'],
    kf: ['°F = (K - 273.15) × 9/5 + 32', '°F = (K - 273.15) × 9/5 + 32']
  };
  return (isEn(lang) ? e : z) + '：' + (lines[from + to] ? lines[from + to][isEn(lang) ? 1 : 0] : '');
}

