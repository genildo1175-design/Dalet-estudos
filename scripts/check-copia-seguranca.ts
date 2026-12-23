/**
 * Prova do lote 7 da Minha Biblioteca profissional — cópia de
 * segurança local (20 dez 2026): exportar e importar Favoritos,
 * Anotações, Minha leitura e Histórico num arquivo único, com
 * nível e preferências, conferência antes de gravar, juntar sem
 * duplicar, substituir com o que não está no arquivo apagado,
 * arquivo inválido/corrompido/outra versão sem gravar nada e
 * ida e volta sem perda nem duplicação.
 *
 * Roda com `npx tsx scripts/check-copia-seguranca.ts`, sobre
 * armazenamento falso. Baixar arquivo, escolher arquivo no
 * celular e largura estreita são teste no aparelho dele — aqui é
 * prova de lógica, escrita, resumo e fiação das quatro telas.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

function armazenamentoFalso(entradas: Array<[string, string]> = []) {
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
  };
}

const copia = await import(
  '../src/dalet/minha-biblioteca/copiaSeguranca.ts'
);
const {
  CHAVES_COPIA_SEGURANCA,
  conferirArquivoCopiaSeguranca,
  importarCopiaSeguranca,
  lerDadosCopiaSeguranca,
  mesclarDadosCopiaSeguranca,
  montarArquivoCopiaSeguranca,
  nomeArquivoCopiaSeguranca,
  resumirDadosCopiaSeguranca,
} = copia;

const J = (v: unknown) => JSON.stringify(v);

/** Aparelho de origem com dado realista dos quatro submódulos. */
function aparelhoOrigem() {
  return armazenamentoFalso([
    [
      'dalet_caderno_v1',
      J({
        versao: 1,
        entradas: [
          {
            id: 'nota-1',
            tipo: 'anotacao',
            titulo: 'Graça',
            corpo: 'Texto da anotação',
            referencia: 'Romanos 8:28',
            bookId: 'rom',
            chapter: 8,
            verse: 28,
            tags: ['fé'],
            pasta: 'Estudos',
            criadoEm: '2026-12-01T10:00:00.000Z',
            atualizadoEm: '2026-12-02T10:00:00.000Z',
            origem: 'caderno',
          },
          {
            id: 'legado:favorito:rom:8:28',
            tipo: 'favorito',
            titulo: 'Romanos 8:28',
            corpo: 'observação do favorito',
            referencia: 'Romanos 8:28',
            bookId: 'rom',
            chapter: 8,
            verse: 28,
            tags: ['colecao/promessas'],
            pasta: 'Promessas',
            criadoEm: '2026-12-01T10:00:00.000Z',
            atualizadoEm: '2026-12-03T10:00:00.000Z',
            origem: 'dalet_reader_favorites_v1',
            extra: { legadoAtualizadoEm: '2026-12-01T10:00:00.000Z' },
          },
          {
            id: 'lixo-1',
            tipo: 'anotacao',
            titulo: 'Na lixeira',
            corpo: 'restaurável',
            criadoEm: '2026-12-01T10:00:00.000Z',
            atualizadoEm: '2026-12-01T10:00:00.000Z',
            excluidoEm: '2026-12-04T10:00:00.000Z',
            origem: 'caderno',
          },
        ],
        pastas: ['Estudos'],
        etiquetas: ['fé'],
        colecoes: [
          {
            id: 'col-1',
            nome: 'Promessas',
            tipo: 'favorito',
            etiqueta: 'colecao/promessas',
            termo: '',
          },
        ],
        tumulosLegado: ['legado:nota:apagada'],
        migradoEm: '2026-12-01T10:00:00.000Z',
      }),
    ],
    [
      'dalet_reader_favorites_v1',
      J({
        version: 1,
        updatedAt: '2026-12-03T10:00:00.000Z',
        data: {
          'rom:8:28': {
            bookId: 'rom',
            chapter: 8,
            verse: 28,
            reference: 'Romanos 8:28',
            createdAt: '2026-12-01T10:00:00.000Z',
          },
        },
      }),
    ],
    [
      'dalet_reader_notes_v1',
      J({
        version: 1,
        data: {
          'gen:1:1': {
            key: 'gen:1:1',
            reference: 'Gênesis 1:1',
            text: 'nota no versículo',
            updatedAt: '2026-12-02T10:00:00.000Z',
          },
        },
      }),
    ],
    ['dalet_reader_highlights_v1', J({ version: 1, data: { 'gen:1:2': 'gold' } })],
    [
      'dalet_reader_history_v1',
      J({
        version: 1,
        data: [
          {
            bookId: 'rom',
            chapter: 8,
            verse: 28,
            translationId: 'ARC',
            reference: 'Romanos 8:28',
            visitedAt: '2026-12-05T10:00:00.000Z',
          },
        ],
      }),
    ],
    [
      'dalet_reader_position_v1',
      J({
        version: 1,
        updatedAt: '2026-12-05T11:00:00.000Z',
        data: {
          bookId: 'rom',
          chapter: 8,
          selectedVerseNumber: 28,
          translationId: 'ARC',
        },
      }),
    ],
    [
      'dalet_biblioteca_leitura_v1',
      J({
        'leitura-a': { progresso: 0.5, favorito: true, atualizadoEm: 1000 },
        'leitura-b': { progresso: 1, favorito: false, atualizadoEm: 2000 },
      }),
    ],
    ['dalet_commentary_favorites_v1', J(['henry-genesis-1'])],
    ['dalet-shell-favoritos-v1', J(['strong'])],
    [
      'dalet-shell-recentes-v1',
      J([
        {
          id: 'rec-1',
          title: 'Atlas',
          reference: 'Atlas',
          discipline: 'Geografia',
          moduleId: 'atlas-biblico',
          timeLabel: 'Agora',
        },
      ]),
    ],
    ['dalet_busca_recentes_v1', J(['graça', 'aliança'])],
    [
      'dalet-minha-leitura-v1',
      J({
        versao: 1,
        capitulosLidos: { 'gen:1': '2026-12-01', 'gen:2': '2026-12-02' },
        planos: [
          {
            id: 'plano-1',
            nome: 'Gênesis em janeiro',
            tema: '',
            segmentos: [{ bookId: 'gen', de: 1, ate: 50 }],
            capitulosPorDia: 2,
            dataInicio: '2027-01-01',
            diasSemana: null,
            estado: 'ativo',
            criadoEm: '2026-12-01T10:00:00.000Z',
          },
        ],
        metaDiaria: 3,
        metasPeriodo: [
          {
            id: 'meta-1',
            rotulo: 'Semana',
            periodo: 'semana',
            alvo: 10,
            criadoEm: '2026-12-01T10:00:00.000Z',
          },
        ],
      }),
    ],
    ['dalet-minha-biblioteca-nivel-v1', J({ nivel: 'professor' })],
    [
      'dalet-favoritos-prefs-v1',
      J({ nivel: 'professor', ordenacao: 'referencia' }),
    ],
    ['dalet-anotacoes-prefs-v1', J({ nivel: 'professor', ordenacao: 'titulo' })],
    ['dalet-minha-leitura-prefs-v1', J({ nivel: 'professor' })],
    [
      'dalet-historico-prefs-v1',
      J({ nivel: 'professor', retencaoDias: 90 }),
    ],
    [
      'dalet_commentary_notes:henry-genesis-1',
      J({ noteText: 'nota no comentário', updatedAt: '2026-12-02T10:00:00.000Z' }),
    ],
    // Fora da Minha Biblioteca: nunca entra na cópia.
    ['dalet-modo-app-v1', J({ modo: 'estudo' })],
    ['dalet-tema-v1', J({ tema: 'oliva' })],
    ['outra-coisa', 'segredo-que-nao-e-da-biblioteca'],
  ]);
}

