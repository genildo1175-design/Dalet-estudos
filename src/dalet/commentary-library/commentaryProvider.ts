import type {
  CommentaryAuthorProfile,
  CommentaryCatalogEntry,
  CommentaryDataProvider,
  CommentarySearchQuery,
  CommentarySearchResult,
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

export const CATALOG_AUTHORS: CommentaryAuthorProfile[] = [
  {
    id: 'auth-calvino',
    name: 'João Calvino',
    lifespan: '1509–1564',
    traditionOrSchool: 'Reforma Protestante · Exegese Histórico-Gramatical Inicial',
    primaryLanguages: 'Latim, Hebraico, Grego',
    academicProfile:
      'Comentarista sistemático de quase todo o cânon bíblico, priorizando brevidade, contexto imediato e sentido literal histórico contra alegorizações medievais.',
    worksCountLabel: 'Domínio Público · Séries completas AT/NT',
  },
  {
    id: 'auth-henry',
    name: 'Matthew Henry',
    lifespan: '1662–1714',
    traditionOrSchool: 'Tradição Puritana Inglesa · Exposição Pastoral-Teológica',
    primaryLanguages: 'Inglês, Hebraico, Grego',
    academicProfile:
      'Autor da Exposition of the Old and New Testament (1706–1721), célebre pela divisão analítica por capítulos e aplicação teológico-devocional estruturada.',
    worksCountLabel: 'Domínio Público · Bíblia Completa',
  },
  {
    id: 'auth-jfb',
    name: 'Jamieson, Fausset & Brown',
    lifespan: '1871 (Edição clássica)',
    traditionOrSchool: 'Exegese Crítico-Explicativa Escocesa/Britânica',
    primaryLanguages: 'Inglês, Hebraico, Grego',
    academicProfile:
      'Obra colaborativa focada em concisão versículo por versículo, notas geográficas, históricas e paralelos textuais.',
    worksCountLabel: 'Domínio Público · Comentário Crítico-Explicativo',
  },
  {
    id: 'auth-westcott',
    name: 'Brooke Foss Westcott',
    lifespan: '1825–1901',
    traditionOrSchool: 'Escola Crítico-Textual e Filológica de Cambridge',
    primaryLanguages: 'Grego Koiné, Latim, Inglês',
    academicProfile:
      'Filólogo e crítico textual neotestamentário; destacou-se por comentários minuciosos ao Evangelho de João, Epístolas Joaninas e Hebreus.',
    worksCountLabel: 'Domínio Público · João & Hebreus',
  },
  {
    id: 'auth-bdb',
    name: 'Brown, Driver & Briggs (BDB)',
    lifespan: '1906',
    traditionOrSchool: 'Filologia Semítica Comparada · Oxford',
    primaryLanguages: 'Hebraico Bíblico, Aramaico, Inglês',
    academicProfile:
      'Obra lexical de referência do Antigo Testamento organizada por raízes trilíteras e atestações morfológicas.',
    worksCountLabel: 'Domínio Público · Obra de Referência',
  },
  {
    id: 'auth-thayer',
    name: 'Joseph Henry Thayer',
    lifespan: '1828–1901',
    traditionOrSchool: 'Lexicografia do Grego Koiné · Harvard',
    primaryLanguages: 'Grego Koiné, Grego Clássico, Latim, Inglês',
    academicProfile:
      'Compilou léxico crítico do Novo Testamento com classificação sintática, comparações da Septuaginta e referências de ocorrências.',
    worksCountLabel: 'Domínio Público · Obra de Referência',
  },
  {
    id: 'auth-metzger',
    name: 'Bruce M. Metzger',
    lifespan: '1914–2007',
    traditionOrSchool: 'Crítica Textual do Novo Testamento · Princeton',
    primaryLanguages: 'Grego, Siríaco, Latim, Copta',
    academicProfile:
      'Pesquisador de manuscritos bíblicos e membro do comitê editorial das Sociedades Bíblicas Unidas (UBS). Catalogado aqui apenas por metadados bibliográficos.',
    worksCountLabel: 'Metadados Bibliográficos · Obra Protegida',
  },
  {
    id: 'auth-wenham',
    name: 'Gordon J. Wenham',
    lifespan: '1943–',
    traditionOrSchool: 'Exegese Literária e Histórico-Cultural do Antigo Testamento',
    primaryLanguages: 'Hebraico, Acadiano, Ugarítico',
    academicProfile:
      'Especialista no Pentateuco e estrutura narrativa hebraica. Catalogado estritamente com metadados bibliográficos permitidos, sem reprodução do conteúdo protegido.',
    worksCountLabel: 'Metadados Bibliográficos · Obra Protegida',
  },
  {
    id: 'auth-moo',
    name: 'Douglas J. Moo',
    lifespan: '1950–',
    traditionOrSchool: 'Exegese Neotestamentária · Literatura Paulina',
    primaryLanguages: 'Grego Koiné, Hebraico',
    academicProfile:
      'Pesquisador das epístolas de Paulo e Tiago. Catalogado com referência de catálogo acadêmico sem transcrição de texto protegido.',
    worksCountLabel: 'Metadados Bibliográficos · Obra Protegida',
  },
  {
    id: 'auth-mackintosh',
    name: 'C. H. Mackintosh',
    lifespan: '1820–1896',
    traditionOrSchool: 'Irmãos (dispensacionalista) · Exposição devocional e tipológica',
    primaryLanguages: 'Inglês',
    academicProfile:
      'Autor das Notas sobre o Pentateuco, comentário capítulo a capítulo em forma de ensaio, lendo os tipos e figuras do Antigo Testamento à luz de Cristo e da Igreja. No Dalet Estudos, Gênesis 1–11 já está ligado ao texto bíblico no bloco de comentaristas e na prateleira da Biblioteca, completando lote a lote.',
    worksCountLabel: 'Domínio Público · Notas sobre o Pentateuco',
  },
];

/**
 * Acervo inicial composto por sínteses de obras em Domínio Público e
 * estritamente metadados bibliográficos de obras protegidas modernas.
 */
export const CATALOG_ENTRIES: CommentaryCatalogEntry[] = [
  {
    id: 'com-calvino-gn1',
    authorId: 'auth-calvino',
    authorName: 'João Calvino',
    workTitle: 'Comentário sobre o Livro de Gênesis (Vol. 1)',
    seriesOrEdition: 'Edição Clássica · Corpus Reformatorum / Domínio Público',
    publicationYear: '1554',
    publisherOrSource: 'Genebra (Texto latino original em domínio público)',
    language: 'Latim (síntese em Português)',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra em domínio público. Abaixo consta resumo acadêmico fiel de escopo, sem citação inventada.',
    categories: ['livro', 'capitulo', 'versiculo', 'exegetico', 'teologico'],
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    passageScopeLabel: 'Gênesis 1:1',
    pageReference: 'pp. 68–73 (Cap. 1, v. 1)',
    methodologicalFocus: 'Sentido gramatical de bārāʾ, refutação de especulações cosmológicas e teologia da criação.',
    allowedSummary:
      'Na exposição de Gênesis 1:1, Calvino destaca que a expressão "no princípio" delimita o início absoluto da criação visível e invisível, alertando contra especulações sobre o que existia antes da criação e ressaltando a soberania do Criador.',
    keyTopics: ['Criação ex nihilo', 'No princípio', 'Acomodação da linguagem'],
    bibliographicCitation:
      'CALVINO, João. Commentarii in Quinque Libros Mosis (Gênesis). Genebra, 1554. Domínio Público, pp. 68–73.',
  },
  {
    id: 'com-henry-gn1',
    authorId: 'auth-henry',
    authorName: 'Matthew Henry',
    workTitle: 'Exposition of the Old and New Testament (Pentateuco)',
    seriesOrEdition: 'Edição Histórica Completa · Domínio Público',
    publicationYear: '1706',
    publisherOrSource: 'Londres (Edição original em domínio público)',
    language: 'Inglês (síntese em Português)',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra em domínio público. Síntese estrutural de conteúdo autorizado.',
    categories: ['livro', 'capitulo', 'versiculo', 'teologico'],
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    passageScopeLabel: 'Gênesis 1:1',
    pageReference: 'Vol. 1, pp. 3–6',
    methodologicalFocus: 'Divisão panorâmica do capítulo e aplicação doutrinária trinitária/pastoral.',
    allowedSummary:
      'Matthew Henry organiza Gênesis 1 em torno do Autor, do tempo ("no princípio") e do objeto da criação ("céus e terra"), apresentando o versículo de abertura como fundamento de toda a revelação bíblica e da adoração devida a Deus.',
    keyTopics: ['Autoria divina da criação', 'Ordem narrativa', 'Fundamento do cânon'],
    bibliographicCitation:
      'HENRY, Matthew. An Exposition of the Old and New Testament. Vol. 1: Genesis–Deuteronomy. Londres, 1706. Domínio Público, pp. 3–6.',
  },
  {
    id: 'com-jfb-gn1',
    authorId: 'auth-jfb',
    authorName: 'Jamieson, Fausset & Brown',
    workTitle: 'Commentary Critical and Explanatory on the Whole Bible',
    seriesOrEdition: 'Edição Crítico-Explicativa · Domínio Público',
    publicationYear: '1871',
    publisherOrSource: 'Glasgow / Londres (Domínio Público)',
    language: 'Inglês (síntese em Português)',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra em domínio público. Síntese exegético-histórica concisa.',
    categories: ['versiculo', 'historico', 'linguistico', 'exegetico'],
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    passageScopeLabel: 'Gênesis 1:1',
    pageReference: 'Vol. 1, pp. 17–18',
    methodologicalFocus: 'Notas filológicas breves sobre ʾĕlōhîm plural com verbo singular e distinção do panteísmo.',
    allowedSummary:
      'Observa a concordância do substantivo plural ʾĕlōhîm com o verbo singular bārāʾ ("criou"), interpretando essa construção gramatical como indício da plenitude divina em contraste com o politeísmo antigo.',
    keyTopics: ['ʾĕlōhîm + verbo singular', 'Contraste com politeísmo', 'Filologia breve'],
    bibliographicCitation:
      'JAMIESON, R.; FAUSSET, A. R.; BROWN, D. A Commentary, Critical and Explanatory, on the Old and New Testaments. Glasgow, 1871. Domínio Público, vol. 1, pp. 17–18.',
  },
  {
    id: 'com-mackintosh-gn1-11',
    authorId: 'auth-mackintosh',
    authorName: 'C. H. Mackintosh',
    workTitle: 'Notas sobre o Livro de Gênesis',
    seriesOrEdition: 'Notas sobre o Pentateuco · primeira edição americana (1863) · Domínio Público',
    publicationYear: '1863',
    publisherOrSource: 'Filadélfia (texto via Project Gutenberg nº 37915)',
    language: 'Inglês (tradução nossa em Português)',
    rightsStatus: 'dominio_publico',
    rightsNotice:
      'Obra em domínio público. No Dalet Estudos: Gênesis 1–3 em tradução completa por IA e Gênesis 4–11 em tradução/resumo por IA, não revisado, com a perspectiva dos Irmãos (dispensacionalista) declarada.',
    categories: ['livro', 'capitulo', 'teologico'],
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    passageScopeLabel: 'Gênesis 1–11',
    pageReference: 'Capítulos I–XI das Notas sobre Gênesis',
    methodologicalFocus:
      'Ensaio capítulo a capítulo: leitura tipológica e devocional, da criação como figura de Cristo e da Igreja ao juízo de Babel.',
    allowedSummary:
      'Mackintosh abre Gênesis sem preâmbulo: Deus se revela pelas suas obras, o Espírito paira sobre as águas e a luz vence as trevas. Daí lê a criação, o sétimo dia, a queda, Caim e Abel, Noé e Babel como figuras da obra de Cristo e da história da Igreja, distinguindo os santos das eras anteriores da Igreja formada depois da cruz.',
    keyTopics: ['Criação e nova criação', 'Sétimo dia e dia do Senhor', 'Semente da mulher', 'Babel e Pentecostes'],
    bibliographicCitation:
      'MACKINTOSH, C. H. Notes on the Book of Genesis. Filadélfia, 1863. Domínio Público (Project Gutenberg nº 37915).',
  },
  {
    id: 'com-wenham-gn1',
    authorId: 'auth-wenham',
    authorName: 'Gordon J. Wenham',
    workTitle: 'Genesis 1–15',
    seriesOrEdition: 'Word Biblical Commentary (Vol. 1)',
    publicationYear: '1987',
    publisherOrSource: 'Word Books / Zondervan Academic',
    language: 'Inglês',
    rightsStatus: 'metadados_bibliograficos',
    rightsNotice:
      'Obra protegida por direitos autorais. Exibem-se exclusivamente metadados bibliográficos e índice temático de catálogo, sem reprodução de texto.',
    categories: ['livro', 'capitulo', 'versiculo', 'exegetico', 'historico', 'linguistico'],
    bookId: 'gen',
    bookName: 'Gênesis',
    chapter: 1,
    verse: 1,
    passageScopeLabel: 'Gênesis 1:1–2:3',
    pageReference: 'pp. 1–40 (seção Gn 1:1–2:3; p. 11–15 para v. 1)',
    methodologicalFocus: 'Análise estrutural hebraica, comparação com textos do Antigo Oriente Próximo e sintaxe de bĕrēʾšît.',
    allowedSummary:
      'Registro bibliográfico para consulta acadêmica: o volume examina crítica textual, forma literária (simetria dos 6+1 dias), sintaxe de Gênesis 1:1 (oração independente vs. temporal) e diálogo histórico-cultural com cosmogonias mesopotâmicas.',
    keyTopics: ['Sintaxe de bĕrēʾšît', 'Estrutura literária', 'Antigo Oriente Próximo'],
    bibliographicCitation:
      'WENHAM, Gordon J. Genesis 1–15. Word Biblical Commentary, vol. 1. Waco: Word Books, 1987. ISBN 978-0849902000, pp. 1–40.',
  },
  {
    id: 'com-westcott-jo1',
    authorId: 'auth-westcott',
    authorName: 'Brooke Foss Westcott',
    workTitle: 'The Gospel According to St. John (Greek Text with Introduction and Notes)',
    seriesOrEdition: 'Edição Crítica de Cambridge · Domínio Público',
    publicationYear: '1882',
    publisherOrSource: 'John Murray, Londres (Domínio Público)',
    language: 'Grego / Inglês (síntese em Português)',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra em domínio público. Síntese filológica de domínio público.',
    categories: ['livro', 'capitulo', 'versiculo', 'linguistico', 'exegetico', 'teologico'],
    bookId: 'jhn',
    bookName: 'João',
    chapter: 1,
    verse: 1,
    passageScopeLabel: 'João 1:1–18',
    pageReference: 'Vol. 1, pp. 2–5',
    methodologicalFocus: 'Análise detalhada de ἦν (imperfeito), πρός + acusativo e a ausência de artigo em θεός.',
    allowedSummary:
      'Westcott distingue o uso de ἦν ("era", existência contínua na eternidade) em contraste com ἐγένετο ("veio a existir", v. 3), explicando que θεὸς ἦν ὁ λόγος sem artigo em θεός define a natureza divina do Verbo sem confundir as pessoas.',
    keyTopics: ['Imperfeito ἦν', 'Preposição πρός', 'Predicativo anartro θεός'],
    bibliographicCitation:
      'WESTCOTT, B. F. The Gospel According to St. John. Londres: John Murray, 1882. Domínio Público, vol. 1, pp. 2–5.',
  },
  {
    id: 'com-calvino-rm5',
    authorId: 'auth-calvino',
    authorName: 'João Calvino',
    workTitle: 'Comentário sobre a Epístola aos Romanos',
    seriesOrEdition: 'Edição Clássica · Domínio Público',
    publicationYear: '1540',
    publisherOrSource: 'Estrasburgo (Domínio Público)',
    language: 'Latim (síntese em Português)',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra em domínio público. Síntese temática autorizada.',
    categories: ['livro', 'capitulo', 'versiculo', 'exegetico', 'teologico'],
    bookId: 'rom',
    bookName: 'Romanos',
    chapter: 5,
    verse: 1,
    passageScopeLabel: 'Romanos 5:1–19',
    pageReference: 'pp. 102–118 (Cap. 5)',
    methodologicalFocus: 'Consequências da justificação pela fé (paz com Deus) e paralelo tipológico Adão–Cristo.',
    allowedSummary:
      'Calvino conecta Romanos 5:1 diretamente à justificação exposta nos capítulos 3–4, explicando que a "paz com Deus" decorre da reconciliação gratuita em Cristo, e desenvolve nos vv. 12–19 a comparação assimétrica entre a transgressão de Adão e a graça superabundante em Cristo.',
    keyTopics: ['Justificação e paz', 'Tipologia Adão–Cristo', 'Encadeamento argumentativo'],
    bibliographicCitation:
      'CALVINO, João. Commentarii in Epistolam Pauli ad Romanos. Estrasburgo, 1540. Domínio Público, pp. 102–118.',
  },
  {
    id: 'com-moo-rm5',
    authorId: 'auth-moo',
    authorName: 'Douglas J. Moo',
    workTitle: 'The Letter to the Romans (2nd Edition)',
    seriesOrEdition: 'New International Commentary on the New Testament (NICNT)',
    publicationYear: '2018',
    publisherOrSource: 'Wm. B. Eerdmans Publishing',
    language: 'Inglês',
    rightsStatus: 'metadados_bibliograficos',
    rightsNotice:
      'Obra protegida por direitos autorais. Exibem-se somente metadados bibliográficos, página de referência e tópicos catalográficos.',
    categories: ['livro', 'capitulo', 'versiculo', 'exegetico', 'teologico', 'linguistico'],
    bookId: 'rom',
    bookName: 'Romanos',
    chapter: 5,
    verse: 1,
    passageScopeLabel: 'Romanos 5:1–21',
    pageReference: 'pp. 315–378 (pp. 318–322 para Rm 5:1)',
    methodologicalFocus: 'Critica textual de ἔχομεν vs. ἔχωμεν em 5:1, sintaxe de διὰ πίστεως e estrutura retórica de 5:12–21.',
    allowedSummary:
      'Ficha catalográfica para pesquisa acadêmica: discute a variante manuscrita entre indicativo ("temos paz") e subjuntivo ("tenhamos paz") em Rm 5:1 e analisa as linhas interpretativas históricas sobre ἐφ᾽ ᾧ πάντες ἥμαρτον em Rm 5:12.',
    keyTopics: ['Variante ἔχομεν / ἔχωμεν', 'ἐφ᾽ ᾧ em Rm 5:12', 'Estrutura paulina'],
    bibliographicCitation:
      'MOO, Douglas J. The Letter to the Romans. 2nd ed. NICNT. Grand Rapids: Eerdmans, 2018. ISBN 978-0802871213, pp. 315–378.',
  },
  {
    id: 'com-metzger-textual',
    authorId: 'auth-metzger',
    authorName: 'Bruce M. Metzger',
    workTitle: 'A Textual Commentary on the Greek New Testament (2nd ed.)',
    seriesOrEdition: 'Sociedades Bíblicas Unidas (UBS / Deutsche Bibelgesellschaft)',
    publicationYear: '1994',
    publisherOrSource: 'Stuttgart: Deutsche Bibelgesellschaft',
    language: 'Inglês / Grego',
    rightsStatus: 'metadados_bibliograficos',
    rightsNotice:
      'Obra de referência protegida por direitos autorais. Catalogada exclusivamente por metadados e indicação de páginas.',
    categories: ['obra_referencia', 'linguistico', 'historico', 'versiculo'],
    bookId: 'rom',
    bookName: 'Romanos',
    chapter: 5,
    verse: 1,
    passageScopeLabel: 'Novo Testamento (Aparato Crítico · ex. Rm 5:1)',
    pageReference: 'p. 452 (Romanos 5:1); pp. 1*–24* (Introdução)',
    methodologicalFocus: 'Avaliação de manuscritos unciais, papiros e critérios externos/internos das decisões textuais do GNT4/UBS.',
    allowedSummary:
      'Instrumento de consulta para verificar por que comitês críticos ponderaram testemunhas como א*, A, B, C, D e versões antigas em variantes específicas como Romanos 5:1 e Efésios 2:8.',
    keyTopics: ['Crítica textual do NT', 'Variantes manuscritas', 'Aparato UBS'],
    bibliographicCitation:
      'METZGER, Bruce M. A Textual Commentary on the Greek New Testament. 2nd ed. Stuttgart: Deutsche Bibelgesellschaft, 1994. ISBN 978-3438060105, p. 452.',
  },
  {
    id: 'ref-bdb-lexicon',
    authorId: 'auth-bdb',
    authorName: 'Brown, Driver & Briggs (BDB)',
    workTitle: 'A Hebrew and English Lexicon of the Old Testament',
    seriesOrEdition: 'Clarendon Press · Oxford · Domínio Público',
    publicationYear: '1906',
    publisherOrSource: 'Oxford University Press (Domínio Público)',
    language: 'Hebraico / Aramaico / Inglês',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra lexicográfica clássica em domínio público.',
    categories: ['obra_referencia', 'linguistico'],
    bookId: 'all',
    bookName: 'Antigo Testamento (Geral)',
    chapter: null,
    verse: null,
    passageScopeLabel: 'Obra de Referência · Léxico Hebraico e Aramaico',
    pageReference: 'pp. 1–1127 (ex.: בָּרָא p. 135; רֵאשִׁית p. 912)',
    methodologicalFocus: 'Classificação por raízes trilíteras, troncos verbais (binyanim) e referências exaustivas do Texto Massorético.',
    allowedSummary:
      'Léxico histórico de referência para mapear raízes hebraicas do Antigo Testamento, sentidos primários e ocorrências catalogadas por livro e capítulo.',
    keyTopics: ['Lexicografia hebraica', 'Raízes trilíteras', 'Texto Massorético'],
    bibliographicCitation:
      'BROWN, F.; DRIVER, S. R.; BRIGGS, C. A. A Hebrew and English Lexicon of the Old Testament. Oxford: Clarendon Press, 1906. Domínio Público.',
  },
  {
    id: 'ref-thayer-lexicon',
    authorId: 'auth-thayer',
    authorName: 'Joseph Henry Thayer',
    workTitle: 'A Greek-English Lexicon of the New Testament',
    seriesOrEdition: 'Edição Clássica Revisada sobre Grimm/Wilke · Domínio Público',
    publicationYear: '1889',
    publisherOrSource: 'Harper & Brothers, Nova Iorque (Domínio Público)',
    language: 'Grego / Latim / Inglês',
    rightsStatus: 'dominio_publico',
    rightsNotice: 'Obra lexicográfica em domínio público.',
    categories: ['obra_referencia', 'linguistico'],
    bookId: 'all',
    bookName: 'Novo Testamento (Geral)',
    chapter: null,
    verse: null,
    passageScopeLabel: 'Obra de Referência · Léxico Grego do NT',
    pageReference: 'pp. 1–726 (ex.: λόγος pp. 380–382; χάρις pp. 665–666)',
    methodologicalFocus: 'Definições sintáticas e semânticas do grego koiné em diálogo com o grego clássico e a Septuaginta.',
    allowedSummary:
      'Obra de referência em domínio público para pesquisar ocorrências neotestamentárias, construções preposicionais e evolução semântica de termos gregos.',
    keyTopics: ['Grego Koiné', 'Septuaginta', 'Acepções lexicais'],
    bibliographicCitation:
      'THAYER, Joseph Henry. A Greek-English Lexicon of the New Testament. Nova Iorque: Harper & Brothers, 1889. Domínio Público.',
  },
];

function matchesFilters(
  entry: CommentaryCatalogEntry,
  query: CommentarySearchQuery,
): boolean {
  if (query.onlyFavorites && !query.favoriteIds.includes(entry.id)) {
    return false;
  }

  if (
    query.category !== 'todos' &&
    query.category !== 'autor' &&
    query.category !== 'bibliografia' &&
    !entry.categories.includes(query.category)
  ) {
    return false;
  }

  if (query.authorQuery.trim()) {
    const q = query.authorQuery.trim().toLowerCase();
    const matchAuthor = entry.authorName.toLowerCase().includes(q);
    if (!matchAuthor) return false;
  }

  if (query.workQuery.trim()) {
    const q = query.workQuery.trim().toLowerCase();
    const haystack = [
      entry.workTitle,
      entry.seriesOrEdition,
      entry.methodologicalFocus,
      entry.allowedSummary,
      ...entry.keyTopics,
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  if (query.bookId !== 'all') {
    if (entry.bookId !== query.bookId) return false;
    if (query.chapter !== null && entry.chapter !== query.chapter) {
      return false;
    }
    if (
      query.verse !== null &&
      entry.verse !== null &&
      entry.verse !== query.verse
    ) {
      return false;
    }
  }

  return true;
}

export function createCommentaryProvider(): CommentaryDataProvider {
  return {
    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async searchCatalog(
      query: CommentarySearchQuery,
    ): Promise<CommentarySearchResult> {
      const config = readSupabaseConfig();

      const items = CATALOG_ENTRIES.filter((entry) =>
        matchesFilters(entry, query),
      );

      const authorFilter = query.authorQuery.trim().toLowerCase();
      const filteredAuthors = authorFilter
        ? CATALOG_AUTHORS.filter(
            (a) =>
              a.name.toLowerCase().includes(authorFilter) ||
              a.traditionOrSchool.toLowerCase().includes(authorFilter),
          )
        : CATALOG_AUTHORS;

      return {
        items,
        authors: filteredAuthors,
        totalItems: items.length,
        supabaseConnected: Boolean(config),
        notice:
          items.length > 0
            ? 'Acervo acadêmico demonstrativo contendo exclusivamente sínteses em Domínio Público e metadados catalográficos permitidos de obras protegidas.'
            : 'Nenhuma obra encontrada para os critérios aplicados. Experimente Gênesis 1:1, João 1:1, Romanos 5:1 ou limpe os filtros.',
      };
    },
  };
}
