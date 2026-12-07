import type {
  BiblicalFeastEntry,
  BiblicalMonthEntry,
  CalendarSystemComparison,
} from './contracts';

/**
 * Os 12 meses do calendário bíblico lunissolar com correspondência agrícola,
 * estações naturais da Terra de Israel e posição das festas de Levítico 23.
 */
export const BIBLICAL_MONTHS: BiblicalMonthEntry[] = [
  {
    sacredOrder: 1,
    civilOrder: 7,
    preExilicName: 'Abibe ("espigas tenras")',
    postExilicName: 'Nisã',
    hebrewScript: 'אָבִיב / נִיסָן',
    gregorianApprox: 'Março – Abril',
    seasonLabel: 'Primavera / Colheita de Grãos',
    agriculturalCycle: 'Amadurecimento e início da colheita da cevada; últimas chuvas serôdias (malqôš).',
    naturalCycleNote: 'Equinócio da primavera; transição do inverno chuvoso para a estação seca.',
    feastIds: ['pascoa', 'paes-sem-fermento', 'primicias'],
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 2, note: 'Designação como princípio dos meses' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 16, verse: 1, note: 'Observância no mês de Abibe' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 2, verse: 1, note: 'Uso pós-exílico do nome Nisã' },
    ],
  },
  {
    sacredOrder: 2,
    civilOrder: 8,
    preExilicName: 'Zive ("esplendor / flores")',
    postExilicName: 'Iyar',
    hebrewScript: 'זִו / אִיָּר',
    gregorianApprox: 'Abril – Maio',
    seasonLabel: 'Primavera / Colheita de Grãos',
    agriculturalCycle: 'Colheita geral da cevada e início da ceifa do trigo nas terras baixas.',
    naturalCycleNote: 'Cessação das chuvas; florescimento tardio e noites temperadas.',
    feastIds: [],
    references: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 6, verse: 1, note: 'Início da construção do Templo de Salomão no mês de Zive' },
      { bookId: 'num', bookName: 'Números', chapter: 9, verse: 10, note: 'Segunda Páscoa (Pesaḥ Šēnî) no dia 14 para quem estava impuro/em viagem' },
    ],
  },
  {
    sacredOrder: 3,
    civilOrder: 9,
    postExilicName: 'Sivã',
    hebrewScript: 'סִיוָן',
    gregorianApprox: 'Maio – Junho',
    seasonLabel: 'Verão / Colheita de Frutos',
    agriculturalCycle: 'Plena colheita do trigo nas terras altas e poda das vinhas.',
    naturalCycleNote: 'Início da estação seca e ventos quentes do deserto (ḥamsîn).',
    feastIds: ['pentecostes'],
    references: [
      { bookId: 'est', bookName: 'Ester', chapter: 8, verse: 9, note: 'Menção pós-exílica ao mês de Sivã' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 19, verse: 1, note: 'Chegada de Israel ao Sinai no terceiro mês' },
    ],
  },
  {
    sacredOrder: 4,
    civilOrder: 10,
    postExilicName: 'Tamuz',
    hebrewScript: 'תַּמּוּז',
    gregorianApprox: 'Junho – Julho',
    seasonLabel: 'Verão / Colheita de Frutos',
    agriculturalCycle: 'Fim da colheita de cereais e maturação dos primeiros figos e uvas.',
    naturalCycleNote: 'Verão seco sustentado pelo orvalho noturno nas encostas.',
    feastIds: [],
    references: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 25, verse: 3, note: 'Abertura da brecha na muralha de Jerusalém no 4º mês' },
      { bookId: 'zec', bookName: 'Zacarias', chapter: 8, verse: 19, note: 'Referência posterior ao jejum do quarto mês' },
    ],
  },
  {
    sacredOrder: 5,
    civilOrder: 11,
    postExilicName: 'Abe (Av)',
    hebrewScript: 'אָב',
    gregorianApprox: 'Julho – Agosto',
    seasonLabel: 'Verão / Colheita de Frutos',
    agriculturalCycle: 'Vindima intensa (colheita das uvas) e produção de vinho e passas.',
    naturalCycleNote: 'Pico do calor estival; ausência de chuvas na região.',
    feastIds: [],
    references: [
      { bookId: 'ezr', bookName: 'Esdras', chapter: 7, verse: 8, note: 'Chegada de Esdras a Jerusalém no quinto mês' },
      { bookId: '2ki', bookName: '2 Reis', chapter: 25, verse: 8, note: 'Incêndio do Templo no quinto mês (586 a.C.)' },
    ],
  },
  {
    sacredOrder: 6,
    civilOrder: 12,
    postExilicName: 'Elul',
    hebrewScript: 'אֱלוּל',
    gregorianApprox: 'Agosto – Setembro',
    seasonLabel: 'Verão / Colheita de Frutos',
    agriculturalCycle: 'Colheita de figos, romãs, tâmaras e início da apanha das azeitonas.',
    naturalCycleNote: 'Final do verão seco; preparação dos campos antes das chuvas de outono.',
    feastIds: [],
    references: [
      { bookId: 'neh', bookName: 'Neemias', chapter: 6, verse: 15, note: 'Conclusão das muralhas de Jerusalém em 25 de Elul' },
    ],
  },
  {
    sacredOrder: 7,
    civilOrder: 1,
    preExilicName: 'Etanim ("ribeiros perenes")',
    postExilicName: 'Tisri',
    hebrewScript: 'אֵתָנִים / תִּשְׁרֵי',
    gregorianApprox: 'Setembro – Outubro',
    seasonLabel: 'Outono / Primeiras Chuvas',
    agriculturalCycle: 'Conclusão das colheitas de frutas, prensagem de azeite e preparação para a aração.',
    naturalCycleNote: 'Equinócio de outono; expectativa pelas chuvas temporãs (yôreh) após o verão.',
    feastIds: ['trombetas', 'expiacao', 'tabernaculos', 'jubileu'],
    references: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 8, verse: 2, note: 'Dedicação do Templo de Salomão no mês de Etanim' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 24, note: 'Concentração das solenidades do sétimo mês' },
    ],
  },
  {
    sacredOrder: 8,
    civilOrder: 2,
    preExilicName: 'Bul ("chuva / produção")',
    postExilicName: 'Marchesvã (Cheshvan)',
    hebrewScript: 'בּוּל / מַרְחֶשְׁוָן',
    gregorianApprox: 'Outubro – Novembro',
    seasonLabel: 'Outono / Primeiras Chuvas',
    agriculturalCycle: 'Aração e semeadura principal de trigo e cevada após as chuvas temporãs.',
    naturalCycleNote: 'Início regular da estação chuvosa na Síria-Palestina.',
    feastIds: [],
    references: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 6, verse: 38, note: 'Conclusão das obras do Templo no mês de Bul' },
    ],
  },
  {
    sacredOrder: 9,
    civilOrder: 3,
    postExilicName: 'Quisleu',
    hebrewScript: 'כִּסְלֵו',
    gregorianApprox: 'Novembro – Dezembro',
    seasonLabel: 'Inverno / Chuvas e Semeadura',
    agriculturalCycle: 'Semeadura tardia e cuidado com olivais e pastagens invernais.',
    naturalCycleNote: 'Queda acentuada de temperatura e chuvas frequentes (Jr 36:22 menciona braseiro aceso).',
    feastIds: [],
    references: [
      { bookId: 'neh', bookName: 'Neemias', chapter: 1, verse: 1, note: 'Recebimento de notícias em Susã no mês de Quisleu' },
      { bookId: 'zec', bookName: 'Zacarias', chapter: 7, verse: 1, note: 'Datação no nono mês, Quisleu' },
      { bookId: 'joh', bookName: 'João', chapter: 10, verse: 22, note: 'Festa da Dedicação (Hanuká, 25 de Quisleu) no inverno' },
    ],
  },
  {
    sacredOrder: 10,
    civilOrder: 4,
    postExilicName: 'Tebete',
    hebrewScript: 'טֵבֵת',
    gregorianApprox: 'Dezembro – Janeiro',
    seasonLabel: 'Inverno / Chuvas e Semeadura',
    agriculturalCycle: 'Crescimento vegetativo dos cereais alimentados pelas chuvas de inverno.',
    naturalCycleNote: 'Mês mais frio do ano nas montanhas da Judeia; ocorrência eventual de neve em Jerusalém.',
    feastIds: [],
    references: [
      { bookId: 'est', bookName: 'Ester', chapter: 2, verse: 16, note: 'Coroação de Ester no décimo mês, Tebete' },
    ],
  },
  {
    sacredOrder: 11,
    civilOrder: 5,
    postExilicName: 'Sebate',
    hebrewScript: 'שְׁבָט',
    gregorianApprox: 'Janeiro – Fevereiro',
    seasonLabel: 'Inverno / Chuvas e Semeadura',
    agriculturalCycle: 'Floração inicial das amendoeiras (šāqēd, cf. Jr 1:11) e poda de árvores frutíferas.',
    naturalCycleNote: 'Chuvas pesadas e cheias sazonais dos ribeiros (uádis).',
    feastIds: [],
    references: [
      { bookId: 'zec', bookName: 'Zacarias', chapter: 1, verse: 7, note: 'Visões noturnas de Zacarias no mês de Sebate' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 1, verse: 3, note: 'Discursos de Moisés em Moabe no 11º mês' },
    ],
  },
  {
    sacredOrder: 12,
    civilOrder: 6,
    postExilicName: 'Adar',
    hebrewScript: 'אֲדָר',
    gregorianApprox: 'Fevereiro – Março',
    seasonLabel: 'Primavera / Colheita de Grãos',
    agriculturalCycle: 'Colheita do linho (como no Calendário de Gezer) e maturação preliminar da cevada nos vales quentes.',
    naturalCycleNote: 'Chuvas serôdias e avaliação da safra de cevada para decidir eventual mês intercalar (Adar II).',
    feastIds: [],
    references: [
      { bookId: 'ezr', bookName: 'Esdras', chapter: 6, verse: 15, note: 'Conclusão do Segundo Templo em 3 de Adar' },
      { bookId: 'est', bookName: 'Ester', chapter: 9, verse: 21, note: 'Celebração de Purim nos dias 14 e 15 de Adar' },
    ],
  },
];

