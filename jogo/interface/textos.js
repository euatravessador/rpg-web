// O que cada skill faz, em uma linha, tirado dos números das regras: se o número mudar, o texto muda junto.
const cem = (v) => `${Math.round(v * 100)}%`;
const ONDE = { um: '', frente: ' em quem está à frente', volta: ' em volta de você', area: ' em área', linha: ' em todos na linha', salta: ' saltando em até 3' };
const EFEITO = {
  atordoa: (e) => `atordoa por ${e.dura} s`, lentidao: (e) => `lentidão por ${e.dura} s`, preso: (e) => `prende por ${e.dura} s`, derruba: (e) => `derruba por ${e.dura} s`,
  veneno: (e) => `veneno por ${e.dura} s`, abre: (e) => `defesa dele -${cem(e.valor)} por ${e.dura} s`, marca: (e) => `Alvo recebe +${cem(e.valor)} de dano por ${e.dura} s`,
  forca: (e) => `Ataque +${cem(e.valor)} por ${e.dura} s`, redoma: (e) => `Segura ${cem(e.valor)} da sua vida por ${e.dura} s`, casca: (e) => `Dano recebido -${cem(e.valor)} por ${e.dura} s`,
  invisivel: (e) => `Invisível por ${e.dura} s`, muralha: (e) => `Defesa ${e.valor === 1 ? 'em dobro' : `+${cem(e.valor)}`} por ${e.dura} s`, mira: (e) => `Crítico +${cem(e.valor)} por ${e.dura} s`,
  folhas: (e) => `Esquiva +${cem(e.valor)} por ${e.dura} s`, pressa: (e) => `Bate ${cem(e.valor)} mais rápido por ${e.dura} s`, passada: (e) => `anda ${cem(e.valor)} mais rápido`,
};
export function descrever(s) {
  const partes = [];
  if (s.dano) partes.push(`${s.golpes > 1 ? `${s.golpes} golpes de ` : ''}${cem(s.dano)} de dano${ONDE[s.alvo] ?? ''}`);
  if (s.cura) partes.push(`Cura ${cem(s.cura)} da sua vida`);
  for (const e of s.estados ?? []) partes.push(EFEITO[e.id]?.(e) ?? '');
  return partes.filter(Boolean).join(', ');
}
