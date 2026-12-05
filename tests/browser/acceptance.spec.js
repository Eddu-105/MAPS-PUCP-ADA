import {test,expect} from '@playwright/test';
test.beforeEach(async ({page}) => {await page.goto('/');await expect(page.getByTestId('distance')).toHaveText('215 m');});
async function search(page,kind,text,name) {
  await page.locator('#'+kind).fill(text);
  await page.locator('#'+kind+'-results').getByRole('button',{name,exact:true}).click();
}
test('Buscador, normalización, teclado y eliminación de la ruta al editar',async ({page}) => {
  await search(page,'origin','SECCIÓN QUÍ','Sección Química · Q');
  await search(page,'destination','BIBLIÓTECA CEN','Biblioteca Central');
  await expect(page.getByTestId('distance')).toBeVisible();
  await page.locator('#destination').fill('ZZZ');await expect(page.locator('#destination-results')).toHaveText('Sin coincidencias');
  await expect(page.getByTestId('route-path')).toHaveAttribute('d','');await expect(page.locator('#steps li')).toHaveCount(0);
  await page.locator('#destination').fill('biblioteca cen');await page.locator('#destination').press('ArrowDown');await page.keyboard.press('Enter');
  await expect(page.locator('#destination')).toHaveValue('Biblioteca Central');
  await page.locator('#destination').focus();await page.locator('#destination').press('Escape');await expect(page.locator('#destination-results')).toBeHidden();
});

test('Sugerencias ordenadas y selección mediante búsqueda por prefijo',async ({page}) => {
  await page.locator('#origin').fill('');
  const options=page.locator('#origin-results button');
  await expect(options).toHaveCount(14);
  await expect(options.first()).toHaveText('Aulario · A');
  await expect(options.nth(1)).toHaveText('Biblioteca Central');
  await expect(options.nth(2)).toHaveText('Biblioteca CIA · B');
  await page.locator('#origin').fill('BIBLIÓTECA');
  await expect(options).toHaveText(['Biblioteca Central','Biblioteca CIA · B']);
  await page.locator('#origin').press('Enter');
  await expect(page.locator('#origin')).toHaveValue('Biblioteca Central');
  await expect(page.getByTestId('distance')).toHaveText('0 m');
});
test('Selección de mapa, misma ubicación e intercambio',async ({page}) => {
  await page.getByRole('button',{name:'Elegir origen en el mapa',exact:true}).click();
  await page.locator('[data-node="eeggcc"]').click();await page.locator('[data-node="biblioteca"]').click();
  await expect(page.getByTestId('distance')).toHaveText('215 m');
  await page.getByRole('button',{name:'Intercambiar origen y destino'}).click();
  await expect(page.locator('#origin')).toHaveValue('Biblioteca Central');await expect(page.getByTestId('distance')).toHaveText('215 m');
  await page.getByRole('button',{name:'Elegir destino en el mapa',exact:true}).click();await page.locator('[data-node="biblioteca"]').focus();await page.keyboard.press('Enter');
  await expect(page.getByTestId('distance')).toHaveText('0 m');await expect(page.locator('#route-summary')).toContainText('Ya estás en tu destino');
});
test('Sector central y navegación entre ubicaciones',async ({page}) => {
  await expect(page.locator('.map-node')).toHaveCount(14);await expect(page.locator('[data-edge]')).toHaveCount(30);
  await expect(page.locator('#closures')).toHaveCount(0);await expect(page.locator('#verify')).toHaveCount(0);
  await expect(page.locator('.tag')).toHaveText('Proyecto académico');
  await search(page,'origin','AULARIO','Aulario · A');
  await search(page,'destination','FACULTAD DE ARTE','Facultad de Arte y Diseño · Y');
  await expect(page.getByTestId('distance')).toBeVisible();await expect(page.locator('#steps')).toContainText('Facultad de Arte y Diseño · Y');
  await page.getByRole('button',{name:'Elegir origen en el mapa',exact:true}).click();
  await page.locator('[data-node="principal"]').click();await page.locator('[data-node="biblioteca-cia"]').click();
  await expect(page.locator('#origin')).toHaveValue('Puerta peatonal principal');
  await expect(page.locator('#destination')).toHaveValue('Biblioteca CIA · B');await expect(page.getByTestId('distance')).toBeVisible();
});
test('Carga, zoom, escritorio y flujo móvil',async ({page}) => {
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.reload();await expect(page.getByTestId('distance')).toHaveText('215 m');
  await page.getByRole('button',{name:'Acercar mapa',exact:true}).click();await expect(page.locator('#zoom-reset')).toHaveText('125%');
  await page.getByRole('button',{name:'Restablecer zoom'}).click();await page.screenshot({path:'docs/desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await search(page,'origin','SECCIÓN QUÍ','Sección Química · Q');await search(page,'destination','BIBLIÓTECA CEN','Biblioteca Central');
  await expect(page.getByTestId('distance')).toBeVisible();await expect(page.locator('#load-error')).toBeHidden();expect(errors).toEqual([]);
});
