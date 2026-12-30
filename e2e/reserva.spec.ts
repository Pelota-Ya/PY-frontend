import { expect, test, type Page } from '@playwright/test';
import { clubDate, cspBlocks, newPhone, ownerBooking, seed, setApprovalForNew, setWebBookings } from './support';

/**
 * Del link del club a la grilla de pasado mañana (lejos de "muy encima" y del cambio de día). Devuelve la fecha
 * que eligió la web (la de la URL), para no calcularla dos veces si se cruza la medianoche.
 */
async function openGrid(page: Page) {
  const { club } = seed();
  await page.goto(`/${club.slug}`);
  await expect(page.getByRole('heading', { level: 1, name: club.name })).toBeVisible();
  await page.getByRole('radiogroup', { name: 'Día' }).getByRole('radio').nth(2).click();
  await expect(page).toHaveURL(/fecha=\d{4}-\d{2}-\d{2}/);
  return new URL(page.url()).searchParams.get('fecha')!;
}

/** Hora de cada prueba, corrida en cada reintento: el intento anterior pudo dejar su horario ocupado. */
const hourFor = (base: number, retry: number) => `${base + 2 * retry}:00`;

const slot = (page: Page, time: string) => page.getByRole('button', { name: new RegExp(`^${time}, `) });

async function pickAndContinue(page: Page, time: string) {
  await slot(page, time).click();
  await expect(slot(page, time)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Continuar' }).click();
  await expect(page.getByRole('heading', { name: /confirmá/i })).toBeVisible();
}

async function fillPlayer(page: Page, name: string) {
  await page.getByLabel('Nombre y apellido').fill(name);
  await page.getByLabel('Tu celular').fill(newPhone());
}

test.describe('reserva del jugador', () => {
  test('el día que el club no abre dice que está cerrado y ofrece el siguiente', async ({ page }) => {
    // El club de prueba abre todos los días: se simula hoy sin ningún horario. En pádel, porque los de hoy del primer
    // deporte los trae el server y no pasan por el navegador.
    await page.route(new RegExp(`/availability\\?.*date=${clubDate(0)}`), async (route) => {
      const response = await route.fetch();
      const day = await response.json();
      for (const court of day.courts) court.slots = [];
      await route.fulfill({ response, json: day });
    });
    await page.goto(`/${seed().club.slug}`);
    await page.getByRole('button', { name: 'Pádel' }).click();
    await expect(page.getByText(/^Hoy estamos cerrados para pádel\./)).toHaveCount(1);

    await page.getByRole('button', { name: /^Ver el / }).click();
    await expect(page).toHaveURL(new RegExp(`fecha=${clubDate(1)}`));
    await expect(page.getByRole('button', { name: /^\d{2}:\d{2}, / }).first()).toBeVisible();
    // Con otro día elegido no queda ningún aviso de hoy ni de cerrado.
    await expect(page.getByText(/^Hoy (estamos|no quedan|quedan?) |estamos cerrados/)).toHaveCount(0);
  });

  test('muestra las canchas solo si el club deja elegirlas', async ({ page }) => {
    const { courts } = seed();
    const courtName = page.getByText(courts[0].name, { exact: true });
    const time = '13:00';

    await openGrid(page);
    const gridUrl = page.url();
    await slot(page, time).click();
    await expect(page.getByRole('button', { name: `${time}, libre` })).toBeVisible();
    await expect(courtName).toHaveCount(0);

    await setWebBookings({ playersChooseCourt: true });
    try {
      // El server cachea el club 60 s, pero la pantalla lo vuelve a pedir al abrir: el cambio se ve enseguida.
      await page.goto(gridUrl);
      await slot(page, time).click();
      await expect(page.getByRole('button', { name: courts[0].name, exact: true })).toBeVisible();
    } finally {
      await setWebBookings({});
    }
  });

  test('reserva un turno libre, ve la confirmación y lo cancela desde su link', async ({ page }, info) => {
    const time = hourFor(11, info.retry);
    const blocked = await cspBlocks(page);
    // Con la medición caída la reserva sale igual. Va acá porque la API acepta 5 reservas por minuto.
    await page.route('**/visit-events', (route) => route.abort());
    await openGrid(page);
    await pickAndContinue(page, time);
    await fillPlayer(page, 'Jugador Prueba');
    await page.getByRole('button', { name: 'Confirmar turno' }).click();

    await expect(page).toHaveURL(/\/reserva\/[^/]+$/);
    await expect(page.getByText(new RegExp(`Te esperamos el .+ a las ${time}\\.`))).toBeVisible();

    // El link de la reserva es el que el jugador guarda: al volver a abrirlo, el turno sigue ahí.
    await page.reload();
    await page.getByRole('button', { name: 'Cancelar turno' }).click();
    await page.getByRole('button', { name: 'Sí, cancelar turno' }).click();
    await expect(page.getByRole('heading', { name: 'Reserva cancelada' })).toBeVisible();

    // El horario vuelve a estar libre para otro.
    await page.getByRole('link', { name: 'Reservar otro horario' }).click();
    await page.getByRole('radiogroup', { name: 'Día' }).getByRole('radio').nth(2).click();
    await expect(slot(page, time)).toBeEnabled();
    expect(blocked).toEqual([]);
  });

  test('la verificación se hace al elegir el horario: al confirmar, la reserva sale sin esperar', async ({ page }) => {
    // Se corta la reserva: importa cuándo sale, y no gasta una de las 5 por minuto que acepta la API.
    await page.route(/\/public\/clubs\/[^/]+\/bookings$/, (route) => route.abort());
    await openGrid(page);
    const verified = page.waitForResponse(/challenges\.cloudflare\.com\/cdn-cgi\/challenge-platform/);
    await slot(page, '13:00').click();
    await verified; // todavía en la grilla
    await page.getByRole('link', { name: 'Continuar' }).click();
    await expect(page.getByRole('button', { name: 'Confirmar turno' })).toBeVisible();
    await expect(page.locator('form iframe')).toHaveCount(0);

    await fillPlayer(page, 'Jugador Verificado');
    const sent = page.waitForRequest(/\/public\/clubs\/[^/]+\/bookings$/);
    await page.getByRole('button', { name: 'Confirmar turno' }).click();
    expect((await sent).postDataJSON().turnstileToken).toBeTruthy();

    // El token adelantado ya se usó: el segundo intento sale con uno nuevo.
    await expect(page.getByText('No hay conexión.')).toBeVisible();
    const again = page.waitForRequest(/\/public\/clubs\/[^/]+\/bookings$/);
    await page.getByRole('button', { name: 'Confirmar turno' }).click();
    expect((await again).postDataJSON().turnstileToken).toBeTruthy();
  });

  test('recargar «Confirmá tu turno» no borra lo escrito', async ({ page }) => {
    await openGrid(page);
    await pickAndContinue(page, '13:00');
    const name = page.getByLabel('Nombre y apellido');
    const phone = page.getByLabel('Tu celular');
    await name.fill('Jugador Recarga');
    await phone.fill('11 4555-1234');
    await page.reload();
    await expect(name).toHaveValue('Jugador Recarga');
    await expect(phone).toHaveValue('11 4555-1234');
  });

  test('si otro ocupa el horario mientras completa sus datos, avisa y deja elegir otro', async ({ page }, info) => {
    const { courts } = seed();
    const time = hourFor(16, info.retry);
    const date = await openGrid(page);
    await pickAndContinue(page, time);
    await fillPlayer(page, 'Jugador Tarde');

    await ownerBooking({ courtId: courts[0].id, date, hour: parseInt(time) });
    await page.getByRole('button', { name: 'Confirmar turno' }).click();

    // La API responde 409 SLOT_TAKEN; la web relee el día y, sin otra cancha libre a esa hora, lo dice claro.
    await expect(page.getByRole('heading', { name: 'Ese horario ya no está libre' })).toBeVisible();
    await page.getByRole('link', { name: 'Ver horarios libres' }).click();
    await expect(page.getByRole('button', { name: `${time}, ocupado` })).toBeDisabled();
  });

  test('con el link de un día que ya pasó, lo dice y lleva a los horarios libres', async ({ page }) => {
    const { club, courts } = seed();
    const date = await openGrid(page);
    await slot(page, '13:00').click();
    const link = new URL(
      await page.getByRole('link', { name: 'Continuar' }).evaluate((a: HTMLAnchorElement) => a.href),
    );
    const yesterday = clubDate(-1);
    link.searchParams.set('fecha', yesterday);
    link.searchParams.set('hora', `${yesterday}T16:00:00.000Z`);
    link.searchParams.set('cancha', courts[0].id);
    await page.goto(link.toString());

    await expect(page.getByRole('heading', { name: 'Ese día ya pasó' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reintentar' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Ver horarios libres' }).click();
    // Sin la fecha vieja: la grilla abre en un día que se puede reservar.
    await expect(page.getByRole('heading', { level: 1, name: club.name })).toBeVisible();
    await expect(page).not.toHaveURL(new RegExp(yesterday));
    await page.getByRole('radiogroup', { name: 'Día' }).getByRole('radio').nth(2).click();
    await expect(page).toHaveURL(new RegExp(`fecha=${date}`));
    await expect(slot(page, '13:00')).toBeEnabled();
  });

  test('si el club aprueba a mano las reservas nuevas, el jugador ve que su turno espera confirmación', async ({
    page,
  }, info) => {
    const time = hourFor(18, info.retry);
    await setApprovalForNew(true);
    try {
      await openGrid(page);
      await pickAndContinue(page, time);
      await fillPlayer(page, 'Jugador Nuevo');
      await page.getByRole('button', { name: 'Confirmar turno' }).click();
      await expect(page.getByRole('heading', { name: 'Esperando confirmación del club' })).toBeVisible();
      await expect(page.getByText(new RegExp(`Te guardamos el turno de .+ a las ${time}\\.`))).toBeVisible();
    } finally {
      await setApprovalForNew(false);
    }
  });
});
