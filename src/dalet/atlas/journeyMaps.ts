/**
 * Mapas de rotas bíblicas sobre mapa limpo ou imagem de satélite.
 *
 * Coordenadas (WGS84) das identificações modernas mais aceitas dos sítios
 * antigos, conferidas a partir de fontes abertas: OpenBible.info Bible
 * Geocoding Data (CC BY 4.0) e Pleiades Gazetteer (CC BY 3.0). São os
 * sítios arqueológicos/cidades modernas correspondentes — não o traçado
 * exato das estradas antigas: as linhas ligam as paradas na ordem do
 * relato bíblico, de forma esquemática.
 *
 * Três fundos alternáveis, gratuitos e sem chave, crédito do fundo
 * ativo exibido na tela: Mapa limpo do OpenFreeMap (dados
 * OpenStreetMap; OpenFreeMap © OpenMapTiles · Dados © OpenStreetMap),
 * Relevo sombreado da EOX com camada de nomes/divisas (dados ©
 * OpenStreetMap e outros, desenho © EOX) e Satélite Sentinel-2
 * cloudless 2016, EOX IT Services GmbH (contém dados modificados do
 * Copernicus Sentinel 2016), CC BY 4.0, também com nomes da EOX.
 */

export interface MapStop {
  name: string;
  lat: number;
  lon: number;
  /** Referência exibida, ex.: "At 16:12". */
  refLabel: string;
  bookId: string;
  chapter: number;
  verse: number;
  note: string;
  /** Como se chega a esta parada a partir da anterior (animação da rota). */
  trecho?: 'terra' | 'mar';
  /** Detalhe completo da parada, mostrado na ficha da animação. */
  detalhe?: string;
  /** Cidade principal: o nome aparece mesmo com o mapa afastado. */
  major?: boolean;
}

export interface JourneyMap {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  color: string;
  stops: MapStop[];
}

const ato = (
  name: string,
  lat: number,
  lon: number,
  chapter: number,
  verse: number,
  note: string,
  major = false,
): MapStop => ({
  name,
  lat,
  lon,
  refLabel: `At ${chapter}:${verse}`,
  bookId: 'ato',
  chapter,
  verse,
  note,
  major,
});

export const PAUL_JOURNEY_1: JourneyMap = {
  id: 'paulo-1',
  title: '1ª Viagem Missionária de Paulo',
  shortTitle: '1ª viagem',
  subtitle: 'Atos 13–14 · Chipre e Galácia do Sul, com Barnabé',
  color: '#EA7B1E',
  stops: [
    ato('Antioquia da Síria', 36.2021, 36.1606, 13, 1, 'Igreja que envia Paulo e Barnabé.', true),
    ato('Selêucia', 36.121, 35.927, 13, 4, 'Porto de Antioquia; embarcam para Chipre.'),
    ato('Salamina', 35.185, 33.902, 13, 5, 'Anunciam a palavra nas sinagogas de Chipre.', true),
    ato('Pafos', 34.757, 32.409, 13, 6, 'Encontro com o procônsul Sérgio Paulo; Elimas é cegado.'),
    ato('Perge', 36.961, 30.854, 13, 13, 'João Marcos volta a Jerusalém.'),
    ato('Antioquia da Pisídia', 38.297, 31.187, 13, 14, 'Sermão na sinagoga; os gentios recebem a palavra.', true),
    ato('Icônio', 37.874, 32.493, 14, 1, 'Multidão crê; tentativa de apedrejamento.'),
    ato('Listra', 37.591, 32.338, 14, 6, 'Cura do coxo; Paulo é apedrejado e dado como morto.'),
    ato('Derbe', 37.348, 33.361, 14, 20, 'Fazem muitos discípulos; daqui voltam pelo mesmo caminho.'),
    ato('Atália', 36.884, 30.705, 14, 25, 'Porto de onde navegam de volta a Antioquia.'),
    ato('Antioquia da Síria', 36.2021, 36.1606, 14, 26, 'Relatam à igreja tudo o que Deus fizera.', true),
  ],
};

export const PAUL_JOURNEY_2: JourneyMap = {
  id: 'paulo-2',
  title: '2ª Viagem Missionária de Paulo',
  shortTitle: '2ª viagem',
  subtitle: 'Atos 15:36–18:22 · Ásia Menor, Macedônia e Grécia, com Silas e Timóteo',
  color: '#D92B2B',
  stops: [
    ato('Antioquia da Síria', 36.2021, 36.1606, 15, 35, 'Partida com Silas, por terra, revisitando as igrejas.', true),
    ato('Derbe', 37.348, 33.361, 16, 1, 'Encontra Timóteo em Listra, na região de Derbe.'),
    ato('Listra', 37.591, 32.338, 16, 1, 'Timóteo é escolhido para acompanhar a viagem.'),
    ato('Icônio', 37.874, 32.493, 16, 2, 'Os irmãos dão bom testemunho de Timóteo.'),
    ato('Trôade', 39.754, 26.156, 16, 8, 'Visão do homem da Macedônia: “Passa à Macedônia e ajuda-nos”.', true),
    ato('Samotrácia', 40.49, 25.47, 16, 11, 'Escala da travessia do Mar Egeu.'),
    ato('Neápolis', 40.936, 24.407, 16, 11, 'Porto de Filipos, na Macedônia.'),
    ato('Filipos', 41.013, 24.286, 16, 12, 'Lídia crê; Paulo e Silas são presos e libertos no terremoto.', true),
    ato('Anfípolis', 40.82, 23.85, 17, 1, 'Passagem pela Via Egnácia.'),
    ato('Apolônia', 40.63, 23.44, 17, 1, 'Passagem pela Via Egnácia.'),
    ato('Tessalônica', 40.64, 22.944, 17, 1, 'Três sábados de ensino; tumulto e fuga noturna.', true),
    ato('Beréia', 40.524, 22.202, 17, 10, 'Os bereanos examinam as Escrituras todos os dias.'),
    ato('Atenas', 37.972, 23.726, 17, 15, 'Sermão no Areópago sobre o Deus desconhecido.', true),
    ato('Corinto', 37.906, 22.879, 18, 1, 'Um ano e meio de ensino; Áquila e Priscila.', true),
    ato('Cencreia', 37.884, 22.992, 18, 18, 'Porto de Corinto; Paulo raspa a cabeça por voto.'),
    ato('Éfeso', 37.941, 27.342, 18, 19, 'Breve passagem; promete voltar, se Deus quiser.', true),
    ato('Cesareia Marítima', 32.5, 34.892, 18, 22, 'Desembarca e sobe a saudar a igreja de Jerusalém.'),
    ato('Antioquia da Síria', 36.2021, 36.1606, 18, 22, 'Fim da viagem; permanece ali algum tempo.', true),
  ],
};

