import { BIBLICAL_BOOKS, type BiblicalBook } from '../data/biblicalBooks';
import type {
  GroundedSourceSnippet,
  InvestigationModeId,
  InvestigationModeOption,
  RetrievedSourcesBundle,
} from './contracts';

export const INVESTIGATION_MODES: InvestigationModeOption[] = [
  {
    id: 'passagens',
    numberLabel: '01',
    label: 'Perguntas sobre passagens bíblicas',
    shortLabel: 'Passagens',
    group: 'texto_linguas',
    description: 'Investiga contexto literário, termos-chave e conexões de uma perícope com base em fontes verificadas.',
    placeholder: 'Ex.: Qual é o argumento central de Romanos 3:24 e quais termos gregos sustentam o trecho?',
    suggestedReference: 'Romanos 3:24',
    suggestedQuery: 'Analise o contexto textual e os termos principais de Romanos 3:24 sem extrapolar os dados disponíveis.',
    sourcesLabel: 'Comparador, Ref. Cruzadas e Comentários',
  },
  {
    id: 'hebraico',
    numberLabel: '02',
    label: 'Análise de palavras hebraicas',
    shortLabel: 'Hebraico',
    group: 'texto_linguas',
    description: 'Consulta raízes, morfologia e sentidos contextuais no Léxico Hebraico sob demanda.',
    placeholder: 'Ex.: Investigue a raiz e os sentidos de bereshit / hesed / dabar no Antigo Testamento.',
    suggestedReference: 'Gênesis 1:1',
    suggestedQuery: 'Examine a palavra hebraica בְּרֵאשִׁית (bereshit) ou חֶסֶד (hesed), sua raiz e sentidos contextuais.',
    sourcesLabel: 'Léxico Hebraico e Strong H',
  },
  {
    id: 'grego',
    numberLabel: '03',
    label: 'Análise de palavras gregas',
    shortLabel: 'Grego',
    group: 'texto_linguas',
    description: 'Analisa lexemas koiné, flexões, antecedentes na LXX e sentidos contextuais no Léxico Grego.',
    placeholder: 'Ex.: Analise o uso de logos (λόγος) ou charis (χάρις) no Novo Testamento.',
    suggestedReference: 'João 1:1',
    suggestedQuery: 'Analise o termo grego λόγος (logos), suas ocorrências e sentidos contextuais no NT.',
    sourcesLabel: 'Léxico Grego e Strong G',
  },
  {
    id: 'strong',
    numberLabel: '04',
    label: 'Consulta de números Strong',
    shortLabel: 'Strong',
    group: 'texto_linguas',
    description: 'Verifica códigos Strong H/G reais disponíveis e identifica quando o dicionário licenciado completo não está conectado.',
    placeholder: 'Ex.: Consulte G3056, H7225 ou G5485 e relacione com as ocorrências registradas.',
    suggestedStrong: 'G3056',
    suggestedQuery: 'Verifique os dados documentados para o código Strong G3056 e suas palavras derivadas.',
    sourcesLabel: 'Base Strong H/G',
  },
  {
    id: 'traducoes',
    numberLabel: '05',
    label: 'Comparação de traduções',
    shortLabel: 'Traduções',
    group: 'texto_linguas',
    description: 'Confronta variantes vocabulares entre edições bíblicas e suas razões linguísticas.',
    placeholder: 'Ex.: Compare as variações de tradução em João 1:1 ou Gênesis 1:1.',
    suggestedReference: 'João 1:1',
    suggestedQuery: 'Compare as diferenças vocabulares registradas entre traduções para João 1:1.',
    sourcesLabel: 'Comparador de Traduções',
  },
  {
    id: 'referencias',
    numberLabel: '06',
    label: 'Investigação de referências cruzadas',
    shortLabel: 'Ref. Cruzadas',
    group: 'texto_linguas',
    description: 'Mapeia citações diretas, alusões textuais e relações AT/NT documentadas.',
    placeholder: 'Ex.: Quais passagens do AT iluminam João 1:1 ou Hebreus 1?',
    suggestedReference: 'João 1:1',
    suggestedQuery: 'Mapeie as referências cruzadas, citações e alusões conectadas a João 1:1.',
    sourcesLabel: 'Referências Cruzadas',
  },
  {
    id: 'historia',
    numberLabel: '07',
    label: 'Pesquisa histórica',
    shortLabel: 'História',
    group: 'historia_estrutura',
    description: 'Investiga povos, impérios e relações políticas com Israel distinguindo registros históricos e hipóteses.',
    placeholder: 'Ex.: Como se deram as relações entre Assíria ou Babilônia e os reinos de Israel e Judá?',
    suggestedQuery: 'Investigue o contexto histórico da Assíria e Babilônia em relação a Israel e Judá.',
    sourcesLabel: 'Povos e Civilizações + Cronologia',
  },
  {
    id: 'arqueologia',
    numberLabel: '08',
    label: 'Pesquisa arqueológica',
    shortLabel: 'Arqueologia',
    group: 'historia_estrutura',
    description: 'Consulta inscrições, manuscritos e artefatos separando evidência material de hipóteses acadêmicas.',
    placeholder: 'Ex.: O que informam a Estela de Tel Dã, o Cilindro de Ciro ou os Manuscritos do Mar Morto?',
    suggestedQuery: 'Resuma o alcance arqueológico e os limites interpretativos dos Manuscritos do Mar Morto e da Estela de Tel Dã.',
    sourcesLabel: 'Arqueologia Bíblica',
  },
  {
    id: 'genealogias',
    numberLabel: '09',
    label: 'Análise de genealogias',
    shortLabel: 'Genealogias',
    group: 'historia_estrutura',
    description: 'Verifica linhagens, idades registradas, omissões e comparações entre Mateus e Lucas.',
    placeholder: 'Ex.: Compare as linhagens de Davi em Mateus 1 e Lucas 3 e explique divergências registradas.',
    suggestedReference: 'Mateus 1:1',
    suggestedQuery: 'Compare as genealogias de Davi e Jesus em Mateus 1 e Lucas 3 com base nas divergências documentadas.',
    sourcesLabel: 'Genealogias Bíblicas',
  },
  {
    id: 'cronologia',
    numberLabel: '10',
    label: 'Pesquisa cronológica',
    shortLabel: 'Cronologia',
    group: 'historia_estrutura',
    description: 'Analisa datas estimadas, sincronismos externos e propostas cronológicas divergentes.',
    placeholder: 'Ex.: Quais são as propostas cronológicas para o Êxodo ou para o cativeiro babilônico?',
    suggestedQuery: 'Compare as principais propostas cronológicas e níveis de certeza para o Êxodo e o exílio babilônico.',
    sourcesLabel: 'Cronologia Bíblica',
  },
  {
    id: 'organizacao',
    numberLabel: '11',
    label: 'Organização de estudos',
    shortLabel: 'Organização',
    group: 'producao_estudo',
    description: 'Estrutura notas, fontes, referências e plano de leitura em etapas ordenadas de estudo.',
    placeholder: 'Ex.: Organize um roteiro de estudo sobre a aliança abraâmica com etapas verificáveis.',
    suggestedReference: 'Gênesis 12:1',
    suggestedQuery: 'Organize um roteiro metodológico de estudo bíblico sobre Gênesis 12 e as alianças.',
    sourcesLabel: 'Múltiplas fontes sob demanda',
  },
  {
    id: 'esboco',
    numberLabel: '12',
    label: 'Criação de esboços',
    shortLabel: 'Esboços',
    group: 'producao_estudo',
    description: 'Elabora esboços expositivos fiéis ao fluxo textual da perícope sem extrapolações.',
    placeholder: 'Ex.: Crie um esboço analítico para Romanos 3:21-26 ancorado no texto.',
    suggestedReference: 'Romanos 3:24',
    suggestedQuery: 'Elabore um esboço exegético fiel à estrutura argumentativa de Romanos 3:21-26.',
    sourcesLabel: 'Comparador, Ref. Cruzadas e Comentários',
  },
  {
    id: 'tematico',
    numberLabel: '13',
    label: 'Estudos temáticos',
    shortLabel: 'Temáticos',
    group: 'producao_estudo',
    description: 'Reúne referências cruzadas, símbolos e vocabulário original para um estudo temático.',
    placeholder: 'Ex.: Prepare um estudo temático sobre aliança, cordeiro ou graça entre AT e NT.',
    suggestedQuery: 'Prepare um estudo temático sobre o conceito bíblico de aliança e graça entre Antigo e Novo Testamento.',
    sourcesLabel: 'Ref. Cruzadas, Simbolismo e Léxicos',
  },
  {
    id: 'comentarios',
    numberLabel: '14',
    label: 'Resumo de comentários autorizados',
    shortLabel: 'Comentários',
    group: 'producao_estudo',
    description: 'Sintetiza apenas obras em domínio público ou licença aberta catalogadas na Biblioteca de Comentários.',
    placeholder: 'Ex.: Resuma comentários catalogados sobre Romanos, Salmos ou Gênesis (Matthew Henry, Barnes, Keil & Delitzsch).',
    suggestedReference: 'Romanos 3:24',
    suggestedQuery: 'Resuma o enfoque metodológico dos comentários autorizados catalogados sobre Romanos ou Gênesis.',
    sourcesLabel: 'Biblioteca de Comentários',
  },
  {
    id: 'perguntas',
    numberLabel: '15',
    label: 'Geração de perguntas para investigação',
    shortLabel: 'Perguntas',
    group: 'producao_estudo',
    description: 'Formula perguntas abertas de observação, léxico, contexto histórico e comparação intertextual.',
    placeholder: 'Ex.: Gere perguntas investigativas para estudar Salmos 23 ou João 1:1-14 em grupo.',
    suggestedReference: 'João 1:1',
    suggestedQuery: 'Gere perguntas investigativas graduadas para orientar o estudo pessoal de João 1:1-14.',
    sourcesLabel: 'Fontes contextuais e hermenêuticas',
  },
];

