import { expect, type Request, test } from '@playwright/test';
import { clubDate, newPhone, seed } from './support';

test('crea una cuenta con email, vuelve al turno elegido, lo ve y lo cancela desde otro celular, y no recarga sus datos', async ({
  page,
}, info) => {
  test.slow(); // Recorre dos celulares y cinco reservas: no entra en los 30 s de una prueba.
  const { club } = seed();
  const email = `jugador-${Date.now()}@prueba.test`;
  const password = `clave-${Date.now()}`;
  const phone = newPhone();
  const account = page.getByRole('button', { name: 'Menú de tu cuenta, Juana Prueba' });
  await page.goto(`/${club.slug}`);
  await page.getByRole('radiogroup', { name: 'Día' }).getByRole('radio').nth(3).click();
  await expect(page).toHaveURL(new RegExp(`fecha=(${clubDate(3)}|${clubDate(2)}|${clubDate(4)})`));
  const gridUrl = page.url();
  const pick = async (hour: number) => {
    await page.getByRole('button', { name: new RegExp(`^${hour}:00, `) }).click();
    await page.getByRole('link', { name: 'Continuar' }).click();
    await expect(page.getByRole('heading', { name: /confirmá/i })).toBeVisible();
  };
  await pick(11 + 4 * info.retry);
  const confirmUrl = page.url();

  await page.getByRole('button', { name: 'Entrar o crearla' }).click();
  await page.getByRole('button', { name: '¿Primera vez? Creá tu cuenta' }).click();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Ingresá tu nombre (al menos 2 letras).')).toBeVisible();
  await page.getByLabel('Nombre y apellido').fill('Juana Prueba');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Crear cuenta' }).click();

  await expect(page).toHaveURL(confirmUrl);
  await expect(account).toBeVisible();
  await expect(page.getByLabel('Nombre y apellido')).toHaveValue('Juana Prueba');
  await page.getByLabel('Tu celular').fill(phone);
  const saved = page.waitForResponse((r) => r.url().endsWith('/api/player/me') && r.request().method() === 'PATCH');
  const linked = page.waitForResponse((r) => r.url().endsWith('/api/player/bookings'));
  await page.getByRole('button', { name: 'Confirmar turno' }).click();
  await expect(page).toHaveURL(/\/reserva\/[^/]+$/);
  expect((await saved).ok()).toBe(true);
  expect((await linked).ok()).toBe(true);
  // "Atrás" vuelve a los horarios, no a la confirmación de un turno que ya es suyo.
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/${club.slug}\\?`));

  // Otro dispositivo: sin nada guardado en el navegador, los datos salen de la cuenta.
  await page.context().clearCookies();
  await page.evaluate(() => localStorage.clear());
  await page.goto('/mis-turnos');
  await page.getByRole('button', { name: 'Entrar o crear cuenta' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña').fill('no-es-esta');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL(/\/mis-turnos$/);
  const mine = page.getByRole('region', { name: 'Por jugar' }).getByRole('listitem');
  await expect(mine).toHaveCount(1);
  await expect(mine.getByRole('link', { name: club.name })).toBeVisible();
  await mine.getByRole('button', { name: 'Cancelar turno' }).click();
  await mine.getByRole('button', { name: 'Sí, cancelar turno' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Cancelaste el turno' })).toBeFocused();
  await expect(mine).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Anteriores' }).getByText('Lo cancelaste')).toBeVisible();
  // Repetir: vuelve al club con el mismo deporte ya elegido.
  await page.getByRole('link', { name: `Repetir el turno de Fútbol 5 en ${club.name}` }).click();
  await expect(page).toHaveURL(new RegExp(`/${club.slug}\\?deporte=futbol5`));
  await expect(page.getByRole('button', { name: 'Fútbol 5', pressed: true })).toBeVisible();

  // Un celular viejo recordado en el navegador no le gana al de la cuenta.
  await page.evaluate(() => localStorage.setItem('cy:player', JSON.stringify({ name: 'Otra', phone: '2923400000' })));
  await page.goto(gridUrl);
  await pick(12 + 4 * info.retry);
  const digits = phone.replace(/\D/g, '');
  // Con la cuenta completa no hay campos: se reserva con sus datos.
  await expect(page.getByText(digits)).toBeVisible();
  await expect(page.getByLabel('Tu celular')).toHaveCount(0);
  await page.getByRole('button', { name: 'Cambiar' }).click();
  await expect(page.getByLabel('Nombre y apellido')).toBeFocused();
  await expect(page.getByLabel('Tu celular')).toHaveValue(digits);
  // Al recargar sigue adentro, y el turno queda a nombre de la cuenta.
  await page.reload();
  await expect(page.getByText(digits)).toBeVisible();
  // Alcanza con ver qué manda: si llegara a la API, la suite pasaría el tope de 5 reservas por minuto.
  await page.route('**/public/clubs/*/bookings', (route) =>
    route.fulfill({ json: { manageToken: 'de-mentira' }, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
  const sent = page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/bookings'));
  await page.getByRole('button', { name: 'Confirmar turno' }).click();
  expect((await sent).postDataJSON()).toMatchObject({ name: 'Juana Prueba', phone: digits });
  await expect(page).toHaveURL(/\/reserva\/de-mentira/);

  // Cambia el celular y se corta al guardarlo en la cuenta: la próxima reserva no vuelve al viejo, y lo guarda.
  const other = newPhone();
  const isSave = (r: Request) => r.method() === 'PATCH' && r.url().endsWith('/api/player/me');
  await page.route('**/api/player/me', (route) => (isSave(route.request()) ? route.abort() : route.continue()));
  await page.goto(gridUrl);
  await pick(13 + 4 * info.retry);
  await page.getByRole('button', { name: 'Cambiar' }).click();
  await page.getByLabel('Tu celular').fill(other);
  const cut = page.waitForEvent('requestfailed', isSave);
  await page.getByRole('button', { name: 'Confirmar turno' }).click();
  await cut;
  await page.unroute('**/api/player/me');
  await page.goto(gridUrl);
  await pick(13 + 4 * info.retry);
  await expect(account).toBeVisible();
  await expect(page.getByLabel('Tu celular')).toHaveValue(other);
  const retried = page.waitForResponse((r) => isSave(r.request()));
  await page.getByRole('button', { name: 'Confirmar turno' }).click();
  expect((await retried).ok()).toBe(true);

  await page.goto(gridUrl);
  await pick(13 + 4 * info.retry);
  await expect(page.getByText(other.replace(/\D/g, ''))).toBeVisible();

  // Corrige el celular en Tu cuenta y la próxima reserva ya sale con el nuevo.
  const corrected = newPhone();
  await account.click();
  await page.getByRole('dialog').getByRole('link', { name: 'Tu cuenta' }).click();
  await page.getByRole('button', { name: 'Cambiar nombre o celular' }).click();
  await page.getByLabel('Celular').fill('123');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByLabel('Celular')).toBeFocused();
  await page.getByLabel('Celular').fill(corrected);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('heading', { name: 'Tu cuenta' })).toBeVisible();
  await expect(page.getByText(corrected.replace(/\D/g, ''))).toBeVisible();
  await page.goto(gridUrl);
  await pick(13 + 4 * info.retry);
  await expect(page.getByText(corrected.replace(/\D/g, ''))).toBeVisible();
  await account.click();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByLabel('Tu celular')).toHaveValue('');
  await expect(page.getByLabel('Nombre y apellido')).toBeFocused();
});

test('desde el club abre el menú de la cuenta, lo cierra con "atrás", va a Mis turnos y cierra sesión', async ({
  page,
}) => {
  const { club } = seed();
  await page.goto(`/${club.slug}`);
  await page.getByRole('link', { name: 'Entrar' }).click();
  await page.getByRole('button', { name: '¿Primera vez? Creá tu cuenta' }).click();
  await page.getByLabel('Nombre y apellido').fill('Rosa Prueba');
  await page.getByLabel('Email').fill(`menu-${Date.now()}@prueba.test`);
  await page.getByLabel('Contraseña').fill(`clave-${Date.now()}`);
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page).toHaveURL(new RegExp(`/${club.slug}$`));

  const account = page.getByRole('button', { name: 'Menú de tu cuenta, Rosa Prueba' });
  const menu = page.getByRole('dialog', { name: 'Tu cuenta' });
  await account.click();
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(menu).toHaveCount(0);
  await expect(account).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`/${club.slug}$`));

  // Recargar con el menú abierto deja su entrada en el historial: al reabrirlo igual cierra a la primera.
  await account.click();
  await expect(menu).toBeVisible();
  await page.reload();
  await account.click();
  await menu.getByRole('button', { name: 'Cerrar el menú' }).click();
  await expect(menu).toHaveCount(0);

  // En la compu, el menú se abre arriba de "Tus datos": cerrarlo deja el formulario abierto.
  const mobile = page.viewportSize()!;
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/cuenta');
  await page.getByRole('button', { name: 'Cambiar nombre o celular' }).click();
  await expect(page.getByRole('heading', { name: 'Tus datos' })).toBeFocused();
  await account.click();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(page.getByLabel('Nombre y apellido')).toBeVisible();
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tu cuenta' })).toBeFocused();
  await page.setViewportSize(mobile);
  await page.goto(`/${club.slug}`);

  // Desde el menú va a Mis turnos y "atrás" vuelve al club, sin el menú abierto.
  await account.click();
  await menu.getByRole('link', { name: 'Mis turnos' }).click();
  await expect(page.getByRole('heading', { name: 'Mis turnos' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: club.name })).toBeVisible();
  await expect(menu).toHaveCount(0);

  // Si falla, avisa y la sesión sigue abierta.
  await page.route('**/api/player/logout', (route) => route.abort());
  await account.click();
  await menu.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(menu.getByRole('alert')).toHaveText('No pudimos cerrar la sesión. Probá de nuevo.');
  await page.unroute('**/api/player/logout');
  await menu.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('link', { name: 'Entrar' })).toBeFocused();
  await expect(page.getByText('Cerraste sesión.')).toBeVisible();
  await expect(account).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/${club.slug}$`));

  // Sigue reservando sin cuenta, y sin los datos de quien salió.
  await page.getByRole('radiogroup', { name: 'Día' }).getByRole('radio').nth(3).click();
  await page.getByRole('button', { name: /^13:00, / }).click();
  await page.getByRole('link', { name: 'Continuar' }).click();
  await expect(page.getByLabel('Nombre y apellido')).toHaveValue('');
  await expect(page.getByLabel('Tu celular')).toHaveValue('');
});

