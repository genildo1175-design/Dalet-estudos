/**
 * Base do Atlas + linha do tempo (13 dez 2026).
 *
 * Épocas, eventos e raio-X das cidades das rotas atuais. Textos são
 * resumos nossos, não revisados (selo exibido na tela); datas são
 * aproximadas e rotuladas "cerca de". Imagens: somente arquivos do
 * Wikimedia Commons com licença conferida na página do arquivo em
 * 13 dez 2026 e crédito visível; cidade sem imagem conferida aparece
 * sem imagem — nunca imagem errada ou sem crédito. Coordenadas das
 * paradas continuam em journeyMaps.ts (OpenBible/Pleiades).
 */

import { wikimediaThumb } from '../data/wikimediaThumb';

export type AtlasEraId =
  | 'criacao'
  | 'patriarcas'
  | 'exodo'
  | 'conquista'
  | 'juizes'
  | 'monarquia'
  | 'reinos'
  | 'profetas'
  | 'exilio'
  | 'retorno'
  | 'intertestamentario'
  | 'jesus'
  | 'atos'
  | 'igreja-antiga'
  | 'idade-media'
  | 'reforma'
  | 'igreja-hoje';

export interface AtlasEra {
  id: AtlasEraId;
  label: string;
  shortLabel: string;
  dateLabel: string;
  status: 'pronto' | 'em-preparacao';
  /** Rotas (ids de journeyMaps) visíveis nesta época; 'paulo' = as quatro. */
  mapIds: string[];
  /** Enquadramento quando a época ainda não tem rotas. */
  center: [number, number];
  zoom: number;
  summary: string;
}

/**
 * As 17 eras da Linha do Tempo Bíblica, todas presentes no seletor
 * deste mesmo mapa (correção de Genildo, 18 dez 2026: um mapa só,
 * o do Atlas, com todas as eras ali). Era sem rota animável ainda
 * aparece em estado honesto de preparação, enquadrada na região do
 * relato, sem traçado fingido. Os ids são os mesmos da base da
 * linha do tempo (linha-do-tempo/dados.ts), para os dois lados
 * falarem da mesma era sem duplicar conteúdo.
 */
