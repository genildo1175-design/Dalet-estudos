import { TranslationComparatorCache } from './cache';
import type {
  AlignedInterlinearToken,
  ComparatorBookOption,
  ContextVerseEntry,
  TranslationComparatorProvider,
  TranslationComparisonQuery,
  TranslationComparisonSlice,
  TranslationEditionInfo,
  TranslationVerseSegment,
  VocabularyDifferenceItem,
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

export const TRANSLATION_EDITIONS: TranslationEditionInfo[] = [
  {
    id: 'almeida-dp',
    code: 'ACF-DP',
    name: 'Almeida Histórica (Domínio Público)',
    tradition: 'Equivalência formal clássica',
    year: 'Séc. XIX (DP)',
    licenseType: 'dominio_publico',
    licenseLabel: 'Domínio Público',
    hasLocalDemoText: true,
  },
  {
    id: 'literal-orig',
    code: 'LIT-ORIG',
    name: 'Literal Alinhada ao Original (Amostra)',
    tradition: 'Fidelidade lexical e sintática ao TM/NA',
    year: '2026 (Amostra)',
    licenseType: 'licenca_aberta',
    licenseLabel: 'Amostra Aberta DALET',
    hasLocalDemoText: true,
  },
  {
    id: 'equivalencia-demo',
    code: 'EQV-DEMO',
    name: 'Equivalência Funcional (Amostra)',
    tradition: 'Clareza semântica contemporânea',
    year: '2026 (Amostra)',
    licenseType: 'licenca_aberta',
    licenseLabel: 'Amostra Aberta DALET',
    hasLocalDemoText: true,
  },
  {
    id: 'nvi-licenciada',
    code: 'NVI-PT',
    name: 'Nova Versão Internacional (Catálogo)',
    tradition: 'Equivalência equilibrada (Biblica)',
    year: '2000',
    licenseType: 'licenca_restrita_catalogo',
    licenseLabel: 'Requer licença no Supabase',
    hasLocalDemoText: false,
  },
  {
    id: 'ara-licenciada',
    code: 'ARA-SBB',
    name: 'Almeida Revista e Atualizada (Catálogo)',
    tradition: 'Equivalência formal revisada (SBB)',
    year: '1993',
    licenseType: 'licenca_restrita_catalogo',
    licenseLabel: 'Requer licença no Supabase',
    hasLocalDemoText: false,
  },
];

interface DemoPassageRecord {
  originalLanguage: 'hebraico' | 'grego';
  verses: Record<number, Record<string, string>>;
  alignedTokens: AlignedInterlinearToken[];
  vocabularyDifferences: VocabularyDifferenceItem[];
}

const DEMO_PASSAGES: Record<string, DemoPassageRecord> = {
  'jhn:1': {
    originalLanguage: 'grego',
    verses: {
      1: {
        'almeida-dp':
          'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.',
        'literal-orig':
          'Em princípio já existia a Palavra, e a Palavra estava voltada para o Deus, e Deus [em natureza] era a Palavra.',
        'equivalencia-demo':
          'Antes que todas as coisas começassem, a Palavra já existia; ela estava em comunhão com Deus e participava da própria natureza de Deus.',
      },
      2: {
        'almeida-dp': 'Ele estava no princípio com Deus.',
        'literal-orig': 'Este já estava em princípio voltado para o Deus.',
        'equivalencia-demo': 'Desde o início, a Palavra estava junto a Deus.',
      },
    },
    alignedTokens: [
      {
        id: 'tok-jn1-1',
        position: 1,
        originalForm: 'Ἐν ἀρχῇ',
        transliteration: 'En archê',
        lemma: 'ἀρχή',
        strongCode: 'G0746',
        morphologyTag: 'Prep. + Subst. Dat. Fem. Sg.',
        lexicalGloss: 'em princípio / origem',
        renderingsByTranslation: {
          'almeida-dp': 'No princípio',
          'literal-orig': 'Em princípio',
          'equivalencia-demo': 'Antes que todas as coisas começassem',
        },
      },
      {
        id: 'tok-jn1-2',
        position: 2,
        originalForm: 'ἦν',
        transliteration: 'ēn',
        lemma: 'εἰμί',
        strongCode: 'G1510',
        morphologyTag: 'V-IAI-3S (Imperfeito Ativo)',
        lexicalGloss: 'era / já existia continuamente',
        renderingsByTranslation: {
          'almeida-dp': 'era',
          'literal-orig': 'já existia',
          'equivalencia-demo': 'já existia',
        },
      },
      {
        id: 'tok-jn1-3',
        position: 3,
        originalForm: 'ὁ λόγος',
        transliteration: 'ho lógos',
        lemma: 'λόγος',
        strongCode: 'G3056',
        morphologyTag: 'Art. + Subst. Nom. Masc. Sg.',
        lexicalGloss: 'a Palavra / o Verbo',
        renderingsByTranslation: {
          'almeida-dp': 'o Verbo',
          'literal-orig': 'a Palavra',
          'equivalencia-demo': 'a Palavra',
        },
      },
      {
        id: 'tok-jn1-4',
        position: 4,
        originalForm: 'πρὸς τὸν θεόν',
        transliteration: 'pròs tòn theón',
        lemma: 'θεός',
        strongCode: 'G2316',
        morphologyTag: 'Prep. + Art. + Acus. Masc. Sg.',
        lexicalGloss: 'voltado para Deus / junto a Deus',
        renderingsByTranslation: {
          'almeida-dp': 'com Deus',
          'literal-orig': 'voltada para o Deus',
          'equivalencia-demo': 'em comunhão com Deus',
        },
      },
      {
        id: 'tok-jn1-5',
        position: 5,
        originalForm: 'θεὸς ἦν ὁ λόγος',
        transliteration: 'theòs ēn ho lógos',
        lemma: 'θεός',
        strongCode: 'G2316',
        morphologyTag: 'Predicativo anartro + V-IAI + Sujeito',
        lexicalGloss: 'o Verbo era Deus (qualitativo)',
        renderingsByTranslation: {
          'almeida-dp': 'e o Verbo era Deus',
          'literal-orig': 'e Deus [em natureza] era a Palavra',
          'equivalencia-demo': 'e participava da própria natureza de Deus',
        },
      },
    ],
    vocabularyDifferences: [
      {
        id: 'diff-jn1-logos',
        originalTermOrConcept: 'ὁ λόγος (lógos)',
        strongCode: 'G3056',
        variantsByTranslation: {
          'almeida-dp': 'Verbo',
          'literal-orig': 'Palavra',
          'equivalencia-demo': 'Palavra',
        },
        linguisticReason:
          '"Verbo" segue a tradição latina da Vulgata (Verbum), enquanto "Palavra" traduz diretamente o campo semântico de λόγος no koiné e na LXX.',
      },
      {
        id: 'diff-jn1-en',
        originalTermOrConcept: 'ἦν (imperfeito de εἰμί)',
        strongCode: 'G1510',
        variantsByTranslation: {
          'almeida-dp': 'era',
          'literal-orig': 'já existia',
          'equivalencia-demo': 'já existia',
        },
        linguisticReason:
          'O aspecto contínuo do imperfeito grego destaca existência prévia sem início determinado.',
      },
      {
        id: 'diff-jn1-pros',
        originalTermOrConcept: 'πρὸς τὸν θεόν',
        strongCode: 'G4314',
        variantsByTranslation: {
          'almeida-dp': 'com Deus',
          'literal-orig': 'voltada para o Deus',
          'equivalencia-demo': 'em comunhão com Deus',
        },
        linguisticReason:
          'A preposição πρός seguida de acusativo expressa orientação relacional face a face, não mera proximidade estática.',
      },
    ],
  },
  'gen:1': {
    originalLanguage: 'hebraico',
    verses: {
      1: {
        'almeida-dp': 'No princípio criou Deus os céus e a terra.',
        'literal-orig':
          'No princípio criou Elohim os céus e a terra [ou: Quando Elohim começou a criar...].',
        'equivalencia-demo':
          'No começo de tudo, Deus formou os céus e a terra.',
      },
      2: {
        'almeida-dp':
          'E a terra era sem forma e vazia; e havia trevas sobre a face do abismo; e o Espírito de Deus se movia sobre a face das águas.',
        'literal-orig':
          'E a terra estava desolada e desabitada, e trevas sobre a face do abismo, e o Sopro/Espírito de Elohim pairava sobre a face das águas.',
        'equivalencia-demo':
          'A terra ainda era um lugar vazio e desabitado; a escuridão cobria o oceano profundo, e o Espírito de Deus pairava sobre as águas.',
      },
    },
    alignedTokens: [
      {
        id: 'tok-gn1-1',
        position: 1,
        originalForm: 'בְּרֵאשִׁית',
        transliteration: 'bǝrēʾšît',
        lemma: 'רֵאשִׁית',
        strongCode: 'H7225',
        morphologyTag: 'Prep. בְּ + Subst. Fem. Sg.',
        lexicalGloss: 'no princípio / começo',
        renderingsByTranslation: {
          'almeida-dp': 'No princípio',
          'literal-orig': 'No princípio [ou: Quando começou...]',
          'equivalencia-demo': 'No começo de tudo',
        },
      },
      {
        id: 'tok-gn1-2',
        position: 2,
        originalForm: 'בָּרָא',
        transliteration: 'bārāʾ',
        lemma: 'בָּרָא',
        strongCode: 'H1254',
        morphologyTag: 'Qal Perfeito 3ª Masc. Sg.',
        lexicalGloss: 'criou',
        renderingsByTranslation: {
          'almeida-dp': 'criou',
          'literal-orig': 'criou',
          'equivalencia-demo': 'formou',
        },
      },
      {
        id: 'tok-gn1-3',
        position: 3,
        originalForm: 'אֱלֹהִים',
        transliteration: 'ʾĕlōhîm',
        lemma: 'אֱלֹהִים',
        strongCode: 'H0430',
        morphologyTag: 'Subst. Masc. Pl. (concordância sg.)',
        lexicalGloss: 'Deus',
        renderingsByTranslation: {
          'almeida-dp': 'Deus',
          'literal-orig': 'Elohim',
          'equivalencia-demo': 'Deus',
        },
      },
      {
        id: 'tok-gn1-4',
        position: 4,
        originalForm: 'אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ',
        transliteration: 'ʾēt haššāmayim wǝʾēt hāʾāreṣ',
        lemma: 'שָׁמַיִם / אֶרֶץ',
        strongCode: 'H8064',
        morphologyTag: 'Marc. Obj. Direto + Subst. Duais/Fem.',
        lexicalGloss: 'os céus e a terra',
        renderingsByTranslation: {
          'almeida-dp': 'os céus e a terra',
          'literal-orig': 'os céus e a terra',
          'equivalencia-demo': 'os céus e a terra',
        },
      },
    ],
    vocabularyDifferences: [
      {
        id: 'diff-gn1-bereshit',
        originalTermOrConcept: 'בְּרֵאשִׁית (bǝrēʾšît)',
        strongCode: 'H7225',
        variantsByTranslation: {
          'almeida-dp': 'No princípio',
          'literal-orig': 'No princípio [ou: Quando começou...]',
          'equivalencia-demo': 'No começo de tudo',
        },
        linguisticReason:
          'Sem artigo definido no TM, debate-se se בְּרֵאשִׁית atua como estado absoluto (oração independente) ou estado construto temporal ligado a v. 2–3.',
      },
      {
        id: 'diff-gn1-bara',
        originalTermOrConcept: 'בָּרָא (bārāʾ)',
        strongCode: 'H1254',
        variantsByTranslation: {
          'almeida-dp': 'criou',
          'literal-orig': 'criou',
          'equivalencia-demo': 'formou',
        },
        linguisticReason:
          'No tronco Qal, בָּרָא tem exclusivamente Deus como sujeito no Antigo Testamento; "formou" prioriza compreensão imediata na equivalência funcional.',
      },
    ],
  },
  'psa:23': {
    originalLanguage: 'hebraico',
    verses: {
      1: {
        'almeida-dp': 'O SENHOR é o meu pastor, nada me faltará.',
        'literal-orig': 'YHWH é meu pastor; não carecerei [de nada].',
        'equivalencia-demo':
          'O Eterno cuida de mim como um pastor; por isso nunca me faltará o necessário.',
      },
      2: {
        'almeida-dp':
          'Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.',
        'literal-orig':
          'Em pastagens de erva tenra me faz repousar; junto a águas de descanso me conduz.',
        'equivalencia-demo':
          'Ele me faz descansar em pastos verdejantes e me leva para junto de águas calmas.',
      },
    },
    alignedTokens: [
      {
        id: 'tok-ps23-1',
        position: 1,
        originalForm: 'יְהוָה',
        transliteration: 'YHWH',
        lemma: 'יְהוָה',
        strongCode: 'H3068',
        morphologyTag: 'Nome Próprio Divino',
        lexicalGloss: 'SENHOR (Tetragrama)',
        renderingsByTranslation: {
          'almeida-dp': 'O SENHOR',
          'literal-orig': 'YHWH',
          'equivalencia-demo': 'O Eterno',
        },
      },
      {
        id: 'tok-ps23-2',
        position: 2,
        originalForm: 'רֹעִי',
        transliteration: 'rōʿî',
        lemma: 'רָעָה',
        strongCode: 'H7462',
        morphologyTag: 'Part. Ativo Qal + Suf. 1ª Sg.',
        lexicalGloss: 'aquele que me apascenta / meu pastor',
        renderingsByTranslation: {
          'almeida-dp': 'é o meu pastor',
          'literal-orig': 'é meu pastor',
          'equivalencia-demo': 'cuida de mim como um pastor',
        },
      },
      {
        id: 'tok-ps23-3',
        position: 3,
        originalForm: 'לֹא אֶחְסָר',
        transliteration: 'lōʾ ʾeḥsār',
        lemma: 'חָסֵר',
        strongCode: 'H2637',
        morphologyTag: 'Neg. + Qal Imperfeito 1ª Sg.',
        lexicalGloss: 'não terei falta / não carecerei',
        renderingsByTranslation: {
          'almeida-dp': 'nada me faltará',
          'literal-orig': 'não carecerei [de nada]',
          'equivalencia-demo': 'nunca me faltará o necessário',
        },
      },
    ],
    vocabularyDifferences: [
      {
        id: 'diff-ps23-yhwh',
        originalTermOrConcept: 'יְהוָה (Tetragrama)',
        strongCode: 'H3068',
        variantsByTranslation: {
          'almeida-dp': 'O SENHOR',
          'literal-orig': 'YHWH',
          'equivalencia-demo': 'O Eterno',
        },
        linguisticReason:
          'Traduções clássicas usam "SENHOR" em versalete seguindo a prática da LXX (Κύριος), ao passo que versões literais transliteram o Tetragrama.',
      },
      {
        id: 'diff-ps23-roi',
        originalTermOrConcept: 'רֹעִי (particípio de רָעָה)',
        strongCode: 'H7462',
        variantsByTranslation: {
          'almeida-dp': 'meu pastor',
          'literal-orig': 'meu pastor',
          'equivalencia-demo': 'cuida de mim como um pastor',
        },
        linguisticReason:
          'O particípio sustenta a ação contínua de pastorear, explícita na paráfrase funcional ("cuida de mim como um pastor").',
      },
    ],
  },
  'rom:5': {
    originalLanguage: 'grego',
    verses: {
      1: {
        'almeida-dp':
          'Tendo sido, pois, justificados pela fé, temos paz com Deus, por nosso Senhor Jesus Cristo;',
        'literal-orig':
          'Tendo sido justificados, pois, a partir da fé, paz temos junto a Deus por meio do Senhor nosso Jesus Cristo;',
        'equivalencia-demo':
          'Portanto, uma vez que fomos declarados justos diante de Deus pela fé, vivemos em paz com ele por meio do nosso Senhor Jesus Cristo.',
      },
      2: {
        'almeida-dp':
          'Pelo qual também temos entrada pela fé a esta graça, na qual estamos firmes, e nos gloriamos na esperança da glória de Deus.',
        'literal-orig':
          'por meio de quem também o acesso obtivemos [pela fé] para esta graça na qual estamos de pé, e nos gloriamos na esperança da glória de Deus.',
        'equivalencia-demo':
          'Por meio dele também recebemos livre acesso a essa graça na qual permanecemos firmes, e nos alegramos na esperança de participar da glória de Deus.',
      },
    },
    alignedTokens: [
      {
        id: 'tok-rm5-1',
        position: 1,
        originalForm: 'Δικαιωθέντες',
        transliteration: 'Dikaiōthéntes',
        lemma: 'δικαιόω',
        strongCode: 'G1344',
        morphologyTag: 'V-APP-NPM (Aoristo Part. Passivo)',
        lexicalGloss: 'tendo sido justificados / declarados justos',
        renderingsByTranslation: {
          'almeida-dp': 'Tendo sido justificados',
          'literal-orig': 'Tendo sido justificados',
          'equivalencia-demo': 'uma vez que fomos declarados justos',
        },
      },
      {
        id: 'tok-rm5-2',
        position: 2,
        originalForm: 'ἐκ πίστεως',
        transliteration: 'ek písteōs',
        lemma: 'πίστις',
        strongCode: 'G4102',
        morphologyTag: 'Prep. + Gen. Fem. Sg.',
        lexicalGloss: 'a partir da fé / mediante a fé',
        renderingsByTranslation: {
          'almeida-dp': 'pela fé',
          'literal-orig': 'a partir da fé',
          'equivalencia-demo': 'pela fé',
        },
      },
      {
        id: 'tok-rm5-3',
        position: 3,
        originalForm: 'εἰρήνην ἔχομεν',
        transliteration: 'eirḗnēn échomen',
        lemma: 'εἰρήνη / ἔχω',
        strongCode: 'G1515',
        morphologyTag: 'Acus. Fem. + V-PAI-1P (var. ἔχωμεν)',
        lexicalGloss: 'temos paz (var.: desfrutemos paz)',
        renderingsByTranslation: {
          'almeida-dp': 'temos paz',
          'literal-orig': 'paz temos',
          'equivalencia-demo': 'vivemos em paz',
        },
      },
    ],
    vocabularyDifferences: [
      {
        id: 'diff-rm5-dikaiothentes',
        originalTermOrConcept: 'Δικαιωθέντες (δικαιόω)',
        strongCode: 'G1344',
        variantsByTranslation: {
          'almeida-dp': 'Tendo sido justificados',
          'literal-orig': 'Tendo sido justificados',
          'equivalencia-demo': 'fomos declarados justos',
        },
        linguisticReason:
          'O aoristo particípio passivo aponta ação antecedente concluída; "declarados justos" explicita o sentido forense do verbo.',
      },
      {
        id: 'diff-rm5-echomen',
        originalTermOrConcept: 'ἔχομεν vs. variante ἔχωμεν',
        strongCode: 'G2192',
        variantsByTranslation: {
          'almeida-dp': 'temos paz',
          'literal-orig': 'paz temos',
          'equivalencia-demo': 'vivemos em paz',
        },
        linguisticReason:
          'Manuscritos antigos variam entre o indicativo ἔχομεν ("temos") e o subjuntivo ἔχωμεν ("tenhamos / desfrutemos"), mantendo o foco lexical na reconciliação objetiva.',
      },
    ],
  },
};

function buildSegmentsForVerse(
  book: ComparatorBookOption,
  chapter: number,
  verseNumber: number,
  selectedEditions: TranslationEditionInfo[],
): TranslationVerseSegment[] {
  const demo = DEMO_PASSAGES[`${book.id}:${chapter}`];
  const verseTexts = demo?.verses[verseNumber];

  return selectedEditions.map((edition) => {
    if (!edition.hasLocalDemoText) {
      return {
        translationId: edition.id,
        translationCode: edition.code,
        translationName: edition.name,
        licenseLabel: edition.licenseLabel,
        text: null,
        unavailableReason:
          'Edição protegida por direitos autorais. Conecte uma base licenciada autorizada no Supabase para exibir este texto.',
        isDemonstrative: false,
      };
    }

    const demoText = verseTexts?.[edition.id] ?? null;
    if (!demoText) {
      return {
        translationId: edition.id,
        translationCode: edition.code,
        translationName: edition.name,
        licenseLabel: edition.licenseLabel,
        text: null,
        unavailableReason: `Sem texto demonstrativo cadastrado para ${book.name} ${chapter}:${verseNumber}. Experimente João 1:1, Gênesis 1:1, Salmos 23:1 ou Romanos 5:1, ou conecte o Supabase.`,
        isDemonstrative: false,
      };
    }

    return {
      translationId: edition.id,
      translationCode: edition.code,
      translationName: edition.name,
      licenseLabel: edition.licenseLabel,
      text: demoText,
      isDemonstrative: true,
    };
  });
}

function filterRecordByTranslations(
  record: Record<string, string>,
  translationIds: string[],
): Record<string, string> {
  const out: Record<string, string> = {};
  translationIds.forEach((id) => {
    if (record[id] !== undefined) {
      out[id] = record[id];
    }
  });
  return out;
}

export function createTranslationComparatorProvider(): TranslationComparatorProvider {
  const cache = new TranslationComparatorCache(60, 5 * 60 * 1000);

  return {
    getAvailableTranslations() {
      return TRANSLATION_EDITIONS;
    },

    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async fetchComparisonSlice(
      book: ComparatorBookOption,
      query: TranslationComparisonQuery,
    ): Promise<TranslationComparisonSlice> {
      const cached = cache.get(query);
      if (cached) {
        return cached;
      }

      const config = readSupabaseConfig();
      const selectedTranslations = TRANSLATION_EDITIONS.filter((t) =>
        query.translationIds.includes(t.id),
      );
      const originalLanguage = book.testament === 'AT' ? 'hebraico' : 'grego';
      const reference = `${book.name} ${query.chapter}:${query.verse}`;

      if (config) {
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_translation_compare`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_book_id: book.id,
                p_chapter: query.chapter,
                p_verse: query.verse,
                p_translation_ids: query.translationIds,
                p_include_context: query.includeContext,
              }),
            },
          );

          if (res.ok) {
            const payload =
              (await res.json()) as Partial<TranslationComparisonSlice> | null;
            if (payload && Array.isArray(payload.mainSegments)) {
              const slice: TranslationComparisonSlice = {
                bookId: book.id,
                bookName: book.name,
                chapter: query.chapter,
                verse: query.verse,
                reference,
                originalLanguage,
                selectedTranslations,
                mainSegments: payload.mainSegments,
                previousVerse: payload.previousVerse ?? null,
                nextVerse: payload.nextVerse ?? null,
                alignedTokens: payload.alignedTokens ?? [],
                vocabularyDifferences: payload.vocabularyDifferences ?? [],
                fromCache: false,
                supabaseConnected: true,
                notice: 'Trecho carregado sob demanda a partir do Supabase.',
              };
              cache.set(query, slice);
              return slice;
            }
          }
        } catch {
          // Prossegue para amostra demonstrativa ou aviso honesto sem inventar texto
        }
      }

      const demo = DEMO_PASSAGES[`${book.id}:${query.chapter}`];
      const hasVerseDemo = Boolean(demo?.verses[query.verse]);

      const mainSegments = buildSegmentsForVerse(
        book,
        query.chapter,
        query.verse,
        selectedTranslations,
      );

      let previousVerse: ContextVerseEntry | null = null;
      let nextVerse: ContextVerseEntry | null = null;

      if (query.includeContext) {
        if (query.verse > 1) {
          previousVerse = {
            verseNumber: query.verse - 1,
            reference: `${book.name} ${query.chapter}:${query.verse - 1}`,
            segments: buildSegmentsForVerse(
              book,
              query.chapter,
              query.verse - 1,
              selectedTranslations,
            ),
          };
        }
        nextVerse = {
          verseNumber: query.verse + 1,
          reference: `${book.name} ${query.chapter}:${query.verse + 1}`,
          segments: buildSegmentsForVerse(
            book,
            query.chapter,
            query.verse + 1,
            selectedTranslations,
          ),
        };
      }

      const alignedTokens =
        hasVerseDemo && demo
          ? demo.alignedTokens.map((tok) => ({
              ...tok,
              renderingsByTranslation: filterRecordByTranslations(
                tok.renderingsByTranslation,
                query.translationIds,
              ),
            }))
          : [];

      const vocabularyDifferences =
        hasVerseDemo && demo
          ? demo.vocabularyDifferences.map((diff) => ({
              ...diff,
              variantsByTranslation: filterRecordByTranslations(
                diff.variantsByTranslation,
                query.translationIds,
              ),
            }))
          : [];

      const slice: TranslationComparisonSlice = {
        bookId: book.id,
        bookName: book.name,
        chapter: query.chapter,
        verse: query.verse,
        reference,
        originalLanguage,
        selectedTranslations,
        mainSegments,
        previousVerse,
        nextVerse,
        alignedTokens,
        vocabularyDifferences,
        fromCache: false,
        supabaseConnected: Boolean(config),
        notice: hasVerseDemo
          ? 'Trecho demonstrativo carregado sob demanda com traduções em domínio público/abertas e respeito às edições protegidas.'
          : 'Sem base conectada no Supabase para este versículo; nenhuma tradução ou diferença foi inventada. Experimente João 1:1, Gênesis 1:1, Salmos 23:1 ou Romanos 5:1.',
      };

      cache.set(query, slice);
      return slice;
    },
  };
}
