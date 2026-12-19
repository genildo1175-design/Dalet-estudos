import type {
  ConstructionHistoryEntry,
  SanctuaryElementEntry,
  TempleComparisonRow,
} from './contracts';

// Uma imagem própria por assunto (18 dez 2026, pedido de Genildo):
// gráfico escuro e dourado dos cards da Linha do Tempo, sem texto
// na imagem. Antes eram 4 pranchas repetidas para 12 assuntos e o
// Templo Pós-Exílico não tinha imagem nenhuma. Cada assunto tem
// também a miniatura leve (mini-*, 480px) para o card do índice
// (18 dez 2026, 21:04): a imagem do assunto apresentável no card
// sem baixar a imagem grande de todos de uma vez.
import IMG_PATIO from '../../assets/images/tabernaculo/assunto-patio-externo.webp';
import MINI_PATIO from '../../assets/images/tabernaculo/mini-assunto-patio-externo.webp';
import IMG_ALTAR_BRONZE from '../../assets/images/tabernaculo/assunto-altar-bronze.webp';
import MINI_ALTAR_BRONZE from '../../assets/images/tabernaculo/mini-assunto-altar-bronze.webp';
import IMG_PIA from '../../assets/images/tabernaculo/assunto-pia-bronze.webp';
import MINI_PIA from '../../assets/images/tabernaculo/mini-assunto-pia-bronze.webp';
import IMG_LUGAR_SANTO from '../../assets/images/tabernaculo/assunto-lugar-santo.webp';
import MINI_LUGAR_SANTO from '../../assets/images/tabernaculo/mini-assunto-lugar-santo.webp';
import IMG_CANDELABRO from '../../assets/images/tabernaculo/assunto-candelabro.webp';
import MINI_CANDELABRO from '../../assets/images/tabernaculo/mini-assunto-candelabro.webp';
import IMG_MESA from '../../assets/images/tabernaculo/assunto-mesa-paes.webp';
import MINI_MESA from '../../assets/images/tabernaculo/mini-assunto-mesa-paes.webp';
import IMG_ALTAR_INCENSO from '../../assets/images/tabernaculo/assunto-altar-incenso.webp';
import MINI_ALTAR_INCENSO from '../../assets/images/tabernaculo/mini-assunto-altar-incenso.webp';
import IMG_VEU from '../../assets/images/tabernaculo/assunto-veu.webp';
import MINI_VEU from '../../assets/images/tabernaculo/mini-assunto-veu.webp';
import IMG_SANTO_SANTOS from '../../assets/images/tabernaculo/assunto-santo-dos-santos.webp';
import MINI_SANTO_SANTOS from '../../assets/images/tabernaculo/mini-assunto-santo-dos-santos.webp';
import IMG_ARCA from '../../assets/images/tabernaculo/assunto-arca-alianca.webp';
import MINI_ARCA from '../../assets/images/tabernaculo/mini-assunto-arca-alianca.webp';
import IMG_SALOMAO from '../../assets/images/tabernaculo/assunto-templo-salomao.webp';
import MINI_SALOMAO from '../../assets/images/tabernaculo/mini-assunto-templo-salomao.webp';
import IMG_POS_EXILICO from '../../assets/images/tabernaculo/assunto-templo-pos-exilico.webp';
import MINI_POS_EXILICO from '../../assets/images/tabernaculo/mini-assunto-templo-pos-exilico.webp';
import IMG_HERODES from '../../assets/images/tabernaculo/assunto-templo-herodes.webp';
import MINI_HERODES from '../../assets/images/tabernaculo/mini-assunto-templo-herodes.webp';

/**
 * Catálogo completo dos 13 elementos solicitados para Tabernáculo e Templos,
 * diferenciando rigorosamente dados textuais bíblicos, fontes históricas/arqueológicas
 * e reconstruções didáticas hipotéticas.
 */