/**
 * As festas de Levítico 23 e os ciclos sagrados (Sábado, Ano Sabático e Jubileu).
 */
export const BIBLICAL_FEASTS: BiblicalFeastEntry[] = [
  {
    id: 'pascoa',
    name: 'Páscoa',
    hebrewName: 'פֶּסַח',
    transliteration: 'Pesaḥ',
    meaning: '"Passagem" ou "poupar / passar por cima" (Êx 12:13, 27).',
    category: 'levitico_primavera',
    categoryLabel: 'Levítico 23 · Primavera',
    biblicalTiming: '14º dia do 1º mês (Abibe/Nisã), ao cair da tarde',
    monthSacredOrder: 1,
    seasonAndAgriculture: 'Início da primavera, coincidindo com as primeiras espigas de cevada (Abibe) e a estação dos cordeiros novos.',
    historicalContext:
      'Instituída na noite da saída de Israel do Egito (Êx 12); celebrada posteriormente por todo o povo no santuário central sob Josias (2 Rs 23:21–23), após o exílio (Ed 6:19) e durante o Segundo Templo (Lc 2:41; Jo 2:13).',
    scripturalPractices: [
      'Escolha no 10º dia e imolação de um cordeiro ou cabrito macho sem defeito no 14º dia ao entardecer.',
      'No Êxodo original: aspersão de sangue nos umbrais e na verga das portas e refeição às pressas com ervas amargas e pães ázimos.',
      'No período do santuário central (Dt 16:2–7): sacrifício realizado no local escolhido por Deus e consumido naquela noite.',
    ],
    relatedPassagesSummary:
      'Conecta Êxodo 12 e Levítico 23:5 às reformas de Ezequias (2 Cr 30) e Josias (2 Rs 23), à ceia pascal nos Evangelhos sinóticos e à linguagem de 1 Coríntios 5:7 ("Cristo, nossa Páscoa").',
    jewishInterpretations:
      'No judaísmo rabínico (após 70 d.C., sem o Templo), a observância concentra-se no Seder de Pessach em família, com a Hagadá recontando o Êxodo, ervas amargas (maror), matzá e quatro cálices.',
    christianInterpretations:
      'A teologia cristã neotestamentária interpreta a morte de Jesus no período pascal como cumprimento tipológico do cordeiro pascal e fundação da Ceia do Senhor, mantendo porém distinção quanto às datas de observância (Quartodecimanos vs. domingo pascal).',
    divergencesAndNotes:
      'Existem debates exegéticos sobre a cronologia da Última Ceia entre os Evangelhos Sinóticos (ceia pascal na noite de 14–15 de Nisã) e o Evangelho de João (morte de Jesus no dia da Preparação da Páscoa, 14 de Nisã).',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 11, note: 'Instituição original no Egito' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 5, note: 'Prescrição no calendário litúrgico' },
      { bookId: '1co', bookName: '1 Coríntios', chapter: 5, verse: 7, note: 'Leitura apostólica em Paulo' },
    ],
  },
  {
    id: 'paes-sem-fermento',
    name: 'Festa dos Pães sem Fermento (Ázimos)',
    hebrewName: 'חַג הַמַּצּוֹת',
    transliteration: 'Ḥag ha-Maṣṣôt',
    meaning: '"Festa dos Pães Ázimos" (sem fermento, preparados às pressas na saída do Egito).',
    category: 'levitico_primavera',
    categoryLabel: 'Levítico 23 · Primavera',
    biblicalTiming: '15º ao 21º dia do 1º mês (7 dias)',
    monthSacredOrder: 1,
    seasonAndAgriculture: 'Primavera; marca a transição entre a farinha da colheita antiga e o novo ciclo da cevada.',
    historicalContext:
      'Uma das três festas anuais de peregrinação (šālōš rəgālîm, Êx 23:14–17; Dt 16:16) em que os varões compareciam diante do santuário. Frequentemente unida à Páscoa na linguagem popular (Lc 22:1).',
    scripturalPractices: [
      'Remoção completa de todo fermento (śəʾōr) e pão levedado das casas durante sete dias.',
      'Consumo de pães asmos ("pão da aflição", Dt 16:3) e ofertas diárias pelo fogo.',
      'Santas convocações com cessação de trabalho servil no 1º dia (15 de Abibe) e no 7º dia (21 de Abibe).',
    ],
    relatedPassagesSummary:
      'Associada imediatamente à Páscoa em Levítico 23:6–8 e Números 28:17–25; Paulo retoma a imagem da remoção do fermento antigo em 1 Coríntios 5:6–8 como metáfora ética comunitária.',
    jewishInterpretations:
      'No judaísmo, a busca e remoção do chametz (fermentado) e o consumo exclusivo de matzá durante sete dias (oito na diáspora tradicional) simbolizam humildade, liberdade apressada e pureza ritual.',
    christianInterpretations:
      'Leituras cristãs veem na ausência de fermento um símbolo de sinceridade e verdade (1 Co 5:8) e na semana subsequente à Páscoa o contexto da ressurreição e das aparições pascais.',
    divergencesAndNotes:
      'No uso do Segundo Templo (cf. Lc 22:1 e Josefo), o conjunto de 14 a 21 de Nisã passou a ser referido indistintamente ora como "Páscoa", ora como "Pães Ázimos".',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 6, note: 'Sete dias de pães sem fermento' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 16, verse: 3, note: 'Pão da aflição em memória do Êxodo' },
    ],
  },
  {
    id: 'primicias',
    name: 'Primícias',
    hebrewName: 'רֵאשִׁית קְצִיר / עֹמֶר',
    transliteration: 'Rēʾšît Qəṣîr / ʿŌmer',
    meaning: '"Primeiros frutos da colheita" (molho movido da primeira cevada ceifada).',
    category: 'levitico_primavera',
    categoryLabel: 'Levítico 23 · Primavera',
    biblicalTiming: '"No dia seguinte ao sábado" durante a semana dos Ázimos (Lv 23:11)',
    monthSacredOrder: 1,
    seasonAndAgriculture: 'Primeiro corte da cevada amadurecida nos campos da Judeia; proibia-se comer pão ou grão novo antes dessa oferta (Lv 23:14).',
    historicalContext:
      'Cerimônia agrícola de reconhecimento de que a terra e a colheita pertencem a Deus; iniciava a contagem oficial de sete semanas (49 dias) até Pentecostes.',
    scripturalPractices: [
      'Apresentação de um molho (ʿōmer) das primícias da colheita de cevada ao sacerdote.',
      'O sacerdote movia (tənûpāh) o molho perante o Senhor no dia seguinte ao sábado.',
      'Oferta de um cordeiro sem defeito de um ano em holocausto, oferta de cereal e libação de vinho.',
    ],
    relatedPassagesSummary:
      'A expressão "primícias" (aparchḗ) é aplicada por Paulo em 1 Coríntios 15:20, 23 à ressurreição de Cristo como garantia de uma colheita maior.',
    jewishInterpretations:
      'No judaísmo rabínico (Sefirat HaOmer), o "sábado" de Lv 23:11 foi interpretado como o primeiro dia festivo dos Ázimos (15 de Nisã), fixando a apresentação do ômer sempre em 16 de Nisã.',
    christianInterpretations:
      'Comentaristas cristãos frequentemente destacam a coincidência calendárica entre o "dia seguinte ao sábado" (domingo na semana pascal segundo a leitura saduceia/caraíta) e a ressurreição de Jesus, apresentada como interpretação teológica (1 Co 15:20).',
    divergencesAndNotes:
      'Divergência clássica do Segundo Templo: fariseus entendiam "sábado" (šabbāt) como o 1º dia dos Ázimos (15 de Nisã → ômer em 16 de Nisã), enquanto saduceus (boetusianos) entendiam o sábado semanal dentro da semana festiva (→ ômer sempre no domingo); já Qumran deslocava a data para após o fim da festa.',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 10, note: 'Prescrição do molho das primícias' },
      { bookId: '1co', bookName: '1 Coríntios', chapter: 15, verse: 20, note: 'Uso teológico do termo primícias' },
    ],
  },
  {
    id: 'pentecostes',
    name: 'Pentecostes (Festa das Semanas)',
    hebrewName: 'שָׁבוּעוֹת',
    transliteration: 'Šābuʿôt (gr. Pentēkostḗ)',
    meaning: 'Hebraico: "Semanas" (sete semanas completas); Grego: "Quinquagésimo (dia)".',
    category: 'levitico_primavera',
    categoryLabel: 'Levítico 23 · Primavera',
    biblicalTiming: '50º dia a partir da oferta do molho das Primícias (3º mês, Sivã)',
    monthSacredOrder: 3,
    seasonAndAgriculture: 'Encerramento da colheita de grãos com as primícias da ceifa do trigo (Êx 34:22).',
    historicalContext:
      'Segunda grande festa de peregrinação a Jerusalém; incluía explicitamente os filhos, servos, levitas, estrangeiros, órfãos e viúvas na alegria comunitária e na lei da respiga (Lv 23:22; Dt 16:11).',
    scripturalPractices: [
      'Contagem de sete semanas completas (50 dias) desde a apresentação do molho de cevada.',
      'Oferta de dois pães levedados feitos de flor de farinha de trigo novo como primícias ao Senhor (única oferta com fermento movida no altar, sem queimar sobre o altar).',
      'Santa convocação com cessação de trabalho e sacrifícios prescritos (Lv 23:18–20).',
    ],
    relatedPassagesSummary:
      'Ligada em Êxodo 23:16 ("Festa da Sega") e Deuteronômio 16:9–12 à provisão da colheita; em Atos 2, peregrinos da diáspora reunidos em Jerusalém para Pentecostes vivenciam o derramamento do Espírito.',
    jewishInterpretations:
      'Após a destruição do Templo, o judaísmo rabínico associou Shavuot à entrega da Torá no Sinai (Zeman Matan Torateinu, cf. Êx 19:1 no 3º mês), celebrando-a com estudo noturno da Escritura (Tikkun Leil Shavuot) e leitura do livro de Rute.',
    christianInterpretations:
      'O cristianismo celebra o Pentecostes cristão (Atos 2) como nascimento missionário da Igreja e derramamento do Espírito Santo 50 dias após a Páscoa, lido teologicamente como primícias da nova aliança.',
    divergencesAndNotes:
      'Como a data exata de Pentecostes dependia do ponto inicial da contagem do Ômer, grupos como os fariseus celebravam em 6 de Sivã (data fixa no calendário rabínico), enquanto o calendário solar de Qumran fixava em 15 de Sivã (sempre num domingo).',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 16, note: 'Contagem de cinquenta dias e oferta de cereal novo' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 16, verse: 10, note: 'Oferta voluntária conforme a bênção recebida' },
      { bookId: 'act', bookName: 'Atos', chapter: 2, verse: 1, note: 'Reunião em Jerusalém no dia de Pentecostes' },
    ],
  },
  {
    id: 'trombetas',
    name: 'Festa das Trombetas (Dia da Aclamação)',
    hebrewName: 'יוֹם תְּרוּעָה / זִכְרוֹן תְּרוּעָה',
    transliteration: 'Yôm Tərûʿāh / Zikrôn Tərûʿāh',
    meaning: '"Dia de clamor / toque de shofar" ou "Memorial com toque de trombetas".',
    category: 'levitico_outono',
    categoryLabel: 'Levítico 23 · Outono',
    biblicalTiming: '1º dia do 7º mês (Etanim/Tisri)',
    monthSacredOrder: 7,
    seasonAndAgriculture: 'Início do outono após o fim do verão seco; marca a abertura do ciclo solene do sétimo mês e do ano civil agrícola.',
    historicalContext:
      'No Pentateuco não recebe ainda o título "Ano Novo" (Rosh Hashaná); inaugura o sétimo mês sagrado. Em Neemias 8:1–12, Esdras lê publicamente a Lei ao povo reunido exatamente no 1º dia do 7º mês.',
    scripturalPractices: [
      'Descanso solene de todo trabalho servil (šabbātôn).',
      'Santa convocação acompanhada de toques contínuos de shofar/trombeta (tərûʿāh).',
      'Ofertas de holocausto específicas adicionais às ofertas regulares de Lua Nova (Nm 29:1–6).',
    ],
    relatedPassagesSummary:
      'Une a convocação litúrgica de Levítico 23:24 e Números 29:1 à renovação da leitura pública da Torá registrada em Neemias 8:1–10.',
    jewishInterpretations:
      'Na tradição rabínica (Mishná Rosh Hashaná), o 1º de Tisri tornou-se Rosh Hashaná ("Cabeça do Ano"), dia de julgamento divino anual, coroação de Deus como Rei e início dos dez dias de arrependimento (Yamim Noraim) que culminam em Yom Kippur.',
    christianInterpretations:
      'Diferentes tradições cristãs associam simbolicamente o toque de trombeta (1 Ts 4:16; 1 Co 15:52; Ap 8–11) a temas de vigilância e retorno escatológico de Cristo, tratando-se de analogia teológica e não de prescrição calendárica literal no texto de Levítico.',
    divergencesAndNotes:
      'A Bíblia Hebraica apresenta Nisã como 1º mês para as festas (Êx 12:2) e o outono (Etanim/Tisri) para ciclos agrícolas e jubileu (Êx 23:16; Lv 25:9); o título formal "Rosh Hashaná" para 1º de Tisri consolida-se na literatura pós-bíblica/rabínica (com paralelo anterior em Ez 40:1 sobre "princípio do ano").',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 24, note: 'Memorial com toque de trombetas' },
      { bookId: 'num', bookName: 'Números', chapter: 29, verse: 1, note: 'Dia de sonido das trombetas' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 8, verse: 2, note: 'Leitura pública da Lei no 1º dia do 7º mês' },
    ],
  },
  {
    id: 'expiacao',
    name: 'Dia da Expiação (Yom Kippur)',
    hebrewName: 'יוֹם הַכִּפֻּרִים',
    transliteration: 'Yôm ha-Kippûrîm',
    meaning: '"Dia das Expiações / Coberturas (dos pecados)" — o mais solene dia de jejum e purificação anual.',
    category: 'levitico_outono',
    categoryLabel: 'Levítico 23 · Outono',
    biblicalTiming: '10º dia do 7º mês (Etanim/Tisri)',
    monthSacredOrder: 7,
    seasonAndAgriculture: 'Outono inicial, cinco dias antes da colheita celebrativa de Tabernáculos; no 50º ano, marcava a proclamação do Jubileu (Lv 25:9).',
    historicalContext:
      'Único dia do ano em que o sumo sacerdote entrava no Santo dos Santos (Dəbîr) do Tabernáculo/Templo para realizar a expiação pelo santuário, sacerdócio e congregação.',
    scripturalPractices: [
      'Aflição da alma (jejum rigoroso de 24 horas) e cessação absoluta de qualquer trabalho ("sábado de descanso solene").',
      'Ritual de Levítico 16: banho e vestes simples de linho branco do sumo sacerdote, novilho pelo sacerdócio e sorteio de dois bodes — um sacrificado como oferta pelo pecado e o outro (para Azazel) enviado ao deserto.',
      'Aspersão do sangue sobre e diante do propiciatório no Santo dos Santos.',
    ],
    relatedPassagesSummary:
      'Levítico 16 e 23:26–32 constituem a base direta da argumentação cristológica em Hebreus 9–10 e das advertências proféticas sobre jejum sincero e justiça em Isaías 58.',
    jewishInterpretations:
      'No judaísmo rabínico, Yom Kippur é o ápice da teshuvá (arrependimento), jejum total, oração contínua (Kol Nidre, Vidui, Neilah) e reconciliação interpessoal; sem Templo, a oração e o arrependimento substituem os sacrifícios de sangue.',
    christianInterpretations:
      'A Epístola aos Hebreus (9:1–28) interpreta a entrada única de Cristo no santuário celestial com seu próprio sangue como realização definitiva da obra sacerdotal prefigurada em Yom Kippur.',
    divergencesAndNotes:
      'O termo "Azazel" (Lv 16:8, 10, 26) é objeto de três leituras antigas: (1) lugar rochoso/desértico ("bode emissário"), (2) entidade demoníaca do deserto a quem o pecado é devolvido simbolicamente, ou (3) abstração de "remoção total".',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 29, note: 'Liturgia detalhada do Dia da Expiação' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 27, note: 'Convocação anual e aflição da alma' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 7, note: 'Interpretação apostólica do rito do sumo sacerdote' },
    ],
  },
  {
    id: 'tabernaculos',
    name: 'Festa dos Tabernáculos (Cabanas)',
    hebrewName: 'חַג הַסֻּכֹּת',
    transliteration: 'Ḥag ha-Sukkôt',
    meaning: '"Festa das Tendas / Cabanas" (também chamada Festa da Colheita, Êx 23:16).',
    category: 'levitico_outono',
    categoryLabel: 'Levítico 23 · Outono',
    biblicalTiming: '15º ao 21º dia do 7º mês (+ oitavo dia solene, Šəmînî ʿĂṣeret, no dia 22)',
    monthSacredOrder: 7,
    seasonAndAgriculture: 'Encerramento de toda a colheita agrícola do ano (vinha, olival e eira) e oração pelo retorno das chuvas de inverno.',
    historicalContext:
      'Terceira grande festa de peregrinação anual; escolhida por Salomão para dedicar o Primeiro Templo (1 Rs 8:2), retomada após o exílio em Esdras 3:4 e Neemias 8:14–18, e palco do ensino de Jesus em João 7.',
    scripturalPractices: [
      'Habitação em cabanas (sukkôt) construídas com ramos de palmeira, árvores frondosas e salgueiros durante sete dias em memória da habitação em tendas no deserto (Lv 23:42–43).',
      'Oferta decrescente de 70 novilhos ao longo dos sete dias (Nm 29:12–38).',
      'Santa convocação solene no 1º dia e no 8º dia (assembléia solene final).',
    ],
    relatedPassagesSummary:
      'Ligada à dedicação do Templo (1 Rs 8), à visão universalista de Zacarias 14:16–19 e às declarações de Jesus sobre água viva e luz do mundo no contexto das cerimônias de João 7:2, 37 e 8:12.',
    jewishInterpretations:
      'Celebrada com a construção da sucá ao ar livre e o uso ritual das Quatro Espécies (lulav e etrog); nos tempos do Segundo Templo havia libação diária de água da piscina de Siloé (Simchat Beit HaShoevah) e iluminação do pátio das mulheres.',
    christianInterpretations:
      'Autores cristãos destacam a imagem do Deus que "armou tenda" (eskḗnōsen, Jo 1:14) entre a humanidade e a esperança futura da habitação divina com os povos (Ap 7:9–17; 21:3).',
    divergencesAndNotes:
      'Em Neemias 8:17 observa-se que desde os dias de Josué não se celebrara Sukkot exatamente daquela maneira comunitária, evidenciando variações históricas na observância pré-exílica.',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 34, note: 'Sete dias de cabanas no sétimo mês' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 8, verse: 14, note: 'Retomada da festa no retorno do exílio' },
      { bookId: 'joh', bookName: 'João', chapter: 7, verse: 37, note: 'Último e grande dia da festa em Jerusalém' },
    ],
  },
  {
    id: 'sabados',
    name: 'Sábados (Ciclo Semanal)',
    hebrewName: 'שַׁבָּת',
    transliteration: 'Šabbāt',
    meaning: '"Cessação / repouso" (derivado da raiz šābat, cessar o trabalho ordinário).',
    category: 'ciclo_semanal_anual',
    categoryLabel: 'Ciclo Semanal · Levítico 23:3',
    biblicalTiming: 'Todo 7º dia da semana (do pôr do sol de sexta-feira ao pôr do sol de sábado)',
    seasonAndAgriculture: 'Independente das estações agrícolas; ritmo semanal contínuo garantindo descanso a trabalhadores, estrangeiros e animais.',
    historicalContext:
      'Encabeça a lista das santas convocações em Levítico 23:3 e fundamenta o quarto mandamento com dupla motivação: criação (Êx 20:11) e libertação da escravidão no Egito (Dt 5:15).',
    scripturalPractices: [
      'Cessação completa do trabalho produtivo e comercial (Êx 20:8–10; Ne 13:15–22).',
      'Santa convocação e duplicação do holocausto diário no santuário (Nm 28:9–10), além da renovação dos doze pães da proposição (Lv 24:8).',
      'Reuniões sinagogais de leitura da Torá e dos Profetas documentadas no século I d.C. (Lc 4:16; At 13:14–15).',
    ],
    relatedPassagesSummary:
      'Articula Gênesis 2:2–3, o Decálogo, Isaías 58:13–14, os ensinos de Jesus sobre misericórdia no sábado (Mc 2:27) e o argumento do "repouso sabático" (sabbatismós) em Hebreus 4:9.',
    jewishInterpretations:
      'Considerado sinal perpétuo da aliança (Êx 31:13), recebido com alegria (Oneg Shabbat), velas, Kiddush e estudo; a Halachá sistematizou 39 categorias de trabalho proibido (melachot) a partir das obras do Tabernáculo.',
    christianInterpretations:
      'A maioria das igrejas cristãs passou a reunir-se no "primeiro dia da semana" (Dia do Senhor, em memória da ressurreição: At 20:7; Ap 1:10), enquanto tradições cristãs sabatistas mantêm a observância literal do sétimo dia.',
    divergencesAndNotes:
      'Debates do século I d.C. entre escolas farisaicas, os manuscritos de Qumran e os Evangelhos envolviam os limites precisos do que era lícito fazer no sábado (curas, colheita de espigas por necessidade, socorro a animais).',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 3, note: 'O sábado como primeira santa convocação' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 20, verse: 8, note: 'Mandamento do sábado ligado à Criação' },
      { bookId: 'mar', bookName: 'Marcos', chapter: 2, verse: 27, note: 'Ensino de Jesus sobre a finalidade humana do sábado' },
    ],
  },
  {
    id: 'anos-sabaticos',
    name: 'Anos Sabáticos (Shemitá)',
    hebrewName: 'שְׁמִטָּה / שַׁבַּת שַׁבָּתוֹן',
    transliteration: 'Šəmiṭṭāh / Šabbat Šabbātôn',
    meaning: '"Remissão / liberação" e "sábado de repouso solene para a terra".',
    category: 'ciclo_semanal_anual',
    categoryLabel: 'Ciclo de 7 Anos · Levítico 25',
    biblicalTiming: 'Cada 7º ano (ciclo septenal)',
    seasonAndAgriculture: 'Um ano agrícola inteiro sem semeadura, poda ou colheita comercial organizada, permitindo a regeneração do solo e o acesso dos pobres ao que brotar espontaneamente.',
    historicalContext:
      'Legislado em Êxodo 23:10–11, Levítico 25:1–7 e Deuteronômio 15:1–18; 2 Crônicas 36:21 interpreta os 70 anos de exílio como reposição dos sábados da terra negligenciados, e Neemias 10:31 registra o compromisso pós-exílico de guardá-lo.',
    scripturalPractices: [
      'Descanso agrícola total da terra no 7º ano; frutos espontâneos ficam disponíveis para servos, estrangeiros e animais.',
      'Remissão (šəmiṭṭāh) de dívidas entre israelitas no final do sétimo ano (Dt 15:1–2).',
      'Leitura pública integral da Torá diante de todo Israel na Festa dos Tabernáculos do ano sabático (Dt 31:10–13).',
    ],
    relatedPassagesSummary:
      'Conecta a ética ecológica e social de Levítico 25 e Deuteronômio 15 ao lamento histórico de 2 Crônicas 36:21 e ao pacto de Neemias 10:31.',
    jewishInterpretations:
      'Observado até hoje na Terra de Israel (como o ano 5782 / 2021–2022 na contagem rabínica). Como a remissão literal de dívidas desestimulava empréstimos a pobres antes do 7º ano, Hilel instituiu no século I a.C. o instrumento jurídico do Prozbul.',
    christianInterpretations:
      'Tradições cristãs interpretam os princípios da Shemitá como paradigma ético-teológico de sustentabilidade da criação, perdão de dívidas e proteção aos vulneráveis (cf. Lc 4:18–19; Mt 6:12).',
    divergencesAndNotes:
      'Fontes como 1 Macabeus 6:49, 53 e Flávio Josefo comprovam a observância real do ano sabático na Judeia durante o período helenístico-romano (causando inclusive escassez durante cercos).',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 25, verse: 4, note: 'Ano de descanso solene para a terra' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 15, verse: 1, note: 'Remissão das dívidas ao fim de sete anos' },
      { bookId: '2ch', bookName: '2 Crônicas', chapter: 36, verse: 21, note: 'Interpretação exílica sobre os sábados da terra' },
    ],
  },
  {
    id: 'jubileu',
    name: 'Ano do Jubileu',
    hebrewName: 'יוֹבֵל',
    transliteration: 'Yôbēl',
    meaning: '"Chifre de carneiro (shofar)" usado para proclamar a liberdade no 50º ano.',
    category: 'ciclo_semanal_anual',
    categoryLabel: 'Ciclo de 50 Anos · Levítico 25',
    biblicalTiming: '50º ano, após sete ciclos de sete anos (proclamado no 10º dia do 7º mês — Dia da Expiação)',
    monthSacredOrder: 7,
    seasonAndAgriculture: 'Implicava dois anos consecutivos sem cultivo sistemático (49º ano sabático + 50º ano do Jubileu), apoiados na provisão triplicada prometida no 48º ano (Lv 25:20–22).',
    historicalContext:
      'Legislação socioeconômica única no Antigo Oriente Próximo para impedir o latifúndio permanente e a escravidão hereditária por dívidas em Israel ("a terra é minha", Lv 25:23).',
    scripturalPractices: [
      'Toque do shofar (yôbēl) por toda a terra no Dia da Expiação do 49º/50º ano.',
      'Proclamação de liberdade (dərôr) aos habitantes: alforria de israelitas endividados que trabalhavam como servos.',
      'Restituição das propriedades rurais ancestrais à família tribal original (exceto casas muradas em cidades não resgatadas em um ano).',
    ],
    relatedPassagesSummary:
      'Isaías 61:1–2 retoma o vocabulário de proclamação de liberdade (dərôr / "ano aceitável do Senhor"), citado programaticamente por Jesus na sinagoga de Nazaré em Lucas 4:18–19.',
    jewishInterpretations:
      'No Talmud (Arachin 32b), afirma-se que a observância jurídica obrigatória do Jubileu cessou após a dispersão das tribos transjordanas e de Israel no exílio assírio, embora o conceito permaneça central na tradição ética.',
    christianInterpretations:
      'A leitura de Isaías 61 em Lucas 4:18–21 leva a tradição cristã a interpretar o ministério de Jesus como "Jubileu espiritual/messiânico" de libertação do pecado, cura e reconciliação.',
    divergencesAndNotes:
      'Historiadores debatem (1) se o 50º ano era contado separadamente ou coincidia com o 1º ano do ciclo seguinte, e (2) em que medida o Jubileu foi praticado literalmente na monarquia (não há relato narrativo explícito de sua execução, embora Ezequiel 46:17 mencione o "ano da liberdade").',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 25, verse: 10, note: 'Proclamação de liberdade no quinquagésimo ano' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 61, verse: 1, note: 'Eco profético da proclamação de liberdade' },
      { bookId: 'luk', bookName: 'Lucas', chapter: 4, verse: 18, note: 'Leitura de Isaías 61 por Jesus em Nazaré' },
    ],
  },
];

