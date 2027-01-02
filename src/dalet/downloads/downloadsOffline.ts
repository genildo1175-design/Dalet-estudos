import { dataPortal } from '../core/dataPortal';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  CACHE_DO_PACOTE,
  CAMPOS_STRONG_LOCAL,
  META_DO_PACOTE,
  arquivosDadosBusca,
  arquivosDadosEstudo,
  esquecerStrongLocal,
  lerCapituloBaseBaixado,
  metaPacote,
  urlStrongLocal,
  type LinhaStrongLocal,
  type PacoteOffline,
} from '../core/downloadsOfflineLeitura';

/**
 * Downloads offline — Fase 1 Base (1 jan 2027, amostra aprovada
 * por Genildo). Pacote Base: aplicativo já instalável + ARC e
 * CVC completas guardadas NESTE aparelho, para ler qualquer
 * capítulo sem internet.
 *
 * Cache próprio `dalet-downloads-base-v1`, fora dos tetos e da
 * faxina dos caches de navegação: o service worker preserva
 * caches `dalet-downloads-*` na ativação e a atualização que
 * pergunta antes não apaga download. Apagar o pacote apaga só
 * este cache — anotações, favoritos e escolhas não são tocados.
 *
 * Tamanhos medidos na base pública em 1 jan 2027: ARC 31.104
 * versículos e CVC 32.661 registros; baixar ~2,9 MB comprimidos,
 * guardar ~11,3 MB. Mostrados na tela ANTES de baixar.
 */
export const CACHE_DOWNLOADS_BASE = 'dalet-downloads-base-v1';
export const BASE_BAIXAR_MB = 2.9;
export const BASE_GUARDAR_MB = 11.3;
const META_URL = '/offline-base/meta.json';

export interface EstadoBase {
  baixado: boolean;
  baixadoEm: string | null;
  versiculosArc: number;
  registrosCvc: number;
  persistente: boolean | null;
  usoMb: number | null;
  quotaMb: number | null;
}

interface LinhaArc { book: string; chapter: number; verse: number; text: string }
interface LinhaCvc { book: string; chapter: number; verse: number; text: string }

function urlLivro(traducao: 'ARC' | 'CVC', bookId: string): string {
  return `/offline-base/${traducao}/${bookId}.json`;
}

async function baixarTabela<T>(
  tabela: 'verses' | 'verses_cvc',
  select: string,
  extra: Record<string, string>,
  aoProgredir: (feito: number, total: number) => void,
  baseFeito: number,
  totalGeral: number,
): Promise<T[]> {
  const linhas: T[] = [];
  let offset = 0;
  for (;;) {
    const params = new URLSearchParams({
      select, order: 'id.asc', limit: '1000', offset: String(offset), ...extra,
    });
    const { data } = await dataPortal.tableOrThrow<T[]>(tabela, params);
    const lote = data ?? [];
    linhas.push(...lote);
    aoProgredir(baseFeito + linhas.length, totalGeral);
    if (lote.length < 1000) break;
    offset += 1000;
  }
  return linhas;
}