/* ---------- exportar: lista fechada, versão e data ---------- */

{
  const origem = aparelhoOrigem();
  const { arquivo, corrompidas } = montarArquivoCopiaSeguranca(
    origem,
    new Date('2026-12-20T23:17:00.000Z'),
  );
  check(
    'arquivo único com formato, versão e data',
    arquivo.formato === 'dalet-minha-biblioteca' &&
      arquivo.versao === 1 &&
      arquivo.exportadoEm === '2026-12-20T23:17:00.000Z' &&
      corrompidas.length === 0,
  );
  check(
    'nome do arquivo com data legível',
    nomeArquivoCopiaSeguranca(new Date(2026, 11, 20)) ===
      'dalet-minha-biblioteca-2026-12-20.json',
  );
  const texto = J(arquivo);
  check(
    'nada de fora da Minha Biblioteca entra na cópia',
    !texto.includes('dalet-modo-app-v1') &&
      !texto.includes('dalet-tema-v1') &&
      !texto.includes('segredo-que-nao-e-da-biblioteca'),
  );
  check(
    'quatro submódulos, nível e preferências dentro da cópia',
    'dalet_caderno_v1' in arquivo.dados &&
      'dalet_reader_favorites_v1' in arquivo.dados &&
      'dalet-minha-leitura-v1' in arquivo.dados &&
      'dalet_reader_history_v1' in arquivo.dados &&
      'dalet-minha-biblioteca-nivel-v1' in arquivo.dados &&
      'dalet-historico-prefs-v1' in arquivo.dados &&
      'dalet_commentary_notes:henry-genesis-1' in arquivo.dados,
  );
  const resumo = resumirDadosCopiaSeguranca(
    arquivo.dados,
    arquivo.exportadoEm,
  );
  check(
    'resumo por submódulo como as telas mostram, sem duplicar espelho',
    resumo.favoritos >= 3 &&
      resumo.anotacoes >= 2 &&
      resumo.capitulosMarcados === 2 &&
      resumo.planos === 1 &&
      resumo.metas === 2 &&
      resumo.leiturasBiblioteca === 2 &&
      resumo.temPosicaoLeitura &&
      resumo.historico >= 3 &&
      resumo.nivel === 'professor' &&
      resumo.temPreferencias,
  );
}

