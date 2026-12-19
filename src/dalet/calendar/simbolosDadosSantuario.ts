import { dimensoes, r, type SimboloFesta } from './simbolosTipos';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação V, símbolos do
 * santuário e das festas de outono (lote 7). Bíblia como
 * fonte primária em cada dimensão; tradição e interpretação
 * posterior são declaradas como tais, e cada conexão da
 * rede recebe o selo de evidência honesto.
 */

export const SIMBOLOS_SANTUARIO: SimboloFesta[] = [
  {
    id: 'trombetas',
    nome: 'Trombetas — shofar e trombetas de prata',
    original: 'שׁוֹפָר · חֲצֹצְרָה',
    transliteracao: 'shofar (pronúncia: xo-FÁR) · chatsotserah (pronúncia: ra-tso-tse-RÁ)',
    festas: 'Festa das Trombetas, convocações e marchas do arraial, anúncio do jubileu no Dia da Expiação',
    dimensoes: dimensoes([
      'São dois instrumentos distintos que as traduções costumam juntar sob a mesma palavra. O shofar é o chifre, em geral de carneiro, tocado para alarme, guerra e aclamação, enquanto as trombetas de prata de Números 10 convocam a congregação, ordenam a marcha do arraial e soam nas festas e nas batalhas para Israel ser lembrado diante do Senhor. Na Festa das Trombetas, Levítico 23:24 manda um memorial de toque sem nomear o instrumento, e essa ausência fica declarada.',
      'No Sinai, o som do shofar cresce e o povo treme diante da montanha fumegante, conforme Êxodo 19:16-19. Diante de Jericó, os sacerdotes tocam os chifres e o povo grita até os muros caírem, e a arca sobe a Jerusalém com gritos e som de shofar em 2 Samuel 6:15. O toque também aclama o rei, como na coroação de Salomão em 1 Reis 1:34, e anuncia liberdade quando o shofar do jubileu soa no Dia da Expiação, segundo Levítico 25:9.',
      'Os profetas usam a trombeta sobretudo como alarme do juízo que se aproxima. Joel 2:1 manda tocar a trombeta em Sião porque o dia do Senhor vem, e Sofonias 1:16 descreve esse dia como dia de trombeta e de alarido contra as cidades fortificadas. Isaías 58:1 faz da própria voz do profeta uma trombeta para anunciar a transgressão do povo, e Ezequiel 33:3-6 compara o profeta ao atalaia que toca o shofar para avisar do perigo.',
      'Nos Evangelhos, a trombeta aparece no discurso sobre a vinda do Filho do Homem, que envia os anjos com grande clangor de trombeta para ajuntar os escolhidos dos quatro ventos, em Mateus 24:31. Jesus também usa a imagem em sentido contrário ao condenar quem toca trombeta diante de si ao dar esmola, em Mateus 6:2, onde o som vira exibição de piedade. Nenhum Evangelho menciona a Festa das Trombetas nem situa um acontecimento da vida de Jesus nesse dia.',
      'Nas cartas, Paulo liga a trombeta à ressurreição e ao ajuntamento final do povo de Deus. Em 1 Coríntios 15:52, ao soar a última trombeta, os mortos ressuscitam incorruptíveis, e em 1 Tessalonicenses 4:16 o Senhor desce com voz de arcanjo e com a trombeta de Deus. Hebreus 12:19 retoma o som de trombeta do Sinai para contrastar o terror da antiga aliança com a aproximação confiante da nova.',
      'Apocalipse abre a visão com uma voz como de trombeta atrás de João, em Apocalipse 1:10, e depois desenrola sete trombetas de juízo entregues a sete anjos, em Apocalipse 8:6. A sétima trombeta anuncia que o reino do mundo se tornou do Senhor e do seu Cristo, conforme Apocalipse 11:15. O livro nunca chama essas trombetas de Festa das Trombetas nem as prende ao calendário do sétimo mês.',
      'A relação cristológica possível é de vocabulário e de função: o toque que convocava Israel e aclamava o rei reaparece ligado à vinda de Cristo, ao ajuntamento dos eleitos e à ressurreição. Isso é correspondência tipológica fundamentada nas imagens, não uma declaração do Novo Testamento de que a festa se cumpriu em uma data. Quem transforma a última trombeta em dia marcado do calendário vai além do que os textos afirmam.',
      'Explícito na Bíblia é o toque como convocação, alarme, aclamação e anúncio de liberdade no jubileu. Desenvolvimento posterior é o nome Rosh Hashaná para o dia, com os temas de ano novo, criação e juízo, e as séries codificadas de toques da liturgia judaica. Trombeta profética não é automaticamente a festa se cumprindo, e ligar cada trombeta de Apocalipse ou a última trombeta de Paulo ao primeiro dia do sétimo mês é hipótese, não texto.',
    ]),
    conexoes: [
      {
        para: 'som',
        texto: 'O memorial de Levítico 23:24 é memorial do som, do alarido, e Joel retoma o mesmo vocabulário de toque e alarme para o dia do Senhor.',
        nivel: 2,
        referencias: [
          r('lev', 'Levítico', 23, 24, 'Levítico 23:24 — memorial de toque de trombetas'),
          r('joe', 'Joel', 2, 1, 'Joel 2:1 — tocai a trombeta em Sião'),
        ],
      },
      {
        para: 'descanso',
        texto: 'O mesmo versículo que institui o toque impõe o descanso do dia, e o shofar do jubileu anuncia descanso e liberdade para a terra e para os escravos.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 24, 'Levítico 23:24 — descanso e memorial de toque'),
          r('lev', 'Levítico', 25, 9, 'Levítico 25:9 — o shofar do jubileu'),
        ],
      },
      {
        para: 'alegria',
        texto: 'O toque também aclama o Rei com júbilo, como no salmo que manda celebrar diante do Senhor com trombetas e som de shofar.',
        nivel: 2,
        referencias: [
          r('sal', 'Salmos', 98, 6, 'Salmos 98:6 — trombetas e som de buzina diante do Rei'),
          r('2sa', '2 Samuel', 6, 15, '2 Samuel 6:15 — a arca sobe com gritos e shofar'),
        ],
      },
    ],
  },
  {
    id: 'som',
    nome: 'Som — voz e alarido',
    original: 'קוֹל · תְּרוּעָה',
    transliteracao: 'qol (pronúncia: CÔL) · teruah (pronúncia: te-ru-Á)',
    festas: 'Festa das Trombetas, convocações solenes, aclamação do rei e alarme do dia do Senhor',
    dimensoes: dimensoes([
      'O som não é um objeto do santuário, mas um acontecimento ouvido por todo o povo ao mesmo tempo. Qol é a voz e o som em geral, do trovão à palavra falada, e teruah é o alarido forte e vibrante, grito de guerra, de aclamação e de culto. Nas festas, o som convoca quem está disperso, marca o começo do dia santo e faz a solenidade chegar também a quem não vê o altar.',
      'No Sinai, Israel ouve trovões, o som do shofar e a voz de Deus, mas não vê forma alguma, como Deuteronômio 4:12 sublinha. O Salmo 29 celebra a voz do Senhor sobre as águas, poderosa e majestosa, quebrando cedros e fazendo tremer o deserto. Na dedicação do templo, trombetas e cantores soam em uníssono louvando ao Senhor, e a nuvem da glória enche a casa, segundo 2 Crônicas 5:13-14.',
      'Nos profetas, a voz anuncia e convoca antes de o acontecimento chegar. Isaías 40:3 ouve uma voz que clama no deserto para preparar o caminho do Senhor, e Ezequiel 43:2 descreve a glória de Deus voltando ao templo com voz como o ruído de muitas águas. Amós 3:8 usa o rugido do leão para dizer que, quando o Senhor fala, o profeta não pode deixar de profetizar.',
      'Nos Evangelhos, a voz do céu identifica Jesus no batismo e na transfiguração, onde o Pai manda ouvir o Filho amado, conforme Mateus 17:5. Jesus se apresenta como o pastor cujas ovelhas ouvem a sua voz e o seguem, em João 10:27. Ele também afirma que os mortos ouvirão a voz do Filho de Deus e viverão, em João 5:25.',
      'Nas cartas, ouvir a voz de Deus é questão de fé e de perseverança. Hebreus 3:7 cita o salmo que diz hoje, se ouvirdes a sua voz, não endureçais o coração, e Paulo afirma que a fé vem pelo ouvir a palavra de Cristo, em Romanos 10:17. Na descida do Senhor, 1 Tessalonicenses 4:16 junta voz de arcanjo, trombeta de Deus e ressurreição dos mortos em Cristo.',
      'Apocalipse é um livro de vozes tanto quanto de visões. João ouve atrás de si uma grande voz como de trombeta, em Apocalipse 1:10, e a voz do Filho do Homem é como o som de muitas águas, em Apocalipse 1:15. Grandes vozes no céu anunciam o reino, a salvação e o juízo, enquanto os sete trovões de Apocalipse 10:3-4 têm a mensagem selada e não escrita.',
      'Cristo é apresentado como a voz que chama as ovelhas pelo nome e como a voz que os mortos ouvirão para ressuscitar, e isso os Evangelhos afirmam com clareza. A ligação desse som com o alarido da Festa das Trombetas é de vocabulário compartilhado, convocação e aclamação, não de identidade declarada. Nenhum texto diz que a voz de Cristo é a teruah do primeiro dia do sétimo mês.',
      'Explícito na Bíblia é que Deus fala, convoca, alarma e aclama por meio do som, e que o povo é chamado a ouvir e responder. Interpretação posterior é codificar séries de toques com nomes e significados fixos para cada som, prática litúrgica respeitável, mas não prescrita em Levítico. Também é posterior mapear cada voz e cada trovão de Apocalipse sobre uma festa específica do calendário.',
    ]),
    conexoes: [
      {
        para: 'trombetas',
        texto: 'A teruah é o som que a trombeta e o shofar produzem na festa e no alarme profético, com o mesmo vocabulário nos dois textos.',
        nivel: 2,
        referencias: [
          r('lev', 'Levítico', 23, 24, 'Levítico 23:24 — memorial de alarido'),
          r('joe', 'Joel', 2, 1, 'Joel 2:1 — dai o alarme no monte santo'),
        ],
      },
      {
        para: 'descanso',
        texto: 'Hebreus liga ouvir hoje a voz de Deus à entrada no descanso prometido, citando o salmo dentro do seu próprio argumento.',
        nivel: 1,
        referencias: [
          r('heb', 'Hebreus', 4, 7, 'Hebreus 4:7 — hoje, se ouvirdes a sua voz'),
          r('heb', 'Hebreus', 4, 9, 'Hebreus 4:9 — resta um descanso sabático'),
        ],
      },
      {
        para: 'alegria',
        texto: 'O som uníssono de trombetas e cantores na dedicação do templo é som de louvor e gratidão, e a glória enche a casa enquanto o povo ouve.',
        nivel: 2,
        referencias: [
          r('2cr', '2 Crônicas', 5, 13, '2 Crônicas 5:13 — um só som de louvor'),
          r('sal', 'Salmos', 98, 4, 'Salmos 98:4 — celebrai com júbilo ao Senhor'),
        ],
      },
    ],
  },
  {
    id: 'fogo',
    nome: 'Fogo do altar',
    original: 'אֵשׁ',
    transliteracao: 'esh (pronúncia: ÊX)',
    festas: 'Ofertas queimadas de todas as festas de Levítico 23, fogo contínuo do altar e brasas do Dia da Expiação',
    simbolismo: 'Fogo',
    dimensoes: dimensoes([
      'No santuário, o fogo consome a oferta sobre o altar e transforma o que o adorador traz em fumaça que sobe diante de Deus. O fogo do altar devia arder continuamente e nunca se apagar, alimentado com lenha a cada manhã, conforme Levítico 6:12-13. Dele também saíam as brasas levadas para dentro do véu no Dia da Expiação, de modo que até o incenso dependia do fogo do altar.',
      'O fogo marca a presença de Deus que se aproxima e a santidade que não pode ser tratada com descuido. Deus fala da sarça que arde sem se consumir, em Êxodo 3:2, guia Israel de noite por uma coluna de fogo, em Êxodo 13:21, e desce sobre o Sinai em fogo diante de todo o povo. Quando o tabernáculo é inaugurado, fogo sai de diante do Senhor e consome a oferta, em Levítico 9:24, mas o fogo estranho de Nadabe e Abiú, em Levítico 10:1-2, mostra que nem todo fogo é aceito.',
      'Nos profetas, o fogo purifica, prova e julga. Uma brasa do altar toca os lábios de Isaías e a sua iniquidade é tirada, em Isaías 6:6-7, e a palavra de Deus é comparada ao fogo que consome a palha, em Jeremias 23:29. Malaquias 3:2-3 anuncia o mensageiro como fogo de refinador que purifica os filhos de Levi, e Joel descreve o exército do dia do Senhor com fogo devorando diante dele.',
      'Nos Evangelhos, João Batista anuncia aquele que batizará com o Espírito Santo e com fogo, em Mateus 3:11, e Jesus diz que veio lançar fogo sobre a terra, em Lucas 12:49. Aos discípulos de Emaús, o coração ardia enquanto o Ressuscitado explicava as Escrituras pelo caminho, conforme Lucas 24:32. O fogo comum das brasas onde Pedro se aquece e onde o peixe é assado mostra o uso ordinário da palavra, sem carga ritual.',
      'Nas cartas, o fogo prova a qualidade do que foi construído e consome o que é impuro. Paulo diz que a obra de cada um será revelada pelo fogo, em 1 Coríntios 3:13, e Pedro compara a fé provada ao ouro refinado pelo fogo, em 1 Pedro 1:7. Hebreus 12:29 resume o aviso citando a lei: o nosso Deus é fogo consumidor, e Tiago chama a língua de fogo capaz de incendiar uma floresta.',
      'Em Apocalipse, os olhos do Filho do Homem são como chama de fogo, em Apocalipse 1:14, e sete lâmpadas de fogo ardem diante do trono, identificadas com os sete Espíritos de Deus. O anjo enche o incensário com fogo do altar e o lança sobre a terra, em Apocalipse 8:5, com trovões, vozes e terremoto. O livro termina o juízo com o lago de fogo, em Apocalipse 20:14-15, imagem final de condenação e não de culto.',
      'A relação cristológica mais próxima das festas está em Pentecostes, quando línguas como de fogo pousam sobre os discípulos no dia da Festa das Semanas, conforme Atos 2:1-3. Pedro explica o acontecimento como o Espírito derramado pelo Cristo exaltado, em Atos 2:33, e não como repetição do fogo do altar. A correspondência é de presença, purificação e poder, declarada como leitura tipológica e não como identidade ritual.',
      'Explícito na Bíblia é o fogo como presença santa, consumo da oferta, purificação e juízo, do Sinai ao lago de fogo. Interpretação posterior é atribuir a cada fogo bíblico um significado de festa específico, ou tratar o milagre do óleo da Dedicação, tradição posterior ao texto de Levítico, como instituição da lei. Semelhança de imagem não prova cumprimento de calendário.',
    ]),
    conexoes: [
      {
        para: 'incenso',
        texto: 'As brasas para o incenso do Dia da Expiação são tiradas do altar, e a nuvem do incenso cobre o propiciatório diante do sumo sacerdote.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 12, 'Levítico 16:12 — brasas de fogo do altar'),
          r('lev', 'Levítico', 16, 13, 'Levítico 16:13 — a nuvem do incenso cobre o propiciatório'),
        ],
      },
      {
        para: 'luz',
        texto: 'A coluna de fogo guia Israel de noite para alumiar o caminho, unindo no mesmo sinal a presença de Deus e a luz para o povo.',
        nivel: 2,
        referencias: [
          r('exo', 'Êxodo', 13, 21, 'Êxodo 13:21 — coluna de fogo para os alumiar'),
          r('sal', 'Salmos', 27, 1, 'Salmos 27:1 — o Senhor é a minha luz'),
        ],
      },
      {
        para: 'cinquenta-dias',
        texto: 'As línguas como de fogo descem justamente no dia de Pentecostes, a festa dos cinquenta dias, sem que Atos declare cumprimento do fogo do altar.',
        nivel: 3,
        referencias: [
          r('ato', 'Atos', 2, 1, 'Atos 2:1 — cumprindo-se o dia de Pentecostes'),
          r('ato', 'Atos', 2, 3, 'Atos 2:3 — línguas repartidas como de fogo'),
        ],
      },
    ],
  },
  {
    id: 'incenso',
    nome: 'Incenso',
    original: 'קְטֹרֶת',
    transliteracao: 'qetoret (pronúncia: que-TO-ret)',
    festas: 'Serviço diário do santuário, manhã e tarde, e nuvem do incenso no Dia da Expiação',
    dimensoes: dimensoes([
      'O incenso sagrado é uma mistura de especiarias com receita própria, declarada santa e proibida para uso comum, conforme Êxodo 30:34-38. Arão o queimava sobre o altar de ouro a cada manhã e ao entardecer, no ritmo diário do santuário, segundo Êxodo 30:7-8. No Dia da Expiação, o incenso levado para dentro do véu formava a nuvem que cobria o propiciatório e protegia o sumo sacerdote, conforme Levítico 16:13.',
      'No Antigo Testamento, o incenso acompanha a aproximação a Deus e também expõe a usurpação do culto. Arão corre com o incensário e se põe entre os mortos e os vivos até a praga cessar, em Números 16:46-48, enquanto o rei Uzias é ferido de lepra ao tentar queimar incenso que não lhe cabia, em 2 Crônicas 26:16-19. O Salmo 141:2 pede que a oração seja posta diante de Deus como incenso, ligando a fumaça que sobe à súplica que sobe.',
      'Nos profetas, o incenso oferecido com injustiça é rejeitado com dureza. Isaías 1:13 chama o incenso de abominação quando as mãos do povo estão cheias de sangue, e Jeremias 6:20 pergunta para que serve o incenso de Sabá quando a palavra de Deus é recusada. Malaquias 1:11 anuncia incenso e oferta pura entre as nações, texto cuja leitura exata é debatida entre os intérpretes e aqui fica declarado como debate.',
      'Nos Evangelhos, o incenso aparece no templo quando Zacarias entra para queimá-lo e o povo ora do lado de fora, conforme Lucas 1:9-11, cena em que o anjo anuncia o nascimento de João. O olíbano trazido pelos magos em Mateus 2:11 é um dos ingredientes aromáticos, mas o texto não o chama de incenso do altar nem explica o presente. As especiarias do sepultamento também são outra coisa: cuidado com o corpo, não culto do santuário.',
      'Nas cartas, a linguagem do cheiro suave passa das ofertas para Cristo e para a vida dos crentes. Paulo diz que Cristo se entregou como oferta e sacrifício a Deus em cheiro suave, em Efésios 5:2, e chama a ajuda dos filipenses de oferta de cheiro suave, em Filipenses 4:18. Hebreus 9:4 menciona o altar ou incensário de ouro ao descrever o santuário, passagem cuja disposição exata dos móveis é debatida.',
      'Em Apocalipse, a ligação entre incenso e oração é declarada sem rodeio. As taças de ouro cheias de incenso são as orações dos santos, conforme Apocalipse 5:8, e o incenso oferecido pelo anjo sobe com as orações diante de Deus, em Apocalipse 8:3-4. Logo depois, o mesmo incensário recebe fogo do altar lançado sobre a terra, unindo oração ouvida e juízo que responde.',
      'A relação cristológica é de linguagem sacrificial e de mediação da oração, não de identidade entre Cristo e o incenso. O Novo Testamento chama o sacrifício de Cristo de cheiro suave e apresenta as orações dos santos subindo diante de Deus, sem dizer que o incenso do altar era uma figura nomeada de Cristo. A correspondência é tipológica e deve ser apresentada nesse nível.',
      'Explícito na Bíblia é o incenso como serviço santo, nuvem protetora no Dia da Expiação e imagem da oração que sobe, do Salmo 141 a Apocalipse 5. Interpretação posterior é atribuir uma virtude espiritual fixa a cada ingrediente da receita ou ler o olíbano dos magos como prova declarada da divindade de Jesus. O texto registra o presente e o culto; os significados acrescentados são tradição e devem ser nomeados como tradição.',
    ]),
    conexoes: [
      {
        para: 'fogo',
        texto: 'Sem brasas do altar não há nuvem de incenso dentro do véu, e o rito de Levítico 16 junta os dois elementos na mesma ação.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 12, 'Levítico 16:12 — incensário cheio de brasas'),
          r('lev', 'Levítico', 16, 13, 'Levítico 16:13 — incenso sobre o fogo'),
        ],
      },
      {
        para: 'sacerdote',
        texto: 'Queimar o incenso manhã e tarde é tarefa sacerdotal de Arão e dos seus filhos, no altar que fica diante do véu.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 30, 7, 'Êxodo 30:7 — Arão queimará incenso pela manhã'),
          r('exo', 'Êxodo', 30, 8, 'Êxodo 30:8 — incenso perpétuo ao entardecer'),
        ],
      },
      {
        para: 'veu',
        texto: 'O altar do incenso fica diante do véu e, uma vez por ano, a nuvem do incenso é levada para trás do véu, sobre o propiciatório.',
        nivel: 2,
        referencias: [
          r('exo', 'Êxodo', 30, 6, 'Êxodo 30:6 — o altar diante do véu'),
          r('lev', 'Levítico', 16, 13, 'Levítico 16:13 — a nuvem dentro do véu'),
        ],
      },
    ],
  },
  {
    id: 'sangue-santuario',
    nome: 'Sangue no santuário',
    original: 'דָּם',
    transliteracao: 'dam (pronúncia: DÁM)',
    festas: 'Dia da Expiação, ofertas pelo pecado das festas e aspersões de purificação do santuário',
    simbolismo: 'Sacrifício',
    dimensoes: dimensoes([
      'No santuário, o sangue é a vida entregue sobre o altar, e por isso o seu uso é regulado com rigor. Levítico 17:11 declara que a vida da carne está no sangue e que ele foi dado sobre o altar para fazer expiação pela alma. O sangue era aspergido ao redor do altar, posto nas pontas dele e, no Dia da Expiação, levado para dentro do véu e aspergido sobre o propiciatório e diante dele, conforme Levítico 16:14-15.',
      'O sangue marca libertação, aliança e purificação ao longo do Antigo Testamento. Na Páscoa, o sangue nos umbrais é o sinal para o destruidor passar por cima das casas, segundo Êxodo 12:13, e no Sinai Moisés asperge o povo dizendo que aquele é o sangue da aliança, em Êxodo 24:8. Ao mesmo tempo, o sangue inocente clama da terra, como o de Abel em Gênesis 4:10, e comer sangue é proibido porque a vida pertence a Deus.',
      'Nos profetas, o sangue dos sacrifícios não compra o favor de Deus quando falta justiça. Isaías 1:11 declara Deus farto do sangue de novilhos e cordeiros oferecidos por um povo de mãos cheias de sangue inocente. Zacarias 9:11 fala do sangue da aliança pelo qual Deus liberta os presos da cova, e Daniel 9:24 anuncia expiar a iniquidade dentro das setenta semanas, sem descrever um novo rito de aspersão.',
      'Nos Evangelhos, Jesus interpreta a própria morte com a linguagem do sangue da aliança. Na última ceia, ele diz que o cálice é o seu sangue, o sangue da nova aliança derramado por muitos para remissão dos pecados, conforme Mateus 26:28 e Lucas 22:20. João registra ainda sangue e água saindo do lado de Jesus na cruz, em João 19:34, sem transformar o sinal em rito do santuário.',
      'Nas cartas, Hebreus faz a comparação direta com o Dia da Expiação e declara a superioridade do sangue de Cristo. Ele entrou uma vez por todas no Santo dos Santos, não com sangue de bodes e bezerros, mas com o seu próprio sangue, obtendo eterna redenção, conforme Hebreus 9:12. Paulo fala de propiciação pelo sangue em Romanos 3:25, e Pedro do sangue precioso de Cristo como de cordeiro sem defeito, em 1 Pedro 1:18-19.',
      'Em Apocalipse, o sangue do Cordeiro liberta, compra e vence. Cristo nos libertou dos pecados pelo seu sangue, em Apocalipse 1:5, e com o seu sangue comprou para Deus gente de toda tribo, língua, povo e nação, em Apocalipse 5:9. Os que vêm da grande tribulação lavaram as vestes e as branquearam no sangue do Cordeiro, conforme Apocalipse 7:14, imagem de purificação e não de aspersão ritual repetida.',
      'A relação cristológica aqui é explícita nos textos, e não apenas possível. Hebreus apresenta o sangue de Cristo como a realidade para a qual apontava o sangue levado para dentro do véu uma vez por ano, e a ceia liga o cálice ao sangue da aliança derramado. O que os textos não fazem é mapear cada aspersão de Levítico 16 sobre um detalhe separado da paixão.',
      'Explícito na Bíblia é que o sangue faz expiação, sela a aliança e que o sangue de Cristo é apresentado como definitivo e irrepetível. Interpretação posterior é transformar cada gesto de aspersão em um código detalhado de acontecimentos futuros ou em técnica espiritual. Onde o texto compara, esta revista compara; onde ele silencia, o silêncio fica declarado.',
    ]),
    conexoes: [
      {
        para: 'cordeiro',
        texto: 'Pedro chama o sangue de Cristo de sangue de cordeiro sem defeito, e Apocalipse diz que o Cordeiro comprou o povo com o seu sangue.',
        nivel: 1,
        referencias: [
          r('1pe', '1 Pedro', 1, 19, '1 Pedro 1:19 — sangue de cordeiro sem defeito'),
          r('apo', 'Apocalipse', 5, 9, 'Apocalipse 5:9 — compraste para Deus com o teu sangue'),
        ],
      },
      {
        para: 'veu',
        texto: 'O sangue do novilho e o do bode eram levados para dentro do véu, e Hebreus retoma a cena ao dizer que Cristo entrou no Santo dos Santos com o próprio sangue.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 14, 'Levítico 16:14 — sangue aspergido sobre o propiciatório'),
          r('heb', 'Hebreus', 9, 12, 'Hebreus 9:12 — entrou com o seu próprio sangue'),
        ],
      },
      {
        para: 'bode-emissario',
        texto: 'No mesmo rito, um bode é imolado e o seu sangue entra no santuário, enquanto o outro recebe a confissão e leva os pecados ao deserto.',
        nivel: 2,
        referencias: [
          r('lev', 'Levítico', 16, 15, 'Levítico 16:15 — o sangue do bode pelo povo'),
          r('lev', 'Levítico', 16, 21, 'Levítico 16:21 — confissão sobre o bode vivo'),
        ],
      },
    ],
  },
  {
    id: 'veu',
    nome: 'Véu do santuário',
    original: 'פָּרֹכֶת',
    transliteracao: 'paroket (pronúncia: pa-RÔ-quet)',
    festas: 'Separação diária entre o lugar santo e o Santo dos Santos, atravessada uma vez por ano no Dia da Expiação',
    simbolismo: 'Tabernáculo',
    dimensoes: dimensoes([
      'O véu é a cortina bordada com querubins que separa o lugar santo do Santo dos Santos, onde fica a arca da aliança. Êxodo 26:31-33 manda fazê-lo de azul, púrpura, carmesim e linho fino, pendurado em colunas diante da arca. Ele é distinto da cortina da entrada da tenda, e a sua função é marcar o limite que ninguém atravessa por conta própria.',
      'No Antigo Testamento, o véu protege e restringe ao mesmo tempo. Arão é avisado de não entrar a qualquer tempo atrás do véu, para não morrer, conforme Levítico 16:2, e só o faz uma vez por ano, com incenso e sangue. No transporte do arraial, o véu cobria a arca para que ela não fosse vista nem tocada, segundo Números 4:5, e no templo de Salomão um véu semelhante é descrito em 2 Crônicas 3:14.',
      'Os profetas quase não nomeiam o véu do santuário, e essa ausência deve ser dita com honestidade. Eles falam da glória que se retira do templo, como em Ezequiel 10, e da separação que o pecado faz entre Deus e o povo, como em Isaías 59:2. Isaías 25:7 anuncia Deus destruindo o véu que cobre as nações, imagem de luto e de morte sobre os povos, que não é automaticamente o véu do templo.',
      'Nos Evangelhos sinóticos, o véu do templo se rasga em dois, de alto a baixo, no momento da morte de Jesus, conforme Mateus 27:51, Marcos 15:38 e Lucas 23:45. Os três relatos apresentam o rasgo como fato ligado à cruz, acompanhado de trevas e, em Mateus, de terremoto. João não relata o rasgo, e nenhum Evangelho explica o mecanismo nem descreve testemunhas dentro do santuário.',
      'Nas cartas, Hebreus interpreta o véu como o caminho de acesso a Deus aberto por Cristo. A esperança entra como âncora dentro do véu, onde Jesus entrou como precursor, conforme Hebreus 6:19-20, e os crentes têm ousadia para entrar no Santo dos Santos pelo sangue de Jesus, pelo caminho novo e vivo através do véu, isto é, da sua carne, segundo Hebreus 10:19-20. O véu sobre o coração na leitura de Moisés, em 2 Coríntios 3:14-16, é outro uso da imagem, ligado a Êxodo 34.',
      'Apocalipse não menciona véu rasgado nem véu fechado. O templo de Deus no céu se abre e a arca da aliança é vista, conforme Apocalipse 11:19, e o tabernáculo do testemunho se abre em Apocalipse 15:5. No fim, o tabernáculo de Deus está com os homens e não há templo na cidade, segundo Apocalipse 21:3 e 21:22, porque a presença é direta.',
      'A relação cristológica é explícita nos dois lugares que a afirmam: os sinóticos ligam o rasgo à morte de Jesus, e Hebreus liga o véu à carne de Cristo e ao acesso aberto. Isso não transforma a cruz em celebração do Dia da Expiação, pois Jesus morre na Páscoa, e os textos não dizem que a festa do sétimo mês se cumpriu naquele dia. A correspondência é de acesso e de mediação, declarada nos termos dos próprios textos.',
      'Explícito na Bíblia é o véu como separação santa, o rasgo de alto a baixo na morte de Jesus e a leitura de Hebreus sobre o acesso através dele. Interpretação posterior é acrescentar espessura, peso, som do rasgo ou reação de sacerdotes que o texto não registra. Também é posterior identificar sem mais o véu das nações de Isaías 25 com a cortina do templo.',
    ]),
    conexoes: [
      {
        para: 'sangue-santuario',
        texto: 'Atrás do véu só se entrava com sangue, e Hebreus diz que Cristo entrou no Santo dos Santos com o seu próprio sangue, uma vez por todas.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 14, 'Levítico 16:14 — sangue dentro do véu'),
          r('heb', 'Hebreus', 9, 12, 'Hebreus 9:12 — entrou com o seu próprio sangue'),
        ],
      },
      {
        para: 'sacerdote',
        texto: 'Só o sumo sacerdote atravessava o véu, uma vez por ano e não sem sangue, primeiro pelos seus próprios pecados e depois pelos do povo.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 2, 'Levítico 16:2 — não entre a qualquer tempo atrás do véu'),
          r('heb', 'Hebreus', 9, 7, 'Hebreus 9:7 — o sumo sacerdote, uma vez por ano, com sangue'),
        ],
      },
      {
        para: 'cabanas',
        texto: 'O véu separa a habitação de Deus, mas a promessa final é Deus habitando com o povo sem separação, como João anuncia o Verbo que habitou entre nós.',
        nivel: 3,
        referencias: [
          r('joa', 'João', 1, 14, 'João 1:14 — o Verbo habitou entre nós'),
          r('apo', 'Apocalipse', 21, 3, 'Apocalipse 21:3 — o tabernáculo de Deus com os homens'),
        ],
      },
    ],
  },
  {
    id: 'sacerdote',
    nome: 'Sacerdote e sumo sacerdote',
    original: 'כֹּהֵן · כֹּהֵן גָּדוֹל',
    transliteracao: 'kohen (pronúncia: co-HÊN) · kohen gadol (pronúncia: co-HÊN ga-DÔL)',
    festas: 'Todas as ofertas das festas, bênção do povo e entrada anual do sumo sacerdote no Dia da Expiação',
    simbolismo: 'Sacrifício',
    dimensoes: dimensoes([
      'O sacerdote aproxima o povo de Deus e Deus do povo no serviço do santuário. Ele apresenta as ofertas, distingue entre o santo e o profano, ensina a lei a Israel, conforme Levítico 10:10-11, e abençoa o povo com a bênção de Números 6:23-27. O sumo sacerdote, Arão e os seus sucessores, carrega os nomes das tribos sobre o peito e é o único que entra atrás do véu no Dia da Expiação.',
      'No Antigo Testamento, o sacerdócio começa antes de Levi e atravessa crises de fidelidade e de corrupção. Melquisedeque, rei de Salém, é sacerdote do Deus Altíssimo e abençoa Abrão com pão e vinho, em Gênesis 14:18-20, muito antes do tabernáculo. Os filhos de Eli desprezam a oferta do Senhor e são julgados, em 1 Samuel 2, enquanto os filhos de Zadoque são lembrados por guardar o santuário quando Israel se desviava, conforme Ezequiel 44:15.',
      'Nos profetas, o sacerdote é cobrado como guardião do conhecimento e mensageiro do Senhor. Malaquias 2:7 diz que os lábios do sacerdote devem guardar o conhecimento, mas denuncia sacerdotes que fizeram muitos tropeçar na lei. Oseias 4:6 liga a rejeição do conhecimento pelo sacerdote à destruição do povo, e Zacarias 3 mostra Josué, o sumo sacerdote, com vestes sujas sendo purificado e revestido diante do anjo do Senhor.',
      'Nos Evangelhos, sacerdotes aparecem no templo, no julgamento de Jesus e nas parábolas, mas Jesus não recebe o título de sacerdote. Zacarias exerce o turno sacerdotal quando o anjo anuncia João, em Lucas 1:8-11, e Caifás, sumo sacerdote naquele ano, profetiza sem saber que Jesus morreria pelo povo, conforme João 11:49-52. Jesus perdoa pecados, declara-se maior que o templo e, na parábola do bom samaritano, o sacerdote passa pelo outro lado, segundo Lucas 10:31.',
      'Nas cartas, Hebreus apresenta Jesus como grande sumo sacerdote que atravessou os céus e pode compadecer-se das nossas fraquezas, conforme Hebreus 4:14-15. Ele é sacerdote para sempre segundo a ordem de Melquisedeque, e não da tribo de Levi, como Hebreus 7 argumenta a partir do Salmo 110:4. Ao mesmo tempo, Pedro chama todo o povo de Deus de sacerdócio real, em 1 Pedro 2:9, sem apagar a mediação única de Cristo.',
      'Em Apocalipse, os redimidos são feitos reino e sacerdotes para Deus, conforme Apocalipse 1:6 e 5:10. Os que participam da primeira ressurreição serão sacerdotes de Deus e de Cristo, segundo Apocalipse 20:6. Não há um sumo sacerdote terreno oficiando no santuário celestial do livro, e o anjo do altar de Apocalipse 8:3 não recebe esse título.',
      'A relação cristológica é explícita em Hebreus: Jesus é ao mesmo tempo o sumo sacerdote que entra no Santo dos Santos e a vítima cujo sangue ele apresenta. A diferença também é declarada, pois o seu sacerdócio é segundo Melquisedeque, permanente e sem necessidade de oferecer sacrifício primeiro pelos próprios pecados. Projetar sobre Jesus as vestes e os gestos de Arão em cada detalhe vai além do que Hebreus afirma.',
      'Explícito na Bíblia é o sacerdócio de Arão no santuário, o sacerdócio de Cristo segundo Melquisedeque e o sacerdócio de todo o povo redimido. Interpretação posterior e confessional é organizar hierarquias sacerdotais atuais como se fossem simples cópia de Levítico, ou negar qualquer sacerdócio do povo diante de 1 Pedro 2:9. Cada tradição deve declarar a sua leitura como leitura, e não como texto.',
    ]),
    conexoes: [
      {
        para: 'sangue-santuario',
        texto: 'O sumo sacerdote levava o sangue para dentro do véu, e Hebreus apresenta Cristo entrando no Santo dos Santos com o seu próprio sangue.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 14, 'Levítico 16:14 — o sangue levado para dentro do véu'),
          r('heb', 'Hebreus', 9, 12, 'Hebreus 9:12 — com o seu próprio sangue'),
        ],
      },
      {
        para: 'incenso',
        texto: 'Queimar o incenso manhã e tarde e levar a nuvem para trás do véu são tarefas do sacerdote no serviço do santuário.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 30, 7, 'Êxodo 30:7 — Arão queimará incenso aromático'),
          r('lev', 'Levítico', 16, 12, 'Levítico 16:12 — o incensário levado para dentro do véu'),
        ],
      },
      {
        para: 'descanso',
        texto: 'Os sacerdotes trabalhavam no sábado oferecendo os sacrifícios do dia, e Jesus cita esse serviço ao defender os discípulos que colhiam espigas.',
        nivel: 2,
        referencias: [
          r('num', 'Números', 28, 9, 'Números 28:9 — as ofertas do sábado'),
          r('mat', 'Mateus', 12, 5, 'Mateus 12:5 — os sacerdotes no templo violam o sábado e ficam sem culpa'),
        ],
      },
    ],
  },
  {
    id: 'bode-emissario',
    nome: 'Bode emissário — o bode vivo para Azazel',
    original: 'שָׂעִיר לַעֲזָאזֵל',
    transliteracao: 'saír la-Azazel (pronúncia: sa-ÍR la-a-za-ZÉL)',
    festas: 'Dia da Expiação, uma vez por ano, no rito dos dois bodes de Levítico 16',
    dimensoes: dimensoes([
      'O bode emissário é o bode vivo do Dia da Expiação, um dos dois bodes apresentados diante do Senhor e separados por sorte, conforme Levítico 16:7-10. Um bode é imolado como oferta pelo pecado do povo, e o outro é apresentado vivo para que se faça expiação sobre ele e seja enviado ao deserto. O significado de Azazel é debatido desde a antiguidade e continua sem consenso, e esta revista declara o debate em vez de fechá-lo por decreto.',
      'No Antigo Testamento, o rito aparece só em Levítico 16, com Azazel nomeado nos versículos 8, 10 e 26. Arão põe as duas mãos sobre a cabeça do bode vivo, confessa sobre ele todas as iniquidades, transgressões e pecados de Israel, e o envia pela mão de um homem designado para uma terra desabitada, conforme Levítico 16:21-22. Outros bodes de oferta pelo pecado, como o das festas em Números 29:11, não são bodes emissários, e a proibição de sacrificar aos demônios em Levítico 17:7 tem relação debatida com este rito, sem identidade declarada.',
      'Os profetas não descrevem o bode emissário nem repetem o nome Azazel. Imagens de bodes e de seres do deserto aparecem em cenas de desolação, como em Isaías 34:14, e Ezequiel 34:17 usa carneiros e bodes como imagem do rebanho julgado por Deus. O bode macho de Daniel 8 é símbolo do reino da Grécia na visão, outro animal, outro contexto e outra palavra, sem ligação declarada com Levítico 16.',
      'Nos Evangelhos, Jesus nunca é chamado de bode emissário e o rito de Levítico 16 não é citado. A separação entre ovelhas e bodes em Mateus 25:32-33 é imagem de pastor e de juízo final, não referência ao bode vivo do Dia da Expiação. João Batista aponta Jesus como o Cordeiro de Deus que tira o pecado do mundo, em João 1:29, função de remoção semelhante com animal diferente e sem citação do rito.',
      'Nas cartas, a remoção do pecado é afirmada sem nomear Azazel nem o bode vivo. Pedro diz que Cristo levou os nossos pecados no seu corpo sobre o madeiro, em 1 Pedro 2:24, e Hebreus 13:11-12 liga os corpos das ofertas queimados fora do arraial ao sofrimento de Jesus fora da porta para santificar o povo com o seu sangue. Essa ligação de Hebreus é com a oferta pelo pecado queimada fora, e não uma declaração de que Jesus é o bode emissário.',
      'Em Apocalipse, não há bode emissário nem Azazel. Quem remove o pecado e vence é o Cordeiro, e Satanás é preso e lançado no abismo e depois no lago de fogo, conforme Apocalipse 20:2-3 e 20:10. Semelhanças entre o bode enviado ao deserto e o destino de Satanás são leituras posteriores, e identificar o bode com Satanás não é afirmação do texto bíblico.',
      'A relação cristológica possível é tipológica: os dois bodes juntos dizem morte diante de Deus e remoção dos pecados para longe do arraial, e o Novo Testamento afirma as duas coisas da obra de Cristo com outras imagens. Nenhum texto do Novo Testamento diz que Jesus é o bode emissário, e a correspondência deve ser apresentada nesse nível. O resultado que Levítico 16:30 declara é purificação de todos os pecados diante do Senhor, e é esse resultado que a leitura cristã relaciona a Cristo.',
      'Explícito na Bíblia é o rito completo: sortes, confissão com as duas mãos, envio ao deserto e purificação do povo. Debatido e declarado como debate é o significado de Azazel, lido como nome de um ser do deserto, como lugar áspero e inacessível ou como o bode que se vai, sem consenso entre os estudiosos. Tradição posterior acrescenta fio escarlate, precipício e sinais para o povo esperar, detalhes que Levítico 16 não registra.',
    ]),
    conexoes: [
      {
        para: 'sangue-santuario',
        texto: 'Os dois bodes formam um só rito: o sangue de um entra no santuário e o outro, vivo, carrega a confissão dos pecados para o deserto.',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 16, 15, 'Levítico 16:15 — o sangue do bode imolado'),
          r('lev', 'Levítico', 16, 22, 'Levítico 16:22 — o bode leva as iniquidades à terra desabitada'),
        ],
      },
      {
        para: 'sacerdote',
        texto: 'É o sumo sacerdote quem lança as sortes sobre os dois bodes e confessa os pecados de Israel com as duas mãos sobre o bode vivo.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 8, 'Levítico 16:8 — sortes sobre os dois bodes'),
          r('lev', 'Levítico', 16, 21, 'Levítico 16:21 — as duas mãos e a confissão'),
        ],
      },
      {
        para: 'cordeiro',
        texto: 'João apresenta Jesus como o Cordeiro que tira o pecado do mundo, função de remoção que lembra o bode enviado, sem citar Levítico 16.',
        nivel: 3,
        referencias: [
          r('joa', 'João', 1, 29, 'João 1:29 — o Cordeiro de Deus que tira o pecado'),
          r('lev', 'Levítico', 16, 22, 'Levítico 16:22 — o bode leva as iniquidades'),
        ],
      },
    ],
  },
];
