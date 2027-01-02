/**
 * Leitura dos pacotes offline baixados (Fase 2, 1 jan 2027).
 *
 * Mora no core porque quem lê é o core (dadosServidor, strongService,
 * buscaInterlinear) e a cerca não deixa o core importar `downloads/`.
 * Quem BAIXA é `downloads/downloadsOffline.ts`, que importa daqui os
 * nomes de cache, as listas de arquivos e os formatos guardados —
 * uma fonte só para os dois lados.
 *
 * Pacotes separados, cada um no seu cache `dalet-downloads-*`, fora
 * dos tetos e da faxina do service worker (ele preserva o prefixo):
 * - Base (`dalet-downloads-base-v1`, Fase 1): ARC + CVC por livro em
 *   `/offline-base/<ARC|CVC>/<livro>.json`;
 * - Estudo (`dalet-downloads-estudo-v1`): Strong completo em
 *   `/offline-estudo/strong-<hebraico|grego>.json` + os arquivos de
 *   dados do interlinear (66 livros), dos originais e de nomes
 *   guardados na MESMA URL pública `/dados/...` em que o aplicativo
 *   já os pede — assim `carregarDadosServidor` e o service worker
 *   acham a cópia sem caminho novo;
 * - Busca (`dalet-downloads-busca-v1`): ocorrências por faixa (30
 *   arquivos) + índices `busca-at/nt-v1.json`, também nas URLs
 *   públicas `/dados/interlinear/...`.
 *
 * A marca de pacote completo é o `meta.json` de cada pacote, gravado
 * POR ÚLTIMO no download: sem meta, nada daqui é servido como pacote
 * (download incompleto não vira pacote; quem baixa apaga o cache
 * incompleto quando não havia pacote anterior). Apagar um pacote
 * apaga só o cache dele — anotações, favoritos e escolhas não moram
 * em Cache Storage e não são tocados.
 */

export const CACHE_DOWNLOADS_BASE = 'dalet-downloads-base-v1';
export const CACHE_DOWNLOADS_ESTUDO = 'dalet-downloads-estudo-v1';
export const CACHE_DOWNLOADS_BUSCA = 'dalet-downloads-busca-v1';
export const CACHE_DOWNLOADS_IMAGENS = 'dalet-downloads-imagens-v1';
export const CACHE_DOWNLOADS_LIVROS = 'dalet-downloads-livros-v1';
// Fase 4: áudio um a um (podcast, pregação, rádio, cursos, hebraico
// por livro) no mesmo cache próprio; cada item tem meta próprio em
// /offline-audio/meta/<id>.json, gravado por último.
export const CACHE_DOWNLOADS_AUDIO = 'dalet-downloads-audio-v1';
export const MANIFESTO_AUDIO_URL = '/dados/downloads-audio-v1.json';

export const META_BASE_URL = '/offline-base/meta.json';
export const META_ESTUDO_URL = '/offline-estudo/meta.json';
export const META_BUSCA_URL = '/offline-busca/meta.json';
export const META_IMAGENS_URL = '/offline-imagens/meta.json';
export const META_LIVROS_URL = '/offline-livros/meta.json';
export const MANIFESTO_IMAGENS_URL = '/dados/downloads-imagens-v1.json';
export const MANIFESTO_LIVROS_URL = '/dados/downloads-livros-v1.json';

export type PacoteOffline = 'base' | 'estudo' | 'busca' | 'imagens' | 'livros';

export const CACHE_DO_PACOTE: Record<PacoteOffline, string> = {
  base: CACHE_DOWNLOADS_BASE,
  estudo: CACHE_DOWNLOADS_ESTUDO,
  busca: CACHE_DOWNLOADS_BUSCA,
  imagens: CACHE_DOWNLOADS_IMAGENS,
  livros: CACHE_DOWNLOADS_LIVROS,
};

export const META_DO_PACOTE: Record<PacoteOffline, string> = {
  base: META_BASE_URL,
  estudo: META_ESTUDO_URL,
  busca: META_BUSCA_URL,
  imagens: META_IMAGENS_URL,
  livros: META_LIVROS_URL,
};

