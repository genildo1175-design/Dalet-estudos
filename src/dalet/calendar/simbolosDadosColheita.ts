import { dimensoes, r, type SimboloFesta } from './simbolosTipos';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação V, símbolos das
 * festas, lote 7 (19 dez 2026): os oito símbolos da
 * colheita. Bíblia como fonte primária; tradição declarada
 * como tradição — a libação de água de Sucot é prática do
 * Segundo Templo, não prescrição de Levítico 23, e a
 * ligação Sinai–Pentecostes é interpretação posterior, não
 * afirmação de Êxodo ou de Atos. Citações curtas e
 * parafraseadas; cada conexão com selo de evidência.
 */

export const SIMBOLOS_COLHEITA: SimboloFesta[] = [
  {
    id: 'agua',
    nome: 'Água',
    original: 'מַיִם · ὕδωρ',
    transliteracao: 'máyim (hebraico) · hýdōr (grego) — pronúncia: má-im, í-dor',
    festas:
      'Sucot (Cabanas), pela libação de água da tradição do Segundo Templo; lavagens e purificações do santuário ao longo do ano',
    simbolismo: 'Água',
    dimensoes: dimensoes([
      'Numa terra de chuvas de estação, água é vida, colheita e sobrevivência, e no santuário ela também lava e purifica. Os sacerdotes se lavavam na bacia de bronze antes de servir, e a água da purificação tratava da impureza de quem tocava um morto. Em Sucot, já na época do Segundo Templo, água era derramada junto ao altar pedindo chuva para o ano que começava.',
      'A água abre e fecha os grandes atos de Deus no Antigo Testamento: o Espírito paira sobre as águas na criação, o dilúvio julga, o mar se abre para Israel sair do Egito e o Jordão se abre para entrar na terra. No deserto, Deus faz sair água da rocha para um povo que murmura de sede. Poços, fontes e rios marcam alianças, encontros e o cuidado de Deus com quem não tem como se sustentar sozinho.',
      'Os profetas transformam a água em imagem da salvação que vem. Isaías convida os sedentos a tirar água com alegria das fontes da salvação e a vir comprar sem dinheiro. Ezequiel promete água pura aspergida sobre Israel e vê um rio saindo do templo que torna o mar Morto vivo; Zacarias anuncia águas vivas saindo de Jerusalém no dia do Senhor.',
      'Jesus é batizado nas águas do Jordão e, junto ao poço de Jacó, oferece à samaritana uma água que se torna fonte a jorrar para a vida eterna. No último e grande dia da festa de Sucot, ele se levanta e convida quem tem sede a vir a ele e beber. Em Caná, a água das talhas de purificação se torna vinho, e na cruz sai do seu lado sangue e água.',
      'As cartas leem a água a partir de Cristo e do Espírito. Paulo chama a rocha do deserto de figura de Cristo, de quem o povo bebeu, e fala da lavagem da água pela palavra que santifica a igreja. Tito fala da lavagem da regeneração, Hebreus do coração aspergido e do corpo lavado com água pura, e Pedro liga a água do dilúvio ao batismo que agora salva.',
      'Em Apocalipse, a água chega ao seu destino final. O Cordeiro guia os seus às fontes das águas da vida e Deus enxuga toda lágrima. Da cidade nova sai o rio da água da vida, claro como cristal, do trono de Deus e do Cordeiro, e o convite final do livro é para quem tem sede tomar de graça da água da vida.',
      'A relação cristológica mais forte é declarada pelo próprio Evangelho de João: ao falar dos rios de água viva, Jesus se refere ao Espírito, que seria dado depois da sua glorificação. Isso liga a sede de Sucot e a promessa dos profetas à pessoa de Cristo e ao dom do Espírito. Já dizer que cada libação de água prefigurava um ato específico de Jesus vai além do que os textos afirmam.',
      'Levítico 23 ordena cabanas, ramos e alegria em Sucot, mas não ordena libação de água; esse rito é conhecido pela tradição judaica do Segundo Templo, registrada depois na Mishná. O cenário da fala de Jesus em João 7 combina com esse rito, e essa combinação é uma leitura de contexto bem fundamentada. Ela deve ser apresentada como interpretação do cenário, não como se Levítico tivesse prescrito a libação.',
    ]),
    conexoes: [
      {
        para: 'cabanas',
        texto:
          'Zacarias situa as águas vivas saindo de Jerusalém no mesmo capítulo em que as nações sobem para a festa das Cabanas, e João coloca o convite de Jesus a beber no último dia dessa festa: alusão identificável entre festa e água.',
        nivel: 2,
        referencias: [
          r('zac', 'Zacarias', 14, 8, 'Zacarias 14:8 — águas vivas de Jerusalém'),
          r('joa', 'João', 7, 37, 'João 7:37–39 — quem tem sede venha a mim'),
        ],
      },
      {
        para: 'vinho',
        texto:
          'Em Caná, o relato afirma expressamente que a água das talhas de purificação se tornou vinho, e João chama isso de primeiro sinal de Jesus.',
        nivel: 1,
        referencias: [
          r('joa', 'João', 2, 9, 'João 2:6–11 — a água feita vinho'),
          r('joa', 'João', 4, 14, 'João 4:13–14 — água que jorra para a vida eterna'),
        ],
      },
      {
        para: 'sangue',
        texto:
          'João registra sangue e água saindo do lado de Jesus morto, e a primeira carta de João retoma os dois, com o Espírito, como testemunhas concordes: imagem retomada de modo reconhecível dentro dos escritos de João.',
        nivel: 2,
        referencias: [
          r('joa', 'João', 19, 34, 'João 19:34 — sangue e água'),
          r('1jo', '1 João', 5, 6, '1 João 5:6–8 — Espírito, água e sangue'),
        ],
      },
    ],
  },
  {
    id: 'vinho',
    nome: 'Vinho',
    original: 'יַיִן · οἶνος',
    transliteracao: 'yáyin (hebraico) · oînos (grego) — pronúncia: iá-in, ói-nos',
    festas:
      'Libações que acompanhavam as ofertas do santuário; refeições das festas de peregrinação e da colheita das uvas',
    simbolismo: 'Vinho',
    dimensoes: dimensoes([
      'O vinho era alimento, alegria da mesa e oferta: uma libação de vinho acompanhava o cordeiro da manhã e da tarde e as ofertas das festas. Ao mesmo tempo, o texto cerca o vinho de limites claros. O sacerdote não bebia vinho ao entrar para servir, e o nazireu se abstinha dele durante todo o voto.',
      'No Antigo Testamento o vinho aparece nos dois lados da vida de Israel. Melquisedeque traz pão e vinho a Abraão, o salmo diz que o vinho alegra o coração do homem, e a terra prometida é descrita com vinhas e lagares. Mas Noé se embriaga, os provérbios advertem que o vinho escarnece, e a falta de vinho novo é sinal de juízo sobre a terra.',
      'Os profetas usam o vinho para o banquete da restauração e para a taça do juízo. Isaías anuncia um banquete de vinhos bem guardados para todos os povos e convida a comprar vinho e leite sem dinheiro. Jeremias, em sentido contrário, recebe a taça do vinho da ira para dar a beber às nações, imagem que atravessa toda a profecia posterior.',
      'Nos Evangelhos, Jesus transforma água em vinho em Caná, é acusado de ser amigo de publicanos e de beber vinho, e fala do vinho novo que não cabe em odres velhos. Na última ceia, ele toma o cálice, chama o conteúdo de fruto da videira e o liga ao seu sangue da aliança. Na parábola da videira, ele se declara a videira verdadeira, de onde vem o fruto.',
      'Paulo transmite o cálice da ceia como nova aliança no sangue de Cristo e adverte os coríntios contra a embriaguez à mesa do Senhor. Aos efésios, ele contrapõe encher-se de vinho, em que há dissolução, a encher-se do Espírito. E a Timóteo recomenda um pouco de vinho por causa do estômago, lembrando que nem todo uso do vinho na Bíblia é símbolo.',
      'Em Apocalipse, o vinho aparece sobretudo como juízo e sedução. Quem adora a besta bebe do vinho da ira de Deus, Babilônia embriaga as nações com o vinho da sua prostituição, e o lagar da ira é pisado fora da cidade. O banquete final das bodas do Cordeiro é anunciado sem que o texto nomeie vinho na mesa.',
      'A ligação central é declarada pelo próprio Jesus: o cálice é o seu sangue da aliança, derramado por muitos. Isso coloca o vinho da ceia em relação direta com o sangue das ofertas, sem precisar de alegoria. Já ligar o pão e o vinho de Melquisedeque à ceia é leitura tipológica posterior, pois a carta aos Hebreus fala do sacerdócio de Melquisedeque sem mencionar o pão e o vinho.',
      'Os quatro cálices do Seder de Pessach pertencem ao desenvolvimento judaico posterior à destruição do templo e não devem ser projetados sobre a ceia de Jesus como se já existissem naquela forma. O que os Evangelhos registram é um cálice chamado fruto da videira, com palavras de aliança. A cor do vinho, o teor e os detalhes do rito não são explicados pelo texto e não viram doutrina.',
    ]),
    conexoes: [
      {
        para: 'sangue',
        texto:
          'Na ceia, Jesus declara expressamente que o cálice é o seu sangue da aliança, e Paulo repete a declaração ao transmitir a tradição da mesa.',
        nivel: 1,
        referencias: [
          r('mat', 'Mateus', 26, 28, 'Mateus 26:27–29 — o cálice e o sangue da aliança'),
          r('1co', '1 Coríntios', 11, 25, '1 Coríntios 11:25 — cálice da nova aliança'),
        ],
      },
      {
        para: 'agua',
        texto:
          'O primeiro sinal em Caná liga água de purificação e vinho de festa num mesmo relato, e João o apresenta como manifestação da glória de Jesus.',
        nivel: 1,
        referencias: [
          r('joa', 'João', 2, 10, 'João 2:9–11 — o melhor vinho guardado até agora'),
          r('sal', 'Salmos', 104, 15, 'Salmos 104:14–15 — o vinho que alegra o coração'),
        ],
      },
      {
        para: 'alegria',
        texto:
          'O salmo da criação e o banquete de Isaías associam o vinho à alegria dada por Deus, e a festa de casamento em Caná segue a mesma linha de imagem.',
        nivel: 2,
        referencias: [
          r('sal', 'Salmos', 104, 15, 'Salmos 104:15 — vinho que alegra o coração'),
          r('isa', 'Isaías', 25, 6, 'Isaías 25:6 — banquete de vinhos bem guardados'),
        ],
      },
    ],
  },
  {
    id: 'trigo',
    nome: 'Trigo',
    original: 'חִטָּה · σῖτος',
    transliteracao: 'chittá (hebraico) · sîtos (grego) — pronúncia: ri-tá, sí-tos',
    festas:
      'Shavuot (Semanas/Pentecostes), nos dois pães de farinha de trigo; ofertas de cereais ao longo do ano',
    dimensoes: dimensoes([
      'O trigo era o cereal nobre da terra, colhido depois da cevada, moído em farinha fina para o pão de cada dia e para as ofertas. A oferta de cereais era de farinha de trigo com azeite e incenso, e os pães da presença, postos diante do Senhor, também eram de farinha fina. Em Shavuot, dois pães levedados de farinha de trigo eram apresentados como primícias da colheita do trigo.',
      'A terra prometida é descrita como terra de trigo e cevada, de vinhas e figueiras, e a abundância de trigo marca os tempos de bênção, dos celeiros de José no Egito à provisão da mesa de Salomão. Rute respiga nos campos até o fim da ceifa da cevada e do trigo, e a lei manda deixar as respigas e os cantos do campo para o pobre e o estrangeiro. Sem trigo, a fome aperta e o povo desce ao Egito.',
      'Os profetas leem a eira como termômetro da aliança. Joel promete eiras cheias de trigo e lagares transbordando quando Deus restaura o seu povo. Amós, ao contrário, denuncia os que diminuem a medida e aumentam o preço para vender até o refugo do trigo, e Oseias anuncia que Deus retirará o seu trigo de quem o atribui aos ídolos.',
      'Jesus usa o trigo para falar do reino e de si mesmo. Na parábola do joio, o trigo cresce junto com o joio até a ceifa, quando é recolhido no celeiro. E ele declara que, se o grão de trigo caído na terra não morrer, fica só, mas, se morrer, produz muito fruto, falando da sua própria morte.',
      'Paulo usa o grão semeado para explicar a ressurreição: semeia-se um grão nu, de trigo ou de outra semente, e Deus lhe dá o corpo que quer. Ele também diz que, sendo um só pão, os muitos são um só corpo, ligando o pão da mesa à unidade da igreja. E lembra que Deus, que dá semente ao que semeia, também dá pão para alimento.',
      'Em Apocalipse, o trigo aparece no preço da fome e na mercadoria de Babilônia. Ao abrir-se o terceiro selo, uma medida de trigo custa um denário, salário de um dia, sinal de escassez extrema. Na lista das cargas que ninguém mais compra de Babilônia, o trigo entra entre os bens do comércio que sustentava o luxo da cidade.',
      'A relação cristológica mais direta é a palavra do próprio Jesus sobre o grão de trigo que morre para dar fruto, dita na semana da sua morte. O pão da vida, no discurso de João 6, também liga o pão cotidiano à pessoa de Cristo, embora os pães multiplicados naquele capítulo sejam de cevada. O trigo de Shavuot, por si, não é explicado no Novo Testamento como figura de Cristo.',
      'Levítico 23 não explica o que os dois pães de Shavuot representam; diz apenas que são primícias ao Senhor, levedados, coisa rara nas ofertas. Leituras que veem neles judeus e gentios, ou a igreja em dois tempos, são interpretação teológica posterior, declarada como tal. O explícito é colheita, primícias e gratidão; o resto é proposta de leitura.',
    ]),
    conexoes: [
      {
        para: 'primeira-colheita',
        texto:
          'Levítico chama expressamente os dois pães de trigo de Shavuot de primícias ao Senhor, ligando o trigo à primeira parte da colheita entregue a Deus.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — dois pães das primícias'),
          r('lev', 'Levítico', 23, 20, 'Levítico 23:20 — pães das primícias movidos diante do Senhor'),
        ],
      },
      {
        para: 'fermento',
        texto:
          'Os dois pães de trigo de Shavuot eram cozidos com fermento, exceção declarada num sistema em que a oferta de cereais queimada no altar não levava fermento.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — pães levedados das primícias'),
          r('lev', 'Levítico', 2, 11, 'Levítico 2:11 — sem fermento na oferta queimada'),
        ],
      },
      {
        para: 'cinquenta-dias',
        texto:
          'A contagem de cinquenta dias termina justamente na apresentação dos pães de trigo, de modo que o trigo marca o fim do ciclo que começou com o molho das primícias.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 16, 'Levítico 23:15–17 — cinquenta dias e nova oferta de cereais'),
          r('num', 'Números', 28, 26, 'Números 28:26 — dia das primícias em Shavuot'),
        ],
      },
    ],
  },
  {
    id: 'cevada',
    nome: 'Cevada',
    original: 'שְׂעֹרָה · κριθή',
    transliteracao: 'seorá (hebraico) · krithé (grego) — pronúncia: se-o-rá, kri-thé',
    festas:
      'Primícias, no molho do início da ceifa segundo a tradição; época da Páscoa e dos Pães Asmos, quando a cevada já espigava',
    dimensoes: dimensoes([
      'A cevada é o cereal que amadurece primeiro, ainda na primavera, antes do trigo, e servia de alimento simples para gente pobre e também para os animais. Por amadurecer cedo, ela marca o começo da ceifa e o calendário das festas da primavera. A farinha de cevada aparece ainda na oferta do caso de ciúme, sem azeite e sem incenso, por ser oferta de lembrança de iniquidade.',
      'O granizo da sétima praga feriu a cevada porque ela já estava espigada, enquanto o trigo, mais tardio, escapou, e esse detalhe fixa a estação da saída do Egito. Rute chega a Belém no princípio da ceifa da cevada e respiga no campo de Boaz. Um homem traz a Eliseu vinte pães de cevada das primícias, e o pão de cevada do sonho do midianita anuncia a vitória de Gideão.',
      'Nos profetas, a cevada aparece em sinais de cerco e de luto. Ezequiel come pão feito também de cevada, por peso e com escassez, como sinal do cerco de Jerusalém. Joel manda os lavradores se envergonharem porque a colheita do campo, trigo e cevada, se perdeu, e Isaías descreve a ordem sábia de semear cada grão no seu lugar.',
      'Nos Evangelhos, a cevada aparece uma vez, mas em lugar decisivo: os cinco pães de cevada e dois peixes de um rapaz, com os quais Jesus alimenta a multidão. João faz questão de registrar que eram pães de cevada, o pão simples do povo. É depois desse sinal que Jesus se declara o pão da vida.',
      'As cartas apostólicas não nomeiam a cevada nem fazem dela símbolo. Paulo fala de pão, de grão semeado e de semente em geral, sem distinguir o cereal. Ligar a cevada a alguma doutrina das cartas seria forçar o texto; o honesto é registrar a ausência e trabalhar só com a imagem geral do pão.',
      'Em Apocalipse, a cevada é nomeada uma vez, no terceiro selo: três medidas de cevada por um denário, ao lado de uma medida de trigo pelo mesmo preço, retrato de fome em que o cereal simples rende mais volume pelo salário do dia. Fora isso, a ceifa final da terra é descrita sem nomear cereal. O livro usa a cevada como preço de escassez, não como símbolo de festa.',
      'A relação cristológica passa pelo sinal da multiplicação: do pão simples de cevada, Jesus faz sobrar doze cestos e depois se apresenta como o pão que desceu do céu. Dizer que a cevada, por ser pão de pobre, figura a humildade de Cristo é leitura de pregação posterior, plausível como imagem, mas não declarada por João. O texto declara o sinal e o discurso do pão da vida, não um simbolismo da cevada.',
      'Levítico 23 manda trazer um molho das primícias da ceifa, mas não nomeia o cereal desse molho. A identificação com a cevada vem da estação do ano, do início da ceifa registrado em Rute e da tradição judaica que guardou a prática. É identificação bem fundamentada, mas deve ser declarada como tradição e contexto, não como palavra do texto de Levítico.',
    ]),
    conexoes: [
      {
        para: 'primeira-colheita',
        texto:
          'A ligação do molho das primícias com a cevada vem da estação e da tradição judaica, pois Levítico não nomeia o cereal: interpretação tradicional declarada, não afirmação do texto.',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 10, 'Levítico 23:10–11 — o molho das primícias'),
          r('rut', 'Rute', 1, 22, 'Rute 1:22 — princípio da ceifa da cevada'),
        ],
      },
      {
        para: 'trigo',
        texto:
          'Cevada e trigo aparecem juntos na descrição da terra e na ordem da semeadura, como os dois cereais que abrem e fecham a ceifa da primavera.',
        nivel: 2,
        referencias: [
          r('deu', 'Deuteronômio', 8, 8, 'Deuteronômio 8:8 — terra de trigo e cevada'),
          r('isa', 'Isaías', 28, 25, 'Isaías 28:25 — cevada e trigo no seu lugar'),
        ],
      },
      {
        para: 'paes-sem-fermento',
        texto:
          'A cevada já espigada na época das pragas e o molho movido durante a semana dos Ázimos situam a cevada na mesma estação da Páscoa: correspondência de calendário fundamentada nos textos.',
        nivel: 3,
        referencias: [
          r('exo', 'Êxodo', 9, 31, 'Êxodo 9:31–32 — cevada espigada, trigo tardio'),
          r('lev', 'Levítico', 23, 11, 'Levítico 23:11 — molho movido no dia seguinte ao sábado'),
        ],
      },
    ],
  },
  {
    id: 'frutos',
    nome: 'Frutos',
    original: 'פְּרִי · καρπός',
    transliteracao: 'perí (hebraico) · karpós (grego) — pronúncia: pe-rí, kar-pós',
    festas:
      'Sucot (Cabanas), festa da colheita dos frutos; primícias dos frutos da terra levadas em cesto ao santuário',
    dimensoes: dimensoes([
      'Fruto é o resultado visível da terra que Deus dá, e a primeira parte dele volta para Deus. O israelita punha as primícias de todos os frutos da terra num cesto, levava ao lugar escolhido e confessava a história do povo diante do sacerdote. Em Sucot, ao recolher os frutos da eira e do lagar, Israel tomava fruto de árvores formosas e ramos e se alegrava diante do Senhor por sete dias.',
      'Deus cria árvores que dão fruto segundo a sua espécie e entrega os frutos como alimento, mas reserva a árvore do conhecimento, cujo fruto é comido em desobediência. Os espias trazem da terra um cacho de uvas tão grande que é carregado por dois homens, prova concreta da promessa. A lei protege o fruto futuro: a árvore nova só é comida do quinto ano em diante, e os cantos da colheita ficam para o pobre.',
      'Os profetas fazem do fruto o retrato do povo. Na canção da vinha, Deus espera uvas boas e recebe uvas bravas, isto é, espera justiça e recebe opressão. Jeremias compara o justo à árvore plantada junto às águas, que não deixa de dar fruto, Amós vê um cesto de frutos de verão e ouve que chegou o fim, e Ezequiel vê árvores junto ao rio do templo dando fruto novo a cada mês.',
      'Jesus mede a árvore pelo fruto e as pessoas pelas obras: pelos frutos se conhecem os falsos profetas. Ele amaldiçoa a figueira sem fruto, conta a parábola dos lavradores que negam os frutos da vinha ao dono e declara ser a videira verdadeira, em quem os ramos permanecem para dar muito fruto. O fruto, nos Evangelhos, é a prova visível de uma vida ligada a ele.',
      'Paulo chama de fruto do Espírito, no singular, o conjunto de amor, alegria, paz e demais virtudes que o Espírito produz. Ele fala do fruto para a santificação, do fruto de justiça cheio por Jesus Cristo e do fruto que cresce em toda boa obra. Hebreus chama de fruto dos lábios o sacrifício de louvor, mostrando como a imagem agrícola vira linguagem da vida cristã.',
      'Em Apocalipse, a árvore da vida volta a aparecer junto ao rio da cidade, dando doze frutos, um a cada mês, com folhas para a cura das nações. Do outro lado, Babilônia perde os frutos que a sua alma desejava, e a colheita final é descrita também como vindima, com os cachos da videira da terra lançados no lagar da ira.',
      'A relação cristológica declarada é a da videira: Jesus se apresenta como a videira verdadeira e o Pai como o lavrador, de modo que fruto bom só existe em permanência nele. Paulo acrescenta que Cristo é as primícias dos que dormem, ligando fruto e primeira colheita à ressurreição. Transformar cada fruto das festas numa figura específica de Cristo, sem texto que o diga, é alegoria posterior.',
      'Levítico 23 fala em fruto de árvores formosas em Sucot, sem nomear a espécie; a identificação com a cidra, o etrog, é tradição judaica guardada na prática da festa. Do mesmo modo, o fruto proibido do Éden não é nomeado no Gênesis, e a maçã das pinturas é imagem posterior. Nos dois casos, o texto manda o gesto e a memória, e a espécie exata pertence à tradição declarada.',
    ]),
    conexoes: [
      {
        para: 'ramos',
        texto:
          'Fruto de árvores formosas e ramos de palmeiras e de árvores frondosas são tomados juntos, no mesmo versículo, para a alegria de Sucot.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — fruto e ramos em Sucot'),
          r('nee', 'Neemias', 8, 15, 'Neemias 8:15 — ramos para fazer cabanas'),
        ],
      },
      {
        para: 'primeira-colheita',
        texto:
          'As primícias de todos os frutos da terra eram postas num cesto e apresentadas com a confissão da história de Israel, ligando fruto e primeira colheita no mesmo rito.',
        nivel: 1,
        referencias: [
          r('deu', 'Deuteronômio', 26, 2, 'Deuteronômio 26:2 — primícias dos frutos no cesto'),
          r('deu', 'Deuteronômio', 26, 10, 'Deuteronômio 26:10 — as primícias postas diante do Senhor'),
        ],
      },
      {
        para: 'alegria',
        texto:
          'Tanto a apresentação dos frutos em Deuteronômio quanto a colheita de Sucot em Levítico terminam em alegria diante do Senhor, com o levita e o estrangeiro incluídos.',
        nivel: 2,
        referencias: [
          r('deu', 'Deuteronômio', 26, 11, 'Deuteronômio 26:11 — alegrar-se com todo o bem'),
          r('lev', 'Levítico', 23, 40, 'Levítico 23:40 — alegrar-se por sete dias'),
        ],
      },
    ],
  },
  {
    id: 'primeira-colheita',
    nome: 'Primeira colheita (primícias)',
    original: 'בִּכּוּרִים · ἀπαρχή',
    transliteracao: 'bikkurím (hebraico) · aparché (grego) — pronúncia: bi-ku-rím, a-par-ré',
    festas:
      'Primícias, no molho movido na semana dos Ázimos; Shavuot, nos dois pães; cesto das primícias dos frutos',
    dimensoes: dimensoes([
      'A primeira parte da colheita não era comida em casa: era levada ao santuário e apresentada ao Senhor antes de se comer do grão novo. O molho das primícias era movido pelo sacerdote, e só depois o povo podia comer pão, grão tostado e espigas verdes da nova ceifa. O gesto declara que a terra e o seu fruto pertencem a Deus, e que Israel recebe tudo como dom.',
      'As primícias aparecem em todo o ciclo agrícola: o molho no começo da ceifa, os dois pães em Shavuot e o cesto de frutos com a confissão de Deuteronômio 26. Os primeiros frutos eram dos sacerdotes, como parte do seu sustento, e o povo os trazia com alegria nas reformas de Ezequias e no retorno do exílio. Não trazer as primícias era tratar a terra como se fosse só do homem.',
      'Os profetas transferem a imagem para o próprio povo. Jeremias chama Israel de primícias da colheita do Senhor, santo para ele, e Oseias lembra que Deus achou Israel como primeiros frutos da figueira no deserto. Miqueias, em lamento, deseja os primeiros figos e não os encontra, imagem de um povo onde o justo desapareceu da terra.',
      'Os Evangelhos não usam a palavra primícias, mas usam a imagem da colheita que começa. Jesus diz que os campos já estão brancos para a ceifa e que a seara é grande, mas os trabalhadores são poucos. A primeira colheita, neles, aparece como gente alcançada no começo de um trabalho que ainda vai crescer.',
      'Nas cartas, primícias vira palavra teológica central. Paulo chama Cristo de primícias dos que dormem e o Espírito de primícias da herança que ainda virá, pela qual os crentes gemem esperando a redenção do corpo. Ele chama também os primeiros convertidos de uma casa de primícias daquela região, e Tiago diz que Deus nos gerou para sermos como primícias das suas criaturas.',
      'Em Apocalipse, os cento e quarenta e quatro mil são chamados de comprados dentre os homens como primícias para Deus e para o Cordeiro. A imagem mantém o sentido antigo: a primeira parte, separada e pertencente a Deus, garantia de uma colheita maior que ainda vem. O livro não liga esse grupo a uma festa específica do calendário.',
      'A relação cristológica é declarada por Paulo com todas as letras: Cristo ressuscitou como primícias, e cada um será vivificado na sua ordem. Isso liga a primeira colheita à ressurreição como começo e garantia, não como coincidência de calendário. Afirmar o dia exato do molho movido como prova cronológica da ressurreição depende de uma leitura do sábado de Levítico 23 que já era debatida na época.',
      'Levítico 23 não fala de ressurreição nem de Espírito; fala de molho, sacerdote e proibição de comer do grão novo antes da oferta. Quem aplica a palavra primícias a Cristo, ao Espírito e aos primeiros convertidos é o Novo Testamento, séculos depois. E o dia do molho, o dia seguinte ao sábado, foi lido de modos diferentes por grupos judeus antigos, debate que deve ser declarado, não escondido.',
    ]),
    conexoes: [
      {
        para: 'cevada',
        texto:
          'O molho das primícias é identificado com a cevada pela estação e pela tradição judaica, já que Levítico não nomeia o cereal: interpretação tradicional declarada.',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 10, 'Levítico 23:10–11 — molho das primícias da ceifa'),
          r('rut', 'Rute', 1, 22, 'Rute 1:22 — princípio da ceifa da cevada'),
        ],
      },
      {
        para: 'trigo',
        texto:
          'Em Shavuot, as primícias tomam a forma de dois pães de farinha de trigo apresentados ao Senhor, fechando o ciclo aberto pelo molho.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — pães de trigo das primícias'),
          r('num', 'Números', 28, 26, 'Números 28:26 — dia das primícias'),
        ],
      },
      {
        para: 'cinquenta-dias',
        texto:
          'A contagem começa no dia do molho das primícias e termina cinquenta dias depois, na nova oferta de Shavuot, ligando as duas pontas da colheita.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 15, 'Levítico 23:15–16 — contar desde o molho até cinquenta dias'),
          r('1co', '1 Coríntios', 15, 20, '1 Coríntios 15:20–23 — Cristo, primícias dos que dormem'),
        ],
      },
    ],
  },
  {
    id: 'sete-semanas',
    nome: 'Sete semanas (Shavuot)',
    original: 'שָׁבֻעֹת',
    transliteracao: 'Shavuót — pronúncia: sha-vu-ót, “semanas”',
    festas:
      'Shavuot, a Festa das Semanas, uma das três festas de peregrinação, ao fim da contagem desde as primícias',
    dimensoes: dimensoes([
      'A festa nasce de uma contagem: sete semanas completas desde o dia do molho das primícias, desde que a foice começa na seara. Deuteronômio manda contar sete semanas e celebrar com oferta voluntária, conforme a bênção recebida. A contagem amarra o começo e o fim da ceifa dos cereais e ensina o povo a esperar, dia a dia, pela colheita completa.',
      'No Antigo Testamento, Shavuot é festa da ceifa e das primícias do trabalho semeado no campo, com santa convocação, ofertas próprias e peregrinação ao lugar escolhido. Deuteronômio junta à alegria o filho, a filha, o servo, a serva, o levita, o estrangeiro, o órfão e a viúva. E manda lembrar que Israel foi escravo no Egito, para que a colheita não vire orgulho de dono.',
      'Os profetas não celebram Shavuot pelo nome nem descrevem a sua liturgia. Jeremias fala das semanas determinadas da ceifa como ordem de Deus que o povo deveria temer, e as imagens de colheita dos profetas servem mais ao juízo e à restauração do que ao calendário. O honesto é dizer que a festa das Semanas, nos profetas, aparece pelo ritmo da ceifa, não por nome.',
      'Os Evangelhos não identificam nenhuma visita de Jesus a Jerusalém como festa das Semanas. Jesus sobe a festas nomeadas como Páscoa e Cabanas, e uma festa sem nome em João 5 continua sem identificação segura. As parábolas de crescimento e ceifa combinam com a estação de Shavuot, mas combinarem não é o mesmo que o texto declarar a festa.',
      'Nas cartas, a festa aparece pelo nome grego e como marca de calendário. Paulo escreve que ficará em Éfeso até o Pentecostes, sem desenvolver doutrina sobre as sete semanas. A teologia do Espírito nas cartas fala de primícias e de selo, mas não amarra esses temas à contagem das semanas.',
      'Apocalipse não nomeia Shavuot nem o Pentecostes. O livro fala de colheita e vindima no fim, de sete igrejas, sete selos e sete trombetas, mas ligar esses setes à contagem das sete semanas seria numerologia sem base no texto. A colheita final de Apocalipse é juízo sobre a terra, sem data de festa declarada.',
      'A relação com Cristo passa por Atos: no dia de Pentecostes, o Espírito prometido por Jesus é derramado sobre os discípulos em Jerusalém. Lucas declara o dia e o cumprimento da promessa, e cita Joel sobre o Espírito derramado sobre toda a carne. Já a ligação da festa com a entrega da lei no Sinai é tradição judaica desenvolvida depois, e o Novo Testamento não a afirma.',
      'Em Levítico e Deuteronômio, Shavuot é festa agrícola de ceifa, primícias, alegria partilhada e memória da escravidão. A associação com o Sinai, onde a lei foi dada, cresceu na tradição judaica do período do Segundo Templo e se firmou depois. Apresentar Sinai e Pentecostes como se Êxodo e Atos declarassem essa ligação mistura ritual original com interpretação posterior.',
    ]),
    conexoes: [
      {
        para: 'cinquenta-dias',
        texto:
          'Sete semanas completas mais um dia somam cinquenta dias, e é por essa contagem que a mesma festa recebe o nome grego de Pentecostes.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 16, 'Levítico 23:15–16 — sete semanas, cinquenta dias'),
          r('ato', 'Atos', 2, 1, 'Atos 2:1 — cumprindo-se o dia de Pentecostes'),
        ],
      },
      {
        para: 'trigo',
        texto:
          'A contagem das sete semanas termina na apresentação dos dois pães de trigo, de modo que a festa marca o fechamento da ceifa dos cereais.',
        nivel: 1,
        referencias: [
          r('deu', 'Deuteronômio', 16, 9, 'Deuteronômio 16:9–10 — sete semanas desde a foice'),
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — dois pães de trigo'),
        ],
      },
      {
        para: 'peregrinacao',
        texto:
          'Shavuot é uma das três festas em que todo o homem de Israel comparecia diante do Senhor no lugar escolhido, sem vir de mãos vazias.',
        nivel: 1,
        referencias: [
          r('deu', 'Deuteronômio', 16, 16, 'Deuteronômio 16:16 — três festas de peregrinação'),
          r('exo', 'Êxodo', 23, 16, 'Êxodo 23:16 — festa da ceifa, das primícias do trabalho'),
        ],
      },
    ],
  },
  {
    id: 'cinquenta-dias',
    nome: 'Cinquenta dias (Pentecostes)',
    original: 'πεντηκοστή',
    transliteracao: 'Pentēkosté — pronúncia: pen-te-kos-té, “quinquagésimo dia”',
    festas:
      'Pentecostes, nome grego de Shavuot; em Atos, o dia do derramamento do Espírito em Jerusalém',
    dimensoes: dimensoes([
      'Cinquenta dias não é uma festa separada no Antigo Testamento, mas o nome grego da festa das Semanas, tomado da contagem. Contam-se sete semanas completas desde o molho das primícias e, no dia seguinte à sétima semana, cinquenta dias, apresenta-se a nova oferta de cereais. O nome grego guarda, portanto, a mesma contagem hebraica, vista do outro lado.',
      'No Antigo Testamento, o quinquagésimo dia é dia de santa convocação, sem trabalho servil, com ofertas próprias descritas em Números 28. É o fechamento da ceifa dos cereais e uma das três peregrinações do ano. O texto de Levítico e o de Deuteronômio falam de colheita, primícias e alegria partilhada, sem mencionar o Sinai nessa festa.',
      'Os profetas não falam de cinquenta dias nem de Pentecostes, palavra grega posterior ao tempo deles. O que Atos cita no dia de Pentecostes é Joel, sobre o Espírito derramado sobre toda a carne, filhos e filhas profetizando. Joel anuncia o derramamento, mas não o data para o quinquagésimo dia; quem faz a ligação entre profecia e dia é Lucas, no relato de Atos.',
      'Nos Evangelhos, o Pentecostes não é nomeado, mas a promessa que ele cumpre é preparada neles. Jesus promete outro Consolador, o Espírito da verdade, e manda os discípulos ficarem na cidade até serem revestidos de poder do alto. O nome da festa e o dia do cumprimento aparecem só em Atos, na continuação do relato de Lucas.',
      'Nas cartas, Pentecostes aparece uma vez, como referência de viagem de Paulo, que ficaria em Éfeso até a festa. A doutrina do Espírito nas cartas é rica, com primícias, selo e habitação, mas nenhuma carta explica o quinquagésimo dia como doutrina. Ligar cada imagem do Espírito nas cartas ao calendário de Shavuot vai além do que elas afirmam.',
      'Apocalipse não nomeia o Pentecostes nem a contagem de cinquenta dias. O Espírito aparece como os sete Espíritos diante do trono e como a voz que fala às igrejas, e a colheita final é descrita sem data de festa. Qualquer ponte entre os setes de Apocalipse e as sete semanas precisa ser declarada como proposta, não como texto.',
      'A relação cristológica é declarada em Atos: Jesus, exaltado, derrama o Espírito prometido, e Pedro explica o fato citando Joel e anunciando Jesus como Senhor e Cristo. O dia da festa, com Jerusalém cheia de peregrinos de muitas línguas, torna o anúncio público e internacional desde o começo. O que Atos não declara é que aquele dia fosse o aniversário da entrega da lei.',
      'Explícito em Atos é o dia de Pentecostes, o som, as línguas como de fogo, a citação de Joel e o arrependimento de cerca de três mil pessoas. Interpretação posterior é ler o episódio como reversão de Babel ou como novo Sinai, com lei escrita no coração em vez de pedra. São leituras teológicas respeitáveis e antigas, mas devem ser apresentadas como interpretação, não como afirmação de Lucas.',
    ]),
    conexoes: [
      {
        para: 'sete-semanas',
        texto:
          'Pentecostes e Shavuot são a mesma festa com dois nomes, um grego e um hebraico, nascidos da mesma contagem de sete semanas até cinquenta dias.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 16, 'Levítico 23:16 — contar cinquenta dias'),
          r('ato', 'Atos', 2, 1, 'Atos 2:1 — o dia de Pentecostes'),
        ],
      },
      {
        para: 'som',
        texto:
          'O relato de Atos abre o dia de Pentecostes com um som como de vento impetuoso que enche a casa, antes das línguas e da pregação de Pedro.',
        nivel: 1,
        referencias: [
          r('ato', 'Atos', 2, 2, 'Atos 2:2 — som como de vento impetuoso'),
          r('ato', 'Atos', 2, 6, 'Atos 2:6 — a multidão ouve cada um na sua língua'),
        ],
      },
      {
        para: 'fogo',
        texto:
          'Línguas como de fogo em Atos e o fogo do Sinai na entrega da lei são aproximados por uma longa tradição de leitura, mas Atos não faz essa ligação: interpretação teológica declarada.',
        nivel: 4,
        referencias: [
          r('ato', 'Atos', 2, 3, 'Atos 2:3 — línguas como de fogo'),
          r('exo', 'Êxodo', 19, 18, 'Êxodo 19:18 — o Sinai fumegando como fornalha'),
        ],
      },
    ],
  },
];