export const ATLAS_ERAS: AtlasEra[] = [
  { id: 'criacao', label: 'Criação e história primitiva', shortLabel: 'Criação', dateLabel: 'sem datação histórica', status: 'em-preparacao', mapIds: [], center: [44, 33], zoom: 4.4, summary: 'Éden, dilúvio e Babel: a região do relato, sem ponto exato inventado.' },
  { id: 'patriarcas', label: 'Patriarcas', shortLabel: 'Patriarcas', dateLabel: 'cerca de 2000–1700 a.C. (datas debatidas)', status: 'pronto', mapIds: ['abraao', 'jaco', 'jose-egito'], center: [39, 33], zoom: 4.6, summary: 'Abraão, Jacó e José: de Ur e Harã a Canaã e ao Egito.' },
  { id: 'exodo', label: 'Escravidão, Êxodo e deserto', shortLabel: 'Êxodo', dateLabel: 'data debatida', status: 'pronto', mapIds: ['exodo'], center: [34.5, 30.5], zoom: 5.4, summary: 'Do Egito ao Jordão pela rota tradicional, estação por estação, rotulada como tradição onde a identificação é debatida.' },
  { id: 'conquista', label: 'Conquista e tribos', shortLabel: 'Conquista', dateLabel: 'data debatida', status: 'pronto', mapIds: ['exodo', 'conquista-josue'], center: [35.4, 31.9], zoom: 6.2, summary: 'Travessia do Jordão, Jericó e as campanhas de Josué pela terra.' },
  { id: 'juizes', label: 'Juízes', shortLabel: 'Juízes', dateLabel: 'cerca de 1200–1050 a.C.', status: 'pronto', mapIds: ['rute'], center: [35.2, 31.8], zoom: 6.4, summary: 'Batalhas e regiões de cada juiz, de Otniel a Sansão; e Rute, de Moabe a Belém.' },
  { id: 'monarquia', label: 'Monarquia unida', shortLabel: 'Monarquia', dateLabel: 'cerca de 1050–931 a.C.', status: 'pronto', mapIds: ['davi-fuga'], center: [35.3, 31.9], zoom: 6.4, summary: 'Saul, Davi e Salomão: guerras, Jerusalém e o Templo; Davi fugindo de Saul, parada por parada.' },
  { id: 'reinos', label: 'Reinos divididos', shortLabel: 'Reinos', dateLabel: '931–586 a.C.', status: 'pronto', mapIds: ['elias'], center: [35.6, 32.2], zoom: 6.2, summary: 'Israel e Judá, rei por rei, com Assíria e Babilônia ao fundo; Elias do Querite ao Horebe.' },
  { id: 'profetas', label: 'Profetas', shortLabel: 'Profetas', dateLabel: 'séculos VIII–V a.C.', status: 'pronto', mapIds: ['jonas'], center: [37, 33], zoom: 5.2, summary: 'Onde cada profeta estava, sob qual rei e para qual povo falou; Jonas de Jope a Nínive.' },
  { id: 'exilio', label: 'Exílio', shortLabel: 'Exílio', dateLabel: '605–539 a.C.', status: 'pronto', mapIds: ['exilio-babilonia'], center: [40, 33.5], zoom: 4.6, summary: 'Deportações de 605, 597 e 586: quem foi para onde e onde estavam os profetas.' },
  { id: 'retorno', label: 'Retorno e Segundo Templo', shortLabel: 'Retorno', dateLabel: '539–cerca de 400 a.C.', status: 'pronto', mapIds: ['retorno-exilio'], center: [40, 33], zoom: 4.8, summary: 'Édito de Ciro, retorno, Esdras e Neemias.' },
  { id: 'intertestamentario', label: 'Entre os Testamentos', shortLabel: 'Entre Testamentos', dateLabel: 'cerca de 400–4 a.C.', status: 'em-preparacao', mapIds: [], center: [33, 35.5], zoom: 4.8, summary: 'Alexandre, selêucidas, macabeus, asmoneus e Herodes.' },
  { id: 'jesus', label: 'Jesus', shortLabel: 'Jesus', dateLabel: 'cerca de 6 a.C.–30 d.C.', status: 'pronto', mapIds: ['jesus', 'fuga-egito'], center: [35.3, 32.2], zoom: 6.6, summary: 'Caminhadas de Jesus entre Galileia, Samaria e Judeia; e a fuga ao Egito.' },
  { id: 'atos', label: 'Igreja em Atos', shortLabel: 'Atos', dateLabel: 'cerca de 30–70 d.C.', status: 'pronto', mapIds: ['paulo', 'pedro-atos', 'filipe-atos', 'apolo-atos'], center: [27, 37.5], zoom: 4.6, summary: 'As quatro viagens de Paulo, de Antioquia a Roma, e as caminhadas de Pedro, Filipe e Apolo em Atos.' },
  { id: 'igreja-antiga', label: 'Igreja depois dos apóstolos', shortLabel: 'Igreja antiga', dateLabel: 'séculos I–V', status: 'pronto', mapIds: ['sete-igrejas'], center: [24, 39], zoom: 4.2, summary: 'Pais da igreja, perseguições, Constantino e concílios; e as sete igrejas do Apocalipse, na ordem das cartas.' },
  { id: 'idade-media', label: 'Idade Média', shortLabel: 'Idade Média', dateLabel: 'séculos V–XV', status: 'em-preparacao', mapIds: [], center: [16, 43], zoom: 3.9, summary: 'Expansão, cisma de 1054, cruzadas e pré-reformadores.' },
  { id: 'reforma', label: 'Reforma', shortLabel: 'Reforma', dateLabel: '1517–século XVII', status: 'em-preparacao', mapIds: [], center: [12, 49], zoom: 4.4, summary: 'Lutero, Zuínglio, Calvino, anabatistas e a Bíblia impressa.' },
  { id: 'igreja-hoje', label: 'Da Reforma até hoje', shortLabel: 'Igreja hoje', dateLabel: 'século XVII–hoje', status: 'em-preparacao', mapIds: [], center: [10, 25], zoom: 2.8, summary: 'Avivamentos, missões, Brasil, pentecostalismo e a igreja hoje.' },
];

export interface AtlasTimelineEvent {
  id: string;
  eraId: AtlasEraId;
  title: string;
  dateLabel: string;
  refLabel: string;
  bookId: string;
  chapter: number;
  verse: number;
  lat: number;
  lon: number;
  mapId: string;
  note: string;
}

