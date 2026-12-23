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
check('player com velocidade e busca', pagina.includes('playbackRate') && pagina.includes('type="range"'));
check('sem bastidores na tela',
  !/piloto|em breve|em preparação|próximos episódios/i.test(
    pagina.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
  ));

const audio = 'public/podcast/moody-bencao-pecados-perdoados.mp3';
check('áudio do episódio presente', existsSync(audio));
check('áudio leve para o celular (menos de 6 MB)',
  existsSync(audio) && statSync(audio).size < 6 * 1024 * 1024);
const capa = 'src/assets/images/podcast/capa-moody-bencao.webp';
check('capa do episódio presente e leve',
  existsSync(capa) && statSync(capa).size < 200 * 1024);
const audioMurray = 'public/podcast/murray-grande-amor-de-deus.mp3';
check('áudio do episódio Murray presente e leve',
  existsSync(audioMurray) && statSync(audioMurray).size < 6 * 1024 * 1024);
const capaMurray = 'src/assets/images/podcast/capa-murray-amor.webp';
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

// Referência na página inicial (23 dez 2026): vitrine só no
// Modo Estudo, capa e título reais, levando ao módulo.
const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');
check('referência do podcast na inicial', inicio.includes('id="inicio-podcast"'));
check('vitrine só no Modo Estudo', inicio.includes('{!simples && (') && inicio.includes('inicio-podcast'));
check('capa real do episódio na inicial', inicio.includes('capa-murray-amor.webp'));
check('título real do episódio na inicial', inicio.includes('O grande amor de Deus pelos homens'));
check('vitrine leva ao módulo do podcast', inicio.includes("onNavigateModule('podcast-dalet')"));
check('selo honesto na vitrine', inicio.includes('Narração por IA · Tradução por IA · não revisada'));
check('sumário da inicial aponta ao podcast', inicio.includes("{ rotulo: 'Podcast', alvo: 'inicio-podcast' }"));

const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('entrada única do podcast no menu',
  (menu.match(/nav-podcast/g) ?? []).length === 1);

if (falhas > 0) {
  console.error(`check-podcast: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-podcast: dois episódios conferidos.');
