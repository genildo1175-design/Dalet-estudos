import { dataPortal } from '../core/dataPortal';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  CACHE_DO_PACOTE,
  CACHE_DOWNLOADS_AUDIO,
  MANIFESTO_AUDIO_URL,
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

/* ------------------------------------------------------------------ */
/* Fase 3 — Imagens das revistas + Livros/Cursos em texto              */
/* ------------------------------------------------------------------ */

/**
 * Pacotes separados, só Modo Estudo (revistas, Biblioteca de estudo
 * e cursos moram no Estudo; Base continua nos dois modos):
 * - Imagens (`dalet-downloads-imagens-v1`): imagens das revistas e
 *   módulos de estudo nas URLs públicas — o service worker acha a
 *   cópia do pacote antes da rede.
 * - Livros (`dalet-downloads-livros-v1`): textos dos livros antigos
 *   e dos cursos em /dados/... — carregarDadosServidor lê o pacote
 *   completo antes da rede. Áudio dos cursos NÃO entra (Fase 4).
 * A lista exata mora nos manifestos versionados
 * /dados/downloads-{imagens,livros}-v1.json (gerados do repo na
 * publicação), para a lista não pesar no JS. Tamanho mostrado
 * antes de baixar; meta por último; incompleto sem meta e cache
 * incompleto apagado se não havia pacote; apagar só o pacote.
 */
export const IMAGENS_BAIXAR_MB = 32.6;
export const IMAGENS_GUARDAR_MB = 32.6;
export const LIVROS_BAIXAR_MB = 3.4;
export const LIVROS_GUARDAR_MB = 13.2;

interface ManifestoPacote {
  arquivos: Array<{ url: string; bytes: number }>;
  totalBytes: number;
}