export const PAUL_JOURNEY_3: JourneyMap = {
  id: 'paulo-3',
  title: '3ª Viagem Missionária de Paulo',
  shortTitle: '3ª viagem',
  subtitle: 'Atos 18:23–21:17 · Éfeso, Macedônia, Grécia e a volta a Jerusalém',
  color: '#1E9E4A',
  stops: [
    ato('Antioquia da Síria', 36.2021, 36.1606, 18, 23, 'Partida, fortalecendo os discípulos da Galácia e da Frígia.', true),
    ato('Éfeso', 37.941, 27.342, 19, 1, 'Cerca de três anos de ensino; o tumulto dos ourives de Diana.', true),
    ato('Filipos', 41.013, 24.286, 20, 6, 'Na volta da Macedônia e da Grécia, celebra a Páscoa em Filipos.'),
    ato('Trôade', 39.754, 26.156, 20, 6, 'Êutico cai da janela durante a longa pregação.'),
    ato('Assôs', 39.491, 26.337, 20, 13, 'Paulo vai por terra; os companheiros, de navio.'),
    ato('Mitilene', 39.104, 26.557, 20, 14, 'Escala na ilha de Lesbos.'),
    ato('Quios', 38.37, 26.14, 20, 15, 'Navegação costeira pelo Egeu.'),
    ato('Samos', 37.754, 26.978, 20, 15, 'Escala em frente a Éfeso.'),
    ato('Mileto', 37.531, 27.277, 20, 15, 'Discurso de despedida aos presbíteros de Éfeso.', true),
    ato('Cós', 36.891, 27.287, 21, 1, 'Escala na volta para a Judeia.'),
    ato('Rodes', 36.443, 28.224, 21, 1, 'Escala na ilha de Rodes.'),
    ato('Pátara', 36.263, 29.315, 21, 1, 'Trocam para um navio rumo à Fenícia.'),
    ato('Tiro', 33.271, 35.196, 21, 3, 'Sete dias com os discípulos; aviso sobre a prisão.', true),
    ato('Ptolemaida', 32.927, 35.081, 21, 7, 'Um dia com os irmãos.'),
    ato('Cesareia Marítima', 32.5, 34.892, 21, 8, 'Casa de Filipe; o profeta Ágabo e o cinto de Paulo.'),
    ato('Jerusalém', 31.7767, 35.2345, 21, 17, 'Chegada; dias depois Paulo é preso no Templo.', true),
  ],
};

export const PAUL_JOURNEY_ROME: JourneyMap = {
  id: 'paulo-roma',
  title: 'Viagem de Paulo a Roma',
  shortTitle: 'Viagem a Roma',
  subtitle: 'Atos 27–28 · Prisioneiro, naufrágio em Malta e chegada a Roma',
  color: '#E3B505',
  stops: [
    ato('Cesareia Marítima', 32.5, 34.892, 27, 1, 'Entregue ao centurião Júlio para embarcar à Itália.', true),
    ato('Sidom', 33.563, 35.371, 27, 3, 'Permissão para visitar os amigos.'),
    ato('Mirra (Mira)', 36.259, 29.985, 27, 5, 'Troca para um navio de Alexandria rumo à Itália.', true),
    ato('Bons Portos (Creta)', 34.93, 24.8, 27, 8, 'Paulo avisa do perigo; decidem seguir mesmo assim.'),
    ato('Malta', 35.958, 14.401, 28, 1, 'Naufrágio; a víbora e a cura do pai de Públio.', true),
    ato('Siracusa', 37.075, 15.286, 28, 12, 'Três dias de escala na Sicília.'),
    ato('Régio', 38.111, 15.651, 28, 13, 'Escala no estreito de Messina.'),
    ato('Putéoli', 40.826, 14.122, 28, 13, 'Sete dias com os irmãos; daqui seguem por terra.'),
    ato('Fórum de Ápio', 41.548, 13.003, 28, 15, 'Irmãos de Roma vêm ao encontro de Paulo.'),
    ato('Três Vendas', 41.68, 12.87, 28, 15, 'Paulo dá graças a Deus e cobra ânimo.'),
    ato('Roma', 41.8902, 12.4922, 28, 16, 'Dois anos pregando o Reino em prisão domiciliar.', true),
  ],
};

