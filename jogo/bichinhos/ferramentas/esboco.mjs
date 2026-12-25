// Uso: node jogo/bichinhos/ferramentas/esboco.mjs [pasta] [--so=id]   desenha as 3 formas paradas de cada bichinho em png
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '../../..'), saida = process.argv[2] || '/tmp/bichinhos', so = process.argv[3]?.split('=')[1]?.split(',');
const { chromium } = createRequire((process.env.PLAYWRIGHT || '/home/claude/ferramentas') + '/')('playwright-core');
const srv = http.createServer((q, r) => { const f = path.join(raiz, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const pg = await nav.newPage(); pg.on('pageerror', (e) => console.log('ERRO', e.message)); pg.on('console', (m) => { if (!/GPU stall|404/.test(m.text())) console.log(m.text().slice(0, 400)); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/jogo/bichinhos/ferramentas/esboco.html`); await pg.waitForFunction('window.pronto', null, { timeout: 20000 });
  fs.mkdirSync(saida, { recursive: true }); const dados = fs.existsSync(saida + '/dados.json') ? JSON.parse(fs.readFileSync(saida + '/dados.json')) : {};
  for (const id of so || await pg.evaluate('IDS')) for (const f of [0, 1, 2]) { const { png, ...m } = await pg.evaluate(([i, q]) => window.retrato(i, q, 0.1), [id, f]); fs.writeFileSync(`${saida}/${id}-${f}.png`, Buffer.from(png, 'base64')); dados[`${id}-${f}`] = m; console.log(id, f, `${Math.round(m.w / 1.5)}x${Math.round(m.h / 1.5)}`); }
  fs.writeFileSync(saida + '/dados.json', JSON.stringify(dados));
} finally { await nav.close(); srv.close(); }
