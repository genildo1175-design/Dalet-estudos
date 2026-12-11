import { HebrewLexiconCache } from './cache';
import type {
  HebrewLexiconEntry,
  HebrewLexiconProvider,
  HebrewLexiconQuery,
  HebrewLexiconSearchResponse,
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

function normalizeLatin(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʾʿʼ']/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Acervo demonstrativo rigorosamente documentado com base em referências
 * lexicais abertas (OSHB / BDB domínio público). Não atribui etimologias
 * especulativas e diferencia significado lexical, uso contextual e leitura teológica.
 */
const DEMONSTRATIVE_HEBREW_LEXICON: HebrewLexiconEntry[] = [
  {
    id: 'H1254',
    hebrewWord: 'בָּרָא',
    unpointedWord: 'ברא',
    transliteration: 'bārāʾ',
    pronunciation: 'ba-rá  ·  /bɑːˈrɑː/',
    root: {
      consonants: 'ב - ר - א',
      transliteration: 'b-r-ʾ',
      status: 'attested',
      note: 'Raiz verbal trilítera atestada no hebraico bíblico (com paralelos semíticos documentados sem extensão etimológica especulativa).',
    },
    lexicalDefinitions: [
      'Criar, trazer à existência, dar forma ou produzir algo novo.',
      'No tronco Piel: cortar, desbastar ou abrir terreno (conforme contexto em Js 17:15,18).',
    ],
    contextualMeanings: [
      {
        id: 'h1254-ctx-1',
        contextLabel: 'Cosmologia e criação inicial (Qal)',
        meaning: 'Ação criativa soberana exclusiva do Deus de Israel no Antigo Testamento.',
        usageNote: 'No tronco Qal, o sujeito gramatical é exclusivamente Deus e não se menciona material prévio como complemento instrumental.',
        exampleReference: 'Gênesis 1:1',
      },
      {
        id: 'h1254-ctx-2',
        contextLabel: 'Renovação espiritual e histórica (Qal)',
        meaning: 'Produzir uma condição moral ou comunitária radicalmente nova.',
        usageNote: 'Empregado em paralelo poético com verbos de renovação interior ou restauração de Jerusalém.',
        exampleReference: 'Salmos 51:10',
      },
      {
        id: 'h1254-ctx-3',
        contextLabel: 'Uso físico no tronco Piel',
        meaning: 'Cortar árvores, limpar floresta ou esculpir/delimitar.',
        usageNote: 'Mostra que o significado varia conforme o binyan (tronco verbal), impedindo leitura única automática.',
        exampleReference: 'Josué 17:15',
      },
    ],
    partOfSpeech: 'Verbo',
    partOfSpeechCategory: 'Verbo',
    verbalForm: {
      applicable: true,
      binyanim: ['Qal (ativo simples)', 'Niphal (passivo)', 'Piel (intensivo/factitivo)'],
      aspectNotes: 'Ocorre no Perfeito (Qatal), Imperfeito (Yiqtol), Infinitivo e Particípio; não se confunde com termos de fabricação artesanal como יָצַר (yāṣar) ou עָשָׂה (ʿāśâ).',
    },
    morphology: {
      singular: 'בָּרָא (3ª p. masc. sing. Qal perfeito)',
      plural: 'Não aplicável como flexão nominal (verbo flexiona em pessoa, gênero e número)',
      gender: 'Flexão verbal (masculino / feminino conforme sujeito)',
      constructNotes: 'Forma lexical citada tradicionalmente na 3ª pessoa masculina singular do perfeito Qal.',
    },
    otOccurrencesCount: 54,
    otOccurrencesScopeNote: 'Contagem de referência na tradição lexicográfica massorética (sujeita à base morfológica conectada).',
    derivedWords: [
      {
        hebrewWord: 'בְּרִיאָה',
        transliteration: 'bǝrîʾâ',
        strongNumber: 'H1278',
        partOfSpeech: 'Substantivo feminino',
        relationNote: 'Coisa criada / novidade extraordinária (Nm 16:30).',
      },
    ],
    strongNumbers: ['H1254'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Moldar, produzir ou trazer à existência (Qal/Niphal); cortar ou desbastar (Piel).',
        cautionNote: 'O léxico descreve o campo semântico do verbo nos diferentes troncos, sem extrapolar sistemas filosóficos posteriores.',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'Em Gn 1:1 e Is 40:28 denota ato originador divino; em Js 17:15 refere-se ao corte de mata na herança de José.',
        cautionNote: 'O tronco verbal (binyan) e o gênero literário determinam qual sentido está ativo na frase.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'A tradição teológica frequentemente associa o uso em Qal à doutrina da criação ex nihilo.',
        cautionNote: 'Essa formulação teológica decorre da síntese sistemática de múltiplos textos, não apenas da morfologia isolada da palavra.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h1254-1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        contextExcerpt: 'Ocorrência de abertura no Pentateuco (Qal perfeito).',
      },
      {
        id: 'ref-h1254-2',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 51,
        verse: 10,
        contextExcerpt: 'Uso poético ligado à criação/renovação de um coração puro.',
      },
      {
        id: 'ref-h1254-3',
        bookId: 'isa',
        bookName: 'Isaías',
        chapter: 40,
        verse: 28,
        contextExcerpt: 'Ocorrência profética em particípio Qal designando o Criador.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Dados lexicais e contagens introdutórias de referência aberta; consulte o léxico completo após conectar a base licenciada.',
    },
  },
  {
    id: 'H1697',
    hebrewWord: 'דָּבָר',
    unpointedWord: 'דבר',
    transliteration: 'dābār',
    pronunciation: 'da-vár  ·  /dɑːˈvɑːr/',
    root: {
      consonants: 'ד - ב - ר',
      transliteration: 'd-b-r',
      status: 'attested',
      note: 'Associada ao campo verbal de falar/articular e ordenar (H1696 דִּבֶּר, dibbēr).',
    },
    lexicalDefinitions: [
      'Palavra, discurso, declaração ou mensagem articulada.',
      'Assunto, questão, coisa, causa jurídica ou acontecimento.',
    ],
    contextualMeanings: [
      {
        id: 'h1697-ctx-1',
        contextLabel: 'Comunicação profética e discurso',
        meaning: 'Mensagem ou oráculo comunicado por profetas ou mensageiros.',
        usageNote: 'Frequente na expressão construta דְּבַר־יְהוָה ("palavra do SENHOR").',
        exampleReference: 'Gênesis 15:1',
      },
      {
        id: 'h1697-ctx-2',
        contextLabel: 'Eventos históricos e fatos',
        meaning: 'Sucessos, feitos, atos ou crônicas de um reinado.',
        usageNote: 'No plural דִּבְרֵי הַיָּמִים designa anais ou crônicas dos dias.',
        exampleReference: '1 Reis 11:41',
      },
      {
        id: 'h1697-ctx-3',
        contextLabel: 'Mandamentos e termos jurídicos',
        meaning: 'Cláusula, estipulação ou preceito da aliança.',
        usageNote: 'Em Êx 34:28 e Dt 4:13 designa as "Dez Palavras" (Decálogo).',
        exampleReference: 'Deuteronômio 4:13',
      },
    ],
    partOfSpeech: 'Substantivo masculino',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Forma nominal. O verbo cognato associado (H1696, דִּבֶּר) ocorre predominantemente no tronco Piel ("falar").',
    },
    morphology: {
      singular: 'דָּבָר (absoluto) · דְּבַר (construto)',
      plural: 'דְּבָרִים (absoluto) · דִּבְרֵי (construto)',
      gender: 'Masculino',
      constructNotes: 'Redução vocálica regular no estado construto singular (dǝbar) e plural (dibrê).',
    },
    otOccurrencesCount: 1439,
    otOccurrencesScopeNote: 'Frequência aproximada de referência no Antigo Testamento hebraico.',
    derivedWords: [
      {
        hebrewWord: 'דִּבֶּר',
        transliteration: 'dibbēr',
        strongNumber: 'H1696',
        partOfSpeech: 'Verbo (Piel)',
        relationNote: 'Verbo cognato: falar, declarar, pronunciar.',
      },
    ],
    strongNumbers: ['H1697'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Unidade de fala ("palavra") ou objeto de referência/ação ("coisa", "assunto", "fato").',
        cautionNote: 'Não pressupõe automaticamente uma equivalência mística onde "palavra" e "objeto" sejam indistintos em todo texto.',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'Pode significar oráculo profético, causa forense (Êx 18:16) ou registro histórico (crônicas).',
        cautionNote: 'A sintaxe e o verbo regente indicam se o texto trata de discurso verbal ou de acontecimento.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Estudos teológicos enfatizam o caráter eficaz da palavra divina na profecia e na criação (Is 55:11; Sl 33:6).',
        cautionNote: 'Essa ênfase teológica emerge da teologia bíblica dos textos proféticos, não de uma propriedade mágica do substantivo comum.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h1697-1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 15,
        verse: 1,
        contextExcerpt: 'Fórmula de revelação em estado construto.',
      },
      {
        id: 'ref-h1697-2',
        bookId: 'deu',
        bookName: 'Deuteronômio',
        chapter: 6,
        verse: 6,
        contextExcerpt: 'Plural "estas palavras" no contexto da instrução pactual.',
      },
      {
        id: 'ref-h1697-3',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 119,
        verse: 105,
        contextExcerpt: 'Uso poético sálmico com sufixo pronominal.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Amostra documental estruturada; consultas integrais dependem da integração com o acervo no Supabase.',
    },
  },
  {
    id: 'H2617',
    hebrewWord: 'חֶסֶד',
    unpointedWord: 'חסד',
    transliteration: 'ḥesed',
    pronunciation: 'khé-sed  ·  /ˈħɛ.sɛd/',
    root: {
      consonants: 'ח - ס - ד',
      transliteration: 'ḥ-s-d',
      status: 'attested',
      note: 'Raiz atestada em relações interpessoais e pactuais no hebraico bíblico (sem extrapolações homonímicas não comprovadas).',
    },
    lexicalDefinitions: [
      'Bondade leal, fidelidade constante, misericórdia ou favor solidário.',
      'Compromisso duradouro exercido no âmbito de alianças, parentesco ou amizade.',
    ],
    contextualMeanings: [
      {
        id: 'h2617-ctx-1',
        contextLabel: 'Relações humanas e sociais',
        meaning: 'Solidariedade mútua, hospitalidade fiel ou lealdade entre aliados e familiares.',
        usageNote: 'Empregado antes mesmo de contextos cultuais formais, como entre Noemi e suas noras ou entre Davi e Jônatas.',
        exampleReference: 'Rute 1:8',
      },
      {
        id: 'h2617-ctx-2',
        contextLabel: 'Fidelidade pactual divina',
        meaning: 'Amor constante e fiel de Deus para com o povo da aliança.',
        usageNote: 'Frequentemente emparelhado com אֱמֶת (ʾĕmet, "fidelidade/verdade") e רַחֲמִים (raḥămîm, "compaixão").',
        exampleReference: 'Salmos 136:1',
      },
    ],
    partOfSpeech: 'Substantivo masculino',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Substantivo segolado masculino. Não é forma verbal.',
    },
    morphology: {
      singular: 'חֶסֶד (absoluto e construto)',
      plural: 'חֲסָדִים (absoluto) · חַסְדֵי (construto)',
      gender: 'Masculino',
      constructNotes: 'Substantivo segolado; o plural ocorre frequentemente para designar atos concretos de fidelidade.',
    },
    otOccurrencesCount: 248,
    otOccurrencesScopeNote: 'Ocorrências aproximadas do substantivo H2617 no Antigo Testamento.',
    derivedWords: [
      {
        hebrewWord: 'חָסִיד',
        transliteration: 'ḥāsîd',
        strongNumber: 'H2623',
        partOfSpeech: 'Adjetivo / Substantivo',
        relationNote: 'Aquele que pratica lealdade pactual / fiel, piedoso.',
      },
    ],
    strongNumbers: ['H2617'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Bondade solidária, favor leal ou misericórdia sustentada por compromisso relacional.',
        cautionNote: 'Nenhuma tradução portuguesa isolada ("amor", "graça", "misericórdia") cobre todo o espectro do termo.',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'Entre humanos indica reciprocidade leal; de Deus para o ser humano indica fidelidade constante que transcende o mérito imediato.',
        cautionNote: 'Observar sempre quem é o agente e quem é o destinatário na oração.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Na teologia da aliança, חֶסֶד tornou-se categoria central para descrever o caráter pactual divino em Êx 34:6 e Os 6:6.',
        cautionNote: 'O peso teológico do termo resulta da repetição canônica em textos litúrgicos e proféticos, não de etimologia oculta.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h2617-1',
        bookId: 'rut',
        bookName: 'Rute',
        chapter: 1,
        verse: 8,
        contextExcerpt: 'Uso interpessoal em contexto familiar.',
      },
      {
        id: 'ref-h2617-2',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 136,
        verse: 1,
        contextExcerpt: 'Refrão litúrgico sobre o amor leal permanente.',
      },
      {
        id: 'ref-h2617-3',
        bookId: 'hos',
        bookName: 'Oseias',
        chapter: 6,
        verse: 6,
        contextExcerpt: 'Paralelo profético entre חֶסֶד e conhecimento de Deus.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Entrada demonstrativa fiel à lexicografia padrão, sem invenção de etimologias.',
    },
  },
  {
    id: 'H7965',
    hebrewWord: 'שָׁלוֹם',
    unpointedWord: 'שלום',
    transliteration: 'šālôm',
    pronunciation: 'sha-lôm  ·  /ʃɑːˈloːm/',
    root: {
      consonants: 'שׁ - ל - ם',
      transliteration: 'š-l-m',
      status: 'attested',
      note: 'Relacionada semanticamente à noção de inteireza, completude e restauração.',
    },
    lexicalDefinitions: [
      'Completude, integridade, bem-estar ou prosperidade saudável.',
      'Paz, concórdia, ausência de guerra ou relação pacificada; fórmula de saudação.',
    ],
    contextualMeanings: [
      {
        id: 'h7965-ctx-1',
        contextLabel: 'Bem-estar físico e social',
        meaning: 'Estar são e salvo, em segurança ou com saúde preservada.',
        usageNote: 'Usado em perguntas cotidianas sobre o bem-estar de pessoas ou rebanhos.',
        exampleReference: 'Gênesis 29:6',
      },
      {
        id: 'h7965-ctx-2',
        contextLabel: 'Trégua, aliança e paz política',
        meaning: 'Relações pacíficas ou tratado entre povos e governantes.',
        usageNote: 'Em contraste direto com מִלְחָמָה (milḥāmâ, "guerra").',
        exampleReference: '1 Reis 5:12',
      },
      {
        id: 'h7965-ctx-3',
        contextLabel: 'Bênção sacerdotal e esperança escatológica',
        meaning: 'Plenitude de paz concedida pela bênção divina.',
        usageNote: 'Presente na bênção araônica de Nm 6:26.',
        exampleReference: 'Números 6:26',
      },
    ],
    partOfSpeech: 'Substantivo masculino',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Forma nominal. O verbo da mesma raiz (שָׁלֵם, H7999) ocorre em Qal ("estar completo/em paz") e Piel ("restituir/pagar").',
    },
    morphology: {
      singular: 'שָׁלוֹם (absoluto e construto)',
      plural: 'שְׁלוֹמִים (raro, em contexto de pazes/aliados)',
      gender: 'Masculino',
      constructNotes: 'Frequente com preposições לְשָׁלוֹם ("em paz") e sufixos pronominais.',
    },
    otOccurrencesCount: 237,
    otOccurrencesScopeNote: 'Ocorrências de referência do substantivo H7965 no Antigo Testamento.',
    derivedWords: [
      {
        hebrewWord: 'שָׁלֵם',
        transliteration: 'šālēm',
        strongNumber: 'H8003',
        partOfSpeech: 'Adjetivo',
        relationNote: 'Íntegro, completo, pacífico (ex.: coração íntegro).',
      },
    ],
    strongNumbers: ['H7965'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Inteireza, saúde, segurança, concórdia ou ausência de hostilidade.',
        cautionNote: 'Em vários versos cotidianos equivale simplesmente a "bem-estar" ou "tudo bem", sem carga escatológica.',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'Vai desde saudação diplomática ou familiar até tratados políticos e bênçãos cúlticas.',
        cautionNote: 'Evitar projetar a acepção máxima de "plenitude cósmica" em relatos estritamente diplomáticos ou domésticos.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Nos profetas (Is 9:6; Jr 29:11), torna-se síntese da restauração justa sob o governo divino.',
        cautionNote: 'Construção teológica fundamentada na teologia profética, distinta do sentido comum de saudação.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h7965-1',
        bookId: 'num',
        bookName: 'Números',
        chapter: 6,
        verse: 26,
        contextExcerpt: 'Clímax da bênção sacerdotal no Pentateuco.',
      },
      {
        id: 'ref-h7965-2',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 122,
        verse: 6,
        contextExcerpt: 'Súplica pela paz de Jerusalém.',
      },
      {
        id: 'ref-h7965-3',
        bookId: 'jer',
        bookName: 'Jeremias',
        chapter: 29,
        verse: 11,
        contextExcerpt: 'Contraste entre planos de paz/bem-estar e calamidade.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Amostra demonstrativa estruturada aguardando base lexical completa.',
    },
  },
  {
    id: 'H7307',
    hebrewWord: 'רוּחַ',
    unpointedWord: 'רוח',
    transliteration: 'rûaḥ',
    pronunciation: 'rú-akh  ·  /ˈruː.aħ/',
    root: {
      consonants: 'ר - ו - ח',
      transliteration: 'r-w-ḥ',
      status: 'primary',
      note: 'Substantivo primário associado ao movimento do ar, sopro e espaço aberto.',
    },
    lexicalDefinitions: [
      'Vento, brisa, sopro atmosférico ou direção cardeal.',
      'Fôlego, respiração vital que anima seres viventes.',
      'Ânimo, disposição interior, coragem ou espírito humano.',
      'Espírito divino atuante na criação, profecia e governo.',
    ],
    contextualMeanings: [
      {
        id: 'h7307-ctx-1',
        contextLabel: 'Fenômeno meteorológico',
        meaning: 'Vento forte, brisa da tarde ou vento leste.',
        usageNote: 'Quando acompanhado de adjetivos direcionais ou meteorológicos (ex.: vento oriental).',
        exampleReference: 'Êxodo 10:13',
      },
      {
        id: 'h7307-ctx-2',
        contextLabel: 'Psicologia e disposição humana',
        meaning: 'Estado de ânimo, vigor, paciência ou abatimento.',
        usageNote: 'Ex.: "espírito abatido" ou "espírito sábio" na literatura sapiencial.',
        exampleReference: 'Provérbios 16:32',
      },
      {
        id: 'h7307-ctx-3',
        contextLabel: 'Ação do Espírito de Deus',
        meaning: 'Presença e poder vivificador ou profético de Deus.',
        usageNote: 'Frequente em construções como רוּחַ אֱלֹהִים ou רוּחַ יְהוָה.',
        exampleReference: 'Gênesis 1:2',
      },
    ],
    partOfSpeech: 'Substantivo feminino (uso ocasional masculino)',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Forma nominal; a vogal "a" final (patach furtivo) antes da gutural ח não altera a classe nominal.',
    },
    morphology: {
      singular: 'רוּחַ (absoluto e construto)',
      plural: 'רוּחוֹת (absoluto e construto)',
      gender: 'Predominantemente feminino; ocasionalmente concordância masculina',
      constructNotes: 'Em Gn 1:2 concorda com o particípio feminino מְרַחֶפֶת (mǝraḥepet).',
    },
    otOccurrencesCount: 378,
    otOccurrencesScopeNote: 'Ocorrências de referência do termo hebraico H7307 no Antigo Testamento.',
    derivedWords: [
      {
        hebrewWord: 'רֵיחַ',
        transliteration: 'rêaḥ',
        strongNumber: 'H7381',
        partOfSpeech: 'Substantivo masculino',
        relationNote: 'Odor, aroma, fragrância (mesma base consonantal ר-ו-ח).',
      },
    ],
    strongNumbers: ['H7307'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Ar em movimento ("vento"), respiração ("fôlego"), disposição interna ("ânimo") ou espírito.',
        cautionNote: 'Termo polissêmico clássico; o sentido não pode ser fixado sem o contexto imediato.',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'Em Ezequiel 37 joga intencionalmente com os três sentidos (espírito, fôlego e ventos) dentro da mesma visão.',
        cautionNote: 'A escolha de tradução ("vento", "sopro" ou "Espírito") reflete decisão contextual do tradutor.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Na teologia bíblica e sistemática, textos como Gn 1:2 e Sl 104:30 fundamentam a doutrina do Espírito de Deus.',
        cautionNote: 'Distinguir cuidadosamente o nível pneumatológico pleno de usos estritamente meteorológicos ou antropológicos.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h7307-1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 2,
        contextExcerpt: 'רוּחַ אֱלֹהִים sobre a face das águas.',
      },
      {
        id: 'ref-h7307-2',
        bookId: 'ecc',
        bookName: 'Eclesiastes',
        chapter: 12,
        verse: 7,
        contextExcerpt: 'Retorno do fôlego/espírito a Deus na literatura sapiencial.',
      },
      {
        id: 'ref-h7307-3',
        bookId: 'ezk',
        bookName: 'Ezequiel',
        chapter: 37,
        verse: 9,
        contextExcerpt: 'Jogo contextual explícito entre fôlego vital e os quatro ventos.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Entrada demonstrativa com distinção lexical/contextual documentada.',
    },
  },
  {
    id: 'H1285',
    hebrewWord: 'בְּרִית',
    unpointedWord: 'ברית',
    transliteration: 'bǝrît',
    pronunciation: 'be-rít  ·  /bəˈriːt/',
    root: {
      consonants: 'Indeterminada / debatida',
      transliteration: 'Não fixada consensualmente',
      status: 'debated',
      note: 'A etimologia primária de בְּרִית é debatida na filologia semítica (ligações propostas com "comer juntos", "vínculo/laço" ou "escolher/ver" não são consensuais). Nenhuma etimologia especulativa é assumida.',
    },
    lexicalDefinitions: [
      'Aliança, pacto ou tratado solene estabelecido entre duas partes.',
      'Compromisso unilateral ou bilateral garantido por juramento.',
    ],
    contextualMeanings: [
      {
        id: 'h1285-ctx-1',
        contextLabel: 'Tratados humanos e sociais',
        meaning: 'Acordo de paz, amizade ou aliança política entre indivíduos ou nações.',
        usageNote: 'Frequentemente acompanhado do verbo כָּרַת (kārat, "cortar/selar" uma aliança).',
        exampleReference: 'Gênesis 21:27',
      },
      {
        id: 'h1285-ctx-2',
        contextLabel: 'Aliança divina no Pentateuco e Profetas',
        meaning: 'Arranjo pactual estabelecido por Deus com Noé, Abraão, Israel ou a casa de Davi.',
        usageNote: 'Pode enfatizar promessa garantida (Gn 9; 15) ou estipulações mútuas (Êx 19–24).',
        exampleReference: 'Jeremias 31:31',
      },
    ],
    partOfSpeech: 'Substantivo feminino',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Forma nominal feminina.',
    },
    morphology: {
      singular: 'בְּרִית (absoluto e construto)',
      plural: 'Não atestado no plural padrão no Antigo Testamento hebraico (formas plurais pertencem ao hebraico pós-bíblico)',
      gender: 'Feminino',
      constructNotes: 'Aparece regularmente em cadeias construtas como אֲרוֹן הַבְּרִית ("arca da aliança").',
    },
    otOccurrencesCount: 287,
    otOccurrencesScopeNote: 'Ocorrências aproximadas no Antigo Testamento.',
    derivedWords: [],
    strongNumbers: ['H1285'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Pacto, tratado ou aliança obrigatória.',
        cautionNote: 'O significado é determinado pelo uso documental em textos bíblicos e tratados do Antigo Oriente Próximo, não por uma suposta etimologia oculta.',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'O caráter simétrico ou assimétrico do pacto depende da narrativa e das fórmulas jurídicas que acompanham o termo.',
        cautionNote: 'Verbos como כָּרַת ("cortar"), הֵקִים ("confirmar/estabelecer") e שָׁמַר ("guardar") definem a nuance contextual.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Sistemas de teologia bíblica organizam as Escrituras em torno da sucessão das alianças (noética, abraâmica, sinaítica, davídica e nova aliança).',
        cautionNote: 'A articulação entre "aliança de obras" e "aliança da graça" é construção teológica posterior, não dado lexical do substantivo.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h1285-1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 9,
        verse: 9,
        contextExcerpt: 'Estabelecimento da aliança com Noé e toda carne.',
      },
      {
        id: 'ref-h1285-2',
        bookId: 'jer',
        bookName: 'Jeremias',
        chapter: 31,
        verse: 31,
        contextExcerpt: 'Promessa profética da nova aliança (בְּרִית חֲדָשָׁה).',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Origem etimológica mantida explicitamente como debatida conforme rigor filológico.',
    },
  },
  {
    id: 'H8451',
    hebrewWord: 'תּוֹרָה',
    unpointedWord: 'תורה',
    transliteration: 'tôrâ',
    pronunciation: 'to-rá  ·  /toːˈrɑː/',
    root: {
      consonants: 'י - ר - ה',
      transliteration: 'y-r-h',
      status: 'attested',
      note: 'Derivada do verbo יָרָה (yārâ, H3384), que no tronco Hiphil significa "apontar, dirigir, instruir, ensinar".',
    },
    lexicalDefinitions: [
      'Instrução, ensino, orientação ou direção autoritativa.',
      'Preceito, estatuto jurídico ou corpo de leis reveladas.',
    ],
    contextualMeanings: [
      {
        id: 'h8451-ctx-1',
        contextLabel: 'Instrução parental ou sapiencial',
        meaning: 'Ensino educativo transmitido por pai, mãe ou sábios.',
        usageNote: 'Em Provérbios ocorre em paralelo com מִצְוָה ("mandamento") e מוּסָר ("disciplina/instrução").',
        exampleReference: 'Provérbios 1:8',
      },
      {
        id: 'h8451-ctx-2',
        contextLabel: 'Regulamento ritual ou jurídico',
        meaning: 'Norma específica sobre ofertas, pureza ou decisões sacerdotais.',
        usageNote: 'Fórmula típica em Levítico: "Esta é a instrução/lei (תּוֹרַת) do holocausto".',
        exampleReference: 'Levítico 6:9',
      },
      {
        id: 'h8451-ctx-3',
        contextLabel: 'Corpo canônico mosaico',
        meaning: 'O conjunto da instrução escrita associada a Moisés.',
        usageNote: 'Frequente em expressões como סֵפֶר הַתּוֹרָה ("livro da instrução/lei").',
        exampleReference: 'Salmos 1:2',
      },
    ],
    partOfSpeech: 'Substantivo feminino',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Substantivo feminino com prefixo תּ־ indicando resultado ou instrumento de instrução.',
    },
    morphology: {
      singular: 'תּוֹרָה (absoluto) · תּוֹרַת (construto)',
      plural: 'תּוֹרוֹת / תּוֹרֹת (absoluto e construto)',
      gender: 'Feminino',
      constructNotes: 'Terminação feminina regular -â que muda para -at no estado construto.',
    },
    otOccurrencesCount: 220,
    otOccurrencesScopeNote: 'Ocorrências de referência do substantivo H8451 no Antigo Testamento.',
    derivedWords: [
      {
        hebrewWord: 'יָרָה',
        transliteration: 'yārâ (Hiphil: hôrâ)',
        strongNumber: 'H3384',
        partOfSpeech: 'Verbo',
        relationNote: 'Verbo-raiz associado: atirar/lançar (Qal); apontar, ensinar, instruir (Hiphil).',
      },
    ],
    strongNumbers: ['H8451'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Instrução orientadora, ensino ou prescrição normativa.',
        cautionNote: 'A tradução grega antiga (νόμος, nomos) reduziu frequentemente o sentido de "instrução" ao aspecto jurídico de "lei".',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'Pode designar conselho doméstico (Pv 1:8), regra litúrgica (Lv 6) ou o livro da aliança (Js 1:8).',
        cautionNote: 'Verificar o contexto sapiencial, cúltico ou canônico antes de traduzir automaticamente como "código legal".',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Na tradição judaica e cristã, o termo assumiu papel estruturante na definição do cânon (Pentateuco) e no debate entre lei e graça.',
        cautionNote: 'As categorias polêmicas posteriores sobre "legalismo" não pertencem ao conteúdo lexical primário de תּוֹרָה.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h8451-1',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 1,
        verse: 2,
        contextExcerpt: 'Meditação na instrução/lei do SENHOR.',
      },
      {
        id: 'ref-h8451-2',
        bookId: 'pro',
        bookName: 'Provérbios',
        chapter: 3,
        verse: 1,
        contextExcerpt: 'Uso sapiencial com sentido de ensino paterno.',
      },
      {
        id: 'ref-h8451-3',
        bookId: 'isa',
        bookName: 'Isaías',
        chapter: 2,
        verse: 3,
        contextExcerpt: 'Instrução que procede de Sião entre as nações.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Entrada demonstrativa estruturada com distinção entre sentido lexical e recepção histórica.',
    },
  },
  {
    id: 'H0430',
    hebrewWord: 'אֱלֹהִים',
    unpointedWord: 'אלהים',
    transliteration: 'ʾĕlōhîm',
    pronunciation: 'e-lo-hím  ·  /ʔɛ.loːˈhiːm/',
    root: {
      consonants: 'א - ל - ה (etimologia debatida)',
      transliteration: 'ʾ-l-h',
      status: 'debated',
      note: 'A origem etimológica última de ʾēl / ʾĕlōah / ʾĕlōhîm (ex.: força, poder ou proeminência) é objeto de debate na filologia semítica comparada; não se afirma etimologia especulativa.',
    },
    lexicalDefinitions: [
      'Deus (quando usado com verbos e adjetivos no singular para o Deus de Israel).',
      'Deuses ou divindades estrangeiras (quando usado em sentido plural).',
      'Em contextos raros, seres celestes ou juízes/autoridades representativas.',
    ],
    contextualMeanings: [
      {
        id: 'h0430-ctx-1',
        contextLabel: 'O Deus único de Israel (concordância singular)',
        meaning: 'Designação do Criador e Deus de Israel.',
        usageNote: 'Apesar da terminação morfológica em -îm, rege verbos e adjetivos no singular (ex.: Gn 1:1, בָּרָא אֱלֹהִים).',
        exampleReference: 'Gênesis 1:1',
      },
      {
        id: 'h0430-ctx-2',
        contextLabel: 'Divindades das nações (concordância plural)',
        meaning: 'Deuses outros ou ídolos em contraste com o Deus de Israel.',
        usageNote: 'Comum na expressão אֱלֹהִים אֲחֵרִים ("outros deuses").',
        exampleReference: 'Êxodo 20:3',
      },
    ],
    partOfSpeech: 'Substantivo masculino (forma plural)',
    partOfSpeechCategory: 'Substantivo',
    verbalForm: {
      applicable: false,
      binyanim: [],
      aspectNotes: 'Forma nominal; a concordância verbal no texto decide entre referência singular ou plural.',
    },
    morphology: {
      singular: 'Forma singular correspondente atestada em poesia: אֱלוֹהַּ (ʾĕlôah, H0433)',
      plural: 'אֱלֹהִים (absoluto) · אֱלֹהֵי (construto)',
      gender: 'Masculino (morfologia plural de majestade/intensidade ou plural numérico conforme contexto)',
      constructNotes: 'Em estado construto forma אֱלֹהֵי יִשְׂרָאֵל ("Deus de Israel").',
    },
    otOccurrencesCount: 2602,
    otOccurrencesScopeNote: 'Ocorrências de referência no Antigo Testamento hebraico (incluindo usos singulares e plurais).',
    derivedWords: [
      {
        hebrewWord: 'אֱלוֹהַּ',
        transliteration: 'ʾĕlôah',
        strongNumber: 'H0433',
        partOfSpeech: 'Substantivo masculino singular',
        relationNote: 'Forma singular empregada sobretudo em poesia (ex.: Livro de Jó).',
      },
      {
        hebrewWord: 'אֵל',
        transliteration: 'ʾēl',
        strongNumber: 'H0410',
        partOfSpeech: 'Substantivo masculino',
        relationNote: 'Termo semítico antigo para "deus / Deus" em compostos e poesia.',
      },
    ],
    strongNumbers: ['H0430', 'H0433'],
    senseComparison: [
      {
        dimension: 'lexical',
        title: 'Significado Lexical',
        summary: 'Termo genérico para divindade ("Deus" ou "deuses") no hebraico bíblico e cognatos semíticos.',
        cautionNote: 'A forma plural -îm em hebraico também ocorre em outros substantivos de abstração ou majestade (ex.: חַיִּים, "vida").',
      },
      {
        dimension: 'contextual',
        title: 'Uso Contextual',
        summary: 'A concordância gramatical (verbo no singular vs. adjetivo no plural) identifica imediatamente se significa o Deus único ou divindades plurais.',
        cautionNote: 'Analisar sempre o verbo e os pronomes anexos na cláusula.',
      },
      {
        dimension: 'theological',
        title: 'Interpretação Teológica',
        summary: 'Leituras apologéticas antigas viram na terminação -îm um indício da Trindade, embora gramáticos modernos a classifiquem como plural de majestade/intensidade.',
        cautionNote: 'A doutrina teológica apoia-se no conjunto da revelação bíblica, não em um argumento morfológico isolado sobre a terminação -îm.',
      },
    ],
    verseReferences: [
      {
        id: 'ref-h0430-1',
        bookId: 'gen',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        contextExcerpt: 'Concordância com verbo no singular (בָּרָא).',
      },
      {
        id: 'ref-h0430-2',
        bookId: 'exo',
        bookName: 'Êxodo',
        chapter: 20,
        verse: 3,
        contextExcerpt: 'Uso no plural em "outros deuses".',
      },
      {
        id: 'ref-h0430-3',
        bookId: 'psa',
        bookName: 'Salmos',
        chapter: 82,
        verse: 1,
        contextExcerpt: 'Uso duplo contrastivo no mesmo versículo.',
      },
    ],
    lexicalSource: {
      sourceName: 'Estrutura demonstrativa Dalet · Referência aberta OSHB / Brown-Driver-Briggs (Domínio Público)',
      licenseType: 'Base demonstrativa acadêmica (aguardando conexão completa via Supabase)',
      isDemonstrativeSpecimen: true,
      verificationNote: 'Distingue morfologia gramatical, consenso filológico e interpretações teológicas posteriores.',
    },
  },
];

