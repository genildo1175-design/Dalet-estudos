import {
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import { getBookIdLookupCandidates } from '../services/studyContextBridge';
import type {
  ExegesisBookOption,
  ExegesisDataProvider,
  ExegesisGeminiAssistResult,
  ExegesisPassageDossier,
  ExegesisResearcherNotes,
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

const SPECIMEN_DOSSIERS: Record<
  string,
  Omit<ExegesisPassageDossier, 'supabaseConnected'>
> = {
  'gen:1:1': {
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    reference: 'Gênesis 1:1',
    language: 'hebraico',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] No princípio criou Deus os céus e a terra.  |  בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ',
    textNotice:
      'Amostra demonstrativa acadêmica exibida até a conexão com traduções e aparato crítico no Supabase.',
    literaryGenre: 'Narrativa Cosmológica / Prólogo Histórico-Teológico (Pentateuco)',
    genreGuidelines:
      'Observar paralelismos estruturais (dias 1–3 de formação e dias 4–6 de preenchimento), linguagem fenomenológica e contraste polêmico com cosmogonias do Antigo Oriente Próximo.',
    literaryContext:
      'Frase de abertura do livro de Gênesis e de todo o Pentateuco, funcionando como título ou ato inaugural da perícope de Gn 1:1–2:3 (estrutura marcada pela fórmula tôlĕdôt que inicia em 2:4).',
    historicalContext:
      'Tradicionalmente associado ao ministério mosaico e à instrução da comunidade de Israel no contexto pós-êxodo, apresentando o Deus da aliança como Criador soberano do cosmos.',
    culturalContext:
      'Dialoga implicitamente com narrativas mesopotâmicas (como Enuma Elish) e egípcias ao rejeitar teogonias e combates primordiais entre divindades: aqui a criação ocorre sem conflito mítico.',
    textualObservations:
      'Texto Massorético (Leningradensis / BHS) bem atestado; a principal discussão gramatical recai sobre ler בְּרֵאשִׁית como estado absoluto ("No princípio criou Deus...") ou construto temporal ("Quando Deus começou a criar...").',
    syntacticOverview:
      'Ordem hebraica marcada: Adjunto Temporal (בְּרֵאשִׁית) → Verbo Qal Perfeito (בָּרָא) → Sujeito (אֱלֹהִים) → Objeto Direto Composto (אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ).',
    originalWords: [
      {
        id: 'ex-gn1-1',
        surfaceForm: 'בְּרֵאשִׁית',
        transliteration: 'bǝrēʾšît',
        lemma: 'רֵאשִׁית',
        strongCode: 'H7225',
        partOfSpeech: 'Preposição + Substantivo fem.',
        morphologySummary: 'Prep. בְּ + Subst. fem. sing. (HR/Ncfsa)',
        gloss: 'no princípio / começo',
      },
      {
        id: 'ex-gn1-2',
        surfaceForm: 'בָּרָא',
        transliteration: 'bārāʾ',
        lemma: 'בָּרָא',
        strongCode: 'H1254',
        partOfSpeech: 'Verbo',
        morphologySummary: 'Qal Perfeito 3ª masc. sing. (Vqp3ms)',
        gloss: 'criou',
      },
      {
        id: 'ex-gn1-3',
        surfaceForm: 'אֱלֹהִים',
        transliteration: 'ʾĕlōhîm',
        lemma: 'אֱלֹהִים',
        strongCode: 'H0430',
        partOfSpeech: 'Substantivo masc.',
        morphologySummary: 'Masc. pl. com concordância verbal singular (Ncmpa)',
        gloss: 'Deus',
      },
    ],
    translationComparisons: [
      {
        id: 'tr-gn1-1',
        approachLabel: 'Leitura independente (estado absoluto)',
        rendering: '"No princípio criou Deus os céus e a terra."',
        note: 'Apoiado pela Septuaginta (Ἐν ἀρχῇ ἐποίησεν) e pela Vulgata (In principio creavit).',
      },
      {
        id: 'tr-gn1-2',
        approachLabel: 'Leitura subordinada (estado construto)',
        rendering: '"Quando Deus começou a criar os céus e a terra..."',
        note: 'Discutida por comentaristas medievais (Rashi) e parte da filologia moderna comparando Gn 1:1–3 com Gn 2:4b.',
      },
    ],
    crossReferences: [
      {
        id: 'cr-gn1-1',
        bookId: 'jhn',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        relationType: 'Eco intertextual direto',
        note: 'Retoma a fórmula inicial da LXX (Ἐν ἀρχῇ) para situar o Verbo antes da criação.',
      },
      {
        id: 'cr-gn1-2',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 33,
        verse: 6,
        relationType: 'Desenvolvimento poético',
        note: 'Interpreta a criação dos céus pela palavra (דָּבָר) e sopro (רוּחַ).',
      },
      {
        id: 'cr-gn1-3',
        bookId: 'isa',
        bookName: 'Isaías',
        chapter: 45,
        verse: 18,
        relationType: 'Teologia profética da criação',
        note: 'Emprega בָּרָא enfatizando o propósito habitável da terra formada por YHWH.',
      },
    ],
    bibliographicSources: [
      {
        id: 'bib-gn-1',
        citation: 'Brown, F.; Driver, S. R.; Briggs, C. A. A Hebrew and English Lexicon of the Old Testament (Domínio Público).',
        category: 'Léxico de referência',
      },
      {
        id: 'bib-gn-2',
        citation: 'Open Scriptures Hebrew Bible (OSHB / WLC Morphological Database — CC BY 4.0).',
        category: 'Base morfológica aberta',
      },
      {
        id: 'bib-gn-3',
        citation: 'Westermann, C. / Wenham, G. J. — Comentários históricos e literários sobre Gênesis 1–11 (referência bibliográfica).',
        category: 'Bibliografia exegética',
      },
    ],
  },
  'jhn:1:1': {
    bookId: 'jhn',
    bookName: 'João',
    chapter: 1,
    verse: 1,
    reference: 'João 1:1',
    language: 'grego',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.  |  Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.',
    textNotice:
      'Amostra demonstrativa acadêmica exibida até a conexão com traduções e aparato crítico no Supabase.',
    literaryGenre: 'Prólogo Teológico-Poético / Evangelho (Jo 1:1–18)',
    genreGuidelines:
      'Analisar o paralelismo em escada (anadiplose: λόγος ... λόγος, θεόν ... θεὸς), a progressão do Prólogo até v. 14 e a dupla herança judaico-helenística do termo λόγος.',
    literaryContext:
      'Abertura do Prólogo do Quarto Evangelho (Jo 1:1–18), antecipando temas centrais da narrativa: vida, luz, testemunho, encarnação e revelação do Pai.',
    historicalContext:
      'Composto no final do século I d.C. em ambiente judaico-cristão da diáspora (comumente associado à Ásia Menor / Éfeso), dialogando tanto com as Escrituras de Israel (LXX) quanto com leitores helenísticos.',
    culturalContext:
      'O vocábulo λόγος ecoava para leitores gregos princípios de racionalidade cósmica, enquanto para leitores das sinagogas evocava a Palavra criadora (דְּבַר־יְהוָה / Memra) e a Sabedoria personificada (Pv 8).',
    textualObservations:
      'Texto altamente estável nos principais testemunhos alexandrinos (P66, P75, Sinaiticus א, Vaticanus B), sem variantes que alterem a estrutura das três cláusulas.',
    syntacticOverview:
      'Três orações coordenadas com ἦν (imperfeito de εἰμί); na terceira cláusula (θεὸς ἦν ὁ λόγος), o artigo define ὁ λόγος como sujeito e θεὸς pré-verbal anartro atua como predicativo qualitativo.',
    originalWords: [
      {
        id: 'ex-jn1-1',
        surfaceForm: 'ἀρχῇ',
        transliteration: 'archê',
        lemma: 'ἀρχή',
        strongCode: 'G0746',
        partOfSpeech: 'Substantivo fem.',
        morphologySummary: 'Dativo fem. sing. (N-DSF)',
        gloss: 'princípio / origem',
      },
      {
        id: 'ex-jn1-2',
        surfaceForm: 'ἦν',
        transliteration: 'ēn',
        lemma: 'εἰμί',
        strongCode: 'G1510',
        partOfSpeech: 'Verbo',
        morphologySummary: 'Imperfeito Indic. Ativo 3ª sing. (V-IAI-3S)',
        gloss: 'era / já existia',
      },
      {
        id: 'ex-jn1-3',
        surfaceForm: 'λόγος',
        transliteration: 'lógos',
        lemma: 'λόγος',
        strongCode: 'G3056',
        partOfSpeech: 'Substantivo masc.',
        morphologySummary: 'Nominativo masc. sing. (N-NSM)',
        gloss: 'Verbo / Palavra',
      },
      {
        id: 'ex-jn1-4',
        surfaceForm: 'θεός',
        transliteration: 'theós',
        lemma: 'θεός',
        strongCode: 'G2316',
        partOfSpeech: 'Substantivo masc.',
        morphologySummary: 'Nominativo masc. sing. anartro (N-NSM)',
        gloss: 'Deus',
      },
    ],
    translationComparisons: [
      {
        id: 'tr-jn1-1',
        approachLabel: 'Tradução clássica portuguesa',
        rendering: '"No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus."',
        note: 'Mantém "Verbo" (herança da Vulgata: Verbum) e inverte a 3ª cláusula para preservar a função de sujeito de ὁ λόγος.',
      },
      {
        id: 'tr-jn1-2',
        approachLabel: 'Nuance aspectual / semântica literal',
        rendering: '"No princípio já existia a Palavra, e a Palavra estava voltada para Deus..."',
        note: 'Destaca o valor contínuo do imperfeito ἦν e o matiz relacional da preposição πρός + acusativo ("junto a / em relação com").',
      },
    ],
    crossReferences: [
      {
        id: 'cr-jn1-1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        relationType: 'Paralelo de abertura (LXX)',
        note: 'A expressão Ἐν ἀρχῇ retoma deliberadamente Gênesis 1:1 na Septuaginta.',
      },
      {
        id: 'cr-jn1-2',
        bookId: 'pro',
        bookName: 'Provérbios',
        chapter: 8,
        verse: 22,
        relationType: 'Pano de fundo sapiencial',
        note: 'Comparação com a Sabedoria presente junto a Deus antes das obras da criação.',
      },
      {
        id: 'cr-jn1-3',
        bookId: '1jn',
        bookName: '1 João',
        chapter: 1,
        verse: 1,
        relationType: 'Paralelo do mesmo corpus',
        note: 'Uso de ἀπ᾽ ἀρχῆς e ὁ λόγος τῆς ζωῆς ("o Verbo da vida").',
      },
    ],
    bibliographicSources: [
      {
        id: 'bib-jn-1',
        citation: 'Thayer, J. H. Greek-English Lexicon of the New Testament (Domínio Público).',
        category: 'Léxico de referência',
      },
      {
        id: 'bib-jn-2',
        citation: 'Abbott-Smith, G. A Manual Greek Lexicon of the New Testament (1922, Domínio Público).',
        category: 'Léxico koiné / LXX',
      },
      {
        id: 'bib-jn-3',
        citation: 'MorphGNT / SBLGNT Morphological Database & Wallace, D. B. Greek Grammar Beyond the Basics (referência).',
        category: 'Gramática e sintaxe',
      },
    ],
  },
  'eph:2:8': {
    bookId: 'eph',
    bookName: 'Efésios',
    chapter: 2,
    verse: 8,
    reference: 'Efésios 2:8',
    language: 'grego',
    isDemonstrativeSpecimen: true,
    passageText:
      '[Demonstração estrutural] Porque pela graça sois salvos, por meio da fé; e isto não vem de vós, é dom de Deus.  |  τῇ γὰρ χάριτί ἐστε σεσωσμένοι διὰ πίστεως· καὶ τοῦτο οὐκ ἐξ ὑμῶν, θεοῦ τὸ δῶρον·',
    textNotice:
      'Amostra demonstrativa acadêmica exibida até a conexão com traduções e aparato crítico no Supabase.',
    literaryGenre: 'Epístola Circular / Exortação Doutrinária (Epístolas Paulinas)',
    genreGuidelines:
      'Atentar para períodos longos com encadeamento causal (γάρ), particípios perfeitos perifrásticos e o contraste entre a antiga condição (Ef 2:1–3) e a nova realidade em Cristo (2:4–10).',
    literaryContext:
      'Centro argumentativo da primeira grande seção de Efésios (1:3–2:10), explicitando o fundamento da salvação e da unidade entre judeus e gentios.',
    historicalContext:
      'Circulação entre comunidades cristãs da Ásia Menor na segunda metade do século I d.C., lidando com a identidade dos crentes gentios diante do povo de Israel.',
    culturalContext:
      'No sistema greco-romano de patronato e reciprocidade ("benefício" = χάρις), presentes exigiam retribuição social equivalente; Paulo subverte essa expectativa ao destacar que a dádiva não procede de mérito humano.',
    textualObservations:
      'Algumas testemunhas manuscritas acrescentam o artigo τῆς antes de πίστεως; a discussão exegética mais célebre recai sobre o antecedente do pronome neutro τοῦτο ("e isto").',
    syntacticOverview:
      'Construção perifrástica perfeita ἐστε σεσωσμένοι ("sois salvos" — estado presente resultante de ação passada), dativo instrumental (τῇ χάριτι) e genitivo de meio (διὰ πίστεως).',
    originalWords: [
      {
        id: 'ex-ef2-1',
        surfaceForm: 'χάριτι',
        transliteration: 'cháriti',
        lemma: 'χάρις',
        strongCode: 'G5485',
        partOfSpeech: 'Substantivo fem.',
        morphologySummary: 'Dativo fem. sing. (N-DSF)',
        gloss: 'pela graça',
      },
      {
        id: 'ex-ef2-2',
        surfaceForm: 'σεσωσμένοι',
        transliteration: 'sesōsménoi',
        lemma: 'σῴζω',
        strongCode: 'G4982',
        partOfSpeech: 'Verbo (Particípio)',
        morphologySummary: 'Perfeito Particípio Passivo Nom. masc. pl. (V-RPP-NPM)',
        gloss: 'salvos (em estado permanente)',
      },
      {
        id: 'ex-ef2-3',
        surfaceForm: 'πίστεως',
        transliteration: 'písteōs',
        lemma: 'πίστις',
        strongCode: 'G4102',
        partOfSpeech: 'Substantivo fem.',
        morphologySummary: 'Genitivo fem. sing. (N-GSF)',
        gloss: 'por meio da fé',
      },
    ],
    translationComparisons: [
      {
        id: 'tr-ef2-1',
        approachLabel: 'Ênfase no tempo perfeito perifrástico',
        rendering: '"Pois pela graça tendes sido salvos (e permaneceis salvos)..."',
        note: 'Captura a força do particípio perfeito passivo σεσωσμένοι ligado ao presente ἐστε.',
      },
      {
        id: 'tr-ef2-2',
        approachLabel: 'Discussão sobre o pronome neutro τοῦτο',
        rendering: '"...e isso [o processo integral de ser salvo pela graça mediante a fé] não vem de vós"',
        note: 'Como χάρις e πίστις são femininos e τοῦτο é neutro, gramáticos apontam que τοῦτο retoma toda a oração anterior.',
      },
    ],
    crossReferences: [
      {
        id: 'cr-ef2-1',
        bookId: 'rom',
        bookName: 'Romanos',
        chapter: 3,
        verse: 24,
        relationType: 'Paralelo paulino',
        note: 'Justificação gratuita pela graça (δωρεὰν τῇ αὐτοῦ χάριτι).',
      },
      {
        id: 'cr-ef2-2',
        bookId: 'tit',
        bookName: 'Tito',
        chapter: 3,
        verse: 5,
        relationType: 'Contraste obras vs. misericórdia',
        note: 'Mesma estrutura argumentativa ("não por obras... mas segundo sua misericórdia").',
      },
    ],
    bibliographicSources: [
      {
        id: 'bib-ef-1',
        citation: 'Thayer, J. H. Greek-English Lexicon & MorphGNT/SBLGNT (Domínio Público / CC).',
        category: 'Léxico e morfologia',
      },
      {
        id: 'bib-ef-2',
        citation: 'Hoehner, H. W. / Lincoln, A. T. — Comentários exegéticos sobre Efésios (referência bibliográfica).',
        category: 'Comentário acadêmico',
      },
    ],
  },
};

function buildStructuralTemplateDossier(
  book: ExegesisBookOption,
  chapter: number,
  verse: number,
  supabaseConnected: boolean,
): ExegesisPassageDossier {
  const language = book.testament === 'AT' ? 'hebraico' : 'grego';
  const reference = `${book.name} ${chapter}:${verse}`;
  return {
    bookId: book.id,
    bookName: book.name,
    chapter,
    verse,
    reference,
    language,
    isDemonstrativeSpecimen: false,
    supabaseConnected,
    passageText: `Referência selecionada: ${reference} (${book.testament} · ${language === 'hebraico' ? 'Hebraico Bíblico' : 'Grego Koiné'}).`,
    textNotice: supabaseConnected
      ? 'Nenhum dossiê exegético pré-carregado foi retornado para este versículo no Supabase. Utilize os campos de pesquisa abaixo para registrar sua investigação.'
      : 'Sem conexão com a base bíblica/exegética no Supabase, o Laboratório não inventa texto bíblico nem dados históricos para esta passagem. Selecione Gênesis 1:1, João 1:1 ou Efésios 2:8 para ver dossiês demonstrativos completos, ou redija sua pesquisa estruturada nos 7 passos abaixo.',
    literaryGenre: `A identificar pelo pesquisador conforme o livro de ${book.name} (${book.testament})`,
    genreGuidelines:
      'Verifique se a perícope pertence a narrativa, poesia, profecia, literatura sapiencial, evangelho, epístola ou apocalíptica antes de concluir a interpretação.',
    literaryContext:
      'Delimite a perícope imediata (versículos anteriores e posteriores), conectivos de transição e posição no argumento do capítulo.',
    historicalContext:
      'Registre autoria, datação provável e situação histórica dos destinatários com base em fontes historiográficas verificadas.',
    culturalContext:
      'Documente costumes, instituições sociais, geografia ou práticas religiosas relevantes ao texto.',
    textualObservations:
      'Anote eventuais variantes textuais ou divisões massoréticas/parágrafos quando disponíveis em aparato crítico.',
    syntacticOverview:
      'Utilize os módulos independentes de Morfologia e Análise Sintática para investigar a estrutura da cláusula.',
    originalWords: [],
    translationComparisons: [],
    crossReferences: [],
    bibliographicSources: [
      {
        id: `bib-tpl-${book.id}`,
        citation: `Espaço reservado para bibliografia exegética sobre ${book.name} ${chapter}:${verse}.`,
        category: 'Registro do pesquisador',
      },
    ],
  };
}

export function createExegesisProvider(): ExegesisDataProvider {
  return {
    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async loadPassageDossier(
      book: ExegesisBookOption,
      chapter: number,
      verse: number,
      translationId?: BibleTranslationId,
    ): Promise<ExegesisPassageDossier> {
      const config = readSupabaseConfig();
      const candidates = getBookIdLookupCandidates(book.id);

      let officialVerseText: string | null = null;
      const activeTranslation: BibleTranslationId = translationId ?? 'ARC';
      try {
        const fetched = await getBiblicalTextService().getVerse(
          book.id,
          chapter,
          verse,
          activeTranslation,
        );
        if (fetched?.text) {
          officialVerseText = fetched.text;
        }
      } catch {
        // Prossegue sem bloquear o dossiê exegético
      }

      if (config) {
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_exegesis_dossier`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_book_id: book.id,
                p_chapter: chapter,
                p_verse: verse,
              }),
            },
          );
          if (res.ok) {
            const data = (await res.json()) as ExegesisPassageDossier | null;
            if (data && data.reference) {
              return { ...data, supabaseConnected: true };
            }
          }
        } catch {
          // Segue para amostra documentada ou modelo estrutural
        }
      }

      const specimen = candidates
        .map((cand) => SPECIMEN_DOSSIERS[`${cand}:${chapter}:${verse}`])
        .find((entry): entry is Omit<ExegesisPassageDossier, 'supabaseConnected'> =>
          Boolean(entry),
        );

      if (specimen) {
        return {
          ...specimen,
          bookId: book.id,
          bookName: book.name,
          reference: `${book.name} ${chapter}:${verse}`,
          passageText: officialVerseText
            ? `[${activeTranslation}] ${officialVerseText}`
            : specimen.passageText,
          textNotice: officialVerseText
            ? `Texto bíblico oficial (${activeTranslation}) carregado do Supabase; aparato e análise estrutural em caráter demonstrativo.`
            : specimen.textNotice,
          supabaseConnected: Boolean(config),
        };
      }

      const template = buildStructuralTemplateDossier(
        book,
        chapter,
        verse,
        Boolean(config),
      );

      if (officialVerseText) {
        return {
          ...template,
          passageText: `[${activeTranslation}] ${officialVerseText}`,
          textNotice: `Texto bíblico oficial (${activeTranslation}) carregado do Supabase para ${book.name} ${chapter}:${verse}. Utilize os 7 passos abaixo para registrar sua análise exegética.`,
        };
      }

      return template;
    },

    async requestGeminiAssist({
      dossier,
      notes,
      focus,
    }): Promise<ExegesisGeminiAssistResult> {
      const documentedParts = [
        `Gênero: ${dossier.literaryGenre}`,
        `Contexto literário: ${dossier.literaryContext}`,
        `Contexto histórico: ${dossier.historicalContext}`,
        `Contexto cultural: ${dossier.culturalContext}`,
        dossier.originalWords.length > 0
          ? `Palavras originais listadas: ${dossier.originalWords
              .map(
                (w) =>
                  `${w.surfaceForm} (${w.transliteration}, ${w.strongCode}, ${w.morphologySummary})`,
              )
              .join('; ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const researcherParts = [
        notes.observacao ? `Observação: ${notes.observacao}` : '',
        notes.contexto ? `Contexto: ${notes.contexto}` : '',
        notes.investigacaoLinguistica
          ? `Investigação linguística: ${notes.investigacaoLinguistica}`
          : '',
        notes.interpretacao ? `Interpretação: ${notes.interpretacao}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await fetch('/api/exegesis/gemini-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: dossier.reference,
          bookName: dossier.bookName,
          chapter: dossier.chapter,
          verse: dossier.verse,
          literaryGenre: dossier.literaryGenre,
          documentedContextSummary: documentedParts,
          researcherNotesSummary: researcherParts,
          researcherFocus: focus.trim(),
        }),
      });

      const data = (await res.json()) as
        | ExegesisGeminiAssistResult
        | { error?: string };

      if (!res.ok) {
        const message =
          'error' in data && data.error
            ? data.error
            : `Erro HTTP ${res.status} ao consultar assistência Gemini.`;
        throw new Error(message);
      }

      return data as ExegesisGeminiAssistResult;
    },
  };
}
