/**
 * Ficha introdutória dos 66 livros da Bíblia.
 *
 * Redação própria, curta, com conhecimento factual padrão de introdução
 * bíblica: autoria tradicional apresentada como tal, datas aproximadas
 * com "cerca de" quando incertas e debates reconhecidos de forma neutra.
 * Chaves = ids de BIBLICAL_BOOKS em biblicalBooks.ts.
 */

export interface BookIntroduction {
  /** Autor tradicionalmente atribuído / autoria, com honestidade. */
  author: string;
  /** Época aproximada de escrita, com "cerca de" quando incerto. */
  era: string;
  /** Tema central em uma frase. */
  theme: string;
  /** Contexto histórico e estrutura em 2-3 frases. */
  context: string;
}

export const BOOK_INTRODUCTIONS: Record<string, BookIntroduction> = {
  // ===== Antigo Testamento — Pentateuco =====
  gen: {
    author: 'Tradicionalmente atribuído a Moisés',
    era: 'Cerca de 1446–1406 a.C. (datação tradicional; a forma final é debatida)',
    theme: 'As origens: a criação do mundo e o começo da história do povo de Israel.',
    context:
      'Abre a Bíblia contando a criação, a queda, o dilúvio e a dispersão das nações. Depois acompanha os patriarcas Abraão, Isaque, Jacó e José, com quem a família desce ao Egito. É a base das promessas que o restante da Bíblia desenvolve.',
  },
  exo: {
    author: 'Tradicionalmente atribuído a Moisés',
    era: 'Cerca de 1446–1406 a.C. (datação tradicional; a forma final é debatida)',
    theme: 'A libertação de Israel da escravidão no Egito e a aliança no Sinai.',
    context:
      'Narra a opressão no Egito, as pragas, a Páscoa e a travessia do mar, sob a liderança de Moisés. Na segunda metade, o povo recebe os Dez Mandamentos e as instruções do tabernáculo no monte Sinai. É o livro central da identidade de Israel.',
  },
  lev: {
    author: 'Tradicionalmente atribuído a Moisés',
    era: 'Cerca de 1445–1406 a.C. (datação tradicional; a forma final é debatida)',
    theme: 'Como um povo santo se aproxima de um Deus santo: sacrifícios, sacerdócio e pureza.',
    context:
      'Reúne leis dadas no Sinai sobre ofertas, festas, alimentos e vida em comunidade, dirigidas sobretudo aos sacerdotes da tribo de Levi. O nome vem dessa tribo. Grande parte trata de santidade no culto e no dia a dia.',
  },
  num: {
    author: 'Tradicionalmente atribuído a Moisés',
    era: 'Cerca de 1445–1406 a.C. (datação tradicional; a forma final é debatida)',
    theme: 'A longa caminhada de Israel pelo deserto, entre fé e murmuração.',
    context:
      'O nome vem dos censos do povo no início e no fim do livro. Conta a jornada do Sinai às planícies de Moabe, a recusa de entrar na terra prometida e os quarenta anos de peregrinação. Uma nova geração se prepara para a conquista.',
  },
  deu: {
    author: 'Tradicionalmente atribuído a Moisés',
    era: 'Cerca de 1406 a.C. (datação tradicional; a forma final é debatida)',
    theme: 'A renovação da aliança: amar e obedecer a Deus na terra prometida.',
    context:
      'São os discursos finais de Moisés, já idoso, repetindo e explicando a Lei para a nova geração antes da entrada em Canaã. Termina com bênçãos, a morte de Moisés e a passagem da liderança a Josué. O nome significa "segunda lei", isto é, repetição da Lei.',
  },

  // ===== Históricos =====
  jos: {
    author: 'Autor não identificado; tradição associa a Josué e a registros da época',
    era: 'Eventos por volta de 1406–1375 a.C. (datação tradicional); escrita posterior',
    theme: 'A conquista e a divisão da terra prometida entre as tribos de Israel.',
    context:
      'Continua a história após a morte de Moisés: a travessia do Jordão, a queda de Jericó e as campanhas em Canaã. A segunda metade detalha a partilha do território entre as tribos. Fecha com a renovação da aliança em Siquém.',
  },
  jui: {
    author: 'Autor não identificado',
    era: 'Eventos cerca de 1375–1050 a.C.; escrita posterior',
    theme: 'Um ciclo de desobediência, opressão, clamor e libertação por juízes levantados por Deus.',
    context:
      'Cobre o período entre Josué e a monarquia, quando Israel ainda não tinha rei e cada tribo agia por si. Líderes como Débora, Gideão e Sansão libertam o povo de inimigos vizinhos. O retrato é de instabilidade religiosa e social crescente.',
  },
  rut: {
    author: 'Autor não identificado',
    era: 'História ambientada no tempo dos juízes; escrita em época posterior incerta',
    theme: 'Lealdade e bondade em meio à perda: uma estrangeira acolhida no povo de Deus.',
    context:
      'Conta como Rute, moabita viúva, acompanha a sogra Noemi de volta a Belém e se casa com Boaz, parente resgatador. É uma história curta e íntima, em contraste com a violência de Juízes. Termina ligando Rute à genealogia do rei Davi.',
  },
  '1sa': {
    author: 'Autor não identificado; tradição menciona Samuel, Natã e Gade como fontes',
    era: 'Eventos cerca de 1100–1010 a.C.; escrita posterior',
    theme: 'A transição de Israel para a monarquia: Samuel, Saul e a ascensão de Davi.',
    context:
      'Começa com o nascimento de Samuel e o fim do sacerdócio de Eli. O povo pede um rei; Saul é ungido, mas desobedece e é rejeitado, enquanto Davi surge como o escolhido. O livro termina com a morte de Saul em batalha.',
  },
  '2sa': {
    author: 'Autor não identificado; tradição menciona Natã e Gade como fontes',
    era: 'Eventos cerca de 1010–970 a.C.; escrita posterior',
    theme: 'O reinado de Davi: conquistas, promessa de uma dinastia e consequências do pecado.',
    context:
      'Davi unifica as tribos, conquista Jerusalém e recebe a promessa de um reino duradouro. A segunda metade mostra a queda com Bate-Seba e os conflitos dentro da própria família, incluindo a revolta de Absalão. É um retrato honesto de grandeza e fragilidade.',
  },
  '1re': {
    author: 'Autor não identificado',
    era: 'Eventos cerca de 970–853 a.C.; compilação posterior',
    theme: 'Da glória de Salomão à divisão do reino e ao ministério de Elias.',
    context:
      'Começa com Salomão, a construção do templo e a sabedoria do rei. Após sua morte, o reino se divide em Israel (norte) e Judá (sul), com reis avaliados pela fidelidade a Deus. Destaca-se o profeta Elias confrontando a idolatria de Acabe e Jezabel.',
  },
  '2re': {
    author: 'Autor não identificado',
    era: 'Eventos cerca de 853–586 a.C.; compilação posterior',
    theme: 'A queda dos dois reinos: Samaria e depois Jerusalém levadas ao exílio.',
    context:
      'Continua a história dos reis, com Eliseu sucedendo Elias. O reino do norte cai diante da Assíria (cerca de 722 a.C.) e Judá, diante da Babilônia (586 a.C.), com a destruição do templo. O livro explica o exílio como consequência da infidelidade persistente.',
  },
  '1cr': {
    author: 'Autor não identificado; tradição judaica atribui a Esdras',
    era: 'Escrito provavelmente após o exílio, cerca do século V a.C.',
    theme: 'A história de Israel relida com foco em Davi, no templo e na adoração.',
    context:
      'Começa com longas genealogias de Adão até o retorno do exílio. Depois reconta o reinado de Davi, destacando a organização do culto e os preparativos para o templo. Foi escrito para uma comunidade restaurada que precisava reencontrar sua identidade.',
  },
  '2cr': {
    author: 'Autor não identificado; tradição judaica atribui a Esdras',
    era: 'Escrito provavelmente após o exílio, cerca do século V a.C.',
    theme: 'Os reis de Judá avaliados pela fidelidade ao templo e à aliança.',
    context:
      'Vai de Salomão e a dedicação do templo até a queda de Jerusalém e o decreto de Ciro permitindo o retorno. Concentra-se só no reino do sul, com ênfase em avivamentos de reis como Ezequias e Josias. Fecha apontando para a restauração.',
  },
  esd: {
    author: 'Tradicionalmente atribuído a Esdras, escriba e sacerdote',
    era: 'Cerca de 538–450 a.C. (eventos); escrita no período pós-exílio',
    theme: 'O retorno do exílio e a reconstrução do templo e da vida religiosa.',
    context:
      'Conta a volta dos judeus da Babilônia sob Zorobabel e a reconstrução do templo, apesar da oposição. Décadas depois, Esdras chega com a Lei e promove uma reforma espiritual do povo. Junto com Neemias, forma originalmente uma só obra.',
  },
  nee: {
    author: 'Tradicionalmente atribuído a Neemias, copeiro do rei persa',
    era: 'Cerca de 445–430 a.C.',
    theme: 'A reconstrução dos muros de Jerusalém e a renovação do compromisso do povo.',
    context:
      'Neemias obtém permissão do rei Artaxerxes, volta a Jerusalém e lidera a obra dos muros em meio a oposição e conflitos internos. O livro inclui a leitura pública da Lei com Esdras e uma grande confissão nacional. Boa parte é narrada em primeira pessoa.',
  },
  est: {
    author: 'Autor não identificado',
    era: 'Ambientado cerca de 483–473 a.C., no Império Persa; escrita posterior incerta',
    theme: 'A preservação do povo judeu na diáspora por meio da coragem de Ester.',
    context:
      'Ester, jovem judia, torna-se rainha da Pérsia e arrisca a vida para impedir o plano de Hamã de exterminar os judeus. O nome de Deus não aparece no texto hebraico, mas a providência é o pano de fundo. Explica a origem da festa de Purim.',
  },

  // ===== Poéticos e de sabedoria =====
  jo: {
    author: 'Autor não identificado',
    era: 'Ambientado em época patriarcal; data de escrita muito debatida',
    theme: 'O sofrimento do justo e os limites da sabedoria humana diante de Deus.',
    context:
      'Jó, homem íntegro, perde bens, filhos e saúde, e dialoga longamente com três amigos que tentam explicar sua dor. No fim, Deus responde do meio da tempestade, sem dar as explicações pedidas. É um dos grandes textos poéticos sobre dor e fé.',
  },
  sal: {
    author: 'Vários autores; muitos salmos são atribuídos a Davi, outros a Asafe, aos filhos de Corá e a Moisés',
    era: 'Compostos ao longo de séculos, cerca de 1400–400 a.C.; coleção final pós-exílio',
    theme: 'O hinário de Israel: louvor, lamento, confiança e esperança em forma de poesia.',
    context:
      'São 150 poemas e cânticos usados na adoração, organizados em cinco livros. Abrangem toda a experiência humana: alegria, medo, arrependimento, gratidão e espera pelo rei prometido. É o livro mais citado do Antigo Testamento no Novo.',
  },
  pro: {
    author: 'Coleção atribuída principalmente a Salomão, com contribuições de outros sábios',
    era: 'Material de cerca dos séculos X–VII a.C.; compilação posterior',
    theme: 'Sabedoria prática para a vida diária, fundada no temor do Senhor.',
    context:
      'Reúne ditos curtos e instruções sobre trabalho, família, palavras, dinheiro e caráter. Começa com longos conselhos de um pai a um filho e termina com o retrato da mulher virtuosa. Faz parte da literatura de sabedoria do antigo Oriente.',
  },
  ecl: {
    author: 'Apresenta-se como "o Pregador", filho de Davi; tradição atribui a Salomão',
    era: 'Data debatida; propostas vão do século X ao III a.C.',
    theme: 'A busca pelo sentido da vida "debaixo do sol" e suas vaidades.',
    context:
      'O autor examina prazer, riqueza, trabalho e sabedoria, e conclui que tudo é passageiro sem Deus. É um livro de perguntas honestas sobre morte, tempo e propósito. Fecha chamando a temer a Deus e guardar seus mandamentos.',
  },
  can: {
    author: 'Tradicionalmente atribuído a Salomão',
    era: 'Cerca do século X a.C. (datação tradicional); data debatida',
    theme: 'A beleza do amor entre um homem e uma mulher, celebrada em poesia.',
    context:
      'É uma coleção de poemas de amor entre o amado e a amada, com imagens da natureza e dos jardins. Ao longo da história foi lido também como alegoria do amor de Deus pelo seu povo. É o único livro bíblico dedicado ao amor romântico.',
  },

  // ===== Profetas maiores =====
  isa: {
    author: 'O profeta Isaías, filho de Amoz; estudiosos debatem se partes são de discípulos posteriores',
    era: 'Ministério cerca de 740–680 a.C.; o livro pode ter sido completado depois',
    theme: 'Juízo e consolo: Deus é santo, julga o pecado e promete restauração e um Servo sofredor.',
    context:
      'Isaías profetiza em Judá durante a ameaça assíria, denunciando idolatria e injustiça. A segunda metade consola o povo no exílio e anuncia libertação, com os cânticos do Servo. É um dos livros mais citados no Novo Testamento.',
  },
  jer: {
    author: 'O profeta Jeremias, com registro de seu escriba Baruque',
    era: 'Ministério cerca de 627–586 a.C. e um pouco além',
    theme: 'O chamado ao arrependimento antes da queda de Jerusalém e a promessa de uma nova aliança.',
    context:
      'Jeremias prega por mais de quarenta anos, enfrentando reis, sacerdotes e falsos profetas que garantiam paz. Vê a destruição de Jerusalém pelos babilônios e chora pelo povo. Anuncia também uma nova aliança escrita no coração.',
  },
  lam: {
    author: 'Autor não identificado; tradição atribui a Jeremias',
    era: 'Logo após a queda de Jerusalém, cerca de 586 a.C.',
    theme: 'O luto pela cidade destruída, com um fio de esperança na fidelidade de Deus.',
    context:
      'São cinco poemas de lamento sobre Jerusalém arrasada e o sofrimento do povo. Quatro deles seguem a ordem do alfabeto hebraico, verso a verso. No meio da dor, afirma que as misericórdias do Senhor não têm fim.',
  },
  eze: {
    author: 'O profeta Ezequiel, sacerdote exilado',
    era: 'Cerca de 593–571 a.C., durante o exílio na Babilônia',
    theme: 'A glória de Deus que se retira do templo e a promessa de um coração novo.',
    context:
      'Ezequiel profetiza aos exilados junto ao rio Quebar, com visões marcantes e ações simbólicas. Denuncia a idolatria que levou ao juízo e anuncia restauração, incluindo a visão do vale de ossos secos. Fecha com a visão de um templo e uma cidade renovados.',
  },
  dan: {
    author: 'Tradicionalmente atribuído a Daniel; a data e a autoria são debatidas',
    era: 'Ambientado no século VI a.C.; muitos estudiosos datam a forma final do século II a.C.',
    theme: 'Fidelidade a Deus sob impérios estrangeiros e a certeza de que Deus governa a história.',
    context:
      'A primeira metade conta histórias de Daniel e seus amigos na corte da Babilônia e da Pérsia, fiéis mesmo sob ameaça de morte. A segunda traz visões apocalípticas sobre reinos sucessivos e o fim dos tempos. Parte do livro está em aramaico.',
  },

  // ===== Profetas menores =====
  ose: {
    author: 'O profeta Oséias, filho de Beeri',
    era: 'Cerca de 755–715 a.C., nos últimos anos do reino do norte',
    theme: 'O amor fiel de Deus por um povo infiel, ilustrado pelo casamento do profeta.',
    context:
      'Oséias profetiza a Israel (norte) em época de prosperidade e idolatria. Seu casamento com Gômer, que o abandona, vira imagem da relação entre Deus e o povo. O livro alterna denúncia severa e convites ternos ao retorno.',
  },
  joe: {
    author: 'O profeta Joel, filho de Petuel',
    era: 'Data incerta e debatida; propostas vão do século IX ao IV a.C.',
    theme: 'O dia do Senhor: juízo que chama ao arrependimento e promessa do Espírito.',
    context:
      'Parte de uma praga de gafanhotos que devasta a terra para anunciar um juízo maior. Chama o povo a rasgar o coração, não as vestes. Promete que Deus derramará seu Espírito sobre todos, texto citado em Atos 2.',
  },
  amo: {
    author: 'Amós, pastor e cultivador de sicômoros de Tecoa',
    era: 'Cerca de 760–750 a.C., durante a prosperidade de Jeroboão II',
    theme: 'Justiça social: Deus rejeita culto sem retidão para com os pobres.',
    context:
      'Amós, do sul, é enviado ao reino do norte em tempos de riqueza e opressão dos necessitados. Denuncia exploração, corrupção nos tribunais e religiosidade vazia. Suas visões anunciam o exílio, mas terminam com promessa de restauração.',
  },
  oba: {
    author: 'O profeta Obadias',
    era: 'Provavelmente após a queda de Jerusalém, cerca de 586 a.C. (data debatida)',
    theme: 'Juízo sobre Edom por sua violência contra Judá, e a soberania de Deus.',
    context:
      'É o menor livro do Antigo Testamento, com um só capítulo. Edom, povo irmão de Israel, se aproveitou da desgraça de Jerusalém em vez de ajudar. O profeta anuncia a queda de Edom e a restauração do povo de Deus.',
  },
  jon: {
    author: 'Autor não identificado; conta a história do profeta Jonas',
    era: 'Ambientado no século VIII a.C.; data de escrita debatida',
    theme: 'A misericórdia de Deus alcança até os inimigos — e confronta o profeta relutante.',
    context:
      'Jonas foge da ordem de pregar a Nínive, capital da Assíria, é engolido por um grande peixe e, depois, vê a cidade se arrepender. O livro termina com a queixa do profeta e a pergunta de Deus sobre sua compaixão. É narrativa, não coletânea de oráculos.',
  },
  miq: {
    author: 'O profeta Miquéias, de Moresete',
    era: 'Cerca de 735–700 a.C., contemporâneo de Isaías',
    theme: 'Juízo contra líderes corruptos e a exigência de justiça, misericórdia e humildade.',
    context:
      'Miquéias denuncia governantes, sacerdotes e profetas que exploram o povo de Judá. Anuncia a queda de Samaria e o cerco de Jerusalém, mas também um governante vindo de Belém. Resume a vontade de Deus em praticar justiça e andar humildemente com ele.',
  },
  nau: {
    author: 'O profeta Naum, de Elcós',
    era: 'Cerca de 663–612 a.C., antes da queda de Nínive',
    theme: 'A queda de Nínive: Deus é paciente, mas não deixa o mal impune.',
    context:
      'Naum anuncia o fim da Assíria, império cruel que havia destruído o reino do norte e ameaçado Judá. Nínive, que se arrependera nos dias de Jonas, voltou à violência. O livro é poesia intensa sobre o juízo e o consolo para Judá.',
  },
  hab: {
    author: 'O profeta Habacuque',
    era: 'Cerca de 609–598 a.C., com a ascensão da Babilônia',
    theme: 'Perguntas honestas a Deus diante da violência — e a resposta: o justo viverá pela fé.',
    context:
      'Habacuque dialoga com Deus: por que a injustiça em Judá não é punida? E como Deus pode usar a Babilônia, ainda mais violenta, como instrumento? Termina com um cântico de confiança mesmo sem colheita nem gado.',
  },
  sof: {
    author: 'O profeta Sofonias',
    era: 'Cerca de 640–609 a.C., no reinado de Josias',
    theme: 'O dia do Senhor se aproxima: juízo sobre Judá e as nações, e restauração dos humildes.',
    context:
      'Sofonias profetiza antes ou durante a reforma de Josias, denunciando idolatria e indiferença religiosa. Anuncia juízo amplo, mas também um remanescente humilde que buscará a Deus. Fecha com um cântico de alegria pela restauração.',
  },
  age: {
    author: 'O profeta Ageu',
    era: 'Cerca de 520 a.C., após o retorno do exílio',
    theme: 'Reconstruir o templo: colocar Deus em primeiro lugar depois do retorno.',
    context:
      'Os exilados voltaram e começaram o templo, mas a obra parou por anos enquanto cuidavam das próprias casas. Em quatro mensagens datadas, Ageu exorta Zorobabel e o povo a retomar a construção. A obra é concluída poucos anos depois.',
  },
  zac: {
    author: 'O profeta Zacarias, filho de Berequias',
    era: 'Cerca de 520–518 a.C. na primeira parte; a segunda é de data debatida',
    theme: 'Visões de encorajamento para reconstruir, e a esperança de um rei humilde.',
    context:
      'Contemporâneo de Ageu, Zacarias encoraja a comunidade pós-exílio com oito visões noturnas cheias de símbolos. A segunda metade traz oráculos sobre um rei montado num jumento e um pastor ferido, muito citados no Novo Testamento.',
  },
  mal: {
    author: 'O profeta Malaquias (o nome significa "meu mensageiro")',
    era: 'Cerca de 460–430 a.C., após a reconstrução do templo',
    theme: 'Um chamado à fidelidade sincera no culto, no casamento e nos dízimos.',
    context:
      'Com o templo funcionando, o povo caiu em rotina e cinismo religioso: ofertas defeituosas, sacerdotes negligentes, injustiça social. Malaquias usa perguntas e respostas para confrontar e consolar os fiéis. Anuncia a vinda de um mensageiro antes do dia do Senhor.',
  },

  // ===== Novo Testamento — Evangelhos e Atos =====
  mat: {
    author: 'Tradicionalmente atribuído a Mateus, o cobrador de impostos e apóstolo',
    era: 'Cerca de 60–80 d.C. (data debatida)',
    theme: 'Jesus, o Messias prometido e Rei, que cumpre as Escrituras de Israel.',
    context:
      'Escrito com forte atenção ao público judeu, cita muitas profecias do Antigo Testamento e organiza o ensino de Jesus em cinco grandes discursos, como o Sermão do Monte. Começa com a genealogia desde Abraão e termina com a Grande Comissão. É o primeiro livro do Novo Testamento.',
  },
  mar: {
    author: 'Tradicionalmente atribuído a Marcos, companheiro de Pedro e de Paulo',
    era: 'Cerca de 65–70 d.C.; considerado por muitos o evangelho mais antigo',
    theme: 'Jesus, o Servo de Deus em ação, a caminho da cruz.',
    context:
      'É o evangelho mais curto e direto, cheio de ação e da palavra "imediatamente". Mostra Jesus curando, expulsando demônios e formando discípulos que demoram a entender. Grande parte final se concentra na última semana em Jerusalém.',
  },
  luc: {
    author: 'Tradicionalmente atribuído a Lucas, médico e companheiro de Paulo',
    era: 'Cerca de 60–85 d.C. (data debatida)',
    theme: 'Jesus, o Salvador de todos: pobres, estrangeiros, mulheres e pecadores.',
    context:
      'Lucas declara ter investigado tudo com cuidado e escreve a Teófilo em ordem. Destaca oração, o Espírito Santo e parábolas exclusivas, como o filho pródigo e o bom samaritano. É a primeira parte de uma obra em dois volumes, continuada em Atos.',
  },
  joa: {
    author: 'Tradicionalmente atribuído ao apóstolo João, filho de Zebedeu',
    era: 'Cerca de 85–95 d.C. (data debatida)',
    theme: 'Jesus, o Filho de Deus e a Palavra eterna, para que creiamos e tenhamos vida.',
    context:
      'Diferente dos outros três evangelhos, traz longos discursos, sete sinais e as declarações "Eu sou" de Jesus. Começa antes da criação — "No princípio era a Palavra" — e dedica quase metade ao caminho até a cruz e à ressurreição. O próprio livro declara seu propósito: gerar fé em Jesus como Cristo e Filho de Deus.',
  },
  ato: {
    author: 'Tradicionalmente atribuído a Lucas, autor do evangelho de Lucas',
    era: 'Cerca de 62–85 d.C. (data debatida)',
    theme: 'O Espírito Santo impulsiona a igreja de Jerusalém até os confins da terra.',
    context:
      'Continua o evangelho de Lucas: Pentecostes, a vida da primeira comunidade, perseguições e a conversão de Paulo. A segunda metade acompanha as viagens missionárias de Paulo até sua prisão em Roma. Mostra o evangelho rompendo barreiras entre judeus e gentios.',
  },

  // ===== Cartas de Paulo =====
  rom: {
    author: 'O apóstolo Paulo',
    era: 'Cerca de 57 d.C., escrita de Corinto',
    theme: 'O evangelho explicado: todos pecaram e são justificados pela fé em Cristo.',
    context:
      'Paulo escreve a uma igreja que ainda não visitou, em Roma, capital do império. É sua carta mais sistemática: pecado, graça, fé, o papel de Israel e a vida transformada. Prepara também uma futura viagem missionária à Espanha.',
  },
  '1co': {
    author: 'O apóstolo Paulo',
    era: 'Cerca de 55 d.C., escrita de Éfeso',
    theme: 'Corrigir uma igreja dividida e aplicar o evangelho aos problemas do dia a dia.',
    context:
      'Corinto era cidade portuária rica e moralmente confusa; a igreja tinha divisões, imoralidade e disputas. Paulo responde a perguntas sobre casamento, comida, dons espirituais e ressurreição. Inclui o famoso capítulo sobre o amor (capítulo 13).',
  },
  '2co': {
    author: 'O apóstolo Paulo',
    era: 'Cerca de 56 d.C., escrita da Macedônia',
    theme: 'A defesa do ministério apostólico: força de Deus na fraqueza humana.',
    context:
      'Após uma visita dolorosa e uma carta severa, Paulo se reconcilia com os coríntios, mas ainda enfrenta críticos que questionam sua autoridade. Fala abertamente de sofrimentos, do "espinho na carne" e da coleta para os pobres de Jerusalém. É sua carta mais pessoal.',
  },
  gal: {
    author: 'O apóstolo Paulo',
    era: 'Cerca de 48–55 d.C. (data debatida)',
    theme: 'Liberdade em Cristo: ninguém é justificado pelas obras da Lei, mas pela fé.',
    context:
      'Igrejas da Galácia estavam sendo pressionadas a adotar a circuncisão e a Lei judaica para serem aceitas por Deus. Paulo reage com firmeza, defendendo o evangelho da graça e a vida guiada pelo Espírito. É uma das cartas mais apaixonadas de Paulo.',
  },
  efe: {
    author: 'Atribuída a Paulo; alguns estudiosos debatem a autoria',
    era: 'Cerca de 60–62 d.C., tradicionalmente durante a prisão em Roma',
    theme: 'A igreja como corpo de Cristo: unidade, graça e vida nova.',
    context:
      'Carta de tom amplo e solene, talvez circulada entre várias igrejas da região de Éfeso. A primeira metade celebra as bênçãos em Cristo; a segunda orienta a vida prática em família, trabalho e batalha espiritual. Termina com a imagem da armadura de Deus.',
  },
  fil: {
    author: 'O apóstolo Paulo',
    era: 'Cerca de 61–62 d.C., escrita da prisão (tradicionalmente em Roma)',
    theme: 'Alegria e contentamento em Cristo, mesmo em meio ao sofrimento.',
    context:
      'Filipos foi a primeira igreja fundada por Paulo na Europa, e a carta é calorosa, de agradecimento por ajuda recebida. Paulo, preso, fala de alegria, humildade — com o hino sobre Cristo que se esvaziou — e de seguir rumo ao alvo. É conhecida como a carta da alegria.',
  },
  col: {
    author: 'Atribuída a Paulo; alguns estudiosos debatem a autoria',
    era: 'Cerca de 60–62 d.C., tradicionalmente durante a prisão em Roma',
    theme: 'Cristo é supremo e suficiente: nada deve ser acrescentado a ele.',
    context:
      'A igreja de Colossos, que Paulo não conhecia pessoalmente, enfrentava ensinos que misturavam filosofia, regras e culto a anjos. A carta exalta Cristo como imagem de Deus e cabeça da igreja. Traz também orientações práticas para a vida em família e no trabalho.',
  },
  '1te': {
    author: 'O apóstolo Paulo, com Silas e Timóteo',
    era: 'Cerca de 50–51 d.C.; entre as cartas mais antigas de Paulo',
    theme: 'Encorajar uma igreja jovem e perseguida a permanecer firme e esperançosa.',
    context:
      'Paulo fundou a igreja de Tessalônica e teve de sair às pressas; depois, envia Timóteo e recebe boas notícias. A carta agradece, defende seu ministério e responde a dúvidas sobre os que morreram e a volta de Cristo. O tom é afetuoso, como de pai para filhos.',
  },
  '2te': {
    author: 'Atribuída a Paulo, com Silas e Timóteo; alguns estudiosos debatem a autoria',
    era: 'Cerca de 51–52 d.C. (datação tradicional)',
    theme: 'Perseverança na perseguição e correção sobre o dia do Senhor.',
    context:
      'Escrita pouco depois da primeira carta, consola os tessalonicenses sob pressão e corrige a ideia de que o dia do Senhor já teria chegado. Adverte contra a ociosidade de quem abandonou o trabalho esperando o fim. Reafirma que Deus fará justiça.',
  },
  '1ti': {
    author: 'Atribuída a Paulo; a autoria das cartas pastorais é debatida',
    era: 'Cerca de 62–65 d.C. (datação tradicional)',
    theme: 'Organizar a igreja: liderança saudável e ensino fiel.',
    context:
      'Timóteo, jovem colaborador de Paulo, ficou em Éfeso para enfrentar falsos mestres. A carta orienta sobre oração, qualificações de bispos e diáconos, cuidado com viúvas e uso do dinheiro. Junto com 2 Timóteo e Tito, forma as chamadas cartas pastorais.',
  },
  '2ti': {
    author: 'Atribuída a Paulo; a autoria das cartas pastorais é debatida',
    era: 'Cerca de 66–67 d.C. (datação tradicional), da prisão em Roma',
    theme: 'As últimas palavras de Paulo: guardar o evangelho e perseverar até o fim.',
    context:
      'Com tom de despedida, Paulo, preso e esperando a morte, encoraja Timóteo a não se envergonhar do evangelho. Lembra sua própria carreira e pede que venha logo, trazendo sua capa e seus livros. Destaca a autoridade e a utilidade das Escrituras.',
  },
  tit: {
    author: 'Atribuída a Paulo; a autoria das cartas pastorais é debatida',
    era: 'Cerca de 62–65 d.C. (datação tradicional)',
    theme: 'Estabelecer liderança e boa conduta nas igrejas de Creta.',
    context:
      'Tito ficou na ilha de Creta para organizar comunidades novas em um ambiente de má reputação. A carta trata de presbíteros, falsos mestres e comportamento de diferentes grupos. Liga a graça de Deus a uma vida sóbria, justa e piedosa.',
  },
  flm: {
    author: 'O apóstolo Paulo',
    era: 'Cerca de 60–62 d.C., escrita da prisão',
    theme: 'Reconciliação: receber de volta, como irmão, o escravo fugido Onésimo.',
    context:
      'É a carta mais curta de Paulo, um bilhete pessoal a Filemom, senhor de Onésimo, que fugiu e se converteu junto a Paulo. Paulo pede que o receba não mais como escravo, mas como irmão amado, e se oferece para pagar qualquer dívida. Mostra o evangelho transformando relações sociais.',
  },

  // ===== Cartas gerais =====
  heb: {
    author: 'Autor não identificado; já foi atribuída a Paulo, mas o estilo é bem diferente',
    era: 'Cerca de 60–95 d.C. (data debatida), antes ou depois da destruição do templo',
    theme: 'Jesus é superior a anjos, a Moisés e aos sacerdotes: o sumo sacerdote definitivo.',
    context:
      'Escrita a cristãos de origem judaica tentados a voltar atrás sob pressão. Compara Cristo com as instituições do Antigo Testamento e mostra a nova aliança como melhor. Inclui o famoso capítulo 11, com a lista dos heróis da fé.',
  },
  tia: {
    author: 'Tradicionalmente atribuída a Tiago, irmão de Jesus e líder da igreja de Jerusalém',
    era: 'Cerca de 45–62 d.C. (data debatida); talvez a carta mais antiga do Novo Testamento',
    theme: 'Fé viva se mostra em obras: sabedoria prática para o dia a dia.',
    context:
      'Dirigida a cristãos judeus dispersos, trata de provações, controle da língua, favoritismo aos ricos e cuidado com órfãos e viúvas. Seu estilo lembra os provérbios do Antigo Testamento. Insiste que fé sem obras é morta.',
  },
  '1pe': {
    author: 'Tradicionalmente atribuída ao apóstolo Pedro',
    era: 'Cerca de 62–64 d.C. (datação tradicional)',
    theme: 'Esperança viva e conduta santa em meio ao sofrimento e à hostilidade.',
    context:
      'Pedro escreve a igrejas da Ásia Menor (atual Turquia) que enfrentam pressão e calúnias por sua fé. Chama os cristãos de peregrinos e exilados neste mundo e os encoraja a responder com mansidão. Aponta para o exemplo de Cristo que sofreu sem revidar.',
  },
  '2pe': {
    author: 'Atribuída ao apóstolo Pedro; a autoria é bastante debatida',
    era: 'Cerca de 65–68 d.C. na datação tradicional; propostas posteriores também existem',
    theme: 'Crescer no conhecimento de Cristo e resistir a falsos mestres.',
    context:
      'Apresenta-se como carta de despedida de Pedro, exortando a lembrar o ensino apostólico. Denuncia mestres que negam o juízo e vivem na imoralidade. Responde também aos que zombam da demora da volta de Cristo.',
  },
  '1jo': {
    author: 'Tradicionalmente atribuída ao apóstolo João',
    era: 'Cerca de 85–95 d.C.',
    theme: 'Certeza da vida eterna: Deus é luz e amor, e quem crê anda como Jesus andou.',
    context:
      'Escrita a comunidades abaladas por mestres que negavam que Jesus veio em carne e abandonaram a igreja. Oferece testes simples da fé verdadeira: obediência, amor aos irmãos e confissão de Cristo. O tom é pastoral e repetitivo, como de um pai idoso.',
  },
  '2jo': {
    author: 'Assinada "o presbítero"; tradicionalmente atribuída ao apóstolo João',
    era: 'Cerca de 85–95 d.C.',
    theme: 'Andar na verdade e no amor, sem acolher quem nega Cristo.',
    context:
      'Bilhete curto dirigido a uma "senhora eleita" — provavelmente uma igreja e seus membros. Elogia a fidelidade, repete o mandamento do amor e adverte a não receber mestres enganadores. É uma das cartas mais breves da Bíblia.',
  },
  '3jo': {
    author: 'Assinada "o presbítero"; tradicionalmente atribuída ao apóstolo João',
    era: 'Cerca de 85–95 d.C.',
    theme: 'Hospitalidade fiel aos servos de Deus e advertência contra o orgulho.',
    context:
      'Carta pessoal a Gaio, elogiado por acolher missionários viajantes. Contrasta com Diótrefes, líder que quer o primeiro lugar e expulsa quem discorda. Mostra, em miniatura, conflitos e virtudes da igreja primitiva.',
  },
  jud: {
    author: 'Tradicionalmente atribuída a Judas, irmão de Tiago e de Jesus',
    era: 'Cerca de 65–80 d.C. (data debatida)',
    theme: 'Defender a fé contra mestres que transformam a graça em libertinagem.',
    context:
      'Carta curta e urgente, dirigida a cristãos infiltrados por falsos mestres imorais. Usa exemplos do Antigo Testamento e até tradições judaicas para anunciar juízo. Termina com uma das mais belas doxologias do Novo Testamento.',
  },
  apo: {
    author: 'João, servo de Deus exilado em Patmos; tradição o identifica com o apóstolo João',
    era: 'Cerca de 95 d.C., no reinado de Domiciano (data debatida)',
    theme: 'Jesus, o Cordeiro vitorioso, reina: Deus julgará o mal e renovará todas as coisas.',
    context:
      'Começa com cartas a sete igrejas da Ásia Menor e segue com visões simbólicas de selos, trombetas e taças, escritas para consolar cristãos perseguidos pelo Império Romano. Usa linguagem do Antigo Testamento, sobretudo de Daniel e Ezequiel. Termina com o novo céu, a nova terra e a nova Jerusalém.',
  },
};
