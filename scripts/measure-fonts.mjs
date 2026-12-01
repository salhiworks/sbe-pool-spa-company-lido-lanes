#!/usr/bin/env node
// Measures the `size-adjust` of each metric-matched fallback face in
// src/styles/index.css: the width of sample text in the web font divided by
// its width in the local fallback at the same size. Run against a served
// build (it loads the site's own fonts):
//
//   npm run build:demo && node scripts/serve.mjs dist --port 4194 &
//   node scripts/measure-fonts.mjs [http://127.0.0.1:4194/]
//
// Needs Playwright's Chromium. Copy the percentages into the @font-face rules.
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://127.0.0.1:4194/';
const HEADLINES = ['Pools built, renewed and kept.', 'Choose your lane', 'Water, power and permission — in plain words.', 'Tell us about the water.', 'Work in the water'];
const TEXT = [
  'New outdoor and indoor pools, hot tubs and swim spas across Guildford and the Surrey Hills; renovations of the pool you already have; and care through the seasons — each quoted only after we have seen the site.',
  'Request a quote Choose your lane Services Projects About Areas Contact',
];
const LABELS = ['POOLS AND SPAS · GUILDFORD AND SURREY', 'REQUEST A QUOTE', 'CHOOSE YOUR LANE', 'BUILD RENEW CARE'];
const CASES = [
  { use: 'display (Gloock 400)', family: "'Gloock'", weight: 400, stretch: '100%', fallback: 'Georgia', fallbackWeight: 400, samples: HEADLINES },
  { use: 'text (Manrope 400)', family: "'Manrope Variable'", weight: 400, stretch: '100%', fallback: 'Arial', fallbackWeight: 400, samples: TEXT },
  { use: 'labels and buttons (Manrope 750)', family: "'Manrope Variable'", weight: 750, stretch: '100%', fallback: 'Arial', fallbackWeight: 700, samples: LABELS },
];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const results = await page.evaluate(async (CASES) => {
  const measure = (family, weight, stretch, text) => {
    const span = document.createElement('span');
    span.textContent = text;
    Object.assign(span.style, { position: 'absolute', whiteSpace: 'nowrap', fontFamily: family, fontWeight: String(weight), fontStretch: stretch, fontSize: '100px' });
    document.body.append(span);
    const w = span.getBoundingClientRect().width;
    span.remove();
    return w;
  };
  const out = [];
  for (const c of CASES) {
    await document.fonts.load(`${c.stretch === '100%' ? '' : 'condensed '}${c.weight} 100px ${c.family}`);
    let web = 0;
    let local = 0;
    for (const t of c.samples) {
      web += measure(c.family, c.weight, c.stretch, t);
      local += measure(c.fallback, c.fallbackWeight, '100%', t);
    }
    out.push({ use: c.use, fallback: c.fallback, sizeAdjust: `${((web / local) * 100).toFixed(1)}%` });
  }
  return out;
}, CASES);
console.table(results);
await browser.close();
