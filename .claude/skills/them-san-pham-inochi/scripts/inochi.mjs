#!/usr/bin/env node
/**
 * Helper for the /them-san-pham-inochi skill. No dependencies (Node >= 18, uses global fetch).
 * inochi.vn runs on Haravan, so the product data comes from the public JSON endpoint
 * `/products/<handle>.json` (prices there are plain VND strings, unlike `.js` which is x100).
 *
 *   node inochi.mjs search  "<tên sản phẩm>"            -> candidate products for a keyword
 *   node inochi.mjs product <handle | product URL>      -> normalized product data (JSON)
 *   node inochi.mjs image   <image URL> <dest file>     -> download one image
 *
 * Prices: `price` is Inochi's selling price; `listPrice` is the LISTED price ("giá niêm yết") = the
 * struck-through `compare_at_price` when it is higher than `price`, otherwise `price`. The site shows
 * the listed price. The page text/tabs and text inside the description images are NOT in this JSON:
 * read them in the browser.
 *
 * Output is always JSON on stdout; errors are JSON on stderr with exit code 1.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const BASE = 'https://inochi.vn';
const HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; catalogue-import/1.0)', 'accept-language': 'vi' };

async function get(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
}

/** Lower-case, no diacritics: "Bình Giữ Nhiệt" -> "binh giu nhiet". */
const fold = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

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

