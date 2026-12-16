/**
 * Fallback demonstrativo do Strong + reexportações do dono único.
 *
 * Desde o Lote 4 do isolamento do core (15 dez 2026), TODA consulta à
 * base Strong real mora em `core/strongService.ts` (verbete, busca,
 * linhas da tabela, RPCs de léxico, cache e erro tipado). Este arquivo
 * guarda só as amostras demonstrativas de fallback e reexporta tipos e
 * funções para os importadores antigos não quebrarem de uma vez.
 * Importador novo importa de `core/strongService` direto.
 */
import {
  parseStrongCode,
  strongService,
  type StrongLexicalEntry,
  type StrongLexiconArea,
  type StrongSearchMode,
} from '../core/strongService';

export {
  parseStrongCode,
  HEBREW_MAX_ID,
  GREEK_MAX_ID,
  type StrongLexiconArea,
  type StrongSearchMode,
  type StrongOccurrenceItem,
  type StrongDerivedRelation,
  type StrongLexicalEntry,
} from '../core/strongService';

/**
 * FONTE PRIMÁRIA (desde dez/2026): base Strong real no Supabase
 * (`strong_entries`, 14.197 verbetes) via RPCs `dalet_hebrew_lexicon_search`
 * e `dalet_greek_lexicon_search` — ver `fetchStrongEntryFromSupabase` e
 * `searchStrongEntriesFromSupabase` abaixo.
 *
 * As amostras abaixo são APENAS FALLBACK: usadas somente quando o Supabase
 * NÃO está configurado (sem VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
 * ou quando a RPC falha (rede/HTTP). Nunca são a fonte principal quando
 * a base real está disponível. Ver AJUSTE-BASE-NOVA.md.
 *
 * Amostras estruturais identificadas explicitamente como conteúdo
 * demonstrativo, sem atribuição de definições proprietárias ou não
 * verificadas.
 */
