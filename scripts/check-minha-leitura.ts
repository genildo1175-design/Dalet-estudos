/**
 * Prova do lote 4 da Minha Biblioteca profissional — Minha
 * leitura completa (20 dez 2026): posição real do Leitor e
 * progresso real da Biblioteca reusados sem duplicar (adaptadores
 * do lote 1), capítulos lidos só por marcação real do usuário,
 * planos criados pelo usuário com progresso/retomada/conclusão,
 * calendário de dias lidos, metas pessoais e por período,
 * sequências discretas, cronograma do Professor, relatório
 * exportável e persistência neste aparelho sem tocar em outra
 * chave nem apagar dado existente.
 *
 * Roda com `npx tsx scripts/check-minha-leitura.ts`, sobre
 * armazenamento falso. Tela e celular são teste no aparelho
 * dele — aqui é prova de lógica e escrita na base nova.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

function armazenamentoFalso(entradas: Array<[string, string]>) {
  const mapa = new Map(entradas);
  return {
    mapa,
    getItem: (chave: string) => mapa.get(chave) ?? null,
    setItem: (chave: string, valor: string) => {
      mapa.set(chave, valor);
    },
    removeItem: (chave: string) => {
      mapa.delete(chave);
    },
    keys: () => [...mapa.keys()],
    key: (i: number) => [...mapa.keys()][i] ?? null,
    get length() {
      return mapa.size;
    },
  };
}

const {
  alternarCapituloLido,
  atualizarEstadoPlano,
  calendarioDoMes,
  capituloEstaLido,
  carregarMinhaLeitura,
  criarMetaPeriodo,
  criarPlano,
  cronogramaDoPlano,
  dataLocalDe,
  definirMetaDiaria,
  estadoMinhaLeituraVazio,
  estatisticasDeLeitura,
  excluirMetaPeriodo,
  excluirPlano,
  exportarRelatorioJSON,
  exportarRelatorioMarkdown,
  MINHA_LEITURA_PREFS_STORAGE_KEY,
  MINHA_LEITURA_STORAGE_KEY,
  parseMinhaLeituraEstado,
  parseMinhaLeituraPrefs,
  previsaoTerminoPlano,
  progressoDaBiblia,
  progressoDoLivro,
  progressoDoPlano,
  progressoMetaDiaria,
  progressoMetaPeriodo,
  salvarMinhaLeitura,
  semanaDe,
  sequenciasDeLeitura,
  TOTAL_CAPITULOS_BIBLIA,
} = await import('../src/dalet/minha-biblioteca/minhaLeituraPlanos.ts');
const { lerMinhaLeituraMinhaBiblioteca } = await import(
  '../src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts'
);

const HOJE = '2026-12-20'; // domingo
check('catálogo tem 66 livros e 1189 capítulos', TOTAL_CAPITULOS_BIBLIA === 1189);
check(
  'data local sai do aparelho, sem fuso inventado',
  dataLocalDe(new Date(2026, 11, 20, 23, 30)) === '2026-12-20',
);

/* ---------- posição real e progresso real, sem duplicar ---------- */

const storageComPosicao = armazenamentoFalso([
  [
    'dalet_reader_position_v1',
    JSON.stringify({
      version: 1,
      updatedAt: '2026-12-20T10:00:00.000Z',
      data: {
        bookId: 'rom',
        chapter: 8,
        translationId: 'ARC',
        selectedVerseNumber: 28,
        fontSizePx: 18,
      },
    }),
  ],
  [
    'dalet_biblioteca_leitura_v1',
    JSON.stringify({
      'classicos:mackintosh-genesis': {
        progresso: 0.4,
        favorito: false,
        atualizadoEm: 1766000000000,
      },
    }),
  ],
]);
const itensMinhaLeitura = lerMinhaLeituraMinhaBiblioteca(storageComPosicao);
const posicaoItem = itensMinhaLeitura.find(
  (i) => i.id === 'minha-leitura:posicao-leitor',
);
check(
  'posição real salva aparece para continuar (Romanos 8:28, sem progresso inventado)',
  posicaoItem?.titulo === 'Romanos 8:28' && posicaoItem.progresso === null,
);
check(
  'leitura da Biblioteca mantém porcentagem real de rolagem',
  itensMinhaLeitura.some(
    (i) => i.tipo === 'leitura' && i.progresso === 0.4,
  ),
);
const semPosicao = lerMinhaLeituraMinhaBiblioteca(armazenamentoFalso([]));
check(
  'sem posição salva, nenhuma posição é inventada',
  !semPosicao.some((i) => i.id === 'minha-leitura:posicao-leitor'),
);

