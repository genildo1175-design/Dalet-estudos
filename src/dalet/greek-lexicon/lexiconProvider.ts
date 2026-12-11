import { GreekLexiconCache } from './cache';
import type {
  GreekLexicalSourceRecord,
  GreekLexiconEntry,
  GreekLexiconProvider,
  GreekLexiconQuery,
  GreekLexiconSearchResponse,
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

const STANDARD_LICENSED_SOURCES: GreekLexicalSourceRecord[] = [
  {
    id: 'src-thayer',
    sourceName: "Thayer's Greek-English Lexicon of the New Testament",
    authorOrEdition: 'Joseph Henry Thayer (1889)',
    licenseStatus: 'Domínio Público (integração estruturada via Supabase)',
    integrationState: 'licensed_slot_ready',
    summaryNote:
      'Estrutura preparada para carregar os verbetes integrais de Thayer respeitando sua edição histórica de domínio público.',
  },
  {
    id: 'src-abbott-smith',
    sourceName: 'A Manual Greek Lexicon of the New Testament',
    authorOrEdition: 'G. Abbott-Smith (1922 / XML aberto OS)',
    licenseStatus: 'Domínio Público / CC0 (base XML aberta)',
    integrationState: 'licensed_slot_ready',
    summaryNote:
      'Compatível com alinhamento à Septuaginta (LXX), papiros koiné e citações clássicas de Abbott-Smith.',
  },
];

/**
 * Amostras demonstrativas rigorosamente documentadas para o grego koiné do NT,
 * sem invenção de etimologias ou definições não atestadas.
 */
const DEMONSTRATIVE_GREEK_LEXICON: GreekLexiconEntry[] = [
  {
    id: 'G3056',
    greekWord: 'λόγος',
    normalizedGreek: 'λογοσ',
    transliteration: 'lógos',
    pronunciation: 'ló-gos (acadêmica) · /ˈlo.ɡos/',
    lexicalForm: 'λόγος, -ου, ὁ',
    root: {
      identifiable: true,
      rootForm: 'λεγ- (cf. λέγω, G3004)',
      transliteration: 'leg-',
      note: 'Substantivo deverbativo ligado à raiz de λέγω ("reunir, contar, falar/dizer"), com alternância vocálica o/e regular no grego.',
    },
    lexicalDefinitions: [
      'Palavra proferida, discurso, declaração ou mensagem articulada.',
      'Razão, conta, relato, assunto ou fundamento lógico em contextos deliberativos.',
    ],
    senses: [
      {
        id: 'g3056-s1',
        label: '1. Fala, declaração ou ensino',
        definition: 'Enunciado verbal, proclamação ou mensagem transmitida.',
        contextualNote: 'Usado nos Evangelhos e Atos para designar a pregação apostólica ("a palavra do Senhor").',
        exampleReference: 'Atos 8:4',
      },
      {
        id: 'g3056-s2',
        label: '2. Conta ou razão prestada',
        definition: 'Relatório, prestação de contas ou argumento racional.',
        contextualNote: 'Frequente em parábolas administrativas e exortações sobre juízo ("prestar contas", λόγον ἀποδίδωμι).',
        exampleReference: 'Lucas 16:2',
      },
      {
        id: 'g3056-s3',
        label: '3. Uso cristológico no Prólogo de João',
        definition: 'Título aplicado ao Filho eterno no prólogo joanino.',
        contextualNote: 'Articula o pano de fundo de Gênesis 1 / Sabedoria / דָּבָר da LXX com a encarnação em Jo 1:14.',
        exampleReference: 'João 1:1',
      },
    ],
    partOfSpeech: 'Substantivo masculino (2ª declinação)',
    partOfSpeechCategory: 'Substantivo',
    inflectionsSummary: '2ª declinação masculina temática em -ος; artigo ὁ.',
    inflections: [
      { label: 'Nominativo Sing.', form: 'ὁ λόγος', notes: 'Sujeito / predicativo' },
      { label: 'Genitivo Sing.', form: 'τοῦ λόγου', notes: 'Posse, origem ou especificação' },
      { label: 'Dativo Sing.', form: 'τῷ λόγῳ', notes: 'Instrumento, meio ou objeto indireto' },
      { label: 'Acusativo Sing.', form: 'τὸν λόγον', notes: 'Objeto direto' },
      { label: 'Nominativo / Acus. Plural', form: 'οἱ λόγοι / τοὺς λόγους', notes: 'Discursos, palavras, relatos' },
    ],
    ntOccurrencesCount: 330,
    ntOccurrencesScopeNote: 'Contagem de referência na edição crítica padrão do Novo Testamento grego.',
    strongNumbers: ['G3056'],
    derivedWords: [
      {
        greekWord: 'λέγω',
        transliteration: 'légō',
        strongNumber: 'G3004',
        partOfSpeech: 'Verbo',
        relationNote: 'Verbo cognato primário: dizer, falar, declarar.',
      },
      {
        greekWord: 'λογικός',
        transliteration: 'logikós',
        strongNumber: 'G3050',
        partOfSpeech: 'Adjetivo',
        relationNote: 'Racional, espiritual / conforme o λόγος (Rm 12:1; 1Pe 2:2).',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g3056-1',
        approachLabel: 'Equivalência formal (tradição clássica)',
        rendering: '"Palavra" / "Verbo" (em Jo 1:1)',
        rationale: 'Preserva o substantivo padrão ou a tradição latina "Verbum" no Prólogo de João.',
        reference: 'João 1:1',
      },
      {
        id: 'tc-g3056-2',
        approachLabel: 'Tradução contextual / funcional',
        rendering: '"Mensagem", "prestação de contas" ou "motivo"',
        rationale: 'Adapta o termo conforme a colocação sintática (ex.: "prestar contas" em Mt 12:36; "motivo" em At 10:29).',
        reference: 'Mateus 12:36',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Amplamente distribuído pelos Evangelhos, Atos, Epístolas Paulinas, Hebreus e escritos joaninos.',
      lxxBackground: 'Na Septuaginta (LXX), λόγος traduz majoritariamente o hebraico דָּבָר (dābār, H1697).',
      syntacticPatterns: 'Comum com verbos como λαλέω ("falar"), ἀκούω ("ouvir"), ἀποδίδωμι ("prestar contas") e τηρέω ("guardar").',
      verseReferences: [
        {
          id: 'ref-g3056-1',
          bookId: 'jhn',
          bookName: 'João',
          chapter: 1,
          verse: 1,
          excerptNote: 'Uso absoluto no Prólogo joanino (nominativo singular).',
        },
        {
          id: 'ref-g3056-2',
          bookId: 'mat',
          bookName: 'Mateus',
          chapter: 12,
          verse: 36,
          excerptNote: 'Expressão jurídica "prestar contas" (ἀποδώσουσιν περὶ αὐτοῦ λόγον).',
        },
        {
          id: 'ref-g3056-3',
          bookId: 'heb',
          bookName: 'Hebreus',
          chapter: 4,
          verse: 12,
          excerptNote: 'Uso em ὁ λόγος τοῦ θεοῦ ("a palavra de Deus").',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g3056-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Verbete introdutório; definições históricas completas carregadas mediante integração com Thayer/Abbott-Smith.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
  {
    id: 'G0026',
    greekWord: 'ἀγάπη',
    normalizedGreek: 'αγαπη',
    transliteration: 'agápē',
    pronunciation: 'a-gá-pê · /aˈɡa.pɛː/',
    lexicalForm: 'ἀγάπη, -ης, ἡ',
    root: {
      identifiable: true,
      rootForm: 'ἀγαπ- (cf. ἀγαπάω, G0025)',
      transliteration: 'agap-',
      note: 'Substantivo abstrato ligado ao verbo ἀγαπάω. Na filologia grega clássica o substantivo ἀγάπη quase não aparece antes da LXX e do NT.',
    },
    lexicalDefinitions: [
      'Amor, afeição benevolente, cuidado dedicado e leal.',
      'No contexto cristão primitivo: refeição fraterna comunitária ("ágapas", Jd 12).',
    ],
    senses: [
      {
        id: 'g0026-s1',
        label: '1. Amor benevolente e ativo',
        definition: 'Afeição comprometida com o bem do outro, tanto de Deus pela humanidade quanto entre pessoas.',
        contextualNote: 'Não deve ser contraposto artificialmente como única palavra "nobre" em contraste absoluto com φιλία, pois os autores do NT às vezes os alternam.',
        exampleReference: '1 Coríntios 13:4',
      },
      {
        id: 'g0026-s2',
        label: '2. Refeição comunitária fraternal',
        definition: 'Encontro comunitário de comunhão à mesa nas igrejas primitivas.',
        contextualNote: 'Uso no plural (ἐν ταῖς ἀγάπαις ὑμῶν) documentado em Judas 12.',
        exampleReference: 'Judas 1:12',
      },
    ],
    partOfSpeech: 'Substantivo feminino (1ª declinação)',
    partOfSpeechCategory: 'Substantivo',
    inflectionsSummary: '1ª declinação feminina em -η; artigo ἡ.',
    inflections: [
      { label: 'Nominativo Sing.', form: 'ἡ ἀγάπη', notes: 'Tema abstrato em destaque (ex.: 1Jo 4:8)' },
      { label: 'Genitivo Sing.', form: 'τῆς ἀγάπης', notes: '"Do amor" (genitivo subjetivo ou objetivo)' },
      { label: 'Dativo Sing.', form: 'τῇ ἀγάπῃ', notes: 'Esfera ou instrumento ("em amor")' },
      { label: 'Acusativo Sing.', form: 'τὴν ἀγάπην', notes: 'Objeto direto ("tende amor")' },
      { label: 'Dativo Plural', form: 'ταῖς ἀγάπαις', notes: 'Atestado para ágapas/refeições comunitárias' },
    ],
    ntOccurrencesCount: 116,
    ntOccurrencesScopeNote: 'Ocorrências de referência do substantivo no Novo Testamento.',
    strongNumbers: ['G0026'],
    derivedWords: [
      {
        greekWord: 'ἀγαπάω',
        transliteration: 'agapáō',
        strongNumber: 'G0025',
        partOfSpeech: 'Verbo',
        relationNote: 'Verbo cognato: amar, estimar, acolher com dedicação.',
      },
      {
        greekWord: 'ἀγαπητός',
        transliteration: 'agapētós',
        strongNumber: 'G0027',
        partOfSpeech: 'Adjetivo',
        relationNote: 'Amado, querido, estimado (ex.: Filho amado, irmãos amados).',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g0026-1',
        approachLabel: 'Traduções portuguesas contemporâneas',
        rendering: '"Amor"',
        rationale: 'Padrão quase unânime em 1Co 13 e 1Jo 4, evitando a restrição de "caridade".',
        reference: '1 Coríntios 13:13',
      },
      {
        id: 'tc-g0026-2',
        approachLabel: 'Tradição Vulgata / clássica antiga',
        rendering: '"Caritas" / "Caridade"',
        rationale: 'Presente em versões clássicas que distinguiam "caritas" de "amor" latino; em Jd 12 verte-se "festas de amor / ágapas".',
        reference: 'Judas 1:12',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Concentração expressiva nas Epístolas Paulinas e nos escritos joaninos (Evangelho e 1 João).',
      lxxBackground: 'Na Septuaginta aparece em Cantares e Eclesiastes traduzindo אַהֲבָה (ʾahăbâ, H0160).',
      syntacticPatterns: 'Frequentemente acompanhado de genitivo (ἡ ἀγάπη τοῦ θεοῦ, que exige análise entre genitivo subjetivo e objetivo).',
      verseReferences: [
        {
          id: 'ref-g0026-1',
          bookId: '1co',
          bookName: '1 Coríntios',
          chapter: 13,
          verse: 4,
          excerptNote: 'Personificação poética das qualidades do amor.',
        },
        {
          id: 'ref-g0026-2',
          bookId: 'rom',
          bookName: 'Romanos',
          chapter: 5,
          verse: 8,
          excerptNote: 'Demonstração do amor de Deus na narrativa paulina.',
        },
        {
          id: 'ref-g0026-3',
          bookId: '1jn',
          bookName: '1 João',
          chapter: 4,
          verse: 8,
          excerptNote: 'Predicação nominativa ὁ θεὸς ἀγάπη ἐστίν.',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g0026-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Entrada demonstrativa fiel às gramáticas koiné, sem mitos lexicais sobre separação rígida entre termos de amor.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
  {
    id: 'G5485',
    greekWord: 'χάρις',
    normalizedGreek: 'χαρισ',
    transliteration: 'cháris',
    pronunciation: 'khá-ris · /ˈkʰa.ris/',
    lexicalForm: 'χάρις, -ιτος, ἡ',
    root: {
      identifiable: true,
      rootForm: 'χαρ- (cf. χαίρω, G5463)',
      transliteration: 'char-',
      note: 'Ligada ao radical de χαίρω ("alegrar-se") e χαρά ("alegria"); no grego koiné designa encanto, favor benévolo ou gratidão.',
    },
    lexicalDefinitions: [
      'Encanto, beleza atrativa ou amabilidade na fala.',
      'Favor benévolo, benevolência imerecida ou disposição generosa de um superior/benfeitor.',
      'Gratidão ou agradecimento em resposta a um benefício (χάριν ἔχω).',
    ],
    senses: [
      {
        id: 'g5485-s1',
        label: '1. Favor gracioso e benevolência',
        definition: 'Boa vontade e atuação favorável que concede benefício sem obrigatoriedade prévia.',
        contextualNote: 'Sentido central na soteriologia paulina em contraste com ἔργα ("obras") ou ὀφείλημα ("dívida").',
        exampleReference: 'Efésios 2:8',
      },
      {
        id: 'g5485-s2',
        label: '2. Gratidão / ações de graças',
        definition: 'Reconhecimento agradecido por um favor recebido.',
        contextualNote: 'Expressões idiomáticas como χάρις τῷ θεῷ ("graças a Deus") ou χάριν ἔχω ("dou graças").',
        exampleReference: '1 Timóteo 1:12',
      },
      {
        id: 'g5485-s3',
        label: '3. Amabilidade ou aprovação social',
        definition: 'Palavras cheias de graça, simpatia ou boa aceitação diante de outros.',
        contextualNote: 'Presente na descrição das palavras de Jesus em Lc 4:22 ou na fala edificante em Cl 4:6.',
        exampleReference: 'Lucas 4:22',
      },
    ],
    partOfSpeech: 'Substantivo feminino (3ª declinação)',
    partOfSpeechCategory: 'Substantivo',
    inflectionsSummary: '3ª declinação em tema dental -ιτ-; acusativo koiné típico χάριν.',
    inflections: [
      { label: 'Nominativo Sing.', form: 'ἡ χάρις', notes: 'Sujeito ("a graça e a verdade")' },
      { label: 'Genitivo Sing.', form: 'τῆς χάριτος', notes: '"Da graça" (ex.: θρόνος τῆς χάριτος)' },
      { label: 'Dativo Sing.', form: 'τῇ χάριτι', notes: 'Instrumento ou meio ("pela graça")' },
      { label: 'Acusativo Sing.', form: 'τὴν χάριν (também χάριτα em Jd 4 / At 24:27)', notes: 'Forma padrão χάριν também usada preposicionalmente ("por causa de")' },
    ],
    ntOccurrencesCount: 155,
    ntOccurrencesScopeNote: 'Ocorrências de referência do substantivo no Novo Testamento.',
    strongNumbers: ['G5485'],
    derivedWords: [
      {
        greekWord: 'χάρισμα',
        transliteration: 'chárisma',
        strongNumber: 'G5486',
        partOfSpeech: 'Substantivo neutro',
        relationNote: 'Dom gracioso, dádiva resultante da favorabilidade.',
      },
      {
        greekWord: 'χαριτόω',
        transliteration: 'charitóō',
        strongNumber: 'G5487',
        partOfSpeech: 'Verbo',
        relationNote: 'Agraciar, favorecer gratuitamente (Lc 1:28; Ef 1:6).',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g5485-1',
        approachLabel: 'Contexto soteriológico e saudações',
        rendering: '"Graça" / "Favor"',
        rationale: 'Preserva o peso teológico paulino e a equivalência com a abertura epistolar.',
        reference: 'Efésios 2:8',
      },
      {
        id: 'tc-g5485-2',
        approachLabel: 'Idiomatismos de agradecimento e fala',
        rendering: '"Gratidão", "obrigado", "gentileza" ou "simpatia"',
        rationale: 'Reflete o sentido idiomático de χάριν ἔχω (1Tm 1:12) ou "palavras agradáveis" (Cl 4:6).',
        reference: 'Colossenses 4:6',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Forte predominância nas Epístolas Paulinas (mais de 100 ocorrências), Lucas-Atos, Hebreus e 1 Pedro.',
      lxxBackground: 'Na LXX traduz frequentemente חֵן (ḥēn, "favor/graça", H2580), especialmente na expressão "achar graça aos olhos de".',
      syntacticPatterns: 'Forma a saudação epistolar paulina típica χάρις ὑμῖν καὶ εἰρήνη ("graça a vós e paz").',
      verseReferences: [
        {
          id: 'ref-g5485-1',
          bookId: 'eph',
          bookName: 'Efésios',
          chapter: 2,
          verse: 8,
          excerptNote: 'Dativo instrumental τῇ γὰρ χάριτί ἐστε σεσωσμένοι.',
        },
        {
          id: 'ref-g5485-2',
          bookId: 'luk',
          bookName: 'Lucas',
          chapter: 4,
          verse: 22,
          excerptNote: '"Palavras de graça" (λόγοις τῆς χάριτος).',
        },
        {
          id: 'ref-g5485-3',
          bookId: '2co',
          bookName: '2 Coríntios',
          chapter: 12,
          verse: 9,
          excerptNote: 'Declaração ἀρκεῖ σοι ἡ χάρις μου.',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g5485-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Entrada demonstrativa com registro dos diferentes sentidos em contextos greco-romanos e da LXX.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
  {
    id: 'G4102',
    greekWord: 'πίστις',
    normalizedGreek: 'πιστισ',
    transliteration: 'pístis',
    pronunciation: 'pís-tis · /ˈpis.tis/',
    lexicalForm: 'πίστις, -εως, ἡ',
    root: {
      identifiable: true,
      rootForm: 'πιθ- / πειθ- (cf. πείθω, G3982)',
      transliteration: 'pith- / peith-',
      note: 'Pertence à família do verbo πείθω ("persuadir, confiar") e do adjetivo πιστός ("fiel, digno de confiança").',
    },
    lexicalDefinitions: [
      'Confiança, crença, fé ou adesão confiante a uma pessoa ou promessa.',
      'Fidelidade, confiabilidade, lealdade no cumprimento da palavra.',
      'Em certas ocorrências: o conteúdo crente ou conjunto da fé cristã.',
    ],
    senses: [
      {
        id: 'g4102-s1',
        label: '1. Confiança ativa / fé salvífica',
        definition: 'Entrega confiante e convicção em Cristo ou na promessa divina.',
        contextualNote: 'Construção frequente com preposições εἰς, ἐν ou genitivo objetivo.',
        exampleReference: 'Romanos 5:1',
      },
      {
        id: 'g4102-s2',
        label: '2. Fidelidade / lealdade',
        definition: 'Confiabilidade moral ou fidelidade pactual (correspondente a אֱמוּנָה, ʾĕmûnâ).',
        contextualNote: 'Documentada em Rm 3:3 (a fidelidade de Deus) e Gl 5:22 (fruto do Espírito).',
        exampleReference: 'Gálatas 5:22',
      },
    ],
    partOfSpeech: 'Substantivo feminino (3ª declinação)',
    partOfSpeechCategory: 'Substantivo',
    inflectionsSummary: '3ª declinação feminina em tema -ι- com genitivo ático/koiné -εως.',
    inflections: [
      { label: 'Nominativo Sing.', form: 'ἡ πίστις', notes: 'Sujeito ("a fé")' },
      { label: 'Genitivo Sing.', form: 'τῆς πίστεως', notes: 'Ex.: ἐκ πίστεως ("mediante/por fé")' },
      { label: 'Dativo Sing.', form: 'τῇ πίστει', notes: 'Meio ou esfera ("pela fé")' },
      { label: 'Acusativo Sing.', form: 'τὴν πίστιν', notes: 'Objeto direto ("guardar a fé")' },
    ],
    ntOccurrencesCount: 243,
    ntOccurrencesScopeNote: 'Ocorrências de referência do substantivo no Novo Testamento.',
    strongNumbers: ['G4102'],
    derivedWords: [
      {
        greekWord: 'πιστεύω',
        transliteration: 'pisteúō',
        strongNumber: 'G4100',
        partOfSpeech: 'Verbo',
        relationNote: 'Crer, confiar, depositar confiança ou entregar algo a alguém.',
      },
      {
        greekWord: 'πιστός',
        transliteration: 'pistós',
        strongNumber: 'G4103',
        partOfSpeech: 'Adjetivo',
        relationNote: 'Fiel, confiável (sentido passivo) ou crente (sentido ativo).',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g4102-1',
        approachLabel: 'Tradução padrão de "crer / confiar"',
        rendering: '"Fé" / "Confiança"',
        rationale: 'Representa a atitude de confiança em Deus ou em Cristo.',
        reference: 'Hebreus 11:1',
      },
      {
        id: 'tc-g4102-2',
        approachLabel: 'Nuance de caráter e lealdade',
        rendering: '"Fidelidade"',
        rationale: 'Empregado em Rm 3:3 ("fidelidade de Deus") e listas de virtudes como Gl 5:22.',
        reference: 'Romanos 3:3',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Mais de 140 ocorrências nas Epístolas Paulinas; proeminente também em Hebreus (32x) e nos Sinóticos.',
      lxxBackground: 'Na LXX traduz regularmente אֱמוּנָה (ʾĕmûnâ, "fidelidade, firmeza").',
      syntacticPatterns: 'Expressões chave: δικαιόω ἐκ πίστεως ("justificar pela fé"), διὰ πίστεως ("por meio da fé").',
      verseReferences: [
        {
          id: 'ref-g4102-1',
          bookId: 'rom',
          bookName: 'Romanos',
          chapter: 5,
          verse: 1,
          excerptNote: 'Justificação ἐκ πίστεως.',
        },
        {
          id: 'ref-g4102-2',
          bookId: 'heb',
          bookName: 'Hebreus',
          chapter: 11,
          verse: 1,
          excerptNote: 'Descrição funcional da fé na exortação de Hebreus.',
        },
        {
          id: 'ref-g4102-3',
          bookId: 'gal',
          bookName: 'Gálatas',
          chapter: 5,
          verse: 22,
          excerptNote: 'Uso no sentido de fidelidade no catálogo de virtudes.',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g4102-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Entrada demonstrativa distinguindo os eixos de confiança subjetiva, fidelidade e conteúdo confessional.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
  {
    id: 'G4151',
    greekWord: 'πνεῦμα',
    normalizedGreek: 'πνευμα',
    transliteration: 'pneûma',
    pronunciation: 'pneú-ma · /ˈpneu̯.ma/',
    lexicalForm: 'πνεῦμα, -ατος, τό',
    root: {
      identifiable: true,
      rootForm: 'πνευ- (cf. πνέω, G4154)',
      transliteration: 'pneu-',
      note: 'Substantivo neutro em -μα derivado do verbo πνέω ("soprar, respirar"), indicando resultado ou manifestação do sopro.',
    },
    lexicalDefinitions: [
      'Vento, ar em movimento ou sopro atmosférico (Jo 3:8).',
      'Fôlego vital, respiração que sustenta a vida física.',
      'Espírito humano, disposição interior ou sede de consciência.',
      'Espírito Santo ou seres espirituais (bons ou malignos conforme adjetivação).',
    ],
    senses: [
      {
        id: 'g4151-s1',
        label: '1. Vento ou sopro vital',
        definition: 'Movimento do ar ou hálito de vida.',
        contextualNote: 'Em Jo 3:8 explora intencionalmente o duplo sentido de "vento" e "Espírito".',
        exampleReference: 'João 3:8',
      },
      {
        id: 'g4151-s2',
        label: '2. Espírito de Deus / Espírito Santo',
        definition: 'Presença e ação divina pessoal na criação da comunidade e inspiração profética.',
        contextualNote: 'Frequentemente acompanhado de τὸ ἅγιον ("o Santo") ou τοῦ θεοῦ.',
        exampleReference: 'Romanos 8:9',
      },
    ],
    partOfSpeech: 'Substantivo neutro (3ª declinação)',
    partOfSpeechCategory: 'Substantivo',
    inflectionsSummary: '3ª declinação neutra em tema dental -ματ-; artigo τό.',
    inflections: [
      { label: 'Nominativo / Acus. Sing.', form: 'τὸ πνεῦμα', notes: 'Concordância gramatical neutra' },
      { label: 'Genitivo Sing.', form: 'τοῦ πνεύματος', notes: 'Ex.: καρπὸς τοῦ πνεύματος' },
      { label: 'Dativo Sing.', form: 'τῷ πνεύματι', notes: '"No Espírito / pelo Espírito"' },
      { label: 'Nominativo / Acus. Plural', form: 'τὰ πνεύματα', notes: 'Espíritos (ex.: 1Jo 4:1)' },
    ],
    ntOccurrencesCount: 379,
    ntOccurrencesScopeNote: 'Ocorrências de referência do substantivo no Novo Testamento.',
    strongNumbers: ['G4151'],
    derivedWords: [
      {
        greekWord: 'πνέω',
        transliteration: 'pnéō',
        strongNumber: 'G4154',
        partOfSpeech: 'Verbo',
        relationNote: 'Soprar (usado para o vento em Jo 3:8; Mt 7:25).',
      },
      {
        greekWord: 'πνευματικός',
        transliteration: 'pneumatikós',
        strongNumber: 'G4152',
        partOfSpeech: 'Adjetivo',
        relationNote: 'Relativo ao Espírito / espiritual (1Co 2:15; 15:44).',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g4151-1',
        approachLabel: 'Uso físico e metafórico',
        rendering: '"Vento" / "Fôlego"',
        rationale: 'Quando o contexto trata de fenômeno natural ou respiração (Jo 3:8a; Tg 2:26).',
        reference: 'João 3:8',
      },
      {
        id: 'tc-g4151-2',
        approachLabel: 'Uso pneumatológico e antropológico',
        rendering: '"Espírito" / "espírito"',
        rationale: 'A distinção gráfica entre maiúscula e minúscula é uma decisão interpretativa dos editores modernos, inexistente nos manuscritos unciais antigos.',
        reference: 'Romanos 8:16',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Recorrente em todo o NT, com destaque em Lucas-Atos, Paulo e literatura joanina.',
      lxxBackground: 'Na LXX é o equivalente regular do hebraico רוּחַ (rûaḥ, H7307).',
      syntacticPatterns: 'Em Rm 8 e Gl 5 aparece em contraste estrutural com σάρξ ("carne").',
      verseReferences: [
        {
          id: 'ref-g4151-1',
          bookId: 'jhn',
          bookName: 'João',
          chapter: 3,
          verse: 8,
          excerptNote: 'Jogo semântico explícito entre τὸ πνεῦμα ("vento") e "Espírito".',
        },
        {
          id: 'ref-g4151-2',
          bookId: 'rom',
          bookName: 'Romanos',
          chapter: 8,
          verse: 9,
          excerptNote: 'Paralelismo entre Espírito de Deus e Espírito de Cristo.',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g4151-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Entrada demonstrativa ressaltando o paralelismo LXX com רוּחַ e a ausência de maiúsculas/minúsculas nos códices antigos.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
  {
    id: 'G4991',
    greekWord: 'σωτηρία',
    normalizedGreek: 'σωτηρια',
    transliteration: 'sōtēría',
    pronunciation: 'sô-tê-ría · /soː.tɛːˈri.a/',
    lexicalForm: 'σωτηρία, -ας, ἡ',
    root: {
      identifiable: true,
      rootForm: 'σω- (cf. σῴζω, G4982 / σωτήρ, G4990)',
      transliteration: 'sō-',
      note: 'Substantivo abstrato ligado a σῴζω ("salvar, livrar, preservar, curar") e σωτήρ ("salvador, libertador").',
    },
    lexicalDefinitions: [
      'Livramento de perigo físico, naufrágio, opressão ou morte.',
      'Preservação, bem-estar ou restauração integral.',
      'Salvação escatológica e reconciliação definitiva em Cristo.',
    ],
    senses: [
      {
        id: 'g4991-s1',
        label: '1. Preservação ou livramento histórico',
        definition: 'Escape de risco concreto ou preservação da vida.',
        contextualNote: 'Documentado na narrativa do naufrágio em Atos 27:34 ("para a vossa conservação/sobrevivência").',
        exampleReference: 'Atos 27:34',
      },
      {
        id: 'g4991-s2',
        label: '2. Salvação espiritual e escatológica',
        definition: 'Libertação do pecado e da condenação realizada por Deus em Cristo.',
        contextualNote: 'Abrange dimensões passada, presente e futura (Rm 1:16; 13:11).',
        exampleReference: 'Romanos 1:16',
      },
    ],
    partOfSpeech: 'Substantivo feminino (1ª declinação)',
    partOfSpeechCategory: 'Substantivo',
    inflectionsSummary: '1ª declinação feminina em -α pura (precedida de ι); artigo ἡ.',
    inflections: [
      { label: 'Nominativo Sing.', form: 'ἡ σωτηρία', notes: '"A salvação" (Ap 7:10)' },
      { label: 'Genitivo Sing.', form: 'τῆς σωτηρίας', notes: '"Da salvação" (Ef 1:13)' },
      { label: 'Dativo Sing.', form: 'τῇ σωτηρίᾳ', notes: 'Instrumento / finalidade' },
      { label: 'Acusativo Sing.', form: 'τὴν σωτηρίαν', notes: 'Objeto direto (Fp 2:12)' },
    ],
    ntOccurrencesCount: 46,
    ntOccurrencesScopeNote: 'Ocorrências de referência do substantivo no Novo Testamento.',
    strongNumbers: ['G4991'],
    derivedWords: [
      {
        greekWord: 'σῴζω',
        transliteration: 'sṓzō',
        strongNumber: 'G4982',
        partOfSpeech: 'Verbo',
        relationNote: 'Salvar, resgatar, curar ou tornar íntegro.',
      },
      {
        greekWord: 'σωτήρ',
        transliteration: 'sōtḗr',
        strongNumber: 'G4990',
        partOfSpeech: 'Substantivo masculino',
        relationNote: 'Salvador, libertador, preservador.',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g4991-1',
        approachLabel: 'Contextos soteriológicos',
        rendering: '"Salvação"',
        rationale: 'Tradução consolidada em Paulo, Hebreus e Lucas-Atos.',
        reference: 'Romanos 1:16',
      },
      {
        id: 'tc-g4991-2',
        approachLabel: 'Contextos de risco físico imediato',
        rendering: '"Sobrevivência", "preservação" ou "saúde"',
        rationale: 'Evita anacronismo teológico em passagens como At 27:34 (alimentação antes do naufrágio).',
        reference: 'Atos 27:34',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Frequente em Lucas-Atos, Epístolas Paulinas, Hebreus e Apocalipse.',
      lxxBackground: 'Na LXX traduz termos hebraicos como יְשׁוּעָה (yǝšûʿâ, "livramento/salvação") e שָׁלוֹם em alguns passos.',
      syntacticPatterns: 'Comum após preposições εἰς ("para salvação") e ἐν.',
      verseReferences: [
        {
          id: 'ref-g4991-1',
          bookId: 'rom',
          bookName: 'Romanos',
          chapter: 1,
          verse: 16,
          excerptNote: 'O evangelho como poder de Deus εἰς σωτηρίαν.',
        },
        {
          id: 'ref-g4991-2',
          bookId: 'act',
          bookName: 'Atos',
          chapter: 27,
          verse: 34,
          excerptNote: 'Uso concreto ligado à preservação física durante tempestade marítima.',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g4991-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Entrada demonstrativa detalhando o uso amplo no grego koiné e na LXX.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
  {
    id: 'G4100',
    greekWord: 'πιστεύω',
    normalizedGreek: 'πιστευω',
    transliteration: 'pisteúō',
    pronunciation: 'pis-teú-ô · /pisˈteu̯.oː/',
    lexicalForm: 'πιστεύω',
    root: {
      identifiable: true,
      rootForm: 'πιθ- / πειθ- (via πίστις, G4102)',
      transliteration: 'pith- / peith-',
      note: 'Verbo denominativo formado sobre πίστις / πιστός, originado no radical de πείθω.',
    },
    lexicalDefinitions: [
      'Crer, ter como verdadeiro um relato ou testemunho (com dativo ou oração com ὅτι).',
      'Confiar, depositar confiança pessoal e leal em alguém (frequentemente com εἰς ou ἐπί).',
      'Confiar algo à guarda de alguém; incumbir, comissionar (voz passiva/ativa com acusativo).',
    ],
    senses: [
      {
        id: 'g4100-s1',
        label: '1. Crer em testemunho ou proposição',
        definition: 'Aceitar como fidedigna uma palavra ou declaração.',
        contextualNote: 'Usado com dativo da pessoa/palavra ou conjunção ὅτι ("crer que...").',
        exampleReference: 'Tiago 2:19',
      },
      {
        id: 'g4100-s2',
        label: '2. Confiar / crer em Cristo (direção relacional)',
        definition: 'Adesão pessoal confiante expressa pela construção πιστεύω εἰς ("crer em/para dentro de").',
        contextualNote: 'Construção característica do Evangelho de João (36+ ocorrências de πιστεύω εἰς).',
        exampleReference: 'João 3:16',
      },
      {
        id: 'g4100-s3',
        label: '3. Confiar algo sob responsabilidade',
        definition: 'Entregar ou confiar um encargo ou ministério.',
        contextualNote: 'Ex.: Jo 2:24 ("não se confiava a eles") e 1Co 9:17 ("estou incumbido de uma mordomia").',
        exampleReference: 'João 2:24',
      },
    ],
    partOfSpeech: 'Verbo (tema em -ευ-)',
    partOfSpeechCategory: 'Verbo',
    inflectionsSummary: 'Verbo regular em -ω; formas principais no NT: presente, aoristo, perfeito, futuro.',
    inflections: [
      { label: 'Presente Indic. Ativo (1ª sg.)', form: 'πιστεύω', notes: 'Forma lexical padrão' },
      { label: 'Aoristo Indic. Ativo (3ª sg.)', form: 'ἐπίστευσεν', notes: 'Ato ou ingresso na fé (ex.: Rm 4:3)' },
      { label: 'Perfeito Indic. Ativo', form: 'πεπίστευκα', notes: 'Estado resultante de convicção contínua (Jo 6:69)' },
      { label: 'Particípio Presente', form: 'ὁ πιστεύων', notes: '"Todo aquele que crê" (Jo 3:16)' },
      { label: 'Aoristo Passivo', form: 'ἐπιστεύθην', notes: 'Ser confiado / crido (1Tm 3:16)' },
    ],
    ntOccurrencesCount: 241,
    ntOccurrencesScopeNote: 'Ocorrências de referência do verbo no Novo Testamento.',
    strongNumbers: ['G4100'],
    derivedWords: [
      {
        greekWord: 'πίστις',
        transliteration: 'pístis',
        strongNumber: 'G4102',
        partOfSpeech: 'Substantivo feminino',
        relationNote: 'Fé, confiança, fidelidade.',
      },
      {
        greekWord: 'ἀπιστέω',
        transliteration: 'apistéō',
        strongNumber: 'G0569',
        partOfSpeech: 'Verbo',
        relationNote: 'Descrever incredulidade ou infidelidade (prefixo negativo ἀ-).',
      },
    ],
    translationComparisons: [
      {
        id: 'tc-g4100-1',
        approachLabel: 'Com εἰς / ἐπί + acusativo',
        rendering: '"Crer em" / "Confiar em"',
        rationale: 'Traduz o movimento de confiança direcionada a Cristo ou a Deus.',
        reference: 'João 3:16',
      },
      {
        id: 'tc-g4100-2',
        approachLabel: 'Em sentido de custódia/encargo',
        rendering: '"Confiar a" / "Encarregar"',
        rationale: 'Necessário quando o verbo toma objeto de coisa confiada (Lc 16:11; Rm 3:2; Gl 2:7).',
        reference: 'Romanos 3:2',
      },
    ],
    usageContext: {
      ntCorpusDistribution: 'Extremamente frequente no Evangelho de João (98x), Atos, Paulo e Sinóticos.',
      lxxBackground: 'Traduz regularmente הֶאֱמִין (heʾĕmîn, tronco Hiphil de א-מ-ן, H0539) em Gn 15:6.',
      syntacticPatterns: 'A preposição regida pelo verbo (dativo simples vs. εἰς vs. ὅτι) altera significativamente o matiz sintático.',
      verseReferences: [
        {
          id: 'ref-g4100-1',
          bookId: 'jhn',
          bookName: 'João',
          chapter: 3,
          verse: 16,
          excerptNote: 'Particípio presente πᾶς ὁ πιστεύων εἰς αὐτόν.',
        },
        {
          id: 'ref-g4100-2',
          bookId: 'rom',
          bookName: 'Romanos',
          chapter: 4,
          verse: 3,
          excerptNote: 'Citação de Gn 15:6 via LXX (ἐπίστευσεν δὲ Ἀβραὰμ τῷ θεῷ).',
        },
      ],
    },
    lexicalSources: [
      {
        id: 'src-g4100-demo',
        sourceName: 'Amostra demonstrativa Dalet (NT)',
        authorOrEdition: 'Alinhada à estrutura aberta Abbott-Smith / Thayer',
        licenseStatus: 'Conteúdo demonstrativo estruturado',
        integrationState: 'demonstrative_reference',
        summaryNote: 'Entrada demonstrativa com registro dos tempos verbais e construções preposicionais no koiné.',
      },
      ...STANDARD_LICENSED_SOURCES,
    ],
  },
];

function matchesEntry(
  entry: GreekLexiconEntry,
  query: GreekLexiconQuery,
): boolean {
  if (
    query.partOfSpeech !== 'ALL' &&
    entry.partOfSpeechCategory !== query.partOfSpeech
  ) {
    return false;
  }

  const rawTerm = query.term.trim();
  if (!rawTerm) return true;

  const greekQuery = normalizeGreek(rawTerm);
  const latinQuery = normalizeLatin(rawTerm);
  const strongCandidate = rawTerm.toUpperCase().replace(/^G0*/, 'G');

  switch (query.mode) {
    case 'greek':
      return (
        entry.normalizedGreek.includes(greekQuery) ||
        normalizeGreek(entry.lexicalForm).includes(greekQuery) ||
        normalizeGreek(entry.root.rootForm).includes(greekQuery)
      );

    case 'transliteration':
      return (
        normalizeLatin(entry.transliteration).includes(latinQuery) ||
        normalizeLatin(entry.root.transliteration).includes(latinQuery) ||
        normalizeLatin(entry.pronunciation).includes(latinQuery)
      );

    case 'portuguese': {
      const defs = entry.lexicalDefinitions.map(normalizeLatin).join(' ');
      const senses = entry.senses
        .map((s) => `${normalizeLatin(s.definition)} ${normalizeLatin(s.label)}`)
        .join(' ');
      const translations = entry.translationComparisons
        .map((t) => normalizeLatin(t.rendering))
        .join(' ');
      return (
        defs.includes(latinQuery) ||
        senses.includes(latinQuery) ||
        translations.includes(latinQuery)
      );
    }

    case 'strong': {
      const normalizedQueryNum = rawTerm.toUpperCase().replace(/^G/, '').replace(/^0+/, '');
      return entry.strongNumbers.some((code) => {
        const normalizedCodeNum = code.toUpperCase().replace(/^G/, '').replace(/^0+/, '');
        return (
          code.toUpperCase() === rawTerm.toUpperCase() ||
          code.toUpperCase() === strongCandidate ||
          (normalizedQueryNum.length > 0 && normalizedCodeNum === normalizedQueryNum)
        );
      });
    }

    case 'all':
    default: {
      const strongHit = entry.strongNumbers.some((code) =>
        code.toUpperCase().includes(rawTerm.toUpperCase()),
      );
      const greekHit =
        entry.normalizedGreek.includes(greekQuery) ||
        normalizeGreek(entry.lexicalForm).includes(greekQuery);
      const translitHit = normalizeLatin(entry.transliteration).includes(latinQuery);
      const ptHit =
        entry.lexicalDefinitions.some((d) => normalizeLatin(d).includes(latinQuery)) ||
        entry.senses.some(
          (s) =>
            normalizeLatin(s.definition).includes(latinQuery) ||
            normalizeLatin(s.label).includes(latinQuery),
        );
      return strongHit || greekHit || translitHit || ptHit;
    }
  }
}

/**
 * FALLBACK APENAS — acervo demonstrativo (7 verbetes). Usado somente quando
 * o Supabase NÃO está configurado ou quando a RPC falha. A fonte primária
 * é a base Strong real (`strong_entries`, 14.197 verbetes) via RPC
 * `dalet_greek_lexicon_search`. Ver AJUSTE-BASE-NOVA.md.
 */
function searchDemonstrativeEntries(
  query: GreekLexiconQuery,
  notice: string,
  supabaseConnected: boolean,
): GreekLexiconSearchResponse {
  const filtered = DEMONSTRATIVE_GREEK_LEXICON.filter((entry) =>
    matchesEntry(entry, query),
  );
  const totalCount = filtered.length;
  const totalPages = totalCount > 0 ? Math.ceil(totalCount / query.pageSize) : 0;
  const start = (Math.max(1, query.page) - 1) * query.pageSize;
  const pageItems = filtered.slice(start, start + query.pageSize);

  return {
    status: 'demonstrative_only',
    supabaseConnected,
    totalCount,
    page: query.page,
    pageSize: query.pageSize,
    totalPages,
    fromCache: false,
    items: pageItems,
    notice,
  };
}

/**
 * Normaliza um verbete vindo da RPC: a fonte grega de Strong NÃO traz
 * pronúncia — a RPC devolve '' — exibir 'Pronúncia não informada' em
 * vez de vazio. Nada é inventado aqui.
 */
function normalizeRpcEntry(entry: GreekLexiconEntry): GreekLexiconEntry {
  return {
    ...entry,
    pronunciation: entry.pronunciation?.trim()
      ? entry.pronunciation
      : 'Pronúncia não informada',
  };
}

/**
 * Provedor independente e otimizado do Léxico Grego (NT):
 * - Usa RPC paginada no Supabase (`dalet_greek_lexicon_search`) quando configurado;
 * - Caso contrário, consulta o acervo demonstrativo de referência aberta preparado
 *   para integração futura com Thayer e Abbott-Smith respeitando suas licenças.
 */
export function createGreekLexiconProvider(): GreekLexiconProvider {
  const cache = new GreekLexiconCache();

  for (const specimen of DEMONSTRATIVE_GREEK_LEXICON) {
    cache.setEntry(specimen);
  }

  return {
    providerName: 'Léxico Grego Dalet (Thayer / Abbott-Smith / Supabase RPC)',

    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async searchEntries(
      query: GreekLexiconQuery,
    ): Promise<GreekLexiconSearchResponse> {
      const cached = cache.getSearch(query);
      if (cached) return cached;

      const config = readSupabaseConfig();

      if (config) {
        const offset = (Math.max(1, query.page) - 1) * query.pageSize;
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_greek_lexicon_search`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_term: query.term.trim(),
                p_mode: query.mode,
                // 'Não classificado' não é filtro válido na RPC
                // (pos_category é NULL nesses verbetes): trata como 'ALL'.
                p_pos:
                  query.partOfSpeech === 'ALL' ||
                  query.partOfSpeech === 'Não classificado'
                    ? null
                    : query.partOfSpeech,
                p_limit: query.pageSize,
                p_offset: offset,
              }),
            },
          );

          if (!res.ok) {
            // RPC falhou: fallback para o acervo demonstrativo (o erro
            // não é escondido — o aviso explica que a base não respondeu).
            const fallback = searchDemonstrativeEntries(
              query,
              `A base Strong não respondeu (HTTP ${res.status}); exibindo acervo demonstrativo como fallback.`,
              true,
            );
            cache.setSearch(query, fallback);
            return fallback;
          }

          const payload = (await res.json()) as {
            items?: GreekLexiconEntry[];
            total_count?: number;
          };
          const items = (Array.isArray(payload?.items) ? payload.items : []).map(
            normalizeRpcEntry,
          );
          const totalCount =
            typeof payload?.total_count === 'number'
              ? payload.total_count
              : items.length;
          const totalPages = Math.max(1, Math.ceil(totalCount / query.pageSize));

          items.forEach((entry) => cache.setEntry(entry));

          const response: GreekLexiconSearchResponse = {
            status: 'ready',
            supabaseConnected: true,
            totalCount,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
            fromCache: false,
            items,
            notice: `${totalCount} entrada(s) localizadas na base lexical grega conectada.`,
          };

          cache.setSearch(query, response);
          return response;
        } catch {
          // Falha de rede: fallback para o acervo demonstrativo.
          const fallback = searchDemonstrativeEntries(
            query,
            'Falha de rede ao consultar a base lexical grega no Supabase; exibindo acervo demonstrativo como fallback.',
            true,
          );
          cache.setSearch(query, fallback);
          return fallback;
        }
      }

      const response = searchDemonstrativeEntries(
        query,
        'Exibindo amostras demonstrativas preparadas para integração futura com Thayer e Abbott-Smith (Domínio Público / XML aberto) via Supabase.',
        false,
      );

      cache.setSearch(query, response);
      return response;
    },

    async getEntryById(idOrStrong: string): Promise<GreekLexiconEntry | null> {
      const cached = cache.getEntry(idOrStrong);
      // O cache é pré-carregado com as amostras demonstrativas: quando a
      // base real está configurada, uma entrada demonstrativa em cache
      // NÃO vale — a RPC precisa ser consultada primeiro.
      const supabaseConfigured = readSupabaseConfig() !== null;
      const cachedIsDemo = cached?.lexicalSources.some(
        (source) => source.integrationState === 'demonstrative_reference',
      );
      if (cached && (!supabaseConfigured || !cachedIsDemo)) {
        return cached;
      }

      const normalized = idOrStrong.trim().toUpperCase();

      // Fonte primária: base Strong real via RPC (busca por código).
      if (supabaseConfigured) {
        const config = readSupabaseConfig();
        if (config) {
          try {
            const res = await fetch(
              `${config.url}/rest/v1/rpc/dalet_greek_lexicon_search`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  apikey: config.anonKey,
                  Authorization: `Bearer ${config.anonKey}`,
                },
                body: JSON.stringify({
                  p_term: normalized,
                  p_mode: 'strong',
                  p_pos: null,
                  p_limit: 1,
                  p_offset: 0,
                }),
              },
            );
            if (res.ok) {
              const payload = (await res.json()) as {
                items?: GreekLexiconEntry[];
                total_count?: number;
              };
              const found = (payload.items ?? []).find(
                (item) => item.id.toUpperCase() === normalized,
              );
              if (found) {
                const entry = normalizeRpcEntry(found);
                cache.setEntry(entry);
                return entry;
              }
              // Código válido mas ausente na base real (ex.: números
              // gregos nunca atribuídos, como G2717): null honesto,
              // sem cair no demo.
              return null;
            }
          } catch {
            // RPC indisponível: segue para o fallback demonstrativo.
          }
        }
      }

      const found = DEMONSTRATIVE_GREEK_LEXICON.find(
        (item) =>
          item.id.toUpperCase() === normalized ||
          item.strongNumbers.some((s) => s.toUpperCase() === normalized),
      );
      return found ?? null;
    },
  };
}
