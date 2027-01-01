/**
 * Busca morfológica/raiz do interlinear no servidor (1 jan 2027).
 *
 * Substitui a RPC dalet_morphology_search do Supabase, que lia a
 * tabela interlinear_words (291 MB). Os tokens vivem em arquivos
 * (public/dados/interlinear/, exportados sem perda) e o índice de
 * busca compacto por testamento (busca-at-v1.json / busca-nt-v1.json,
 * gerado por scripts/gerar-indice-busca-interlinear.mjs) é lido do
 * próprio site, com cache em memória da instância — o celular só
 * recebe a página de resultados, nunca o índice.
 *
 * Mesma semântica da RPC (004_morphology_fix.sql):
 * - termo é código Strong ('H1254', 'g3056' ou só dígitos): filtra
 *   só pelo código (dígitos viram H no AT, G no NT, os dois sem
 *   filtro de idioma);
 * - termo comum: trecho (sem caixa) na palavra original, na forma
 *   sem pontuação, na transliteração sem acento, na raiz/lema ou no
 *   código morfológico;
 * - termo vazio lista paginado com os filtros de idioma/classe;
 * - classe gramatical pela categoria principal (dalet_main_pos);
 * - ordem canônica, limite travado em 100, total exato.
 *
 * Diferenças honestas para a RPC: lemmaTransliteration volta vazia
 * (vinha do join com strong_entries; a ficha Strong continua com a
 * transliteração do lema) e a explicação não traz ketiv/qere nem o
 * motivo de token sem Strong (esses campos não foram exportados
 * para os arquivos por livro).
 */
import { BIBLICAL_BOOKS } from '../../src/dalet/core/biblicalBooks.ts';
import type { ApiResponseLike } from './aiHandlers.ts';

type TokenIndice = [
  number, number, number, number, number, number,
  number, number, string, number, number, number,
];

interface IndiceBusca {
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

export interface ItemBuscaInterlinear {
  id: string;
  language: 'hebraico' | 'grego';
  reference: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  surfaceForm: string;
  transliteration: string;
  lemma: string;
  lemmaTransliteration: string;
  strongCode: string;
  portugueseGloss: string;
  grammaticalCode: string;
  classificationSystem: string;
  sourceName: string;
  isDemonstrativeSpecimen: false;
  grammaticalIdentification: string;
  explanation: string;
}

/** dalet_unaccent_latin (002): tira acento latino, mantém o resto. */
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

/** dalet_main_pos (003): categoria principal da classe gramatical. */
export function classePrincipal(classe: string | null): string {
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

function normalizarStrong(termo: string, prefixo: 'H' | 'G'): string {
  return prefixo + termo.replace(/^[HG]/i, '').padStart(4, '0');
}

export interface ConsultaBuscaInterlinear {
  termo: string;
  idioma: 'hebraico' | 'grego' | null;
  classe: string | null;
  limite: number;
  deslocamento: number;
}

/**
 * Busca pura sobre os índices carregados (testável sem rede).
 * `indices` na ordem AT, NT; idioma filtra o testamento.
 */
export function buscarNosIndices(
  indices: IndiceBusca[],
  consulta: ConsultaBuscaInterlinear,
): { items: ItemBuscaInterlinear[]; total_count: number } {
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
    strongH = normalizarStrong(termo, 'H');
  } else if (/^\d{1,4}$/.test(termo) && testamento !== 'NT') {
    strongH = normalizarStrong(termo, 'H');
  }
  if (/^G\d{1,4}$/i.test(termo)) {
    strongG = normalizarStrong(termo, 'G');
  } else if (/^\d{1,4}$/.test(termo) && testamento !== 'AT') {
    strongG = normalizarStrong(termo, 'G');
  }
  const ehStrong = strongH !== null || strongG !== null;
  const termoMinusculo = termo.toLowerCase();
  const termoSemAcento = semAcentoLatino(termoMinusculo);

  const achados: { indice: IndiceBusca; token: TokenIndice }[] = [];
  let total = 0;

  for (const indice of indices) {
    if (testamento && indice.testamento !== testamento) continue;
    const v = indice.vocab;

    // Vocabulário que casa com o termo: varre as palavras distintas
    // uma vez, não os 443 mil tokens campo a campo.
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
    const livro = BIBLICAL_BOOKS[token[0]];
    const v = indice.vocab;
    const classe = campo(v.classe, token[11]);
    const morfologia = campo(v.morfologia, token[10]);
    const hebraico = indice.testamento === 'AT';
    return {
      id: `${livro?.id ?? ''}-${token[1]}-${token[2]}-${token[3]}`,
      language: hebraico ? ('hebraico' as const) : ('grego' as const),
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
      isDemonstrativeSpecimen: false as const,
      grammaticalIdentification:
        (classe || 'Não classificado') +
        (morfologia ? ` · ${morfologia}` : ''),
      explanation:
        'Token do interlinear completo. ' +
        'Transliteração gerada por regra (SBL simplificada, não revisada).',
    };
  });

