import { r } from './simbolosTipos';
import type { ArtigoJesus, LinhaSombraRealidade } from './jesusTipos';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação VI, "Jesus Cristo: a
 * realidade para a qual as sombras apontavam" (19 dez 2026).
 * Tabela sombra × realidade e artigos de aprofundamento.
 * Regra editorial: nem toda festa é apresentada como
 * cumprimento individual e cronológico declarado no Novo
 * Testamento. Onde o texto declara, o selo é de cumprimento
 * explícito; onde ele apenas alude, sugere correspondência ou
 * silencia, a natureza e o nível dizem isso sem disfarce.
 * Bíblia primária; fato, tradição e hipótese separados.
 */

export const LINHAS_SOMBRA_REALIDADE: LinhaSombraRealidade[] = [
  {
    id: 'pascoa-cordeiro',
    festa: 'Páscoa — o cordeiro',
    sombra:
      'Na noite da saída do Egito, cada família imola um animal de um ano, sem defeito, come a carne assada com pães asmos e ervas amargas e passa o sangue nos umbrais da porta, para que o Senhor passe por cima da casa (Êxodo 12:3–13). A festa vira memorial anual da libertação, contado de pai para filho como o ato pelo qual Deus tirou Israel da escravidão.',
    realidade:
      'O Novo Testamento faz a ligação com palavras diretas: João Batista apresenta Jesus como “o Cordeiro de Deus, que tira o pecado do mundo” (João 1:29), Paulo declara que “Cristo, nossa Páscoa, foi sacrificado por nós” (1 Coríntios 5:7) e Pedro fala do resgate pelo sangue precioso, como de cordeiro sem defeito e sem mancha (1 Pedro 1:19). Em Apocalipse, o Cordeiro como havendo sido morto está no centro do trono e é digno de abrir o livro (Apocalipse 5:6–9).',
    limite:
      'Êxodo 12 não nomeia Jesus: quem lê a noite do Egito à luz da cruz é o Novo Testamento, séculos depois. Ligar cada detalhe do ritual — o dia da separação do animal, o assar inteiro, as ervas amargas — a um episódio específico da vida de Jesus é leitura posterior, sem declaração bíblica correspondente.',
    conexoes: [
      {
        texto:
          'Paulo afirma a correspondência sem rodeio: Cristo é a Páscoa sacrificada, e a comunidade deve celebrar a festa sem o fermento velho (1 Coríntios 5:7–8). É declaração apostólica, não inferência de leitor posterior.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 13, 'Êxodo 12:13 — o sangue como sinal'),
          r('1co', '1 Coríntios', 5, 7, '1 Coríntios 5:7 — Cristo, nossa Páscoa'),
        ],
      },
      {
        texto:
          'João Batista chama Jesus de Cordeiro de Deus que tira o pecado do mundo (João 1:29), e Pedro une o sangue do resgate ao cordeiro sem defeito (1 Pedro 1:19): dois textos independentes fazem a mesma identificação.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('joa', 'João', 1, 29, 'João 1:29 — o Cordeiro de Deus'),
          r('1pe', '1 Pedro', 1, 19, '1 Pedro 1:19 — cordeiro sem defeito'),
        ],
      },
      {
        texto:
          'João registra que nenhum osso de Jesus foi quebrado e cita a Escritura sobre isso (João 19:36), ecoando a prescrição de não quebrar osso do cordeiro pascal (Êxodo 12:46). Como a citação também pode remeter ao Salmo 34:20, a ligação fica como alusão forte, não como citação pascal comprovada.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('exo', 'Êxodo', 12, 46, 'Êxodo 12:46 — nenhum osso quebrado'),
          r('joa', 'João', 19, 36, 'João 19:36 — nenhum osso dele foi quebrado'),
        ],
      },
    ],
  },
  {
    id: 'paes-azimos',
    festa: 'Pães Asmos',
    sombra:
      'Por sete dias, de 15 a 21 do primeiro mês, Israel come pão sem fermento e remove todo o fermento das casas, em memória da massa que não teve tempo de levedar na saída apressada do Egito (Êxodo 12:15–20, 34). Deuteronômio chama esse pão de “pão da aflição”, comido para lembrar a escravidão e a pressa da libertação (Deuteronômio 16:3).',
    realidade:
      'Paulo transforma o pão asmo em programa moral: porque Cristo, a Páscoa, foi sacrificado, a comunidade celebra a festa “com os asmos da sinceridade e da verdade”, lançando fora o fermento da maldade (1 Coríntios 5:7–8). Nos Evangelhos, os preparativos da última ceia são datados pelo primeiro dia dos Pães Asmos (Mateus 26:17), e Jesus parte o pão entregando-o como seu corpo (Mateus 26:26).',
    limite:
      'Só 1 Coríntios 5 desenvolve o sentido moral dos asmos; nenhum texto declara um cumprimento separado e datado da festa dos Ázimos na vida de Jesus. Se o pão da ceia era asmo depende da cronologia pascal adotada, que segue debatida entre os sinóticos e João.',
    conexoes: [
      {
        texto:
          'Paulo declara a leitura: lançar fora o fermento velho e celebrar com asmos de sinceridade e verdade, porque a Páscoa já foi sacrificada (1 Coríntios 5:7–8). A aplicação moral é do próprio texto apostólico.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 12, 15, 'Êxodo 12:15 — tirar o fermento das casas'),
          r('1co', '1 Coríntios', 5, 8, '1 Coríntios 5:8 — asmos da sinceridade'),
        ],
      },
      {
        texto:
          'Mateus situa a preparação da ceia no primeiro dia dos Pães Asmos (Mateus 26:17) e registra Jesus partindo o pão como seu corpo (Mateus 26:26). A cena alude ao pão da festa, mas o evangelista não diz “isto cumpre os Ázimos”.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('mat', 'Mateus', 26, 17, 'Mateus 26:17 — primeiro dia dos Ázimos'),
          r('mat', 'Mateus', 26, 26, 'Mateus 26:26 — tomai, comei, isto é o meu corpo'),
        ],
      },
      {
        texto:
          'Ler as listras e os furos da matzá moderna como retrato das feridas de Cristo é devoção posterior: Êxodo 12 nada diz sobre o desenho do pão, e nenhum evangelista faz essa ligação. Fica registrada como interpretação, não como dado do texto.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('exo', 'Êxodo', 12, 8, 'Êxodo 12:8 — carne assada com pães asmos'),
          r('isa', 'Isaías', 53, 5, 'Isaías 53:5 — ferido pelas nossas transgressões'),
        ],
      },
    ],
  },
  {
    id: 'primicias',
    festa: 'Primícias',
    sombra:
      'Ao entrar na terra e colher a primeira ceifa, Israel leva ao sacerdote um molho das primícias da colheita da cevada, que o move perante o Senhor no dia seguinte ao sábado, antes de comer do grão novo (Levítico 23:10–14). O gesto reconhece que a terra e a colheita pertencem a Deus e abre a contagem de cinquenta dias até a festa das Semanas.',
    realidade:
      'Paulo usa a palavra da festa para a ressurreição: “Cristo ressuscitou dos mortos e foi feito as primícias dos que dormem”, e cada um será vivificado na sua ordem — Cristo, as primícias, depois os que são de Cristo na sua vinda (1 Coríntios 15:20, 23). A imagem é agrícola e precisa: a primeira porção colhida garante e representa a colheita inteira que vem depois.',
    limite:
      'Paulo não menciona o molho movido nem o dia da festa: ele toma o conceito de primícias e o aplica à ressurreição. Dizer que Jesus ressuscitou no dia exato da oferta do molho é reconstrução a partir dos calendários, não afirmação de 1 Coríntios 15.',
    conexoes: [
      {
        texto:
          'Paulo declara Cristo como as primícias dos que dormem e ordena a ressurreição a partir daí (1 Coríntios 15:20, 23). O termo da festa é aplicado a Jesus pelo próprio apóstolo.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 10, 'Levítico 23:10 — o molho das primícias'),
          r('1co', '1 Coríntios', 15, 20, '1 Coríntios 15:20 — primícias dos que dormem'),
        ],
      },
      {
        texto:
          'O molho era movido no dia seguinte ao sábado (Levítico 23:11) e os Evangelhos situam a ressurreição no primeiro dia da semana (Lucas 24:1). A coincidência de dia é correspondência sugestiva, mas nenhum texto a declara como cumprimento da data.',
        natureza: 'correspondencia-tipologica',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 23, 11, 'Levítico 23:11 — no dia seguinte ao sábado'),
          r('luc', 'Lucas', 24, 1, 'Lucas 24:1 — no primeiro dia da semana'),
        ],
      },
      {
        texto:
          'Paulo também chama o Espírito de primícias recebidas pelos que aguardam a redenção do corpo (Romanos 8:23). Ligar esse uso à festa de Levítico 23 é leitura teológica legítima de apresentar como interpretação, porque Romanos 8 não cita a festa.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 14, 'Levítico 23:14 — antes de comer do grão novo'),
          r('rom', 'Romanos', 8, 23, 'Romanos 8:23 — as primícias do Espírito'),
        ],
      },
    ],
  },
  {
    id: 'pentecostes',
    festa: 'Pentecostes — festa das Semanas',
    sombra:
      'Cinquenta dias depois do molho das primícias, Israel celebra a festa das Semanas com dois pães fermentados das primícias do trigo e ofertas de gratidão pela colheita, lembrando também que foi escravo no Egito (Levítico 23:15–21; Deuteronômio 16:9–12). É festa de peregrinação: Jerusalém se enche de judeus vindos de muitas terras.',
    realidade:
      'Atos narra que, cumprindo-se o dia de Pentecostes, o Espírito Santo desce sobre os discípulos com som de vento, línguas como de fogo e línguas entendidas pelos peregrinos de muitas nações, e cerca de três mil pessoas são acrescentadas naquele dia (Atos 2:1–4, 41). Pedro explica o fato citando a profecia de Joel sobre o derramamento do Espírito (Atos 2:16–17), não citando a instituição da festa.',
    limite:
      'Lucas data o fato na festa, mas não declara que Pentecostes “se cumpriu” naquele dia nem liga o evento ao Sinai. A associação entre a entrega da lei no Sinai e a descida do Espírito é interpretação posterior, respeitável como leitura, mas não é frase de Atos 2.',
    conexoes: [
      {
        texto:
          'Lucas situa a descida do Espírito no dia de Pentecostes, com a cidade cheia de peregrinos da festa (Atos 2:1, 5), e Pedro cita Joel como a Escritura que explica o fato (Atos 2:16–17). A data é fato narrado; o cumprimento declarado é o da profecia, não o da festa.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('lev', 'Levítico', 23, 16, 'Levítico 23:16 — cinquenta dias'),
          r('ato', 'Atos', 2, 1, 'Atos 2:1 — cumprindo-se o dia de Pentecostes'),
        ],
      },
      {
        texto:
          'A leitura que contrapõe lei dada no Sinai (Êxodo 19) e Espírito dado em Pentecostes (Atos 2) é interpretação teológica posterior: Atos não menciona o Sinai, e a data da entrega da lei não é fixada pelo texto de Êxodo como dia da festa das Semanas.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('exo', 'Êxodo', 19, 16, 'Êxodo 19:16 — trovões e relâmpagos no monte'),
          r('ato', 'Atos', 2, 2, 'Atos 2:2 — som como de vento impetuoso'),
        ],
      },
      {
        texto:
          'A festa oferecia as primícias do trigo a Deus (Levítico 23:17) e em Atos 2 uma primeira colheita de pessoas de muitas nações entra na comunidade (Atos 2:41). A correspondência colheita de grão × colheita de gente é tipologia coerente, sem declaração textual direta.',
        natureza: 'correspondencia-tipologica',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 23, 17, 'Levítico 23:17 — dois pães das primícias'),
          r('ato', 'Atos', 2, 41, 'Atos 2:41 — cerca de três mil almas'),
        ],
      },
    ],
  },
  {
    id: 'trombetas',
    festa: 'Festa das Trombetas',
    sombra:
      'No primeiro dia do sétimo mês, Israel guarda descanso solene, memorial com sonido de trombetas e santa convocação, com ofertas próprias do dia (Levítico 23:23–25; Números 29:1–6). O texto da lei não lhe dá nome de ano novo nem explica um enredo: é um dia marcado pelo som que convoca e desperta, abrindo o mês das festas de outono.',
    realidade:
      'O Novo Testamento não declara cumprimento da festa das Trombetas em Jesus nem em nenhum evento narrado. Trombetas aparecem em outros contextos: o Filho do Homem envia os anjos com grande sonido de trombeta para ajuntar os eleitos (Mateus 24:31), Paulo fala da última trombeta na ressurreição dos mortos (1 Coríntios 15:52) e Apocalipse estrutura juízos em sete trombetas (Apocalipse 8:2).',
    limite:
      'Nenhum desses textos cita Levítico 23 nem chama o evento futuro de festa das Trombetas cumprida. Ligar a trombeta escatológica ao primeiro dia do sétimo mês é hipótese de leitura do calendário, e aqui ela fica declarada como hipótese, não como ensino do texto.',
    conexoes: [
      {
        texto:
          'Paulo anuncia que à última trombeta os mortos ressuscitarão incorruptíveis (1 Coríntios 15:52). Que essa trombeta corresponda à festa do primeiro dia do sétimo mês (Levítico 23:24) é hipótese escatológica: Paulo não menciona a festa.',
        natureza: 'hipotese-escatologica',
        nivel: 5,
        referencias: [
          r('lev', 'Levítico', 23, 24, 'Levítico 23:24 — memorial com trombetas'),
          r('1co', '1 Coríntios', 15, 52, '1 Coríntios 15:52 — à última trombeta'),
        ],
      },
      {
        texto:
          'Jesus fala dos anjos ajuntando os eleitos com grande sonido de trombeta (Mateus 24:31), imagem que também ecoa Isaías 27:13. Relacionar esse ajuntamento à convocação santa da festa é interpretação possível, sem declaração no discurso de Mateus 24.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('num', 'Números', 29, 1, 'Números 29:1 — dia de sonido de trombetas'),
          r('mat', 'Mateus', 24, 31, 'Mateus 24:31 — ajuntar os eleitos'),
        ],
      },
      {
        texto:
          'Apocalipse entrega sete trombetas a sete anjos, e cada sonido traz um juízo (Apocalipse 8:2, 6). Ler essa série como desenvolvimento da festa das Trombetas é construção interpretativa: o livro não cita a festa nem o seu dia.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 25, 'Levítico 23:25 — santa convocação'),
          r('apo', 'Apocalipse', 8, 2, 'Apocalipse 8:2 — sete trombetas'),
        ],
      },
    ],
  },
  {
    id: 'expiacao',
    festa: 'Dia da Expiação',
    sombra:
      'Uma vez por ano, no décimo dia do sétimo mês, o sumo sacerdote entra sozinho no Santo dos Santos com o sangue do novilho e do bode e o asperge sobre o propiciatório, para purificar o santuário das impurezas de Israel, enquanto outro bode, carregado com os pecados confessados do povo, é enviado ao deserto (Levítico 16:14–22). É o dia mais solene do calendário: jejum, descanso e purificação de todo o povo.',
    realidade:
      'Hebreus faz a comparação de forma explícita e longa: Cristo, sumo sacerdote, entrou uma vez no santuário com o próprio sangue, obtendo redenção eterna, e não com sangue de bodes e bezerros (Hebreus 9:11–12). O mesmo texto afirma que ele se ofereceu uma só vez para tirar os pecados de muitos e aparecerá segunda vez, sem pecado, aos que o esperam (Hebreus 9:26–28).',
    limite:
      'Hebreus argumenta sobre santuário, sangue e sacerdócio; não afirma que a morte de Jesus ocorreu no décimo dia do sétimo mês nem transforma o calendário em sequência de cumprimentos datados. A correspondência declarada é de ofício e de oferta, não de data.',
    conexoes: [
      {
        texto:
          'O sangue aspergido no propiciatório uma vez por ano (Levítico 16:14–15) é comparado diretamente à entrada de Cristo com o próprio sangue (Hebreus 9:12). A relação é afirmada pelo texto de Hebreus, não inferida depois.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 14, 'Levítico 16:14 — sangue no propiciatório'),
          r('heb', 'Hebreus', 9, 12, 'Hebreus 9:12 — com o próprio sangue'),
        ],
      },
      {
        texto:
          'Paulo apresenta Cristo como propiciação no seu sangue, usando o termo ligado ao propiciatório onde o sangue era aspergido (Romanos 3:25). É alusão reconhecível ao rito do Dia da Expiação, sem que Romanos cite Levítico 16.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('lev', 'Levítico', 16, 15, 'Levítico 16:15 — aspergir sobre o propiciatório'),
          r('rom', 'Romanos', 3, 25, 'Romanos 3:25 — propiciação no seu sangue'),
        ],
      },
      {
        texto:
          'O bode enviado ao deserto levava sobre si as iniquidades do povo para uma terra solitária (Levítico 16:21–22), e Pedro diz que Cristo levou os nossos pecados no seu corpo sobre o madeiro (1 Pedro 2:24). A correspondência de carregar pecados é tipológica: Pedro não menciona o bode.',
        natureza: 'correspondencia-tipologica',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 16, 22, 'Levítico 16:22 — o bode leva as iniquidades'),
          r('1pe', '1 Pedro', 2, 24, '1 Pedro 2:24 — levou os nossos pecados'),
        ],
      },
    ],
  },
  {
    id: 'tabernaculos',
    festa: 'Festa dos Tabernáculos — Cabanas',
    sombra:
      'Por sete dias, a partir do dia 15 do sétimo mês, Israel habita em cabanas e celebra com alegria a colheita recolhida, para que as gerações saibam que Deus fez o povo habitar em tendas quando o tirou do Egito (Levítico 23:39–43). Deuteronômio manda incluir na alegria o filho, o servo, o levita, o estrangeiro, o órfão e a viúva (Deuteronômio 16:13–15).',
    realidade:
      'Jesus sobe à festa e ensina no templo; no último e grande dia, põe-se de pé e convida quem tem sede a vir a ele e beber, prometendo rios de água viva, que João explica como o Espírito (João 7:37–39). No capítulo seguinte, ainda no ambiente da festa, declara: “Eu sou a luz do mundo” (João 8:12). E o prólogo de João diz que o Verbo se fez carne e habitou — literalmente, armou tenda — entre nós (João 1:14).',
    limite:
      'João não escreve “isto cumpre a festa dos Tabernáculos”: ele registra presença, ensino e declarações de Jesus durante a festa. Um cumprimento futuro e universal da festa é leitura de Zacarias 14 e Apocalipse feita por intérpretes, declarada aqui como hipótese escatológica.',
    conexoes: [
      {
        texto:
          'No último dia da festa, Jesus convida os sedentos a beber e promete rios de água viva (João 7:37–38), em eco reconhecível da água do deserto e das celebrações da festa. É alusão forte no cenário da festa, sem fórmula de cumprimento.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('lev', 'Levítico', 23, 42, 'Levítico 23:42 — habitareis em cabanas'),
          r('joa', 'João', 7, 37, 'João 7:37 — se alguém tem sede, venha a mim'),
        ],
      },
      {
        texto:
          'João diz que o Verbo se fez carne e “habitou” entre nós, com verbo que evoca armar tenda (João 1:14), e que vimos a sua glória. Ligar esse verbo às cabanas da festa é alusão literária plausível, não declaração do evangelista.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('deu', 'Deuteronômio', 16, 13, 'Deuteronômio 16:13 — sete dias de festa'),
          r('joa', 'João', 1, 14, 'João 1:14 — habitou entre nós'),
        ],
      },
      {
        texto:
          'Zacarias anuncia as nações subindo ano a ano para celebrar a festa dos Tabernáculos (Zacarias 14:16), e Apocalipse fecha com Deus habitando com os homens (Apocalipse 21:3). Ler os dois textos como cumprimento futuro da festa é hipótese escatológica declarada, não afirmação de nenhum dos dois.',
        natureza: 'hipotese-escatologica',
        nivel: 5,
        referencias: [
          r('zac', 'Zacarias', 14, 16, 'Zacarias 14:16 — celebrar os Tabernáculos'),
          r('apo', 'Apocalipse', 21, 3, 'Apocalipse 21:3 — Deus habitará com eles'),
        ],
      },
    ],
  },
  {
    id: 'sabado-descanso',
    festa: 'Sábado e descanso',
    sombra:
      'O sábado semanal nasce do descanso de Deus no sétimo dia da criação (Gênesis 2:2–3) e é ordenado a Israel como dia de cessação do trabalho, memorial tanto da criação quanto da libertação do Egito (Êxodo 20:8–11; Deuteronômio 5:12–15). As festas também têm dias de descanso solene, mas o sábado é o ritmo semanal que estrutura todos os outros tempos.',
    realidade:
      'Jesus convida os cansados e sobrecarregados a vir a ele para encontrar descanso, tomando sobre si o jugo dele (Mateus 11:28–30), e declara-se Senhor do sábado (Mateus 12:8). Hebreus argumenta que resta um descanso sabático para o povo de Deus, à semelhança do descanso de Deus das suas obras (Hebreus 4:9–10), e Paulo inclui os sábados entre as sombras cujo corpo é Cristo (Colossenses 2:16–17).',
    limite:
      'Nenhum desses textos, sozinho, encerra o debate sobre observância do sétimo dia: Colossenses fala de não ser julgado, Hebreus fala de descanso que resta, e Jesus fala de autoridade e de misericórdia. Transformar qualquer um deles em sentença única sobre o sábado vai além do que cada texto afirma.',
    conexoes: [
      {
        texto:
          'Paulo escreve que festas, luas novas e sábados são sombra das coisas futuras, mas o corpo é de Cristo (Colossenses 2:16–17). A linguagem de sombra é do próprio texto; o alcance exato sobre observância segue debatido e fica declarado.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 20, 8, 'Êxodo 20:8 — lembra-te do dia de sábado'),
          r('col', 'Colossenses', 2, 17, 'Colossenses 2:17 — sombra e corpo'),
        ],
      },
      {
        texto:
          'Jesus oferece descanso aos cansados e chama a tomar o seu jugo (Mateus 11:28–30), em linguagem que ecoa o descanso prometido ao povo. Ele não cita o mandamento do sábado nessa passagem: é alusão, não declaração de cumprimento.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('gen', 'Gênesis', 2, 2, 'Gênesis 2:2 — Deus descansou no sétimo dia'),
          r('mat', 'Mateus', 11, 28, 'Mateus 11:28 — eu vos aliviarei'),
        ],
      },
      {
        texto:
          'Hebreus lê o descanso de Deus, a entrada na terra e o “hoje” do Salmo 95 como figura de um descanso que ainda resta para o povo de Deus (Hebreus 4:9–10). A correspondência é argumentada pelo autor, em chave tipológica de promessa e entrada.',
        natureza: 'correspondencia-tipologica',
        nivel: 3,
        referencias: [
          r('sal', 'Salmos', 95, 11, 'Salmos 95:11 — não entrarão no meu descanso'),
          r('heb', 'Hebreus', 4, 9, 'Hebreus 4:9 — resta um descanso sabático'),
        ],
      },
    ],
  },
  {
    id: 'dedicacao',
    festa: 'Festa da Dedicação — Hanucá',
    sombra:
      'A Dedicação não está em Levítico 23: é festa posterior, instituída no século II a.C. para celebrar a purificação e a rededicação do templo depois da profanação sob Antíoco IV, celebrada por oito dias a partir de 25 de Quisleu. A fonte histórica principal é 1 Macabeus 4, livro fora do cânon hebraico e protestante; o Antigo Testamento canônico não a institui.',
    realidade:
      'João registra que Jesus estava em Jerusalém na festa da Dedicação, no inverno, andando no templo pelo pórtico de Salomão, e que ali os judeus lhe pedem uma declaração aberta sobre ser o Cristo (João 10:22–24). O Novo Testamento não declara cumprimento da Dedicação em Jesus: ele apenas situa um ensino e um confronto de Jesus durante a festa.',
    limite:
      'Presença na festa não é declaração de cumprimento. Ligar as luzes da Dedicação à declaração “eu sou a luz do mundo” (João 8:12, dita em outra festa) ou o templo rededicado ao corpo de Jesus (João 2:19–21) é interpretação posterior, e aqui fica rotulada como tal.',
    conexoes: [
      {
        texto:
          'Jesus está no templo durante a Dedicação e é interpelado sobre ser o Cristo (João 10:22–24). Ler essa presença como cumprimento da festa é interpretação: João não usa nenhuma fórmula de cumprimento na passagem.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('dan', 'Daniel', 8, 14, 'Daniel 8:14 — o santuário será purificado'),
          r('joa', 'João', 10, 22, 'João 10:22 — a festa da Dedicação'),
        ],
      },
      {
        texto:
          'A tradição das luzes da Dedicação é frequentemente ligada à declaração de Jesus como luz do mundo (João 8:12). Como essa declaração foi dita no ambiente dos Tabernáculos, não da Dedicação, a ligação é interpretação teológica, não dado dos Evangelhos.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('joa', 'João', 8, 12, 'João 8:12 — eu sou a luz do mundo'),
          r('joa', 'João', 10, 23, 'João 10:23 — no pórtico de Salomão'),
        ],
      },
      {
        texto:
          'Jesus fala de derrubar o templo e levantá-lo em três dias, e João explica que ele falava do templo do seu corpo (João 2:19–21). Relacionar isso à rededicação do templo celebrada na festa é leitura interpretativa: João 2 acontece numa Páscoa, não na Dedicação.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('joa', 'João', 2, 19, 'João 2:19 — em três dias o levantarei'),
          r('joa', 'João', 10, 22, 'João 10:22 — era inverno, festa da Dedicação'),
        ],
      },
    ],
  },
  {
    id: 'purim',
    festa: 'Purim',
    sombra:
      'Purim nasce fora da lei de Moisés: depois da reversão narrada no livro de Ester, os judeus instituem dias de banquete e alegria em 14 e 15 de Adar, com envio de porções uns aos outros e dádivas aos pobres, em memória do livramento da destruição planejada por Hamã (Ester 9:20–22, 26–28). O nome vem de “pur”, a sorte lançada para marcar o dia do extermínio que virou dia de vitória.',
    realidade:
      'O Novo Testamento não menciona Purim pelo nome e não declara cumprimento algum da festa em Jesus. João fala de “uma festa dos judeus” à qual Jesus sobe e cura um paralítico em Jerusalém (João 5:1, 8–9), sem identificar qual festa era; qualquer identificação com Purim é conjectura de comentaristas, não informação do evangelista.',
    limite:
      'Não há texto apostólico ligando Ester, a sorte lançada ou a reversão de Purim a Cristo. Temas como livramento e reversão podem inspirar leitura devocional, mas apresentá-los como cumprimento declarado seria inventar uma declaração que a Bíblia não faz.',
    conexoes: [
      {
        texto:
          'A festa sem nome de João 5:1 é identificada por alguns comentaristas como Purim, porque Jesus sobe a Jerusalém fora das peregrinações nomeadas. É hipótese sem apoio no texto, que não dá nome nem mês à festa.',
        natureza: 'hipotese-escatologica',
        nivel: 5,
        referencias: [
          r('est', 'Ester', 9, 26, 'Ester 9:26 — chamaram a estes dias Purim'),
          r('joa', 'João', 5, 1, 'João 5:1 — uma festa dos judeus'),
        ],
      },
      {
        texto:
          'A reversão de Purim — o dia marcado para destruição vira banquete e dádivas aos pobres (Ester 9:22) — é lida por intérpretes como figura de reversões maiores, como a cruz virando vitória. É interpretação teológica declarada, sem texto do Novo Testamento que faça a ligação.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('est', 'Ester', 9, 22, 'Ester 9:22 — de tristeza em alegria'),
          r('rom', 'Romanos', 5, 8, 'Romanos 5:8 — Cristo morreu por nós'),
        ],
      },
      {
        texto:
          'A sorte lançada que nomeia Purim (Ester 9:24, 26) e a sorte lançada sobre as vestes de Jesus (João 19:24, citando o Salmo 22:18) são apenas semelhança de palavra e gesto. Ligá-las como cumprimento seria forçar o texto, e a ligação fica registrada só para ser recusada como interpretação sem base.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('est', 'Ester', 9, 24, 'Ester 9:24 — lançou pur, isto é, sorte'),
          r('joa', 'João', 19, 24, 'João 19:24 — sobre a minha túnica lançaram sortes'),
        ],
      },
    ],
  },
  {
    id: 'jubileu',
    festa: 'Jubileu',
    sombra:
      'Depois de sete ciclos de sete anos, o quinquagésimo ano é santificado com som de trombeta no Dia da Expiação: proclama-se liberdade na terra, cada um volta à sua possessão e à sua família, as terras vendidas retornam e os escravos israelitas são libertados (Levítico 25:8–13). É o ano em que dívidas, terras e pessoas não ficam presas para sempre ao que perderam.',
    realidade:
      'Na sinagoga de Nazaré, Jesus lê Isaías 61 — boas novas aos pobres, liberdade aos cativos, vista aos cegos, liberdade aos oprimidos e o ano aceitável do Senhor — e declara: “Hoje se cumpriu esta Escritura aos vossos ouvidos” (Lucas 4:18–21). A linguagem de libertação e de ano aceitável ecoa o vocabulário do jubileu, e Isaías 61 já o relia como anúncio de restauração.',
    limite:
      'Lucas cita Isaías 61, não Levítico 25: a declaração de cumprimento recai sobre a profecia lida, e a ligação específica com o ano do jubileu passa por Isaías. Jesus também para a leitura antes de “o dia da vingança do nosso Deus”, detalhe que os intérpretes observam, mas que Lucas não comenta.',
    conexoes: [
      {
        texto:
          'Jesus declara cumprida, naquele dia, a Escritura de Isaías 61 sobre liberdade aos cativos e o ano aceitável do Senhor (Lucas 4:18–21). O cumprimento declarado é o da profecia; a ponte com o jubileu de Levítico 25 é feita pelo vocabulário comum de libertação.',
        natureza: 'alusao-literaria',
        nivel: 2,
        referencias: [
          r('isa', 'Isaías', 61, 1, 'Isaías 61:1 — liberdade aos cativos'),
          r('luc', 'Lucas', 4, 21, 'Lucas 4:21 — hoje se cumpriu esta Escritura'),
        ],
      },
      {
        texto:
          'A trombeta do jubileu proclamava liberdade e retorno de cada um à sua possessão (Levítico 25:10), e o anúncio de Jesus proclama liberdade aos oprimidos (Lucas 4:18). A correspondência de proclamação é tipológica, sem citação de Levítico por Lucas.',
        natureza: 'correspondencia-tipologica',
        nivel: 3,
        referencias: [
          r('lev', 'Levítico', 25, 10, 'Levítico 25:10 — proclamareis liberdade'),
          r('luc', 'Lucas', 4, 18, 'Lucas 4:18 — pôr em liberdade os oprimidos'),
        ],
      },
      {
        texto:
          'Ler o jubileu como figura do perdão de dívidas e da restauração final de todas as coisas é interpretação teológica ampla, apoiada no alcance cósmico de textos como Efésios 1:10. Nenhum texto apostólico nomeia o jubileu como cumprido em data ou evento específico.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 25, 13, 'Levítico 25:13 — cada um à sua possessão'),
          r('efe', 'Efésios', 1, 10, 'Efésios 1:10 — reunir todas as coisas em Cristo'),
        ],
      },
    ],
  },
  {
    id: 'sacrificios-diarios',
    festa: 'Sacrifícios diários',
    sombra:
      'Todos os dias, de manhã e ao entardecer, dois cordeiros de um ano são oferecidos como holocausto contínuo no altar, com oferta de cereais e libação, “oferta queimada contínua pelas vossas gerações” (Êxodo 29:38–42; Números 28:3–8). É o pulso diário do santuário: antes de qualquer festa anual, o culto de Israel respira duas vezes por dia.',
    realidade:
      'Hebreus contrapõe a repetição diária à oferta única: os sacerdotes oferecem muitas vezes os mesmos sacrifícios, que nunca podem tirar pecados, mas Cristo, havendo oferecido um único sacrifício pelos pecados, assentou-se para sempre à direita de Deus (Hebreus 10:11–12). O mesmo contraste aparece no sacerdócio: ele não precisa oferecer sacrifícios todos os dias, primeiro pelos próprios pecados e depois pelos do povo, porque fez isso uma só vez, oferecendo-se a si mesmo (Hebreus 7:27).',
    limite:
      'Hebreus não nomeia o holocausto contínuo de Êxodo 29 nem marca manhã e tarde da morte de Jesus como cumprimento do horário diário. A declaração é sobre repetição contra unicidade; ligar a hora da cruz à oferta da tarde é reconstrução interpretativa.',
    conexoes: [
      {
        texto:
          'Hebreus declara o contraste: sacrifícios repetidos que nunca tiram pecados, contra um único sacrifício de Cristo que aperfeiçoa para sempre os santificados (Hebreus 10:11–14). É afirmação direta do texto sobre o sistema sacrificial inteiro.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('num', 'Números', 28, 3, 'Números 28:3 — holocausto contínuo'),
          r('heb', 'Hebreus', 10, 12, 'Hebreus 10:12 — um único sacrifício'),
        ],
      },
      {
        texto:
          'O cordeiro da manhã e o da tarde marcavam o dia do santuário (Êxodo 29:39), e Jesus morre à tarde, com trevas do meio-dia à hora nona registradas pelos sinóticos (Lucas 23:44–46). A coincidência de horário com a oferta da tarde é correspondência observada por intérpretes, não declaração dos evangelistas.',
        natureza: 'correspondencia-tipologica',
        nivel: 3,
        referencias: [
          r('exo', 'Êxodo', 29, 39, 'Êxodo 29:39 — um cordeiro de manhã, outro à tarde'),
          r('luc', 'Lucas', 23, 44, 'Lucas 23:44 — trevas até a hora nona'),
        ],
      },
      {
        texto:
          'Hebreus apresenta Cristo como sumo sacerdote que não oferece sacrifícios diários por si e pelo povo, porque se ofereceu uma só vez (Hebreus 7:27). O ofício diário do sacerdócio antigo é o pano de fundo declarado do argumento.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 29, 42, 'Êxodo 29:42 — holocausto contínuo'),
          r('heb', 'Hebreus', 7, 27, 'Hebreus 7:27 — uma só vez, oferecendo-se'),
        ],
      },
    ],
  },
];