export const ATLAS_EVENTS: AtlasTimelineEvent[] = [
  { id: 'ev-ur', eraId: 'patriarcas', title: 'Partida de Ur', dateLabel: 'cerca de 2000 a.C.', refLabel: 'Gn 11:31', bookId: 'gen', chapter: 11, verse: 31, lat: 30.9625, lon: 46.1031, mapId: 'abraao', note: 'A família de Terá sai de Ur dos Caldeus.' },
  { id: 'ev-chamado', eraId: 'patriarcas', title: 'O chamado de Abraão', dateLabel: 'cerca de 2000 a.C.', refLabel: 'Gn 12:1', bookId: 'gen', chapter: 12, verse: 1, lat: 36.8639, lon: 39.0311, mapId: 'abraao', note: '“Sai da tua terra” — de Harã para Canaã.' },
  { id: 'ev-altar', eraId: 'patriarcas', title: 'Primeiro altar em Canaã', dateLabel: 'cerca de 2000 a.C.', refLabel: 'Gn 12:6', bookId: 'gen', chapter: 12, verse: 6, lat: 32.2139, lon: 35.2817, mapId: 'abraao', note: 'Abraão levanta altar em Siquém.' },
  { id: 'ev-pascom', eraId: 'exodo', title: 'Saída do Egito', dateLabel: 'data debatida', refLabel: 'Êx 12:37', bookId: 'exo', chapter: 12, verse: 37, lat: 30.8, lon: 31.83, mapId: 'exodo', note: 'A noite da Páscoa e a partida de Ramessés.' },
  { id: 'ev-lei', eraId: 'exodo', title: 'A Lei no Sinai', dateLabel: 'data debatida', refLabel: 'Êx 19:1', bookId: 'exo', chapter: 19, verse: 1, lat: 28.5392, lon: 33.975, mapId: 'exodo', note: 'Aliança e entrega da Lei; monte identificado pela tradição.' },
  { id: 'ev-jordao', eraId: 'exodo', title: 'Travessia do Jordão', dateLabel: 'data debatida', refLabel: 'Js 3:16', bookId: 'jos', chapter: 3, verse: 16, lat: 31.8711, lon: 35.4444, mapId: 'exodo', note: 'Entrada em Canaã diante de Jericó.' },
  { id: 'ev-nascimento', eraId: 'jesus', title: 'Nascimento em Belém', dateLabel: 'cerca de 6–4 a.C.', refLabel: 'Lc 2:4', bookId: 'luc', chapter: 2, verse: 4, lat: 31.7054, lon: 35.2024, mapId: 'jesus', note: 'José e Maria sobem a Belém para o recenseamento.' },
  { id: 'ev-cafarnaum', eraId: 'jesus', title: 'Ministério na Galileia', dateLabel: 'cerca de 27–30 d.C.', refLabel: 'Mt 4:13', bookId: 'mat', chapter: 4, verse: 13, lat: 32.8803, lon: 35.5753, mapId: 'jesus', note: 'Cafarnaum vira base do ministério de Jesus.' },
  { id: 'ev-confissao', eraId: 'jesus', title: 'Confissão de Pedro', dateLabel: 'cerca de 29 d.C.', refLabel: 'Mt 16:13', bookId: 'mat', chapter: 16, verse: 13, lat: 33.2486, lon: 35.6944, mapId: 'jesus', note: 'Em Cesareia de Filipe: “Tu és o Cristo”.' },
  { id: 'ev-cruz', eraId: 'jesus', title: 'Entrada, cruz e ressurreição', dateLabel: 'cerca de 30 d.C.', refLabel: 'Lc 19:28', bookId: 'luc', chapter: 19, verse: 28, lat: 31.7767, lon: 35.2345, mapId: 'jesus', note: 'A última semana em Jerusalém.' },
  { id: 'ev-envio', eraId: 'atos', title: 'Envio de Paulo e Barnabé', dateLabel: 'cerca de 47 d.C.', refLabel: 'At 13:1', bookId: 'ato', chapter: 13, verse: 1, lat: 36.2021, lon: 36.1606, mapId: 'paulo-1', note: 'A igreja de Antioquia separa os dois para a obra.' },
  { id: 'ev-filipos', eraId: 'atos', title: 'Evangelho na Europa', dateLabel: 'cerca de 50 d.C.', refLabel: 'At 16:12', bookId: 'ato', chapter: 16, verse: 12, lat: 41.013, lon: 24.286, mapId: 'paulo-2', note: 'Lídia crê em Filipos; prisão e terremoto.' },
  { id: 'ev-areopago', eraId: 'atos', title: 'Sermão no Areópago', dateLabel: 'cerca de 50 d.C.', refLabel: 'At 17:15', bookId: 'ato', chapter: 17, verse: 15, lat: 37.972, lon: 23.726, mapId: 'paulo-2', note: 'Paulo anuncia o Deus desconhecido em Atenas.' },
  { id: 'ev-efeso', eraId: 'atos', title: 'Anos em Éfeso', dateLabel: 'cerca de 53–56 d.C.', refLabel: 'At 19:1', bookId: 'ato', chapter: 19, verse: 1, lat: 37.941, lon: 27.342, mapId: 'paulo-3', note: 'Ensino prolongado e o tumulto dos ourives.' },
  { id: 'ev-roma', eraId: 'atos', title: 'Chegada a Roma', dateLabel: 'cerca de 60 d.C.', refLabel: 'At 28:16', bookId: 'ato', chapter: 28, verse: 16, lat: 41.8902, lon: 12.4922, mapId: 'paulo-roma', note: 'Dois anos pregando o Reino em prisão domiciliar.' },
];