/* ---------- ida e volta sem perda nem duplicação ---------- */

{
  const origem = aparelhoOrigem();
  const { arquivo } = montarArquivoCopiaSeguranca(origem);
  const textoArquivo = J(arquivo);

  // Aparelho novo e vazio: substituir traz tudo de volta.
  const destino = armazenamentoFalso([
    ['dalet-modo-app-v1', J({ modo: 'simples' })],
  ]);
  const conferencia = conferirArquivoCopiaSeguranca(textoArquivo);
  check('conferência aceita a cópia exportada', conferencia.ok);
  if (!conferencia.ok) throw new Error('conferência deveria aceitar');
  const resultado = importarCopiaSeguranca(
    destino,
    conferencia.arquivo,
    'substituir',
  );
  check('importar em aparelho vazio grava', resultado.ok);
  const volta = lerDadosCopiaSeguranca(destino).dados;
  check(
    'ida e volta sem perda: mesmos dados da Minha Biblioteca',
    J(volta) === J(arquivo.dados),
  );
  check(
    'ida e volta não toca o que é de fora da Minha Biblioteca',
    destino.mapa.get('dalet-modo-app-v1') === J({ modo: 'simples' }),
  );

  // Juntar a mesma cópia de novo: nada duplica.
  const deNovo = importarCopiaSeguranca(destino, conferencia.arquivo, 'juntar');
  const depois = lerDadosCopiaSeguranca(destino).dados;
  // O Caderno saneado completa campos vazios na mescla; o que
  // importa é não duplicar: mesmo resumo e juntar outra vez
  // devolve exatamente o mesmo resultado.
  const resumoAntes = resumirDadosCopiaSeguranca(arquivo.dados, '');
  const resumoDepois = resumirDadosCopiaSeguranca(depois, '');
  importarCopiaSeguranca(destino, conferencia.arquivo, 'juntar');
  const terceira = lerDadosCopiaSeguranca(destino).dados;
  check(
    'juntar a mesma cópia de novo não duplica nada',
    deNovo.ok &&
      J(resumoDepois) === J(resumoAntes) &&
      J(terceira) === J(depois),
  );
}

/* ---------- juntar com dado diferente, sem apagar ---------- */

