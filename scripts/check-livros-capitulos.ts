/**
 * Prova do Lote 1 de "Livros e capítulos" (22 dez 2026, arranjo
 * aprovado por Genildo): página editorial na aba Livros da Bíblia
 * existente — cabeçalho DALET | LIVROS com arte reaproveitada da
 * Biblioteca, breadcrumb, sumário interno para seções reais,
 * indicadores calculados (66 livros, 1.189 capítulos, 39 AT, 27
 * NT), busca sem acento/caixa, filtros e busca persistindo no
 * aparelho, estado vazio, grade por consulta de contêiner sem
 * rolagem horizontal e nenhum import do Workspace (Modo Simples
 * leve, mesma página nos dois modos). Folha de capítulos e Leitor
 * não são reformados aqui. Tela e celular são teste no aparelho
 * dele — build verde não é prova visual.
 *
 * Roda com `npx tsx scripts/check-livros-capitulos.ts`.
 */
import { existsSync, readFileSync } from 'node:fs';
import {
  BIBLIOTECA_BOOKS,
  BIBLIOTECA_CATEGORIES,
} from '../src/dalet/data/bibliotecaBiblicaData';
import {
  alternarCapituloLido,
  capituloEstaLido,
  capitulosDoLivro,
  CHAVE_CAPITULOS_LIDOS,
  CHAVE_FILTROS_LIVROS,
  continuarLendo,
  favoritosRecentes,
  destinoFerramentaDoLivro,
  destinoLeitorDoLivro,
  entradaFavoritoCapitulo,
  entradaFavoritoLivro,
  ferramentasDoCapitulo,
  FILTROS_LIVROS_PADRAO,
  filtrarLivros,
  idFavoritoCapitulo,
  idFavoritoLivro,
  indicadoresLivros,
  normalizarBusca,
  progressoDoLivro,
  progressoGeral,
  sanearCapitulosLidos,
  sanearFiltrosLivros,
  vizinhosDoLivro,
} from '../src/dalet/biblioteca/livrosBibliaPagina';
import { BOOK_INTRODUCTIONS } from '../src/dalet/data/bookIntroductions';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const view = ler('src/dalet/biblioteca/LivrosBibliaView.tsx');
const css = ler('src/dalet/biblioteca/livros-biblia.css');
const cartao = ler('src/dalet/ui/BookLibraryCard.tsx');
const modulo = ler('src/dalet/modules/BibliotecaBiblicaModule.tsx');
const buscaInput = ler('src/dalet/ui/DaletSearchInput.tsx');
const interno = ler('src/dalet/biblioteca/LivroInternoView.tsx');

/* --- indicadores reais, calculados dos dados --- */
const ind = indicadoresLivros();
check('66 livros calculados do catálogo', ind.livros === 66 && BIBLIOTECA_BOOKS.length === 66);
check('1.189 capítulos somados livro a livro', ind.capitulos === 1189);
check('39 do Antigo e 27 do Novo Testamento', ind.antigoTestamento === 39 && ind.novoTestamento === 27);
check('ordem canônica 1 a 66 sem buraco', BIBLIOTECA_BOOKS.every((livro, i) => livro.order === i + 1));
check('indicadores formatados em pt-BR na tela (1.189)', view.includes("toLocaleString('pt-BR')") && view.includes('indicadores.capitulos') && !view.includes('1189') && !view.includes('1.189'));

