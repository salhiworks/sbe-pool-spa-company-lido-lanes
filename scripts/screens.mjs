#!/usr/bin/env node
// Visual review (PRODUCTION-WORKFLOW §8): every page type at 1440, 1280, 768,
// 390 and 320 px, the request form step by step, the receipt and the demo
// dashboard, as compressed JPEGs. Against a served demo build:
//   npm run build:demo && node scripts/serve.mjs dist --port 4194 &
//   node scripts/screens.mjs <out-dir> [http://127.0.0.1:4194] [--admin-only]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const out = path.resolve(args[0] ?? 'screens');
const base = args[1] ?? 'http://127.0.0.1:4194';
fs.mkdirSync(out, { recursive: true });
const WIDTHS = [1440, 1280, 768, 390, 320];
const PAGES = {
  home: '/',
  services: '/services/',
  service: '/services/pool-renovation/',
  projects: '/projects/',
  project: '/projects/pool-house-at-the-end-of-the-garden/',
  about: '/about/',
  areas: '/areas/',
  contact: '/contact/',
  privacy: '/privacy/',
  notfound: '/no-such-page/',
};
const sharp = (await import('sharp')).default;
const save = async (page, name, full = true) => {
  const buf = await page.screenshot({ fullPage: full, type: 'png', timeout: 180_000 });
  const meta = await sharp(buf).metadata();
  const w = Math.min(meta.width, 900);
  await sharp(buf).resize({ width: w }).jpeg({ quality: 58, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
};
const browser = await chromium.launch();
const adminOnly = process.argv.includes('--admin-only');
for (const width of adminOnly ? [] : WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.setDefaultTimeout(180_000);
  for (const [name, url] of Object.entries(PAGES)) {
    await page.goto(base + url, { waitUntil: 'load', timeout: 180_000 });
    // Load the lazy photographs before a full-page capture.
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll('img')) img.loading = 'eager';
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    });
    await page.waitForTimeout(400);
    await save(page, `${name}-${width}`);
  }
  // The form, step by step (lane 1: a new outdoor pool).
  await page.goto(base + '/quote/', { waitUntil: 'load', timeout: 180_000 });
  await page.getByRole('heading', { level: 2, name: /Your lane/ }).waitFor();
  await page.getByRole('radio', { name: /Lane 1 · Build/ }).check();
  await save(page, `quote-1-lane-${width}`);
  await page.getByRole('radio', { name: /Outdoor pools/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /Your plans/ }).waitFor();
  await page.getByRole('radio', { name: 'Gathering ideas', exact: true }).check();
  await page.getByRole('radio', { name: 'A family pool, about 6 to 10 m', exact: true }).check();
  await save(page, `quote-2-plans-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('alert').waitFor();
  await save(page, `quote-3-where-error-${width}`);
  await page.getByLabel('Town or area').fill('Godalming');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@meniscus-visitor.example');
  await save(page, `quote-4-you-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /Check and send/ }).waitFor();
  await save(page, `quote-5-check-${width}`);
  await page.getByRole('button', { name: 'Send request' }).click();
  await page.locator('.receipt').waitFor();
  await save(page, `quote-6-receipt-${width}`);
  // The plant room path with its urgent electrical notice.
  await page.goto(base + '/quote/?service=plant-room-and-equipment', { waitUntil: 'load', timeout: 180_000 });
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'It trips the electrics, sparks or smells of burning', exact: true }).check();
  await save(page, `quote-urgent-${width}`);
  await page.close();
}
// The demo dashboard (the engine's), signed in.
for (const width of [1440, 390]) {
  // Signed in at desktop width (the demo's sign-in button), then shown at this width.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(180_000);
  await page.goto(base + '/admin/', { waitUntil: 'networkidle', timeout: 180_000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor({ timeout: 180_000 });
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(1500);
  await save(page, `admin-leads-${width}`, false);
  await page.goto(base + '/admin/#/website', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await save(page, `admin-website-${width}`, false);
  await page.close();
}
await browser.close();
console.log(`screens in ${out}`);
