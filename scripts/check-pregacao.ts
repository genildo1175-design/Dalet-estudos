/**
 * Prova da Pregação do Dalet (24 dez 2026). Confere registro
 * único, página no padrão Genealogias, texto completo de
 * Edwards com selo honesto, áudio presente, progresso salvo,
 * entrada única no menu Ouvir e na escolha da inicial, e
 * referências bíblicas com destino exato.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry.ts';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks.ts';
import { EDWARDS_PECADORES_PARTES } from '../src/dalet/data/pregacao/edwardsPecadores.ts';
import { SPURGEON_LUZ_PARTES } from '../src/dalet/data/pregacao/spurgeonLuz.ts';

let falhas = 0;
function check(nome: string, condicao: boolean) {
  if (!condicao) {
    falhas += 1;
    console.error(`FALHA: ${nome}`);
  }
}

const modulo = DALET_MODULES.filter((m) => m.id === 'pregacao-dalet');
check('pregação registrada uma única vez', modulo.length === 1);
check('pregação só no Modo Estudo nesta etapa', JSON.stringify(modulo[0]?.modos) === '["estudo"]');

const pagina = readFileSync('src/dalet/modules/PregacaoDaletModule.tsx', 'utf8');
check('página no padrão Genealogias (SumarioRevista)', pagina.includes('SumarioRevista'));
check('manchete DALET | PREGAÇÃO', pagina.includes('DALET | PREGAÇÃO'));
check('selo de narração e tradução por IA não revisada',
  pagina.includes('Narração por IA') && pagina.includes('Tradução por IA') && pagina.includes('não revisada'));
check('player modular da casa com velocidade', pagina.includes('PlayerDalet') && pagina.includes('velocidadeControlavel'));
check('fundo musical único compartilhado com o Podcast', pagina.includes("import { FundoMusical }") && pagina.includes('<FundoMusical tocando={tocando} />') && pagina.includes('aoTocar={setTocando}'));
check('progresso salvo no aparelho', pagina.includes('dalet-pregacao-progresso-edwards-v1') && pagina.includes('dalet-pregacao-progresso-spurgeon-luz-v1'));
check('sem bastidores na tela',
  !/piloto|em breve|em preparação|nenhuma pregação/i.test(
    pagina.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
  ));

// Texto completo: sete partes, do texto-base à nota final.
check('sete partes do texto', EDWARDS_PECADORES_PARTES.length === 7);
const paragrafos = EDWARDS_PECADORES_PARTES.flatMap((p) => p.paragrafos);
const palavras = paragrafos.join(' ').split(/\s+/).filter(Boolean).length;
check('texto completo com mais de 6.500 palavras', palavras > 6500);
check('começa no texto-base', paragrafos[0].includes('Neste versículo é ameaçada a vingança de Deus'));
check('observação presente', paragrafos.some((p) => p.includes('senão o mero prazer de Deus')));
check('aplicação presente', paragrafos.some((p) => p.includes('despertar as pessoas não convertidas')));
check('termina na nota final', paragrafos[paragrafos.length - 1].includes('Uma cidade na vizinhança'));

const audio = 'public/pregacao/edwards-pecadores-maos-deus-irado-v2.mp3';
check('áudio da pregação presente', existsSync(audio));
check('áudio leve para o celular (menos de 25 MB)',
  existsSync(audio) && statSync(audio).size < 25 * 1024 * 1024);

const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');
check('escolha da inicial leva à Pregação', inicio.includes("onNavigateModule('pregacao-dalet')"));
check('sem aviso de pregação vazia', !inicio.includes('Nenhuma pregação aqui ainda.'));

const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
check('entrada única da pregação no menu', (menu.match(/nav-pregacao/g) ?? []).length === 1);
check('pregação na categoria Ouvir', menu.includes("targetModuleId: 'pregacao-dalet'"));

// Spurgeon, Luz: sete partes, do texto-base à nota da porção lida.
check('sete partes do texto de Spurgeon', SPURGEON_LUZ_PARTES.length === 7);
const paragrafosSpurgeon = SPURGEON_LUZ_PARTES.flatMap((p) => p.paragrafos);
const palavrasSpurgeon = paragrafosSpurgeon.join(' ').split(/\s+/).filter(Boolean).length;
check('texto de Spurgeon com mais de 7.500 palavras', palavrasSpurgeon > 7500);
check('Spurgeon começa no texto-base', paragrafosSpurgeon[0].includes('No princípio, Deus criou os céus e a terra'));
check('Spurgeon: decreto divino presente', paragrafosSpurgeon.some((p) => p.includes('educação') && p.includes('criação')));
check('Spurgeon termina na nota da porção lida', paragrafosSpurgeon[paragrafosSpurgeon.length - 1].includes('Porção da Escritura lida antes do sermão'));
const audioSpurgeon = 'public/pregacao/spurgeon-luz-natural-espiritual-v2.mp3';
check('áudio de Spurgeon presente', existsSync(audioSpurgeon));
check('áudio de Spurgeon leve para o celular (menos de 25 MB)',
  existsSync(audioSpurgeon) && statSync(audioSpurgeon).size < 25 * 1024 * 1024);
check('áudios versionados em voz masculina', pagina.includes('edwards-pecadores-maos-deus-irado-v2.mp3') && pagina.includes('spurgeon-luz-natural-espiritual-v2.mp3') && pagina.includes('duracaoSegundos: 3166') && pagina.includes('duracaoSegundos: 3396'));
check('escolha entre as duas pregações na página', pagina.includes('Escolher a pregação') && pagina.includes('spurgeon-luz-natural-espiritual-v2.mp3'));
const adaptador = readFileSync('src/dalet/biblioteca/bibliotecaAdaptadores.ts', 'utf8');
check('Sermões de Spurgeon reaproveita o texto da Pregação', adaptador.includes("import('../data/pregacao/spurgeonLuz')"));

const refs = [...pagina.matchAll(/bookId: '([^']+)', chapter: (\d+), verse: (\d+)/g)];
check('trinta referências bíblicas na página', refs.length === 30);
check('referências com destino exato válido', refs.every(([, bookId, chapter]) => {
  const livro = BIBLICAL_BOOKS.find((b) => b.id === bookId);
  return Boolean(livro) && Number(chapter) >= 1 && Number(chapter) <= livro!.chapters;
}));
check('links abrem o Leitor pelo destino exato', pagina.includes('abrirVersiculo(ref.bookId, ref.chapter, ref.verse)'));

if (falhas > 0) {
  console.error(`check-pregacao: ${falhas} falha(s)`);
  process.exit(1);
}
console.log(`check-pregacao: pregações de Edwards (${palavras} palavras) e Spurgeon (${palavrasSpurgeon} palavras) conferidas.`);
