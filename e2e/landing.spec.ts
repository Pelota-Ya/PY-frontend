import { expect, test } from '@playwright/test';
import { seed } from './support';

test.describe('landing', () => {
  test('busca el club y reserva desde un horario de su tarjeta', async ({ page }) => {
    const { club } = seed();
    await page.goto('/');
    await page.getByRole('searchbox').fill('e2e');

    const card = page.getByRole('article').filter({ hasText: club.name });
    await expect(card).toHaveCount(1);
    await card
      .getByRole('link', { name: new RegExp(`^Reservar .+ en ${club.name}$`) })
      .first()
      .click();

    await expect(page).toHaveURL(new RegExp(`/${club.slug}/reservar\\?`));
    // El horario que tocó en la tarjeta ya viene elegido.
    await expect(page.getByRole('button', { name: /^\d\d:\d\d, /, pressed: true })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Continuar' })).toBeVisible();
  });
});
