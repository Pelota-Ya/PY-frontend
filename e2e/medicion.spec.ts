import { expect, test, type Page, type Request } from '@playwright/test';
import { newPhone, seed } from './support';

const isVisit = (r: Request) => r.method() === 'POST' && /\/public\/clubs\/[^/]+\/visit-events$/.test(r.url());

/** Del link del club al turno reservado, con toques de verdad. */
async function book(page: Page, time: string, phone: string) {
  await page.goto(`/${seed().club.slug}`);
  await page.getByRole('radiogroup', { name: 'Día' }).getByRole('radio').nth(2).click();
  await page.getByRole('button', { name: new RegExp(`^${time}, `) }).click();
  await page.getByRole('link', { name: 'Continuar' }).click();
  await page.getByLabel('Nombre y apellido').fill('Jugador Medido');
  await page.getByLabel('Tu celular').fill(phone);
  await page.getByRole('button', { name: 'Confirmar turno' }).click();
  await expect(page).toHaveURL(/\/reserva\/[^/]+$/);
}

test.describe('medición del embudo', () => {
  test('una reserva completa manda los pasos en orden, sin datos de la persona', async ({ page }, info) => {
    const phone = newPhone();
    const visits: Request[] = [];
    const bookings: Request[] = [];
    page.on('request', (r) => {
      if (isVisit(r)) visits.push(r);
      if (r.method() === 'POST' && r.url().endsWith('/bookings')) bookings.push(r);
    });
    const hour = 12 + 2 * info.retry;
    await book(page, `${hour}:00`, phone);

    const events = () => visits.flatMap((r) => r.postDataJSON().events as { seq: number; name: string }[]);
    await expect
      .poll(() =>
        events()
          // Cerca de medianoche hoy ya no quedan horarios y la grilla manda `no_slots` antes de cambiar de día.
          .filter((e) => e.name !== 'no_slots')
          .sort((a, b) => a.seq - b.seq)
          .map((e) => e.name),
      )
      .toEqual([
        // El club y los horarios son una sola pantalla: se anotan las dos vistas al abrir el link.
        'club_view',
        'times_view',
        'day_changed',
        'slot_selected',
        'confirm_view',
        'confirm_tapped',
        'booked',
        // Con el turno listo, le ofrece guardar sus datos en una cuenta.
        'account_offer_view',
      ]);

    // El turno elegido viaja como día de la semana y hora, para la demanda no atendida del admin.
    const selected = visits
      .flatMap((r) => r.postDataJSON().events as { name: string; wantedDay?: number; wantedHour?: number }[])
      .find((e) => e.name === 'slot_selected');
    expect(selected?.wantedHour).toBe(hour);
    expect(selected?.wantedDay).toBeGreaterThanOrEqual(0);
    expect(selected?.wantedDay).toBeLessThanOrEqual(6);

    const batches = visits.map((r) => r.postDataJSON());
    expect(new Set(batches.map((b) => b.visitId)).size).toBe(1);
    expect(batches.every((b) => b.device === 'mobile')).toBe(true);
    for (const r of visits) expect((await r.response())?.status()).toBe(202);

    // Nada que permita saber quién fue, ni unir el recorrido con la reserva.
    const token = new URL(page.url()).pathname.split('/').pop()!;
    const sent = visits.map((r) => r.postData()).join();
    for (const secret of ['Jugador', phone, phone.replace(/\D/g, ''), token]) expect(sent).not.toContain(secret);
    // Ni la fecha del turno: solo el día de la semana.
    expect(sent).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(bookings).toHaveLength(1);
    expect(bookings[0].postData()).not.toContain(batches[0].visitId);
  });
});
