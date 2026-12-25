// node docs/esbocos/regioes/filma.mjs <deserto|lava|gelo> folha [cenas]  ->  /tmp/folha-<regiao>.png, 2 quadros por cena
// node docs/esbocos/regioes/filma.mjs <deserto|lava|gelo> video [cenas]  ->  /tmp/lugares-<regiao>.mp4; com cenas (ex.: 1,3) refaz só essas
import { chromium } from '/home/claude/ferramentas/node_modules/playwright-core/index.mjs';
import http from 'http'; import fs from 'fs'; import { spawnSync, spawn } from 'child_process';
const [reg, modo, quais] = process.argv.slice(2), R = new URL('../../../', import.meta.url).pathname, F = 24, P = `/tmp/esboco-${reg}`; fs.mkdirSync(P, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp', png: 'image/png' };
const s = http.createServer((q, r) => { const f = R + decodeURIComponent(q.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const i of quais ? quais.split(',').map(Number) : [0, 1, 2, 3, 4]) {
  const p = await b.newPage({ viewport: { width: 720, height: 900 } }); p.on('pageerror', (e) => console.log('ERRO', i, e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(i, m.text().slice(0, 500)));
  await p.goto(`http://localhost:${s.address().port}/docs/esbocos/regioes/index.html?regiao=${reg}&cena=${i}&filme=1`); await p.waitForFunction(() => window.ok, null, { timeout: 90000 });
  const bit = async (dt, v) => Buffer.from((await p.evaluate(([d, v]) => q(d, v), [dt, v])).split(',')[1], 'base64');
  if (modo === 'folha') { fs.writeFileSync(`${P}/q${i}a.jpg`, await bit(3, 0.03)); fs.writeFileSync(`${P}/q${i}b.jpg`, await bit(2, 0.97)); }
  else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', `${F}`, '-c:v', 'mjpeg', '-i', '-', '-pix_fmt', 'yuv420p', '-crf', '20', `${P}/c${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }); await bit(3, 0);
    for (let k = 0; k < 3 * F; k++) ff.stdin.write(await bit(1 / F, k / (3 * F - 1))); ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  }
  console.log(i, 'pronta', await p.evaluate(() => tri()), 'triângulos'); await p.close();
}
await b.close(); s.close();
if (modo === 'folha') spawnSync('ffmpeg', ['-v', 'error', '-y', ...[0, 1, 2, 3, 4].flatMap((i) => ['-i', `${P}/q${i}a.jpg`]), ...[0, 1, 2, 3, 4].flatMap((i) => ['-i', `${P}/q${i}b.jpg`]), '-filter_complex', `${Array.from({ length: 10 }, (_, i) => `[${i}]scale=432:600[s${i}]`).join(';')};${Array.from({ length: 10 }, (_, i) => `[s${i}]`).join('')}xstack=inputs=10:layout=${Array.from({ length: 10 }, (_, i) => `${(i % 5) * 432}_${i > 4 ? 600 : 0}`).join('|')}`, '-frames:v', '1', '-update', '1', `/tmp/folha-${reg}.png`], { stdio: 'inherit' });
else { fs.writeFileSync(`${P}/l.txt`, [0, 1, 2, 3, 4].map((i) => `file c${i}.mp4`).join('\n')); spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', `${P}/l.txt`, '-c', 'copy', '-movflags', '+faststart', `/tmp/lugares-${reg}.mp4`], { stdio: 'inherit' }); }