async function baixarManifesto(
  pacote: 'imagens' | 'livros',
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoPacote> {
  if (typeof caches === 'undefined') {
    throw new Error('Este navegador não guarda downloads. Abra o Dalet instalado ou no Chrome.');
  }
  await pedirPersistencia();
  const urlManifesto = pacote === 'imagens'
    ? '/dados/downloads-imagens-v1.json'
    : '/dados/downloads-livros-v1.json';
  const respostaManifesto = await fetch(urlManifesto, {
    credentials: 'same-origin',
    headers: { 'x-dalet-download-pacote': '1' },
  }).catch(() => null);
  if (!respostaManifesto?.ok) {
    throw new Error('Não foi possível começar o download. Confira a internet e tente de novo.');
  }
  const envelope = (await respostaManifesto.json().catch(() => null)) as {
    versao?: number; dados?: ManifestoPacote;
  } | null;
  const manifesto = envelope?.versao === 1 ? envelope.dados : null;
  if (!manifesto || !Array.isArray(manifesto.arquivos) || manifesto.arquivos.length === 0) {
    throw new Error('A lista do pacote veio em formato inesperado e nada foi guardado.');
  }
  for (const arquivo of manifesto.arquivos) {
    if (!arquivo.url.startsWith('/') || arquivo.url.startsWith('//') ||
        !(arquivo.bytes > 0)) {
      throw new Error('A lista do pacote veio em formato inesperado e nada foi guardado.');
    }
  }
  const tinhaPacote = (await metaPacote(pacote)) !== null;
  const cache = await caches.open(CACHE_DO_PACOTE[pacote]);
  try {
    let feito = 0;
    for (const arquivo of manifesto.arquivos) {
      const resposta = await fetch(arquivo.url, {
        credentials: 'same-origin',
        headers: { 'x-dalet-download-pacote': '1' },
      }).catch(() => null);
      if (!resposta?.ok) {
        throw new Error('O download parou no meio e nada foi guardado como pacote. Confira a internet e tente de novo.');
      }
      await cache.put(arquivo.url, resposta);
      feito += 1;
      aoProgredir(feito, manifesto.arquivos.length);
    }
    await cache.put(META_DO_PACOTE[pacote], new Response(JSON.stringify({
      baixadoEm: new Date().toISOString(),
      arquivos: manifesto.arquivos.length,
      bytes: manifesto.totalBytes,
    }), { headers: { 'Content-Type': 'application/json' } }));
  } catch (erro) {
    if (!tinhaPacote) await caches.delete(CACHE_DO_PACOTE[pacote]);
    throw erro;
  }
  return estadoPacote(pacote);
}

export const estadoImagens = (): Promise<EstadoPacote> => estadoPacote('imagens');
export const estadoLivros = (): Promise<EstadoPacote> => estadoPacote('livros');
/**
 * Imagens das revistas moram em src/assets/images/<revista>/ e o
 * Vite emite /assets/<nome>-<hash>.webp: a lista exata só existe
 * no build. import.meta.glob (só URLs, preguiçoso neste módulo)
 * entrega as URLs reais sem manifesto nem mover arquivo — e sem
 * baixar imagem nenhuma até a pessoa tocar em Baixar. Só pastas
 * de revistas/módulos do Modo Estudo (329 imagens, 32.604.588 B
 * medidos na main afe2a49); imagens do Simples (devocional,
 * livros, palavra de hoje, início) não entram neste pacote.
 */
const URLS_IMAGENS_REVISTAS = Object.values(
  import.meta.glob(
    [
      '../../assets/images/escatologia/*.webp',
      '../../assets/images/genealogias/*.webp',
      '../../assets/images/linha-do-tempo/*.webp',
      '../../assets/images/simbolismo/*.webp',
      '../../assets/images/tabernaculo/*.webp',
      '../../assets/images/tempos-de-deus/*.webp',
      '../../assets/images/povos/*.webp',
      '../../assets/images/podcast/*.webp',
      '../../assets/images/sermoes/*.webp',
    ],
    { eager: true, query: '?url', import: 'default' },
  ) as Record<string, string>,
);

export async function baixarImagens(
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoPacote> {
  if (typeof caches === 'undefined') {
    throw new Error('Este navegador não guarda downloads. Abra o Dalet instalado ou no Chrome.');
  }
  const urls = [...new Set(URLS_IMAGENS_REVISTAS)];
  if (urls.length === 0) {
    throw new Error('A lista de imagens veio vazia e nada foi guardado.');
  }
  await pedirPersistencia();
  const tinhaPacote = (await metaPacote('imagens')) !== null;
  const cache = await caches.open(CACHE_DO_PACOTE.imagens);
  try {
    let feito = 0;
    for (const url of urls) {
      const resposta = await fetch(url, {
        credentials: 'same-origin',
        headers: { 'x-dalet-download-pacote': '1' },
      }).catch(() => null);
      if (!resposta?.ok) {
        throw new Error('O download parou no meio e nada foi guardado como pacote. Confira a internet e tente de novo.');
      }
      await cache.put(url, resposta);
      feito += 1;
      aoProgredir(feito, urls.length);
    }
    await cache.put(META_DO_PACOTE.imagens, new Response(JSON.stringify({
      baixadoEm: new Date().toISOString(),
      arquivos: urls.length,
      bytes: 32604588,
    }), { headers: { 'Content-Type': 'application/json' } }));
  } catch (erro) {
    if (!tinhaPacote) await caches.delete(CACHE_DO_PACOTE.imagens);
    throw erro;
  }
  return estadoPacote('imagens');
}
export function baixarLivros(
  aoProgredir: (feito: number, total: number) => void,
): Promise<EstadoPacote> { return baixarManifesto('livros', aoProgredir); }
export const apagarImagens = (): Promise<void> => apagarPacote('imagens');
export const apagarLivros = (): Promise<void> => apagarPacote('livros');

/* ------------------------------------------------------------------ */
/* Fase 4 — Áudio um a um (podcast, pregação, rádio, cursos, hebraico) */
/* ------------------------------------------------------------------ */

/**
 * Nada de baixar tudo: cada episódio, pregação, faixa, aula e livro
 * em hebraico é um item com tamanho mostrado ANTES de baixar, no
 * manifesto versionado /dados/downloads-audio-v1.json (tamanhos
 * medidos; cursos e hebraico estimados, declarados "cerca de").
 * Cache próprio `dalet-downloads-audio-v1`, fora dos tetos e da
 * faxina: arquivo em /offline-audio/<caminho> e meta do item em
 * /offline-audio/meta/<id>.json gravado POR ÚLTIMO — sem meta, o
 * service worker não serve o item como baixado. Apagar um item
 * apaga só os arquivos dele; anotações e escolhas intactas.
 *
 * O download passa por /api/audio?f=<caminho>&baixar=1 (o baixar=1
 * avisa o service worker para ir à rede de verdade): com o áudio
 * no Backblaze, a resposta vem assinada de lá; sem ativação, vem
 * o arquivo local. ATENÇÃO ao teto gratuito diário do Backblaze
 * (download): baixar muitos itens no mesmo dia consome o teto —
 * a tela avisa antes, e o hebraico é livro a livro por isso.
 * Resposta que não é áudio (erro, página) aborta sem guardar meta.
 */
export interface ItemAudioOffline {
  id: string;
  titulo: string;
  detalhe: string;
  bytes: number;
  arquivos: string[];
}
export interface GrupoAudioOffline {
  id: string;
  titulo: string;
  descricao: string;
  totalBytes: number;
  itens: ItemAudioOffline[];
}

const CAMINHO_AUDIO_VALIDO =
  /^(?:(?:radio|podcast|pregacao|musicas|hebraico|historia)\/[a-z0-9][a-z0-9-]*|cursos\/professor\/[a-z0-9][a-z0-9-]*)\.(?:mp3|opus|ogg|m4a)$/;

export async function catalogoAudioOffline(): Promise<GrupoAudioOffline[]> {
  const resposta = await fetch(MANIFESTO_AUDIO_URL, {
    credentials: 'same-origin',
  }).catch(() => null);
  if (!resposta?.ok) {
    throw new Error('Não foi possível carregar a lista de áudios. Confira a internet e tente de novo.');
  }
  const envelope = (await resposta.json().catch(() => null)) as {
    versao?: number; dados?: { grupos?: GrupoAudioOffline[] };
  } | null;
  const grupos = envelope?.versao === 1 ? envelope.dados?.grupos : null;
  if (!Array.isArray(grupos) || grupos.length === 0) {
    throw new Error('A lista de áudios veio em formato inesperado.');
  }
  for (const grupo of grupos) {
    for (const item of grupo.itens) {
      if (!(item.bytes > 0) || item.arquivos.length === 0 ||
          item.arquivos.some((a) => !CAMINHO_AUDIO_VALIDO.test(a))) {
        throw new Error('A lista de áudios veio em formato inesperado.');
      }
    }
  }
  return grupos;
}

/** Ids dos itens de áudio já baixados neste aparelho. */
export async function itensAudioBaixados(): Promise<Set<string>> {
  const baixados = new Set<string>();
  if (typeof caches === 'undefined') return baixados;
  try {
    const cache = await caches.open(CACHE_DOWNLOADS_AUDIO);
    for (const pedido of await cache.keys()) {
      const caminho = new URL(pedido.url).pathname;
      const m = caminho.match(/^\/offline-audio\/meta\/([a-z0-9-]+)\.json$/);
      if (m) baixados.add(m[1]);
    }
  } catch { /* estado honesto: nada baixado */ }
  return baixados;
}

export async function baixarItemAudio(
  item: ItemAudioOffline,
  aoProgredir: (feito: number, total: number) => void,
): Promise<void> {
  if (typeof caches === 'undefined') {
    throw new Error('Este navegador não guarda downloads. Abra o Dalet instalado ou no Chrome.');
  }
  await pedirPersistencia();
  const cache = await caches.open(CACHE_DOWNLOADS_AUDIO);
  const tinhaItem = (await cache.match(`/offline-audio/meta/${item.id}.json`)) != null;
  try {
    let feito = 0;
    for (const arquivo of item.arquivos) {
      const resposta = await fetch(
        `/api/audio?f=${encodeURIComponent(arquivo)}&baixar=1`,
        { credentials: 'same-origin' },
      ).catch(() => null);
      const tipo = resposta?.headers.get('content-type') ?? '';
      if (!resposta?.ok || (!tipo.startsWith('audio/') && tipo !== 'application/octet-stream')) {
        throw new Error(
          'O download parou no meio e nada foi guardado como baixado. Confira a internet — e o limite diário do servidor de áudios — e tente de novo.',
        );
      }
      await cache.put(`/offline-audio/${arquivo}`, resposta);
      feito += 1;
      aoProgredir(feito, item.arquivos.length);
    }
    // Meta por último: é a marca de item completo.
    await cache.put(`/offline-audio/meta/${item.id}.json`, new Response(
      JSON.stringify({ baixadoEm: new Date().toISOString(), bytes: item.bytes, arquivos: item.arquivos.length }),
      { headers: { 'Content-Type': 'application/json' } },
    ));
  } catch (erro) {
    // Incompleto sem meta não é servido; sem item anterior, limpa
    // os arquivos pela metade para não ocupar o aparelho.
    if (!tinhaItem) {
      for (const arquivo of item.arquivos) {
        await cache.delete(`/offline-audio/${arquivo}`).catch(() => false);
      }
    }
    throw erro;
  }
}

/** Apaga só os arquivos do item: anotações e escolhas intactas. */
export async function apagarItemAudio(item: ItemAudioOffline): Promise<void> {
  if (typeof caches === 'undefined') return;
  const cache = await caches.open(CACHE_DOWNLOADS_AUDIO);
  await cache.delete(`/offline-audio/meta/${item.id}.json`);
  for (const arquivo of item.arquivos) {
    await cache.delete(`/offline-audio/${arquivo}`);
  }
}