/* ---------- marcação real de capítulo lido ---------- */

let estado = estadoMinhaLeituraVazio();
check(
  'estado vazio honesto: nenhum capítulo lido, nenhum plano fictício',
  progressoDaBiblia(estado).lidos === 0 && estado.planos.length === 0,
);
estado = alternarCapituloLido(estado, { bookId: 'gen', chapter: 1 }, '2026-12-18');
estado = alternarCapituloLido(estado, { bookId: 'gen', chapter: 2 }, '2026-12-19');
estado = alternarCapituloLido(estado, { bookId: 'gen', chapter: 3 }, HOJE);
check(
  'marcação real guarda capítulo e data local',
  capituloEstaLido(estado, { bookId: 'gen', chapter: 1 }) &&
    estado.capitulosLidos['gen:1'] === '2026-12-18',
);
const invalido = alternarCapituloLido(estado, { bookId: 'gen', chapter: 51 }, HOJE);
check(
  'capítulo fora do livro não marca nada',
  invalido === estado && !capituloEstaLido(estado, { bookId: 'gen', chapter: 51 }),
);
const desmarcado = alternarCapituloLido(estado, { bookId: 'gen', chapter: 3 }, HOJE);
check(
  'desmarcar tira só aquela marcação',
  !capituloEstaLido(desmarcado, { bookId: 'gen', chapter: 3 }) &&
    capituloEstaLido(desmarcado, { bookId: 'gen', chapter: 2 }),
);
const progressoGen = progressoDoLivro(estado, 'gen');
check(
  'progresso por livro sai das marcações (Gênesis 3 de 50)',
  progressoGen?.lidos === 3 && progressoGen.total === 50 && !progressoGen.completo,
);
check(
  'progresso da Bíblia conta só marcados (3 de 1189)',
  progressoDaBiblia(estado).lidos === 3 &&
    progressoDaBiblia(estado).livrosComecados === 1,
);

/* ---------- calendário e sequências das marcações reais ---------- */

const calendario = calendarioDoMes(estado, 2026, 12);
check(
  'calendário de dezembro mostra os 3 dias marcados',
  calendario.totalCapitulos === 3 &&
    calendario.diasComLeitura === 3 &&
    calendario.dias.find((d) => d.data === HOJE)?.capitulos === 1,
);
const sequencias = sequenciasDeLeitura(estado, HOJE);
check(
  'sequência atual e maior vêm dos dias marcados (3 dias seguidos)',
  sequencias.atual === 3 && sequencias.maior === 3 && sequencias.ultimoDia === HOJE,
);
const sequenciaOntem = sequenciasDeLeitura(desmarcado, HOJE);
check(
  'sem marcação hoje, sequência conta até ontem (dia não acabou)',
  sequenciaOntem.atual === 2,
);
check(
  'semana corrente é segunda a domingo',
  semanaDe(HOJE).de === '2026-12-14' && semanaDe(HOJE).ate === '2026-12-20',
);

/* ---------- metas pessoais e por período ---------- */

