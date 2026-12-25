// Ícones desenhados aqui, em SVG de 48 x 48. Cada skill aponta para um pelo campo "icone".
const fundo = (claro, escuro) => `<circle cx="24" cy="24" r="24" fill="${escuro}"/><circle cx="24" cy="21.5" r="21.5" fill="${claro}" opacity=".55"/>`;
const svg = (dentro) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${dentro}</svg>`;

const SKILLS = {
  'giro-de-lamina': fundo('#a9c0cf', '#5d7b96') + `
    <path d="M8 29C9 15 25 8 37 15c-10-2-20 3-22 12 3 9 14 11 23 5-7 11-28 12-30-3z" fill="#eaf2f1"/>
    <path d="M15 27c3 9 14 11 23 5-7 11-28 12-30-3 1 2 4 1 7-2z" fill="#93aebf"/>
    <path d="m21 28 14-17 4-1-1 4-14 17z" fill="#fffaf0"/><path d="m22.500 29.500 15-16-1 3.500-12.500 14z" fill="#c4d3da"/>
    <path d="m18.500 26 7 6-1.500 1.700-7-6z" fill="#c9a765"/><path d="m18.500 30 2.500 2.200-3.500 4-2.500-2.200z" fill="#6d5142"/>`,
  'coroa-de-gelo': fundo('#c0dbe3', '#6c95ae') + `
    <ellipse cx="24" cy="34" rx="17" ry="5" fill="#dff0f1" opacity=".75"/>
    <path d="m24 6 5 11-3 17h-4l-3-17z" fill="#f7fcfa"/><path d="m24 6 5 11-3 17h-2z" fill="#a5ccdb"/>
    <path d="m13 14 5 8 1 13h-4l-5-12z" fill="#eef8f7"/><path d="m13 14 5 8 1 13h-2l-2-12z" fill="#8fbdd0"/>
    <path d="m35 14-5 8-1 13h4l5-12z" fill="#dceff1"/><path d="m35 14 3 9-5 12h-1l1-12z" fill="#86b3c9"/>
    <path d="m6 25 4 4 3 8-3-1zM42 25l-4 4-3 8 3-1z" fill="#d5ebee"/>`,
  'folego-novo': fundo('#f1d3ae', '#c08a6b') + `
    <path d="M24 37C10 34 7 26 8 21c6 0 12 4 16 16zM24 37c14-3 17-11 16-16-6 0-12 4-16 16z" fill="#f7e3c0"/>
    <path d="M24 37C13 30 13 20 17 14c5 3 8 11 7 23zM24 37c11-7 11-17 7-23-5 3-8 11-7 23z" fill="#fdf4e0"/>
    <path d="M24 38c-6-9-5-20 0-27 5 7 6 18 0 27z" fill="#e5a57c"/><path d="M24 38c-3-9-2-20 0-27 5 7 6 18 0 27z" fill="#cf8468"/>
    <path d="M22.700 20h2.600v3.200h3.200v2.600h-3.200V29h-2.600v-3.200h-3.200v-2.600h3.200z" fill="#fffaf0"/>`,
  'redoma-dourada': fundo('#ecd9a2', '#a98a52') + `
    <path d="M8 34a16 16 0 0 1 32 0z" fill="#fbf1cd" opacity=".85"/>
    <path d="M24 18a16 16 0 0 1 16 16H28c1-7-1-13-4-16z" fill="#d9b86c" opacity=".7"/>
    <path d="M8 34a16 16 0 0 1 32 0M24 18c-6 4-8 10-8 16M24 18c6 4 8 10 8 16M10.500 26c8-3 19-3 27 0" fill="none" stroke="#8c6c3b" stroke-width="1.600"/>
    <rect x="6" y="33" width="36" height="4.500" rx="2.200" fill="#8c6c3b"/><rect x="6" y="33" width="36" height="2" rx="1" fill="#e6cc88"/>
    <path d="m24 8 1.600 4.400L30 14l-4.400 1.600L24 20l-1.600-4.400L18 14l4.400-1.600z" fill="#fffaf0"/>`,
  'ciranda-de-folhas': fundo('#c5d6ae', '#6f8f68') + `
    <path d="M9 31c4 8 18 11 28 3M39 18C35 9 21 6 11 14" fill="none" stroke="#f3f6e2" stroke-width="2.400" stroke-linecap="round"/>
    <path d="M12 27C10 17 17 11 27 12c1 10-5 17-15 15z" fill="#5c8350"/><path d="M12 27c4-6 8-10 15-15 1 10-5 17-15 15z" fill="#86ab68"/>
    <path d="M37 22c1 9-5 15-14 14 0-9 5-15 14-14z" fill="#c08a4c"/><path d="M37 22c1 9-5 15-14 14 5-4 9-8 14-14z" fill="#dcb26d"/>
    <path d="M12 27 27 12M23 36l14-14" stroke="#f6f1d5" stroke-width="1" opacity=".8"/>`,
  'espinho-de-pedra': fundo('#d9c8ab', '#8d7866') + `
    <path d="m25 6 7 14 2 17H16l3-18z" fill="#efe4cb"/><path d="m25 6 7 14 2 17H24z" fill="#a08871"/><path d="m25 6 2 15-3 16 3 0 2-16z" fill="#c5af93"/>
    <path d="m11 20 6 9 1 9H9z" fill="#e2d3b7"/><path d="m11 20 6 9 1 9h-5z" fill="#93795f"/>
    <path d="m38 22-6 8-1 8h9z" fill="#d6c4a6"/><path d="m38 22 2 16h-5z" fill="#86705c"/>
    <path d="M5 38c4-3 8-1 11-2 5-2 11-1 15 0 4 0 8-1 12 2-7 5-31 5-38 0z" fill="#6b594b"/>`,
};
const TELA = {
  livro: '<path d="M6 11c7-3 13-2 18 2v26c-5-4-11-5-18-2zM42 11c-7-3-13-2-18 2v26c5-4 11-5 18-2z" fill="currentColor" opacity=".92"/><path d="m33 17 1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z" fill="#c9a765"/>',
  deitar: '<rect x="5" y="22" width="36" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3.500"/><path d="M12 15C16 8 25 5 33 9" fill="none" stroke="#c9a765" stroke-width="3.500" stroke-linecap="round"/><path d="m31 3 7 9-11 1z" fill="#c9a765"/>',
  voltar: '<path d="M20 10 8 22l12 12M9 22h20c7 0 11 4 11 13" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
  fechar: '<path d="m13 13 22 22M35 13 13 35" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  fala: '<path d="M6 10h36v23H23l-9 8v-8H6z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M15 21.500h.1M24 21.500h.1M33 21.500h.1" stroke="#c9a765" stroke-width="5" stroke-linecap="round"/>',
};
export const iconeSkill = (nome) => svg(SKILLS[nome] || fundo('#cfc8b8', '#8b8577'));
export const iconeTela = (nome) => svg(TELA[nome]);
