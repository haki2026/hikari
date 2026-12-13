#!/usr/bin/env node
/**
 * Helper for the /them-san-pham-lnl skill. No dependencies (Node >= 18, uses global fetch).
 * locknlock.vn runs on Salesforce Commerce Cloud (SFCC), which has no public `/products/<handle>.json`.
 * Instead this script uses two things every storefront page already uses itself:
 *   - the HTML search page `/vi-vn/search?q=...` (product tiles), and
 *   - the AJAX endpoint `.../Product-Variation?pid=<id>&dwvar_<master>_<Attr>=<value>` which returns JSON
 *     (price.sales / price.list, images, SKU, description HTML) for ONE variant (one size / colour).
 *
 *   node lnl.mjs search  "<tên sản phẩm>"            -> candidate products for a keyword
 *   node lnl.mjs product <pid | product URL>          -> normalized product data (JSON), every variant
 *   node lnl.mjs image   <image URL> <dest file>      -> download one image
 *
 * Prices: `price` is the selling price (often a big sale); `listPrice` is the LISTED price ("giá niêm yết")
 * = the struck-through `price.list` when it is higher than `price.sales`, otherwise `price`. The site shows
 * the listed price. Text inside the images, and the per-tab text of the page, are NOT reliably in this
 * data: read them in the browser.
 *
 * Output is always JSON on stdout; errors are JSON on stderr with exit code 1.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const BASE = 'https://www.locknlock.vn';
const SITE = `${BASE}/on/demandware.store/Sites-locknlock-vn-Site/vi_VN`;
const HEADERS = {
  'user-agent': 'Mozilla/5.0 (compatible; catalogue-import/1.0)',
  'accept-language': 'vi',
};

async function get(url, extra = {}) {
  // The storefront answers 429 when hit too fast: wait and retry a few times.
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { ...HEADERS, ...extra }, signal: AbortSignal.timeout(30_000) });
    if (res.ok) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
}
const getJson = async (url) => (await get(url, { 'x-requested-with': 'XMLHttpRequest' })).json();

/** Lower-case, no diacritics: "Bình Giữ Nhiệt" -> "binh giu nhiet". */
const fold = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s = '') =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? decodeLatin(n) ?? m);

/** SFCC escapes Vietnamese letters as named entities (&igrave; &ecirc; ...): decode them via a tiny table. */
const LATIN = {
  agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', egrave: 'è', eacute: 'é', ecirc: 'ê', igrave: 'ì',
  iacute: 'í', ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ugrave: 'ù', uacute: 'ú', yacute: 'ý',
  Agrave: 'À', Aacute: 'Á', Acirc: 'Â', Atilde: 'Ã', Egrave: 'È', Eacute: 'É', Ecirc: 'Ê', Igrave: 'Ì',
  Iacute: 'Í', Ograve: 'Ò', Oacute: 'Ó', Ocirc: 'Ô', Otilde: 'Õ', Ugrave: 'Ù', Uacute: 'Ú', Yacute: 'Ý',
  ordm: 'º', deg: '°', times: '×', middot: '·', bull: '•', ndash: '–', mdash: '—', hellip: '…',
};
function decodeLatin(name) {
  return LATIN[name];
}
const clean = (s) => decode(s).replace(/\s+/g, ' ').trim();

/** HTML fragment -> array of non-empty text lines (one per paragraph / list item). */
function htmlToLines(html = '') {
  return decode(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>|<\/(p|li|div|h[1-6]|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').replace(/^[-–•*·]\s*/, '').trim())
    .filter(Boolean);
}

const absUrl = (u) => (u.startsWith('//') ? `https:${u}` : u.startsWith('/') ? `${BASE}${u}` : u);
/** Same image regardless of the ?sw=..&q=.. resize query. */
const imageKey = (u) => decodeURIComponent(u.split('?')[0]);
const baseName = (u) => imageKey(u).split('/').pop();

// ---------------------------------------------------------------- search
function parseTiles(html) {
  const out = [];
  const seen = new Set();
  const re = /<div class="product" data-pid="([^"]+)"[\s\S]*?<div class="pdp-link">\s*<a class="link" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  for (const m of html.matchAll(re)) {
    const pid = decode(m[1]);
    if (seen.has(pid)) continue;
    seen.add(pid);
    out.push({ pid, title: clean(m[3]), url: absUrl(decode(m[2])) });
  }
  return out;
}

