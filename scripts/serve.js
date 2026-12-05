// Servidor estático local para cargar el HTML, los módulos y el JSON por HTTP.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../',import.meta.url));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.pdf':'application/pdf'};
http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost'), relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    const target = path.resolve(root,relative);
    if (!target.startsWith(root) || relative.split('/').some(part => part.startsWith('.')) || relative.startsWith('node_modules/')) {res.writeHead(403);res.end();return;}
    const body = await readFile(target); res.writeHead(200,{'Content-Type':types[path.extname(target)] || 'application/octet-stream','Cache-Control':'no-store'});res.end(body);
  } catch {res.writeHead(404);res.end('No encontrado');}
}).listen(Number(process.env.PORT || 4173),'127.0.0.1',() => console.log('Maps PUCP: http://127.0.0.1:'+(process.env.PORT || 4173)));
