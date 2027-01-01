import imgPovoEgipcios from '../../../assets/images/povos/povo-egipcios-v1.webp';
import imgPovoAssirios from '../../../assets/images/povos/povo-assirios-v1.webp';
import imgPovoBabilonios from '../../../assets/images/povos/povo-babilonios-v1.webp';
import imgPovoPersas from '../../../assets/images/povos/povo-persas-v1.webp';
import imgPovoGregos from '../../../assets/images/povos/povo-gregos-v1.webp';
import imgPovoRomanos from '../../../assets/images/povos/povo-romanos-v1.webp';
import imgPovoCananeus from '../../../assets/images/povos/povo-cananeus-v1.webp';
import imgPovoFilisteus from '../../../assets/images/povos/povo-filisteus-v1.webp';
import imgPovoAmorreus from '../../../assets/images/povos/povo-amorreus-v1.webp';
import imgPovoHititas from '../../../assets/images/povos/povo-hititas-v1.webp';
import imgPovoMoabitas from '../../../assets/images/povos/povo-moabitas-v1.webp';
import imgPovoAmonitas from '../../../assets/images/povos/povo-amonitas-v1.webp';
import imgPovoEdomitas from '../../../assets/images/povos/povo-edomitas-v1.webp';
import imgPovoMidianitas from '../../../assets/images/povos/povo-midianitas-v1.webp';
import imgPovoFenicios from '../../../assets/images/povos/povo-fenicios-v1.webp';
import type { BiblicalCivilizationEntry } from './tipos';

/**
 * Acervo compartilhado (arquitetura lote 5, 1 jan 2027): o catálogo
 * saiu de civilizations/ para data/povos/, junto dos textos completos
 * dos povos, porque Biblioteca e busca também o leem. O lugar antigo
 * reexporta daqui; carregamento continua preguiçoso onde já era.
 *
 * Catálogo dos 15 povos e civilizações mencionados nas Escrituras.
 * Distingue explicitamente dados bíblicos, registros históricos/arqueológicos e hipóteses acadêmicas.
 */
