/**
 * Prova dos lotes 1–3 do Modo Simples: contrato de modo no core,
 * as duas caras de menu, barra inferior e destino, e os recursos
 * do Leitor simples × estudo (lote 3).
 * Roda com `npm run modo` (incluído no `npm run check`), sem rede.
 *
 * Garante: todo módulo do registro declara modo válido, o Estudo
 * enxerga todos os módulos, o Simples enxerga só a relação do
 * desenho (nenhum avançado vaza), o padrão não rebaixa quem já usa,
 * a preferência salva/trocada é respeitada, o menu simples é curto
 * sem categoria vazia, a barra simples não tem Curso/Estudos e
 * destino só-estudo no simples vira convite, nunca tela quebrada.
 */
import {
  MODO_APP_SINAIS_USO_ANTERIOR,
  MODO_APP_STORAGE_KEY,
  abasInferioresDoModo,
  categoriasMenuDoModo,
  decisaoDestinoNoModo,
  lerModoApp,
  moduloVisivelNoModo,
  modulosDoModo,
  parseModoApp,
  recursosLeitorDoModo,
  resolverModoInicial,
  salvarModoApp,
  type ModoAppStorage,
} from '../src/dalet/core/modoApp';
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

console.log(`\nmodo-app: ${passed} verificações aprovadas`);
