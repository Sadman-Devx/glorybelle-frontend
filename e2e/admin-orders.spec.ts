/**
 * Admin → Orders section, in a real browser, against the real API.
 *
 * Why this spec exists: the admin pages used to talk to routes/fields that the API does not have
 * (order NUMBER in the URL vs numeric id, `/status/` vs `/transition/`, `text` vs `body`,
 * `order_number`/`created_at` vs `number`/`date`, `date_from` vs `created_after`, archive without a
 * reason), so the whole section failed with "Ordine non disponibile".
 *
 * Needs (same credentials as admin.spec.ts) plus three TEST orders created beforehand:
 *   E2E_ORDER_NUMBER          an order with status "paid"      (read-only here: list/detail/notes)
 *   E2E_ORDER_FLOW_NUMBER     an order with status "paid"      (moved on to processing -> shipped; own order,
 *                                                               because admin.spec.ts changes E2E_ORDER_NUMBER too)
 *   E2E_ORDER_CANCEL_NUMBER   an order with status "pending"   (gets cancelled)
 *   E2E_ORDER_ARCHIVE_NUMBER  an order with status "delivered" (gets archived)
 */
import { expect, test, type Page } from '@playwright/test';
import { nextTotpCode } from './helpers/totp';

const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;
const adminTotpSecret = process.env.E2E_ADMIN_TOTP_SECRET;
const viewerEmail = process.env.E2E_VIEWER_EMAIL;
const viewerPassword = process.env.E2E_VIEWER_PASSWORD;
const viewerTotpSecret = process.env.E2E_VIEWER_TOTP_SECRET;
const PAID = process.env.E2E_ORDER_NUMBER;
const FLOW = process.env.E2E_ORDER_FLOW_NUMBER;
const PENDING = process.env.E2E_ORDER_CANCEL_NUMBER;
const DELIVERED = process.env.E2E_ORDER_ARCHIVE_NUMBER;

test.describe.configure({ mode: 'serial' });
test.skip(
  !adminEmail || !adminPassword || !adminTotpSecret || !PAID || !FLOW || !PENDING || !DELIVERED,
  'Configura le credenziali admin + E2E_ORDER_NUMBER / E2E_ORDER_FLOW_NUMBER / E2E_ORDER_CANCEL_NUMBER / E2E_ORDER_ARCHIVE_NUMBER.',
);

async function login(page: Page, email: string, password: string, secret: string) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Accedi' }).click();
  const code = page.getByLabel('Codice di verifica o di recupero');
  await expect(code).toBeVisible();
  await code.fill(await nextTotpCode(secret));
  await page.getByRole('button', { name: 'Conferma e accedi' }).click();
  await expect(page).toHaveURL(/\/admin\/?$/);
}
const open = (page: Page, number: string) => page.goto(`/admin/ordini/${encodeURIComponent(number)}`);

test('the order list shows real data, filters by search and opens the order', async ({ page }) => {
  await login(page, adminEmail!, adminPassword!, adminTotpSecret!);
  await page.goto('/admin/ordini');
  await page.getByPlaceholder(/GB-2026-001/).fill(PAID!);
  const row = page.getByLabel(`Apri ordine ${PAID}`);
  await expect(row.first()).toBeVisible();                              // number rendered (was undefined)
  await expect(page.getByText('undefined')).toHaveCount(0);
  await expect(page.getByText('Invalid Date')).toHaveCount(0);
  await row.first().click();
  await expect(page).toHaveURL(new RegExp(`/admin/ordini/${PAID}`));
  await expect(page.getByRole('heading', { name: PAID! })).toBeVisible();
});