export const SANCTUARY_ELEMENTS: SanctuaryElementEntry[] = [
  {
    id: 'patio-externo',
    orderNumber: 1,
    name: 'Pátio Externo (Átrio)',
    hebrewTerm: 'חָצֵר',
    transliteration: 'Ḥāṣēr',
    category: 'ambientes',
    categoryLabel: 'Ambiente Sagrado',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Zona de Acesso Geral e Sacrifícios',
    biblicalDimensions: '100 × 50 côvados; cortinas de 5 côvados de altura (Tabernáculo)',
    metricApprox: 'aprox. 45 × 22,5 m e 2,25 m de altura (côvado padrão de ~45 cm)',
    materials: [
      'Cortinas de linho fino retorcido',
      '60 colunas com bases de bronze (o texto não nomeia a madeira das colunas do átrio)',
      'Ganchos e molduras de prata; estacas de bronze',
      'Porta oriental de 20 côvados em azul, púrpura, carmesim e linho fino',
    ],
    liturgicalFunction:
      'Delimitava o recinto sagrado ao ar livre onde os israelitas apresentavam ofertas voluntárias e expiatórias, e onde os sacerdotes oficiavam no altar de bronze e na pia antes de ingressar na tenda.',
    textualData:
      'Êxodo 27:9–19 e 38:9–20 especificam 100 côvados nos lados norte e sul (20 colunas cada) e 50 côvados nos lados oeste e leste (10 colunas cada), com entrada voltada para o oriente.',
    archaeologicalAndHistoricalContext:
      'Não há remanescentes arqueológicos do átrio portátil no deserto. Nos templos posteriores, o pátio ampliou-se em múltiplos átrios murados de pedra (Sacerdotes, Israel, Mulheres e Gentios em Herodes, documentados por Josefo e inscrições de advertência do Segundo Templo).',
    hypotheticalReconstructions:
      'A exata disposição interna de tendas auxiliares, ângulo das estacas e aparência dos tecidos bordados da entrada de 20 côvados são reconstruções didáticas baseadas no texto de Êxodo.',
    didacticImageUrl: IMG_PATIO,
    cardImageUrl: MINI_PATIO,
    didacticImageCaption:
      'O átrio do Tabernáculo cercado pelas cortinas de linho, com a porta bordada voltada para o oriente.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 9, note: 'Dimensões e cortinas do pátio' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 38, verse: 9, note: 'Execução por Bezalel' },
      { bookId: 'sal', bookName: 'Salmos', chapter: 100, verse: 4, note: 'Ingresso nos átrios com louvor' },
    ],
  },
  {
    id: 'altar-bronze',
    orderNumber: 2,
    name: 'Altar de Bronze (Holocaustos)',
    hebrewTerm: 'מִזְבַּח הָעֹלָה / מִזְבַּח הַנְּחֹשֶׁת',
    transliteration: 'Mizbaḥ hā-ʿŌlāh / Mizbaḥ ha-Nəḥōšet',
    category: 'objetos',
    categoryLabel: 'Mobiliário do Pátio',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Pátio Externo (Entrada Oriental)',
    biblicalDimensions: '5 × 5 × 3 côvados (Tabernáculo); 20 × 20 × 10 côvados (Salomão, 2 Cr 4:1)',
    metricApprox: 'aprox. 2,25 × 2,25 × 1,35 m (Tabernáculo) | 9 × 9 × 4,5 m (Salomão)',
    materials: [
      'Madeira de acácia (Tabernáculo)',
      'Revestimento integral de bronze (cobre/liga de bronze)',
      'Grelha em forma de rede de bronze, argolas e varais de transporte',
      'Pedras não lavradas (altar pós-exílico / herodiano segundo tradições)',
    ],
    liturgicalFunction:
      'Ponto central da reconciliação sacrificial no pátio: recebia holocaustos contínuos (tāmîd manhã e tarde), ofertas pacíficas, de cereais, pelo pecado e pela culpa, com aspersão de sangue na base e nos quatro chifres.',
    textualData:
      'Êxodo 27:1–8 descreve estrutura oca com quatro pontas ("chifres") nos cantos e grelha metálica a meia altura. Em 2 Crônicas 4:1 o altar salomônico mede 20 × 20 × 10 côvados.',
    archaeologicalAndHistoricalContext:
      'Altares de pedra com quatro chifres nos cantos são amplamente atestados na arqueologia da Idade do Ferro na região de Israel e Judá (ex.: Tel Beer-Sheva e Tel Arad), corroborando a morfologia geral dos "chifres do altar" mencionada no texto bíblico.',
    hypotheticalReconstructions:
      'Se a cavidade do altar portátil de Êxodo 27 era preenchida com terra/pedras (cf. Êx 20:24) durante o acampamento ou sustentada por rampa específica é uma dedução interpretativa, não detalhada explicitamente.',
    didacticImageUrl: IMG_ALTAR_BRONZE,
    cardImageUrl: MINI_ALTAR_BRONZE,
    didacticImageCaption:
      'O altar de bronze com seus quatro chifres, fogo e fumaça, logo depois da porta do átrio.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 1, note: 'Projeto do altar de madeira revestido de bronze' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 1, verse: 5, note: 'Aspersão de sangue ao redor do altar' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 4, verse: 1, note: 'Ampliação no Templo de Salomão' },
    ],
  },
  {
    id: 'pia-bronze',
    orderNumber: 3,
    name: 'Pia de Bronze (Bacia / Mar de Fundição)',
    hebrewTerm: 'כִּיּוֹר נְחֹשֶׁת',
    transliteration: 'Kiyyôr Nəḥōšet',
    category: 'objetos',
    categoryLabel: 'Mobiliário do Pátio',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Pátio Externo (Entre o Altar e a Tenda)',
    biblicalDimensions: 'Sem medidas especificadas no Tabernáculo; Mar de Fundição: 10 côvados de diâmetro × 5 de altura (1 Rs 7:23)',
    metricApprox: 'Tabernáculo: portátil sem medida textual | Salomão: ~4,5 m de diâmetro × 2,25 m de altura',
    materials: [
      'Bronze proveniente dos espelhos das mulheres ministrantes (Êx 38:8)',
      'Base de bronze',
      'No Templo de Salomão: Mar de Fundição apoiado sobre 12 bois de bronze + 10 bacias móveis (1 Rs 7:23–39)',
    ],
    liturgicalFunction:
      'Purificação ritual obrigatória: Arão e seus filhos lavavam mãos e pés com água antes de se aproximar do altar para queimar ofertas ou ingressar na Tenda da Congregação.',
    textualData:
      'Êxodo 30:17–21 estabelece a função e a posição entre a tenda e o altar, sem registrar dimensões para a pia do Tabernáculo. Em 1 Reis 7:23–39, Salomão substitui/amplia por um tanque de 2.000 batos e dez pias menores sobre carros móveis.',
    archaeologicalAndHistoricalContext:
      'Suportes móveis de bronze decorados com rodas da Idade do Bronze/Ferro encontrados em Chipre e no Levante oferecem paralelos tecnológicos para os "carros" (məḵōnôt) descritos em 1 Reis 7.',
    hypotheticalReconstructions:
      'O formato exato da bacia mosaica (circular, oitavada, com torneiras ou conchas) é totalmente hipotético, visto que Êxodo 30 omite medidas e geometria.',
    didacticImageUrl: IMG_PIA,
    cardImageUrl: MINI_PIA,
    didacticImageCaption:
      'A pia de bronze entre o altar e a tenda, onde os sacerdotes lavavam mãos e pés.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 18, note: 'Uso obrigatório para lavagem de mãos e pés' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 38, verse: 8, note: 'Bronze dos espelhos das mulheres' },
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 23, note: 'Mar de Fundição no Templo de Salomão' },
    ],
  },
  {
    id: 'lugar-santo',
    orderNumber: 4,
    name: 'Lugar Santo (Hêkāl)',
    hebrewTerm: 'הַקֹּדֶשׁ / הֵיכָל',
    transliteration: 'Ha-Qōdeš / Hêkāl',
    category: 'ambientes',
    categoryLabel: 'Ambiente Sagrado',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Câmara Anterior da Tenda / Santuário',
    biblicalDimensions: '20 × 10 × 10 côvados (Tabernáculo); 40 × 20 × 30 côvados (Templos de Salomão e Herodes)',
    metricApprox: 'aprox. 9 × 4,5 × 4,5 m (Tabernáculo) | 18 × 9 × 13,5 m (Templo)',
    materials: [
      'Tabernáculo: tábuas de acácia revestidas de ouro, bases de prata e 4 camadas de cobertura (linho bordado com querubins, pelo de cabra, peles de carneiro tintas de vermelho e peles de texugo/taḥaš)',
      'Templo: pedra lavrada revestida internamente com tábuas de cedro e cipreste recobertas de ouro',
    ],
    liturgicalFunction:
      'Câmara reservada exclusivamente aos sacerdotes em serviço diário para manutenção do candelabro, renovação semanal dos pães da proposição e queima contínua de incenso manhã e tarde.',
    textualData:
      'Êxodo 26:31–35 divide a tenda em dois compartimentos pelo véu; no Templo de Salomão (1 Rs 6:17), a nave diante do santuário interior mede 40 côvados de comprimento.',
    archaeologicalAndHistoricalContext:
      'Santuários sírio-palestinos da Idade do Ferro (como Ain Dara e Tell Tayinat na Síria) apresentam planta longitudinal tripartida (pórtico, salão principal e câmara mais interna) comparável ao padrão arquitetônico de 1 Reis 6.',
    hypotheticalReconstructions:
      'A tradução exata de עוֹרֹת תְּחָשִׁים (ʿōrōt təḥāšîm, pele exterior da cobertura em Êx 25:5 — "texugo", "foca", "dugongo" ou "couro tingido") e o formato do teto (plano ou em duas águas) permanecem debatidos.',
    didacticImageUrl: IMG_LUGAR_SANTO,
    cardImageUrl: MINI_LUGAR_SANTO,
    didacticImageCaption:
      'O Lugar Santo por dentro: candelabro, mesa dos pães e altar de incenso diante do véu.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 33, note: 'Separação entre Lugar Santo e Santíssimo' },
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 17, note: 'Dimensão de 40 côvados do Hêkāl' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 2, note: 'Descrição neotestamentária do primeiro compartimento' },
    ],
  },
  {
    id: 'candelabro',
    orderNumber: 5,
    name: 'Candelabro de Ouro (Menorá)',
    hebrewTerm: 'מְנוֹרַת זָהָב',
    transliteration: 'Mənôrat Zāhāb',
    category: 'objetos',
    categoryLabel: 'Mobiliário do Lugar Santo',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Lugar Santo (Lado Sul)',
    biblicalDimensions: 'Peso especificado de 1 talento de ouro puro (~34 kg); altura/largura não fixadas em côvados no texto',
    metricApprox: 'Peso estimado em ~30–34 kg de ouro batido (sem dimensão linear fixa em Êxodo)',
    materials: [
      'Ouro puro batido em peça única (miqšāh)',
      'Azeite puro de azeitonas batidas para as sete lâmpadas (Êx 27:20)',
      'Em Salomão: 10 candelabros de ouro (5 à direita e 5 à esquerda, 1 Rs 7:49); nos Templos pós-exílico e herodiano: 1 candelabro principal',
    ],
    liturgicalFunction:
      'Única fonte de luz artificial do Lugar Santo fechado; suas sete lâmpadas a óleo eram preparadas e acesas continuamente diante do Senhor pelo sumo sacerdote e sacerdotes.',
    textualData:
      'Êxodo 25:31–40 descreve haste central e 6 braços laterais (3 de cada lado), ornamentados com cálices em forma de flor de amendoeira, maçanetas e flores, somando 7 lâmpadas alimentadas a azeite.',
    archaeologicalAndHistoricalContext:
      'O relevo do Arco de Tito em Roma (c. 81 d.C.) retrata o saque romano levando a Menorá do Templo de Herodes em 70 d.C., evidenciando sua forma geral no século I d.C. (embora estudiosos debatam se a base octogonal com figuras mitológicas no relevo foi modificada pelos escultores romanos ou se pertencia a um suporte tardio).',
    hypotheticalReconstructions:
      'A curvatura precisa dos braços (semicirculares vs. diagonais retilíneos segundo Maimônides) e o formato da base original do Tabernáculo não são detalhados no texto de Êxodo.',
    didacticImageUrl: IMG_CANDELABRO,
    cardImageUrl: MINI_CANDELABRO,
    didacticImageCaption:
      'A menorá de ouro com suas sete lâmpadas acesas no Lugar Santo.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 31, note: 'Ornamentação floral e sete lâmpadas' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 20, note: 'Azeite puro de azeitonas batidas' },
      { bookId: '1re', bookName: '1 Reis', chapter: 7, verse: 49, note: 'Dez candelabros no Templo de Salomão' },
    ],
  },
  {
    id: 'mesa-paes',
    orderNumber: 6,
    name: 'Mesa dos Pães da Proposição',
    hebrewTerm: 'שֻׁלְחַן לֶחֶם הַפָּנִים',
    transliteration: 'Šulḥan Leḥem ha-Pānîm',
    category: 'objetos',
    categoryLabel: 'Mobiliário do Lugar Santo',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Lugar Santo (Lado Norte)',
    biblicalDimensions: '2 × 1 × 1,5 côvados (Tabernáculo)',
    metricApprox: 'aprox. 90 × 45 × 67,5 cm',
    materials: [
      'Madeira de acácia revestida de ouro puro',
      'Moldura de ouro (zēr) e borda de um palmo (~7,5 cm) com coroa de ouro',
      'Pratos, colheres, jarros e taças de ouro puro (Êx 25:29)',
      '12 pães de flor de farinha com incenso puro sobre as fileiras (Lv 24:5–7)',
    ],
    liturgicalFunction:
      'Sustentava continuamente doze pães ("pão da presença", um para cada tribo de Israel), renovados todo sábado pelos sacerdotes e consumidos por eles em lugar santo como memorial perpétuo da aliança.',
    textualData:
      'Êxodo 25:23–30 fixa medidas, moldura, argolas e utensílios; Levítico 24:5–9 especifica duas fileiras de seis pães renovadas a cada sábado com incenso puro sobre elas. No Templo de Salomão são mencionadas 10 mesas em 2 Cr 4:8 (e "a mesa" em 1 Rs 7:48).',
    archaeologicalAndHistoricalContext:
      'O relevo do Arco de Tito também exibe a mesa dourada do Templo de Herodes com dois cálices sobre ela, fornecendo testemunho iconográfico romano do século I d.C. acerca do mobiliário herodiano.',
    hypotheticalReconstructions:
      'O formato exato das travessas/prateleiras que separavam os pães empilhados (descrito mais tarde na Mishná Menachot 11) é uma inferência pós-bíblica que não consta em Êxodo.',
    didacticImageUrl: IMG_MESA,
    cardImageUrl: MINI_MESA,
    didacticImageCaption:
      'A mesa de ouro com os doze pães da proposição renovados a cada sábado.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 23, note: 'Medidas e revestimento de ouro' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 24, verse: 5, note: 'Doze pães renovados aos sábados' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 4, verse: 8, note: 'Dez mesas no Templo de Salomão' },
    ],
  },
  {
    id: 'altar-incenso',
    orderNumber: 7,
    name: 'Altar de Incenso (Altar de Ouro)',
    hebrewTerm: 'מִזְבַּח הַקְּטֹרֶת / מִזְבַּח הַזָּהָב',
    transliteration: 'Mizbaḥ ha-Qəṭōret / Mizbaḥ ha-Zāhāb',
    category: 'objetos',
    categoryLabel: 'Mobiliário do Lugar Santo',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Lugar Santo (Diante do Véu)',
    biblicalDimensions: '1 × 1 × 2 côvados (Tabernáculo)',
    metricApprox: 'aprox. 45 × 45 × 90 cm',
    materials: [
      'Madeira de acácia (ou cedro no Templo de Salomão, 1 Rs 6:20, 22)',
      'Revestimento integral de ouro puro',
      'Moldura superior em ouro, quatro pontas ("chifres") e argolas com varais',
      'Incenso sagrado de fórmula exclusiva (Êx 30:34–38)',
    ],
    liturgicalFunction:
      'Localizado diante do véu que cobria a arca; sobre ele queimava-se incenso aromático diariamente manhã e tarde (Êx 30:7–8; Lc 1:9–10) e aplicava-se sangue da expiação nos chifres uma vez por ano em Yom Kippur.',
    textualData:
      'Êxodo 30:1–10 ordena colocá-lo diante do véu no Lugar Santo e proíbe oferecer sobre ele incenso estranho ou holocaustos. Hebreus 9:4 associa liturgicamente o altar de ouro ao Santo dos Santos pelo vínculo de Yom Kippur.',
    archaeologicalAndHistoricalContext:
      'Pequenos altares quadrangulares de incenso com quatro chifres (em calcário ou cerâmica) são achados frequentes em escavações da Idade do Ferro em Israel e Judá (ex.: Megido, Laquis, Arad), demonstrando a forma quadrada vertical comum no período.',
    hypotheticalReconstructions:
      'A forma exata da grelha de brasas ou braseiro portátil usado sobre a tampa superior de ouro e os detalhes ornamentais da moldura são reconstruções visuais didáticas.',
    didacticImageUrl: IMG_ALTAR_INCENSO,
    cardImageUrl: MINI_ALTAR_INCENSO,
    didacticImageCaption:
      'O altar de ouro do incenso, com a fumaça subindo diante do véu.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 1, note: 'Construção e queima contínua de incenso' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 10, note: 'Expiação anual nos chifres' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 9, note: 'Serviço de Zacarias no altar de incenso' },
    ],
  },
  {
    id: 'veu',
    orderNumber: 8,
    name: 'Véu (Pārōḵet)',
    hebrewTerm: 'פָּרֹכֶת',
    transliteration: 'Pārōḵet',
    category: 'ambientes',
    categoryLabel: 'Divisória Sagrada',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Limite entre Lugar Santo e Santo dos Santos',
    biblicalDimensions: '10 × 10 côvados no Tabernáculo (a largura e a altura da tenda); no Templo, fontes tardias descrevem um véu muito maior, sem medida segura',
    metricApprox: 'aprox. 4,5 × 4,5 m no Tabernáculo (côvado de ~45 cm)',
    materials: [
      'Fio de linho fino retorcido',
      'Fios azul-celeste (təḵēlet), púrpura (ʾargāmān) e carmesim (tôlaʿat šānî)',
      'Querubins tecidos como obra de desenhista artístico',
      '4 colunas de acácia revestidas de ouro com colchetes de ouro sobre 4 bases de prata',
    ],
    liturgicalFunction:
      'Cortina espessa que separava visual e espacialmente o Lugar Santo do Santo dos Santos, restringindo a passagem exclusivamente ao sumo sacerdote no Dia da Expiação (Lv 16:2, 12–15).',
    textualData:
      'Êxodo 26:31–33 prescreve o material e os querubins bordados. Em Salomão havia portas de oliveira entalhadas além do véu (1 Rs 6:31–32; 2 Cr 3:14). Nos Evangelhos Sinóticos (Mt 27:51; Mc 15:38; Lc 23:45), registra-se que o véu do templo rasgou-se de alto a baixo na morte de Jesus.',
    archaeologicalAndHistoricalContext:
      'Têxteis antigos raramente sobrevivem no clima úmido de Jerusalém; as referências ao véu herodiano (duplo véu segundo a Mishná Yoma 5:1 e Josefo, Guerra 5.212–214) provêm de fontes literárias antigas, não de fragmentos têxteis escavados.',
    hypotheticalReconstructions:
      'O estilo iconográfico exato dos querubins bordados e a espessura exata do tecido ("espessura de um palmo" na literatura rabínica posterior) são reconstituições textuais/artísticas e não evidências materiais recuperadas.',
    didacticImageUrl: IMG_VEU,
    cardImageUrl: MINI_VEU,
    didacticImageCaption:
      'O véu bordado com querubins, separando o Lugar Santo do Santo dos Santos.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 31, note: 'Tecido com querubins e quatro colunas' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 3, verse: 14, note: 'Véu no Templo de Salomão' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 27, verse: 51, note: 'Menção nos Evangelhos ao véu do santuário' },
    ],
  },
  {
    id: 'santo-dos-santos',
    orderNumber: 9,
    name: 'Santo dos Santos (Dəbîr)',
    hebrewTerm: 'קֹדֶשׁ הַקֳּדָשִׁים / דְּבִיר',
    transliteration: 'Qōdeš ha-Qŏdāšîm / Dəbîr',
    category: 'ambientes',
    categoryLabel: 'Ambiente Sagrado',
    complexIds: ['tabernaculo', 'salomao', 'pos_exilico', 'herodes'],
    zoneLabel: 'Câmara Mais Interna (Oeste)',
    biblicalDimensions: 'Cubo de 10 × 10 × 10 côvados (Tabernáculo); cubo de 20 × 20 × 20 côvados (Templos)',
    metricApprox: 'aprox. 4,5 × 4,5 × 4,5 m (Tabernáculo) | 9 × 9 × 9 m (Templos)',
    materials: [
      'Tabernáculo: tábuas de acácia revestidas de ouro puro',
      'Salomão: totalmente revestido de cedro e ouro puro, com dois grandes querubins de madeira de oliveira cobertos de ouro (10 côvados de altura, 1 Rs 6:23–28)',
      'Segundo Templo (Pós-exílico e Herodes): câmara vazia sem a Arca, contendo a rocha exposta (ʾeben ha-šətiyyāh)',
    ],
    liturgicalFunction:
      'Epicentro da presença pactual de Deus (Šəḵînāh na tradição posterior); totalmente escuro e vedado, acessível uma única vez por ano ao sumo sacerdote com sangue expiatório e nuvem de incenso (Lv 16).',
    textualData:
      '1 Reis 6:19–20 define as proporções cúbicas perfeitas (20 × 20 × 20 côvados). Tanto Josefo (Guerra 5.219) quanto Tácito (Histórias 5.9) confirmam que no período do Segundo Templo a câmara mais interna não abrigava nenhuma imagem nem a Arca.',
    archaeologicalAndHistoricalContext:
      'A rocha natural do cume do Monte Moriá (sob a atual Cúpula da Rocha) é amplamente discutida por historiadores e arqueólogos como provável base do santuário, embora não haja escavação invasiva autorizada no interior da Esplanada das Mesquitas para confirmação estratigráfica direta.',
    hypotheticalReconstructions:
      'A posição exata do Santo dos Santos sobre a Esplanada das Mesquitas (eixo central alinhado à Rocha vs. eixo norte/sul alternativo) é objeto de hipóteses arquitetônicas concorrentes.',
    didacticImageUrl: IMG_SANTO_SANTOS,
    cardImageUrl: MINI_SANTO_SANTOS,
    didacticImageCaption:
      'O Santo dos Santos, câmara escura e vedada, acessível só ao sumo sacerdote uma vez por ano.',
    references: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 2, note: 'Restrição absoluta de entrada fora de Yom Kippur' },
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 20, note: 'Câmara cúbica de 20 côvados revestida de ouro' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 3, note: 'Segundo tabernáculo atrás do segundo véu' },
    ],
  },
  {
    id: 'arca-alianca',
    orderNumber: 10,
    name: 'Arca da Aliança e Propiciatório',
    hebrewTerm: 'אֲרוֹן הַבְּרִית / כַּפֹּרֶת',
    transliteration: 'ʾĂrôn ha-Bərît / Kappōret',
    category: 'objetos',
    categoryLabel: 'Mobiliário do Santo dos Santos',
    complexIds: ['tabernaculo', 'salomao'],
    zoneLabel: 'Centro do Santo dos Santos (até 586 a.C.)',
    biblicalDimensions: '2,5 × 1,5 × 1,5 côvados',
    metricApprox: 'aprox. 112,5 × 67,5 × 67,5 cm',
    materials: [
      'Cofre de madeira de acácia revestido por dentro e por fora de ouro puro',
      'Propiciatório (kappōret): tampa maciça de ouro puro com dois querubins batidos da mesma peça',
      '4 argolas de ouro e 2 varais de acácia revestidos de ouro (nunca removidos, Êx 25:15)',
      'Conteúdo: tábuas da Lei (Êx 25:16; 1 Rs 8:9 menciona apenas as duas tábuas no Templo de Salomão; Hb 9:4 recorda também a urna de maná e a vara de Arão)',
    ],
    liturgicalFunction:
      'Repositório das tábuas da Aliança e trono/escabelo simbólico onde Deus prometia encontrar-se com Moisés entre os querubins (Êx 25:22) e onde o sangue da expiação era aspergido em Yom Kippur.',
    textualData:
      'Êxodo 25:10–22 detalha dimensões e forma. 1 Reis 8:9 registra que na dedicação de Salomão havia dentro da Arca apenas as duas tábuas de pedra. Após a destruição babilônica de 586 a.C. (cf. Jr 3:16), a Arca não é mais listada entre os vasos devolvidos por Ciro (Ed 1:7–11) nem estava no Segundo Templo.',
    archaeologicalAndHistoricalContext:
      'Nenhum vestígio arqueológico da Arca foi jamais encontrado; paralelismos tipológicos no Antigo Oriente Próximo mostram cofres portáteis com varais e figuras aladas protetoras (ex.: santuário portátil de Tutancâmon e relevos fenícios de tronos com esfinges/querubins).',
    hypotheticalReconstructions:
      'A anatomia exata dos querubins (seres híbridos alados inspirados nos karibu mesopotâmicos/egípcios vs. figuras humanas aladas renascentistas) é uma reconstrução visual especulativa.',
    didacticImageUrl: IMG_ARCA,
    cardImageUrl: MINI_ARCA,
    didacticImageCaption:
      'A Arca da Aliança com o propiciatório e os dois querubins de ouro.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 10, note: 'Projeto da Arca e do Propiciatório' },
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 9, note: 'Conteúdo da Arca na dedicação do Templo' },
      { bookId: 'jer', bookName: 'Jeremias', chapter: 3, verse: 16, note: 'Perspectiva profética sobre a ausência futura da Arca' },
    ],
  },
  {
    id: 'templo-salomao',
    orderNumber: 11,
    name: 'Templo de Salomão (Primeiro Templo)',
    hebrewTerm: 'בֵּית הַמִּקְדָּשׁ הָרִאשׁוֹן',
    transliteration: 'Bêt ha-Miqdāš hā-Riʾšôn',
    category: 'templos',
    categoryLabel: 'Templo Histórico',
    complexIds: ['salomao'],
    zoneLabel: 'Monte Moriá, Jerusalém (século X a.C. – 586 a.C., datas tradicionais)',
    biblicalDimensions: 'Edifício principal: 60 × 20 × 30 côvados (+ pórtico de 10 × 20 côvados e 3 andares de câmaras laterais)',
    metricApprox: 'aprox. 27 × 9 × 13,5 m (edifício sagrado central, sem contar os átrios)',
    materials: [
      'Pedras grandes e lavradas na pedreira (sem ruído de ferro na obra, 1 Rs 6:7)',
      'Cedro e cipreste do Líbano enviados por Hirão de Tiro',
      'Ouro puro em todo o interior, altar de incenso e querubins de oliveira',
      'Bronze fundido no vale do Jordão para as colunas Jaquim e Boaz (18 côvados), Mar de Fundição e 10 bacias',
    ],
    liturgicalFunction:
      'Substituiu a tenda móvel do Tabernáculo por um santuário nacional fixo em Jerusalém, centralizando o culto sacrificial e abrigando a Arca da Aliança (1 Rs 8).',
    textualData:
      '1 Reis 5–8 e 2 Crônicas 2–7 narram o planejamento de Davi, a construção por Salomão durante sete anos (do 4º ao 11º ano de reinado), a dedicação em Etanim e a destruição por Nabucodonosor II em 586 a.C. (2 Rs 25:8–17).',
    archaeologicalAndHistoricalContext:
      'Não há escavações diretas sob a atual Esplanada do Templo em Jerusalém. Contudo, paralelos regionais muito próximos (como o templo de Ain Dara e Tell Tayinat na Síria, ou a casa de Deus em Tel Moza perto de Jerusalém) confirmam a plausibilidade histórica da planta tripartida com colunas frontais e câmaras laterais.',
    hypotheticalReconstructions:
      'A aparência da fachada do pórtico (ʾŪlām), a altura de 120 côvados citada em 2 Cr 3:4 (frequentemente discutida por críticos textuais frente a 1 Rs 6:2) e o traçado exato dos átrios são reconstruções arquitetônicas hipotéticas.',
    didacticImageUrl: IMG_SALOMAO,
    cardImageUrl: MINI_SALOMAO,
    didacticImageCaption:
      'O Templo de Salomão com o pórtico, as duas colunas de bronze e o Mar de Fundição no átrio.',
    references: [
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 2, note: 'Medidas do Templo de Salomão' },
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 1, note: 'Trasladação da Arca e dedicação' },
      { bookId: '2re', bookName: '2 Reis', chapter: 25, verse: 9, note: 'Destruição babilônica em 586 a.C.' },
    ],
  },
  {
    id: 'templo-pos-exilico',
    orderNumber: 12,
    name: 'Templo Pós-Exílico (Zorobabel)',
    hebrewTerm: 'בֵּית הַמִּקְדָּשׁ הַשֵּׁנִי (שִׁיבַת צִיּוֹן)',
    transliteration: 'Bêt ha-Miqdāš ha-Šēnî',
    category: 'templos',
    categoryLabel: 'Templo Histórico',
    complexIds: ['pos_exilico'],
    zoneLabel: 'Monte Moriá, Jerusalém (c. 516–20 a.C.)',
    biblicalDimensions: 'Decreto de Ciro: 60 côvados de altura × 60 côvados de largura (Ed 6:3); mais modesto em riqueza que o de Salomão (Ag 2:3)',
    metricApprox: 'aprox. 27 m de largura/altura segundo o decreto em aramaico de Esdras 6:3 (interpretado com reservas quanto à proporção real edificada)',
    materials: [
      'Três carreiras de grandes pedras e uma carreira de madeira nova (Ed 6:4)',
      'Cedros do Líbano trazidos via Jope por concessão persa (Ed 3:7)',
      'Utensílios de ouro e prata restituídos por Ciro, sem a Arca da Aliança',
    ],
    liturgicalFunction:
      'Restabeleceu o culto diário, as festas de Levítico 23 e o sistema sacrificial na província persa de Yehud após o retorno do exílio babilônico.',
    textualData:
      'Esdras 1–6, Ageu e Zacarias documentam o decreto de Ciro (538 a.C.), a reconstrução inicial do altar (Ed 3:2), a interrupção das obras, o encorajamento profético de Ageu e Zacarias (520 a.C.) e a conclusão em 3 de Adar do 6º ano de Dario I (516/515 a.C.).',
    archaeologicalAndHistoricalContext:
      'Os Papiros de Elefantina (século V a.C.) e selos/moedas da província de Yehud confirmam o funcionamento do sacerdócio em Jerusalém no período persa, embora praticamente nenhuma estrutura arquitetônica persa do Templo tenha sobrevivido sob a reforma herodiana.',
    hypotheticalReconstructions:
      'Como não há descrição detalhada de interiores como em 1 Reis 6, todas as plantas visuais do Templo de Zorobabel são reconstruções hipotéticas combinando Esdras 6:3–4 com a memória do Primeiro Templo e descrições tardias de Hecateu de Abdera e 1 Macabeus.',
    didacticImageUrl: IMG_POS_EXILICO,
    cardImageUrl: MINI_POS_EXILICO,
    didacticImageCaption:
      'O Templo pós-exílico em reconstrução, mais modesto que o de Salomão, com o altar já em uso no átrio.',
    references: [
      { bookId: 'esd', bookName: 'Esdras', chapter: 3, verse: 10, note: 'Lançamento dos alicerces e reação dos anciãos' },
      { bookId: 'esd', bookName: 'Esdras', chapter: 6, verse: 3, note: 'Especificação do decreto de Ciro' },
      { bookId: 'age', bookName: 'Ageu', chapter: 2, verse: 3, note: 'Comparação com a glória da casa anterior' },
    ],
  },
  {
    id: 'templo-herodes',
    orderNumber: 13,
    name: 'Templo de Herodes (Segundo Templo Ampliado)',
    hebrewTerm: 'מִקְדַּשׁ הוֹרְדוֹס',
    transliteration: 'Miqdaš Hôrdôs',
    category: 'templos',
    categoryLabel: 'Templo Histórico',
    complexIds: ['herodes'],
    zoneLabel: 'Esplanada do Monte do Templo, Jerusalém (c. 20 a.C. – 70 d.C.)',
    biblicalDimensions: 'Santuário central preservou a planta de 40 + 20 côvados (elevado a ~100 côvados de altura segundo Josefo); esplanada ampliada para ~144.000 m²',
    metricApprox: 'Esplanada de ~480 × 300 m (~14,4 hectares); muros de contenção monumentais ainda visíveis hoje',
    materials: [
      'Blocos colossais de calcário branco de Jerusalém (ashlar com moldura rebaixada típica herodiana)',
      'Colunatas e Pórtico Real de estilo greco-romano (coríntio)',
      'Ouro em placas na fachada do santuário, grandes portões de bronze de Corinto',
    ],
    liturgicalFunction:
      'Palco central do judaísmo do Segundo Templo e de episódios-chave dos Evangelhos e de Atos: purificação do pátio dos gentios, ensino de Jesus nos pórticos (Jo 10:23), oferta da viúva no Átrio das Mulheres e pregação apostólica no Pórtico de Salomão.',
    textualData:
      'João 2:20 menciona 46 anos de construção em andamento; Marcos 13:1–2 e Mateus 24:1–2 destacam a monumentalidade de suas pedras e anunciam sua destruição, ocorrida em 70 d.C. sob as legiões romanas de Tito.',
    archaeologicalAndHistoricalContext:
      'Diferentemente do Tabernáculo, o complexo herodiano possui sólida evidência arqueológica na base externa: os muros de contenção da Esplanada (incluindo o Muro Ocidental, o Arco de Robinson, o Arco de Wilson, as Escadarias Meridionais com banhos rituais/mikvaot), duas inscrições gregas do Soreg proibindo o ingresso de gentios além do pátio externo e a inscrição "Para o lugar do toque de trombeta".',
    hypotheticalReconstructions:
      'A aparência da superestrutura do santuário central e dos átrios internos (totalmente destruídos em 70 d.C.) é uma reconstrução didática baseada principalmente nos relatos literários de Flávio Josefo (Antiguidades 15; Guerra 5) e do tratado talmúdico Middot.',
    didacticImageUrl: IMG_HERODES,
    cardImageUrl: MINI_HERODES,
    didacticImageCaption:
      'A esplanada monumental do Templo de Herodes, com seus átrios e pórticos.',
    references: [
      { bookId: 'joa', bookName: 'João', chapter: 2, verse: 20, note: 'Quarenta e seis anos de edificação' },
      { bookId: 'mar', bookName: 'Marcos', chapter: 13, verse: 1, note: 'Admiração pelas pedras monumentais' },
      { bookId: 'ato', bookName: 'Atos', chapter: 3, verse: 11, note: 'Reunião apostólica no Pórtico de Salomão' },
    ],
  },
];

