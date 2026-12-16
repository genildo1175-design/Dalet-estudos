/**
 * Prova dos lotes 1–4 do Modo Simples: contrato de modo no core,
 * as duas caras de menu, barra inferior e destino, os recursos
 * do Leitor simples × estudo (lote 3) e a busca/destinos por modo
 * (lote 4).
 * Roda com `npm run modo` (incluído no `npm run check`), sem rede.
 *
 * Garante: todo módulo do registro declara modo válido, o Estudo
 * enxerga todos os módulos, o Simples enxerga só a relação do
 * desenho (nenhum avançado vaza), o padrão não rebaixa quem já usa,
 * a preferência salva/trocada é respeitada, o menu simples é curto
 * sem categoria vazia, a barra simples não tem Curso/Estudos,
 * destino só-estudo no simples vira convite, nunca tela quebrada,
 * e na busca só abre destino simples — o avançado separa para o
 * convite agrupado ao Estudo, sem sumir.
 */
import {
  MODO_APP_SINAIS_USO_ANTERIOR,
  MODO_APP_STORAGE_KEY,
  abaDescobrirVisivelNoModo,
  abasInferioresDoModo,
  acessoDestinoBusca,
  categoriasMenuDoModo,
  decisaoDestinoNoModo,
  decisaoResultadoBusca,
  grupoBuscaVisivelNoModo,
  lerModoApp,
  moduloVisivelNoModo,
  modulosDoModo,
  parseModoApp,
  recursosBuscaDoModo,
  recursosLeitorDoModo,
  resolverModoInicial,
  salvarModoApp,
  separarResultadosBuscaDoModo,
  type ModoAppStorage,
} from '../src/dalet/core/modoApp';
import {
  abrirComentario,
  abrirEstudoSalvo,
  abrirItemBiblioteca,
  abrirLeitura,
  abrirNota,
  abrirPorId,
  abrirQuiz,
  abrirStrong,
  abrirVersiculo,
} from '../src/dalet/core/destinos';
import { readFileSync } from 'node:fs';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry';
import { DALET_NAVIGATION_CATEGORIES } from '../src/dalet/core/navigationMenuData';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

function fakeStorage(inicial: Record<string, string> = {}): ModoAppStorage & {
  dados: Map<string, string>;
} {
  const dados = new Map(Object.entries(inicial));
  return {
    dados,
    getItem: (key) => dados.get(key) ?? null,
    setItem: (key, value) => {
      dados.set(key, value);
    },
  };
}

// --- Declaração no registro -------------------------------------------
check('registro tem 34 módulos', DALET_MODULES.length === 34);
check(
  'todo módulo declara modo válido e sem repetição',
  DALET_MODULES.every(
    (modulo) =>
      modulo.modos.length >= 1 &&
      modulo.modos.every((modo) => modo === 'simples' || modo === 'estudo') &&
      new Set(modulo.modos).size === modulo.modos.length,
  ),
);
check(
  'ids do registro sem repetição',
  new Set(DALET_MODULES.map((modulo) => modulo.id)).size ===
    DALET_MODULES.length,
);

const noEstudo = modulosDoModo(DALET_MODULES, 'estudo');
check(
  'Estudo enxerga todos os módulos (nada some do estudo)',
  noEstudo.length === DALET_MODULES.length,
);

const SIMPLES_ESPERADO = [
  'inicio',
  'descobrir',
  'leitura-biblica',
  'biblioteca-biblica',
  'assistente-investigacao',
  'notas-estudo',
];
const noSimples = modulosDoModo(DALET_MODULES, 'simples').map(
  (modulo) => modulo.id,
);
check(
  'Simples enxerga só a relação do desenho',
  JSON.stringify(noSimples) === JSON.stringify(SIMPLES_ESPERADO),
);
check(
  'nenhum avançado vaza no simples (Strong, interlinear, Atlas provisório)',
  ['dicionario-strong', 'biblia-interlinear', 'atlas-biblico'].every(
    (id) =>
      !moduloVisivelNoModo(
        DALET_MODULES.find((modulo) => modulo.id === id)!,
        'simples',
      ),
  ),
);
check(
  'módulo simples também aparece no estudo',
  SIMPLES_ESPERADO.every((id) =>
    moduloVisivelNoModo(
      DALET_MODULES.find((modulo) => modulo.id === id)!,
      'estudo',
    ),
  ),
);