/** Trechos por mar das viagens de Paulo (chegada à parada = navio). */
const TRECHOS_MAR_PAULO: Record<string, string[]> = {
  'paulo-1': ['Salamina', 'Perge', 'Antioquia da Síria'],
  'paulo-2': ['Samotrácia', 'Neápolis', 'Atenas', 'Éfeso', 'Cesareia Marítima'],
  'paulo-3': ['Filipos', 'Trôade', 'Mitilene', 'Quios', 'Samos', 'Mileto', 'Cós', 'Rodes', 'Pátara', 'Tiro', 'Ptolemaida'],
  'paulo-roma': ['Sidom', 'Mirra (Mira)', 'Bons Portos (Creta)', 'Malta', 'Siracusa', 'Régio', 'Putéoli'],
};

function marcarTrechos(journey: JourneyMap): JourneyMap {
  const mar = new Set(TRECHOS_MAR_PAULO[journey.id] ?? []);
  return {
    ...journey,
    stops: journey.stops.map((stop, index) => ({
      ...stop,
      trecho: index === 0 ? 'terra' : mar.has(stop.name) ? 'mar' : 'terra',
    })),
  };
}

export const PAUL_JOURNEYS: JourneyMap[] = [
  PAUL_JOURNEY_1,
  PAUL_JOURNEY_2,
  PAUL_JOURNEY_3,
  PAUL_JOURNEY_ROME,
].map(marcarTrechos);

export const EXODUS_MAP: JourneyMap = {
  id: 'exodo',
  title: 'Rota tradicional do Êxodo',
  shortTitle: 'Êxodo',
  subtitle: 'Êxodo a Josué · Do Egito ao Jordão, estação por estação (traçado tradicional)',
  color: '#7C3AED',
  stops: [
    { name: 'Delta do Nilo (Gósen)', lat: 30.8, lon: 31.83, refLabel: 'Êx 12:37', bookId: 'exo', chapter: 12, verse: 37, note: 'Saída de Ramessés, na noite da Páscoa.', detalhe: 'O povo sai às pressas depois da décima praga, com o cordeiro pascal comido de pé, cajado na mão e sandálias nos pés. A região de Gósen, no Delta, é onde Israel vivia; o ponto exato de Ramessés é debatido e declarado.', major: true },
    { name: 'Sucote', lat: 30.55, lon: 32.2, refLabel: 'Nm 33:5', bookId: 'num', chapter: 33, verse: 5, note: 'Primeira estação registrada da jornada.', detalhe: 'Números 33 guarda a lista das estações do deserto, nome por nome. Sucote é a primeira parada depois de Ramessés, ainda na borda do Egito cultivado.' },
    { name: 'Etã, à beira do deserto', lat: 30.35, lon: 32.35, refLabel: 'Êx 13:20', bookId: 'exo', chapter: 13, verse: 20, note: 'Coluna de nuvem e de fogo guia o povo.', detalhe: 'Deus não leva o povo pelo caminho curto da costa dos filisteus, mas pelo deserto junto ao mar. A coluna de nuvem de dia e de fogo de noite marca presença e direção.' },
    { name: 'Pi-Hairote, junto ao mar', lat: 30.05, lon: 32.55, refLabel: 'Êx 14:2', bookId: 'exo', chapter: 14, verse: 2, note: 'Acampamento antes da travessia; local debatido.', detalhe: 'Encurralado entre o mar e o exército egípcio, o povo ouve: “Aquietai-vos e vede o livramento do Senhor”. O local exato da travessia é debatido entre estudiosos e declarado como tal.' },
    { name: 'Mara', lat: 29.35, lon: 32.95, refLabel: 'Êx 15:23', bookId: 'exo', chapter: 15, verse: 23, note: 'Águas amargas tornadas doces; identificação tradicional.', detalhe: 'Três dias sem água e a primeira água é amarga. Moisés lança um lenho nas águas e elas se tornam doces; ali Deus se apresenta como o Senhor que cura.' },
    { name: 'Elim', lat: 29.05, lon: 33.05, refLabel: 'Êx 15:27', bookId: 'exo', chapter: 15, verse: 27, note: 'Doze fontes e setenta palmeiras.', detalhe: 'Oásis de descanso depois de Mara: doze fontes de água e setenta palmeiras, números que ecoam as doze tribos e os setenta anciãos.' },
    { name: 'Refidim', lat: 28.75, lon: 33.75, refLabel: 'Êx 17:1', bookId: 'exo', chapter: 17, verse: 1, note: 'Água da rocha e batalha contra Amaleque.', detalhe: 'Sem água, o povo murmura; Moisés fere a rocha em Horebe. Logo depois Amaleque ataca e Josué luta enquanto Moisés mantém as mãos erguidas, sustentadas por Arão e Hur.' },
    { name: 'Monte Sinai (Jebel Musa)', lat: 28.5392, lon: 33.975, refLabel: 'Êx 19:1', bookId: 'exo', chapter: 19, verse: 1, note: 'Entrega da Lei; identificação tradicional do monte.', detalhe: 'No terceiro mês, Israel acampa diante do monte: trovões, relâmpagos, trombeta e os Dez Mandamentos. A identificação com o Jebel Musa é tradicional e declarada; ali também acontecem o bezerro de ouro e a construção do tabernáculo.', major: true },
    { name: 'Cades-Barneia', lat: 30.648, lon: 34.421, refLabel: 'Nm 13:26', bookId: 'num', chapter: 13, verse: 26, note: 'Relato dos espias e a geração do deserto.', detalhe: 'Doze espias veem a terra; dez desanimam o povo e só Josué e Calebe confiam. A geração adulta morre no deserto e a caminhada vira quarenta anos.', major: true },
    { name: 'Monte Hor', lat: 30.32, lon: 35.41, refLabel: 'Nm 20:25', bookId: 'num', chapter: 20, verse: 25, note: 'Morte de Arão; identificação tradicional.', detalhe: 'Arão morre no monte Hor e Eleazar, seu filho, veste as roupas sacerdotais. A tradição situa o monte perto de Petra; a identificação é declarada como tradicional.' },
    { name: 'Planícies de Moabe', lat: 31.85, lon: 35.6, refLabel: 'Nm 22:1', bookId: 'num', chapter: 22, verse: 1, note: 'Balaão, segundo censo e discursos de Deuteronômio.', detalhe: 'Diante de Jericó, do outro lado do Jordão: Balaão é chamado para amaldiçoar e abençoa; Moisés repete a Lei em Deuteronômio e prepara a entrada.' },
    { name: 'Monte Nebo', lat: 31.7683, lon: 35.7253, refLabel: 'Dt 34:1', bookId: 'deu', chapter: 34, verse: 1, note: 'Moisés contempla a terra prometida.', detalhe: 'Do topo do Pisga, Moisés vê a terra de Gileade a Dã, abençoa as tribos e morre; o túmulo não é conhecido, segundo o próprio texto. Josué assume a liderança.', major: true },
    { name: 'Jericó', lat: 31.8711, lon: 35.4444, refLabel: 'Js 3:16', bookId: 'jos', chapter: 3, verse: 16, note: 'Travessia do Jordão e entrada em Canaã.', detalhe: 'A arca vai à frente, as águas do Jordão param e Israel atravessa em terra seca. Jericó, cidade murada do vale, é a primeira conquista segundo o relato; a arqueologia da data é debatida e declarada.', major: true },
  ],
};