const DEMONSTRATIVE_ENTRIES: StrongLexicalEntry[] = [
  // Hebraico (H0001 - H8674)
  {
    code: 'H0001',
    numericId: 1,
    area: 'hebraico',
    originalWord: 'אָב',
    scriptText: 'אָב',
    transliteration: 'ʼāb',
    pronunciation: 'av (demonstração fonética)',
    rootInfo: 'Raiz primária semítica (estrutura demonstrativa)',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Termo referente a pai, ancestral, fundador ou cabeça de família. A definição integral depende da integração com dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-h0001-1',
        reference: 'Gênesis 2:24',
        bookName: 'Gênesis',
        chapter: 2,
        verse: 24,
        snippetNote: 'Ocorrência estrutural demonstrativa no Pentateuco.',
      },
      {
        id: 'occ-h0001-2',
        reference: 'Êxodo 20:12',
        bookName: 'Êxodo',
        chapter: 20,
        verse: 12,
        snippetNote: 'Ocorrência estrutural demonstrativa no Decálogo.',
      },
    ],
    derivedWords: [
      {
        code: 'H0002',
        originalWord: 'אַב',
        transliteration: 'ʼab',
        relationLabel: 'Correspondente aramaico (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },
  {
    code: 'H1254',
    numericId: 1254,
    area: 'hebraico',
    originalWord: 'בָּרָא',
    scriptText: 'בָּרָא',
    transliteration: 'bārāʼ',
    pronunciation: 'ba-rá (demonstração fonética)',
    rootInfo: 'Raiz verbal trilítera ב-ר-א (b-r-ʼ)',
    partOfSpeech: 'Verbo',
    definition:
      '[Demonstração estrutural] Verbo associado a criar, formar ou produzir algo novo. O verbete completo será carregado após integração com base léxica licenciada.',
    occurrences: [
      {
        id: 'occ-h1254-1',
        reference: 'Gênesis 1:1',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa na narrativa da criação.',
      },
      {
        id: 'occ-h1254-2',
        reference: 'Isaías 40:28',
        bookName: 'Isaías',
        chapter: 40,
        verse: 28,
        snippetNote: 'Ocorrência estrutural demonstrativa nos escritos proféticos.',
      },
    ],
    derivedWords: [
      {
        code: 'H1278',
        originalWord: 'בְּרִיאָה',
        transliteration: 'bərîʼâ',
        relationLabel: 'Derivação nominal (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },
  {
    code: 'H1696',
    numericId: 1696,
    area: 'hebraico',
    originalWord: 'דָּבַר',
    scriptText: 'דָּבַר',
    transliteration: 'dābar',
    pronunciation: 'da-var (demonstração fonética)',
    rootInfo: 'Raiz verbal primária ד-ב-ר (d-b-r)',
    partOfSpeech: 'Verbo',
    definition:
      '[Demonstração estrutural] Verbo ligado ao ato de falar, declarar ou pronunciar palavras. Conteúdo provisório até conexão com dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-h1696-1',
        reference: 'Êxodo 20:1',
        bookName: 'Êxodo',
        chapter: 20,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa.',
      },
    ],
    derivedWords: [
      {
        code: 'H1697',
        originalWord: 'דָּבָר',
        transliteration: 'dābār',
        relationLabel: 'Substantivo derivado da raiz ד-ב-ר',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },
  {
    code: 'H1697',
    numericId: 1697,
    area: 'hebraico',
    originalWord: 'דָּבָר',
    scriptText: 'דָּבָר',
    transliteration: 'dābār',
    pronunciation: 'da-vár (demonstração fonética)',
    rootInfo: 'Derivado da raiz ד-ב-ר (H1696)',
    rootCode: 'H1696',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Palavra, fala, assunto, decreto ou acontecimento. Definição técnica integral será exibida via dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-h1697-1',
        reference: 'Salmos 119:105',
        bookName: 'Salmos',
        chapter: 119,
        verse: 105,
        snippetNote: 'Ocorrência estrutural demonstrativa na literatura poética.',
      },
      {
        id: 'occ-h1697-2',
        reference: 'Isaías 40:8',
        bookName: 'Isaías',
        chapter: 40,
        verse: 8,
        snippetNote: 'Ocorrência estrutural demonstrativa nos Profetas Maiores.',
      },
    ],
    derivedWords: [
      {
        code: 'H1696',
        originalWord: 'דָּבַר',
        transliteration: 'dābar',
        relationLabel: 'Verbo raiz relacionado',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },

  // Grego (G0001 - G5624)
  {
    code: 'G0026',
    numericId: 26,
    area: 'grego',
    originalWord: 'ἀγάπη',
    scriptText: 'ἀγάπη',
    transliteration: 'agápē',
    pronunciation: 'a-gá-pê (demonstração fonética)',
    rootInfo: 'Relacionado ao radical verbal ἀγαπάω (G0025)',
    rootCode: 'G0025',
    partOfSpeech: 'Substantivo feminino',
    definition:
      '[Demonstração estrutural] Amor abnegado, benevolência, afeição deliberada. A definição lexicográfica completa aguarda base licenciada.',
    occurrences: [
      {
        id: 'occ-g0026-1',
        reference: '1 Coríntios 13:4',
        bookName: '1 Coríntios',
        chapter: 13,
        verse: 4,
        snippetNote: 'Ocorrência estrutural demonstrativa nas Cartas de Paulo.',
      },
      {
        id: 'occ-g0026-2',
        reference: '1 João 4:8',
        bookName: '1 João',
        chapter: 4,
        verse: 8,
        snippetNote: 'Ocorrência estrutural demonstrativa nas Cartas Gerais.',
      },
    ],
    derivedWords: [
      {
        code: 'G0025',
        originalWord: 'ἀγαπάω',
        transliteration: 'agapáō',
        relationLabel: 'Verbo correspondente (demonstração)',
      },
      {
        code: 'G0027',
        originalWord: 'ἀγαπητός',
        transliteration: 'agapētós',
        relationLabel: 'Adjetivo derivado (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
  {
    code: 'G2316',
    numericId: 2316,
    area: 'grego',
    originalWord: 'θεός',
    scriptText: 'θεός',
    transliteration: 'theós',
    pronunciation: 'the-ós (demonstração fonética)',
    rootInfo: 'Substantivo grego primário (estrutura demonstrativa)',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Divindade; no Novo Testamento, referência ao Deus único. Definição completa condicionada à base lexical licenciada.',
    occurrences: [
      {
        id: 'occ-g2316-1',
        reference: 'João 1:1',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa no Evangelho de João.',
      },
      {
        id: 'occ-g2316-2',
        reference: 'Romanos 8:1',
        bookName: 'Romanos',
        chapter: 8,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa em Romanos.',
      },
    ],
    derivedWords: [
      {
        code: 'G2304',
        originalWord: 'θεῖος',
        transliteration: 'theîos',
        relationLabel: 'Adjetivo relacionado (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
  {
    code: 'G3056',
    numericId: 3056,
    area: 'grego',
    originalWord: 'λόγος',
    scriptText: 'λόγος',
    transliteration: 'lógos',
    pronunciation: 'ló-gos (demonstração fonética)',
    rootInfo: 'Derivado do verbo λέγω (G3004)',
    rootCode: 'G3004',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Palavra, discurso, mensagem, razão ou relato. Verbete completo será carregado após integração com dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-g3056-1',
        reference: 'João 1:1',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa no prólogo joanino.',
      },
      {
        id: 'occ-g3056-2',
        reference: 'Hebreus 4:12',
        bookName: 'Hebreus',
        chapter: 4,
        verse: 12,
        snippetNote: 'Ocorrência estrutural demonstrativa em Hebreus.',
      },
    ],
    derivedWords: [
      {
        code: 'G3004',
        originalWord: 'λέγω',
        transliteration: 'légō',
        relationLabel: 'Verbo raiz relacionado (demonstração)',
      },
      {
        code: 'G3049',
        originalWord: 'λογίζομαι',
        transliteration: 'logízomai',
        relationLabel: 'Forma cognata (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
  {
    code: 'G5485',
    numericId: 5485,
    area: 'grego',
    originalWord: 'χάρις',
    scriptText: 'χάρις',
    transliteration: 'cháris',
    pronunciation: 'khá-ris (demonstração fonética)',
    rootInfo: 'Relacionado ao radical χαίρω (G5463)',
    rootCode: 'G5463',
    partOfSpeech: 'Substantivo feminino',
    definition:
      '[Demonstração estrutural] Graça, favor imerecido, benignidade ou dádiva. Conteúdo demonstrativo até a integração com dicionário grego licenciado.',
    occurrences: [
      {
        id: 'occ-g5485-1',
        reference: 'Efésios 2:8',
        bookName: 'Efésios',
        chapter: 2,
        verse: 8,
        snippetNote: 'Ocorrência estrutural demonstrativa em Efésios.',
      },
    ],
    derivedWords: [
      {
        code: 'G5486',
        originalWord: 'χάρισμα',
        transliteration: 'chárisma',
        relationLabel: 'Substantivo derivado (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
];

/**
 * Acesso à base Strong REAL: delega ao dono único
 * (`core/strongService.ts`). Lança o erro tipado em falha de
 * rede/HTTP/configuração para que o chamador caia para o acervo
 * demonstrativo (fallback) — ausência real devolve `null`, nunca é
 * confundida com falha.
 */
export function isSupabaseConfigured(): boolean {
  return strongService.isConfigured();
}

/**
 * Busca UM verbete na base Strong real, por código (ex.: 'H1254').
 * `null` só quando o código é válido mas não existe na base.
 */
export async function fetchStrongEntryFromSupabase(
  code: string,
): Promise<StrongLexicalEntry | null> {
  return strongService.getEntryOrThrow(code);
}

/**
 * Pesquisa na base Strong real (ver `strongService.searchEntries`).
 * Lança o erro tipado na falha; 0 resultados NÃO é erro.
 */
export async function searchStrongEntriesFromSupabase(
  area: StrongLexiconArea,
  query: string,
  mode: StrongSearchMode,
  pageSize = 20,
  signal?: AbortSignal,
): Promise<{ entries: StrongLexicalEntry[]; totalCount: number }> {
  return strongService.searchEntries(area, query, mode, pageSize, signal);
}

/**
 * Retorna a entrada lexical demonstrativa se disponível, ou constrói a ficha estrutural
 * transparente para qualquer código válido dentro de H0001–H8674 ou G0001–G5624,
 * sem inventar definições sem fonte.
 * FALLBACK APENAS: use `fetchStrongEntryFromSupabase` primeiro quando o
 * Supabase estiver configurado; esta função só é fonte quando não há base.
 */
export function resolveStrongEntry(code: string): StrongLexicalEntry | null {
  const parsed = parseStrongCode(code);
  if (!parsed) return null;

  const found = DEMONSTRATIVE_ENTRIES.find((entry) => entry.code === parsed.code);
  if (found) return found;

  const isHebrew = parsed.area === 'hebraico';
  return {
    code: parsed.code,
    numericId: parsed.numericId,
    area: parsed.area,
    originalWord: 'Aguardando dicionário licenciado',
    scriptText: isHebrew ? '— (Escrita hebraica não conectada)' : '— (Escrita grega não conectada)',
    transliteration: 'Não atribuída sem fonte',
    pronunciation: 'Não atribuída sem fonte',
    rootInfo: 'Disponível após integração com base etimológica licenciada',
    partOfSpeech: 'Não atribuída sem fonte',
    definition:
      'Entrada lexical estrutural preparada para o identificador solicitado. Nenhuma definição foi inventada ou copiada de bases proprietárias; o conteúdo integral será exibido após a conexão de um dicionário licenciado.',
    occurrences: [],
    derivedWords: [],
    isDemonstrativeSample: false,
    sourceNotice: `Identificador válido (${parsed.code} dentro da faixa ${
      isHebrew ? 'H0001–H8674' : 'G0001–G5624'
    }). Aguardando integração com dicionário licenciado.`,
  };
}

export function getDemonstrativeEntriesByArea(
  area: StrongLexiconArea,
): StrongLexicalEntry[] {
  return DEMONSTRATIVE_ENTRIES.filter((entry) => entry.area === area);
}

/**
 * Pesquisa nas amostras demonstrativas por código Strong, palavra original ou significado em português.
 * FALLBACK APENAS: use `searchStrongEntriesFromSupabase` primeiro quando o
 * Supabase estiver configurado; esta função só é fonte quando não há base
 * ou quando a RPC falha.
 */
export function searchStrongEntries(
  area: StrongLexiconArea,
  query: string,
  mode: StrongSearchMode,
): { entries: StrongLexicalEntry[]; directParsedEntry: StrongLexicalEntry | null } {
  const trimmed = query.trim();
  const areaEntries = getDemonstrativeEntriesByArea(area);

  if (!trimmed) {
    return { entries: areaEntries, directParsedEntry: null };
  }

  const parsedCode =
    mode === 'code' || mode === 'all' ? parseStrongCode(trimmed, area) : null;
  const directParsedEntry =
    parsedCode && parsedCode.area === area ? resolveStrongEntry(parsedCode.code) : null;

  const qLower = trimmed.toLowerCase();

  const matches = areaEntries.filter((entry) => {
    if (mode === 'code') {
      return (
        entry.code.toLowerCase().includes(qLower) ||
        (parsedCode ? entry.code === parsedCode.code : false)
      );
    }
    if (mode === 'original') {
      return (
        entry.originalWord.toLowerCase().includes(qLower) ||
        entry.scriptText.toLowerCase().includes(qLower) ||
        entry.transliteration.toLowerCase().includes(qLower)
      );
    }
    if (mode === 'portuguese') {
      return (
        entry.definition.toLowerCase().includes(qLower) ||
        entry.partOfSpeech.toLowerCase().includes(qLower)
      );
    }
    return (
      entry.code.toLowerCase().includes(qLower) ||
      (parsedCode ? entry.code === parsedCode.code : false) ||
      entry.originalWord.toLowerCase().includes(qLower) ||
      entry.transliteration.toLowerCase().includes(qLower) ||
      entry.definition.toLowerCase().includes(qLower)
    );
  });

  return { entries: matches, directParsedEntry };
}
