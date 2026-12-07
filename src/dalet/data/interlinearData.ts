export type InterlinearTestament = 'AT' | 'NT';
export type InterlinearOrderMode = 'original' | 'portuguese';

export interface InterlinearWordToken {
  id: string;
  originalOrder: number;
  portugueseOrder: number;
  portugueseText: string;
  originalWord: string;
  transliteration: string;
  pronunciation: string;
  strongCode: string;
  lexicalMeaning: string;
  partOfSpeech: string;
  morphology: string;
  rootWord: string;
  linguisticNotes: string;
  relatedReferences: {
    reference: string;
    note: string;
  }[];
}

export interface InterlinearPassage {
  id: string;
  testament: InterlinearTestament;
  languageLabel: string;
  reference: string;
  demoPortugueseSentence: string;
  demoOriginalOrderSentence: string;
  isDemonstrative: true;
  sourceNotice: string;
  tokens: InterlinearWordToken[];
}

/**
 * Passagens demonstrativas claramente identificadas para testar alinhamento palavra por palavra,
 * alternância Hebraico (AT) / Grego (NT) e comparação de ordem sintática.
 * Nenhuma base proprietária é copiada; aguardando textos e dados morfológicos licenciados.
 */
export const INTERLINEAR_DEMO_PASSAGES: Record<InterlinearTestament, InterlinearPassage> = {
  AT: {
    id: 'demo-at-gen-1-1',
    testament: 'AT',
    languageLabel: 'Hebraico Bíblico (AT)',
    reference: 'Gênesis 1:1 (Amostra demonstrativa)',
    demoPortugueseSentence:
      '[Demonstração] No princípio criou Deus os céus e a terra.',
    demoOriginalOrderSentence:
      '[Ordem original] Em-princípio · criou · Deus · [marc. obj.] · os-céus · e-[marc. obj.] · a-terra',
    isDemonstrative: true,
    sourceNotice:
      'Passagem demonstrativa em hebraico massorético exibida apenas para demonstração do alinhamento interlinear (RTL/LTR) até a conexão com textos originais, traduções e morfologia licenciados.',
    tokens: [
      {
        id: 'at-1',
        originalOrder: 1,
        portugueseOrder: 1,
        portugueseText: 'No princípio',
        originalWord: 'בְּרֵאשִׁית',
        transliteration: 'bərēʼšît',
        pronunciation: 'be-rê-shit (demo)',
        strongCode: 'H7225',
        lexicalMeaning: 'Princípio, começo, primícia (amostra demonstrativa)',
        partOfSpeech: 'Preposição + Substantivo feminino',
        morphology: 'Prep. בְּ + Subst. fem. sing. absoluto',
        rootWord: 'רֹאשׁ (r-ʼ-š)',
        linguisticNotes:
          'Forma composta pela preposição inseparável בְּ (em/no) prefixada ao substantivo רֵאשִׁית.',
        relatedReferences: [
          { reference: 'João 1:1', note: 'Paralelo estrutural de abertura (demonstração)' },
          { reference: 'Provérbios 8:22', note: 'Uso do mesmo termo em contexto sapiencial' },
        ],
      },
      {
        id: 'at-2',
        originalOrder: 2,
        portugueseOrder: 2,
        portugueseText: 'criou',
        originalWord: 'בָּרָא',
        transliteration: 'bārāʼ',
        pronunciation: 'ba-rá (demo)',
        strongCode: 'H1254',
        lexicalMeaning: 'Criar, formar, produzir (amostra demonstrativa)',
        partOfSpeech: 'Verbo',
        morphology: 'Qal · Perfeito · 3ª pessoa masc. sing.',
        rootWord: 'ב-ר-א (b-r-ʼ)',
        linguisticNotes:
          'No hebraico bíblico, o verbo antecede o sujeito na ordem verbal padrão (VSO).',
        relatedReferences: [
          { reference: 'Isaías 40:28', note: 'Emprego teológico do mesmo verbo' },
          { reference: 'Salmos 51:10', note: 'Uso metafórico de criação/renovação' },
        ],
      },
      {
        id: 'at-3',
        originalOrder: 3,
        portugueseOrder: 3,
        portugueseText: 'Deus',
        originalWord: 'אֱלֹהִים',
        transliteration: 'ʼĕlōhîm',
        pronunciation: 'e-lo-him (demo)',
        strongCode: 'H0430',
        lexicalMeaning: 'Deus, divindade (amostra demonstrativa)',
        partOfSpeech: 'Substantivo masculino',
        morphology: 'Subst. masc. pl. de majestade (com verbo no sing.)',
        rootWord: 'אֱלוֹהַּ (ʼ-l-h)',
        linguisticNotes:
          'Forma gramatical plural com concordância verbal no singular (בָּרָא).',
        relatedReferences: [
          { reference: 'Deuteronômio 6:4', note: 'Declaração sobre a unidade divina' },
        ],
      },
      {
        id: 'at-4',
        originalOrder: 4,
        portugueseOrder: 4,
        portugueseText: '(marcador de objeto)',
        originalWord: 'אֵת',
        transliteration: 'ʼēt',
        pronunciation: 'êt (demo)',
        strongCode: 'H0853',
        lexicalMeaning: 'Partícula indicadora de objeto direto definido',
        partOfSpeech: 'Partícula gramatical',
        morphology: 'Marcador de objeto definido (sem tradução literal direta)',
        rootWord: 'אֵת',
        linguisticNotes:
          'Indica que o substantivo seguinte é o objeto direto definido da ação verbal.',
        relatedReferences: [
          { reference: 'Gênesis 1:16', note: 'Mesma função sintática em listas de objetos' },
        ],
      },
      {
        id: 'at-5',
        originalOrder: 5,
        portugueseOrder: 5,
        portugueseText: 'os céus',
        originalWord: 'הַשָּׁמַיִם',
        transliteration: 'haššāmayim',
        pronunciation: 'ha-sha-ma-yim (demo)',
        strongCode: 'H8064',
        lexicalMeaning: 'Céus, firmamento (amostra demonstrativa)',
        partOfSpeech: 'Artigo + Substantivo masculino',
        morphology: 'Artigo definido הַ + Subst. masc. dual/plural',
        rootWord: 'שָׁמַיִם',
        linguisticNotes:
          'O artigo definido הַ provoca duplicação (dagesh forte) na consoante שׁ.',
        relatedReferences: [
          { reference: 'Salmos 19:1', note: 'Referência poética aos céus' },
        ],
      },
      {
        id: 'at-6',
        originalOrder: 6,
        portugueseOrder: 6,
        portugueseText: 'e',
        originalWord: 'וְאֵת',
        transliteration: 'wəʼēt',
        pronunciation: 've-êt (demo)',
        strongCode: 'H0853',
        lexicalMeaning: 'Conjunção "e" + marcador de objeto definido',
        partOfSpeech: 'Conjunção + Partícula',
        morphology: 'Conjunção וְ + marcador אֵת',
        rootWord: 'וְ / אֵת',
        linguisticNotes:
          'Une o segundo objeto direto definido à mesma ação do verbo criar.',
        relatedReferences: [
          { reference: 'Gênesis 2:1', note: 'Síntese da criação dos céus e da terra' },
        ],
      },
      {
        id: 'at-7',
        originalOrder: 7,
        portugueseOrder: 7,
        portugueseText: 'a terra',
        originalWord: 'הָאָרֶץ',
        transliteration: 'hāʼāreṣ',
        pronunciation: 'ha-á-rets (demo)',
        strongCode: 'H0776',
        lexicalMeaning: 'Terra, solo, região (amostra demonstrativa)',
        partOfSpeech: 'Artigo + Substantivo feminino',
        morphology: 'Artigo definido הָ (alongamento compensatório) + Subst. fem. sing.',
        rootWord: 'אֶרֶץ',
        linguisticNotes:
          'Diante da gutural א, o artigo definido assume vogal longa qamats (הָ) e a palavra recebe acento de pausa (silluq).',
        relatedReferences: [
          { reference: 'Isaías 45:18', note: 'Propósito da formação da terra' },
        ],
      },
    ],
  },
  NT: {
    id: 'demo-nt-jhn-1-1',
    testament: 'NT',
    languageLabel: 'Grego Koiné (NT)',
    reference: 'João 1:1a (Amostra demonstrativa)',
    demoPortugueseSentence:
      '[Demonstração] No princípio era o Verbo, e o Verbo estava com Deus.',
    demoOriginalOrderSentence:
      '[Ordem original] Em princípio · era · o Verbo · e · o Verbo · era · junto-a · o Deus',
    isDemonstrative: true,
    sourceNotice:
      'Passagem demonstrativa em grego koiné exibida para validação do alinhamento interlinear e comparação de ordem sintática até a conexão com textos e morfologia licenciados.',
    tokens: [
      {
        id: 'nt-1',
        originalOrder: 1,
        portugueseOrder: 1,
        portugueseText: 'No',
        originalWord: 'Ἐν',
        transliteration: 'En',
        pronunciation: 'ên (demo)',
        strongCode: 'G1722',
        lexicalMeaning: 'Em, dentro de, por ocasião de (amostra demonstrativa)',
        partOfSpeech: 'Preposição',
        morphology: 'Preposição que rege caso Dativo',
        rootWord: 'ἐν',
        linguisticNotes: 'Preposição locativa/temporal seguida aqui por substantivo dativo sem artigo.',
        relatedReferences: [
          { reference: 'Gênesis 1:1 (LXX)', note: 'Mesma expressão inicial na Septuaginta' },
        ],
      },
      {
        id: 'nt-2',
        originalOrder: 2,
        portugueseOrder: 2,
        portugueseText: 'princípio',
        originalWord: 'ἀρχῇ',
        transliteration: 'archē',
        pronunciation: 'ar-khê (demo)',
        strongCode: 'G0746',
        lexicalMeaning: 'Princípio, início, origem (amostra demonstrativa)',
        partOfSpeech: 'Substantivo feminino',
        morphology: 'Dativo · Feminino · Singular · 1ª Declinação',
        rootWord: 'ἀρχή',
        linguisticNotes: 'Iota subscrito (ῃ) caracteriza a terminação do dativo singular feminino.',
        relatedReferences: [
          { reference: '1 João 1:1', note: 'Reabertura temática semelhante' },
        ],
      },
      {
        id: 'nt-3',
        originalOrder: 3,
        portugueseOrder: 3,
        portugueseText: 'era',
        originalWord: 'ἦν',
        transliteration: 'ēn',
        pronunciation: 'ên (demo)',
        strongCode: 'G1510',
        lexicalMeaning: 'Ser, existir, estar (amostra demonstrativa)',
        partOfSpeech: 'Verbo',
        morphology: 'Imperfeito · Indicativo · Ativo · 3ª pessoa sing.',
        rootWord: 'εἰμί',
        linguisticNotes: 'O imperfeito indica existência contínua já presente no princípio.',
        relatedReferences: [
          { reference: 'João 8:58', note: 'Contraste de uso do verbo εἰμί' },
        ],
      },
      {
        id: 'nt-4',
        originalOrder: 4,
        portugueseOrder: 4,
        portugueseText: 'o',
        originalWord: 'ὁ',
        transliteration: 'ho',
        pronunciation: 'ho (demo)',
        strongCode: 'G3588',
        lexicalMeaning: 'Artigo definido masculino singular',
        partOfSpeech: 'Artigo definido',
        morphology: 'Nominativo · Masculino · Singular',
        rootWord: 'ὁ, ἡ, τό',
        linguisticNotes: 'Artigo com espírito áspero identificando o sujeito da oração.',
        relatedReferences: [
          { reference: 'Apocalipse 19:13', note: 'Título "o Verbo de Deus"' },
        ],
      },
      {
        id: 'nt-5',
        originalOrder: 5,
        portugueseOrder: 5,
        portugueseText: 'Verbo',
        originalWord: 'λόγος',
        transliteration: 'lógos',
        pronunciation: 'ló-gos (demo)',
        strongCode: 'G3056',
        lexicalMeaning: 'Palavra, razão, discurso, Verbo (amostra demonstrativa)',
        partOfSpeech: 'Substantivo masculino',
        morphology: 'Nominativo · Masculino · Singular · 2ª Declinação',
        rootWord: 'λέγω (G3004)',
        linguisticNotes: 'Sujeito nominativo determinado pelo artigo ὁ.',
        relatedReferences: [
          { reference: 'João 1:14', note: 'Desdobramento narrativo do termo λόγος' },
          { reference: 'Hebreus 4:12', note: 'Uso complementar no Novo Testamento' },
        ],
      },
      {
        id: 'nt-6',
        originalOrder: 6,
        portugueseOrder: 6,
        portugueseText: 'e',
        originalWord: 'καὶ',
        transliteration: 'kaì',
        pronunciation: 'kái (demo)',
        strongCode: 'G2532',
        lexicalMeaning: 'E, também, até (conjunção coordenativa)',
        partOfSpeech: 'Conjunção',
        morphology: 'Conjunção coordenativa invariável',
        rootWord: 'καί',
        linguisticNotes: 'Conecta as cláusulas coordenadas na abertura do prólogo.',
        relatedReferences: [
          { reference: 'João 1:2', note: 'Continuidade da coordenação sintática' },
        ],
      },
      {
        id: 'nt-7',
        originalOrder: 7,
        portugueseOrder: 7,
        portugueseText: 'o Verbo',
        originalWord: 'ὁ λόγος',
        transliteration: 'ho lógos',
        pronunciation: 'ho ló-gos (demo)',
        strongCode: 'G3056',
        lexicalMeaning: 'O Verbo, a Palavra (amostra demonstrativa)',
        partOfSpeech: 'Artigo + Substantivo masculino',
        morphology: 'Nominativo · Masculino · Singular',
        rootWord: 'λέγω (G3004)',
        linguisticNotes: 'Retomada anafórica do sujeito já apresentado na primeira cláusula.',
        relatedReferences: [
          { reference: '1 João 1:1', note: 'Expressão "o Verbo da vida"' },
        ],
      },
      {
        id: 'nt-8',
        originalOrder: 8,
        portugueseOrder: 9,
        portugueseText: 'com',
        originalWord: 'πρὸς',
        transliteration: 'pròs',
        pronunciation: 'prós (demo)',
        strongCode: 'G4314',
        lexicalMeaning: 'Junto a, em direção a, com (amostra demonstrativa)',
        partOfSpeech: 'Preposição',
        morphology: 'Preposição com Acusativo (relação pessoal/proximidade)',
        rootWord: 'πρός',
        linguisticNotes: 'Na ordem grega, πρὸς antecede τὸν θεόν logo após o verbo ἦν.',
        relatedReferences: [
          { reference: '1 João 1:2', note: 'Uso semelhante de πρὸς τὸν πατέρα' },
        ],
      },
      {
        id: 'nt-9',
        originalOrder: 9,
        portugueseOrder: 8,
        portugueseText: 'estava (era)',
        originalWord: 'ἦν',
        transliteration: 'ēn',
        pronunciation: 'ên (demo)',
        strongCode: 'G1510',
        lexicalMeaning: 'Estava, existia, permanecia (amostra demonstrativa)',
        partOfSpeech: 'Verbo',
        morphology: 'Imperfeito · Indicativo · Ativo · 3ª pessoa sing.',
        rootWord: 'εἰμί',
        linguisticNotes: 'Na tradução portuguesa pode inverter posição com a preposição/complemento.',
        relatedReferences: [
          { reference: 'João 1:18', note: 'Comunhão junto ao Pai' },
        ],
      },
      {
        id: 'nt-10',
        originalOrder: 10,
        portugueseOrder: 10,
        portugueseText: 'Deus',
        originalWord: 'τὸν θεόν',
        transliteration: 'tòn theón',
        pronunciation: 'tôn the-ón (demo)',
        strongCode: 'G2316',
        lexicalMeaning: 'O Deus (amostra demonstrativa)',
        partOfSpeech: 'Artigo + Substantivo masculino',
        morphology: 'Acusativo · Masculino · Singular',
        rootWord: 'θεός',
        linguisticNotes: 'Caso acusativo regido pela preposição πρός.',
        relatedReferences: [
          { reference: 'Romanos 8:1', note: 'Referência demonstrativa associada' },
        ],
      },
    ],
  },
};
