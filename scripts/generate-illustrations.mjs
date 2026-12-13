/**
 * Generates the placeholder product illustrations (SVG) used until real photos are available.
 *
 *   node scripts/generate-illustrations.mjs
 *
 * Output: public/images/products/*.svg, public/images/hero.svg, public/favicon.svg
 * To use a real photo instead, drop a file with the same base name into the same folder and
 * update the extension in src/app/core/data/products.data.ts (the `img()` helper).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const productsDir = join(root, 'images', 'products');
mkdirSync(productsDir, { recursive: true });

// ---------- helpers ----------
const grad = (id, stops, [x1, y1, x2, y2] = [0, 0, 1, 0]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
    .join('')}</linearGradient>`;

const shadow = (cx, cy, rx, ry) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#002547" opacity=".24" filter="url(#blur)"/>`;

/** Deterministic PRNG so regenerated files are byte-identical. */
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLORS = {
  navy: { base: '#0B3B68', dark: '#06213F', light: '#3A74AE', label: '#FFFFFF' },
  pastel: { base: '#8FC1D6', dark: '#5F9BB4', light: '#DDF3FA', label: '#002547' },
  cream: { base: '#EFE6D4', dark: '#CDBF9F', light: '#FFFFFF', label: '#002547' },
  moss: { base: '#6E7F4E', dark: '#47552F', light: '#9DB174', label: '#FFFFFF' },
};
const STEEL = { base: '#B9C1CC', dark: '#7D8794', light: '#F3F6F9' };

// ---------- pieces (drawn in an 800x800 box, centred on x=400) ----------
function bottle(u, c) {
  const defs =
    grad(`${u}b`, [[0, c.dark], [0.26, c.light], [0.52, c.base], [1, c.dark]]) +
    grad(`${u}l`, [[0, '#22262C'], [0.3, '#5A606B'], [1, '#22262C']]);
  const shapes = `
    ${shadow(400, 664, 150, 16)}
    <rect x="300" y="196" width="200" height="464" rx="54" fill="url(#${u}b)"/>
    <rect x="322" y="252" width="14" height="330" rx="7" fill="#fff" opacity=".24"/>
    <rect x="300" y="478" width="200" height="12" fill="#fff" opacity=".10"/>
    <rect x="334" y="176" width="132" height="30" rx="8" fill="${c.dark}"/>
    <rect x="326" y="108" width="148" height="78" rx="18" fill="url(#${u}l)"/>
    <rect x="344" y="124" width="10" height="46" rx="5" fill="#fff" opacity=".18"/>
    <text x="400" y="560" text-anchor="middle" font-family="Mulish, Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="2" fill="${c.label}" opacity=".78">kanso</text>`;
  return { defs, shapes };
}

function tumbler(u, c) {
  const defs =
    grad(`${u}b`, [[0, c.dark], [0.26, c.light], [0.52, c.base], [1, c.dark]]) +
    grad(`${u}l`, [[0, '#22262C'], [0.3, '#5A606B'], [1, '#22262C']]);
  const shapes = `
    ${shadow(400, 664, 175, 16)}
    <path d="M520 330 C 618 330 618 528 512 528" fill="none" stroke="${c.dark}" stroke-width="30" stroke-linecap="round"/>
    <path d="M266 252 H534 L508 640 Q506 662 484 662 H316 Q294 662 292 640 Z" fill="url(#${u}b)"/>
    <rect x="296" y="296" width="14" height="300" rx="7" fill="#fff" opacity=".24"/>
    <rect x="254" y="212" width="292" height="50" rx="14" fill="url(#${u}l)"/>
    <path d="M452 214 L522 66" stroke="#06213F" stroke-width="22" stroke-linecap="round"/>
    <path d="M452 214 L522 66" stroke="${c.light}" stroke-width="13" stroke-linecap="round"/>
    <text x="400" y="560" text-anchor="middle" font-family="Mulish, Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="2" fill="${c.label}" opacity=".78">kanso</text>`;
  return { defs, shapes };
}

