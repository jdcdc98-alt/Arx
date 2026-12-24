import {existsSync} from 'node:fs';
import {defineConfig, devices} from '@playwright/test';

// Usa su propia base de datos y puerto; no toca tu carpeta .datos.
const chromium = '/opt/pw-browsers/chromium';
export default defineConfig({
  testDir: 'pruebas',
  timeout: 60_000,
  fullyParallel: true,
  workers: 3,
  use: {
    actionTimeout: 10_000,
    baseURL: 'http://localhost:3211',
    launchOptions: {executablePath: existsSync(chromium) ? chromium : undefined, args: ['--enable-unsafe-swiftshader']},
  },
  projects: [{name: 'movil', use: {...devices['Pixel 7']}}],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3211',
    env: {PORT: '3211', ARX_DATOS: `${import.meta.dirname}/.datos-pruebas/${Date.now()}`},
    timeout: 60_000,
  },
});