export interface CityImage {
  src: string;
  /** Legenda honesta: foto atual, ruína atual, gravura antiga etc. */
  caption: string;
  credit: string;
}

export interface CityProfile {
  /** Nome atual / identificação moderna, com ressalva quando debatida. */
  modernName: string;
  summary: string;
  people: string[];
  image?: CityImage;
}

// Cartão da cidade tem ~500px de largura: miniatura direta de 500px,
// sem os redirecionamentos do Special:FilePath (lote 3 de velocidade).
const WIKI = (file: string) => wikimediaThumb(file, 500);

const img = (file: string, caption: string, credit: string): CityImage => ({
  src: WIKI(file),
  caption,
  credit,
});

const p = (
  modernName: string,
  summary: string,
  people: string[],
  image?: CityImage,
): CityProfile => ({ modernName, summary, people, image });

/** Raio-X das cidades das rotas atuais, por nome da parada. */
export const CITY_PROFILES: Record<string, CityProfile> = {
  'Antioquia da Síria': p('Antakya, Turquia', 'Grande cidade do rio Orontes e base missionária da igreja primitiva; ali os discípulos foram chamados cristãos pela primeira vez.', ['Barnabé', 'Paulo', 'Pedro'], img('Antakya, Hatay province, Turkey - panoramio.jpg', 'Foto atual de Antakya, a antiga Antioquia da Síria.', 'Foto de Maarten Sepp · CC BY-SA, via Wikimedia Commons')),
  'Selêucia': p('Perto de Samandağ, Turquia', 'Porto de Antioquia no Mediterrâneo, ponto de embarque para Chipre.', ['Paulo', 'Barnabé']),
  'Salamina': p('Ruínas perto de Famagusta, Chipre', 'Cidade portuária do leste de Chipre, com comunidade judaica e sinagogas.', ['Paulo', 'Barnabé', 'João Marcos']),
  'Pafos': p('Pafos, Chipre', 'Capital romana de Chipre; ali Paulo confrontou o mágico Elimas diante do procônsul.', ['Sérgio Paulo', 'Elimas', 'Paulo']),
  'Perge': p('Ruínas perto de Aksu, Turquia', 'Cidade da Panfília; João Marcos se separou da equipe e voltou a Jerusalém.', ['João Marcos', 'Paulo', 'Barnabé']),
  'Antioquia da Pisídia': p('Ruínas perto de Yalvaç, Turquia', 'Colônia romana no interior da Ásia Menor; o sermão de Paulo na sinagoga abriu a porta aos gentios da região.', ['Paulo', 'Barnabé']),
  'Icônio': p('Konya, Turquia', 'Cidade da Licaônia visitada nas duas primeiras viagens; fé e oposição lado a lado.', ['Paulo', 'Barnabé', 'Timóteo']),
  'Listra': p('Ruínas perto de Hatunsaray, Turquia', 'Terra de Timóteo; ali Paulo curou um coxo, foi confundido com deus e depois apedrejado.', ['Timóteo', 'Paulo', 'Barnabé']),
  'Derbe': p('Ruínas perto de Kerti Hüyük, Turquia', 'Ponto mais distante da primeira viagem; muitos discípulos e retorno pelo mesmo caminho.', ['Paulo', 'Barnabé']),
  'Atália': p('Antália, Turquia', 'Porto da Panfília de onde Paulo e Barnabé navegaram de volta a Antioquia.', ['Paulo', 'Barnabé']),
  'Trôade': p('Ruínas perto de Dalyan, Turquia', 'Porto do noroeste da Ásia Menor; ali Paulo teve a visão do homem da Macedônia e Êutico caiu da janela.', ['Paulo', 'Lucas', 'Êutico']),
  'Samotrácia': p('Ilha de Samotrácia, Grécia', 'Escala na travessia do Egeu rumo à Macedônia.', ['Paulo', 'Silas']),
  'Neápolis': p('Kavala, Grécia', 'Porto de Filipos; primeira terra europeia pisada pela equipe de Paulo.', ['Paulo', 'Silas', 'Timóteo', 'Lucas']),
  'Filipos': p('Ruínas perto de Krinides, Grécia', 'Colônia romana na Via Egnácia; Lídia creu, Paulo e Silas foram presos e libertos no terremoto.', ['Lídia', 'Paulo', 'Silas'], img('Ancient theatre - Philippi.jpg', 'Foto atual do teatro antigo de Filipos.', 'Foto de MrPanyGoff · licença livre, via Wikimedia Commons')),
  'Anfípolis': p('Ruínas perto de Amfipoli, Grécia', 'Passagem pela Via Egnácia a caminho de Tessalônica.', ['Paulo', 'Silas']),
  'Apolônia': p('Perto de Apollonia, Grécia', 'Passagem pela Via Egnácia a caminho de Tessalônica.', ['Paulo', 'Silas']),
  'Tessalônica': p('Salônica, Grécia', 'Capital da Macedônia e porto movimentado; três sábados de ensino e fuga noturna diante do tumulto.', ['Paulo', 'Silas', 'Jasom'], img('White Tower Thessaloniki.JPG', 'Foto atual da Torre Branca de Salônica, a antiga Tessalônica (torre bem posterior a Paulo).', 'Foto de MaurusNR · domínio público, via Wikimedia Commons')),
  'Beréia': p('Veria, Grécia', 'Os bereanos examinavam as Escrituras todos os dias para conferir o ensino de Paulo.', ['Paulo', 'Silas', 'Timóteo']),
  'Atenas': p('Atenas, Grécia', 'Cidade dos filósofos; Paulo pregou na ágora e no Areópago sobre o Deus desconhecido.', ['Paulo', 'Dionísio', 'Dâmaris'], img('Athens - view of Acropolis 01.jpg', 'Foto atual da Acrópole de Atenas, vista do templo de Zeus.', 'Foto de Paweł Szubert · CC BY-SA 3.0, via Wikimedia Commons')),
  'Corinto': p('Ruínas de Corinto antiga, Grécia', 'Cidade comercial entre dois portos; Paulo ensinou um ano e meio e escreveu cartas à igreja dali.', ['Paulo', 'Áquila', 'Priscila', 'Gálio'], img('Korinth BW 2017-10-10 10-55-28.jpg', 'Foto atual do templo de Apolo na Corinto antiga.', 'Foto de Berthold Werner · CC BY-SA, via Wikimedia Commons')),
  'Cencreia': p('Ruínas perto de Kechries, Grécia', 'Porto oriental de Corinto; Febe, serva da igreja dali, é citada em Romanos 16.', ['Paulo', 'Febe']),
  'Éfeso': p('Ruínas perto de Selçuk, Turquia', 'Grande cidade da Ásia, famosa pelo templo de Diana; Paulo ensinou cerca de três anos e a igreja recebeu carta e a carta aos Efésios.', ['Paulo', 'Áquila', 'Priscila', 'Apolo', 'Timóteo'], img('Ephesus Celsus Library Façade.jpg', 'Foto atual da fachada restaurada da Biblioteca de Celso em Éfeso (construída depois de Paulo).', 'Foto de Benh LIEU SONG · CC BY-SA 3.0, via Wikimedia Commons')),
  'Cesareia Marítima': p('Ruínas de Cesareia, Israel', 'Porto e capital romana da Judeia; casa de Cornélio e de Filipe, prisão de Paulo e embarque para Roma.', ['Cornélio', 'Filipe', 'Paulo', 'Festo']),
  'Jerusalém': p('Jerusalém, hoje', 'Cidade do Templo, da cruz e da ressurreição; berço da igreja e destino final das viagens de Paulo antes da prisão.', ['Jesus', 'Pedro', 'Tiago', 'Paulo'], img('Old city of Jerusalem.jpg', 'Foto atual da Cidade Velha de Jerusalém, com a Cúpula da Rocha ao fundo.', 'Foto de Justin McIntosh · CC BY 2.0, via Wikimedia Commons')),
  'Assôs': p('Ruínas de Behramkale, Turquia', 'Porto onde Paulo reencontrou os companheiros após ir por terra desde Trôade.', ['Paulo', 'Lucas']),
  'Mitilene': p('Mitilene, ilha de Lesbos, Grécia', 'Escala costeira na volta para Jerusalém.', ['Paulo', 'Lucas']),
  'Quios': p('Ilha de Quios, Grécia', 'Navegação costeira pelo mar Egeu.', ['Paulo', 'Lucas']),
  'Samos': p('Ilha de Samos, Grécia', 'Escala em frente a Éfeso, sem entrar na cidade para não perder tempo.', ['Paulo', 'Lucas']),
  'Mileto': p('Ruínas perto de Balat, Turquia', 'Ali Paulo se despediu dos presbíteros de Éfeso com um discurso emocionado.', ['Paulo', 'Presbíteros de Éfeso']),
  'Cós': p('Ilha de Cós, Grécia', 'Escala na volta para a Judeia.', ['Paulo', 'Lucas']),
  'Rodes': p('Cidade de Rodes, Grécia', 'Escala na ilha de Rodes, famosa na antiguidade pelo Colosso.', ['Paulo', 'Lucas']),
  'Pátara': p('Ruínas perto de Gelemiş, Turquia', 'Porto da Lícia onde trocaram para um navio rumo à Fenícia.', ['Paulo', 'Lucas']),
  'Tiro': p('Tiro (Sur), Líbano', 'Antiga cidade fenícia dos profetas contra Tiro; discípulos avisaram Paulo da prisão que viria.', ['Paulo', 'Discípulos de Tiro']),
  'Ptolemaida': p('Acre (Akko), Israel', 'Porto onde Paulo passou um dia com os irmãos a caminho de Jerusalém.', ['Paulo']),
  'Sidom': p('Sidon (Saida), Líbano', 'Cidade fenícia onde o centurião permitiu a Paulo visitar os amigos.', ['Paulo', 'Júlio, o centurião']),
  'Mirra (Mira)': p('Ruínas perto de Demre, Turquia', 'Porto da Lícia onde Paulo trocou para um navio de Alexandria rumo à Itália.', ['Paulo', 'Júlio, o centurião']),
  'Bons Portos (Creta)': p('Costa sul de Creta, Grécia', 'Baía onde Paulo avisou do perigo da navegação; a decisão de seguir levou à tempestade.', ['Paulo', 'Júlio, o centurião']),
  'Malta': p('Ilha de Malta', 'Naufrágio, hospitalidade dos malteses, a víbora e a cura do pai de Públio.', ['Paulo', 'Públio', 'Lucas']),
  'Siracusa': p('Siracusa, Sicília, Itália', 'Três dias de escala na Sicília a caminho de Roma.', ['Paulo']),
  'Régio': p('Reggio Calabria, Itália', 'Escala no estreito de Messina, já na Itália.', ['Paulo']),
  'Putéoli': p('Pozzuoli, Itália', 'Porto onde Paulo achou irmãos e ficou sete dias antes de seguir por terra a Roma.', ['Paulo']),
  'Fórum de Ápio': p('Perto de Latina, Itália', 'Estação da Via Ápia onde irmãos de Roma vieram ao encontro de Paulo.', ['Paulo']),
  'Três Vendas': p('Perto de Cisterna di Latina, Itália', 'Ao ver os irmãos, Paulo deu graças a Deus e cobrou ânimo.', ['Paulo']),
  'Roma': p('Roma, Itália', 'Capital do império; Paulo pregou o Reino dois anos em prisão domiciliar, recebendo a todos.', ['Paulo', 'Lucas'], img('Coliseo, Roma, Italia, 2022-09-15, DD 75.jpg', 'Foto atual do Coliseu de Roma, construído depois da estadia de Paulo.', 'Foto de Diego Delso · CC BY-SA 4.0, via Wikimedia Commons')),
  'Delta do Nilo (Gósen)': p('Delta do Nilo, Egito (região)', 'Terra de Gósen, onde Israel viveu no Egito; ponto de partida do Êxodo, sem sítio exato fechado.', ['Moisés', 'Arão', 'Faraó']),
  'Monte Sinai (Jebel Musa)': p('Jebel Musa, Sinai, Egito (identificação tradicional)', 'Monte da aliança e da Lei segundo a tradição; a identificação exata é debatida.', ['Moisés', 'Arão'], img('038.The_Giving_of_the_Law_on_Mount_Sinai.jpg', 'Gravura antiga de Gustave Doré (1866): a entrega da Lei no Sinai — arte, não fotografia.', 'Gustave Doré · domínio público, via Wikimedia Commons')),
  'Cades-Barneia': p('Perto de Ein Qudeirat (identificação comum)', 'Acampamento do relato dos espias e da geração que morreu no deserto.', ['Moisés', 'Josué', 'Calebe']),
  'Monte Nebo': p('Monte Nebo, Jordânia', 'Do topo, Moisés contemplou a terra prometida antes de morrer.', ['Moisés', 'Josué']),
  'Jericó': p('Jericó, hoje', 'Cidade antiga do vale do Jordão; travessia do rio, queda dos muros e, séculos depois, Zaqueu.', ['Josué', 'Raabe', 'Zaqueu']),
  'Belém': p('Belém, hoje', 'Cidade de Davi e do nascimento de Jesus; também cenário da história de Rute.', ['Davi', 'Rute', 'Jesus', 'Maria'], img('Jesus birthplace in Bethlehem.jpg', 'Foto atual da gruta sob a Igreja da Natividade, em Belém, lugar da tradição do nascimento.', 'Foto de DE.MOLAI · domínio público, via Wikimedia Commons')),
  'Nazaré': p('Nazaré, hoje', 'Aldeia da Galileia onde Jesus cresceu e anunciou o cumprimento da profecia de Isaías.', ['Jesus', 'Maria', 'José'], img('Nazare0351.jpg', 'Foto atual de Nazaré.', 'Foto de Ori~ · uso livre com atribuição, via Wikimedia Commons')),
  'Cafarnaum': p('Ruínas de Cafarnaum, Israel', 'Cidade de Pedro à beira do mar da Galileia e base do ministério de Jesus.', ['Jesus', 'Pedro', 'Mateus'], img('Kafarnaum BW 7.JPG', 'Foto atual das ruínas da sinagoga de Cafarnaum (construção posterior, sobre a antiga).', 'Foto de Berthold Werner · domínio público, via Wikimedia Commons')),
  'Cesareia de Filipe': p('Banias, Israel', 'Ao pé do Hermom, junto às fontes do Jordão; ali Pedro confessou Jesus como o Cristo.', ['Jesus', 'Pedro']),
  'Sicar (Siquém)': p('Perto de Nablus (identificação tradicional)', 'Junto ao poço de Jacó, Jesus conversou com a mulher samaritana sobre a água viva.', ['Jesus', 'Mulher samaritana', 'Jacó']),
  'Ur dos Caldeus': p('Tell el-Muqayyar, Iraque', 'Grande cidade suméria do Eufrates, terra de Terá e ponto de partida da família de Abraão.', ['Abraão', 'Terá', 'Sara'], img('Ziggarat of Ur 001.jpg', 'Foto atual do zigurate restaurado de Ur.', 'Foto de Tla2006 · domínio público, via Wikimedia Commons')),
  'Harã': p('Perto de Altınbaşak, Turquia', 'Cidade do Crescente Fértil onde Terá morreu e de onde Abraão partiu para Canaã.', ['Abraão', 'Terá', 'Labão', 'Jacó']),
  'Siquém': p('Tell Balata, perto de Nablus', 'Primeiro altar de Abraão em Canaã; depois, cidade de Jacó, de José e da renovação da aliança com Josué.', ['Abraão', 'Jacó', 'José', 'Josué']),
  'Hebrom': p('Hebrom, hoje', 'Carvalhos de Manre, promessa do filho, sepultura dos patriarcas e primeira capital de Davi.', ['Abraão', 'Sara', 'Davi']),
  'Berseba': p('Beer Sheva, Israel', 'Poço do juramento entre Abraão e Abimeleque; limite sul da terra, “de Dã a Berseba”.', ['Abraão', 'Isaque', 'Abimeleque']),
};