function woodBottle(u, c) {
  const defs =
    grad(`${u}b`, [[0, c.dark], [0.26, c.light], [0.52, c.base], [1, c.dark]]) +
    grad(`${u}w`, [[0, '#9C7048'], [0.35, '#D1A877'], [1, '#9C7048']]);
  const shapes = `
    ${shadow(400, 664, 140, 15)}
    <rect x="315" y="238" width="170" height="422" rx="46" fill="url(#${u}b)"/>
    <rect x="334" y="290" width="12" height="300" rx="6" fill="#fff" opacity=".26"/>
    <rect x="318" y="228" width="164" height="16" rx="8" fill="#22262C"/>
    <rect x="324" y="132" width="152" height="104" rx="18" fill="url(#${u}w)"/>
    <path d="M346 150 V222 M376 146 V226 M410 146 V226 M444 150 V222" stroke="#6F4A2A" stroke-width="2" opacity=".35" fill="none"/>
    <text x="400" y="520" text-anchor="middle" font-family="Mulish, Arial, sans-serif" font-weight="800" font-size="26" letter-spacing="2" fill="${c.label}" opacity=".78">kanso</text>`;
  return { defs, shapes };
}

function cup(u, c) {
  const defs =
    grad(`${u}b`, [[0, c.dark], [0.26, c.light], [0.52, c.base], [1, c.dark]]) +
    grad(`${u}l`, [[0, '#DADFE6'], [0.4, '#FFFFFF'], [1, '#C5CCD6']]);
  const shapes = `
    ${shadow(400, 664, 150, 15)}
    <path d="M296 296 H504 L470 638 Q468 662 444 662 H356 Q332 662 330 638 Z" fill="url(#${u}b)"/>
    <path d="M306 400 H494 L482 520 H318 Z" fill="#fff" opacity=".18"/>
    <rect x="280" y="248" width="240" height="52" rx="22" fill="url(#${u}l)"/>
    <ellipse cx="338" cy="272" rx="26" ry="8" fill="#9AA3AF"/>
    <rect x="436" y="260" width="64" height="24" rx="12" fill="#22262C"/>
    <text x="400" y="480" text-anchor="middle" font-family="Mulish, Arial, sans-serif" font-weight="800" font-size="26" letter-spacing="2" fill="${c.label}" opacity=".78">kanso</text>`;
  return { defs, shapes };
}

function pan(u) {
  const rand = rng(26);
  let speckles = '';
  for (let i = 0; i < 150; i += 1) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const x = 360 + Math.cos(a) * r * 214;
    const y = 466 + Math.sin(a) * r * 70;
    const dark = rand() > 0.5;
    speckles += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.2 + rand() * 2.8).toFixed(1)}" fill="${dark ? '#4B5058' : '#E4E7EB'}" opacity="${(0.35 + rand() * 0.4).toFixed(2)}"/>`;
  }
  const defs =
    grad(`${u}i`, [[0, '#B9BEC6'], [0.5, '#8F959E'], [1, '#6E747D']], [0, 0, 1, 1]) +
    grad(`${u}h`, [[0, '#22262C'], [0.5, '#4A505A'], [1, '#22262C']], [0, 0, 0, 1]);
  const shapes = `
    ${shadow(380, 590, 340, 24)}
    <rect x="580" y="450" width="206" height="40" rx="20" fill="url(#${u}h)"/>
    <circle cx="758" cy="470" r="9" fill="#E2E5EC"/>
    <ellipse cx="360" cy="506" rx="250" ry="96" fill="#1B1F24"/>
    <rect x="110" y="466" width="500" height="40" fill="#1B1F24"/>
    <ellipse cx="360" cy="466" rx="250" ry="96" fill="#343941"/>
    <ellipse cx="360" cy="472" rx="226" ry="80" fill="url(#${u}i)"/>
    ${speckles}
    <path d="M168 440 Q360 380 552 440" fill="none" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>`;
  return { defs, shapes };
}

