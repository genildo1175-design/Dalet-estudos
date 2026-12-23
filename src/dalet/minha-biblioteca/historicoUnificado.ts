/**
 * Minha Biblioteca profissional — Histórico unificado e
 * privacidade (lote 5, 20 dez 2026): lógica pura e escrita da
 * tela de Histórico dentro da Workspace.
 *
 * Uma tela só reúne as quatro fontes reais que já existem neste
 * aparelho, lidas pelos adaptadores do lote 1 (sem base nova e
 * sem duplicar):
 * - passagens consultadas no Leitor (`dalet_reader_history_v1`,
 *   máx. 30, sem repetir livro:capítulo);
 * - leituras realizadas na Biblioteca
 *   (`dalet_biblioteca_leitura_v1`, as 12 mais recentes com data);
 * - buscas recentes da busca universal
 *   (`dalet_busca_recentes_v1`, só o termo, sem data guardada);
 * - módulos recentes da casca (`dalet-shell-recentes-v1`, máx. 4,
 *   sem data guardada).
 * Passagem consultada e leitura realizada são coisas diferentes
 * e a tela as separa pelo tipo, nunca mistura os dois nomes.
 *
 * Privacidade, só neste aparelho, sem conta e sem sincronização:
 * - remover um registro tira ele da fonte real dele;
 * - limpar por fonte e limpar tudo só por confirmação do usuário;
 * - remover/limpar LEITURA não apaga progresso nem favorito: só
 *   zera a data de "recente" dela, então ela sai do histórico e
 *   continua em Minha leitura e Favoritos como estava;
 * - nenhuma chave é apagada: limpar grava a lista vazia na mesma
 *   chave (histórico legado do Leitor continua onde estava, mas a
 *   chave atual vazia manda na leitura, como já acontece hoje);
 * - os 3 recentes de exemplo semeados da casca saem sem tocar em
 *   nenhum recente real do usuário;
 * - retenção configurável real: o usuário escolhe guardar só os
 *   últimos 7/30/90/365 dias (ou sem limite) e o que tem data
 *   mais antiga sai das fontes com data (passagens e leituras).
 *   Buscas e módulos não guardam data, então a retenção não os
 *   alcança — a tela diz isso, em vez de fingir que apaga.
 *
 * Níveis progressivos, sem função fictícia:
 * - `basico`: lista cronológica reunida, busca, abrir, remover
 *   registro e limpar por fonte/tudo com confirmação;
 * - `estudante`: + filtros por tipo, livro e período e retenção
 *   configurável;
 * - `professor`: + agrupamento por livro/assunto ou período,
 *   livros mais consultados a partir dos dados reais, relatório
 *   de atividade e exportação (Markdown/JSON).
 * O nível é o unificado da Minha Biblioteca (lote 6,
 * `nivelMinhaBiblioteca.ts`); a retenção continua nesta chave
 * de preferência da tela, sem dado do usuário nela.
 */

import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import { INITIAL_RECENT_STUDIES } from '../data/structuralCatalog';
import type { MinhaBibliotecaItem } from './minhaBibliotecaTipos';

/* ---------- níveis e preferência persistida ---------- */

import type { NivelMinhaBiblioteca } from './nivelMinhaBiblioteca';

/** Nível unificado da Minha Biblioteca (lote 6). */
export type NivelHistorico = NivelMinhaBiblioteca;

export const NIVEIS_HISTORICO: readonly {
  id: NivelHistorico;
  rotulo: string;
  descricao: string;
}[] = [
  {
    id: 'basico',
    rotulo: 'Básico',
    descricao: 'Tudo reunido em ordem, busca, abrir, remover e limpar.',
  },
  {
    id: 'estudante',
    rotulo: 'Estudante',
    descricao: 'Filtros por tipo, livro e período, e retenção configurável.',
  },
  {
    id: 'professor',
    rotulo: 'Professor',
    descricao:
      'Agrupamento, livros mais consultados, relatório e exportação.',
  },
];