estado = definirMetaDiaria(estado, 2);
const metaHoje = progressoMetaDiaria(estado, HOJE);
check(
  'meta diária mede capítulos marcados hoje (1 de 2)',
  metaHoje?.feitos === 1 && metaHoje.alvo === 2 && !metaHoje.cumprida,
);
estado = alternarCapituloLido(estado, { bookId: 'gen', chapter: 4 }, HOJE);
check(
  'meta diária cumpre com marcação real de hoje',
  progressoMetaDiaria(estado, HOJE)?.cumprida === true,
);
estado = criarMetaPeriodo(
  estado,
  { rotulo: 'Ritmo da semana', periodo: 'semana', alvo: 4 },
  new Date(2026, 11, 20, 10, 0),
);
estado = criarMetaPeriodo(
  estado,
  { rotulo: 'Dezembro', periodo: 'mes', alvo: 10 },
  new Date(2026, 11, 20, 10, 1),
);
check(
  'metas por período criadas pelo usuário (semana e mês)',
  estado.metasPeriodo.length === 2 &&
    progressoMetaPeriodo(estado, estado.metasPeriodo[0], HOJE).feitos === 4 &&
    progressoMetaPeriodo(estado, estado.metasPeriodo[0], HOJE).cumprida &&
    progressoMetaPeriodo(estado, estado.metasPeriodo[1], HOJE).feitos === 4,
);
check(
  'meta por período inválida não cria nada',
  criarMetaPeriodo(estado, { rotulo: '', periodo: 'mes', alvo: 5 }) === estado,
);
const semMeta = excluirMetaPeriodo(estado, estado.metasPeriodo[0].id);
check(
  'excluir meta não apaga marcação',
  semMeta.metasPeriodo.length === 1 && progressoDaBiblia(semMeta).lidos === 4,
);

/* ---------- planos do usuário: progresso, retomada, conclusão ---------- */

estado = criarPlano(
  estado,
  {
    nome: 'Começo de Gênesis',
    segmentos: [{ bookId: 'gen', de: 1, ate: 6 }],
    capitulosPorDia: 2,
    dataInicio: '2026-12-21',
  },
  new Date(2026, 11, 20, 11, 0),
);
check('plano criado pelo usuário entra em andamento', estado.planos.length === 1);
const planoGen = estado.planos[0];
const progressoPlano = progressoDoPlano(estado, planoGen);
check(
  'progresso do plano pelas marcações (4 de 6, próximo Gênesis 5)',
  progressoPlano.lidos === 4 &&
    progressoPlano.total === 6 &&
    progressoPlano.proximo?.bookId === 'gen' &&
    progressoPlano.proximo.chapter === 5 &&
    !progressoPlano.concluido,
);
check(
  'plano sem nome ou sem trecho válido não é criado',
  criarPlano(estado, { nome: '', segmentos: [{ bookId: 'gen', de: 1, ate: 2 }], capitulosPorDia: 1 }) === estado &&
    criarPlano(estado, { nome: 'X', segmentos: [{ bookId: 'gen', de: 60, ate: 61 }], capitulosPorDia: 1 }) === estado,
);
let estadoConcluido = alternarCapituloLido(estado, { bookId: 'gen', chapter: 5 }, HOJE);
estadoConcluido = alternarCapituloLido(estadoConcluido, { bookId: 'gen', chapter: 6 }, HOJE);
check(
  'plano conclui só quando todos os capítulos estão marcados',
  progressoDoPlano(estadoConcluido, planoGen).concluido &&
    progressoDoPlano(estadoConcluido, planoGen).proximo === null,
);
const pausado = atualizarEstadoPlano(estado, planoGen.id, 'pausado');
check(
  'pausar e arquivar plano guardam o estado escolhido',
  pausado.planos[0].estado === 'pausado' &&
    atualizarEstadoPlano(pausado, planoGen.id, 'arquivado').planos[0].estado ===
      'arquivado',
);
const semPlano = excluirPlano(estado, planoGen.id);
check(
  'excluir plano não apaga capítulo marcado',
  semPlano.planos.length === 0 && progressoDaBiblia(semPlano).lidos === 4,
);