function pot(u) {
  const defs =
    grad(`${u}s`, [[0, STEEL.dark], [0.22, STEEL.light], [0.5, STEEL.base], [1, STEEL.dark]]) +
    grad(`${u}k`, [[0, '#22262C'], [0.4, '#5A606B'], [1, '#22262C']]);
  const shapes = `
    ${shadow(400, 664, 220, 18)}
    <rect x="186" y="404" width="60" height="26" rx="13" fill="url(#${u}k)"/>
    <rect x="554" y="404" width="60" height="26" rx="13" fill="url(#${u}k)"/>
    <rect x="240" y="360" width="320" height="290" rx="26" fill="url(#${u}s)"/>
    <rect x="240" y="360" width="320" height="26" rx="12" fill="#fff" opacity=".35"/>
    <rect x="266" y="400" width="14" height="210" rx="7" fill="#fff" opacity=".4"/>
    <path d="M250 620 H550 M252 636 H548" stroke="${STEEL.dark}" stroke-width="2" opacity=".5"/>
    <path d="M232 360 Q400 150 568 360 Z" fill="#C2E9F5" opacity=".55" stroke="#8FA3B2" stroke-width="5" stroke-linejoin="round"/>
    <path d="M280 340 Q330 240 400 214" fill="none" stroke="#fff" stroke-width="6" opacity=".55" stroke-linecap="round"/>
    <rect x="392" y="196" width="16" height="22" rx="4" fill="#22262C"/>
    <circle cx="400" cy="190" r="22" fill="url(#${u}k)"/>
    <text x="400" y="520" text-anchor="middle" font-family="Mulish, Arial, sans-serif" font-weight="800" font-size="28" letter-spacing="2" fill="#002547" opacity=".6">omi</text>`;
  return { defs, shapes };
}

function saucepan(u) {
  const defs =
    grad(`${u}c`, [[0, '#CFC5B0'], [0.28, '#FFFFFF'], [0.55, '#EEE7D8'], [1, '#CFC5B0']]) +
    grad(`${u}w`, [[0, '#9C7048'], [0.5, '#D1A877'], [1, '#9C7048']], [0, 0, 0, 1]);
  const shapes = `
    ${shadow(450, 640, 310, 20)}
    <rect x="484" y="430" width="276" height="34" rx="17" fill="url(#${u}w)"/>
    <circle cx="500" cy="447" r="6" fill="#7D8794"/>
    <rect x="250" y="400" width="240" height="222" rx="24" fill="url(#${u}c)"/>
    <ellipse cx="370" cy="400" rx="120" ry="26" fill="#EDE6D8" stroke="#CFC5B0" stroke-width="4"/>
    <ellipse cx="370" cy="404" rx="104" ry="18" fill="#D9D0BC"/>
    <rect x="276" y="440" width="12" height="150" rx="6" fill="#fff" opacity=".55"/>
    <text x="370" y="540" text-anchor="middle" font-family="Mulish, Arial, sans-serif" font-weight="800" font-size="26" letter-spacing="2" fill="#002547" opacity=".55">kuro</text>`;
  return { defs, shapes };
}

// ---------- scenes ----------
const BASE_DEFS = `
  ${grad('bg', [[0, '#F9FBFC'], [1, '#E2E5EC']], [0, 0, 0, 1])}
  <filter id="blur" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="9"/></filter>`;

const place = (piece, tx, ty, s) =>
  `<g transform="translate(${tx} ${ty}) scale(${s})">${piece.shapes}</g>`;

