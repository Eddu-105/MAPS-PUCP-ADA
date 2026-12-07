import {test,expect} from '@playwright/test';
test.beforeEach(async ({page}) => {await page.goto('/');await expect(page.getByTestId('distance')).toHaveText('215 m');});
async function search(page,kind,text,name) {
  await page.locator('#'+kind).fill(text);await page.locator('#'+kind+'-results').getByRole('button',{name,exact:true}).click();
}
test('Buscador: mayúsculas, tildes, selección, sin coincidencias y teclado',async ({page}) => {
  await search(page,'origin','SECCIÓN QUÍ','Sección Química · Q');await expect(page.locator('#origin')).toHaveValue('Sección Química · Q');
  await search(page,'destination','BIBLIÓTECA CEN','Biblioteca Central');await expect(page.getByTestId('distance')).toBeVisible();
  await page.locator('#destination').fill('ZZZ');await expect(page.locator('#destination-results')).toHaveText('Sin coincidencias');await expect(page.getByTestId('route-path')).toHaveAttribute('d','');
  await page.locator('#destination').fill('biblioteca cen');await page.locator('#destination').press('ArrowDown');await page.keyboard.press('Enter');await expect(page.locator('#destination')).toHaveValue('Biblioteca Central');
  await page.locator('#destination').focus();await page.locator('#destination').press('Escape');await expect(page.locator('#destination-results')).toBeHidden();
});
test('Ruta normal, desvío, múltiples cierres, aislamiento y reapertura',async ({page}) => {
  await page.getByRole('checkbox',{name:'Cerrar T05',exact:true}).check();await expect(page.getByTestId('distance')).toHaveText('500 m');await expect(page.getByTestId('base-path')).toHaveCount(0);await expect(page.locator('#route-summary')).not.toContainText('Sin cierres');
  await page.getByRole('checkbox',{name:'Cerrar T18',exact:true}).check();await expect(page.getByTestId('distance')).not.toHaveText('500 m');
  await page.getByRole('checkbox',{name:'Cerrar T04',exact:true}).check();await expect(page.locator('#route-summary')).toContainText('Destino desconectado');await expect(page.getByTestId('route-path')).toHaveAttribute('d','');
  await page.getByRole('checkbox',{name:'Cerrar T04',exact:true}).uncheck();await expect(page.getByTestId('distance')).toBeVisible();
  await page.getByRole('button',{name:'Restablecer',exact:true}).click();await expect(page.getByTestId('distance')).toHaveText('215 m');await expect(page.locator('input[type=checkbox]:checked')).toHaveCount(0);
});
test('Mapa: selección de ambos puntos, mismo destino, cierre bidireccional e intercambio',async ({page}) => {
  await page.getByRole('button',{name:'Elegir origen en el mapa',exact:true}).click();await page.locator('[data-node="eeggcc"]').click();await page.locator('[data-node="biblioteca"]').click();await expect(page.getByTestId('distance')).toHaveText('215 m');
  await page.getByRole('button',{name:'Elegir destino en el mapa',exact:true}).click();await page.locator('[data-node="eeggcc"]').click();await expect(page.getByTestId('distance')).toHaveText('0 m');
  await page.getByRole('button',{name:'Elegir destino en el mapa',exact:true}).click();await page.locator('[data-node="biblioteca"]').click();
  // Activación de sendero por teclado evita ambigüedad de líneas superpuestas.
  await page.locator('[data-edge="T04"]').focus();await page.keyboard.press('Enter');await expect(page.locator('#route-summary')).toContainText('Destino desconectado');
  await page.getByRole('button',{name:'Intercambiar origen y destino'}).click();await expect(page.locator('#origin')).toHaveValue('Biblioteca Central');await expect(page.locator('#route-summary')).toContainText('Destino desconectado');
  await page.locator('[data-edge="T04"]').focus();await page.keyboard.press('Enter');await expect(page.getByTestId('distance')).toHaveText('215 m');
});
test('Verificación de todos los pares y actualización al cambiar cierres',async ({page}) => {
  await page.getByRole('button',{name:'Verificar escenario actual'}).click();await expect(page.locator('#verification')).toContainText('5625/5625 pares coinciden');
  await page.getByRole('checkbox',{name:'Cerrar T05',exact:true}).check();await expect(page.locator('#verification')).toContainText('Listo');await page.getByRole('button',{name:'Verificar escenario actual'}).click();await expect(page.locator('#verification')).toContainText('1 cierre(s)');await expect(page.locator('#sort-status')).toContainText('49 ubicaciones');
});
test('Presentación de escritorio y móvil, zoom y recursos sin errores',async ({page}) => {
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400) errors.push(`${r.status()} ${r.url()}`);});
  await page.reload();await expect(page.getByTestId('distance')).toHaveText('215 m');
  await page.getByRole('button',{name:'Acercar mapa',exact:true}).click();await expect(page.locator('#zoom-reset')).toHaveText('125%');await page.getByRole('button',{name:'Restablecer zoom'}).click();
  await page.screenshot({path:'docs/desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await expect(page.locator('#load-error')).toBeHidden();expect(errors).toEqual([]);
});
test('Clic de sendero y flujo de búsqueda en móvil',async ({page}) => {
  // Un path horizontal tiene caja geométrica de altura cero en Playwright.
  // Se pulsa su punto medio con ratón real; no se fuerza ni despacha el evento.
  const box = await page.locator('#campus-map').boundingBox();
  const x = box.x + 800/1548*box.width, y = box.y + 518/840*box.height;
  await page.mouse.click(x,y);await expect(page.getByTestId('distance')).toHaveText('500 m');await expect(page.locator('[data-edge="T05"]')).toHaveAttribute('aria-pressed','true');await expect(page.getByTestId('base-path')).toHaveCount(0);
  await page.mouse.click(x,y);await expect(page.getByTestId('distance')).toHaveText('215 m');
  await page.setViewportSize({width:390,height:844});
  await search(page,'origin','SECCIÓN QUÍ','Sección Química · Q');await search(page,'destination','BIBLIÓTECA CEN','Biblioteca Central');await expect(page.getByTestId('distance')).toBeVisible();
  await page.getByRole('checkbox',{name:'Cerrar T04',exact:true}).check();await expect(page.locator('#route-summary')).toContainText('Destino desconectado');
  await page.getByRole('button',{name:'Restablecer',exact:true}).click();await expect(page.getByTestId('distance')).toBeVisible();
});
test('Campus completo: destinos de oeste a este y del norte al sur',async ({page}) => {
  await expect(page.locator('.map-node')).toHaveCount(49);await expect(page.locator('.edge')).toHaveCount(88);
  await search(page,'origin','PUERTA PEATONAL URU','Puerta peatonal Urubamba');
  await search(page,'destination','FACULTAD DE ARTES ESC','Facultad de Artes Escénicas · X');
  await expect(page.getByTestId('distance')).toBeVisible();await expect(page.locator('#steps')).toContainText('Cruce Artes Escénicas');
  await page.getByRole('button',{name:'Elegir origen en el mapa',exact:true}).click();await page.locator('[data-node="cetam"]').click();await page.locator('[data-node="puerta-ocho"]').click();
  await expect(page.locator('#origin')).toHaveValue('CETAM · K');await expect(page.locator('#destination')).toHaveValue('Puerta peatonal N° 8');await expect(page.getByTestId('distance')).toBeVisible();
  await page.getByRole('button',{name:'Verificar escenario actual'}).click();await expect(page.locator('#verification')).toContainText('5625/5625 pares coinciden');
});