function chaveCvc(nome: string): string {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export async function estadoBase(): Promise<EstadoBase> {
  const vazio: EstadoBase = {
    baixado: false, baixadoEm: null, versiculosArc: 0, registrosCvc: 0,
    persistente: null, usoMb: null, quotaMb: null,
  };
  try {
    if (typeof caches !== 'undefined') {
      const cache = await caches.open(CACHE_DOWNLOADS_BASE);
      const meta = await cache.match(META_URL);
      if (meta) {
        const dados = (await meta.json()) as Partial<EstadoBase>;
        vazio.baixado = true;
        vazio.baixadoEm = dados.baixadoEm ?? null;
        vazio.versiculosArc = dados.versiculosArc ?? 0;
        vazio.registrosCvc = dados.registrosCvc ?? 0;
      }
    }
    if (typeof navigator !== 'undefined' && navigator.storage) {
      vazio.persistente = navigator.storage.persisted
        ? await navigator.storage.persisted().catch(() => null) : null;
      const est = navigator.storage.estimate
        ? await navigator.storage.estimate().catch(() => null) : null;
      if (est?.usage != null) vazio.usoMb = est.usage / 1_000_000;
      if (est?.quota != null) vazio.quotaMb = est.quota / 1_000_000;
    }
  } catch { /* estado honesto: não baixado */ }
  return vazio;
}

export async function baixarBase(
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoBase> {
  if (typeof caches === 'undefined') {
    throw new Error('Este navegador não guarda downloads. Abra o Dalet instalado ou no Chrome.');
  }
  // Pedir armazenamento persistente: sem ele o navegador pode
  // despejar a cópia sob pressão de espaço (declarado na tela).
  try { await navigator.storage?.persist?.(); } catch { /* segue sem */ }
  const total = 31104 + 32661;
  const arc = await baixarTabela<LinhaArc>(
    'verses', 'book,chapter,verse,text', { version: 'eq.ARC' },
    aoProgredir, 0, total);
  const cvc = await baixarTabela<LinhaCvc>(
    'verses_cvc', 'book,chapter,verse,text', {},
    aoProgredir, arc.length, total);
  if (arc.length < 30000 || cvc.length < 30000) {
    throw new Error('O download veio incompleto e nada foi guardado. Tente de novo com internet.');
  }
  const cache = await caches.open(CACHE_DOWNLOADS_BASE);
  // Agrupar por nome normalizado: o book_id da tabela verses
  // nao serve (quase tudo nulo, medido em 1 jan 2027) e a CVC
  // traz o mesmo livro em duas grafias de caixa.
  const idPorNome = new Map<string, string>();
  for (const livro of BIBLICAL_BOOKS) {
    idPorNome.set(chaveCvc(livro.name), livro.id);
  }
  idPorNome.set('canticos', 'can');
  idPorNome.set('lamentacoes de jeremias', 'lam');
  const porLivroArc = new Map<string, LinhaArc[]>();
  for (const l of arc) {
    const id = idPorNome.get(chaveCvc(l.book));
    if (!id) continue;
    const lista = porLivroArc.get(id) ?? [];
    lista.push(l); porLivroArc.set(id, lista);
  }
  const idPorChaveCvc = idPorNome;
  const porLivroCvc = new Map<string, LinhaCvc[]>();
  for (const l of cvc) {
    const id = idPorChaveCvc.get(chaveCvc(l.book));
    if (!id) continue;
    const lista = porLivroCvc.get(id) ?? [];
    lista.push(l); porLivroCvc.set(id, lista);
  }
  if (porLivroArc.size < 66 || porLivroCvc.size < 66) {
    throw new Error('O download veio incompleto e nada foi guardado. Tente de novo com internet.');
  }
  const guardar = async (url: string, dados: unknown) => {
    await cache.put(url, new Response(JSON.stringify(dados), {
      headers: { 'Content-Type': 'application/json' },
    }));
  };
  for (const [id, linhas] of porLivroArc) await guardar(urlLivro('ARC', id), linhas);
  for (const [id, linhas] of porLivroCvc) await guardar(urlLivro('CVC', id), linhas);
  await guardar(META_URL, {
    baixadoEm: new Date().toISOString(),
    versiculosArc: arc.length, registrosCvc: cvc.length,
  });
  return estadoBase();
}

export async function apagarBase(): Promise<void> {
  // Só o cache do pacote: anotações e escolhas ficam intactas.
  if (typeof caches !== 'undefined') await caches.delete(CACHE_DOWNLOADS_BASE);
}

/** Capítulo do pacote baixado, ou null se não houver download. */
export async function lerCapituloBaixado(
  traducao: 'ARC' | 'CVC', bookId: string, capitulo: number,
): Promise<Array<{ verse: number; text: string }> | null> {
  // Leitor mora no core (a busca também usa); aqui só reexporta.
  return lerCapituloBaseBaixado(traducao, bookId, capitulo);
}

/* ------------------------------------------------------------------ */
/* Fase 2 — pacotes Estudo e Busca (1 jan 2027, sem publicar)          */
/* ------------------------------------------------------------------ */

/**
 * Pacotes SEPARADOS, cada um no seu cache, fora dos tetos e da
 * faxina (o service worker preserva `dalet-downloads-*`):
 * - Estudo (`dalet-downloads-estudo-v1`, só Modo Estudo): Strong
 *   completo (14.197 verbetes da tabela `strong_entries`), interlinear
 *   dos 66 livros, originais (hebraico 1/2/3, grego, aramaico) e
 *   nomes. Os arquivos de dados ficam guardados nas URLs públicas
 *   `/dados/...`, então abrem offline pelo caminho de sempre.
 * - Busca (`dalet-downloads-busca-v1`, só Modo Estudo): ocorrências
 *   por faixa (30 arquivos) + índices busca-at/nt — a busca de
 *   raiz/morfologia e as ocorrências Strong sem internet.
 *
 * Tamanhos medidos no repo em 1 jan 2027 (bytes dos arquivos):
 * interlinear 66 livros 40.717.250; originais 8.783.312; nomes
 * 860.646 → Estudo sem Strong guarda 50.361.208 (~50,4 MB).
 * Ocorrências 21.315.730 + busca-at 18.696.363 + busca-nt 7.269.899
 * → Busca guarda 47.281.992 (~47,3 MB). Baixar é o comprimido
 * (gzip ~26% nas amostras medidas): Busca ~12,3 MB. O Strong vem do
 * Supabase e o tamanho é ESTIMADO (~7 MB guardado, ~2,1 MB para
 * baixar, 14.197 verbetes com definição PT+EN): Estudo baixar
 * ~15,2 MB, guardar ~57,4 MB. Declarado como "cerca de" na tela,
 * antes de baixar.
 *
 * Download incompleto NÃO guarda meta (a meta é a marca de pacote
 * completo e é gravada por último); sem pacote anterior, o cache
 * incompleto é apagado. Apagar um pacote apaga só o cache dele —
 * anotações, favoritos e escolhas intactos.
 */
export const ESTUDO_BAIXAR_MB = 15.2;
export const ESTUDO_GUARDAR_MB = 57.4;
export const BUSCA_BAIXAR_MB = 12.3;
export const BUSCA_GUARDAR_MB = 47.3;

export interface EstadoPacote {
  baixado: boolean;
  baixadoEm: string | null;
  /** Contagens do meta (verbetes, arquivos), para a tela declarar. */
  detalhe: Record<string, number>;
  persistente: boolean | null;
  usoMb: number | null;
  quotaMb: number | null;
}

export async function estadoPacote(
  pacote: Exclude<PacoteOffline, 'base'>,
): Promise<EstadoPacote> {
  const estado: EstadoPacote = {
    baixado: false, baixadoEm: null, detalhe: {},
    persistente: null, usoMb: null, quotaMb: null,
  };
  try {
    const meta = await metaPacote(pacote);
    if (meta) {
      estado.baixado = true;
      estado.baixadoEm =
        typeof meta.baixadoEm === 'string' ? meta.baixadoEm : null;
      for (const [chave, valor] of Object.entries(meta)) {
        if (typeof valor === 'number') estado.detalhe[chave] = valor;
      }
    }
    if (typeof navigator !== 'undefined' && navigator.storage) {
      estado.persistente = navigator.storage.persisted
        ? await navigator.storage.persisted().catch(() => null) : null;
      const est = navigator.storage.estimate
        ? await navigator.storage.estimate().catch(() => null) : null;
      if (est?.usage != null) estado.usoMb = est.usage / 1_000_000;
      if (est?.quota != null) estado.quotaMb = est.quota / 1_000_000;
    }
  } catch { /* estado honesto: não baixado */ }
  return estado;
}

export const estadoEstudo = (): Promise<EstadoPacote> => estadoPacote('estudo');
export const estadoBusca = (): Promise<EstadoPacote> => estadoPacote('busca');

async function pedirPersistencia(): Promise<void> {
  try { await navigator.storage?.persist?.(); } catch { /* segue sem */ }
}

/**
 * Baixa arquivos de dados públicos para o cache do pacote, na URL
 * pública de cada um. O cabeçalho avisa o service worker para não
 * duplicar a cópia no cache de navegação (teto/faxina): quem guarda
 * é só o pacote. Arquivo que não vem como envelope v1 aborta tudo.
 */
async function baixarArquivosDados(
  cache: Cache,
  urls: string[],
  aoProgredir: (feito: number, total: number) => void,
  baseFeito: number,
  totalGeral: number,
): Promise<void> {
  let feito = 0;
  for (const url of urls) {
    let resposta: Response;
    try {
      resposta = await fetch(url, {
        credentials: 'same-origin',
        headers: { 'x-dalet-download-pacote': '1' },
      });
    } catch {
      throw new Error(
        'O download parou no meio e nada foi guardado como pacote. Confira a internet e tente de novo.',
      );
    }
    if (!resposta.ok) {
      throw new Error(
        'O download parou no meio e nada foi guardado como pacote. Confira a internet e tente de novo.',
      );
    }
    const copia = resposta.clone();
    const envelope = (await resposta.json().catch(() => null)) as {
      versao?: number; dados?: unknown;
    } | null;
    if (!envelope || envelope.versao !== 1 || envelope.dados == null) {
      throw new Error(
        'Um arquivo do pacote veio em formato inesperado e nada foi guardado como pacote.',
      );
    }
    await cache.put(url, copia);
    feito += 1;
    aoProgredir(baseFeito + feito, totalGeral);
  }
}

/**
 * Strong completo da tabela `strong_entries`, paginado, só com os
 * campos da ficha/busca/contagem. `definition_pt_status` entrou
 * depois das migrations do repo: se a coluna não existir, tenta de
 * novo sem ela (a ficha declara o status como não informado).
 */
async function baixarStrong(
  aoProgredir: (feito: number, total: number) => void,
  baseFeito: number,
  totalGeral: number,
): Promise<LinhaStrongLocal[]> {
  const tentar = async (campos: readonly string[]): Promise<LinhaStrongLocal[]> => {
    const linhas: LinhaStrongLocal[] = [];
    let offset = 0;
    for (;;) {
      const params = new URLSearchParams({
        select: campos.join(','),
        order: 'strong_number.asc',
        limit: '1000',
        offset: String(offset),
      });
      const { data } = await dataPortal.tableOrThrow<LinhaStrongLocal[]>(
        'strong_entries', params,
      );
      const lote = data ?? [];
      linhas.push(...lote);
      // Progresso do Strong em ~15 passos (páginas de 1.000).
      aoProgredir(
        baseFeito + Math.min(15, Math.ceil(linhas.length / 1000)),
        totalGeral,
      );
      if (lote.length < 1000) break;
      offset += 1000;
    }
    return linhas;
  };
  try {
    return await tentar(CAMPOS_STRONG_LOCAL);
  } catch (erro) {
    const semStatus = CAMPOS_STRONG_LOCAL.filter(
      (c) => c !== 'definition_pt_status',
    );
    try {
      return await tentar(semStatus);
    } catch {
      throw erro;
    }
  }
}

async function baixarPacote(
  pacote: Exclude<PacoteOffline, 'base'>,
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoPacote> {
  if (typeof caches === 'undefined') {
    throw new Error('Este navegador não guarda downloads. Abra o Dalet instalado ou no Chrome.');
  }
  await pedirPersistencia();
  const tinhaPacote = (await metaPacote(pacote)) !== null;
  const cache = await caches.open(CACHE_DO_PACOTE[pacote]);
  try {
    if (pacote === 'estudo') {
      const urls = arquivosDadosEstudo(BIBLICAL_BOOKS.map((l) => l.id));
      const total = urls.length + 15;
      const strong = await baixarStrong(aoProgredir, 0, total);
      const hebraico = strong.filter((l) => l.language === 'hebrew');
      const grego = strong.filter((l) => l.language === 'greek');
      if (strong.length < 14197 || hebraico.length < 8674 || grego.length < 5523) {
        throw new Error('O download veio incompleto e nada foi guardado como pacote. Tente de novo com internet.');
      }
      const guardarStrong = async (
        area: 'hebraico' | 'grego', linhas: LinhaStrongLocal[],
      ) => {
        await cache.put(urlStrongLocal(area), new Response(
          JSON.stringify(linhas),
          { headers: { 'Content-Type': 'application/json' } },
        ));
      };
      await guardarStrong('hebraico', hebraico);
      await guardarStrong('grego', grego);
      await baixarArquivosDados(cache, urls, aoProgredir, 15, total);
      // Meta por último: é a marca de pacote completo.
      await cache.put(META_DO_PACOTE.estudo, new Response(JSON.stringify({
        baixadoEm: new Date().toISOString(),
        verbetesStrong: strong.length,
        arquivos: urls.length,
      }), { headers: { 'Content-Type': 'application/json' } }));
    } else {
      const urls = arquivosDadosBusca();
      await baixarArquivosDados(cache, urls, aoProgredir, 0, urls.length);
      await cache.put(META_DO_PACOTE.busca, new Response(JSON.stringify({
        baixadoEm: new Date().toISOString(),
        arquivos: urls.length,
      }), { headers: { 'Content-Type': 'application/json' } }));
    }
  } catch (erro) {
    // Incompleto não guarda meta: sem pacote anterior, apaga o
    // cache pela metade. Com pacote anterior, a meta antiga fica
    // e os arquivos são os mesmos nomes versionados.
    if (!tinhaPacote) await caches.delete(CACHE_DO_PACOTE[pacote]);
    esquecerStrongLocal();
    throw erro;
  }
  esquecerStrongLocal();
  return estadoPacote(pacote);
}

export function baixarEstudo(
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoPacote> {
  return baixarPacote('estudo', aoProgredir);
}

export function baixarBusca(
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoPacote> {
  return baixarPacote('busca', aoProgredir);
}

/** Apaga só o cache do pacote: anotações e escolhas ficam intactas. */
export async function apagarPacote(
  pacote: Exclude<PacoteOffline, 'base'>,
): Promise<void> {
  if (typeof caches !== 'undefined') {
    await caches.delete(CACHE_DO_PACOTE[pacote]);
  }
  esquecerStrongLocal();
}

export const apagarEstudo = (): Promise<void> => apagarPacote('estudo');
export const apagarBusca = (): Promise<void> => apagarPacote('busca');