export const JESUS_MAP: JourneyMap = {
  id: 'jesus',
  title: 'Caminhadas de Jesus',
  shortTitle: 'Jesus',
  subtitle: 'Evangelhos · Galileia, Samaria e Judeia',
  color: '#0E7490',
  stops: [
    { name: 'Belém', lat: 31.7054, lon: 35.2024, refLabel: 'Lc 2:4', bookId: 'luc', chapter: 2, verse: 4, note: 'Nascimento de Jesus.', major: true },
    { name: 'Nazaré', lat: 32.6996, lon: 35.3035, refLabel: 'Lc 2:39', bookId: 'luc', chapter: 2, verse: 39, note: 'Infância e início do ministério.', major: true },
    { name: 'Cafarnaum', lat: 32.8803, lon: 35.5753, refLabel: 'Mt 4:13', bookId: 'mat', chapter: 4, verse: 13, note: 'Base do ministério na Galileia.', major: true },
    { name: 'Cesareia de Filipe', lat: 33.2491, lon: 35.6524, refLabel: 'Mt 16:13', bookId: 'mat', chapter: 16, verse: 13, note: 'A confissão de Pedro.' },
    { name: 'Sicar (Siquém)', lat: 32.2139, lon: 35.2817, refLabel: 'Jo 4:5', bookId: 'joa', chapter: 4, verse: 5, note: 'Conversa com a mulher samaritana.' },
    { name: 'Jericó', lat: 31.8711, lon: 35.4444, refLabel: 'Lc 19:1', bookId: 'luc', chapter: 19, verse: 1, note: 'Zaqueu sobe na figueira.' },
    { name: 'Jerusalém', lat: 31.7767, lon: 35.2345, refLabel: 'Lc 19:28', bookId: 'luc', chapter: 19, verse: 28, note: 'Entrada, cruz e ressurreição.', major: true },
  ],
};

export const ABRAHAM_MAP: JourneyMap = {
  id: 'abraao',
  title: 'Jornada de Abraão',
  shortTitle: 'Abraão',
  subtitle: 'Gênesis 11–21 · De Ur a Canaã pelo Crescente Fértil',
  color: '#92400E',
  stops: [
    { name: 'Ur dos Caldeus', lat: 30.9625, lon: 46.1031, refLabel: 'Gn 11:31', bookId: 'gen', chapter: 11, verse: 31, note: 'Partida da família de Terá.', major: true },
    { name: 'Harã', lat: 36.8639, lon: 39.0311, refLabel: 'Gn 12:4', bookId: 'gen', chapter: 12, verse: 4, note: 'O chamado: “Sai da tua terra”.', major: true },
    { name: 'Siquém', lat: 32.2139, lon: 35.2817, refLabel: 'Gn 12:6', bookId: 'gen', chapter: 12, verse: 6, note: 'Primeiro altar em Canaã.' },
    { name: 'Hebrom', lat: 31.5326, lon: 35.0998, refLabel: 'Gn 13:18', bookId: 'gen', chapter: 13, verse: 18, note: 'Carvalhos de Manre; promessa do filho.', major: true },
    { name: 'Berseba', lat: 31.2457, lon: 34.8408, refLabel: 'Gn 21:31', bookId: 'gen', chapter: 21, verse: 31, note: 'Poço do juramento com Abimeleque.' },
  ],
};