export const BIBLICAL_CIVILIZATIONS: BiblicalCivilizationEntry[] = [
  {
    id: 'egipcios',
    name: 'Egípcios',
    macroRegion: 'egito_norte_africa',
    regionLabel: 'Vale e Delta do Nilo',
    keyCapitalsOrCenters: ['Mênfis', 'Tebas (Nô-Amom)', 'Pi-Ramessés', 'Tânis (Zoã)', 'Alexandria'],
    centerLat: 28.4,
    centerLon: 31.1,
    territoryPolygon: [
      [31.5, 29.3],
      [31.3, 32.5],
      [29.9, 32.6],
      [26.2, 32.8],
      [26.2, 30.2],
      [29.8, 29.8],
    ],
    territoryColor: '#B8893A',
    existencePeriod: 'c. 3100 a.C. – Período Greco-Romano (província em 30 a.C.)',
    historicalOrigin:
      'Unificação do Alto e Baixo Egito ao longo do rio Nilo no final do 4º milênio a.C.; na Tabela das Nações (Gn 10:6), Mizraim figura entre os filhos de Cam.',
    geographicLocation:
      'Nordeste da África ao longo do vale e delta do Nilo, estendendo sua esfera política ao Sinai e a Canaã durante o Império Novo.',
    politicalOrganization:
      'Monarquia teocrática centralizada chefiada pelo Faraó, apoiado por vizires, nomarcas regionais, escribas e corpo sacerdotal.',
    customs:
      'Mumificação funerária, escrita hieroglífica e hierática, engenharia monumental em pedra, circuncisão documentada em relevos e agricultura regida pelas cheias do Nilo.',
    religion:
      'Panteão politeísta ligado a forças cósmicas e à realeza (Rá, Amon, Osíris, Ísis, Hórus), sustentado pela ideia de ordem cósmica (Maat) e culto aos mortos.',
    economy:
      'Agricultura irrigada (trigo, cevada, linho, papiro), pecuária, mineração de cobre/turquesa no Sinai, ouro núbio e comércio mediterrâneo.',
    knownRulers: [
      'Merneptah (Estela de Israel, c. 1208 a.C.)',
      'Sisaque / Sheshonq I (1 Rs 14:25)',
      'Tiraca / Taharqa (2 Rs 19:9)',
      'Neco II (2 Rs 23:29)',
      'Hofra / Apriés (Jr 44:30)',
    ],
    relationsWithIsrael:
      'Refúgio na fome (Abraão e família de Jacó), servidão e Êxodo, casamento político com Salomão, campanha de Sisaque, alianças tardias contra Assíria/Babilônia e refúgio da família de Jesus.',
    biblicalEvents: [
      'Ascensão de José ao governo do Egito (Gn 41)',
      'Êxodo e travessia do Mar Vermelho (Êx 12–14)',
      'Campanha do faraó Sisaque contra Jerusalém (1 Rs 14:25–26)',
      'Derrota de Josias diante de Neco II em Megido (2 Rs 23:29)',
    ],
    biblicalReferences: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 1, verse: 11, note: 'Construção de Pitom e Ramessés' },
      { bookId: '1ki', bookName: '1 Reis', chapter: 14, verse: 25, note: 'Invasão de Sisaque em Judá' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 19, verse: 23, note: 'Oráculo sobre Egito, Assíria e Israel' },
    ],
    archaeologicalSources: [
      'Estela de Merneptah (c. 1208 a.C., Museu do Cairo) — menção mais antiga a "Israel"',
      'Cartas de Amarna (séc. XIV a.C.) — correspondência diplomática de cidades cananeias ao faraó',
      'Relevo de Sheshonq I no templo de Karnak listando cidades de Judá e Israel',
      'Papiros de Elefantina (séc. V a.C.) — colônia judaica no Alto Egito',
    ],
    timeline: [
      { periodLabel: 'c. 1550–1070 a.C.', title: 'Império Novo Egípcio', description: 'Hegemonia egípcia sobre Canaã e campanhas até o Eufrates.', sourceKind: 'Histórico' },
      { periodLabel: 'c. 1208 a.C.', title: 'Estela de Merneptah', description: 'Primeira menção epigráfica extrabíblica ao grupo "Israel" em Canaã.', sourceKind: 'Arqueológico' },
      { periodLabel: 'c. 925 a.C.', title: 'Campanha de Sheshonq I (Sisaque)', description: 'Incursão registrada em 1 Rs 14:25 e nos relevos de Karnak.', sourceKind: 'Bíblico' },
      { periodLabel: '609 a.C.', title: 'Neco II em Megido', description: 'Avanço egípcio rumo a Carquemis e morte do rei Josias.', sourceKind: 'Bíblico' },
    ],
    imageUrl: imgPovoEgipcios,
    imageCaption: 'Escriba e ceifeiros junto ao Nilo, com barcos de vela e pirâmides ao fundo. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'A Bíblia descreve a estada de Israel em Gósen, as dez pragas, a saída sob Moisés e intervenções posteriores de Sisaque, Sô, Tiraca, Neco II e Hofra.',
      historicalRecords:
        'Karnak confirma a campanha de Sheshonq I (925 a.C.); crônicas e inscrições atestam Merneptah, Neco II e Apriés.',
      academicHypotheses:
        'Não há consenso arqueológico sobre qual faraó específico reinava durante o Êxodo (debatendo-se sobretudo entre a XVIII e a XIX Dinastias).',
    },
  },
  {
    id: 'assirios',
    name: 'Assírios',
    macroRegion: 'mesopotamia_iran',
    regionLabel: 'Alta Mesopotâmia (Rio Tigre)',
    keyCapitalsOrCenters: ['Assur', 'Calá (Nimrud)', 'Dur-Sharrukin', 'Nínive'],
    centerLat: 36.35,
    centerLon: 43.15,
    territoryPolygon: [
      [37.2, 41.2],
      [37.1, 44.5],
      [34.8, 44.8],
      [34.2, 41.8],
      [35.8, 40.2],
    ],
    territoryColor: '#8B4A39',
    existencePeriod: 'c. 2000 a.C. – 612/609 a.C. (queda de Nínive e Harã)',
    historicalOrigin:
      'Povo semítico desenvolvido ao redor da cidade de Assur, às margens do médio rio Tigre; Gênesis 10:11 e 22 associam Assur e a fundação de Nínive.',
    geographicLocation:
      'Norte da Mesopotâmia (atual norte do Iraque), expandindo-se no período Neoassírio sobre a Síria, Fenícia, Israel, Judá e Egito.',
    politicalOrganization:
      'Império militar burocrático governado por um rei ("vigário de Assur"), províncias administradas por governadores e exército permanente com máquinas de cerco e deportações em massa.',
    customs:
      'Escrita cuneiforme em acádio e uso crescente do aramaico administrativo; anais reais detalhados, relevos palacianos de caça e guerra, e política sistemática de reassentamento populacional.',
    religion:
      'Politeísmo mesopotâmico encabeçado pelo deus nacional Assur, ao lado de Ishtar de Nínive, Shamash, Sin e Adad.',
    economy:
      'Agricultura de sequeiro no norte mesopotâmico, comércio de estanho e têxteis na Anatólia (período antigo), tributos imperiais e controle de rotas entre Tigre e Mediterrâneo.',
    knownRulers: [
      'Salmaneser III (Obelisco Negro)',
      'Tiglate-Pileser III / Pul (2 Rs 15:19, 29)',
      'Salmaneser V (cerco de Samaria)',
      'Sargão II (Is 20:1)',
      'Senaqueribe (2 Rs 18–19)',
      'Esar-Hadom e Assurbanípal (Osnapar)',
    ],
    relationsWithIsrael:
      'Subjugou o Reino do Norte (Israel), deportou suas populações após a queda de Samaria (722 a.C.), devastou cidades de Judá em 701 a.C. e cercou Jerusalém sob Ezequias.',
    biblicalEvents: [
      'Pregação de Jonas em Nínive (Jn 3)',
      'Invasões de Tiglate-Pileser III na Galileia e Transjordânia (2 Rs 15:29)',
      'Queda de Samaria em 722 a.C. (2 Rs 17)',
      'Cerco de Senaqueribe a Laquis e Jerusalém em 701 a.C. (2 Rs 18–19)',
    ],
    biblicalReferences: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 17, verse: 6, note: 'Queda e deportação de Samaria' },
      { bookId: '2ki', bookName: '2 Reis', chapter: 18, verse: 13, note: 'Campanha de Senaqueribe contra Judá' },
      { bookId: 'nah', bookName: 'Naum', chapter: 3, verse: 1, note: 'Oráculo sobre a queda de Nínive' },
    ],
    archaeologicalSources: [
      'Obelisco Negro de Salmaneser III (841 a.C., Museu Britânico) — retrata o rei Jeú de Israel',
      'Prisma de Taylor / Prisma de Senaqueribe (701 a.C.) — relata o cerco a Ezequias em Jerusalém',
      'Relevos do cerco de Laquis no palácio de Nínive',
      'Biblioteca cuneiforme de Assurbanípal e Crônicas Babilônicas sobre a queda de Nínive (612 a.C.)',
    ],
    timeline: [
      { periodLabel: '853 / 841 a.C.', title: 'Batalha de Qarqar e tributo de Jeú', description: 'Acabe combate Salmaneser III (inscrição de Kurkh); Jeú paga tributo (Obelisco Negro).', sourceKind: 'Arqueológico' },
      { periodLabel: '722 a.C.', title: 'Queda de Samaria', description: 'Salmaneser V e Sargão II encerram o Reino do Norte.', sourceKind: 'Bíblico' },
      { periodLabel: '701 a.C.', title: 'Cerco a Laquis e Jerusalém', description: 'Senaqueribe toma 46 cidades fortificadas de Judá, mas Jerusalém permanece preservada.', sourceKind: 'Histórico' },
      { periodLabel: '612 a.C.', title: 'Queda de Nínive', description: 'Coalizão de babilônios e medos destrói a capital assíria.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoAssirios,
    imageCaption: 'Rei assírio e escribas diante de Nínive, com lamassu guardando o portão. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Relata a deportação de Israel, o resgate sob Ezequias atribuído ao anjo do Senhor, a missão de Jonas e os oráculos de Naum e Sofonias contra Nínive.',
      historicalRecords:
        'Anais assírios confirmam Acabe, Jeú, Menaém, Peca, Oseias e Ezequias, bem como a tomada de Samaria e Laquis.',
      academicHypotheses:
        'Historiadores debatem a causa material do recuo súbito de Senaqueribe de Jerusalém (epidemia, rebelião na Babilônia ou pagamento de tributo combinado).',
    },
  },
  {
    id: 'babilonios',
    name: 'Babilônios (Caldeus)',
    macroRegion: 'mesopotamia_iran',
    regionLabel: 'Baixa Mesopotâmia (Eufrates e Tigre)',
    keyCapitalsOrCenters: ['Babilônia', 'Borsipa', 'Ur', 'Uruk', 'Nipur'],
    centerLat: 32.54,
    centerLon: 44.42,
    territoryPolygon: [
      [33.8, 42.8],
      [33.6, 46.2],
      [30.5, 47.6],
      [30.2, 45.2],
      [32.1, 43.2],
    ],
    territoryColor: '#2E5A88',
    existencePeriod: 'c. 1894 a.C. (Babilônia Antiga) – 539 a.C. (queda Neobabilônica)',
    historicalOrigin:
      'Civilização da baixa Mesopotâmia herdeira da cultura sumério-acádia; no período bíblico tardio (Império Neobabilônico, 626–539 a.C.), liderada pela dinastia caldeia.',
    geographicLocation:
      'Planície aluvial entre os rios Eufrates e Tigre (atual centro-sul do Iraque), estendendo-se no séc. VI a.C. por todo o Levante até a fronteira egípcia.',
    politicalOrganization:
      'Monarquia imperial apoiada por nobreza caldeia, templos ricos (Esagila), conselho de sábios/astrônomos e administração provincial.',
    customs:
      'Astronomia matemática, direito codificado (tradição de Hamurábi), arquitetura em tijolos vidrados (Porta de Ishtar), zigurates e contratos comerciais em tábuas cuneiformes.',
    religion:
      'Panteão chefiado por Marduque (Bel) e seu filho Nabu; culto astral, adivinhação por hepatoscopia e festival anual de Ano Novo (Akitu).',
    economy:
      'Agricultura intensiva por canais de irrigação, produção de tâmaras e cevada, tecelagem e grande rede bancária e comercial (ex. arquivos da casa Egibi e Murashu).',
    knownRulers: [
      'Merodaque-Baladã II (2 Rs 20:12)',
      'Nabopolassar (fundador neobabilônico)',
      'Nabucodonosor II (605–562 a.C.)',
      'Evil-Merodaque (2 Rs 25:27)',
      'Nabonido e o corregente Belsazar (Dn 5)',
    ],
    relationsWithIsrael:
      'Substituiu a Assíria como potência hegemônica após 605 a.C.; conduziu três deportações de Judá (605, 597 e 586 a.C.), destruiu o Templo de Salomão e manteve a comunidade exilada às margens do Quebar.',
    biblicalEvents: [
      'Torre de Babel na terra de Sinar (Gn 11:1–9)',
      'Embaixada de Merodaque-Baladã a Ezequias (Is 39)',
      'Destruição de Jerusalém e início do Exílio em 586 a.C. (2 Rs 25)',
      'Queda da Babilônia na noite do banquete de Belsazar (Dn 5)',
    ],
    biblicalReferences: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 25, verse: 9, note: 'Incêndio do Templo e palácio' },
      { bookId: 'psa', bookName: 'Salmos', chapter: 137, verse: 1, note: 'Lamento junto aos rios da Babilônia' },
      { bookId: 'jer', bookName: 'Jeremias', chapter: 29, verse: 7, note: 'Carta aos exilados na Babilônia' },
    ],
    archaeologicalSources: [
      'Crônica Babilônica BM 21946 — confirma a captura de Jerusalém em 16 de março de 597 a.C.',
      'Tábuas de rações de Nabucodonosor — listam "Yau-kin, rei de Yahudu" (Joaquim)',
      'Cilindro de Nabonido e Crônica de Nabonido — documentam Belsazar como filho e corregente',
      'Tábuas de Al-Yahudu ("Cidade de Judá") — contratos cotidianos de judeus exilados na Babilônia',
    ],
    timeline: [
      { periodLabel: '605 a.C.', title: 'Batalha de Carquemis', description: 'Nabucodonosor derrota o Egito e inicia a hegemonia sobre Judá.', sourceKind: 'Histórico' },
      { periodLabel: '597 a.C.', title: 'Deportação de Joaquim', description: 'Registrada tanto em 2 Rs 24 quanto na Crônica Babilônica BM 21946.', sourceKind: 'Arqueológico' },
      { periodLabel: '586 a.C.', title: 'Queda de Jerusalém', description: 'Destruição do Primeiro Templo e exílio principal.', sourceKind: 'Bíblico' },
      { periodLabel: '539 a.C.', title: 'Conquista persa', description: 'Babilônia é tomada por forças de Ciro II.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoBabilonios,
    imageCaption: 'Via Processional da Babilônia, Porta de Ishtar e zigurate ao entardecer. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Descreve as invasões de Nabucodonosor, o cativeiro de 70 anos profetizado por Jeremias, a experiência na corte em Daniel e a simbolização apocalíptica posterior de "Babilônia".',
      historicalRecords:
        'Crônicas cuneiformes e tábuas de rações comprovam a captura de 597 a.C., a pensão ao rei Joaquim e a corregência de Belsazar.',
      academicHypotheses:
        'Estudiosos analisam a relação histórica de "Dario, o Medo" (Dn 5:31) entre hipóteses que o identificam com Gobrias/Gubaru, com Ciro ou como título composto.',
    },
  },
  {
    id: 'persas',
    name: 'Persas (Aquemênidas)',
    macroRegion: 'mesopotamia_iran',
    regionLabel: 'Planalto Iraniano e Império Aquemênida',
    keyCapitalsOrCenters: ['Pasárgada', 'Persépolis', 'Susã', 'Ecbátana', 'Babilônia'],
    centerLat: 31.8,
    centerLon: 50.8,
    territoryPolygon: [
      [35.2, 47.0],
      [35.0, 54.0],
      [29.0, 54.2],
      [28.5, 48.2],
      [32.0, 47.2],
    ],
    territoryColor: '#6D4C7D',
    existencePeriod: '550–330 a.C. (Império Aquemênida)',
    historicalOrigin:
      'Povo indo-iraniano estabelecido em Pérsis (sul do Irã) que se uniu aos medos sob Ciro II e substituiu o Império Neobabilônico.',
    geographicLocation:
      'Do planalto iraniano até a Ásia Menor, Egito e rio Indo, incluindo a satrapia "Além do Rio" (Eber-Nari), onde ficava a província judaica de Yehud.',
    politicalOrganization:
      'Império descentralizado dividido em satrapias, com tolerância religiosa e administrativa às comunidades locais, língua oficial aramaica imperial e rede de estradas reais.',
    customs:
      'Arquitetura monumental em Persépolis, etiqueta palaciana rigorosa, sistema postal rápido, jardins murados ("paraísos", pardēs) e leis reais irrevogáveis.',
    religion:
      'Veneração a Ahura Mazda (associada à tradição zoroastriana/mazdeísta), evitando em grande parte o culto a imagens nos templos ao estilo babilônico e respeitando cultos locais.',
    economy:
      'Tributos padronizados em prata e ouro (moeda dárico), agricultura por canais subterrâneos (qanats), rotas de caravanas intercontinentais.',
    knownRulers: [
      'Ciro II, o Grande (559–530 a.C.)',
      'Dario I, o Grande (522–486 a.C.)',
      'Assuero / Xerxes I (486–465 a.C.)',
      'Artaxerxes I (465–424 a.C.)',
    ],
    relationsWithIsrael:
      'Permitiu o retorno dos exilados a Jerusalém (538 a.C.), financiou e autorizou a reconstrução do Segundo Templo (516 a.C.) e comissionou Esdras e Neemias.',
    biblicalEvents: [
      'Edito de Ciro autorizando a volta a Jerusalém (Ed 1)',
      'Conclusão do Segundo Templo no 6º ano de Dario I (Ed 6:15)',
      'Livramento na corte de Susã narrado no livro de Ester',
      'Reconstrução das muralhas por Neemias sob Artaxerxes I (Ne 2)',
    ],
    biblicalReferences: [
      { bookId: 'ezr', bookName: 'Esdras', chapter: 1, verse: 2, note: 'Proclamação de Ciro II' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 45, verse: 1, note: 'Designação profética de Ciro' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 2, verse: 6, note: 'Autorização de Artaxerxes I' },
    ],
    archaeologicalSources: [
      'Cilindro de Ciro (539 a.C., Museu Britânico) — política de devolução de povos e santuários',
      'Inscrição de Behistun de Dario I — base para decifração do cuneiforme',
      'Papiros de Elefantina (407 a.C.) — confirmam o contexto persa de Yehud e Samaria',
      'Moedas judaicas de prata com inscrição "Yehud" cunhadas no período persa',
    ],
    timeline: [
      { periodLabel: '539–538 a.C.', title: 'Tomada da Babilônia e Edito de Ciro', description: 'Fim do domínio babilônico e autorização para reconstruir o Templo.', sourceKind: 'Arqueológico' },
      { periodLabel: '516 a.C.', title: 'Dedicação do Segundo Templo', description: 'Concluído no 6º ano de Dario I com apoio de Ageu e Zacarias.', sourceKind: 'Bíblico' },
      { periodLabel: 'c. 458 / 445 a.C.', title: 'Missões de Esdras e Neemias', description: 'Reorganização jurídica da Torá e reconstrução dos muros sob Artaxerxes I.', sourceKind: 'Bíblico' },
      { periodLabel: '331 a.C.', title: 'Queda diante de Alexandre', description: 'Batalha de Gaugamela encerra o domínio aquemênida.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoPersas,
    imageCaption: 'Escadaria de Persépolis, guardas imortais e o decreto do retorno. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Apresenta os reis persas como instrumentos providenciais na restauração de Judá, no Segundo Templo, na preservação relatada em Ester e na consolidação de Esdras-Neemias.',
      historicalRecords:
        'O Cilindro de Ciro e os Papiros de Elefantina confirmam a política persa de autonomia cúltica local e a estrutura administrativa de Yehud.',
      academicHypotheses:
        'Debate cronológico contínuo sobre a sequência exata das missões de Esdras (7º ano de Artaxerxes I vs. Artaxerxes II) e sobre a extensão exata da identificação de Assuero com Xerxes I.',
    },
  },
  {
    id: 'gregos',
    name: 'Gregos (Helenísticos)',
    macroRegion: 'mediterraneo_greco_romano',
    regionLabel: 'Grécia, Mar Egeu e Reinos Helenísticos',
    keyCapitalsOrCenters: ['Atenas', 'Corinto', 'Tessalônica', 'Alexandria', 'Antioquia da Síria'],
    centerLat: 38.2,
    centerLon: 23.2,
    territoryPolygon: [
      [41.0, 20.5],
      [41.0, 26.5],
      [36.5, 27.5],
      [36.2, 21.8],
      [38.5, 20.2],
    ],
    territoryColor: '#3B6E8C',
    existencePeriod: 'Período Clássico e Helenístico (séc. V – I a.C.; legado cultural no séc. I d.C.)',
    historicalOrigin:
      'Povos helênicos do Egeu associados na Tabela das Nações (Gn 10:2–4) a Javã (Iônia) e seus filhos; após Alexandre, o Grande, difundiram o helenismo por todo o Oriente Próximo.',
    geographicLocation:
      'Península balcânica, ilhas do Egeu e cidades helenísticas fundadas na Ásia Menor, Síria (Selêucidas) e Egito (Ptolomeus).',
    politicalOrganization:
      'Cidades-Estado (póleis) na era clássica, seguidas pelos reinos monárquicos dos diádocos (Ptolomeus no Egito e Selêucidas na Síria), integrados depois às províncias romanas mantendo assembleias cívicas locais.',
    customs:
      'Língua grega koiné como idioma franco do Mediterrâneo, ginásios, teatros, retórica filosófica (estoicismo, epicurismo), jogos atléticos ístmicos e urbanismo hipodâmico.',
    religion:
      'Panteão olímpico tradicional (Zeus, Atena, Apolo, Ártemis de Éfeso, Hermes), cultos de mistérios, oráculos e reflexões filosóficas sobre o cosmos e o lógos.',
    economy:
      'Comércio marítimo de azeite, vinho, cerâmica fina, mármore e prata (moedas de Atenas e tetradracmas helenísticas).',
    knownRulers: [
      'Alexandre, o Grande (336–323 a.C.)',
      'Antíoco IV Epifânio (crise macabaica, 175–164 a.C.)',
      'Magistrados cívicos (politarcas em Tessalônica; procônsul em Corinto)',
    ],
    relationsWithIsrael:
      'Domínio ptolomaico e selêucida no período intertestamentário (tradução da Septuaginta em Alexandria e revolta dos Macabeus); no Novo Testamento, o grego koiné é o idioma dos escritos apostólicos e das igrejas em Filipos, Tessalônica, Atenas e Corinto.',
    biblicalEvents: [
      'Visões simbólicas do império grego e seus quatro sucessores (Dn 8 e 11)',
      'Gregos buscando ver Jesus em Jerusalém (Jo 12:20)',
      'Discurso de Paulo no Areópago de Atenas (At 17:22–34)',
      'Tumulto dos ourives de Ártemis em Éfeso (At 19:23–41)',
    ],
    biblicalReferences: [
      { bookId: 'dan', bookName: 'Daniel', chapter: 8, verse: 21, note: 'Referência nominal ao rei da Grécia (Javã)' },
      { bookId: 'act', bookName: 'Atos', chapter: 17, verse: 22, note: 'Diálogo com filósofos em Atenas' },
      { bookId: '1co', bookName: '1 Coríntios', chapter: 1, verse: 22, note: 'Contraste cultural: gregos buscam sabedoria' },
    ],
    archaeologicalSources: [
      'Papiros e códices da Septuaginta (LXX) traduzidos no Egito helenístico',
      'Inscrição dos "politarcas" de Tessalônica confirmando o título raro usado em Atos 17:6',
      'Inscrição de Erasto em Corinto e altar do "Deus Desconhecido" em contexto grego',
      'Ruínas de Corinto, Atenas (Ágora/Areópago) e teatro de Éfeso',
    ],
    timeline: [
      { periodLabel: '332–323 a.C.', title: 'Conquistas de Alexandre', description: 'O Levante e o Egito passam à órbita helenística.', sourceKind: 'Histórico' },
      { periodLabel: 'séc. III–II a.C.', title: 'Septuaginta em Alexandria', description: 'Tradução das Escrituras Hebraicas para o grego koiné.', sourceKind: 'Histórico' },
      { periodLabel: '167–164 a.C.', title: 'Crise selêucida e Macabeus', description: 'Profanação do Templo por Antíoco IV e rededicação (Hanuká).', sourceKind: 'Histórico' },
      { periodLabel: 'c. 50–51 d.C.', title: 'Missão paulina na Grécia', description: 'Fundação das comunidades de Filipos, Tessalônica e Corinto.', sourceKind: 'Bíblico' },
    ],
    imageUrl: imgPovoGregos,
    imageCaption: 'Filósofos e escribas gregos na ágora de Atenas, com o Partenon ao fundo. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Daniel menciona Javã (Grécia) e a fragmentação do reino; o Novo Testamento distingue judeus e gregos (helenistas/gentios) e narra a pregação em Atenas e Corinto.',
      historicalRecords:
        'Fontes como Flávio Josefo, 1–2 Macabeus e epigrafia de Tessalônica e Corinto atestam instituições, cargos e a helenização do Mediterrâneo oriental.',
      academicHypotheses:
        'Historiadores discutem o grau exato de penetração da língua e filosofia gregas na Galileia rural do século I d.C.',
    },
  },
  {
    id: 'romanos',
    name: 'Romanos',
    macroRegion: 'mediterraneo_greco_romano',
    regionLabel: 'Itália e Império Mediterrâneo',
    keyCapitalsOrCenters: ['Roma', 'Cesareia Marítima', 'Antioquia', 'Corinto', 'Éfeso'],
    centerLat: 41.89,
    centerLon: 12.49,
    territoryPolygon: [
      [43.8, 10.8],
      [43.5, 15.2],
      [40.2, 17.8],
      [38.1, 15.6],
      [40.8, 11.8],
    ],
    territoryColor: '#7A2E35',
    existencePeriod: 'República e Império Romano (na Judeia: 63 a.C. em diante)',
    historicalOrigin:
      'Cidade-Estado itálica do Lácio que consolidou o domínio militar e jurídico sobre toda a bacia do Mediterrâneo (Mare Nostrum).',
    geographicLocation:
      'Península Itálica, estendendo-se da Britânia e Hispânia até a Síria, Judeia e Egito durante o período do Novo Testamento.',
    politicalOrganization:
      'Principado imperial (Imperador / César, Senado, legados senatoriais em províncias imperiais como a Síria e prefeitos/procuradores equestres na Judeia), além de reis clientes.',
    customs:
      'Direito romano e cidadania com direito de apelação a César (At 25:11), estradas calçadas, aquedutos, anfiteatros, censos fiscais e uso jurídico do latim ao lado do grego administrativo no Oriente.',
    religion:
      'Religião cívica romana (Júpiter, Marte, Vesta), culto imperial de lealdade ao gênio do imperador e forte sincretismo com deuses gregos e orientais.',
    economy:
      'Rede integrada de comércio marítimo (grãos do Egito para Roma), impostos provinciais (denário de Tibério), mineração e mão de obra escravizada.',
    knownRulers: [
      'César Augusto (Lc 2:1)',
      'Tibério César (Lc 3:1)',
      'Cláudio (At 11:28; 18:2)',
      'Nero (apelação de Paulo em At 25)',
      'Pôncio Pilatos, Félix e Pórcio Festo (governadores na Judeia)',
    ],
    relationsWithIsrael:
      'Pompeu tomou Jerusalém em 63 a.C.; Roma sustentou a dinastia herodiana, administrou diretamente a Judeia (6–66 d.C.), executou Jesus por crucificação sob Pilatos e destruiu Jerusalém e o Templo em 70 d.C. sob Tito.',
    biblicalEvents: [
      'Recenseamento no reinado de Augusto e nascimento em Belém (Lc 2:1–7)',
      'Questão do tributo a César e julgamento sob Pilatos (Mc 12:13–17; Jo 19)',
      'Conversão do centurião Cornélio em Cesareia (At 10)',
      'Prisão e testemunho de Paulo em Roma (At 28)',
    ],
    biblicalReferences: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 2, verse: 1, note: 'Edito imperial de César Augusto' },
      { bookId: 'rom', bookName: 'Romanos', chapter: 13, verse: 1, note: 'Instrução sobre autoridades civis em Roma' },
      { bookId: 'act', bookName: 'Atos', chapter: 25, verse: 11, note: 'Apelação de Paulo como cidadão romano' },
    ],
    archaeologicalSources: [
      'Pedra de Pilatos (Cesareia Marítima, 1961) — comprova o título "Praefectus Iudaeae"',
      'Arco de Tito em Roma — retrata o candelabro e despojos do Templo de Jerusalém (70 d.C.)',
      'Inscrição de Gálio em Delfos (51–52 d.C.) — âncora cronológica para Atos 18',
      'Inscrição de Nazaré e moedas de tributo (denário de Tibério)',
    ],
    timeline: [
      { periodLabel: '63 a.C.', title: 'Pompeu em Jerusalém', description: 'Fim da independência asmoneia; Judeia torna-se tributária de Roma.', sourceKind: 'Histórico' },
      { periodLabel: '26–36 d.C.', title: 'Prefeitura de Pôncio Pilatos', description: 'Período da crucificação de Jesus na Judeia romana.', sourceKind: 'Arqueológico' },
      { periodLabel: '49 / c. 60 d.C.', title: 'Edito de Cláudio e chegada de Paulo', description: 'Expulsão de judeus em Roma (At 18:2) e viagem final de Paulo.', sourceKind: 'Bíblico' },
      { periodLabel: '70 d.C.', title: 'Destruição de Jerusalém por Tito', description: 'Queda da cidade e do Segundo Templo na Primeira Guerra Judaica.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoRomanos,
    imageCaption: 'Centurião e legionários romanos diante de Cesareia Marítima. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Registra o domínio fiscal e militar romano na Judeia, o uso da cidadania por Paulo e a pregação cristã até a capital imperial.',
      historicalRecords:
        'Tácito, Suetônio, Josefo, a Pedra de Pilatos, a inscrição de Gálio e o Arco de Tito oferecem abundante corroboração documental.',
      academicHypotheses:
        'Pesquisadores discutem detalhes cronológicos do censo de Quirino (Lc 2:2) em relação à morte de Herodes em 4 a.C.',
    },
  },
  {
    id: 'cananeus',
    name: 'Cananeus',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Canaã (Levante Meridional)',
    keyCapitalsOrCenters: ['Hazor', 'Megido', 'Siquém', 'Gezer', 'Laquis', 'Jericó'],
    centerLat: 32.35,
    centerLon: 35.15,
    territoryPolygon: [
      [33.2, 35.1],
      [33.1, 35.7],
      [31.2, 35.5],
      [31.3, 34.6],
    ],
    territoryColor: '#4A6B41',
    existencePeriod: 'Idade do Bronze e início da Idade do Ferro (c. 3000–1200 a.C.)',
    historicalOrigin:
      'Conjunto de populações semíticas ocidentais urbanas de Canaã; Gênesis 10:15–19 apresenta Canaã como ancestral de Sidom, dos heteus, jebuseus, amorreus e outros grupos locais.',
    geographicLocation:
      'Faixa costeira e vales férteis do Levante meridional entre o rio Jordão e o Mediterrâneo (do Líbano meridional até o Neguebe).',
    politicalOrganization:
      'Rede fragmentada de cidades-Estado fortificadas governadas por reis locais (como os registrados nas Cartas de Amarna), frequentemente sob suserania nominal do Egito no Bronze Tardio.',
    customs:
      'Muralhas ciclópicas e portões de três câmaras, escrita protocanaaneia (berço do alfabeto), metalurgia avançada de bronze e carros de guerra.',
    religion:
      'Panteão chefiado por El (criador), Asherah, Baal Hadade (tempestade e fertilidade) e Anat, com altares em lugares elevados (bāmôt), estelas sagradas (maṣṣēbôt) e rituais de fertilidade.',
    economy:
      'Agricultura mediterrânea (trigo, oliva, vinha), comércio de madeira e tinturas entre o Egito, a Mesopotâmia e o Egeu.',
    knownRulers: [
      'Abimeleque de Gerar (título real na região, Gn 20)',
      'Adoni-Zedeque de Jerusalém (Js 10:1)',
      'Jabim de Hazor e Sísera (Js 11; Jz 4)',
      'Labayu de Siquém e Abdi-Hepa de Jerusalém (Cartas de Amarna)',
    ],
    relationsWithIsrael:
      'Habitantes anteriores da terra prometida aos patriarcas; o AT registra guerras de conquista, sobrevivência de enclaves urbanos (Jz 1) e persistente atração sincretista sobre Israel.',
    biblicalEvents: [
      'Peregrinação dos patriarcas em Siquém, Betel e Hebrom',
      'Campanhas de Josué em Jericó, Ai, Gibeão e Hazor (Js 6–11)',
      'Batalha de Débora e Baraque contra Sísera no Quisom (Jz 4–5)',
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 12, verse: 6, note: 'Presença dos cananeus na terra no tempo de Abrão' },
      { bookId: 'jdg', bookName: 'Juízes', chapter: 1, verse: 27, note: 'Cidades cananeias que permaneceram nos vales' },
      { bookId: 'hos', bookName: 'Oseias', chapter: 2, verse: 8, note: 'Crítica profética ao culto a Baal' },
    ],
    archaeologicalSources: [
      'Tabletes mitológicos de Ugarit (Ras Shamra, séc. XIV–XIII a.C.) — revelam o panteão de El, Baal e Anat',
      'Cartas de Amarna (séc. XIV a.C.) — correspondência real de Hazor, Megido, Gezer e Jerusalém',
      'Escavações de Hazor, Megido, Gezer e Laquis (camadas do Bronze Médio e Tardio)',
    ],
    timeline: [
      { periodLabel: 'c. 1800–1550 a.C.', title: 'Apogeu urbano do Bronze Médio', description: 'Grandes muralhas e rampas defensivas em Hazor, Siquém e Laquis.', sourceKind: 'Arqueológico' },
      { periodLabel: 'séc. XIV a.C.', title: 'Arquivo de Tell el-Amarna', description: 'Reis cananeus escrevem ao faraó pedindo auxílio contra grupos habiru.', sourceKind: 'Arqueológico' },
      { periodLabel: 'c. 1200 a.C.', title: 'Transição Bronze–Ferro e Juízes', description: 'Destruições em centros urbanos e conflitos descritos em Josué e Juízes.', sourceKind: 'Bíblico' },
    ],
    imageUrl: imgPovoCananeus,
    imageCaption: 'Cidade cananeia murada, templo de pedra e mercadores nas colinas de Canaã. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Distingue os cananeus como habitantes pré-israelitas da terra, condenando suas práticas idolátricas e narrando tanto batalhas quanto convivência prolongada.',
      historicalRecords:
        'Ugarit e as Cartas de Amarna oferecem acesso direto às línguas semíticas noroeste, mitos e administração real das cidades cananeias.',
      academicHypotheses:
        'Arqueólogos debatem modelos distintos para o surgimento de Israel nas terras altas (conquista rápida, infiltração gradual ou diferenciação interna a partir de populações locais).',
    },
  },
  {
    id: 'filisteus',
    name: 'Filisteus',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Planície Costeira Meridional (Pentápole)',
    keyCapitalsOrCenters: ['Gaza', 'Asquelom', 'Asdode', 'Ecrom', 'Gate (Tell es-Safi)'],
    centerLat: 31.67,
    centerLon: 34.62,
    territoryPolygon: [
      [31.85, 34.55],
      [31.82, 34.88],
      [31.38, 34.72],
      [31.45, 34.35],
    ],
    territoryColor: '#9E4B3B',
    existencePeriod: 'c. 1175 a.C. (Ferro I) – séc. VI a.C. (absorção neobabilônica)',
    historicalOrigin:
      'Grupo associado aos "Povos do Mar" (Peleset nas inscrições egípcias), ligados na Bíblia a Caftor (comumente identificado com Creta/Egeu, Am 9:7; Jr 47:4).',
    geographicLocation:
      'Faixa costeira meridional de Canaã (Sefelá ocidental e litoral entre Jope e Gaza).',
    politicalOrganization:
      'Confederação de cinco cidades-Estado principais (Pentápole: Gaza, Asquelom, Asdode, Ecrom e Gate), governadas por príncipes/senhores (serānîm, termo possivelmente não semítico).',
    customs:
      'Cerâmica bicromada de estilo egeu adaptada localmente, consumo significativo de suínos no Ferro I, oficinas de ferro e bronze e adoção gradual da língua e escrita semítica local.',
    religion:
      'Adotaram divindades semíticas regionais: Dagom (Asdode e Gaza), Astarote e Baal-Zebube (deus de Ecrom, 2 Rs 1:2).',
    economy:
      'Monopólio estratégico da metalurgia do ferro (1 Sm 13:19–20), comércio marítimo, produção de azeite (enormes lagares escavados em Ecrom/Tel Miqne) e viticultura.',
    knownRulers: [
      'Abimeleque de Gerar (anacronismo ou homônimo em Gn 26)',
      'Aquis, rei de Gate (1 Sm 21; 27)',
      'Hanun de Gaza e Mitinti de Asquelom (anais assírios)',
    ],
    relationsWithIsrael:
      'Principais rivais militares de Israel desde Sansão e Samuel até Saul e Davi; foram contidos por Davi e finalmente destruídos/deportados por Nabucodonosor II.',
    biblicalEvents: [
      'Confrontos com Sansão em Timna e Gaza (Jz 14–16)',
      'Captura da Arca da Aliança em Ebenézer (1 Sm 4–6)',
      'Duelo de Davi e Golias de Gate no vale de Elá (1 Sm 17)',
      'Morte de Saul no monte Gilboa (1 Sm 31)',
    ],
    biblicalReferences: [
      { bookId: '1sa', bookName: '1 Samuel', chapter: 13, verse: 19, note: 'Controle filisteu sobre ferrarias' },
      { bookId: '1sa', bookName: '1 Samuel', chapter: 17, verse: 4, note: 'Campeão Golias de Gate' },
      { bookId: 'amo', bookName: 'Amós', chapter: 9, verse: 7, note: 'Origem em Caftor' },
    ],
    archaeologicalSources: [
      'Relevos de Medinet Habu (Ramsés III, c. 1175 a.C.) — retratam os guerreiros Peleset',
      'Inscrição real de Ecrom (Tel Miqne, séc. VII a.C.) — cita o rei Aquis (Ikausu) e sua dinastia',
      'Escavações em Gate (Tell es-Safi), Asquelom (cemitério e DNA indicando origem sul-europeia/egeia) e Asdode',
    ],
    timeline: [
      { periodLabel: 'c. 1175 a.C.', title: 'Assentamento na costa de Canaã', description: 'Após conflitos com Ramsés III, os Peleset estabelecem a Pentápole.', sourceKind: 'Arqueológico' },
      { periodLabel: 'c. 1050–1000 a.C.', title: 'Auge da pressão sobre Israel', description: 'Captura da Arca, batalha de Micmás e domínio sobre o vale de Jezreel.', sourceKind: 'Bíblico' },
      { periodLabel: 'c. 990 a.C.', title: 'Contenção por Davi', description: 'Davi rompe a hegemonia filisteia e toma o controle da região fronteiriça.', sourceKind: 'Bíblico' },
      { periodLabel: '604 a.C.', title: 'Destruição por Nabucodonosor', description: 'Asquelom e demais cidades são arrasadas pela Babilônia.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoFilisteus,
    imageCaption: 'Guerreiros filisteus de elmo de penas na costa de Gaza. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Retrata os filisteus como incircuncisos oriundos de Caftor e adversários centrais de Sansão, Samuel, Saul e Davi.',
      historicalRecords:
        'Medinet Habu, DNA antigo de Asquelom e a inscrição de Ecrom corroboram a origem egeia inicial e a organização das cinco cidades até o séc. VII a.C.',
      academicHypotheses:
        'Arqueólogos avaliam a extensão da menção aos filisteus em Gênesis 21 e 26 como possível atualização de topônimos posteriores para os leitores israelitas.',
    },
  },
  {
    id: 'amorreus',
    name: 'Amorreus',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Síria Interior e Transjordânia',
    keyCapitalsOrCenters: ['Mari', 'Qatna', 'Hesbom', 'Edrei', 'Astarote'],
    centerLat: 33.4,
    centerLon: 36.6,
    territoryPolygon: [
      [35.2, 35.8],
      [35.0, 38.2],
      [31.8, 36.2],
      [31.9, 35.5],
    ],
    territoryColor: '#8A7343',
    existencePeriod: 'Final do 3º milênio – Idade do Ferro I (como termo regional/étnico)',
    historicalOrigin:
      'Povos semíticos ocidentais conhecidos nos textos sumério-acádios como Martu / Amurru ("Ocidente"); em Gn 10:16 aparecem na genealogia de Canaã.',
    geographicLocation:
      'Da Síria ocidental (Amurru) e vale do Eufrates (Mari) até os planaltos da Transjordânia (Basã e Hesbom) e colinas de Canaã.',
    politicalOrganization:
      'Dinastias reais seminômades urbanizadas (incluindo a dinastia de Hamurábi na Babilônia e reinos transjordanos como Seom e Ogue no AT).',
    customs:
      'Estrutura clânica patriarcal preservada em alianças tribais (documentada nos arquivos de Mari), alianças seladas com sacrifício de animais e pastoreio combinado com cidades fortificadas.',
    religion:
      'Veneração a Amurru (divindade epônima), Dagan, Hadad/Adad e divindades locais dos altos.',
    economy:
      'Pastoreio de ovinos e caprinos, agricultura nos planaltos da Transjordânia (Basã e Gileade) e controle de rotas entre Damasco e o Jordão.',
    knownRulers: [
      'Zimri-Lim de Mari (fontes mesopotâmicas)',
      'Seom, rei de Hesbom (Nm 21:21)',
      'Ogue, rei de Basã (Nm 21:33)',
      'Cinco reis amorreus de Judá liderados por Adoni-Zedeque (Js 10)',
    ],
    relationsWithIsrael:
      'A derrota de Seom e Ogue a leste do Jordão garantiu o território inicial das tribos de Rúben, Gade e meia Manassés; frequentemente o termo "amorreus" resume todos os habitantes pré-israelitas da terra (Gn 15:16; Am 2:9).',
    biblicalEvents: [
      'Promessa a Abraão sobre "a medida da iniquidade dos amorreus" (Gn 15:16)',
      'Conquista dos reinos de Seom e Ogue (Nm 21:21–35)',
      'Batalha de Gibeão contra cinco reis amorreus (Js 10)',
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 15, verse: 16, note: 'Menção na aliança com Abraão' },
      { bookId: 'num', bookName: 'Números', chapter: 21, verse: 21, note: 'Confronto com Seom em Hesbom' },
      { bookId: 'amo', bookName: 'Amós', chapter: 2, verse: 9, note: 'Uso poético pelo profeta Amós' },
    ],
    archaeologicalSources: [
      'Arquivos reais de Mari (c. 1800 a.C., mais de 20.000 tábuas cuneiformes) — paralelos sociais e proféticos com o mundo patriarcal',
      'Cartas de Amarna (reino de Amurru sob Abdi-Ashirta e Aziru)',
      'Dólmens megalíticos e assentamentos da Transjordânia no Bronze/Ferro',
    ],
    timeline: [
      { periodLabel: 'c. 2000–1600 a.C.', title: 'Dinastias amorreias na Mesopotâmia', description: 'Floração de Mari e da Primeira Dinastia da Babilônia.', sourceKind: 'Arqueológico' },
      { periodLabel: 'séc. XIV a.C.', title: 'Reino de Amurru na Síria', description: 'Estado tampão entre egípcios e hititas nas Cartas de Amarna.', sourceKind: 'Arqueológico' },
      { periodLabel: 'Período do Êxodo/Conquista', title: 'Derrota de Seom e Ogue', description: 'Israel ocupa a Transjordânia de Arnom até o Hermom.', sourceKind: 'Bíblico' },
    ],
    imageUrl: imgPovoAmorreus,
    imageCaption: 'Caravana amorita e a cidade de Mari junto ao Eufrates. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Usa "amorreu" tanto para reinos específicos a leste do Jordão (Seom e Ogue) quanto de modo amplo para os antigos povos das montanhas de Canaã.',
      historicalRecords:
        'As fontes cuneiformes de Mari e Amarna atestam amplamente os amorreus (Amurru) como força política e cultural no 2º milênio a.C.',
      academicHypotheses:
        'A localização exata da Hesbom do Bronze Tardio (Tell Hesban revela sobretudo níveis da Idade do Ferro I–II) é debatida entre arqueólogos quanto à toponímia regional.',
    },
  },
  {
    id: 'hititas',
    name: 'Hititas (Heteus)',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Anatólia Central e Estados Siro-Hititas',
    keyCapitalsOrCenters: ['Hattusa (Boğazkale)', 'Carquemis', 'Cades (no Orontes)'],
    centerLat: 39.2,
    centerLon: 34.4,
    territoryPolygon: [
      [40.6, 32.0],
      [40.4, 37.0],
      [37.2, 37.8],
      [37.0, 32.5],
    ],
    territoryColor: '#5D5C43',
    existencePeriod: 'c. 1650–1180 a.C. (Império da Anatólia) e c. 1180–700 a.C. (Estados Siro-Hititas)',
    historicalOrigin:
      'Potência indo-europeia da Anatólia (Terra de Hatti); na Bíblia, "heteus" designa tanto os filhos de Hete em Canaã (Gn 23) quanto os reis hititas/neo-hititas do norte sírio (1 Rs 10:29; 2 Rs 7:6).',
    geographicLocation:
      'Planalto central da Anatólia (atual Turquia), expandindo-se pela Síria setentrional até Carquemis e Cades.',
    politicalOrganization:
      'Monarquia feudal federativa regida pelo "Grande Rei" em Hattusa, com tratados internacionais de suserania detalhados (prólogo histórico, estipulações, testemunhas e bênçãos/maldições).',
    customs:
      'Tratados diplomáticos escritos em tábuas de argila e bronze, arquitetura ciclópica (Porta dos Leões em Hattusa), código jurídico hitita com forte ênfase em restituição econômica.',
    religion:
      'Sincretismo de "mil deuses de Hatti", liderado pelo deus da tempestade (Teshub/Tarhunzas) e pela deusa solar de Arinna.',
    economy:
      'Agricultura de planalto, criação equina (manuais de treinamento de cavalos de Kikkuli), metalurgia de bronze/ferro e tributos das rotas sírias.',
    knownRulers: [
      'Suppiluliuma I e Hattusili III (Tratado de Cades com Ramsés II)',
      'Efrom, o heteu (venda da cova de Macpela, Gn 23)',
      'Urias, o heteu (oficial de Davi, 2 Sm 11)',
    ],
    relationsWithIsrael:
      'Compra de Macpela por Abraão junto aos filhos de Hete em Hebrom; serviço militar de Urias no exército de Davi; comércio de cavalos e alianças de Salomão com reis heteus do norte.',
    biblicalEvents: [
      'Compra da cova de Macpela por 400 siclos de prata (Gn 23)',
      'Fidelidade e morte de Urias, o heteu (2 Sm 11)',
      'Fuga dos arameus ao ouvirem rumores dos "reis dos heteus" (2 Rs 7:6)',
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 23, verse: 10, note: 'Negociação jurídica com Efrom em Hebrom' },
      { bookId: '2sa', bookName: '2 Samuel', chapter: 11, verse: 3, note: 'Urias, o heteu, entre os valentes de Davi' },
      { bookId: '1ki', bookName: '1 Reis', chapter: 10, verse: 29, note: 'Comércio de cavalos com os reis dos heteus' },
    ],
    archaeologicalSources: [
      'Arquivos reais de Hattusa (mais de 30.000 tábuas cuneiformes) — revelam paralelos estruturais com os tratados de aliança de Deuteronômio e Josué 24',
      'Tratado Egípcio-Hitita (1259 a.C.) — primeiro tratado de paz preservado em duplicata',
      'Inscrições hieroglíficas lúvio-hititas de Carquemis e Hamate',
    ],
    timeline: [
      { periodLabel: 'c. 1650–1200 a.C.', title: 'Império Hitita na Anatólia', description: 'Rivalidade e tratado de paz com o Egito após a batalha de Cades (1274 a.C.).', sourceKind: 'Arqueológico' },
      { periodLabel: 'c. 1180–717 a.C.', title: 'Reinos Neo-Hititas (Siro-Hititas)', description: 'Cidades-Estado como Carquemis preservam o nome "Terra de Hatti" até a conquista assíria.', sourceKind: 'Histórico' },
      { periodLabel: 'Séc. X–IX a.C.', title: 'Menções na Monarquia de Israel', description: 'Relações militares e comerciais sob Davi, Salomão e Jorão.', sourceKind: 'Bíblico' },
    ],
    imageUrl: imgPovoHititas,
    imageCaption: 'Portão dos Leões de Hatusa, rei hitita e carro de guerra. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Menciona tanto grupos heteus vivendo localmente em Hebrom e Jerusalém quanto poderosos "reis dos heteus" ao norte da Síria.',
      historicalRecords:
        'Hattusa e Carquemis confirmaram que o Império Hitita e seus estados sucessores siro-hititas ("Terra de Hatti") foram potências reais do Oriente Próximo.',
      academicHypotheses:
        'Especialistas distinguem os heteus anatólios/siro-hititas da população local homônima citada em Canaã nos relatos patriarcais.',
    },
  },
  {
    id: 'moabitas',
    name: 'Moabitas',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Planalto da Transjordânia (Leste do Mar Morto)',
    keyCapitalsOrCenters: ['Dibom', 'Quir-Haresete (Queraque)', 'Medeba', 'Ar'],
    centerLat: 31.38,
    centerLon: 35.75,
    territoryPolygon: [
      [31.8, 35.58],
      [31.78, 36.12],
      [30.95, 36.02],
      [30.98, 35.55],
    ],
    territoryColor: '#A36B3F',
    existencePeriod: 'Idade do Ferro (c. séc. XIII – VI a.C.)',
    historicalOrigin:
      'Povo semítico aparentado a Israel; Gênesis 19:37 atribui sua origem a Moabe, filho de Ló (sobrinho de Abraão).',
    geographicLocation:
      'Planalto elevado a leste do Mar Morto, entre o ribeiro de Arnom (ao norte, fronteira disputada) e o ribeiro de Zerede (ao sul).',
    politicalOrganization:
      'Monarquia territorial tribal governada por reis locais (Balaque, Eglom, Mesa), com cidade capital fortificada em Dibom e Quir-Haresete.',
    customs:
      'Língua moabita muito próxima do hebraico bíblico (escrita em alfabeto semítico noroeste), pastoreio de ovelhas em grande escala e fortificações em terraços.',
    religion:
      'Culto central ao deus nacional Quemos (Kəmôš) — "abominação dos moabitas" em 1 Rs 11:7 — além de Baal-Peor; a Estela de Mesa cita o "herem" (consagração ritual de vencidos a Quemos).',
    economy:
      'Criação extensiva de ovinos e produção de lã (o rei Mesa pagava tributo anual de 100.000 cordeiros e lã de 100.000 carneiros, 2 Rs 3:4), agricultura de planalto e controle da Estrada dos Reis.',
    knownRulers: [
      'Balaque, filho de Zipor (Nm 22)',
      'Eglom (Jz 3:12)',
      'Mesa, filho de Quemos-Yat (2 Rs 3:4 e Estela de Mesa)',
    ],
    relationsWithIsrael:
      'Relações ambíguas de parentesco e conflito: proibição de entrada na assembleia até a 10ª geração (Dt 23:3), mas acolhida de Rute na linhagem de Davi e asilo dos pais de Davi em Moabe (1 Sm 22:3–4); submissão sob Davi e revolta de Mesa contra Israel.',
    biblicalEvents: [
      'Oráculos de Balaão contratado por Balaque (Nm 22–24)',
      'Morte de Eglom por Eúde (Jz 3:15–30)',
      'História de Rute, a moabita (Rt 1–4)',
      'Campanha de Jorão, Josafá e o rei de Edom contra Mesa (2 Rs 3)',
    ],
    biblicalReferences: [
      { bookId: 'num', bookName: 'Números', chapter: 22, verse: 4, note: 'Alarme de Balaque diante de Israel' },
      { bookId: 'rut', bookName: 'Rute', chapter: 1, verse: 4, note: 'Estada de Elimeleque e Noemi em Moabe' },
      { bookId: '2ki', bookName: '2 Reis', chapter: 3, verse: 4, note: 'Rebelião tributária do rei Mesa' },
    ],
    archaeologicalSources: [
      'Estela de Mesa / Pedra Moabita (c. 840 a.C., Museu do Louvre) — relata a libertação de Moabe contra a "Casa de Onri" e menciona YHWH',
      'Escavações em Dibom (Dhiban), Atarote (Khirbet Ataruz) e Balu‘a',
    ],
    timeline: [
      { periodLabel: 'Período do Êxodo', title: 'Campinas de Moabe e Balaão', description: 'Israel acampa ao norte do Arnom antes de cruzar o Jordão.', sourceKind: 'Bíblico' },
      { periodLabel: 'c. 1000 a.C.', title: 'Submissão sob Davi', description: 'Moabe torna-se tributário da monarquia unida (2 Sm 8:2).', sourceKind: 'Bíblico' },
      { periodLabel: 'c. 840 a.C.', title: 'Revolta de Mesa', description: 'Rei moabita retoma cidades ao norte do Arnom (Estela de Mesa e 2 Rs 3).', sourceKind: 'Arqueológico' },
    ],
    imageUrl: imgPovoMoabitas,
    imageCaption: 'Pastores moabitas no planalto sobre o mar Morto, junto à pedra de basalto. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Apresenta os moabitas como descendentes de Ló, alternando episódios de conflito (Eglom, Mesa) com a inserção exemplar de Rute na genealogia davídica.',
      historicalRecords:
        'A Estela de Mesa (840 a.C.) fornece a perspectiva moabita direta sobre o reinado de Onri e seu filho, corroborando o cenário geopolítico de 2 Reis 3.',
      academicHypotheses:
        'Debate sobre a reconstrução exata da linha 31 da Estela de Mesa (se contém ou não a expressão "Casa de Davi") e sobre a datação arqueológica das fronteiras moabitas no século XIII a.C.',
    },
  },
  {
    id: 'amonitas',
    name: 'Amonitas',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Transjordânia Central (Rabá-Amom)',
    keyCapitalsOrCenters: ['Rabá dos Amonitas (Amã)', 'Hesbom (em períodos disputados)'],
    centerLat: 31.95,
    centerLon: 35.93,
    territoryPolygon: [
      [32.3, 35.75],
      [32.3, 36.35],
      [31.82, 36.28],
      [31.82, 35.72],
    ],
    territoryColor: '#6B7A40',
    existencePeriod: 'Idade do Ferro (c. séc. XII – VI a.C.)',
    historicalOrigin:
      'Povo semítico transjordano aparentado aos moabitas e israelitas; Gênesis 19:38 atribui sua origem a Ben-Ami, filho de Ló.',
    geographicLocation:
      'Região superior do rio Jaboque (Jordânia central, ao redor da atual Amã), entre Gileade e Moabe.',
    politicalOrganization:
      'Reino monárquico centrado na cidadela fortificada de Rabá-Amom, posteriormente vassalo assírio e babilônico.',
    customs:
      'Língua amonita próxima ao hebraico e moabita, construção de torres defensivas circulares em pedra ao redor de Amã e escrita epigráfica em selos e estelas.',
    religion:
      'Culto principal a Milcom (também associado a Moloque no AT), incluindo práticas condenadas nos livros históricos e proféticos como sacrifícios infantis no vale de Hinom.',
    economy:
      'Agricultura nos vales do alto Jaboque, pastoreio e pedágio sobre caravanas da Estrada dos Reis entre Damasco e o Golfo de Acaba.',
    knownRulers: [
      'Naás, rei de Amom (1 Sm 11:1)',
      'Hanum, filho de Naás (2 Sm 10:1)',
      'Baalis (Jr 40:14; selo descoberto em Tell el-Umeiri)',
      'Tobias, o servo amonita (Ne 2:10)',
    ],
    relationsWithIsrael:
      'Guerras frequentes pela fronteira de Gileade (Jefté, Saul em Jabes-Gileade, Davi na tomada de Rabá); por outro lado, Naamá, amonita, foi mãe do rei Roboão (1 Rs 14:21), e Tobias opôs-se à reconstrução de Jerusalém sob Neemias.',
    biblicalEvents: [
      'Vitória de Jefté sobre os amonitas (Jz 11)',
      'Cerco de Naás a Jabes-Gileade e resgate por Saul (1 Sm 11)',
      'Campanha de Joabe e Davi em Rabá (2 Sm 10–12)',
      'Conspiração de Baalis contra Gedalias (Jr 40:14)',
    ],
    biblicalReferences: [
      { bookId: 'jdg', bookName: 'Juízes', chapter: 11, verse: 12, note: 'Disputa territorial com Jefté' },
      { bookId: '2sa', bookName: '2 Samuel', chapter: 10, verse: 2, note: 'Ruptura diplomática com Hanum' },
      { bookId: 'jer', bookName: 'Jeremias', chapter: 49, verse: 1, note: 'Oráculo sobre os filhos de Amom e Milcom' },
    ],
    archaeologicalSources: [
      'Inscrição da Cidadela de Amã (séc. IX a.C.) — texto epigráfico amonita citando o deus Milcom',
      'Inscrição de Tell Siran (garrafa de bronze com nomes de três reis amonitas)',
      'Impressão de selo de "Milkomor, servo de Baalis" (Tell el-Umeiri) — confirma o rei citado em Jeremias 40:14',
    ],
    timeline: [
      { periodLabel: 'Período dos Juízes / Saul', title: 'Disputas em Gileade', description: 'Conflitos com Jefté e cerco a Jabes-Gileade.', sourceKind: 'Bíblico' },
      { periodLabel: 'c. 995 a.C.', title: 'Tomada de Rabá por Davi', description: 'Vitória israelita sobre Hanum e coroa de Milcom/rei.', sourceKind: 'Bíblico' },
      { periodLabel: 'c. 586–582 a.C.', title: 'Reinado de Baalis', description: 'Atestado em Jeremias 40:14 e em bula arqueológica de Tell el-Umeiri.', sourceKind: 'Arqueológico' },
    ],
    imageUrl: imgPovoAmonitas,
    imageCaption: 'Rabá-Amom murada e guerreiros amonitas sobre o vale do Jaboque. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Descreve os amonitas como descendentes de Ló, rivais constantes pela região de Gileade e adoradores de Milcom.',
      historicalRecords:
        'A inscrição da Cidadela de Amã, a garrafa de Tell Siran e a bula do rei Baalis confirmam a língua, a monarquia e nomes próprios bíblicos de Amom.',
      academicHypotheses:
        'Estudiosos analisam se Milcom e Moloque representavam a mesma divindade nacional ou títulos cultuais distintos na região.',
    },
  },
  {
    id: 'edomitas',
    name: 'Edomitas',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Monte Seir (Sul do Mar Morto até Acaba)',
    keyCapitalsOrCenters: ['Bozra (Buseirah)', 'Sela', 'Temã', 'Elate / Eziom-Geber'],
    centerLat: 30.55,
    centerLon: 35.55,
    territoryPolygon: [
      [30.95, 35.25],
      [30.92, 35.95],
      [29.55, 35.48],
      [29.58, 34.95],
    ],
    territoryColor: '#9E4B3B',
    existencePeriod: 'c. séc. XII – VI a.C. (depois deslocados para a Idumeia no sul de Judá)',
    historicalOrigin:
      'Povo semítico meridional identificado na Bíblia como descendência de Esaú (chamado Edom, "vermelho", Gn 25:30; 36:1).',
    geographicLocation:
      'Montanhas avermelhadas de Seir e vale do Arabá, ao sul do ribeiro de Zerede até o golfo de Acaba; após o séc. VI a.C., avançaram para o Neguebe e sul de Judá (Idumeia).',
    politicalOrganization:
      'Inicialmente chefes tribais ("príncipes/duques de Edom", Gn 36:15), evoluindo para uma monarquia eletiva ou dinástica antes da monarquia em Israel (Gn 36:31).',
    customs:
      'Habitações e fortalezas em escarpas rochosas de arenito, tradição sapiencial associada a Temã (Jr 49:7; Jó 2:11) e perícia metalúrgica.',
    religion:
      'Culto central ao deus nacional Qos (atestada em nomes teofóricos edomitas e no santuário de Horvat Qitmit, embora o AT raramente nomeie a divindade diretamente).',
    economy:
      'Mineração e fundição de cobre no vale do Arabá (Timna e Khirbet en-Nahas), comércio de especiarias e incenso da Arábia rumo a Gaza e controle do porto de Elate.',
    knownRulers: [
      'Bela, Jobabe, Husão e Hadade (reis antigos de Edom em Gn 36:31–39)',
      'Hadade, o edomita (opositor de Salomão, 1 Rs 11:14)',
      'Qaus-malaka e Qaus-gabri (anais assírios)',
    ],
    relationsWithIsrael:
      'Parentesco próximo ("teu irmão", Dt 23:7), mas hostilidade recorrente: recusa de passagem no Êxodo, guerras sob Davi e Amazias, e acusação profética em Obadias e Salmo 137:7 de colaboração edomita na queda de Jerusalém (586 a.C.).',
    biblicalEvents: [
      'Batalha do Vale do Sal sob Davi e Amazias (2 Sm 8:13; 2 Rs 14:7)',
      'Revolta de Edom contra Jeorão de Judá (2 Rs 8:20)',
      'Profecia de Obadias contra o orgulho das rochas de Edom',
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 36, verse: 8, note: 'Fixação de Esaú (Edom) no monte Seir' },
      { bookId: 'oba', bookName: 'Obadias', chapter: 1, verse: 10, note: 'Censura pela conduta contra Judá em 586 a.C.' },
      { bookId: 'mal', bookName: 'Malaquias', chapter: 1, verse: 4, note: 'Oráculo sobre o território de Edom' },
    ],
    archaeologicalSources: [
      'Fundições de cobre em Khirbet en-Nahas (Faynan, Jordânia) datadas dos séculos X–IX a.C.',
      'Escavações de Bozra (Buseirah) e selos com o nome do deus Qos',
      'Óstraco de Arad nº 24 e nº 40 — alertam para pressão edomita na fronteira sul de Judá no séc. VI a.C.',
    ],
    timeline: [
      { periodLabel: 'Séc. X–IX a.C.', title: 'Mineração no Arabá e disputas com Judá', description: 'Intensa produção de cobre e controle alternado da rota até Eziom-Geber.', sourceKind: 'Arqueológico' },
      { periodLabel: '586 a.C.', title: 'Avanço edomita ao sul de Judá', description: 'Após a queda de Jerusalém, grupos edomitas ocupam áreas até Hebrom (futura Idumeia).', sourceKind: 'Histórico' },
      { periodLabel: 'Séc. IV–I a.C.', title: 'Idumeus e dinastia herodiana', description: 'Convertidos ao judaísmo sob João Hircano; Herodes, o Grande, era de ascendência idumeia.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoEdomitas,
    imageCaption: 'Caravana edomita de cobre no desfiladeiro vermelho de Seir. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Vincula Edom a Esaú, registra a recusa de passagem a Moisés, as guerras com Davi e Judá e denuncia a hostilidade edomita em 586 a.C.',
      historicalRecords:
        'Fontes egípcias (lista de shasu de Seir), anais assírios, óstracos de Arad e as minas de Khirbet en-Nahas documentam a atividade edomita.',
      academicHypotheses:
        'Arqueólogos debatem o momento exato da consolidação de um Estado centralizado edomita (entre o séc. X e o séc. VIII a.C.).',
    },
  },
  {
    id: 'midianitas',
    name: 'Midianitas',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Noroeste da Arábia e Sinai',
    keyCapitalsOrCenters: ['Região de Midiã (leste do Golfo de Acaba)', 'Qurayyah'],
    centerLat: 28.6,
    centerLon: 35.4,
    territoryPolygon: [
      [29.6, 34.8],
      [29.5, 36.6],
      [27.2, 36.8],
      [27.3, 34.9],
    ],
    territoryColor: '#C28A38',
    existencePeriod: 'Idade do Bronze Tardio – início da Idade do Ferro (c. séc. XIII – XI a.C.)',
    historicalOrigin:
      'Povo seminômade e comerciante; Gênesis 25:2 os apresenta como descendentes de Midiã, filho de Abraão com Quetura.',
    geographicLocation:
      'Noroeste da Península Arábica (ao leste do Golfo de Acaba), estendendo suas rotas pelo Sinai, Neguebe e planícies de Moabe.',
    politicalOrganization:
      'Confederação de cinco clãs/reinos liderados por chefes ou "cinco reis de Midiã" (Evi, Requém, Zur, Hur e Reba, Nm 31:8), sem império centralizado permanente.',
    customs:
      'Vida seminômade em tendas (Hc 3:7), uso pioneiro do dromedário em caravanas comerciais e saques sazonais (Jz 6:5) e ornamentos em ouro.',
    religion:
      'Na tradição bíblica, Jetro/Reuel atua como "sacerdote de Midiã" que reconhece a supremacia de YHWH (Êx 18:11), enquanto grupos midianitas em Moabe estiveram ligados ao culto de Baal-Peor (Nm 25).',
    economy:
      'Comércio caravanário de especiarias, ouro e incenso entre a Arábia, o Egito e Canaã (Gn 37:28; Is 60:6), além de criação de camelos e caprinos.',
    knownRulers: [
      'Jetro (Reuel), sacerdote de Midiã (Êx 2:18; 3:1)',
      'Evi, Requém, Zur, Hur e Reba (Nm 31:8)',
      'Zeba e Salmuna; Orebe e Zeebe (Jz 7–8)',
    ],
    relationsWithIsrael:
      'Relações duplas e contrastantes: abrigo a Moisés em Midiã, casamento com Zípora e conselho administrativo de Jetro (Êx 18); em contrapartida, conflitos agudos em Sitim (Nm 25/31) e incursões agrícolas devastadoras derrotadas por Gideão (Jz 6–8).',
    biblicalEvents: [
      'Mercadores midianitas/ismaelitas conduzem José ao Egito (Gn 37:28)',
      'Exílio de Moisés em Midiã e encontro com Jetro (Êx 2–3; 18)',
      'Derrota dos midianitas pelos 300 homens de Gideão (Jz 7)',
    ],
    biblicalReferences: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 18, verse: 10, note: 'Louvor e conselho judicial de Jetro a Moisés' },
      { bookId: 'jdg', bookName: 'Juízes', chapter: 7, verse: 20, note: 'Vitória de Gideão contra o arraial midianita' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 60, verse: 6, note: 'Caravanas de camelos de Midiã e Efá' },
    ],
    archaeologicalSources: [
      'Cerâmica pintada de Qurayyah ("cerâmica midianita") encontrada no noroeste da Arábia, Timna e sul do Neguebe (séc. XIII–XII a.C.)',
      'Sítio de mineração de Timna — evidencia presença de trabalhadores ligados à cultura material de Qurayyah',
    ],
    timeline: [
      { periodLabel: 'Séc. XIII–XII a.C.', title: 'Cerâmica de Qurayyah em Timna', description: 'Evidência material da rede comercial no noroeste árabe e Arabá.', sourceKind: 'Arqueológico' },
      { periodLabel: 'Êxodo / Deserto', title: 'Aliança familiar com Jetro e conflito em Peor', description: 'Moisés casa-se com Zípora; mais tarde ocorre guerra contra cinco reis midianitas.', sourceKind: 'Bíblico' },
      { periodLabel: 'Período dos Juízes', title: 'Invasões no vale de Jezreel', description: 'Uso massivo de camelos contido por Gideão.', sourceKind: 'Bíblico' },
    ],
    imageUrl: imgPovoMidianitas,
    imageCaption: 'Acampamento midianita no deserto, Jetro e pastores junto ao poço. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Apresenta Midiã como parente distante via Quetura, ora como anfitriã acolhedora (Jetro), ora como ameaça nômade derrotada por Gideão.',
      historicalRecords:
        'A cerâmica de Qurayyah em Timna e no Neguebe atesta rotas comerciais ativas ligando o Hejaz setentrional ao sul de Canaã na transição Bronze–Ferro.',
      academicHypotheses:
        'A "hipótese quenita-midianita" (debatida na pesquisa crítica) sugere que o nome divino YHWH poderia já ser conhecido em circuitos do sul (Seir/Midiã) antes da consolidação em Canaã, leitura contestada por outros historiadores.',
    },
  },
  {
    id: 'fenicios',
    name: 'Fenícios (Tiro e Sidom)',
    macroRegion: 'levante_anatolia',
    regionLabel: 'Costa Norte do Levante (Líbano Atual)',
    keyCapitalsOrCenters: ['Tiro', 'Sidom', 'Biblos (Gebal)', 'Berite (Beirute)', 'Sarepta'],
    centerLat: 33.42,
    centerLon: 35.3,
    territoryPolygon: [
      [34.25, 35.55],
      [34.2, 35.95],
      [33.15, 35.42],
      [33.2, 35.08],
    ],
    territoryColor: '#48607A',
    existencePeriod: 'c. 1200–332 a.C. (cidades-Estado independentes e tributárias; legado até o séc. I d.C.)',
    historicalOrigin:
      'Ramo setentrional dos cananeus costeiros que não sofreu colapso urbano na crise de 1200 a.C., desenvolvendo talassocracia comercial no Mediterrâneo.',
    geographicLocation:
      'Estreita planície costeira comprimida entre o mar Mediterrâneo e a cordilheira do Líbano, com colônias até Cartago e Társis (Espanha).',
    politicalOrganization:
      'Cidades-Estado marítimas independentes (sobretudo Tiro e Sidom) governadas por reis hereditários e conselhos de mercadores ricos ("príncipes", Is 23:8).',
    customs:
      'Difusão do alfabeto consonantal fenício de 22 letras (base dos alfabetos hebraico, aramaico e grego), construção naval em cedro, entalhe em marfim e tingimento de tecidos.',
    religion:
      'Culto a Baal Melqart (padroeiro de Tiro), Astarte/Astarote e Eshmun; em momentos críticos, fontes clássicas e púnicas registram sacrifícios infantis (tofet).',
    economy:
      'Exportação de madeira de cedro e cipreste do Líbano, púrpura tíria extraída do molusco Murex, vidro, trabalhos em bronze e navegação transmediterrânea.',
    knownRulers: [
      'Hirão I de Tiro (contemporâneo de Davi e Salomão, 1 Rs 5)',
      'Etbaal de Sidom/Tiro (pai de Jezabel, 1 Rs 16:31)',
    ],
    relationsWithIsrael:
      'Parceria econômica e arquitetônica na construção do palácio de Davi e do Templo de Salomão (madeira, artesãos e expedições navais no Mar Vermelho); mais tarde, crise religiosa pela aliança matrimonial de Acabe com Jezabel, filha de Etbaal.',
    biblicalEvents: [
      'Envio de cedros e artífices por Hirão para o Templo de Salomão (1 Rs 5; 7:13)',
      'Introdução do culto a Baal em Samaria via Jezabel (1 Rs 16:31)',
      'Refúgio de Elias com a viúva de Sarepta, território de Sidom (1 Rs 17:9)',
      'Oráculos contra Tiro (Ez 26–28) e cura da filha da mulher siro-fenícia por Jesus (Mc 7:24–30)',
    ],
    biblicalReferences: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 5, verse: 1, note: 'Aliança comercial entre Hirão e Salomão' },
      { bookId: 'eze', bookName: 'Ezequiel', chapter: 27, verse: 3, note: 'Elegia descrevendo a rede comercial de Tiro' },
      { bookId: 'mar', bookName: 'Marcos', chapter: 7, verse: 26, note: 'Encontro com a mulher siro-fenícia' },
    ],
    archaeologicalSources: [
      'Sarcófago de Ahiram de Biblos (c. séc. X a.C.) — referência primária da escrita alfabética fenícia',
      'Anais de Tiglate-Pileser III e Esar-Hadom listando tributos de Tiro e Sidom',
      'Inscrições fenícias em Chipre, Sardenha e sítio portuário de Sarepta',
    ],
    timeline: [
      { periodLabel: 'c. 1000–940 a.C.', title: 'Auge de Hirão I de Tiro', description: 'Cooperação comercial e construtiva com Davi e Salomão.', sourceKind: 'Bíblico' },
      { periodLabel: 'Séc. IX a.C.', title: 'Expansão mediterrânea e aliança com Omri/Acabe', description: 'Fundação de Cartago (tradição 814 a.C.) e casamento de Acabe com Jezabel.', sourceKind: 'Histórico' },
      { periodLabel: '586–573 a.C. / 332 a.C.', title: 'Cercos de Nabucodonosor e Alexandre', description: 'Tiro continental e insular enfrenta cercos prolongados descritos em Ezequiel 26 e pela historiografia clássica.', sourceKind: 'Histórico' },
    ],
    imageUrl: imgPovoFenicios,
    imageCaption: 'Porto de Tiro, navios de cedro e artesãos da tintura púrpura. Imagem gerada para o Dalet Estudos.',
    epistemicDistinction: {
      biblicalData:
        'Destaca Tiro e Sidom tanto como parceiras materiais do Primeiro Templo quanto como foco de idolatria (Jezabel) e orgulho mercantil censurado pelos profetas.',
      historicalRecords:
        'Epigrafia fenícia (Ahiram, Nora, Karatepe) e registros assírios e gregos confirmam a liderança marítima, a púrpura e a transmissão do alfabeto.',
      academicHypotheses:
        'Historiadores debatem a datação exata do início das colônias no extremo oeste (como Társis/Tartessos ou Huelva) entre os séculos X e VIII a.C.',
    },
  },
];
