/**
 * Mapas temáticos próprios do Dalet (23 dez 2026).
 *
 * Doze mapas desenhados na casa, nos temas clássicos dos atlas
 * bíblicos (índice + onze temas). Nenhuma imagem de terceiros:
 * o desenho é esquemático, gerado das coordenadas abertas já
 * usadas no Atlas — OpenBible.info Bible Geocoding Data
 * (CC BY 4.0) e Pleiades Gazetteer (CC BY 3.0) — sobre o
 * contorno de costa simplificado da casa. Rotas ligam as
 * paradas na ordem do relato, de forma esquemática; não são o
 * traçado exato das estradas antigas. Localização tradicional
 * ou debatida é declarada na nota do lugar. Datas aproximadas
 * sempre como "cerca de".
 *
 * Correção declarada nesta etapa: Cesareia de Filipe estava
 * sobre Tel Dã (33.2491, 35.6524); o sítio de Banias fica a
 * cerca de 3,8 km a leste (33.2486, 35.6944). Corrigido aqui e
 * nos demais pontos que repetiam a coordenada de Dã para
 * Cesareia de Filipe.
 */

export interface LugarMapa {
  nome: string;
  lat: number;
  lon: number;
  /** Referência exibida, ex.: "Gn 12:6". */
  refLabel: string;
  bookId: string;
  chapter: number;
  verse: number;
  nota: string;
  /** Lado do rótulo no desenho, para não cobrir o vizinho. */
  rotulo?: 'esquerda' | 'direita';
}

export interface MapaTematico {
  id: string;
  titulo: string;
  /** Período com "cerca de" quando aproximado. */
  periodo: string;
  descricao: string;
  /** [lonMin, latMin, lonMax, latMax] do enquadramento. */
  quadro: [number, number, number, number];
  lugares: LugarMapa[];
  /** Rota esquemática: índices dos lugares, na ordem do relato. */
  rota?: number[];
  /** Nome da rota na legenda, quando há rota. */
  rotaNome?: string;
}

const lugar = (
  nome: string,
  lat: number,
  lon: number,
  refLabel: string,
  bookId: string,
  chapter: number,
  verse: number,
  nota: string,
  rotulo?: 'esquerda' | 'direita',
): LugarMapa => ({ nome, lat, lon, refLabel, bookId, chapter, verse, nota, rotulo });