/* ---------- Professor: tema, vários planos, cronograma ---------- */

estado = criarPlano(
  estado,
  {
    nome: 'Fé nos Evangelhos',
    tema: 'Fé',
    segmentos: [
      { bookId: 'mat', de: 1, ate: 2 },
      { bookId: 'joa', de: 1, ate: 1 },
    ],
    capitulosPorDia: 1,
    dataInicio: '2026-12-21', // segunda
    diasSemana: [1, 3, 5], // seg, qua, sex
  },
  new Date(2026, 11, 20, 11, 5),
);
check(
  'vários planos ao mesmo tempo, com tema guardado',
  estado.planos.length === 2 && estado.planos[1].tema === 'Fé',
);
const planoTema = estado.planos[1];
const cronograma = cronogramaDoPlano(planoTema, HOJE);
check(
  'cronograma respeita dias da semana escolhidos (seg/qua/sex)',
  cronograma.length === 3 &&
    cronograma[0].data === '2026-12-21' &&
    cronograma[1].data === '2026-12-23' &&
    cronograma[2].data === '2026-12-25' &&
    previsaoTerminoPlano(planoTema, HOJE) === '2026-12-25',
);
check(
  'cronograma é previsão: não marca capítulo nenhum',
  !capituloEstaLido(estado, { bookId: 'mat', chapter: 1 }),
);
const cronogramaSemData = cronogramaDoPlano(
  { ...planoGen, dataInicio: null },
  HOJE,
);
check(
  'plano sem data de início prevê a partir de hoje, declarado',
  cronogramaSemData[0].data === HOJE && cronogramaSemData.length === 3,
);

/* ---------- relatório e estatísticas reais exportáveis ---------- */

const stats = estatisticasDeLeitura(estado, HOJE);
check(
  'estatísticas reais: capítulos, dias, sequências e planos',
  stats.capitulosLidos === 4 &&
    stats.diasComLeitura === 3 &&
    stats.sequenciaAtual === 3 &&
    stats.capitulosHoje === 2 &&
    stats.planosAtivos === 2 &&
    stats.porLivro.length === 1,
);
const relatorioMd = exportarRelatorioMarkdown(estado, HOJE);
check(
  'relatório .md traz resumo, metas, planos e progresso por livro',
  relatorioMd.includes('# Minha leitura — Dalet Estudos') &&
    relatorioMd.includes('4 de 1189') &&
    relatorioMd.includes('Ritmo da semana') &&
    relatorioMd.includes('Fé nos Evangelhos') &&
    relatorioMd.includes('tema: Fé') &&
    relatorioMd.includes('Gênesis: 4 de 50'),
);
const relatorioJson = JSON.parse(exportarRelatorioJSON(estado, HOJE)) as {
  armazenamento: string;
  capitulosLidos: Array<{ referencia: string; marcadoEm: string }>;
  planos: Array<{ nome: string; progresso: { lidos: number } }>;
};
check(
  'relatório .json declara neste aparelho e traz marcações reais',
  relatorioJson.armazenamento === 'neste-aparelho' &&
    relatorioJson.capitulosLidos.length === 4 &&
    relatorioJson.capitulosLidos[0].referencia === 'Gênesis 1' &&
    relatorioJson.planos.length === 2,
);

/* ---------- persistência sem tocar em outra base ---------- */