// --- Padrão e preferência ---------------------------------------------
check('parse aceita simples/estudo', parseModoApp('simples') === 'simples' && parseModoApp('estudo') === 'estudo');
check('parse recusa valor inválido', parseModoApp('avancado') === null && parseModoApp(null) === null);
check(
  'aparelho novo começa no simples',
  resolverModoInicial(null, false) === 'simples',
);
check(
  'quem já usava não é rebaixado: começa no estudo',
  resolverModoInicial(null, true) === 'estudo',
);
check(
  'preferência salva manda sobre o padrão',
  resolverModoInicial('simples', true) === 'simples' &&
    resolverModoInicial('estudo', false) === 'estudo',
);
check(
  'preferência inválida cai no padrão, sem quebrar',
  resolverModoInicial('lixo', true) === 'estudo' &&
    resolverModoInicial('lixo', false) === 'simples',
);

const novo = fakeStorage();
check('ler em aparelho novo devolve simples', lerModoApp(novo) === 'simples');

for (const sinal of MODO_APP_SINAIS_USO_ANTERIOR) {
  const antigo = fakeStorage({ [sinal]: 'qualquer-coisa' });
  check(
    `uso anterior (${sinal}) mantém estudo`,
    lerModoApp(antigo) === 'estudo',
  );
}

const troca = fakeStorage({ 'dalet-home-theme': 'claro' });
salvarModoApp('simples', troca);
check(
  'troca salva na chave versionada e relê igual',
  troca.dados.get(MODO_APP_STORAGE_KEY) === 'simples' &&
    lerModoApp(troca) === 'simples',
);
salvarModoApp('estudo', troca);
check('trocar de volta também persiste', lerModoApp(troca) === 'estudo');

const quebrado: ModoAppStorage = {
  getItem: () => {
    throw new Error('armazenamento restrito');
  },
  setItem: () => {
    throw new Error('armazenamento restrito');
  },
};
check(
  'armazenamento restrito não quebra: simples em memória',
  lerModoApp(quebrado) === 'simples',
);
salvarModoApp('estudo', quebrado);
check('salvar com armazenamento restrito não lança', true);
check('sem armazenamento (servidor) devolve simples', lerModoApp(null) === 'simples');

// --- Lote 2: menu nas duas caras --------------------------------------
const menuEstudo = categoriasMenuDoModo(
  DALET_NAVIGATION_CATEGORIES,
  DALET_MODULES,
  'estudo',
);
const totalItens = DALET_NAVIGATION_CATEGORIES.reduce(
  (soma, categoria) => soma + categoria.items.length,
  0,
);
check(
  'menu do estudo é o completo de sempre (6 categorias, todos os itens)',
  menuEstudo.length === DALET_NAVIGATION_CATEGORIES.length &&
    menuEstudo.reduce((soma, categoria) => soma + categoria.items.length, 0) ===
      totalItens,
);