/* --- busca sem acento e sem caixa --- */
check('normalização tira acento e caixa', normalizarBusca('  GÊNESIS ') === 'genesis');
const porNome = filtrarLivros({ ...FILTROS_LIVROS_PADRAO, busca: 'genesis' });
check('"genesis" acha Gênesis', porNome.length === 1 && porNome[0].name === 'Gênesis');
const porAbrev = filtrarLivros({ ...FILTROS_LIVROS_PADRAO, busca: 'gn' });
check('abreviação "gn" acha Gênesis', porAbrev.some((livro) => livro.name === 'Gênesis'));
const porCategoria = filtrarLivros({ ...FILTROS_LIVROS_PADRAO, busca: 'poeticos' });
check('categoria sem acento acha os poéticos', porCategoria.length === 5 && porCategoria.every((livro) => livro.libraryCategoryId === 'poeticos'));
const caixaAlta = filtrarLivros({ ...FILTROS_LIVROS_PADRAO, busca: 'SALMOS' });
check('caixa alta acha Salmos', caixaAlta.length === 1 && caixaAlta[0].name === 'Salmos');

/* --- filtros e estado vazio --- */
check('filtro AT devolve 39 e NT devolve 27',
  filtrarLivros({ ...FILTROS_LIVROS_PADRAO, testamento: 'AT' }).length === 39 &&
  filtrarLivros({ ...FILTROS_LIVROS_PADRAO, testamento: 'NT' }).length === 27);
check('categoria Pentateuco devolve os 5 primeiros',
  filtrarLivros({ ...FILTROS_LIVROS_PADRAO, categoria: 'pentateuco' }).map((l) => l.name).join(',') ===
  'Gênesis,Êxodo,Levítico,Números,Deuteronômio');
check('busca sem resultado devolve lista vazia (estado vazio na tela)',
  filtrarLivros({ ...FILTROS_LIVROS_PADRAO, busca: 'xyzzy' }).length === 0 &&
  view.includes('Nenhum livro encontrado') && view.includes('Mostrar os ${numero(indicadores.livros)} livros'));
check('todas as categorias existentes têm livros', BIBLIOTECA_CATEGORIES.every((cat) =>
  filtrarLivros({ ...FILTROS_LIVROS_PADRAO, categoria: cat.id }).length > 0));

/* --- persistência no aparelho: busca e filtros --- */
check('chave própria versionada', CHAVE_FILTROS_LIVROS === 'dalet-livros-filtros-v1' && view.includes('usePersistedState<FiltrosLivros>'));
const restaurado = sanearFiltrosLivros({ busca: 'salmos', testamento: 'AT', categoria: 'poeticos' });
check('restaura busca, testamento e categoria salvos',
  restaurado?.busca === 'salmos' && restaurado.testamento === 'AT' && restaurado.categoria === 'poeticos');
check('categoria de outro testamento volta a todas',
  sanearFiltrosLivros({ busca: '', testamento: 'NT', categoria: 'pentateuco' })?.categoria === 'ALL');
check('valor salvo inválido não quebra a página',
  sanearFiltrosLivros('lixo') === undefined &&
  sanearFiltrosLivros({ busca: 42, testamento: 'XX', categoria: 'nada' })?.testamento === 'ALL');

/* --- cabeçalho, breadcrumb e sumário interno --- */
check('manchete DALET | LIVROS presente', view.includes('DALET') && view.includes('LIVROS') && view.includes('dalet-livros-manchete'));
check('breadcrumb Dalet / Biblioteca / Livros e capítulos',
  view.includes('aria-label="Caminho da página"') && view.includes('Livros e capítulos') && view.includes('aria-current="page"'));
check('arte reaproveitada da Biblioteca, sem imagem nova',
  view.includes('biblioteca-estante-larga-seis-livros-v5.webp') &&
  existsSync('src/assets/images/biblioteca-estante-larga-seis-livros-v5.webp') &&
  view.includes('alt=""') && view.includes('decoding="async"') && view.includes('onError'));
check('sumário interno discreto com seções reais e ativa identificável',
  view.includes('<SumarioInterno') && view.includes('Visão geral') &&
  view.includes('irParaSecao') && view.includes('scrollIntoView') &&
  view.includes('prefers-reduced-motion'));
check('sumário não repete as abas da Biblioteca (sem Minha leitura/Favoritos)',
  !view.includes('Minha leitura') && modulo.includes("rotulo: 'Livros da Bíblia'"));
