/**
 * Prova do podcast do Dalet (dois episódios, 23 dez 2026).
 * Confere registro único, página no padrão Genealogias,
 * selos honestos, áudio e capa presentes, progresso salvo
 * e referências bíblicas com destino exato.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry.ts';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks.ts';

let falhas = 0;
function check(nome: string, condicao: boolean) {
  if (!condicao) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

const modulo = DALET_MODULES.filter((m) => m.id === 'podcast-dalet');
check('podcast registrado uma única vez', modulo.length === 1);
check('podcast só no Modo Estudo nesta etapa', JSON.stringify(modulo[0]?.modos) === '["estudo"]');

const pagina = readFileSync('src/dalet/modules/PodcastDaletModule.tsx', 'utf8');
check('página no padrão Genealogias (SumarioRevista)', pagina.includes('SumarioRevista'));
check('manchete DALET | PODCAST', pagina.includes('DALET | PODCAST'));
check('selo de narração e tradução por IA não revisada',
  pagina.includes('Narração por IA') && pagina.includes('não revisada'));
check('progresso salvo no aparelho, um por episódio',
  pagina.includes('dalet-podcast-progresso-v1') &&
  pagina.includes('dalet-podcast-progresso-murray-amor-v1'));
const player = readFileSync('src/dalet/player/PlayerDalet.tsx', 'utf8');
check('player modular com velocidade, busca, anterior e próxima', pagina.includes('PlayerDalet') && player.includes('playbackRate') && player.includes('type="range"') && player.includes('Anterior') && player.includes('Próxima') && player.includes('Surround'));
check('sem bastidores na tela',
  !/piloto|em breve|em preparação|próximos episódios/i.test(
    pagina.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
  ));

const audio = 'public/podcast/moody-bencao-pecados-perdoados.mp3';
check('áudio do episódio presente', existsSync(audio));
check('áudio leve para o celular (menos de 6 MB)',
  existsSync(audio) && statSync(audio).size < 6 * 1024 * 1024);
const capa = 'src/assets/images/podcast/cartao-moody-perdao-v2.webp';
check('capa do episódio presente e leve',
  existsSync(capa) && statSync(capa).size < 200 * 1024);
const audioMurray = 'public/podcast/murray-grande-amor-de-deus.mp3';
check('áudio do episódio Murray presente e leve',
  existsSync(audioMurray) && statSync(audioMurray).size < 6 * 1024 * 1024);
const capaMurray = 'src/assets/images/podcast/cartao-murray-amor-v2.webp';
check('capa do episódio Murray presente e leve',
  existsSync(capaMurray) && statSync(capaMurray).size < 200 * 1024);
check('dois episódios na página',
  pagina.includes('O grande amor de Deus pelos homens') &&
  pagina.includes('A bênção dos pecados perdoados'));

// Referências da página resolvem para livro real, capítulo dentro do livro.
const refs = [...pagina.matchAll(/bookId: '([^']+)', chapter: (\d+), verse: (\d+)/g)];
check('quatorze referências bíblicas na página', refs.length === 14);
check('referências com destino exato válido', refs.every(([, bookId, chapter]) => {
  const livro = BIBLICAL_BOOKS.find((b) => b.id === bookId);
  return Boolean(livro) && Number(chapter) >= 1 && Number(chapter) <= livro!.chapters;
}));
check('links abrem o Leitor pelo destino exato', pagina.includes('abrirVersiculo(ref.bookId, ref.chapter, ref.verse)'));

// Entrada Ouvir na inicial (24 dez 2026): banner único com
// imagem própria e escolha Rádio/Pregação/Podcast, só no Modo
// Estudo. Os dois cartões de podcast abaixo saíram por
// duplicidade; episódios continuam dentro de Podcast.
const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');
check('banner Ouvir único na inicial', inicio.includes('id="inicio-ouvir"') && !inicio.includes('id="inicio-podcast"'));
check('sem cartões de podcast duplicados na inicial', !inicio.includes('cartao-murray-amor-v2.webp') && !inicio.includes('cartao-moody-perdao-v2.webp'));
check('imagem do banner Ouvir presente', existsSync('src/assets/images/inicio-ouvir-radio-pregacao-podcast-v1.webp'));
check('banner Ouvir usa a imagem nova', inicio.includes('inicio-ouvir-radio-pregacao-podcast-v1.webp'));
check('banner Ouvir só no Modo Estudo', inicio.includes('{!simples && (') && inicio.includes('inicio-ouvir'));
check('escolha leva a Rádio, Pregação e Podcast', inicio.includes('ligarRadio()') && inicio.includes("onNavigateModule('pregacao-dalet')") && inicio.includes("onNavigateModule('podcast-dalet')"));
check('Palavra de hoje com arte à direita e véu escuro', inicio.includes('inset-y-0 right-0') && inicio.includes('rgba(12,26,18,0.94)'));
check('sumário da inicial aponta ao Ouvir', inicio.includes("{ rotulo: 'Ouvir', alvo: 'inicio-ouvir' }"));

const fundo = readFileSync('src/dalet/player/FundoMusical.tsx', 'utf8');
const servicoMusica = readFileSync('src/dalet/services/readerMusicService.ts', 'utf8');
check('fundo musical único compartilhado, desligado por padrão, escolha salva',
  pagina.includes("import { FundoMusical }") && fundo.includes('dalet-podcast-fundo-musical-v1') && fundo.includes('ligado: false'));
check('fundo musical CC BY 4.0 com crédito por autor',
  fundo.includes('READER_MUSIC_TRACKS') && fundo.includes('readerMusicCredit') && fundo.includes('CC BY 4.0') && servicoMusica.includes("credit: 'Sascha Ende (ende.app)'"));
check('Piano emocional no fundo/leitura, fora da Rádio',
  servicoMusica.includes("title: 'Podcast Music Vol. 7 [Emotional Piano]'") && existsSync('public/musicas/piano-emocional.mp3') && statSync('public/musicas/piano-emocional.mp3').size < 3 * 1024 * 1024 && !readFileSync('src/dalet/player/radioDalet.ts','utf8').includes('Podcast Music Vol. 7'));
check('fundo musical baixo sob a voz, volume salvo e só com áudio tocando',
  fundo.includes('volume: 0.08') && fundo.includes('Volume do fundo') && fundo.includes('tocando'));

const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('entrada única do podcast no menu',
  (menu.match(/nav-podcast/g) ?? []).length === 1);

if (falhas > 0) {
  console.error(`check-podcast: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-podcast: dois episódios conferidos.');
check('player compacto com tela cheia responsiva e volume salvo', !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-expandido-v1') && !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-tela-v1') && !readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('modoTela') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('dalet-player-volume-v1') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('Volume do player') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('Hall 2') && readFileSync('src/dalet/player/PlayerDalet.tsx','utf8').includes('crossfade'));
check('tela cheia completa no celular/tablet e recuada no PC', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('fixed inset-0')&&t.includes('lg:left-[224px]')&&t.includes('lg:top-[168px]')&&t.includes('lg:p-6')&&t.includes('lg:max-w-[1440px]')&&t.includes('Tela cheia do player')&&t.includes('Escape');})());
check('banner Ouvir na inicial com escolha', (()=>{const t=readFileSync('src/dalet/modules/InicioModule.tsx','utf8');return t.includes('id="inicio-ouvir"')&&t.includes('Rádio, Pregação e Podcast')&&t.includes("ligarRadio()")&&t.includes("onNavigateModule('podcast-dalet')")&&t.includes("onNavigateModule('pregacao-dalet')");})());
check('fade cruzado 5s e aleatorio salvo', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('/5000')&&t.includes('duracao-5')&&t.includes('destinoProxima')&&t.includes('dalet-player-aleatorio-v1');})());

check('sumário visível, ícone de equalizador, sem botão de fade e player mais baixo', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('lg:top-[168px]')&&t.includes('Equalizador e efeitos')&&t.includes('efeitosAbertos')&&t.includes('const crossfade=true')&&!t.includes('Fade {')&&!t.includes('setCrossfade')&&t.includes('aspect-[21/9]')&&t.includes('Volume do player')&&t.includes('Surround');})());
check('predefinições do equalizador salvas e ajuste manual', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return ['Acústico','Clássico','Dance','Pop','Hip Hop','Flat','Jazz','Rock','Speaker'].every(nome=>t.includes(`nome:'${nome}'`))&&t.includes('dalet-player-eq-preset-v1')&&t.includes('aplicarPredefinicaoEq')&&t.includes("aplicarEq(novo,'Personalizado')")&&t.includes('aria-pressed={predefinicaoEq===preset.nome}');})());

check('rolagem própria no expandido e equalizador alcançável', (()=>{const t=readFileSync('src/dalet/player/PlayerDalet.tsx','utf8');return t.includes('overflow-y-auto overscroll-contain')&&t.includes('min-h-full w-full')&&t.includes('efeitosRef')&&t.includes('scrollIntoView');})());