const menuSimples = categoriasMenuDoModo(
  DALET_NAVIGATION_CATEGORIES,
  DALET_MODULES,
  'simples',
);
check(
  'menu simples sem categoria vazia',
  menuSimples.every((categoria) => categoria.items.length > 0),
);
check(
  'menu simples sem Idiomas nem História (Atlas só no Estudo neste lote)',
  !menuSimples.some(
    (categoria) =>
      categoria.id === 'cat-idiomas' || categoria.id === 'cat-historia',
  ),
);
check(
  'todo item do menu simples aponta para módulo simples',
  menuSimples.every((categoria) =>
    categoria.items.every((item) =>
      SIMPLES_ESPERADO.includes(item.targetModuleId),
    ),
  ),
);
check(
  'menu simples mantém Leitor, Descobrir, Assistente, Biblioteca e Caderno',
  ['leitura-biblica', 'descobrir', 'assistente-investigacao', 'biblioteca-biblica', 'notas-estudo'].every(
    (id) =>
      menuSimples.some((categoria) =>
        categoria.items.some((item) => item.targetModuleId === id),
      ),
  ),
);
check(
  'menu simples é curto: menos da metade dos itens do estudo',
  menuSimples.reduce((soma, categoria) => soma + categoria.items.length, 0) <
    totalItens / 2,
);
// Duplicidade relatada por Genildo (16 dez 2026): “Livros e
// capítulos” aparecia em Bíblia e em Biblioteca, mesmo destino
// (biblioteca-biblica, destino livros). Fica uma vez só, em Bíblia,
// ao lado do Leitor; a aba “Livros da Bíblia” dentro da Biblioteca
// continua existindo, só o item repetido do menu saiu.
const itensLivrosCapitulos = DALET_NAVIGATION_CATEGORIES.flatMap((categoria) =>
  categoria.items
    .filter((item) => item.label === 'Livros e capítulos')
    .map((item) => ({ categoria: categoria.id, item })),
);
check(
  '“Livros e capítulos” aparece uma vez só no menu, em Bíblia',
  itensLivrosCapitulos.length === 1 &&
    itensLivrosCapitulos[0].categoria === 'cat-biblia' &&
    itensLivrosCapitulos[0].item.targetModuleId === 'biblioteca-biblica' &&
    itensLivrosCapitulos[0].item.targetDestino?.tipo === 'livros',
);
const chavesMenu = DALET_NAVIGATION_CATEGORIES.flatMap((categoria) =>
  categoria.items.map(
    (item) =>
      `${item.label}|${item.targetModuleId}|${JSON.stringify(item.targetDestino ?? null)}`,
  ),
);
check(
  'nenhum item do menu repete rótulo e destino',
  new Set(chavesMenu).size === chavesMenu.length,
);
check(
  '“Livros e capítulos” presente nos menus simples e estudo',
  [menuSimples, menuEstudo].every(
    (menu) =>
      menu
        .flatMap((categoria) => categoria.items)
        .filter((item) => item.label === 'Livros e capítulos').length === 1,
  ),
);
// Minha Biblioteca reorganizada (16 dez 2026): Favoritos e
// Histórico eram âncoras da inicial; Anotações, Caderno de estudos
// e Cadernos eram três entradas para o mesmo módulo sem destino.
// Fica uma entrada por função, cada uma com destino próprio.
const minhaBiblioteca = DALET_NAVIGATION_CATEGORIES.find(
  (categoria) => categoria.id === 'cat-minha-biblioteca',
)!;
check(
  'Minha Biblioteca: Favoritos, Anotações, Minha leitura e Histórico, uma vez cada',
  JSON.stringify(minhaBiblioteca.items.map((item) => item.label)) ===
    JSON.stringify(['Favoritos', 'Anotações', 'Minha leitura', 'Histórico']) &&
    JSON.stringify(minhaBiblioteca.items.map((item) => item.targetDestino?.tipo)) ===
      JSON.stringify(['favoritos', 'anotacoes', 'minha-leitura', 'historico']),
);
check(
  'nenhum destino do menu repete módulo e destino tipado',
  (() => {
    const chaves = DALET_NAVIGATION_CATEGORIES.flatMap((categoria) =>
      categoria.items.map(
        (item) => `${item.targetModuleId}|${JSON.stringify(item.targetDestino ?? null)}`,
      ),
    );
    // Módulos sem destino interno podem repetir (ex.: ferramentas do
    // mesmo módulo); o que não pode é repetir destino tipado igual.
    const comDestino = chaves.filter((chave) => !chave.endsWith('|null'));
    return new Set(comDestino).size === comDestino.length;
  })(),
);
check(
  'Minha Biblioteca presente igual nos menus simples e estudo',
  [menuSimples, menuEstudo].every((menu) => {
    const categoria = menu.find((c) => c.id === 'cat-minha-biblioteca');
    return categoria?.items.length === 4;
  }),
);
check(
  'item para módulo fora do registro some dos dois menus',
  categoriasMenuDoModo(
    [{ id: 'x', items: [{ targetModuleId: 'nao-existe' }] }],
    DALET_MODULES,
    'estudo',
  ).length === 0,
);

// --- Lote 2: barra inferior nas duas caras -----------------------------
check(
  'barra do estudo mantém as 6 abas atuais, na ordem',
  JSON.stringify(abasInferioresDoModo('estudo')) ===
    JSON.stringify(['inicio', 'biblia', 'curso', 'esbocos', 'estudos', 'eu']),
);
check(
  'barra simples: Início, Bíblia, Biblioteca, Anotações e Eu',
  JSON.stringify(abasInferioresDoModo('simples')) ===
    JSON.stringify(['inicio', 'biblia', 'biblioteca', 'esbocos', 'eu']),
);

// --- Lote 2: destino só-estudo no simples convida, não quebra ----------
const porId = (id: string) => DALET_MODULES.find((modulo) => modulo.id === id)!;
check(
  'Strong/interlinear/Atlas no simples viram convite ao Estudo',
  ['dicionario-strong', 'biblia-interlinear', 'atlas-biblico'].every(
    (id) => decisaoDestinoNoModo(porId(id), 'simples') === 'convidar-estudo',
  ),
);
check(
  'módulo simples abre nos dois modos; avançado abre no estudo',
  decisaoDestinoNoModo(porId('leitura-biblica'), 'simples') === 'abrir' &&
    decisaoDestinoNoModo(porId('leitura-biblica'), 'estudo') === 'abrir' &&
    decisaoDestinoNoModo(porId('dicionario-strong'), 'estudo') === 'abrir',
);