/**
 * Cards da tela Downloads por modo (regra do Modo Simples × Estudo):
 * Base nos dois modos; Estudo e Busca só no Modo Estudo. A tela lê
 * o modo com `useModoApp` (core/modoApp) e mostra só estes cards —
 * sem menu novo nem entrada duplicada.
 */
export function cardsDownloadsVisiveis(
  modo: 'simples' | 'estudo',
): Array<PacoteOffline | 'audio'> {
  return modo === 'estudo'
    ? ['base', 'estudo', 'busca', 'imagens', 'livros', 'audio']
    : ['base'];
}

/* ------------------------------------------------------------------ */
/* Listas de arquivos de cada pacote (URLs públicas /dados/...)        */
/* ------------------------------------------------------------------ */

/** Originais e nomes do pacote Estudo (medidos no repo em 1 jan 2027). */
export const ARQUIVOS_ORIGINAIS_E_NOMES: readonly string[] = [
  '/dados/original-hebraico-1-v1.json',
  '/dados/original-hebraico-2-v1.json',
  '/dados/original-hebraico-3-v1.json',
  '/dados/original-grego-v1.json',
  '/dados/original-aramaico-v1.json',
  '/dados/nomes-v1.json',
];

/**
 * Arquivos de dados do pacote Estudo: interlinear dos 66 livros
 * (ids de BIBLICAL_BOOKS, arquivo `<id>-v1.json` no manifesto
 * público) + originais + nomes. O Strong não é arquivo público:
 * vem da tabela `strong_entries` e é guardado à parte.
 */
export function arquivosDadosEstudo(idsLivros: readonly string[]): string[] {
  return [
    ...idsLivros.map((id) => `/dados/interlinear/${id}-v1.json`),
    ...ARQUIVOS_ORIGINAIS_E_NOMES,
  ];
}

/** Faixas de ocorrências: H0000–H8500 e G0000–G5500, de 500 em 500. */
export function arquivosOcorrencias(): string[] {
  const arquivos: string[] = [];
  for (let faixa = 0; faixa <= 8500; faixa += 500) {
    arquivos.push(
      `/dados/interlinear/ocorrencias-H${String(faixa).padStart(4, '0')}-v1.json`,
    );
  }
  for (let faixa = 0; faixa <= 5500; faixa += 500) {
    arquivos.push(
      `/dados/interlinear/ocorrencias-G${String(faixa).padStart(4, '0')}-v1.json`,
    );
  }
  return arquivos;
}

/** Arquivos de dados do pacote Busca: ocorrências + índices. */
export function arquivosDadosBusca(): string[] {
  return [
    ...arquivosOcorrencias(),
    '/dados/interlinear/busca-at-v1.json',
    '/dados/interlinear/busca-nt-v1.json',
  ];
}

/* ------------------------------------------------------------------ */
/* Estado e leitura crua dos caches                                    */
/* ------------------------------------------------------------------ */

export interface MetaPacote {
  baixadoEm?: string;
  [chave: string]: unknown;
}

async function abrirCache(nome: string): Promise<Cache | null> {
  try {
    if (typeof caches === 'undefined') return null;
    return await caches.open(nome);
  } catch {
    return null;
  }
}

/** Meta do pacote, ou null se não baixado/incompleto. */
export async function metaPacote(
  pacote: PacoteOffline,
): Promise<MetaPacote | null> {
  const cache = await abrirCache(CACHE_DO_PACOTE[pacote]);
  if (!cache) return null;
  try {
    const resposta = await cache.match(META_DO_PACOTE[pacote]);
    if (!resposta) return null;
    return (await resposta.json()) as MetaPacote;
  } catch {
    return null;
  }
}

export async function pacoteBaixado(pacote: PacoteOffline): Promise<boolean> {
  return (await metaPacote(pacote)) !== null;
}

/**
 * Cópia baixada de um arquivo de dados (`/dados/...`), procurada nos
 * pacotes Estudo e Busca — só quando o pacote está completo (meta
 * presente). É o que faz interlinear, originais, nomes e ocorrências
 * abrirem sem internet depois do download, pelo mesmo caminho que já
 * lê o cache de navegação.
 */
