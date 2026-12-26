// Uso: node jogo/monstros/ferramentas/gerar.mjs [--so=id,id]        gera ../folhas/
//      node jogo/monstros/ferramentas/gerar.mjs --prova=id [--png=arquivo] [--linhas=parado:0,ataque:1]
// Precisa do mesmo que jogo/personagem/ferramentas/gerar.mjs: playwright-core, Chrome e Python com Pillow.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '../../..'), saida = path.join(raiz, 'jogo/monstros/folhas');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const { chromium } = createRequire((process.env.PLAYWRIGHT || '/home/claude/ferramentas') + '/')('playwright-core');
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, path.normalize(decodeURIComponent(q.url.split('?')[0])));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const pg = await nav.newPage();
  pg.on('console', (m) => { if (!/GPU stall|404/.test(m.text())) console.log(m.text().slice(0, 800)); }); pg.on('pageerror', (e) => console.log('ERRO', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/jogo/monstros/ferramentas/gerador.html`); await pg.waitForFunction('window.ok', null, { timeout: 20000 });
  if (arg.prova) {
    const linhas = (arg.linhas || 'parado:0,andando:1,andando:2,ataque:1,cai:1,parado:3').split(',').map((l) => { const [e, d] = l.split(':'); return [e, +d]; });
    for (const id of arg.prova.split(',')) fs.writeFileSync((arg.png || '/tmp/prova') + `-${id}.png`, Buffer.from(await pg.evaluate(([i, l, c, h, f]) => window.prova(i, l, c, h, f), [id, linhas, +arg.cel || 200, +arg.chao || 40, arg.fundo]), 'base64'));
  } else {
    let total = 0; fs.mkdirSync(saida, { recursive: true });
    for (const id of arg.so ? arg.so.split(',') : await pg.evaluate('IDS')) {
      const r = await pg.evaluate((i) => window.gerar(i), id); let t = 0;
      for (const [nome, png] of Object.entries(r.folhas)) {
        const webp = path.join(saida, nome + '.webp');
        // a cor da borda vaza um ponto para o transparente, para o contorno não escurecer nem clarear na tela
        execFileSync('python3', ['-c', `import sys, io, os, numpy as np
from PIL import Image
c=np.array(Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGBA')); ok=c[...,3]>0
novo=ok.copy()
for d,e in ((0,1),(0,-1),(1,0),(-1,0)):
  v=np.roll(ok,e,d)&~novo; c[v,:3]=np.roll(c,e,d)[v,:3]; novo|=v
D=int(sys.argv[2])
if D: # junta cores quase iguais na mais usada: arquivo menor, mesmo aspecto
  k=novo; cs,inv,n=np.unique(c[k][:,:3],axis=0,return_inverse=True,return_counts=True); rep=[]; mp=np.zeros(len(cs),int)
  for i in np.argsort(-n):
    j=next((r for r in rep if np.abs(cs[i].astype(int)-cs[r]).max()<=D),None)
    if j is None: rep.append(i); j=i
    mp[i]=j
  x=c[k]; x[:,:3]=cs[mp[inv.ravel()]]; c[k]=x
Image.fromarray(c).save(sys.argv[1]+'.tmp',lossless=True,exact=True,quality=100,method=6,format='WEBP'); os.replace(sys.argv[1]+'.tmp',sys.argv[1])`, webp, String(r.junta)], { input: Buffer.from(png, 'base64') });
        t += fs.statSync(webp).size;
      }
      fs.writeFileSync(path.join(saida, id + '.json'), JSON.stringify(r.dados)); total += t;
      console.log(id, (t / 1024).toFixed(0) + ' KB', 'altura', r.dados.alturaPx, JSON.stringify(r.dados.tamanhos));
    }
    console.log('total', (total / 1048576).toFixed(2), 'MB');
  }
} finally { await nav.close(); srv.close(); }