/** Dias de retenção escolhidos; `null` = sem limite (padrão). */
export type RetencaoDias = 7 | 30 | 90 | 365 | null;

export const OPCOES_RETENCAO: readonly {
  dias: RetencaoDias;
  rotulo: string;
}[] = [
  { dias: null, rotulo: 'Sem limite' },
  { dias: 7, rotulo: 'Últimos 7 dias' },
  { dias: 30, rotulo: 'Últimos 30 dias' },
  { dias: 90, rotulo: 'Últimos 90 dias' },
  { dias: 365, rotulo: 'Último ano' },
];

export const HISTORICO_PREFS_STORAGE_KEY = 'dalet-historico-prefs-v1';

export interface HistoricoPrefs {
  nivel: NivelHistorico;
  retencaoDias: RetencaoDias;
}

export function parseHistoricoPrefs(
  bruto: string | null,
  padrao: HistoricoPrefs,
): HistoricoPrefs {
  try {
    const parsed = bruto ? (JSON.parse(bruto) as unknown) : null;
    if (!parsed || typeof parsed !== 'object') return padrao;
    const p = parsed as Partial<HistoricoPrefs>;
    return {
      nivel: NIVEIS_HISTORICO.some((n) => n.id === p.nivel)
        ? (p.nivel as NivelHistorico)
        : padrao.nivel,
      retencaoDias: OPCOES_RETENCAO.some((o) => o.dias === p.retencaoDias)
        ? (p.retencaoDias as RetencaoDias)
        : padrao.retencaoDias,
    };
  } catch {
    return padrao;
  }
}

/* ---------- fontes do histórico ---------- */

export type FonteHistorico = 'passagem' | 'leitura' | 'busca' | 'modulo';

export const FONTES_HISTORICO: readonly {
  id: FonteHistorico;
  rotulo: string;
  rotuloSingular: string;
  descricao: string;
}[] = [
  {
    id: 'passagem',
    rotulo: 'Passagens consultadas',
    rotuloSingular: 'Passagem consultada',
    descricao: 'Capítulos abertos no Leitor.',
  },
  {
    id: 'leitura',
    rotulo: 'Leituras realizadas',
    rotuloSingular: 'Leitura realizada',
    descricao: 'Leituras da Biblioteca abertas, com progresso.',
  },
  {
    id: 'busca',
    rotulo: 'Buscas recentes',
    rotuloSingular: 'Busca recente',
    descricao: 'Termos buscados na busca universal, sem data registrada.',
  },
  {
    id: 'modulo',
    rotulo: 'Ferramentas recentes',
    rotuloSingular: 'Ferramenta recente',
    descricao: 'Ferramentas abertas na casca, sem data registrada.',
  },
];

export function fonteDoItem(item: MinhaBibliotecaItem): FonteHistorico {
  if (item.tipo === 'leitura') return 'leitura';
  if (item.tipo === 'busca') return 'busca';
  if (item.tipo === 'modulo') return 'modulo';
  return 'passagem';
}

export function rotuloFonte(fonte: FonteHistorico): string {
  return FONTES_HISTORICO.find((f) => f.id === fonte)?.rotulo ?? fonte;
}

export function rotuloFonteSingular(fonte: FonteHistorico): string {
  return (
    FONTES_HISTORICO.find((f) => f.id === fonte)?.rotuloSingular ?? fonte
  );
}

/** Data real do registro (ISO) ou `null` quando a fonte não guarda. */
export function dataDoItem(item: MinhaBibliotecaItem): string | null {
  const data = item.atualizadoEm ?? item.criadoEm;
  if (!data) return null;
  return Number.isNaN(new Date(data).getTime()) ? null : data;
}

const LIVRO_POR_ID = new Map(BIBLICAL_BOOKS.map((livro) => [livro.id, livro]));

/** Livro da passagem consultada; `null` nas outras fontes. */
export function livroDoItem(
  item: MinhaBibliotecaItem,
): { id: string; nome: string } | null {
  if (fonteDoItem(item) !== 'passagem') return null;
  const partes = item.id.split(':');
  const livro = LIVRO_POR_ID.get(partes[2] ?? '');
  return livro ? { id: livro.id, nome: livro.name } : null;
}