test('después de reservar sin cuenta ofrece crearla, y guarda el celular con el que reservó', async ({ page }) => {
  const { club, courts } = seed();
  const phone = newPhone();
  const email = `oferta-${Date.now()}@prueba.test`;
  const password = `clave-${Date.now()}`;
  const day = clubDate(3);
  const link = `/${club.slug}/reserva/turno-de-mentira`;
  const offer = page.getByRole('button', { name: 'Guardar mis datos' });
  const visits: Request[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && /\/public\/clubs\/[^/]+\/visit-events$/.test(r.url())) visits.push(r);
  });
  // Reserva inventada: una real pasaría el tope de 5 por minuto que ya usa la suite.
  await page.route('**/public/bookings/turno-de-mentira', (route) =>
    route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: {
        code: 'ABC123',
        status: 'confirmed',
        startsAt: `${day}T21:00:00-03:00`,
        endsAt: `${day}T22:00:00-03:00`,
        price: 1000,
        customerName: 'Lucas Prueba',
        cancellableUntil: `${day}T18:00:00-03:00`,
        approvalExpiresAt: null,
        cancelReason: null,
        cancelledBy: null,
        approvedAt: null,
        recurringRequest: null,
        court: { ...courts[0], sportCode: 'football_5', sportName: 'Fútbol 5' },
        club: {
          ...club,
          address: 'Calle 1',
          phone: null,
          timezone: 'America/Argentina/Buenos_Aires',
          playersChooseCourt: false,
        },
      },
    }),
  );

  // Quien abre el link compartido no reservó acá: no se le ofrece.
  const session = page.waitForResponse('**/api/player/me');
  await page.goto(`${link}?nueva=1`);
  await session;
  await expect(page.getByRole('heading', { name: '¡Listo, Lucas!' })).toBeVisible();
  await expect(offer).toHaveCount(0);

  await page.evaluate((p) => localStorage.setItem('cy:player', JSON.stringify(p)), { name: 'Lucas Prueba', phone });
  await page.reload();
  await offer.click();
  await expect(page.getByLabel('Nombre y apellido')).toHaveValue('Lucas Prueba');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  const saved = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().endsWith('/api/player/me'));
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  expect(await (await saved).json()).toMatchObject({
    player: { name: 'Lucas Prueba', phone: `+549${phone.replace(/\D/g, '')}` },
  });

  await expect(page).toHaveURL(new RegExp(link));
  await expect(page.getByText(`como Lucas Prueba, con el celular ${phone.replace(/\D/g, '')}`)).toBeVisible();
  await expect(offer).toHaveCount(0);

  // Se mide la oferta en la misma visita anónima: la vio, la tocó y volvió con la cuenta. Sin el email.
  const events = () => visits.flatMap((r) => r.postDataJSON().events as { seq: number; name: string }[]);
  await expect
    .poll(() =>
      events()
        .sort((a, b) => a.seq - b.seq)
        .map((e) => e.name),
    )
    .toEqual(['account_offer_view', 'account_offer_tapped', 'account_ready']);
  expect(new Set(visits.map((r) => r.postDataJSON().visitId)).size).toBe(1);
  for (const r of visits) expect((await r.response())?.status()).toBe(202);
  expect(visits.map((r) => r.postData()).join()).not.toContain(email);

  // Reserva con otro número y entra a esa cuenta: no se pisa el que tenía, y la pantalla dice cuál quedó.
  await page.context().clearCookies();
  await page.evaluate((p) => localStorage.setItem('cy:player', JSON.stringify(p)), {
    name: 'Lucas Prueba',
    phone: newPhone(),
  });
  await page.goto(`${link}?nueva=1`);
  await offer.click();
  await page.getByRole('button', { name: '¿Ya tenés cuenta? Entrá' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByText(`con el celular ${phone.replace(/\D/g, '')}`)).toBeVisible();
});