export async function lerDadosDeDownloads(
  url: string,
): Promise<Response | null> {
  for (const pacote of ['estudo', 'busca', 'livros'] as const) {
    if (!(await pacoteBaixado(pacote))) continue;
    const cache = await abrirCache(CACHE_DO_PACOTE[pacote]);
    if (!cache) continue;
    try {
      const resposta = await cache.match(url, { ignoreVary: true });
      if (resposta) return resposta;
    } catch {
      // Cópia ilegível não prende a leitura: tenta o próximo pacote.
    }
  }
  return null;
}

/**
 * Capítulo da Base baixada (ARC/CVC), ou null sem download. Mora no
 * core para a busca de ocorrências usar o texto já no aparelho antes
 * de pedir ao Supabase; `downloads/` reexporta para a tela.
 */
export async function lerCapituloBaseBaixado(
  traducao: 'ARC' | 'CVC',
  bookId: string,
  capitulo: number,
): Promise<Array<{ verse: number; text: string }> | null> {
  try {
    const cache = await abrirCache(CACHE_DOWNLOADS_BASE);
    if (!cache) return null;
    if (!(await cache.match(META_BASE_URL))) return null;
    const resposta = await cache.match(
      `/offline-base/${traducao}/${bookId}.json`,
    );
    if (!resposta) return null;
    const linhas = (await resposta.json()) as Array<{
      chapter: number;
      verse: number;
      text: string;
    }>;
    const doCapitulo = linhas.filter((l) => Number(l.chapter) === capitulo);
    return doCapitulo.length > 0 ? doCapitulo : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Strong local (pacote Estudo)                                        */
/* ------------------------------------------------------------------ */

/**
 * Linha da tabela `strong_entries` guardada no pacote: só os campos
 * que a ficha, a busca e a contagem usam (conferidos na migration
 * 001 e nas RPCs 002 do repo). `definition_pt_status` entrou depois
 * das migrations do repo (a ficha já o consome via RPC); quem baixa
 * tenta com ele e, se a coluna não existir, baixa sem ele.
 */
export interface LinhaStrongLocal {
  strong_number: string;
  numeric_id: number;
  language: 'hebrew' | 'greek';
  original_word: string;
  original_unpointed: string;
  transliteration: string;
  pronunciation: string | null;
  derivation: string;
  root_code: string | null;
  root_consonants: string | null;
  root_transliteration: string | null;
  part_of_speech: string | null;
  pos_category: string | null;
  definition_en: string | null;
  definition_pt: string | null;
  definition_pt_status?: 'ia' | 'revisada' | null;
  short_definition_en: string | null;
  short_definition_pt: string | null;
  definitions_json: unknown;
  derived_json: unknown;
  occurrences_count: number | null;
  [campo: string]: unknown;
}

export const CAMPOS_STRONG_LOCAL: readonly string[] = [
  'strong_number', 'numeric_id', 'language', 'original_word',
  'original_unpointed', 'transliteration', 'pronunciation',
  'derivation', 'root_code', 'root_consonants', 'root_transliteration',
  'part_of_speech', 'pos_category', 'definition_en', 'definition_pt',
  'definition_pt_status', 'short_definition_en', 'short_definition_pt',
  'definitions_json', 'derived_json', 'occurrences_count',
];

export function urlStrongLocal(area: 'hebraico' | 'grego'): string {
  return `/offline-estudo/strong-${area}.json`;
}

const strongEmMemoria = new Map<string, Promise<LinhaStrongLocal[] | null>>();

/** Esquece o Strong em memória (apagar/baixar de novo o pacote). */
export function esquecerStrongLocal(): void {
  strongEmMemoria.clear();
  indicesBuscaEmMemoria = null;
}

/**
 * Verbetes de uma língua do pacote Estudo, ou null se o pacote não
 * está baixado/completo. Fica em memória na sessão: a ficha não relê
 * o arquivo inteiro a cada abertura.
 */
export function carregarStrongLocal(
  area: 'hebraico' | 'grego',
): Promise<LinhaStrongLocal[] | null> {
  let promessa = strongEmMemoria.get(area);
  if (!promessa) {
    promessa = (async (): Promise<LinhaStrongLocal[] | null> => {
      if (!(await pacoteBaixado('estudo'))) return null;
      const cache = await abrirCache(CACHE_DOWNLOADS_ESTUDO);
      if (!cache) return null;
      try {
        const resposta = await cache.match(urlStrongLocal(area));
        if (!resposta) return null;
        const linhas = (await resposta.json()) as LinhaStrongLocal[];
        return Array.isArray(linhas) && linhas.length > 0 ? linhas : null;
      } catch {
        return null;
      }
    })();
    strongEmMemoria.set(area, promessa);
    promessa.then((linhas) => {
      // Não baixado agora não pode prender a sessão: se a pessoa
      // baixar o pacote depois, a próxima leitura tenta de novo.
      if (!linhas && strongEmMemoria.get(area) === promessa) {
        strongEmMemoria.delete(area);
      }
    });
  }
  return promessa;
}

/** dalet_unaccent_latin: tira acento latino, mantém o resto. */
const ACENTOS_DE =
  'áàâãäåāăąÁÀÂÃÄÅĀĂĄéèêëēĕėęěÉÈÊËĒĔĖĘĚíìîïĩīĭįİÍÌÎÏĨĪĬĮóòôõöøōŏőÓÒÔÕÖØŌŎŐúùûüũūŭůűųÚÙÛÜŨŪŬŮŰŲýÿŷÝŸŶñÑçÇ';
const ACENTOS_PARA =
  'aaaaaaaaaAAAAAAAAAeeeeeeeeeEEEEEEEEEiiiiiiiiIIIIIIIIoooooooooOOOOOOOOOuuuuuuuuuUUUUUUUUUyyyYYYnNcC';
const MAPA_ACENTOS = new Map(
  [...ACENTOS_DE].map((c, i) => [c, ACENTOS_PARA[i]]),
);

export function semAcentoLatino(valor: string): string {
  let saida = '';
  for (const c of valor) saida += MAPA_ACENTOS.get(c) ?? c;
  return saida;
}

function normalizarCodigoStrong(termo: string, prefixo: 'H' | 'G'): string {
  const digitos = termo.trim().toUpperCase().replace(/^[HG]/, '');
  return prefixo + digitos.padStart(4, '0');
}

/**
 * Item no formato da RPC de léxico (RpcLexiconItem do strongService),
 * montado do registro local com a mesma semântica da RPC 002:
 * definição PT quando existe, senão o inglês original com aviso;
 * derivado da raiz a partir de root_code; contagem de ocorrências.
 */
export function montarItemRpcStrong(
  linha: LinhaStrongLocal,
  raiz: LinhaStrongLocal | undefined,
): Record<string, unknown> {
  const hebraico = linha.language === 'hebrew';
  const definicoes = Array.isArray(linha.definitions_json)
    ? (linha.definitions_json as unknown[]).filter(
        (d): d is string => typeof d === 'string' && d.length > 0,
      )
    : [];
  // Com definition_pt, a definição exibida é a portuguesa (como na
  // RPC atual, que devolve PT + status); definitions_json guarda o
  // inglês original e só entra sem PT.
  const lexicalDefinitions = linha.definition_pt
    ? [linha.definition_pt]
    : definicoes.length > 0
      ? definicoes
      : [linha.definition_en ?? 'Definição não disponível nesta edição.'];
  const derivados =
    Array.isArray(linha.derived_json) && linha.derived_json.length > 0
      ? linha.derived_json
      : linha.root_code
        ? [
            {
              [hebraico ? 'hebrewWord' : 'greekWord']:
                raiz?.original_word ?? '',
              transliteration: raiz?.transliteration ?? '',
              strongNumber: linha.root_code,
              partOfSpeech: 'Não classificado',
              relationNote: `Raiz/derivação registrada por Strong: ${linha.derivation ?? ''}`,
            },
          ]
        : [];
  return {
    id: linha.strong_number,
    [hebraico ? 'hebrewWord' : 'greekWord']: linha.original_word,
    unpointedWord: linha.original_unpointed,
    transliteration: linha.transliteration,
    pronunciation: linha.pronunciation ?? '',
    root: {
      consonants: linha.root_consonants ?? '',
      transliteration: linha.root_transliteration ?? '',
      status: linha.root_consonants ? 'attested' : 'debated',
      note: linha.root_consonants
        ? 'Raiz mapeada.'
        : `Raiz ainda não mapeada nesta base. Derivação original de Strong: ${linha.derivation ?? ''}`,
    },
    lexicalDefinitions,
    definitionPtStatus: linha.definition_pt
      ? (linha.definition_pt_status ?? null)
      : null,
    contextualMeanings: [],
    partOfSpeech: linha.part_of_speech ?? 'Não classificado',
    partOfSpeechCategory: linha.pos_category ?? 'Não classificado',
    verbalForm: {
      applicable: linha.pos_category === 'Verbo',
      binyanim: [],
      aspectNotes: 'Binyanim ainda não mapeados nesta base (Fase 2 — MorphHB).',
    },
    morphology: {
      singular: '', plural: '', gender: '',
      constructNotes: 'Morfologia detalhada ainda não importada (Fase 2 — BDB/MorphHB).',
    },
    ...(hebraico
      ? { otOccurrencesCount: linha.occurrences_count ?? 0 }
      : { ntOccurrencesCount: linha.occurrences_count ?? 0 }),
    derivedWords: derivados,
    strongNumbers: [linha.strong_number],
    senseComparison: [],
    verseReferences: [],
    lexicalSource: {
      sourceName: hebraico
        ? 'Strong — Dicionário de Hebraico (James Strong, 1894) · edição Open Scriptures (CC BY-SA)'
        : 'Strong — Dicionário de Grego (James Strong, 1890) · edição Open Scriptures (CC BY-SA)',
      licenseType:
        'Domínio público (texto original); edição JSON Open Scriptures CC BY-SA',
      isDemonstrativeSpecimen: false,
      verificationNote: linha.definition_pt
        ? linha.definition_pt_status === 'ia'
          ? 'Definição em português traduzida por IA, ainda não revisada.'
          : 'Definição em português revisada.'
        : 'Definição original em inglês (Strong); tradução para o português ainda não revisada.',
    },
  };
}

/**
 * Busca no Strong local com a semântica da RPC (002): modos strong,
 * hebrew/greek (original), transliteration, portuguese e all; filtro
 * de classe por pos_category; ordem por numeric_id; total exato.
 * A busca em português da RPC também usa full-text (search_vector_pt);
 * localmente é trecho na definição — declarado na auditoria.
 */
export function buscarStrongLocal(
  linhas: LinhaStrongLocal[],
  args: {
    area: 'hebraico' | 'grego';
    term: string;
    mode: string;
    limit: number;
    offset: number;
    partOfSpeech?: string | null;
  },
): { items: Array<Record<string, unknown>>; totalCount: number } {
  const prefixo = args.area === 'hebraico' ? 'H' : 'G';
  const termo = args.term.trim();
  const modo = (args.mode || 'all').toLowerCase();
  const limite = Math.min(Math.max(1, args.limit), 100);
  const deslocamento = Math.max(0, args.offset);
  const termoMinusculo = termo.toLowerCase();
  const termoSemAcento = semAcentoLatino(termoMinusculo);
  const contem = (valor: string | null | undefined) =>
    (valor ?? '').toLowerCase().includes(termoMinusculo);

  const filtradas = linhas.filter((linha) => {
    if (args.partOfSpeech && linha.pos_category !== args.partOfSpeech) {
      return false;
    }
    if (!termo) return true;
    switch (modo) {
      case 'strong':
        return linha.strong_number === normalizarCodigoStrong(termo, prefixo);
      case 'hebrew':
      case 'greek':
        return contem(linha.original_word) || contem(linha.original_unpointed);
      case 'transliteration':
        return semAcentoLatino((linha.transliteration ?? '').toLowerCase())
          .includes(termoSemAcento);
      case 'portuguese':
        return contem(linha.definition_pt) || contem(linha.short_definition_pt);
      default:
        return (
          linha.strong_number === normalizarCodigoStrong(termo, prefixo) ||
          contem(linha.original_word) ||
          contem(linha.original_unpointed) ||
          semAcentoLatino((linha.transliteration ?? '').toLowerCase())
            .includes(termoSemAcento) ||
          contem(linha.definition_pt)
        );
    }
  });
  const ordenadas = [...filtradas].sort(
    (a, b) => a.numeric_id - b.numeric_id,
  );
  const porCodigo = new Map(linhas.map((l) => [l.strong_number, l]));
  const pagina = ordenadas.slice(deslocamento, deslocamento + limite);
  return {
    totalCount: ordenadas.length,
    items: pagina.map((linha) =>
      montarItemRpcStrong(
        linha,
        linha.root_code ? porCodigo.get(linha.root_code) : undefined,
      ),
    ),
  };
}

/**
 * Linhas da tabela Strong a partir do pacote local, no formato que
 * `fetchRows`/`fetchRowsOrThrow` pedem ao Supabase: respeita o
 * `select` (só os campos pedidos, dos guardados), filtros
 * `strong_number` (eq./in.(...)), `language` (eq.), `order`
 * (campo.asc/desc) e `limit`/`offset`. Filtro fora disso devolve
 * null — quem chama cai para a rede, nunca inventa resultado.
 */
export function linhasStrongLocal(
  todas: LinhaStrongLocal[],
  params: Record<string, string>,
): Array<Record<string, unknown>> | null {
  let linhas = [...todas];
  for (const [chave, valor] of Object.entries(params)) {
    if (['select', 'order', 'limit', 'offset'].includes(chave)) continue;
    if (chave === 'strong_number' && valor.startsWith('eq.')) {
      const codigo = valor.slice(3).toUpperCase();
      linhas = linhas.filter((l) => l.strong_number === codigo);
    } else if (chave === 'strong_number' && valor.startsWith('in.(')) {
      const codigos = new Set(
        valor.slice(4, -1).split(',').map((c) => c.trim().toUpperCase()),
      );
      linhas = linhas.filter((l) => codigos.has(l.strong_number));
    } else if (chave === 'language' && valor.startsWith('eq.')) {
      linhas = linhas.filter((l) => l.language === valor.slice(3));
    } else {
      return null;
    }
  }
  if (params.order) {
    const [campo, direcao] = params.order.split('.');
    const sinal = direcao === 'desc' ? -1 : 1;
    linhas.sort((a, b) => {
      const va = a[campo];
      const vb = b[campo];
      if (typeof va === 'number' && typeof vb === 'number') {
        return (va - vb) * sinal;
      }
      return String(va ?? '').localeCompare(String(vb ?? '')) * sinal;
    });
  }
  const offset = Math.max(0, Number(params.offset ?? 0) || 0);
  const limit = params.limit ? Number(params.limit) : undefined;
  linhas = linhas.slice(offset, limit != null ? offset + limit : undefined);

  const select = (params.select ?? '*').trim();
  if (select === '*') return linhas.map((l) => ({ ...l }));
  const campos = select.split(',').map((c) => c.trim()).filter(Boolean);
  return linhas.map((linha) => {
    const saida: Record<string, unknown> = {};
    for (const campo of campos) saida[campo] = linha[campo] ?? null;
    return saida;
  });
}

/* ------------------------------------------------------------------ */
/* Busca morfologia/raiz local (pacote Busca)                          */
/* ------------------------------------------------------------------ */

type TokenIndice = [
  number, number, number, number, number, number,
  number, number, string, number, number, number,
];

export interface IndiceBuscaLocal {
  testamento: 'AT' | 'NT';
  total: number;
  vocab: {
    original: string[];
    semPontos: string[];
    translit: string[];
    raiz: string[];
    codigo: string[];
    morfologia: string[];
    classe: string[];
  };
  tokens: TokenIndice[];
}

let indicesBuscaEmMemoria: Promise<IndiceBuscaLocal[] | null> | null = null;

/**
 * Índices busca-at/nt do pacote Busca, ou null sem pacote completo.
 * Lidos direto do cache do pacote (nunca da rede: são ~26 MB e só
 * entram no aparelho pelo download que a pessoa pediu).
 */
export function carregarIndicesBuscaLocal(): Promise<IndiceBuscaLocal[] | null> {
  if (!indicesBuscaEmMemoria) {
    indicesBuscaEmMemoria = (async (): Promise<IndiceBuscaLocal[] | null> => {
      if (!(await pacoteBaixado('busca'))) return null;
      const cache = await abrirCache(CACHE_DOWNLOADS_BUSCA);
      if (!cache) return null;
      const indices: IndiceBuscaLocal[] = [];
      for (const testamento of ['at', 'nt'] as const) {
        try {
          const resposta = await cache.match(
            `/dados/interlinear/busca-${testamento}-v1.json`,
          );
          if (!resposta) return null;
          const envelope = (await resposta.json()) as {
            versao?: number;
            dados?: IndiceBuscaLocal;
          };
          if (envelope.versao !== 1 || !envelope.dados?.tokens) return null;
          indices.push(envelope.dados);
        } catch {
          return null;
        }
      }
      return indices;
    })();
    indicesBuscaEmMemoria.then((indices) => {
      if (!indices) indicesBuscaEmMemoria = null;
    });
  }
  return indicesBuscaEmMemoria;
}

/** dalet_main_pos: categoria principal da classe gramatical. */
function classePrincipal(classe: string | null): string {
  const limpa = (classe ?? '').replace(/ \+ Sufixo$/, '').trim();
  const partes = limpa.split('+');
  return (partes[partes.length - 1] ?? '').trim();
}

function classeCasa(classe: string | null, filtro: string): boolean {
  const principal = classePrincipal(classe);
  switch (filtro) {
    case 'Substantivo':
    case 'Verbo':
    case 'Adjetivo':
      return principal === filtro;
    case 'Pronome':
      return principal.startsWith('Pronome');
    case 'Artigo':
      return principal.startsWith('Artigo');
    case 'Preposição / Partícula':
      return [
        'Preposição', 'Conjunção', 'Partícula', 'Advérbio', 'Interjeição',
      ].includes(principal);
    default:
      return true;
  }
}

export interface LivroParaBusca {
  id: string;
  name: string;
}

/**
 * Mesma semântica de `api/_lib/buscaInterlinear.ts` (buscarNosIndices),
 * rodando no aparelho sobre os índices baixados: código Strong filtra
 * só pelo código; termo comum é trecho sem caixa no original, sem
 * pontos, transliteração sem acento, raiz/lema ou código morfológico;
 * classe pela categoria principal; ordem canônica; total exato.
 */
export function buscarNosIndicesLocal(
  indices: IndiceBuscaLocal[],
  consulta: {
    termo: string;
    idioma: 'hebraico' | 'grego' | null;
    classe: string | null;
    limite: number;
    deslocamento: number;
  },
  livros: readonly LivroParaBusca[],
): { items: Array<Record<string, unknown>>; totalCount: number } {
  const termo = consulta.termo.trim();
  const testamento =
    consulta.idioma === 'hebraico'
      ? 'AT'
      : consulta.idioma === 'grego'
        ? 'NT'
        : null;
  const limite = Math.min(Math.max(1, consulta.limite), 100);
  const deslocamento = Math.max(0, consulta.deslocamento);

  let strongH: string | null = null;
  let strongG: string | null = null;
  if (/^H\d{1,4}$/i.test(termo)) {
    strongH = normalizarCodigoStrong(termo, 'H');
  } else if (/^\d{1,4}$/.test(termo) && testamento !== 'NT') {
    strongH = normalizarCodigoStrong(termo, 'H');
  }
  if (/^G\d{1,4}$/i.test(termo)) {
    strongG = normalizarCodigoStrong(termo, 'G');
  } else if (/^\d{1,4}$/.test(termo) && testamento !== 'AT') {
    strongG = normalizarCodigoStrong(termo, 'G');
  }
  const ehStrong = strongH !== null || strongG !== null;
  const termoMinusculo = termo.toLowerCase();
  const termoSemAcento = semAcentoLatino(termoMinusculo);

  const achados: { indice: IndiceBuscaLocal; token: TokenIndice }[] = [];
  let total = 0;

  for (const indice of indices) {
    if (testamento && indice.testamento !== testamento) continue;
    const v = indice.vocab;
    let casaOriginal: Set<number> | null = null;
    let casaSemPontos: Set<number> | null = null;
    let casaTranslit: Set<number> | null = null;
    let casaRaiz: Set<number> | null = null;
    let casaCodigo: Set<number> | null = null;
    if (termo && !ehStrong) {
      const varrer = (
        lista: string[],
        normalizar: (s: string) => string,
        alvo: string,
      ) => {
        const conjunto = new Set<number>();
        lista.forEach((valor, i) => {
          if (normalizar(valor).includes(alvo)) conjunto.add(i);
        });
        return conjunto;
      };
      const minuscula = (s: string) => s.toLowerCase();
      casaOriginal = varrer(v.original, minuscula, termoMinusculo);
      casaSemPontos = varrer(v.semPontos, minuscula, termoMinusculo);
      casaTranslit = varrer(
        v.translit,
        (s) => semAcentoLatino(s.toLowerCase()),
        termoSemAcento,
      );
      casaRaiz = varrer(v.raiz, minuscula, termoMinusculo);
      casaCodigo = varrer(v.codigo, minuscula, termoMinusculo);
    }
    const casaClasse: Set<number> | null =
      consulta.classe && consulta.classe !== 'ALL'
        ? new Set(
            v.classe
              .map((classe, i) => (classeCasa(classe, consulta.classe!) ? i : -1))
              .filter((i) => i >= 0),
          )
        : null;

    for (const token of indice.tokens) {
      if (casaClasse && !casaClasse.has(token[11])) continue;
      if (termo) {
        if (ehStrong) {
          if (token[8] !== strongH && token[8] !== strongG) continue;
        } else if (
          !casaOriginal!.has(token[4]) &&
          !casaSemPontos!.has(token[5]) &&
          !casaTranslit!.has(token[6]) &&
          !casaRaiz!.has(token[7]) &&
          !casaCodigo!.has(token[9])
        ) {
          continue;
        }
      }
      total += 1;
      if (total > deslocamento && achados.length < limite) {
        achados.push({ indice, token });
      }
    }
  }

  const campo = (lista: string[], idx: number) =>
    idx >= 0 ? (lista[idx] ?? '') : '';
  const items = achados.map(({ indice, token }) => {
    const livro = livros[token[0]];
    const v = indice.vocab;
    const classe = campo(v.classe, token[11]);
    const morfologia = campo(v.morfologia, token[10]);
    const hebraico = indice.testamento === 'AT';
    return {
      id: `${livro?.id ?? ''}-${token[1]}-${token[2]}-${token[3]}`,
      language: hebraico ? 'hebraico' : 'grego',
      reference: `${livro?.name ?? ''} ${token[1]}:${token[2]}`,
      bookId: livro?.id ?? '',
      bookName: livro?.name ?? '',
      chapter: token[1],
      verse: token[2],
      surfaceForm: campo(v.original, token[4]),
      transliteration: campo(v.translit, token[6]),
      lemma: campo(v.raiz, token[7]),
      lemmaTransliteration: '',
      strongCode: token[8],
      portugueseGloss: '',
      grammaticalCode: campo(v.codigo, token[9]),
      classificationSystem: hebraico
        ? 'Código Morfológico OSHB (WLC)'
        : 'Classificação Morfológica Robinson-Pierpont / MorphGNT',
      sourceName: hebraico
        ? 'Open Scriptures Hebrew Bible (OSHB / Westminster Leningrad Codex)'
        : 'MorphGNT / SBLGNT',
      isDemonstrativeSpecimen: false,
      grammaticalIdentification:
        (classe || 'Não classificado') +
        (morfologia ? ` · ${morfologia}` : ''),
      explanation:
        'Token do interlinear completo. ' +
        'Transliteração gerada por regra (SBL simplificada, não revisada).',
    };
  });

  return { items, totalCount: total };
}
