// The signature: the pool three lanes wide (src/components/Lanes.tsx).
import { expect, test } from '@playwright/test';

const LANES = [
  { n: 1, name: 'Build', lane: 'build', services: ['Outdoor pools', 'Indoor pools', 'Hot tubs and swim spas'] },
  { n: 2, name: 'Renew', lane: 'renew', services: ['Pool renovation', 'Plant room and equipment'] },
  { n: 3, name: 'Care', lane: 'care', services: ['Pool care', 'Hot tub and swim spa care'] },
];

test('three lanes, numbered at the wall, every service in exactly one of them', async ({ page }) => {
  await page.goto('/');
  const pool = page.locator('.pool');
  await expect(pool.locator('.lane')).toHaveCount(3);
  for (const l of LANES) {
    const lane = page.getByRole('article', { name: l.name });
    await expect(lane.locator('.lane-number')).toHaveText(String(l.n));
    await expect(lane.locator('.lane-services a')).toHaveText(l.services);
    await expect(lane.locator('.lane-asks li')).toHaveCount(4);
  }
  // Lane ropes between the lanes and at both walls, red near each end as real ones are.
  await expect(pool.locator('.rope')).toHaveCount(4);
  await expect(pool.locator('.rope').first().locator('.rope-end')).toHaveCount(2);
});

test('a lane’s start opens the request form already in that lane', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /Start in lane 2/ }).click();
  await expect(page).toHaveURL(/\/quote\/\?lane=renew$/);
  await expect(page.getByRole('radio', { name: /Lane 2 · Renew/ })).toBeChecked();
  await expect(page.getByRole('group', { name: 'Which service in lane 2?' })).toBeVisible();
});

test('the starting blocks under the photograph lead to the lanes', async ({ page }) => {
  await page.goto('/');
  const blocks = page.getByRole('navigation', { name: 'The three lanes' });
  await expect(blocks.getByRole('link')).toHaveCount(3);
  await blocks.getByRole('link', { name: /Lane 3: Care/ }).click();
  await expect(page).toHaveURL(/#lane-care$/);
});

test('choosing a lane draws its floor line out to the T — by pointer and by keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const scale = (n: number) => page.locator('.lane').nth(n).locator('.lane-line').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  expect(await scale(0)).toBeLessThan(0.5);
  await page.locator('.lane').nth(0).hover();
  await expect.poll(() => scale(0)).toBeGreaterThan(0.99);
  await page.mouse.move(0, 0);
  await page.getByRole('link', { name: 'Pool renovation' }).first().focus();
  await expect.poll(() => scale(1)).toBeGreaterThan(0.99);
});

test('the water answers the pointer with ripples — but not with reduced motion', async ({ page, browser }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const water = page.locator('.pool-water');
  await expect(water).toHaveAttribute('data-ripples', 'on');
  await water.scrollIntoViewIfNeeded();
  const box = (await water.boundingBox())!;
  await page.mouse.move(box.x + 200, box.y + 120);
  await page.mouse.move(box.x + 400, box.y + 160, { steps: 6 });
  await expect(water.locator('.ripple').first()).toBeAttached();
  // Decorative only: hidden from assistive technology with the rest of the water.
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const calm = await context.newPage();
  await calm.goto('/', { waitUntil: 'networkidle' });
  const still = calm.locator('.pool-water');
  await expect(still).not.toHaveAttribute('data-ripples', 'on');
  await still.scrollIntoViewIfNeeded();
  const b2 = (await still.boundingBox())!;
  await calm.mouse.move(b2.x + 200, b2.y + 120);
  await calm.mouse.move(b2.x + 400, b2.y + 160, { steps: 6 });
  await expect(still.locator('.ripple')).toHaveCount(0);
  await context.close();
});