const storage = armazenamentoFalso([
  ['dalet_reader_position_v1', '{"version":1,"data":{"bookId":"rom","chapter":8}}'],
  ['dalet_biblioteca_leitura_v1', '{"x":{"progresso":0.4}}'],
  ['dalet_caderno_v1', '{"versao":1,"entradas":[]}'],
]);
check('salvar grava só a base nova', salvarMinhaLeitura(storage, estado));
check(
  'nenhuma chave existente é apagada ou alterada',
  storage.mapa.get('dalet_reader_position_v1') ===
    '{"version":1,"data":{"bookId":"rom","chapter":8}}' &&
    storage.mapa.get('dalet_biblioteca_leitura_v1') ===
      '{"x":{"progresso":0.4}}' &&
    storage.mapa.get('dalet_caderno_v1') === '{"versao":1,"entradas":[]}' &&
    storage.mapa.has(MINHA_LEITURA_STORAGE_KEY),
);
const relido = carregarMinhaLeitura(storage);
check(
  'reabrir relê marcações, planos e metas como o usuário deixou',
  progressoDaBiblia(relido).lidos === 4 &&
    relido.planos.length === 2 &&
    relido.planos[1].tema === 'Fé' &&
    relido.metaDiaria === 2 &&
    relido.metasPeriodo.length === 2,
);
const quebrado = parseMinhaLeituraEstado(
  JSON.stringify({
    capitulosLidos: {
      'gen:1': '2026-12-18',
      'gen:99': '2026-12-18',
      'xxx:1': '2026-12-18',
      'exo:1': 'data-quebrada',
    },
    planos: [
      { id: 'p1', nome: 'Ok', segmentos: [{ bookId: 'gen', de: 1, ate: 2 }] },
      { id: 'p2', nome: 'Sem trecho', segmentos: [{ bookId: 'xxx', de: 1, ate: 2 }] },
    ],
    metaDiaria: 999,
    metasPeriodo: [{ id: 'm1', rotulo: 'X', periodo: 'ano', alvo: 3 }],
  }),
);
check(
  'dado quebrado é saneado sem inventar valor',
  Object.keys(quebrado.capitulosLidos).length === 1 &&
    quebrado.planos.length === 1 &&
    quebrado.metaDiaria === null &&
    quebrado.metasPeriodo.length === 0,
);
check(
  'chave ausente ou quebrada vira estado vazio honesto',
  parseMinhaLeituraEstado(null).planos.length === 0 &&
    parseMinhaLeituraEstado('{quebrado').planos.length === 0,
);

/* ---------- nível progressivo persistido ---------- */

check(
  'nível persiste e valor inválido volta ao padrão do modo',
  parseMinhaLeituraPrefs('{"nivel":"professor"}', { nivel: 'basico' }).nivel ===
    'professor' &&
    parseMinhaLeituraPrefs('{"nivel":"inventado"}', { nivel: 'estudante' })
      .nivel === 'estudante' &&
    MINHA_LEITURA_PREFS_STORAGE_KEY === 'dalet-minha-leitura-prefs-v1',
);

/* ---------- tela ligada, core intocado ---------- */

const view = readFileSync(
  new URL('../src/dalet/minha-biblioteca/MinhaLeituraView.tsx', import.meta.url),
  'utf8',
);
const modulo = readFileSync(
  new URL('../src/dalet/modules/BibliotecaBiblicaModule.tsx', import.meta.url),
  'utf8',
);
check(
  'tela mostra selo honesto e níveis, sem promessa de nuvem',
  view.includes('sem conta e sem sincronização') &&
    view.includes('<SeletorNivelMinhaBiblioteca') &&
    view.includes('opcoes={NIVEIS_MINHA_LEITURA}') &&
    !view.includes('na nuvem'),
);
check(
  'aba Minha leitura usa a tela nova e abre mesmo com catálogo carregando',
  modulo.includes('<MinhaLeituraView') &&
    modulo.indexOf("aba === 'minha-leitura' ? (") <
      modulo.indexOf(') : erroCatalogo ? (', modulo.indexOf('<MinhaLeituraView')),
);
check(
  'capas e progresso real da Biblioteca preservados no módulo',
  modulo.includes('Continuar lendo') &&
    modulo.includes('Concluídas ({minhaLeitura.terminados.length})') &&
    modulo.includes('% lido'),
);
check(
  'alvos de toque de 48px na tela nova',
  view.includes('min-h-[48px]') && view.includes('min-w-[48px]'),
);

console.log(`\n${passed} verificações de Minha leitura aprovadas.`);
