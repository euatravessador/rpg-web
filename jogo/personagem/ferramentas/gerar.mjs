// Uso: node jogo/personagem/ferramentas/gerar.mjs [--so=id,id] [--saida=pasta] [--rapido]   (rapido: jogador sem os movimentos de ação, para olhar)
// Precisa de playwright-core (PLAYWRIGHT=pasta com node_modules), Chrome (CHROME=caminho) e Python com Pillow (para o WebP).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import os from 'node:os'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '../../..');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const saida = path.resolve(arg.saida || path.join(raiz, 'jogo/personagem/corpo/folhas'));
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
  const r = await pg.evaluate((i) => window.gerar(...i), [id, 'rapido' in arg]);
  const tmp = path.join(os.tmpdir(), `boneco-${process.pid}.png`), json = path.join(saida, id + '.json'), webps = []; let t = 0;
  for (const [nome, png] of Object.entries(r.folhas)) {
  const webp = path.join(saida, nome + '.webp'); webps.push(webp);
  fs.writeFileSync(tmp, Buffer.from(png, 'base64'));
  // a cor do contorno vaza um ponto para dentro do transparente, para a borda não escurecer nem clarear na tela
  execFileSync('python3', ['-c', `import sys, numpy as np
from PIL import Image
a=np.array(Image.open(sys.argv[1]).convert('RGBA')); c=a.copy(); ok=a[...,3]>0
for _ in range(2):
  novo=ok.copy()
  for d,e in ((0,1),(0,-1),(1,0),(-1,0)):
    v=np.roll(ok,e,d)&~novo; c[v,:3]=np.roll(c,e,d)[v,:3]; novo|=v
  ok=novo
Image.fromarray(c).save(sys.argv[2],lossless=True,exact=True,quality=100,method=6,format='WEBP')`, tmp, webp + '.tmp']);
  fs.unlinkSync(tmp);
  }
  // só troca o arquivo depois de pronto: quem estiver com o jogo aberto nunca pega folha pela metade
  // roupa de região usa os dados da figura de base: mesmo corpo, mesmas poses, mesmos encaixes
  if (!r.traje) fs.writeFileSync(json + '.tmp', JSON.stringify(r.dados));
  for (const f of [...webps, ...(r.traje ? [] : [json])]) { fs.renameSync(f + '.tmp', f); t += fs.statSync(f).size; }
  total += t;
  console.log(id, (t / 1024).toFixed(0) + ' KB', JSON.stringify(r.medida), 'passo', r.dados.estados.andando.passo);
}
console.log('total', (total / 1048576).toFixed(2), 'MB');
await nav.close(); srv.close();