/**
 * Rotas acrescentadas a pedido de Genildo (18 dez 2026): toda
 * caminhada do Antigo e do Novo Testamento com paradas nomeadas no
 * relato e lugar real identificável. Onde o texto não nomeia a
 * cidade (Egito de José e da fuga, ribeiro de Querite, rio Quebar,
 * rio Aava, campos de Moabe), a parada é a REGIÃO, declarada como
 * tal na nota — nunca ponto exato inventado. O traçado entre as
 * paradas é esquemático, como nas demais rotas.
 */
const parada = (
  name: string,
  lat: number,
  lon: number,
  refLabel: string,
  bookId: string,
  chapter: number,
  verse: number,
  note: string,
  major = false,
): MapStop => ({ name, lat, lon, refLabel, bookId, chapter, verse, note, major });

export const JACOB_MAP: JourneyMap = {
  id: 'jaco',
  title: 'Jacó: ida a Harã e volta a Canaã',
  shortTitle: 'Jacó',
  subtitle: 'Gênesis 28–35 · Berseba, Harã, Peniel e Hebrom',
  color: '#B45309',
  stops: [
    parada('Berseba', 31.2457, 34.8408, 'Gn 28:10', 'gen', 28, 10, 'Jacó sai de Berseba fugindo de Esaú, rumo a Harã.', true),
    parada('Betel', 31.926, 35.222, 'Gn 28:19', 'gen', 28, 19, 'Sonho da escada; Jacó chama o lugar Casa de Deus.'),
    parada('Harã', 36.8639, 39.0311, 'Gn 29:4', 'gen', 29, 4, 'Casa de Labão: Lia, Raquel, filhos e rebanhos.', true),
    parada('Gileade', 32.2, 35.8, 'Gn 31:21', 'gen', 31, 21, 'Fuga de Labão e aliança no monte de Gileade (região).'),
    parada('Maanaim', 32.42, 35.68, 'Gn 32:2', 'gen', 32, 2, 'Anjos de Deus encontram Jacó; local exato debatido.'),
    parada('Peniel', 32.18, 35.69, 'Gn 32:30', 'gen', 32, 30, 'Luta até o amanhecer; Jacó recebe o nome Israel. Local debatido.'),
    parada('Sucote', 32.2, 35.62, 'Gn 33:17', 'gen', 33, 17, 'Jacó faz casa e currais para o gado.'),
    parada('Siquém', 32.2139, 35.2817, 'Gn 33:18', 'gen', 33, 18, 'Compra o campo e levanta altar em Canaã.'),
    parada('Hebrom', 31.5326, 35.0998, 'Gn 35:27', 'gen', 35, 27, 'Volta a Isaque, em Manre, junto a Hebrom.', true),
  ],
};

export const JOSEPH_MAP: JourneyMap = {
  id: 'jose-egito',
  title: 'José levado ao Egito',
  shortTitle: 'José ao Egito',
  subtitle: 'Gênesis 37–47 · De Hebrom ao Egito e a família em Gósen',
  color: '#C2410C',
  stops: [
    parada('Hebrom', 31.5326, 35.0998, 'Gn 37:14', 'gen', 37, 14, 'Jacó envia José do vale de Hebrom para ver os irmãos.', true),
    parada('Siquém', 32.2139, 35.2817, 'Gn 37:14', 'gen', 37, 14, 'José procura os irmãos e um homem o orienta a Dotã.'),
    parada('Dotã', 32.4135, 35.2399, 'Gn 37:17', 'gen', 37, 17, 'Poço, venda aos ismaelitas e a túnica ensanguentada.'),
    parada('Egito (cidade não nomeada)', 30.5, 31.5, 'Gn 39:1', 'gen', 39, 1, 'José é vendido a Potifar no Egito; o texto não nomeia a cidade — ponto na região do Delta.'),
    parada('Gósen (região)', 30.9, 32.0, 'Gn 47:27', 'gen', 47, 27, 'A família de Jacó se estabelece em Gósen e prospera.'),
  ],
};

export const JOSHUA_MAP: JourneyMap = {
  id: 'conquista-josue',
  title: 'Campanhas de Josué',
  shortTitle: 'Josué',
  subtitle: 'Josué 2–24 · Jericó, Ai, Gibeão, Hazor e Siquém',
  color: '#15803D',
  stops: [
    parada('Sitim, planícies de Moabe', 31.85, 35.6, 'Js 2:1', 'jos', 2, 1, 'Josué envia dois espias a Jericó.', true),
    parada('Jericó', 31.8711, 35.4444, 'Js 6:20', 'jos', 6, 20, 'Travessia do Jordão e queda dos muros, segundo o relato.', true),
    parada('Ai', 31.917, 35.261, 'Js 8:19', 'jos', 8, 19, 'Emboscada depois do pecado de Acã; sítio exato debatido.'),
    parada('Gibeão', 31.8475, 35.1834, 'Js 9:17', 'jos', 9, 17, 'Aliança com os gibeonitas; batalha e sol parado no relato.'),
    parada('Hazor', 33.0183, 35.5692, 'Js 11:11', 'jos', 11, 11, 'Vitória sobre Jabim e os reis do norte.', true),
    parada('Siló', 32.0557, 35.2895, 'Js 18:1', 'jos', 18, 1, 'Tabernáculo armado e repartição das tribos restantes.'),
    parada('Siquém', 32.2139, 35.2817, 'Js 24:1', 'jos', 24, 1, 'Renovação da aliança: “Eu e a minha casa serviremos ao Senhor”.', true),
  ],
};