{
  const origem = aparelhoOrigem();
  const { arquivo } = montarArquivoCopiaSeguranca(origem);
  const destino = armazenamentoFalso([
    [
      'dalet_caderno_v1',
      J({
        versao: 1,
        entradas: [
          {
            id: 'nota-local',
            tipo: 'anotacao',
            titulo: 'Só aqui',
            corpo: 'não pode sumir ao juntar',
            criadoEm: '2026-12-10T10:00:00.000Z',
            atualizadoEm: '2026-12-10T10:00:00.000Z',
            origem: 'caderno',
          },
          {
            // Mesmo id da cópia, editado depois aqui: fica o daqui.
            id: 'nota-1',
            tipo: 'anotacao',
            titulo: 'Graça (editada aqui)',
            corpo: 'versão mais recente deste aparelho',
            criadoEm: '2026-12-01T10:00:00.000Z',
            atualizadoEm: '2026-12-15T10:00:00.000Z',
            origem: 'caderno',
          },
        ],
        pastas: ['Local'],
        etiquetas: [],
        colecoes: [],
        tumulosLegado: [],
        migradoEm: null,
      }),
    ],
    [
      'dalet_biblioteca_leitura_v1',
      J({ 'leitura-a': { progresso: 0.9, favorito: false, atualizadoEm: 500 } }),
    ],
    [
      'dalet-minha-leitura-v1',
      J({
        versao: 1,
        capitulosLidos: { 'gen:1': '2026-11-01', 'exo:1': '2026-12-10' },
        planos: [],
        metaDiaria: null,
        metasPeriodo: [],
      }),
    ],
    ['dalet_busca_recentes_v1', J(['GRAÇA', 'fé'])],
    ['dalet-minha-biblioteca-nivel-v1', J({ nivel: 'basico' })],
  ]);
  const resultado = importarCopiaSeguranca(destino, arquivo, 'juntar');
  const dados = lerDadosCopiaSeguranca(destino).dados;
  const caderno = dados['dalet_caderno_v1'] as {
    entradas: Array<{ id: string; titulo: string }>;
    pastas: string[];
  };
  check(
    'juntar mantém o que só estava aqui e traz o da cópia',
    resultado.ok &&
      caderno.entradas.some((e) => e.id === 'nota-local') &&
      caderno.entradas.some((e) => e.id === 'lixo-1') &&
      caderno.pastas.includes('Local') &&
      caderno.pastas.includes('Estudos'),
  );
  check(
    'conflito do mesmo registro fica com o mais recente',
    caderno.entradas.find((e) => e.id === 'nota-1')?.titulo ===
      'Graça (editada aqui)',
  );
  const progresso = dados['dalet_biblioteca_leitura_v1'] as Record<
    string,
    { progresso: number; favorito: boolean }
  >;
  check(
    'progresso juntado sem perda: maior avanço e favorito dos dois lados',
    progresso['leitura-a'].progresso === 0.9 &&
      progresso['leitura-a'].favorito === true &&
      progresso['leitura-b'].progresso === 1,
  );
  const leitura = dados['dalet-minha-leitura-v1'] as {
    capitulosLidos: Record<string, string>;
    planos: unknown[];
    metaDiaria: number | null;
  };
  check(
    'capítulos juntados sem duplicar, plano e meta da cópia entram',
    leitura.capitulosLidos['gen:1'] === '2026-11-01' &&
      leitura.capitulosLidos['gen:2'] === '2026-12-02' &&
      leitura.capitulosLidos['exo:1'] === '2026-12-10' &&
      leitura.planos.length === 1 &&
      leitura.metaDiaria === 3,
  );
  check(
    'buscas juntadas sem repetir termo',
    J(dados['dalet_busca_recentes_v1']) ===
      J(['GRAÇA', 'fé', 'aliança']),
  );
  check(
    'juntar não troca nível nem preferências deste aparelho',
    (dados['dalet-minha-biblioteca-nivel-v1'] as { nivel: string }).nivel ===
      'basico',
  );
}

/* ---------- substituir apaga o que não está no arquivo ---------- */

{
  const origem = aparelhoOrigem();
  const { arquivo } = montarArquivoCopiaSeguranca(origem);
  const destino = armazenamentoFalso([
    ['dalet_study_notes_v1', J([{ id: 'velha', title: 'Velha', body: 'x' }])],
    ['dalet_reader_favorites', J({ 'gen:1:1': { reference: 'Gênesis 1:1' } })],
    [
      'dalet_biblical_reader_v1',
      J({
        version: 1,
        data: {
          favorites: { 'exo:1:1': { reference: 'Êxodo 1:1' } },
          settings: { fonte: 18 },
        },
      }),
    ],
    ['dalet_exegesis_notes:gen:1:1', J({ campo: 'velho' })],
    ['dalet-tema-v1', J({ tema: 'oliva' })],
  ]);
  const resultado = importarCopiaSeguranca(destino, arquivo, 'substituir');
  check(
    'substituir apaga chave da Minha Biblioteca fora do arquivo',
    resultado.ok && !destino.mapa.has('dalet_study_notes_v1'),
  );
  check(
    'substituir apaga espelho antigo e nota por prefixo fora do arquivo',
    !destino.mapa.has('dalet_reader_favorites') &&
      !destino.mapa.has('dalet_exegesis_notes:gen:1:1'),
  );
  const monolito = JSON.parse(
    destino.mapa.get('dalet_biblical_reader_v1') ?? '{}',
  ) as { data: Record<string, unknown> };
  check(
    'substituir tira o campo da Minha Biblioteca do monolito e preserva o resto',
    !('favorites' in monolito.data) &&
      J(monolito.data.settings) === J({ fonte: 18 }),
  );
  check(
    'substituir não toca chave de fora da Minha Biblioteca',
    destino.mapa.get('dalet-tema-v1') === J({ tema: 'oliva' }),
  );
}

