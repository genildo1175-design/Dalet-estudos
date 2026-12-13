/**
 * Fase 4 do comentário clássico, lote 5 (metade) — João 6 inteiro
 * (1–71), João 7 inteiro (1–53) e a complementação de Gill em
 * João 5:43–47, lacuna deixada pelo lote 4.
 *
 * Quatro comentaristas. Recortes: Henry condensado tem seções
 * próprias — em João 6, 1–14 / 15–21 / 22–27 / 28–35 / 36–46 /
 * 47–51 / 52–59 / 60–65 / 66–71; em João 7, 1–13 / 14–24 /
 * 25–30 / 31–36 / 37–39 / 40–53. Clarke, Calvino e Gill
 * comentam versículo a versículo (Calvino, por blocos), sem
 * seções próprias de capítulo; neles usam-se os marcos
 * narrativos: João 6 em 1–15 / 16–21 / 22–27 / 28–40 / 41–51 /
 * 52–59 / 60–71 e João 7 em 1–9 / 10–13 / 14–24 / 25–36 /
 * 37–44 / 45–53. Cobertura contínua, sem buracos nem
 * sobreposição dentro do mesmo autor/capítulo.
 *
 * A lacuna do lote 4 foi completada: Gill em João 5:43–47 foi
 * conferido nesta leva e entra como UMA seção (cap. 5, 43–47),
 * complementando a seção 41–42 já existente, sem sobreposição.
 *
 * Ressalvas honestas:
 * - Clarke não tem nota própria em Jo 6:13, 16, 18, 20, 33, 36,
 *   42, 43 e 58, nem em Jo 7:9, 13, 25, 30, 36 e 47 (os
 *   versículos vizinhos cobrem o assunto). Calvino comenta por
 *   blocos e não tem nota separada em todos os versículos.
 * - As seções curtas de Henry (Jo 6:1–14, 22–27 e 47–51;
 *   Jo 7:25–30 e 31–36) refletem a brevidade do condensado
 *   nesses trechos.
 * - Interpolações editoriais modernas entre parênteses nas
 *   páginas de Gill no Sacred Texts, quando presentes, foram
 *   excluídas e não atribuídas ao autor. Generalizações
 *   polêmicas datadas foram omitidas/neutralizadas quando
 *   dispensáveis, mantendo as posições características de cada
 *   autor (ex.: em Jo 6, a leitura de cada um sobre comer a
 *   carne/beber o sangue e sobre eleição e atração do Pai; em
 *   Jo 7, rios de água viva, a origem de Cristo e Nicodemos).
 *   Notas dos editores antigos não foram atribuídas a Calvino.
 *
 * Fontes (originais em inglês em domínio público, páginas do
 * capítulo abertas e conferidas em 13 dez 2026):
 * - Matthew Henry (1662–1714), comentário CONDENSADO —
 *   BibleStudyTools, transcrição do condensado:
 *   https://www.biblestudytools.com/commentaries/matthew-henry-concise/john/6.html
 *   https://www.biblestudytools.com/commentaries/matthew-henry-concise/john/7.html
 *   A tradução da CPAD é protegida e não foi copiada nem consultada.
 * - Adam Clarke (1762–1832), "Commentary on the Bible" (edição
 *   de 1831) — Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/clarke/joh006.htm
 *   https://archive.sacred-texts.com/bib/cmt/clarke/joh007.htm
 * - João Calvino (1509–1564), comentário de João SÓ na tradução
 *   inglesa antiga da Calvin Translation Society (Edimburgo,
 *   1843–1855; João, trad. William Pringle, 1847) — transcrição
 *   da mesma edição antiga no BibleHub (a identidade com o texto
 *   da CCEL foi conferida no lote 3, em João 2:23–25):
 *   http://biblehub.com/commentaries/calvin/john/6.htm
 *   http://biblehub.com/commentaries/calvin/john/7.htm
 *   Edições e traduções modernas não foram copiadas nem consultadas.
 * - John Gill (1697–1771), "Exposition of the Old and New
 *   Testaments" (NT 1746–1748) — Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/gill/joh006.htm
 *   https://archive.sacred-texts.com/bib/cmt/gill/joh007.htm
 *   https://archive.sacred-texts.com/bib/cmt/gill/joh005.htm
 *   (desta última, conferido o trecho final, 5:43–47.)
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida (CPAD, SBB ou edições
 * modernas não foram copiadas nem consultadas). Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Pendente de integração ao app em classicCommentary.ts (lote 5
 * da Fase 4).
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4F_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Matthew Henry — comentário condensado (seções próprias)
  // ============================================================
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 14,
    textPt:
      'João relata a multiplicação dos pães pela referência dela ao discurso seguinte sobre o pão da vida. Observe-se o efeito do milagre sobre o povo: até os judeus comuns esperavam o Messias como grande Profeta. Os fariseus os desprezavam como quem não conhece a lei, mas eles conheciam mais daquele que é o fim da lei. Contudo, homens podem reconhecer Cristo como esse Profeta e ainda assim fazer ouvidos surdos a ele — admiração pelo sinal não é o mesmo que submissão à palavra dele.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 15, verseEnd: 21,
    textPt:
      'Aqui estavam os discípulos no caminho do dever, e Cristo orando por eles; mesmo assim, estavam em aflição. Pode haver perigos e tribulações do tempo presente onde há interesse em Cristo; nuvens e trevas muitas vezes cercam os filhos da luz e do dia. Eles veem Jesus andando sobre o mar: até as aproximações de conforto e livramento são muitas vezes mal compreendidas e viram ocasião de medo. Nada é mais poderoso para convencer pecadores do que aquela palavra, “eu sou Jesus, a quem persegues”; nada mais poderoso para confortar santos do que esta, “sou eu, não temais”. Se recebemos Cristo Jesus, o Senhor, embora a noite seja escura e o vento forte, podemos consolar-nos: em breve estaremos na margem.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      'Em vez de responder à pergunta de como chegara ali, Jesus censurou o motivo da busca deles. Deve-se empregar o maior empenho em buscar a salvação, no uso dos meios designados; contudo, ela só se busca como dom do Filho do homem. A ele o Pai selou, provando-o ser Deus, e declarou o Filho do homem Filho de Deus com poder. Trabalhar pela comida que permanece é, portanto, buscar em Cristo o que só ele, selado pelo Pai, pode dar.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 35,
    textPt:
      'O exercício constante da fé em Cristo é a parte mais importante e difícil da obediência exigida de nós, pecadores em busca de salvação; capacitados pela graça a viver vida de fé no Filho de Deus, seguem-se disposições santas e serviços aceitáveis. Deus, o Pai, que deu aos pais deles alimento do céu para a vida natural, agora lhes deu o verdadeiro Pão para a salvação das almas. Vir a Jesus e crer nele significam o mesmo. Cristo é para a alma o que o pão é para o corpo: nutre e sustenta a vida espiritual. É o Pão de Deus, que o Pai dá e fez alimento das nossas almas; o pão só nutre pelos poderes de um corpo vivo, mas Cristo é Pão vivo e nutre pelo próprio poder. A doutrina de Cristo crucificado fortalece e consola o crente como sempre. Pão que desceu do céu denota a divindade da pessoa dele e a origem divina de todo bem que nos chega por ele. Digamos com entendimento e fervor: Senhor, dá-nos sempre desse Pão.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 36, verseEnd: 46,
    textPt:
      'A descoberta da culpa, do perigo e do remédio, pelo ensino do Espírito Santo, torna os homens dispostos e alegres em vir, e a entregar tudo o que impede recorrer a ele para a salvação. A vontade do Pai é que nenhum dos que foram dados ao Filho seja rejeitado ou perdido por ele. Ninguém virá até que a graça divina tenha subjugado e em parte mudado o seu coração; por isso, ninguém que vem jamais será lançado fora. O evangelho não encontra ninguém disposto a ser salvo do modo humilhante e santo nele revelado; mas Deus atrai pela sua palavra e pelo Espírito Santo, e o dever do homem é ouvir e aprender — isto é, receber a graça oferecida e consentir com a promessa. Ninguém vira o Pai senão o Filho amado; e os judeus deviam esperar ser ensinados pelo poder interior dele sobre as suas mentes, pela sua palavra e pelos ministros que ele enviou entre eles.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 47, verseEnd: 51,
    textPt:
      'A vantagem do maná era pequena: referia-se só a esta vida; mas o Pão vivo é tão excelente que o homem que dele se alimenta nunca morrerá. Esse pão é a natureza humana de Cristo, que ele tomou para apresentar ao Pai como sacrifício pelos pecados do mundo, a fim de comprar todas as coisas pertencentes à vida e à piedade, para pecadores de toda nação que se arrependem e creem nele.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      'A carne e o sangue do Filho do homem denotam o Redentor na natureza humana: Cristo crucificado e a redenção por ele operada, com todos os benefícios dela — perdão, aceitação diante de Deus, caminho para o trono da graça, promessas da aliança e vida eterna. Chamam-se carne e sangue porque foram comprados pelo partir do corpo e pelo derramar do sangue dele, e porque são comida e bebida para as nossas almas. Comer essa carne e beber esse sangue significam crer em Cristo: participamos dele e dos benefícios dele pela fé. A alma que conhece o seu estado e carências encontra no Redentor, Deus manifesto em carne, tudo o que acalma a consciência e promove verdadeira santidade. Meditar na cruz dá vida a arrependimento, amor e gratidão. Vivemos por ele como o corpo pelo alimento, membros pela cabeça e ramos pela raiz: porque ele vive, nós também viveremos.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 65,
    textPt:
      'A natureza humana de Cristo não estivera antes no céu, mas, sendo Deus e homem, aquela Pessoa maravilhosa verdadeiramente se diz ter descido do céu. O reino do Messias não era deste mundo; e eles deviam entender pela fé o que ele dissera sobre viver espiritualmente dele e da plenitude dele. Como, sem a alma do homem, a carne nada vale, assim, sem o Espírito vivificante de Deus, todas as formas de religião estão mortas e sem valor. Aquele que fez essa provisão para as nossas almas é o único que pode ensinar-nos estas coisas e atrair-nos a Cristo, para vivermos pela fé nele. Recorramos a Cristo, gratos por estar declarado que todo o que está disposto a vir a ele será bem recebido.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 6, verseStart: 66, verseEnd: 71,
    textPt:
      'Quando admitimos pensamentos duros sobre as palavras e obras de Jesus, entramos em tentação que, se o Senhor em misericórdia não impedir, terminará em retrocesso. O coração corrupto faz ocasião de ofensa daquilo que é matéria do maior conforto. Nosso Senhor prometera vida eterna aos seguidores; os discípulos firmaram-se nessa palavra clara e resolveram apegar-se a ele, quando outros se firmaram nas palavras duras e o abandonaram. A doutrina de Cristo é a palavra da vida eterna: devemos viver e morrer por ela; abandoná-lo é abandonar as nossas próprias misericórdias. Eles creram que este Jesus era o Messias prometido aos pais, o Filho do Deus vivo. Tentados a retroceder, lembremos os primeiros princípios e firmemo-nos neles, e a pergunta sondadora: para quem iremos? Só ele pode dar salvação pelo perdão dos pecados, trazendo confiança, conforto e alegria, fazendo fugir medo e desânimo, e abrindo caminho para a felicidade do mundo vindouro.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 13,
    textPt:
      'Os irmãos ou parentes de Jesus ficaram desgostosos ao ver que não havia perspectiva de vantagens mundanas vindas dele. Homens ímpios às vezes se propõem aconselhar os empregados na obra de Deus, mas só aconselham o que parece promover vantagens presentes. O povo divergia sobre a doutrina e os milagres dele, enquanto os que o favoreciam não ousavam declarar abertamente os sentimentos. Os que consideram os pregadores do evangelho enganadores falam alto, ao passo que muitos que os favorecem temem a reprovação de declarar estima por eles.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'Todo ministro fiel pode humildemente adotar as palavras de Cristo: a doutrina dele não é invenção própria, mas vem da palavra de Deus, pelo ensino do Espírito. E, em meio às disputas que perturbam o mundo, se alguém, de qualquer nação, busca fazer a vontade de Deus, saberá se a doutrina é de Deus ou se os homens falam de si mesmos. Só os que odeiam a verdade serão entregues a erros que lhes serão fatais. Certamente era tão conforme ao desígnio do sábado restaurar a saúde ao aflito quanto administrar um rito exterior. Jesus lhes disse que decidissem sobre a conduta dele segundo o sentido espiritual da lei divina. Não devemos julgar ninguém pela aparência exterior, mas pelo valor, e pelos dons e graças do Espírito de Deus neles.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 30,
    textPt:
      'Cristo proclamou em voz alta que eles estavam em erro nos pensamentos sobre a origem dele. Ele foi enviado por Deus, que se mostrou fiel às suas promessas. Essa declaração, de que não conheciam a Deus, com a reivindicação de conhecimento peculiar, provocou os ouvintes, e procuraram prendê-lo; mas Deus pode amarrar as mãos dos homens, embora não lhes mude o coração. A hora dele ainda não chegara, e nenhuma fúria humana pode antecipá-la.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 7, verseStart: 31, verseEnd: 36,
    textPt:
      'Os discursos de Jesus convenceram muitos de que ele era o Messias, mas não tiveram coragem de confessá-lo. É conforto para os que estão no mundo, mas não são do mundo — e por isso são odiados por ele e dele cansados — que não estarão nele sempre, nem por muito tempo. Sendo maus os nossos dias, é bom que sejam poucos. Os dias da vida e da graça não duram muito; e pecadores, na miséria, ficarão contentes com a ajuda que agora desprezam. Os homens disputam sobre tais palavras, mas o acontecimento as explicará.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 39,
    textPt:
      'No último dia da festa dos tabernáculos, os judeus tiravam água e a derramavam diante do Senhor; supõe-se que Cristo aludiu a isso. Se alguém deseja ser verdadeira e eternamente feliz, recorra a Cristo e seja governado por ele. Essa sede significa fortes desejos de bênçãos espirituais, que nada mais pode satisfazer; as influências santificadoras e consoladoras do Espírito Santo eram o sentido das águas a que Jesus chamou a vir e beber. O conforto flui abundante e constantemente como rio, forte para derrubar oposição de dúvidas e medos. Há plenitude em Cristo, graça sobre graça; o Espírito habitando e operando nos crentes é fonte de água viva, da qual fluem riachos que refrescam e limpam. Não esperamos dons miraculosos do Espírito, mas podemos recorrer às suas influências mais comuns e valiosas, que fluíram do Redentor glorificado até esta era e cantos remotos da terra; sejamos ansiosos por fazê-las conhecidas de outros.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 7, verseStart: 40, verseEnd: 53,
    textPt:
      'A malícia dos inimigos de Cristo é sempre contra a razão, e às vezes a sua contenção não se pode explicar. Nunca homem algum falou com aquela sabedoria, poder e graça, aquela clareza convincente e aquela doçura, com que Cristo falou. Ai! Muitos que por um tempo são contidos, e falam muito bem da palavra de Jesus, logo perdem as convicções e prosseguem nos pecados. As pessoas se deixam tolamente levar por motivos exteriores em assuntos de importância eterna, dispostas até a perder-se por moda. Como a sabedoria de Deus muitas vezes escolhe coisas que os homens desprezam, assim a loucura dos homens comumente despreza aqueles que Deus escolheu. O Senhor traz à frente os seus discípulos fracos e tímidos, e às vezes os usa para frustrar os desígnios dos inimigos — como Nicodemos, cuja palavra justa dissolveu a reunião.',
  },

  // ============================================================
  // Adam Clarke — notas versículo a versículo, agrupadas
  // ============================================================
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 15,
    textPt:
      '“Depois destas coisas” é expressão indefinida; o lugar é deserto perto de Betsaida, e Galileia, Genesaré e Tiberíades são o mesmo lago. A Páscoa próxima era a terceira desde o batismo. Filipe, de Betsaida, conhecia a região; a pergunta provava a fé dos discípulos e chamava atenção para o milagre. Duzentos denários eram mais do que possuíam. Cinco pães de cevada eram comida humilde, de um terço do valor do trigo, com dois peixinhos, o que se come com pão; a erva marca a primavera pascal. Um pão para cada mil homens, fora mulheres e crianças, e recolher fragmentos era dever contra desperdício. “Este é verdadeiramente o profeta” de Deuteronômio 18:15: quão perto estavam do reino! Quiseram fazê-lo rei para livrar-se de Herodes e dos romanos; ele se retirou para orar. Sabedoria mundana diria “declara-te rei”, mas Jesus devia morrer pelo pecado do mundo, e nenhum coração se volta a Deus por pompa exterior, só pelo Espírito.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 16, verseEnd: 21,
    textPt:
      'Embarcaram por ordem dele rumo a Betsaida ou Cafarnaum, próximas na mesma margem; a tempestade, provavelmente excitada pelo príncipe das potestades do ar, impediu chegar a qualquer delas, e acabaram em Genesaré. Clarke nota a dificuldade de fixar os lugares e que “passar o mar” pode ser navegação costeira. O barco era pequeno, sem velas utilizáveis na tempestade; remaram vinte e cinco ou trinta estádios, três ou quatro milhas — Josefo dá ao lago quarenta estádios de largura e cento e quarenta de comprimento, Plínio cerca de seis milhas por dezesseis. Ao recebê-lo, o barco chegou imediatamente à terra: chegada súbita narrada como extraordinária e miraculosa. A nota final do capítulo tira lição para obreiros: partir por ordem do Senhor mesmo com vento contrário e remar esperando a aparição dele, mesmo no mar da perseguição; haverá escuridão, ondas altas e vento contrário — remar ainda, pois Jesus aparecerá e o trabalho não será em vão.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      '“Do outro lado” traduz mal: o povo estava junto ao mar, do lado de Betsaida; o grego pode significar “ao lado de”, como em Mateus 4:15. Barcos vieram de Tiberíades, construída por Herodes Antipas em honra de Tibério; nem todos conseguiram barcos, muitos foram a pé a Cafarnaum, onde o discurso foi dito numa sinagoga. “Buscais-me não porque vistes sinais”: embora o milagre dos pães tivesse prova de todos os sentidos, muitos só atenderam ao apetite. A maioria quer bem temporal das mãos de Deus; poucos, bênçãos espirituais. “Trabalhai não pela comida que perece” não é só por ela: cada um seja ativo na ocupação em que a providência o pôs, mas subordinada ao interesse da alma. Quem não trabalha na obra da própria salvação dificilmente entrará no reino; o labor não a compra, mas é o caminho em que Deus escolhe dá-la. Selado pelo Pai: comissionado e achado sem mancha, expiação pelo pecado do mundo.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 40,
    textPt:
      '“Obras de Deus” são obras que Deus aprova; a obra aceitável é render-se à evidência e reconhecê-lo Messias e Salvador. Pedir sinal depois dos pães mostra milagres perdidos em corações fixos no perecível e preconceito. O argumento do maná — Moisés alimentou mais de um milhão por quarenta anos — é refutado: não foi Moisés, mas Deus; não era pão verdadeiro, mas tipo; Deus dera pão infinitamente mais excelente, ele mesmo, cuja doutrina nutre a alma pela fé e cujo corpo seria dado pela vida do mundo. “Eu sou o pão da vida”: quem crê nele como sacrifício expiatório terá culpa apagada e alma purificada. Dados pelo Pai são atraídos e influenciados pelo Espírito que cedem — guiados, não arrastados; quem resistiu perdeu-se. “De modo nenhum lançarei fora” é enfático: penitente, por graves que sejam os crimes, é recebido na casa da misericórdia e posto entre os filhos; gentios tão bem-vindos quanto judeus. Judas pereceu por não cooperar com a graça; Deus não salva ninguém como pedra, mas como ser livre.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 41, verseEnd: 51,
    textPt:
      'Murmuraram porque o discurso provava que ele era infinitamente maior que Moisés e só ele podia dar paz presente e glória eterna. Como é atraído o homem? Clarke cita Agostinho: cada um é atraído pelo que o deleita — erva verde à ovelha, nozes à criança; correm sem ser forçados. Assim Deus mostra carências e o Salvador provido; o pecador perdido, desejando escapar e chegar ao céu, vem a Cristo. Atrair é aliciar, não arrastar, sentido dos melhores escritores gregos. “Todos ensinados por Deus” explica o atrair: Deus ensina o homem a conhecer-se e fugir para a esperança do evangelho, atraindo pelo amor — medo repele, amor atrai; quem só prega terrores da lei não traz pecadores. Ninguém viu o Pai: ele ensina pelo Espírito, com instrução, compreensão e influência do Espírito Santo; só Cristo, no seio do Pai, o viu e revelou. O maná não preservou os pais vivos nem lhes deu vida eterna. “A carne que eu darei” é a vida dele entregue: morte como sacrifício vicário e expiação pelo pecado do mundo, declaração das mais pesadas e verdadeiras do livro de Deus.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      'A dificuldade “como pode dar-nos a sua carne?” é respondida no v. 63. Comer a carne e beber o sangue é participar das bênçãos compradas pelo sangue, paixão e morte violenta dele: como é preciso comer para ser nutrido, é preciso receber a graça e o Espírito de Cristo. Alimento no celeiro do rico não nutre o pobre se não lhe for dado e recebido; assim a fonte de misericórdia não comunicada não salva. Comer e beber, observa Pearce, expressam participar e partilhar, como nas festas do reino e em “beber de um só Espírito”. Não é o sacramento da Ceia: instituída um ano depois; quem não a recebe não perece necessariamente, nem todos que a recebem são salvos — em Corinto muitos pereceram recebendo-a indignamente. “Minha carne é verdadeira comida”: quem recebe a graça merecida pela morte dele é realmente nutrido para a vida eterna, como ele é videira verdadeira e pão verdadeiro. Habitar nele é união íntima como alimento digerido e transformado na substância de quem come; participantes da natureza divina.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 71,
    textPt:
      'Ele tinha muitos discípulos além dos doze. “Duro é este discurso”: quem pode digerir tal doutrina? A mentira suave do mundo costuma ser melhor recebida que a verdade áspera. Conhecer corações provava que era Deus, incapaz de enganar ou ser enganado. Ascender com o mesmo corpo ressuscitado provaria que comer e beber eram figurados: carne e sangue não ficariam entre homens para serem comidos. É o sentido espiritual das palavras que dá vida; comer literalmente não aproveitaria — cautela contra corpo como pão real. Judas e os que partiram agiram por livre vontade, abusando de poder e graça, sem compulsão que lhes tirasse a culpa. Ninguém vem sem ser atraído, nem continua sem permanecer sob influências que Deus só dá a quem não recebe as primeiras graças em vão; Agostinho: não podiam crer porque não queriam. Muitos voltaram, nenhum dos doze. “Quereis também retirar-vos?” é enfático. Pedro: só tu ensinas salvação e conferes vida eterna; cremos pela palavra e sabemos pelos milagres que és o Cristo — alguns manuscritos leem “o Santo de Deus”. Um dos escolhidos era diabo; advertido, Judas poderia ter-se arrependido e sido perdoado.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 9,
    textPt:
      'João salta da Páscoa aos Tabernáculos, seis meses depois, omitindo muito dos outros evangelistas. Ele ficara na Galileia porque na Judeia o matariam e a hora de sofrer não chegara; alguns manuscritos leem “não tinha liberdade” de andar na Judeia. A festa, a 15 de tisri, durava oito dias em cabanas, em memória dos quarenta anos no deserto, com ramos, Hosanas, voltas ao altar e, no oitavo dia, água de Siloé derramada com vinho ao som de Isaías 12 — cerimônia aludida no v. 37; novilhos diminuíam de treze a um e cantavam-se os salmos 113–119. “Irmãos” são parentes em sentido amplo. Supunham que ele buscava reputação como eles, com honra refletindo neles: milagres na Galileia rural rendiam pouco crédito; Jerusalém daria nome. Não o recebiam como Messias, embora profeta eminente. “Meu tempo ainda não chegou” é, para Clarke, negócios a tratar antes de subir; o mundo não os odiava porque esperavam Messias mundano, mas odiava a ele por condenar injustiça, orgulho e ambição. “Ainda não subo” é “não agora”, não falsidade.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 7, verseStart: 10, verseEnd: 13,
    textPt:
      'Despachados os negócios e passado o concurso do caminho, ele também subiu. “Os judeus” que o procuravam são escribas, fariseus e governantes, não habitantes da Judeia; muitos do povo lhe eram favoráveis, mas não ousavam confessá-lo por medo dos governantes. A multidão estava dividida: os que o conheciam melhor diziam “é bom homem”; os que falavam segundo o caráter dado pelos sacerdotes diziam “engana o povo”. Quem falava mal falava alto, tendo os governantes do seu lado; quem falava bem, só em particular. A calúnia e a difamação andam entre as ordens privilegiadas, com mil bocas de bronze, arruinando a reputação dos seguidores de Deus; benevolência e candura só existem por tolerância, e um sussurro em segredo é o máximo permitido a favor de Cristo e dos seus seguidores, cujas leis e máximas condenam um mundo vicioso e o incitam à vingança. Ninguém falava abertamente por medo — não por falta de opinião, mas por tirania dos que governavam.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'No meio da festa ele ensinou, sem atender ritos inventados pelos doutores. O saber judaico era Escrituras e tradições; nele ele excelia como ninguém, penetrando o sentido e mostrando o cumprimento, sem frequentar as escolas — daí o espanto. “Minha doutrina não é minha”: como embaixador que fala palavras de quem o enviou, desvia atenção do ensino humano para o de Deus e se mostra Messias sobre quem repousa o Espírito de sabedoria. Regra de julgamento: quem quer fazer a vontade de Deus aplique a doutrina; se algum preceito contrariar natureza e glória de Deus ou bem dos homens, rejeite-a; se o resumo é amar a Deus de todo o coração e ao próximo como a si mesmo, reconheça o Messias. Buscar glória própria faria falso profeta; buscar só a glória de Deus mostra profeta verdadeiro. Calúnia de violador da lei vinha da cura no sábado; mas circuncidar no sábado exige mais movimento e é menos útil que curar aflito havia trinta e oito anos. Sábado sempre admitiu obras de necessidade e misericórdia. Julgar pela aparência é ficar na letra; lei do descanso é subordinada à lei da misericórdia e do amor.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 36,
    textPt:
      'Calmet distingue três classes: governantes inimigos, habitantes de Jerusalém que conheciam os desígnios deles e estrangeiros atentos e ignorantes dos planos. Os de Jerusalém, vendo-o falar abertamente sem ninguém prendê-lo, imaginavam que os chefes se convenceram de que era o Cristo. “Ninguém sabe de onde ele é”: sabiam que o Messias nasceria em Belém, da família de Davi, mas de Isaías 53:8 esperavam mistério na geração e período oculto — provérbio: três coisas vêm inesperadamente, achado, picada de escorpião e o Messias; “Conheceis-me?” deve ler-se interrogativamente: acrescentem que não vim de mim mesmo, mas de Deus, atestado por João, Espírito descido, voz do céu, pureza da doutrina e milagres; Deus é verdadeiro, mas vós não o conheceis. Muitos creram pelos milagres: de Isaías 35:5 esperavam milagres messiânicos, e Deus fizera cessar milagres por séculos, nem João fizera nenhum — prova plena da missão. Fariseus mandaram oficiais prendê-lo antes que o povo cresse. “Ainda um pouco”: cerca de seis meses até a crucificação; buscar e não achar: buscariam em vão libertador. “Dispersos entre os gregos” são judeus espalhados pelo império de Alexandre, lendo a Septuaginta.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 44,
    textPt:
      'O último e grande dia era o oitavo, mais estimado porque nos sete dias ofereciam sacrifícios pelas setenta nações e no oitavo por Israel. Provavelmente enquanto tiravam água de Siloé e a derramavam ao pé do altar, ele chamou o povo a si: a cerimônia apontava influências graciosas do Espírito Santo, e ele, fonte de onde procederia, convidava a participar crendo. “Do seu interior”: coração e alma, onde o Espírito habita. Água viva: como fonte suprida do grande abismo, a alma do crente é suprida de luz, vida, amor, liberdade e graças do Espírito habitante, vindas de Cristo habitante; judeus comparavam dons do Espírito a chuva, fontes, poços e rios. Medidas do Espírito houve desde o princípio, mas a efusão abundante de Joel 2:28 só veio depois da ascensão: porque vinha em consequência da expiação e supriria o lugar da presença corporal de Cristo. “Este é o Profeta” de Deuteronômio 18:15, que alguns distinguiam do Messias. “Virá Cristo da Galileia?”: imaginando-o nascido lá, concluíram que não podia ser o Messias; tivessem examinado, achariam nascimento conforme profetas. Divisão é cisma em partidos; se unânimes, teriam-no prendido — a divisão preservou-lhe a vida.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 7, verseStart: 45, verseEnd: 53,
    textPt:
      'Oficiais seguiram-no vários dias buscando ocasião de acusá-lo de sedição, mas, ouvindo, convenceram-se de inocência, pureza e sabedoria consumada. Nunca homem falou com tanta graça, poder, majestade e eloquência; assim Jesus ainda fala aos simples de coração: perdão, santidade e salvação a quem tem ouvidos — ele ensina a Verdade, toda a Verdade e nada senão a Verdade. “Algum governante creu?”: pouquíssimos, mas isso não prova que não seja de Deus; religião de Cristo em geral foi rejeitada por governantes, pois mortificação, abnegação e humildade não combinam com quem quer porção nesta vida. “Este povo” é ralé, povo da terra, tratado com desprezo soberano. Nicodemos era fariseu e governante; lei de não condenar sem ouvir talvez fosse prática do Sinédrio registrada por Josefo. “És também galileu?” era reproche. “Nenhum profeta da Galileia” é falso, diz Calmet: Jonas era de Gate-Hefer, na Galileia; e não ter havido profeta de um lugar não prova que nunca possa haver. Autoridade de Nicodemos dissolveu o Sinédrio sem conclusão.',
  },
  // ============================================================
  // João Calvino — tradução antiga da Calvin Translation Society
  // ============================================================
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 15,
    textPt:
      'João repete o milagre, comum aos outros evangelistas, para passar ao sermão do dia seguinte em Cafarnaum. A multidão seguiu-o pelos milagres e esqueceu-se de si no deserto: menos desculpável é a nossa preguiça, que mal suporta recebê-lo entre confortos; ninguém é apto para o reino até desejar o alimento da alma de modo que o ventre não o impeça. Cristo provê antes de pedirem aos que se negligenciam para segui-lo; se às vezes deixa os seus com fome, prova fé e paciência. Buscava retiro, mas Deus o conduziu a um teatro lotado: conformemos os planos aos acontecimentos. Sentar-se à palavra sem saber a intenção dele é prova de fé. A ação de graças santifica o alimento; engoli-lo sem pensar em Deus profana os dons. O pão cresceu nas mãos dos discípulos: Deus abençoa o trabalho quando servimos uns aos outros. Fazer rei é só de Deus; reino terreno é incompatível com a pessoa dele, e honra inventada rouba-lhe a verdadeira honra — obediência é o fundamento do culto. Recolher os fragmentos ensina frugalidade: a abundância não deve excitar luxo.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 16, verseEnd: 21,
    textPt:
      'Cristo escondeu-se até a multidão dispersar, pois tumulto popular dificilmente se acalma; passou o tempo em oração, provavelmente para o Pai reprimir a loucura do povo. Atravessar o lago milagrosamente confirmou a fé dos discípulos e mostrou ao povo, no dia seguinte, que não viera de barco, mas pelo próprio poder. O Senhor muitas vezes faz os seus cair em perigos alarmantes para o reconhecerem mais familiarmente no livramento. Pensaram ser uma aparição: sem a palavra, a demonstração da divindade faz cada um formar um ídolo em vez de Cristo, seguido de terror confuso; quando ele fala, vêm conhecimento claro, alegria e paz. “Sou eu, não temais” só conforta os discípulos; aos réprobos as mesmas palavras derrubam, pois ele lhes é Juiz. Crentes, sabendo que ele lhes foi dado para propiciação, tomam coragem como ressuscitados e o tomam por escudo; e ele remove a causa do terror acalmando a tempestade.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      'As circunstâncias provam a travessia por poder divino: um só barco partiu sem Cristo, e em Cafarnaum o acharam. Repetir a ação de graças não é supérfluo, pois ele obteve pela oração que poucos pães bastassem, e nós, frios em orar, precisamos da insistência. Ele não responde como veio, mas repreende: buscavam em Cristo outra coisa que não Cristo mesmo, mais o ventre que os milagres. Aproveitar bem seria reconhecê-lo Messias, entregar-se a ser ensinado e governado e aspirar ao reino celestial; esperar só viver feliz neste mundo rouba-lhe o poder principal. Muitos hoje abraçariam o evangelho sem a amargura da cruz. “Trabalhai pelo alimento que permanece” não proíbe trabalhar pelo pão diário, mas manda preferir a vida celestial. Inferir mérito do “trabalhai” é frívolo: ele dá o alimento, e dom não se obtém por indústria própria. Selado é comissão: o Pai o aprovou e enviou com essa marca; quem lhe apresenta a alma para ser alimentada não se decepcionará.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 40,
    textPt:
      'De muitas obras, ele os lembra de uma obra, a fé: tudo sem fé é vão, e a fé só basta porque só ela Deus exige. A fé não exclui amor e boas obras, pois as contém: por ela possuímos Cristo e somos governados pelo Espírito. Chamá-la obra não justifica por mérito: a fé nada traz a Deus, põe o homem vazio para ser cheio de Cristo — obra passiva, cuja justiça é recebida. Pedir sinal é ingratidão. O maná nutria o corpo; o pão verdadeiramente celestial nutre a alma: o contraste é Moisés e Cristo, e o Pai doador dá pela mão do Filho. “Dá-nos sempre” é ironia. Vir e crer são o mesmo, vir expressando a fome que foge a Cristo; comer Cristo é efeito e fruto da fé, que o abraça e incorpora. Ver e não crer é cegueira voluntária. Todos os que o Pai dá vêm: a fé não depende da vontade humana; Deus elege, regenera e opera pelo Espírito de modo que nenhum se perde, e quem vem não é lançado fora. A eleição oculta manifesta-se pelo chamado.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 41, verseEnd: 51,
    textPt:
      'Ofenderam-se com a condição humilde da natureza humana e não perceberam nada divino. Desprezar o Senhor da glória porque por nós se esvaziou e tomou forma de servo é malignidade excessiva; a majestade irradiava sob a aparência desprezível — faltavam olhos. Murmurar não tem fundamento na doutrina, mas em paladar viciado. Ninguém vem sem o Pai atrair: o evangelho pregado a todos não pode ser abraçado por todos; é preciso novo entendimento, e a fé não depende da vontade dos homens. Atraídos são os cujos entendimentos Deus ilumina e corações dobra à obediência de Cristo; não é violência externa, mas impulso poderoso do Espírito que torna dispostos os antes indispostos, e só aos eleitos. “Todos ensinados por Deus” (Is 54:13) limita-se aos eleitos; o ensino é operação secreta do Espírito. Isso derruba o livre-arbítrio: Deus dá não só a escolha de crer, mas a própria fé. Ninguém viu o Pai senão o Filho: é vão buscar Deus sem Cristo ir adiante. A vida está na carne dele, canal que transmite a vida da divindade; nela se cumpriram redenção, sacrifício e obediência.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      'Perguntar pelo modo não é em si culpa — Abraão e a Virgem perguntaram; é lícito inquirir como se come a carne de Cristo, até onde a Escritura o revela, com moderação de não desejar saber além da palavra. Rejeitar com desdém faz Cristo jurar: desprezar a carne dele é não ter outra esperança de vida. Este discurso não trata da Ceia do Senhor, mas da comunicação ininterrupta da carne de Cristo obtida à parte dela; foi erro antigo negar vida eterna a crianças sem eucaristia. Aplicar tudo à Ceia é impróprio: nem todos à mesa participam para vida, e seria tolice discorrer da Ceia antes de instituí-la. Fala do modo perpétuo e ordinário de comer, só pela fé; contudo nada aqui deixa de ser representado e realmente concedido aos crentes na Ceia, selo e confirmação deste sermão. Carne verdadeira comida: a alma sem pão celestial perece de fome. O sangue separado declara vida completa. Habitar nele é união pela fé que repousa na morte dele; a fé é, por assim dizer, boca e estômago da alma.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 71,
    textPt:
      'Na sinagoga, poucos aproveitaram e muitos desertaram: grave-se a narrativa para a incredulidade alheia não perturbar a fé. A dureza estava nos corações, não na palavra; réprobos fazem da palavra pedras para se despedaçarem. Resta entregar-se à direção do Espírito, que inscreve no coração o que não entraria pelos ouvidos. A ascensão retiraria o véu da condição desprezível e mostraria a glória celestial. “A carne para nada aproveita” é a carne só e por si, separada do Espírito; com o Espírito difundido sobre ela, é vivificante e verdadeira comida. A palavra é espírito e vida para quem a recebe pela fé. Fé é dom incomum do Espírito: só participam os que o Pai faz participantes. Muitos voltarem é espelho de ingratidão; Cristo é pedra de tropeço, e não é lícito suprimir a doutrina. Pedro: palavras de vida eterna são o evangelho; a lei, denunciando condenação, só mata. Cremos e conhecemos: a obediência da fé é começo do entendimento. Escolher os doze é ofício apostólico, não propósito eterno; um é diabo, e honre-se o ofício apesar da profanação. Judas nem se moveu.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 9,
    textPt:
      'Cristo escondeu-se sem deixar o dever: lembrou a comissão do Pai e confinou-se aos limites de homem, tendo tomado forma de servo. Sabendo o tempo da morte ordenado, nem por isso devia lançar-se ao acaso em perigos; não nos cabe inquirir o decreto, mas o que Deus manda e o ofício. Preservar a vida só vale para servir ao Senhor. A Galileia desprezada hospedou quem a Judeia não suportava: a piedade nem sempre está nos lugares principais da Igreja. Tabernáculos lembrava a libertação do deserto; Cristo sujeito à lei para redimir-nos da servidão dela. “Irmãos” inclui primos e parentes: zombaram dele por esconder-se em distrito desprezado e censuraram falta de confiança; parentesco carnal vale pouco sem fé. “Meu tempo” é o de partir para a festa, não o da morte. Eles podiam aparecer sem perigo porque o mundo lhes era amigo; paz com o mundo só se compra por consentimento mau aos vícios. Mundo são os não regenerados; o evangelho fielmente pregado convoca o mundo culpado ao tribunal de Deus, e só o Espírito amolece o orgulho para suportar reprovações.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 7, verseStart: 10, verseEnd: 13,
    textPt:
      'Os primos subiram por costume, em amizade com incrédulos e sem alarme; Cristo, odiado pelo mundo, entrou secretamente até a necessidade do ofício compeli-lo a mostrar-se abertamente. Maldita a paz que custa deixar e abandonar o Filho de Deus. O povo ansiava pela redenção prometida como faminto, mas, Cristo presente, ficou em suspense: daí murmúrio e variedade de opiniões. Sussurrar em segredo indicava tirania de sacerdotes e escribas; a Igreja aparece como caos confuso, governantes oprimindo o povo por medo em vez de pastoreá-lo. Divergir sobre Cristo no seio da Igreja não é mal novo. A rashidão humana julga depressa sobre o Filho de Deus: mantenhamos maior moderação. Alguns pensavam retamente, mentes bem reguladas engolidas pela multidão. Ninguém falar abertamente por medo era prova de tirania grosseira: inimigos da verdade desejam suprimir a memória dele. Mas o poder de Cristo brilhou mais ao fazer-se ouvir entre inimigos armados, mantendo abertamente a verdade de Deus.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'Ele não desistiu do ofício por medo; demorou para pregar a assembleia muito grande. Ensinar no templo seguia ordenança antiga: ritos externos são imagens vivas de coisas espirituais quando tomam forma da palavra. O espanto dos judeus buscava ocasião de desprezá-lo. Sem mestre humano, ele era mestre excelentíssimo das Escrituras: o Pai o fez sair de oficina de artesão, não das escolas, para a origem do evangelho ser manifesta. A autoridade da doutrina espiritual deriva só de Deus. Juízo são flui de temor de Deus e desejo sério de obedecer; Satanás engana quem não quer aprender. Religião verdadeira é renunciar às próprias vistas para seguir a vontade de Deus. Outra marca da doutrina: exibir a glória de Deus, contra a ambição humana; mestre fiel é vazio de ambição. Ódio mortal por curar o paralítico fingia zelo pela lei; Cristo rasga a máscara. “Tens demônio” é “estás louco”; o povo comum ignorava os complôs. Uma obra no sábado contra muitas circuncisões todo descanso: a cura inteira, com vantagem espiritual, excede a circuncisão. Julgar pela aparência é preconceito; juízo só é reto regulado pela verdade do fato.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 36,
    textPt:
      'Jerusalemitas conheciam os complôs e espantaram-se de ele pregar livremente, sem contar a providência de Deus. Removido esse obstáculo, inventaram outro: sabemos de onde ele é, logo não é o Cristo. Mutilar as Escrituras admitindo só metade de Cristo é pernicioso: Deus prometeu Redentor da semente de Davi, Deus manifesto em carne; Miqueias aponta Belém e logo outra saída muito mais alta, oculta e secreta. A humilhação deve elevar-nos à glória celestial. Ironia: “sabeis tudo e nada sabeis”. Deus é fiel: o crédito do evangelho não diminui por esforços do mundo. Não conhecê-lo é não conhecer Deus. Quiseram prendê-lo e ficaram como de mãos atadas: a hora não chegara; a morte dele foi sacrifício destinado por decreto do Pai, e o tempo de cada morte é fixado por Deus. Muitos creram por milagres, preparação para a fé chamada fé; faísca pequena é aceita por Deus. Fariseus, insuficientes sozinhos, conspiraram com os sacerdotes. “Ainda um pouco” ameaça graça retirada após o desprezo; buscar depois é gemido de angústia sem arrependimento, como Esaú. Receber Cristo sem demora, enquanto presente.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 44,
    textPt:
      'Nenhum complô o aterrorizou a desistir do dever; a coragem cresceu com os perigos no dia mais público. O convite foi proclamação a todos, para ninguém ignorar senão fechando os ouvidos voluntariamente. Só são chamados os que ardem de desejo das riquezas do Espírito; cabe ao Espírito acender fome e sede. Vir direto a ele só satisfaz; “beba” é exortação com promessa de fonte inesgotável. Vir é crer, abraçá-lo cheio de dons do Espírito. Rios de água viva são graças diversificadas do Espírito, perpetuidade e abundância; quem crê terá fonte de vida brotando em si, como em João 4:14. Cada um participa segundo a medida da fé; gotas seriam rios se a fé recebesse devidamente. “Como diz a Escritura” abrange todo o discurso: predições de águas vivas cumprem-se nele. Sem regeneração, mortos. Espírito “não dado ainda” é comparativo: manifestação plena após a ressurreição e posse do reino; não só dons visíveis, mas poder de nascer de novo. Três classes: profeta, confissão leve mas abertura; Cristo; e objeção da Galileia. A objeção usa a Escritura violentada por preguiça de inquirir. Querer prendê-lo junta crueldade ao desprezo; a providência frustra.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 7, verseStart: 45, verseEnd: 53,
    textPt:
      'Arrogância sacerdotal pergunta por que não foi trazido, como se nada devesse opor-se à ordem deles. Oficiais reconheceram-se vencidos pela palavra, sem arrependimento: a doutrina aterroriza maus para destruição deles — cuidemos de ser amolecidos, não quebrados. “Também fostes seduzidos?” mantém os oficiais em sujeição. “Algum governante creu?” tem plausibilidade, pois sem autoridade nada se faz devidamente; mas a autoridade de pastores é sujeita à palavra de Deus, e maus governam muitas vezes na Igreja. Profetas foram atormentados com títulos magníficos para enterrar a doutrina; reverência à palavra extingue o esplendor do mundo. Orgulho tiraniza pelo título e despreza os outros; Deus prefere vis e desprezados, e conhecimento da lei pertence a todos os filhos de Deus. Nicodemos é neutro: faísca de piedade ao arriscar uma palavra, timidez excessiva ao não defender abertamente, ainda com gosto da noite. Imitá-lo não ajuda; a semente depois frutificou com vigor após a morte de Cristo. “És também da Galileia?” é reproche. Conspiração formidável dissolveu-se pela mão de Deus.',
  },

  // ============================================================
  // John Gill — Exposição (notas versículo a versículo, agrupadas)
  // ============================================================
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 5, verseStart: 43, verseEnd: 47,
    textPt:
      'Veio em nome do Pai: com poder e autoridade, segundo aliança, chamado e enviado por acordo mútuo, trazendo credenciais nas obras; mesmo assim rejeitaram-no como impostor. Outro em nome próprio são falsos cristos que surgem de si mesmos: milhares receberam Barcoquebas, até o rabino Akiba como escudeiro, e seguiram Teudas e Judas da Galileia. Prontos para um libertador temporal, rejeitaram Cristo porque não apareceu em pompa nem montou reino temporal contra Roma. Receber honra uns dos outros — lugares altos, título de Rabi, expectativa de avanço — impedia crer em quem apareceu humilde; confessá-lo custava expulsão da sinagoga. Honra que vem de Deus é nascer dele, novo nome, manto de justiça, reis e sacerdotes, herança conjunta. Cristo não é acusador: veio salvar, como Fiador, Salvador, Advogado e Juiz. Quem acusa é Moisés, nos escritos, doutrina e lei em que confiavam para vida. Crer em Moisés levaria a crer nele: semente da mulher e de Abraão, Siló, profeta como Moisés, toda a economia típica dele. Não crer nos escritos quanto a Cristo impedia crer nas palavras; não porque Moisés seja maior — servo contra Filho em sua casa — mas por veneração a ele.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 15,
    textPt:
      'Quase um ano depois de Betesda, após a morte de João Batista e o retorno dos discípulos, atravessou o mar de Galileia ou Tiberíades. A multidão seguiu por curiosidade de milagres ou cura corporal, não pela alma. Subiu ao monte por segurança de Herodes, privacidade e descanso. Era a terceira Páscoa. Filipe, de Betsaida, responderia melhor; provar era tentar a fé de todos, sabendo como onisciente o que faria. Duzentos denários comprariam pão para dois mil; faltavam três mil, fora mulheres e crianças. Pães de cevada eram comida grosseira dos pobres, mostrando a pobreza deles — pão escuro e evangelho são boa refeição. Sentaram-se em fileiras; ação de graças e distribuição pelos discípulos. Recolher fragmentos mostra a grandeza do milagre e ensina frugalidade; doze cestos. “O profeta” era o Messias, maior que Moisés. Rei temporal foi recusado: partiu só para impedir a tentativa, reino não deste mundo, orar por mentes abertas.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 16, verseEnd: 21,
    textPt:
      'Embarcaram por ordem e até constrangimento, para ele orar solitário livre da multidão. Estava escuro e tempestuoso, e o pior era Jesus não ter vindo como esperavam. Vento contrário impedia velas; remaram vinte e cinco ou trinta estádios até a quarta vigília, depois das três da manhã, sacudidos todo o tempo. Viram Jesus andando sobre o mar; parecia passar adiante, mas a intenção era vir e salvá-los. Temeram ser espírito ou aparição. “Sou eu, não temais” bastou. Receberam-no de boa vontade, bem-vindo em aflição. Imediatamente o barco esteve na terra: não só o vento cessou, outro milagre pôs o barco num instante no destino.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      'O povo esperara a noite por barcos ou por mais vantagem dele. Um só barco e discípulos sós geram surpresa achá-lo em Cafarnaum. Tiberíades depois famosa por sábios, Misná e Talmude. “Depois de dar graças” atribui a multiplicação ao poder dele. Procuraram-no na sinagoga. “Rabi, quando chegaste?” é espanto. Ele não gratificou curiosidade, mas, sondador de corações, repreendeu ventres acima da honra de Cristo e das almas — temível em professantes. Comida que perece inclui prazeres, honras e obras exteriores de justiça; trabalhar pelo pão é dever, sem ansiedade nem preferência ao espiritual. Comida que permanece é graça, bênçãos e evangelho, ou carne de Cristo comida pela fé, dada gratuitamente, buscada em oração, ordenanças e fé. Selado é designado, autorizado e confirmado por Espírito, voz e milagres.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 40,
    textPt:
      'Buscavam justiça por obras da lei. Fé é obra principal e dom de Deus; como ato sob graça é do homem, objeto Cristo Mediador. Pedir sinal depois de curas e pães é retratação de amantes do ventre. Maná alimentou seiscentos mil por quarenta anos; omitiram “Senhor” para atribuí-lo a Moisés. Cristo nega céu altíssimo, só ar, e mérito de Moisés. O Pai dá o pão verdadeiro, ele mesmo: grão trilhado, moído e assado expressa sofrimentos; substância dos tipos, porção igual ao povo de Deus, dom de pura graça. Dá vida ao mundo dos eleitos, não a cada indivíduo. “Dá-nos sempre” é ignorância sensual ou ironia; alma iluminada deseja sempre. Pão da vida vivifica mortos pela palavra e Espírito. Vir não é corporal nem ordenanças, é crer e alimentar-se por atração da graça eficaz; nunca fome de outro alimento. Viram milagres sem crer como Salvador espiritual. Dados pelo Pai são o corpo dos eleitos, não só apóstolos nem cada indivíduo; virão certamente por graça eficaz. Nunca lançar fora é enfático. Eleição eterna, graça eficaz e perseverança final. Descer é assunção da natureza humana. Vontade secreta: não perder nenhum e ressuscitar cada pó; revelada: ver com olhos abertos pelo Espírito e confiar.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 41, verseEnd: 51,
    textPt:
      'Murmuraram decepcionados da comida corporal e zombaram da parentela: filho de carpinteiro pobre, pais conhecidos; ignoravam concepção milagrosa, encarnação e filiação divina. Ninguém vem espiritualmente sem poder nem vontade próprios; fé é dom e operação do Espírito. Atração não é persuasão moral por doutrina e milagres — ouviram e viram e murmuraram — mas influência interna poderosa, graça infrustrável; contudo poder sem força: torna dispostos, ilumina, dobra a vontade, cordas de amor. Ensinados por Deus são ordenados à vida eterna, eleitos, ensino especial salvador pelo Espírito, não só externo, não restrito a judeus. Ouvir e aprender encoraja a aventurar a alma. Ninguém viu o Pai senão o unigênito no seio dele. Quem crê já tem vida em Cristo, aliança, fé, esperança, penhor e antegozos. Maná não livrou de morte corporal nem eterna. Comer não é corporal nem sacramental confinado à Ceia ainda não instituída, é alimentar-se pela fé, inteira e só dele, diariamente e alegremente; livra de morte espiritual e eterna, não corporal. Carne é natureza humana em união com a divindade, oferta propiciatória voluntária pelo mundo dos eleitos, judeus e gentios.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      'Disputaram: comer carne humana era ilícito para judeus, estranhos ao sentido espiritual. Carne e sangue são natureza humana inteira para sacrifício, não partes separadas. Não é a Ceia ainda não instituída: alguns sem ela têm vida, nem todos com ela têm, e vida prévia é necessária para comê-la retamente. Comer pela fé é crer encarnação e morte com aplicação a si, participar redenção, perdão, paz e justificação, crescer diariamente. Sem isso, sem evidência, sustento ou expectativa de vida; direito vem de carne, sangue e justiça de Cristo agarrados pela fé, conexão inseparável com vida eterna, princípio durável, semente incorruptível e penhor. Verdadeira comida contra tipos abolidos e alimentos imaginários: sensuais, justiça própria, hipócritas, elementos sem graça. Habitação mútua secreta desde eternidade e eleição, aberta no tempo como refúgio; Cristo habita em corações por Espírito e fé. Pai vivo enviou por consentimento; vive pelo Pai como Mediador e homem. “Comer o Messias” era frase familiar aos judeus. Pão descido difere do maná: tipo, ar e morte contra verdadeiro, terceiro céu e vida para sempre. Dito abertamente na sinagoga de Cafarnaum.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 71,
    textPt:
      'Discípulos da multidão, não doze nem setenta. “Palavra dura” é objeção difícil como comida dura: carne forte para adultos contra leite. Conhecia murmúrio secreto como onisciente. Ascensão prova existência prévia como Verbo e Filho e que não se come corporalmente. Espírito vivifica; carne só aproveita em união para sacrifício, não atos, justiça própria, lei cerimonial ou descendência. Palavras são meio de vivificar com energia do Espírito. Fé histórica, temporária e hipócrita contra viva; conhecia professantes e traidor determinado e predito. Ninguém vem senão dado pelo Pai: graça eficaz, não livre-arbítrio. Muitos voltaram, nominais que nunca aprenderam do Pai, ao mundo e lei de obras como cão ao vômito; apóstatas raramente retornam. Aos doze, ternamente, para fortalecer e extrair estima. Pedro: para quem ir senão Cristo, só Salvador, Mediador, fonte, refúgio, pão e descanso? Palavras de vida eterna são promessas, doutrinas e poder de dispor vida. Cremos e sabemos com certeza crescente: profeta, sacerdote e rei ungido, Filho do Deus vivo, mesma natureza do Pai. Escolhidos para apóstolos, não todos para glória; um diabo, advertência contra presunção. Judas, filho de Simão, traição determinada e predita, agravada por ser um dos doze.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 9,
    textPt:
      'Após pães, discurso e Páscoa, andou pregando e curando na Galileia, não inativo; sair da Judeia preludiava evangelho levado a outro povo. Buscavam matá-lo por sábado e igualdade; retirar-se é prudente para utilidade futura. Tabernáculos, 15 de tisri, cabanas, tipo de Cristo tabernaculando e emblema de santos peregrinos; ramos, novilhos de treze a um, lulab, voltas com Salmo 118:25, iluminações, água de Siloé, Hallel. Irmãos eram parentes distantes querendo livrar-se dele; “parte daqui” é linguagem carnal como gadarenos, mandá-lo entre inimigos. Discípulos da Judeia veriam milagres. Segredo era Galileia obscura; sugeriam ambição e questionavam milagres. Mostrar-se diante de príncipes e Sinédrio. Não criam por esperar reino temporal e honras de parentesco; fé não vem por sangue. Tempo de subir, não morte. Mundo ama os seus e odeia Cristo por testificar obras más mesmo tidas por boas — tradições, sem fé e amor, para serem vistas — e repreender orgulho, cobiça e hipocrisia. Mandou subir; não regenerados atendam meios exteriores. “Ainda não subo” é não agora. Ficou com firmeza.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 7, verseStart: 10, verseEnd: 13,
    textPt:
      'Subiu talvez no mesmo dia; estar na festa antes de ensinar no meio, lei exigia primeiros dias e oferta festiva com provisão para falha. Em segredo para escapar de emboscadas, cumprindo a lei, não medo; hora não chegada, festa de sofrer era a Páscoa seguinte pública. Procuravam uns para matar, outros para ouvir e ver; todos esperavam. “Onde está ele?” sem nome por desprezo, medo ou conhecimento. Murmúrio dividido: bom homem contra enganador que afasta da lei, quebra sábado, Messias e Filho de Deus. Ninguém falava abertamente por medo de linchamento, processo ou expulsão da sinagoga.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'Meio da festa, cerca do quarto dia, talvez sábado; templo como Senhor e proprietário, expor Escrituras. Espanto de matéria e modo; “letras” são Escrituras ou erudição sem educação liberal nem rabinos, nisso certos. Doutrina dele como Deus, autor e assunto Mediador, pregada como homem, não adquirida nem inventada, do Pai, comissão divina. Querer fazer vontade é desejar com querer operado por graça, crer, depender do Espírito, amor e fé. Juiz de doutrina conhece por eficácia no coração e vida em poder. Falar de si busca honra como escribas e falsos mestres; buscar glória de quem enviou é verdadeiro sem fraude. Moisés deu lei a Israel e posteridade; nenhum guardava perfeitamente, mestres não faziam o que ensinavam, censores menos atentos ao sábado. Matar inocente quebra “não matarás”. Povo do campo ignorava complôs e favorecia; “tens demônio” é louco. Uma obra de cura de trinta e oito anos contra muitas violações deles. Circuncisão dos pais anterior a Moisés e ao sábado, prática comum no sábado. Irar-se por homem inteiramente são, talvez alma e corpo, injusto; perigo de vida afasta sábado. Julgar retamente por verdade e evidência.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 36,
    textPt:
      'Jerusalemitas conheciam complôs desde a Páscoa anterior; falava ousadamente sem proibição, imaginaram governantes convencidos. Sabiam origem comum suposta, filho de José e Maria, mas Messias de Belém, semente de Davi nascido de virgem (Is 7:14), semente de outro lugar, corpo preparado pelo Espírito, ninguém como pai. Gritou no templo: “conheceis-me?” interrogativo ou ironia; erravam Nazaré, Galileia e José. Não veio de si: Pai chamou e acordo mútuo; quem enviou é verdadeiro à aliança, promessas e voz do céu. Não conheciam Pai nem Filho espiritualmente; ignorância causa ódio. Ele conhece natureza, propósitos e aliança do Pai, unigênito no seio, enviado para redimir. Quiseram prender para Sinédrio como blasfemador, contidos por providência, majestade e medo do povo; hora fixada em conselho e aliança, ninguém morre antes nem vive além. Muitos do povo e campo creram por milagres; fé floresce entre humildes, milagres de Isaías 35:5 aprovam-no. Fariseus e chefes mandaram oficiais por medo de perder autoridade. “Ainda um pouco” até a Páscoa seguinte apressa atenção e mostra esforço inútil. Ir a quem enviou é morte voluntária e glória. Buscar Messias em angústia sem achar; não vir onde ele está. Zombaria: dispersos, gregos e gentios ensinando quem não detectaria impostura.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 44,
    textPt:
      'Oitavo dia grande: água de Siloé derramada com alegria; tradição respeita derramamento do Espírito (Is 12:3). Pôs-se de pé e clamou. Sede espiritual por salvação, perdão, justificação, conhecimento, comunhão, conformidade, palavra e ordenanças; regenerados sensíveis ao estado natural. Convida a si, não lei, criatura ou atos, cisternas sem água; fonte, poço e rios em terra seca. Vir crendo e beber graça livre e abundante até satisfação. Crer explica vir e beber: sair de si e viver pela fé. Graça limpa, frutifica, refresca, vivifica, revive, mantém vida e desemboca em vida eterna. Rios são abundância em regeneração, justificação e perdão, fluindo do coração em oração, conversa e vida piedosa permanentemente. Espírito já em regeneração, medida maior em Pentecostes; “não dado ainda” não é inexistência — eterno, graça antiga, removido após Ageu, Zacarias e Malaquias, ausente no segundo templo — doação abundante esperava glorificação e mediação (At 2:33). “O Profeta” alguns distinto do Messias, conhecimento infantil; outros Cristo por milagres e rios de Isaías 35. Objeção Galileia por educação, Nazaré e Cafarnaum, mas Messias revelado na Galileia; Belém e semente de Davi cumpridos por providência (Mq 5:2), objeções provavam ser ele. Divisão cumpre Lucas 12:51. Querer prender contido por providência e hora.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 7, verseStart: 45, verseEnd: 53,
    textPt:
      'Oficiais voltaram ao Sinédrio reunido esperando Jesus; tomavam partido dele, profeta extraordinário. Chefes furiosos por desobediência e espera desapontada. Oficiais responderam verdade nua sem desculpas plausíveis. Nunca homem falou assim em matéria — justificação livre, perdão pleno, paz e reconciliação, liberdade, salvação — nem forma: graça, majestade, autoridade, poder e eficácia; sem poder de executar comissão. “Também enganados?” servos deviam esperar superiores. Enganados são os de justiça própria e tradições; seguidores de Cristo não se enganam assim. Governantes e fariseus pouquíssimos creram — Nicodemos e José só abertamente após morte, mulheres ministravam, maioria pobre e iletrada; Deus esconde de sábios, ricos e nobres e revela a pobres e tolos, doutrina não mais verdadeira por grandes. “Este povo” é desprezo; mas conheciam espiritualidade da lei e Cristo como fim. Nicodemos, membro do Sinédrio: lei não condena sem ouvir defesa e saber crimes; respeito secreto sem coragem aberta. “És também galileu?” reproche de seguidor; “nenhum profeta da Galileia” falso — Jonas de Gate-Hefer em Zebulom, pais de Zebulom e Aser — não segue nenhum surgir, profecia de grande luz e Messias revelado na Galileia. Sinédrio embaraçado dissolveu-se sem negócio, cada um para casa ao sacrifício da tarde, festa terminada.',
  },
];