export const RUTH_MAP: JourneyMap = {
  id: 'rute',
  title: 'Rute: de Moabe a Belém',
  shortTitle: 'Rute',
  subtitle: 'Rute 1 · Noemi e Rute voltam a Belém',
  color: '#DB2777',
  stops: [
    parada('Belém', 31.7054, 35.2024, 'Rt 1:1', 'rut', 1, 1, 'Fome em Belém; Elimeleque leva a família a Moabe.', true),
    parada('Campos de Moabe (região)', 31.5, 35.8, 'Rt 1:2', 'rut', 1, 2, 'Mortes de Elimeleque, Malom e Quiliom; o texto não nomeia a cidade — região a leste do mar Morto.'),
    parada('Belém', 31.7054, 35.2024, 'Rt 1:19', 'rut', 1, 19, '“O teu povo é o meu povo, e o teu Deus é o meu Deus.”', true),
  ],
};

export const DAVID_MAP: JourneyMap = {
  id: 'davi-fuga',
  title: 'Davi fugindo de Saul',
  shortTitle: 'Davi',
  subtitle: '1 Samuel 16–2 Samuel 2 · De Belém a Hebrom',
  color: '#7C2D12',
  stops: [
    parada('Belém', 31.7054, 35.2024, '1Sm 16:13', '1sa', 16, 13, 'Samuel unge Davi no meio dos irmãos.', true),
    parada('Gibeá de Saul', 31.82, 35.23, '1Sm 18:6', '1sa', 18, 6, 'Davi na corte; ciúme e lanças de Saul.'),
    parada('Naiote, em Ramá', 31.88, 35.21, '1Sm 19:18', '1sa', 19, 18, 'Davi foge para Samuel; mensageiros profetizam.'),
    parada('Nobe', 31.79, 35.24, '1Sm 21:1', '1sa', 21, 1, 'Pães da proposição e a espada de Golias.'),
    parada('Gate', 31.7, 34.85, '1Sm 21:10', '1sa', 21, 10, 'Davi se finge de louco diante de Aquis; sítio debatido.'),
    parada('Caverna de Adulão', 31.65, 35.0, '1Sm 22:1', '1sa', 22, 1, 'Homens em aperto se juntam a Davi.'),
    parada('Mispa de Moabe (região)', 31.5, 35.8, '1Sm 22:3', '1sa', 22, 3, 'Pais de Davi sob proteção do rei de Moabe; cidade não nomeada.'),
    parada('Queila', 31.62, 34.98, '1Sm 23:5', '1sa', 23, 5, 'Davi livra Queila dos filisteus e escapa de Saul.'),
    parada('Deserto de Zife', 31.45, 35.12, '1Sm 23:14', '1sa', 23, 14, 'Jônatas fortalece Davi; zifeus denunciam o esconderijo.'),
    parada('En-Gedi', 31.45, 35.39, '1Sm 24:1', '1sa', 24, 1, 'Davi poupa Saul na caverna e corta a ponta do manto.'),
    parada('Hebrom', 31.5326, 35.0998, '2Sm 2:4', '2sa', 2, 4, 'Depois da morte de Saul, Judá unge Davi rei em Hebrom.', true),
  ],
};

export const ELIJAH_MAP: JourneyMap = {
  id: 'elias',
  title: 'Elias: Querite, Carmelo e Horebe',
  shortTitle: 'Elias',
  subtitle: '1 Reis 17–19 · Corvos, viúva, fogo do céu e 40 dias ao Horebe',
  color: '#0369A1',
  stops: [
    parada('Ribeiro de Querite (região)', 32.25, 35.65, '1Rs 17:3', '1re', 17, 3, 'A leste do Jordão, corvos trazem pão e carne; o ribeiro exato não é identificado.'),
    parada('Sarepta de Sidom', 33.45, 35.29, '1Rs 17:9', '1re', 17, 9, 'Viúva, farinha e azeite que não acabam; filho ressuscitado.'),
    parada('Monte Carmelo', 32.6725, 35.0233, '1Rs 18:19', '1re', 18, 19, 'Confronto com os profetas de Baal e fogo do céu.', true),
    parada('Jezreel', 32.5579, 35.328, '1Rs 18:46', '1re', 18, 46, 'Elias corre diante do carro de Acabe; ameaça de Jezabel.'),
    parada('Berseba', 31.2457, 34.8408, '1Rs 19:3', '1re', 19, 3, 'Elias deixa o moço e entra no deserto pedindo a morte.'),
    parada('Deserto ao sul de Berseba (região)', 30.8, 34.8, '1Rs 19:8', '1re', 19, 8, 'Comida do anjo e 40 dias e 40 noites até o Horebe; paradas não nomeadas.'),
    parada('Monte Horebe (Sinai)', 28.5392, 33.975, '1Rs 19:8', '1re', 19, 8, 'Vento, terremoto, fogo e a voz mansa e delicada; identificação tradicional do monte.', true),
  ],
};

export const JONAH_MAP: JourneyMap = {
  id: 'jonas',
  title: 'Jonas: Jope e Nínive',
  shortTitle: 'Jonas',
  subtitle: 'Jonas 1–4 · Fuga, grande peixe e arrependimento de Nínive',
  color: '#0F766E',
  stops: [
    parada('Gate-Hefer', 32.72, 35.33, '2Rs 14:25', '2re', 14, 25, 'Terra de Jonas, filho de Amitai, segundo 2 Reis.'),
    parada('Jope', 32.0545, 34.753, 'Jn 1:3', 'jon', 1, 3, 'Jonas embarca para Társis, fugindo da presença do Senhor; Társis não é localizada com certeza e não entra como ponto.', true),
    parada('Nínive', 36.3594, 43.1528, 'Jn 3:3', 'jon', 3, 3, 'Depois do grande peixe, Jonas prega e a cidade se arrepende. O desembarque não é localizado; a linha é esquemática.', true),
    parada('Leste de Nínive', 36.36, 43.35, 'Jn 4:5', 'jon', 4, 5, 'Cabana, aboboreira e a pergunta de Deus sobre a grande cidade.'),
  ],
};

