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
  abrirComentarios,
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
import { decidirRolagemCarrossel } from '../src/dalet/core/carrosselInicio';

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
check('registro tem 43 módulos (Telão entra a pedido de Genildo, 1 jan 2027, só no Estudo)', DALET_MODULES.length === 43 && DALET_MODULES.some((m) => m.id === 'telao' && m.modos.length === 1 && m.modos[0] === 'estudo') && DALET_MODULES.some((m) => m.id === 'devocional' && m.modos.includes('simples') && m.modos.includes('estudo')) && !DALET_MODULES.some((m) => m.id === ('mapas-biblicos' as never)));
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
  'devocional',
  'central-oracao',
  'conta-sincronizacao',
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
  ['dicionario-strong', 'biblia-interlinear', 'atlas-biblico', 'telao'].every(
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
  'menu do estudo é o completo de sempre (todas as categorias e itens)',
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
  'menu simples sem Centro de Estudos nem História (Atlas só no Estudo neste lote)',
  !menuSimples.some(
    (categoria) =>
      categoria.id === 'cat-centro-estudos' || categoria.id === 'cat-historia',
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
  // Central de Oração e Conta entraram no simples depois desta
  // prova (28–30 dez 2026): o menu simples ficou com metade dos
  // itens, não menos. Telão (1 jan 2027) é só do Estudo e não
  // entra aqui.
  'menu simples é curto: no máximo metade dos itens do estudo',
  menuSimples.reduce((soma, categoria) => soma + categoria.items.length, 0) <=
    totalItens / 2,
);
// Coerência do menu lateral com as seis páginas da Biblioteca
// (print de Genildo, 22 dez 2026): a esquerda tinha Biblioteca >
// Biblioteca/Comentários e Minha Biblioteca > Favoritos/Anotações/
// Minha leitura/Histórico, enquanto a barra horizontal da casa é
// Ler, Livros da Bíblia, Comentários, Minha leitura, Favoritos e
// Histórico. Agora a categoria Biblioteca espelha as seis, mesmos
// nomes, mesma ordem e destinos tipados; "Livros e capítulos" de
// Bíblia (mesmo destino de Livros da Bíblia) saiu; Anotações, que
// não é uma das seis, fica em entrada própria (Suas notas).
const categoriaBiblioteca = DALET_NAVIGATION_CATEGORIES.find(
  (categoria) => categoria.id === 'cat-biblioteca',
)!;
check(
  'Biblioteca na esquerda espelha as seis páginas, na ordem da barra horizontal',
  JSON.stringify(categoriaBiblioteca.items.map((item) => item.label)) ===
    JSON.stringify([
      'Ler',
      'Livros da Bíblia',
      'Comentários',
      'Minha leitura',
      'Favoritos',
      'Histórico',
    ]) &&
    JSON.stringify(
      categoriaBiblioteca.items.map((item) => item.targetDestino?.tipo),
    ) ===
      JSON.stringify([
        'leitura',
        'livros',
        'comentarios',
        'minha-leitura',
        'favoritos',
        'historico',
      ]) &&
    categoriaBiblioteca.items.every(
      (item) =>
        item.targetModuleId === 'biblioteca-biblica' &&
        item.categoryLabel === 'Biblioteca',
    ),
);
check(
  'sem "Biblioteca" dentro de Biblioteca nem categoria Minha Biblioteca no menu',
  !categoriaBiblioteca.items.some((item) => item.label === 'Biblioteca') &&
    !DALET_NAVIGATION_CATEGORIES.some(
      (categoria) =>
        categoria.id === 'cat-minha-biblioteca' ||
        categoria.title === 'Minha Biblioteca',
    ),
);
const categoriaSuasNotas = DALET_NAVIGATION_CATEGORIES.find(
  (categoria) => categoria.id === 'cat-suas-notas',
)!;
check(
  'Anotações em entrada própria, fora das seis páginas',
  categoriaSuasNotas.items.length === 1 &&
    categoriaSuasNotas.items[0].label === 'Anotações' &&
    categoriaSuasNotas.items[0].targetModuleId === 'notas-estudo' &&
    categoriaSuasNotas.items[0].targetDestino?.tipo === 'anotacoes',
);
// Bíblia só com Ler a Bíblia (print de Genildo, 25 dez 2026 15:56):
// Comparação de traduções e Bíblia interlinear já moram no
// Departamento 01 do Centro de Estudos e não voltam como submenu
// de Bíblia. Os módulos continuam no registro (Centro, busca e
// última tela salva abrem igual) — só o menu não duplica.
const categoriaBiblia = DALET_NAVIGATION_CATEGORIES.find(
  (categoria) => categoria.id === 'cat-biblia',
)!;
check(
  'Bíblia no menu só com Ler a Bíblia, sem Comparação nem Interlinear',
  categoriaBiblia.items.length === 1 &&
    categoriaBiblia.items[0].id === 'nav-leitor-biblico' &&
    categoriaBiblia.items[0].targetModuleId === 'leitura-biblica' &&
    !DALET_NAVIGATION_CATEGORIES.some((categoria) =>
      categoria.items.some(
        (item) =>
          item.targetModuleId === 'comparador-traducoes' ||
          item.targetModuleId === 'biblia-interlinear',
      ),
    ) &&
    DALET_MODULES.some((modulo) => modulo.id === 'comparador-traducoes') &&
    DALET_MODULES.some((modulo) => modulo.id === 'biblia-interlinear'),
);
// Pesquisa sem duplicidade (print de Genildo, 25 dez 2026 16:03):
// Concordância (Departamento 02) e Busca avançada, Referências
// cruzadas, Exegese e Hermenêutica (Departamento 04) já moram no
// Centro de Estudos e não voltam como submenu de Pesquisa. Ficam
// Descobrir, Simbolismo e tipologia e Assistente de investigação,
// que não estão no Centro. Módulos seguem no registro.
const categoriaPesquisa = DALET_NAVIGATION_CATEGORIES.find(
  (categoria) => categoria.id === 'cat-pesquisa',
)!;
const modulosCentroPesquisa = [
  'concordancia-biblica',
  'pesquisa-avancada',
  'referencias-cruzadas',
  'laboratorio-exegese',
  'laboratorio-hermeneutica',
];
check(
  'Pesquisa só com Descobrir, Simbolismo e Assistente, sem duplicar o Centro',
  categoriaPesquisa.items.map((item) => item.id).join(',') ===
    'nav-descobrir,nav-simbolismo-tipologia,nav-assistente-investigacao' &&
    !DALET_NAVIGATION_CATEGORIES.some((categoria) =>
      categoria.items.some((item) =>
        modulosCentroPesquisa.includes(item.targetModuleId),
      ),
    ) &&
    modulosCentroPesquisa.every((id) =>
      DALET_MODULES.some((modulo) => modulo.id === id),
    ),
);
const itensLivros = DALET_NAVIGATION_CATEGORIES.flatMap((categoria) =>
  categoria.items
    .filter((item) => item.targetDestino?.tipo === 'livros')
    .map((item) => ({ categoria: categoria.id, item })),
);
check(
  'Livros da Bíblia uma vez só no menu, dentro de Biblioteca',
  itensLivros.length === 1 &&
    itensLivros[0].categoria === 'cat-biblioteca' &&
    itensLivros[0].item.label === 'Livros da Bíblia' &&
    !DALET_NAVIGATION_CATEGORIES.some((categoria) =>
      categoria.items.some((item) => item.label === 'Livros e capítulos'),
    ),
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
  'seis páginas e Anotações presentes iguais nos menus simples e estudo',
  [menuSimples, menuEstudo].every((menu) => {
    const biblioteca = menu.find((c) => c.id === 'cat-biblioteca');
    const notas = menu.find((c) => c.id === 'cat-suas-notas');
    return biblioteca?.items.length === 6 && notas?.items.length === 1;
  }),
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
// Bonequinho "Eu" (26 dez 2026): a rolagem do shell procura a âncora
// minha-atividade-dalet; ela precisa existir na inicial, senão a aba
// cai no topo duplicada com a casinha (defeito apontado por Genildo).
const shellFonteEu = readFileSync(
  new URL('../src/dalet/components/DaletShell.tsx', import.meta.url),
  'utf8',
);
const inicioFonteEu = readFileSync(
  new URL('../src/dalet/modules/InicioModule.tsx', import.meta.url),
  'utf8',
);
check(
  'aba Eu rola para minha atividade: âncora existe na inicial e o shell espera carregar',
  shellFonteEu.includes("getElementById('minha-atividade-dalet')") &&
    inicioFonteEu.includes('id="minha-atividade-dalet"') &&
    inicioFonteEu.includes('Sua semana') &&
    shellFonteEu.includes('tentativas < 25'),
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
    !leitorSimples.marcadoresConteudoExtra &&
    !leitorSimples.numeroStrong,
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
    leitorEstudo.numeroStrong &&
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
    destinoBusca('biblioteca-biblica', abrirComentarios()),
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

// Visual da tela inicial (19 dez 2026) e casca única (20 dez
// 2026 às 16:18): o padrão da inicial vale em todas as páginas;
// funções e persistência intactas.
const inicioFonte = readFileSync(
  new URL('../src/dalet/modules/InicioModule.tsx', import.meta.url),
  'utf8',
);
const shellFonte = readFileSync(
  new URL('../src/dalet/components/DaletShell.tsx', import.meta.url),
  'utf8',
);
const navFonte = readFileSync(
  new URL('../src/dalet/components/DaletNavigationMenu.tsx', import.meta.url),
  'utf8',
);
const headerFonte = readFileSync(
  new URL('../src/dalet/components/WorkspaceHeader.tsx', import.meta.url),
  'utf8',
);
const simboloFonte = readFileSync(
  new URL('../src/dalet/ui/DaletSymbol.tsx', import.meta.url),
  'utf8',
);
const inicioCssFonte = readFileSync(
  new URL('../src/dalet/modules/inicio-home.css', import.meta.url),
  'utf8',
);
const cascaCssFonte = readFileSync(
  new URL('../src/styles/dalet-casca.css', import.meta.url),
  'utf8',
);
check(
  'casca única 16:18: visual verde/paisagem sem condição de página (sem visualInicio)',
  !shellFonte.includes('visualInicio') &&
    !navFonte.includes('visualInicio') &&
    !headerFonte.includes('visualInicio') &&
    navFonte.includes('dalet-casca-lateral') &&
    headerFonte.includes('dalet-casca-topo'),
);
check(
  'inicial aprovada: lateral verde-oliva em degradê vivo, Dalet ד, Página Inicial em pílula verde viva',
  cascaCssFonte.includes('#3A5F1B') &&
    cascaCssFonte.includes('#1A380B') &&
    navFonte.includes('width={44} height={44}') &&
    !navFonte.includes('width={52} height={52}') &&
    !navFonte.includes('width={72}') &&
    !navFonte.includes('width={60}') &&
    navFonte.includes('ESTUDOS') &&
    navFonte.includes('Página Inicial') &&
    navFonte.includes('#57A639') &&
    navFonte.includes('Navegação independente') &&
    navFonte.includes('Conheça a Palavra de Deus em profundidade') &&
    navFonte.includes('inicio-biblia-amanhecer-v3-leve.webp'),
);
check(
  'inicial aprovada: itens e ícones dourados da lateral, sem contagem e sem duplicar a troca de modo',
  navFonte.includes("'Ler a Bíblia'") &&
    navFonte.includes('itemDireto') &&
    !navFonte.includes("'nav-hebraico'") &&
    navFonte.includes('א') &&
    navFonte.includes("{activeModuleId !== 'inicio' && (") &&
    navFonte.includes('sobreVerde'),
);
check(
  'símbolo é Dalet ד de contorno único (21 dez 13:27): ponta esquerda curvada, haste única, sem perna de Hê ה',
  // Prova de forma: um único <path> (contorno só) — a perna
  // esquerda solta do Hê era um segundo traço e não pode voltar.
  (simboloFonte.match(/<path /g) ?? []).length === 1 &&
    simboloFonte.includes('M7 0.5 C4.2 3.5 1.4 7.5 0.7 12.5') &&
    simboloFonte.includes('C50.2 33 53.5 28 57.8 23.5') &&
    !simboloFonte.includes('M34 47') &&
    !simboloFonte.includes('M29 9') &&
    !simboloFonte.includes('Noto Serif Hebrew') &&
    !simboloFonte.includes('<text'),
);
check(
  'inicial aprovada: topbar é paisagem por trás de toda a barra, sem pílula, altura e círculos da imagem',
  cascaCssFonte.includes('inicio-paisagem-amanhecer-v3-leve.webp') &&
    !cascaCssFonte.includes('dalet-casca-topo-pill') &&
    !headerFonte.includes('dalet-casca-topo-pill') &&
    headerFonte.includes('h-[72px] lg:h-[92px]') &&
    !headerFonte.includes('h-16') &&
    headerFonte.includes('lg:h-[52px]') &&
    cascaCssFonte.includes("'Cormorant Garamond', Georgia, serif") &&
    cascaCssFonte.includes("'Plus Jakarta Sans', system-ui"),
);
check(
  'inicial aprovada: centro creme sem paisagem vazando atrás do balão',
  inicioCssFonte.includes('--home-bg: #F7F1E3') &&
    inicioCssFonte.includes('background-image: none') &&
    !inicioCssFonte.includes('background-size: 100% 13rem'),
);
check(
  'inicial: hero cruz/amanhecer, continuar caminho verde (02:13), descobrir pergaminhos azul mantido',
  inicioFonte.includes('inicio-hero-cruz-amanhecer-v2.webp') &&
    inicioFonte.includes('inicio-continuar-caminho-verde-v3.webp') &&
    inicioFonte.includes('inicio-descobrir-pergaminhos-azul-v2.webp') &&
    !inicioFonte.includes('evento-ultima-semana.webp') &&
    !inicioFonte.includes('evento-esdras-lei.webp') &&
    !inicioFonte.includes('registro-das-familias.webp'),
);
check(
  'inicial aprovada: busca em pílula branca com um só botão circular verde de seta dentro dela',
  inicioFonte.includes('rounded-full bg-white p-1.5 pl-4 sm:pl-5') &&
    inicioFonte.includes("backgroundColor: '#57A639'") &&
    inicioFonte.split('aria-label="Pesquisar"').length === 2 &&
    inicioFonte.includes('openDiscoverSearch(searchQuery)'),
);
check(
  'inicial: balão Strong chave vinho; Interlinear sem cartão solto (mora no Centro)',
  inicioFonte.includes('inicio-strong-chave-vinho-v3.webp') &&
    !!inicioFonte.includes('inicio-interlinear-colunas-roxo-v3.webp') &&
    inicioFonte.includes('Estudos avançados') &&
    inicioFonte.includes('Dicionário Strong') &&
    !inicioFonte.includes('id="inicio-interlinear"') &&
    !inicioFonte.includes("label: 'Strong'") &&
    !inicioFonte.includes("label: 'Interlinear'"),
);
check(
  'inicial aprovada: overlay mínimo só atrás do texto e bordas bem arredondadas com recorte',
  inicioFonte.includes('saturate(1.02) contrast(1.00) brightness(0.98)') &&
    inicioFonte.includes('rgba(3,31,27,0.84)') &&
    inicioFonte.includes('rgba(4,38,32,0) 72%') &&
    inicioFonte.includes('dalet-home-hero rounded-[1.75rem]') &&
    inicioFonte.includes('dalet-home-vivid-card relative overflow-hidden rounded-[1.75rem]') &&
    inicioCssFonte.includes('border-radius: 1.75rem;') &&
    inicioCssFonte.includes('overflow: hidden;'),
);
check(
  'inicial aprovada: funções preservadas, sem botão fingido',
  inicioFonte.includes("onNavigateModule('leitura-biblica')") &&
    inicioFonte.includes("onNavigateModule('dicionario-strong')") &&
    !inicioFonte.includes("onNavigateModule('biblia-interlinear')") &&
    !inicioFonte.includes("onNavigateModule('analise-morfologica')") &&
    inicioFonte.includes('<ModoAppButton') &&
    headerFonte.includes('Aa'),
);
// Condições de Genildo ao liberar publicar (19 dez 2026 às 23:57):
// só visual, informações/funções intactas, botão de retorno presente
// e nenhum bonequinho/perfil acrescentado no topo direito.
check(
  'inicial liberada 23:57: botão de retorno visível também na inicial, mesma função de antes',
  shellFonte.includes('onGoBack={handleGoBack}') &&
    !shellFonte.includes("activeModuleId !== 'inicio' ? handleGoBack : null") &&
    headerFonte.includes('{onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}') &&
    shellFonte.includes('goBackNavigation(navHistoryRef.current'),
);
check(
  'inicial liberada 23:57: nenhum ícone de perfil/bonequinho no topo direito',
  !/CircleUser|UserRound|UserCircle/.test(headerFonte) &&
    !/aria-label="(Perfil|Minha conta|Conta)"/.test(headerFonte) &&
    !/CircleUser|UserRound|UserCircle/.test(inicioFonte) &&
    headerFonte.includes('<MusicStatusButton') &&
    headerFonte.includes('onClick={toggleHomeTheme}'),
);
check(
  'inicial liberada 23:57: busca, continuar, modo, navegação, Aa, tema e música intactos',
  inicioFonte.includes('openDiscoverSearch(searchQuery)') &&
    inicioFonte.includes('Continue em {continueLabel}') &&
    inicioFonte.includes('<ModoAppButton') &&
    navFonte.includes('onSelectNavItem') &&
    navFonte.includes('onSelectSystemModule') &&
    headerFonte.includes('setAppearanceOpen(true)') &&
    headerFonte.includes('toggleHomeTheme') &&
    headerFonte.includes('<MusicStatusButton'),
);


// Revista digital da tela inicial (imagem aprovada por Genildo em
// 20 dez 2026 às 00:26): cabeçalho editorial, manchete, sumário,
// matéria de capa e rodapé — só visual, destinos reais, sem
// número de página/edição fingido.
check(
  'revista: cabeçalho editorial com filete dourado, sem número de edição inventado',
  inicioFonte.includes('titulo="DALET | INÍCIO"') &&
    inicioFonte.includes('<SumarioRevista') &&
    !/Nº\s*\d/.test(inicioFonte) &&
    !inicioFonte.includes('PÁG.'),
);
check(
  'revista: manchete serifada com a saudação e o subtítulo reais existentes',
  inicioFonte.includes('dalet-revista-manchete') &&
    inicioFonte.includes('{greeting(now)}.') &&
    inicioFonte.includes('O que você quer estudar hoje?') &&
    inicioFonte.includes('O que você quer ler hoje?') &&
    inicioFonte.includes('Estudos, palavras no original, dicionário Strong em português e a Bíblia completa'),
);
check(
  'revista: sumário Nesta edição só com seções reais, rolando até o balão, sem página fingida',
  !inicioFonte.includes('Nesta edição') &&
    inicioFonte.includes('inicio-continuar') &&
    inicioFonte.includes('inicio-descobrir') &&
    inicioFonte.includes('inicio-strong') &&
    !inicioFonte.includes('inicio-interlinear') &&
    inicioFonte.includes('id="inicio-continuar"') &&
    inicioFonte.includes('id="inicio-descobrir"') &&
    inicioFonte.includes('id="inicio-strong"') &&
    inicioFonte.includes('scrollIntoView') &&
    !inicioFonte.includes('PÁG.'),
);
check(
  'revista: matéria de capa larga com a foto publicada e destino real de continuar a leitura',
  inicioFonte.includes('Matéria de capa') &&
    inicioFonte.includes('Retome a leitura de hoje') &&
    inicioFonte.includes('dalet-revista-capa') &&
    inicioFonte.includes('inicio-hero-cruz-amanhecer-v2.webp') &&
    inicioFonte.includes('Continuar em {continueLabel}') &&
    !inicioFonte.includes('A cruz no alto da montanha') &&
    !inicioFonte.includes('Ler matéria de capa'),
);
check(
  'revista: balões como artigos e rodapé editorial com letra Dalet, sem número inventado',
  inicioFonte.includes('Seu próximo passo') &&
    inicioFonte.includes('Estudos avançados') &&
    inicioFonte.includes('Ferramentas') &&
    inicioFonte.includes('DALET ESTUDOS — REVISTA DIGITAL DE PESQUISA BÍBLICA') &&
    inicioFonte.includes('<DaletSymbol') &&
    !/Nº\s*\d/.test(inicioFonte),
);
check(
  'revista: contraste corrigido com véu localizado na capa e no cartão da lateral',
  inicioFonte.includes('dalet-revista-capa-veu') &&
    inicioCssFonte.includes('.dalet-revista-capa-veu') &&
    navFonte.includes('rgba(8,28,10,0.68)') &&
    navFonte.includes('Conheça a Palavra de Deus em profundidade'),
);
// Sem overflow-x-hidden na raiz da página: ele prendia a barra
// de sumário fixa (22 dez 2026); quem corta o horizontal é a
// área central (#dalet-workspace, overflow-x-hidden na casca).
check('revista: celular sem rolagem horizontal no padrão', !inicioFonte.includes('overflow-x-hidden pb-8') && inicioFonte.includes('max-w-[1440px]'));


// Correção mobile da inicial (print de Genildo em 21 dez 2026 às
// 12:27: fontes fora da tela). Só celular estreito; web intacta.
const modoBotaoFonte = readFileSync(
  new URL('../src/dalet/components/ModoAppButton.tsx', import.meta.url),
  'utf8',
);
check('inicial mobile: manchete do padrão cabe no celular', inicioFonte.includes('DALET | INÍCIO'));
// Banner de troca de modo igual nos dois modos (print de Genildo em
// 26 dez 2026): mesma cor/estrutura/destaque, só ícone e texto mudam.
check(
  'inicial: banner Simples e Estudo com mesmo destaque verde, só ícone e texto mudam',
  inicioFonte.includes('<ModoAppButton variante="destaque" />') &&
    !inicioFonte.includes("variante={simples ? 'destaque' : 'discreto'}") &&
    modoBotaoFonte.includes("name={paraEstudo ? 'compass' : 'book'} size={22}") &&
    modoBotaoFonte.includes('{rotulo}') &&
    modoBotaoFonte.includes('from-[#173011] via-[#2E5A1B] to-[#58862A]') &&
    modoBotaoFonte.includes("'Voltar ao modo simples'") &&
    modoBotaoFonte.includes('Toque para voltar à leitura limpa.'),
);

check(
  'inicial mobile: exemplo da busca curto e legível no celular, exemplo longo preservado na web',
  inicioFonte.includes("window.matchMedia('(max-width: 639px)')") &&
    inicioFonte.includes("'Ex.: Romanos 8:1 · graça'") &&
    inicioFonte.includes("'Ex.: graça · Romanos 8:1'") &&
    inicioFonte.includes("'Ex.: Romanos 8:1 · graça · quem foi Davi?'") &&
    inicioFonte.includes("'Ex.: quem foram os filisteus? · graça · Romanos 8:1'") &&
    inicioFonte.includes('text-[14px] sm:text-[15px]') &&
    inicioFonte.includes('h-11 w-11 sm:h-12 sm:w-12'),
);
check(
  'inicial mobile: casos parecidos conferidos (capa, balões, Palavra de hoje, original, semana, Descobrir, Retome, rodapé e volta ao simples)',
  inicioFonte.includes('max-w-full flex-wrap') &&
    inicioFonte.includes('text-[1.75rem] sm:text-[2.5rem]') &&
    inicioFonte.split('CLASSE_TITULO_CARTAO').length === 6 && inicioFonte.includes('text-[1.5rem] sm:text-[1.65rem] lg:text-[1.8rem]') &&
    inicioFonte.includes('text-[1.65rem] sm:text-4xl') &&
    inicioFonte.includes('[overflow-wrap:anywhere]') &&
    inicioFonte.includes('aspect-square w-full max-w-10 sm:max-w-12') &&
    !inicioFonte.includes('w-10 h-10 sm:w-12 sm:h-12') &&
    inicioFonte.includes('w-[16.5rem] sm:w-80') &&
    inicioFonte.split('p-4 sm:p-5 pb-6 sm:pb-7').length === 5 &&
    inicioCssFonte.includes('.dalet-revista-rodape-texto') &&
    modoBotaoFonte.includes('text-[1.45rem] sm:text-[1.9rem]'),
);
check(
  'inicial mobile: web sem regressão (selo, sumário lateral e carrosséis como estavam)',
  inicioFonte.includes('max-w-[1440px]') &&
    inicioFonte.includes('overflow-x-auto'),
);
check(
  'revista: retorno presente na inicial e nenhum perfil/bonequinho no topo direito',
  shellFonte.includes('onGoBack={handleGoBack}') &&
    headerFonte.includes('{onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}') &&
    !/CircleUser|UserRound|UserCircle/.test(headerFonte) &&
    !/CircleUser|UserRound|UserCircle/.test(inicioFonte) &&
    headerFonte.includes('<MusicStatusButton'),
);


// Correções da inicial revista a partir dos prints de Genildo em
// 20 dez 2026 às 00:56: tom natural, lateral mais fina com fontes
// e Dalet menores, cinco primeiros balões mais baixos, ícones
// visíveis na lateral recolhida, carrosséis com rodinha e
// margens menores. Só visual; conteúdo/funções intactos.
const centralFonte = readFileSync(
  new URL('../src/dalet/components/CentralWorkspace.tsx', import.meta.url),
  'utf8',
);
check(
  'correções 00:56: imagens em tom natural, sem filtro agressivo nos balões, capa, lateral e topbar',
  !inicioFonte.includes('saturate(1.38)') &&
    !inicioCssFonte.includes('saturate(1.3)') &&
    inicioFonte.split('saturate(1.02) contrast(1.00) brightness(0.98)').length >= 4 &&
    cascaCssFonte.includes('saturate(1.02) contrast(1.00) brightness(0.98)') &&
    cascaCssFonte.includes('rgba(24, 38, 20, 0.10)'),
);
check(
  'lateral mais fina (00:56), fontes menores (02:13) e letra Dalet mais um degrau menor (16:05)',
  navFonte.includes("'w-[224px]'") && !navFonte.includes('w-[280px]') &&
    !navFonte.includes('w-[268px]') &&
    navFonte.includes('width={44} height={44}') &&
    !navFonte.includes('width={52} height={52}') &&
    !navFonte.includes('width={72}') &&
    !navFonte.includes('width={60}') &&
    navFonte.includes('text-[1.9rem]') &&
    !navFonte.includes('text-[13.5px]') &&
    navFonte.includes('text-[13px]') &&
    navFonte.includes('text-[12.5px]') &&
    !navFonte.includes('text-[15.5px]') &&
    !navFonte.includes('text-[14.5px]'),
);
check(
  'correções 00:56: capa e quatro balões seguintes mais baixos, sem cortar texto/botão',
  inicioFonte.includes('min-h-[13.5rem] lg:min-h-[15.5rem]') &&
    !inicioFonte.includes('lg:min-h-[21rem]') &&
    inicioFonte.split('CLASSE_CARTAO').length === 6 && inicioFonte.includes('min-h-[11.5rem] lg:min-h-[12.5rem]') &&
    !inicioFonte.includes('lg:min-h-[16.5rem]') &&
    inicioFonte.includes('Continuar em {continueLabel}') &&
    inicioFonte.includes('Abrir o dicionário') &&
    inicioFonte.includes('Abrir a interlinear'),
);
check(
  'lateral recolhida com ícones visíveis, contraste e toque, Dalet visível (22px em 16:05)',
  navFonte.includes("collapsed ? 'w-[64px]'") &&
    navFonte.includes('width={22} height={22}') &&
    !navFonte.includes('width={26} height={26}') &&
    !navFonte.includes('width={36}') &&
    !navFonte.includes('width={30}') &&
    navFonte.includes('size={20}') &&
    navFonte.includes("'text-[#E8C476] hover:bg-white/12 hover:text-white'") &&
    navFonte.includes('rounded-full text-white hover:bg-white/12') &&
    navFonte.includes('min-h-[44px]'),
);
check(
  'correções 00:56: Para hoje, No original e Descobrir em carrossel com rodinha, setas e toque',
  inicioFonte.includes('<CarrosselInicio rotulo="Para hoje">') &&
    inicioFonte.includes('<CarrosselInicio rotulo="No original">') &&
    inicioFonte.includes('<CarrosselInicio rotulo="Descobrir">') &&
    inicioFonte.includes("addEventListener('wheel', aoRodarRodinha, { passive: false })") &&
    inicioFonte.includes('decidirRolagemCarrossel') &&
    inicioFonte.includes('Voltar no carrossel') &&
    inicioFonte.includes('Avançar no carrossel') &&
    inicioCssFonte.includes('.dalet-home-carrossel') &&
    inicioFonte.includes('SHORTCUTS.filter') &&
    inicioFonte.includes('words.slice(0, 14)') &&
    inicioFonte.includes('ART_CARDS.map'),
);
check(
  'correções 00:56: rodinha move no meio e libera a página no fim/início, sem prender nem roubar zoom',
  decidirRolagemCarrossel({ deltaX: 0, deltaY: 120, deltaMode: 0, ctrlKey: false, scrollLeft: 200, scrollWidth: 1200, clientWidth: 600 }) === 120 &&
    decidirRolagemCarrossel({ deltaX: 0, deltaY: 120, deltaMode: 0, ctrlKey: false, scrollLeft: 600, scrollWidth: 1200, clientWidth: 600 }) === null &&
    decidirRolagemCarrossel({ deltaX: 0, deltaY: -120, deltaMode: 0, ctrlKey: false, scrollLeft: 0, scrollWidth: 1200, clientWidth: 600 }) === null &&
    decidirRolagemCarrossel({ deltaX: 0, deltaY: -120, deltaMode: 0, ctrlKey: false, scrollLeft: 200, scrollWidth: 1200, clientWidth: 600 }) === -120 &&
    decidirRolagemCarrossel({ deltaX: 0, deltaY: 120, deltaMode: 0, ctrlKey: true, scrollLeft: 200, scrollWidth: 1200, clientWidth: 600 }) === null &&
    decidirRolagemCarrossel({ deltaX: 0, deltaY: 120, deltaMode: 0, ctrlKey: false, scrollLeft: 0, scrollWidth: 600, clientWidth: 600 }) === null &&
    decidirRolagemCarrossel({ deltaX: 0, deltaY: 3, deltaMode: 1, ctrlKey: false, scrollLeft: 200, scrollWidth: 1200, clientWidth: 600 }) === 48,
);
check('inicial 15:44: área de trabalho: margem única do padrão Dalet (1440px)', inicioFonte.includes('max-w-[1440px]') && !inicioFonte.includes('overflow-x-hidden pb-8'));
check(
  'carrosséis da inicial 23 dez: rodinha suave sem o encaixe puxar de volta, toque cancela e teclado anda',
  inicioFonte.includes("trilho.style.scrollSnapType = 'none'") &&
    inicioFonte.includes('requestAnimationFrame(aproximar)') &&
    inicioFonte.includes('distancia * 0.18') &&
    inicioFonte.includes("addEventListener('pointerdown', cancelarSuavidade)") &&
    inicioFonte.includes("evento.key === 'ArrowRight'") &&
    inicioFonte.includes('prefers-reduced-motion: reduce'),
);


// Inicial no padrão das Genealogias (imagem aprovada por Genildo em
// 20 dez 2026 às 01:28): as 7 imagens recriadas (-v2) e a área de
// trabalho afastada das margens. Só visual; carrosséis com rodinha,
// lateral fina/recolhida, balões baixos, tom natural, retorno
// visível e sem bonequinho seguem provados nas verificações acima.
check(
  'inicial: imagens -v2 mantidas (capa, descobrir, paisagem, Bíblia da lateral) e -v3 de 02:13 ligadas',
  inicioFonte.includes('inicio-hero-cruz-amanhecer-v2.webp') &&
    inicioFonte.includes('inicio-continuar-caminho-verde-v3.webp') &&
    inicioFonte.includes('inicio-descobrir-pergaminhos-azul-v2.webp') &&
    inicioFonte.includes('inicio-strong-chave-vinho-v3.webp') &&
    !inicioFonte.includes('inicio-interlinear-colunas-roxo-v3.webp') &&
    cascaCssFonte.includes('inicio-paisagem-amanhecer-v3-leve.webp') &&
    navFonte.includes('inicio-biblia-amanhecer-v3-leve.webp') &&
    !/inicio-(hero-cruz-amanhecer|continuar-biblia-verde|descobrir-pergaminhos-azul|strong-biblia-vinho|interlinear-pergaminho-roxo|paisagem-amanhecer|biblia-amanhecer)\.webp/.test(inicioFonte + inicioCssFonte + cascaCssFonte + navFonte),
);
check('inicial 15:44: respiro lateral: margem única do padrão Dalet (1440px)', inicioFonte.includes('max-w-[1440px]') && !inicioFonte.includes('overflow-x-hidden pb-8'));
check(
  'inicial: faixa Para hoje até o fim com 36 imagens próprias -v4 (Comunidade/Cursos saíram com a seção Em preparação), nenhuma duplicada nem arte externa',
  (() => {
    const faixa = inicioFonte + readFileSync(new URL('../src/dalet/components/QuizBiblico.tsx', import.meta.url), 'utf8');
    const imagens = [...faixa.matchAll(/inicio-[a-z0-9-]+-v4\.webp/g)].map((m) => m[0]);
    return imagens.length === 36 && new Set(imagens).size === 36 &&
      !faixa.includes('wikimediaThumb') && !/[^_]ART\./.test(faixa) &&
      inicioFonte.includes('ORIGINAL_ART[i % ORIGINAL_ART.length]') &&
      inicioFonte.includes('words.slice(0, 14)') &&
      !faixa.includes('domínio público via Wikimedia');
  })(),
);

check(
  'inicial 16:05: letra Dalet mais um degrau menor (44px expandida, 22px recolhida), resto da lateral intacto',
  navFonte.includes('width={44} height={44}') &&
    navFonte.includes('width={22} height={22}') &&
    !navFonte.includes('width={52} height={52}') &&
    !navFonte.includes('width={26} height={26}') &&
    !navFonte.includes('width={72}') &&
    !navFonte.includes('width={60}') &&
    !navFonte.includes('width={36}') &&
    navFonte.includes("'w-[224px]'") && !navFonte.includes('w-[280px]') &&
    navFonte.includes("collapsed ? 'w-[64px]'") &&
    navFonte.includes('text-[1.9rem]') &&
    navFonte.includes('tracking-[0.34em]') &&
    simboloFonte.includes('M7 0.5 C4.2 3.5 1.4 7.5 0.7 12.5'),
);

// Ajustes de 20 dez 2026 às 02:13 (print de Genildo): margens um
// pouco maiores, letra Dalet e fontes da lateral um degrau menores
// e fim do livro repetido nos balões — caminho, pergaminhos, chave,
// colunas e prateleiras, cada balão com motivo próprio.
check(
  'inicial 02:13: sem livro repetido — caminho, pergaminhos, chave, colunas e prateleiras',
  inicioFonte.includes('inicio-continuar-caminho-verde-v3.webp') &&
    inicioFonte.includes('inicio-descobrir-pergaminhos-azul-v2.webp') &&
    inicioFonte.includes('inicio-strong-chave-vinho-v3.webp') &&
    !inicioFonte.includes('inicio-interlinear-colunas-roxo-v3.webp') &&
    inicioFonte.includes('inicio-biblioteca-prateleiras-v3.webp') &&
    inicioFonte.includes('imgBiblioteca') &&
    !inicioFonte.includes('inicio-continuar-biblia-verde') &&
    !inicioFonte.includes('inicio-strong-biblia-vinho') &&
    !inicioFonte.includes('inicio-interlinear-pergaminho-roxo') &&
    inicioFonte.includes('Prateleiras para ler'),
);
check(
  'inicial 02:13: fontes da lateral só um pouco menores (13/12,5px), lateral fina e ícones mantidos',
  navFonte.includes('text-[13px]') &&
    navFonte.includes('text-[12.5px]') &&
    !navFonte.includes('text-[13.5px]') &&
    navFonte.includes("'w-[224px]'") && !navFonte.includes('w-[280px]') &&
    navFonte.includes("collapsed ? 'w-[64px]'") &&
    navFonte.includes('width={44} height={44}') &&
    navFonte.includes('width={22} height={22}'),
);

// Ajustes de 20 dez 2026 às 15:44 (print da web de Genildo): sol
// no horizonte na barra superior da web igual ao celular e área de
// trabalho só mais um pouco afastada das margens. O sol do arquivo
// fica a 60,5% da altura; a 42% a web larga mostra só céu/nuvens.
check(
  'inicial 15:44: sol na barra web (57% de 640px em diante), celular a 42% intacto, margens 56/64px teto 1400px',
  cascaCssFonte.includes('inicio-paisagem-amanhecer-v3-leve.webp') &&
    cascaCssFonte.includes('background-position: center 42%') &&
    cascaCssFonte.includes('@media (min-width: 640px)') &&
    cascaCssFonte.includes('background-position: center 57%') &&
    cascaCssFonte.indexOf('background-position: center 57%') >
      cascaCssFonte.indexOf('@media (min-width: 640px)') &&
    headerFonte.includes('h-[72px] lg:h-[92px]') &&
    !headerFonte.includes('h-16') &&
    inicioFonte.includes('max-w-[1440px]'),
);

// Casca única em todas as páginas (pedido de Genildo, 20 dez
// 2026 às 16:18): lateral verde e barra superior com paisagem
// da tela inicial em todo o aplicativo, só visual. O miolo da
// direita (revistas, Linha do Tempo, Atlas, Leitor, painéis)
// permanece o mesmo modelo; tema claro/escuro/linho/preto e
// cor de painel escolhidos seguem valendo no miolo — a casca
// verde/paisagem é o pedido expresso dele.
const indexCssFonte = readFileSync(
  new URL('../src/index.css', import.meta.url),
  'utf8',
);
const leitorFonte = readFileSync(
  new URL('../src/dalet/modules/LeituraBiblicaModule.tsx', import.meta.url),
  'utf8',
);
const leitorLateralFonte = readFileSync(
  new URL(
    '../src/dalet/components/reader/ReaderWebSidebar.tsx',
    import.meta.url,
  ),
  'utf8',
);
const inferiorFonte = readFileSync(
  new URL('../src/dalet/components/DaletBottomNav.tsx', import.meta.url),
  'utf8',
);
const temaCssFonte = readFileSync(
  new URL('../src/styles/dalet-theme.css', import.meta.url),
  'utf8',
);
check(
  'casca única 16:18: CSS da casca sempre carregado pelo index, sem depender da inicial nem duplicar',
  indexCssFonte.includes('@import "./styles/dalet-casca.css"') &&
    indexCssFonte.indexOf('dalet-casca.css') >
      indexCssFonte.indexOf('dalet-theme.css') &&
    cascaCssFonte.includes('.dalet-casca-lateral') &&
    cascaCssFonte.includes('.dalet-casca-topo') &&
    cascaCssFonte.includes('.dalet-casca-biblia') &&
    !inicioCssFonte.includes('.dalet-casca-lateral {') &&
    !inicioCssFonte.includes('.dalet-casca-topo {') &&
    !inicioCssFonte.includes('inicio-paisagem-amanhecer'),
);
check(
  'casca única 16:18: lateral verde sempre (224/64px, Dalet 44/22, fontes 13/12,5, Bíblia no rodapé, folha do celular verde)',
  navFonte.includes('dalet-casca-lateral dalet-casca-lateral-global relative border-[#0E240B] text-white') &&
    navFonte.includes("collapsed ? 'w-[64px]' : 'w-[224px]'") &&
    !navFonte.includes('w-[280px]') &&
    navFonte.includes('width={44} height={44}') &&
    navFonte.includes('width={22} height={22}') &&
    navFonte.includes('text-[13px]') &&
    navFonte.includes('text-[12.5px]') &&
    navFonte.includes('dalet-casca-biblia') &&
    navFonte.includes('Conheça a Palavra de Deus em profundidade') &&
    navFonte.split('dalet-casca-lateral').length >= 3 &&
    cascaCssFonte.includes('linear-gradient(102deg, #3A5F1B'),
);
check(
  'casca única 16:18: barra superior paisagem sempre onde há WorkspaceHeader (72/92px, retorno, Aa, tema, música, sem bonequinho)',
  shellFonte.includes("const showWorkspaceHeader = activeModuleId !== 'leitura-biblica'") &&
    headerFonte.includes('dalet-topbar sticky top-0 z-20 dalet-casca-topo h-[72px] lg:h-[92px]') &&
    headerFonte.includes('{onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}') &&
    headerFonte.includes('setAppearanceOpen(true)') &&
    headerFonte.includes('onClick={toggleHomeTheme}') &&
    headerFonte.includes('<MusicStatusButton') &&
    headerFonte.includes('onToggleSidebar') &&
    !/CircleUser|UserRound|UserCircle/.test(headerFonte) &&
    cascaCssFonte.includes("url('../assets/images/inicio-paisagem-amanhecer-v3-leve.webp')"),
);
check(
  'casca única 16:18: troca Simples/Estudo preservada fora da inicial sobre o verde, sem duplicar na inicial',
  navFonte.includes("{activeModuleId !== 'inicio' && (") &&
    navFonte.includes('sobreVerde') &&
    inicioFonte.includes('<ModoAppButton') &&
    navFonte.includes('categoriasMenuDoModo'),
);
check(
  'casca única 16:18: Leitor com visual equivalente (paisagem no cabeçalho próprio, lateral própria verde) e controles intactos',
  leitorFonte.includes('dalet-topbar sticky top-0 z-40 dalet-casca-topo') &&
    leitorFonte.includes('<ReaderChapterHeader') &&
    leitorFonte.includes('<ReaderAnnotationBar') &&
    leitorLateralFonte.includes('dalet-casca-lateral dalet-casca-lateral-leitor relative hidden lg:flex') &&
    leitorLateralFonte.includes("collapsed ? 'w-[64px]' : 'w-[224px]'") &&
    leitorLateralFonte.includes('handleSelectLocation(book, chapter)') &&
    leitorLateralFonte.includes('onClick={toggleHomeTheme}') &&
    shellFonte.includes("desktopHidden={activeModuleId === 'leitura-biblica'}"),
);
check('casca única: regra do padrão Dalet com exceções Leitor/Atlas/Linha do Tempo', centralFonte.includes('REGRA DO PADRÃO DALET') && centralFonte.includes("activeModule.id === 'leitura-biblica'") && centralFonte.includes("activeModule.id === 'atlas-biblico'") && centralFonte.includes("activeModule.id === 'cronologia-biblica'"));
check(
  'casca única 16:18: barra inferior do celular já era igual na inicial e nas demais (tema e abas do modo intactos)',
  inferiorFonte.includes('abasInferioresDoModo(modo)') &&
    inferiorFonte.includes("homeTheme === 'dark' || homeTheme === 'black'") &&
    inferiorFonte.includes('bg-[#6B4C9A]') &&
    shellFonte.includes('<DaletBottomNav'),
);
check(
  'casca única 16:18: tema e cor do miolo preservados (tokens da barra, temas da inicial e persistência da casca)',
  temaCssFonte.includes('.dalet-topbar {') &&
    temaCssFonte.includes('background-color: #2C3B24') &&
    inicioCssFonte.includes("[data-home-theme='dark']") &&
    inicioCssFonte.includes("[data-home-theme='linen']") &&
    inicioCssFonte.includes("[data-home-theme='black']") &&
    shellFonte.includes("'dalet-shell-menu-recolhido-v1'") &&
    shellFonte.includes("'dalet-shell-favoritos-v1'"),
);


// Lateral do texto bíblico igual à da inicial (20 dez 2026 às
// 16:39, print de Genildo): 224/64px, fontes um degrau menores
// e rolagem sem barrinha — só nesta lateral.
check(
  'lateral do Leitor 16:39: largura igual à da inicial (224px aberta, 64px recolhida, sem 300px)',
  leitorLateralFonte.includes("collapsed ? 'w-[64px]' : 'w-[224px]'") &&
    !leitorLateralFonte.includes('w-[300px]') &&
    navFonte.includes("collapsed ? 'w-[64px]' : 'w-[224px]'"),
);
check(
  'lateral do Leitor 16:39: fontes um degrau menores (14->13 itens/buscas/livros/conta, 13->12,5 abas/capítulos, 12->11,5 aviso, sem text-sm)',
  !leitorLateralFonte.includes('text-sm') &&
    leitorLateralFonte.split('text-[13px]').length - 1 >= 4 &&
    leitorLateralFonte.split('text-[12.5px]').length - 1 === 2 &&
    leitorLateralFonte.split('text-[11.5px]').length - 1 === 2 &&
    leitorLateralFonte.includes('text-[10px]'),
);
check(
  'lateral do Leitor 16:39: rolagem sem barrinha só nela (classe própria, scrollbar-width none e webkit oculto, overflow-y-auto intacto)',
  leitorLateralFonte.includes('dalet-casca-lateral dalet-casca-lateral-leitor relative hidden lg:flex') &&
    leitorLateralFonte.includes('overflow-y-auto overflow-x-hidden') &&
    cascaCssFonte.includes('.dalet-casca-lateral-leitor nav') &&
    cascaCssFonte.includes('.dalet-casca-lateral-leitor nav::-webkit-scrollbar') &&
    cascaCssFonte.includes('scrollbar-width: none') &&
    cascaCssFonte.includes('-ms-overflow-style: none'),
);
check(
  'lateral do Leitor 16:39: funções e persistência intactas (destinos, capítulos, tema e recolher como estavam)',
  leitorLateralFonte.includes('handleSelectLocation(book, chapter)') &&
    leitorLateralFonte.includes('onClick={toggleHomeTheme}') &&
    leitorLateralFonte.includes('onClick={onToggleCollapsed}') &&
    leitorLateralFonte.includes("onNavigateModule('inicio')") &&
    leitorLateralFonte.includes('submitWebSearch()') &&
    leitorLateralFonte.includes('submitGoTo()'),
);

console.log(`\nmodo-app: ${passed} verificações aprovadas`);
