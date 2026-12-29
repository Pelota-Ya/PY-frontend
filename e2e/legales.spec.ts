import { expect, test } from '@playwright/test';
import { clubDate, seed } from './support';

test('desde la confirmación se leen los términos y la privacidad sin perder lo escrito', async ({ page }) => {
  await page.goto(`/${seed().club.slug}?fecha=${clubDate(2)}`);
  await page
    .getByRole('button', { name: /^\d{2}:\d{2}, libre/ })
    .first()
    .click();
  await page.getByRole('link', { name: 'Continuar' }).click();
  await page.getByLabel('Nombre y apellido').fill('Julia Prueba');

  for (const [link, title] of [
    ['términos de uso', 'Términos de uso'],
    ['política de privacidad', 'Política de privacidad'],
  ]) {
    const popup = page.waitForEvent('popup');
    await page.getByRole('link', { name: link }).click();
    await expect((await popup).getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
  await expect(page.getByLabel('Nombre y apellido')).toHaveValue('Julia Prueba');
});