  return { items, total_count: total };
}

/* ------------------------------------------------------------------ */
/* Carga dos índices do próprio site, com cache da instância           */
/* ------------------------------------------------------------------ */

const cacheIndices = new Map<string, Promise<IndiceBusca | null>>();

function carregarIndice(testamento: 'at' | 'nt'): Promise<IndiceBusca | null> {
  let promessa = cacheIndices.get(testamento);
  if (!promessa) {
    // Não usar VERCEL_URL: a URL do deploy tem proteção e responde
    // redirecionamento de login para a própria função. O índice
    // versionado mora no endereço principal de produção.
    const origem = process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://dalet-estudos.vercel.app';
    promessa = (async () => {
      try {
        const res = await fetch(
          `${origem}/dados/interlinear/busca-${testamento}-v1.json`,
          { signal: AbortSignal.timeout(20_000) },
        );
        if (!res.ok) return null;
        const envelope = (await res.json()) as {
          versao?: number;
          dados?: IndiceBusca;
        };
        return envelope.versao === 1 && envelope.dados
          ? envelope.dados
          : null;
      } catch {
        return null;
      }
    })();
    cacheIndices.set(testamento, promessa);
    promessa.then((indice) => {
      if (!indice && cacheIndices.get(testamento) === promessa) {
        cacheIndices.delete(testamento);
      }
    });
  }
  return promessa;
}

/** GET /api/busca-interlinear?termo=&idioma=&classe=&limite=&deslocamento= */
export async function handleBuscaInterlinear(
  query: Record<string, string | undefined>,
): Promise<ApiResponseLike> {
  const idiomaBruto = (query.idioma ?? '').trim().toLowerCase();
  const idioma =
    idiomaBruto === 'hebraico' || idiomaBruto === 'grego'
      ? idiomaBruto
      : null;
  const consulta: ConsultaBuscaInterlinear = {
    termo: (query.termo ?? '').trim().slice(0, 80),
    idioma,
    classe: (query.classe ?? '').trim().slice(0, 60) || null,
    limite: Math.min(
      100,
      Math.max(1, Number.parseInt(query.limite ?? '20', 10) || 20),
    ),
    deslocamento: Math.max(
      0,
      Number.parseInt(query.deslocamento ?? '0', 10) || 0,
    ),
  };

  const testamentos: ('at' | 'nt')[] =
    idioma === 'hebraico' ? ['at'] : idioma === 'grego' ? ['nt'] : ['at', 'nt'];
  const indices = await Promise.all(testamentos.map(carregarIndice));
  if (indices.some((indice) => indice === null)) {
    return {
      status: 503,
      body: { error: 'Busca do interlinear indisponível agora.' },
      headers: {},
    };
  }
  const resultado = buscarNosIndices(
    indices as IndiceBusca[],
    consulta,
  );
  return { status: 200, body: resultado, headers: {} };
}