/**
 * Assunto para agrupar (Professor): livro nas passagens, coleção
 * nas leituras, disciplina nos módulos e o próprio termo nas
 * buscas. Sai dos dados que já existem, sem inventar categoria.
 */
export function assuntoDoItem(item: MinhaBibliotecaItem): string {
  const fonte = fonteDoItem(item);
  if (fonte === 'passagem') return livroDoItem(item)?.nome ?? 'Passagens';
  if (fonte === 'leitura') {
    const itemId = item.id.replace(/^historico:leitura:/, '');
    const colecao = itemId.split(':')[0]?.trim();
    return colecao ? `Leituras · ${colecao}` : 'Leituras';
  }
  if (fonte === 'modulo') {
    const disciplina = item.subtitulo.split('·')[0]?.trim();
    return disciplina ? `Ferramentas · ${disciplina}` : 'Ferramentas';
  }
  return 'Buscas';
}

/* ---------- busca e filtros (Estudante) ---------- */

export type PeriodoHistorico = 'tudo' | 'hoje' | '7dias' | '30dias' | 'ano';

export const PERIODOS_HISTORICO: readonly {
  id: PeriodoHistorico;
  rotulo: string;
}[] = [
  { id: 'tudo', rotulo: 'Todo o período' },
  { id: 'hoje', rotulo: 'Hoje' },
  { id: '7dias', rotulo: 'Últimos 7 dias' },
  { id: '30dias', rotulo: 'Últimos 30 dias' },
  { id: 'ano', rotulo: 'Último ano' },
];

const DIA_MS = 24 * 60 * 60 * 1000;

function inicioDoPeriodo(periodo: PeriodoHistorico, agora: Date): number {
  if (periodo === 'hoje') {
    const inicio = new Date(agora);
    inicio.setHours(0, 0, 0, 0);
    return inicio.getTime();
  }
  if (periodo === '7dias') return agora.getTime() - 7 * DIA_MS;
  if (periodo === '30dias') return agora.getTime() - 30 * DIA_MS;
  if (periodo === 'ano') return agora.getTime() - 365 * DIA_MS;
  return 0;
}