export const ARTIGOS_JESUS: ArtigoJesus[] = [
  {
    id: 'colossenses-2',
    titulo: 'Colossenses 2:16–17 — a sombra e o corpo',
    chamada:
      'A frase mais citada sobre festas e Cristo não lista cumprimento festa a festa: ela proíbe julgar e aponta para a realidade.',
    paragrafos: [
      'A carta aos Colossenses responde a um ensino que ameaçava a comunidade com “filosofia e vãs sutilezas”, tradições humanas, culto a anjos, visões e regras ascéticas de não tocar, não provar e não manusear (Colossenses 2:8, 18, 21). Que havia influência judaica no problema é claro pelo vocabulário de comida, bebida, festas, luas novas e sábados; quem exatamente ensinava isso em Colossos — judaizantes vindos de fora, sincretismo local ou mistura dos dois — segue debatido entre os estudiosos, e a carta não nomeia os adversários.',
      'É nesse contexto que Paulo escreve: “Ninguém, pois, vos julgue pelo comer, ou pelo beber, ou por causa dos dias de festa, ou da lua nova, ou dos sábados, que são sombras das coisas futuras, mas o corpo é de Cristo” (Colossenses 2:16–17). A lista ecoa resumos do calendário de Israel encontrados no Antigo Testamento, mas não enumera as festas de Levítico 23 uma a uma, nem atribui a cada uma um evento correspondente na vida de Jesus.',
      'O que o texto afirma é preciso e forte: a realidade para a qual essas observâncias apontavam como sombra já chegou, e ela é uma pessoa, Cristo, em quem habita corporalmente toda a plenitude da divindade e em quem os colossenses já estão completos (Colossenses 2:9–10). Por isso ninguém tem autoridade para condená-los em matéria de calendário e comida: a sentença prática da passagem é liberdade diante de juízes religiosos, não um novo calendário cristão detalhado.',
      'O que o texto não afirma também precisa ser dito. Ele não declara que cada festa se cumpriu num dia específico e em sequência cronológica, não resolve sozinho se a observância voluntária das festas é proibida, permitida ou indiferente, e não distingue, com todas as letras, sábado semanal de sábados festivos — distinção que leitores de tradições diferentes fazem de modos opostos a partir da mesma frase. Usar Colossenses 2 como sentença final sobre observância, para qualquer lado, é pedir ao texto mais do que ele diz.',
      'Para esta revista, Colossenses 2 autoriza a linguagem de sombra e realidade em termos gerais e coloca Cristo no centro dela. Não autoriza, porém, preencher cada linha da tabela com “cumprimento explícito”: onde outros textos declaram a ligação, como na Páscoa e nas primícias, o selo é de declaração; onde nenhum texto declara, como em Trombetas, Dedicação e Purim, a honestidade manda dizer que a ligação é interpretação ou hipótese, mesmo crendo que a sombra apontava para Cristo.',
    ],
    conexoes: [
      {
        texto:
          'Paulo chama festas, luas novas e sábados de sombra das coisas futuras e afirma que o corpo é de Cristo (Colossenses 2:16–17): a linguagem sombra × realidade é do próprio texto apostólico.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 23, 4, 'Levítico 23:4 — as festas do Senhor'),
          r('col', 'Colossenses', 2, 17, 'Colossenses 2:17 — o corpo é de Cristo'),
        ],
      },
      {
        texto:
          'A proibição de julgar por comida, bebida e dias (Colossenses 2:16) responde a regras de pureza e calendário com raiz na lei (Levítico 11; 23). Que os mestres de Colossos fossem judaizantes no sentido de Gálatas é reconstrução debatida, não dado da carta.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 11, 2, 'Levítico 11:2 — animais que comereis'),
          r('col', 'Colossenses', 2, 16, 'Colossenses 2:16 — ninguém vos julgue'),
        ],
      },
      {
        texto:
          'A plenitude que habita em Cristo (Colossenses 2:9) é a razão de os colossenses estarem completos nele (2:10), sem acréscimos de calendário ou ascetismo. A suficiência de Cristo é o argumento; o destino de cada festa, isoladamente, não é o assunto da passagem.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('col', 'Colossenses', 2, 9, 'Colossenses 2:9 — toda a plenitude da divindade'),
          r('col', 'Colossenses', 2, 10, 'Colossenses 2:10 — completos nele'),
        ],
      },
    ],
  },
  {
    id: 'hebreus-8-10',
    titulo: 'Hebreus 8–10 — sombra, cópia e uma vez por todas',
    chamada:
      'Hebreus compara santuário, aliança e sangue com rigor de exegeta — e nunca transforma isso em calendário de festas cumpridas em sequência.',
    paragrafos: [
      'Hebreus é um sermão escrito a cristãos tentados a recuar, cujo autor a carta não nomeia e cuja data segue debatida: o culto do templo é descrito no presente, como em funcionamento (Hebreus 9:6–9), e a destruição de Jerusalém em 70 d.C. nunca é mencionada, o que leva muitos a datá-la antes dela, sem certeza fechada. O argumento central é a superioridade de Cristo sobre anjos, Moisés, sacerdócio levítico e a primeira aliança, sempre provada com citações longas do Antigo Testamento.',
      'A palavra “sombra” aparece com peso próprio: os sacerdotes servem “à sombra e figura das coisas celestiais”, segundo o modelo mostrado a Moisés no monte (Hebreus 8:5), e a lei, tendo “a sombra dos bens futuros, e não a imagem exata das coisas”, nunca pode aperfeiçoar os que se achegam com os mesmos sacrifícios repetidos ano após ano (Hebreus 10:1). Sombra, aqui, não é desprezo: é forma real, dada por Deus, que aponta para uma realidade maior que ela mesma não contém.',
      'O centro do argumento é o Dia da Expiação lido em Cristo: o sumo sacerdote entrava uma vez por ano no Santo dos Santos com sangue alheio, mas Cristo entrou uma vez no santuário celestial com o próprio sangue e obteve redenção eterna (Hebreus 9:11–12, 25–26). O véu vira caminho novo e vivo aberto pelo sangue de Jesus, com liberdade para entrar e se aproximar com coração sincero (Hebreus 10:19–22), e a repetição anual é substituída pelo “uma vez por todas” que aperfeiçoa para sempre os santificados (Hebreus 10:10, 14).',
      'Convém declarar o que Hebreus não faz. Ele não percorre Levítico 23 festa a festa, não nomeia Páscoa, Pentecostes ou Tabernáculos como cumpridos em datas da vida de Jesus e não monta uma sequência cronológica de sombras e realidades. Seu campo é aliança, sacerdócio, santuário e sacrifício — a nova aliança prometida em Jeremias 31 e citada por extenso (Hebreus 8:8–12) — e é dentro desse campo que a declaração de cumprimento é explícita e detalhada.',
      'Também não é um texto de desprezo pelo Antigo Testamento: Hebreus cita a lei, os salmos e os profetas como palavra viva de Deus e constrói cada passo sobre eles, inclusive ao dizer que o sangue de Cristo purifica a consciência de obras mortas para servir ao Deus vivo (Hebreus 9:14). A conclusão prática não é especular sobre datas, mas aproximar-se com confiança, reter a confissão e não abandonar a congregação (Hebreus 10:19–25) — exortação pastoral, não tabela de calendário.',
    ],
    conexoes: [
      {
        texto:
          'Os sacerdotes servem à sombra e figura das coisas celestiais, conforme o modelo mostrado a Moisés (Hebreus 8:5, citando o espírito de Êxodo 25:40). A relação cópia × realidade celestial é afirmada pelo autor.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('exo', 'Êxodo', 25, 40, 'Êxodo 25:40 — conforme o modelo do monte'),
          r('heb', 'Hebreus', 8, 5, 'Hebreus 8:5 — sombra e figura das coisas celestiais'),
        ],
      },
      {
        texto:
          'A lei tem a sombra dos bens futuros e os sacrifícios repetidos não aperfeiçoam (Hebreus 10:1–4), em contraste com a oferta única do corpo de Cristo (Hebreus 10:10). O contraste repetição × unicidade é declaração direta do texto.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('lev', 'Levítico', 16, 34, 'Levítico 16:34 — expiação uma vez por ano'),
          r('heb', 'Hebreus', 10, 1, 'Hebreus 10:1 — sombra dos bens futuros'),
        ],
      },
      {
        texto:
          'A nova aliança de Jeremias 31 é citada por extenso como fundamento da aliança superior mediada por Cristo (Hebreus 8:8–12). Que isso encerre qualquer papel futuro de Israel e de suas festas é conclusão de sistemas teológicos divergentes, não frase de Hebreus.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('jer', 'Jeremias', 31, 31, 'Jeremias 31:31 — nova aliança'),
          r('heb', 'Hebreus', 8, 8, 'Hebreus 8:8 — farei uma nova aliança'),
        ],
      },
    ],
  },
  {
    id: 'galatas-4-efesios-1',
    titulo: 'Gálatas 4 e Efésios 1 — a plenitude do tempo e dos tempos',
    chamada:
      'Duas expressões parecidas, dois argumentos diferentes: a chegada do Filho no tempo marcado e a reunião de todas as coisas nele.',
    paragrafos: [
      'Gálatas responde a uma crise concreta: mestres exigiam circuncisão e observância da lei como condição de plena pertença ao povo de Deus, e Paulo reage com a carta mais dura que escreveu. É nesse argumento que surge a frase: “Vindo, porém, a plenitude do tempo, Deus enviou seu Filho, nascido de mulher, nascido sob a lei, para remir os que estavam debaixo da lei, a fim de recebermos a adoção de filhos” (Gálatas 4:4–5). Plenitude, aqui, é o tempo maduro escolhido por Deus para enviar o Filho, não um código de datas festivas.',
      'Poucos versículos depois, Paulo repreende os gálatas: “Guardais dias, e meses, e tempos, e anos. Receio de vós, que não haja eu trabalhado em vão para convosco” (Gálatas 4:10–11). A identificação exata dessa lista é debatida: pode descrever o calendário judaico que os mestres impunham, pode ecoar o calendário pagão do passado dos gálatas — que antes serviam a deuses que não são deuses (Gálatas 4:8–9) — ou uma mistura dos dois. Presumir que são apenas as festas de Levítico 23 vai além do que o texto permite afirmar.',
      'Efésios usa expressão vizinha com alcance maior: Deus nos revelou o mistério da sua vontade, “de tornar a congregar em Cristo todas as coisas, na dispensação da plenitude dos tempos, tanto as que estão nos céus como as que estão na terra” (Efésios 1:9–10). Não é a data da encarnação, mas a convergência final de tudo em Cristo; o mesmo capítulo fala da redenção pelo sangue e do perdão dos pecados (Efésios 1:7) e do Espírito como selo e penhor da herança (Efésios 1:13–14).',
      'Postos lado a lado, os dois textos dizem coisas complementares sem se confundir. Gálatas 4 marca a chegada: no tempo cheio, o Filho nasce sob a lei para libertar da escravidão e dar adoção, de modo que voltar a um calendário como condição de aceitação é voltar à escravidão (Gálatas 4:7, 9). Efésios 1 marca o destino: na plenitude dos tempos, tudo será reunido sob Cristo como cabeça. Nenhum dos dois lista festas cumpridas em sequência, nem autoriza montar um cronograma de sombras a partir da palavra “plenitude”.',
      'As divergências honestas ficam declaradas. A autoria de Efésios é tradicionalmente paulina e debatida por parte dos estudiosos, sem que isso mude o conteúdo do argumento aqui resumido. E a relação entre liberdade do calendário, em Gálatas, e a prática de comunidades que celebram as festas por memória e ensino, sem as impor como condição de salvação, não é resolvida por esses textos: eles condenam a escravidão e a imposição, e anunciam Cristo como centro dos tempos — o resto é decisão de consciência informada, não citação bíblica direta.',
    ],
    conexoes: [
      {
        texto:
          'Na plenitude do tempo, Deus enviou o Filho, nascido sob a lei, para remir os que estavam debaixo dela e dar adoção (Gálatas 4:4–5). A chegada de Cristo no tempo marcado por Deus é declaração direta de Paulo.',
        natureza: 'cumprimento-explicito',
        nivel: 1,
        referencias: [
          r('gen', 'Gênesis', 3, 15, 'Gênesis 3:15 — a semente da mulher'),
          r('gal', 'Gálatas', 4, 4, 'Gálatas 4:4 — a plenitude do tempo'),
        ],
      },
      {
        texto:
          '“Dias, meses, tempos e anos” (Gálatas 4:10) é repreensão a um calendário vivido como escravidão. Identificar a lista somente com as festas de Levítico 23 é interpretação debatida, porque os gálatas também tinham passado pagão (Gálatas 4:8).',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('lev', 'Levítico', 23, 2, 'Levítico 23:2 — as festas fixas do Senhor'),
          r('gal', 'Gálatas', 4, 10, 'Gálatas 4:10 — dias, meses, tempos e anos'),
        ],
      },
      {
        texto:
          'Na plenitude dos tempos, Deus reunirá em Cristo todas as coisas, nos céus e na terra (Efésios 1:10), com redenção pelo sangue já dada (Efésios 1:7). O alcance é cósmico e final; ligar a expressão a um calendário de festas cumpridas é leitura posterior.',
        natureza: 'interpretacao-teologica',
        nivel: 4,
        referencias: [
          r('efe', 'Efésios', 1, 7, 'Efésios 1:7 — redenção pelo seu sangue'),
          r('efe', 'Efésios', 1, 10, 'Efésios 1:10 — plenitude dos tempos'),
        ],
      },
    ],
  },
];