export const EXILE_MAP: JourneyMap = {
  id: 'exilio-babilonia',
  title: 'Exílio: Jerusalém à Babilônia',
  shortTitle: 'Exílio',
  subtitle: '2 Reis 24–25 e Ezequiel 1 · Deportações de 597 e 586 a.C.',
  color: '#991B1B',
  stops: [
    parada('Jerusalém', 31.7767, 35.2345, '2Rs 24:12', '2re', 24, 12, 'Joaquim e os principais são deportados em 597 a.C.; Daniel já fora em 605.', true),
    parada('Ribla', 34.43, 36.55, '2Rs 25:6', '2re', 25, 6, 'Zedequias é julgado diante de Nabucodonosor depois da queda de Jerusalém.'),
    parada('Babilônia', 32.5433, 44.4222, '2Rs 25:7', '2re', 25, 7, 'Cegado, Zedequias é levado preso à Babilônia; tesouros do Templo também vão.', true),
    parada('Rio Quebar (região)', 32.1, 44.7, 'Ez 1:1', 'eze', 1, 1, 'Ezequiel vê os céus abertos entre os exilados; o canal exato é debatido.'),
  ],
};

export const RETURN_MAP: JourneyMap = {
  id: 'retorno-exilio',
  title: 'Retorno do exílio',
  shortTitle: 'Retorno',
  subtitle: 'Esdras e Neemias · Babilônia, Susã e Jerusalém',
  color: '#65A30D',
  stops: [
    parada('Babilônia', 32.5433, 44.4222, 'Ed 1:11', 'esd', 1, 11, 'Édito de Ciro: vasos do Templo e o povo voltam com Sesbazar.', true),
    parada('Rio Aava (região)', 32.8, 44.0, 'Ed 8:15', 'esd', 8, 15, 'Esdras reúne o grupo, jejua e pede caminho seguro; local exato debatido.'),
    parada('Jerusalém', 31.7767, 35.2345, 'Ed 8:32', 'esd', 8, 32, 'Chegada de Esdras; antes, o altar e os alicerces já tinham sido restaurados.', true),
    parada('Susã', 32.1892, 48.2578, 'Ne 2:1', 'nee', 2, 1, 'Neemias, copeiro de Artaxerxes, pede licença para reconstruir os muros.'),
    parada('Jerusalém', 31.7767, 35.2345, 'Ne 2:11', 'nee', 2, 11, 'Neemias inspeciona os muros de noite e levanta o povo para a obra.', true),
  ],
};

export const FLIGHT_EGYPT_MAP: JourneyMap = {
  id: 'fuga-egito',
  title: 'Fuga para o Egito e volta',
  shortTitle: 'Fuga ao Egito',
  subtitle: 'Mateus 2 · Belém, Egito e Nazaré',
  color: '#7E22CE',
  stops: [
    parada('Belém', 31.7054, 35.2024, 'Mt 2:13', 'mat', 2, 13, 'Anjo avisa José em sonho: Herodes quer matar o menino.', true),
    parada('Egito (cidade não nomeada)', 30.5, 31.5, 'Mt 2:14', 'mat', 2, 14, 'Família foge de noite e fica no Egito até a morte de Herodes; Mateus não nomeia a cidade — região do Delta.'),
    parada('Nazaré', 32.6996, 35.3035, 'Mt 2:23', 'mat', 2, 23, 'Com medo de Arquelau, José se retira para a Galileia e habita em Nazaré.', true),
  ],
};

export const PETER_MAP: JourneyMap = {
  id: 'pedro-atos',
  title: 'Pedro em Atos',
  shortTitle: 'Pedro',
  subtitle: 'Atos 2–12 e Gálatas 2 · Jerusalém, Samaria, Jope e Cesareia',
  color: '#2563EB',
  stops: [
    parada('Jerusalém', 31.7767, 35.2345, 'At 2:14', 'ato', 2, 14, 'Sermão de Pentecostes e igreja nascendo.', true),
    parada('Samaria', 32.2761, 35.195, 'At 8:14', 'ato', 8, 14, 'Pedro e João descem e impõem as mãos sobre os samaritanos.'),
    parada('Lida', 31.951, 34.888, 'At 9:32', 'ato', 9, 32, 'Cura de Eneias, paralítico havia oito anos.'),
    parada('Jope', 32.0545, 34.753, 'At 9:38', 'ato', 9, 38, 'Ressurreição de Tabita e a visão do lençol na casa de Simão.', true),
    parada('Cesareia Marítima', 32.5, 34.892, 'At 10:24', 'ato', 10, 24, 'Casa de Cornélio: o evangelho chega aos gentios.', true),
    parada('Antioquia da Síria', 36.2021, 36.1606, 'Gl 2:11', 'gal', 2, 11, 'Pedro em Antioquia; Paulo o repreende. A data exata na cronologia é debatida.', true),
  ],
};

