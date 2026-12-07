import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdir,readFile} from 'node:fs/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const report=JSON.parse(await readFile(new URL('../data/evidence/browser.json',import.meta.url),'utf8'));
if(report.status!=='passed' || report.cases.length!==5) throw new Error('Ejecuta primero la suite completa de navegador');
const port=process.env.PORT || '4216';
const server=spawn(process.execPath,[fileURLToPath(new URL('./serve.js',import.meta.url))],{cwd:root,env:{...process.env,PORT:port},windowsHide:true,stdio:['ignore','pipe','pipe']});
let browser;
try {
  await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('El servidor no inició en 15 s')),15000);
    server.once('error',error=>{clearTimeout(timeout);reject(error);});
    server.once('exit',code=>{clearTimeout(timeout);reject(new Error(`El servidor terminó con código ${code}`));});
    server.stdout.once('data',()=>{clearTimeout(timeout);resolve();});
  });
  await mkdir(new URL('../docs/evidence/',import.meta.url),{recursive:true});
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.locator('#benchmark-table tbody tr').last().waitFor();
  await page.waitForFunction(()=>document.querySelector('#browser-summary')?.textContent.includes('pruebas de navegador aprobadas'));
  if(await page.locator('#acceptance-table a').count()!==5) throw new Error('Faltan enlaces a capturas verificadas');
  await page.screenshot({path:fileURLToPath(new URL('../docs/desktop.png',import.meta.url)),fullPage:true});
  await page.locator('#evidencias').screenshot({path:fileURLToPath(new URL('../docs/evidence/overview-desktop.png',import.meta.url))});
  await page.setViewportSize({width:390,height:844});
  if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)) throw new Error('Desbordamiento horizontal del documento');
  await page.screenshot({path:fileURLToPath(new URL('../docs/mobile.png',import.meta.url)),fullPage:true});
  await page.locator('#evidencias').screenshot({path:fileURLToPath(new URL('../docs/evidence/overview-mobile.png',import.meta.url))});
  console.log('Capturas finales de escritorio, móvil y sección Evidencias regeneradas. Cinco enlaces CP verificados.');
} finally {
  await browser?.close();server.kill();
}
