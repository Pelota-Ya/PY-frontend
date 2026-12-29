import { expect, test } from '@playwright/test';
import { cspBlocks, seed } from './support';

test('ninguna página frena sus propios scripts', async ({ page }) => {
  const blocked = await cspBlocks(page);
  const { slug } = seed().club;
  for (const path of ['/', `/${slug}`, '/login', '/mis-turnos', '/cuenta', '/no/existe/esta-pagina']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(blocked).toEqual([]);
});

test('el navegador frena un programa ajeno metido en la página', async ({ page }) => {
  const blocked = await cspBlocks(page);
  await page.goto('/login');
  await page.evaluate(() => {
    const inline = document.createElement('script');
    inline.textContent = 'window.hacked = true';
    const external = Object.assign(document.createElement('script'), { src: 'https://malo.example/x.js' });
    document.body.append(inline, external);
  });
  await expect.poll(() => blocked.length).toBe(2);
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false);
});

test('las páginas que se abren con /api o /_next adelante también llevan la CSP', async ({ request }) => {
  for (const path of ['/api/reserva/x', '/_next/reserva/x', '/api/x/y/z']) {
    const csp = (await request.get(path)).headers()['content-security-policy'];
    expect(csp, path).toContain("script-src 'self' 'nonce-");
  }
});