/* ---------- espelho antigo só sem a chave atual ---------- */

{
  const soEspelho = armazenamentoFalso([
    [
      'dalet_reader_favorites',
      J({ 'gen:1:1': { bookId: 'gen', chapter: 1, verse: 1, reference: 'Gênesis 1:1' } }),
    ],
    [
      'dalet_biblical_reader_state',
      J({ history: [{ bookId: 'gen', chapter: 1 }], settings: { x: 1 } }),
    ],
  ]);
  const { arquivo } = montarArquivoCopiaSeguranca(soEspelho);
  check(
    'espelho antigo sai na chave atual, sem arrastar o resto do monolito',
    'dalet_reader_favorites_v1' in arquivo.dados &&
      'dalet_reader_history_v1' in arquivo.dados &&
      !J(arquivo).includes('settings'),
  );
  const comAtual = armazenamentoFalso([
    ['dalet_reader_favorites_v1', J({ version: 1, data: {} })],
    ['dalet_reader_favorites', J({ 'gen:1:1': { reference: 'velho' } })],
  ]);
  const copiaAtual = montarArquivoCopiaSeguranca(comAtual).arquivo;
  check(
    'com a chave atual, espelho antigo ignorado como na leitura de hoje',
    J(copiaAtual.dados['dalet_reader_favorites_v1']) ===
      J({ version: 1, data: {} }),
  );
}

/* ---------- arquivo inválido, corrompido e outra versão ---------- */

{
  const destino = aparelhoOrigem();
  const antes = new Map(destino.mapa);
  const casos: Array<[string, string]> = [
    ['texto que não é JSON', 'isto não é uma cópia {'],
    ['JSON de outra coisa', J({ formato: 'outro-app', versao: 1, dados: {} })],
    [
      'outra versão',
      J({ formato: 'dalet-minha-biblioteca', versao: 99, dados: {} }),
    ],
    [
      'sem dados',
      J({ formato: 'dalet-minha-biblioteca', versao: 1 }),
    ],
    [
      'dado de fora da Minha Biblioteca',
      J({
        formato: 'dalet-minha-biblioteca',
        versao: 1,
        dados: { 'dalet-tema-v1': { tema: 'x' } },
      }),
    ],
    [
      'parte corrompida (forma errada)',
      J({
        formato: 'dalet-minha-biblioteca',
        versao: 1,
        dados: { 'dalet_busca_recentes_v1': { nao: 'é lista' } },
      }),
    ],
    [
      'Caderno corrompido',
      J({
        formato: 'dalet-minha-biblioteca',
        versao: 1,
        dados: { dalet_caderno_v1: { versao: 1, entradas: [{ semId: true }] } },
      }),
    ],
  ];
  for (const [nome, texto] of casos) {
    const conferencia = conferirArquivoCopiaSeguranca(texto);
    check(
      `arquivo inválido recusado com estado honesto: ${nome}`,
      !conferencia.ok &&
        conferencia.erro.includes('Nada foi gravado') &&
        J([...destino.mapa]) === J([...antes]),
    );
  }
}

/* ---------- gravação recusada volta o que estava ---------- */

{
  const origem = aparelhoOrigem();
  const { arquivo } = montarArquivoCopiaSeguranca(origem);
  const destino = armazenamentoFalso([
    ['dalet_busca_recentes_v1', J(['antes'])],
  ]);
  const setItemOriginal = destino.setItem;
  let gravacoes = 0;
  destino.setItem = (chave: string, valor: string) => {
    gravacoes += 1;
    if (gravacoes === 3) throw new Error('cheio');
    setItemOriginal(chave, valor);
  };
  const resultado = importarCopiaSeguranca(destino, arquivo, 'substituir');
  check(
    'aparelho recusando no meio: erro honesto e volta o que estava',
    !resultado.ok &&
      destino.mapa.get('dalet_busca_recentes_v1') === J(['antes']) &&
      destino.mapa.size === 1,
  );
}

