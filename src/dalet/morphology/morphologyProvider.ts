import { MorphologyQueryCache } from './cache';
import type {
  MorphologicalAnalysisRecord,
  MorphologyDataProvider,
  MorphologyLanguage,
  MorphologyPassageSpecimen,
  MorphologyQuery,
  MorphologySearchResponse,
} from './contracts';

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

function stripHebrewNiqqud(value: string): string {
  return value.replace(/[\u0591-\u05C7]/g, '');
}

function normalizeGreek(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ς/g, 'σ')
    .toLowerCase()
    .trim();
}

function normalizeLatin(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const HEBREW_SOURCE =
  'Open Scriptures Hebrew Bible (OSHB / Westminster Leningrad Codex — Amostra demonstrativa)';
const HEBREW_CLASSIFICATION = 'Código Morfológico OSHB (WLC)';

const GREEK_SOURCE =
  'MorphGNT / SBLGNT (Amostra demonstrativa)';
const GREEK_CLASSIFICATION =
  'Classificação Morfológica Robinson-Pierpont / MorphGNT';

/**
 * Passagens demonstrativas com marcação morfológica verificada e explícita.
 * Nenhuma análise é inferida heuristicamente quando não há registro tagueado.
 */
const DEMONSTRATIVE_PASSAGES: MorphologyPassageSpecimen[] = [
  {
    id: 'morph-heb-gen-1-1',
    language: 'hebraico',
    reference: 'Gênesis 1:1 · Hebraico Massorético (AT)',
    sourceName: HEBREW_SOURCE,
    classificationSystem: HEBREW_CLASSIFICATION,
    sourceNote:
      'Seleção demonstrativa com marcação explícita de substantivo, verbo, prefixos preposicionais/artigo e marcador de objeto.',
    tokens: [
      {
        id: 'mh-gn1-1-bereshit',
        language: 'hebraico',
        reference: 'Gênesis 1:1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        surfaceForm: 'בְּרֵאשִׁית',
        transliteration: 'bǝrēʾšît',
        lemma: 'רֵאשִׁית',
        lemmaTransliteration: 'rēʾšît',
        strongCode: 'H7225',
        portugueseGloss: 'no princípio',
        grammaticalCode: 'HR/Ncfsa',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Preposição inseparável בְּ + Substantivo feminino singular absoluto',
        explanation:
          'O vocábulo combina o prefixo preposicional inseparável בְּ ("em") com o substantivo feminino singular רֵאשִׁית ("princípio, começo"). Não leva artigo definido explícito na pontuação massorética.',
        hebrew: {
          partOfSpeech: 'Preposição + Substantivo',
          posCategory: 'Substantivo',
          gender: 'Feminino',
          number: 'Singular',
          person: 'Não aplicável (forma nominal)',
          tenseAspect: 'Não aplicável (forma nominal)',
          voice: 'Não aplicável (forma nominal)',
          conjugationPattern: 'Padrão nominal feminino em -ît (sem binyan verbal)',
          state: 'Absoluto (ou construto temporal segundo discussão sintática)',
          prefixes: [
            { segment: 'בְּ־', role: 'prefixo', label: 'Preposição inseparável ("em/no")' },
          ],
          suffixes: [],
        },
      },
      {
        id: 'mh-gn1-1-bara',
        language: 'hebraico',
        reference: 'Gênesis 1:1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        surfaceForm: 'בָּרָא',
        transliteration: 'bārāʾ',
        lemma: 'בָּרָא',
        lemmaTransliteration: 'bārāʾ',
        strongCode: 'H1254',
        portugueseGloss: 'criou',
        grammaticalCode: 'Vqp3ms',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Verbo · Qal · Perfeito (Qatal) · 3ª pessoa masculina singular',
        explanation:
          'Forma verbal finita no tronco simples ativo (Qal) e aspecto perfeito (Qatal), flexionada na 3ª pessoa do masculino singular concordando com o sujeito אֱלֹהִים.',
        hebrew: {
          partOfSpeech: 'Verbo',
          posCategory: 'Verbo',
          gender: 'Masculino',
          number: 'Singular',
          person: '3ª pessoa',
          tenseAspect: 'Perfeito (Qatal — aspecto completivo / passado narrativo)',
          voice: 'Ativa (tronco Qal)',
          conjugationPattern: 'Binyan Qal (tronco simples ativo) · raiz trilítera ב-ר-א',
          state: 'Não aplicável (verbo finito)',
          prefixes: [],
          suffixes: [],
        },
      },
      {
        id: 'mh-gn1-1-elohim',
        language: 'hebraico',
        reference: 'Gênesis 1:1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        surfaceForm: 'אֱלֹהִים',
        transliteration: 'ʾĕlōhîm',
        lemma: 'אֱלֹהִים',
        lemmaTransliteration: 'ʾĕlōhîm',
        strongCode: 'H0430',
        portugueseGloss: 'Deus',
        grammaticalCode: 'Ncmpa',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Substantivo comum masculino plural absoluto (concordância verbal singular)',
        explanation:
          'Morfologicamente exibe a desinência masculina plural ־ִים (-îm), porém funciona sintaticamente como sujeito singular do verbo בָּרָא ("criou").',
        hebrew: {
          partOfSpeech: 'Substantivo comum',
          posCategory: 'Substantivo',
          gender: 'Masculino',
          number: 'Plural morfológico (referência singular de majestade)',
          person: 'Não aplicável (substantivo)',
          tenseAspect: 'Não aplicável',
          voice: 'Não aplicável',
          conjugationPattern: 'Forma nominal com desinência plural -îm',
          state: 'Absoluto',
          prefixes: [],
          suffixes: [{ segment: '־ִים', role: 'sufixo', label: 'Desinência nominal masculina plural' }],
        },
      },
      {
        id: 'mh-gn1-1-hashamayim',
        language: 'hebraico',
        reference: 'Gênesis 1:1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        surfaceForm: 'הַשָּׁמַיִם',
        transliteration: 'haššāmayim',
        lemma: 'שָׁמַיִם',
        lemmaTransliteration: 'šāmayim',
        strongCode: 'H8064',
        portugueseGloss: 'os céus',
        grammaticalCode: 'Td/Ncmpa',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Artigo definido הַ־ + Substantivo masculino plural/dual absoluto',
        explanation:
          'Apresenta o prefixo do artigo definido הַ־ com dagesh forte na consoante seguinte (שׁ) acoplado ao substantivo שָׁמַיִם, sempre atestado em forma plural/dual.',
        hebrew: {
          partOfSpeech: 'Artigo definido + Substantivo',
          posCategory: 'Substantivo',
          gender: 'Masculino',
          number: 'Plural (terminação dual -ayim)',
          person: 'Não aplicável',
          tenseAspect: 'Não aplicável',
          voice: 'Não aplicável',
          conjugationPattern: 'Substantivo invariável no singular com terminação -ayim',
          state: 'Absoluto',
          prefixes: [
            { segment: 'הַ־', role: 'prefixo', label: 'Artigo definido ("o/os")' },
          ],
          suffixes: [],
        },
      },
    ],
  },
  {
    id: 'morph-heb-gen-1-4-sl-23-1',
    language: 'hebraico',
    reference: 'Gênesis 1:4 & Salmos 23:1 · Adjetivo, Wayyiqtol e Sufixo',
    sourceName: HEBREW_SOURCE,
    classificationSystem: HEBREW_CLASSIFICATION,
    sourceNote:
      'Tokens demonstrativos complementares ilustrando Wayyiqtol, adjetivo predicativo e sufixo pronominal possessivo.',
    tokens: [
      {
        id: 'mh-gn1-4-vayar',
        language: 'hebraico',
        reference: 'Gênesis 1:4',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 4,
        surfaceForm: 'וַיַּרְא',
        transliteration: 'wayyarʾ',
        lemma: 'רָאָה',
        lemmaTransliteration: 'rāʾâ',
        strongCode: 'H7200',
        portugueseGloss: 'e viu',
        grammaticalCode: 'C/Vqw3ms',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Conjunção vav-consecutivo וַ־ + Verbo Qal Imperfeito (Wayyiqtol) 3ª masc. sing.',
        explanation:
          'Prefixo narrativo vav-consecutivo (וַ־ + dagesh) ligado ao imperfeito apocopado de רָאָה (raiz Lamed-He), expressando sequência narrativa no passado.',
        hebrew: {
          partOfSpeech: 'Conjunção + Verbo',
          posCategory: 'Verbo',
          gender: 'Masculino',
          number: 'Singular',
          person: '3ª pessoa',
          tenseAspect: 'Wayyiqtol (imperfeito com vav-consecutivo narrativo)',
          voice: 'Ativa (tronco Qal)',
          conjugationPattern: 'Binyan Qal · verbo fraco III-ה (apocopado)',
          state: 'Não aplicável (verbo finito)',
          prefixes: [
            { segment: 'וַ־', role: 'prefixo', label: 'Vav-consecutivo narrativo ("e")' },
            { segment: 'יַ־', role: 'prefixo', label: 'Prefixo pessoal de 3ª masc. sing. imperfeito' },
          ],
          suffixes: [],
        },
      },
      {
        id: 'mh-gn1-4-tov',
        language: 'hebraico',
        reference: 'Gênesis 1:4',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 4,
        surfaceForm: 'טוֹב',
        transliteration: 'ṭôb',
        lemma: 'טוֹב',
        lemmaTransliteration: 'ṭôb',
        strongCode: 'H2896',
        portugueseGloss: 'bom',
        grammaticalCode: 'Aamsa',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification: 'Adjetivo masculino singular absoluto',
        explanation:
          'Adjetivo masculino singular sem artigo em função predicativa ("que era bom"), concordando em gênero e número com o substantivo הָאוֹר ("a luz", masculino singular).',
        hebrew: {
          partOfSpeech: 'Adjetivo',
          posCategory: 'Adjetivo',
          gender: 'Masculino',
          number: 'Singular',
          person: 'Não aplicável',
          tenseAspect: 'Não aplicável',
          voice: 'Não aplicável',
          conjugationPattern: 'Padrão adjetival monossilábico com vogal longa -ô-',
          state: 'Absoluto (uso predicativo)',
          prefixes: [],
          suffixes: [],
        },
      },
      {
        id: 'mh-sl23-1-roi',
        language: 'hebraico',
        reference: 'Salmos 23:1',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 23,
        verse: 1,
        surfaceForm: 'רֹעִי',
        transliteration: 'rōʿî',
        lemma: 'רָעָה',
        lemmaTransliteration: 'rāʿâ',
        strongCode: 'H7462',
        portugueseGloss: 'meu pastor',
        grammaticalCode: 'Vqrmsc/Sp1cs',
        classificationSystem: HEBREW_CLASSIFICATION,
        sourceName: HEBREW_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Particípio ativo Qal masculino singular construto + Sufixo pronominal 1ª com. sing.',
        explanation:
          'Particípio ativo do verbo רָעָה ("pastorear") empregado nominalmente ("aquele que pastoreia / pastor") com o sufixo possessivo de 1ª pessoa singular ־ִי ("meu").',
        hebrew: {
          partOfSpeech: 'Verbo (Particípio nominalizado) + Sufixo',
          posCategory: 'Verbo',
          gender: 'Masculino',
          number: 'Singular',
          person: 'Sufixo pronominal 1ª pessoa comum singular ("meu")',
          tenseAspect: 'Particípio ativo (ação contínua / função nominal)',
          voice: 'Ativa (tronco Qal)',
          conjugationPattern: 'Binyan Qal · Particípio ativo (qōṭēl) com sufixo pronominal',
          state: 'Construto com sufixo pronominal',
          prefixes: [],
          suffixes: [
            { segment: '־ִי', role: 'sufixo', label: 'Sufixo pronominal 1ª pessoa singular ("meu")' },
          ],
        },
      },
    ],
  },
  {
    id: 'morph-grk-jhn-1-1',
    language: 'grego',
    reference: 'João 1:1 · Grego Koiné (NT)',
    sourceName: GREEK_SOURCE,
    classificationSystem: GREEK_CLASSIFICATION,
    sourceNote:
      'Tokens demonstrativos do Prólogo de João cobrindo artigo, substantivos e verbo no imperfeito.',
    tokens: [
      {
        id: 'mg-jn1-1-en',
        language: 'grego',
        reference: 'João 1:1',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        surfaceForm: 'Ἐν',
        transliteration: 'En',
        lemma: 'ἐν',
        lemmaTransliteration: 'en',
        strongCode: 'G1722',
        portugueseGloss: 'No / Em',
        grammaticalCode: 'PREP',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification: 'Preposição (rege exclusivamente o caso dativo)',
        explanation:
          'Preposição invariável que exige complemento no caso dativo (ἀρχῇ), expressando esfera temporal ou locativa ("no princípio").',
        greek: {
          partOfSpeech: 'Preposição',
          posCategory: 'Preposição / Partícula',
          gender: 'Não aplicável (invariável)',
          number: 'Não aplicável (invariável)',
          grammaticalCase: 'Invariável (rege Dativo)',
          person: 'Não aplicável',
          tense: 'Não aplicável',
          voice: 'Não aplicável',
          mood: 'Não aplicável',
        },
      },
      {
        id: 'mg-jn1-1-en-verb',
        language: 'grego',
        reference: 'João 1:1',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        surfaceForm: 'ἦν',
        transliteration: 'ēn',
        lemma: 'εἰμί',
        lemmaTransliteration: 'eimí',
        strongCode: 'G1510',
        portugueseGloss: 'era / existia',
        grammaticalCode: 'V-IAI-3S',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Verbo · Imperfeito · Voz Ativa · Modo Indicativo · 3ª pessoa singular',
        explanation:
          'Imperfeito do verbo de estado εἰμί ("ser/existir"), denotando existência contínua já em curso no ponto de referência ("no princípio já era").',
        greek: {
          partOfSpeech: 'Verbo',
          posCategory: 'Verbo',
          gender: 'Não aplicável (verbo finito)',
          number: 'Singular',
          grammaticalCase: 'Não aplicável (verbo finito)',
          person: '3ª pessoa',
          tense: 'Imperfeito',
          voice: 'Ativa',
          mood: 'Indicativo',
        },
      },
      {
        id: 'mg-jn1-1-ho',
        language: 'grego',
        reference: 'João 1:1',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        surfaceForm: 'ὁ',
        transliteration: 'ho',
        lemma: 'ὁ',
        lemmaTransliteration: 'ho',
        strongCode: 'G3588',
        portugueseGloss: 'o',
        grammaticalCode: 'T-NSM',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Artigo definido · Masculino · Singular · Caso Nominativo',
        explanation:
          'Artigo definido concordando em gênero (masculino), número (singular) e caso (nominativo) com o substantivo λόγος, identificando-o como sujeito definido da oração.',
        greek: {
          partOfSpeech: 'Artigo definido',
          posCategory: 'Artigo',
          gender: 'Masculino',
          number: 'Singular',
          grammaticalCase: 'Nominativo',
          person: 'Não aplicável',
          tense: 'Não aplicável',
          voice: 'Não aplicável',
          mood: 'Não aplicável',
        },
      },
      {
        id: 'mg-jn1-1-logos',
        language: 'grego',
        reference: 'João 1:1',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        surfaceForm: 'λόγος',
        transliteration: 'lógos',
        lemma: 'λόγος',
        lemmaTransliteration: 'lógos',
        strongCode: 'G3056',
        portugueseGloss: 'Verbo / Palavra',
        grammaticalCode: 'N-NSM',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Substantivo · Masculino · Singular · Caso Nominativo',
        explanation:
          'Substantivo da 2ª declinação no nominativo singular, desempenhando a função sintática de sujeito da cláusula de abertura.',
        greek: {
          partOfSpeech: 'Substantivo',
          posCategory: 'Substantivo',
          gender: 'Masculino',
          number: 'Singular',
          grammaticalCase: 'Nominativo',
          person: 'Não aplicável',
          tense: 'Não aplicável',
          voice: 'Não aplicável',
          mood: 'Não aplicável',
        },
      },
    ],
  },
  {
    id: 'morph-grk-jhn-3-16',
    language: 'grego',
    reference: 'João 3:16 · Verbo Aoristo, Adjetivo, Pronome e Particípio',
    sourceName: GREEK_SOURCE,
    classificationSystem: GREEK_CLASSIFICATION,
    sourceNote:
      'Tokens demonstrativos de João 3:16 ilustrando verbo aoristo, adjetivo acusativo, pronome genitivo e particípio presente.',
    tokens: [
      {
        id: 'mg-jn3-16-egapesen',
        language: 'grego',
        reference: 'João 3:16',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 3,
        verse: 16,
        surfaceForm: 'ἠγάπησεν',
        transliteration: 'ēgápēsen',
        lemma: 'ἀγαπάω',
        lemmaTransliteration: 'agapáō',
        strongCode: 'G0025',
        portugueseGloss: 'amou',
        grammaticalCode: 'V-AAI-3S',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Verbo · Aoristo · Voz Ativa · Modo Indicativo · 3ª pessoa singular',
        explanation:
          'Aoristo primeiro ativo indicativo com aumento temporal (α -> η) e sufixo sigmático -σε(ν), apresentando a ação de amar de modo global/sumário.',
        greek: {
          partOfSpeech: 'Verbo',
          posCategory: 'Verbo',
          gender: 'Não aplicável (verbo finito)',
          number: 'Singular',
          grammaticalCase: 'Não aplicável',
          person: '3ª pessoa',
          tense: 'Aoristo',
          voice: 'Ativa',
          mood: 'Indicativo',
        },
      },
      {
        id: 'mg-jn3-16-monogene',
        language: 'grego',
        reference: 'João 3:16',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 3,
        verse: 16,
        surfaceForm: 'μονογενῆ',
        transliteration: 'monogenê',
        lemma: 'μονογενής',
        lemmaTransliteration: 'monogenḗs',
        strongCode: 'G3439',
        portugueseGloss: 'único / unigênito',
        grammaticalCode: 'A-ASM',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Adjetivo · Masculino · Singular · Caso Acusativo',
        explanation:
          'Adjetivo de 2 terminações (3ª declinação em tema -ες) flexionado no acusativo masculino singular concordando com τὸν υἱόν ("o Filho").',
        greek: {
          partOfSpeech: 'Adjetivo',
          posCategory: 'Adjetivo',
          gender: 'Masculino',
          number: 'Singular',
          grammaticalCase: 'Acusativo',
          person: 'Não aplicável',
          tense: 'Não aplicável',
          voice: 'Não aplicável',
          mood: 'Não aplicável',
        },
      },
      {
        id: 'mg-jn3-16-autou',
        language: 'grego',
        reference: 'João 3:16',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 3,
        verse: 16,
        surfaceForm: 'αὐτοῦ',
        transliteration: 'autoû',
        lemma: 'αὐτός',
        lemmaTransliteration: 'autós',
        strongCode: 'G0846',
        portugueseGloss: 'seu / dele',
        grammaticalCode: 'P-GSM',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Pronome pessoal · 3ª pessoa · Masculino · Singular · Caso Genitivo',
        explanation:
          'Pronome pessoal de 3ª pessoa no genitivo masculino singular com valor possessivo ("seu Filho / o Filho dele").',
        greek: {
          partOfSpeech: 'Pronome pessoal',
          posCategory: 'Pronome',
          gender: 'Masculino',
          number: 'Singular',
          grammaticalCase: 'Genitivo',
          person: '3ª pessoa',
          tense: 'Não aplicável',
          voice: 'Não aplicável',
          mood: 'Não aplicável',
        },
      },
      {
        id: 'mg-jn3-16-pisteuon',
        language: 'grego',
        reference: 'João 3:16',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 3,
        verse: 16,
        surfaceForm: 'πιστεύων',
        transliteration: 'pisteúōn',
        lemma: 'πιστεύω',
        lemmaTransliteration: 'pisteúō',
        strongCode: 'G4100',
        portugueseGloss: 'o que crê',
        grammaticalCode: 'V-PAP-NSM',
        classificationSystem: GREEK_CLASSIFICATION,
        sourceName: GREEK_SOURCE,
        isDemonstrativeSpecimen: true,
        grammaticalIdentification:
          'Verbo · Particípio Presente · Voz Ativa · Masculino · Singular · Nominativo',
        explanation:
          'Particípio substantivado pelo artigo ὁ ("todo aquele que crê"), combinando traços verbais (tempo presente, voz ativa) com flexão nominal (masculino singular nominativo).',
        greek: {
          partOfSpeech: 'Verbo (Particípio)',
          posCategory: 'Verbo',
          gender: 'Masculino',
          number: 'Singular',
          grammaticalCase: 'Nominativo',
          person: 'Não aplicável (forma nominal do verbo)',
          tense: 'Presente',
          voice: 'Ativa',
          mood: 'Particípio',
        },
      },
    ],
  },
];

const ALL_DEMONSTRATIVE_TOKENS = DEMONSTRATIVE_PASSAGES.flatMap((p) => p.tokens);

function matchesToken(
  token: MorphologicalAnalysisRecord,
  query: MorphologyQuery,
): boolean {
  if (query.language !== 'ALL' && token.language !== query.language) {
    return false;
  }

  if (query.posFilter !== 'ALL') {
    const tokenPos =
      token.language === 'hebraico'
        ? token.hebrew?.posCategory
        : token.greek?.posCategory;
    if (tokenPos !== query.posFilter) return false;
  }

  const raw = query.term.trim();
  if (!raw) return true;

  const latin = normalizeLatin(raw);
  const strippedHeb = stripHebrewNiqqud(raw);
  const normGrk = normalizeGreek(raw);

  return (
    token.surfaceForm.includes(raw) ||
    stripHebrewNiqqud(token.surfaceForm).includes(strippedHeb) ||
    normalizeGreek(token.surfaceForm).includes(normGrk) ||
    token.lemma.includes(raw) ||
    stripHebrewNiqqud(token.lemma).includes(strippedHeb) ||
    normalizeGreek(token.lemma).includes(normGrk) ||
    normalizeLatin(token.transliteration).includes(latin) ||
    normalizeLatin(token.lemmaTransliteration).includes(latin) ||
    token.strongCode.toUpperCase().includes(raw.toUpperCase()) ||
    token.grammaticalCode.toUpperCase().includes(raw.toUpperCase()) ||
    normalizeLatin(token.grammaticalIdentification).includes(latin) ||
    normalizeLatin(token.portugueseGloss).includes(latin)
  );
}

/**
 * Provedor independente de Análise Morfológica.
 * Nunca infere categorias gramaticais sem dados tagueados:
 * utiliza RPC paginada do Supabase quando conectada ou exibe somente tokens
 * demonstrativos com classificação OSHB/WLC e Robinson/MorphGNT explícita.
 */
export function createMorphologyProvider(): MorphologyDataProvider {
  const cache = new MorphologyQueryCache();

  return {
    providerName: 'Análise Morfológica Dalet (OSHB / MorphGNT / Supabase RPC)',

    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async getInterlinearPassages(): Promise<MorphologyPassageSpecimen[]> {
      return DEMONSTRATIVE_PASSAGES;
    },

    async searchMorphology(
      query: MorphologyQuery,
    ): Promise<MorphologySearchResponse> {
      const cached = cache.get(query);
      if (cached) return cached;

      const config = readSupabaseConfig();

      if (config) {
        const offset = (Math.max(1, query.page) - 1) * query.pageSize;
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_morphology_search`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_term: query.term.trim(),
                p_language: query.language === 'ALL' ? null : query.language,
                p_pos: query.posFilter === 'ALL' ? null : query.posFilter,
                p_limit: query.pageSize,
                p_offset: offset,
              }),
            },
          );

          if (!res.ok) {
            return {
              status: 'error',
              supabaseConnected: true,
              totalCount: 0,
              page: query.page,
              pageSize: query.pageSize,
              totalPages: 0,
              fromCache: false,
              items: [],
              notice: `Erro ao consultar morfologia no Supabase (HTTP ${res.status}).`,
            };
          }

          const payload = (await res.json()) as {
            items?: MorphologicalAnalysisRecord[];
            total_count?: number;
          };
          const items = Array.isArray(payload?.items) ? payload.items : [];
          const totalCount =
            typeof payload?.total_count === 'number'
              ? payload.total_count
              : items.length;
          const totalPages = Math.max(1, Math.ceil(totalCount / query.pageSize));

          const response: MorphologySearchResponse = {
            status: 'ready',
            supabaseConnected: true,
            totalCount,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
            fromCache: false,
            items,
            notice: `${totalCount} análise(s) morfológicas tagueadas localizadas no Supabase.`,
          };

          cache.set(query, response);
          return response;
        } catch {
          return {
            status: 'error',
            supabaseConnected: true,
            totalCount: 0,
            page: query.page,
            pageSize: query.pageSize,
            totalPages: 0,
            fromCache: false,
            items: [],
            notice:
              'Falha de conexão ao consultar o serviço morfológico no Supabase.',
          };
        }
      }

      const filtered = ALL_DEMONSTRATIVE_TOKENS.filter((token) =>
        matchesToken(token, query),
      );
      const totalCount = filtered.length;
      const totalPages = totalCount > 0 ? Math.ceil(totalCount / query.pageSize) : 0;
      const start = (Math.max(1, query.page) - 1) * query.pageSize;
      const pageItems = filtered.slice(start, start + query.pageSize);

      const response: MorphologySearchResponse = {
        status: 'demonstrative_only',
        supabaseConnected: false,
        totalCount,
        page: query.page,
        pageSize: query.pageSize,
        totalPages,
        fromCache: false,
        items: pageItems,
        notice:
          'Exibindo passagens demonstrativas com marcação morfológica explícita (OSHB / MorphGNT). Nenhuma análise gramatical é inferida para termos fora da base tagueada.',
      };

      cache.set(query, response);
      return response;
    },

    async findBySurfaceOrStrong(
      queryText: string,
      language?: MorphologyLanguage,
    ): Promise<MorphologicalAnalysisRecord | null> {
      const cleaned = queryText.trim();
      if (!cleaned) return null;

      return (
        ALL_DEMONSTRATIVE_TOKENS.find((token) => {
          if (language && token.language !== language) return false;
          return (
            token.surfaceForm === cleaned ||
            stripHebrewNiqqud(token.surfaceForm) === stripHebrewNiqqud(cleaned) ||
            normalizeGreek(token.surfaceForm) === normalizeGreek(cleaned) ||
            token.strongCode.toUpperCase() === cleaned.toUpperCase()
          );
        }) ?? null
      );
    },
  };
}