/**
 * Matriz comparativa entre o Tabernáculo e os três períodos dos Templos.
 */
export const TEMPLE_COMPARISONS: TempleComparisonRow[] = [
  {
    criterion: 'Período Histórico Aproximado',
    tabernacle: 'Êxodo até o período dos Juízes / início da Monarquia (santuário móvel em Siló, etc.).',
    solomonTemple: 'c. 960 – 586 a.C. (destruído por Nabucodonosor II).',
    postExilicTemple: 'c. 516 – 20 a.C. (iniciado sob Zorobabel no Império Persa).',
    herodTemple: 'c. 20 a.C. – 70 d.C. (reforma monumental de Herodes; destruído por Tito).',
  },
  {
    criterion: 'Mobilidade e Estrutura',
    tabernacle: 'Tenda desmontável de acácia, cortinas e peles transportada pelos levitas.',
    solomonTemple: 'Edifício permanente em pedra lavrada e cedro sobre o Monte Moriá.',
    postExilicTemple: 'Edifício fixo reconstruído sobre as fundações de Jerusalém (Ed 3–6).',
    herodTemple: 'Santuário central fixo elevado sobre plataforma artificial de ~14,4 hectares.',
  },
  {
    criterion: 'Escala do Santuário (Lugar Santo + Santíssimo)',
    tabernacle: '30 × 10 × 10 côvados (~13,5 × 4,5 × 4,5 m).',
    solomonTemple: '60 × 20 × 30 côvados (~27 × 9 × 13,5 m) + câmaras laterais.',
    postExilicTemple: 'Decreto de Ciro menciona 60 × 60 côvados (Ed 6:3); proporções internas incertas.',
    herodTemple: 'Preservou os 40 + 20 côvados internos; fachada ampliada em altura e largura (~100 côvados).',
  },
  {
    criterion: 'Átrios / Pátios',
    tabernacle: '1 pátio único delimitado por cortinas de linho (100 × 50 côvados).',
    solomonTemple: 'Pátio interior dos sacerdotes e grande pátio externo murado (1 Rs 6:36; 7:12).',
    postExilicTemple: 'Pátio sacerdotal e átrio externo (com pórticos helenísticos posteriores).',
    herodTemple: 'Átrio dos Gentios, Soreg, Átrio das Mulheres, Átrio de Israel e Átrio dos Sacerdotes.',
  },
  {
    criterion: 'Altar de Holocaustos e Água Ritual',
    tabernacle: '1 altar de acácia/bronze (5 × 5 × 3 côvados) e 1 pia de bronze.',
    solomonTemple: 'Altar de 20 × 20 × 10 côvados; Mar de Fundição sobre 12 bois + 10 bacias móveis.',
    postExilicTemple: 'Altar de pedras não lavradas restaurado primeiro (Ed 3:2); pia única.',
    herodTemple: 'Grande altar de pedras não lavradas com rampa; pia monumental de doze saídas (segundo Middot).',
  },
  {
    criterion: 'Mobiliário do Lugar Santo',
    tabernacle: '1 candelabro, 1 mesa dos pães e 1 altar de incenso.',
    solomonTemple: '10 candelabros, 10 mesas (2 Cr 4:7–8) e 1 altar de incenso de cedro/ouro.',
    postExilicTemple: '1 candelabro (saqueado por Antíoco IV em 169 a.C., renovado em 164 a.C.), 1 mesa e 1 altar de incenso.',
    herodTemple: '1 candelabro, 1 mesa dos pães e 1 altar de incenso (exibidos no Arco de Tito: Menorá e Mesa).',
  },
  {
    criterion: 'Arca da Aliança no Santo dos Santos',
    tabernacle: 'Presente no Santo dos Santos desde o Sinai.',
    solomonTemple: 'Presente até a destruição babilônica de 586 a.C.',
    postExilicTemple: 'Ausente; o Santo dos Santos permanecia vazio.',
    herodTemple: 'Ausente; câmara vazia com a rocha fundamental (confirmado por Josefo e Tácito).',
  },
  {
    criterion: 'Base Documental e Arqueológica',
    tabernacle: 'Exclusivamente textual (Êxodo 25–40); sem vestígios materiais diretos.',
    solomonTemple: 'Textual (1 Rs 5–8; 2 Cr 2–7; Ez 40–42 comparado) + paralelos arquitetônicos sírio-levantinos.',
    postExilicTemple: 'Textual (Esdras, Ageu, Zacarias, 1 Macabeus) + selos/moedas de Yehud.',
    herodTemple: 'Textual (NT, Josefo, Mishná) + robusta arqueologia dos muros de contenção e inscrições gregas.',
  },
];

