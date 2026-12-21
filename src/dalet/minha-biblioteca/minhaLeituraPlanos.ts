/**
 * Minha Biblioteca profissional — Minha leitura completa
 * (lote 4, 20 dez 2026): lógica pura + escrita da tela de
 * Minha leitura.
 *
 * O que já existia e NÃO é duplicado aqui:
 * - posição do Leitor (`dalet_reader_position_v1`) — a tela lê
 *   pelos adaptadores do lote 1 e abre no versículo exato;
 * - progresso das leituras da Biblioteca
 *   (`dalet_biblioteca_leitura_v1`, porcentagem real de rolagem)
 *   — continua morando lá; esta tela só mostra.
 *
 * O que não existia (auditoria de 20 dez 2026) e nasce aqui,
 * numa base própria e declarada (`dalet-minha-leitura-v1`):
 * capítulos lidos marcados pelo usuário, planos de leitura
 * criados pelo usuário, meta diária e metas por período.
 * Capítulo só conta como lido por marcação real do usuário,
 * com a data local da marcação — nenhum plano fictício, nenhum
 * progresso inventado, nenhum dia de leitura presumido.
 * Calendário, sequências, progresso por livro/plano e relatório
 * são sempre calculados dessas marcações reais.
 *
 * Níveis progressivos, sem função fictícia:
 * - `basico`: continuar a Bíblia da posição salva, leituras da
 *   Biblioteca com progresso real, marcar o capítulo atual;
 * - `estudante`: + capítulos por livro, planos próprios,
 *   calendário de dias lidos, meta diária e sequências;
 * - `professor`: + plano por tema com dias da semana e
 *   cronograma, metas por período, vários planos ao mesmo
 *   tempo e relatório/estatísticas exportáveis.
 * O nível é o unificado da Minha Biblioteca (lote 6,
 * `nivelMinhaBiblioteca.ts`), guardado neste aparelho. Tudo só
 * neste aparelho, sem conta, sem
 * sincronização e sem promessa de nuvem.
 */

import { BIBLICAL_BOOKS, type BiblicalBook } from '../core/biblicalBooks';
import type { NivelMinhaBiblioteca } from './nivelMinhaBiblioteca';

const LIVRO_POR_ID = new Map<string, BiblicalBook>(
  BIBLICAL_BOOKS.map((livro) => [livro.id, livro]),
);

export const TOTAL_CAPITULOS_BIBLIA = BIBLICAL_BOOKS.reduce(
  (soma, livro) => soma + livro.chapters,
  0,
);

/* ---------- níveis e preferência persistida ---------- */

/** Nível unificado da Minha Biblioteca (lote 6). */
export type NivelMinhaLeitura = NivelMinhaBiblioteca;

export const NIVEIS_MINHA_LEITURA: readonly {
  id: NivelMinhaLeitura;
  rotulo: string;
  descricao: string;
}[] = [
  {
    id: 'basico',
    rotulo: 'Básico',
    descricao: 'Continuar de onde parou e marcar o capítulo lido.',
  },
  {
    id: 'estudante',
    rotulo: 'Estudante',
    descricao: 'Capítulos por livro, planos, calendário e meta diária.',
  },
  {
    id: 'professor',
    rotulo: 'Professor',
    descricao: 'Planos por tema com cronograma, metas por período e relatório.',
  },
];

export const MINHA_LEITURA_PREFS_STORAGE_KEY = 'dalet-minha-leitura-prefs-v1';

export interface MinhaLeituraPrefs {
  nivel: NivelMinhaLeitura;
}

export function parseMinhaLeituraPrefs(
  bruto: string | null,
  padrao: MinhaLeituraPrefs,
): MinhaLeituraPrefs {
  try {
    const parsed = bruto ? (JSON.parse(bruto) as unknown) : null;
    if (!parsed || typeof parsed !== 'object') return padrao;
    const p = parsed as Partial<MinhaLeituraPrefs>;
    return {
      nivel: NIVEIS_MINHA_LEITURA.some((n) => n.id === p.nivel)
        ? (p.nivel as NivelMinhaLeitura)
        : padrao.nivel,
    };
  } catch {
    return padrao;
  }
}

/* ---------- datas locais (YYYY-MM-DD, sem fuso inventado) ---------- */

const RE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

export function dataLocalDe(agora: Date): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function dataValida(valor: unknown): valor is string {
  if (typeof valor !== 'string') return false;
  const m = RE_DATA.exec(valor);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  const d = new Date(ano, mes - 1, dia);
  return d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia;
}

function paraDate(data: string): Date {
  const m = RE_DATA.exec(data);
  return new Date(Number(m?.[1] ?? 1970), Number(m?.[2] ?? 1) - 1, Number(m?.[3] ?? 1));
}