export function normalizarTextoHistorico(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export interface FiltroHistorico {
  termo?: string;
  fonte?: FonteHistorico | '';
  /** Id do livro bíblico; só passagens consultadas têm livro. */
  livroId?: string;
  periodo?: PeriodoHistorico;
}

/**
 * Busca e filtros sobre os registros reunidos. Filtro de período
 * deixa de fora quem não tem data registrada (buscas e ferramentas):
 * sem data não dá para afirmar que foi no período.
 */
export function filtrarHistorico(
  itens: MinhaBibliotecaItem[],
  filtro: FiltroHistorico,
  agora: Date = new Date(),
): MinhaBibliotecaItem[] {
  const termos = normalizarTextoHistorico(filtro.termo ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const periodo = filtro.periodo ?? 'tudo';
  const desde = inicioDoPeriodo(periodo, agora);
  return itens.filter((item) => {
    if (filtro.fonte && fonteDoItem(item) !== filtro.fonte) return false;
    if (filtro.livroId && livroDoItem(item)?.id !== filtro.livroId) {
      return false;
    }
    if (periodo !== 'tudo') {
      const data = dataDoItem(item);
      if (!data || new Date(data).getTime() < desde) return false;
    }
    if (termos.length === 0) return true;
    const feno = normalizarTextoHistorico(
      [
        item.titulo,
        item.referencia ?? '',
        item.subtitulo,
        rotuloFonteSingular(fonteDoItem(item)),
        assuntoDoItem(item),
      ].join(' '),
    );
    return termos.every((termo) => feno.includes(termo));
  });
}

/** Livros presentes nas passagens, para o filtro (ordem da Bíblia). */
export function livrosDoHistorico(
  itens: MinhaBibliotecaItem[],
): Array<{ id: string; nome: string; total: number }> {
  const contagem = new Map<string, number>();
  for (const item of itens) {
    const livro = livroDoItem(item);
    if (livro) contagem.set(livro.id, (contagem.get(livro.id) ?? 0) + 1);
  }
  return BIBLICAL_BOOKS.filter((livro) => contagem.has(livro.id)).map(
    (livro) => ({
      id: livro.id,
      nome: livro.name,
      total: contagem.get(livro.id) ?? 0,
    }),
  );
}

/* ---------- agrupamento, frequentes e relatório (Professor) ---------- */

export type AgrupamentoHistorico = 'nenhum' | 'livro-assunto' | 'periodo';

export const AGRUPAMENTOS_HISTORICO: readonly {
  id: AgrupamentoHistorico;
  rotulo: string;
}[] = [
  { id: 'nenhum', rotulo: 'Em ordem cronológica' },
  { id: 'livro-assunto', rotulo: 'Por livro / assunto' },
  { id: 'periodo', rotulo: 'Por período' },
];

export interface GrupoHistorico {
  rotulo: string;
  itens: MinhaBibliotecaItem[];
}

function rotuloPeriodoDoItem(item: MinhaBibliotecaItem, agora: Date): string {
  const data = dataDoItem(item);
  if (!data) return 'Sem data registrada';
  const quando = new Date(data).getTime();
  const inicioHoje = inicioDoPeriodo('hoje', agora);
  if (quando >= inicioHoje) return 'Hoje';
  if (quando >= inicioHoje - DIA_MS) return 'Ontem';
  if (quando >= agora.getTime() - 7 * DIA_MS) return 'Últimos 7 dias';
  if (quando >= agora.getTime() - 30 * DIA_MS) return 'Últimos 30 dias';
  if (quando >= agora.getTime() - 365 * DIA_MS) return 'Último ano';
  return 'Mais antigo';
}

const ORDEM_PERIODOS = [
  'Hoje',
  'Ontem',
  'Últimos 7 dias',
  'Últimos 30 dias',
  'Último ano',
  'Mais antigo',
  'Sem data registrada',
];

/** Agrupa mantendo a ordem cronológica dentro de cada grupo. */
export function agruparHistorico(
  itens: MinhaBibliotecaItem[],
  agrupamento: AgrupamentoHistorico,
  agora: Date = new Date(),
): GrupoHistorico[] {
  if (agrupamento === 'nenhum') {
    return itens.length > 0 ? [{ rotulo: '', itens }] : [];
  }
  const grupos = new Map<string, MinhaBibliotecaItem[]>();
  for (const item of itens) {
    const rotulo =
      agrupamento === 'periodo'
        ? rotuloPeriodoDoItem(item, agora)
        : assuntoDoItem(item);
    const lista = grupos.get(rotulo) ?? [];
    lista.push(item);
    grupos.set(rotulo, lista);
  }
  const entradas = [...grupos.entries()].map(([rotulo, lista]) => ({
    rotulo,
    itens: lista,
  }));
  if (agrupamento === 'periodo') {
    entradas.sort(
      (a, b) => ORDEM_PERIODOS.indexOf(a.rotulo) - ORDEM_PERIODOS.indexOf(b.rotulo),
    );
  } else {
    entradas.sort(
      (a, b) =>
        b.itens.length - a.itens.length ||
        a.rotulo.localeCompare(b.rotulo, 'pt-BR'),
    );
  }
  return entradas;
}

export interface LivroFrequente {
  id: string;
  nome: string;
  /** Capítulos distintos consultados no histórico guardado. */
  capitulos: number;
  referencias: string[];
  ultimaConsulta: string | null;
}

/**
 * Livros mais consultados a partir do histórico real. O histórico
 * do Leitor não repete livro:capítulo, então a frequência honesta
 * é capítulos distintos por livro — não visitas contadas.
 */
export function livrosMaisConsultados(
  itens: MinhaBibliotecaItem[],
  limite = 5,
): LivroFrequente[] {
  const porLivro = new Map<string, LivroFrequente>();
  for (const item of itens) {
    const livro = livroDoItem(item);
    if (!livro) continue;
    const atual = porLivro.get(livro.id) ?? {
      id: livro.id,
      nome: livro.nome,
      capitulos: 0,
      referencias: [],
      ultimaConsulta: null,
    };
    atual.capitulos += 1;
    if (item.referencia) atual.referencias.push(item.referencia);
    const data = dataDoItem(item);
    if (data && (!atual.ultimaConsulta || data > atual.ultimaConsulta)) {
      atual.ultimaConsulta = data;
    }
    porLivro.set(livro.id, atual);
  }
  return [...porLivro.values()]
    .sort(
      (a, b) =>
        b.capitulos - a.capitulos || a.nome.localeCompare(b.nome, 'pt-BR'),
    )
    .slice(0, limite);
}

export interface RelatorioAtividade {
  total: number;
  porFonte: Record<FonteHistorico, number>;
  comData: number;
  semData: number;
  hoje: number;
  ultimos7Dias: number;
  ultimos30Dias: number;
  primeiraData: string | null;
  ultimaData: string | null;
  livrosConsultados: number;
  livrosFrequentes: LivroFrequente[];
}

/** Relatório de atividade só dos registros guardados neste aparelho. */
export function relatorioAtividade(
  itens: MinhaBibliotecaItem[],
  agora: Date = new Date(),
): RelatorioAtividade {
  const porFonte: Record<FonteHistorico, number> = {
    passagem: 0,
    leitura: 0,
    busca: 0,
    modulo: 0,
  };
  let comData = 0;
  let hoje = 0;
  let ultimos7Dias = 0;
  let ultimos30Dias = 0;
  let primeiraData: string | null = null;
  let ultimaData: string | null = null;
  for (const item of itens) {
    porFonte[fonteDoItem(item)] += 1;
    const data = dataDoItem(item);
    if (!data) continue;
    comData += 1;
    const quando = new Date(data).getTime();
    if (quando >= inicioDoPeriodo('hoje', agora)) hoje += 1;
    if (quando >= agora.getTime() - 7 * DIA_MS) ultimos7Dias += 1;
    if (quando >= agora.getTime() - 30 * DIA_MS) ultimos30Dias += 1;
    if (!primeiraData || data < primeiraData) primeiraData = data;
    if (!ultimaData || data > ultimaData) ultimaData = data;
  }
  return {
    total: itens.length,
    porFonte,
    comData,
    semData: itens.length - comData,
    hoje,
    ultimos7Dias,
    ultimos30Dias,
    primeiraData,
    ultimaData,
    livrosConsultados: livrosDoHistorico(itens).length,
    livrosFrequentes: livrosMaisConsultados(itens),
  };
}

function formatarDataRelatorio(iso: string | null): string {
  if (!iso) return 'sem data registrada';
  const data = new Date(iso);
  return Number.isNaN(data.getTime())
    ? 'sem data registrada'
    : data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
}

/** Exportação real em Markdown dos registros (visíveis ou todos). */
export function exportarHistoricoMarkdown(
  itens: MinhaBibliotecaItem[],
  agora: Date = new Date(),
): string {
  const relatorio = relatorioAtividade(itens, agora);
  const linhas: string[] = [
    '# Histórico — Dalet Estudos',
    '',
    `Exportado em ${formatarDataRelatorio(agora.toISOString())} a partir dos registros guardados neste aparelho (sem conta e sem sincronização).`,
    '',
    '## Resumo',
    '',
    `- Registros: ${relatorio.total} (${relatorio.comData} com data, ${relatorio.semData} sem data registrada)`,
    ...FONTES_HISTORICO.map(
      (fonte) => `- ${fonte.rotulo}: ${relatorio.porFonte[fonte.id]}`,
    ),
    `- Atividade com data: hoje ${relatorio.hoje} · últimos 7 dias ${relatorio.ultimos7Dias} · últimos 30 dias ${relatorio.ultimos30Dias}`,
  ];
  if (relatorio.livrosFrequentes.length > 0) {
    linhas.push('', '## Livros mais consultados', '');
    for (const livro of relatorio.livrosFrequentes) {
      linhas.push(
        `- ${livro.nome}: ${livro.capitulos} ${livro.capitulos === 1 ? 'capítulo distinto' : 'capítulos distintos'} (${livro.referencias.join(', ')})`,
      );
    }
  }
  linhas.push('', '## Registros', '');
  for (const item of itens) {
    linhas.push(
      `- [${rotuloFonteSingular(fonteDoItem(item))}] ${item.titulo} — ${formatarDataRelatorio(dataDoItem(item))}`,
    );
  }
  linhas.push('');
  return linhas.join('\n');
}

/** Exportação real em JSON dos registros (visíveis ou todos). */
export function exportarHistoricoJSON(
  itens: MinhaBibliotecaItem[],
  agora: Date = new Date(),
): string {
  const relatorio = relatorioAtividade(itens, agora);
  return JSON.stringify(
    {
      aplicativo: 'Dalet Estudos',
      exportadoEm: agora.toISOString(),
      armazenamento: 'neste-aparelho',
      resumo: {
        total: relatorio.total,
        porFonte: relatorio.porFonte,
        comData: relatorio.comData,
        semData: relatorio.semData,
        hoje: relatorio.hoje,
        ultimos7Dias: relatorio.ultimos7Dias,
        ultimos30Dias: relatorio.ultimos30Dias,
        primeiraData: relatorio.primeiraData,
        ultimaData: relatorio.ultimaData,
        livrosConsultados: relatorio.livrosConsultados,
        livrosMaisConsultados: relatorio.livrosFrequentes,
      },
      registros: itens.map((item) => ({
        id: item.id,
        fonte: fonteDoItem(item),
        titulo: item.titulo,
        referencia: item.referencia,
        assunto: assuntoDoItem(item),
        data: dataDoItem(item),
        origem: item.origem,
      })),
    },
    null,
    2,
  );
}

/* ---------- escrita nas fontes reais (privacidade) ---------- */

export interface HistoricoArmazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  keys(): string[];
}

export function armazenamentoHistoricoDoAparelho():
  | HistoricoArmazenamento
  | null {
  if (typeof window === 'undefined') return null;
  try {
    const ls = window.localStorage;
    return {
      getItem: (chave) => ls.getItem(chave),
      setItem: (chave, valor) => ls.setItem(chave, valor),
      keys: () =>
        Array.from({ length: ls.length }, (_, i) => ls.key(i) ?? '').filter(
          Boolean,
        ),
    };
  } catch {
    return null;
  }
}

type Objeto = Record<string, unknown>;

function objeto(v: unknown): v is Objeto {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function lerJSON(storage: HistoricoArmazenamento, chave: string): unknown {
  try {
    const bruto = storage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as unknown) : null;
  } catch {
    return null;
  }
}

function gravarJSON(
  storage: HistoricoArmazenamento,
  chave: string,
  valor: unknown,
): void {
  try {
    storage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem armazenamento, a tela recarrega e mostra o que ficou.
  }
}

const CHAVE_HISTORICO_LEITOR = 'dalet_reader_history_v1';
const CHAVES_HISTORICO_LEGADAS = [
  'dalet_reader_history',
  'dalet-reader-history',
] as const;
const CHAVE_LEITURA_BIBLIOTECA = 'dalet_biblioteca_leitura_v1';
const CHAVE_BUSCAS = 'dalet_busca_recentes_v1';
const CHAVE_RECENTES_CASCA = 'dalet-shell-recentes-v1';

/** Lista crua do histórico do Leitor (chave atual ou legada). */
function listaHistoricoLeitor(storage: HistoricoArmazenamento): unknown[] {
  for (const chave of [CHAVE_HISTORICO_LEITOR, ...CHAVES_HISTORICO_LEGADAS]) {
    const bruto = lerJSON(storage, chave);
    if (bruto === null) continue;
    const dados = objeto(bruto) && 'data' in bruto ? bruto.data : bruto;
    if (Array.isArray(dados)) return dados;
  }
  return [];
}

function gravarHistoricoLeitor(
  storage: HistoricoArmazenamento,
  lista: unknown[],
): void {
  // Mesmo envelope versionado que o Leitor grava hoje. A chave
  // legada não é apagada; com a atual presente, ela não manda.
  gravarJSON(storage, CHAVE_HISTORICO_LEITOR, {
    version: 1,
    updatedAt: new Date().toISOString(),
    data: lista,
  });
}

function mapaLeituraBiblioteca(
  storage: HistoricoArmazenamento,
): Record<string, Objeto> {
  const bruto = lerJSON(storage, CHAVE_LEITURA_BIBLIOTECA);
  if (!objeto(bruto)) return {};
  const mapa: Record<string, Objeto> = {};
  for (const [id, valor] of Object.entries(bruto)) {
    if (objeto(valor)) mapa[id] = { ...valor };
  }
  return mapa;
}

/**
 * Tira a leitura do histórico sem apagar progresso nem favorito:
 * só a data de "recente" zera, e é ela que põe a leitura aqui.
 */
function tirarLeituraDoHistorico(
  storage: HistoricoArmazenamento,
  itemIds: ReadonlySet<string> | null,
): number {
  const mapa = mapaLeituraBiblioteca(storage);
  let afetadas = 0;
  for (const [id, valor] of Object.entries(mapa)) {
    if (itemIds && !itemIds.has(id)) continue;
    if (typeof valor.atualizadoEm === 'number' && valor.atualizadoEm > 0) {
      valor.atualizadoEm = 0;
      afetadas += 1;
    }
  }
  if (afetadas > 0) gravarJSON(storage, CHAVE_LEITURA_BIBLIOTECA, mapa);
  return afetadas;
}

function listaBuscas(storage: HistoricoArmazenamento): string[] {
  const bruto = lerJSON(storage, CHAVE_BUSCAS);
  return Array.isArray(bruto)
    ? bruto.filter((v): v is string => typeof v === 'string')
    : [];
}

function ehExemploSemeado(valor: unknown): boolean {
  if (!objeto(valor)) return false;
  return INITIAL_RECENT_STUDIES.some(
    (exemplo) => exemplo.id === valor.id && exemplo.title === valor.title,
  );
}

function listaRecentesCasca(storage: HistoricoArmazenamento): unknown[] {
  const bruto = lerJSON(storage, CHAVE_RECENTES_CASCA);
  return Array.isArray(bruto) ? bruto : [];
}

/**
 * Fim dos recentes de exemplo semeados: tira só os 3 exemplos
 * exatos da casca e preserva todo recente real do usuário.
 * Devolve quantos exemplos saíram.
 */
export function removerExemplosSemeados(
  storage: HistoricoArmazenamento,
): number {
  const lista = listaRecentesCasca(storage);
  const reais = lista.filter((item) => !ehExemploSemeado(item));
  const removidos = lista.length - reais.length;
  if (removidos > 0) gravarJSON(storage, CHAVE_RECENTES_CASCA, reais);
  return removidos;
}

/** Remove um registro da fonte real dele. Devolve se algo saiu. */
export function removerRegistroHistorico(
  storage: HistoricoArmazenamento,
  item: MinhaBibliotecaItem,
): boolean {
  const fonte = fonteDoItem(item);
  if (fonte === 'passagem') {
    const partes = item.id.split(':');
    const bookId = partes[2] ?? '';
    const chapter = Number(partes[3]);
    const lista = listaHistoricoLeitor(storage);
    const restantes = lista.filter(
      (valor) =>
        !(
          objeto(valor) &&
          valor.bookId === bookId &&
          valor.chapter === chapter
        ),
    );
    if (restantes.length === lista.length) return false;
    gravarHistoricoLeitor(storage, restantes);
    return true;
  }
  if (fonte === 'leitura') {
    const itemId = item.id.replace(/^historico:leitura:/, '');
    return tirarLeituraDoHistorico(storage, new Set([itemId])) > 0;
  }
  if (fonte === 'busca') {
    const termo = item.id.replace(/^historico:busca:/, '');
    const lista = listaBuscas(storage);
    const restantes = lista.filter(
      (valor) =>
        normalizarTextoHistorico(valor.trim()) !==
        normalizarTextoHistorico(termo),
    );
    if (restantes.length === lista.length) return false;
    gravarJSON(storage, CHAVE_BUSCAS, restantes);
    return true;
  }
  const recenteId = item.id.replace(/^historico:modulo:/, '');
  const lista = listaRecentesCasca(storage).filter(
    (valor) => !ehExemploSemeado(valor),
  );
  const restantes = lista.filter(
    (valor) => !(objeto(valor) && valor.id === recenteId),
  );
  if (restantes.length === lista.length) {
    // Mesmo sem remover, os exemplos não voltam a ocupar lugar.
    gravarJSON(storage, CHAVE_RECENTES_CASCA, restantes);
    return false;
  }
  gravarJSON(storage, CHAVE_RECENTES_CASCA, restantes);
  return true;
}

/** Limpa uma fonte inteira. Devolve quantos registros saíram. */
export function limparFonteHistorico(
  storage: HistoricoArmazenamento,
  fonte: FonteHistorico,
): number {
  if (fonte === 'passagem') {
    const total = listaHistoricoLeitor(storage).length;
    gravarHistoricoLeitor(storage, []);
    return total;
  }
  if (fonte === 'leitura') {
    return tirarLeituraDoHistorico(storage, null);
  }
  if (fonte === 'busca') {
    const total = listaBuscas(storage).length;
    gravarJSON(storage, CHAVE_BUSCAS, []);
    return total;
  }
  const reais = listaRecentesCasca(storage).filter(
    (valor) => !ehExemploSemeado(valor),
  );
  gravarJSON(storage, CHAVE_RECENTES_CASCA, []);
  return reais.length;
}

/** Limpa as quatro fontes. Devolve o total que saiu. */
export function limparHistoricoTodo(
  storage: HistoricoArmazenamento,
): number {
  return FONTES_HISTORICO.reduce(
    (total, fonte) => total + limparFonteHistorico(storage, fonte.id),
    0,
  );
}

export interface ResultadoRetencao {
  passagensRemovidas: number;
  leiturasRemovidas: number;
}

/**
 * Retenção configurável real: com limite escolhido, passagem e
 * leitura com data mais antiga que o limite saem do histórico.
 * Buscas e módulos não têm data guardada e ficam — limpar esses
 * é pela limpeza por fonte, com confirmação.
 */
export function aplicarRetencaoHistorico(
  storage: HistoricoArmazenamento,
  retencaoDias: RetencaoDias,
  agora: Date = new Date(),
): ResultadoRetencao {
  const resultado: ResultadoRetencao = {
    passagensRemovidas: 0,
    leiturasRemovidas: 0,
  };
  if (retencaoDias === null) return resultado;
  const limite = agora.getTime() - retencaoDias * DIA_MS;

  const lista = listaHistoricoLeitor(storage);
  const restantes = lista.filter((valor) => {
    if (!objeto(valor) || typeof valor.visitedAt !== 'string') return true;
    const quando = new Date(valor.visitedAt).getTime();
    return Number.isNaN(quando) || quando >= limite;
  });
  resultado.passagensRemovidas = lista.length - restantes.length;
  if (resultado.passagensRemovidas > 0) {
    gravarHistoricoLeitor(storage, restantes);
  }

  const mapa = mapaLeituraBiblioteca(storage);
  const idsAntigos = new Set<string>();
  for (const [id, valor] of Object.entries(mapa)) {
    if (
      typeof valor.atualizadoEm === 'number' &&
      valor.atualizadoEm > 0 &&
      valor.atualizadoEm < limite
    ) {
      idsAntigos.add(id);
    }
  }
  resultado.leiturasRemovidas = tirarLeituraDoHistorico(storage, idsAntigos);
  return resultado;
}