function single(piece, { tx = 0, ty = 0, s = 1 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>${BASE_DEFS}${piece.defs}</defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="400" cy="400" r="300" fill="#DCE3F3" opacity=".6"/>
  ${place(piece, tx, ty, s)}
</svg>
`;
}

function combo() {
  const a = pot('a');
  const b = pan('b');
  const c = saucepan('c');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>${BASE_DEFS}${a.defs}${b.defs}${c.defs}</defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="400" cy="400" r="300" fill="#DCE3F3" opacity=".6"/>
  ${place(a, -14, 210, 0.68)}
  ${place(b, 296, 292, 0.62)}
  ${place(c, 52, 332, 0.56)}
</svg>
`;
}

function hero() {
  const bottleNavy = bottle('h1', COLORS.navy);
  const tumblerPastel = tumbler('h2', COLORS.pastel);
  const potPiece = pot('h3');
  const panPiece = pan('h4');
  const ground = 432;
  // piece baseline in its own box is y=660 (pan: ~590); centre x=400 (pan: ~445).
  const at = (piece, cx, base, s, centre = 400, boxBase = 660) =>
    place(piece, cx - centre * s, ground - boxBase * s - (base ?? 0), s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 560" width="1600" height="560" preserveAspectRatio="xMidYMid slice">
  <defs>${BASE_DEFS}
    ${grad('wall', [[0, '#F4F6FA'], [1, '#E4E9F4']], [0, 0, 1, 0])}
    ${grad('table', [[0, '#E8DECB'], [1, '#CFC0A5']], [0, 0, 0, 1])}
    ${bottleNavy.defs}${tumblerPastel.defs}${potPiece.defs}${panPiece.defs}
  </defs>
  <rect width="1600" height="560" fill="url(#wall)"/>
  <circle cx="1130" cy="270" r="250" fill="#DCE3F3" opacity=".7"/>
  <circle cx="1130" cy="270" r="170" fill="#fff" opacity=".35"/>
  <rect y="${ground - 2}" width="1600" height="${560 - ground + 2}" fill="url(#table)"/>
  <rect y="${ground - 2}" width="1600" height="6" fill="#fff" opacity=".35"/>
  ${at(panPiece, 1450, 0, 0.42, 445, 590)}
  ${at(potPiece, 1290, 0, 0.5)}
  ${at(tumblerPastel, 1010, 0, 0.5)}
  ${at(bottleNavy, 1150, 0, 0.5)}
</svg>
`;
}

/** Vector trace of public/logo.png (navy #102553 + red #E30A20) on a white rounded square. */
function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 -75 914 914" width="64" height="64">
  <rect x="6" y="-75" width="914" height="914" rx="180" fill="#fff"/>
  <path fill="#E30A20" d="M347 185C375 112 440 65 515 65H890L850 185Z"/>
  <path fill="#102553" d="M36 236H420C500 236 555 285 578 356H77Z"/>
  <path fill="#E30A20" d="M345 409H778L738 529H515C430 529 372 480 345 409Z"/>
  <path fill="#102553" d="M153 578H578C555 650 500 699 420 699H192Z"/>
</svg>
`;
}

// ---------- write ----------
const files = {
  'hanabi-750-navy': single(bottle('a', COLORS.navy)),
  'hanabi-750-pastel': single(bottle('a', COLORS.pastel)),
  'hanabi-750-cream': single(bottle('a', COLORS.cream)),
  'hanabi-750-moss': single(bottle('a', COLORS.moss)),
  'hanabi-1200': single(tumbler('a', COLORS.pastel)),
  'omi-pan-26': single(pan('a'), { tx: -46, ty: -56 }),
  'omi-pot-24': single(pot('a')),
  'fuji-500': single(woodBottle('a', COLORS.cream)),
  'kuro-18': single(saucepan('a'), { tx: -50, ty: -10 }),
  'hanabi-420': single(cup('a', COLORS.navy)),
  'combo-essential': combo(),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(productsDir, `${name}.svg`), svg);
}
writeFileSync(join(root, 'images', 'hero.svg'), hero());
writeFileSync(join(root, 'favicon.svg'), favicon());
console.log(`Wrote ${Object.keys(files).length} product illustrations, hero.svg and favicon.svg`);