// --- Lote 3: Leitor simples × estudo ----------------------------------
const leitorSimples = recursosLeitorDoModo('simples');
const leitorEstudo = recursosLeitorDoModo('estudo');
check(
  'Leitor simples sem Workspace, interlinear, ficha completa nem concordância',
  !leitorSimples.workspace &&
    !leitorSimples.interlinear &&
    !leitorSimples.fichaCompleta &&
    !leitorSimples.concordanciaCompleta,
);
check(
  'Leitor simples sem cartões técnicos, ferramentas, exegese nem marcadores extras',
  !leitorSimples.cartoesTecnicos &&
    !leitorSimples.ferramentasAvancadas &&
    !leitorSimples.estudoExegese &&
    !leitorSimples.marcadoresConteudoExtra,
);
check(
  'Leitor simples tem significado simples da palavra',
  leitorSimples.significadoSimples,
);
check(
  'Leitor do estudo mantém tudo como hoje, sem significado simples',
  leitorEstudo.workspace &&
    leitorEstudo.interlinear &&
    leitorEstudo.fichaCompleta &&
    leitorEstudo.concordanciaCompleta &&
    leitorEstudo.cartoesTecnicos &&
    leitorEstudo.ferramentasAvancadas &&
    leitorEstudo.estudoExegese &&
    leitorEstudo.marcadoresConteudoExtra &&
    !leitorEstudo.significadoSimples,
);

// --- Lote 4: busca e destinos por modo ---------------------------------
const destinoBusca = (moduleId: string, destino?: { tipo: string }) => ({
  moduleId,
  destino,
});
check(
  'busca simples abre versículo, Biblioteca, nota, quiz e Assistente',
  [
    destinoBusca('leitura-biblica', abrirVersiculo('gen', 1, 1)),
    destinoBusca('biblioteca-biblica', abrirItemBiblioteca('personagens:abraao')),
    destinoBusca('biblioteca-biblica', abrirItemBiblioteca('povos:filisteus')),
    destinoBusca('biblioteca-biblica', abrirLeitura('classicos')),
    destinoBusca('notas-estudo', abrirNota('nota-1')),
    destinoBusca('inicio', abrirQuiz()),
    destinoBusca('assistente-investigacao', abrirEstudoSalvo('estudo-1')),
    destinoBusca('descobrir'),
  ].every(
    (destino) => acessoDestinoBusca(destino, DALET_MODULES) === 'simples',
  ),
);
check(
  'busca simples não abre Strong, comentário, Atlas nem ficha avançada',
  [
    destinoBusca('dicionario-strong', abrirStrong('H7225')),
    // Comentário mora no Leitor (simples), mas é ferramenta de estudo.
    destinoBusca('leitura-biblica', abrirComentario('henry', 'gen', 1, 1)),
    destinoBusca('atlas-biblico', abrirPorId('lugar', 'jerusalem')),
    destinoBusca('enciclopedia-personagens', abrirPorId('personagem', 'abraao')),
    destinoBusca('povos-civilizacoes', abrirPorId('povo', 'filisteus')),
    destinoBusca('cronologia-biblica', abrirPorId('evento', 'exodo')),
    destinoBusca('pesquisa-avancada'),
    destinoBusca('biblioteca-comentarios'),
  ].every(
    (destino) => acessoDestinoBusca(destino, DALET_MODULES) === 'estudo',
  ),
);
check(
  'código Strong no simples é convite ao Estudo, não significado simples',
  decisaoResultadoBusca(
    destinoBusca('dicionario-strong', abrirStrong('H7225')),
    DALET_MODULES,
    'simples',
  ) === 'convidar-estudo' &&
    decisaoResultadoBusca(
      destinoBusca('dicionario-strong', abrirStrong('H7225')),
      DALET_MODULES,
      'estudo',
    ) === 'abrir',
);
check(
  'módulo fora do registro nunca abre no simples: vira convite',
  acessoDestinoBusca(destinoBusca('nao-existe'), DALET_MODULES) ===
    'estudo' &&
    decisaoResultadoBusca(destinoBusca('nao-existe'), DALET_MODULES, 'simples') ===
      'convidar-estudo',
);

