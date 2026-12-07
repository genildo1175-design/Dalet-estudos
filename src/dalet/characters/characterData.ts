import type { BiblicalCharacterEntry, CharacterCategory } from './contracts';

export const CHARACTER_CATEGORY_LABELS: Record<
  Exclude<CharacterCategory, 'todas'>,
  string
> = {
  patriarcas: 'Patriarcas',
  profetas: 'Profetas',
  reis: 'Reis',
  sacerdotes: 'Sacerdotes',
  juizes: 'Juízes',
  apostolos: 'Apóstolos',
  discipulos: 'Discípulos',
  mulheres: 'Mulheres da Bíblia',
  governantes_estrangeiros: 'Governantes estrangeiros',
  personagens_historicos: 'Personagens históricos',
};

/**
 * Catálogo acadêmico de personagens bíblicos.
 * Etimologias incertas ou não documentadas são explicitamente sinalizadas como tal.
 */
export const BIBLICAL_CHARACTERS: BiblicalCharacterEntry[] = [
  // === 1. PATRIARCAS ===
  {
    id: 'abraao',
    name: 'Abraão (Abrão)',
    categories: ['patriarcas', 'profetas'],
    originalName: {
      script: 'אַבְרָהָם / אַבְרָם',
      transliteration: 'ʾAbrāhām / ʾAbrām',
      language: 'Hebraico',
      strongCode: 'H85 / H87',
    },
    nameMeaning:
      'Abrão: "pai exaltado" ou "o pai é excelso"; Abraão: interpretado em Gênesis 17:5 como "pai de uma multidão de nações".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período Patriarcal (início do 2º milênio a.C., datação discutida)',
    locations: ['Ur dos Caldeus', 'Harã', 'Siquém', 'Betel', 'Hebrom (Manre)', 'Berseba', 'Egito'],
    summary:
      'Patriarca originário da linhagem de Sem e Tera, destinatário das promessas de terra, descendência e bênção em Gênesis 12–25.',
    historicalContext:
      'Inserido no contexto seminômade do Crescente Fértil (Mesopotâmia, Canaã e Egito), com contratos de aliança, poços e sepultamento documentados em Hebrom.',
    genealogySummary:
      'Filho de Tera, descendente de Sem (Gn 11:10–27); pai de Ismael (com Agar), Isaque (com Sara) e seis filhos com Quetura.',
    family: {
      parents: [{ name: 'Tera', role: 'Pai' }],
      spouses: [
        { name: 'Sara (Sarai)', role: 'Esposa principal', linkedCharacterId: 'sara' },
        { name: 'Agar', role: 'Serva egípcia / concubina' },
        { name: 'Quetura', role: 'Esposa posterior (Gn 25:1)' },
      ],
      siblings: [
        { name: 'Naor', role: 'Irmão' },
        { name: 'Harã', role: 'Irmão (pai de Ló)' },
      ],
      children: [
        { name: 'Ismael', role: 'Filho (com Agar)' },
        { name: 'Isaque', role: 'Filho da promessa', linkedCharacterId: 'jaco' },
        { name: 'Zinrá, Jocsã, Medã, Midiã, Isbaque e Suá', role: 'Filhos com Quetura' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Partida de Ur e Harã',
        description: 'Migra de Ur para Harã com Tera e depois para Canaã aos 75 anos.',
        reference: 'Gênesis 11:31–12:5',
      },
      {
        orderLabel: '2',
        title: 'Aliança e mudança de nome',
        description: 'Abrão recebe o nome Abraão e o sinal da circuncisão aos 99 anos.',
        reference: 'Gênesis 17:1–14',
      },
      {
        orderLabel: '3',
        title: 'Nascimento de Isaque e prova no Moriá',
        description: 'Isaque nasce quando Abraão tinha 100 anos; episódio do monte Moriá.',
        reference: 'Gênesis 21:5; 22:1–18',
      },
      {
        orderLabel: '4',
        title: 'Morte e sepultamento em Macpela',
        description: 'Morre aos 175 anos e é sepultado por Isaque e Ismael em Hebrom.',
        reference: 'Gênesis 25:7–10',
      },
    ],
    relatedEvents: [
      'Chamado em Harã e entrada em Canaã',
      'Aliança de Gênesis 15 e 17',
      'Encontro com Melquisedeque em Salém',
      'Intercessão por Sodoma e nascimento de Isaque',
    ],
    relatedCharacters: [
      { name: 'Sara', relationship: 'Esposa', linkedCharacterId: 'sara' },
      { name: 'Ló', relationship: 'Sobrinho residente em Sodoma' },
      { name: 'Melquisedeque', relationship: 'Rei de Salém e sacerdote do Deus Altíssimo' },
    ],
    similarNames: [
      {
        name: 'Abrão (nome anterior)',
        distinction: 'Forma original do nome do mesmo patriarca antes de Gênesis 17:5.',
        reference: 'Gênesis 11:26–17:5',
      },
      {
        name: 'Abirão',
        distinction: 'Filho de Eliabe (tribo de Rúben) na rebelião de Corá, ou primogênito de Hiel.',
        reference: 'Números 16:1; 1 Reis 16:34',
      },
    ],
    references: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 12, verse: 1, note: 'Chamado inicial de Abrão' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 17, verse: 5, note: 'Mudança para Abraão' },
      { bookId: 'rom', bookName: 'Romanos', chapter: 4, verse: 3, note: 'Recepção paulina da fé de Abraão' },
    ],
  },
  {
    id: 'jaco',
    name: 'Jacó (Israel)',
    categories: ['patriarcas'],
    originalName: {
      script: 'יַעֲקֹב / יִשְׂרָאֵל',
      transliteration: 'Yaʿăqōb / Yiśrāʾēl',
      language: 'Hebraico',
      strongCode: 'H3290 / H3478',
    },
    nameMeaning:
      'Jacó: associado em Gênesis 25:26 a "o que segura o calcanhar" (ʿāqēb) e em 27:36 a "suplantar"; Israel: interpretado em Gênesis 32:28 como "lutou/prevaleceu com Deus".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período Patriarcal',
    locations: ['Berseba', 'Betel', 'Padã-Arã (Harã)', 'Peniel', 'Siquém', 'Hebrom', 'Gósen (Egito)'],
    summary:
      'Filho de Isaque e Rebeca, pai dos doze filhos que dão origem às doze tribos de Israel.',
    historicalContext:
      'Reflete os costumes familiares patriarcais da alta Mesopotâmia (Padã-Arã) e a fixação final de sua descendência no delta oriental do Egito (Gósen).',
    genealogySummary:
      'Neto de Abraão, filho de Isaque e Rebeca, irmão gêmeo de Esaú; pai de doze filhos e de Diná.',
    family: {
      parents: [
        { name: 'Isaque', role: 'Pai' },
        { name: 'Rebeca', role: 'Mãe' },
      ],
      spouses: [
        { name: 'Lia', role: 'Esposa' },
        { name: 'Raquel', role: 'Esposa' },
        { name: 'Bila e Zilpa', role: 'Servas / concubinas' },
      ],
      siblings: [{ name: 'Esaú (Edom)', role: 'Irmão gêmeo' }],
      children: [
        { name: 'José', role: 'Filho (com Raquel)', linkedCharacterId: 'jose-egito' },
        { name: 'Rúben, Simeão, Levi, Judá, Issacar, Zebulom e Diná', role: 'Filhos com Lia' },
        { name: 'Dã, Naftali, Gade, Aser e Benjamim', role: 'Demais filhos das tribos' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Nascimento e primogenitura',
        description: 'Nasce segurando o calcanhar de Esaú; adquire o direito de primogenitura.',
        reference: 'Gênesis 25:26–34',
      },
      {
        orderLabel: '2',
        title: 'Visão em Betel e exílio em Padã-Arã',
        description: 'Sonho da escada em Betel e vinte anos de serviço junto a Labão.',
        reference: 'Gênesis 28:10–22; 31:41',
      },
      {
        orderLabel: '3',
        title: 'Luta no Jaboque e nome Israel',
        description: 'No vau do Jaboque (Peniel), recebe o nome Israel antes de reencontrar Esaú.',
        reference: 'Gênesis 32:24–30',
      },
      {
        orderLabel: '4',
        title: 'Descida ao Egito e bênção às tribos',
        description: 'Migra ao Egito aos 130 anos; abençoa os filhos e morre aos 147 anos.',
        reference: 'Gênesis 47:9, 28; 49:1–33',
      },
    ],
    relatedEvents: [
      'Sonho da escada em Betel',
      'Casamento com Lia e Raquel',
      'Luta em Peniel',
      'Mudança para o Egito durante a fome',
    ],
    relatedCharacters: [
      { name: 'José do Egito', relationship: 'Filho amado e governador no Egito', linkedCharacterId: 'jose-egito' },
      { name: 'Sara', relationship: 'Avó paterna', linkedCharacterId: 'sara' },
    ],
    similarNames: [
      {
        name: 'Tiago (Iákōbos no grego)',
        distinction: 'No grego do Novo Testamento, o nome Tiago (ex: Tiago filho de Zebedeu) é a forma helenizada de Jacó (Iákōbos).',
        reference: 'Mateus 4:21; Tiago 1:1',
        linkedCharacterId: 'tiago-zebedeu',
      },
      {
        name: 'Jacó (pai de José, marido de Maria)',
        distinction: 'Ancestral imediato de José de Nazaré na genealogia de Mateus 1:15–16.',
        reference: 'Mateus 1:15–16',
      },
    ],
    references: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 28, verse: 12, note: 'Teofania em Betel' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 32, verse: 28, note: 'Atribuição do nome Israel' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 49, verse: 1, note: 'Bênção patriarcal às doze tribos' },
    ],
  },
  {
    id: 'jose-egito',
    name: 'José do Egito',
    categories: ['patriarcas'],
    originalName: {
      script: 'יוֹסֵף',
      transliteration: 'Yôsēp',
      language: 'Hebraico',
      strongCode: 'H3130',
    },
    nameMeaning:
      'Associado em Gênesis 30:23–24 a "Ele tirou" (ʾāsap) o opróbrio e "acrescente" (yāsap) o Senhor outro filho.',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período Patriarcal / Egito no 2º milênio a.C.',
    locations: ['Hebrom', 'Dotã', 'Egito (casa de Potifar, prisão e corte faraônica)', 'Ón (Heliópolis)'],
    summary:
      'Filho de Jacó e Raquel; vendido ao Egito, ascendeu ao governo sob o faraó e preservou sua família durante sete anos de fome.',
    historicalContext:
      'A narrativa de Gênesis 37–50 preserva traços culturais do Egito antigo (títulos cortesãos, celebração da colheita, embalsamamento e assentamento semita no delta em Gósen).',
    genealogySummary:
      '11º filho de Jacó e primogênito de Raquel; pai de Manassés e Efraim, cujos descendentes receberam porções entre as tribos de Israel.',
    family: {
      parents: [
        { name: 'Jacó (Israel)', role: 'Pai', linkedCharacterId: 'jaco' },
        { name: 'Raquel', role: 'Mãe' },
      ],
      spouses: [{ name: 'Asenate', role: 'Esposa (filha de Potífera, sacerdote de Ón)' }],
      siblings: [
        { name: 'Benjamim', role: 'Irmão de pai e mãe' },
        { name: 'Rúben, Judá e outros 9 meio-irmãos', role: 'Irmãos paternos' },
      ],
      children: [
        { name: 'Manassés', role: 'Primogênito' },
        { name: 'Efraim', role: 'Segundo filho' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Sonhos e venda aos midianitas/ismaelitas',
        description: 'Aos 17 anos, é vendido por seus irmãos em Dotã e levado ao Egito.',
        reference: 'Gênesis 37:2–28',
      },
      {
        orderLabel: '2',
        title: 'Casa de Potifar e cárcere',
        description: 'Após falsa acusação, interpreta os sonhos do copeiro e do padeiro na prisão.',
        reference: 'Gênesis 39:1–40:23',
      },
      {
        orderLabel: '3',
        title: 'Vizir do Egito aos 30 anos',
        description: 'Interpreta os sonhos do faraó, recebe o nome Zafenate-Paneia e administra os celeiros.',
        reference: 'Gênesis 41:37–46',
      },
      {
        orderLabel: '4',
        title: 'Reconciliação e morte aos 110 anos',
        description: 'Acolhe Jacó e irmãos em Gósen; pede que seus ossos sejam levados a Canaã.',
        reference: 'Gênesis 45:1–15; 50:22–26',
      },
    ],
    relatedEvents: [
      'Venda em Dotã',
      'Interpretação dos sonhos do faraó',
      'Estabelecimento de Israel em Gósen',
      'Traslado de seus ossos em Josué 24:32',
    ],
    relatedCharacters: [
      { name: 'Jacó (Israel)', relationship: 'Pai', linkedCharacterId: 'jaco' },
      { name: 'Moisés', relationship: 'Conduziu os ossos de José na saída do Egito (Êx 13:19)', linkedCharacterId: 'moises' },
    ],
    similarNames: [
      {
        name: 'José de Nazaré',
        distinction: 'Carpinteiro da linhagem de Davi, marido de Maria e pai legal de Jesus.',
        reference: 'Mateus 1:16–24; Lucas 2:4',
      },
      {
        name: 'José de Arimateia',
        distinction: 'Membro do Sinédrio e discípulo que sepultou o corpo de Jesus.',
        reference: 'Marcos 15:43; João 19:38',
      },
      {
        name: 'José (Barnabé)',
        distinction: 'Levita de Chipre cognominado Barnabé pelos apóstolos.',
        reference: 'Atos 4:36',
        linkedCharacterId: 'barnabe',
      },
    ],
    references: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 41, verse: 41, note: 'Investidura como governador do Egito' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 50, verse: 20, note: 'Síntese providencial aos irmãos' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 11, verse: 22, note: 'Menção na galeria da fé sobre o êxodo' },
    ],
  },

  // === 2. PROFETAS ===
  {
    id: 'moises',
    name: 'Moisés',
    categories: ['profetas'],
    originalName: {
      script: 'מֹשֶׁה',
      transliteration: 'Mōšeh',
      language: 'Hebraico',
      strongCode: 'H4872',
    },
    nameMeaning:
      'Associado em Êxodo 2:10 ao verbo hebraico māšāh ("tirar/puxar das águas"); estudiosos também apontam correspondência com a raiz egípcia msw ("filho / nascido").',
    nameMeaningDocumented: true,
    historicalPeriod: 'Êxodo e Peregrinação no Deserto',
    locations: ['Egito (delta do Nilo)', 'Midiã (Horebe)', 'Mar Vermelho', 'Monte Sinai', 'Cades-Barnéia', 'Campinas de Moabe (Monte Nebo)'],
    summary:
      'Libertador, legislador e profeta central de Israel, mediador da aliança no Sinai e figura de referência para toda a Torá.',
    historicalContext:
      'Atuou durante a saída hebreia do Egito e a organização tribal, jurídica e cúltica de Israel no deserto antes da entrada em Canaã.',
    genealogySummary:
      'Tribo de Levi; filho de Anrão e Joquebede, irmão mais novo de Miriã e Arão; casado com Zípora (Midiã).',
    family: {
      parents: [
        { name: 'Anrão', role: 'Pai (levita)' },
        { name: 'Joquebede', role: 'Mãe' },
      ],
      spouses: [{ name: 'Zípora', role: 'Esposa (filha de Jetro/Reuel, sacerdote de Midiã)' }],
      siblings: [
        { name: 'Miriã', role: 'Irmã profetisa' },
        { name: 'Arão', role: 'Irmão, primeiro sumo sacerdote', linkedCharacterId: 'arao' },
      ],
      children: [
        { name: 'Gérson', role: 'Filho' },
        { name: 'Eliézer', role: 'Filho' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Infância na corte egípcia (0–40 anos)',
        description: 'Resgatado das águas pela filha do faraó e instruído no Egito.',
        reference: 'Êxodo 2:1–10; Atos 7:22–23',
      },
      {
        orderLabel: '2',
        title: 'Exílio em Midiã e sarça ardente (40–80 anos)',
        description: 'Foge para Midiã; recebe a missão no monte Horebe aos 80 anos.',
        reference: 'Êxodo 2:15–3:14; 7:7',
      },
      {
        orderLabel: '3',
        title: 'Êxodo e Aliança no Sinai',
        description: 'Conduz a saída do Egito, recebe o Decálogo e organiza o tabernáculo.',
        reference: 'Êxodo 12–40',
      },
      {
        orderLabel: '4',
        title: 'Discursos em Moabe e morte no Nebo (120 anos)',
        description: 'Comissiona Josué, avista Canaã do monte Nebo e morre aos 120 anos.',
        reference: 'Deuteronômio 34:1–8',
      },
    ],
    relatedEvents: [
      'Dez pragas e Páscoa no Egito',
      'Travessia do Mar Vermelho',
      'Promulgação da Lei no Sinai',
      'Erguimento da serpente de bronze',
    ],
    relatedCharacters: [
      { name: 'Arão', relationship: 'Irmão e porta-voz', linkedCharacterId: 'arao' },
      { name: 'Faraó do Êxodo', relationship: 'Soberano oponente no Egito', linkedCharacterId: 'farao-exodo' },
    ],
    similarNames: [
      {
        name: 'Moisés (forma grega Μωϋσῆς)',
        distinction: 'Mesmo personagem referido no Novo Testamento em grego koiné.',
        reference: 'João 1:17; Hebreus 3:2–5',
      },
    ],
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 3, verse: 14, note: 'Revelação do Nome divino no Horebe' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 18, verse: 15, note: 'Promessa de um profeta semelhante a Moisés' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 34, verse: 10, note: 'Avaliação profética singular de Moisés' },
    ],
  },
  {
    id: 'elias',
    name: 'Elias (o Tisbita)',
    categories: ['profetas'],
    originalName: {
      script: 'אֵלִיָּהוּ',
      transliteration: 'ʾĒliyyāhû',
      language: 'Hebraico',
      strongCode: 'H452',
    },
    nameMeaning: '"Meu Deus é YHWH (Yahweh)" — declaração teológica que sintetiza sua missão contra o baalismo.',
    nameMeaningDocumented: true,
    historicalPeriod: 'Reino do Norte (Israel), séc. IX a.C. (reinados de Acabe e Acazias)',
    locations: ['Tisbe (Gileade)', 'Ribiero de Querite', 'Sarepta (Fenícia)', 'Monte Carmelo', 'Horebe', 'Rio Jordão'],
    summary:
      'Profeta de Gileade que confrontou o sincretismo de Acabe e Jezabel no Reino do Norte, culminando no desafio do Monte Carmelo.',
    historicalContext:
      'Atuou no século IX a.C., quando a aliança da dinastia omrida com Tiro introduziu o culto oficial a Baal-Melqart em Samaria.',
    genealogySummary:
      'A Bíblia não registra pai, mãe ou filhos de Elias, identificando-o apenas como "o tisbita, dos moradores de Gileade" (1 Rs 17:1).',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Anúncio da seca e refúgio em Querite e Sarepta',
        description: 'Prediz três anos sem chuva; é sustentado junto ao ribeiro e pela viúva de Sarepta.',
        reference: '1 Reis 17:1–24',
      },
      {
        orderLabel: '2',
        title: 'Confronto no Monte Carmelo',
        description: 'Desafia os profetas de Baal diante de todo Israel no Carmelo.',
        reference: '1 Reis 18:17–40',
      },
      {
        orderLabel: '3',
        title: 'Peregrinação ao Horebe e vocação de Eliseu',
        description: 'Ouve a voz mansa e delicada no Horebe e lança o manto sobre Eliseu.',
        reference: '1 Reis 19:8–21',
      },
      {
        orderLabel: '4',
        title: 'Trasladação junto ao Jordão',
        description: 'É arrebatado em um redemoinho diante de Eliseu.',
        reference: '2 Reis 2:1–12',
      },
    ],
    relatedEvents: [
      'Seca de três anos em Israel',
      'Sacrifício no Monte Carmelo',
      'Denúncia da vinha de Nabote',
      'Transfiguração ao lado de Moisés e Jesus (Mt 17:3)',
    ],
    relatedCharacters: [
      { name: 'Moisés', relationship: 'Aparece ao lado de Elias na Transfiguração', linkedCharacterId: 'moises' },
      { name: 'João Batista', relationship: 'Identificado nos Evangelhos como atuando no espírito de Elias', linkedCharacterId: 'joao-batista' },
    ],
    similarNames: [
      {
        name: 'Eliseu',
        distinction: 'Sucessor de Elias, filho de Safate; operou ministério contínuo após a partida de Elias.',
        reference: '1 Reis 19:16; 2 Reis 2:9–15',
      },
      {
        name: 'Eli (sacerdote)',
        distinction: 'Sacerdote e juiz em Siló séculos antes, mentor do jovem Samuel.',
        reference: '1 Samuel 1–4',
      },
    ],
    references: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 18, verse: 21, note: 'Apelo à fidelidade exclusiva no Carmelo' },
      { bookId: 'mal', bookName: 'Malaquias', chapter: 4, verse: 5, note: 'Promessa escatológica do retorno de Elias' },
      { bookId: 'luk', bookName: 'Lucas', chapter: 9, verse: 30, note: 'Presença na Transfiguração' },
    ],
  },
  {
    id: 'isaias',
    name: 'Isaías (filho de Amoz)',
    categories: ['profetas'],
    originalName: {
      script: 'יְשַׁעְיָהוּ',
      transliteration: 'Yəšaʿyāhû',
      language: 'Hebraico',
      strongCode: 'H3470',
    },
    nameMeaning: '"Salvação de YHWH" ou "YHWH salva".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. VIII–VII a.C. (reinados de Uzias, Jotão, Acaz e Ezequias)',
    locations: ['Jerusalém', 'Reino de Judá'],
    summary:
      'Profeta em Jerusalém durante a expansão do Império Neoassírio, conselheiro régio na crise siro-efraimita e no cerco de Senaqueribe.',
    historicalContext:
      'Viveu entre c. 740 e 701 a.C., período marcado pela queda de Samaria (722 a.C.) e pela campanha de Senaqueribe em Judá (701 a.C.).',
    genealogySummary:
      'Filho de Amoz (não confundir com o profeta Amós); casado com "a profetisa", teve filhos com nomes simbólicos.',
    family: {
      parents: [{ name: 'Amoz', role: 'Pai (Is 1:1)' }],
      spouses: [{ name: 'A profetisa (nome próprio não registrado)', role: 'Esposa (Is 8:3)' }],
      siblings: [],
      children: [
        { name: 'Sear-Jasube', role: 'Filho ("Um resto voltará", Is 7:3)' },
        { name: 'Maer-Salal-Has-Baz', role: 'Filho ("Rápido ao despojo", Is 8:3)' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Visão inaugural no Templo',
        description: 'Recebe o chamado profético no ano da morte do rei Uzias (c. 740 a.C.).',
        reference: 'Isaías 6:1–13',
      },
      {
        orderLabel: '2',
        title: 'Sinal de Emanuel ao rei Acaz',
        description: 'Durante a guerra siro-efraimita, exorta Acaz a confiar no Senhor.',
        reference: 'Isaías 7:1–17',
      },
      {
        orderLabel: '3',
        title: 'Cerco de Senaqueribe a Jerusalém',
        description: 'Assegura ao rei Ezequias que a Assíria não tomará Jerusalém (701 a.C.).',
        reference: 'Isaías 37:1–38',
      },
    ],
    relatedEvents: [
      'Visão do trono no Templo (Is 6)',
      'Guerra siro-efraimita',
      'Livramento de Jerusalém sob Ezequias',
    ],
    relatedCharacters: [
      { name: 'Ezequias', relationship: 'Rei de Judá aconselhado por Isaías', linkedCharacterId: 'ezequias' },
    ],
    similarNames: [
      {
        name: 'Amoz vs. Amós',
        distinction: 'Amoz (ʾĀmôṣ) é o pai de Isaías; Amós (ʿĀmôs) é o profeta pastor de Tecoa.',
        reference: 'Isaías 1:1; Amós 1:1',
      },
    ],
    references: [
      { bookId: 'isa', bookName: 'Isaías', chapter: 6, verse: 8, note: 'Resposta ao chamado profético' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 37, verse: 21, note: 'Oráculo sobre Senaqueribe' },
      { bookId: 'luk', bookName: 'Lucas', chapter: 4, verse: 17, note: 'Leitura do rolo de Isaías em Nazaré' },
    ],
  },
  {
    id: 'jeremias',
    name: 'Jeremias',
    categories: ['profetas', 'sacerdotes'],
    originalName: {
      script: 'יִרְמְיָהוּ',
      transliteration: 'Yirməyāhû',
      language: 'Hebraico',
      strongCode: 'H3414',
    },
    nameMeaning: 'Etimologia discutida: comumente interpretado como "YHWH exalta/estabelece" ou "YHWH lança".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Final do séc. VII e início do séc. VI a.C. (Josias até após a queda de 586 a.C.)',
    locations: ['Anatote (Benjamim)', 'Jerusalém', 'Tafnes (Egito)'],
    summary:
      'Profeta de linhagem sacerdotal que testemunhou os últimos anos de Judá, a destruição de Jerusalém por Nabucodonosor e a promessa da Nova Aliança.',
    historicalContext:
      'Exerceu o ministério entre 627 a.C. (13º ano de Josias) e os anos seguintes a 586 a.C., em meio às disputas entre Egito e Babilônia.',
    genealogySummary:
      'Filho de Hilquias, sacerdote residente em Anatote, no território de Benjamim (Jr 1:1); por ordem divina, permaneceu celibatário (Jr 16:2).',
    family: {
      parents: [{ name: 'Hilquias', role: 'Pai (sacerdote de Anatote)' }],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Chamado na juventude (627 a.C.)',
        description: 'Vocacionado no 13º ano do rei Josias para anunciar juízo e restauração.',
        reference: 'Jeremias 1:2–10',
      },
      {
        orderLabel: '2',
        title: 'Sermão do Templo e prisão',
        description: 'Denuncia a falsa confiança no Templo e é perseguido por sacerdotes e príncipes.',
        reference: 'Jeremias 7; 26; 37–38',
      },
      {
        orderLabel: '3',
        title: 'Oráculo da Nova Aliança e queda da cidade',
        description: 'Testemunha o cerco de Babilônia (586 a.C.) e escreve aos exilados.',
        reference: 'Jeremias 31:31–34; 39:1–14',
      },
      {
        orderLabel: '4',
        title: 'Ida forçada ao Egito',
        description: 'Após o assassinato de Gedalias, é levado por remanescentes a Tafnes, no Egito.',
        reference: 'Jeremias 43:5–7',
      },
    ],
    relatedEvents: [
      'Reforma de Josias',
      'Destruição do rolo pelo rei Jeoaquim',
      'Queda de Jerusalém (586 a.C.)',
    ],
    relatedCharacters: [
      { name: 'Josias', relationship: 'Rei lamentado por Jeremias após Megido', linkedCharacterId: 'josias' },
      { name: 'Nabucodonosor II', relationship: 'Monarca babilônico que preservou Jeremias na tomada da cidade', linkedCharacterId: 'nabucodonosor' },
      { name: 'Baruque', relationship: 'Escriba e secretário fiel' },
    ],
    similarNames: [
      {
        name: 'Jeremias de Libna',
        distinction: 'Avô materno dos reis Jeoacaz e Zedequias.',
        reference: '2 Reis 23:31; 24:18',
      },
      {
        name: 'Jeremias (recabita)',
        distinction: 'Pai de Jaazanias entre os recabitas testados pelo profeta.',
        reference: 'Jeremias 35:3',
      },
    ],
    references: [
      { bookId: 'jer', bookName: 'Jeremias', chapter: 1, verse: 5, note: 'Vocação profética' },
      { bookId: 'jer', bookName: 'Jeremias', chapter: 31, verse: 31, note: 'Promessa da Nova Aliança' },
    ],
  },
  {
    id: 'daniel',
    name: 'Daniel (Beltessazar)',
    categories: ['profetas', 'personagens_historicos'],
    originalName: {
      script: 'דָּנִיֵּאל',
      transliteration: 'Dāniyyēʾl',
      language: 'Hebraico',
      strongCode: 'H1840',
    },
    nameMeaning: '"Deus é meu juiz" (nome babilônico Beltessazar: interpretado como pedido de proteção a Bel/Marduque).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Exílio Babilônico e início do Período Persa (séc. VI a.C.)',
    locations: ['Jerusalém', 'Babilônia', 'Susã (Elão, em visão)'],
    summary:
      'Jovem da nobreza de Judá deportado à Babilônia em 605 a.C.; serviu como sábio e estadista sob governantes babilônicos e persas, autor de visões apocalípticas.',
    historicalContext:
      'Ambientado nas cortes de Nabucodonosor II, Belsazar, Dario o Medo e Ciro II, cobrindo todo o período do exílio (605–536 a.C.).',
    genealogySummary:
      'Identificado em Daniel 1:3, 6 como descendente de Judá, pertencente à linhagem real ou nobreza de Jerusalém; pais não são nomeados.',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Primeira deportação para Babilônia (605 a.C.)',
        description: 'Levado com Hananias, Misael e Azarias no 3º ano de Jeoaquim.',
        reference: 'Daniel 1:1–20',
      },
      {
        orderLabel: '2',
        title: 'Interpretação dos sonhos de Nabucodonosor',
        description: 'Revela a estátua dos quatro reinos e recebe cargo administrativo.',
        reference: 'Daniel 2:24–49; 4',
      },
      {
        orderLabel: '3',
        title: 'Escrita na parede e cova dos leões',
        description: 'Decifra o juízo sobre Belsazar e é preservado na cova dos leões sob Dario.',
        reference: 'Daniel 5–6',
      },
      {
        orderLabel: '4',
        title: 'Visões das setenta semanas e reinado de Ciro',
        description: 'Ativo até o terceiro ano de Ciro, rei da Pérsia.',
        reference: 'Daniel 9:1–27; 10:1',
      },
    ],
    relatedEvents: [
      'Deportação de 605 a.C.',
      'Queda da Babilônia em 539 a.C.',
      'Profecia das 70 semanas (Dn 9)',
    ],
    relatedCharacters: [
      { name: 'Nabucodonosor II', relationship: 'Rei babilônico a quem serviu', linkedCharacterId: 'nabucodonosor' },
      { name: 'Ciro II da Pérsia', relationship: 'Monarca em cujo reinado Daniel permaneceu ativo', linkedCharacterId: 'ciro' },
    ],
    similarNames: [
      {
        name: 'Daniel (segundo filho de Davi)',
        distinction: 'Também chamado Quileabe em 2 Samuel 3:3; filho de Davi com Abigail.',
        reference: '1 Crônicas 3:1',
      },
      {
        name: 'Daniel (sacerdote pós-exílico)',
        distinction: 'Sacerdote da descendência de Itamar que retornou com Esdras.',
        reference: 'Esdras 8:2; Neemias 10:6',
      },
    ],
    references: [
      { bookId: 'dan', bookName: 'Daniel', chapter: 1, verse: 8, note: 'Fidelidade alimentar na corte' },
      { bookId: 'dan', bookName: 'Daniel', chapter: 7, verse: 13, note: 'Visão do Filho do Homem' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 24, verse: 15, note: 'Citação direta de Jesus ao profeta Daniel' },
    ],
  },

  // === 3. REIS ===
  {
    id: 'saul',
    name: 'Saul (rei de Israel)',
    categories: ['reis'],
    originalName: {
      script: 'שָׁאוּל',
      transliteration: 'Šāʾûl',
      language: 'Hebraico',
      strongCode: 'H7586',
    },
    nameMeaning: '"Pedido / Solicitado (a Deus)" — particípio passivo do verbo šāʾal ("pedir").',
    nameMeaningDocumented: true,
    historicalPeriod: 'Início da Monarquia Unida (c. 1050–1010 a.C., estimativa)',
    locations: ['Gibeá de Benjamim', 'Ramá', 'Gilgal', 'Micmás', 'En-Dor', 'Monte Gilboa'],
    summary:
      'Primeiro rei ungido de Israel, oriundo da tribo de Benjamim; obteve vitórias iniciais contra amonitas e filisteus antes de sua ruptura com Samuel e morte no Gilboa.',
    historicalContext:
      'Transição da confederação tribal dos juízes para uma monarquia militar centralizada em resposta à ameaça filisteia.',
    genealogySummary:
      'Filho de Quis, da família de Matri na tribo de Benjamim (1 Sm 9:1; 10:21); pai de Jônatas, Isbosete (Esbaal) e Mical.',
    family: {
      parents: [{ name: 'Quis', role: 'Pai (tribo de Benjamim)' }],
      spouses: [{ name: 'Ainoã (filha de Aimaás)', role: 'Esposa (1 Sm 14:50)' }],
      siblings: [],
      children: [
        { name: 'Jônatas', role: 'Filho primogênito e amigo de Davi' },
        { name: 'Mical', role: 'Filha, esposa de Davi' },
        { name: 'Isbosete (Esbaal)', role: 'Filho e sucessor breve no Norte' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Unção por Samuel e vitória em Jabes-Gileade',
        description: 'Ungido secretamente por Samuel e aclamado em Gilgal após socorrer Jabes.',
        reference: '1 Samuel 10–11',
      },
      {
        orderLabel: '2',
        title: 'Rejeição em Gilgal e guerra contra Amaleque',
        description: 'Desobedece às instruções proféticas em sacrifícios e na campanha contra Agague.',
        reference: '1 Samuel 13:8–14; 15',
      },
      {
        orderLabel: '3',
        title: 'Perseguição a Davi',
        description: 'Movido por ciúmes após a morte de Golias, persegue Davi pelo deserto de Judá.',
        reference: '1 Samuel 18–26',
      },
      {
        orderLabel: '4',
        title: 'Batalha e morte no Monte Gilboa',
        description: 'Após consultar uma médium em En-Dor, cai em combate contra os filisteus.',
        reference: '1 Samuel 28; 31:1–6',
      },
    ],
    relatedEvents: [
      'Instituição da monarquia em Israel',
      'Batalha de Micmás',
      'Massacre dos sacerdotes de Nobe',
      'Batalha do Monte Gilboa',
    ],
    relatedCharacters: [
      { name: 'Samuel', relationship: 'Profeta que o ungiu e anunciou sua rejeição', linkedCharacterId: 'samuel' },
      { name: 'Davi', relationship: 'Escudeiro, genro e sucessor', linkedCharacterId: 'davi' },
    ],
    similarNames: [
      {
        name: 'Saulo de Tarso (Paulo)',
        distinction: 'Também da tribo de Benjamim (Fp 3:5), recebeu o nome hebraico Saulo (Saul em grego: Saulos) séculos depois.',
        reference: 'Atos 9:1; Filipenses 3:5',
        linkedCharacterId: 'paulo',
      },
      {
        name: 'Saul de Reobote',
        distinction: 'Rei edomita antigo mencionado antes da monarquia israelita.',
        reference: 'Gênesis 36:37',
      },
    ],
    references: [
      { bookId: '1sa', bookName: '1 Samuel', chapter: 10, verse: 1, note: 'Unção de Saul por Samuel' },
      { bookId: '1sa', bookName: '1 Samuel', chapter: 15, verse: 22, note: 'Obediência superior ao sacrifício' },
      { bookId: '2sa', bookName: '2 Samuel', chapter: 1, verse: 17, note: 'Elegia de Davi por Saul e Jônatas' },
    ],
  },
  {
    id: 'davi',
    name: 'Davi',
    categories: ['reis', 'profetas'],
    originalName: {
      script: 'דָּוִד',
      transliteration: 'Dāwid',
      language: 'Hebraico',
      strongCode: 'H1732',
    },
    nameMeaning: 'Associado à raiz para "amado" ou "querido" (embora a etimologia exata seja discutida entre filólogos).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Monarquia Unida (c. 1010–970 a.C., estimativa)',
    locations: ['Belém de Judá', 'Adulão', 'Ziclague', 'Hebrom', 'Jerusalém (Cidade de Davi)'],
    summary:
      'Segundo rei de Israel, consolidador das doze tribos com capital em Jerusalém, compositor de salmos e receptor da aliança dinástica eterna (2 Sm 7).',
    historicalContext:
      'Transformou Israel em reino territorial consolidado, conquistou a fortaleza jebuseia de Jerusalém e estabeleceu a arca em Sião. A estela de Tel Dã (séc. IX a.C.) menciona a "Casa de Davi".',
    genealogySummary:
      'Filho caçula de Jessé de Belém, bisneto de Boaz e Rute (Rt 4:18–22); pai de Salomão e Natã, ancestral direto da linhagem messiânica em Mt 1 e Lc 3.',
    family: {
      parents: [{ name: 'Jessé (de Belém)', role: 'Pai' }],
      spouses: [
        { name: 'Mical, Abigail, Ainoã e Bate-Seba', role: 'Principais esposas registradas' },
      ],
      siblings: [{ name: 'Eliabe, Abinadabe, Samá e outros 4 irmãos', role: 'Irmãos mais velhos' }],
      children: [
        { name: 'Salomão', role: 'Filho e sucessor (com Bate-Seba)', linkedCharacterId: 'salomao' },
        { name: 'Absalão, Amnom, Adonias e Natã', role: 'Outros filhos registrados' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Unção em Belém e vitória sobre Golias',
        description: 'Ungido por Samuel em Belém; derrota o campeão filisteu no vale de Elá.',
        reference: '1 Samuel 16–17',
      },
      {
        orderLabel: '2',
        title: 'Reinado em Hebrom e conquista de Jerusalém',
        description: 'Aos 30 anos reina 7 anos e meio em Hebrom sobre Judá e 33 anos em Jerusalém.',
        reference: '2 Samuel 5:1–10',
      },
      {
        orderLabel: '3',
        title: 'Aliança Davídica e crise de Bate-Seba',
        description: 'Recebe a promessa de trono perpétuo (2 Sm 7) e enfrenta a crise familiar com Absalão.',
        reference: '2 Samuel 7; 11–18',
      },
      {
        orderLabel: '4',
        title: 'Preparativos do Templo e morte (70 anos)',
        description: 'Transfere a sucessão a Salomão e morre em Jerusalém aos 70 anos.',
        reference: '1 Reis 1–2; 1 Crônicas 29:27',
      },
    ],
    relatedEvents: [
      'Traslado da Arca para Jerusalém',
      'Pacto de 2 Samuel 7',
      'Compra da eira de Araúna (local do Templo)',
    ],
    relatedCharacters: [
      { name: 'Rute', relationship: 'Bisavó paterna', linkedCharacterId: 'rute' },
      { name: 'Salomão', relationship: 'Filho e sucessor', linkedCharacterId: 'salomao' },
      { name: 'Samuel', relationship: 'Profeta que o ungiu', linkedCharacterId: 'samuel' },
    ],
    similarNames: [
      {
        name: 'Davi (único nome próprio com essa forma na Bíblia)',
        distinction: 'O nome Davi é exclusivo deste rei no AT; no NT, "Filho de Davi" funciona como título messiânico.',
        reference: 'Mateus 1:1; 21:9',
      },
    ],
    references: [
      { bookId: '2sa', bookName: '2 Samuel', chapter: 7, verse: 16, note: 'Promessa dinástica eterna' },
      { bookId: 'psa', bookName: 'Salmos', chapter: 51, verse: 1, note: 'Salmo penitencial atribuído a Davi' },
      { bookId: 'act', bookName: 'Atos', chapter: 2, verse: 29, note: 'Uso apostólico do testemunho de Davi' },
    ],
  },
  {
    id: 'salomao',
    name: 'Salomão (Jedidias)',
    categories: ['reis'],
    originalName: {
      script: 'שְׁלֹמֹה / יְדִידְיָהּ',
      transliteration: 'Šəlōmōh / Yədîdyāh',
      language: 'Hebraico',
      strongCode: 'H8010 / H3041',
    },
    nameMeaning:
      'Šəlōmōh deriva de šālôm ("paz, integridade", cf. 1 Cr 22:9); o profeta Natã deu-lhe também o nome Jedidias ("amado de YHWH", 2 Sm 12:25).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Monarquia Unida (c. 970–931 a.C., estimativa)',
    locations: ['Jerusalém', 'Gibeão', 'Gezer', 'Megido', 'Hazor', 'Eziom-Geber'],
    summary:
      'Terceiro rei de Israel, filho de Davi e Bate-Seba; edificou o Primeiro Templo em Jerusalém e tornou-se emblema da literatura sapiencial.',
    historicalContext:
      'Auge da expansão administrativa, comercial (rotas do Mar Vermelho e aliança com Tiro) e arquitetônica de Israel, encerrado com tensões tributárias que precederam o cisma do reino.',
    genealogySummary:
      'Filho de Davi e Bate-Seba (2 Sm 12:24); pai de Roboão, sob quem o reino se dividiu.',
    family: {
      parents: [
        { name: 'Davi', role: 'Pai', linkedCharacterId: 'davi' },
        { name: 'Bate-Seba', role: 'Mãe' },
      ],
      spouses: [{ name: 'Filha do Faraó, Naamá (amonita) e outras esposas estrangeiras', role: 'Casamentos políticos (1 Rs 11:1)' }],
      siblings: [{ name: 'Natã (filho de Davi)', role: 'Irmão (consta na linhagem de Lucas 3:31)' }],
      children: [{ name: 'Roboão', role: 'Filho e sucessor' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Sucessão e pedido de sabedoria em Gibeão',
        description: 'Unção junto a Giom; em Gibeão pede sabedoria para governar o povo.',
        reference: '1 Reis 1:39; 3:5–15',
      },
      {
        orderLabel: '2',
        title: 'Construção e dedicação do Templo',
        description: 'Edifica o Templo em 7 anos (iniciado no 4º ano do reinado) e o consagra.',
        reference: '1 Reis 6–8',
      },
      {
        orderLabel: '3',
        title: 'Visita da rainha de Sabá e declínio tardio',
        description: 'Fama internacional seguida por sincretismo na velhice e anúncio da divisão.',
        reference: '1 Reis 10–11',
      },
    ],
    relatedEvents: [
      'Edificação do Primeiro Templo',
      'Visita da rainha de Sabá',
      'Divisão iminente do reino após sua morte',
    ],
    relatedCharacters: [
      { name: 'Davi', relationship: 'Pai', linkedCharacterId: 'davi' },
    ],
    similarNames: [
      {
        name: 'Salmom (pai de Boaz)',
        distinction: 'Ancestral anterior da linhagem de Judá na época da entrada em Canaã.',
        reference: 'Rute 4:20–21; Mateus 1:4–5',
      },
    ],
    references: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 3, verse: 9, note: 'Pedido de coração compreensivo' },
      { bookId: '1ki', bookName: '1 Reis', chapter: 8, verse: 27, note: 'Oração de dedicação do Templo' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 12, verse: 42, note: 'Referência de Jesus à sabedoria de Salomão' },
    ],
  },
  {
    id: 'ezequias',
    name: 'Ezequias',
    categories: ['reis'],
    originalName: {
      script: 'חִזְקִיָּהוּ',
      transliteration: 'Ḥizqiyyāhû',
      language: 'Hebraico',
      strongCode: 'H2396',
    },
    nameMeaning: '"YHWH fortalece / minha força é YHWH".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Reino de Judá (c. 715–686 a.C., estimativa)',
    locations: ['Jerusalém', 'Túnel de Siloé (fonte de Giom)', 'Laquis'],
    summary:
      'Rei reformador de Judá que centralizou o culto em Jerusalém, fortaleceu a cidade com o aqueduto de Siloé e resistiu ao cerco assírio de Senaqueribe.',
    historicalContext:
      'Confirmado extrabiblicamente no Prisma de Senaqueribe (701 a.C.) e em bulas reais com seu nome descobertas em escavações em Jerusalém.',
    genealogySummary:
      'Filho de Acaz e Abi; descendente da casa de Davi, pai de Manassés.',
    family: {
      parents: [
        { name: 'Acaz', role: 'Pai (rei de Judá)' },
        { name: 'Abi (Abias)', role: 'Mãe' },
      ],
      spouses: [{ name: 'Hefzibá', role: 'Esposa (2 Rs 21:1)' }],
      siblings: [],
      children: [{ name: 'Manassés', role: 'Filho e sucessor' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Purificação do Templo e celebração da Páscoa',
        description: 'Reabre o Templo, remove altos idólatras e destrói a serpente de bronze (Neustã).',
        reference: '2 Reis 18:3–4; 2 Crônicas 29–30',
      },
      {
        orderLabel: '2',
        title: 'Obras hidráulicas e cerco de 701 a.C.',
        description: 'Desvia as águas de Giom (túnel de Siloé) e ora diante das ameaças de Senaqueribe.',
        reference: '2 Reis 18:13–19:37; 20:20',
      },
      {
        orderLabel: '3',
        title: 'Enfermidade, cura e embaixada babilônica',
        description: 'Recebe acréscimo de 15 anos de vida e recebe mensageiros de Merodaque-Baladã.',
        reference: '2 Reis 20:1–19',
      },
    ],
    relatedEvents: [
      'Reforma cúltica em Judá',
      'Cerco de Senaqueribe (701 a.C.)',
      'Construção do túnel de Siloé',
    ],
    relatedCharacters: [
      { name: 'Isaías', relationship: 'Profeta conselheiro durante a crise assíria', linkedCharacterId: 'isaias' },
    ],
    similarNames: [
      {
        name: 'Ezequiel (profeta)',
        distinction: 'Nomes diferentes em hebraico (Ḥizqiyyāhû vs. Yəḥezqēʾl, "Deus fortalece"), mas próximos em português.',
        reference: 'Ezequiel 1:3',
      },
    ],
    references: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 18, verse: 5, note: 'Avaliação da confiança de Ezequias' },
      { bookId: '2ki', bookName: '2 Reis', chapter: 20, verse: 20, note: 'Registro do açude e aqueduto' },
    ],
  },
  {
    id: 'josias',
    name: 'Josias',
    categories: ['reis'],
    originalName: {
      script: 'יֹאשִׁיָּהוּ',
      transliteration: 'Yōʾšiyyāhû',
      language: 'Hebraico',
      strongCode: 'H2977',
    },
    nameMeaning: 'Associado à raiz para "YHWH apoia/sustenta" ou "YHWH cura" (interpretação lexical debatida).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Reino de Judá (c. 640–609 a.C.)',
    locations: ['Jerusalém', 'Betel', 'Samaria', 'Megido'],
    summary:
      'Rei de Judá coroado aos 8 anos; liderou ampla reforma religiosa após a redescoberta do livro da Lei no Templo e morreu na batalha de Megido.',
    historicalContext:
      'Seu reinado coincide com o colapso do Império Assírio e a reorganização geopolítica entre Egito (Faraó Neco II) e Babilônia.',
    genealogySummary:
      'Filho do rei Amom e de Jedida; pai de Jeoacaz, Jeoaquim e Zedequias.',
    family: {
      parents: [
        { name: 'Amom', role: 'Pai' },
        { name: 'Jedida', role: 'Mãe' },
      ],
      spouses: [
        { name: 'Zebuda', role: 'Esposa (mãe de Jeoaquim)' },
        { name: 'Hamutal', role: 'Esposa (mãe de Jeoacaz e Zedequias)' },
      ],
      siblings: [],
      children: [{ name: 'Jeoacaz, Jeoaquim (Eliaquim) e Zedequias (Matanias)', role: 'Últimos reis de Judá' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Início do reinado aos 8 anos',
        description: 'Assume o trono após o assassinato de Amom e busca o Deus de Davi aos 16 anos.',
        reference: '2 Reis 22:1; 2 Crônicas 34:3',
      },
      {
        orderLabel: '2',
        title: 'Descoberta do livro da Lei (622 a.C.)',
        description: 'O sumo sacerdote Hilquias encontra o rolo no Templo; a profetisa Hulda é consultada.',
        reference: '2 Reis 22:8–20',
      },
      {
        orderLabel: '3',
        title: 'Renovação da aliança e Páscoa',
        description: 'Elimina altares em Judá e Betel e celebra uma Páscoa solene em Jerusalém.',
        reference: '2 Reis 23:1–25',
      },
      {
        orderLabel: '4',
        title: 'Morte em Megido (609 a.C.)',
        description: 'Intercepta o faraó Neco II em Megido e é mortalmente ferido.',
        reference: '2 Reis 23:29–30',
      },
    ],
    relatedEvents: [
      'Reforma de 622 a.C.',
      'Consulta à profetisa Hulda',
      'Batalha de Megido (609 a.C.)',
    ],
    relatedCharacters: [
      { name: 'Jeremias', relationship: 'Profeta contemporâneo que compôs lamentações por Josias (2 Cr 35:25)', linkedCharacterId: 'jeremias' },
    ],
    similarNames: [
      {
        name: 'Josias (filho de Sofonias)',
        distinction: 'Morador de Jerusalém no período pós-exílico citado em Zacarias 6:10.',
        reference: 'Zacarias 6:10',
      },
    ],
    references: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 22, verse: 8, note: 'Achado do livro da Lei' },
      { bookId: '2ki', bookName: '2 Reis', chapter: 23, verse: 25, note: 'Conversão integral à Lei de Moisés' },
    ],
  },

  // === 4. SACERDOTES ===
  {
    id: 'arao',
    name: 'Arão',
    categories: ['sacerdotes'],
    originalName: {
      script: 'אַהֲרֹן',
      transliteration: 'ʾAhărōn',
      language: 'Hebraico',
      strongCode: 'H175',
    },
    nameMeaning:
      'Significado incerto e não documentado no texto bíblico (propostas incluem origem egípcia ou "montanhês", sem consenso filológico).',
    nameMeaningDocumented: false,
    historicalPeriod: 'Êxodo e Peregrinação no Deserto',
    locations: ['Egito', 'Monte Sinai', 'Cades', 'Monte Hor'],
    summary:
      'Irmão mais velho de Moisés e primeiro sumo sacerdote de Israel, patriarca da linhagem sacerdotal levítica autorizada ao serviço do santuário.',
    historicalContext:
      'Atuou como porta-voz diante do faraó e como cabeça do sacerdócio institucionalizado no tabernáculo do Sinai.',
    genealogySummary:
      'Filho de Anrão e Joquebede (tribo de Levi); pai de Nadabe, Abiú, Eleazar e Itamar.',
    family: {
      parents: [
        { name: 'Anrão', role: 'Pai' },
        { name: 'Joquebede', role: 'Mãe' },
      ],
      spouses: [{ name: 'Eliseba', role: 'Esposa (filha de Aminadabe, tribo de Judá, Êx 6:23)' }],
      siblings: [
        { name: 'Moisés', role: 'Irmão mais novo', linkedCharacterId: 'moises' },
        { name: 'Miriã', role: 'Irmã' },
      ],
      children: [
        { name: 'Nadabe e Abiú', role: 'Filhos mortos por oferecer fogo estranho (Lv 10)' },
        { name: 'Eleazar e Itamar', role: 'Filhos continuadores do sacerdócio' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Encontro com Moisés e missão no Egito',
        description: 'Aos 83 anos acompanha Moisés perante os anciãos e o faraó.',
        reference: 'Êxodo 4:27–31; 7:7',
      },
      {
        orderLabel: '2',
        title: 'Consagração sacerdotal e incidente do bezerro de ouro',
        description: 'Cede à pressão pelo bezerro de ouro, mas posteriormente é consagrado ao sacerdócio.',
        reference: 'Êxodo 32; Levítico 8',
      },
      {
        orderLabel: '3',
        title: 'Vara que floresceu e morte no Monte Hor (123 anos)',
        description: 'Sua vara floresce confirmando o sacerdócio; morre no monte Hor aos 123 anos.',
        reference: 'Números 17; 20:22–29; 33:39',
      },
    ],
    relatedEvents: [
      'Confronto com os magos do Egito',
      'Consagração do tabernáculo',
      'Episódio da vara que floresceu',
    ],
    relatedCharacters: [
      { name: 'Moisés', relationship: 'Irmão', linkedCharacterId: 'moises' },
      { name: 'Zacarias (pai de João Batista)', relationship: 'Descendente sacerdotal da linhagem de Arão (Lc 1:5)', linkedCharacterId: 'zacarias-sacerdote' },
    ],
    similarNames: [
      {
        name: 'Arã (arameus)',
        distinction: 'Sem parentesco direto; Arã (ʾĂrām) refere-se a filho de Sem e ao povo arameu.',
        reference: 'Gênesis 10:22',
      },
    ],
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 1, note: 'Designação ao ofício sacerdotal' },
      { bookId: 'num', bookName: 'Números', chapter: 6, verse: 24, note: 'Bênção sacerdotal araônica' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 5, verse: 4, note: 'Chamado sacerdotal comparado em Hebreus' },
    ],
  },
  {
    id: 'esdras',
    name: 'Esdras',
    categories: ['sacerdotes', 'personagens_historicos'],
    originalName: {
      script: 'עֶזְרָא',
      transliteration: 'ʿEzrāʾ',
      language: 'Hebraico',
      strongCode: 'H5830',
    },
    nameMeaning: 'Forma abreviada de Azarias: "Auxílio" ou "(Deus) ajudou".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período Persa (meados do séc. V a.C., reinado de Artaxerxes I)',
    locations: ['Babilônia', 'Rio Aava', 'Jerusalém (Yehud)'],
    summary:
      'Sacerdote da linhagem de Zadoque e escriba versado na Lei de Moisés; liderou uma comitiva de retorno a Jerusalém e promoveu a leitura pública da Torá.',
    historicalContext:
      'Sob autorização imperial persa (c. 458 a.C., 7º ano de Artaxerxes), reorganizou o ensino jurídico-religioso na província de Yehud em colaboração posterior com Neemias.',
    genealogySummary:
      'Filho (ou descendente direto) de Seraías, traçando genealogia até Eleazar e Arão (Ed 7:1–5).',
    family: {
      parents: [{ name: 'Seraías (linhagem sacerdotal)', role: 'Ascendente imediato listado em Ed 7:1' }],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Decreto de Artaxerxes e partida da Babilônia',
        description: 'Parte com sacerdotes, levitas e utensílios sagrados no 7º ano de Artaxerxes.',
        reference: 'Esdras 7:6–28; 8:15–36',
      },
      {
        orderLabel: '2',
        title: 'Reforma contra casamentos mistos em Jerusalém',
        description: 'Convoca a assembleia e conduz confissão coletiva sobre alianças matrimoniais.',
        reference: 'Esdras 9–10',
      },
      {
        orderLabel: '3',
        title: 'Leitura solene da Lei junto à Porta das Águas',
        description: 'Lê e explica a Lei ao povo reunido ao lado de Neemias.',
        reference: 'Neemias 8:1–12',
      },
    ],
    relatedEvents: [
      'Segunda grande leva de retorno do exílio',
      'Leitura e tradução/explicação da Lei (Ne 8)',
    ],
    relatedCharacters: [
      { name: 'Neemias', relationship: 'Governador contemporâneo em Jerusalém', linkedCharacterId: 'neemias' },
    ],
    similarNames: [
      {
        name: 'Esdras (sacerdote de Zorobabel)',
        distinction: 'Sacerdote que subiu antes com Zorobabel em Neemias 12:1, 13 (ou grafia variante Ézer).',
        reference: 'Neemias 12:1',
      },
    ],
    references: [
      { bookId: 'ezr', bookName: 'Esdras', chapter: 7, verse: 10, note: 'Disposição de estudar, praticar e ensinar a Lei' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 8, verse: 8, note: 'Leitura com explicação clara da Lei' },
    ],
  },
  {
    id: 'caifas',
    name: 'José Caifás',
    categories: ['sacerdotes', 'personagens_historicos'],
    originalName: {
      script: 'Καϊάφας',
      transliteration: 'Kaïáphas',
      language: 'Grego',
      strongCode: 'G2533',
    },
    nameMeaning:
      'Etimologia incerta; no aramaico/hebraico tem sido associado por alguns autores a "depressão" ou "inquiridor", mas sem significado documentado com segurança.',
    nameMeaningDocumented: false,
    historicalPeriod: 'Judeia Romana (sumo sacerdote c. 18–36 d.C.)',
    locations: ['Jerusalém', 'Templo', 'Sinédrio'],
    summary:
      'Sumo sacerdote judeu que presidiu o interrogatório de Jesus diante do Sinédrio e atuou durante os primeiros embates dos apóstolos em Jerusalém.',
    historicalContext:
      'Nomeado pelo prefeito romano Valério Grato e mantido por Pôncio Pilatos até 36 d.C. Um ossuário inscrito com "Yehosef bar Qayafa" foi descoberto ao sul de Jerusalém em 1990.',
    genealogySummary:
      'Genro do influente ex-sumo sacerdote Anás (Jo 18:13); sua família sacerdotal dominou o sumo sacerdócio por décadas.',
    family: {
      parents: [],
      spouses: [{ name: 'Filha de Anás (nome não informado nos Evangelhos)', role: 'Esposa' }],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Conselho contra Jesus após a ressurreição de Lázaro',
        description: 'Declara que convém morrer um homem pelo povo para preservar a nação.',
        reference: 'João 11:49–53',
      },
      {
        orderLabel: '2',
        title: 'Interrogatório de Jesus no Sinédrio',
        description: 'Rasga as vestes ao ouvir a resposta messiânica e encaminha Jesus a Pilatos.',
        reference: 'Mateus 26:57–68; João 18:24–28',
      },
      {
        orderLabel: '3',
        title: 'Inquérito contra Pedro e João',
        description: 'Participa da sessão do Sinédrio que proíbe a pregação em nome de Jesus.',
        reference: 'Atos 4:6',
      },
    ],
    relatedEvents: [
      'Processo diante do Sinédrio',
      'Entrega de Jesus ao pretório romano',
      'Julgamento inicial de Pedro e João',
    ],
    relatedCharacters: [
      { name: 'Pôncio Pilatos', relationship: 'Prefeito romano a quem entregou Jesus', linkedCharacterId: 'pilatos' },
      { name: 'Simão Pedro', relationship: 'Negou Jesus no pátio do sumo sacerdote e foi julgado depois em Atos 4', linkedCharacterId: 'pedro' },
    ],
    similarNames: [
      {
        name: 'Cefas (Pedro)',
        distinction: 'Não confundir Caifás (Kaïáphas) com Cefas (Kēphâs, "pedra"), apelido aramaico de Simão Pedro.',
        reference: 'João 1:42; 11:49',
        linkedCharacterId: 'pedro',
      },
    ],
    references: [
      { bookId: 'mat', bookName: 'Mateus', chapter: 26, verse: 57, note: 'Reunião na residência de Caifás' },
      { bookId: 'joh', bookName: 'João', chapter: 11, verse: 49, note: 'Fala registrada sobre a conveniência da morte' },
    ],
  },
  {
    id: 'zacarias-sacerdote',
    name: 'Zacarias (pai de João Batista)',
    categories: ['sacerdotes', 'profetas'],
    originalName: {
      script: 'Ζαχαρίας',
      transliteration: 'Zacharías',
      language: 'Grego',
      strongCode: 'G2197',
    },
    nameMeaning: 'Forma grega do hebraico Zəkaryāh ("YHWH se lembrou").',
    nameMeaningDocumented: true,
    historicalPeriod: 'Final do reinado de Herodes, o Grande (c. 6–4 a.C.)',
    locations: ['Templo de Jerusalém', 'Região montanhosa da Judeia'],
    summary:
      'Sacerdote do turno de Abias, pai de João Batista e autor do cântico profético Benedictus em Lucas 1.',
    historicalContext:
      'Servia no sistema de 24 turnos sacerdotais do Segundo Templo (cf. 1 Cr 24:10) nos últimos anos de Herodes, o Grande.',
    genealogySummary:
      'Sacerdote da classe de Abias; casado com Isabel, também descendente das filhas de Arão (Lc 1:5).',
    family: {
      parents: [],
      spouses: [{ name: 'Isabel', role: 'Esposa (descendente de Arão, parente de Maria)' }],
      siblings: [],
      children: [{ name: 'João Batista', role: 'Filho', linkedCharacterId: 'joao-batista' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Anunciação no altar de incenso',
        description: 'Durante o sorteio do incenso, o anjo Gabriel anuncia o nascimento de João; fica mudo até o cumprimento.',
        reference: 'Lucas 1:8–22',
      },
      {
        orderLabel: '2',
        title: 'Circuncisão de João e cântico profético',
        description: 'Confirma por escrito o nome João, recupera a fala e entoa o Benedictus.',
        reference: 'Lucas 1:59–79',
      },
    ],
    relatedEvents: [
      'Anunciação no santuário',
      'Nascimento e circuncisão de João Batista',
    ],
    relatedCharacters: [
      { name: 'João Batista', relationship: 'Filho', linkedCharacterId: 'joao-batista' },
      { name: 'Maria de Nazaré', relationship: 'Parente acolhida por Isabel durante a gravidez', linkedCharacterId: 'maria-nazare' },
    ],
    similarNames: [
      {
        name: 'Zacarias (profeta pós-exílico)',
        distinction: 'Filho de Baraquias, profeta do período persa autor do livro de Zacarias (séc. VI a.C.).',
        reference: 'Zacarias 1:1',
      },
      {
        name: 'Zacarias (filho de Joiada)',
        distinction: 'Sacerdote apedrejado no átrio do Templo no reinado de Joás.',
        reference: '2 Crônicas 24:20–22',
      },
      {
        name: 'Zaqueu',
        distinction: 'Publicano chefe em Jericó; nome hebraico abreviado semelhante (Zakkai, "puro"), personagem distinto.',
        reference: 'Lucas 19:2',
      },
    ],
    references: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 1, verse: 5, note: 'Identificação sacerdotal de Zacarias e Isabel' },
      { bookId: 'luk', bookName: 'Lucas', chapter: 1, verse: 67, note: 'Profecia do Benedictus' },
    ],
  },

  // === 5. JUÍZES ===
  {
    id: 'debora',
    name: 'Débora',
    categories: ['juizes', 'profetas', 'mulheres'],
    originalName: {
      script: 'דְּבוֹרָה',
      transliteration: 'Dəbôrāh',
      language: 'Hebraico',
      strongCode: 'H1683',
    },
    nameMeaning: '"Abelha".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período dos Juízes (c. séc. XII a.C., estimativa)',
    locations: ['Entre Ramá e Betel (região montanhosa de Efraim)', 'Quedes de Naftali', 'Monte Tabor', 'Ribeiro de Quisom'],
    summary:
      'Profetisa e juíza em Israel; convocou Baraque contra o exército cananeu de Sísera e entoou um dos poemas mais antigos do Antigo Testamento (Jz 5).',
    historicalContext:
      'Atuou durante a opressão de Jabim, rei cananeu de Hazor, no norte de Canaã, articulando uma coalizão de tribos israelitas ao redor do vale de Jezreel.',
    genealogySummary:
      'Identificada como esposa de Lapidote (Jz 4:4); o texto não informa seus pais ou filhos.',
    family: {
      parents: [],
      spouses: [{ name: 'Lapidote', role: 'Marido (Jz 4:4)' }],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Julgamento sob a palmeira de Débora',
        description: 'Os israelitas subiam até ela entre Ramá e Betel para decidir causas.',
        reference: 'Juízes 4:4–5',
      },
      {
        orderLabel: '2',
        title: 'Convocação de Baraque e vitória no Quisom',
        description: 'Acompanha Baraque até Quedes e anuncia que a honra final seria de uma mulher.',
        reference: 'Juízes 4:6–16',
      },
      {
        orderLabel: '3',
        title: 'Cântico de Débora',
        description: 'Celebra a vitória e avalia a adesão ou ausência das tribos de Israel.',
        reference: 'Juízes 5:1–31',
      },
    ],
    relatedEvents: [
      'Batalha junto ao ribeiro de Quisom',
      'Morte de Sísera por Jael',
      'Cântico de Juízes 5',
    ],
    relatedCharacters: [
      { name: 'Baraque', relationship: 'Comandante militar convocado por Débora' },
      { name: 'Jael', relationship: 'Mulher queneia que executou Sísera' },
    ],
    similarNames: [
      {
        name: 'Débora (ama de Rebeca)',
        distinction: 'Ama de Rebeca sepultada sob o carvalho em Betel (Alom-Bacute), séculos antes.',
        reference: 'Gênesis 35:8',
      },
    ],
    references: [
      { bookId: 'jdg', bookName: 'Juízes', chapter: 4, verse: 4, note: 'Atuação como profetisa e juíza' },
      { bookId: 'jdg', bookName: 'Juízes', chapter: 5, verse: 7, note: 'Título "mãe em Israel"' },
    ],
  },
  {
    id: 'gideao',
    name: 'Gideão (Jerubaal)',
    categories: ['juizes'],
    originalName: {
      script: 'גִּדְעוֹן / יְרֻבַּעַל',
      transliteration: 'Gidʿôn / Yərubbaʿal',
      language: 'Hebraico',
      strongCode: 'H1439 / H3378',
    },
    nameMeaning:
      'Gideão: "cortador / lenhador / guerreiro que abate"; Jerubaal: "que Baal contenda com ele" (Jz 6:32).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período dos Juízes',
    locations: ['Ofra (Manassés)', 'Fonte de Harode', 'Vale de Jezreel', 'Sucote', 'Penuel'],
    summary:
      'Juiz da tribo de Manassés que destruiu o altar de Baal em Ofra, liderou os 300 homens contra os midianitas e recusou o título de rei.',
    historicalContext:
      'Combateu incursões sazonais de nômades midianitas e amalequitas montados em camelos que devastavam as colheitas do vale de Jezreel.',
    genealogySummary:
      'Filho de Joás, abiezrita da tribo de Manassés; pai de 70 filhos, além de Abimeleque com uma concubina de Siquém.',
    family: {
      parents: [{ name: 'Joás (abiezrita)', role: 'Pai' }],
      spouses: [{ name: 'Múltiplas esposas e concubina em Siquém', role: 'Registro de Jz 8:30–31' }],
      siblings: [],
      children: [
        { name: 'Jeter', role: 'Primogênito' },
        { name: 'Abimeleque', role: 'Filho em Siquém (usurpou o governo local)' },
        { name: 'Jotão', role: 'Filho caçula sobrevivente' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Chamado no lagar de Ofra',
        description: 'Enquanto malha trigo escondido dos midianitas, é chamado pelo Anjo do Senhor.',
        reference: 'Juízes 6:11–32',
      },
      {
        orderLabel: '2',
        title: 'Sinal do velo e seleção dos 300',
        description: 'Reduz o exército de 32.000 para 300 homens e vence os midianitas à noite.',
        reference: 'Juízes 6:36–7:25',
      },
      {
        orderLabel: '3',
        title: 'Recusa da realeza e éfode em Ofra',
        description: 'Declara que o Senhor reinará sobre Israel, mas confecciona um éfode que se torna laço.',
        reference: 'Juízes 8:22–28',
      },
    ],
    relatedEvents: [
      'Derrubada do altar de Baal em Ofra',
      'Batalha noturna com trombetas e cântaros',
      'Recusa da coroa hereditária',
    ],
    relatedCharacters: [
      { name: 'Samuel', relationship: 'Posteriormente citou Jerubaal como libertador enviado por Deus (1 Sm 12:11)', linkedCharacterId: 'samuel' },
    ],
    similarNames: [
      {
        name: 'Gideoni',
        distinction: 'Pai de Abidã, príncipe da tribo de Benjamim no censo de Números 1:11.',
        reference: 'Números 1:11',
      },
    ],
    references: [
      { bookId: 'jdg', bookName: 'Juízes', chapter: 6, verse: 12, note: 'Saudação no lagar em Ofra' },
      { bookId: 'jdg', bookName: 'Juízes', chapter: 8, verse: 23, note: 'Recusa teocrática da monarquia' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 11, verse: 32, note: 'Citação em Hebreus 11' },
    ],
  },
  {
    id: 'sansao',
    name: 'Sansão',
    categories: ['juizes'],
    originalName: {
      script: 'שִׁמְשׁוֹן',
      transliteration: 'Šimšôn',
      language: 'Hebraico',
      strongCode: 'H8123',
    },
    nameMeaning: 'Relacionado a šemeš ("sol"): "solar / homem do sol" ou "pequeno sol" (interpretado linguisticamente, sem explicitação etimológica no texto).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período dos Juízes (domínio filisteu no sul de Canaã)',
    locations: ['Zorá', 'Estaol', 'Timna', 'Vale de Soreque', 'Gaza'],
    summary:
      'Nazireu desde o ventre materno, da tribo de Dã, que julgou Israel por vinte anos em confrontos individuais contra a pentápole filisteia.',
    historicalContext:
      'Atuou na fronteira da Sefelá entre a tribo de Dã e as cidades filisteias (Timna, Asquelom, Gaza) durante os 40 anos de domínio filisteu.',
    genealogySummary:
      'Filho único de Manoá (danita de Zorá) e de sua esposa anteriormente estéril (Jz 13:2); sem filhos registrados.',
    family: {
      parents: [{ name: 'Manoá', role: 'Pai (tribo de Dã)' }],
      spouses: [{ name: 'Mulher filisteia de Timna', role: 'Esposa breve (Jz 14)' }],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Anunciação do voto de nazireado',
        description: 'Voto vitalício anunciado a Manoá e sua esposa antes da concepção.',
        reference: 'Juízes 13:2–25',
      },
      {
        orderLabel: '2',
        title: 'Enigma de Timna e façanhas em Judá',
        description: 'Conflitos em Timna, raposas com tochas e vitória em Leí com queixada de jumento.',
        reference: 'Juízes 14–15',
      },
      {
        orderLabel: '3',
        title: 'Dalila e morte no templo de Dagom em Gaza',
        description: 'Tem os cabelos cortados, é cegado pelos filisteus e derruba as colunas do templo.',
        reference: 'Juízes 16:4–30',
      },
    ],
    relatedEvents: [
      'Casamento e enigma em Timna',
      'Vitória em Ramate-Leí',
      'Queda do templo de Dagom em Gaza',
    ],
    relatedCharacters: [
      { name: 'Dalila', relationship: 'Mulher do vale de Soreque que obteve o segredo do nazireado' },
    ],
    similarNames: [
      {
        name: 'Sansai (Simsāy)',
        distinction: 'Escriba persa opositor da reconstrução em Esdras 4:8 — nome aramaico distinto.',
        reference: 'Esdras 4:8',
      },
    ],
    references: [
      { bookId: 'jdg', bookName: 'Juízes', chapter: 13, verse: 5, note: 'Consagração como nazireu' },
      { bookId: 'jdg', bookName: 'Juízes', chapter: 16, verse: 28, note: 'Oração final em Gaza' },
    ],
  },
  {
    id: 'samuel',
    name: 'Samuel',
    categories: ['juizes', 'profetas'],
    originalName: {
      script: 'שְׁמוּאֵל',
      transliteration: 'Šəmûʾēl',
      language: 'Hebraico',
      strongCode: 'H8050',
    },
    nameMeaning:
      'Associado em 1 Samuel 1:20 a "porque ao Senhor o pedi"; literalmente formas próximas significam "nome de Deus" ou "ouvido por Deus".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Transição dos Juízes para a Monarquia (séc. XI a.C.)',
    locations: ['Ramataim-Zofim (Ramá)', 'Siló', 'Mispá', 'Betel', 'Gilgal', 'Belém'],
    summary:
      'Último juiz e profeta fundador na transição para a monarquia em Israel; ungiu tanto Saul quanto Davi.',
    historicalContext:
      'Exerceu função judicial itinerante entre Betel, Gilgal, Mispá e Ramá após o colapso do santuário de Siló e a perda temporária da Arca para os filisteus.',
    genealogySummary:
      'Filho de Elcana (efraimita/ramatita, com linhagem levítica em 1 Cr 6:27–28) e Ana; pai de Joel e Abias.',
    family: {
      parents: [
        { name: 'Elcana', role: 'Pai' },
        { name: 'Ana', role: 'Mãe' },
      ],
      spouses: [],
      siblings: [{ name: 'Três irmãos e duas irmãs', role: 'Nascidos depois a Ana (1 Sm 2:21)' }],
      children: [
        { name: 'Joel', role: 'Filho primogênito' },
        { name: 'Abias', role: 'Segundo filho' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Voto de Ana e vocação em Siló',
        description: 'Consagrado ao serviço do santuário sob Eli; ouve a voz divina ainda jovem.',
        reference: '1 Samuel 1–3',
      },
      {
        orderLabel: '2',
        title: 'Renovação em Mispá (Ebenézer)',
        description: 'Congrega Israel em Mispá e erige o marco Ebenézer após vitória sobre os filisteus.',
        reference: '1 Samuel 7:3–17',
      },
      {
        orderLabel: '3',
        title: 'Unção de Saul e depois de Davi',
        description: 'Institui a monarquia com advertências jurídicas e, após a rejeição de Saul, unge Davi em Belém.',
        reference: '1 Samuel 8–10; 16:1–13',
      },
    ],
    relatedEvents: [
      'Cântico de Ana',
      'Pedra Ebenézer em Mispá',
      'Unção dos dois primeiros reis de Israel',
    ],
    relatedCharacters: [
      { name: 'Saul', relationship: 'Primeiro rei que Samuel ungiu', linkedCharacterId: 'saul' },
      { name: 'Davi', relationship: 'Sucessor ungido secretamente em Belém', linkedCharacterId: 'davi' },
    ],
    similarNames: [
      {
        name: 'Semuel (príncipe de Simeão)',
        distinction: 'Filho de Amiúde designado para a partilha da terra em Números 34:20 (grafia idêntica em hebraico).',
        reference: 'Números 34:20',
      },
    ],
    references: [
      { bookId: '1sa', bookName: '1 Samuel', chapter: 3, verse: 10, note: 'Chamado profético noturno em Siló' },
      { bookId: '1sa', bookName: '1 Samuel', chapter: 7, verse: 12, note: 'Memorial de Ebenézer' },
      { bookId: 'act', bookName: 'Atos', chapter: 3, verse: 24, note: 'Citado como marco inaugural da linha profética' },
    ],
  },

  // === 6. APÓSTOLOS ===
  {
    id: 'pedro',
    name: 'Simão Pedro (Cefas)',
    categories: ['apostolos', 'discipulos'],
    originalName: {
      script: 'Σίμων Πέτρος / Κηφᾶς',
      transliteration: 'Símōn Pétros / Kēphâs',
      language: 'Grego',
      strongCode: 'G4613 / G4074 / G2786',
    },
    nameMeaning:
      'Simão (hebraico Šimʿôn): "ouvinte / Deus ouviu"; Pedro (gr. Pétros) e Cefas (aram. Kēphāʾ): "pedra / rocha".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C. (c. 1–67 d.C.)',
    locations: ['Betsaida', 'Cafarnaum', 'Jerusalém', 'Lida', 'Jope', 'Cesareia', 'Antioquia', 'Roma ("Babilônia" em 1 Pe 5:13)'],
    summary:
      'Pescador galileu, porta-voz dos Doze Apóstolos, figura central na comunidade de Jerusalém (Atos 1–12) e na abertura do evangelho aos gentios na casa de Cornélio.',
    historicalContext:
      'Atuou entre o ambiente pesqueiro judaico da Galileia e a expansão missionária mediterrânea da igreja primitiva; tradição patrística primitiva registra seu martírio em Roma sob Nero.',
    genealogySummary:
      'Filho de Jonas (ou João, cf. Mt 16:17; Jo 1:42), irmão de André; o texto menciona sua sogra em Cafarnaum (Mc 1:30) e sua esposa em 1 Co 9:5.',
    family: {
      parents: [{ name: 'Jonas / João', role: 'Pai' }],
      spouses: [{ name: 'Esposa (nome não citado)', role: 'Acompanhava-o em viagens (1 Co 9:5)' }],
      siblings: [{ name: 'André', role: 'Irmão e também apóstolo' }],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Chamado junto ao mar da Galileia',
        description: 'Apresentado por André e convocado como pescador de homens em Cafarnaum.',
        reference: 'Mateus 4:18–20; João 1:40–42',
      },
      {
        orderLabel: '2',
        title: 'Confissão em Cesareia de Filipe e negação',
        description: 'Confessa Jesus como o Cristo, mas o nega três vezes durante o julgamento.',
        reference: 'Mateus 16:16; 26:69–75',
      },
      {
        orderLabel: '3',
        title: 'Pentecostes e missão a Cornélio',
        description: 'Prega no Pentecostes em Jerusalém e batiza o centurião Cornélio em Cesareia.',
        reference: 'Atos 2; 10:1–48',
      },
      {
        orderLabel: '4',
        title: 'Concílio de Jerusalém e epístolas',
        description: 'Defende a inclusão dos gentios sem circuncisão e escreve às comunidades da diáspora.',
        reference: 'Atos 15:7–11; 1 Pedro 1:1',
      },
    ],
    relatedEvents: [
      'Transfiguração de Jesus',
      'Discurso de Pentecostes',
      'Conversão de Cornélio',
      'Encontro e debate com Paulo em Antioquia (Gl 2:11)',
    ],
    relatedCharacters: [
      { name: 'João (filho de Zebedeu)', relationship: 'Companheiro apostólico em Jerusalém', linkedCharacterId: 'joao-apostolo' },
      { name: 'Paulo de Tarso', relationship: 'Colega apostólico e interlocutor em Antioquia', linkedCharacterId: 'paulo' },
    ],
    similarNames: [
      {
        name: 'Simão, o Zelote (Cananeu)',
        distinction: 'Outro membro dos Doze Apóstolos, distinto de Simão Pedro.',
        reference: 'Lucas 6:15; Atos 1:13',
      },
      {
        name: 'Simão de Cirene',
        distinction: 'Norte-africano compelido a carregar a cruz de Jesus.',
        reference: 'Marcos 15:21',
      },
      {
        name: 'Simão, o Mago',
        distinction: 'Praticante de magia em Samaria confrontado por Pedro em Atos 8.',
        reference: 'Atos 8:9–24',
      },
    ],
    references: [
      { bookId: 'mat', bookName: 'Mateus', chapter: 16, verse: 18, note: 'Declaração após a confissão de Pedro' },
      { bookId: 'act', bookName: 'Atos', chapter: 2, verse: 14, note: 'Pregação de Pentecostes' },
      { bookId: '1pe', bookName: '1 Pedro', chapter: 5, verse: 1, note: 'Autoapresentação como presbítero e testemunha' },
    ],
  },
  {
    id: 'joao-apostolo',
    name: 'João (filho de Zebedeu)',
    categories: ['apostolos', 'discipulos'],
    originalName: {
      script: 'Ἰωάννης',
      transliteration: 'Iōánnēs',
      language: 'Grego',
      strongCode: 'G2491',
    },
    nameMeaning: 'Forma grega do hebraico Yôḥānān ("YHWH é gracioso").',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C.',
    locations: ['Mar da Galileia', 'Jerusalém', 'Samaria', 'Ilha de Patmos', 'Ásia Menor (tradição sobre Éfeso)'],
    summary:
      'Apóstolo, irmão de Tiago; com Pedro e Tiago formou o círculo mais próximo de Jesus e é associado na tradição cristã ao Evangelho de João, às três epístolas e ao Apocalipse.',
    historicalContext:
      'Inicialmente pescador associado à empresa de Zebedeu na Galileia, tornou-se uma das "colunas" da comunidade de Jerusalém (Gl 2:9) antes da dispersão para a Ásia.',
    genealogySummary:
      'Filho de Zebedeu e (por comparação entre Mt 27:56 e Mc 15:40) possivelmente Salomé; irmão do apóstolo Tiago.',
    family: {
      parents: [
        { name: 'Zebedeu', role: 'Pai (pescador galileu)' },
        { name: 'Salomé (identificação inferida por comparação dos Evangelhos)', role: 'Possível mãe' },
      ],
      spouses: [],
      siblings: [{ name: 'Tiago (filho de Zebedeu)', role: 'Irmão e apóstolo', linkedCharacterId: 'tiago-zebedeu' }],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Vocação na Galileia e apelido Boanerges',
        description: 'Chamado com seu irmão Tiago enquanto consertava as redes; chamados "Filhos do Trovão".',
        reference: 'Marcos 1:19–20; 3:17',
      },
      {
        orderLabel: '2',
        title: 'Testemunha no Getsêmani e junto à cruz',
        description: 'Recebe o encargo de acolher Maria, mãe de Jesus, junto à cruz.',
        reference: 'Marcos 14:33; João 19:26–27',
      },
      {
        orderLabel: '3',
        title: 'Coluna em Jerusalém e missão em Samaria',
        description: 'Atua ao lado de Pedro no Templo, em Samaria e no encontro com Paulo.',
        reference: 'Atos 3–4; 8:14; Gálatas 2:9',
      },
      {
        orderLabel: '4',
        title: 'Exílio em Patmos',
        description: 'No livro de Apocalipse, o autor João encontra-se em Patmos pela palavra de Deus.',
        reference: 'Apocalipse 1:9',
      },
    ],
    relatedEvents: [
      'Transfiguração',
      'Cura do coxo na Porta Formosa',
      'Visões de Apocalipse em Patmos',
    ],
    relatedCharacters: [
      { name: 'Tiago (filho de Zebedeu)', relationship: 'Irmão', linkedCharacterId: 'tiago-zebedeu' },
      { name: 'Maria de Nazaré', relationship: 'Confiada aos cuidados do discípulo amado em Jo 19:27', linkedCharacterId: 'maria-nazare' },
    ],
    similarNames: [
      {
        name: 'João Batista',
        distinction: 'Profeta precursor filho de Zacarias e Isabel; martirizado antes da Paixão.',
        reference: 'Lucas 1:13; Marcos 6:17–29',
        linkedCharacterId: 'joao-batista',
      },
      {
        name: 'João Marcos',
        distinction: 'Jovem de Jerusalém, primo de Barnabé e colaborador de Paulo e Pedro.',
        reference: 'Atos 12:12; Colossenses 4:10',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 4, verse: 13, note: 'Coragem diante do Sinédrio' },
      { bookId: 'rev', bookName: 'Apocalipse', chapter: 1, verse: 9, note: 'Testemunho na ilha de Patmos' },
    ],
  },
  {
    id: 'tiago-zebedeu',
    name: 'Tiago (filho de Zebedeu)',
    categories: ['apostolos'],
    originalName: {
      script: 'Ἰάκωβος',
      transliteration: 'Iákōbos',
      language: 'Grego',
      strongCode: 'G2385',
    },
    nameMeaning: 'Forma grega de Jacó (hebraico Yaʿăqōb: "o que segura o calcanhar / suplantador").',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C. (morto c. 44 d.C.)',
    locations: ['Galileia', 'Jerusalém'],
    summary:
      'Apóstolo, irmão de João e membro do trio íntimo de Jesus; foi o primeiro dentre os Doze Apóstolos a ser executado, por ordem de Herodes Agripa I.',
    historicalContext:
      'Seu martírio à espada é datado pela morte subsequente de Herodes Agripa I em Cesareia (c. 44 d.C., registrada também por Flávio Josefo).',
    genealogySummary: 'Filho de Zebedeu e irmão do apóstolo João.',
    family: {
      parents: [{ name: 'Zebedeu', role: 'Pai' }],
      spouses: [],
      siblings: [{ name: 'João (filho de Zebedeu)', role: 'Irmão', linkedCharacterId: 'joao-apostolo' }],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Chamado na Galileia',
        description: 'Deixa o barco com o pai Zebedeu para seguir Jesus.',
        reference: 'Mateus 4:21–22',
      },
      {
        orderLabel: '2',
        title: 'Presença na Transfiguração e no Getsêmani',
        description: 'Acompanha Jesus em momentos reservados com Pedro e João.',
        reference: 'Marcos 5:37; 9:2; 14:33',
      },
      {
        orderLabel: '3',
        title: 'Martírio sob Herodes Agripa I (c. 44 d.C.)',
        description: 'Preso e morto à espada em Jerusalém durante os dias dos pães ázimos.',
        reference: 'Atos 12:1–2',
      },
    ],
    relatedEvents: [
      'Ressurreição da filha de Jairo',
      'Pedido sobre os assentos no Reino',
      'Perseguição de Herodes Agripa I',
    ],
    relatedCharacters: [
      { name: 'João (filho de Zebedeu)', relationship: 'Irmão', linkedCharacterId: 'joao-apostolo' },
      { name: 'Simão Pedro', relationship: 'Companheiro no círculo dos três discípulos', linkedCharacterId: 'pedro' },
    ],
    similarNames: [
      {
        name: 'Tiago, irmão do Senhor',
        distinction: 'Líder da igreja de Jerusalém no Concílio de Atos 15 e tradicional autor da Epístola de Tiago.',
        reference: 'Atos 15:13; Gálatas 1:19',
      },
      {
        name: 'Tiago, filho de Alfeu',
        distinction: 'Outro apóstolo listado entre os Doze (frequentemente distinguido como Tiago Menor).',
        reference: 'Mateus 10:3; Atos 1:13',
      },
    ],
    references: [
      { bookId: 'mar', bookName: 'Marcos', chapter: 10, verse: 35, note: 'Diálogo sobre o cálice de Cristo' },
      { bookId: 'act', bookName: 'Atos', chapter: 12, verse: 2, note: 'Registro da execução por Herodes Agripa I' },
    ],
  },
  {
    id: 'paulo',
    name: 'Paulo de Tarso (Saulo)',
    categories: ['apostolos', 'personagens_historicos'],
    originalName: {
      script: 'Παῦλος / Σαῦλος',
      transliteration: 'Paûlos / Saûlos',
      language: 'Grego',
      strongCode: 'G3972 / G4569',
    },
    nameMeaning:
      'Saulo (heb. Šāʾûl): "pedido"; Paulo (latim Paulus): "pequeno / modesto". O uso de dois nomes (judaico e romano) era comum entre judeus cidadãos romanos da diáspora.',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C. (c. 5–67 d.C.)',
    locations: ['Tarso (Cilícia)', 'Jerusalém', 'Damasco', 'Antioquia', 'Corinto', 'Éfeso', 'Roma'],
    summary:
      'Fariseu de formação rabínica que passou de perseguidor da igreja a apóstolo aos gentios, autor das cartas paulinas do Novo Testamento.',
    historicalContext:
      'Cruzou fronteiras do Império Romano sob Cláudio e Nero; em Atos 18:12 aparece diante do procônsul Gálio em Corinto (inscrição de Delfos data Gálio em 51–52 d.C.).',
    genealogySummary:
      'Judeu da tribo de Benjamim, cidadão romano de nascimento (At 22:28; Fp 3:5); Atos 23:16 menciona uma irmã e um sobrinho em Jerusalém.',
    family: {
      parents: [],
      spouses: [],
      siblings: [{ name: 'Irmã (nome não registrado)', role: 'Residente em Jerusalém (At 23:16)' }],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Formação em Jerusalém aos pés de Gamaliel',
        description: 'Instruído na lei paterna; aprova o apedrejamento de Estêvão.',
        reference: 'Atos 7:58; 22:3',
      },
      {
        orderLabel: '2',
        title: 'Conversão no caminho de Damasco',
        description: 'Encontro com o Cristo ressurreto transforma sua trajetória vocacional.',
        reference: 'Atos 9:1–22; Gálatas 1:15–17',
      },
      {
        orderLabel: '3',
        title: 'Três viagens missionárias e Concílio de Jerusalém',
        description: 'Funda comunidades na Ásia Menor, Macedônia e Grécia; atua com Barnabé, Timóteo e Priscila.',
        reference: 'Atos 13–21',
      },
      {
        orderLabel: '4',
        title: 'Prisão em Cesareia e chegada a Roma',
        description: 'Apela a César e prega em prisão domiciliar em Roma por dois anos.',
        reference: 'Atos 25:11; 28:30–31',
      },
    ],
    relatedEvents: [
      'Apedrejamento de Estêvão',
      'Concílio de Jerusalém (At 15)',
      'Discurso no Areópago de Atenas',
      'Audiência perante Gálio em Corinto',
    ],
    relatedCharacters: [
      { name: 'Gamaliel I', relationship: 'Mestre fariseu em Jerusalém', linkedCharacterId: 'gamaliel' },
      { name: 'Barnabé', relationship: 'Companheiro na primeira viagem missionária', linkedCharacterId: 'barnabe' },
      { name: 'Timóteo', relationship: 'Discípulo e colaborador próximo', linkedCharacterId: 'timoteo' },
      { name: 'Priscila', relationship: 'Colega de ofício em Corinto e Éfeso', linkedCharacterId: 'priscila' },
    ],
    similarNames: [
      {
        name: 'Saul (rei de Israel)',
        distinction: 'Primeiro rei de Israel (séc. XI a.C.), homônimo do nome hebraico de Paulo.',
        reference: '1 Samuel 9:2; Atos 13:21',
        linkedCharacterId: 'saul',
      },
      {
        name: 'Sérgio Paulo',
        distinction: 'Procônsul romano da ilha de Chipre convertido durante a viagem de Barnabé e Paulo.',
        reference: 'Atos 13:7',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 9, verse: 15, note: 'Instrumento escolhido para levar o nome aos gentios' },
      { bookId: 'php', bookName: 'Filipenses', chapter: 3, verse: 5, note: 'Credenciais judaicas de origem' },
      { bookId: '2ti', bookName: '2 Timóteo', chapter: 4, verse: 7, note: 'Balanço final do ministério' },
    ],
  },

  // === 7. DISCÍPULOS ===
  {
    id: 'estevao',
    name: 'Estêvão',
    categories: ['discipulos'],
    originalName: {
      script: 'Στέφανος',
      transliteration: 'Stéphanos',
      language: 'Grego',
      strongCode: 'G4736',
    },
    nameMeaning: '"Coroa" ou "guirlanda" (de vitória).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Início da década de 30 d.C.',
    locations: ['Jerusalém', 'Sinagoga dos Libertos'],
    summary:
      'Um dos sete diáconos helenistas escolhidos pela igreja de Jerusalém; primeiro mártir cristão, autor do longo discurso histórico-teológico de Atos 7.',
    historicalContext:
      'Representa os cristãos judeus de língua grega (helenistas) em Jerusalém, cujo conflito com o Sinédrio desencadeou a dispersão missionária pela Judeia e Samaria.',
    genealogySummary: 'Família e linhagem não registradas em Atos dos Apóstolos.',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Eleição entre os Sete',
        description: 'Escolhido para a assistência diária às viúvas helenistas por ser cheio de fé e do Espírito.',
        reference: 'Atos 6:1–6',
      },
      {
        orderLabel: '2',
        title: 'Debate na sinagoga e acusação',
        description: 'Debate com membros de sinagogas da diáspora e é levado perante o Sinédrio.',
        reference: 'Atos 6:8–15',
      },
      {
        orderLabel: '3',
        title: 'Discurso e apedrejamento',
        description: 'Recapitula a história de Abraão, José, Moisés e o Templo; é apedrejado fora da cidade.',
        reference: 'Atos 7:1–60',
      },
    ],
    relatedEvents: [
      'Instituição dos Sete em Atos 6',
      'Discurso de Atos 7',
      'Dispersão inicial dos discípulos para Antioquia',
    ],
    relatedCharacters: [
      { name: 'Paulo de Tarso (Saulo)', relationship: 'Consentiu em sua morte e guardou as vestes das testemunhas', linkedCharacterId: 'paulo' },
    ],
    similarNames: [
      {
        name: 'Estéfanas',
        distinction: 'Membro da igreja de Corinto cujas primícias na Acaia são citadas por Paulo (1 Co 1:16; 16:15).',
        reference: '1 Coríntios 1:16; 16:15',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 6, verse: 5, note: 'Escolha entre os sete servidores' },
      { bookId: 'act', bookName: 'Atos', chapter: 7, verse: 59, note: 'Oração final durante o apedrejamento' },
    ],
  },
  {
    id: 'barnabe',
    name: 'Barnabé (José)',
    categories: ['discipulos', 'apostolos'],
    originalName: {
      script: 'Βαρνάβας',
      transliteration: 'Barnábas',
      language: 'Grego',
      strongCode: 'G921',
    },
    nameMeaning: 'Traduzido explicitamente em Atos 4:36 como "Filho de consolação" ou "Filho de exortação".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C.',
    locations: ['Chipre', 'Jerusalém', 'Antioquia da Síria', 'Icônio', 'Listra'],
    summary:
      'Levita natural de Chipre que vendeu sua propriedade para socorrer a igreja, apresentou Saulo aos apóstolos em Jerusalém e liderou a missão em Antioquia e Chipre.',
    historicalContext:
      'Figura de ponte entre a comunidade de Jerusalém, os judeus helenistas de Antioquia e os gentios convertidos.',
    genealogySummary:
      'Levita nascido em Chipre cujo nome original era José (At 4:36); primo de João Marcos (Cl 4:10).',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Doação em Jerusalém e acolhida a Saulo',
        description: 'Recebe o cognome Barnabé e assegura aos apóstolos a conversão genuína de Saulo.',
        reference: 'Atos 4:36–37; 9:27',
      },
      {
        orderLabel: '2',
        title: 'Ministério em Antioquia',
        description: 'Enviado a Antioquia, busca Saulo em Tarso para ensinar os novos discípulos.',
        reference: 'Atos 11:22–26',
      },
      {
        orderLabel: '3',
        title: 'Primeira viagem e missão em Chipre com Marcos',
        description: 'Viaja pela Ásia Menor com Paulo; depois retorna a Chipre acompanhado de João Marcos.',
        reference: 'Atos 13–15:39',
      },
    ],
    relatedEvents: [
      'Uso pela primeira vez do nome "cristãos" em Antioquia',
      'Primeira viagem missionária',
      'Concílio de Jerusalém',
    ],
    relatedCharacters: [
      { name: 'Paulo de Tarso', relationship: 'Parceiro missionário inicial', linkedCharacterId: 'paulo' },
    ],
    similarNames: [
      {
        name: 'Barrabás',
        distinction: 'Não confundir Barnabé (Bar-nabas) com Barrabás (Bar-abbás, "filho do pai"), prisioneiro solto por Pilatos.',
        reference: 'Mateus 27:16; Atos 4:36',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 4, verse: 36, note: 'Origem e significado de Barnabé' },
      { bookId: 'act', bookName: 'Atos', chapter: 11, verse: 24, note: 'Retrato em Antioquia' },
    ],
  },
  {
    id: 'timoteo',
    name: 'Timóteo',
    categories: ['discipulos'],
    originalName: {
      script: 'Τιμόθεος',
      transliteration: 'Timótheos',
      language: 'Grego',
      strongCode: 'G5095',
    },
    nameMeaning: '"O que honra a Deus" ou "honrado por Deus" (timáō + theós).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Meados do séc. I d.C.',
    locations: ['Listra (Licaônia)', 'Filipos', 'Tessalônica', 'Corinto', 'Éfeso'],
    summary:
      'Jovem discípulo de origem mista (mãe judia e pai grego) recrutado por Paulo em Listra; atuou como delegado apostólico em igrejas como Tessalônica, Corinto e Éfeso.',
    historicalContext:
      'Exemplo de liderança cristã de segunda geração formada nas províncias da Ásia Menor (Galácia/Licaônia) e encarregada da organização pastoral em Éfeso.',
    genealogySummary:
      'Filho de mãe judia crente chamada Eunice e de pai grego; neto materno de Loide (At 16:1; 2 Tm 1:5).',
    family: {
      parents: [
        { name: 'Pai grego (nome não informado)', role: 'Pai' },
        { name: 'Eunice', role: 'Mãe judia crente' },
      ],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Recrutamento em Listra',
        description: 'Bem conceituado em Listra e Icônio, junta-se a Paulo na segunda viagem.',
        reference: 'Atos 16:1–3',
      },
      {
        orderLabel: '2',
        title: 'Missões em Macedônia e Acaia',
        description: 'Enviado para fortalecer os tessalonicenses e os coríntios.',
        reference: '1 Tessalonicenses 3:2; 1 Coríntios 4:17',
      },
      {
        orderLabel: '3',
        title: 'Supervisão em Éfeso e cartas pastorais',
        description: 'Recebe orientações doutrinárias e organizacionais nas duas cartas a Timóteo.',
        reference: '1 Timóteo 1:3; 2 Timóteo 4:9',
      },
    ],
    relatedEvents: [
      'Segunda e terceira viagens missionárias',
      'Consolidação da igreja em Éfeso',
    ],
    relatedCharacters: [
      { name: 'Paulo de Tarso', relationship: 'Mentor que o chama de "verdadeiro filho na fé"', linkedCharacterId: 'paulo' },
    ],
    similarNames: [
      {
        name: 'Tito',
        distinction: 'Outro colaborador jovem de Paulo, gentio incircunciso enviado a Corinto e Creta.',
        reference: 'Gálatas 2:3; Tito 1:4–5',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 16, verse: 1, note: 'Origem familiar em Listra' },
      { bookId: '2ti', bookName: '2 Timóteo', chapter: 1, verse: 5, note: 'Fé herdada de Loide e Eunice' },
    ],
  },

  // === 8. MULHERES DA BÍBLIA ===
  {
    id: 'sara',
    name: 'Sara (Sarai)',
    categories: ['mulheres', 'patriarcas'],
    originalName: {
      script: 'שָׂרָה / שָׂרַי',
      transliteration: 'Śārāh / Śāray',
      language: 'Hebraico',
      strongCode: 'H8283 / H8297',
    },
    nameMeaning: '"Princesa / senhora nobre" (Sarai é forma arcaica equivalente com sufixo possessivo ou terminação antiga).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período Patriarcal',
    locations: ['Ur', 'Harã', 'Canaã', 'Egito', 'Gerar', 'Hebrom'],
    summary:
      'Matriarca de Israel, esposa de Abraão; após décadas de esterilidade, deu à luz Isaque aos 90 anos.',
    historicalContext:
      'Seu recurso à serva Agar para obter herdeiro encontra paralelos jurídicos documentados em contratos matrimoniais antigos do Oriente Próximo (como Nuzi).',
    genealogySummary:
      'Meia-irmã por parte de pai de Abraão segundo Gênesis 20:12; mãe de Isaque.',
    family: {
      parents: [{ name: 'Tera (segundo Gn 20:12)', role: 'Pai (mesmo pai que Abraão, mãe distinta)' }],
      spouses: [{ name: 'Abraão', role: 'Marido', linkedCharacterId: 'abraao' }],
      siblings: [],
      children: [{ name: 'Isaque', role: 'Filho único', linkedCharacterId: 'jaco' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Migração com Abrão e episódios no Egito/Gerar',
        description: 'Acompanha Abraão desde Ur e é preservada no Egito e em Gerar.',
        reference: 'Gênesis 12:10–20; 20',
      },
      {
        orderLabel: '2',
        title: 'Mudança para Sara e promessa de Isaque',
        description: 'Deus altera seu nome de Sarai para Sara e promete um filho aos 90 anos.',
        reference: 'Gênesis 17:15–19; 18:9–15',
      },
      {
        orderLabel: '3',
        title: 'Nascimento de Isaque e sepultamento aos 127 anos',
        description: 'Morre em Quiriate-Arba (Hebrom) aos 127 anos e é sepultada em Macpela.',
        reference: 'Gênesis 21:1–7; 23:1–20',
      },
    ],
    relatedEvents: [
      'Mudança de nome em Gênesis 17',
      'Nascimento de Isaque',
      'Compra da cova de Macpela',
    ],
    relatedCharacters: [
      { name: 'Abraão', relationship: 'Esposo', linkedCharacterId: 'abraao' },
    ],
    similarNames: [
      {
        name: 'Sera (Serah, filha de Aser)',
        distinction: 'Neta de Jacó citada nas listas de Gênesis 46:17 e Números 26:46.',
        reference: 'Gênesis 46:17',
      },
    ],
    references: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 17, verse: 15, note: 'Novo nome e promessa de nações' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 51, verse: 2, note: 'Referência profética a Abraão e Sara' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 11, verse: 11, note: 'Citação na epístola aos Hebreus' },
    ],
  },
  {
    id: 'rute',
    name: 'Rute (a Moabita)',
    categories: ['mulheres'],
    originalName: {
      script: 'רוּת',
      transliteration: 'Rût',
      language: 'Hebraico',
      strongCode: 'H7327',
    },
    nameMeaning:
      'Significado incerto e não documentado explicitamente na Bíblia (comumente proposto como "amiga / companheira" de rēʿût, sem confirmação consensual).',
    nameMeaningDocumented: false,
    historicalPeriod: 'Período dos Juízes (Rt 1:1)',
    locations: ['Campos de Moabe', 'Belém de Judá'],
    summary:
      'Viúva moabita que acompanhou sua sogra Noemi até Belém, acolheu o Deus de Israel e tornou-se esposa de Boaz e bisavó do rei Davi.',
    historicalContext:
      'Ilustra as leis israelitas de respiga para pobres e estrangeiros (Lv 19:9–10) e o instituto familiar do resgatador (gōʾēl) no período dos juízes.',
    genealogySummary:
      'Moabita casada primeiro com Malom; após resgate por Boaz, gerou Obede, pai de Jessé e avô de Davi (Rt 4:13–22; Mt 1:5).',
    family: {
      parents: [],
      spouses: [
        { name: 'Malom (efrateu)', role: 'Primeiro marido (falecido em Moabe)' },
        { name: 'Boaz', role: 'Segundo marido (resgatador em Belém)' },
      ],
      siblings: [],
      children: [{ name: 'Obede', role: 'Filho (avô de Davi)' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Decisão em Moabe junto a Noemi',
        description: 'Declara fidelidade a Noemi e ao povo e Deus de Israel.',
        reference: 'Rute 1:16–17',
      },
      {
        orderLabel: '2',
        title: 'Respiga nos campos de Boaz',
        description: 'Trabalha na colheita de cevada e trigo e recebe proteção de Boaz.',
        reference: 'Rute 2:1–23',
      },
      {
        orderLabel: '3',
        title: 'Resgate à porta de Belém e nascimento de Obede',
        description: 'Boaz formaliza o resgate perante dez anciãos; Obede nasce na linhagem davídica.',
        reference: 'Rute 4:1–22',
      },
    ],
    relatedEvents: [
      'Retorno de Noemi a Belém',
      'Procedimento jurídico na porta da cidade',
      'Inserção na genealogia de Davi e Jesus (Mt 1:5)',
    ],
    relatedCharacters: [
      { name: 'Davi', relationship: 'Bisneto', linkedCharacterId: 'davi' },
    ],
    similarNames: [
      {
        name: 'Raabe',
        distinction: 'Outra mulher não israelita (de Jericó) incluída logo antes na mesma genealogia de Mateus 1:5.',
        reference: 'Josué 2:1; Mateus 1:5',
      },
    ],
    references: [
      { bookId: 'rut', bookName: 'Rute', chapter: 1, verse: 16, note: 'Declaração de adesão a Noemi e a Israel' },
      { bookId: 'rut', bookName: 'Rute', chapter: 4, verse: 17, note: 'Linhagem de Obede até Davi' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 1, verse: 5, note: 'Menção na genealogia de Jesus' },
    ],
  },
  {
    id: 'ester',
    name: 'Ester (Hadassa)',
    categories: ['mulheres'],
    originalName: {
      script: 'אֶסְתֵּר / הֲדַסָּה',
      transliteration: 'ʾEstēr / Hădassāh',
      language: 'Persa / Hebraico',
      strongCode: 'H635 / H1919',
    },
    nameMeaning:
      'Hadassa (hebraico): "murta"; Ester: associado no persa antigo a "estrela" (stāra) ou ao acádio Ištar (sem explicação etimológica dada no livro).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Império Aquemênida (reinado de Assuero / Xerxes I, c. 486–465 a.C.)',
    locations: ['Cidadela de Susã (Pérsia)'],
    summary:
      'Jovem judia órfã criada por Mardoqueu; tornou-se rainha na corte persa de Susã e intercedeu pela preservação do povo judeu contra o edito de Hamã.',
    historicalContext:
      'O cenário descreve o palácio aquemênida de Susã, o correio real persa e a origem histórica da festa de Purim.',
    genealogySummary:
      'Filha de Abiail (Et 2:15), prima adotiva de Mardoqueu da tribo de Benjamim (descendente de Quis, Et 2:5).',
    family: {
      parents: [{ name: 'Abiail', role: 'Pai (Et 2:15)' }],
      spouses: [{ name: 'Rei Assuero (Xerxes I)', role: 'Monarca persa' }],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Escolha na corte de Susã',
        description: 'Criada por Mardoqueu, é conduzida ao palácio e coroada em lugar de Vasti.',
        reference: 'Ester 2:5–18',
      },
      {
        orderLabel: '2',
        title: 'Jejum e comparecimento diante do rei',
        description: 'Convoca jejum de três dias em Susã e apresenta-se sem convocação ao rei Assuero.',
        reference: 'Ester 4:14–5:4',
      },
      {
        orderLabel: '3',
        title: 'Denúncia de Hamã e instituição de Purim',
        description: 'Expõe a trama de Hamã e confirma com Mardoqueu a celebração anual de Purim.',
        reference: 'Ester 7:1–10; 9:29–32',
      },
    ],
    relatedEvents: [
      'Edito de Hamã',
      'Banquetes de Ester',
      'Instituição da festa de Purim',
    ],
    relatedCharacters: [
      { name: 'Mardoqueu', relationship: 'Primo e tutor na diáspora persa' },
    ],
    similarNames: [
      {
        name: 'Hadassa (nome hebraico)',
        distinction: 'Mesmo personagem; Hadassa era seu nome judaico antes de assumir Ester na corte.',
        reference: 'Ester 2:7',
      },
    ],
    references: [
      { bookId: 'est', bookName: 'Ester', chapter: 4, verse: 14, note: 'Apelo de Mardoqueu ("para um tempo como este")' },
      { bookId: 'est', bookName: 'Ester', chapter: 9, verse: 29, note: 'Carta oficial sobre Purim' },
    ],
  },
  {
    id: 'maria-nazare',
    name: 'Maria de Nazaré',
    categories: ['mulheres', 'discipulos'],
    originalName: {
      script: 'Μαριάμ / Μαρία',
      transliteration: 'Mariám / María',
      language: 'Grego',
      strongCode: 'G3137',
    },
    nameMeaning:
      'Forma grega do hebraico Miryām (Miriã), cuja etimologia é debatida (propostas variam entre "exaltada", "amada" ou raiz egípcia, sem definição certa no texto).',
    nameMeaningDocumented: false,
    historicalPeriod: 'Séc. I a.C. – Séc. I d.C.',
    locations: ['Nazaré da Galileia', 'Região montanhosa da Judeia', 'Belém', 'Egito', 'Caná', 'Jerusalém'],
    summary:
      'Mãe de Jesus de Nazaré, desposada com José na Galileia; presente na Anunciação, na infância de Jesus, nas bodas de Caná, junto à cruz e no cenáculo após a Ascensão.',
    historicalContext:
      'Inserida no ambiente judaico devoto da Galileia do início do século I d.C., sob o governo de Herodes o Grande e dos procuradores romanos.',
    genealogySummary:
      'Parente de Isabel (tribo de Levi, Lc 1:36); parte da exegese histórica associa a genealogia de Lucas 3:23 à sua ascendência por via de Eli, enquanto outros mantêm Eli como pai de José.',
    family: {
      parents: [],
      spouses: [{ name: 'José de Nazaré', role: 'Esposo (linhagem de Davi)' }],
      siblings: [{ name: 'Irmã (referida em Jo 19:25)', role: 'Parente presente junto à cruz' }],
      children: [
        { name: 'Jesus de Nazaré', role: 'Filho primogênito' },
        { name: 'Tiago, José, Simão e Judas (e irmãs)', role: 'Citados como irmãos de Jesus em Mc 6:3' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Anunciação em Nazaré e Magnificat',
        description: 'Recebe o anúncio de Gabriel, visita Isabel e entoa o cântico de Lucas 1:46–55.',
        reference: 'Lucas 1:26–56',
      },
      {
        orderLabel: '2',
        title: 'Nascimento em Belém e fuga ao Egito',
        description: 'Dá à luz em Belém, apresenta Jesus no Templo e foge ao Egito até a morte de Herodes.',
        reference: 'Mateus 2:1–23; Lucas 2:1–40',
      },
      {
        orderLabel: '3',
        title: 'Bodas de Caná e presença junto à cruz',
        description: 'No Calvário, Jesus confia sua mãe aos cuidados do discípulo amado.',
        reference: 'João 2:1–5; 19:25–27',
      },
      {
        orderLabel: '4',
        title: 'Oração com os apóstolos em Jerusalém',
        description: 'Última menção explícita no Novo Testamento, reunida em oração antes de Pentecostes.',
        reference: 'Atos 1:14',
      },
    ],
    relatedEvents: [
      'Anunciação e Visitação',
      'Recenseamento de Quirino em Belém',
      'Pentecostes (reunião preparatória em Atos 1)',
    ],
    relatedCharacters: [
      { name: 'João (filho de Zebedeu)', relationship: 'Discípulo a quem foi confiada junto à cruz (identificação tradicional)', linkedCharacterId: 'joao-apostolo' },
      { name: 'Herodes, o Grande', relationship: 'Monarca que ordenou a matança em Belém', linkedCharacterId: 'herodes-grande' },
    ],
    similarNames: [
      {
        name: 'Maria Madalena',
        distinction: 'Discípula natural de Magdala, primeira testemunha da ressurreição.',
        reference: 'Lucas 8:2; João 20:1–18',
        linkedCharacterId: 'maria-madalena',
      },
      {
        name: 'Maria de Betânia',
        distinction: 'Irmã de Marta e Lázaro, residente em Betânia junto a Jerusalém.',
        reference: 'Lucas 10:39; João 11:1',
      },
      {
        name: 'Maria (mãe de João Marcos)',
        distinction: 'Proprietária da casa onde a igreja de Jerusalém se reunia em Atos 12:12.',
        reference: 'Atos 12:12',
      },
    ],
    references: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 1, verse: 46, note: 'Cântico do Magnificat' },
      { bookId: 'joh', bookName: 'João', chapter: 19, verse: 26, note: 'Cena junto à cruz' },
      { bookId: 'act', bookName: 'Atos', chapter: 1, verse: 14, note: 'Presença no cenáculo após a Ascensão' },
    ],
  },
  {
    id: 'maria-madalena',
    name: 'Maria Madalena',
    categories: ['mulheres', 'discipulos'],
    originalName: {
      script: 'Μαρία ἡ Μαγδαληνή',
      transliteration: 'María hē Magdalēnḗ',
      language: 'Grego',
      strongCode: 'G3137 / G3094',
    },
    nameMeaning: 'Madalena indica procedência geográfica: "de Magdala" (Migdal, "torre", cidade pesqueira na margem ocidental do mar da Galileia).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C.',
    locations: ['Magdala (Galileia)', 'Jerusalém'],
    summary:
      'Discípula galileia que acompanhou e sustentou o ministério itinerante de Jesus; testemunhou a crucificação, o sepultamento e foi a primeira a anunciar a ressurreição aos apóstolos.',
    historicalContext:
      'Escavações em Magdala (Migdal) revelaram uma próspera vila pesqueira do século I d.C. com sinagoga contemporânea a Jesus.',
    genealogySummary:
      'O Novo Testamento não registra pais, marido ou filhos de Maria Madalena, nem a identifica com a mulher pecadora de Lucas 7 ou com Maria de Betânia.',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Libertação e acompanhamento na Galileia',
        description: 'Curada de sete demônios, passa a servir Jesus com seus recursos ao lado de Joana e Susana.',
        reference: 'Lucas 8:1–3',
      },
      {
        orderLabel: '2',
        title: 'Crucificação e sepultamento',
        description: 'Permanece diante da cruz e observa onde José de Arimateia deposita o corpo.',
        reference: 'Marcos 15:40, 47',
      },
      {
        orderLabel: '3',
        title: 'Testemunha primeira da ressurreição',
        description: 'Encontra o túmulo vazio, vê o Cristo ressurreto e anuncia aos discípulos.',
        reference: 'João 20:1–18; Mateus 28:1–10',
      },
    ],
    relatedEvents: [
      'Ministério itinerante na Galileia',
      'Crucificação e sepultamento de Jesus',
      'Anúncio da manhã de Páscoa',
    ],
    relatedCharacters: [
      { name: 'Maria de Nazaré', relationship: 'Presente com ela junto à cruz (Jo 19:25)', linkedCharacterId: 'maria-nazare' },
      { name: 'Simão Pedro', relationship: 'Recebeu dela o aviso do túmulo vazio (Jo 20:2)', linkedCharacterId: 'pedro' },
    ],
    similarNames: [
      {
        name: 'Maria de Nazaré',
        distinction: 'Mãe de Jesus.',
        reference: 'Lucas 1:27; João 19:25',
        linkedCharacterId: 'maria-nazare',
      },
      {
        name: 'Maria de Betânia',
        distinction: 'Irmã de Marta e Lázaro (distinta de Maria de Magdala no texto bíblico).',
        reference: 'João 11:1–2',
      },
    ],
    references: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 8, verse: 2, note: 'Menção inicial no grupo das discípulas' },
      { bookId: 'joh', bookName: 'João', chapter: 20, verse: 18, note: 'Anúncio "Vi o Senhor" aos discípulos' },
    ],
  },
  {
    id: 'priscila',
    name: 'Priscila (Prisca)',
    categories: ['mulheres', 'discipulos'],
    originalName: {
      script: 'Πρίσκιλλα / Πρίσκα',
      transliteration: 'Prískilla / Príska',
      language: 'Grego',
      strongCode: 'G4252 / G4251',
    },
    nameMeaning: 'Diminutivo romano de Prisca: "antiga / venerável" (nome latino comum na sociedade romana).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Meados do séc. I d.C.',
    locations: ['Roma', 'Corinto', 'Éfeso'],
    summary:
      'Mestra e colaboradora cristã atuante ao lado de seu marido Áquila; acolheu Paulo em Corinto, instruiu Apolo em Éfeso e sediou igrejas domésticas.',
    historicalContext:
      'Deixou Roma em decorrência do edito de expulsão dos judeus promulgado pelo imperador Cláudio (c. 49 d.C., citado em Atos 18:2 e por Suetônio).',
    genealogySummary:
      'Esposa de Áquila (judeu natural do Ponto); sua ascendência familiar não é registrada.',
    family: {
      parents: [],
      spouses: [{ name: 'Áquila', role: 'Marido e parceiro de ofício (fabricantes de tendas)' }],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Expulsão de Roma e encontro com Paulo em Corinto',
        description: 'Hospeda Paulo em Corinto enquanto trabalham juntos no fabrico de tendas.',
        reference: 'Atos 18:1–3',
      },
      {
        orderLabel: '2',
        title: 'Instrução de Apolo em Éfeso',
        description: 'Ao lado de Áquila, expõe com mais exatidão o caminho de Deus ao eloquente Apolo.',
        reference: 'Atos 18:18–26',
      },
      {
        orderLabel: '3',
        title: 'Igreja em casa em Éfeso e Roma',
        description: 'Saudada por Paulo como cooperadora que arriscou a própria vida por ele.',
        reference: 'Romanos 16:3–5; 1 Coríntios 16:19',
      },
    ],
    relatedEvents: [
      'Edito de Cláudio (c. 49 d.C.)',
      'Formação de Apolo em Éfeso',
      'Igrejas domésticas no século I',
    ],
    relatedCharacters: [
      { name: 'Paulo de Tarso', relationship: 'Cooperadora e anfitriã em Corinto', linkedCharacterId: 'paulo' },
    ],
    similarNames: [
      {
        name: 'Prisca',
        distinction: 'Forma não diminutiva do mesmo nome usada nas epístolas de Paulo (Rm 16:3; 2 Tm 4:19).',
        reference: 'Romanos 16:3; 2 Timóteo 4:19',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 18, verse: 26, note: 'Exposição doutrinária a Apolo' },
      { bookId: 'rom', bookName: 'Romanos', chapter: 16, verse: 3, note: 'Saudação como cooperadora em Cristo' },
    ],
  },

  // === 9. GOVERNANTES ESTRANGEIROS ===
  {
    id: 'farao-exodo',
    name: 'Faraó do Êxodo',
    categories: ['governantes_estrangeiros'],
    originalName: {
      script: 'פַּרְעֹה',
      transliteration: 'Parʿōh',
      language: 'Hebraico',
      strongCode: 'H6547',
    },
    nameMeaning:
      'Do egípcio pr-ʿꜣ ("Grande Casa"), título real atribuído ao palácio e posteriormente ao próprio soberano do Egito (não é um nome pessoal).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Datação discutida entre o século XV a.C. (XVIII Dinastia) e o século XIII a.C. (XIX Dinastia)',
    locations: ['Egito (região de Gósen / Ramessés e Mênfis)', 'Mar Vermelho'],
    summary:
      'Soberano egípcio oponente de Moisés e Arão durante as dez pragas e a saída dos israelitas do Egito.',
    historicalContext:
      'O livro de Êxodo utiliza apenas o título "Faraó" sem nome próprio pessoal, razão pela qual a identificação com um faraó específico (como Tutmés III, Amenófis II ou Ramsés II) permanece objeto de debate historiográfico.',
    genealogySummary:
      'Não há genealogia pessoal fornecida; o texto registra apenas a morte de seu primogênito na décima praga (Êx 12:29).',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [{ name: 'Primogênito do faraó', role: 'Morto na décima praga (Êx 12:29)' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Recusa inicial a Moisés e Arão',
        description: 'Endurece as exigências de trabalho dos hebreus após o pedido de partida.',
        reference: 'Êxodo 5:1–18',
      },
      {
        orderLabel: '2',
        title: 'Sucessão das dez pragas',
        description: 'Alterna recuos e endurecimentos diante das pragas até a morte dos primogênitos.',
        reference: 'Êxodo 7–12',
      },
      {
        orderLabel: '3',
        title: 'Perseguição até o Mar Vermelho',
        description: 'Mobiliza os carros de guerra para perseguir Israel e tem suas forças submersas.',
        reference: 'Êxodo 14:5–30',
      },
    ],
    relatedEvents: [
      'Servidão na construção de Pitom e Ramessés',
      'Dez pragas do Egito',
      'Abertura do Mar Vermelho',
    ],
    relatedCharacters: [
      { name: 'Moisés', relationship: 'Interlocutor e líder do Êxodo', linkedCharacterId: 'moises' },
      { name: 'Arão', relationship: 'Porta-voz diante da corte egípcia', linkedCharacterId: 'arao' },
    ],
    similarNames: [
      {
        name: 'Faraó Sisaque / Neco II / Hofra',
        distinction: 'Faraós posteriores cujo nome pessoal é explicitamente citado no Antigo Testamento.',
        reference: '1 Reis 14:25; 2 Reis 23:29; Jeremias 44:30',
      },
    ],
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 5, verse: 2, note: 'Desafio inicial ao nome do Senhor' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 14, verse: 28, note: 'Colapso do exército no Mar Vermelho' },
    ],
  },
  {
    id: 'nabucodonosor',
    name: 'Nabucodonosor II',
    categories: ['governantes_estrangeiros', 'personagens_historicos'],
    originalName: {
      script: 'נְבוּכַדְנֶאצַּר / Nabû-kudurri-uṣur',
      transliteration: 'Nəbûkadneʾṣṣar',
      language: 'Acádio / Hebraico',
      strongCode: 'H5019',
    },
    nameMeaning: 'Do acádio Nabû-kudurri-uṣur: "Ó Nabu, protege meu filho mais velho (ou meu marco de fronteira)".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Império Neobabilônico (reinado: 605–562 a.C.)',
    locations: ['Babilônia', 'Carquemis', 'Jerusalém', 'Ribla'],
    summary:
      'Principal monarca do Império Neobabilônico; venceu o Egito em Carquemis, subjugou Judá em três campanhas e destruiu Jerusalém e o Primeiro Templo em 586 a.C.',
    historicalContext:
      'Amplamente documentado nas Crônicas Babilônicas (BM 21946 registra a captura de Jerusalém em 597 a.C.) e em inscrições monumentais da Babilônia (Porta de Ishtar).',
    genealogySummary:
      'Filho e sucessor de Nabopolassar; sua sucessão em 562 a.C. passou a Evil-Merodaque (Amel-Marduque, cf. 2 Rs 25:27).',
    family: {
      parents: [{ name: 'Nabopolassar', role: 'Pai (fundador da dinastia caldeia, registro extrabíblico)' }],
      spouses: [],
      siblings: [],
      children: [{ name: 'Evil-Merodaque (Amel-Marduque)', role: 'Filho e sucessor (2 Rs 25:27)' }],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Vitória em Carquemis e primeiro cerco a Jerusalém (605 a.C.)',
        description: 'Derrota o Egito, sobe ao trono da Babilônia e leva cativos da nobreza, incluindo Daniel.',
        reference: '2 Reis 24:1; Jeremias 46:2; Daniel 1:1',
      },
      {
        orderLabel: '2',
        title: 'Deportação de Joaquim e destruição de Jerusalém (597 e 586 a.C.)',
        description: 'Destrói o Templo e as muralhas no 19º ano de seu reinado.',
        reference: '2 Reis 24:10–25:21',
      },
      {
        orderLabel: '3',
        title: 'Relatos na corte e reconhecimento ao Altíssimo',
        description: 'Episódios da estátua de ouro e do período de humilhação descritos no livro de Daniel.',
        reference: 'Daniel 2–4',
      },
    ],
    relatedEvents: [
      'Batalha de Carquemis (605 a.C.)',
      'Queda de Jerusalém (586 a.C.)',
      'Exílio babilônico de Judá',
    ],
    relatedCharacters: [
      { name: 'Daniel', relationship: 'Sábio e conselheiro em sua corte', linkedCharacterId: 'daniel' },
      { name: 'Jeremias', relationship: 'Profeta poupado por sua ordem em 586 a.C.', linkedCharacterId: 'jeremias' },
    ],
    similarNames: [
      {
        name: 'Nabucodonosor / Nabucodorosor',
        distinction: 'Grafias diferentes do mesmo nome (Hebraico Nəbûkadneʾṣṣar e Nəbûkadreʾṣṣar em Jeremias e Ezequiel).',
        reference: '2 Reis 24:1; Jeremias 21:2',
      },
    ],
    references: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 25, verse: 8, note: 'Destruição de Jerusalém em 586 a.C.' },
      { bookId: 'dan', bookName: 'Daniel', chapter: 4, verse: 34, note: 'Proclamação atribuída a Nabucodonosor' },
    ],
  },
  {
    id: 'ciro',
    name: 'Ciro II (o Grande)',
    categories: ['governantes_estrangeiros', 'personagens_historicos'],
    originalName: {
      script: 'כּוֹרֶשׁ',
      transliteration: 'Kôreš',
      language: 'Persa / Hebraico',
      strongCode: 'H3566',
    },
    nameMeaning:
      'Do persa antigo Kūruš; etimologia debatida entre historiadores e linguistas (propostas incluem "pastor" ou "aquele que humilha o inimigo", sem consenso).',
    nameMeaningDocumented: false,
    historicalPeriod: 'Império Persa Aquemênida (reinado: 559–530 a.C.)',
    locations: ['Pérsia / Anshan', 'Babilônia', 'Ecbátana'],
    summary:
      'Fundador do Império Persa Aquemênida; conquistou a Babilônia em 539 a.C. e emitiu o edito que autorizou os judeus a retornar e reconstruir o Templo em Jerusalém.',
    historicalContext:
      'Sua política de repatriação de povos e restauração de santuários locais está atestada no Cilindro de Ciro (539 a.C., Museu Britânico).',
    genealogySummary:
      'Filho de Cambises I (segundo fontes persas e gregas); sucedido por Cambises II.',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Profecia nominal em Isaías',
        description: 'Designado em Isaías 44:28–45:1 como "meu pastor" e "ungido" para a restauração de Jerusalém.',
        reference: 'Isaías 44:28–45:1',
      },
      {
        orderLabel: '2',
        title: 'Conquista da Babilônia (539 a.C.)',
        description: 'Toma a capital babilônica sem destruição prolongada.',
        reference: 'Daniel 5:30–31; 6:28',
      },
      {
        orderLabel: '3',
        title: 'Edito de restauração (538 a.C.)',
        description: 'Autoriza o retorno de Sesbazar e Zorobabel com os vasos do Templo.',
        reference: '2 Crônicas 36:22–23; Esdras 1:1–11',
      },
    ],
    relatedEvents: [
      'Queda da Babilônia (539 a.C.)',
      'Edito de Ciro (Esdras 1 / 6:3–5)',
    ],
    relatedCharacters: [
      { name: 'Daniel', relationship: 'Ativo na corte até o 3º ano de Ciro', linkedCharacterId: 'daniel' },
    ],
    similarNames: [
      {
        name: 'Quirino (Cireneu em traduções antigas)',
        distinction: 'Governador romano da Síria no século I d.C. sem relação com Ciro da Pérsia.',
        reference: 'Lucas 2:2',
      },
    ],
    references: [
      { bookId: 'ezr', bookName: 'Esdras', chapter: 1, verse: 1, note: 'Promulgação do edito de retorno' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 45, verse: 1, note: 'Oráculo sobre Ciro' },
    ],
  },
  {
    id: 'pilatos',
    name: 'Pôncio Pilatos',
    categories: ['governantes_estrangeiros', 'personagens_historicos'],
    originalName: {
      script: 'Πόντιος Πιλᾶτος',
      transliteration: 'Póntios Pilâtos',
      language: 'Latim / Grego',
      strongCode: 'G4194 / G4091',
    },
    nameMeaning:
      'Pontius é nome gentílico romano; Pilatus é cognome latino de etimologia não comprovada (frequentemente associado a pilum "dardo" ou pileatus "liberto com barrete", sem documentação definitiva).',
    nameMeaningDocumented: false,
    historicalPeriod: 'Prefeito romano da Judeia (26–36 d.C.)',
    locations: ['Cesareia Marítima (sede administrativa)', 'Jerusalém (pretório)'],
    summary:
      'Quinto governador (praefectus) romano da província da Judeia; presidiu o julgamento civil de Jesus e autorizou sua crucificação.',
    historicalContext:
      'Atestado por Tácito (Anais XV.44), Flávio Josefo, Fílon de Alexandria e pela inscrição latina "Pilatus Stone" descoberta em Cesareia Marítima em 1961.',
    genealogySummary: 'Pertencente à ordem equestre romana; laços familiares não são registrados na Bíblia.',
    family: {
      parents: [],
      spouses: [{ name: 'Esposa de Pilatos (nome não citado)', role: 'Enviou recado durante o julgamento (Mt 27:19)' }],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Governo na Judeia (26–36 d.C.)',
        description: 'Mencionado em Lucas 3:1 no 15º ano de Tibério César e no episódio dos galileus mortos no Templo.',
        reference: 'Lucas 3:1; 13:1',
      },
      {
        orderLabel: '2',
        title: 'Julgamento de Jesus no Pretório',
        description: 'Interroga Jesus sobre o título "Rei dos Judeus", envia-o a Herodes Antipas e cede à sentença de cruz.',
        reference: 'Mateus 27:11–26; Lucas 23:1–25; João 18:28–19:16',
      },
      {
        orderLabel: '3',
        title: 'Inscrição da cruz e guarda do sepulcro',
        description: 'Redige o título em hebraico, latim e grego e autoriza a guarda no túmulo.',
        reference: 'Mateus 27:62–66; João 19:19–22',
      },
    ],
    relatedEvents: [
      'Processo romano contra Jesus',
      'Incidente dos galileus em Lucas 13:1',
    ],
    relatedCharacters: [
      { name: 'Herodes Antipas', relationship: 'Tetrarca com quem se reconciliou no julgamento de Jesus', linkedCharacterId: 'herodes-antipas' },
      { name: 'José Caifás', relationship: 'Sumo sacerdote que entregou Jesus ao pretório', linkedCharacterId: 'caifas' },
    ],
    similarNames: [
      {
        name: 'Félix e Pórcio Festo',
        distinction: 'Procuradores romanos posteriores na Judeia que julgaram o apóstolo Paulo em Cesareia.',
        reference: 'Atos 24–25',
      },
    ],
    references: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 3, verse: 1, note: 'Marco cronológico oficial de Lucas' },
      { bookId: 'joh', bookName: 'João', chapter: 19, verse: 19, note: 'Título trilingue fixado na cruz' },
      { bookId: '1ti', bookName: '1 Timóteo', chapter: 6, verse: 13, note: 'Confissão diante de Pôncio Pilatos' },
    ],
  },
  {
    id: 'herodes-antipas',
    name: 'Herodes Antipas',
    categories: ['governantes_estrangeiros', 'personagens_historicos'],
    originalName: {
      script: 'Ἡρῴδης Ἀντίπας',
      transliteration: 'Hērōdēs Antípas',
      language: 'Grego',
      strongCode: 'G2264',
    },
    nameMeaning: 'Herodes: "descendente de herói" (ou ligado ao nome dinástico); Antipas: abreviação de Antípatro ("semelhante ao pai").',
    nameMeaningDocumented: true,
    historicalPeriod: 'Tetrarca da Galileia e Pereia (4 a.C. – 39 d.C.)',
    locations: ['Sépforis', 'Tiberíades', 'Maquero (segundo Josefo)', 'Jerusalém'],
    summary:
      'Filho de Herodes, o Grande; governou a Galileia e a Pereia durante os ministérios de João Batista e de Jesus, ordenando a prisão e execução de João.',
    historicalContext:
      'Fundador da cidade de Tiberíades às margens do mar da Galileia; destituído e exilado por Calígula em 39 d.C. (segundo Flávio Josefo).',
    genealogySummary:
      'Filho de Herodes, o Grande, com Maltace (samaritana); casou-se com a filha de Aretas IV e depois com Herodias, esposa de seu meio-irmão Filipe.',
    family: {
      parents: [{ name: 'Herodes, o Grande', role: 'Pai', linkedCharacterId: 'herodes-grande' }],
      spouses: [{ name: 'Herodias', role: 'Esposa (ex-mulher de seu irmão Filipe)' }],
      siblings: [{ name: 'Arquelau e Filipe (tetrarca)', role: 'Meio-irmãos' }],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Divisão da tetrarquia (4 a.C.)',
        description: 'Recebe a Galileia e a Pereia após a morte de Herodes, o Grande.',
        reference: 'Lucas 3:1',
      },
      {
        orderLabel: '2',
        title: 'Execução de João Batista',
        description: 'Prende João por denunciar seu casamento com Herodias e o decapita no banquete.',
        reference: 'Marcos 6:14–29',
      },
      {
        orderLabel: '3',
        title: 'Interrogatório de Jesus em Jerusalém',
        description: 'Recebe Jesus enviado por Pilatos, ridiculariza-o e devolve-o ao prefeito romano.',
        reference: 'Lucas 23:6–12',
      },
    ],
    relatedEvents: [
      'Martírio de João Batista',
      'Interrogatório de Jesus durante a Páscoa',
    ],
    relatedCharacters: [
      { name: 'Herodes, o Grande', relationship: 'Pai', linkedCharacterId: 'herodes-grande' },
      { name: 'João Batista', relationship: 'Profeta preso e decapitado por sua ordem', linkedCharacterId: 'joao-batista' },
      { name: 'Pôncio Pilatos', relationship: 'Prefeito romano da Judeia', linkedCharacterId: 'pilatos' },
    ],
    similarNames: [
      {
        name: 'Herodes, o Grande',
        distinction: 'Pai de Antipas; rei de toda a Judeia no nascimento de Jesus.',
        reference: 'Mateus 2:1',
        linkedCharacterId: 'herodes-grande',
      },
      {
        name: 'Herodes Agripa I e Agripa II',
        distinction: 'Sobrinho (executou Tiago em Atos 12) e sobrinho-neto (ouviu Paulo em Atos 25–26).',
        reference: 'Atos 12:1; 25:13',
      },
    ],
    references: [
      { bookId: 'mar', bookName: 'Marcos', chapter: 6, verse: 17, note: 'Prisão de João Batista' },
      { bookId: 'luk', bookName: 'Lucas', chapter: 23, verse: 7, note: 'Jurisdição galileia no processo de Jesus' },
    ],
  },

  // === 10. PERSONAGENS HISTÓRICOS ===
  {
    id: 'neemias',
    name: 'Neemias',
    categories: ['personagens_historicos'],
    originalName: {
      script: 'נְחֶמְיָה',
      transliteration: 'Nəḥemyāh',
      language: 'Hebraico',
      strongCode: 'H5166',
    },
    nameMeaning: '"YHWH consolou / conforta".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Período Persa (c. 445–432 a.C., reinado de Artaxerxes I)',
    locations: ['Susã (corte persa)', 'Jerusalém (muralhas e portas)'],
    summary:
      'Copeiro do rei persa Artaxerxes I e posteriormente governador (peḥāh) da província de Judá; reconstruiu as muralhas de Jerusalém em 52 dias.',
    historicalContext:
      'Os Papiros de Elefantina (407 a.C.) corroboram figuras contemporâneas citadas no livro de Neemias, como Sambalate, governador de Samaria, e o sumo sacerdote Joanã.',
    genealogySummary:
      'Filho de Hacalias (Ne 1:1); seu irmão Hanani também atuou em Jerusalém (Ne 1:2; 7:2).',
    family: {
      parents: [{ name: 'Hacalias', role: 'Pai' }],
      spouses: [],
      siblings: [{ name: 'Hanani', role: 'Irmão' }],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Comissão em Susã (445 a.C.)',
        description: 'No 20º ano de Artaxerxes, obtém autorização real para reconstruir Jerusalém.',
        reference: 'Neemias 1:1–2:8',
      },
      {
        orderLabel: '2',
        title: 'Reconstrução das muralhas em 52 dias',
        description: 'Organiza famílias nos trechos da muralha apesar da oposição de Sambalate e Tobias.',
        reference: 'Neemias 3–6:15',
      },
      {
        orderLabel: '3',
        title: 'Reformas sociais e segundo mandato',
        description: 'Combate a usura, participa da leitura da Lei com Esdras e corrige abusos em nova visita.',
        reference: 'Neemias 5; 8; 13:6–31',
      },
    ],
    relatedEvents: [
      'Reconstrução da muralha de Jerusalém',
      'Renovação do pacto em Neemias 9–10',
    ],
    relatedCharacters: [
      { name: 'Esdras', relationship: 'Sacerdote e escriba parceiro nas reformas religiosas', linkedCharacterId: 'esdras' },
    ],
    similarNames: [
      {
        name: 'Neemias (de Bete-Zur)',
        distinction: 'Filho de Azbuque, líder de metade do distrito de Bete-Zur que reparou outro trecho da muralha.',
        reference: 'Neemias 3:16',
      },
      {
        name: 'Neemias (companhia de Zorobabel)',
        distinction: 'Retornado na primeira leva com Zorobabel décadas antes.',
        reference: 'Esdras 2:2',
      },
    ],
    references: [
      { bookId: 'neh', bookName: 'Neemias', chapter: 2, verse: 17, note: 'Mobilização para reconstruir os muros' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 6, verse: 15, note: 'Conclusão em 52 dias' },
    ],
  },
  {
    id: 'joao-batista',
    name: 'João Batista',
    categories: ['profetas', 'personagens_historicos'],
    originalName: {
      script: 'Ἰωάννης ὁ Βαπτιστής',
      transliteration: 'Iōánnēs ho Baptistḗs',
      language: 'Grego',
      strongCode: 'G2491 / G910',
    },
    nameMeaning: 'João (heb. Yôḥānān): "YHWH é gracioso"; Batista: "o que imerge / batiza".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C. (ministério c. 27–29 d.C.)',
    locations: ['Deserto da Judeia', 'Rio Jordão (Betânia além do Jordão)', 'Enom perto de Salim'],
    summary:
      'Profeta ascético do deserto e precursor imediato de Jesus; pregou o batismo de arrependimento no Jordão e foi executado por Herodes Antipas.',
    historicalContext:
      'Atestado fora do Novo Testamento pelo historiador judeu Flávio Josefo (Antiguidades Judaicas XVIII.5.2), que confirma seu batismo moral, sua influência popular e sua execução por Antipas na fortaleza de Maquero.',
    genealogySummary:
      'Filho único do sacerdote Zacarias (turno de Abias) e de Isabel (linhagem de Arão); parente de Jesus segundo Lucas 1:36.',
    family: {
      parents: [
        { name: 'Zacarias', role: 'Pai (sacerdote)', linkedCharacterId: 'zacarias-sacerdote' },
        { name: 'Isabel', role: 'Mãe' },
      ],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Nascimento anunciado e retiro no deserto',
        description: 'Cresce no deserto até o dia de sua manifestação pública a Israel.',
        reference: 'Lucas 1:57–80',
      },
      {
        orderLabel: '2',
        title: 'Pregação no Jordão e batismo de Jesus',
        description: 'Prega no 15º ano de Tibério César e batiza Jesus no rio Jordão.',
        reference: 'Mateus 3:1–17; Lucas 3:1–22',
      },
      {
        orderLabel: '3',
        title: 'Prisão e decapitação sob Herodes Antipas',
        description: 'Preso por censurar a união com Herodias, é decapitado na fortaleza.',
        reference: 'Marcos 6:17–29; Mateus 11:2–11',
      },
    ],
    relatedEvents: [
      'Batismo de Jesus no Jordão',
      'Testemunho "Eis o Cordeiro de Deus"',
      'Execução em banquete de Herodes Antipas',
    ],
    relatedCharacters: [
      { name: 'Zacarias (pai de João Batista)', relationship: 'Pai', linkedCharacterId: 'zacarias-sacerdote' },
      { name: 'Herodes Antipas', relationship: 'Tetrarca que ordenou sua morte', linkedCharacterId: 'herodes-antipas' },
    ],
    similarNames: [
      {
        name: 'João (filho de Zebedeu)',
        distinction: 'Apóstolo de Jesus; nos Evangelhos, alguns de seus primeiros discípulos haviam seguido antes a João Batista.',
        reference: 'João 1:35–40',
        linkedCharacterId: 'joao-apostolo',
      },
    ],
    references: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 3, verse: 2, note: 'Início histórico da palavra a João no deserto' },
      { bookId: 'joh', bookName: 'João', chapter: 1, verse: 29, note: 'Testemunho junto ao Jordão' },
    ],
  },
  {
    id: 'gamaliel',
    name: 'Gamaliel I (o Velho)',
    categories: ['personagens_historicos'],
    originalName: {
      script: 'Γαμαλιήλ / גַּמְלִיאֵל',
      transliteration: 'Gamaliḗl / Gamlîʾēl',
      language: 'Grego',
      strongCode: 'G1059',
    },
    nameMeaning: '"Recompensa de Deus" ou "Deus fez bem / retribuiu".',
    nameMeaningDocumented: true,
    historicalPeriod: 'Séc. I d.C. (c. 20–50 d.C.)',
    locations: ['Jerusalém (Sinédrio e escola farisaica)'],
    summary:
      'Mestre da Lei fariseu de alto prestígio no Sinédrio, mentor de Paulo de Tarso e autor da moção de prudência que poupou os apóstolos em Atos 5.',
    historicalContext:
      'Reconhecido na tradição rabínica (Mishná) como Rabban Gamaliel ha-Zaqen ("o Velho"), da escola de Hilel, responsável por ordenações jurídicas influentes em Jerusalém.',
    genealogySummary: 'A Bíblia não registra sua ascendência; na tradição rabínica posterior figura como neto de Hilel.',
    family: {
      parents: [],
      spouses: [],
      siblings: [],
      children: [],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Instrução de Saulo de Tarso',
        description: 'Mencionado por Paulo como seu mestre na exatidão da Lei paterna em Jerusalém.',
        reference: 'Atos 22:3',
      },
      {
        orderLabel: '2',
        title: 'Discurso no Sinédrio sobre os apóstolos',
        description: 'Cita Teudas e Judas o Galileu e propõe não combater o movimento caso proceda de Deus.',
        reference: 'Atos 5:34–40',
      },
    ],
    relatedEvents: [
      'Segunda audiência apostólica diante do Sinédrio',
      'Formação farisaica de Paulo',
    ],
    relatedCharacters: [
      { name: 'Paulo de Tarso', relationship: 'Discípulo formado aos seus pés', linkedCharacterId: 'paulo' },
      { name: 'Simão Pedro', relationship: 'Julgado na sessão em que Gamaliel interveio', linkedCharacterId: 'pedro' },
    ],
    similarNames: [
      {
        name: 'Gamaliel (filho de Pedazur)',
        distinction: 'Príncipe da tribo de Manassés no deserto do Sinai séculos antes (mesma raiz hebraica).',
        reference: 'Números 1:10; 2:20',
      },
    ],
    references: [
      { bookId: 'act', bookName: 'Atos', chapter: 5, verse: 34, note: 'Intervenção ponderada no Sinédrio' },
      { bookId: 'act', bookName: 'Atos', chapter: 22, verse: 3, note: 'Testemunho de Paulo sobre seu mestre' },
    ],
  },
  {
    id: 'herodes-grande',
    name: 'Herodes, o Grande',
    categories: ['reis', 'governantes_estrangeiros', 'personagens_historicos'],
    originalName: {
      script: 'Ἡρῴδης',
      transliteration: 'Hērōdēs',
      language: 'Grego',
      strongCode: 'G2264',
    },
    nameMeaning: '"Descendente de herói" (nome helenístico adotado pela dinastia idumeia).',
    nameMeaningDocumented: true,
    historicalPeriod: 'Rei cliente de Roma na Judeia (37–4 a.C.)',
    locations: ['Jerusalém (Templo e fortaleza Antônia)', 'Belém', 'Cesareia Marítima', 'Heródio', 'Massada'],
    summary:
      'Rei da Judeia nomeado pelo Senado Romano; promoveu megaprojetos arquitetônicos (incluindo a ampliação do Segundo Templo) e governou no nascimento de Jesus.',
    historicalContext:
      'Idumeu aliado a Roma (Marco Antônio e depois Otaviano Augusto), documentado extensamente por Flávio Josefo e pela arqueologia em Cesareia, Massada, Heródio e na esplanada do Templo.',
    genealogySummary:
      'Filho do idumeu Antípatro; pai de Arquelau, Herodes Antipas e Filipe, que dividiram seus domínios após 4 a.C.',
    family: {
      parents: [],
      spouses: [{ name: 'Mariamne I, Maltace e outras esposas dinásticas', role: 'Alianças familiares registradas por Josefo' }],
      siblings: [],
      children: [
        { name: 'Herodes Antipas', role: 'Filho, tetrarca da Galileia', linkedCharacterId: 'herodes-antipas' },
        { name: 'Arquelau e Filipe', role: 'Filhos mencionados no Novo Testamento (Mt 2:22; Lc 3:1)' },
      ],
    },
    lifeline: [
      {
        orderLabel: '1',
        title: 'Reinado e ampliação do Templo',
        description: 'Reina sobre a Judeia como rei aliado de Roma; o Templo reconstruído leva 46 anos em obras.',
        reference: 'Lucas 1:5; João 2:20',
      },
      {
        orderLabel: '2',
        title: 'Visita dos magos e matança em Belém',
        description: 'Consulta os escribas sobre o nascimento do Messias em Belém e ordena o massacre dos meninos.',
        reference: 'Mateus 2:1–18',
      },
      {
        orderLabel: '3',
        title: 'Morte (c. 4 a.C.) e retorno do Egito',
        description: 'Após sua morte, José retorna do Egito evitando a Judeia governada por Arquelau.',
        reference: 'Mateus 2:19–22',
      },
    ],
    relatedEvents: [
      'Reconstrução monumental do Templo de Jerusalém',
      'Fuga da sagrada família ao Egito',
    ],
    relatedCharacters: [
      { name: 'Herodes Antipas', relationship: 'Filho e sucessor na Galileia', linkedCharacterId: 'herodes-antipas' },
      { name: 'Maria de Nazaré', relationship: 'Mãe de Jesus que fugiu ao Egito sob seu decreto', linkedCharacterId: 'maria-nazare' },
    ],
    similarNames: [
      {
        name: 'Herodes Antipas',
        distinction: 'Seu filho, tetrarca da Galileia no ministério de Jesus.',
        reference: 'Marcos 6:14; Lucas 23:7',
        linkedCharacterId: 'herodes-antipas',
      },
      {
        name: 'Herodes Agripa I',
        distinction: 'Seu neto, rei em Atos 12 que executou Tiago e faleceu em Cesareia.',
        reference: 'Atos 12:1, 20–23',
      },
    ],
    references: [
      { bookId: 'mat', bookName: 'Mateus', chapter: 2, verse: 1, note: 'Marco do nascimento de Jesus em Belém' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 2, verse: 16, note: 'Decreto em Belém e arredores' },
    ],
  },
];
