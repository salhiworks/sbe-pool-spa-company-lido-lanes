import { expect, test, type Page } from '@playwright/test';
import { careToCheck, collectErrors } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 2, name: /Your lane/ })).toBeVisible();
}

test('lane 1, a new outdoor pool: five steps, a review, and a receipt that says it is a demo', async ({ page }) => {
  const errors = collectErrors(page);
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'Your lane' }).first()).toHaveAttribute('aria-current', 'step');
  await page.getByRole('radio', { name: /Lane 1 · Build/ }).check();
  await page.getByRole('radio', { name: /Outdoor pools/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  // The second step is named for the lane.
  await expect(page.getByRole('heading', { level: 2, name: /Your plans/ })).toBeFocused();
  await page.getByRole('radio', { name: 'Gathering ideas', exact: true }).check();
  await page.getByRole('radio', { name: 'A family pool, about 6 to 10 m', exact: true }).check();
  await page.getByRole('radio', { name: 'A liner pool', exact: true }).check();
  await page.getByRole('checkbox', { name: 'An automatic cover' }).check();
  await page.getByRole('radio', { name: 'A side path about 1 to 2.5 m wide', exact: true }).check();
  await page.getByRole('radio', { name: 'A conservation area or a National Landscape (AONB)', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Where and when/ })).toBeFocused();
  await page.getByRole('radio', { name: 'By next summer', exact: true }).check();
  await page.getByLabel('Town or area').fill('Shere and the Tillingbourne valley');
  await page.getByLabel(/Postcode/).fill('GU5 9AA');
  await page.getByLabel(/Anything else we should know/).fill('The garden slopes towards an old orchard.');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@meniscus-visitor.example');
  await page.getByRole('radio', { name: 'Email', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  const review = page.locator('.review');
  await expect(review).toContainText('Lane 1 · Build');
  await expect(review).toContainText('Outdoor pools');
  await expect(review).toContainText('A family pool, about 6 to 10 m');
  await expect(review).toContainText('An automatic cover');
  await expect(review).toContainText('Shere and the Tillingbourne valley, GU5 9AA');
  await expect(review).toContainText('By next summer');
  await expect(page.getByText('This asks for a quotation — it is not a booking.')).toBeVisible();
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt).toContainText('Demo request recorded');
  await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  await expect(receipt.locator('.receipt-reference')).not.toBeEmpty();
  await expect(receipt).toContainText('to arrange a survey of the site');
  await expect(receipt).toContainText('Nothing is booked unless you accept the quotation.');
  await page.getByRole('button', { name: 'Start another request' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Your lane/ })).toBeVisible();
  await expect(page.getByRole('radio', { name: /Lane 1 · Build/ })).not.toBeChecked();
  expect(errors).toEqual([]);
});

test('each lane asks its own questions: installation, renovation and care are different requests', async ({ page }) => {
  const groups = async () => page.locator('.quote-step:not([hidden]) legend, .quote-step:not([hidden]) label.field-label').allInnerTexts();

  await openForm(page, '?service=outdoor-pools');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Your plans/ })).toBeVisible();
  const build = (await groups()).join('\n');
  expect(build).toContain('Where are you up to?');
  expect(build).toContain('How could a small digger reach the garden?');
  expect(build).toContain('Is the property listed');
  expect(build).not.toContain('What would you like done?');

  await openForm(page, '?service=hot-tubs-and-swim-spas');
  await page.getByRole('button', { name: 'Continue' }).click();
  const spa = (await groups()).join('\n');
  expect(spa).toContain('Is there an electrical supply for it?');
  await expect(page.getByText('installed and certified by a qualified electrician')).toBeVisible();

  await openForm(page, '?service=pool-renovation');
  await expect(page.getByRole('radio', { name: /Lane 2 · Renew/ })).toBeChecked();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The pool now/ })).toBeVisible();
  const renew = (await groups()).join('\n');
  expect(renew).toContain('What would you like done?');
  expect(renew).toContain('Anything you have noticed?');
  expect(renew).not.toContain('Where are you up to?');
  expect(renew).not.toContain('digger');

  await openForm(page, '?service=pool-care');
  await expect(page.getByRole('radio', { name: /Lane 3 · Care/ })).toBeChecked();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The care/ })).toBeVisible();
  const care = (await groups()).join('\n');
  expect(care).toContain('Which care would you like?');
  expect(care).toContain('Which cover does it have?');
  expect(care).toContain('How is the water treated now, if you know?');
  expect(care).not.toContain('What would you like done?');
});

test('a step cannot be skipped: no lane, then no service — listed, linked and focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /Lane 1 · Build/ })).toBeFocused();
  await page.getByRole('radio', { name: /Lane 2 · Renew/ }).check();
  await expect(page.getByRole('group', { name: 'Which service in lane 2?' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /Pool renovation/ })).toBeFocused();
  await page.getByRole('radio', { name: /Pool renovation/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText(/Choose/);
  await expect(page.getByRole('group', { name: 'Indoor or outdoor?' })).toHaveAttribute('aria-describedby', /error/);
});

test('changing lane drops a service from the other lane; a link from a lane opens the form in it', async ({ page }) => {
  await openForm(page, '?lane=renew');
  await expect(page.getByRole('radio', { name: /Lane 2 · Renew/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /Pool renovation/ })).not.toBeChecked();
  await page.getByRole('radio', { name: /Plant room and equipment/ }).check();
  await page.getByRole('radio', { name: /Lane 3 · Care/ }).check();
  await expect(page.getByRole('radio', { name: /Plant room and equipment/ })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: /Pool care/ })).not.toBeChecked();
  await expect(page.getByRole('radio', { name: /Hot tub and swim spa care/ })).not.toBeChecked();
});

test('equipment that trips, sparks or smells of burning: the notice says electrician and 999 — never an emergency line', async ({ page }) => {
  await openForm(page, '?service=plant-room-and-equipment');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.notice--urgent')).toHaveCount(0);
  await page.getByRole('radio', { name: 'It trips the electrics, sparks or smells of burning', exact: true }).check();
  const notice = page.locator('.notice--urgent');
  await expect(notice).toContainText('call a qualified electrician');
  await expect(notice).toContainText('999');
  await expect(notice).toContainText('not an emergency line');
});

test('the form asks what a pool company needs — and never for codes, when the house is empty or bank details', async ({ page }) => {
  for (const service of ['outdoor-pools', 'pool-renovation', 'pool-care']) {
    await openForm(page, `?service=${service}`);
    await page.getByRole('button', { name: 'Continue' }).click();
    const words = (await page.locator('form').innerText()).toLowerCase();
    for (const never of ['alarm code', 'key safe', 'gate code', 'away on', 'bank account', 'sort code', 'guarantee', '24/7']) expect(words).not.toContain(never);
  }
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await openForm(page, '?service=pool-care');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'An outdoor pool', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Closing it for the winter' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Town or area').fill('Cranleigh');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call', exact: true }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@meniscus-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('01632 960 999');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  await page.getByRole('button', { name: /Change\s*the lane and the service/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Your lane/ })).toBeFocused();
});

test('care: the shortest way through, and the done steps can be revisited', async ({ page }) => {
  await careToCheck(page);
  await page.getByRole('button', { name: /The care.*change/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The care/ })).toBeFocused();
  await expect(page.getByRole('checkbox', { name: 'Filters cleaned or replaced' })).toBeChecked();
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  // Signed in before moving on: navigating while the sign-in lands can leave the dashboard on its overview.
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: '01632 960 418' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
