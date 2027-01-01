/**
 * Prova da Rádio Dalet (trinta e duas faixas, 1 jan 2027).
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
const motor = readFileSync('src/dalet/player/radioDalet.ts', 'utf8');
const mini = readFileSync('src/dalet/player/RadioMiniPlayer.tsx', 'utf8');
check('página no padrão Genealogias (SumarioRevista)', pagina.includes('SumarioRevista'));
check('manchete DALET | RÁDIO', pagina.includes('DALET | RÁDIO'));
check('trinta e duas faixas na grade', motor.includes('O Come All Ye Faithful') && motor.includes('Amazing Grace') && motor.includes('Ride On, Shining Glory') && motor.includes('Emotional Piano') && motor.includes('Hymnus - A Patre unigenite') && motor.includes('Hallelujah') && motor.includes('Flying Angels 2025') && motor.includes('Lift me up, sweet Jesus') && motor.includes('Angels We Have Heard (piano)') && motor.includes('Brandenburg Concerto No4-1 BWV1049') && motor.includes('Relent') && motor.includes('Windswept') && motor.includes('Evening Fall (Piano)') && motor.includes('Virtutes Instrumenti') && motor.includes('Childhood') && motor.includes('Wake Up') && motor.includes('I Wish') && motor.includes('A solis ortus cardine') && motor.includes('Peace') && motor.includes('Grace Abound') && motor.includes('Glory to the King') && motor.includes('I Worship Thee') && motor.includes('Dusty Streets') && motor.includes('Like The Deer (instrumental)') && motor.includes('Those Left Behind') && motor.includes('Hymn') && motor.includes('Jesus bleibet meine Freude') && motor.includes('Clarion') && motor.includes('Amberlight') && motor.includes('Light in Dark Places') && motor.includes('First Snow'));
check('crédito Sascha Ende CC BY visível', motor.includes('Sascha Ende') && motor.includes('ende.app'));
check('crédito USAF domínio público visível', motor.includes('United States Air Force Band') && motor.includes('domínio público') && motor.includes('Wikimedia Commons'));
check('crédito Scott Buckley CC BY visível',
  motor.includes('Scott Buckley') && motor.includes('CC-BY 4.0') &&
  pagina.includes('creativecommons.org/licenses/by/4.0'));
check('crédito Kevin MacLeod CC BY visível', motor.includes('Kevin MacLeod (incompetech.com)') && motor.includes('By Attribution 4.0'));
check('crédito exato da Relent CC BY 4.0 visível', motor.includes('Relent — Kevin MacLeod (incompetech.com), CC BY 4.0'));
check('crédito exato da Windswept CC BY 4.0 visível', motor.includes('Windswept — Kevin MacLeod (incompetech.com), CC BY 4.0'));
check('crédito exato da Evening Fall (Piano) CC BY 4.0 visível', motor.includes('Evening Fall (Piano)') && motor.includes('Kevin MacLeod (incompetech.com) - Licensed under Creative Commons: By Attribution 4.0'));
check('crédito exato da Virtutes Instrumenti CC BY 4.0 visível', motor.includes('Virtutes Instrumenti') && motor.includes('Kevin MacLeod (incompetech.com) - Licensed under Creative Commons: By Attribution 4.0'));
check('crédito exato da Childhood CC BY 4.0 visível', motor.includes("'Childhood', 'Wake Up', 'A solis ortus cardine', 'Peace', 'Like The Deer (instrumental)' e 'Those Left Behind' by Sascha Ende - released under CC-BY 4.0. ende.app"));
check('crédito exato da Wake Up CC BY 4.0 visível', motor.includes("'Wake Up', 'A solis ortus cardine', 'Peace', 'Like The Deer (instrumental)' e 'Those Left Behind' by Sascha Ende - released under CC-BY 4.0. ende.app"));
check('crédito exato da A solis ortus cardine CC BY 4.0 visível', motor.includes("'A solis ortus cardine', 'Peace', 'Like The Deer (instrumental)' e 'Those Left Behind' by Sascha Ende - released under CC-BY 4.0. ende.app"));
check('crédito exato da Peace CC BY 4.0 visível', motor.includes("'Peace', 'Like The Deer (instrumental)' e 'Those Left Behind' by Sascha Ende - released under CC-BY 4.0. ende.app"));
check('crédito exato da Those Left Behind CC BY 4.0 visível', motor.includes("'Those Left Behind' by Sascha Ende - released under CC-BY 4.0. ende.app"));
check('crédito exato da Hymn CC BY 4.0 visível', motor.includes("'Hymn' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au"));
check('crédito exato da Clarion CC BY 4.0 visível', motor.includes("'Clarion' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au"));
check('crédito exato da Amberlight CC BY 4.0 visível', motor.includes("'Amberlight' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au"));
check('crédito exato da Light in Dark Places CC BY 4.0 visível', motor.includes("'Light in Dark Places (Original)' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au"));
check('crédito exato da First Snow CC BY 4.0 visível', motor.includes("'First Snow' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au"));
check('crédito exato do Bach CC0 visível', motor.includes('Orchestra Gli Armonici, CC0 1.0, via Musopen/Wikimedia Commons'));
check('crédito exato da I Wish CC BY 4.0 visível', motor.includes("'I Wish' by Lee Wastler - released under CC-BY 4.0. Free Music Archive"));
check('rádio sem player grande nem adiantar/atrasar', !pagina.includes('PlayerDalet') && !pagina.includes('ListaFaixas') && pagina.includes('Ligar a rádio') && pagina.includes('Parar a rádio'));
check('tocando agora na página', pagina.includes('Tocando agora'));
check('sem explicação de bastidores do relógio', !pagina.includes('ponto do relógio'));
check('sem bastidores na tela',
  !/piloto|em breve|em preparação|próximas faixas/i.test(
    pagina.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
  ));

for (const audio of ['public/radio/scott-buckley-o-come-all-ye-faithful.mp3', 'public/radio/amazing-grace-usaf-band.mp3', 'public/radio/sascha-ende-ride-on-shining-glory.mp3', 'public/radio/sascha-ende-amazing-grace.mp3', 'public/radio/sascha-ende-emotional-piano.mp3', 'public/radio/sascha-ende-hymnus-a-patre-unigenite.mp3', 'public/radio/sascha-ende-hallelujah.mp3', 'public/radio/sascha-ende-flying-angels-2025.mp3', 'public/radio/sascha-ende-lift-me-up-sweet-jesus.mp3', 'public/radio/kevin-macleod-angels-we-have-heard-piano.mp3', 'public/radio/kevin-macleod-brandenburg-no4-1-bwv1049.mp3', 'public/radio/kevin-macleod-relent.mp3', 'public/radio/kevin-macleod-windswept.mp3', 'public/radio/kevin-macleod-evening-fall-piano.mp3', 'public/radio/kevin-macleod-virtutes-instrumenti.mp3', 'public/radio/sascha-ende-childhood.mp3', 'public/radio/sascha-ende-wake-up.mp3', 'public/radio/lee-wastler-i-wish.mp3', 'public/radio/sascha-ende-a-solis-ortus-cardine.mp3', 'public/radio/sascha-ende-peace.mp3', 'public/radio/lee-wastler-grace-abound.mp3', 'public/radio/lee-wastler-glory-to-the-king.mp3', 'public/radio/lee-wastler-i-worship-thee.mp3', 'public/radio/lee-wastler-dusty-streets.mp3', 'public/radio/sascha-ende-like-the-deer-instrumental.mp3', 'public/radio/sascha-ende-those-left-behind.mp3', 'public/radio/scott-buckley-hymn.mp3', 'public/radio/bach-jesus-bleibet-meine-freude.mp3', 'public/radio/scott-buckley-clarion.mp3', 'public/radio/scott-buckley-amberlight.mp3', 'public/radio/scott-buckley-light-in-dark-places.mp3', 'public/radio/scott-buckley-first-snow.mp3']) {
  check(`áudio presente: ${audio}`, existsSync(audio));
  check(`áudio leve: ${audio}`, existsSync(audio) && statSync(audio).size < 15 * 1024 * 1024);
}

const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('entrada única da rádio no menu', (menu.match(/nav-radio/g) ?? []).length === 1);
check('rádio na categoria Ouvir', menu.includes("id: 'cat-ouvir'") && menu.includes("targetModuleId: 'radio-dalet'"));

check('player compacto com tela cheia responsiva e volume salvo', !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-expandido-v1') && !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-tela-v1') && !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('modoTela') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-volume-v1') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('Volume do player') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('Hall 2') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('crossfade'));
check('tela cheia completa no celular/tablet e recuada no PC', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('fixed inset-0')&&t.includes('lg:left-[224px]')&&t.includes('lg:top-[168px]')&&t.includes('lg:p-6')&&t.includes('lg:max-w-[1440px]')&&t.includes('Tela cheia do player')&&t.includes('Escape');})());
check('banner Ouvir na inicial com escolha', (()=>{const t=readFileSync('src/dalet/modules/InicioModule.tsx','utf8');return t.includes('id="inicio-ouvir"')&&t.includes('Rádio, Pregação e Podcast')&&t.includes("ligarRadio()")&&t.includes("onNavigateModule('podcast-dalet')")&&t.includes("onNavigateModule('pregacao-dalet')");})());
check('fade cruzado 5s e aleatorio salvo', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('/5000')&&t.includes('duracao-5')&&t.includes('destinoProxima')&&t.includes('dalet-player-aleatorio-v1');})());

check('sumário visível, ícone de equalizador, sem botão de fade e player mais baixo', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('lg:top-[168px]')&&t.includes('Equalizador e efeitos')&&t.includes('efeitosAbertos')&&t.includes('const crossfade=true')&&!t.includes('Fade {')&&!t.includes('setCrossfade')&&t.includes('aspect-[21/9]')&&t.includes('Volume do player')&&t.includes('Surround');})());
check('predefinições do equalizador salvas e ajuste manual', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return ['Acústico','Clássico','Dance','Pop','Hip Hop','Flat','Jazz','Rock','Speaker'].every(nome=>t.includes(`nome:'${nome}'`))&&t.includes('dalet-player-eq-preset-v1')&&t.includes('aplicarPredefinicaoEq')&&t.includes("aplicarEq(novo,'Personalizado')")&&t.includes('aria-pressed={predefinicaoEq===preset.nome}');})());

check('rolagem própria no expandido e equalizador alcançável', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('overflow-y-auto overscroll-contain')&&t.includes('min-h-full w-full')&&t.includes('efeitosRef')&&t.includes('scrollIntoView');})());

check('miniplayer persistente no shell, antena, efeitos e parar', (()=>{const shell=readFileSync('src/dalet/components/DaletShell.tsx','utf8');return shell.includes('RadioMiniPlayer')&&mini.includes('dalet-antena')&&mini.includes('Equalizador e efeitos')&&mini.includes('Parar a rádio')&&mini.includes('bottom-20')&&!mini.includes('Anterior')&&!mini.includes('Próxima');})());
check('rádio liga já no ponto da grade e persiste', motor.includes('pontoDaGrade')&&motor.includes('ligarRadio')&&motor.includes('pararRadio')&&readFileSync('src/dalet/modules/InicioModule.tsx','utf8').includes('ligarRadio()'));
check('sem conflito: outros áudios não tocam com a rádio ligada', ['src/dalet/player/PlayerDalet.tsx','src/dalet/player/FundoMusical.tsx','src/dalet/services/readerMusicService.ts','src/dalet/services/historiaMusicService.ts','src/dalet/modules/LeituraBiblicaModule.tsx','src/dalet/biblioteca/BibliotecaLeituraView.tsx','src/dalet/components/WordStudySheet.tsx'].every(f=>readFileSync(f,'utf8').includes('radioLigada()'))&&motor.includes('EVENTO_RADIO_LIGOU')&&motor.includes('speechSynthesis'));

check('rádio sem cortes: pré-carga, fade só com a entrante soando, vigia e retomada', (()=>{const m=motor;return m.includes('PRECARGA_SEGUNDOS = 12')&&m.includes('prepararProxima')&&m.includes('entranteSoando')&&m.includes('setInterval(vigiar, 1000)')&&m.includes('visibilitychange')&&m.includes('pointerdown')&&m.includes('aoErroAtual')&&m.includes('aoErroEntrante')&&m.includes('elemento === atual');})());
check('rádio sem cortes: Media Session sem adiantar/atrasar e posição antes de tocar', motor.includes('mediaSession')&&motor.includes("'Rádio Dalet'")&&motor.includes("setActionHandler(acao, null)")&&motor.indexOf('atual.currentTime = ponto.posicao') < motor.indexOf('void atual.play()', motor.indexOf('atual.currentTime = ponto.posicao')));
check('motor da rádio fora das páginas: singleton no shell', motor.includes('let atual: HTMLAudioElement | null')&&readFileSync('src/dalet/components/DaletShell.tsx','utf8').includes('<RadioMiniPlayer'));

check('botões flutuantes sobem acima do miniplayer com a rádio ligada', (()=>{const hook=readFileSync('src/dalet/player/useRadioLigada.ts','utf8');const nav=readFileSync('src/dalet/components/NavegacaoEditorialRevista.tsx','utf8');const leitura=readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx','utf8');const rail=readFileSync('src/dalet/components/reader/ReaderToolsRail.tsx','utf8');return hook.includes('bottom-[10.25rem] lg:bottom-[6.5rem]')&&(nav.match(/classeAcimaDaRadio\(radioLigada\)/g)??[]).length===2&&leitura.includes('classeAcimaDaRadio(radioTocando)')&&rail.includes("radioLigada ? 'bottom-[6.5rem]' : 'bottom-6'");})());

// Ambientes e reforço de volume (27 dez 2026, pedido de Genildo).
const ambientes = readFileSync('src/dalet/player/ambientes.ts', 'utf8');
check('ambientes do equalizador', ['Concerto', 'Ao vivo', 'Sala de estar', 'Hangar', 'Auditório'].every((n) => ambientes.includes(n)) && ambientes.includes('REFORCOS_DB') && ambientes.includes('criarLimitador'));
check('miniplayer com ambiente e reforço', mini.includes('Ambiente') && mini.includes('Reforço de volume'));

if (falhas > 0) {
  console.error(`check-radio: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-radio: Rádio Dalet com trinta e duas faixas conferida.');