/* ---------- corrompido neste aparelho declarado na exportação ---------- */

{
  const aparelho = armazenamentoFalso([
    ['dalet_busca_recentes_v1', '{quebrado'],
    ['dalet-shell-favoritos-v1', J(['strong'])],
  ]);
  const { arquivo, corrompidas } = montarArquivoCopiaSeguranca(aparelho);
  check(
    'parte ilegível deste aparelho fica fora e é declarada',
    corrompidas.includes('dalet_busca_recentes_v1') &&
      !('dalet_busca_recentes_v1' in arquivo.dados) &&
      'dalet-shell-favoritos-v1' in arquivo.dados,
  );
}

/* ---------- mescla pura e lista fechada ---------- */

{
  check(
    'lista fechada cobre os quatro submódulos, nível e preferências',
    CHAVES_COPIA_SEGURANCA.length === 20 &&
      CHAVES_COPIA_SEGURANCA.some((c) => c.chave === 'dalet_caderno_v1') &&
      CHAVES_COPIA_SEGURANCA.some(
        (c) => c.chave === 'dalet-minha-biblioteca-nivel-v1',
      ),
  );
  const mesclado = mesclarDadosCopiaSeguranca(
    { 'dalet-shell-recentes-v1': [{ id: 'a' }, { id: 'b' }] },
    { 'dalet-shell-recentes-v1': [{ id: 'b' }, { id: 'c' }] },
  );
  check(
    'módulos recentes juntados sem duplicar, no teto de hoje',
    J(mesclado['dalet-shell-recentes-v1']) ===
      J([{ id: 'a' }, { id: 'b' }, { id: 'c' }]),
  );
}

/* ---------- fiação das quatro telas, sem tocar o core ---------- */

{
  const ler = (caminho: string) => readFileSync(caminho, 'utf8');
  const tela = ler('src/dalet/minha-biblioteca/CopiaSegurancaMinhaBiblioteca.tsx');
  check(
    'tela com exportar, conferir antes de gravar, juntar e substituir confirmado',
    tela.includes('Exportar cópia') &&
      tela.includes('Confira antes de gravar') &&
      tela.includes('Juntar sem duplicar') &&
      tela.includes('Sim, substituir tudo') &&
      tela.includes('sem conta, tudo fica só neste aparelho'),
  );
  check(
    'cópia aparece em todos os níveis, detalhe maior fora do Básico',
    tela.includes("nivel !== 'basico'") &&
      !tela.includes("nivel === 'professor' ? ("),
  );
  const telas: Array<[string, string]> = [
    ['Favoritos', 'src/dalet/minha-biblioteca/FavoritosView.tsx'],
    ['Histórico', 'src/dalet/minha-biblioteca/HistoricoView.tsx'],
    ['Minha leitura', 'src/dalet/minha-biblioteca/MinhaLeituraView.tsx'],
    ['Anotações', 'src/dalet/modules/NotasEstudoModule.tsx'],
  ];
  for (const [nome, caminho] of telas) {
    const texto = ler(caminho);
    check(
      `${nome}: cópia de segurança na tela e relê ao importar`,
      texto.includes('<CopiaSegurancaMinhaBiblioteca') &&
        texto.includes('EVENTO_COPIA_IMPORTADA'),
    );
  }
  check(
    'nível e capas da Biblioteca relêem ao importar',
    ler('src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx').includes(
      'EVENTO_COPIA_IMPORTADA',
    ) &&
      ler('src/dalet/modules/BibliotecaBiblicaModule.tsx').includes(
        'EVENTO_COPIA_IMPORTADA',
      ),
  );
  const logica = ler('src/dalet/minha-biblioteca/copiaSeguranca.ts');
  check(
    'sem bastidores nem promessa de nuvem na tela do usuário',
    !/piloto|lote a lote/i.test(tela) &&
      tela.includes('sem conta') &&
      logica.includes('NÃO é sincronização nem nuvem'),
  );
}

console.log(`\nCópia de segurança da Minha Biblioteca: ${passed} verificações ok.`);
