import { BIBLICAL_BOOKS } from './biblicalBooks';
import { carregarDadosServidor } from './dadosServidor';
/**
 * Interlinear servido por arquivos estáticos por livro (1 jan 2027).
 *
 * Os 443.061 tokens moravam em public.interlinear_words no Supabase
 * (291 MB, perto do teto gratuito). Foram exportados sem perda para
 * public/dados/interlinear/<livro>-v1.json (script
 * scripts/exportar-interlinear-arquivos.mjs, manifesto com contagens
 * e sha256 ao lado) e a Vercel entrega só o livro acionado, com
 * cache no aparelho pelo carregador de dados do core. A tabela NÃO
 * foi apagada nesta etapa: exclusão só depois de provado no ar e
 * com aprovação própria. A Pesquisa Avançada saiu das RPCs sobre a
 * tabela em etapa separada (core/buscaInterlinear.ts + função do
 * servidor sobre o índice busca-at/nt-v1.json).
 *
 * Token compacto (formato v1):
 * [ordem, original, translitIdx, pronunciaIdx, strong, lexicoIdx,
 *  classeIdx, morfologiaIdx, morfologiaCodigoIdx, raizIdx,
 *  semPontosIdx, textoPt, ordemPt] — índice -1 = campo vazio.
 */

type TokenBruto = [
  number, string, number, number, string, number, number, number,
  number, number, number, string | null, number | null,
];

interface VocabLivro {
  translit: string[];
  pronuncia: string[];
  lexico: string[];
  classe: string[];
  morfologia: string[];
  morfologiaCodigo: string[];
  raiz: string[];
  semPontos: string[];
}

interface LivroInterlinear {
  livro: string;
  total: number;
  fontes: string[];
  vocab: VocabLivro;
  capitulos: Record<string, Record<string, TokenBruto[]>>;
}

/** Linha decodificada, nos mesmos campos que a consulta antiga trazia. */
export interface LinhaInterlinear {
  book_id: string;
  chapter: number;
  verse: number;
  token_order: number;
  original_word: string;
  original_unpointed: string;
  transliteration: string | null;
  pronunciation: string | null;
  strong_number: string | null;
  lexical_meaning: string | null;
  part_of_speech: string | null;
  morphology: string | null;
  morphology_code: string | null;
  root_word: string | null;
  portuguese_text: string | null;
  portuguese_order: number | null;
  /** Créditos da edição do livro (Fase 1: identificados na tela). */
  fontes: string[];
}

function campo(vocab: string[], idx: number): string | null {
  return idx >= 0 ? (vocab[idx] ?? null) : null;
}

function decodificar(
  livro: LivroInterlinear,
  chapter: number,
  verse: number,
  t: TokenBruto,
): LinhaInterlinear {
  const v = livro.vocab;
  return {
    book_id: livro.livro,
    chapter,
    verse,
    token_order: t[0],
    original_word: t[1],
    transliteration: campo(v.translit, t[2]),
    pronunciation: campo(v.pronuncia, t[3]),
    strong_number: t[4] || null,
    lexical_meaning: campo(v.lexico, t[5]),
    part_of_speech: campo(v.classe, t[6]),
    morphology: campo(v.morfologia, t[7]),
    morphology_code: campo(v.morfologiaCodigo, t[8]),
    root_word: campo(v.raiz, t[9]),
    original_unpointed: campo(v.semPontos, t[10]) ?? '',
    portuguese_text: t[11],
    portuguese_order: t[12],
    fontes: livro.fontes ?? [],
  };
}

function validarLivro(dados: unknown): dados is LivroInterlinear {
  const d = dados as LivroInterlinear | null;
  return Boolean(
    d && typeof d.livro === 'string' && d.vocab && d.capitulos,
  );
}

const livros = new Map<string, Promise<LivroInterlinear>>();