export function somarDias(data: string, dias: number): string {
  const d = paraDate(data);
  d.setDate(d.getDate() + dias);
  return dataLocalDe(d);
}

/** 0 = domingo … 6 = sábado (como `Date.getDay`). */
export function diaDaSemana(data: string): number {
  return paraDate(data).getDay();
}

export function formatarDataCurta(data: string): string {
  if (!dataValida(data)) return data;
  return paraDate(data).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/* ---------- estado guardado neste aparelho ---------- */

export const MINHA_LEITURA_STORAGE_KEY = 'dalet-minha-leitura-v1';

export interface CapituloRef {
  bookId: string;
  chapter: number;
}

export interface SegmentoPlano {
  bookId: string;
  de: number;
  ate: number;
}

export type EstadoPlano = 'ativo' | 'pausado' | 'arquivado';

export interface PlanoLeitura {
  id: string;
  nome: string;
  /** Tema do plano (Professor); vazio quando não informado. */
  tema: string;
  segmentos: SegmentoPlano[];
  capitulosPorDia: number;
  /** Data de início escolhida pelo usuário; `null` = não informada. */
  dataInicio: string | null;
  /**
   * Dias da semana do cronograma (0=domingo…6=sábado, Professor).
   * `null` = todos os dias.
   */
  diasSemana: number[] | null;
  estado: EstadoPlano;
  criadoEm: string;
}

export type PeriodoMeta = 'semana' | 'mes';

export interface MetaPeriodo {
  id: string;
  rotulo: string;
  periodo: PeriodoMeta;
  /** Alvo em capítulos marcados dentro do período corrente. */
  alvo: number;
  criadoEm: string;
}

export interface MinhaLeituraEstado {
  versao: 1;
  /**
   * Capítulos marcados como lidos pelo usuário:
   * chave `bookId:capitulo` -> data local da marcação
   * (YYYY-MM-DD). Sem marcação, sem capítulo lido.
   */
  capitulosLidos: Record<string, string>;
  planos: PlanoLeitura[];
  /** Meta pessoal de capítulos por dia; `null` = sem meta. */
  metaDiaria: number | null;
  metasPeriodo: MetaPeriodo[];
}

export function estadoMinhaLeituraVazio(): MinhaLeituraEstado {
  return {
    versao: 1,
    capitulosLidos: {},
    planos: [],
    metaDiaria: null,
    metasPeriodo: [],
  };
}

type Objeto = Record<string, unknown>;

function objeto(v: unknown): v is Objeto {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function textoLimpo(v: unknown, maximo: number): string {
  return typeof v === 'string' ? v.trim().slice(0, maximo) : '';
}

function inteiroEntre(v: unknown, minimo: number, maximo: number): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= minimo && v <= maximo
    ? v
    : null;
}

export function livroPorId(bookId: string): BiblicalBook | null {
  return LIVRO_POR_ID.get(bookId) ?? null;
}

export function capituloValido(bookId: string, chapter: number): boolean {
  const livro = livroPorId(bookId);
  return !!livro && Number.isInteger(chapter) && chapter >= 1 && chapter <= livro.chapters;
}

export function chaveCapitulo(ref: CapituloRef): string {
  return `${ref.bookId}:${ref.chapter}`;
}

export function rotuloCapitulo(ref: CapituloRef): string {
  const livro = livroPorId(ref.bookId);
  return livro ? `${livro.name} ${ref.chapter}` : `${ref.bookId} ${ref.chapter}`;
}

function sanearSegmento(v: unknown): SegmentoPlano | null {
  if (!objeto(v)) return null;
  const livro = livroPorId(textoLimpo(v.bookId, 20));
  if (!livro) return null;
  const de = inteiroEntre(v.de, 1, livro.chapters);
  const ate = inteiroEntre(v.ate, 1, livro.chapters);
  if (de === null || ate === null) return null;
  return { bookId: livro.id, de: Math.min(de, ate), ate: Math.max(de, ate) };
}

function sanearPlano(v: unknown): PlanoLeitura | null {
  if (!objeto(v)) return null;
  const id = textoLimpo(v.id, 120);
  const nome = textoLimpo(v.nome, 120);
  if (!id || !nome || !Array.isArray(v.segmentos)) return null;
  const segmentos = v.segmentos
    .map(sanearSegmento)
    .filter((s): s is SegmentoPlano => s !== null)
    .slice(0, 66);
  if (segmentos.length === 0) return null;
  const diasSemanaBrutos = Array.isArray(v.diasSemana)
    ? [...new Set(v.diasSemana.filter((d) => inteiroEntre(d, 0, 6) !== null) as number[])]
        .sort((a, b) => a - b)
    : null;
  return {
    id,
    nome,
    tema: textoLimpo(v.tema, 120),
    segmentos,
    capitulosPorDia: inteiroEntre(v.capitulosPorDia, 1, 50) ?? 1,
    dataInicio: dataValida(v.dataInicio) ? v.dataInicio : null,
    diasSemana:
      diasSemanaBrutos && diasSemanaBrutos.length > 0 && diasSemanaBrutos.length < 7
        ? diasSemanaBrutos
        : null,
    estado:
      v.estado === 'pausado' || v.estado === 'arquivado' ? v.estado : 'ativo',
    criadoEm: textoLimpo(v.criadoEm, 40) || new Date(0).toISOString(),
  };
}

function sanearMetaPeriodo(v: unknown): MetaPeriodo | null {
  if (!objeto(v)) return null;
  const id = textoLimpo(v.id, 120);
  const rotulo = textoLimpo(v.rotulo, 120);
  const alvo = inteiroEntre(v.alvo, 1, 1189);
  if (!id || !rotulo || alvo === null) return null;
  if (v.periodo !== 'semana' && v.periodo !== 'mes') return null;
  return {
    id,
    rotulo,
    periodo: v.periodo,
    alvo,
    criadoEm: textoLimpo(v.criadoEm, 40) || new Date(0).toISOString(),
  };
}

/**
 * Lê o estado guardado saneando tudo: capítulo de livro que não
 * existe, capítulo fora do livro, data inválida, plano sem trecho
 * válido e meta quebrada são descartados — nunca corrigidos com
 * valor inventado. Chave ausente ou quebrada = estado vazio
 * honesto, sem apagar nada de outra base.
 */
export function parseMinhaLeituraEstado(bruto: string | null): MinhaLeituraEstado {
  try {
    const parsed = bruto ? (JSON.parse(bruto) as unknown) : null;
    if (!objeto(parsed)) return estadoMinhaLeituraVazio();
    const capitulosLidos: Record<string, string> = {};
    if (objeto(parsed.capitulosLidos)) {
      for (const [chave, data] of Object.entries(parsed.capitulosLidos)) {
        const [bookId, capituloTexto] = chave.split(':');
        const chapter = Number(capituloTexto);
        if (bookId && capituloValido(bookId, chapter) && dataValida(data)) {
          capitulosLidos[chaveCapitulo({ bookId, chapter })] = data;
        }
      }
    }
    const planos = Array.isArray(parsed.planos)
      ? parsed.planos
          .map(sanearPlano)
          .filter((p): p is PlanoLeitura => p !== null)
          .slice(0, 100)
      : [];
    const metasPeriodo = Array.isArray(parsed.metasPeriodo)
      ? parsed.metasPeriodo
          .map(sanearMetaPeriodo)
          .filter((m): m is MetaPeriodo => m !== null)
          .slice(0, 50)
      : [];
    return {
      versao: 1,
      capitulosLidos,
      planos,
      metaDiaria: inteiroEntre(parsed.metaDiaria, 1, 50),
      metasPeriodo,
    };
  } catch {
    return estadoMinhaLeituraVazio();
  }
}

/* ---------- armazenamento (injetável para prova) ---------- */

export interface MinhaLeituraArmazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  keys(): string[];
}

