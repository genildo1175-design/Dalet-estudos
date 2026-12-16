/**
 * Prova do lote 1 do Modo Simples: contrato de modo no core.
 * Roda com `npm run modo` (incluído no `npm run check`), sem rede.
 *
 * Garante: todo módulo do registro declara modo válido, o Estudo
 * enxerga todos os módulos, o Simples enxerga só a relação do
 * desenho (nenhum avançado vaza), o padrão não rebaixa quem já usa
 * e a preferência salva/trocada é respeitada.
 */
import {
  MODO_APP_SINAIS_USO_ANTERIOR,
  MODO_APP_STORAGE_KEY,
  lerModoApp,
  moduloVisivelNoModo,
  modulosDoModo,
  parseModoApp,
  resolverModoInicial,
  salvarModoApp,
  type ModoAppStorage,
} from '../src/dalet/core/modoApp';
import { DALET_MODULES } from '../src/dalet/core/modulesRegistry';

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

console.log(`\nmodo-app: ${passed} verificações aprovadas`);
