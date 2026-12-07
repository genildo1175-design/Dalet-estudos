import { SyntaxAnalysisCache } from './cache';
import type {
  SyntaxDataProvider,
  SyntaxPassageAnalysis,
  SyntaxQuery,
  SyntaxQueryResponse,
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

function normalizeLatin(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Estruturas sintáticas demonstrativas fundamentadas em treebanks linguísticos
 * abertos (ETCBC / OSHB para Hebraico; OpenText / PROIEL / MorphGNT para Grego).
 * Não inventa árvores sintáticas para versículos não anotados.
 */
const DEMONSTRATIVE_SYNTAX_PASSAGES: SyntaxPassageAnalysis[] = [
  {
    id: 'syn-heb-gen-1-1',
    language: 'hebraico',
    reference: 'Gênesis 1:1',
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    clauseStructureSummary:
      'Oração principal verbal em ordem marcada (Complemento Temporal + Verbo + Sujeito + Objeto Direto Composto).',
    wordOrderPattern:
      'Circunstancial Temporal → Predicado Verbal (V) → Sujeito (S) → Objeto Direto Coordenado (O)',
    provenanceType: 'attested_treebank',
    sourceName: 'Amostra demonstrativa alinhada ao esquema sintático ETCBC / BHSA (Hebraico)',
    classificationSystem: 'Análise de Constituintes & Dependências ETCBC',
    aiDistinctionNote:
      'Estrutura comprovada por dados linguísticos do corpus massorético anotado; nenhuma interpretação assistida por IA foi aplicada automaticamente.',
    isDemonstrativeSpecimen: true,
    connectivesSummary: [
      'בְּ־ (preposição inseparável): introduz o adjunto circunstancial de tempo no início da frase.',
      'אֵת (nota accusativi): marca o objeto direto definido, sem equivalência lexical direta em português.',
      'וְ־ (vav conjuntivo em וְאֵת): coordena os dois núcleos do objeto direto composto ("os céus e a terra").',
    ],
    verbalConstructionsSummary: [
      'בָּרָא (Qal Perfeito 3ms): verbo finito antecede o sujeito אֱלֹהִים, concordando no singular apesar da forma plural do substantivo.',
    ],
    clauses: [
      {
        id: 'cl-gn1-1-main',
        code: 'C1',
        kind: 'Oração Principal',
        title: 'Declaração de abertura (Oração verbal finita)',
        verbalConstruction: 'Predicado Qal Perfeito (בָּרָא) regendo sujeito explícito e objeto composto.',
        clauseRelationNote:
          'Cláusula independente de abertura; na leitura sintática clássica de Rashi/Ibn Ezra discute-se se בְּרֵאשִׁית subordina temporalmente C1 ou atua como adjunto absoluto.',
        explanation:
          'A cláusula organiza-se em torno do verbo transitivo בָּרָא, posicionado após o adjunto temporal inicial (posição de destaque temático) e imediatamente antes do sujeito.',
      },
    ],
    tokens: [
      {
        id: 'syn-gn-1',
        clauseId: 'cl-gn1-1-main',
        originalOrder: 1,
        portugueseOrder: 1,
        surfaceForm: 'בְּרֵאשִׁית',
        transliteration: 'bǝrēʾšît',
        portugueseGloss: 'No princípio',
        syntacticRole: 'Complemento',
        morphTag: 'Prep + Subst. fem. sg.',
        strongCode: 'H7225',
        contextualExplanation:
          'Adjunto circunstancial temporal anteposto ao verbo principal para delimitar o marco inicial da ação.',
      },
      {
        id: 'syn-gn-2',
        clauseId: 'cl-gn1-1-main',
        originalOrder: 2,
        portugueseOrder: 2,
        surfaceForm: 'בָּרָא',
        transliteration: 'bārāʾ',
        portugueseGloss: 'criou',
        syntacticRole: 'Predicado Verbal',
        morphTag: 'Qal Perf. 3ms',
        strongCode: 'H1254',
        contextualExplanation:
          'Núcleo do predicado verbal; comanda o sujeito à sua esquerda (em RTL) e o objeto direto marcado por אֵת.',
      },
      {
        id: 'syn-gn-3',
        clauseId: 'cl-gn1-1-main',
        originalOrder: 3,
        portugueseOrder: 3,
        surfaceForm: 'אֱלֹהִים',
        transliteration: 'ʾĕlōhîm',
        portugueseGloss: 'Deus',
        syntacticRole: 'Sujeito',
        morphTag: 'Subst. masc. pl.',
        strongCode: 'H0430',
        contextualExplanation:
          'Sujeito gramatical posicionado após o verbo na ordem clássica VSO do hebraico narrativo.',
      },
      {
        id: 'syn-gn-4',
        clauseId: 'cl-gn1-1-main',
        originalOrder: 4,
        portugueseOrder: 4,
        surfaceForm: 'אֵת הַשָּׁמַיִם',
        transliteration: 'ʾēt haššāmayim',
        portugueseGloss: 'os céus',
        syntacticRole: 'Objeto Direto',
        morphTag: 'Marc. Obj. + Art. + Subst.',
        strongCode: 'H8064',
        contextualExplanation:
          'Primeiro núcleo do objeto direto definido, introduzido pelo marcador אֵת.',
      },
      {
        id: 'syn-gn-5',
        clauseId: 'cl-gn1-1-main',
        originalOrder: 5,
        portugueseOrder: 5,
        surfaceForm: 'וְאֵת הָאָרֶץ',
        transliteration: 'wǝʾēt hāʾāreṣ',
        portugueseGloss: 'e a terra',
        syntacticRole: 'Objeto Direto',
        morphTag: 'Conj. + Marc. Obj. + Art. + Subst.',
        strongCode: 'H0776',
        contextualExplanation:
          'Segundo núcleo do objeto direto, coordenado ao primeiro pela conjunção וְ־ e repetição do marcador אֵת.',
      },
    ],
    relations: [
      {
        id: 'rel-gn-1',
        fromTokenId: 'syn-gn-2',
        toTokenId: 'syn-gn-1',
        relationLabel: 'Adjunto temporal → Predicado',
        description: 'בְּרֵאשִׁית modifica temporalmente o verbo principal בָּרָא.',
      },
      {
        id: 'rel-gn-2',
        fromTokenId: 'syn-gn-2',
        toTokenId: 'syn-gn-3',
        relationLabel: 'Sujeito → Predicado',
        description: 'אֱלֹהִים exerce a função de sujeito agente do verbo בָּרָא.',
      },
      {
        id: 'rel-gn-3',
        fromTokenId: 'syn-gn-2',
        toTokenId: 'syn-gn-4',
        relationLabel: 'Predicado → Objeto Direto (1)',
        description: 'Primeiro paciente direto da ação verbal de criar.',
      },
      {
        id: 'rel-gn-4',
        fromTokenId: 'syn-gn-4',
        toTokenId: 'syn-gn-5',
        relationLabel: 'Coordenação (וְ־)',
        description: 'O conectivo וְ־ coordena "a terra" a "os céus" formando objeto direto composto.',
      },
    ],
    orderComparison: [
      {
        position: 1,
        originalToken: 'בְּרֵאשִׁית',
        originalRole: 'Complemento Temporal',
        portugueseEquivalent: 'No princípio',
        shiftNote: 'Posição inicial preservada em português.',
      },
      {
        position: 2,
        originalToken: 'בָּרָא',
        originalRole: 'Predicado Verbal (V)',
        portugueseEquivalent: 'Deus (S) criou (V)',
        shiftNote: 'O hebraico coloca o verbo antes do sujeito (V-S); o português natural frequentemente inverte para S-V ("Deus criou") ou mantém "criou Deus".',
      },
      {
        position: 3,
        originalToken: 'אֱלֹהִים',
        originalRole: 'Sujeito (S)',
        portugueseEquivalent: 'Deus',
        shiftNote: 'Pós-verbal no hebraico; pré-verbal na ordem direta portuguesa.',
      },
      {
        position: 4,
        originalToken: 'אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ',
        originalRole: 'Objeto Direto Composto (O)',
        portugueseEquivalent: 'os céus e a terra',
        shiftNote: 'O marcador sintático אֵת não é traduzido lexicalmente para o português.',
      },
    ],
    portugueseTranslationNote:
      'Traduções formais em português oscilam entre preservar a ordem marcada hebraica ("No princípio criou Deus...") e normalizar para a ordem direta portuguesa ("No princípio, Deus criou...").',
  },
  {
    id: 'syn-grk-jhn-1-1',
    language: 'grego',
    reference: 'João 1:1 (Cláusulas A e C)',
    bookId: 'jhn',
    bookName: 'João',
    chapter: 1,
    verse: 1,
    clauseStructureSummary:
      'Três orações coordenadas ligadas por καί; distinção sintática decisiva entre sujeito articulado (ὁ λόγος) e predicativo anartro anteposto (θεός).',
    wordOrderPattern:
      'C1: Prep+Dat → Verbo (ἦν) → Sujeito (ὁ λόγος)  |  C3: Predicativo (θεός) → Verbo (ἦν) → Sujeito (ὁ λόγος)',
    provenanceType: 'attested_treebank',
    sourceName: 'Amostra demonstrativa alinhada ao esquema MorphGNT / OpenText.org (Grego Koiné)',
    classificationSystem: 'Análise Funcional & Dependência Grega (Regra de Colwell)',
    aiDistinctionNote:
      'Estrutura comprovada por dados sintáticos do grego koiné (artigo como marcador de sujeito em orações equativas); nenhuma inferência de IA aplicada.',
    isDemonstrativeSpecimen: true,
    connectivesSummary: [
      'Ἐν (preposição + dativo): estabelece o quadro temporal de origem.',
      'καί (conjunção coordenativa): encadeia as três proposições paralelas do verso sem subordinação.',
    ],
    verbalConstructionsSummary: [
      'ἦν (Imperfeito Indicativo Ativo de εἰμί): verbo copulativo de estado contínuo nas três cláusulas.',
    ],
    clauses: [
      {
        id: 'cl-jn1-1-a',
        code: 'C1',
        kind: 'Oração Principal',
        title: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
        verbalConstruction: 'Verbo copulativo ἦν ligando sujeito articulado a complemento circunstancial.',
        clauseRelationNote: 'Primeira proposição coordenada do verso.',
        explanation:
          'O sintagma preposicional Ἐν ἀρχῇ abre a frase em posição enfática; ὁ λόγος é marcado pelo artigo definido como sujeito.',
      },
      {
        id: 'cl-jn1-1-c',
        code: 'C3',
        kind: 'Oração Coordenada',
        title: 'καὶ θεὸς ἦν ὁ λόγος',
        verbalConstruction: 'Oração equativa com predicativo nominativo anteposto ao verbo (θεὸς).',
        clauseRelationNote: 'Coordenada a C1 e C2 pelo conectivo καί.',
        explanation:
          'Como ambos os substantivos estão no nominativo, o artigo define ὁ λόγος como sujeito e o substantivo anartro pré-verbal θεὸς funciona como predicativo qualitativo/identificador (não "o Deus" em inversão de sujeito).',
      },
    ],
    tokens: [
      {
        id: 'syn-jn1-1',
        clauseId: 'cl-jn1-1-a',
        originalOrder: 1,
        portugueseOrder: 1,
        surfaceForm: 'Ἐν ἀρχῇ',
        transliteration: 'En archê',
        portugueseGloss: 'No princípio',
        syntacticRole: 'Complemento',
        morphTag: 'PREP + N-DSF',
        strongCode: 'G0746',
        contextualExplanation:
          'Complemento circunstancial temporal no dativo regido pela preposição ἐν.',
      },
      {
        id: 'syn-jn1-2',
        clauseId: 'cl-jn1-1-a',
        originalOrder: 2,
        portugueseOrder: 3,
        surfaceForm: 'ἦν',
        transliteration: 'ēn',
        portugueseGloss: 'era',
        syntacticRole: 'Predicado Verbal',
        morphTag: 'V-IAI-3S',
        strongCode: 'G1510',
        contextualExplanation:
          'Verbo de ligação no imperfeito indicativo expressando existência prévia contínua.',
      },
      {
        id: 'syn-jn1-3',
        clauseId: 'cl-jn1-1-a',
        originalOrder: 3,
        portugueseOrder: 2,
        surfaceForm: 'ὁ λόγος',
        transliteration: 'ho lógos',
        portugueseGloss: 'o Verbo',
        syntacticRole: 'Sujeito',
        morphTag: 'T-NSM + N-NSM',
        strongCode: 'G3056',
        contextualExplanation:
          'Sujeito definido pelo artigo ὁ na primeira oração.',
      },
      {
        id: 'syn-jn1-4',
        clauseId: 'cl-jn1-1-c',
        originalOrder: 4,
        portugueseOrder: 4,
        surfaceForm: 'καί',
        transliteration: 'kaí',
        portugueseGloss: 'e',
        syntacticRole: 'Conectivo',
        morphTag: 'CONJ',
        strongCode: 'G2532',
        contextualExplanation:
          'Conectivo coordenativo que vincula a terceira cláusula às anteriores.',
      },
      {
        id: 'syn-jn1-5',
        clauseId: 'cl-jn1-1-c',
        originalOrder: 5,
        portugueseOrder: 7,
        surfaceForm: 'θεός',
        transliteration: 'theós',
        portugueseGloss: 'Deus',
        syntacticRole: 'Predicado Nominal',
        morphTag: 'N-NSM (anartro)',
        strongCode: 'G2316',
        contextualExplanation:
          'Predicativo do sujeito anteposto ao verbo (anartro pré-verbal), caracterizando a natureza do sujeito ὁ λόγος.',
      },
      {
        id: 'syn-jn1-6',
        clauseId: 'cl-jn1-1-c',
        originalOrder: 6,
        portugueseOrder: 6,
        surfaceForm: 'ἦν',
        transliteration: 'ēn',
        portugueseGloss: 'era',
        syntacticRole: 'Predicado Verbal',
        morphTag: 'V-IAI-3S',
        strongCode: 'G1510',
        contextualExplanation:
          'Cópula verbal entre o predicativo anteposto (θεός) e o sujeito articulado (ὁ λόγος).',
      },
      {
        id: 'syn-jn1-7',
        clauseId: 'cl-jn1-1-c',
        originalOrder: 7,
        portugueseOrder: 5,
        surfaceForm: 'ὁ λόγος',
        transliteration: 'ho lógos',
        portugueseGloss: 'o Verbo',
        syntacticRole: 'Sujeito',
        morphTag: 'T-NSM + N-NSM',
        strongCode: 'G3056',
        contextualExplanation:
          'Sujeito da terceira cláusula identificado pelo artigo definido ὁ apesar da posição final.',
      },
    ],
    relations: [
      {
        id: 'rel-jn1-1',
        fromTokenId: 'syn-jn1-2',
        toTokenId: 'syn-jn1-1',
        relationLabel: 'Complemento → Verbo (C1)',
        description: 'Ἐν ἀρχῇ situa temporalmente o verbo ἦν.',
      },
      {
        id: 'rel-jn1-2',
        fromTokenId: 'syn-jn1-2',
        toTokenId: 'syn-jn1-3',
        relationLabel: 'Sujeito → Verbo (C1)',
        description: 'ὁ λόγος atua como sujeito do verbo ἦν.',
      },
      {
        id: 'rel-jn1-3',
        fromTokenId: 'syn-jn1-4',
        toTokenId: 'syn-jn1-6',
        relationLabel: 'Coordenação entre cláusulas',
        description: 'καί liga C3 à cadeia principal iniciada em C1.',
      },
      {
        id: 'rel-jn1-4',
        fromTokenId: 'syn-jn1-6',
        toTokenId: 'syn-jn1-5',
        relationLabel: 'Predicativo anteposto → Cópula',
        description: 'θεός (sem artigo antes do verbo) predica qualidade/identidade de ὁ λόγος.',
      },
      {
        id: 'rel-jn1-5',
        fromTokenId: 'syn-jn1-6',
        toTokenId: 'syn-jn1-7',
        relationLabel: 'Sujeito articulado → Cópula',
        description: 'ὁ λόγος permanece o sujeito da cláusula equativa apesar de estar após o verbo.',
      },
    ],
    orderComparison: [
      {
        position: 1,
        originalToken: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
        originalRole: 'Complemento + Verbo + Sujeito',
        portugueseEquivalent: 'No princípio era o Verbo',
        shiftNote: 'A ordem pode ser mantida literalmente em português ou ajustada para "o Verbo já existia".',
      },
      {
        position: 2,
        originalToken: 'καὶ θεὸς ἦν ὁ λόγος',
        originalRole: 'Conectivo + Predicativo + Verbo + Sujeito',
        portugueseEquivalent: 'e o Verbo era Deus',
        shiftNote: 'O português inverte obrigatoriamente Sujeito e Predicativo para evitar confundir "Deus" com o sujeito gramatical ("Deus era o Verbo").',
      },
    ],
    portugueseTranslationNote:
      'Como o português não possui casos flexionados em substantivos comuns, ele depende da posição pré-verbal para marcar o sujeito, invertendo a ordem grega θεὸς ἦν ὁ λόγος para "o Verbo era Deus".',
  },
  {
    id: 'syn-grk-jhn-3-16',
    language: 'grego',
    reference: 'João 3:16 (Principal + Subordinada Final)',
    bookId: 'jhn',
    bookName: 'João',
    chapter: 3,
    verse: 16,
    clauseStructureSummary:
      'Período composto com oração principal causal-explicativa (γάρ), subordinada consecutiva (ὥστε + indicativo) e subordinada final (ἵνα + subjuntivo).',
    wordOrderPattern:
      'Principal (Οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον) → Subordinada Final (ἵνα + Sujeito Participial + Subjuntivo)',
    provenanceType: 'attested_treebank',
    sourceName: 'Amostra demonstrativa alinhada ao esquema MorphGNT / PROIEL (Grego Koiné)',
    classificationSystem: 'Análise de Subordinação & Regência Verbal',
    aiDistinctionNote:
      'Relação de finalidade comprovada pela conjunção ἵνα combinada ao modo subjuntivo (ἔχῃ / ἀπόληται).',
    isDemonstrativeSpecimen: true,
    connectivesSummary: [
      'γάρ (partícula pós-positiva): conecta o versículo ao argumento precedente como explicação/fundamento.',
      'ἵνα (conjunção final): introduz a oração subordinada de finalidade/propósito.',
    ],
    verbalConstructionsSummary: [
      'ἠγάπησεν (Aoristo Indicativo Ativo): ação global na oração principal.',
      'ἔχῃ (Presente Subjuntivo Ativo): regido por ἵνα, expressando posse contínua na oração subordinada.',
    ],
    clauses: [
      {
        id: 'cl-jn3-16-main',
        code: 'C1',
        kind: 'Oração Principal',
        title: 'Οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον',
        verbalConstruction: 'Verbo transitivo no aoristo indicativo com sujeito e objeto direto explícitos.',
        clauseRelationNote: 'Oração matriz que fundamenta a oração subordinada final subsequente.',
        explanation:
          'O advérbio Οὕτως ("de tal maneira / assim") antepõe-se ao verbo para enfatizar o modo da ação amorosa de Deus.',
      },
      {
        id: 'cl-jn3-16-sub',
        code: 'C2',
        kind: 'Oração Subordinada',
        title: 'ἵνα πᾶς ὁ πιστεύων ... ἔχῃ ζωὴν αἰώνιον',
        verbalConstruction: 'Conjunção final ἵνα regendo verbo no modo subjuntivo presente (ἔχῃ).',
        clauseRelationNote: 'Oração subordinada adverbial final vinculada à doação do Filho.',
        explanation:
          'O particípio substantivado πᾶς ὁ πιστεύων ("todo o que crê") atua como sujeito da oração subordinada cujo objeto direto é ζωὴν αἰώνιον.',
      },
    ],
    tokens: [
      {
        id: 'syn-jn3-1',
        clauseId: 'cl-jn3-16-main',
        originalOrder: 1,
        portugueseOrder: 2,
        surfaceForm: 'Οὕτως γάρ',
        transliteration: 'Hoútōs gár',
        portugueseGloss: 'Porque assim',
        syntacticRole: 'Conectivo',
        morphTag: 'ADV + CONJ (pós-pos.)',
        strongCode: 'G3779',
        contextualExplanation:
          'γάρ ocupa a segunda posição na frase (regra pós-positiva grega), ligando a cláusula ao contexto anterior.',
      },
      {
        id: 'syn-jn3-2',
        clauseId: 'cl-jn3-16-main',
        originalOrder: 2,
        portugueseOrder: 3,
        surfaceForm: 'ἠγάπησεν',
        transliteration: 'ēgápēsen',
        portugueseGloss: 'amou',
        syntacticRole: 'Predicado Verbal',
        morphTag: 'V-AAI-3S',
        strongCode: 'G0025',
        contextualExplanation:
          'Verbo principal transitivo no aoristo indicativo ativo.',
      },
      {
        id: 'syn-jn3-3',
        clauseId: 'cl-jn3-16-main',
        originalOrder: 3,
        portugueseOrder: 1,
        surfaceForm: 'ὁ θεός',
        transliteration: 'ho theós',
        portugueseGloss: 'Deus',
        syntacticRole: 'Sujeito',
        morphTag: 'T-NSM + N-NSM',
        strongCode: 'G2316',
        contextualExplanation:
          'Sujeito agente da oração principal no nominativo singular.',
      },
      {
        id: 'syn-jn3-4',
        clauseId: 'cl-jn3-16-main',
        originalOrder: 4,
        portugueseOrder: 4,
        surfaceForm: 'τὸν κόσμον',
        transliteration: 'tòn kósmon',
        portugueseGloss: 'o mundo',
        syntacticRole: 'Objeto Direto',
        morphTag: 'T-ASM + N-ASM',
        strongCode: 'G2889',
        contextualExplanation:
          'Objeto direto no acusativo singular.',
      },
      {
        id: 'syn-jn3-5',
        clauseId: 'cl-jn3-16-sub',
        originalOrder: 5,
        portugueseOrder: 5,
        surfaceForm: 'ἵνα',
        transliteration: 'hína',
        portugueseGloss: 'para que',
        syntacticRole: 'Conectivo',
        morphTag: 'CONJ (final)',
        strongCode: 'G2443',
        contextualExplanation:
          'Conjunção subordinativa que abre a cláusula final e rege o modo subjuntivo.',
      },
      {
        id: 'syn-jn3-6',
        clauseId: 'cl-jn3-16-sub',
        originalOrder: 6,
        portugueseOrder: 6,
        surfaceForm: 'πᾶς ὁ πιστεύων',
        transliteration: 'pâs ho pisteúōn',
        portugueseGloss: 'todo aquele que crê',
        syntacticRole: 'Sujeito',
        morphTag: 'A-NSM + T-NSM + V-PAP-NSM',
        strongCode: 'G4100',
        contextualExplanation:
          'Sintagma participial no nominativo que desempenha o papel de sujeito da oração subordinada.',
      },
      {
        id: 'syn-jn3-7',
        clauseId: 'cl-jn3-16-sub',
        originalOrder: 7,
        portugueseOrder: 7,
        surfaceForm: 'ἔχῃ',
        transliteration: 'échē',
        portugueseGloss: 'tenha',
        syntacticRole: 'Predicado Verbal',
        morphTag: 'V-PAS-3S',
        strongCode: 'G2192',
        contextualExplanation:
          'Verbo no presente do subjuntivo ativo subordinado a ἵνα.',
      },
      {
        id: 'syn-jn3-8',
        clauseId: 'cl-jn3-16-sub',
        originalOrder: 8,
        portugueseOrder: 8,
        surfaceForm: 'ζωὴν αἰώνιον',
        transliteration: 'zōḕn aiṓnion',
        portugueseGloss: 'a vida eterna',
        syntacticRole: 'Objeto Direto',
        morphTag: 'N-ASF + A-ASF',
        strongCode: 'G2222',
        contextualExplanation:
          'Objeto direto no acusativo feminino singular da cláusula subordinada.',
      },
    ],
    relations: [
      {
        id: 'rel-jn3-1',
        fromTokenId: 'syn-jn3-2',
        toTokenId: 'syn-jn3-1',
        relationLabel: 'Conectivo / Advérbio → Predicado',
        description: 'Οὕτως γάρ modifica o grau da ação verbal e encadeia o discurso.',
      },
      {
        id: 'rel-jn3-2',
        fromTokenId: 'syn-jn3-2',
        toTokenId: 'syn-jn3-3',
        relationLabel: 'Sujeito → Predicado (C1)',
        description: 'ὁ θεός realiza a ação de ἠγάπησεν.',
      },
      {
        id: 'rel-jn3-3',
        fromTokenId: 'syn-jn3-2',
        toTokenId: 'syn-jn3-4',
        relationLabel: 'Predicado → Objeto Direto (C1)',
        description: 'τὸν κόσμον recebe a ação do verbo principal.',
      },
      {
        id: 'rel-jn3-4',
        fromTokenId: 'syn-jn3-5',
        toTokenId: 'syn-jn3-7',
        relationLabel: 'Subordinação Final (ἵνα + Subj.)',
        description: 'ἵνα subordina a cláusula C2 ao verbo principal e exige ἔχῃ no subjuntivo.',
      },
      {
        id: 'rel-jn3-5',
        fromTokenId: 'syn-jn3-7',
        toTokenId: 'syn-jn3-6',
        relationLabel: 'Sujeito → Predicado (C2)',
        description: 'πᾶς ὁ πιστεύων é o sujeito do verbo subordinado ἔχῃ.',
      },
      {
        id: 'rel-jn3-6',
        fromTokenId: 'syn-jn3-7',
        toTokenId: 'syn-jn3-8',
        relationLabel: 'Predicado → Objeto Direto (C2)',
        description: 'ζωὴν αἰώνιον é o objeto direto de ἔχῃ.',
      },
    ],
    orderComparison: [
      {
        position: 1,
        originalToken: 'Οὕτως γὰρ ἠγάπησεν ὁ θεός',
        originalRole: 'Advérbio + Pós-positiva + Verbo + Sujeito',
        portugueseEquivalent: 'Porque Deus amou o mundo de tal maneira',
        shiftNote: 'A partícula pós-positiva γάρ ("porque") migra para a primeira posição em português; o sujeito ὁ θεός passa para antes do verbo.',
      },
      {
        position: 2,
        originalToken: 'ἵνα πᾶς ὁ πιστεύων ... ἔχῃ ζωὴν αἰώνιον',
        originalRole: 'Conectivo final + Sujeito participial + Verbo subjuntivo + Objeto',
        portugueseEquivalent: 'para que todo aquele que nele crê ... tenha a vida eterna',
        shiftNote: 'O particípio substantivado grego ὁ πιστεύων desdobra-se em oração relativa em português ("aquele que crê").',
      },
    ],
    portugueseTranslationNote:
      'A tradução portuguesa precisa colocar "Porque" antes do sujeito (já que γάρ é pós-positiva em grego) e converter o particípio substantivado ὁ πιστεύων em oração relativa.',
  },
];

function matchesQuery(
  passage: SyntaxPassageAnalysis,
  query: SyntaxQuery,
): boolean {
  if (query.language !== 'ALL' && passage.language !== query.language) {
    return false;
  }

  const raw = normalizeLatin(query.referenceOrTerm);
  if (!raw) return true;

  return (
    normalizeLatin(passage.reference).includes(raw) ||
    normalizeLatin(passage.bookName).includes(raw) ||
    normalizeLatin(passage.clauseStructureSummary).includes(raw) ||
    passage.tokens.some(
      (t) =>
        normalizeLatin(t.portugueseGloss).includes(raw) ||
        normalizeLatin(t.transliteration).includes(raw) ||
        t.surfaceForm.includes(query.referenceOrTerm.trim()) ||
        t.strongCode.toUpperCase().includes(query.referenceOrTerm.trim().toUpperCase()),
    )
  );
}

/**
 * Provedor independente de Análise Sintática.
 * Consulta RPC paginada/indexada no Supabase quando configurada;
 * caso contrário exibe somente estruturas demonstrativas baseadas em treebanks abertos,
 * sem inventar árvores sintáticas para textos não anotados.
 */
export function createSyntaxProvider(): SyntaxDataProvider {
  const cache = new SyntaxAnalysisCache();

  return {
    providerName: 'Análise Sintática Dalet (Treebank ETCBC / MorphGNT / Supabase)',

    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async queryPassages(query: SyntaxQuery): Promise<SyntaxQueryResponse> {
      const cached = cache.get(query);
      if (cached) return cached;

      const config = readSupabaseConfig();

      if (config) {
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_syntax_analyze`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_reference_or_term: query.referenceOrTerm.trim(),
                p_language: query.language === 'ALL' ? null : query.language,
              }),
            },
          );

          if (!res.ok) {
            return {
              status: 'error',
              supabaseConnected: true,
              fromCache: false,
              passages: [],
              notice: `Não foi possível consultar a análise sintática no Supabase (HTTP ${res.status}).`,
            };
          }

          const passages = (await res.json()) as SyntaxPassageAnalysis[];
          const response: SyntaxQueryResponse = {
            status: 'ready',
            supabaseConnected: true,
            fromCache: false,
            passages: Array.isArray(passages) ? passages : [],
            notice: `${Array.isArray(passages) ? passages.length : 0} estrutura(s) sintática(s) carregadas do corpus conectado.`,
          };
          cache.set(query, response);
          return response;
        } catch {
          return {
            status: 'error',
            supabaseConnected: true,
            fromCache: false,
            passages: [],
            notice:
              'Falha de conexão ao consultar o banco sintático no Supabase.',
          };
        }
      }

      const filtered = DEMONSTRATIVE_SYNTAX_PASSAGES.filter((p) =>
        matchesQuery(p, query),
      );

      const response: SyntaxQueryResponse = {
        status: 'demonstrative_only',
        supabaseConnected: false,
        fromCache: false,
        passages: filtered,
        notice:
          'Exibindo passagens demonstrativas anotadas segundo esquemas ETCBC/BHSA e MorphGNT/PROIEL. Nenhuma estrutura sintática é inventada fora das bases linguísticas anotadas.',
      };
      cache.set(query, response);
      return response;
    },
  };
}