export function getCityProfile(name: string): CityProfile | null {
  return CITY_PROFILES[name] ?? null;
}

const ERA_POR_ROTA: Record<string, AtlasEraId> = {
  abraao: 'patriarcas',
  jaco: 'patriarcas',
  'jose-egito': 'patriarcas',
  exodo: 'exodo',
  'conquista-josue': 'conquista',
  rute: 'juizes',
  'davi-fuga': 'monarquia',
  elias: 'reinos',
  jonas: 'profetas',
  'exilio-babilonia': 'exilio',
  'retorno-exilio': 'retorno',
  jesus: 'jesus',
  'fuga-egito': 'jesus',
  'pedro-atos': 'atos',
  'filipe-atos': 'atos',
  'apolo-atos': 'atos',
  'paulo-1': 'atos',
  'paulo-2': 'atos',
  'paulo-3': 'atos',
  'paulo-roma': 'atos',
  paulo: 'atos',
  'sete-igrejas': 'igreja-antiga',
};

/** Chegada à Linha do Tempo vinda do mapa do texto/Atlas (18 dez
 * 2026): um mapa só, com caminho claro entre os dois lugares. O
 * botão grava era, rota e parada tocada; a cronologia consome uma
 * vez e abre no modelo Mapa já nesse contexto. */