async function searchOnce(q) {
  const enc = encodeURIComponent(q);
  const first = parseTiles(await (await get(`${BASE}/vi-vn/search?q=${enc}`)).text());
  const results = [...first];
  // A full page (60 tiles) usually means there are more: read up to two more pages.
  if (first.length >= 60) {
    for (const start of [60, 120]) {
      const html = await (await get(`${SITE}/Search-UpdateGrid?q=${enc}&start=${start}&sz=60`, { 'x-requested-with': 'XMLHttpRequest' })).text();
      const more = parseTiles(html).filter((t) => !results.some((r) => r.pid === t.pid));
      if (!more.length) break;
      results.push(...more);
    }
  }
  return results;
}

async function search(query) {
  const words = query.trim().split(/\s+/);
  const tokens = fold(query).split(/\s+/).filter((t) => t.length > 1);
  // The site search is strict and works much better WITH Vietnamese diacritics ("bình giữ nhiệt" finds 60,
  // "binh giu nhiet" finds 1): try the phrase as typed first, then fewer words, then without diacritics.
  // Keep trying while no result contains every word of the query, and merge what each attempt finds.
  const attempts = [...new Set([query.trim(), words.slice(0, 4).join(' '), words.slice(0, 3).join(' '), words.slice(0, 2).join(' '), fold(query).trim()])];
  const score = (r) => {
    const hay = fold(`${r.title} ${r.pid} ${decodeURIComponent(r.url)}`);
    return tokens.filter((t) => hay.includes(t)).length;
  };
  const merged = [];
  let usedQuery = null;
  for (const q of attempts) {
    if (!q) continue;
    const results = await searchOnce(q);
    if (!results.length) continue;
    usedQuery ??= q;
    for (const r of results) if (!merged.some((m) => m.pid === r.pid)) merged.push(r);
    if (merged.some((r) => score(r) === tokens.length)) break;
  }
  // The same product shows up under its group id AND under each variant id: keep one row (the first)
  // and list the other ids in `alsoPids`.
  const slugDir = (u) => decodeURIComponent(u).split('/').slice(-2, -1)[0];
  const groups = new Map();
  for (const [i, r] of merged.entries()) {
    const key = `${slugDir(r.url)}|${r.title}`;
    if (groups.has(key)) groups.get(key).alsoPids.push(r.pid);
    else groups.set(key, { ...r, matchedWords: score(r), alsoPids: [], i });
  }
  const results = [...groups.values()].sort((a, b) => b.matchedWords - a.matchedWords || a.i - b.i);
  return { query, usedQuery, totalWords: tokens.length, results: results.slice(0, 40).map(({ i, ...r }) => r) };
}

// ---------------------------------------------------------------- product
const SIZE_ATTR = /kích|size|dung tích|loại|quy cách|combo|bộ|capacity|cỡ/i;
const COLOR_ATTR = /màu|color|colour/i;

/** product URL or bare id -> product id used by the storefront (`data-pid`). */
function pidOf(arg) {
  if (/^https?:\/\//i.test(arg)) {
    const last = new URL(arg).pathname.split('/').filter(Boolean).pop() ?? '';
    return decodeURIComponent(last).replace(/\.html$/i, '');
  }
  return arg.replace(/\.html$/i, '');
}

