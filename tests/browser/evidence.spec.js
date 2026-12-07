import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

test.beforeEach(async({page})=>{
  await mkdir('docs/evidence',{recursive:true});await page.goto('/');await expect(page.getByTestId('distance')).toHaveText('215 m');
});
async function close(page,id) {await page.getByRole('checkbox',{name:`Cerrar ${id}`,exact:true}).check();}
async function evidence(page,testInfo,id,expected,obtained) {
  await page.screenshot({path:`docs/evidence/${id}.png`,fullPage:true});
  await testInfo.attach('case-result',{body:Buffer.from(JSON.stringify({id,expected,obtained,screenshot:`docs/evidence/${id}.png`})),contentType:'application/json'});
}
test('CP-01: ruta normal esperada frente a obtenida',async({page},info)=>{
  const obtained=await page.getByTestId('distance').innerText();expect(obtained).toBe('215 m');
  await evidence(page,info,'CP-01','215 m',obtained);
});
test('CP-02: desvío tras cierre T05',async({page},info)=>{
  await close(page,'T05');await expect(page.getByTestId('distance')).toHaveText('500 m');
  await expect(page.locator('[data-edge="T05"]')).toHaveAttribute('aria-pressed','true');
  await evidence(page,info,'CP-02','500 m',await page.getByTestId('distance').innerText());
});
test('CP-03: varios cierres simultáneos',async({page},info)=>{
  await close(page,'T05');await close(page,'T18');await expect(page.getByTestId('distance')).toHaveText('710 m');
  await evidence(page,info,'CP-03','710 m',await page.getByTestId('distance').innerText());
});
test('CP-04: aislamiento elimina el recorrido',async({page},info)=>{
  await close(page,'T04');await expect(page.locator('#route-summary')).toContainText('Destino desconectado');
  await expect(page.getByTestId('route-path')).toHaveAttribute('d','');
  const obtained={message:await page.locator('#route-summary h2').innerText(),path:await page.getByTestId('route-path').getAttribute('d')};
  await evidence(page,info,'CP-04',{message:'Destino desconectado',path:''},obtained);
});
test('CP-05: reapertura, reset y extremos iguales',async({page},info)=>{
  await close(page,'T04');await page.getByRole('checkbox',{name:'Cerrar T04',exact:true}).uncheck();
  await expect(page.getByTestId('distance')).toHaveText('215 m');const reopened=await page.getByTestId('distance').innerText();
  await close(page,'T05');await page.getByRole('button',{name:'Restablecer',exact:true}).click();
  await expect(page.getByTestId('distance')).toHaveText('215 m');const reset=await page.getByTestId('distance').innerText();
  await expect(page.locator('input[type=checkbox]:checked')).toHaveCount(0);
  await page.getByRole('button',{name:'Elegir destino en el mapa',exact:true}).click();await page.locator('[data-node="eeggcc"]').click();
  await expect(page.getByTestId('distance')).toHaveText('0 m');
  await evidence(page,info,'CP-05',{reopened:'215 m',reset:'215 m',identity:'0 m',closed:0},{reopened,reset,identity:await page.getByTestId('distance').innerText(),closed:await page.locator('input[type=checkbox]:checked').count()});
});
test('Las evidencias del proyecto están accesibles en la aplicación',async({page})=>{
  await page.getByRole('link',{name:'Evidencias',exact:true}).click();
  await expect(page.locator('#benchmark-table tbody tr')).toHaveCount(24);
  await expect(page.locator('#acceptance-table tbody tr')).toHaveCount(5);
  await expect(page.locator('#evidence-load-status')).toContainText('Resultados registrados');
});