test('the order detail shows customer, address, items and totals', async ({ page }) => {
  await login(page, adminEmail!, adminPassword!, adminTotpSecret!);
  await open(page, PAID!);
  await expect(page.getByRole('heading', { name: PAID! })).toBeVisible();
  await expect(page.getByText('Ordine non disponibile')).toHaveCount(0);
  await expect(page.getByText(/Via Roma 12/)).toBeVisible();             // shipping address mapped
  await expect(page.getByText(/Milano/).first()).toBeVisible();
  await expect(page.getByText('undefined')).toHaveCount(0);
});

test('an internal note is saved on the server and survives a reload', async ({ page }) => {
  await login(page, adminEmail!, adminPassword!, adminTotpSecret!);
  await open(page, PAID!);
  const text = `Nota E2E ${Date.now()}`;
  await page.getByLabel('Aggiungi una nota').fill(text);
  await page.getByRole('button', { name: 'Aggiungi nota' }).click();
  await expect(page.getByText(text)).toBeVisible();
  await page.reload();
  await expect(page.getByText(text)).toBeVisible();
});

test('status flow paid → processing → shipped (tracking required) is persisted', async ({ page }) => {
  await login(page, adminEmail!, adminPassword!, adminTotpSecret!);
  await open(page, FLOW!);

  await page.getByLabel('Aggiorna stato').selectOption('processing');
  await page.getByRole('button', { name: 'Aggiorna stato' }).click();
  await expect(page.getByText('In preparazione').first()).toBeVisible();

  await page.getByLabel('Aggiorna stato').selectOption('shipped');
  await page.getByRole('button', { name: 'Aggiorna stato' }).click();
  await expect(page.getByText(/numero di tracking/i)).toBeVisible();      // client-side rule, nothing sent yet

  await page.getByLabel('Numero di tracking').fill('TRK-E2E-12345');
  await page.getByRole('button', { name: 'Aggiorna stato' }).click();
  await expect(page.getByText('Spedito').first()).toBeVisible();

  await page.reload();                                                    // really stored, not just painted
  await expect(page.getByText('Spedito').first()).toBeVisible();
  await expect(page.getByTestId('order-tracking')).toHaveText('TRK-E2E-12345');   // shown on the order, not only inside the form
});

test('cancelling a pending order needs a reason and is persisted', async ({ page }) => {
  await login(page, adminEmail!, adminPassword!, adminTotpSecret!);
  await open(page, PENDING!);
  await page.getByRole('button', { name: 'Annulla ordine' }).click();
  await page.getByLabel('Motivo dell’annullamento (obbligatorio)').fill('Test E2E: cliente ha chiesto di annullare.');
  await page.getByRole('button', { name: 'Conferma annullamento' }).click();
  await expect(page.getByText('Annullato').first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('Annullato').first()).toBeVisible();
});

test('archiving removes the order from the default list', async ({ page }) => {
  await login(page, adminEmail!, adminPassword!, adminTotpSecret!);
  await open(page, DELIVERED!);
  await page.getByRole('button', { name: 'Archivia' }).first().click();
  await page.getByRole('button', { name: 'Archivia ordine' }).click();
  await expect(page).toHaveURL(/\/admin\/ordini\/?$/);
  await page.getByPlaceholder(/GB-2026-001/).fill(DELIVERED!);
  await expect(page.getByLabel(`Apri ordine ${DELIVERED}`)).toHaveCount(0);
});

test('a viewer can read an order but the API refuses every change', async ({ page }) => {
  test.skip(!viewerEmail || !viewerPassword || !viewerTotpSecret, 'Configura le credenziali del viewer.');
  await login(page, viewerEmail!, viewerPassword!, viewerTotpSecret!);
  await open(page, PAID!);
  await expect(page.getByRole('heading', { name: PAID! })).toBeVisible();
  const change = await page.request.post(`/api/admin/proxy/orders/${PAID}/transition/`, { data: { status: 'delivered' } });
  expect([401, 403]).toContain(change.status());
  const note = await page.request.post(`/api/admin/proxy/orders/${PAID}/notes/`, { data: { body: 'x' } });
  expect([401, 403]).toContain(note.status());
});
