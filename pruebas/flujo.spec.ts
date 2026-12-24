import {expect, test, type Page} from '@playwright/test';

const esperarPersonaje = (page: Page) => expect(page.locator('canvas')).toBeVisible({timeout: 45_000});

test('del creador al adelanto con marca de agua', async ({page, browser, baseURL}) => {
  test.setTimeout(420_000); // incluye un render de verdad
  await page.goto('/');
  await page.getByRole('link', {name: 'Crear mi personaje'}).first().click();
  await esperarPersonaje(page);
  await page.getByText('Robot', {exact: true}).click();
  await page.getByLabel('Nombre').fill('Noctis');
  await page.getByRole('tab', {name: 'Accesorios'}).click();
  await page.getByText('Aureola quebrada').click();
  await page.getByRole('button', {name: 'Elegir historia'}).click();

  await page.getByRole('button', {name: 'Ver adelanto con Noctis'}).click();
  await page.waitForURL(/\/adelanto\//);
  const id = page.url().split('/').pop()!;

  // Pedir lo mismo otra vez no hace un segundo render; cambiar el personaje mientras tanto avisa.
  const repetido = await page.request.post('/api/adelantos', {data: {historia: 'reto-medianoche'}});
  expect((await repetido.json()).id).toBe(id);

  await expect(page.getByRole('heading', {name: 'Noctis aceptó el reto'})).toBeVisible({timeout: 400_000});
  await expect.poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.readyState)).toBeGreaterThan(1);
  const video = await page.locator('video').evaluate((v: HTMLVideoElement) => ({w: v.videoWidth, h: v.videoHeight, s: Math.round(v.duration)}));
  expect(video).toEqual({w: 540, h: 960, s: 12});

  const parte = await page.request.get(`/api/adelantos/${id}/video`, {headers: {range: 'bytes=0-99'}});
  expect(parte.status()).toBe(206);
  expect((await parte.body()).length).toBe(100);

  // Otra persona no puede ver ni el estado ni el video.
  const otra = await browser.newContext({baseURL});
  expect((await otra.request.get(`/api/adelantos/${id}`)).status()).toBe(404);
  expect((await otra.request.get(`/api/adelantos/${id}/video`)).status()).toBe(404);
  await otra.close();

  // El personaje sigue ahí al volver.
  await page.getByRole('link', {name: 'Cambiar personaje'}).click();
  await expect(page.getByLabel('Nombre')).toHaveValue('Noctis');
});

test('bloquea nombres con dueño y deja corregir', async ({page}) => {
  await page.goto('/crear');
  await esperarPersonaje(page);
  await page.getByRole('button', {name: 'Elegir historia'}).click();
  await expect(page.getByText('Ponle un nombre a tu personaje.')).toBeVisible();
  await page.getByLabel('Nombre').fill('N4rut0');
  await page.getByRole('tab', {name: 'Pelo'}).click();
  await page.getByRole('button', {name: 'Elegir historia'}).click();
  await expect(page.getByText('“Naruto” es un nombre famoso')).toBeVisible();
  expect((await page.request.post('/api/adelantos', {data: {historia: 'reto-medianoche'}})).status()).toBe(409);
  await page.getByLabel('Nombre').fill('Kai');
  await page.getByRole('button', {name: 'Elegir historia'}).click();
  await expect(page.getByRole('button', {name: 'Ver adelanto con Kai'})).toBeVisible();
});

test('la foto llena colores que se pueden corregir', async ({page}) => {
  await page.goto('/crear');
  await esperarPersonaje(page);
  const foto = await page.evaluate(() => {
    const c = Object.assign(document.createElement('canvas'), {width: 300, height: 300});
    const x = c.getContext('2d')!;
    for (const [color, y, alto] of [['#aa2211', 0, 80], ['#c98a5e', 80, 140], ['#117744', 220, 80]] as const) {
      x.fillStyle = color;
      x.fillRect(0, y, 300, alto);
    }
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('input[type=file]').setInputFiles({name: 'yo.png', mimeType: 'image/png', buffer: Buffer.from(foto, 'base64')});
  // La primera vez, Next compila la ruta de la foto.
  await expect(page.getByText('Si algo no quedó, cámbialo tú.')).toBeVisible({timeout: 20_000});
  await page.getByRole('tab', {name: 'Pelo'}).click();
  await expect(page.getByLabel('Color de pelo, otro color')).toHaveValue('#aa2211');
  await page.locator('label:has(input[name=colorPelo])').first().click();
  await expect(page.locator('input[name=colorPelo]').first()).toBeChecked();

  await page.getByRole('tab', {name: 'Base'}).click();
  await page.locator('input[type=file]').setInputFiles({name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('no soy una foto')});
  await expect(page.getByText('No pudimos abrir esa imagen')).toBeVisible();
});

test('partir de uno hecho, azar, deshacer y movimientos', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'Empezar con Cuervo'}).click();
  await esperarPersonaje(page);
  const estilo = (id: string) => page.locator('input[name=estilo]').nth(['bloques', 'anime', 'robot'].indexOf(id));
  await expect(estilo('anime')).toBeChecked();
  await expect(page.getByRole('button', {name: 'Deshacer'})).toBeDisabled();
  await page.getByLabel('Nombre').fill('Kai');

  await page.getByRole('button', {name: 'Voltio', exact: true}).click();
  await expect(estilo('robot')).toBeChecked();
  await expect(page.getByLabel('Nombre')).toHaveValue('Kai');
  await page.getByRole('button', {name: 'Al azar'}).click();
  await expect(page.getByLabel('Nombre')).toHaveValue('Kai');
  await page.getByRole('button', {name: 'Deshacer'}).click();
  await expect(estilo('robot')).toBeChecked();
  await page.getByRole('button', {name: 'Deshacer'}).click();
  await expect(estilo('anime')).toBeChecked();
  await expect(page.getByLabel('Nombre')).toHaveValue('Kai');

  await page.getByText('Corre', {exact: true}).locator('visible=true').click();
  await page.getByRole('button', {name: 'Acercar'}).click();
  await page.getByRole('tab', {name: 'Pelo'}).click();
  await expect(page.locator('input[name=pelo]:checked')).toHaveCount(1);
  await expect(page.locator('canvas')).toBeVisible();

  // Un enlace con un personaje que no existe abre el creador normal.
  expect((await page.goto('/crear?base=nadie'))!.status()).toBe(200);
  await esperarPersonaje(page);
});

test('la portada tiene todo y respeta a quien pide menos movimiento', async ({browser, baseURL}) => {
  const quieta = await browser.newContext({baseURL, reducedMotion: 'reduce'});
  const page = await quieta.newPage();
  await page.goto('/');
  for (const titulo of ['Cómo funciona', 'Salidos del creador', 'Precios', 'El reto de medianoche']) await expect(page.getByRole('heading', {name: titulo})).toBeVisible();
  await expect(page.getByText('Las compras todavía no están abiertas')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Pausar la escena'})).toHaveCount(0);
  await quieta.close();

  const normal = await browser.newPage({baseURL});
  await normal.goto('/');
  await normal.getByRole('button', {name: 'Pausar la escena'}).click();
  await expect(normal.getByRole('button', {name: 'Reanudar la escena'})).toBeVisible();
  expect(await normal.locator('video[loop]').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  for (const v of ['ancha.mp4', 'alta.mp4', 'ejemplo.mp4']) expect((await normal.request.get(`/videos/${v}`)).status()).toBe(200);
  await normal.close();
});
