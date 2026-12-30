import { expect, test } from '@playwright/test';
import { seed } from './support';

// WhatsApp pide la página como un bot: Next le manda la metadata en el <head>, sin streaming.
const WHATSAPP = 'WhatsApp/2.23.20.0 A';

test('el link del club trae su título y su imagen para la vista previa de WhatsApp', async ({ request }) => {
  const { club } = seed();
  const html = await (await request.get(`/${club.slug}`, { headers: { 'user-agent': WHATSAPP } })).text();
  expect(html).toContain(`<meta property="og:title" content="${club.name} · Reservá tu cancha"/>`);

  const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  expect(image, 'falta og:image').toBeTruthy();
  const r = await request.get(new URL(image!).pathname + new URL(image!).search);
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toBe('image/png');
  // WhatsApp no muestra imágenes pesadas.
  expect((await r.body()).length).toBeLessThan(300_000);
});

test('un club que no existe responde 404, también a un navegador', async ({ page }) => {
  const r = await page.goto('/club-que-no-existe');
  expect(r?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'No encontramos ese club' })).toBeVisible();
  expect((await page.goto(`/${seed().club.slug}`))?.status()).toBe(200);
});