const variationUrl = (pid, dwvars = {}) =>
  `${SITE}/Product-Variation?${Object.entries(dwvars)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}&`)
    .join('')}pid=${encodeURIComponent(pid)}&quantity=1`;

/** Gallery image URL: ask the image service for a sharper (1000px, q80) version than the default 800px / q69. */
function galleryUrl(u) {
  const url = new URL(absUrl(u));
  if (url.pathname.includes('/dw/image/')) {
    url.searchParams.set('sw', '1000');
    url.searchParams.set('q', '80');
  }
  return url.href;
}

/** Fetch up to `limit` async jobs at once, keep order. */
async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        await sleep(300); // be gentle: the storefront rate-limits bursts
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

function slugOf(title) {
  const base = fold(title.replace(/\([^)]*\)/g, ' '))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (base.length <= 40) return base;
  const cut = base.slice(0, 40);
  // Cut at a word boundary and drop a dangling number ("...nau-3") left by the cut.
  return cut.slice(0, Math.max(cut.lastIndexOf('-'), 10)).replace(/(-\d{1,2})+$/, '').replace(/-+$/, '');
}

async function product(arg) {
  const startPid = pidOf(arg);
  const first = (await getJson(variationUrl(startPid))).product;
  if (!first) throw new Error(`Không tìm thấy sản phẩm "${startPid}"`);

  const attrs = (first.variationAttributes ?? []).map((a) => ({
    id: a.id,
    name: a.displayName ?? a.id,
    values: a.values.map((v) => ({ id: v.id, label: clean(v.displayValue ?? v.value ?? v.id), selected: Boolean(v.selected), url: v.url })),
  }));

  // Master id + pid parameter (they contain spaces/commas for grouped products): read them from any value URL.
  let master = null;
  let pidParam = startPid;
  if (attrs.length) {
    const sample = decodeURIComponent(attrs[0].values[0].url);
    const mk = sample.match(new RegExp(`dwvar_(.+?)_${attrs[0].id}=`));
    master = mk ? mk[1] : null;
    const pp = sample.match(/[?&]pid=([^&]*)/);
    if (pp) pidParam = pp[1];
  }

  // Cartesian product of attribute values -> one request per variant.
  let combos = [[]];
  for (const a of attrs) combos = combos.flatMap((c) => a.values.map((v) => [...c, { attr: a, value: v }]));

  const variants = await pool(combos, 4, async (combo) => {
    let p;
    if (!combo.length) p = first;
    else {
      const dwvars = Object.fromEntries(combo.map((c) => [`dwvar_${master}_${c.attr.id}`, c.value.id]));
      p = (await getJson(variationUrl(pidParam, dwvars))).product;
    }
    const sales = p.price?.sales?.value ?? null;
    const list = p.price?.list?.value ?? null;
    return {
      id: p.id,
      sku: p.manufacturerSKU || null,
      name: clean(p.productName ?? ''),
      attrs: Object.fromEntries(combo.map((c) => [c.attr.id, { id: c.value.id, label: c.value.label }])),
      price: sales,
      compareAtPrice: list,
      /** Listed price = struck-through price when higher than the selling price, otherwise the selling price. */
      listPrice: sales != null && list != null && list > sales ? list : sales,
      netWeightKg: p.netWeight ?? null,
      available: Boolean(p.available) && !p.isOutOfStock,
      images: (p.images?.large ?? []).map((i) => galleryUrl(i.url)),
      shortDescription: p.shortDescription ?? '',
      longDescription: clean(p.longDescription ?? ''),
      pageUrl: p.selectedProductUrl ? absUrl(p.selectedProductUrl) : null,
    };
  });
  const dflt = variants.find((v) => combosSelected(attrs, v)) ?? variants[0];

  // Product page HTML: breadcrumb (category) + the description tab (text and infographic images).
  let html = '';
  let pageError = null;
  try {
    // The master page (no ?dwvar_ query) carries the product-level description the visitor sees first.
    html = await (await get((dflt.pageUrl ?? `${BASE}/vi-vn/p/${encodeURIComponent(dflt.id)}.html`).split('?')[0])).text();
  } catch (e) {
    pageError = String(e?.message ?? e); // description falls back to the (thin) JSON field below: re-run if this is set
  }
  const crumbs = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">\s*(\{[\s\S]*?\})\s*<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      if (j['@type'] === 'BreadcrumbList') for (const it of j.itemListElement) crumbs.push(clean(it.name));
    } catch {
      /* ignore malformed block */
    }
  }
  const descHtml = divContent(html, '<div class="product-tabs__description">') ?? dflt.shortDescription;

  const descriptionImages = [
    ...new Set(
      [...descHtml.matchAll(/<img\b[^>]*?\b(?:data-)?src=["']([^"']+)["']/gi)].map((m) => absUrl(decode(m[1]).trim())),
    ),
  ].map((u) => new URL(u).href);
  const descriptionLines = htmlToLines(descHtml);
  const specCandidates = descriptionLines
    .map((l) => l.match(/^([^:：]{2,40})[:：]\s*(\S.{0,200})$/))
    .filter(Boolean)
    .map((m) => ({ label: m[1].trim(), value: m[2].trim() }));

  // Gallery = every distinct product image over all variants (default variant first, site order kept).
  const seen = new Set();
  const images = [];
  for (const v of [dflt, ...variants]) {
    for (const u of v.images) {
      if (seen.has(imageKey(u))) continue;
      seen.add(imageKey(u));
      images.push(u);
    }
  }

  const sizeAttr = attrs.find((a) => SIZE_ATTR.test(a.name) && !COLOR_ATTR.test(a.name)) ?? attrs.find((a) => !COLOR_ATTR.test(a.name));
  const colorAttr = attrs.find((a) => COLOR_ATTR.test(a.name) || COLOR_ATTR.test(a.id));
  const priced = variants.filter((v) => v.price != null);
  const cheapest = (vs) => vs.reduce((a, b) => (b.price < a.price ? b : a));

  const sizes = [];
  if (sizeAttr) {
    for (const val of sizeAttr.values) {
      const vs = priced.filter((v) => v.attrs[sizeAttr.id]?.id === val.id);
      if (vs.length) {
        const c = cheapest(vs);
        sizes.push({ label: val.label, price: c.price, listPrice: c.listPrice, variantId: c.id, sku: c.sku, netWeightKg: c.netWeightKg });
      }
    }
  }
  if (!sizes.length && priced.length) {
    const c = cheapest(priced);
    sizes.push({ label: 'Tiêu chuẩn', price: c.price, listPrice: c.listPrice, variantId: c.id, sku: c.sku, netWeightKg: c.netWeightKg });
  }

  // Colour -> its own photo: the image whose file name carries the variant id ("LHC4125GRY-B80002785_1.jpg").
  const colors = [];
  if (colorAttr) {
    for (const val of colorAttr.values) {
      const v = variants.find((x) => x.attrs[colorAttr.id]?.id === val.id);
      const own = v && images.find((u) => baseName(u).includes(`-${v.id}_`) || baseName(u).startsWith(`${val.id}-`));
      colors.push({ name: val.label, variantId: v?.id ?? null, image: own ?? v?.images[0] ?? null });
    }
  }

  const prices = priced.map((v) => v.price);
  const lists = priced.map((v) => v.listPrice);
  const title = clean(first.productName ?? dflt.name);
  return {
    source: dflt.pageUrl ? dflt.pageUrl.split('?')[0] : null,
    pid: startPid,
    title,
    suggestedId: slugOf(title),
    brand: first.brand ?? 'LocknLock',
    breadcrumb: crumbs.filter((c) => !/^trang chủ$/i.test(c)),
    available: variants.some((v) => v.available),
    options: attrs.map((a) => ({ id: a.id, name: a.name, values: a.values.map((v) => ({ id: v.id, label: v.label })) })),
    detectedOptions: { size: sizeAttr?.name ?? null, color: colorAttr?.name ?? null },
    price: { min: Math.min(...prices), max: Math.max(...prices), listMin: Math.min(...lists), listMax: Math.max(...lists) },
    defaultVariant: dflt && { id: dflt.id, sku: dflt.sku, price: dflt.price, listPrice: dflt.listPrice },
    sizes,
    colors,
    variants: variants.map(({ shortDescription, images: _i, ...v }) => v),
    images,
    descriptionImages,
    descriptionLines,
    specCandidates,
    /** LocknLock also exposes a star rating even with 0 reviews: do NOT copy it (reviewCount is 0). */
    pageError,
    ignoredRating: { rating: first.rating ?? null, reviewCount: first.reviewCount ?? 0 },
  };
}

/** Inner HTML of the <div> that starts with `openTag`, balancing nested <div>s (descriptions contain many). */
function divContent(html, openTag) {
  const start = html.indexOf(openTag);
  if (start < 0) return null;
  const from = start + openTag.length;
  const re = /<(\/?)div\b/gi;
  re.lastIndex = from;
  let depth = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(from, m.index);
  }
  return html.slice(from);
}

function combosSelected(attrs, v) {
  return attrs.every((a) => a.values.find((x) => x.selected)?.id === v.attrs[a.id]?.id);
}

// ---------------------------------------------------------------- image
async function image(url, dest) {
  if (!dest) throw new Error('Usage: image <url> <dest file>');
  const abs = new URL(absUrl(url)).href; // encodes spaces in paths like ".../Product contents/..."
  const buf = Buffer.from(await (await get(abs, { referer: `${BASE}/` })).arrayBuffer());
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, buf);
  return { url: abs, dest, bytes: buf.length };
}

// ---------------------------------------------------------------- cli
const [cmd, ...args] = process.argv.slice(2);
try {
  let out;
  if (cmd === 'search' && args.length) out = await search(args.join(' '));
  else if (cmd === 'product' && args[0]) out = await product(args[0]);
  else if (cmd === 'image') out = await image(args[0], args[1]);
  else throw new Error('Usage: lnl.mjs search "<tên>" | product <pid|url> | image <url> <dest>');
  console.log(JSON.stringify(out, null, 2));
} catch (e) {
  console.error(JSON.stringify({ error: String(e?.message ?? e) }));
  process.exit(1);
}
