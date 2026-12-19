import { r } from './simbolosTipos';
import type { EventoMinisterio } from './jesusTipos';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação VII, o calendário
 * no ministério de Jesus. Cada evento mostra o que cada
 * evangelista registra e o que não registra, sem harmonizar
 * em silêncio. Fato, tradição do Segundo Templo e hipótese
 * ficam separados, e cada conexão carrega o selo de
 * evidência honesto.
 */

export const EVENTOS_MINISTERIO: EventoMinisterio[] = [
  {
    id: 'pascoa-infancia',
    titulo: 'A Páscoa da infância: Jesus aos doze anos no templo',
    festa: 'Páscoa (Pessach)',
    quando:
      'Infância de Jesus, aos doze anos; antes do ministério público. Só Lucas conta o episódio.',
    resumo:
      'Lucas conta que os pais de Jesus subiam a Jerusalém todos os anos para a festa da Páscoa, e que, quando ele completou doze anos, a família subiu como de costume (Lucas 2:41–42). Na volta, o menino fica para trás e é encontrado no templo, sentado entre os mestres, ouvindo e perguntando. O episódio mostra a família dentro do ritmo anual das festas de peregrinação, mas não é uma declaração sobre o calendário do ministério: é um retrato da infância, registrado por um só evangelista. Que a subida anual fosse costume da família é o que o texto diz; transformar isso em prova de que Jesus celebrou cada Páscoa da vida adulta já seria ir além da fonte.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra esta festa. Mateus passa do nascimento e da fuga para o Egito direto ao batismo, sem episódios da infância em Jerusalém.',
      },
      {
        evangelho: 'Marcos',
        referencia: null,
        nota: 'Não registra esta festa. Marcos começa o relato já no batismo, sem narrativa do nascimento nem da infância.',
      },
      {
        evangelho: 'Lucas',
        referencia: r('luc', 'Lucas', 2, 41, 'Lucas 2:41 — todos os anos a Jerusalém'),
        nota: 'É o único que registra: os pais subiam todos os anos à Páscoa, e aos doze anos Jesus fica no templo entre os mestres (Lucas 2:41–47).',
      },
      {
        evangelho: 'João',
        referencia: null,
        nota: 'Não registra esta festa. João não narra nascimento nem infância; começa pelo testemunho de João Batista.',
      },
    ],
    conexoes: [
      {
        texto:
          'A subida anual a Jerusalém corresponde ao mandamento das festas de peregrinação, com a Páscoa como a primeira delas no ano (Êxodo 23:14–15; Levítico 23:4–5). Lucas apresenta a família cumprindo esse ritmo, sem comentar o calendário.',
        natureza: 'correspondencia-tipologica',
        nivel: 2,
        referencias: [
          r('luc', 'Lucas', 2, 41, 'Lucas 2:41 — a subida de todos os anos'),
          r('lev', 'Levítico', 23, 5, 'Levítico 23:5 — a Páscoa no décimo quarto dia'),
        ],
      },
      {
        texto:
          'A resposta do menino — estar na casa do Pai — antecipa, na leitura do próprio Evangelho de Lucas, a relação de Jesus com o templo que reaparecerá no ministério. É uma antecipação literária do narrador, não uma declaração de que a festa da infância cumpria algum rito específico.',
        natureza: 'alusao-literaria',
        nivel: 3,
        referencias: [
          r('luc', 'Lucas', 2, 49, 'Lucas 2:49 — na casa de meu Pai'),
          r('luc', 'Lucas', 19, 45, 'Lucas 19:45 — Jesus entra no templo'),
        ],
      },
    ],
  },
  {
    id: 'primeira-pascoa-templo',
    titulo: 'Primeira Páscoa do ministério e a purificação do templo',
    festa: 'Páscoa (Pessach)',
    quando:
      'Início do ministério, segundo João; os sinóticos não datam assim e colocam a purificação do templo na última semana.',
    resumo:
      'João situa uma Páscoa logo no começo do ministério: Jesus sobe a Jerusalém e expulsa os vendedores e cambistas do templo, falando do seu corpo como templo que seria levantado em três dias (João 2:13–22). Mateus, Marcos e Lucas também registram uma purificação do templo, mas no fim, nos dias que antecedem a crucificação — e nenhum deles nomeia Páscoas ao longo do ministério. A divergência é conhecida e segue aberta: ou houve duas purificações, uma no início e outra no fim, ou um dos lados deslocou o episódio por razão teológica e narrativa. Não há consenso entre os estudiosos, e esta página não finge que há. É a partir das Páscoas nomeadas por João — esta, a de João 6:4 e a última, de João 11:55, mais a festa debatida de João 5:1 — que se calcula a estimativa comum de um ministério de cerca de três anos e meio; é um cálculo feito sobre o relato de João, não uma duração declarada em nenhum texto.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra esta festa. Mateus registra uma purificação do templo só na última semana (Mateus 21:12–13), sem Páscoas nomeadas durante o ministério.',
      },
      {
        evangelho: 'Marcos',
        referencia: null,
        nota: 'Não registra esta festa. Em Marcos a purificação do templo acontece no fim, depois da entrada em Jerusalém (Marcos 11:15–17).',
      },
      {
        evangelho: 'Lucas',
        referencia: null,
        nota: 'Não registra esta festa. Lucas também coloca a purificação na última semana (Lucas 19:45–46) e não nomeia Páscoas do ministério.',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 2, 13, 'João 2:13 — a Páscoa estava próxima'),
        nota: 'É o único que data assim: Páscoa no início do ministério, com a purificação do templo e a palavra sobre levantar o templo em três dias (João 2:13–22).',
      },
    ],
    conexoes: [
      {
        texto:
          'João liga a palavra de Jesus sobre o templo ao seu corpo e à ressurreição, dizendo que os discípulos se lembraram disso depois que ele ressuscitou (João 2:21–22). A ligação templo–corpo é interpretação declarada pelo próprio evangelista, não dedução posterior.',
        natureza: 'interpretacao-teologica',
        nivel: 1,
        referencias: [
          r('joa', 'João', 2, 21, 'João 2:21 — falava do templo do seu corpo'),
          r('joa', 'João', 2, 22, 'João 2:22 — lembraram-se depois da ressurreição'),
        ],
      },
      {
        texto:
          'Contar três Páscoas nomeadas em João (2:13; 6:4; 11:55), com a festa de João 5:1 como possível quarta, é a base da estimativa de cerca de três anos e meio de ministério. É cálculo a partir da estrutura de João, declarado como estimativa: nenhum Evangelho declara a duração total.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('joa', 'João', 6, 4, 'João 6:4 — a Páscoa estava próxima'),
          r('joa', 'João', 11, 55, 'João 11:55 — a Páscoa dos judeus estava próxima'),
        ],
      },
    ],
  },
  {
    id: 'festa-joao-5',
    titulo: 'A festa sem nome de João 5 e a cura no tanque de Betesda',
    festa: 'Festa não nomeada (identificação debatida)',
    quando:
      'Durante o ministério, depois da primeira Páscoa de João 2 e antes da Páscoa de João 6; o texto não nomeia a festa nem fixa o ano.',
    resumo:
      'João conta que havia uma festa dos judeus e Jesus subiu a Jerusalém, onde curou um homem enfermo havia trinta e oito anos junto ao tanque de Betesda — e que aquele dia era sábado, o que gerou o conflito sobre o trabalho no sábado (João 5:1–18). O evangelista não diz qual festa era. Identificá-la como uma Páscoa é uma hipótese frequente, porque acrescentaria uma quarta Páscoa ao ministério e alongaria a duração estimada; mas também já se propôs Pentecostes ou Tabernáculos, e o texto, sozinho, não decide. Aqui a festa fica como João a deixou: sem nome, com a hipótese declarada como hipótese.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra esta festa. Mateus não conta a cura de Betesda nem nomeia festas ao longo do ministério.',
      },
      {
        evangelho: 'Marcos',
        referencia: null,
        nota: 'Não registra esta festa. Marcos não tem o episódio do tanque nem um calendário de festas do ministério.',
      },
      {
        evangelho: 'Lucas',
        referencia: null,
        nota: 'Não registra esta festa. Lucas registra curas em sábado, mas não esta, nem a subida a Jerusalém por uma festa sem nome.',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 5, 1, 'João 5:1 — havia uma festa dos judeus'),
        nota: 'É o único que registra, e sem nomear a festa: subida a Jerusalém, cura de Betesda e conflito sobre o sábado (João 5:1–18).',
      },
    ],
    conexoes: [
      {
        texto:
          'Identificar a festa de João 5:1 como Páscoa é hipótese, não dado do texto: João nomeia Páscoas em 2:13, 6:4 e 11:55, mas aqui escreve apenas “uma festa”. Quem a conta como Páscoa obtém um ministério mais longo; quem não conta, fica com cerca de três anos e meio a partir das três nomeadas.',
        natureza: 'hipotese-historica',
        nivel: 5,
        referencias: [
          r('joa', 'João', 5, 1, 'João 5:1 — uma festa, sem nome'),
          r('joa', 'João', 2, 13, 'João 2:13 — Páscoa nomeada no início'),
        ],
      },
      {
        texto:
          'O centro do episódio não é a festa, e sim o sábado: a cura em dia de sábado provoca a acusação e a resposta de Jesus sobre o Pai que trabalha até agora (João 5:16–17). A ligação com o descanso do sétimo dia é declarada no próprio relato.',
        natureza: 'interpretacao-teologica',
        nivel: 1,
        referencias: [
          r('joa', 'João', 5, 16, 'João 5:16 — perseguição por curar no sábado'),
          r('exo', 'Êxodo', 20, 8, 'Êxodo 20:8 — lembra-te do dia de sábado'),
        ],
      },
    ],
  },
  {
    id: 'pascoa-joao-6',
    titulo: 'A Páscoa de João 6: multiplicação dos pães e o pão da vida',
    festa: 'Páscoa (Pessach)',
    quando:
      'Meio do ministério, segundo João: a segunda Páscoa nomeada. Os sinóticos contam a multiplicação sem mencionar a festa.',
    resumo:
      'João situa a multiplicação dos pães quando a Páscoa estava próxima (João 6:4) e, no dia seguinte, o discurso em que Jesus se apresenta como o pão da vida, contrastando com o maná que os pais comeram no deserto (João 6:31–35). Mateus, Marcos e Lucas também contam a multiplicação dos cinco pães, mas nenhum deles menciona a Páscoa nem traz o discurso do pão da vida. A proximidade da Páscoa em João dá ao episódio um fundo de Êxodo — pão no deserto, multidão a caminho da festa — que é leitura do evangelista ao datar a cena, e deve ser reconhecida como tal. O que os quatro registram juntos é o milagre do pão; a moldura pascal é só de João.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: r('mat', 'Mateus', 14, 19, 'Mateus 14:19 — os cinco pães abençoados'),
        nota: 'Registra a multiplicação dos pães, mas não menciona a Páscoa nem o discurso do pão da vida.',
      },
      {
        evangelho: 'Marcos',
        referencia: r('mar', 'Marcos', 6, 41, 'Marcos 6:41 — os pães partidos para a multidão'),
        nota: 'Registra a multiplicação, com a compaixão pelas ovelhas sem pastor; não nomeia festa alguma.',
      },
      {
        evangelho: 'Lucas',
        referencia: r('luc', 'Lucas', 9, 16, 'Lucas 9:16 — os pães distribuídos'),
        nota: 'Registra a multiplicação em Betsaida, sem referência à Páscoa nem ao discurso de João 6.',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 6, 4, 'João 6:4 — a Páscoa estava próxima'),
        nota: 'É o único que data o episódio pela Páscoa e traz o discurso do pão da vida, com o contraste com o maná (João 6:31–58).',
      },
    ],
    conexoes: [
      {
        texto:
          'O contraste pão da vida × maná é feito pelo próprio Jesus no discurso: os pais comeram o maná no deserto e morreram; quem come deste pão viverá para sempre (João 6:49–51). A correspondência com o Êxodo é declarada no texto, não imposta de fora.',
        natureza: 'correspondencia-tipologica',
        nivel: 1,
        referencias: [
          r('joa', 'João', 6, 49, 'João 6:49 — o maná no deserto'),
          r('exo', 'Êxodo', 16, 4, 'Êxodo 16:4 — o pão do céu no deserto'),
        ],
      },
      {
        texto:
          'Ler a multiplicação como refeição pascal antecipada, ou ligar os doze cestos que sobraram às doze tribos, são leituras possíveis e antigas, mas nenhum evangelista as declara. A datação pascal é de João; o simbolismo dos cestos é interpretação posterior.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('joa', 'João', 6, 13, 'João 6:13 — doze cestos de pedaços'),
          r('lev', 'Levítico', 23, 5, 'Levítico 23:5 — a data da Páscoa'),
        ],
      },
    ],
  },
  {
    id: 'tabernaculos-joao-7',
    titulo: 'Festa dos Tabernáculos: água viva e luz do mundo',
    festa: 'Tabernáculos (Sucot)',
    quando:
      'Segundo João, na subida a Jerusalém do meio para o fim do ministério, depois da Páscoa de João 6; os sinóticos não registram esta festa.',
    resumo:
      'João conta que Jesus subiu a Jerusalém para a Festa dos Tabernáculos, primeiro em segredo e depois ensinando abertamente no templo (João 7:2, 10, 14). No último e grande dia da festa, ele convida quem tem sede a vir a ele e beber, falando dos rios de água viva — que o evangelista explica como referência ao Espírito (João 7:37–39) — e em seguida se apresenta como a luz do mundo (João 8:12). A ligação dessas palavras com a libação de água derramada no altar e com a iluminação festiva do templo vem da tradição do Segundo Templo, descrita em fontes judaicas posteriores ao texto bíblico, e não de Levítico 23, que institui a festa das cabanas e o descanso, sem libação nem cerimônia de luzes. Declarada a fonte, a correspondência é forte; sem declará-la, pareceria que o Antigo Testamento mandava o que só a tradição praticava.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra esta festa. Mateus não narra subida a Jerusalém para Tabernáculos nem os discursos de João 7–8.',
      },
      {
        evangelho: 'Marcos',
        referencia: null,
        nota: 'Não registra esta festa. Marcos não tem a festa, a água viva nem a luz do mundo nesse contexto.',
      },
      {
        evangelho: 'Lucas',
        referencia: null,
        nota: 'Não registra esta festa. Lucas concentra as subidas a Jerusalém na infância e na última viagem, sem Tabernáculos.',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 7, 2, 'João 7:2 — a Festa dos Tabernáculos estava próxima'),
        nota: 'É o único que registra: subida à festa, ensino no templo, água viva no último dia e luz do mundo (João 7:37–39; 8:12).',
      },
    ],
    conexoes: [
      {
        texto:
          'A água viva de João 7:37–39 ganha sentido pleno contra a libação de água da festa, prática da tradição do Segundo Templo declarada como tal; Levítico 23 institui Tabernáculos sem mencionar essa libação. O próprio evangelista interpreta a palavra como referência ao Espírito ainda não dado.',
        natureza: 'alusao-literaria',
        nivel: 3,
        referencias: [
          r('joa', 'João', 7, 37, 'João 7:37 — se alguém tem sede, venha a mim'),
          r('lev', 'Levítico', 23, 34, 'Levítico 23:34 — a Festa dos Tabernáculos'),
        ],
      },
      {
        texto:
          '“Eu sou a luz do mundo” (João 8:12) é lido, à luz da iluminação festiva do templo na tradição do Segundo Templo, como palavra pronunciada sob o brilho da festa. A tradição é posterior ao texto bíblico e fica declarada; a declaração de Jesus, em si, está no Evangelho.',
        natureza: 'alusao-literaria',
        nivel: 3,
        referencias: [
          r('joa', 'João', 8, 12, 'João 8:12 — eu sou a luz do mundo'),
          r('sal', 'Salmos', 27, 1, 'Salmos 27:1 — o Senhor é a minha luz'),
        ],
      },
    ],
  },
  {
    id: 'dedicacao-joao-10',
    titulo: 'Festa da Dedicação: Hanucá no inverno',
    festa: 'Dedicação (Hanucá)',
    quando:
      'Segundo João, no inverno, depois de Tabernáculos e antes da última Páscoa; os sinóticos não registram esta festa.',
    resumo:
      'João situa Jesus em Jerusalém durante a Festa da Dedicação, no inverno, andando no pórtico de Salomão, onde é cercado e questionado se é o Cristo (João 10:22–24). É a festa conhecida como Hanucá, que comemora a rededicação do templo após a profanação nos tempos de Antíoco, narrada em 1 Macabeus — livro fora do cânon hebraico e protestante, citado aqui como fonte histórica da origem da festa. Hanucá não está em Levítico 23: não é uma das festas instituídas na Torá, e sim uma comemoração posterior, do período do Segundo Templo. Que Jesus estivesse em Jerusalém nessa festa, segundo João, mostra o calendário vivido do seu tempo, mais amplo que a lista de Levítico; não transforma Hanucá em mandamento bíblico.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra esta festa. Mateus não menciona a Dedicação nem o inverno em Jerusalém.',
      },
      {
        evangelho: 'Marcos',
        referencia: null,
        nota: 'Não registra esta festa. Marcos não tem Hanucá nem o confronto do pórtico de Salomão.',
      },
      {
        evangelho: 'Lucas',
        referencia: null,
        nota: 'Não registra esta festa. Lucas não nomeia a Dedicação em nenhum ponto do ministério.',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 10, 22, 'João 10:22 — a Festa da Dedicação, no inverno'),
        nota: 'É o único que registra: festa da Dedicação, inverno, pórtico de Salomão e a pergunta “se tu és o Cristo, dize-nos abertamente” (João 10:22–24).',
      },
    ],
    conexoes: [
      {
        texto:
          'A Dedicação comemora a purificação e rededicação do altar narradas em 1 Macabeus, origem posterior à Torá e declarada como tal: Levítico 23 lista as festas do Senhor sem Hanucá. A presença de Jesus na festa é dado de João; a instituição da festa não é bíblica no mesmo sentido.',
        natureza: 'interpretacao-teologica',
        nivel: 3,
        referencias: [
          r('joa', 'João', 10, 22, 'João 10:22 — celebrava-se a Dedicação'),
          r('lev', 'Levítico', 23, 2, 'Levítico 23:2 — as festas do Senhor'),
        ],
      },
      {
        texto:
          'Na festa que celebrava a consagração do templo, Jesus fala de si como aquele que o Pai santificou e enviou ao mundo (João 10:36). O eco entre a dedicação do templo e o consagrado de Deus é alusão reconhecível no contexto da festa, sem que o evangelista a explique.',
        natureza: 'alusao-literaria',
        nivel: 3,
        referencias: [
          r('joa', 'João', 10, 36, 'João 10:36 — aquele que o Pai santificou'),
          r('sal', 'Salmos', 30, 1, 'Salmos 30:1 — cântico da dedicação da casa'),
        ],
      },
    ],
  },
  {
    id: 'ultima-ceia',
    titulo: 'A última ceia: refeição pascal ou véspera da Páscoa?',
    festa: 'Páscoa (Pessach) — datação debatida entre os Evangelhos',
    quando:
      'Última noite antes da crucificação, na semana da Páscoa final; os sinóticos e João datam a refeição de modos diferentes.',
    resumo:
      'Mateus, Marcos e Lucas apresentam a última ceia como refeição pascal: os discípulos preparam a Páscoa e Jesus declara ter desejado ardentemente comer aquela Páscoa com eles (Mateus 26:17–19; Marcos 14:12; Lucas 22:7–8, 15). João, ao contrário, situa a ceia “antes da festa da Páscoa” (João 13:1) e conta que, na manhã seguinte, os acusadores não entraram no pretório para não se contaminarem e poderem comer a Páscoa (João 18:28) — ou seja, para João a refeição pascal ainda não tinha acontecido. As hipóteses para reconciliar os relatos são conhecidas: calendários diferentes em uso na época, uma refeição pascal antecipada por Jesus, ou uma leitura teológica de João que desloca a data para fazer a morte coincidir com o sacrifício dos cordeiros. Cada hipótese tem apoio parcial e limites reais, e nenhuma fechou a questão; o que os quatro Evangelhos afirmam juntos é a ceia de despedida com o pão e o cálice, na noite da prisão.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: r('mat', 'Mateus', 26, 17, 'Mateus 26:17 — preparar a Páscoa'),
        nota: 'Apresenta a ceia como refeição pascal preparada pelos discípulos, com o pão e o cálice da nova aliança (Mateus 26:17–29).',
      },
      {
        evangelho: 'Marcos',
        referencia: r('mar', 'Marcos', 14, 12, 'Marcos 14:12 — quando sacrificavam a Páscoa'),
        nota: 'Data a preparação pelo dia em que se sacrificava o cordeiro pascal e narra a instituição da ceia (Marcos 14:12–25).',
      },
      {
        evangelho: 'Lucas',
        referencia: r('luc', 'Lucas', 22, 15, 'Lucas 22:15 — comer esta Páscoa convosco'),
        nota: 'É o mais explícito: Jesus desejava comer aquela Páscoa antes de padecer, e a ceia aponta para o reino (Lucas 22:7–20).',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 13, 1, 'João 13:1 — antes da festa da Páscoa'),
        nota: 'Situa a ceia antes da festa, sem instituição com pão e cálice narrada, mas com o lava-pés e os discursos de despedida; em João 18:28 a Páscoa ainda seria comida.',
      },
    ],
    conexoes: [
      {
        texto:
          'O cálice chamado de sangue da nova aliança retoma as palavras de Êxodo 24:8, do sangue aspergido sobre o povo no Sinai (Mateus 26:28). A alusão é reconhecível no próprio texto da ceia, qualquer que seja a datação da refeição.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('mat', 'Mateus', 26, 28, 'Mateus 26:28 — o sangue da nova aliança'),
          r('exo', 'Êxodo', 24, 8, 'Êxodo 24:8 — o sangue da aliança'),
        ],
      },
      {
        texto:
          'Reconciliar sinóticos e João por calendários diferentes ou refeição antecipada é hipótese de trabalho, com limites declarados: os textos, lidos de frente, datam a ceia de modos distintos, e nenhuma solução reuniu consenso. A divergência fica aberta, sem harmonização silenciosa.',
        natureza: 'hipotese-historica',
        nivel: 5,
        referencias: [
          r('luc', 'Lucas', 22, 7, 'Lucas 22:7 — o dia dos pães asmos'),
          r('joa', 'João', 18, 28, 'João 18:28 — para poderem comer a Páscoa'),
        ],
      },
    ],
  },
  {
    id: 'crucificacao',
    titulo: 'A crucificação no dia da preparação',
    festa: 'Páscoa (Pessach) — dia da preparação',
    quando:
      'Na sexta-feira da semana pascal, o dia da preparação antes do sábado; João o liga ao sacrifício dos cordeiros.',
    resumo:
      'Os quatro Evangelhos colocam a crucificação no dia da preparação, a véspera do sábado da semana da Páscoa. João é quem amarra a data ao cordeiro: chama o dia de “preparação da Páscoa” (João 19:14), registra a pressa de tirar os corpos antes do sábado (João 19:31) e nota que nenhum osso de Jesus foi quebrado, citando a prescrição do cordeiro pascal de Êxodo 12:46 e Números 9:12 (João 19:36). Paulo, escrevendo antes dos Evangelhos, já declara a ligação sem rodeio: Cristo, nossa Páscoa, foi sacrificado por nós (1 Coríntios 5:7). Que a morte tenha ocorrido exatamente na hora em que os cordeiros eram imolados no templo é reconstrução a partir de João, debatida nos detalhes; que o Novo Testamento lê a cruz à luz do cordeiro pascal é declaração explícita dos textos.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: r('mat', 'Mateus', 27, 35, 'Mateus 27:35 — crucificaram-no'),
        nota: 'Registra a crucificação com o véu rasgado e o terremoto; data o dia pela preparação, sem a ligação explícita com os cordeiros.',
      },
      {
        evangelho: 'Marcos',
        referencia: r('mar', 'Marcos', 15, 24, 'Marcos 15:24 — crucificaram-no'),
        nota: 'Registra a crucificação e a hora terceira, e chama o dia seguinte de sábado, sendo aquele o dia da preparação (Marcos 15:42).',
      },
      {
        evangelho: 'Lucas',
        referencia: r('luc', 'Lucas', 23, 33, 'Lucas 23:33 — ali o crucificaram'),
        nota: 'Registra a crucificação com os dois malfeitores e a palavra de perdão; a datação pascal vem do contexto da ceia.',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 19, 14, 'João 19:14 — a preparação da Páscoa'),
        nota: 'É quem liga a data ao cordeiro: preparação da Páscoa, pressa antes do sábado e nenhum osso quebrado, com citação da prescrição pascal (João 19:14, 31, 36).',
      },
    ],
    conexoes: [
      {
        texto:
          'Paulo declara explicitamente que Cristo, nossa Páscoa, foi sacrificado, e tira daí a ordem de celebrar com os asmos da sinceridade (1 Coríntios 5:7–8). É a ligação cruz–cordeiro em forma de afirmação direta, anterior aos Evangelhos escritos.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('1co', '1 Coríntios', 5, 7, '1 Coríntios 5:7 — Cristo, nossa Páscoa, foi sacrificado'),
          r('exo', 'Êxodo', 12, 46, 'Êxodo 12:46 — nenhum osso se quebrará'),
        ],
      },
      {
        texto:
          'João cita a prescrição de não quebrar osso do cordeiro (Êxodo 12:46; Números 9:12) ao registrar que as pernas de Jesus não foram quebradas (João 19:36). A citação é identificável e o evangelista a apresenta como cumprimento da Escritura.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('joa', 'João', 19, 36, 'João 19:36 — nenhum osso será quebrado'),
          r('exo', 'Êxodo', 12, 46, 'Êxodo 12:46 — a prescrição do cordeiro'),
        ],
      },
    ],
  },
  {
    id: 'sepultamento',
    titulo: 'O sepultamento às pressas, antes do sábado',
    festa: 'Véspera do sábado na semana da Páscoa',
    quando:
      'No fim da tarde do dia da crucificação, antes de começar o sábado; a pressa é declarada pelos evangelistas.',
    resumo:
      'José de Arimateia pede o corpo de Jesus e o deposita num túmulo novo, e os evangelistas fazem questão de registrar a pressa: era o dia da preparação, o sábado estava para começar e os corpos não deviam ficar na cruz (João 19:31, 42; Lucas 23:54). João acrescenta que aquele sábado era um “sábado grande” (João 19:31), expressão debatida: pode indicar o sábado que caía dentro da festa dos Pães Asmos, ou o sábado coincidente com o primeiro dia da festa, conforme a datação adotada para a ceia e a crucificação. O que não é debatido é o quadro: sepultamento apressado e incompleto aos olhos das mulheres, que voltariam depois do sábado com aromas — e é essa interrupção pelo sábado que estrutura os três dias no relato dos quatro Evangelhos.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: r('mat', 'Mateus', 27, 57, 'Mateus 27:57 — José de Arimateia pede o corpo'),
        nota: 'Registra o sepultamento no túmulo novo de José e acrescenta, só ele, a guarda posta no sepulcro no dia seguinte (Mateus 27:62–66).',
      },
      {
        evangelho: 'Marcos',
        referencia: r('mar', 'Marcos', 15, 42, 'Marcos 15:42 — o dia da preparação'),
        nota: 'Data o pedido de José pelo dia da preparação, a véspera do sábado, e registra as mulheres observando onde o corpo foi posto.',
      },
      {
        evangelho: 'Lucas',
        referencia: r('luc', 'Lucas', 23, 54, 'Lucas 23:54 — o sábado estava para começar'),
        nota: 'Declara a pressa: era o dia da preparação e o sábado começava; as mulheres preparam aromas e descansam no sábado (Lucas 23:54–56).',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 19, 42, 'João 19:42 — por causa da preparação'),
        nota: 'Liga o túmulo próximo à preparação dos judeus e chama o sábado seguinte de “sábado grande”, expressão debatida (João 19:31, 42).',
      },
    ],
    conexoes: [
      {
        texto:
          'A pressa do sepultamento se explica pela lei de não deixar o corpo pendurado durante a noite e pelo descanso do sábado que começava ao pôr do sol (Lucas 23:54). O calendário — preparação, sábado, primeiro dia — é a moldura declarada do relato.',
        natureza: 'correspondencia-tipologica',
        nivel: 2,
        referencias: [
          r('luc', 'Lucas', 23, 54, 'Lucas 23:54 — o sábado estava para começar'),
          r('exo', 'Êxodo', 20, 10, 'Êxodo 20:10 — o sétimo dia é o sábado'),
        ],
      },
      {
        texto:
          'O “sábado grande” de João 19:31 é lido de modos diferentes conforme a cronologia adotada para a Páscoa daquele ano. A expressão é do texto; a explicação exata dela é debate aberto, e nenhuma leitura deve ser apresentada como fechada.',
        natureza: 'hipotese-historica',
        nivel: 5,
        referencias: [
          r('joa', 'João', 19, 31, 'João 19:31 — era um sábado grande'),
          r('lev', 'Levítico', 23, 7, 'Levítico 23:7 — santa convocação no primeiro dia'),
        ],
      },
    ],
  },
  {
    id: 'ressurreicao-primicias',
    titulo: 'A ressurreição no primeiro dia e as Primícias',
    festa: 'Primícias (molho do Ômer) — correspondência declarada',
    quando:
      'No primeiro dia da semana, depois do sábado da Páscoa, segundo os quatro Evangelhos; a coincidência exata com o molho do Ômer era debatida na época.',
    resumo:
      'Os quatro Evangelhos datam a descoberta do túmulo vazio no primeiro dia da semana, de madrugada, passado o sábado (Mateus 28:1; Marcos 16:2; Lucas 24:1; João 20:1). Paulo liga a ressurreição à festa das Primícias ao chamar Cristo de “primícias dos que dormem”, o primeiro da colheita que garante o restante (1 Coríntios 15:20–23) — correspondência declarada pelo apóstolo, não invenção posterior. O que era debatido já no tempo de Jesus é o dia exato de apresentar o molho do Ômer: os fariseus contavam a partir do dia seguinte ao sábado festivo de 15 de Nisã, e os saduceus, a partir do domingo seguinte ao sábado semanal, o que fazia a data oscilar entre 16 de Nisã e o primeiro dia da semana. Por isso afirmar que a ressurreição caiu “no dia das Primícias” depende de qual contagem se adota; a ligação teológica de Paulo não depende dessa conta.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: r('mat', 'Mateus', 28, 1, 'Mateus 28:1 — ao amanhecer do primeiro dia'),
        nota: 'Registra as mulheres ao túmulo no primeiro dia, com terremoto e o anjo que remove a pedra.',
      },
      {
        evangelho: 'Marcos',
        referencia: r('mar', 'Marcos', 16, 2, 'Marcos 16:2 — muito cedo, no primeiro dia'),
        nota: 'Registra a ida ao túmulo ao nascer do sol do primeiro dia, passado o sábado e comprados os aromas.',
      },
      {
        evangelho: 'Lucas',
        referencia: r('luc', 'Lucas', 24, 1, 'Lucas 24:1 — no primeiro dia da semana'),
        nota: 'Registra o túmulo vazio no primeiro dia e, só ele, o caminho de Emaús no mesmo dia (Lucas 24:13–35).',
      },
      {
        evangelho: 'João',
        referencia: r('joa', 'João', 20, 1, 'João 20:1 — no primeiro dia, ainda escuro'),
        nota: 'Registra Maria Madalena ao túmulo ainda escuro no primeiro dia e as aparições daquela noite (João 20:1, 19).',
      },
    ],
    conexoes: [
      {
        texto:
          'Paulo chama Cristo ressuscitado de primícias dos que dormem e ordena a ressurreição a partir dele: Cristo, as primícias; depois os que são de Cristo (1 Coríntios 15:20–23). A correspondência com a festa das Primícias de Levítico 23 é declarada pelo próprio apóstolo.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('1co', '1 Coríntios', 15, 20, '1 Coríntios 15:20 — primícias dos que dormem'),
          r('lev', 'Levítico', 23, 10, 'Levítico 23:10 — o molho das primícias'),
        ],
      },
      {
        texto:
          'Fazer a ressurreição coincidir no dia exato com a apresentação do Ômer depende da contagem adotada — fariseus e saduceus divergiam sobre o “dia seguinte ao sábado” de Levítico 23:11. A coincidência de data é, portanto, reconstrução debatida; a correspondência de Paulo, não.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 11, 'Levítico 23:11 — no dia seguinte ao sábado'),
          r('1co', '1 Coríntios', 15, 23, '1 Coríntios 15:23 — Cristo, as primícias'),
        ],
      },
    ],
  },
  {
    id: 'ascensao',
    titulo: 'A ascensão, quarenta dias depois',
    festa: 'Sem festa própria — quarenta dias após a ressurreição',
    quando:
      'Quarenta dias depois da ressurreição, segundo Atos; só Lucas, no Evangelho e em Atos, narra a subida.',
    resumo:
      'Atos conta que Jesus se apresentou vivo aos apóstolos durante quarenta dias, falando do reino de Deus, e então foi elevado diante deles até uma nuvem o ocultar (Atos 1:3, 9). Lucas já tinha encerrado o seu Evangelho com uma cena breve da subida perto de Betânia (Lucas 24:50–51), e é o mesmo autor que detalha o episódio na abertura de Atos. Mateus termina com a comissão no monte, sem narrar ascensão; João termina com aparições junto ao mar, também sem subida narrada; Marcos só a menciona no final longo do capítulo 16, trecho cuja presença nos manuscritos mais antigos é debatida. Os quarenta dias colocam a ascensão dez dias antes de Pentecostes na contagem de cinquenta, mas nenhum texto institui uma festa da ascensão: a comemoração é desenvolvimento posterior da igreja.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra a ascensão. Mateus termina com a comissão no monte da Galileia e a promessa de presença até o fim (Mateus 28:16–20), sem narrar subida.',
      },
      {
        evangelho: 'Marcos',
        referencia: r('mar', 'Marcos', 16, 19, 'Marcos 16:19 — elevado ao céu'),
        nota: 'Menciona a subida só no final longo do capítulo 16, trecho ausente dos manuscritos mais antigos e de autenticidade debatida; a declaração fica com essa ressalva.',
      },
      {
        evangelho: 'Lucas',
        referencia: r('ato', 'Atos', 1, 9, 'Atos 1:9 — elevado diante deles'),
        nota: 'O relato detalhado está em Atos, do mesmo autor de Lucas: quarenta dias de aparições e a subida diante dos apóstolos (Atos 1:3, 9); o Evangelho já a resumira em Lucas 24:50–51.',
      },
      {
        evangelho: 'João',
        referencia: null,
        nota: 'Não registra a ascensão narrada. João traz a palavra “ainda não subi para meu Pai” na manhã da ressurreição (João 20:17), mas não conta a subida.',
      },
    ],
    conexoes: [
      {
        texto:
          'Os quarenta dias de Atos 1:3 ecoam os quarenta dias de Moisés no monte e os quarenta anos do deserto, números de provação e transição na Bíblia. O eco é alusão reconhecível; Atos não declara que o número cumpra algum rito ou festa.',
        natureza: 'alusao-literaria',
        nivel: 3,
        referencias: [
          r('ato', 'Atos', 1, 3, 'Atos 1:3 — durante quarenta dias'),
          r('exo', 'Êxodo', 24, 18, 'Êxodo 24:18 — quarenta dias no monte'),
        ],
      },
      {
        texto:
          'Os anjos anunciam que Jesus voltará do mesmo modo como foi visto subir (Atos 1:11). Ligar a ascensão a uma festa específica do calendário, como Tabernáculos ou Trombetas, é construção posterior: o texto liga a subida ao retorno, não a uma data festiva.',
        natureza: 'interpretacao-teologica',
        nivel: 3,
        referencias: [
          r('ato', 'Atos', 1, 11, 'Atos 1:11 — virá como o vistes subir'),
          r('zac', 'Zacarias', 14, 4, 'Zacarias 14:4 — os pés sobre o monte das Oliveiras'),
        ],
      },
    ],
  },
  {
    id: 'pentecostes-atos-2',
    titulo: 'Pentecostes: cinquenta dias e a descida do Espírito',
    festa: 'Pentecostes (Shavuot, Festa das Semanas)',
    quando:
      'Cinquenta dias depois da Páscoa, no dia de Pentecostes, dez dias após a ascensão na contagem de Atos.',
    resumo:
      'Atos conta que, cumprindo-se o dia de Pentecostes, os discípulos estavam reunidos quando veio o som como de vento impetuoso, línguas como de fogo e a fala em outras línguas, com judeus de muitas nações presentes em Jerusalém por causa da festa (Atos 2:1–11). Pentecostes, a Festa das Semanas, é contada por cinquenta dias a partir da apresentação do molho, conforme Levítico 23:15–16, e era festa de peregrinação e das primícias do trigo. A ligação de Pentecostes com a entrega da Torá no Sinai é interpretação da tradição judaica posterior — o texto de Levítico liga a festa à colheita, não ao Sinai — e o contraste que a pregação cristã costuma fazer entre a lei no Sinai e o Espírito em Jerusalém é leitura teológica construída sobre essa tradição, declarada como tal. O que Atos declara é o cumprimento da promessa do Espírito naquele dia de festa, com a citação de Joel feita por Pedro.',
    presencas: [
      {
        evangelho: 'Mateus',
        referencia: null,
        nota: 'Não registra Pentecostes. Mateus termina antes, com a comissão e a promessa de presença (Mateus 28:19–20).',
      },
      {
        evangelho: 'Marcos',
        referencia: null,
        nota: 'Não registra Pentecostes. O final longo menciona sinais que acompanhariam os que creem (Marcos 16:17–18), sem narrar o dia de Atos 2.',
      },
      {
        evangelho: 'Lucas',
        referencia: r('ato', 'Atos', 2, 1, 'Atos 2:1 — cumprindo-se o dia de Pentecostes'),
        nota: 'O relato está em Atos, do mesmo autor de Lucas: a descida do Espírito no dia de Pentecostes, com a pregação de Pedro (Atos 2:1–41); o Evangelho termina com a promessa do revestimento de poder (Lucas 24:49).',
      },
      {
        evangelho: 'João',
        referencia: null,
        nota: 'Não registra Pentecostes. João conta o sopro do Espírito na noite da ressurreição (João 20:22), cena distinta da de Atos 2, sem a festa dos cinquenta dias.',
      },
    ],
    conexoes: [
      {
        texto:
          'Pedro interpreta o acontecimento citando Joel — “derramarei do meu Espírito sobre toda a carne” — e declara que aquilo era o que fora dito pelo profeta (Atos 2:16–17). A ligação com a profecia é afirmação explícita do próprio relato.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('ato', 'Atos', 2, 16, 'Atos 2:16 — isto é o que foi dito por Joel'),
          r('ato', 'Atos', 2, 1, 'Atos 2:1 — o dia de Pentecostes'),
        ],
      },
      {
        texto:
          'Ligar Pentecostes à entrega da Torá no Sinai, e opor a lei dada cinquenta dias após a Páscoa do Êxodo ao Espírito dado cinquenta dias após a Páscoa da cruz, é interpretação posterior, apoiada em tradição judaica que o texto de Levítico não declara: ali, a festa é das Semanas e das primícias do trigo (Levítico 23:15–17).',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 16, 'Levítico 23:16 — cinquenta dias contareis'),
          r('exo', 'Êxodo', 19, 1, 'Êxodo 19:1 — no terceiro mês, diante do Sinai'),
        ],
      },
    ],
  },
];
