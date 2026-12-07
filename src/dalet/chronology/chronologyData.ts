import type { ChronologyEventRecord } from './contracts';

/**
 * Marcos cronológicos bíblicos e históricos cobrindo da criação/história primitiva
 * às viagens missionárias de Paulo, com explicitação honesta de propostas divergentes.
 */
export const CHRONOLOGY_EVENTS: ChronologyEventRecord[] = [
  {
    id: 'cro-creation-primeval',
    code: 'CRO-01',
    eraId: 'criacao_patriarcal',
    eraLabel: 'Criação & História Primitiva',
    testament: 'AT',
    title: 'Criação e Genealogias Primitivas (Gênesis 1–5)',
    keyCharacters: ['Adão', 'Sete', 'Enoque'],
    estimatedDateDisplay: 'Sem datação histórica consensual',
    historicalIntervalDisplay: 'Pré-história literária / Cronologias genealógicas variadas',
    sortOrderYear: -4000,
    certaintyLevel: 'narrativa_pre_datacao',
    certaintyNote:
      'Datação não verificável por métodos arqueológicos; cálculos literais variam em milhares de anos conforme o texto-base utilizado.',
    summary:
      'Abertura teológica do Pentateuco apresentando a criação do cosmos e as genealogias antediluvianas de Gênesis 5.',
    hasDivergence: true,
    divergenceSummary:
      'Diferenças numéricas significativas nos manuscritos antigos (Texto Massorético hebraico vs. Septuaginta grega vs. Pentateuco Samaritano) geram diferenças de mais de 1.400 anos nas somas genealógicas, além de debates sobre eventual uso não exaustivo de "gerou" (lacunas genealógicas).',
    proposals: [
      {
        systemName: 'Texto Massorético (cálculo literal clássico / Ussher)',
        dateEstimate: 'c. 4004 a.C.',
        basisNote: 'Soma direta das idades registradas no texto hebraico massorético.',
      },
      {
        systemName: 'Septuaginta Grega (LXX)',
        dateEstimate: 'c. 5500–5200 a.C.',
        basisNote: 'Idades mais longas antes da paternidade na tradução grega alexandrina.',
      },
      {
        systemName: 'Leitura literária / histórico-crítica',
        dateEstimate: 'Não datável numericamente',
        basisNote: 'Genealogias vistas como listas simétricas de dez gerações sem finalidade de cronologia absoluta.',
      },
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 1, verse: 1, note: 'Relato inaugural da criação' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 5, verse: 1, note: 'Livro das gerações de Adão' },
    ],
  },
  {
    id: 'cro-flood',
    code: 'CRO-02',
    eraId: 'diluvio',
    eraLabel: 'Dilúvio',
    testament: 'AT',
    title: 'Dilúvio e Aliança com Noé (Gênesis 6–9)',
    keyCharacters: ['Noé'],
    estimatedDateDisplay: 'Intervalo discutido conforme tradição textual',
    historicalIntervalDisplay: 'Entre c. 2348 a.C. (TM) e c. 3200+ a.C. (LXX) ou pré-história',
    sortOrderYear: -3000,
    certaintyLevel: 'narrativa_pre_datacao',
    certaintyNote:
      'Nenhuma data absoluta possui consenso arqueológico; há divergência entre interpretações literais, locais (Mesopotâmia) e teológico-literárias.',
    summary:
      'Narrativa do dilúvio, preservação na arca e pacto noáico com toda a criação.',
    hasDivergence: true,
    divergenceSummary:
      'Além da disparidade de séculos entre Massorético, Samaritano e LXX na datação de Noé, estudiosos debatem paralelos mesopotâmicos (Atrahasis, Gilgamesh XI) e o alcance regional versus universal do relato.',
    proposals: [
      {
        systemName: 'Cálculo Massorético tradicional',
        dateEstimate: 'c. 2348 a.C.',
        basisNote: '1.656 anos após a criação na cronologia de Ussher.',
      },
      {
        systemName: 'Septuaginta (LXX)',
        dateEstimate: 'c. 3298–3000 a.C.',
        basisNote: '2.242 ou 2.262 anos após a criação segundo códices gregos.',
      },
      {
        systemName: 'Interpretação regional mesopotâmica / literária',
        dateEstimate: 'Início do Bronze Antigo ou anterior',
        basisNote: 'Associa a memória de grandes enchentes aluviais na Mesopotâmia ao relato bíblico.',
      },
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 6, verse: 17, note: 'Anúncio do dilúvio' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 9, verse: 9, note: 'Aliança estabelecida com Noé' },
    ],
  },
  {
    id: 'cro-patriarchs',
    code: 'CRO-03',
    eraId: 'patriarcas',
    eraLabel: 'Patriarcas',
    testament: 'AT',
    title: 'Ciclo Patriarcal: Abraão, Isaque, Jacó e José',
    keyCharacters: ['Abraão', 'Sara', 'Isaque', 'Jacó', 'José'],
    estimatedDateDisplay: 'c. 2000–1700 a.C. (estimativa variável)',
    historicalIntervalDisplay: 'Idade do Bronze Médio (c. 2100–1550 a.C.)',
    sortOrderYear: -1900,
    certaintyLevel: 'intervalo_debatido',
    certaintyNote:
      'A ausência de menções nominais aos patriarcas em fontes extrabíblicas mantém a cronologia dependente de cálculos internos e contexto cultural.',
    summary:
      'Migração de Abraão de Ur/Harã para Canaã, promessas da aliança e descida da família de Jacó ao Egito sob José.',
    hasDivergence: true,
    divergenceSummary:
      'Divergências quanto à duração da estada no Egito (430 anos apenas no Egito em Êx 12:40 TM vs. 430 anos somando Canaã e Egito em Êx 12:40 LXX/Gl 3:17) deslocam Abraão em cerca de dois séculos.',
    proposals: [
      {
        systemName: 'Cronologia Patriarcal Alta (Êxodo c. 1446 a.C.)',
        dateEstimate: 'Abraão c. 2166–1991 a.C.',
        basisNote: 'Considera 430 anos completos no Egito mais 215 anos dos patriarcas em Canaã.',
      },
      {
        systemName: 'Cronologia LXX / Paulo (Gl 3:17)',
        dateEstimate: 'Abraão c. 1900–1750 a.C.',
        basisNote: 'Soma 215 anos em Canaã + 215 anos no Egito = 430 anos totais.',
      },
      {
        systemName: 'Bronze Médio (Kitchen / Millard)',
        dateEstimate: 'c. 2000–1600 a.C.',
        basisNote: 'Correlaciona costumes jurídicos, nomes amoritas e contexto do Egito Médio/Hicsos.',
      },
    ],
    biblicalReferences: [
      { bookId: 'gen', bookName: 'Gênesis', chapter: 12, verse: 1, note: 'Chamado de Abrão em Harã' },
      { bookId: 'gen', bookName: 'Gênesis', chapter: 45, verse: 5, note: 'José no Egito e preservação da família' },
    ],
  },
  {
    id: 'cro-exodus',
    code: 'CRO-04',
    eraId: 'exodo',
    eraLabel: 'Êxodo & Deserto',
    testament: 'AT',
    title: 'Êxodo do Egito e Aliança no Sinai',
    keyCharacters: ['Moisés', 'Arão', 'Josué'],
    estimatedDateDisplay: 'c. 1446 a.C. ou c. 1270–1250 a.C.',
    historicalIntervalDisplay: 'Bronze Tardio (séculos XV a XIII a.C.)',
    sortOrderYear: -1270,
    certaintyLevel: 'intervalo_debatido',
    certaintyNote:
      'Duas principais escolas cronológicas disputam o século do Êxodo com base em critérios literários vs. arqueológicos.',
    summary:
      'Saída de Israel do Egito sob Moisés, peregrinação no Sinai, entrega da Torá e entrada em Canaã.',
    hasDivergence: true,
    divergenceSummary:
      'Conflito clássico entre 1 Reis 6:1 ("480 anos" antes do 4º ano de Salomão ≈ 1446 a.C.) e os dados arqueológicos/toponímicos de Pi-Ramessés (Êx 1:11, reinado de Ramsés II no século XIII a.C.) e a Estela de Merneptah (c. 1208 a.C.).',
    proposals: [
      {
        systemName: 'Data Alta / Clássica (1 Reis 6:1 literal)',
        dateEstimate: 'c. 1446 a.C. (XVIII Dinastia)',
        basisNote: '966 a.C. (Salomão) + 480 anos = 1446 a.C., situando o Êxodo sob Amenhotep II ou Tutmés III.',
      },
      {
        systemName: 'Data Tardia / Raméssida (Consenso majoritário histórico-arqueológico)',
        dateEstimate: 'c. 1270–1250 a.C. (XIX Dinastia)',
        basisNote: 'Baseia-se em Pi-Ramessés (Êx 1:11), arqueologia de Canaã no final do Bronze e 12 gerações (480 = 12 × 40 simbólico).',
      },
    ],
    biblicalReferences: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 40, note: 'Tempo de peregrinação e saída do Egito' },
      { bookId: '1ki', bookName: '1 Reis', chapter: 6, verse: 1, note: 'Marco cronológico de 480 anos até o Templo' },
    ],
    externalSynchronism: 'Estela de Merneptah (c. 1208 a.C.) menciona Israel já em Canaã.',
  },
  {
    id: 'cro-judges',
    code: 'CRO-05',
    eraId: 'juizes',
    eraLabel: 'Período dos Juízes',
    testament: 'AT',
    title: 'Confederação Tribal e Período dos Juízes',
    keyCharacters: ['Josué', 'Débora', 'Gideão', 'Sansão', 'Samuel'],
    estimatedDateDisplay: 'c. 1200–1030 a.C.',
    historicalIntervalDisplay: 'Idade do Ferro I (c. 1200–1000 a.C.)',
    sortOrderYear: -1120,
    certaintyLevel: 'intervalo_debatido',
    certaintyNote:
      'Os números de anos em Juízes somam mais de 410 anos se tomados sequencialmente, indicando possível sobreposição regional entre juízes.',
    summary:
      'Estabelecimento gradual das tribos nas colinas centrais de Canaã, ciclos de crises regionais e atuação de líderes carismáticos até Samuel.',
    hasDivergence: true,
    divergenceSummary:
      'A soma aritmética simples dos períodos de opressão e paz em Juízes excede o intervalo disponível mesmo na data alta do Êxodo; a maioria dos comentaristas reconhece atuação simultânea de juízes em regiões distintas (norte, transjordânia, sudoeste filisteu).',
    proposals: [
      {
        systemName: 'Juízes Regionais Simultâneos (Data Tardia)',
        dateEstimate: 'c. 1200–1030 a.C.',
        basisNote: 'Sobreposição geográfica entre tribos do norte (Débora), centro (Gideão) e sul (Sansão).',
      },
      {
        systemName: 'Período Prolongado (Data Alta)',
        dateEstimate: 'c. 1380–1050 a.C.',
        basisNote: 'Compatibiliza o intervalo maior previsto pela leitura literal de 1 Reis 6:1 e Juízes 11:26.',
      },
    ],
    biblicalReferences: [
      { bookId: 'jdg', bookName: 'Juízes', chapter: 2, verse: 16, note: 'Ciclo histórico dos juízes' },
      { bookId: 'jdg', bookName: 'Juízes', chapter: 11, verse: 26, note: 'Referência de Jefté a "trezentos anos" na Transjordânia' },
    ],
    externalSynchronism: 'Surgimento de centenas de pequenos assentamentos agrícolas nas terras altas na Idade do Ferro I.',
  },
  {
    id: 'cro-united-monarchy',
    code: 'CRO-06',
    eraId: 'monarquia_unida',
    eraLabel: 'Monarquia de Israel',
    testament: 'AT',
    title: 'Monarquia Unida: Saul, Davi e Salomão',
    keyCharacters: ['Saul', 'Davi', 'Salomão'],
    estimatedDateDisplay: 'c. 1030–930 a.C.',
    historicalIntervalDisplay: 'Transição Ferro I–II (c. 1050–930 a.C.)',
    sortOrderYear: -980,
    certaintyLevel: 'consenso_aproximado',
    certaintyNote:
      'Os reinados de Davi (c. 1010–970) e Salomão (c. 970–930) são calculados retrospectivamente a partir da divisão do reino em c. 931/930 a.C.',
    summary:
      'Centralização política sob Saul, conquista de Jerusalém por Davi, consolidação da dinastia davídica e construção do Primeiro Templo por Salomão.',
    hasDivergence: true,
    divergenceSummary:
      'Os números "40 anos" atribuídos a Davi e Salomão (e 40 anos em Atos 13:21 para Saul, cujo texto hebraico de 1Sm 13:1 está textualmente corrompido) suscitam debates sobre arredondamento convencional; há também debate arqueológico ("baixa cronologia" vs. tradicional) sobre a escala monumental da época salomônica.',
    proposals: [
      {
        systemName: 'Cronologia Clássica de Thiele / Kitchen',
        dateEstimate: 'Davi c. 1010–970 · Salomão c. 970–931 a.C.',
        basisNote: 'Recuo de 40 + 40 anos antes do cisma de 931/930 a.C., ancorado na campanha de Sisaque em 925 a.C.',
      },
      {
        systemName: 'Estimativa para Saul (1Sm 13:1 texto fragmentado)',
        dateEstimate: 'c. 1030–1010 ou 1050–1010 a.C.',
        basisNote: 'O texto massorético diz literalmente "1 ano... e reinou 2 anos", sugerindo perda numérica na transmissão.',
      },
    ],
    biblicalReferences: [
      { bookId: '2sa', bookName: '2 Samuel', chapter: 5, verse: 4, note: 'Duração do reinado de Davi em Hebrom e Jerusalém' },
      { bookId: '1ki', bookName: '1 Reis', chapter: 11, verse: 42, note: 'Quarenta anos do reinado de Salomão' },
    ],
    externalSynchronism: 'Estela de Tel Dã (século IX a.C.) atesta a dinastia "Casa de Davi".',
  },
  {
    id: 'cro-divided-kingdom',
    code: 'CRO-07',
    eraId: 'divisao_reinos',
    eraLabel: 'Divisão dos Reinos',
    testament: 'AT',
    title: 'Reino do Norte (Israel) e Reino do Sul (Judá)',
    keyCharacters: ['Jeroboão I', 'Roboão', 'Acabe', 'Elias', 'Ezequias', 'Isaías', 'Josias'],
    estimatedDateDisplay: 'c. 930–722 a.C. (Israel) / 586 a.C. (Judá)',
    historicalIntervalDisplay: 'Idade do Ferro II · Sincronismo Assírio-Babilônico',
    sortOrderYear: -840,
    certaintyLevel: 'ancorada_epigrafia',
    certaintyNote:
      'A partir de 853 a.C. (Batalha de Carcar) e 841 a.C. (Tributo de Jeú), os anais assírios e eclipses datáveis ancoram a cronologia com margem de poucos anos.',
    summary:
      'Cisão após Salomão em dois reinos paralelos: Israel ao norte (capital final em Samaria, destruída pela Assíria em 722 a.C.) e Judá ao sul em Jerusalém.',
    hasDivergence: true,
    divergenceSummary:
      'Pequenas divergências de 1 a 3 anos entre sistemas (Edwin Thiele vs. Gershon Galil vs. William Albright) decorrem de métodos diferentes de contagem do ano de ascensão (pós-datação vs. antedatação), calendário de outono (Tishri) vs. primavera (Nisã) e co-regências não declaradas.',
    proposals: [
      {
        systemName: 'Edwin R. Thiele (The Mysterious Numbers of the Hebrew Kings)',
        dateEstimate: 'Cisma 931/930 a.C. · Queda de Samaria 722 a.C.',
        basisNote: 'Explica discrepâncias aparentes nos sincronismos de Reis por mudanças entre sistemas de ascensão e co-regências.',
      },
      {
        systemName: 'Gershon Galil / Kenneth Kitchen',
        dateEstimate: 'Cisma c. 931 a.C. · Samaria 722–720 a.C.',
        basisNote: 'Pequenos ajustes nas datas de Acaz, Ezequias e nos primeiros anos após o cisma.',
      },
    ],
    biblicalReferences: [
      { bookId: '1ki', bookName: '1 Reis', chapter: 12, verse: 16, note: 'Separação das tribos do norte sob Jeroboão' },
      { bookId: '2ki', bookName: '2 Reis', chapter: 17, verse: 6, note: 'Queda de Samaria diante da Assíria (722 a.C.)' },
    ],
    externalSynchronism: 'Obelisco Negro de Salmaneser III (841 a.C.), Estela de Mesha, Prisma de Senaqueribe (701 a.C.).',
  },
  {
    id: 'cro-babylonian-exile',
    code: 'CRO-08',
    eraId: 'exilio_babilonico',
    eraLabel: 'Exílio Babilônico',
    testament: 'AT',
    title: 'Deportações e Queda de Jerusalém (Exílio Babilônico)',
    keyCharacters: ['Nabucodonosor', 'Joaquim', 'Zedequias', 'Jeremias', 'Ezequiel', 'Daniel'],
    estimatedDateDisplay: '605, 597 e 586 a.C.',
    historicalIntervalDisplay: '605–539 a.C. (Império Neobabilônico)',
    sortOrderYear: -586,
    certaintyLevel: 'ancorada_epigrafia',
    certaintyNote:
      'Ancorada pelas Crônicas Babilônicas (BM 21946) e Tabuinhas de Ração de Joaquim (592 a.C.).',
    summary:
      'Três campanhas principais de Nabucodonosor II contra Judá culminando na destruição de Jerusalém e do Templo e na deportação para a Babilônia.',
    hasDivergence: true,
    divergenceSummary:
      'Discussão menor sobre 587 vs. 586 a.C. para a destruição final de Jerusalém (conforme o calendário judaico de outono/primavera usado ao contar o 18º/19º ano de Nabucodonosor em 2Rs 25:8 vs. Jr 52:29) e sobre como calcular os "70 anos" de Jeremias (605–536 vs. 586–516 a.C.).',
    proposals: [
      {
        systemName: 'Data de 586 a.C. (consenso amplo / Thiele)',
        dateEstimate: 'Verão de 586 a.C.',
        basisNote: '19º ano de Nabucodonosor em contagem não-ascensional ou de calendário judaico.',
      },
      {
        systemName: 'Data de 587 a.C. (Parker-Dubberstein / Crônica Babilônica)',
        dateEstimate: 'Julho–Agosto de 587 a.C.',
        basisNote: 'Equivale exatamente ao 18º ano de reinado babilônico segundo Jeremias 52:29.',
      },
    ],
    biblicalReferences: [
      { bookId: '2ki', bookName: '2 Reis', chapter: 25, verse: 8, note: 'Incêndio do Templo e muralhas de Jerusalém' },
      { bookId: 'jer', bookName: 'Jeremias', chapter: 25, verse: 11, note: 'Profecia dos setenta anos de domínio babilônico' },
    ],
    externalSynchronism: 'Crônica Babilônica da tomada de Jerusalém em 16 de março de 597 a.C.',
  },
  {
    id: 'cro-return-exile',
    code: 'CRO-09',
    eraId: 'retorno_exilio',
    eraLabel: 'Retorno do Exílio',
    testament: 'AT',
    title: 'Édito de Ciro, Segundo Templo, Esdras e Neemias',
    keyCharacters: ['Ciro', 'Zorobabel', 'Ageu', 'Zacarias', 'Esdras', 'Neemias'],
    estimatedDateDisplay: '539–430 a.C.',
    historicalIntervalDisplay: 'Período Persa Aquemênida (539–332 a.C.)',
    sortOrderYear: -516,
    certaintyLevel: 'consenso_aproximado',
    certaintyNote:
      'A queda da Babilônia (539 a.C.) e a conclusão do Segundo Templo (516 a.C.) são firmes; a data da missão de Esdras em relação a Neemias é debatida.',
    summary:
      'Repatriamento dos exilados sob Ciro, reconstrução do Templo em Jerusalém sob Dario I e reformas cívicas e religiosas de Esdras e Neemias.',
    hasDivergence: true,
    divergenceSummary:
      'A ordem cronológica entre Esdras e Neemias divide os estudiosos: "Artaxerxes" em Esdras 7:1 refere-se a Artaxerxes I (Esdras em 458 a.C., antes de Neemias em 445 a.C.) ou a Artaxerxes II (Esdras em 398 a.C., depois de Neemias)?',
    proposals: [
      {
        systemName: 'Ordem Canônica (Artaxerxes I para ambos)',
        dateEstimate: 'Esdras 458 a.C. · Neemias 445–433 a.C.',
        basisNote: 'Segue a sequência literária de Esdras-Neemias sob o mesmo monarca persa (Artaxerxes I, 465–424 a.C.).',
      },
      {
        systemName: 'Esdras posterior a Neemias (Albright / Bright)',
        dateEstimate: 'Neemias 445 a.C. · Esdras 398 a.C.',
        basisNote: 'Atribui Esdras 7 ao 7º ano de Artaxerxes II com base nos Papiros de Elefantina e na sucessão sacerdotal.',
      },
    ],
    biblicalReferences: [
      { bookId: 'ezr', bookName: 'Esdras', chapter: 1, verse: 1, note: 'Decreto no primeiro ano de Ciro' },
      { bookId: 'ezr', bookName: 'Esdras', chapter: 6, verse: 15, note: 'Conclusão do Segundo Templo no 6º ano de Dario (516/515 a.C.)' },
      { bookId: 'neh', bookName: 'Neemias', chapter: 2, verse: 1, note: 'Vigésimo ano de Artaxerxes (445 a.C.)' },
    ],
    externalSynchronism: 'Cilindro de Ciro (539 a.C.) e Papiros Aramaicos de Elefantina (407 a.C.).',
  },
  {
    id: 'cro-intertestamental',
    code: 'CRO-10',
    eraId: 'intertestamentario',
    eraLabel: 'Período Intertestamentário',
    testament: 'INTER',
    title: 'Domínio Helenístico, Revolta Macabeia e Dinastia Asmoneia',
    keyCharacters: ['Alexandre, o Grande', 'Antíoco IV', 'Judas Macabeu', 'Herodes, o Grande'],
    estimatedDateDisplay: '332 a.C.–4 a.C.',
    historicalIntervalDisplay: '332 a.C. (Alexandre) até 63 a.C. (Pompeu) e 4 a.C. (Herodes)',
    sortOrderYear: -164,
    certaintyLevel: 'ancorada_epigrafia',
    certaintyNote:
      'Intervalo documentado amplamente por fontes helenísticas, 1–2 Macabeus, Flávio Josefo e arqueologia numismática.',
    summary:
      'Transição da Judeia sob Alexandre, Ptolomeus e Selêucidas; profanação do Templo (167 a.C.), rededicação macabeia (164 a.C.), reino asmoneu, conquista romana de Pompeu (63 a.C.) e reinado de Herodes, o Grande (37–4 a.C.).',
    hasDivergence: false,
    divergenceSummary:
      'Datas políticas principais possuem alta precisão historiográfica; pequenos ajustes limitam-se ao mês exato da morte de Herodes (4 a.C. vs. raramente 1 a.C.).',
    proposals: [
      {
        systemName: 'Cronologia Helenístico-Romana Padrão',
        dateEstimate: 'Rededicação do Templo 164 a.C. · Pompeu 63 a.C. · Morte de Herodes 4 a.C.',
        basisNote: 'Baseada em Josefo, eclipses lunares, moedas datadas e calendário selêucida.',
      },
    ],
    biblicalReferences: [
      { bookId: 'dan', bookName: 'Daniel', chapter: 11, verse: 31, note: 'Contexto literário interpretado em relação à profanação de 167 a.C.' },
      { bookId: 'jhn', bookName: 'João', chapter: 10, verse: 22, note: 'Festa da Dedicação (Hanukkah), comemorativa de 164 a.C.' },
    ],
    externalSynchronism: 'Manuscritos do Mar Morto (Qumran) produzidos sobretudo entre o século II a.C. e I d.C.',
  },
  {
    id: 'cro-birth-jesus',
    code: 'CRO-11',
    eraId: 'nascimento_jesus',
    eraLabel: 'Nascimento de Jesus',
    testament: 'NT',
    title: 'Nascimento de Jesus em Belém',
    keyCharacters: ['Jesus', 'Maria', 'José', 'Herodes, o Grande'],
    estimatedDateDisplay: 'c. 6–4 a.C.',
    historicalIntervalDisplay: 'Final do reinado de Herodes, o Grande (antes de 4 a.C.)',
    sortOrderYear: -5,
    certaintyLevel: 'consenso_aproximado',
    certaintyNote:
      'O erro histórico do cálculo medieval de Dionísio, o Exíguo (século VI) colocou o ano 1 d.C. após a morte de Herodes em 4 a.C.',
    summary:
      'Nascimento de Jesus na Judeia nos últimos anos de Herodes, o Grande, conforme Mateus 2 e Lucas 1–2.',
    hasDivergence: true,
    divergenceSummary:
      'Harmonização entre Mateus 2 (morte de Herodes em 4 a.C.) e Lucas 2:2 (censo de Quirino, historicamente atestado em 6 d.C., levando pesquisadores a propor um censo anterior ou leitura de prôtos como "antes de" Quirino).',
    proposals: [
      {
        systemName: 'Consenso Histórico-Crítico (antes da morte de Herodes)',
        dateEstimate: 'c. 6–4 a.C.',
        basisNote: 'Tanto Mateus 2 quanto Lucas 1:5 situam a concepção/nascimento ainda nos dias de Herodes, falecido na primavera de 4 a.C.',
      },
      {
        systemName: 'Proposta minoritária (morte de Herodes em 1 a.C.)',
        dateEstimate: 'c. 3–2 a.C.',
        basisNote: 'Defendida por minoria de autores (Finegan, Steinmann), mas rejeitada pela maioria dos historiadores de Josefo.',
      },
    ],
    biblicalReferences: [
      { bookId: 'mat', bookName: 'Mateus', chapter: 2, verse: 1, note: 'Nascimento nos dias do rei Herodes' },
      { bookId: 'luk', bookName: 'Lucas', chapter: 2, verse: 1, note: 'Decreto de recenseamento sob Augusto e Quirino' },
    ],
    externalSynchronism: 'Morte de Herodes em Jericó após eclipse lunar em março de 4 a.C. (Josefo, Antiguidades 17).',
  },
  {
    id: 'cro-jesus-ministry',
    code: 'CRO-12',
    eraId: 'ministerio_jesus',
    eraLabel: 'Ministério de Jesus',
    testament: 'NT',
    title: 'Ministério Público, Crucificação e Ressurreição de Jesus',
    keyCharacters: ['Jesus', 'João Batista', 'Pedro', 'Pôncio Pilatos'],
    estimatedDateDisplay: 'c. 27/28–30 ou 33 d.C.',
    historicalIntervalDisplay: 'Prefeitura de Pôncio Pilatos (26–36 d.C.) · 15º ano de Tibério (Lc 3:1)',
    sortOrderYear: 30,
    certaintyLevel: 'consenso_aproximado',
    certaintyNote:
      'O intervalo geral (27–33 d.C.) é firmemente ancorado em Lucas 3:1 e na prefeitura de Pilatos; o ano exato da crucificação divide-se principalmente entre 30 e 33 d.C.',
    summary:
      'Pregação de João Batista no 15º ano de Tibério (c. 27–29 d.C.), ministério de Jesus na Galileia e Judeia e crucificação na Páscoa sob Pilatos.',
    hasDivergence: true,
    divergenceSummary:
      'Astronomia do calendário judaico lunar aponta 7 de abril de 30 d.C. ou 3 de abril de 33 d.C. como as principais datas possíveis em que 14/15 de Nisã caiu numa sexta-feira; também há diferença aparente entre Sinóticos e João quanto à data da Última Ceia (15 vs. 14 de Nisã).',
    proposals: [
      {
        systemName: 'Crucificação em 30 d.C. (consenso majoritário)',
        dateEstimate: 'Ministério c. 27/28–30 d.C. (7 de abril de 30 d.C.)',
        basisNote: 'Compatibiliza melhor o intervalo de ~14 anos até as viagens paulinas em Gálatas 1–2.',
      },
      {
        systemName: 'Crucificação em 33 d.C. (Humphreys / Waddington / Hoehner)',
        dateEstimate: 'Ministério c. 29/30–33 d.C. (3 de abril de 33 d.C.)',
        basisNote: 'Considera contagem romana não-co-regencial do 15º ano de Tibério (29 d.C.) mais três Páscoas em João.',
      },
    ],
    biblicalReferences: [
      { bookId: 'luk', bookName: 'Lucas', chapter: 3, verse: 1, note: 'Sincronismo político de Tibério, Pilatos, Herodes Antipas e Caifás' },
      { bookId: 'jhn', bookName: 'João', chapter: 19, verse: 14, note: 'Preparação da Páscoa diante de Pilatos' },
    ],
    externalSynchronism: 'Inscrição de Pilatos em Cesareia (26–36 d.C.) e registro de Tácito (Anais 15.44).',
  },
  {
    id: 'cro-early-church',
    code: 'CRO-13',
    eraId: 'igreja_primitiva',
    eraLabel: 'Igreja Primitiva',
    testament: 'NT',
    title: 'Pentecostes, Comunidade em Jerusalém e Conversão de Saulo',
    keyCharacters: ['Pedro', 'Estêvão', 'Tiago', 'Paulo'],
    estimatedDateDisplay: 'c. 30–46 d.C.',
    historicalIntervalDisplay: 'Pentecostes (c. 30/33 d.C.) até Concílio de Jerusalém (c. 48–49 d.C.)',
    sortOrderYear: 36,
    certaintyLevel: 'consenso_aproximado',
    certaintyNote:
      'Inclui marcos externos verificáveis, como a morte de Herodes Agripa I em Cesareia em 44 d.C. (Atos 12) e a fome sob Cláudio (Atos 11:28).',
    summary:
      'Formação da igreja apostólica em Jerusalém, martírio de Estêvão, missão em Samaria e Antioquia, conversão de Saulo de Tarso e morte de Agripa I.',
    hasDivergence: true,
    divergenceSummary:
      'Historiadores debatem a correlação exata entre as visitas de Paulo a Jerusalém em Atos (At 9; At 11–12; At 15) e o relato autobiográfico de Gálatas 1:18–2:10.',
    proposals: [
      {
        systemName: 'Modelo Clássico (Gl 2 = Concílio de Atos 15)',
        dateEstimate: 'Conversão c. 33–34 d.C. · Concílio c. 48–49 d.C.',
        basisNote: 'Identifica a visita "catorze anos depois" de Gálatas 2:1 com o Concílio Apostólico de Atos 15.',
      },
      {
        systemName: 'Modelo Sul-Galaciano (Gl 2 = Visita da Fome em Atos 11:30)',
        dateEstimate: 'Conversão c. 32 d.C. · Visita c. 46 d.C.',
        basisNote: 'Situa a Carta aos Gálatas antes do Concílio de Atos 15.',
      },
    ],
    biblicalReferences: [
      { bookId: 'act', bookName: 'Atos', chapter: 2, verse: 1, note: 'Pentecostes em Jerusalém' },
      { bookId: 'act', bookName: 'Atos', chapter: 12, verse: 23, note: 'Morte de Herodes Agripa I (44 d.C.)' },
      { bookId: 'gal', bookName: 'Gálatas', chapter: 1, verse: 18, note: 'Cronologia relativa de três e catorze anos' },
    ],
    externalSynchronism: 'Morte de Agripa I em 44 d.C. confirmada por Flávio Josefo (Antiguidades 19.8.2).',
  },
  {
    id: 'cro-paul-missions',
    code: 'CRO-14',
    eraId: 'viagens_paulo',
    eraLabel: 'Viagens Missionárias de Paulo',
    testament: 'NT',
    title: 'Viagens Missionárias, Prisão e Chegada de Paulo a Roma',
    keyCharacters: ['Paulo', 'Barnabé', 'Silas', 'Timóteo', 'Lucas'],
    estimatedDateDisplay: 'c. 46–62/67 d.C.',
    historicalIntervalDisplay: '1ª Viagem (c. 46–48) · 2ª Viagem (49–52) · 3ª Viagem (53–57) · Roma (60–62)',
    sortOrderYear: 52,
    certaintyLevel: 'ancorada_epigrafia',
    certaintyNote:
      'Âncora epigráfica sólida na Inscrição de Gálio em Delfos (51–52 d.C.) e no Édito de Cláudio (49 d.C., Orósio/Suetônio).',
    summary:
      'Expansão das comunidades cristãs pela Ásia Menor, Macedônia e Acaia, redação das epístolas paulinas, prisão em Cesareia (c. 57–59 d.C.) e transferência para Roma.',
    hasDivergence: true,
    divergenceSummary:
      'Há consenso sólido para a década de 50 d.C., mas divergência sobre o destino final após Atos 28:30: execução no fim dos dois anos de prisão domiciliar (c. 62 d.C.) ou libertação com possível viagem à Espanha e segundo encarceramento sob Nero (c. 64–67 d.C.).',
    proposals: [
      {
        systemName: 'Cronologia Paulina Ancorada em Delfos (Jewett / Murphy-O\'Connor)',
        dateEstimate: 'Corinto 50–52 d.C. · Éfeso 52–55 d.C. · Roma 60–62 d.C.',
        basisNote: 'Usa o proconsulado de Gálio (julho 51–52 d.C.) e a troca de Félix por Festo (c. 59 d.C.) como pontos fixos.',
      },
      {
        systemName: 'Hipótese da Libertação e Segundo Cativeiro',
        dateEstimate: '62–67 d.C.',
        basisNote: 'Baseia-se em Rm 15:24, 1 Clemente 5:7 e nas Epístolas Pastorais para propor atividade após 62 d.C.',
      },
    ],
    biblicalReferences: [
      { bookId: 'act', bookName: 'Atos', chapter: 18, verse: 12, note: 'Paulo diante de Gálio em Corinto (51–52 d.C.)' },
      { bookId: 'act', bookName: 'Atos', chapter: 28, verse: 30, note: 'Dois anos de Paulo em Roma (c. 60–62 d.C.)' },
    ],
    externalSynchronism: 'Inscrição de Gálio em Delfos (SIG³ 801D, 51–52 d.C.).',
  },
];