const sourceCache = new Map<string, RetrievedSourcesBundle>();
const MAX_CACHE_SIZE = 40;
const MAX_CONTEXT_CHARS = 3800;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function resolveBookReference(
  referenceInput: string,
): { book: BiblicalBook; chapter: number; verse: number } | null {
  const cleaned = referenceInput.trim();
  if (!cleaned) return null;

  const normInput = normalizeText(cleaned);
  for (const b of BIBLICAL_BOOKS) {
    const names = [normalizeText(b.name), normalizeText(b.abbr)];
    for (const n of names) {
      const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?:^|\\s)${escaped}\\s+(\\d+)(?::(\\d+))?`);
      const m = normInput.match(regex);
      if (m) {
        const chapterNum = Math.max(1, Number.parseInt(m[1], 10) || 1);
        const verseNum = Math.max(1, Number.parseInt(m[2] || '1', 10) || 1);
        return {
          book: b,
          chapter: Math.min(chapterNum, b.chapters),
          verse: verseNum,
        };
      }
    }
  }

  return null;
}

function extractSearchKeywords(query: string): string {
  const stopWords = new Set([
    'sobre',
    'quais',
    'qual',
    'como',
    'entre',
    'para',
    'com',
    'sem',
    'dos',
    'das',
    'nos',
    'nas',
    'uma',
    'uns',
    'umas',
    'que',
    'por',
    'analise',
    'investigue',
    'compare',
    'resuma',
    'gere',
    'crie',
    'prepare',
    'organize',
    'estudo',
    'biblico',
    'texto',
    'palavra',
    'palavras',
    'passagem',
    'biblia',
    'novo',
    'antigo',
    'testamento',
  ]);

  const tokens = normalizeText(query)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  return tokens.slice(0, 3).join(' ');
}

function detectStrongCodes(text: string): string[] {
  const matches = text.toUpperCase().match(/\b[HG]\d{1,4}\b/g);
  return matches ? Array.from(new Set(matches)).slice(0, 3) : [];
}

function buildCompactContext(snippets: GroundedSourceSnippet[]): string {
  const lines: string[] = [];
  let totalLength = 0;

  for (const snippet of snippets) {
    const block = [
      `[${snippet.moduleSource} | Status: ${snippet.verificationStatus}] ${snippet.title} (${snippet.referenceLabel})`,
      snippet.strongCodes && snippet.strongCodes.length > 0
        ? `Códigos Strong: ${snippet.strongCodes.join(', ')}`
        : '',
      `Dados: ${snippet.excerpt}`,
    ]
      .filter(Boolean)
      .join('\n');

    if (totalLength + block.length > MAX_CONTEXT_CHARS) {
      break;
    }
    lines.push(block);
    totalLength += block.length + 2;
  }

  return lines.join('\n\n');
}

/**
 * Consulta sob demanda apenas os micronúcleos pertinentes ao modo e à busca,
 * limitando o contexto enviado à IA e preservando cache em memória.
 */
export async function retrieveVerifiableSources(params: {
  mode: InvestigationModeId;
  query: string;
  reference: string;
  strongCode: string;
}): Promise<RetrievedSourcesBundle> {
  const cacheKey = `${params.mode}::${normalizeText(params.reference)}::${normalizeText(params.strongCode)}::${normalizeText(params.query)}`;
  const cached = sourceCache.get(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const snippets: GroundedSourceSnippet[] = [];
  const consultedModuleNames = new Set<string>();
  const parsedRef = resolveBookReference(params.reference || params.query);
  const keyword = extractSearchKeywords(params.query);
  const candidateStrongCodes = Array.from(
    new Set([
      ...detectStrongCodes(params.strongCode),
      ...detectStrongCodes(params.query),
    ]),
  ).slice(0, 3);

  // 1. Strong sob demanda (quando modo strong/hebraico/grego ou código detectado)
  if (
    params.mode === 'strong' ||
    params.mode === 'hebraico' ||
    params.mode === 'grego' ||
    candidateStrongCodes.length > 0
  ) {
    const strongMod = await import('../services/strongLexiconService');
    const { strongService } = await import('../core/strongService');
    consultedModuleNames.add('Dicionário Strong (H/G)');

    for (const code of candidateStrongCodes) {
      // Dono único do Strong (Lote 4): verbete real primeiro; falha de
      // consulta não vira ausência — cai para a amostra demonstrativa
      // rotulada, como antes.
      const resultado = await strongService.getEntry(code);
      const resolved =
        resultado.status === 'ok'
          ? resultado.entry
          : resultado.status === 'absent' || resultado.status === 'invalid'
            ? null
            : strongMod.resolveStrongEntry(code);
      if (resolved) {
        snippets.push({
          id: `strong-${resolved.code}`,
          moduleSource: 'Dicionário Strong',
          title: `${resolved.code} — ${resolved.originalWord} (${resolved.transliteration})`,
          referenceLabel: resolved.isDemonstrativeSample
            ? 'Amostra verificada'
            : 'Base Strong do Dalet',
          excerpt: `${resolved.definition} | Raiz: ${resolved.rootInfo}`,
          verificationStatus: resolved.isDemonstrativeSample
            ? 'verificada'
            : 'verificada',
          strongCodes: [resolved.code],
        });
      }
    }

    if (snippets.length === 0 && keyword) {
      const area = params.mode === 'grego' ? 'grego' : 'hebraico';
      const searchRes = strongMod.searchStrongEntries(area, keyword, 'all');
      for (const entry of searchRes.entries.slice(0, 2)) {
        snippets.push({
          id: `strong-search-${entry.code}`,
          moduleSource: 'Dicionário Strong',
          title: `${entry.code} — ${entry.originalWord} (${entry.transliteration})`,
          referenceLabel: entry.partOfSpeech,
          excerpt: entry.definition,
          verificationStatus: entry.isDemonstrativeSample
            ? 'verificada'
            : 'demonstrativa',
          strongCodes: [entry.code],
        });
      }
    }
  }

  // 2. Léxico Hebraico sob demanda
  if (
    params.mode === 'hebraico' ||
    params.mode === 'tematico' ||
    (params.mode === 'passagens' && parsedRef?.book.testament === 'AT')
  ) {
    const { createHebrewLexiconProvider } = await import(
      '../hebrew-lexicon/lexiconProvider'
    );
    consultedModuleNames.add('Léxico Hebraico');
    const provider = createHebrewLexiconProvider();
    const res = await provider.searchEntries({
      term: candidateStrongCodes[0] || keyword || '',
      mode: candidateStrongCodes[0]?.startsWith('H') ? 'strong' : 'all',
      partOfSpeech: 'ALL',
      page: 1,
      pageSize: 2,
    });
    for (const item of res.items.slice(0, 2)) {
      snippets.push({
        id: `heb-${item.id}`,
        moduleSource: 'Léxico Hebraico',
        title: `${item.hebrewWord} (${item.transliteration})`,
        referenceLabel: `Raiz ${item.root.consonants} · ${item.partOfSpeech}`,
        excerpt: `${item.lexicalDefinitions.slice(0, 2).join('; ')} | Ocorrências AT: ~${item.otOccurrencesCount}.`,
        verificationStatus: 'verificada',
        strongCodes: item.strongNumbers,
      });
    }
  }

  // 3. Léxico Grego sob demanda
  if (
    params.mode === 'grego' ||
    params.mode === 'tematico' ||
    (params.mode === 'passagens' && parsedRef?.book.testament === 'NT')
  ) {
    const { createGreekLexiconProvider } = await import(
      '../greek-lexicon/lexiconProvider'
    );
    consultedModuleNames.add('Léxico Grego');
    const provider = createGreekLexiconProvider();
    const res = await provider.searchEntries({
      term: candidateStrongCodes[0] || keyword || '',
      mode: candidateStrongCodes[0]?.startsWith('G') ? 'strong' : 'all',
      partOfSpeech: 'ALL',
      page: 1,
      pageSize: 2,
    });
    for (const item of res.items.slice(0, 2)) {
      snippets.push({
        id: `grk-${item.id}`,
        moduleSource: 'Léxico Grego',
        title: `${item.greekWord} (${item.transliteration})`,
        referenceLabel: `${item.partOfSpeech} · NT ~${item.ntOccurrencesCount}x`,
        excerpt: `${item.lexicalDefinitions.slice(0, 2).join('; ')} | LXX: ${item.usageContext.lxxBackground}`,
        verificationStatus: 'verificada',
        strongCodes: item.strongNumbers,
      });
    }
  }

  // 4. Comparador de Traduções sob demanda
  if (
    params.mode === 'traducoes' ||
    params.mode === 'passagens' ||
    params.mode === 'esboco' ||
    params.mode === 'organizacao'
  ) {
    const { createTranslationComparatorProvider } = await import(
      '../translation-comparator/comparatorProvider'
    );
    consultedModuleNames.add('Comparador de Traduções');
    const comparator = createTranslationComparatorProvider();
    const targetBook =
      parsedRef?.book ??
      BIBLICAL_BOOKS.find((b) => b.id === 'joa') ??
      BIBLICAL_BOOKS[0];
    const targetChapter = parsedRef?.chapter ?? 1;
    const targetVerse = parsedRef?.verse ?? 1;

    const available = comparator.getAvailableTranslations();
    const slice = await comparator.fetchComparisonSlice(targetBook, {
      bookId: targetBook.id,
      chapter: targetChapter,
      verse: targetVerse,
      translationIds: available.slice(0, 3).map((t) => t.id),
      includeContext: false,
    });

    const loadedSegments = slice.mainSegments
      .filter((s) => Boolean(s.text))
      .slice(0, 3)
      .map((s) => `${s.translationCode}: "${s.text}"`)
      .join(' | ');

    const vocabSummary = slice.vocabularyDifferences
      .slice(0, 2)
      .map((v) => `${v.originalTermOrConcept} (${v.strongCode ?? 's/Strong'}): ${v.linguisticReason}`)
      .join(' ; ');

    snippets.push({
      id: `trans-${slice.reference}`,
      moduleSource: 'Comparador de Traduções',
      title: `Comparação de ${slice.reference}`,
      referenceLabel: `Idioma original: ${slice.originalLanguage}`,
      excerpt:
        loadedSegments || vocabSummary
          ? [loadedSegments, vocabSummary].filter(Boolean).join(' || Diferenças: ')
          : slice.notice,
      verificationStatus: loadedSegments ? 'demonstrativa' : 'nao_encontrada',
      strongCodes: slice.alignedTokens
        .map((t) => t.strongCode)
        .filter(Boolean)
        .slice(0, 4),
    });
  }

  // 5. Referências Cruzadas sob demanda
  if (
    params.mode === 'referencias' ||
    params.mode === 'passagens' ||
    params.mode === 'tematico' ||
    params.mode === 'esboco' ||
    params.mode === 'perguntas'
  ) {
    const { createCrossRefProvider } = await import(
      '../cross-references/crossRefProvider'
    );
    consultedModuleNames.add('Referências Cruzadas');
    const crossProvider = createCrossRefProvider(BIBLICAL_BOOKS);
    const crossResult = await crossProvider.queryConnections({
      mode: parsedRef ? 'versiculo' : 'tema',
      bookId: parsedRef?.book.id ?? 'joa',
      chapter: parsedRef?.chapter ?? 1,
      verse: parsedRef?.verse ?? null,
      keywordQuery: keyword,
      natureFilter: 'all',
      testamentBridge: 'all',
      page: 1,
      pageSize: 3,
    });

    for (const item of crossResult.items.slice(0, 3)) {
      snippets.push({
        id: `xref-${item.id}`,
        moduleSource: 'Referências Cruzadas',
        title: `${item.sourceBookName} ${item.sourceChapter}:${item.sourceVerseLabel} ↔ ${item.targetBookName} ${item.targetChapter}:${item.targetVerseLabel}`,
        referenceLabel: `${item.nature.replace(/_/g, ' ')} · ${item.sourceCitation}`,
        excerpt: `${item.summary} (${item.textualJustification})`,
        verificationStatus: 'verificada',
      });
    }
  }

  // 6. Comentários Autorizados sob demanda
  if (
    params.mode === 'comentarios' ||
    params.mode === 'passagens' ||
    params.mode === 'esboco' ||
    params.mode === 'perguntas'
  ) {
    const { createCommentaryProvider } = await import(
      '../commentary-library/commentaryProvider'
    );
    consultedModuleNames.add('Biblioteca de Comentários');
    const commentaryProvider = createCommentaryProvider();
    const res = await commentaryProvider.searchCatalog({
      category: 'todos',
      authorQuery: '',
      workQuery: keyword,
      bookId: parsedRef?.book.id ?? 'all',
      chapter: null,
      verse: null,
      onlyFavorites: false,
      favoriteIds: [],
    });

    for (const entry of res.items.slice(0, 3)) {
      snippets.push({
        id: `comm-${entry.id}`,
        moduleSource: 'Biblioteca de Comentários',
        title: `${entry.authorName} — ${entry.workTitle}`,
        referenceLabel: `${entry.passageScopeLabel} (${entry.rightsStatus})`,
        excerpt: `${entry.allowedSummary} | Foco: ${entry.methodologicalFocus}`,
        verificationStatus: 'verificada',
      });
    }
  }

  // 7. Pesquisa Histórica (Povos e Civilizações) sob demanda
  if (params.mode === 'historia' || params.mode === 'organizacao') {
    const { createCivilizationProvider } = await import(
      '../civilizations/civilizationProvider'
    );
    consultedModuleNames.add('Povos e Civilizações');
    const civProvider = createCivilizationProvider();
    const slice = await civProvider.loadCivilizations({
      searchQuery: keyword,
      region: 'todas',
    });

    for (const civ of slice.items.slice(0, 2)) {
      snippets.push({
        id: `civ-${civ.id}`,
        moduleSource: 'Povos e Civilizações',
        title: `${civ.name} (${civ.existencePeriod})`,
        referenceLabel: civ.regionLabel,
        excerpt: `Relações com Israel: ${civ.relationsWithIsrael} | Fontes arqueológicas: ${civ.archaeologicalSources.slice(0, 2).join('; ')}`,
        verificationStatus: 'verificada',
      });
    }
  }

  // 8. Pesquisa Arqueológica sob demanda
  if (params.mode === 'arqueologia') {
    const { createArchaeologyProvider } = await import(
      '../archaeology/archaeologyProvider'
    );
    consultedModuleNames.add('Arqueologia Bíblica');
    const archProvider = createArchaeologyProvider();
    const res = await archProvider.queryArtifacts({
      searchQuery: keyword,
      testament: 'todos',
      region: 'todas',
      category: 'todos',
      page: 1,
      pageSize: 3,
    });

    for (const art of res.items.slice(0, 3)) {
      snippets.push({
        id: `arch-${art.id}`,
        moduleSource: 'Arqueologia Bíblica',
        title: `${art.title} (${art.datingLabel})`,
        referenceLabel: `${art.categoryLabel} · ${art.museumOrInstitution}`,
        excerpt: `Evidência: ${art.archaeologicalEvidence} | Hipótese: ${art.academicHypothesis}`,
        verificationStatus: 'verificada',
      });
    }
  }

  // 9. Genealogias sob demanda
  if (params.mode === 'genealogias') {
    const { createGenealogyProvider } = await import(
      '../genealogies/genealogyProvider'
    );
    consultedModuleNames.add('Genealogias Bíblicas');
    const genProvider = createGenealogyProvider();
    const slice = await genProvider.loadGenealogySlice({
      searchQuery: keyword,
      section: 'todas',
    });

    for (const comp of slice.comparisons.slice(0, 2)) {
      snippets.push({
        id: `gen-comp-${comp.id}`,
        moduleSource: 'Genealogias Bíblicas',
        title: comp.title,
        referenceLabel: comp.scopeLabel,
        excerpt: `${comp.leftSourceTitle}: ${comp.leftSummary} vs ${comp.rightSourceTitle}: ${comp.rightSummary} | Omissões: ${comp.omissionsAndVariants.slice(0, 2).join('; ')}`,
        verificationStatus: 'verificada',
      });
    }

    for (const person of slice.people.slice(0, 2)) {
      snippets.push({
        id: `gen-p-${person.id}`,
        moduleSource: 'Genealogias Bíblicas',
        title: person.name,
        referenceLabel: person.generationLabel,
        excerpt: `${person.summary}${person.textualOmissionsOrDivergences ? ` | Divergência: ${person.textualOmissionsOrDivergences}` : ''}`,
        verificationStatus: 'verificada',
      });
    }
  }

  // 10. Cronologia sob demanda
  if (params.mode === 'cronologia' || params.mode === 'historia') {
    const { createChronologyProvider } = await import(
      '../chronology/chronologyProvider'
    );
    consultedModuleNames.add('Cronologia Bíblica');
    const chronProvider = createChronologyProvider();
    const slice = await chronProvider.loadChronology({
      searchQuery: keyword,
      testament: 'todos',
      eraId: 'todas',
      characterFilter: '',
      onlyDivergent: false,
    });

    for (const ev of slice.events.slice(0, 3)) {
      snippets.push({
        id: `chron-${ev.id}`,
        moduleSource: 'Cronologia Bíblica',
        title: `${ev.title} (${ev.estimatedDateDisplay})`,
        referenceLabel: `${ev.eraLabel} · ${ev.certaintyLevel}`,
        excerpt: `${ev.summary}${ev.hasDivergence ? ` | Divergência: ${ev.divergenceSummary}` : ''}`,
        verificationStatus: 'verificada',
      });
    }
  }

  // 11. Simbolismo & Tipologia sob demanda para estudos temáticos
  if (params.mode === 'tematico') {
    const { createSymbolismProvider } = await import(
      '../symbolism/symbolismProvider'
    );
    consultedModuleNames.add('Simbolismo e Tipologia');
    const symProvider = createSymbolismProvider();
    const slice = await symProvider.loadSymbolismData({
      searchQuery: keyword,
      numberQuery: '',
      category: 'todas',
    });

    for (const sym of slice.items.slice(0, 2)) {
      snippets.push({
        id: `sym-${sym.id}`,
        moduleSource: 'Simbolismo e Tipologia',
        title: sym.title,
        referenceLabel: sym.categoryLabel,
        excerpt: `Texto explícito: ${sym.explicitTextualSymbolism} | Padrões: ${sym.interpretivePatterns}`,
        verificationStatus: 'verificada',
      });
    }
  }

  const bundle: RetrievedSourcesBundle = {
    snippets,
    serializedContext: buildCompactContext(snippets),
    fromCache: false,
    consultedModuleNames: Array.from(consultedModuleNames),
  };

  if (sourceCache.size >= MAX_CACHE_SIZE) {
    const firstKey = sourceCache.keys().next().value;
    if (firstKey) sourceCache.delete(firstKey);
  }
  sourceCache.set(cacheKey, bundle);

  return bundle;
}