check('sem manchete/faixa duplicada da casca na aba Livros',
  modulo.includes("aba === 'livros' || aba === 'comentarios' ? null") && !modulo.includes('imgRevistaLivros'));

/* --- busca com limpar e teclado --- */
check('busca com limpar e Esc (campo da casa)', buscaInput.includes('Limpar pesquisa') && buscaInput.includes("event.key === 'Escape'") && view.includes('<DaletSearchInput'));
check('contagem de exibidos anunciada (aria-live)', view.includes('aria-live="polite"') && view.includes('livros exibidos'));

/* --- cartões e clique de sempre --- */
check('cartão mostra ordem, abreviação, AT/NT, nome, categoria e capítulos',
  cartao.includes('book.order') && cartao.includes('book.abbr') && cartao.includes('book.testament') &&
  cartao.includes('book.name') && cartao.includes('book.libraryCategoryLabel') && cartao.includes('chaptersLabel'));
check('cartão é um só botão, sem controle interno disputando o toque',
  (cartao.match(/<button/g) ?? []).length === 1 && cartao.includes('aria-label={`Abrir capítulos de ${book.name}'));
check('seleção visual identificável no cartão', cartao.includes('aria-pressed={isSelected}') && view.includes('isSelected={focusedBook.id === book.id}'));
check('clique abre a página interna do livro, sem folha antiga duplicada',
  view.includes('<LivroInternoView') && view.includes('handleOpenBookSelector') &&
  !view.includes('BookChapterModal') && !existsSync('src/dalet/components/BookChapterModal.tsx') &&
  !existsSync('src/dalet/interfaces/biblicalLibraryBridge.ts'));

/* --- responsivo por contêiner, sem rolagem horizontal --- */
check('página é contêiner e a grade responde à largura dele',
  css.includes('container-type: inline-size') && css.includes('@container (min-width: 620px)') && css.includes('@container (min-width: 940px)'));
check('celular em duas colunas por construção (minmax(0, 1fr))',
  css.includes('.dalet-livros-grade') && css.includes('grid-template-columns: repeat(2, minmax(0, 1fr))') && css.includes('min-width: 0'));
check('sumário rola só dentro da própria faixa (componente único)',
  ler('src/dalet/ui/sumario-interno.css').includes('.dalet-sumario-interno') &&
  ler('src/dalet/ui/sumario-interno.css').includes('overflow-x: auto') &&
  !css.includes('.dalet-livros-sumario'));
check('indicadores 2 × 2 no celular e quatro no largo',
  css.includes('.dalet-livros-indicadores') && css.includes('repeat(4, minmax(0, 1fr))'));

/* --- Modo Simples leve e sem bastidores --- */
check('nenhum import do Workspace nesta página',
  !/workspace|Workspace/.test(view) && !/workspace|Workspace/.test(ler('src/dalet/biblioteca/livrosBibliaPagina.ts')));