export const CHEGADA_LINHA_TEMPO_KEY = 'dalet_chegada_linha_tempo_v1';
export interface ChegadaLinhaTempo {
  eraId: AtlasEraId;
  rotaId: string | null;
  parada?: { nome: string; bookId: string; chapter: number; verse: number };
}

export function eraForMapId(mapId: string): AtlasEraId {
  return ERA_POR_ROTA[mapId] ?? 'atos';
}

/** As quatro viagens de Paulo, na ordem da animação. */
export const ROTAS_PAULO = ['paulo-1', 'paulo-2', 'paulo-3', 'paulo-roma'];

/**
 * Ordem cronológica das rotas dentro de cada era, fonte única das
 * listas de rotas (print da web de Genildo, 18 dez 2026 às 18:57:
 * a lista da direita abria com as viagens de Paulo e só depois
 * Abraão — desorganizada). As eras seguem a ordem das 17; dentro
 * da era, a ordem do relato: a fuga ao Egito antes do ministério
 * de Jesus; Pedro e Filipe antes das quatro viagens de Paulo
 * juntas (1ª, 2ª, 3ª e Roma) e Apolo depois. O Êxodo aparece só
 * na era dele, embora também sirva à Conquista. Era sem rota
 * animável não vira grupo vazio na lista.
 */
