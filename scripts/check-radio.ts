/**
 * Prova da Rádio Dalet (cinco faixas, 23 dez 2026).
 * Confere registro único, página no padrão Genealogias,
 * grade pelo relógio, crédito CC BY visível, áudio presente
 * e entrada única no menu Ouvir.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry.ts';

let falhas = 0;
function check(nome: string, condicao: boolean) {
  if (!condicao) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

const modulo = DALET_MODULES.filter((m) => m.id === 'radio-dalet');
check('rádio registrada uma única vez', modulo.length === 1);
check('rádio só no Modo Estudo nesta etapa', JSON.stringify(modulo[0]?.modos) === '["estudo"]');

const pagina = readFileSync('src/dalet/modules/RadioDaletModule.tsx', 'utf8');
check('página no padrão Genealogias (SumarioRevista)', pagina.includes('SumarioRevista'));
check('manchete DALET | RÁDIO', pagina.includes('DALET | RÁDIO'));
check('cinco faixas na grade', pagina.includes('O Come All Ye Faithful') && pagina.includes('Amazing Grace') && pagina.includes('Ride On, Shining Glory') && pagina.includes('Emotional Piano'));
check('crédito Sascha Ende CC BY visível', pagina.includes('Sascha Ende') && pagina.includes('ende.app'));
check('crédito USAF domínio público visível', pagina.includes('United States Air Force Band') && pagina.includes('domínio público') && pagina.includes('Wikimedia Commons'));
check('crédito Scott Buckley CC BY visível',
  pagina.includes('Scott Buckley') && pagina.includes('CC-BY 4.0') &&
  pagina.includes('creativecommons.org/licenses/by/4.0'));
check('player modular com anterior e próxima', pagina.includes('PlayerDalet') && pagina.includes('ListaFaixas'));
check('tocando agora e a seguir', pagina.includes('Tocando agora') && pagina.includes('A seguir'));
check('sem explicação de bastidores do relógio', !pagina.includes('ponto do relógio'));
check('sem bastidores na tela',
  !/piloto|em breve|em preparação|próximas faixas/i.test(
    pagina.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
  ));

for (const audio of ['public/radio/scott-buckley-o-come-all-ye-faithful.mp3', 'public/radio/amazing-grace-usaf-band.mp3', 'public/radio/sascha-ende-ride-on-shining-glory.mp3', 'public/radio/sascha-ende-amazing-grace.mp3', 'public/radio/sascha-ende-emotional-piano.mp3']) {
  check(`áudio presente: ${audio}`, existsSync(audio));
  check(`áudio leve: ${audio}`, existsSync(audio) && statSync(audio).size < 15 * 1024 * 1024);
}

const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('entrada única da rádio no menu', (menu.match(/nav-radio/g) ?? []).length === 1);
check('rádio na categoria Ouvir', menu.includes("id: 'cat-ouvir'") && menu.includes("targetModuleId: 'radio-dalet'"));

if (falhas > 0) {
  console.error(`check-radio: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-radio: Rádio Dalet com cinco faixas conferida.');
check('player compacto com tela cheia responsiva e volume salvo', !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-expandido-v1') && !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-tela-v1') && !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('modoTela') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-volume-v1') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('Volume do player') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('Hall 2') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('crossfade'));
check('tela cheia completa no celular/tablet e recuada no PC', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('fixed inset-0')&&t.includes('lg:left-[224px]')&&t.includes('lg:top-[168px]')&&t.includes('lg:p-6')&&t.includes('lg:max-w-[1440px]')&&t.includes('Tela cheia do player')&&t.includes('Escape');})());
check('banner Ouvir na inicial com escolha', (()=>{const t=readFileSync('src/dalet/modules/InicioModule.tsx','utf8');return t.includes('id="inicio-ouvir"')&&t.includes('Rádio, Pregação e Podcast')&&t.includes("onNavigateModule('radio-dalet')")&&t.includes("onNavigateModule('podcast-dalet')")&&t.includes("onNavigateModule('pregacao-dalet')");})());
check('fade cruzado 5s e aleatorio salvo', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('/5000')&&t.includes('duracao-5')&&t.includes('destinoProxima')&&t.includes('dalet-player-aleatorio-v1');})());

check('sumário visível, ícone de equalizador, sem botão de fade e player mais baixo', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('lg:top-[168px]')&&t.includes('Equalizador e efeitos')&&t.includes('efeitosAbertos')&&t.includes('const crossfade=true')&&!t.includes('Fade {')&&!t.includes('setCrossfade')&&t.includes('aspect-[21/9]')&&t.includes('Volume do player')&&t.includes('Surround');})());
check('predefinições do equalizador salvas e ajuste manual', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return ['Acústico','Clássico','Dance','Pop','Hip Hop','Flat','Jazz','Rock','Speaker'].every(nome=>t.includes(`nome:'${nome}'`))&&t.includes('dalet-player-eq-preset-v1')&&t.includes('aplicarPredefinicaoEq')&&t.includes("aplicarEq(novo,'Personalizado')")&&t.includes('aria-pressed={predefinicaoEq===preset.nome}');})());

check('rolagem própria no expandido e equalizador alcançável', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('overflow-y-auto overscroll-contain')&&t.includes('min-h-full w-full')&&t.includes('efeitosRef')&&t.includes('scrollIntoView');})());