export const MAPAS_TEMATICOS: MapaTematico[] = [
  {
    id: 'mundo-dos-patriarcas',
    titulo: 'O Mundo dos Patriarcas',
    periodo: 'cerca de 2000–1700 a.C.',
    descricao:
      'O Crescente Fértil de Abraão, Isaque e Jacó: da Mesopotâmia a Canaã e ao Egito, pelas estradas dos rios e da costa. A família patriarcal anda entre Ur, Harã e os altares de Canaã, e desce ao Egito em tempo de fome.',
    quadro: [29, 27.5, 49, 39.5],
    rotaNome: 'Migração de Terá e Abraão (esquemática)',
    rota: [0, 1, 2, 3, 4, 5, 6],
    lugares: [
      lugar('Ur dos Caldeus', 30.9625, 46.1031, 'Gn 11:31', 'gen', 11, 31, 'Partida da família de Terá, na baixa Mesopotâmia.'),
      lugar('Harã', 36.8639, 39.0311, 'Gn 12:4', 'gen', 12, 4, 'Onde Abraão ouve o chamado e parte aos 75 anos.'),
      lugar('Damasco', 33.5138, 36.2765, 'Gn 14:15', 'gen', 14, 15, 'Até aqui Abraão persegue os reis que levaram Ló.', 'esquerda'),
      lugar('Siquém', 32.2139, 35.2817, 'Gn 12:6', 'gen', 12, 6, 'Primeiro altar de Abraão em Canaã, junto ao carvalho de Moré.'),
      lugar('Betel', 31.926, 35.222, 'Gn 28:19', 'gen', 28, 19, 'O sonho da escada de Jacó; “casa de Deus”.', 'esquerda'),
      lugar('Hebrom', 31.5326, 35.0998, 'Gn 13:18', 'gen', 13, 18, 'Carvalhos de Manre e a caverna de Macpela.', 'esquerda'),
      lugar('Berseba', 31.2457, 34.8408, 'Gn 21:31', 'gen', 21, 31, 'Poço do juramento de Abraão com Abimeleque.', 'esquerda'),
      lugar('Delta do Egito (Gósen)', 30.8, 31.83, 'Gn 47:6', 'gen', 47, 6, 'Onde a família de Jacó se estabelece com José; região, não ponto exato.'),
      lugar('Padã-Arã', 36.6, 39.6, 'Gn 28:2', 'gen', 28, 2, 'Terra de Labão, para onde Jacó foge e forma família; região da alta Mesopotâmia.'),
    ],
  },
  {
    id: 'exodo-ate-canaa',
    titulo: 'Do Êxodo até Canaã',
    periodo: 'cerca de 1446 ou 1290 a.C. (data debatida)',
    descricao:
      'Da saída do Egito à entrada em Canaã: o mar, o Sinai e a Lei, os quarenta anos do deserto e a travessia do Jordão. O traçado segue as estações nomeadas em Números 33, de forma esquemática; o ponto exato da travessia do mar é debatido e declarado.',
    quadro: [30.5, 27.8, 36.5, 32.6],
    rotaNome: 'Rota tradicional do Êxodo (esquemática)',
    rota: [0, 1, 2, 3, 4, 5, 6],
    lugares: [
      lugar('Delta do Nilo (Gósen)', 30.8, 31.83, 'Êx 12:37', 'exo', 12, 37, 'Saída de Ramessés, na noite da Páscoa; ponto exato debatido.'),
      lugar('Junto ao mar', 30.05, 32.55, 'Êx 14:2', 'exo', 14, 2, 'Acampamento antes da travessia; local debatido entre estudiosos.'),
      lugar('Monte Sinai', 28.5392, 33.975, 'Êx 19:1', 'exo', 19, 1, 'Entrega da Lei; identificação tradicional com o Jebel Musa.'),
      lugar('Cades-Barneia', 30.648, 34.421, 'Nm 13:26', 'num', 13, 26, 'Relato dos espias e a geração do deserto.'),
      lugar('Monte Hor', 30.32, 35.41, 'Nm 20:25', 'num', 20, 25, 'Morte de Arão; identificação tradicional, perto de Petra.'),
      lugar('Monte Nebo', 31.7683, 35.7253, 'Dt 34:1', 'deu', 34, 1, 'Moisés contempla a terra prometida e morre.'),
      lugar('Jericó', 31.8711, 35.4444, 'Js 3:16', 'jos', 3, 16, 'Travessia do Jordão e entrada em Canaã.', 'esquerda'),
      lugar('Hebrom', 31.5326, 35.0998, 'Js 14:13', 'jos', 14, 13, 'Herança de Calebe na conquista.', 'esquerda'),
      lugar('Siquém', 32.2139, 35.2817, 'Js 24:1', 'jos', 24, 1, 'Renovação da aliança sob Josué.'),
    ],
  },
  {
    id: 'terra-das-doze-tribos',
    titulo: 'A Terra das Doze Tribos',
    periodo: 'cerca de 1200–1050 a.C.',
    descricao:
      'A partilha da terra entre as tribos, de Dã a Berseba. Cada nome marca a região da tribo por uma cidade representativa; as fronteiras exatas de Josué 13–19 são descritas em texto e o desenho é esquemático, sem linhas de limite inventadas.',
    quadro: [34.2, 30.9, 36.4, 33.6],
    lugares: [
      lugar('Dã', 33.2491, 35.6524, 'Jz 18:29', 'jui', 18, 29, 'Tribo de Dã no extremo norte; “de Dã a Berseba”.'),
      lugar('Aser · Aco', 32.927, 35.083, 'Jz 1:31', 'jui', 1, 31, 'Costa norte, junto ao Mediterrâneo.', 'esquerda'),
      lugar('Naftali · Hazor', 33.017, 35.568, 'Js 11:10', 'jos', 11, 10, 'Galileia alta, ao redor do mar de Quinerete.'),
      lugar('Zebulom · Nazaré (região)', 32.6996, 35.3035, 'Js 19:10', 'jos', 19, 10, 'Baixa Galileia; cidade representativa da região.', 'esquerda'),
      lugar('Issacar · Jezreel', 32.56, 35.33, 'Js 19:18', 'jos', 19, 18, 'Vale de Jezreel, celeiro do norte.', 'esquerda'),
      lugar('Manassés · Siquém', 32.2139, 35.2817, 'Js 17:7', 'jos', 17, 7, 'Montanhas centrais, dos dois lados do Jordão.'),
      lugar('Efraim · Siló', 32.056, 35.289, 'Js 18:1', 'jos', 18, 1, 'Onde o tabernáculo ficou nos dias dos juízes.', 'esquerda'),
      lugar('Benjamim · Gibeá', 31.823, 35.23, 'Jz 19:14', 'jui', 19, 14, 'Faixa estreita entre Efraim e Judá; terra de Saul.'),
      lugar('Judá · Hebrom', 31.5326, 35.0998, 'Js 15:13', 'jos', 15, 13, 'Montanhas do sul, herança de Calebe.', 'esquerda'),
      lugar('Simeão · Berseba', 31.2457, 34.8408, 'Js 19:2', 'jos', 19, 2, 'Dentro do território de Judá, no Neguebe.', 'esquerda'),
      lugar('Rúben · Hesbom', 31.8, 35.81, 'Nm 32:37', 'num', 32, 37, 'Planalto de Moabe, a leste do mar Morto.'),
      lugar('Gade · Ramote-Gileade', 32.28, 35.99, 'Dt 4:43', 'deu', 4, 43, 'Gileade, a leste do Jordão; identificação aproximada.'),
    ],
  },
  {
    id: 'reino-de-davi-e-salomao',
    titulo: 'Reino de Davi e Salomão',
    periodo: 'cerca de 1010–930 a.C.',
    descricao:
      'O reino unido no seu auge: de Hamate ao ribeiro do Egito, com Jerusalém capital, porto em Eziom-Geber e cidades fortificadas de Salomão. A extensão exata é debatida entre estudiosos; o mapa mostra os lugares nomeados no relato.',
    quadro: [33.5, 28.8, 38.5, 36.2],
    lugares: [
      lugar('Hamate', 35.13, 36.75, '2Sm 8:9', '2sa', 8, 9, 'Rei Toí envia presentes a Davi; fronteira norte do relato.'),
      lugar('Damasco', 33.5138, 36.2765, '2Sm 8:6', '2sa', 8, 6, 'Guarnições de Davi na Síria.', 'esquerda'),
      lugar('Tiro', 33.27, 35.2, '1Rs 5:1', '1re', 5, 1, 'Hirão fornece cedro e artesãos para o templo.', 'esquerda'),
      lugar('Hazor', 33.017, 35.568, '1Rs 9:15', '1re', 9, 15, 'Cidade fortificada por Salomão no norte.'),
      lugar('Megido', 32.5853, 35.1844, '1Rs 9:15', '1re', 9, 15, 'Fortaleza e estábulos de Salomão no vale.', 'esquerda'),
      lugar('Gezer', 31.86, 34.92, '1Rs 9:16', '1re', 9, 16, 'Dote da filha de Faraó, reconstruída por Salomão.', 'esquerda'),
      lugar('Jerusalém', 31.7767, 35.2345, '2Sm 5:7', '2sa', 5, 7, 'Capital de Davi e do templo de Salomão.'),
      lugar('Hebrom', 31.5326, 35.0998, '2Sm 2:11', '2sa', 2, 11, 'Primeira capital de Davi sobre Judá.', 'esquerda'),
      lugar('Gaza', 31.5, 34.47, '1Rs 4:24', '1re', 4, 24, 'Limite costeiro do domínio de Salomão.', 'esquerda'),
      lugar('Eziom-Geber (Elate)', 29.55, 34.98, '1Rs 9:26', '1re', 9, 26, 'Porto dos navios de Salomão no mar Vermelho.'),
    ],
  },
  {
    id: 'profetas-de-israel-e-juda',
    titulo: 'Profetas de Israel e Judá',
    periodo: 'cerca de 870–460 a.C.',
    descricao:
      'Onde os profetas falaram: do Carmelo de Elias a Tecoá de Amós, de Anatote de Jeremias ao exílio junto ao rio Quebar. Cada ponto é a cidade do profeta ou do seu ministério nomeado no texto.',
    quadro: [33.8, 30.6, 49.5, 37.2],
    lugares: [
      lugar('Monte Carmelo', 32.733, 35.042, '1Rs 18:19', '1re', 18, 19, 'Elias e os profetas de Baal.', 'esquerda'),
      lugar('Samaria', 32.2764, 35.1908, '1Rs 16:24', '1re', 16, 24, 'Capital do norte, alvo de Oseias e Amós.', 'esquerda'),
      lugar('Jerusalém', 31.7767, 35.2345, 'Is 1:1', 'isa', 1, 1, 'Isaías, Miqueias, Sofonias e Jeremias profetizam aqui.'),
      lugar('Anatote', 31.82, 35.26, 'Jr 1:1', 'jer', 1, 1, 'Cidade sacerdotal de Jeremias.'),
      lugar('Tecoá', 31.63, 35.21, 'Am 1:1', 'amo', 1, 1, 'Amós, boieiro de Tecoá, enviado ao norte.', 'esquerda'),
      lugar('Moresete-Gate', 31.61, 34.89, 'Mq 1:1', 'miq', 1, 1, 'Cidade de Miqueias, na Sefelá.', 'esquerda'),
      lugar('Nínive', 36.3594, 43.1528, 'Jn 3:3', 'jon', 3, 3, 'Jonas prega à capital assíria; Naum anuncia sua queda.'),
      lugar('Babilônia', 32.5364, 44.4208, 'Ez 1:1', 'eze', 1, 1, 'Ezequiel junto ao rio Quebar e Daniel na corte; região do exílio.'),
      lugar('Susa', 32.19, 48.26, 'Dn 8:2', 'dan', 8, 2, 'Visão de Daniel e corte de Ester e Neemias.', 'esquerda'),
    ],
  },
  {
    id: 'imperios-assirio-e-babilonico',
    titulo: 'Impérios Assírio e Babilônico',
    periodo: 'cerca de 745–539 a.C.',
    descricao:
      'As duas potências que levaram Israel e Judá ao exílio: a Assíria de Nínive, que tomou Samaria cerca de 722 a.C., e a Babilônia de Nabucodonosor, que destruiu Jerusalém cerca de 586 a.C.',
    quadro: [29.5, 28.5, 49, 38.5],
    lugares: [
      lugar('Nínive', 36.3594, 43.1528, '2Rs 19:36', '2re', 19, 36, 'Capital assíria de Senaqueribe.'),
      lugar('Assur', 35.46, 43.26, 'Is 10:5', 'isa', 10, 5, 'Cidade antiga da Assíria, às margens do Tigre.', 'esquerda'),
      lugar('Carquemis', 36.83, 38.02, 'Jr 46:2', 'jer', 46, 2, 'Batalha cerca de 605 a.C.: Babilônia vence o Egito.', 'esquerda'),
      lugar('Hamate', 35.13, 36.75, '2Rs 25:21', '2re', 25, 21, 'Para onde foram levados os chefes de Judá.', 'esquerda'),
      lugar('Damasco', 33.5138, 36.2765, '2Rs 16:9', '2re', 16, 9, 'Tomada pela Assíria cerca de 732 a.C.', 'esquerda'),
      lugar('Samaria', 32.2764, 35.1908, '2Rs 17:5', '2re', 17, 5, 'Cai diante da Assíria cerca de 722 a.C.', 'esquerda'),
      lugar('Jerusalém', 31.7767, 35.2345, '2Rs 25:8', '2re', 25, 8, 'Destruída pela Babilônia cerca de 586 a.C.'),
      lugar('Tiro', 33.27, 35.2, 'Ez 26:2', 'eze', 26, 2, 'Cerco babilônico de treze anos, segundo Ezequiel.', 'esquerda'),
      lugar('Mênfis (Egito)', 29.85, 31.25, 'Jr 46:14', 'jer', 46, 14, 'Egito derrotado e depois invadido pela Babilônia.'),
      lugar('Babilônia', 32.5364, 44.4208, '2Rs 24:15', '2re', 24, 15, 'Capital de Nabucodonosor, destino dos exilados.'),
    ],
  },
  {
    id: 'jerusalem-tempos-de-jesus',
    titulo: 'Jerusalém: Tempos de Jesus',
    periodo: 'cerca de 30 d.C.',
    descricao:
      'A cidade da última semana: o templo, o monte das Oliveiras, Getsêmani e Betânia. Os pontos seguem as identificações tradicionais, declaradas como tais onde o local exato é debatido, como o Gólgota e o cenáculo.',
    quadro: [35.205, 31.752, 35.285, 31.8],
    rotaNome: 'Entrada e última semana (esquemática)',
    rota: [0, 1, 2, 3, 4],
    lugares: [
      lugar('Betânia', 31.771, 35.261, 'Jo 11:1', 'joa', 11, 1, 'Casa de Marta, Maria e Lázaro.'),
      lugar('Betfagé (região)', 31.778, 35.245, 'Mt 21:1', 'mat', 21, 1, 'Onde o jumentinho é buscado; localização aproximada.'),
      lugar('Monte das Oliveiras', 31.779, 35.243, 'Lc 19:37', 'luc', 19, 37, 'Descida da entrada triunfal.'),
      lugar('Getsêmani', 31.779, 35.239, 'Mt 26:36', 'mat', 26, 36, 'Jardim da agonia, ao pé do monte; sítio tradicional.', 'esquerda'),
      lugar('Templo', 31.778, 35.235, 'Mc 11:15', 'mar', 11, 15, 'Esplanada do templo de Herodes.', 'esquerda'),
      lugar('Tanque de Betesda', 31.781, 35.236, 'Jo 5:2', 'joa', 5, 2, 'Cura do paralítico, junto à porta das Ovelhas.'),
      lugar('Gólgota (tradicional)', 31.778, 35.229, 'Jo 19:17', 'joa', 19, 17, 'Local tradicional da crucificação; identificação debatida.', 'esquerda'),
      lugar('Cenáculo (Sião)', 31.771, 35.229, 'At 1:13', 'ato', 1, 13, 'Sala alta tradicional da última ceia e de Pentecostes.', 'esquerda'),
      lugar('Tanque de Siloé', 31.77, 35.235, 'Jo 9:7', 'joa', 9, 7, 'Onde o cego de nascença se lava.'),
      lugar('Cidade de Davi', 31.773, 35.235, 'Lc 2:11', 'luc', 2, 11, 'Colina original da cidade, ao sul do templo.'),
    ],
  },
  {
    id: 'ministerio-de-jesus',
    titulo: 'Ministério de Jesus',
    periodo: 'cerca de 27–30 d.C.',
    descricao:
      'Da Galileia a Jerusalém: Nazaré, Cafarnaum e as aldeias do lago, a subida pelas aldeias samaritanas e a última viagem pelo vale do Jordão. Cesareia de Filipe aparece na coordenada corrigida de Banias.',
    quadro: [34.6, 31.2, 36.1, 33.7],
    rotaNome: 'Galileia a Jerusalém (esquemática)',
    rota: [2, 3, 4, 5, 6, 7, 8],
    lugares: [
      lugar('Belém', 31.7054, 35.2024, 'Lc 2:4', 'luc', 2, 4, 'Nascimento de Jesus.', 'esquerda'),
      lugar('Cesareia Marítima', 32.5, 34.892, 'At 10:1', 'ato', 10, 1, 'Capital romana da província, casa de Cornélio.', 'esquerda'),
      lugar('Nazaré', 32.6996, 35.3035, 'Lc 4:16', 'luc', 4, 16, 'Infância e leitura de Isaías na sinagoga.', 'esquerda'),
      lugar('Caná', 32.746, 35.339, 'Jo 2:1', 'joa', 2, 1, 'Primeiro sinal: água tornada vinho.'),
      lugar('Cafarnaum', 32.8803, 35.5753, 'Mt 4:13', 'mat', 4, 13, 'Base do ministério na Galileia.'),
      lugar('Betsaida', 32.91, 35.63, 'Mc 8:22', 'mar', 8, 22, 'Aldeia de Pedro, André e Filipe.'),
      lugar('Cesareia de Filipe', 33.2486, 35.6944, 'Mt 16:13', 'mat', 16, 13, 'Confissão de Pedro; sítio de Banias, coordenada corrigida.'),
      lugar('Sicar (Siquém)', 32.2139, 35.2817, 'Jo 4:5', 'joa', 4, 5, 'Conversa com a mulher samaritana junto ao poço de Jacó.'),
      lugar('Jericó', 31.8711, 35.4444, 'Lc 19:1', 'luc', 19, 1, 'Zaqueu e o cego Bartimeu.'),
      lugar('Jerusalém', 31.7767, 35.2345, 'Lc 19:28', 'luc', 19, 28, 'Entrada, cruz e ressurreição.'),
      lugar('Sidom', 33.56, 35.37, 'Mc 7:24', 'mar', 7, 24, 'Região de Tiro e Sidom, a mulher siro-fenícia.', 'esquerda'),
    ],
  },
  {
    id: 'primeiras-viagens-apostolos',
    titulo: 'Primeiras Viagens: Apóstolos',
    periodo: 'cerca de 33–49 d.C.',
    descricao:
      'A palavra sai de Jerusalém: Samaria, a estrada de Gaza, Lida, Jope, Cesareia, Damasco e Antioquia, onde os discípulos são chamados cristãos pela primeira vez.',
    quadro: [33.8, 30.4, 37.2, 37],
    rotaNome: 'Expansão de Atos 8–11 (esquemática)',
    rota: [0, 1, 2, 3, 4, 5, 6],
    lugares: [
      lugar('Jerusalém', 31.7767, 35.2345, 'At 1:8', 'ato', 1, 8, 'Pentecostes e a igreja mãe.'),
      lugar('Samaria', 32.2764, 35.1908, 'At 8:5', 'ato', 8, 5, 'Filipe prega e a cidade se alegra.', 'esquerda'),
      lugar('Estrada de Gaza', 31.6, 34.65, 'At 8:26', 'ato', 8, 26, 'Filipe e o eunuco etíope; trecho de estrada, não cidade.', 'esquerda'),
      lugar('Azoto', 31.8, 34.65, 'At 8:40', 'ato', 8, 40, 'Filipe anuncia até Cesareia pela costa.', 'esquerda'),
      lugar('Lida', 31.95, 34.89, 'At 9:32', 'ato', 9, 32, 'Pedro cura Eneias.', 'esquerda'),
      lugar('Jope', 32.05, 34.75, 'At 9:36', 'ato', 9, 36, 'Dorcas ressuscitada; visão de Pedro.', 'esquerda'),
      lugar('Cesareia Marítima', 32.5, 34.892, 'At 10:1', 'ato', 10, 1, 'Cornélio, primeiro gentio batizado.', 'esquerda'),
      lugar('Damasco', 33.5138, 36.2765, 'At 9:3', 'ato', 9, 3, 'Conversão de Saulo no caminho.'),
      lugar('Antioquia da Síria', 36.2021, 36.1606, 'At 11:26', 'ato', 11, 26, 'Primeira igreja gentílica; “cristãos” pela primeira vez.'),
    ],
  },
  {
    id: 'viagens-de-paulo',
    titulo: 'Viagens de Paulo',
    periodo: 'cerca de 46–62 d.C.',
    descricao:
      'As três viagens missionárias e a viagem a Roma, com as paradas principais de Atos. A linha é esquemática e junta os percursos; cada viagem tem o seu traçado próprio no Atlas, parada por parada.',
    quadro: [11, 30.5, 37.5, 42.5],
    rotaNome: 'Paradas principais (esquemática)',
    rota: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    lugares: [
      lugar('Antioquia da Síria', 36.2021, 36.1606, 'At 13:1', 'ato', 13, 1, 'Igreja que envia Paulo e Barnabé.'),
      lugar('Pafos (Chipre)', 34.757, 32.409, 'At 13:6', 'ato', 13, 6, 'O procônsul Sérgio Paulo crê.', 'esquerda'),
      lugar('Antioquia da Pisídia', 38.297, 31.187, 'At 13:14', 'ato', 13, 14, 'Sermão na sinagoga da Galácia.'),
      lugar('Listra', 37.58, 32.35, 'At 14:8', 'ato', 14, 8, 'Cura do coxo e apedrejamento de Paulo.'),
      lugar('Trôade', 39.754, 26.156, 'At 16:8', 'ato', 16, 8, 'Visão do macedônio: “Passa à Macedônia”.', 'esquerda'),
      lugar('Filipos', 41.0128, 24.2861, 'At 16:12', 'ato', 16, 12, 'Lídia, a prisão e o carcereiro.'),
      lugar('Tessalônica', 40.6401, 22.9444, 'At 17:1', 'ato', 17, 1, 'Três sábados na sinagoga.', 'esquerda'),
      lugar('Atenas', 37.9715, 23.7257, 'At 17:15', 'ato', 17, 15, 'Discurso no Areópago.', 'esquerda'),
      lugar('Corinto', 37.9061, 22.8794, 'At 18:1', 'ato', 18, 1, 'Um ano e meio ensinando a palavra.', 'esquerda'),
      lugar('Éfeso', 37.9411, 27.3419, 'At 19:1', 'ato', 19, 1, 'Dois anos na escola de Tirano.'),
      lugar('Jerusalém', 31.7767, 35.2345, 'At 21:17', 'ato', 21, 17, 'Prisão no templo e defesa diante do povo.'),
      lugar('Malta', 35.95, 14.39, 'At 28:1', 'ato', 28, 1, 'Naufrágio a caminho de Roma.', 'esquerda'),
      lugar('Roma', 41.8902, 12.4922, 'At 28:16', 'ato', 28, 16, 'Dois anos pregando na capital do império.'),
    ],
  },
  {
    id: 'imperio-romano',
    titulo: 'O Império Romano',
    periodo: 'cerca de 30–100 d.C.',
    descricao:
      'O mundo do Novo Testamento sob Roma: estradas, mares e cidades das cartas. O desenho mostra as cidades nomeadas nos escritos apostólicos, sem fronteira de província inventada.',
    quadro: [-6, 28, 42, 52],
    lugares: [
      lugar('Roma', 41.8902, 12.4922, 'At 28:16', 'ato', 28, 16, 'Capital do império; carta aos Romanos.'),
      lugar('Londres (Britânia)', 51.51, -0.13, 'At 1:8', 'ato', 1, 8, 'Limite noroeste do império no século I; sem visita apostólica registrada.', 'esquerda'),
      lugar('Lião (Gália)', 45.76, 4.83, 'At 18:2', 'ato', 18, 2, 'Gália romana, terra de Áquila e Priscila segundo a tradição; cidade representativa.', 'esquerda'),
      lugar('Tarragona (Hispânia)', 41.12, 1.25, 'Rm 15:24', 'rom', 15, 24, 'Paulo planeja ir à Hispânia; cidade representativa da província.', 'esquerda'),
      lugar('Corinto', 37.9061, 22.8794, '1Co 1:2', '1co', 1, 2, 'Capital da Acaia; duas cartas.'),
      lugar('Atenas', 37.9715, 23.7257, 'At 17:15', 'ato', 17, 15, 'Cidade da filosofia grega.'),
      lugar('Éfeso', 37.9411, 27.3419, 'Ef 1:1', 'efe', 1, 1, 'Capital da Ásia; carta e as sete igrejas.'),
      lugar('Bizâncio', 41.01, 28.98, 'At 16:7', 'ato', 16, 7, 'Porta entre Europa e Ásia; cidade representativa da região.', 'esquerda'),
      lugar('Tarso', 36.92, 34.9, 'At 9:11', 'ato', 9, 11, 'Cidade natal de Paulo, na Cilícia.', 'esquerda'),
      lugar('Antioquia da Síria', 36.2021, 36.1606, 'At 11:26', 'ato', 11, 26, 'Terceira cidade do império e base missionária.'),
      lugar('Jerusalém', 31.7767, 35.2345, 'At 2:5', 'ato', 2, 5, 'Província da Judeia, destruída cerca de 70 d.C.'),
      lugar('Alexandria', 31.2, 29.92, 'At 18:24', 'ato', 18, 24, 'Terra de Apolo e da tradução grega das Escrituras.', 'esquerda'),
      lugar('Pafos (Chipre)', 34.757, 32.409, 'At 13:6', 'ato', 13, 6, 'Sede do procônsul de Chipre.', 'esquerda'),
    ],
  },
];
