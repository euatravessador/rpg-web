// O que cada skill faz, em uma linha, tirado dos números das regras: se o número mudar, o texto muda junto.
const cem = (v) => `${Math.round(v * 100)}%`;
const seg = (v) => `${v.toLocaleString('pt-BR')} s`;
const ONDE = { um: '', frente: ' em quem está à frente', volta: ' em volta de você', area: ' em área', linha: ' em todos na linha', salta: ' saltando em até 3' };
const EFEITO = {
  atordoa: (e) => `atordoa por ${seg(e.dura)}`, lentidao: (e) => `lentidão por ${seg(e.dura)}`, preso: (e) => `prende por ${seg(e.dura)}`, derruba: (e) => `derruba por ${seg(e.dura)}`,
  veneno: (e) => `veneno por ${seg(e.dura)}`, abre: (e) => `defesa dele -${cem(e.valor)} por ${seg(e.dura)}`, marca: (e) => `Alvo recebe +${cem(e.valor)} de dano por ${seg(e.dura)}`,
  forca: (e) => `Ataque +${cem(e.valor)} por ${seg(e.dura)}`, redoma: (e) => `Segura ${cem(e.valor)} da sua vida por ${seg(e.dura)}`, casca: (e) => `Dano recebido -${cem(e.valor)} por ${seg(e.dura)}`,
  invisivel: (e) => `Invisível por ${seg(e.dura)}`, muralha: (e) => `Defesa ${e.valor === 1 ? 'em dobro' : `+${cem(e.valor)}`} por ${seg(e.dura)}`, mira: (e) => `Crítico +${cem(e.valor)} por ${seg(e.dura)}`,
  folhas: (e) => `Esquiva +${cem(e.valor)} por ${seg(e.dura)}`, pressa: (e) => `Bate ${cem(e.valor)} mais rápido por ${seg(e.dura)}`, passada: (e) => `anda ${cem(e.valor)} mais rápido`,
};
// s: de SKILLS (nível 10) ou de skillNoNivel(id, n).
export function descrever(s) {
  const partes = [];
  if (s.dano) partes.push(`${s.golpes > 1 ? `${s.golpes} golpes de ` : ''}${cem(s.dano)} de dano${ONDE[s.alvo] ?? ''}`);
  if (s.cura) partes.push(`Cura ${cem(s.cura)} da sua vida`);
  for (const e of s.estados ?? []) partes.push(EFEITO[e.id]?.(e) ?? '');
  return partes.filter(Boolean).join(', ');
}