const resultadosBusca = [
  { id: 'versiculo', destino: destinoBusca('leitura-biblica', abrirVersiculo('gen', 1, 1)) },
  { id: 'strong', destino: destinoBusca('dicionario-strong', abrirStrong('H7225')) },
  { id: 'leitura', destino: destinoBusca('biblioteca-biblica', abrirItemBiblioteca('personagens:abraao')) },
  { id: 'atlas', destino: destinoBusca('atlas-biblico', abrirPorId('lugar', 'jerusalem')) },
  { id: 'nota', destino: destinoBusca('notas-estudo', abrirNota('nota-1')) },
];
const separadosSimples = separarResultadosBuscaDoModo(
  resultadosBusca,
  DALET_MODULES,
  'simples',
);
check(
  'busca simples separa abrir × convite, na ordem, sem esconder o avançado',
  JSON.stringify(separadosSimples.abrem.map((r) => r.id)) ===
    JSON.stringify(['versiculo', 'leitura', 'nota']) &&
    JSON.stringify(separadosSimples.conviteEstudo.map((r) => r.id)) ===
      JSON.stringify(['strong', 'atlas']),
);
const separadosEstudo = separarResultadosBuscaDoModo(
  resultadosBusca,
  DALET_MODULES,
  'estudo',
);
check(
  'busca do estudo abre tudo, como hoje, sem convite',
  separadosEstudo.abrem.length === resultadosBusca.length &&
    separadosEstudo.conviteEstudo.length === 0,
);
check(
  'toda ferramenta do registro classifica igual à declaração modos',
  DALET_MODULES.every(
    (modulo) =>
      acessoDestinoBusca(destinoBusca(modulo.id), DALET_MODULES) ===
      (modulo.modos.includes('simples') ? 'simples' : 'estudo'),
  ),
);

const GRUPOS_BUSCA = [
  'biblia',
  'original',
  'pessoas',
  'lugares',
  'biblioteca',
  'comentarios',
  'assuntos',
  'notas',
  'ferramentas',
];
check(
  'chips simples sem Original, Lugares nem Comentários; estudo com todos',
  GRUPOS_BUSCA.filter((grupo) => grupoBuscaVisivelNoModo(grupo, 'simples'))
    .join(',') === 'biblia,pessoas,biblioteca,assuntos,notas,ferramentas' &&
    GRUPOS_BUSCA.every((grupo) => grupoBuscaVisivelNoModo(grupo, 'estudo')),
);
check(
  'ver todos especializado só no Estudo; convite agrupado só no simples',
  !recursosBuscaDoModo('simples').verTodosEspecializado &&
    recursosBuscaDoModo('simples').conviteEstudo &&
    recursosBuscaDoModo('estudo').verTodosEspecializado &&
    !recursosBuscaDoModo('estudo').conviteEstudo,
);
check(
  'Descobrir simples sem aba Original; leitura fica nos dois modos',
  !abaDescobrirVisivelNoModo('original', 'simples') &&
    ['para-voce', 'esbocos', 'estudos'].every((aba) =>
      abaDescobrirVisivelNoModo(aba, 'simples'),
    ) &&
    ['para-voce', 'esbocos', 'original', 'estudos'].every((aba) =>
      abaDescobrirVisivelNoModo(aba, 'estudo'),
    ),
);

// Biblioteca sem duplicidade acima do banner (16 dez 2026): as
// prateleiras já são as lombadas clicáveis do banner hero; acima
// dele ficam só busca e os filtros que não estão nos livros
// (tempo, favoritos, começados), sem chip de coleção repetido.
const lerViewFonte = readFileSync(
  new URL('../src/dalet/biblioteca/BibliotecaLerView.tsx', import.meta.url),
  'utf8',
);
const heroFonte = readFileSync(
  new URL('../src/dalet/biblioteca/BibliotecaHero.tsx', import.meta.url),
  'utf8',
);
check(
  'Biblioteca: sem chip de coleção repetido acima do banner',
  !lerViewFonte.includes('filtroColecao') &&
    !lerViewFonte.includes('setFiltroColecao'),
);
check(
  'Biblioteca: acima do banner ficam tempo, favoritos e começados',
  ['Até 3 min', '4–8 min', '9 min ou mais', 'Só favoritos', 'Começados'].every(
    (rotulo) => lerViewFonte.includes(rotulo),
  ),
);
check(
  'Biblioteca: lombadas do banner seguem abrindo cada prateleira',
  heroFonte.includes('BIBLIOTECA_COLECOES.map') &&
    heroFonte.includes('onAbrirColecao(colecao.id)'),
);

console.log(`\nmodo-app: ${passed} verificações aprovadas`);