function carregarLivro(bookId: string): Promise<LivroInterlinear> {
  let promessa = livros.get(bookId);
  if (!promessa) {
    promessa = carregarDadosServidor<LivroInterlinear>(
      `interlinear/${bookId}-v1.json`,
      validarLivro,
    );
    livros.set(bookId, promessa);
    promessa.catch(() => {
      if (livros.get(bookId) === promessa) livros.delete(bookId);
    });
  }
  return promessa;
}

/** Tokens de um versículo, na ordem original. */
export async function linhasInterlinearVersiculo(
  bookId: string,
  chapter: number,
  verse: number,
): Promise<LinhaInterlinear[]> {
  const livro = await carregarLivro(bookId);
  const tokens = livro.capitulos[String(chapter)]?.[String(verse)] ?? [];
  return tokens.map((t) => decodificar(livro, chapter, verse, t));
}

/** Tokens do capítulo inteiro, indexados pelo versículo. */
export async function linhasInterlinearCapitulo(
  bookId: string,
  chapter: number,
): Promise<Map<number, LinhaInterlinear[]>> {
  const livro = await carregarLivro(bookId);
  const porVersiculo = new Map<number, LinhaInterlinear[]>();
  const capitulo = livro.capitulos[String(chapter)] ?? {};
  for (const [verse, tokens] of Object.entries(capitulo)) {
    porVersiculo.set(
      Number(verse),
      tokens.map((t) => decodificar(livro, chapter, Number(verse), t)),
    );
  }
  return porVersiculo;
}

/* ------------------------------------------------------------------ */
/* Ocorrências por número Strong (ficha do verbete)                    */
/* ------------------------------------------------------------------ */

type OcorrenciaBruta = [
  number, number, number, number, string, number, number, number,
  number, number,
];

interface ArquivoOcorrencias {
  vocab: {
    translit: string[];
    lexico: string[];
    classe: string[];
    morfologia: string[];
    morfologiaCodigo: string[];
  };
  codigos: Record<string, OcorrenciaBruta[]>;
}

export interface OcorrenciaInterlinear {
  book_id: string;
  chapter: number;
  verse: number;
  token_order: number;
  original_word: string;
  transliteration: string | null;
  morphology_code: string | null;
  morphology: string | null;
  lexical_meaning: string | null;
  part_of_speech: string | null;
}

function validarOcorrencias(dados: unknown): dados is ArquivoOcorrencias {
  const d = dados as ArquivoOcorrencias | null;
  return Boolean(d && d.vocab && d.codigos);
}

/**
 * Todas as ocorrências de um código Strong, em ordem canônica
 * (livro, capítulo, versículo, ordem). Baixa só a faixa de 500
 * códigos onde o verbete mora. Código fora do formato volta vazio.
 */
export async function ocorrenciasInterlinear(
  code: string,
): Promise<OcorrenciaInterlinear[]> {
  const m = /^([HG])(\d{1,4})$/.exec(code.trim().toUpperCase());
  if (!m) return [];
  const normalizado = m[1] + m[2].padStart(4, '0');
  const faixa = String(Math.floor(Number(m[2]) / 500) * 500).padStart(4, '0');
  const arquivo = await carregarDadosServidor<ArquivoOcorrencias>(
    `interlinear/ocorrencias-${m[1]}${faixa}-v1.json`,
    validarOcorrencias,
  );
  const brutas = arquivo.codigos[normalizado] ?? [];
  const v = arquivo.vocab;
  return brutas.map((o) => ({
    book_id: BIBLICAL_BOOKS[o[0]]?.id ?? '',
    chapter: o[1],
    verse: o[2],
    token_order: o[3],
    original_word: o[4],
    transliteration: campo(v.translit, o[5]),
    lexical_meaning: campo(v.lexico, o[6]),
    part_of_speech: campo(v.classe, o[7]),
    morphology: campo(v.morfologia, o[8]),
    morphology_code: campo(v.morfologiaCodigo, o[9]),
  }));
}
