// Uso: node jogo/bichinhos/ferramentas/gerar.mjs [--so=id,id]   gera ../folhas/
// Precisa de playwright-core e Chrome, como jogo/monstros/ferramentas/gerar.mjs.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '../../..'), saida = path.join(raiz, 'jogo/bichinhos/folhas'), so = process.argv[2]?.split('=')[1]?.split(',');
const { chromium } = createRequire((process.env.PLAYWRIGHT || '/home/claude/ferramentas') + '/')('playwright-core');
const srv = http.createServer((q, r) => { const f = path.join(raiz, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const pg = await nav.newPage(); pg.on('pageerror', (e) => console.log('ERRO', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/jogo/bichinhos/ferramentas/gerar.html`); await pg.waitForFunction('window.pronto', null, { timeout: 20000 });
  fs.mkdirSync(saida, { recursive: true }); const json = saida + '/folhas.json', dados = fs.existsSync(json) ? JSON.parse(fs.readFileSync(json)) : {};
  for (const id of so || await pg.evaluate('IDS')) for (const f of [0, 1, 2]) {
    const r = await pg.evaluate(([i, q]) => window.folha(i, q), [id, f]), buf = Buffer.from(r.webp, 'base64');
    fs.writeFileSync(`${saida}/${id}-${f}.webp`, buf); dados[`${id}-${f}`] = r.dados; fs.writeFileSync(json, JSON.stringify(dados));
    console.log(id, f, r.dados.celula.join('x'), (buf.length / 1024).toFixed(0) + ' KB');
  }
} finally { await nav.close(); srv.close(); }