export const ORDEM_ROTAS_POR_ERA: Partial<Record<AtlasEraId, string[]>> = {
  patriarcas: ['abraao', 'jaco', 'jose-egito'],
  exodo: ['exodo'],
  conquista: ['conquista-josue'],
  juizes: ['rute'],
  monarquia: ['davi-fuga'],
  reinos: ['elias'],
  profetas: ['jonas'],
  exilio: ['exilio-babilonia'],
  retorno: ['retorno-exilio'],
  jesus: ['fuga-egito', 'jesus'],
  atos: ['pedro-atos', 'filipe-atos', ...ROTAS_PAULO, 'apolo-atos'],
  'igreja-antiga': ['sete-igrejas'],
};

export interface GrupoRotasEra<T> {
  era: AtlasEra;
  rotas: T[];
}

/**
 * Agrupa as rotas por era, na ordem cronológica das eras e das
 * rotas dentro da era. Uma fonte só para a lista da direita do
 * mapa do texto e para os chips do painel da cronologia — nenhuma
 * lista duplicada nem ordem desencontrada entre os dois lugares.
 */
export function agruparRotasPorEra<T extends { id: string }>(
  rotas: T[],
): Array<GrupoRotasEra<T>> {
  const porId = new Map(rotas.map((rota) => [rota.id, rota]));
  return ATLAS_ERAS.flatMap((era) => {
    const ids = ORDEM_ROTAS_POR_ERA[era.id] ?? [];
    const doGrupo = ids.flatMap((id) => {
      const rota = porId.get(id);
      return rota ? [rota] : [];
    });
    return doGrupo.length > 0 ? [{ era, rotas: doGrupo }] : [];
  });
}

