import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas E2E: la web de verdad contra la API de verdad (con Postgres), en tamaño celular.
 * Local: con `npm run dev` levantado en la raíz del workspace, `npm run e2e`. En CI levanta la API y la web solas.
 * Detalles en la skill e2e-playwright del workspace.
 */
const CI = !!process.env.CI;
const PHONE = { width: 375, height: 812 };
export const API_DIR = process.env.E2E_API_DIR ?? '../pelota-ya-api';

export default defineConfig({
  testDir: 'e2e',
  // Todas comparten el mismo club: en serie, para que una no ocupe el horario de otra.
  workers: 1,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  globalSetup: './e2e/global-setup.ts',
  // El captcha (Turnstile) y, en local, la compilación de `next dev` tardan más que los 5 s por defecto.
  expect: { timeout: CI ? 15_000 : 30_000 },
  use: {
    baseURL: 'http://localhost:3000',
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  // Celular de 375 px: el ancho con el que se prueba primero (CLAUDE.md de la raíz).
  projects: [{ name: 'mobile', use: { ...devices['Pixel 7'], viewport: PHONE } }],
  webServer: [
    {
      command: 'npm run start:prod',
      cwd: API_DIR,
      url: 'http://localhost:3001/health',
      stdout: 'pipe', // si la API no arranca en CI, que se vea por qué
      reuseExistingServer: !CI,
      timeout: 120_000,
    },
    {
      command: CI ? 'npm run start' : 'npm run dev',
      url: 'http://localhost:3000',
      reuseExistingServer: !CI,
      timeout: 120_000,
    },
  ],
});