/**
 * Diferenciação estrutural entre Calendário Bíblico, Judaico Rabínico e Gregoriano.
 */
export const CALENDAR_SYSTEM_COMPARISONS: CalendarSystemComparison[] = [
  {
    id: 'biblico',
    title: 'Calendário Bíblico (Pentateuco e Período do Templo)',
    basisLabel: 'Lunissolar observacional (Lua Nova + cevada Abibe)',
    yearStart: '1º mês na primavera (Abibe/Nisã, Êx 12:2), com contagem agrícola paralela iniciando no outono (Êx 23:16; Lv 25:9).',
    monthStructure: '12 meses iniciados pela observação visual da Lua Nova (Rosh Chodesh); originalmente numerados (1º ao 12º) ou com nomes cananeus (Abibe, Zive, Etanim, Bul).',
    leapAdjustment: 'Ajuste empírico pelo estado da cevada (abibe) e testemunho ocular de testemunhas do Sinédrio no Segundo Templo.',
    keyDistinctions: [
      'Não apresenta regras matemáticas fixas no texto bíblico para o mês intercalar.',
      'As festas de Levítico 23 estão diretamente ligadas às colheitas locais de Israel (cevada, trigo, vindima).',
      'Nota histórica: os manuscritos de Qumran (Livro dos Jubileus / 1 Enoque) defendiam um calendário solar paralelo de 364 dias.',
    ],
  },
  {
    id: 'rabinico',
    title: 'Calendário Judaico Rabínico (Pós-exílico e Atual)',
    basisLabel: 'Lunissolar calculado matematicamente (Ciclo Metônico de 19 anos)',
    yearStart: 'Ano Novo civil e litúrgico (Rosh Hashaná) fixado no 1º de Tisri (outono), contando os anos a partir da era tradicional da Criação (Anno Mundi).',
    monthStructure: '12 meses (ou 13 em anos bissextos) com nomes babilônicos adotados após o Exílio (Nisã, Iyar, Sivã... até Adar / Adar II).',
    leapAdjustment: '7 anos embolísmicos a cada 19 anos (anos 3, 6, 8, 11, 14, 17 e 19) acrescentando Adar I/II; regras de adiamento (dehiyot) evitam que Yom Kippur caia adjacente ao Sábado.',
    keyDistinctions: [
      'Sistematização matemática atribuída tradicionalmente a Hilel II por volta de 358–359 d.C. após o fim da observação pelo Sinédrio.',
      'Fixa datas como 6 de Sivã para Shavuot e 16 de Nisã para o Ômer.',
      'Não deve ser retroprojetado de modo anacrônico sobre os séculos anteriores ao Exílio sem as devidas ressalvas.',
    ],
  },
  {
    id: 'gregoriano',
    title: 'Calendário Gregoriano (Civil Moderno)',
    basisLabel: 'Solar puro (órbita terrestre de 365,2425 dias)',
    yearStart: '1º de janeiro (inverno no hemisfério norte), sem relação com as estações agrícolas do Levante ou com a Lua.',
    monthStructure: '12 meses fixos de 28 a 31 dias (janeiro a dezembro) desvinculados das fases lunares.',
    leapAdjustment: '1 dia extra (29 de fevereiro) a cada 4 anos, exceto anos seculares não divisíveis por 400 (reforma promulgada em 1582 d.C. por Gregório XIII).',
    keyDistinctions: [
      'Como um ano lunar de 12 meses (~354 dias) é ~11 dias menor que o ano solar (~365 dias), as festas bíblicas deslocam-se dentro de faixas de semanas no calendário gregoriano.',
      'Por isso é incorreto fixar equivalências rígidas (ex.: afirmar que 14 de Nisã cai sempre no mesmo dia de abril).',
    ],
  },
];