export const PHILIP_MAP: JourneyMap = {
  id: 'filipe-atos',
  title: 'Filipe em Atos',
  shortTitle: 'Filipe',
  subtitle: 'Atos 8 · Samaria, estrada de Gaza, Azoto e Cesareia',
  color: '#0891B2',
  stops: [
    parada('Jerusalém', 31.7767, 35.2345, 'At 8:1', 'ato', 8, 1, 'Perseguição espalha a igreja; Filipe sai pregando.', true),
    parada('Samaria', 32.2761, 35.195, 'At 8:5', 'ato', 8, 5, 'Grande alegria na cidade; Simão, o mágico, crê e é repreendido.'),
    parada('Estrada de Gaza (trecho esquemático)', 31.6, 34.9, 'At 8:26', 'ato', 8, 26, 'Anjo manda Filipe à estrada deserta de Jerusalém a Gaza; encontro e batismo do eunuco etíope. Ponto esquemático da estrada.'),
    parada('Azoto', 31.806, 34.655, 'At 8:40', 'ato', 8, 40, 'Filipe aparece em Azoto pregando pelas cidades da costa.'),
    parada('Cesareia Marítima', 32.5, 34.892, 'At 8:40', 'ato', 8, 40, 'Filipe se estabelece em Cesareia; anos depois hospeda Paulo.', true),
  ],
};

export const SEVEN_CHURCHES_MAP: JourneyMap = {
  id: 'sete-igrejas',
  title: 'Sete igrejas do Apocalipse',
  shortTitle: 'Sete igrejas',
  subtitle: 'Apocalipse 1–3 · Cartas na ordem do texto, de Patmos a Laodiceia',
  color: '#B91C1C',
  stops: [
    parada('Patmos', 37.309, 26.547, 'Ap 1:9', 'apo', 1, 9, 'João, exilado por causa da palavra, recebe a visão. A linha segue a ordem das cartas; não é viagem comprovada de João.', true),
    parada('Éfeso', 37.941, 27.342, 'Ap 2:1', 'apo', 2, 1, 'Igreja que abandonou o primeiro amor.', true),
    parada('Esmirna', 38.4189, 27.1378, 'Ap 2:8', 'apo', 2, 8, 'Igreja pobre e perseguida: “Sê fiel até à morte”.'),
    parada('Pérgamo', 39.1322, 27.1842, 'Ap 2:12', 'apo', 2, 12, 'Onde está o trono de Satanás; Antipas, testemunha fiel.'),
    parada('Tiatira', 38.9202, 27.8366, 'Ap 2:18', 'apo', 2, 18, 'Obras crescentes e a tolerância com Jezabel.'),
    parada('Sardes', 38.4883, 28.0403, 'Ap 3:1', 'apo', 3, 1, 'Nome de que vive, mas está morta: “Sê vigilante”.'),
    parada('Filadélfia', 38.35, 28.5167, 'Ap 3:7', 'apo', 3, 7, 'Porta aberta que ninguém pode fechar.'),
    parada('Laodiceia', 37.8358, 29.1075, 'Ap 3:14', 'apo', 3, 14, 'Nem fria nem quente; Cristo bate à porta.', true),
  ],
};

export const APOLLO_MAP: JourneyMap = {
  id: 'apolo-atos',
  title: 'Apolo: Alexandria, Éfeso e Corinto',
  shortTitle: 'Apolo',
  subtitle: 'Atos 18 · Eloquente nas Escrituras, ensinado por Áquila e Priscila',
  color: '#9333EA',
  stops: [
    parada('Alexandria', 31.1825, 29.8965, 'At 18:24', 'ato', 18, 24, 'Judeu alexandrino, eloquente e poderoso nas Escrituras.', true),
    parada('Éfeso', 37.941, 27.342, 'At 18:24', 'ato', 18, 24, 'Ensina com fervor; Áquila e Priscila expõem o caminho mais exatamente.', true),
    parada('Corinto (Acaia)', 37.906, 22.879, 'At 18:27', 'ato', 18, 27, 'Irmãos o recomendam à Acaia; ajuda muito os que creram e refuta os judeus.', true),
  ],
};


export const OTHER_MAPS: JourneyMap[] = [
  ABRAHAM_MAP,
  JACOB_MAP,
  JOSEPH_MAP,
  EXODUS_MAP,
  JOSHUA_MAP,
  RUTH_MAP,
  DAVID_MAP,
  ELIJAH_MAP,
  JONAH_MAP,
  EXILE_MAP,
  RETURN_MAP,
  JESUS_MAP,
  FLIGHT_EGYPT_MAP,
  PETER_MAP,
  PHILIP_MAP,
  APOLLO_MAP,
  SEVEN_CHURCHES_MAP,
];

export const MAP_CREDIT =
  'Fundos gratuitos, sem chave: Mapa — OpenFreeMap © OpenMapTiles, dados © OpenStreetMap. Mapa antigo — mesmo desenho recolorido em pergaminho, relevo de dados abertos de altura © Mapterhorn (créditos das fontes em mapterhorn.com/attribution). Relevo — terreno sombreado e nomes por EOX (dados © OpenStreetMap e outros, desenho © EOX). Satélite — Sentinel-2 cloudless 2016 por EOX IT Services GmbH (contém dados modificados do Copernicus Sentinel 2016), CC BY 4.0, com nomes da EOX. Coordenadas: OpenBible.info Bible Geocoding Data (CC BY 4.0) e Pleiades (CC BY 3.0). As linhas ligam as paradas na ordem do relato, com curva suave — traçado esquemático, não a estrada exata.';
