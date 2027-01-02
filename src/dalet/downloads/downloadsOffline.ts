import { dataPortal } from '../core/dataPortal';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';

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
  try {
    if (typeof caches === 'undefined') return null;
    const cache = await caches.open(CACHE_DOWNLOADS_BASE);
    const resposta = await cache.match(urlLivro(traducao, bookId));
    if (!resposta) return null;
    const linhas = (await resposta.json()) as Array<{
      chapter: number; verse: number; text: string;
    }>;
    const doCapitulo = linhas.filter((l) => Number(l.chapter) === capitulo);
    return doCapitulo.length > 0 ? doCapitulo : null;
  } catch {
    return null;
  }
}
