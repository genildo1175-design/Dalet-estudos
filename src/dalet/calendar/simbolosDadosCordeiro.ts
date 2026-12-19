import { dimensoes, r, type SimboloFesta } from './simbolosTipos';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação V, símbolos das
 * festas (lote 7, 19 dez 2026): cordeiro, sangue, pães sem
 * fermento e fermento, nas oito dimensões combinadas com
 * Genildo. Bíblia primária; fato, tradição e hipótese
 * separados; ritual original e interpretação posterior
 * nunca misturados. Cada conexão recebe o selo de
 * evidência honesto.
 */

export const SIMBOLOS_CORDEIRO: SimboloFesta[] = [
  {
    id: 'cordeiro',
    nome: 'Cordeiro',
    original: 'שֶׂה / כֶּבֶשׂ · ἀμνός',
    transliteracao: 'seh / keves (pronúncia: sê / ké-vess); no grego, amnós',
    festas: 'Páscoa (14 de Nisã) e ofertas diárias e festivas do santuário',
    simbolismo: 'Cordeiro',
    dimensoes: dimensoes([
      'Na noite do Êxodo, cada família separa no dia 10 um animal macho de um ano, sem defeito, do rebanho de ovelhas ou de cabras, e o imola ao entardecer do dia 14. A carne é assada inteira no fogo e comida às pressas com pães sem fermento e ervas amargas, sem quebrar osso e sem sobra para a manhã (Êxodo 12:3–11, 46). O cordeiro pascal é, ao mesmo tempo, sacrifício e refeição: o sangue marca a casa protegida e a carne alimenta a família que vai partir.',
      'O Antigo Testamento usa cordeiros além da Páscoa: dois cordeiros de um ano são oferecidos todos os dias, de manhã e ao entardecer, como holocausto contínuo do santuário (Êxodo 29:38–42; Números 28:3–8). As grandes Páscoas de Ezequias, de Josias e dos retornados do exílio mostram o cordeiro no centro de reformas e recomeços do povo (2 Crônicas 30; 35; Esdras 6:19–22). Convém não confundir: o animal que substitui Isaque em Gênesis 22:13 é um carneiro, não um cordeiro, e o texto não o chama de pascal.',
      'Os profetas usam o cordeiro sobretudo como imagem de mansidão e de inocência exposta à violência: o Servo é levado “como cordeiro ao matadouro”, sem abrir a boca (Isaías 53:7), e Jeremias se descreve como “cordeiro manso” conduzido à matança por conspiração dos seus (Jeremias 11:19). Ezequiel, ao desenhar o culto restaurado, mantém a Páscoa com pão asmo por sete dias (Ezequiel 45:21). Já o cordeiro que habita com o lobo em Isaías 11:6 é imagem de paz da criação restaurada, não de sacrifício — são usos diferentes da mesma figura.',
      'João Batista apresenta Jesus com a frase direta “Eis o Cordeiro de Deus, que tira o pecado do mundo”, repetida no dia seguinte diante dos discípulos (João 1:29, 36). Os sinóticos apresentam a última ceia como refeição pascal preparada pelos discípulos (Mateus 26:17–19; Lucas 22:15), enquanto João situa a morte de Jesus no dia da preparação da Páscoa e registra que nenhum osso dele foi quebrado, citando a prescrição do cordeiro (João 19:14, 36). A divergência cronológica entre os Evangelhos é conhecida e segue em debate; aqui ela fica declarada, sem harmonização silenciosa.',
      'Paulo declara sem rodeio que “Cristo, nossa Páscoa, foi sacrificado por nós” e tira daí uma ordem prática de santidade para a comunidade (1 Coríntios 5:7). Pedro fala do resgate pelo sangue precioso “como de um cordeiro sem defeito e sem mancha”, conhecido antes da fundação do mundo (1 Pedro 1:19–20). Nas cartas, portanto, o cordeiro não é enfeite devocional: é o nome dado a Cristo sacrificado e o padrão de pureza exigido de quem come dessa Páscoa.',
      'Em Apocalipse, o Cordeiro — em grego arnion, palavra diferente do amnós de João 1 — aparece no centro do trono “como havendo sido morto” e é o único digno de abrir o livro selado (Apocalipse 5:6–9). Os redimidos lavam as vestes no sangue do Cordeiro, vencem pelo sangue dele e celebram as bodas do Cordeiro (Apocalipse 7:14; 12:11; 19:7). Na cidade final não há templo nem luz do sol, porque o Senhor e o Cordeiro são o templo e a lâmpada dela (Apocalipse 21:22–23).',
      'As relações cristológicas declaradas pelos textos são a substituição protetora da noite do Êxodo, a ausência de defeito, a libertação de um povo escravizado e a refeição de comunhão que se come em família. A vitória do Cordeiro morto em Apocalipse acrescenta o paradoxo central: ele vence não matando, mas tendo sido morto. Ligar cada detalhe do ritual — o dia 10 da separação, o assar inteiro, as ervas amargas — a um episódio específico da vida de Jesus já é leitura devocional posterior, sem declaração bíblica correspondente.',
      'Explícito é o que cada texto diz no seu tempo: Êxodo 12 institui um memorial da libertação do Egito e não nomeia Jesus; quem faz a ligação é o Novo Testamento, séculos depois, lendo a noite do Egito à luz da cruz. Com a destruição do templo em 70 d.C., o sacrifício do cordeiro cessa na observância judaica e a memória passa à mesa do Seder, sem cordeiro — desenvolvimento posterior, respeitável como tradição, mas diferente do ritual de Êxodo 12. A comunidade samaritana, por sua vez, manteve o sacrifício pascal no monte Gerizim. Separar essas camadas é o que permite afirmar a ligação cristológica sem reescrever o texto antigo.',
    ]),
    conexoes: [
      {
        para: 'sangue',
        texto:
          'O sangue do cordeiro nos umbrais é o sinal pelo qual o Senhor passa por cima da casa (Êxodo 12:13), e Pedro retoma a imagem falando do sangue precioso como de cordeiro sem defeito (1 Pedro 1:19): os próprios textos fazem a ligação.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 13, 'Êxodo 12:13 — o sangue como sinal'),
          r('1pe', '1 Pedro', 1, 19, '1 Pedro 1:19 — sangue como de cordeiro'),
        ],
      },
      {
        para: 'paes-sem-fermento',
        texto:
          'Cordeiro e pães asmos nascem na mesma refeição (Êxodo 12:8), e Paulo mantém os dois juntos ao mandar celebrar a festa com os asmos da sinceridade, porque Cristo, a Páscoa, foi sacrificado (1 Coríntios 5:7–8).',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 8, 'Êxodo 12:8 — cordeiro com pães asmos'),
          r('1co', '1 Coríntios', 5, 7, '1 Coríntios 5:7 — Cristo, nossa Páscoa'),
        ],
      },
      {
        para: 'vinho',
        texto:
          'Na última ceia, os sinóticos juntam a refeição pascal ao cálice da nova aliança (Lucas 22:15, 20). Que esse cálice corresponda a um dos cálices do Seder posterior é reconstrução debatida, porque o Seder nessa forma é posterior ao templo; a ligação refeição–cálice é dos Evangelhos, o detalhe ritual é hipótese.',
        nivel: 3,
        referencias: [
          r('luc', 'Lucas', 22, 15, 'Lucas 22:15 — comer esta Páscoa'),
          r('luc', 'Lucas', 22, 20, 'Lucas 22:20 — o cálice da nova aliança'),
        ],
      },
    ],
  },
  {
    id: 'sangue',
    nome: 'Sangue',
    original: 'דָּם · αἷμα',
    transliteracao: 'dam (pronúncia: dám); no grego, haima (pronúncia: rái-ma)',
    festas: 'Páscoa, Dia da Expiação e ofertas do santuário durante todo o ano',
    simbolismo: 'Sacrifício',
    dimensoes: dimensoes([
      'No culto de Israel, o sangue não é resto do sacrifício: é a parte que pertence a Deus, porque “a vida da carne está no sangue” e é o sangue, posto sobre o altar, que faz expiação pela vida (Levítico 17:11). Por isso comer sangue é proibido desde a aliança com Noé e a proibição se repete na lei (Gênesis 9:4; Levítico 17:10–14). Na Páscoa, o sangue tem função de sinal visível na porta; no altar, função de expiação; nos dois casos, quem designa o uso é o próprio Deus, não a imaginação do ofertante.',
      'O sangue sela a aliança do Sinai, aspergido sobre o altar e sobre o povo com as palavras “eis o sangue da aliança” (Êxodo 24:8). No Dia da Expiação, o sumo sacerdote leva o sangue do novilho e do bode para dentro do véu e o asperge sobre o propiciatório, para purificar o santuário das impurezas de Israel (Levítico 16:14–16). Nas ofertas pelo pecado, o sangue é posto nos chifres do altar e o restante derramado na base (Levítico 4:25–30); fora do santuário, o sangue da caça e do abate comum deve ser derramado na terra como água (Deuteronômio 12:16, 24).',
      'Os profetas não tratam o sangue como moeda automática: Isaías registra Deus cansado de holocaustos e do sangue de touros e cordeiros oferecidos por mãos cheias de sangue inocente, e exige justiça antes de culto (Isaías 1:11–17). Zacarias, ao contrário, anuncia libertação “pelo sangue da tua aliança”, com presos soltos da cisterna sem água (Zacarias 9:11). O sangue inocente derramado também clama por juízo nos profetas, o que mostra o símbolo com dois gumes: expia quando oferecido a Deus e acusa quando derramado contra o próximo.',
      'Na última ceia, Jesus toma o cálice e o chama de “meu sangue, o sangue da nova aliança, derramado por muitos para remissão de pecados”, retomando as palavras de Êxodo 24:8 (Mateus 26:28). Em João 6, a frase sobre comer a carne e beber o sangue do Filho do Homem escandaliza ouvintes e faz discípulos recuarem, sinal de que a linguagem era ouvida como forte, não como metáfora inofensiva (João 6:53–66). Na cruz, do lado perfurado saem sangue e água, fato registrado com testemunha ocular declarada (João 19:34–35).',
      'As cartas concentram no sangue de Cristo o que o culto antigo distribuía em muitos animais: redenção e perdão (Efésios 1:7), justificação (Romanos 5:9) e purificação contínua de todo pecado (1 João 1:7). Hebreus faz a comparação de forma explícita e longa: Cristo entrou uma vez no santuário com o próprio sangue, e “sem derramamento de sangue não há remissão” (Hebreus 9:12, 22). Paulo apresenta Cristo como propiciação no seu sangue, para demonstrar a justiça de Deus que havia deixado pecados passados sem punição plena (Romanos 3:25).',
      'Apocalipse abre louvando aquele que “nos libertou dos nossos pecados pelo seu sangue” (Apocalipse 1:5). A multidão diante do trono lavou e branqueou as vestes no sangue do Cordeiro — imagem deliberadamente paradoxal, porque sangue normalmente mancha (Apocalipse 7:14). Os fiéis vencem o acusador “pelo sangue do Cordeiro e pela palavra do testemunho” (Apocalipse 12:11). Já a veste tingida de sangue do cavaleiro de Apocalipse 19:13 é lida de modos diferentes — sangue próprio ou dos inimigos, à luz de Isaías 63 — e essa divergência fica declarada como interpretação, não como fato.',
      'Cristologicamente, o sangue liga três fios que o Antigo Testamento mantém separados: o sinal protetor da Páscoa, o sangue da aliança do Sinai e o sangue expiatório do Dia da Expiação. Hebreus acrescenta o efeito interior: purificar a consciência de obras mortas e abrir acesso confiante ao santuário (Hebreus 9:14; 10:19). As teorias posteriores que sistematizam como a expiação funciona — satisfação, influência moral, vitória sobre os poderes — são construções teológicas a partir dos textos, úteis para pensar, mas não são frases da Bíblia e não devem ser apresentadas como se fossem.',
      'Explícito no Antigo Testamento é que o sangue animal expia por designação de Deus dentro da aliança antiga; explícito no Novo é que o sangue de Cristo faz o que o dos animais apontava, uma vez por todas. Interpretação posterior é transformar cada menção de sangue em código de um sistema fechado, ou ler o sangue e a água de João 19 apenas como símbolos de sacramentos instituídos depois. Também é posterior o debate moderno sobre transfusão, que os textos antigos, escritos para altar e mesa, não tratam diretamente — aplicar ou não aplicar é decisão de consciência informada, não citação bíblica.',
    ]),
    conexoes: [
      {
        para: 'sangue-santuario',
        texto:
          'O sangue aspergido no propiciatório uma vez por ano (Levítico 16:14–15) é comparado explicitamente por Hebreus à entrada de Cristo com o próprio sangue (Hebreus 9:12): a relação é declarada pelo texto, não inferida.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 14, 'Levítico 16:14 — sangue no propiciatório'),
          r('heb', 'Hebreus', 9, 12, 'Hebreus 9:12 — com o próprio sangue'),
        ],
      },
      {
        para: 'veu',
        texto:
          'Hebreus liga o sangue ao véu ao falar da entrada pelo caminho novo e vivo através do véu (Hebreus 10:19–20), e Mateus registra o véu do templo rasgado de alto a baixo na morte de Jesus (Mateus 27:51): alusão reconhecível entre os dois textos.',
        nivel: 2,
        referencias: [
          r('heb', 'Hebreus', 10, 19, 'Hebreus 10:19 — entrada pelo sangue'),
          r('mat', 'Mateus', 27, 51, 'Mateus 27:51 — o véu se rasgou'),
        ],
      },
      {
        para: 'sacerdote',
        texto:
          'Só o sumo sacerdote manipulava o sangue dentro do véu no Dia da Expiação (Levítico 16:15), e Hebreus apresenta Cristo como sumo sacerdote que entrou com o próprio sangue (Hebreus 9:11–12): o próprio texto afirma a correspondência de ofício.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 15, 'Levítico 16:15 — o sumo sacerdote asperge'),
          r('heb', 'Hebreus', 9, 11, 'Hebreus 9:11 — Cristo, sumo sacerdote'),
        ],
      },
    ],
  },
  {
    id: 'paes-sem-fermento',
    nome: 'Pães sem fermento',
    original: 'מַצּוֹת · ἄζυμα',
    transliteracao: 'matzot (pronúncia: ma-tsót), singular matzá; no grego, ázyma',
    festas: 'Pães Asmos (15–21 de Nisã), abertos pela Páscoa',
    simbolismo: 'Pão',
    dimensoes: dimensoes([
      'O pão sem fermento nasce da pressa: na saída do Egito, a massa não teve tempo de fermentar e o povo cozeu bolos asmos da massa que levava amarrada às costas (Êxodo 12:34, 39). A ordem permanente é tirar todo o fermento das casas e comer pães asmos por sete dias, do dia 15 ao 21 do primeiro mês (Êxodo 12:15–20). Deuteronômio dá o nome que resume a função memorial: “pão da aflição”, comido para lembrar a saída apressada da terra da escravidão (Deuteronômio 16:3).',
      'A festa é instituída como memorial contado aos filhos: “por causa do que o Senhor fez por mim quando saí do Egito” (Êxodo 13:3–10). Na segunda Páscoa, para quem estava impuro ou em viagem, o cordeiro também se come com pães asmos e ervas amargas (Números 9:11). Fora da festa, nenhuma oferta de cereais queimada no altar pode levar fermento nem mel (Levítico 2:11), embora existam pães fermentados permitidos em contextos específicos, como a oferta de ação de graças e as primícias de Shavuot (Levítico 7:13; 23:17) — a regra é de contexto, não de condenação absoluta do fermento.',
      'Os profetas quase não desenvolvem o pão asmo como símbolo próprio, e é honesto dizer isso em vez de forçar ligações. Ezequiel mantém o calendário ao prescrever sete dias de pão asmo na Páscoa do príncipe no culto restaurado (Ezequiel 45:21). Amós ironiza quem oferece pão fermentado como ação de graças num culto que Deus rejeita por injustiça (Amós 4:4–5). O peso profético recai sobre justiça e misericórdia, não sobre a receita do pão.',
      'Os sinóticos datam os preparativos da última ceia pelo calendário da festa: “no primeiro dia dos Pães Asmos”, os discípulos perguntam onde preparar a Páscoa (Mateus 26:17; Marcos 14:12; Lucas 22:7). Se a ceia foi refeição pascal, como os sinóticos apresentam, o pão partido por Jesus era asmo; João, porém, situa a ceia antes da festa (João 13:1), e a cronologia segue debatida. O que os quatro registram sem divergência é o gesto: Jesus toma o pão, dá graças, parte e o entrega como seu corpo (Mateus 26:26).',
      'Paulo transforma o pão asmo em programa moral da comunidade: lançai fora o fermento velho e celebrai a festa “com os asmos da sinceridade e da verdade”, porque Cristo, a Páscoa, já foi sacrificado (1 Coríntios 5:7–8). É a leitura moral mais explícita do símbolo em toda a Bíblia, e ela nasce de um caso concreto de imoralidade tolerada em Corinto, não de especulação sobre a massa. Fora essa passagem, as cartas não voltam ao pão asmo como tema.',
      'Em Apocalipse não há pão asmo mencionado, e registrar a ausência é parte da honestidade do símbolo. A ceia das bodas do Cordeiro é anunciada sem cardápio (Apocalipse 19:9), e o maná escondido prometido ao vencedor é outro símbolo, ligado ao deserto, não à festa dos Ázimos (Apocalipse 2:17). Quem procura matzá em Apocalipse está importando o símbolo de fora do livro.',
      'A relação cristológica declarada é a de Paulo: porque o Cordeiro foi sacrificado, a comunidade vive sem o fermento da maldade, com a sinceridade que o pão asmo passa a representar. A ligação do pão partido na ceia com o corpo de Cristo é declaração do próprio Jesus nos sinóticos, ainda que o tipo exato do pão dependa da cronologia adotada. Já ler cada listra e cada furo da matzá moderna como retrato das feridas de Cristo é devoção posterior, sem base em Êxodo 12 nem nos Evangelhos.',
      'Explícito em Êxodo e Deuteronômio é o sentido de pressa, aflição e memória da libertação; explícito em Paulo é o sentido moral de sinceridade. O Seder judaico posterior acrescentou elementos próprios, como a matzá escondida que as crianças procuram, desenvolvimento da mesa familiar depois da destruição do templo. Separar as camadas protege os dois lados: a tradição posterior não vira instituição de Moisés, e a leitura de Paulo não é apagada como se fosse invenção tardia — ela está no texto apostólico.',
    ]),
    conexoes: [
      {
        para: 'fermento',
        texto:
          'Pão asmo só existe em contraste com o fermento removido das casas (Êxodo 12:15), e Paulo mantém o contraste ao mandar lançar fora o fermento velho e celebrar com asmos de sinceridade (1 Coríntios 5:7–8): relação declarada nos dois textos.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 15, 'Êxodo 12:15 — tirar o fermento das casas'),
          r('1co', '1 Coríntios', 5, 8, '1 Coríntios 5:8 — asmos da sinceridade'),
        ],
      },
      {
        para: 'cordeiro',
        texto:
          'Na refeição original, cordeiro assado e pães asmos vêm juntos com ervas amargas (Êxodo 12:8), e Paulo une os dois ao chamar Cristo de nossa Páscoa sacrificada (1 Coríntios 5:7).',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 8, 'Êxodo 12:8 — cordeiro, asmos e ervas'),
          r('1co', '1 Coríntios', 5, 7, '1 Coríntios 5:7 — Cristo, nossa Páscoa'),
        ],
      },
      {
        para: 'peregrinacao',
        texto:
          'A festa dos Ázimos é uma das três peregrinações anuais: ninguém aparece diante do Senhor de mãos vazias (Êxodo 23:15; Deuteronômio 16:16). A ligação entre o pão asmo e a subida ao santuário é instituição expressa da lei.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 23, 15, 'Êxodo 23:15 — festa dos Ázimos'),
          r('deu', 'Deuteronômio', 16, 16, 'Deuteronômio 16:16 — três vezes ao ano'),
        ],
      },
    ],
  },
  {
    id: 'fermento',
    nome: 'Fermento',
    original: 'שְׂאֹר · ζύμη',
    transliteracao: 'seor (pronúncia: se-ór); no grego, zýmē (pronúncia: zí-me)',
    festas: 'Removido na Páscoa e nos Pães Asmos; presente nos pães de Shavuot',
    simbolismo: 'Pão',
    dimensoes: dimensoes([
      'O fermento antigo era, na prática das cozinhas, um pedaço de massa já fermentada guardado para levedar a massa nova — o texto bíblico não descreve a receita, e essa reconstrução é conhecimento geral da panificação antiga, não citação. A função ritual do fermento é dupla e depende do contexto: é proibido nas ofertas de cereais queimadas no altar (Levítico 2:11) e deve ser removido das casas durante os sete dias dos Ázimos, sob pena de o infrator ser cortado de Israel (Êxodo 12:15, 19). Fora desses contextos, pão fermentado é alimento comum e até prescrito em certas ofertas.',
      'O Antigo Testamento não trata o fermento como substância má em si. Na oferta de ação de graças, pães fermentados acompanham o sacrifício e são comidos, não queimados no altar (Levítico 7:13). Em Shavuot, as primícias são justamente dois pães fermentados de flor de farinha de trigo, movidos diante do Senhor (Levítico 23:17). Ou seja: o mesmo calendário que manda tirar o fermento em Nisã manda oferecê-lo semanas depois — o sentido está no tempo e no rito, não numa essência maligna do ingrediente.',
      'Nos profetas, o fermento aparece pouco e sem o sentido moral fixo que depois receberia. Oseias compara os conspiradores a um forno aceso cuja massa fermenta enquanto o padeiro dorme, imagem de intriga que cresce escondida (Oseias 7:4). Amós cita o pão fermentado oferecido em culto reprovado por injustiça, sem condenar o fermento em si (Amós 4:5). Declarar que “nos profetas fermento significa pecado” seria resumir além do que os textos dizem.',
      'Jesus usa o fermento nos dois sentidos, e o contexto decide o sinal. Na parábola, o Reino dos céus é como o fermento que uma mulher mistura em três medidas de farinha até tudo levedar — imagem positiva de crescimento escondido e total (Mateus 13:33). No ensino aos discípulos, o fermento dos fariseus e saduceus é a doutrina deles, o de Herodes é o seu modo de agir, e o dos fariseus em Lucas é a hipocrisia (Mateus 16:6, 12; Marcos 8:15; Lucas 12:1). Quem fixa um único significado para a palavra apaga metade do ensino de Jesus.',
      'Paulo usa o provérbio “um pouco de fermento leveda toda a massa” duas vezes, sempre contra uma influência que se espalha na comunidade: a imoralidade tolerada em Corinto (1 Coríntios 5:6) e o ensino que perturbava os gálatas (Gálatas 5:9). Em Corinto, a ordem é lançar fora o fermento velho da maldade e da perversidade, porque Cristo, a Páscoa, foi sacrificado (1 Coríntios 5:7–8). O alvo declarado é comportamento e doutrina concretos, não o ingrediente da cozinha.',
      'Em Apocalipse, a palavra fermento não aparece. A embriaguez de Babilônia e o vinho da sua prostituição são imagens de sedução e juízo, mas pertencem ao símbolo do vinho, não ao do fermento (Apocalipse 17:2). Registrar a ausência evita a tentação de completar o mapa de símbolos à força: nem todo símbolo das festas reaparece em todos os livros.',
      'A relação cristológica do fermento é indireta e passa pela Páscoa: porque o Cordeiro foi sacrificado, a comunidade remove o fermento velho (1 Coríntios 5:7). A parábola do fermento do Reino não é cristologia direta, e sim ensino sobre o crescimento do Reino. Transformar o fermento em símbolo permanente do mal, inclusive lendo a parábola de Mateus 13 como infiltração do erro na igreja, é interpretação posterior que contradiz o sentido positivo que o contexto da parábola apresenta.',
      'Explícito é o uso por contexto: proibido no altar e na semana dos Ázimos, prescrito em Shavuot, positivo na parábola do Reino, negativo como imagem de doutrina e de imoralidade que se espalham. A busca do fermento nas casas com vela e pena, na véspera da Páscoa, é tradição judaica posterior que desenvolve o mandamento de remover, sem estar descrita em Êxodo 12. E a alegoria que faz de cada detalhe do fermento uma doutrina fechada é construção posterior: os textos trabalham com imagem viva, não com código.',
    ]),
    conexoes: [
      {
        para: 'paes-sem-fermento',
        texto:
          'O fermento removido é o avesso do pão asmo comido por sete dias (Êxodo 12:15), e Paulo opõe o fermento velho da maldade aos asmos da sinceridade e da verdade (1 Coríntios 5:8): contraste declarado nos dois textos.',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 15, 'Êxodo 12:15 — fermento fora das casas'),
          r('1co', '1 Coríntios', 5, 8, '1 Coríntios 5:8 — não com o fermento velho'),
        ],
      },
      {
        para: 'sete-semanas',
        texto:
          'Depois de contar sete semanas a partir dos Ázimos, Israel oferece em Shavuot dois pães fermentados como primícias (Levítico 23:15–17): o fermento volta ao culto por prescrição expressa, no fim da contagem.',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 16, 'Levítico 23:16 — contar cinquenta dias'),
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — pães fermentados'),
        ],
      },
      {
        para: 'trigo',
        texto:
          'O fermento só age em massa de cereal, e é no trigo que ele aparece prescrito: os pães fermentados de Shavuot são de flor de farinha, primícias da colheita do trigo (Levítico 23:17; Êxodo 34:22). A ligação é material e de calendário, não declaração simbólica dos textos.',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — flor de farinha fermentada'),
          r('exo', 'Êxodo', 34, 22, 'Êxodo 34:22 — primícias da colheita do trigo'),
        ],
      },
    ],
  },
];
