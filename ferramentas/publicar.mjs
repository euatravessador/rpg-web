// Gera a versão para publicar: node ferramentas/publicar.mjs <pasta de saída> [--admin]
// Sai o jogo e, em <saida>/admin/, o link do administrador (usa os mesmos arquivos). Com --admin, o próprio index.html é o do administrador.
// Junta o código em jogo.js e os arquivos pequenos em pacote.json, para o celular baixar poucas coisas.
// Precisa de esbuild; aponte com ESBUILD=/caminho/node_modules/esbuild/lib/main.js se não estiver instalado aqui.
import fs from 'node:fs'; import path from 'node:path';
const { build } = await import(process.env.ESBUILD ?? 'esbuild');
const J = path.resolve(import.meta.dirname, '../jogo'), args = process.argv.slice(2), soAdmin = args.includes('--admin'), S = path.resolve(args.find((a) => a !== '--admin') ?? 'publicado');
fs.rmSync(S, { recursive: true, force: true }); fs.mkdirSync(S, { recursive: true });
await build({ entryPoints: [J + '/nucleo/principal.js'], outfile: S + '/jogo.js', bundle: true, format: 'esm', target: 'safari16', minify: true, legalComments: 'none',
  alias: { three: J + '/vendor/three/three.module.js' },
  plugins: [{ name: 'addons', setup(b) { b.onResolve({ filter: /^three\/addons\// }, a => ({ path: J + '/vendor/three/addons/' + a.path.slice(13) })); } }] });
const pacote = [], folhasDeEstilo = ['nucleo/estilo.css', 'interface/interface.css', 'interface/telas.css', 'interface/aprimorador.css', 'interface/entrada/entrada.css'];
for (const [de, para] of [['personagem/corpo/folhas', 'folhas'], ['monstros/folhas', 'folhas'], ['bichinhos/folhas', 'folhas'], ['mapas/capital/modelos', 'modelos']]) {
  fs.mkdirSync(`${S}/${para}`, { recursive: true });
  for (const f of fs.readdirSync(`${J}/${de}`)) {
    if (fs.existsSync(`${S}/${para}/${f}`) || pacote.some((p) => p.nome === `${para}/${f}`)) throw new Error(`dois arquivos com o mesmo nome: ${para}/${f}`);
    if (/\.(webp|png)$/.test(f)) {
      const b = fs.readFileSync(`${J}/${de}/${f}`); // arquivo sendo regravado por uma ferramenta sai cortado
      if (f.endsWith('.webp') ? b.length < 12 || b.readUInt32LE(4) + 8 > b.length : b.subarray(-8, -4).toString('latin1') !== 'IEND') throw new Error(`imagem incompleta, rode de novo: ${de}/${f}`);
      fs.writeFileSync(`${S}/${para}/${f}`, b);
    }
    else if (/\.(json|gltf|bin)$/.test(f)) pacote.push({ nome: `${para}/${f}`, dados: fs.readFileSync(`${J}/${de}/${f}`).toString('base64') });
  }
}
fs.writeFileSync(S + '/pacote.json', '[\n' + pacote.map(p => JSON.stringify(p)).join(',\n') + '\n]\n');
fs.writeFileSync(S + '/estilo.css', folhasDeEstilo.map(f => fs.readFileSync(`${J}/${f}`, 'utf8')).join('\n'));
fs.writeFileSync(S + '/licencas.txt', 'Modelos: KayKit, de Kay Lousberg (CC0).\n\nthree.js\n\n' + fs.readFileSync(J + '/vendor/three/LICENSE', 'utf8')
  + '\n\npixelfx (efeitos dos poderes)\n\n' + ['LICENSE', 'NOTICE.md'].map(f => fs.readFileSync(`${J}/poderes/pixelfx/${f}`, 'utf8')).join('\n'));
const troca = (t, a, b) => { if (!t.includes(a)) throw new Error('não achei no index.html: ' + a); return t.replace(a, () => b); };
let h = fs.readFileSync(J + '/index.html', 'utf8');
h = troca(h, './nucleo/estilo.css', './estilo.css');
for (const f of folhasDeEstilo.slice(1)) h = troca(h, `<link rel="stylesheet" href="./${f}">\n`, ''); // já estão dentro do estilo.css
h = h.replace(/<script type="importmap">.*?<\/script>\n?/s, '');
h = troca(h, '<script type="module" src="./nucleo/principal.js"', `<script>
// Entrega os arquivos do pacote.json quando o jogo pede por eles.
(function () {
  var original = window.fetch.bind(window), pacote;
  window.fetch = function (pedido, opcoes) {
    var m = /(?:folhas|modelos)\\/[^/?#]+\\.(?:json|gltf|bin)$/.exec(String(pedido && pedido.url || pedido));
    if (!m) return original(pedido, opcoes);
    pacote = pacote || original('./pacote.json').then(function (r) { if (!r.ok) throw new Error('pacote ' + r.status); return r.json(); })
      .then(function (l) { var o = {}; l.forEach(function (p) { o[p.nome] = p.dados; }); return o; });
    return pacote.then(function (o) {
      if (!o[m[0]]) return new Response('', { status: 404 });
      var t = atob(o[m[0]]), b = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
      return new Response(b);
    });
  };
})();
</script>
<script type="module" src="./jogo.js"`);
const comoAdmin = (base) => troca(h, '<meta charset="utf-8">', `<meta charset="utf-8">\n${base}<script>window.__admin = true;</script>`);
fs.writeFileSync(S + '/index.html', soAdmin ? comoAdmin('') : h);
if (!soAdmin) { fs.mkdirSync(S + '/admin'); fs.writeFileSync(S + '/admin/index.html', comoAdmin('<base href="../">\n')); }
let total = 0; const lista = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = d + '/' + e.name; if (e.isDirectory()) return lista(p); const n = fs.statSync(p).size; total += n; console.log(path.relative(S, p), (n / 1024).toFixed(0) + ' KB'); });
lista(S); console.log('total', (total / 1048576).toFixed(1), 'MB');