check('sem bastidores na tela (nada de lote/piloto)',
  !/lote|piloto/i.test(view.replace(/\/\*[\s\S]*?\*\//g, '')));
check('nenhum módulo ou menu novo: mesma aba de sempre',
  modulo.includes('<LivrosBibliaView {...props} />') &&
  view.includes("onNavigateModule(\n      'leitura-biblica'"));


/* --- Lote 2: página interna do livro + contrato tipado --- */
const genesis = BIBLIOTECA_BOOKS[0];
const apocalipse = BIBLIOTECA_BOOKS[BIBLIOTECA_BOOKS.length - 1];
check('vizinhos na ordem canônica, pontas sem vizinho inventado',
  vizinhosDoLivro(genesis).anterior === null &&
  vizinhosDoLivro(genesis).proximo?.name === 'Êxodo' &&
  vizinhosDoLivro(apocalipse).proximo === null &&
  vizinhosDoLivro(apocalipse).anterior?.name === 'Judas');
check('grade de capítulos real por livro (Gênesis 50, Salmos 150, Obadias 1)',
  capitulosDoLivro(genesis).length === 50 &&
  capitulosDoLivro(BIBLIOTECA_BOOKS.find((l) => l.name === 'Salmos')!).length === 150 &&
  capitulosDoLivro(BIBLIOTECA_BOOKS.find((l) => l.name === 'Obadias')!).join() === '1');
check('ficha honesta existe para os 66 livros',
  BIBLIOTECA_BOOKS.every((livro) => {
    const ficha = BOOK_INTRODUCTIONS[livro.id];
    return ficha && ficha.author.length > 0 && ficha.era.length > 0 &&
      ficha.theme.length > 0 && ficha.context.length > 0;
  }));
const destino = destinoLeitorDoLivro(genesis, 12, 'CVC');
check('contrato tipado carrega livro, capítulo e tradução preservada',
  destino.tipo === 'versiculo' && destino.bookId === 'gen' &&
  destino.chapter === 12 && destino.edition === 'CVC' && destino.verse === undefined);
const destinoVerso = destinoLeitorDoLivro(genesis, 1, 'ARC', 1);
check('contrato tipado carrega versículo quando houver',
  destinoVerso.tipo === 'versiculo' && destinoVerso.verse === 1 && destinoVerso.edition === 'ARC');
const destinoLimitado = destinoLeitorDoLivro(genesis, 999, 'ARC', 0);
check('capítulo fora do livro é limitado e versículo inválido some',
  destinoLimitado.tipo === 'versiculo' && destinoLimitado.chapter === 50 &&
  destinoLimitado.verse === undefined);
check('página interna: breadcrumb, ficha, capítulos e vizinhos',
  interno.includes('aria-label="Caminho da página"') &&
  interno.includes('livro.testamentLabel') && interno.includes('livro.libraryCategoryLabel') &&
  interno.includes('ficha.author') && interno.includes('ficha.era') &&
  interno.includes('capitulosDoLivro(livro)') && interno.includes('vizinhosDoLivro(livro)') &&
  interno.includes('Voltar aos livros'));
check('ficha sob demanda e falha declarada, sem disfarçar ausência',
  interno.includes("import('../data/bookIntroductions')") &&
  interno.includes('não carregou agora'));
check('abrir capítulo preserva a tradução salva do Leitor',
  view.includes('loadReaderPosition().translationId') &&
  view.includes('destinoLeitorDoLivro(book, chapter, traducao)'));
check('voltar ao catálogo não perde busca nem filtros',
  view.includes('onVoltar={() => setLivroAberto(null)}') &&
  view.includes('usePersistedState<FiltrosLivros>'));
check('grade de capítulos por contêiner, sem rolagem horizontal',
  css.includes('.dalet-livro-capitulos') &&
  css.includes('grid-template-columns: repeat(5, minmax(0, 1fr))'));
const internoSemComentarios = interno.replace(/\/\*[\s\S]*?\*\//g, '');
check('página interna sem Workspace e sem bastidores',
  !/workspace/i.test(internoSemComentarios) &&
  !/lote|piloto/i.test(internoSemComentarios));

/* --- Lote 3: continuar lendo e tradução visível --- */
check('sem histórico, continuar lendo é vazio declarado (nada inventado)',
  continuarLendo([]) === null && view.includes('Você ainda não leu neste aparelho'));
const ultima = continuarLendo([{ bookId: 'gen', chapter: 12, verse: 1, translationId: 'CVC' }]);
check('última referência real com livro, capítulo, versículo e tradução',
  ultima?.rotulo === 'Gênesis 12:1' && ultima.traducao === 'CVC' && ultima.capitulo === 12);
check('histórico de livro desconhecido não vira referência',
  continuarLendo([{ bookId: 'xxx', chapter: 1, verse: null, translationId: 'ARC' }]) === null);
const favs = favoritosRecentes([
  { bookId: 'sal', chapter: 23, verse: 1, translationId: 'ARC', reference: 'Salmos 23:1', createdAt: '2026-12-20T00:00:00Z' },
  { bookId: 'joa', chapter: 1, verse: 1, translationId: 'ARC', reference: 'João 1:1', createdAt: '2026-12-22T00:00:00Z' },
]);
check('favoritos recentes reais, mais novos primeiro, no máximo 3',
  favs.length === 2 && favs[0].rotulo === 'João 1:1' && favoritosRecentes([]).length === 0);
check('tradução visível e trocável, gravada na posição do Leitor',
  view.includes('Tradução da leitura') && view.includes('trocarTraducao') &&
  view.includes('persistReaderPosition({ ...loadReaderPosition(), translationId: nova })') &&
  view.includes("aria-pressed={traducao === opcao}"));
check('continuar e favoritos abrem na tradução escolhida, com versículo',
  view.includes('destinoLeitorDoLivro(ref.livro, ref.capitulo, traducao, ref.versiculo)'));
check('sem duplicar Minha leitura/Histórico completos nesta página',
  !view.includes('Minha leitura') && view.includes('Continuar lendo'));

/* --- Lote 4: ferramentas do Modo Estudo --- */
const registro = ler('src/dalet/workspace/workspaceRegistro.ts');
const idsRegistro = new Set(
  [...registro.matchAll(/id: '([^']+)'/g)].map((m) => m[1]),
);
const ferramentasGen = ferramentasDoCapitulo(genesis);
const joao = BIBLIOTECA_BOOKS.find((l) => l.name === 'João')!;
check('ferramentas do capítulo são só ids reais do registro',
  ferramentasGen.length >= 14 &&
  ferramentasGen.every((f) => idsRegistro.has(f.id)) &&
  new Set(ferramentasGen.map((f) => f.id)).size === ferramentasGen.length);
check('léxico acompanha o testamento (hebraico AT, grego NT)',
  ferramentasGen.some((f) => f.id === 'catalogo:lexico-hebraico') &&
  ferramentasDoCapitulo(joao).some((f) => f.id === 'catalogo:lexico-grego'));
check('cobertura parcial declarada (Resumo e Chave), ficha honesta',
  ferramentasGen.find((f) => f.id === 'ferramenta:resumo-livro')?.nota?.includes('parcial') === true &&
  ferramentasGen.find((f) => f.id === 'ferramenta:chave-exegetica')?.nota?.includes('parcial') === true &&
  ferramentasGen.find((f) => f.id === 'catalogo:ficha-palavra')?.nota?.includes('clicar numa palavra') === true);
const destinoFerr = destinoFerramentaDoLivro(genesis, 12, 'catalogo:interlinear', 'CVC');
check('destino da ferramenta carrega livro, capítulo e tradução',
  destinoFerr.tipo === 'ferramenta-estudo' && destinoFerr.bookId === 'gen' &&
  destinoFerr.chapter === 12 && destinoFerr.edition === 'CVC' &&
  destinoFerr.ferramentaId === 'catalogo:interlinear');
check('ferramentas só no Estudo; Simples mantém toque que abre o Leitor',
  interno.includes('modoEstudo && onAbrirFerramenta') &&
  interno.includes('setCapituloEstudo(capitulo)') &&
  interno.includes('onAbrirCapitulo(livro, capitulo)') &&
  view.includes("modoEstudo={modo === 'estudo'}"));
check('página de livros continua sem importar o ambiente de painéis',
  !/from '[^']*workspace/i.test(view) && !/from '[^']*workspace/i.test(interno));

/* --- Fechamento: capítulos lidos, progresso e favoritos --- */
const adaptadores = ler('src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts');
const favoritosFonte = ler('src/dalet/biblioteca/livrosFavoritos.ts');
const paginaFonte = ler('src/dalet/biblioteca/livrosBibliaPagina.ts');
check('chave própria do registro de capítulos lidos',
  CHAVE_CAPITULOS_LIDOS === 'dalet-livros-capitulos-lidos-v1' &&
  view.includes('usePersistedState<CapitulosLidos>') &&
  view.includes('CHAVE_CAPITULOS_LIDOS'));
const saneado = sanearCapitulosLidos({
  gen: [3, 1, 1, 0, 51, 2.5, '4'],
  xxx: [1],
  sal: [150, 151],
  exo: 'nada',
});
check('saneamento: só livro real, inteiro no intervalo, sem duplicar, ordenado',
  JSON.stringify(saneado) === JSON.stringify({ gen: [1, 3], sal: [150] }));
check('registro salvo inválido não quebra a página',
  sanearCapitulosLidos('lixo') === undefined &&
  sanearCapitulosLidos([1, 2]) === undefined &&
  JSON.stringify(sanearCapitulosLidos({})) === '{}');
const ligado = alternarCapituloLido({}, genesis, 12);
const desligado = alternarCapituloLido(ligado, genesis, 12);
check('alternar marca e desmarca o capítulo, sem mutar o registro anterior',
  capituloEstaLido(ligado, genesis, 12) &&
  !capituloEstaLido(desligado, genesis, 12) &&
  JSON.stringify(desligado) === '{}' &&
  capituloEstaLido({ gen: [12] }, genesis, 12));
check('capítulo fora do livro não entra no registro',
  JSON.stringify(alternarCapituloLido({}, genesis, 51)) === '{}' &&
  JSON.stringify(alternarCapituloLido({}, genesis, 0)) === '{}');
const metade = progressoDoLivro(
  { gen: Array.from({ length: 25 }, (_, i) => i + 1) },
  genesis,
);
check('progresso do livro real (25 de 50 = 50%) e zero honesto',
  metade.lidos === 25 && metade.total === 50 && metade.percentual === 50 &&
  progressoDoLivro({}, genesis).lidos === 0 &&
  progressoDoLivro({}, genesis).percentual === 0);
const geral = progressoGeral({
  gen: Array.from({ length: 50 }, (_, i) => i + 1),
  [apocalipse.id]: [1],
  xxx: [1, 2, 3],
});
check('progresso geral só do registro, sobre os capítulos do catálogo',
  geral.lidos === 51 && geral.total === 1189 && geral.percentual === 4 &&
  progressoGeral({}).lidos === 0 && progressoGeral({}).total === 1189);
check('ids determinísticos de favorito de livro e de capítulo',
  idFavoritoLivro('gen') === 'livros:favorito:livro:gen' &&
  idFavoritoCapitulo('gen', 12) === 'livros:favorito:capitulo:gen:12');
const favLivro = entradaFavoritoLivro(genesis);
const favCapitulo = entradaFavoritoCapitulo(genesis, 12);
check('entrada favorita do livro na base única, sem capítulo nem versículo',
  favLivro.id === 'livros:favorito:livro:gen' && favLivro.tipo === 'favorito' &&
  favLivro.origem === 'livros-capitulos' && favLivro.titulo === 'Gênesis' &&
  favLivro.referencia === 'Gênesis' && favLivro.bookId === 'gen' &&
  favLivro.chapter === null && favLivro.verse === null &&
  favLivro.extra.tipoFavorito === 'livro');
check('entrada favorita do capítulo com referência exata',
  favCapitulo.id === 'livros:favorito:capitulo:gen:12' &&
  favCapitulo.titulo === 'Gênesis 12' && favCapitulo.referencia === 'Gênesis 12' &&
  favCapitulo.chapter === 12 && favCapitulo.verse === null &&
  favCapitulo.extra.tipoFavorito === 'capitulo' &&
  entradaFavoritoCapitulo(genesis, 999).chapter === 50);
check('lógica pura não importa a base do Caderno; quem grava é o arquivo próprio',
  !paginaFonte.includes('cadernoBase') &&
  favoritosFonte.includes('carregarCaderno') &&
  favoritosFonte.includes('salvarCaderno') &&
  favoritosFonte.includes('criarEntrada') &&
  favoritosFonte.includes('atualizarEntrada') &&
  favoritosFonte.includes('gravarEntradaNaBase') &&
  favoritosFonte.includes('dalet_caderno_v1'));
check('desfavoritar vai para a lixeira e refavoritar tira dela',
  favoritosFonte.includes('excluidoEm: estavaFavoritado ? agora : null') &&
  favoritosFonte.includes('favoritosDeLivrosAtivos'));
check('destino nos Favoritos: capítulo válido abre o Leitor nele, livro sem capítulo abre o 1',
  adaptadores.includes('Favorito de livro ou capítulo') &&
  adaptadores.includes('capituloValido ? (entrada.chapter as number) : 1') &&
  adaptadores.includes('entrada.chapter === null') &&
  adaptadores.includes('LIVRO_POR_ID.get(entrada.bookId.trim())'));
check('destinos atuais preservados (versículo, leitura, ferramenta, nota)',
  adaptadores.includes('alvoVersiculo(entrada.bookId, entrada.chapter, entrada.verse)') &&
  adaptadores.includes('abrirItemBiblioteca(entrada.extra.itemBiblioteca)') &&
  adaptadores.includes("entrada.origem === 'dalet_commentary_favorites_v1'") &&
  adaptadores.includes('DALET_HOME_INSTRUMENTS.find') &&
  adaptadores.includes('abrirNota(entrada.id)'));
check('página do livro: favoritar no cabeçalho com estado acessível',
  interno.includes('aria-pressed={livroFavoritado}') &&
  interno.includes("livroFavoritado ? '★' : '☆'") &&
  interno.includes('Favoritar livro') &&
  interno.includes('favoritosDeLivrosAtivos()'));
check('página do livro: progresso real com barra acessível e zero honesto',
  interno.includes('role="progressbar"') &&
  interno.includes('aria-valuenow={progresso.lidos}') &&
  interno.includes('Nenhum capítulo marcado como lido ainda') &&
  interno.includes('capítulos lidos'));
check('grade marca capítulo lido sem mudar o toque de cada modo',
  interno.includes("lido ? ', lido' : ''") &&
  interno.includes('✓') &&
  interno.includes('setCapituloEstudo(capitulo)') &&
  interno.includes('onAbrirCapitulo(livro, capitulo)'));
check('controles do capítulo em foco nos dois modos, sem abrir o Leitor',
  interno.includes('id="livro-capitulo-foco"') &&
  interno.includes('value={capituloEstudo}') &&
  interno.includes('como não lido') &&
  interno.includes('como lido') &&
  interno.includes('Favoritar capítulo') &&
  interno.includes('aria-pressed={capituloFocoLido}') &&
  interno.includes('aria-pressed={capituloFavoritado}'));
check('visão geral: progresso geral real e progresso no cartão só quando há lidos',
  view.includes('progressoGeral(capitulosLidos)') &&
  view.includes('role="progressbar"') &&
  view.includes('Nenhum capítulo marcado como lido ainda') &&
  view.includes('progressoLivro.lidos > 0'));
check('fechamento sem importar o ambiente de painéis e sem bastidores',
  !/from '[^']*workspace/i.test(favoritosFonte) &&
  !/lote|piloto/i.test(interno.replace(/\/\*[\s\S]*?\*\//g, '')) &&
  !/lote|piloto/i.test(view.replace(/\/\*[\s\S]*?\*\//g, '')));

console.log(`\n${passed} provas de Livros e capítulos (Lotes 1–5) verdes.`);