export function armazenamentoMinhaLeituraDoAparelho():
  | MinhaLeituraArmazenamento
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

export function carregarMinhaLeitura(
  storage: MinhaLeituraArmazenamento,
): MinhaLeituraEstado {
  return parseMinhaLeituraEstado(storage.getItem(MINHA_LEITURA_STORAGE_KEY));
}

/** Grava só a base desta tela; nenhuma outra chave é tocada. */
export function salvarMinhaLeitura(
  storage: MinhaLeituraArmazenamento,
  estado: MinhaLeituraEstado,
): boolean {
  try {
    storage.setItem(MINHA_LEITURA_STORAGE_KEY, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

/* ---------- marcação real de capítulo lido ---------- */

export function capituloEstaLido(
  estado: MinhaLeituraEstado,
  ref: CapituloRef,
): boolean {
  return chaveCapitulo(ref) in estado.capitulosLidos;
}

export function dataDoCapituloLido(
  estado: MinhaLeituraEstado,
  ref: CapituloRef,
): string | null {
  return estado.capitulosLidos[chaveCapitulo(ref)] ?? null;
}

/**
 * Marca (com a data local de hoje) ou desmarca o capítulo.
 * Capítulo inválido não muda nada. Desmarcar tira só aquela
 * marcação — plano, meta e os outros capítulos ficam.
 */
export function alternarCapituloLido(
  estado: MinhaLeituraEstado,
  ref: CapituloRef,
  hoje: string,
): MinhaLeituraEstado {
  if (!capituloValido(ref.bookId, ref.chapter) || !dataValida(hoje)) return estado;
  const chave = chaveCapitulo(ref);
  const capitulosLidos = { ...estado.capitulosLidos };
  if (chave in capitulosLidos) {
    delete capitulosLidos[chave];
  } else {
    capitulosLidos[chave] = hoje;
  }
  return { ...estado, capitulosLidos };
}

export function totalCapitulosLidos(estado: MinhaLeituraEstado): number {
  return Object.keys(estado.capitulosLidos).length;
}

export interface ProgressoLivro {
  bookId: string;
  nome: string;
  lidos: number;
  total: number;
  percentual: number;
  completo: boolean;
}

export function progressoDoLivro(
  estado: MinhaLeituraEstado,
  bookId: string,
): ProgressoLivro | null {
  const livro = livroPorId(bookId);
  if (!livro) return null;
  let lidos = 0;
  for (let chapter = 1; chapter <= livro.chapters; chapter += 1) {
    if (capituloEstaLido(estado, { bookId, chapter })) lidos += 1;
  }
  return {
    bookId,
    nome: livro.name,
    lidos,
    total: livro.chapters,
    percentual: livro.chapters === 0 ? 0 : lidos / livro.chapters,
    completo: lidos === livro.chapters,
  };
}

export function progressoDaBiblia(estado: MinhaLeituraEstado): {
  lidos: number;
  total: number;
  percentual: number;
  livrosCompletos: number;
  livrosComecados: number;
} {
  let livrosCompletos = 0;
  let livrosComecados = 0;
  for (const livro of BIBLICAL_BOOKS) {
    const p = progressoDoLivro(estado, livro.id);
    if (!p) continue;
    if (p.completo) livrosCompletos += 1;
    if (p.lidos > 0) livrosComecados += 1;
  }
  const lidos = totalCapitulosLidos(estado);
  return {
    lidos,
    total: TOTAL_CAPITULOS_BIBLIA,
    percentual: TOTAL_CAPITULOS_BIBLIA === 0 ? 0 : lidos / TOTAL_CAPITULOS_BIBLIA,
    livrosCompletos,
    livrosComecados,
  };
}

/* ---------- dias lidos, calendário e sequências ---------- */

/** Contagem real de capítulos marcados por dia (data local). */
export function capitulosPorDia(estado: MinhaLeituraEstado): Map<string, number> {
  const mapa = new Map<string, number>();
  for (const data of Object.values(estado.capitulosLidos)) {
    mapa.set(data, (mapa.get(data) ?? 0) + 1);
  }
  return mapa;
}

export interface DiaCalendario {
  data: string;
  dia: number;
  capitulos: number;
}

export interface CalendarioMes {
  ano: number;
  /** 1..12 */
  mes: number;
  dias: DiaCalendario[];
  totalCapitulos: number;
  diasComLeitura: number;
  /** Dia da semana do dia 1 (0=domingo), para montar a grade. */
  primeiroDiaSemana: number;
}

export function calendarioDoMes(
  estado: MinhaLeituraEstado,
  ano: number,
  mes: number,
): CalendarioMes {
  const porDia = capitulosPorDia(estado);
  const ultimoDia = new Date(ano, mes, 0).getDate();
  const dias: DiaCalendario[] = [];
  let totalCapitulos = 0;
  let diasComLeitura = 0;
  for (let dia = 1; dia <= ultimoDia; dia += 1) {
    const data = `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    const capitulos = porDia.get(data) ?? 0;
    dias.push({ data, dia, capitulos });
    totalCapitulos += capitulos;
    if (capitulos > 0) diasComLeitura += 1;
  }
  return {
    ano,
    mes,
    dias,
    totalCapitulos,
    diasComLeitura,
    primeiroDiaSemana: new Date(ano, mes - 1, 1).getDay(),
  };
}

export interface SequenciasLeitura {
  /** Dias seguidos com marcação até hoje (ou até ontem). */
  atual: number;
  /** Maior sequência de dias seguidos já registrada. */
  maior: number;
  ultimoDia: string | null;
  diasComLeitura: number;
}

/**
 * Sequência discreta, sem gamificação: só conta dias com
 * marcação real. A atual vale até hoje; se hoje ainda não tem
 * marcação, conta até ontem (o dia ainda não acabou).
 */
export function sequenciasDeLeitura(
  estado: MinhaLeituraEstado,
  hoje: string,
): SequenciasLeitura {
  const dias = [...capitulosPorDia(estado).keys()].sort();
  if (dias.length === 0 || !dataValida(hoje)) {
    return { atual: 0, maior: 0, ultimoDia: null, diasComLeitura: dias.length };
  }
  let maior = 1;
  let corrida = 1;
  for (let i = 1; i < dias.length; i += 1) {
    corrida = somarDias(dias[i - 1], 1) === dias[i] ? corrida + 1 : 1;
    maior = Math.max(maior, corrida);
  }
  const conjunto = new Set(dias);
  let atual = 0;
  let cursor = conjunto.has(hoje) ? hoje : somarDias(hoje, -1);
  while (conjunto.has(cursor)) {
    atual += 1;
    cursor = somarDias(cursor, -1);
  }
  return {
    atual,
    maior,
    ultimoDia: dias[dias.length - 1],
    diasComLeitura: dias.length,
  };
}

export function capitulosMarcadosEm(
  estado: MinhaLeituraEstado,
  de: string,
  ate: string,
): number {
  let total = 0;
  for (const data of Object.values(estado.capitulosLidos)) {
    if (data >= de && data <= ate) total += 1;
  }
  return total;
}

/** Semana corrente de segunda a domingo contendo `hoje`. */
export function semanaDe(hoje: string): { de: string; ate: string } {
  const diaSemana = diaDaSemana(hoje); // 0=domingo
  const desdeSegunda = diaSemana === 0 ? 6 : diaSemana - 1;
  const de = somarDias(hoje, -desdeSegunda);
  return { de, ate: somarDias(de, 6) };
}

export function mesDe(hoje: string): { de: string; ate: string } {
  const [ano, mes] = hoje.split('-').map(Number);
  const ultimo = new Date(ano, mes, 0).getDate();
  return {
    de: `${ano}-${String(mes).padStart(2, '0')}-01`,
    ate: `${ano}-${String(mes).padStart(2, '0')}-${String(ultimo).padStart(2, '0')}`,
  };
}

/* ---------- metas pessoais ---------- */

export function definirMetaDiaria(
  estado: MinhaLeituraEstado,
  meta: number | null,
): MinhaLeituraEstado {
  return {
    ...estado,
    metaDiaria: meta === null ? null : inteiroEntre(meta, 1, 50),
  };
}

export interface ProgressoMeta {
  feitos: number;
  alvo: number;
  percentual: number;
  cumprida: boolean;
}

export function progressoMetaDiaria(
  estado: MinhaLeituraEstado,
  hoje: string,
): ProgressoMeta | null {
  if (estado.metaDiaria === null) return null;
  const feitos = capitulosMarcadosEm(estado, hoje, hoje);
  return {
    feitos,
    alvo: estado.metaDiaria,
    percentual: Math.min(1, feitos / estado.metaDiaria),
    cumprida: feitos >= estado.metaDiaria,
  };
}

function novoId(prefixo: string, agora: Date, existentes: Set<string>): string {
  const base = `${prefixo}-${agora.getTime().toString(36)}`;
  let id = base;
  let n = 2;
  while (existentes.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  return id;
}

export function criarMetaPeriodo(
  estado: MinhaLeituraEstado,
  dados: { rotulo: string; periodo: PeriodoMeta; alvo: number },
  agora: Date = new Date(),
): MinhaLeituraEstado {
  const rotulo = textoLimpo(dados.rotulo, 120);
  const alvo = inteiroEntre(dados.alvo, 1, 1189);
  if (!rotulo || alvo === null) return estado;
  if (dados.periodo !== 'semana' && dados.periodo !== 'mes') return estado;
  const meta: MetaPeriodo = {
    id: novoId('meta', agora, new Set(estado.metasPeriodo.map((m) => m.id))),
    rotulo,
    periodo: dados.periodo,
    alvo,
    criadoEm: agora.toISOString(),
  };
  return { ...estado, metasPeriodo: [...estado.metasPeriodo, meta] };
}

export function excluirMetaPeriodo(
  estado: MinhaLeituraEstado,
  metaId: string,
): MinhaLeituraEstado {
  return {
    ...estado,
    metasPeriodo: estado.metasPeriodo.filter((m) => m.id !== metaId),
  };
}

export function progressoMetaPeriodo(
  estado: MinhaLeituraEstado,
  meta: MetaPeriodo,
  hoje: string,
): ProgressoMeta & { de: string; ate: string } {
  const faixa = meta.periodo === 'semana' ? semanaDe(hoje) : mesDe(hoje);
  const feitos = capitulosMarcadosEm(estado, faixa.de, faixa.ate);
  return {
    feitos,
    alvo: meta.alvo,
    percentual: Math.min(1, feitos / meta.alvo),
    cumprida: feitos >= meta.alvo,
    ...faixa,
  };
}

/* ---------- planos de leitura do usuário ---------- */

export interface DadosNovoPlano {
  nome: string;
  tema?: string;
  segmentos: SegmentoPlano[];
  capitulosPorDia: number;
  dataInicio?: string | null;
  diasSemana?: number[] | null;
}

/**
 * Cria plano só com o que o usuário informou: nome e ao menos
 * um trecho válido (livro + capítulos dentro do livro). Nome ou
 * trecho inválido não cria plano nenhum.
 */
export function criarPlano(
  estado: MinhaLeituraEstado,
  dados: DadosNovoPlano,
  agora: Date = new Date(),
): MinhaLeituraEstado {
  const nome = textoLimpo(dados.nome, 120);
  const segmentos = (dados.segmentos ?? [])
    .map(sanearSegmento)
    .filter((s): s is SegmentoPlano => s !== null)
    .slice(0, 66);
  if (!nome || segmentos.length === 0) return estado;
  const diasSemanaBrutos = Array.isArray(dados.diasSemana)
    ? [...new Set(dados.diasSemana.filter((d) => inteiroEntre(d, 0, 6) !== null))]
        .sort((a, b) => a - b)
    : null;
  const plano: PlanoLeitura = {
    id: novoId('plano', agora, new Set(estado.planos.map((p) => p.id))),
    nome,
    tema: textoLimpo(dados.tema ?? '', 120),
    segmentos,
    capitulosPorDia: inteiroEntre(dados.capitulosPorDia, 1, 50) ?? 1,
    dataInicio: dataValida(dados.dataInicio) ? dados.dataInicio : null,
    diasSemana:
      diasSemanaBrutos && diasSemanaBrutos.length > 0 && diasSemanaBrutos.length < 7
        ? diasSemanaBrutos
        : null,
    estado: 'ativo',
    criadoEm: agora.toISOString(),
  };
  return { ...estado, planos: [...estado.planos, plano] };
}

export function atualizarEstadoPlano(
  estado: MinhaLeituraEstado,
  planoId: string,
  novoEstado: EstadoPlano,
): MinhaLeituraEstado {
  return {
    ...estado,
    planos: estado.planos.map((p) =>
      p.id === planoId ? { ...p, estado: novoEstado } : p,
    ),
  };
}

/** Excluir o plano não apaga capítulo marcado nenhum. */
export function excluirPlano(
  estado: MinhaLeituraEstado,
  planoId: string,
): MinhaLeituraEstado {
  return { ...estado, planos: estado.planos.filter((p) => p.id !== planoId) };
}

/** Capítulos do plano na ordem dos trechos, sem repetir. */
export function capitulosDoPlano(plano: PlanoLeitura): CapituloRef[] {
  const vistos = new Set<string>();
  const capitulos: CapituloRef[] = [];
  for (const segmento of plano.segmentos) {
    for (let chapter = segmento.de; chapter <= segmento.ate; chapter += 1) {
      const ref = { bookId: segmento.bookId, chapter };
      const chave = chaveCapitulo(ref);
      if (!vistos.has(chave)) {
        vistos.add(chave);
        capitulos.push(ref);
      }
    }
  }
  return capitulos;
}

export interface ProgressoPlano {
  total: number;
  lidos: number;
  restantes: number;
  percentual: number;
  concluido: boolean;
  /** Primeiro capítulo ainda não marcado — a retomada do plano. */
  proximo: CapituloRef | null;
}

/**
 * Progresso do plano pelas marcações reais: capítulo marcado
 * conta mesmo se foi marcado fora do plano (capítulo lido é
 * capítulo lido); capítulo sem marcação nunca conta.
 */
export function progressoDoPlano(
  estado: MinhaLeituraEstado,
  plano: PlanoLeitura,
): ProgressoPlano {
  const capitulos = capitulosDoPlano(plano);
  let lidos = 0;
  let proximo: CapituloRef | null = null;
  for (const ref of capitulos) {
    if (capituloEstaLido(estado, ref)) {
      lidos += 1;
    } else if (proximo === null) {
      proximo = ref;
    }
  }
  return {
    total: capitulos.length,
    lidos,
    restantes: capitulos.length - lidos,
    percentual: capitulos.length === 0 ? 0 : lidos / capitulos.length,
    concluido: capitulos.length > 0 && lidos === capitulos.length,
    proximo,
  };
}

export interface DiaCronograma {
  data: string;
  capitulos: CapituloRef[];
}

/**
 * Cronograma do plano (Professor): distribui TODOS os capítulos
 * do plano a partir da data de início informada (ou de `aPartirDe`
 * quando o plano não tem data guardada), respeitando capítulos
 * por dia e dias da semana escolhidos. É previsão de leitura,
 * não marcação: nada aqui marca capítulo como lido.
 */
export function cronogramaDoPlano(
  plano: PlanoLeitura,
  aPartirDe: string,
): DiaCronograma[] {
  const inicio = plano.dataInicio ?? aPartirDe;
  if (!dataValida(inicio)) return [];
  const capitulos = capitulosDoPlano(plano);
  const porDia = Math.max(1, plano.capitulosPorDia);
  const diasPermitidos =
    plano.diasSemana && plano.diasSemana.length > 0
      ? new Set(plano.diasSemana)
      : null;
  const cronograma: DiaCronograma[] = [];
  let indice = 0;
  let data = inicio;
  // Teto de segurança: nenhum plano passa de 1.189 capítulos.
  for (let guarda = 0; indice < capitulos.length && guarda < 5000; guarda += 1) {
    if (!diasPermitidos || diasPermitidos.has(diaDaSemana(data))) {
      cronograma.push({ data, capitulos: capitulos.slice(indice, indice + porDia) });
      indice += porDia;
    }
    data = somarDias(data, 1);
  }
  return cronograma;
}

export function previsaoTerminoPlano(
  plano: PlanoLeitura,
  aPartirDe: string,
): string | null {
  const cronograma = cronogramaDoPlano(plano, aPartirDe);
  return cronograma.length > 0 ? cronograma[cronograma.length - 1].data : null;
}

/* ---------- estatísticas e relatório exportável (Professor) ---------- */

export interface EstatisticasLeitura {
  capitulosLidos: number;
  totalCapitulosBiblia: number;
  percentualBiblia: number;
  livrosCompletos: number;
  livrosComecados: number;
  diasComLeitura: number;
  sequenciaAtual: number;
  maiorSequencia: number;
  ultimoDiaLido: string | null;
  capitulosHoje: number;
  capitulosSemana: number;
  capitulosMes: number;
  porLivro: ProgressoLivro[];
  planosAtivos: number;
  planosPausados: number;
  planosArquivados: number;
  planosConcluidos: number;
}

export function estatisticasDeLeitura(
  estado: MinhaLeituraEstado,
  hoje: string,
): EstatisticasLeitura {
  const biblia = progressoDaBiblia(estado);
  const sequencias = sequenciasDeLeitura(estado, hoje);
  const semana = semanaDe(hoje);
  const mes = mesDe(hoje);
  const porLivro = BIBLICAL_BOOKS.map((livro) =>
    progressoDoLivro(estado, livro.id),
  ).filter((p): p is ProgressoLivro => p !== null && p.lidos > 0);
  let planosConcluidos = 0;
  for (const plano of estado.planos) {
    if (progressoDoPlano(estado, plano).concluido) planosConcluidos += 1;
  }
  return {
    capitulosLidos: biblia.lidos,
    totalCapitulosBiblia: biblia.total,
    percentualBiblia: biblia.percentual,
    livrosCompletos: biblia.livrosCompletos,
    livrosComecados: biblia.livrosComecados,
    diasComLeitura: sequencias.diasComLeitura,
    sequenciaAtual: sequencias.atual,
    maiorSequencia: sequencias.maior,
    ultimoDiaLido: sequencias.ultimoDia,
    capitulosHoje: capitulosMarcadosEm(estado, hoje, hoje),
    capitulosSemana: capitulosMarcadosEm(estado, semana.de, semana.ate),
    capitulosMes: capitulosMarcadosEm(estado, mes.de, mes.ate),
    porLivro,
    planosAtivos: estado.planos.filter((p) => p.estado === 'ativo').length,
    planosPausados: estado.planos.filter((p) => p.estado === 'pausado').length,
    planosArquivados: estado.planos.filter((p) => p.estado === 'arquivado').length,
    planosConcluidos,
  };
}

function rotuloSegmento(segmento: SegmentoPlano): string {
  const livro = livroPorId(segmento.bookId);
  const nome = livro?.name ?? segmento.bookId;
  return segmento.de === segmento.ate
    ? `${nome} ${segmento.de}`
    : `${nome} ${segmento.de}–${segmento.ate}`;
}

export function rotuloTrechosPlano(plano: PlanoLeitura): string {
  return plano.segmentos.map(rotuloSegmento).join('; ');
}

const ROTULO_ESTADO_PLANO: Record<EstadoPlano, string> = {
  ativo: 'em andamento',
  pausado: 'pausado',
  arquivado: 'arquivado',
};

/** Relatório real em Markdown, só das marcações e planos guardados. */
export function exportarRelatorioMarkdown(
  estado: MinhaLeituraEstado,
  hoje: string,
): string {
  const stats = estatisticasDeLeitura(estado, hoje);
  const linhas: string[] = [
    '# Minha leitura — Dalet Estudos',
    '',
    `Relatório gerado em ${formatarDataCurta(hoje)} a partir das marcações guardadas neste aparelho (sem conta e sem sincronização).`,
    '',
    '## Resumo',
    '',
    `- Capítulos marcados como lidos: ${stats.capitulosLidos} de ${stats.totalCapitulosBiblia} (${Math.round(stats.percentualBiblia * 100)}% da Bíblia)`,
    `- Livros completos: ${stats.livrosCompletos} · livros começados: ${stats.livrosComecados}`,
    `- Dias com leitura marcada: ${stats.diasComLeitura}`,
    `- Sequência atual: ${stats.sequenciaAtual} ${stats.sequenciaAtual === 1 ? 'dia' : 'dias'} · maior sequência: ${stats.maiorSequencia} ${stats.maiorSequencia === 1 ? 'dia' : 'dias'}`,
    `- Capítulos marcados hoje: ${stats.capitulosHoje} · nesta semana: ${stats.capitulosSemana} · neste mês: ${stats.capitulosMes}`,
  ];
  if (estado.metaDiaria !== null) {
    const meta = progressoMetaDiaria(estado, hoje);
    if (meta) {
      linhas.push(
        `- Meta diária: ${meta.feitos} de ${meta.alvo} capítulos hoje${meta.cumprida ? ' (cumprida)' : ''}`,
      );
    }
  }
  if (estado.metasPeriodo.length > 0) {
    linhas.push('', '## Metas por período', '');
    for (const meta of estado.metasPeriodo) {
      const p = progressoMetaPeriodo(estado, meta, hoje);
      linhas.push(
        `- ${meta.rotulo} (${meta.periodo === 'semana' ? 'semana' : 'mês'} ${formatarDataCurta(p.de)} a ${formatarDataCurta(p.ate)}): ${p.feitos} de ${p.alvo} capítulos${p.cumprida ? ' (cumprida)' : ''}`,
      );
    }
  }
  if (estado.planos.length > 0) {
    linhas.push('', '## Planos de leitura', '');
    for (const plano of estado.planos) {
      const p = progressoDoPlano(estado, plano);
      linhas.push(
        `### ${plano.nome}${plano.tema ? ` — tema: ${plano.tema}` : ''}`,
        '',
        `- Trechos: ${rotuloTrechosPlano(plano)}`,
        `- Progresso: ${p.lidos} de ${p.total} capítulos (${Math.round(p.percentual * 100)}%) — ${p.concluido ? 'concluído' : ROTULO_ESTADO_PLANO[plano.estado]}`,
        `- Ritmo escolhido: ${plano.capitulosPorDia} ${plano.capitulosPorDia === 1 ? 'capítulo' : 'capítulos'} por dia${plano.dataInicio ? `, a partir de ${formatarDataCurta(plano.dataInicio)}` : ''}`,
      );
      if (!p.concluido && p.proximo) {
        linhas.push(`- Próximo capítulo: ${rotuloCapitulo(p.proximo)}`);
      }
      linhas.push('');
    }
  }
  if (stats.porLivro.length > 0) {
    linhas.push('## Progresso por livro', '');
    for (const livro of stats.porLivro) {
      linhas.push(
        `- ${livro.nome}: ${livro.lidos} de ${livro.total} capítulos (${Math.round(livro.percentual * 100)}%)${livro.completo ? ' — completo' : ''}`,
      );
    }
    linhas.push('');
  }
  return linhas.join('\n');
}

/** Relatório real em JSON, com as marcações e planos guardados. */
export function exportarRelatorioJSON(
  estado: MinhaLeituraEstado,
  hoje: string,
): string {
  const stats = estatisticasDeLeitura(estado, hoje);
  return JSON.stringify(
    {
      aplicativo: 'Dalet Estudos',
      exportadoEm: new Date().toISOString(),
      armazenamento: 'neste-aparelho',
      resumo: {
        capitulosLidos: stats.capitulosLidos,
        totalCapitulosBiblia: stats.totalCapitulosBiblia,
        percentualBiblia: stats.percentualBiblia,
        livrosCompletos: stats.livrosCompletos,
        livrosComecados: stats.livrosComecados,
        diasComLeitura: stats.diasComLeitura,
        sequenciaAtual: stats.sequenciaAtual,
        maiorSequencia: stats.maiorSequencia,
        ultimoDiaLido: stats.ultimoDiaLido,
        capitulosHoje: stats.capitulosHoje,
        capitulosSemana: stats.capitulosSemana,
        capitulosMes: stats.capitulosMes,
      },
      capitulosLidos: Object.entries(estado.capitulosLidos)
        .map(([chave, data]) => {
          const [bookId, capitulo] = chave.split(':');
          return {
            referencia: rotuloCapitulo({ bookId, chapter: Number(capitulo) }),
            bookId,
            capitulo: Number(capitulo),
            marcadoEm: data,
          };
        })
        .sort((a, b) => a.marcadoEm.localeCompare(b.marcadoEm)),
      metaDiaria: estado.metaDiaria,
      metasPeriodo: estado.metasPeriodo,
      planos: estado.planos.map((plano) => {
        const p = progressoDoPlano(estado, plano);
        return {
          ...plano,
          progresso: {
            lidos: p.lidos,
            total: p.total,
            percentual: p.percentual,
            concluido: p.concluido,
            proximo: p.proximo ? rotuloCapitulo(p.proximo) : null,
          },
        };
      }),
      porLivro: stats.porLivro,
    },
    null,
    2,
  );
}