function matchesEntry(
  entry: HebrewLexiconEntry,
  query: HebrewLexiconQuery,
): boolean {
  if (
    query.partOfSpeech !== 'ALL' &&
    entry.partOfSpeechCategory !== query.partOfSpeech
  ) {
    return false;
  }

  const rawTerm = query.term.trim();
  if (!rawTerm) return true;

  const strippedTerm = stripHebrewNiqqud(rawTerm);
  const latinTerm = normalizeLatin(rawTerm);
  const strongCandidate = rawTerm.toUpperCase().replace(/^H0*/, 'H');

  switch (query.mode) {
    case 'hebrew':
      return (
        entry.hebrewWord.includes(rawTerm) ||
        entry.unpointedWord.includes(strippedTerm) ||
        entry.root.consonants.replace(/\s*-\s*/g, '').includes(strippedTerm)
      );

    case 'transliteration':
      return (
        normalizeLatin(entry.transliteration).includes(latinTerm) ||
        normalizeLatin(entry.root.transliteration).includes(latinTerm) ||
        normalizeLatin(entry.pronunciation).includes(latinTerm)
      );

    case 'portuguese': {
      const defs = entry.lexicalDefinitions.map(normalizeLatin).join(' ');
      const ctx = entry.contextualMeanings
        .map((c) => `${normalizeLatin(c.meaning)} ${normalizeLatin(c.contextLabel)}`)
        .join(' ');
      return defs.includes(latinTerm) || ctx.includes(latinTerm);
    }

    case 'strong': {
      const normalizedQueryNum = rawTerm.toUpperCase().replace(/^H/, '').replace(/^0+/, '');
      return entry.strongNumbers.some((code) => {
        const normalizedCodeNum = code.toUpperCase().replace(/^H/, '').replace(/^0+/, '');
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
      const hebrewHit =
        entry.hebrewWord.includes(rawTerm) ||
        entry.unpointedWord.includes(strippedTerm);
      const translitHit = normalizeLatin(entry.transliteration).includes(latinTerm);
      const ptHit =
        entry.lexicalDefinitions.some((d) => normalizeLatin(d).includes(latinTerm)) ||
        entry.contextualMeanings.some(
          (c) =>
            normalizeLatin(c.meaning).includes(latinTerm) ||
            normalizeLatin(c.contextLabel).includes(latinTerm),
        );
      return strongHit || hebrewHit || translitHit || ptHit;
    }
  }
}

/**
 * FALLBACK APENAS — acervo demonstrativo (8 verbetes). Usado somente quando
 * o Supabase NÃO está configurado ou quando a RPC falha. A fonte primária
 * é a base Strong real (`strong_entries`, 14.197 verbetes) via RPC
 * `dalet_hebrew_lexicon_search`. Ver AJUSTE-BASE-NOVA.md.
 */
function searchDemonstrativeEntries(
  query: HebrewLexiconQuery,
  notice: string,
  supabaseConnected: boolean,
): HebrewLexiconSearchResponse {
  const filtered = DEMONSTRATIVE_HEBREW_LEXICON.filter((entry) =>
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
 * Normaliza um verbete vindo da RPC: a base real nem sempre traz
 * pronúncia (a fonte grega/hebraica de Strong não a inclui em todos os
 * casos) — exibir 'Pronúncia não informada' em vez de vazio. A raiz
 * vazia com status 'debated' e o aviso de definição em inglês já vêm
 * da RPC e são preservados como estão (nada é inventado aqui).
 */
function normalizeRpcEntry(entry: HebrewLexiconEntry): HebrewLexiconEntry {
  return {
    ...entry,
    pronunciation: entry.pronunciation?.trim()
      ? entry.pronunciation
      : 'Pronúncia não informada',
  };
}

/**
 * Provedor independente e otimizado do Léxico Hebraico:
 * - Usa RPC paginada no Supabase (`dalet_hebrew_lexicon_search`) quando configurado;
 * - Caso contrário, consulta somente o acervo demonstrativo de referência aberta,
 *   com identificação explícita da fonte e sem inventar verbetes não cadastrados.
 */
export function createHebrewLexiconProvider(): HebrewLexiconProvider {
  const cache = new HebrewLexiconCache();

  for (const specimen of DEMONSTRATIVE_HEBREW_LEXICON) {
    cache.setEntry(specimen);
  }

  return {
    providerName: 'Léxico Hebraico Dalet (Supabase RPC / Acervo Aberto)',

    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async searchEntries(
      query: HebrewLexiconQuery,
    ): Promise<HebrewLexiconSearchResponse> {
      const cached = cache.getSearch(query);
      if (cached) return cached;

      const config = readSupabaseConfig();

      if (config) {
        const offset = (Math.max(1, query.page) - 1) * query.pageSize;
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_hebrew_lexicon_search`,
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
            items?: HebrewLexiconEntry[];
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

          const response: HebrewLexiconSearchResponse = {
            status: 'ready',
            supabaseConnected: true,
            totalCount,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
            fromCache: false,
            items,
            notice: `${totalCount} entrada(s) localizadas na base lexical conectada.`,
          };

          cache.setSearch(query, response);
          return response;
        } catch {
          // Falha de rede: fallback para o acervo demonstrativo.
          const fallback = searchDemonstrativeEntries(
            query,
            'Falha de rede ao consultar a base lexical hebraica no Supabase; exibindo acervo demonstrativo como fallback.',
            true,
          );
          cache.setSearch(query, fallback);
          return fallback;
        }
      }

      const response = searchDemonstrativeEntries(
        query,
        'Exibindo acervo demonstrativo de referência aberta (OSHB / BDB domínio público). A consulta completa dos ~8.674 verbetes será ativada com a integração ao Supabase.',
        false,
      );

      cache.setSearch(query, response);
      return response;
    },

    async getEntryById(idOrStrong: string): Promise<HebrewLexiconEntry | null> {
      const cached = cache.getEntry(idOrStrong);
      // O cache é pré-carregado com as amostras demonstrativas: quando a
      // base real está configurada, uma entrada demonstrativa em cache
      // NÃO vale — a RPC precisa ser consultada primeiro.
      const supabaseConfigured = readSupabaseConfig() !== null;
      if (cached && (!supabaseConfigured || !cached.lexicalSource.isDemonstrativeSpecimen)) {
        return cached;
      }

      const normalized = idOrStrong.trim().toUpperCase();

      // Fonte primária: base Strong real via RPC (busca por código).
      if (supabaseConfigured) {
        const config = readSupabaseConfig();
        if (config) {
          try {
            const res = await fetch(
              `${config.url}/rest/v1/rpc/dalet_hebrew_lexicon_search`,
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
                items?: HebrewLexiconEntry[];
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
              // gregos nunca atribuídos): null honesto, sem cair no demo.
              return null;
            }
          } catch {
            // RPC indisponível: segue para o fallback demonstrativo.
          }
        }
      }

      const found = DEMONSTRATIVE_HEBREW_LEXICON.find(
        (item) =>
          item.id.toUpperCase() === normalized ||
          item.strongNumbers.some((s) => s.toUpperCase() === normalized),
      );
      return found ?? null;
    },
  };
}