/**
 * Linha histórica das construções, destruições e reconstruções do santuário.
 */
export const CONSTRUCTION_HISTORY: ConstructionHistoryEntry[] = [
  {
    id: 'hist-tabernaculo',
    periodLabel: 'Êxodo / Deserto (Êx 25–40)',
    complexId: 'tabernaculo',
    title: 'Construção e Ereção do Tabernáculo no Sinai',
    textualAndHistoricalSummary:
      'Executado por Bezalel e Aoliabe com ofertas voluntárias do povo; erguido no 1º dia do 1º mês do segundo ano após a saída do Egito (Êx 40:17). Posteriormente estabelecido em Siló durante o período dos Juízes (Js 18:1; 1 Sm 1–3).',
    epistemicNote: 'Dado exclusivamente textual bíblico; sem registro arqueológico material de uma tenda móvel.',
    references: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 40, verse: 17, note: 'Ereção do Tabernáculo' },
      { bookId: 'jos', bookName: 'Josué', chapter: 18, verse: 1, note: 'Instalação em Siló' },
    ],
  },
  {
    id: 'hist-salomao',
    periodLabel: 'Século X a.C., datas tradicionais (Monarquia Unida)',
    complexId: 'salomao',
    title: 'Edificação do Templo de Salomão (7 Anos)',
    textualAndHistoricalSummary:
      'Iniciado no 4º ano de Salomão (mês de Zive) e concluído no 11º ano (mês de Bul), sendo dedicado solenemente no 7º mês (Etanim) com a introdução da Arca no Santo dos Santos.',
    epistemicNote: 'Relato bíblico (1 Rs 6–8); paralelos regionais confirmam a tipologia arquitetônica sírio-fenícia do século X–IX a.C.',
    references: [
      { bookId: '1re', bookName: '1 Reis', chapter: 6, verse: 1, note: 'Início no quarto ano de Salomão' },
      { bookId: '1re', bookName: '1 Reis', chapter: 8, verse: 2, note: 'Dedicação no mês de Etanim' },
    ],
  },
  {
    id: 'hist-destruicao-586',
    periodLabel: '586 a.C. (Exílio Babilônico)',
    complexId: 'salomao',
    title: 'Incêndio e Saque do Primeiro Templo por Nabucodonosor II',
    textualAndHistoricalSummary:
      'As forças caldeias sob Nebuzaradã incendiaram a casa do Senhor no 5º mês de 586 a.C., despedaçando as colunas de bronze, o Mar de Fundição e levando os utensílios para a Babilônia.',
    epistemicNote: 'Convergência entre o relato de 2 Reis 25 e o contexto histórico babilônico documentado da queda de Jerusalém.',
    references: [
      { bookId: '2re', bookName: '2 Reis', chapter: 25, verse: 8, note: 'Destruição do Primeiro Templo' },
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 36, verse: 19, note: 'Incêndio e exílio' },
    ],
  },
  {
    id: 'hist-zorobabel',
    periodLabel: '538–516 a.C. (Período Persa)',
    complexId: 'pos_exilico',
    title: 'Decreto de Ciro e Templo Pós-Exílico de Zorobabel',
    textualAndHistoricalSummary:
      'Após o retorno liderado por Sesbazar e Zorobabel/Josué, o altar foi erguido primeiro (537 a.C.) e o Segundo Templo concluído em 516 a.C. após exortações dos profetas Ageu e Zacarias. Profanado em 167 a.C. por Antíoco IV e rededicado em 164 a.C. (Hanuká).',
    epistemicNote: 'Documentado em Esdras, Ageu, Zacarias e 1 Macabeus; ausência de restos arquitetônicos conservados no local.',
    references: [
      { bookId: 'esd', bookName: 'Esdras', chapter: 6, verse: 15, note: 'Conclusão em 3 de Adar' },
      { bookId: 'joa', bookName: 'João', chapter: 10, verse: 22, note: 'Memória da Festa da Dedicação' },
    ],
  },
  {
    id: 'hist-herodes',
    periodLabel: 'c. 20 a.C. – 70 d.C. (Período Romano)',
    complexId: 'herodes',
    title: 'Ampliação Monumental de Herodes e Destruição Romana',
    textualAndHistoricalSummary:
      'Herodes, o Grande iniciou por volta de 20–19 a.C. uma reconstrução gradual e duplicação da esplanada sem interromper os sacrifícios diários; os trabalhos estenderam-se até c. 64 d.C. Todo o complexo foi incendiado e demolido pelas legiões de Tito em agosto de 70 d.C.',
    epistemicNote: 'Sólida arqueologia da esplanada externa (muros de contenção, escadarias, inscrições do Soreg) aliada a Josefo e ao Arco de Tito.',
    references: [
      { bookId: 'joa', bookName: 'João', chapter: 2, verse: 20, note: 'Obra em andamento após 46 anos' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 21, verse: 6, note: 'Anúncio da demolição das pedras' },
    ],
  },
];
