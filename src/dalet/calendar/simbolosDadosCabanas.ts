import { dimensoes, r, type SimboloFesta } from './simbolosTipos';

/**
 * Publicação V — símbolos do grupo de Cabanas (lote 7,
 * 19 dez 2026). Seis símbolos conforme a lista pedida:
 * cabanas, ramos, luz, descanso, alegria e peregrinação.
 * Bíblia como fonte primária; iluminação festiva e libação
 * de água são declaradas como tradição do Segundo Templo,
 * não como texto de Levítico 23. Zacarias 14 e Apocalipse
 * 21 são apresentados sem calendário profético inventado.
 */

export const SIMBOLOS_CABANAS: SimboloFesta[] = [
  {
    id: 'cabanas',
    nome: 'Cabanas',
    original: 'סֻכּוֹת · סֻכָּה',
    transliteracao: 'sukkot, singular sukká (pronúncia: su-kót; su-ká)',
    festas: 'Tabernáculos (Sukkot), sete dias mais o oitavo dia de assembleia solene',
    simbolismo: 'Tabernáculo',
    dimensoes: dimensoes([
      'Levítico 23:42–43 manda todo natural de Israel habitar em cabanas por sete dias, para que as gerações saibam que Deus fez Israel habitar em cabanas quando o tirou do Egito. A festa cai quando a colheita já foi recolhida (Levítico 23:39), de modo que a moradia frágil, no auge da abundância, lembra dependência e não solidez da casa.',
      'Depois do exílio, Neemias 8:16–17 registra cabanas feitas nos telhados, nos pátios e nas praças, com grande alegria, como não se fazia desde os dias de Josué. Esdras 3:4 também registra a celebração da festa conforme o escrito, e o Salmo 27:5 usa a cabana como imagem do esconderijo de Deus em dia de adversidade.',
      'Amós 9:11 promete levantar o tabernáculo caído de Davi, e Isaías 4:5–6 imagina um dossel e uma cabana de sombra sobre a glória de Sião restaurada. Zacarias 14:16–19 imagina as nações subindo ano a ano a Jerusalém para celebrar Tabernáculos, com a chuva ligada à subida, sem que o texto date esse quadro num calendário profético.',
      'João 7:2 situa Jesus em Jerusalém durante a Festa dos Tabernáculos, quando os irmãos o pressionam a se manifestar. João 1:14 diz que o Verbo se fez carne e “habitou” entre nós com vocabulário de armar tenda, e em Mateus 17:4 é Pedro quem propõe fazer três tendas na transfiguração, proposta humana que o texto não transforma em ordem.',
      'Hebreus 11:9–10 apresenta Abraão morando em tendas com Isaque e Jacó, esperando a cidade que tem fundamentos, cujo arquiteto e construtor é Deus. Paulo chama o corpo presente de tenda terrestre em 2 Coríntios 5:1–4, e 2 Pedro 1:13–14 usa tabernáculo para a vida corporal prestes a ser deixada.',
      'Apocalipse 7:15 diz que o que está sentado no trono estenderá o seu tabernáculo sobre os que o servem dia e noite no templo. Apocalipse 21:3 fecha o arco: “Eis aqui o tabernáculo de Deus com os homens, pois com eles habitará”, com o fim das lágrimas no versículo seguinte, sem afirmar data nem festa anual para essa consumação.',
      'A relação cristológica mais fundamentada é a de João 1:14: em Cristo, a presença de Deus arma a sua tenda entre o povo, como a cabana lembrava a presença no deserto. Isso é correspondência de vocabulário e de tema, não prova de que algum acontecimento da vida de Jesus deva ser datado pela festa.',
      'Explícito no texto: a memória do deserto e da colheita em Levítico 23, o cenário da festa em João 7 e a linguagem do tabernáculo em Apocalipse 21. Interpretação posterior: a libação de água e a iluminação festiva são tradição do Segundo Templo declarada como tradição, e hipóteses como datar o nascimento de Jesus em Tabernáculos ou montar um calendário profético a partir de Zacarias 14 não são afirmações da Bíblia.',
    ]),
    conexoes: [
      {
        para: 'peregrinacao',
        texto:
          'A cabana guarda a memória da jornada: quem sobe à festa volta a morar como peregrino, como Israel no deserto.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 43, 'Levítico 23:42–43 — cabanas e memória do Êxodo'),
          r('deu', 'Deuteronômio', 16, 16, 'Deuteronômio 16:16 — as três subidas do ano'),
        ],
      },
      {
        para: 'descanso',
        texto:
          'A semana das cabanas é emoldurada por descanso solene no primeiro e no oitavo dia, dentro do próprio texto da festa.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 39, 'Levítico 23:39 — descanso no primeiro e no oitavo dia'),
          r('lev', 'Levítico', 23, 35, 'Levítico 23:35 — santa convocação, sem trabalho servil'),
        ],
      },
      {
        para: 'alegria',
        texto:
          'Morar na cabana e alegrar-se perante o Senhor são ordens da mesma festa, repetidas em Deuteronômio e vividas em Neemias 8.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — alegria por sete dias'),
          r('nee', 'Neemias', 8, 17, 'Neemias 8:17 — mui grande alegria nas cabanas'),
        ],
      },
    ],
  },
  {
    id: 'ramos',
    nome: 'Ramos',
    original: 'כַּפֹּת תְּמָרִים',
    transliteracao:
      'kapót temarím, ramos de palmeira (pronúncia: ka-pót te-ma-rím); lulav é termo posterior da tradição para o ramo e o feixe',
    festas: 'Tabernáculos; ramos de palmeira também na entrada de Jesus em Jerusalém, fora de Sukkot',
    dimensoes: dimensoes([
      'Levítico 23:40 manda tomar no primeiro dia o fruto de árvore formosa, ramos de palmeira, ramos de árvores frondosas e salgueiros do ribeiro, e alegrar-se perante o Senhor por sete dias. O texto manda tomar e alegrar-se; não descreve feixe amarrado nem gestos de agitar, que pertencem ao desenvolvimento posterior da tradição.',
      'Em Neemias 8:15–16 o povo busca ramos de oliveira, murta, palmeira e árvores frondosas para fazer as cabanas nos telhados e nas praças. Fora da festa, a palmeira vira imagem de vigor e retidão, como no Salmo 92:12, onde o justo floresce como a palmeira.',
      'Os profetas não desenvolvem o ramo festivo como instituição, e isso deve ser dito com honestidade. O que eles oferecem são imagens de vegetação restaurada, como as árvores junto ao rio em Ezequiel 47:12, cujas folhas servem de remédio, e Zacarias 14, que fala da festa das nações sem mencionar ramos.',
      'Na entrada em Jerusalém, a multidão toma ramos de palmeira e clama “Hosana” em João 12:13, enquanto Mateus 21:8 fala de ramos cortados das árvores espalhados pelo caminho. Isso acontece às portas da Páscoa (João 12:1, 12), não em Tabernáculos, e a semelhança de gesto não deve apagar a diferença de festa.',
      'As cartas não prescrevem repetir o gesto dos ramos em nenhuma festa. A imagem vegetal que Paulo desenvolve é outra: em Romanos 11:17–24 os ramos naturais e os enxertados falam da relação entre Israel e os gentios na oliveira, não do rito de Sukkot.',
      'Apocalipse 7:9 mostra uma multidão incontável de todas as nações, de vestes brancas e palmas nas mãos, diante do trono e do Cordeiro. Apocalipse 22:2 volta à árvore da vida, que dá fruto mês a mês e cujas folhas são para a cura das nações, sem declarar que a cena seja uma celebração de Tabernáculos no céu.',
      'Os ramos na entrada de Jesus aclamam o rei que vem humilde, na linha de Zacarias 9:9 citado pelos evangelistas. Em Apocalipse 7 as palmas estão nas mãos dos que atribuem a salvação a Deus e ao Cordeiro, de modo que a vitória celebrada é a dele, não a da multidão.',
      'Explícito no texto: tomar ramos e alegrar-se em Levítico 23:40, fazer cabanas com ramos em Neemias 8 e aclamar com palmas em João 12. Interpretação posterior: o feixe amarrado do lulav com o etrog e os gestos de agitar são tradição judaica declarada como tradição, e ler Apocalipse 7 como Sukkot celestial é interpretação possível, não declaração do texto.',
    ]),
    conexoes: [
      {
        para: 'cabanas',
        texto:
          'Os ramos tomados no primeiro dia e os ramos buscados para construir as cabanas ligam gesto e moradia na mesma semana.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — tomar os ramos no primeiro dia'),
          r('nee', 'Neemias', 8, 16, 'Neemias 8:15–16 — ramos para fazer as cabanas'),
        ],
      },
      {
        para: 'alegria',
        texto:
          'Em Levítico, tomar os ramos e alegrar-se perante o Senhor são uma só ordem; Neemias registra o resultado como mui grande alegria.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — ramos e alegria por sete dias'),
          r('nee', 'Neemias', 8, 17, 'Neemias 8:17 — mui grande alegria'),
        ],
      },
      {
        para: 'frutos',
        texto:
          'Fruto e ramos aparecem juntos na mão do celebrante em Levítico e voltam juntos na árvore da vida, com fruto e folhas para as nações.',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — fruto da árvore formosa e ramos'),
          r('apo', 'Apocalipse', 22, 2, 'Apocalipse 22:2 — fruto e folhas da árvore da vida'),
        ],
      },
    ],
  },
  {
    id: 'luz',
    nome: 'Luz',
    original: 'אוֹר · φῶς',
    transliteracao: 'or (pronúncia: ór); grego phōs (pronúncia: fós)',
    festas:
      'Tabernáculos, pela iluminação festiva como tradição do Segundo Templo; Dedicação (Hanucá) como festa posterior de luzes',
    simbolismo: 'Luz e Trevas',
    dimensoes: dimensoes([
      'Levítico 23 não prescreve candelabros para Tabernáculos: a luz, na Torá, nasce com a palavra criadora de Gênesis 1:3 e guia a peregrinação na coluna de fogo que alumia a noite em Êxodo 13:21–22. No santuário, o azeite puro mantém a lâmpada acesa continuamente diante do Senhor (Êxodo 27:20–21).',
      'O Salmo 27:1 confessa “o Senhor é a minha luz e a minha salvação”, e o Salmo 119:105 chama a palavra de lâmpada para os pés e luz para o caminho. A luz, aqui, é presença que protege e direção que se pisa, não enfeite de festa.',
      'Isaías 9:2 anuncia que o povo que andava em trevas viu uma grande luz, e Isaías 42:6 apresenta o Servo como luz para as nações. Zacarias 14:7, no quadro do reinado do Senhor sobre a terra, diz que ao cair da tarde haverá luz, sem transformar a imagem em data de calendário.',
      'João 8:12 traz a declaração “Eu sou a luz do mundo”, dita no contexto da festa narrada em João 7–8, e João 1:9 apresenta a luz verdadeira que ilumina todo homem. Lucas 2:32 chama o menino Jesus de luz para revelação dos gentios, e Mateus 5:14–16 chama os discípulos de luz do mundo com luz derivada, para que o Pai seja glorificado.',
      'Paulo diz em 2 Coríntios 4:6 que Deus resplandeceu nos corações para iluminação do conhecimento da glória de Deus na face de Cristo. Efésios 5:8–14 manda andar como filhos da luz e expõe as obras das trevas, e 1 João 1:5–7 fundamenta a comunhão na confissão de que Deus é luz e nele não há treva nenhuma.',
      'Apocalipse 21:23 diz que a cidade não precisa de sol nem de lua, porque a glória de Deus a ilumina e o Cordeiro é a sua lâmpada. Apocalipse 22:5 completa: não haverá mais noite, e o Senhor Deus os iluminará, num quadro de consumação que não é apresentado como festa anual datada.',
      'A relação cristológica é declaração do próprio Jesus em João 8:12 e João 9:5, não semelhança inventada depois. Cristo não apenas aponta para a luz nem apenas a carrega: ele se apresenta como a luz, enquanto os discípulos brilham por participação e testemunho.',
      'Explícito no texto: a luz da criação e da coluna de fogo, a promessa de Isaías e a declaração de João 8. Interpretação posterior e tradição declarada: a iluminação do pátio das mulheres com grandes candelabros é tradição do Segundo Templo descrita na Mishná, não texto de Levítico 23, e as luzes da Dedicação pertencem a festa posterior ao Sinai.',
    ]),
    conexoes: [
      {
        para: 'fogo',
        texto:
          'A coluna de fogo que alumia a noite do deserto e a luz declarada por Jesus ligam presença que guia no caminho e presença que revela.',
        nivel: 2,
        referencias: [
          r('exo', 'Êxodo', 13, 21, 'Êxodo 13:21–22 — coluna de fogo para alumiar'),
          r('joa', 'João', 8, 12, 'João 8:12 — Eu sou a luz do mundo'),
        ],
      },
      {
        para: 'cabanas',
        texto:
          'A declaração da luz é dita no cenário de Tabernáculos que João 7 nomeia, diante do povo reunido para a festa das cabanas.',
        nivel: 2,
        referencias: [
          r('joa', 'João', 7, 2, 'João 7:2 — a Festa dos Tabernáculos estava próxima'),
          r('joa', 'João', 8, 12, 'João 8:12 — a luz do mundo'),
        ],
      },
      {
        para: 'peregrinacao',
        texto:
          'Luz é direção para quem anda: a coluna guia a marcha do povo e a palavra é lâmpada para os pés no caminho.',
        nivel: 2,
        referencias: [
          r('exo', 'Êxodo', 13, 21, 'Êxodo 13:21–22 — luz que guia a jornada'),
          r('sal', 'Salmos', 119, 105, 'Salmo 119:105 — lâmpada para os pés'),
        ],
      },
    ],
  },
  {
    id: 'descanso',
    nome: 'Descanso',
    original: 'שַׁבָּת · מְנוּחָה · κατάπαυσις',
    transliteracao:
      'shabat (pronúncia: sha-bát); menuchá (pronúncia: me-nu-rá); grego katápausis (pronúncia: ka-tá-pau-sis)',
    festas:
      'Sábado semanal; Trombetas, Expiação e Tabernáculos; ano sabático e jubileu',
    dimensoes: dimensoes([
      'O descanso nasce no sétimo dia da criação (Gênesis 2:2–3) e vira mandamento com dois fundamentos: a criação em Êxodo 20:8–11 e a libertação da escravidão em Deuteronômio 5:12–15, para que também o servo e a serva descansem. Levítico 23 abre a lista das festas pelo sábado e marca descanso solene no primeiro e no oitavo dia de Tabernáculos (Levítico 23:3, 39).',
      'Em Êxodo 16 o maná em dobro no sexto dia ensina o povo a parar antes de saber confiar, e Levítico 25 estende o descanso à terra no sétimo ano e à libertação de pessoas e terras no jubileu. O Salmo 95:11 guarda o outro lado da imagem: a geração incrédula não entraria no descanso de Deus.',
      'Isaías 58:13–14 chama o sábado de delícia e promete deleite no Senhor a quem o guarda, enquanto Jeremias 17:21–27 e Ezequiel 20:12 tratam o sábado como sinal da aliança entre Deus e Israel. Os profetas repreendem menos a falta de rito e mais o descanso guardado sem justiça com o próximo.',
      'Jesus declara em Marcos 2:27–28 que o sábado foi feito por causa do homem e que o Filho do Homem é senhor também do sábado. Em Mateus 11:28–30 ele convida os cansados e sobrecarregados a receber descanso dele, e em Lucas 4:16–21 lê Isaías 61 na sinagoga, num sábado, anunciando o ano aceitável do Senhor.',
      'Hebreus 4:9–11 afirma que resta um descanso sabático para o povo de Deus e exorta a esforçar-se por entrar nele, descansando das próprias obras como Deus das suas. Colossenses 2:16–17 coloca sábados entre as sombras cujo corpo é Cristo, e Romanos 14:5 trata a estima de dias como questão de consciência diante do Senhor.',
      'Apocalipse 14:13 bem-aventura os mortos que morrem no Senhor, para que descansem dos seus trabalhos e as suas obras os sigam. Apocalipse 21:4 anuncia o fim da morte, do pranto e da dor, sem descrever um ciclo semanal eterno nem datar o descanso final por alguma festa do calendário.',
      'Cristo se apresenta como senhor do sábado e como quem dá o descanso prometido, de modo que a relação não é só de calendário, mas de pessoa. Hebreus 3–4 lê a promessa antiga como ainda aberta e ligada à fé na palavra ouvida, não como simples repetição do ciclo de sete em sete.',
      'Explícito no texto: o mandamento do descanso com seus fundamentos, a palavra de Jesus sobre o sábado e o descanso que resta em Hebreus 4. Interpretação posterior: como cada tradição judaica e cristã guarda o dia, a shemitá e o jubileu é desenvolvimento declarado como tal, e este símbolo não resolve esse debate nem o esconde.',
    ]),
    conexoes: [
      {
        para: 'cabanas',
        texto:
          'A semana das cabanas começa e termina em descanso solene: parar o trabalho emoldura morar na cabana.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 39, 'Levítico 23:39 — descanso no primeiro e no oitavo dia'),
          r('lev', 'Levítico', 23, 42, 'Levítico 23:42 — sete dias nas cabanas'),
        ],
      },
      {
        para: 'alegria',
        texto:
          'Descanso e alegria andam juntos na festa da colheita recolhida, quando o trabalho para e a alegria é partilhada com os dependentes.',
        nivel: 3,
        referencias: [
          r('deu', 'Deuteronômio', 16, 15, 'Deuteronômio 16:14–15 — alegria na festa'),
          r('nee', 'Neemias', 8, 10, 'Neemias 8:10 — a alegria do Senhor é a vossa força'),
        ],
      },
      {
        para: 'peregrinacao',
        texto:
          'O descanso interrompe a jornada e o trabalho incluindo servo, animal e estrangeiro: quem foi libertado não volta a ser escravo do caminho.',
        nivel: 3,
        referencias: [
          r('exo', 'Êxodo', 20, 10, 'Êxodo 20:10 — descanso para todos dentro das portas'),
          r('deu', 'Deuteronômio', 5, 14, 'Deuteronômio 5:14–15 — o servo também descansa'),
        ],
      },
    ],
  },
  {
    id: 'alegria',
    nome: 'Alegria',
    original: 'שִׂמְחָה · χαρά',
    transliteracao: 'simchá (pronúncia: sim-rá); grego chará (pronúncia: kha-rá)',
    festas: 'Tabernáculos por excelência; também Semanas e as festas de peregrinação de Deuteronômio 16',
    dimensoes: dimensoes([
      'Deuteronômio 16:14–15 manda alegrar-se na festa com filho e filha, servo e serva, levita, estrangeiro, órfão e viúva, porque o Senhor abençoou a colheita e o trabalho das mãos. Levítico 23:40 junta a alegria aos ramos por sete dias, de modo que alegria, aqui, é ordem partilhada e não sentimento privado.',
      'Neemias 8:10 declara que a alegria do Senhor é a força do povo, e Neemias 8:17 registra mui grande alegria na celebração das cabanas depois do exílio. O Salmo 100:2 convida a servir ao Senhor com alegria, e Ester 9:22 mostra a alegria de Purim virando envio de porções e dádivas aos pobres.',
      'Isaías 35:10 promete que os resgatados voltarão a Sião com cântico e alegria eterna sobre a cabeça, e Sofonias 3:17 diz que o próprio Deus se alegra sobre o seu povo com cântico. Zacarias 8:19 anuncia que os jejuns do exílio se tornariam gozo, alegria e festas solenes para a casa de Judá.',
      'Lucas 2:10 anuncia grande alegria para todo o povo no nascimento de Jesus, e Lucas 15:7, 10 fala de alegria no céu por um pecador que se arrepende. João 15:11 liga a alegria completa a permanecer em Cristo, e João 16:22 promete uma alegria que ninguém tira.',
      'Gálatas 5:22 coloca a alegria entre o fruto do Espírito, ao lado do amor e da paz, e Filipenses 4:4 manda alegrar-se sempre no Senhor. Romanos 14:17 define o reino de Deus como justiça, paz e alegria no Espírito Santo, não como comida e bebida.',
      'Apocalipse 19:7 convoca: “Alegremo-nos, exultemos e demos-lhe glória”, porque são chegadas as bodas do Cordeiro. Apocalipse 21:4 promete Deus enxugando toda lágrima, num quadro de consumação que não é apresentado como mais uma festa anual do calendário.',
      'A alegria cristológica nasce de permanecer em Cristo (João 15:11) e passa pela cruz: Hebreus 12:2 diz que, pela alegria que lhe estava proposta, Jesus suportou a cruz. O pastor de Lucas 15 busca a ovelha e convoca os amigos para se alegrarem com ele, imagem do céu que celebra o achado.',
      'Explícito no texto: a ordem de alegrar-se partilhando em Deuteronômio 16, a mui grande alegria de Neemias 8 e o fruto do Espírito em Gálatas 5. Interpretação posterior: a libação de água e a iluminação aumentavam a festa segundo a tradição do Segundo Templo, declarada como tradição, e transformar alegria em obrigação emocional sem lugar para o lamento distorce os salmos e os profetas.',
    ]),
    conexoes: [
      {
        para: 'cabanas',
        texto:
          'A alegria mandada é a alegria das cabanas: sete dias perante o Senhor, com a colheita recolhida e a moradia frágil.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — alegria por sete dias'),
          r('nee', 'Neemias', 8, 17, 'Neemias 8:17 — mui grande alegria'),
        ],
      },
      {
        para: 'frutos',
        texto:
          'A alegria da festa nasce do fruto recolhido e partilhado, como o Salmo 126 canta a colheita com júbilo depois da semeadura em lágrimas.',
        nivel: 2,
        referencias: [
          r('deu', 'Deuteronômio', 16, 15, 'Deuteronômio 16:15 — alegria pela colheita abençoada'),
          r('sal', 'Salmos', 126, 6, 'Salmo 126:5–6 — colher com alegria'),
        ],
      },
      {
        para: 'agua',
        texto:
          'Na tradição do Segundo Templo, a libação de água aumentava a alegria de Sukkot; é nesse cenário que Jesus clama pela água viva, e a libação é declarada tradição, não texto de Levítico.',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — a alegria ordenada da festa'),
          r('joa', 'João', 7, 37, 'João 7:37–39 — rios de água viva'),
        ],
      },
    ],
  },
  {
    id: 'peregrinacao',
    nome: 'Peregrinação',
    original: 'חַג · גֵּר',
    transliteracao:
      'chag, festa de peregrinação (pronúncia: rag); guer, peregrino e estrangeiro residente (pronúncia: guér)',
    festas: 'As três festas de peregrinação: Pães sem Fermento, Semanas e Tabernáculos (Deuteronômio 16:16)',
    dimensoes: dimensoes([
      'Êxodo 23:14–17 manda celebrar festa três vezes no ano e aparecer perante o Senhor, e Deuteronômio 16:16 nomeia as três subidas ao lugar escolhido: Pães sem Fermento, Semanas e Tabernáculos. Ninguém aparece de mãos vazias, e a oferta de cada um é conforme a bênção recebida (Deuteronômio 16:16–17).',
      'Elcana subia de ano em ano a Siló para adorar e sacrificar (1 Samuel 1:3), e os salmos de subida guardam a alegria do caminho, como o Salmo 122:1–2 e o Salmo 84:5–7, onde o vale árido vira lugar de fontes. Em 1 Reis 12:26–30 Jeroboão levanta bezerros em Betel e Dã justamente para o povo não subir a Jerusalém, mostrando o peso político da peregrinação.',
      'Isaías 2:2–3 e Miqueias 4:1–2 imaginam as nações subindo ao monte do Senhor para aprender os seus caminhos e andar nas suas veredas. Zacarias 14:16 imagina os sobreviventes das nações subindo ano a ano para celebrar Tabernáculos, quadro profético que nenhum texto data num calendário de cumprimento.',
      'Lucas 2:41–42 registra os pais de Jesus indo todos os anos a Jerusalém para a Páscoa e levando o menino aos doze anos. João mostra Jesus subindo às festas, como na Páscoa de João 2:13 e em Tabernáculos em João 7:2, 10, onde sobe não publicamente, mas como em oculto.',
      'Hebreus 11:13–16 diz que os patriarcas confessaram ser estrangeiros e peregrinos na terra e buscavam uma pátria melhor, a celestial. Pedro chama os leitores de peregrinos e forasteiros em 1 Pedro 2:11, e Filipenses 3:20 fala da cidadania que está nos céus, sem ordenar subida a Jerusalém.',
      'Apocalipse 21:24–26 mostra as nações andando à luz da cidade e os reis da terra trazendo a ela a sua glória, com as portas nunca fechadas. O movimento das nações em direção à cidade ecoa os profetas, mas o texto não o apresenta como peregrinação anual de Tabernáculos nem lhe atribui data.',
      'Jesus é o peregrino das festas que faz da subida a Jerusalém o caminho da cruz, e Hebreus 13:12–14 chama os leitores a sair a ele fora do arraial, porque aqui não há cidade permanente e busca-se a futura. No caminho de Emaús, em Lucas 24, é o próprio Ressuscitado quem caminha com os discípulos e lhes abre as Escrituras.',
      'Explícito no texto: as três subidas ordenadas na Torá, Jesus presente nas festas e a identidade peregrina do povo de Deus nas cartas. Interpretação posterior: peregrinações cristãs a lugares santos são tradição devocional declarada como tal, não mandamento apostólico, e ler Zacarias 14 e Apocalipse 21 como calendário profético datado é interpretação sem data no texto.',
    ]),
    conexoes: [
      {
        para: 'cabanas',
        texto:
          'Tabernáculos é a terceira subida do ano e, nela, o peregrino volta a morar em cabana, como Israel no deserto.',
        nivel: 1,
        referencias: [
          r('deu', 'Deuteronômio', 16, 16, 'Deuteronômio 16:16 — as três subidas do ano'),
          r('lev', 'Levítico', 23, 43, 'Levítico 23:42–43 — cabanas e memória do Êxodo'),
        ],
      },
      {
        para: 'descanso',
        texto:
          'A jornada do povo de Deus aponta para o descanso que resta: peregrinar e descansar são os dois polos da mesma promessa.',
        nivel: 3,
        referencias: [
          r('heb', 'Hebreus', 4, 9, 'Hebreus 4:9–11 — resta um descanso sabático'),
          r('exo', 'Êxodo', 20, 10, 'Êxodo 20:10 — descanso no sétimo dia'),
        ],
      },
      {
        para: 'luz',
        texto:
          'Quem peregrina precisa de luz no caminho: a coluna de fogo guiava a marcha e a palavra é lâmpada para os pés.',
        nivel: 2,
        referencias: [
          r('exo', 'Êxodo', 13, 21, 'Êxodo 13:21–22 — coluna de fogo que guia'),
          r('sal', 'Salmos', 119, 105, 'Salmo 119:105 — luz para o caminho'),
        ],
      },
    ],
  },
];