// ---------------------------------------------------------------- search
async function searchOnce(q) {
  const html = await (await get(`${BASE}/search?q=${encodeURIComponent(q)}`)).text();
  // The page also carries a fixed "suggested products" drawer after the results: cut it off.
  const start = html.indexOf('search-list-results');
  if (start < 0) return [];
  const end = html.indexOf('sitenav-cart-related', start);
  const block = html.slice(start, end > start ? end : undefined);
  const seen = new Set();
  const results = [];
  for (const m of block.matchAll(/<h3 class="product-name"><a href="\/products\/([^"?#]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    results.push({ handle: m[1], title: decode(m[2]).replace(/\s+/g, ' ').trim(), url: `${BASE}/products/${m[1]}` });
  }
  return results;
}

async function search(query) {
  const words = query.trim().split(/\s+/);
  // Haravan search is strict: if the full phrase finds nothing, retry with fewer words / no diacritics.
  const attempts = [...new Set([query.trim(), fold(query).trim(), words.slice(0, 3).join(' '), words.slice(0, 2).join(' ')])];
  for (const q of attempts) {
    if (!q) continue;
    const results = await searchOnce(q);
    if (results.length) {
      const tokens = fold(query).split(/\s+/).filter((t) => t.length > 1);
      const scored = results.map((r, i) => {
        const hay = fold(`${r.title} ${r.handle}`);
        return { ...r, matchedWords: tokens.filter((t) => hay.includes(t)).length, i };
      });
      scored.sort((a, b) => b.matchedWords - a.matchedWords || a.i - b.i);
      return { query, usedQuery: q, totalWords: tokens.length, results: scored.map(({ i, ...r }) => r) };
    }
  }
  return { query, usedQuery: null, totalWords: words.length, results: [] };
}

// ---------------------------------------------------------------- product
const GENERIC_LABEL = /^(mặc định|default title|default|không|-)$/i;
const SIZE_OPTION =/kích|dung tích|size|loại|quy cách|combo|bộ|capacity/i;
const COLOR_OPTION = /màu|color|colour/i;

function handleOf(arg) {
  const m = arg.match(/\/products\/([^/?#.]+)/);
  return m ? m[1] : arg.replace(/\.json$/, '');
}

async function product(arg) {
  const handle = handleOf(arg);
  const { product: p } = await (await get(`${BASE}/products/${handle}.json`)).json();
  const num = (v) => (v == null || v === '' ? null : Math.round(Number(v)));
  const imageById = new Map((p.images ?? []).map((im) => [im.id, im.src]));
  /** Listed price: the struck-through compare-at price when it is higher than the selling price. */
  const listOf = (price, compareAt) => (price != null && compareAt != null && compareAt > price ? compareAt : price);
  const variants = (p.variants ?? []).map((v) => {
    const price = num(v.price);
    const compareAtPrice = num(v.compare_at_price);
    return {
      title: v.title,
      sku: v.sku || null,
      price,
      compareAtPrice,
      listPrice: listOf(price, compareAtPrice),
      available: Boolean(v.available),
      option1: v.option1 ?? null,
      option2: v.option2 ?? null,
      option3: v.option3 ?? null,
      image: imageById.get(v.image_id) ?? null,
    };
  });
  const options = (p.options ?? []).map((o) => ({ name: o.name, position: o.position, values: o.values }));
  const optionKey = (o) => `option${o.position}`;
  const sizeOpt = options.find((o) => SIZE_OPTION.test(o.name));
  const colorOpt = options.find((o) => COLOR_OPTION.test(o.name));

  const priced = variants.filter((v) => v.price != null);
  const prices = priced.map((v) => v.price);
  const listPrices = priced.map((v) => v.listPrice);
  const cheapestOf = (vs) => vs.reduce((a, b) => (b.price < a.price ? b : a));
  const minPrice = Math.min(...prices);

  // sizes[]: one row per distinct value of the "size" option, taken from its cheapest variant.
  // `price` = selling price, `listPrice` = listed price (the one the site displays).
  const sizes = [];
  if (sizeOpt) {
    for (const value of sizeOpt.values) {
      const vs = priced.filter((v) => v[optionKey(sizeOpt)] === value);
      if (vs.length) {
        const c = cheapestOf(vs);
        sizes.push({ label: GENERIC_LABEL.test(value) ? 'Tiêu chuẩn' : value, price: c.price, listPrice: c.listPrice });
      }
    }
  }
  if (!sizes.length && priced.length) {
    const c = cheapestOf(priced);
    sizes.push({ label: 'Tiêu chuẩn', price: c.price, listPrice: c.listPrice });
  }

  // colors[]: one row per distinct value of the "colour" option, with the first image tied to it.
  const colors = [];
  if (colorOpt) {
    for (const value of colorOpt.values) {
      const image = variants.find((v) => v[optionKey(colorOpt)] === value && v.image)?.image ?? null;
      colors.push({ name: value, image });
    }
  }

  // Images embedded in the long description (often infographics carrying specs as pixels).
  const descriptionImages = [
    ...new Set(
      [...(p.body_html ?? '').matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi)]
        .map((m) => decode(m[1]).trim())
        .map((u) => (u.startsWith('//') ? `https:${u}` : u.startsWith('/') ? `${BASE}${u}` : u)),
    ),
  ];
  const descriptionLines = htmlToLines(p.body_html);
  const specCandidates = descriptionLines
    .map((l) => l.match(/^([^:：]{2,40})[:：]\s*(\S.{0,200})$/))
    .filter(Boolean)
    .map((m) => ({ label: m[1].trim(), value: m[2].trim() }));

  return {
    source: `${BASE}/products/${p.handle}`,
    handle: p.handle,
    title: p.title,
    vendor: p.vendor || null,
    type: p.product_type || null,
    tags: Array.isArray(p.tags) ? p.tags : String(p.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    available: Boolean(p.available),
    options,
    detectedOptions: { size: sizeOpt?.name ?? null, color: colorOpt?.name ?? null },
    price: { min: minPrice, max: Math.max(...prices), listMin: Math.min(...listPrices), listMax: Math.max(...listPrices) },
    defaultVariant: variants[0] ?? null,
    sizes,
    colors,
    variants,
    images: (p.images ?? []).map((im) => im.src),
    descriptionImages,
    descriptionLines,
    specCandidates,
  };
}

// ---------------------------------------------------------------- image
async function image(url, dest) {
  if (!dest) throw new Error('Usage: image <url> <dest file>');
  const abs = url.startsWith('//') ? `https:${url}` : url;
  const buf = Buffer.from(await (await get(abs)).arrayBuffer());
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
  else throw new Error('Usage: inochi.mjs search "<tên>" | product <handle|url> | image <url> <dest>');
  console.log(JSON.stringify(out, null, 2));
} catch (e) {
  console.error(JSON.stringify({ error: String(e?.message ?? e) }));
  process.exit(1);
}