/**
 * Rotas animáveis de uma era (ids de journeyMaps), com 'paulo'
 * expandido nas quatro viagens. Era sem rota devolve lista vazia:
 * o mapa enquadra a região do relato, sem traçado fingido.
 */
export function rotasAnimaveisDaEra(era: AtlasEra): string[] {
  return era.mapIds.flatMap((mapId) =>
    mapId === 'paulo' ? ROTAS_PAULO : [mapId],
  );
}

/**
 * Era e rota sempre combinando (verificação ao vivo, 18 dez 2026:
 * o painel mostrava "Igreja em Atos" com a rota "Abraão"). A era
 * escolhida manda: rota que pertence a ela fica (inclusive o Êxodo
 * compartilhado entre Êxodo e Conquista); rota de outra era é
 * trocada pela primeira rota da era; era sem rota animável devolve
 * rota nula, para o painel dizer isso em vez de mostrar a rota
 * anterior como se fosse daquela era.
 */
export function reconciliarEraRota(
  eraId: string,
  rotaId: string | null,
): { eraId: AtlasEraId; rotaId: string | null } {
  const era = ATLAS_ERAS.find((item) => item.id === eraId) ?? ATLAS_ERAS[12];
  const rotas = rotasAnimaveisDaEra(era);
  if (rotas.length === 0) return { eraId: era.id, rotaId: null };
  if (rotaId && rotas.includes(rotaId)) return { eraId: era.id, rotaId };
  return { eraId: era.id, rotaId: rotas[0] };
}
