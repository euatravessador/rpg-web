// Uso: node jogo/personagem/ferramentas/gerar.mjs [--so=id,id] [--densidade=1] [--saida=pasta]
// Precisa de playwright-core (PLAYWRIGHT=pasta com node_modules), Chrome (CHROME=caminho) e Python com Pillow (para o WebP).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '../../..');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const saida = path.resolve(arg.saida || path.join(raiz, 'jogo/personagem/corpo/folhas')), dens = +(arg.densidade || 1);
const { chromium } = createRequire((process.env.PLAYWRIGHT || '/home/claude/ferramentas') + '/')('playwright-core');
const tipos = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, path.normalize(decodeURIComponent(q.url.split('?')[0])));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await nav.newPage();
pg.on('console', (m) => { if (!/GPU stall|404/.test(m.text())) console.log(m.text().slice(0, 1500)); }); pg.on('pageerror', (e) => console.log('ERRO', e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/jogo/personagem/ferramentas/gerador.html`);
await pg.waitForFunction('window.ok');
fs.mkdirSync(saida, { recursive: true });
let total = 0;
for (const id of arg.so ? arg.so.split(',') : await pg.evaluate('IDS')) {
  const r = await pg.evaluate(([i, d]) => window.gerar(i, d), [id, dens]);
  const tmp = path.join(saida, id + '.png'), webp = path.join(saida, id + '.webp');
  fs.writeFileSync(tmp, Buffer.from(r.png, 'base64'));
  // 32 níveis por cor e 16 de transparência: não se nota no desenho e pesa menos da metade
  execFileSync('python3', ['-c', `import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA');n=lambda k:[round(round(x*k/255)*255/k) for x in range(256)]
im.point(n(31)*3+n(15)).save(sys.argv[2],lossless=True,quality=100,method=6)`, tmp, webp]);
  fs.unlinkSync(tmp); fs.writeFileSync(path.join(saida, id + '.json'), JSON.stringify(r.dados));
  const t = fs.statSync(webp).size + fs.statSync(path.join(saida, id + '.json')).size; total += t;
  console.log(id, (t / 1024).toFixed(0) + ' KB', JSON.stringify(r.medida), 'passo', r.dados.estados.andando.passo);
}
console.log('total', (total / 1048576).toFixed(2), 'MB');
await nav.close(); srv.close();
