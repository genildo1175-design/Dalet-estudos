import { useEffect, useState } from 'react';
import IMG_TROMBETAS from '../../assets/images/tempos-de-deus/festas-trombetas.webp';
import IMG_EXPIACAO from '../../assets/images/tempos-de-deus/festas-expiacao.webp';
import IMG_TABERNACULOS from '../../assets/images/tempos-de-deus/festas-tabernaculos.webp';
import IMG_DESCANSO from '../../assets/images/tempos-de-deus/festas-descanso-jubileu.webp';
import { usePersistedState } from '../core/usePersistedState';
import { SeloEvidencia, type NivelEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação IV, festas de
 * outono e ciclos de descanso em artigo completo (19 dez
 * 2026): Trombetas, Expiação com o diagrama animado do
 * ritual de Levítico 16 passo a passo, Tabernáculos,
 * sábados/shemitá/jubileu e a seção declarada fora de
 * Levítico 23 (Dedicação/Hanucá e Purim). Cada festa nas
 * quatro dimensões; o Santuário e o Simbolismo são ligados
 * em nota, não copiados. Cada conexão recebe o selo de
 * evidência; tradição posterior nunca é apresentada como
 * texto de Levítico.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

const r = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): Referencia => ({ bookId, bookName, chapter, verse, rotulo });

function Ref({
  hostBridge,
  referencia,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  referencia: Referencia;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        hostBridge.openVerseInReader({
          bookId: referencia.bookId,
          bookName: referencia.bookName,
          chapter: referencia.chapter,
          verse: referencia.verse,
          feastName: contexto,
        })
      }
      className="min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

interface Dimensao {
  titulo: string;
  paragrafos: string[];
}

interface Conexao {
  texto: string;
  nivel: NivelEvidencia;
  referencias: Referencia[];
}

interface Festa {
  id: string;
  numero: string;
  titulo: string;
  hebraico: string;
  transliteracao: string;
  significado: string;
  imagem?: { src: string; alt: string; legenda: string };
  dados: [string, string][];
  dimensoes: Dimensao[];
  conexoes: Conexao[];
  ligacao?: string;
}

const FESTAS: Festa[] = [
  {
    id: 'tempos-festas-trombetas',
    numero: '06',
    titulo: 'Yom Teruah — a Festa das Trombetas',
    hebraico: 'יוֹם תְּרוּעָה',
    transliteracao: 'yom teruá (pronúncia: iôm te-ru-á)',
    significado:
      '“Dia do toque / do alarido”: teruah é o som forte e vibrante do chifre, o mesmo grito de guerra e de aclamação do rei. Levítico 23:24 chama o dia de “memorial de toque de trombetas”.',
    imagem: {
      src: IMG_TROMBETAS,
      alt: 'Sacerdotes antigos tocando shofares ao amanhecer diante do templo, com Lua crescente no céu e assembleia de costas',
      legenda:
        'O toque do shofar no primeiro dia do sétimo mês — ilustração a partir de Levítico 23:23–25.',
    },
    dados: [
      ['Data e mês', '1º dia do sétimo mês, Etanim/Tisri (setembro–outubro), na Lua nova que abre o mês das grandes solenidades do outono'],
      ['Duração', 'Um dia de santa convocação e descanso de trabalho servil'],
      ['Texto de instituição', 'Levítico 23:23–25; Números 29:1–6'],
      ['Elementos materiais', 'O toque — teruah — provavelmente do shofar, chifre de carneiro; o texto não nomeia o instrumento nesta festa, e isso fica declarado'],
      ['Alimentos', 'Nenhum alimento próprio é prescrito: é dia de convocação e de ofertas, não de refeição memorial'],
      ['Sacrifícios (Nm 29)', 'Além do holocausto diário e da oferta da Lua nova: um novilho, um carneiro e sete cordeiros em holocausto, com cereais e libações, e um bode como oferta pelo pecado (Números 29:2–5)'],
      ['Função sacerdotal', 'Os sacerdotes apresentam as ofertas adicionais e, na prática do santuário, o toque convoca o povo; Números 10 regula trombetas de prata para convocação e marcha, instrumento distinto do shofar'],
      ['Contexto agrícola', 'Fim da colheita de verão e da vindima; o sétimo mês concentra Trombetas, Expiação e Tabernáculos em três semanas'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'É a mais curta das instituições de Levítico 23: “No sétimo mês, no primeiro dia do mês, tereis descanso, memorial de toque de trombetas, santa convocação. Nenhum trabalho servil fareis, e oferecereis oferta queimada ao Senhor”. Números 29:1 repete e detalha as ofertas. O texto não explica o motivo do toque nem liga o dia a um acontecimento do Êxodo, como faz com Páscoa e Tabernáculos: o dia é memorial do som, convocação solene que abre o mês mais carregado do calendário.',
          'A palavra teruah aparece em contextos de guerra, de aclamação do rei e de culto: o povo grita diante de Jericó, o shofar soa na subida da arca, os salmos chamam a aclamar a Deus com voz de júbilo. O toque, na Bíblia, convoca, alarma e aclama — e é essa carga que o primeiro dia do sétimo mês recebe. Que o instrumento fosse o shofar é a leitura tradicional e a prática posterior; Levítico, aqui, só manda o toque, e esta revista não completa o texto em silêncio.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'O sétimo mês é o mês dos setes: sétimo mês do ano sagrado, com o Dia da Expiação no dia 10 e Tabernáculos do dia 15 ao 22. O toque do dia 1 funciona como abertura e aviso: o povo é convocado, o descanso é imposto e o calendário inteiro entra em solenidade. Na Lua nova, quando o primeiro crescente era avistado e o mês declarado, o som anunciava também o começo do mês — a festa cai exatamente sobre a lua nova do sétimo mês, e as ofertas dos dois dias se somam, como Números 29 deixa claro.',
          'O som tem ainda o sentido de memória diante de Deus: as trombetas de Números 10 servem para que Israel seja “lembrado perante o Senhor” nas festas e nas batalhas. Memorial de toque, em Levítico 23:24, pode ser lido nos dois sentidos — o povo se lembra, e o povo é lembrado. A solenidade não celebra colheita nem libertação passada: ela convoca e desperta, dez dias antes do juízo e da expiação do dia 10.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'No judaísmo posterior, o dia se torna Rosh Hashaná, “cabeça do ano”: o ano civil e agrícola passa a ser contado a partir do sétimo mês, e a festa ganha os temas de criação do mundo, reinado de Deus, memória e juízo, com os dez dias até Yom Kippur vividos como dias de arrependimento. É preciso declarar: o nome Rosh Hashaná para este dia e o caráter de ano-novo são desenvolvimento posterior — Levítico 23 não chama o dia de ano novo, e Êxodo 12:2 faz do mês da Páscoa o primeiro do ano. As duas contagens, sagrada e civil, convivem no calendário judaico até hoje.',
          'O toque do shofar se desenvolve em séries codificadas — tekiah, shevarim, teruah — com dezenas de toques ao longo do dia, e a liturgia acrescenta leituras como a amarração de Isaque, ligando o chifre ao carneiro de Gênesis 22. Quando a festa cai em sábado, na prática rabínica o shofar não é tocado na sinagoga. Tudo isso é tradição viva e respeitável, mas é tradição: o que Levítico institui é descanso, convocação, toque e oferta.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'O Novo Testamento fala de trombetas em momentos decisivos sem citar a Festa das Trombetas: Mateus 24:31, o Filho do Homem envia os anjos “com grande clangor de trombeta” para ajuntar os escolhidos; 1 Coríntios 15:52, “ao soar a última trombeta”, os mortos ressuscitam incorruptíveis; 1 Tessalonicenses 4:16, o Senhor desce “com a trombeta de Deus”. Joel 2:1 já tocava a trombeta em Sião como alarme do dia do Senhor, e Apocalipse 8–11 desenrola sete trombetas de juízo. A linguagem é a mesma família de imagens — convocação, alarme, aclamação do Rei — que a festa carrega.',
          'O que não se deve afirmar é que cada trombeta profética “é” a festa se cumprindo, ou que o calendário escatológico segue a ordem das festas do outono como relógio. Nenhum texto do Novo Testamento diz “isto aconteceu na Festa das Trombetas” nem liga a última trombeta a 1º de Tisri. A correspondência entre o toque que convoca Israel e o toque que ajunta os eleitos é tipológica e fundamentada no vocabulário; transformá-la em data marcada para a volta de Cristo é hipótese, e aqui recebe o selo de hipótese.',
        ],
      },
    ],
    conexoes: [
      {
        texto: 'Joel 2:1 toca a trombeta em Sião como alarme do dia do Senhor: o mesmo vocabulário de convocação e alarme da festa, citado e retomado na literatura profética.',
        nivel: 2,
        referencias: [
          r('joe', 'Joel', 2, 1, 'Joel 2:1 — tocai a trombeta em Sião'),
          r('lev', 'Levítico', 23, 24, 'Levítico 23:24 — memorial de toque'),
        ],
      },
      {
        texto: 'Mateus 24:31, 1 Coríntios 15:52 e 1 Tessalonicenses 4:16 ligam trombeta a ajuntamento dos eleitos e ressurreição: correspondência tipológica com o toque que convoca, sem citação da festa.',
        nivel: 3,
        referencias: [
          r('mat', 'Mateus', 24, 31, 'Mateus 24:31 — grande clangor de trombeta'),
          r('1co', '1 Coríntios', 15, 52, '1 Coríntios 15:52 — a última trombeta'),
          r('1te', '1 Tessalonicenses', 4, 16, '1 Tessalonicenses 4:16 — trombeta de Deus'),
        ],
      },
      {
        texto: 'As sete trombetas de Apocalipse 8–11 como cumprimento cronológico da Festa das Trombetas é hipótese investigativa: o texto não faz essa ligação.',
        nivel: 5,
        referencias: [
          r('apo', 'Apocalipse', 8, 6, 'Apocalipse 8:6 — as sete trombetas'),
          r('num', 'Números', 29, 1, 'Números 29:1–6 — ofertas do dia'),
        ],
      },
    ],
    ligacao:
      'Trombetas e som como símbolos, do Sinai a Apocalipse, têm rede própria na Publicação V, sem repetir aqui.',
  },
  {
    id: 'tempos-festas-expiacao',
    numero: '07',
    titulo: 'Yom Kippur — o Dia da Expiação',
    hebraico: 'יוֹם הַכִּפֻּרִים',
    transliteracao: 'yom ha-kippurim (pronúncia: iôm ha-ki-pu-rím)',
    significado:
      '“Dia das expiações”: da raiz k-p-r, cobrir, expiar, resgatar — o dia em que o santuário, o sacerdote e o povo são purificados de todas as suas impurezas e transgressões.',
    imagem: {
      src: IMG_EXPIACAO,
      alt: 'Sumo sacerdote de costas impondo as mãos sobre um bode vivo, outro bode ao lado, altar em chamas e incenso no pátio',
      legenda:
        'As mãos sobre o bode vivo — ilustração a partir de Levítico 16:20–22, com os dois bodes vivos.',
    },
    dados: [
      ['Data e mês', '10º dia do sétimo mês, Etanim/Tisri, do entardecer do dia 9 ao entardecer do dia 10 (Levítico 23:32)'],
      ['Duração', 'Um dia inteiro de descanso absoluto — “sábado de descanso solene”, o único dia do ano chamado assim além do sábado semanal'],
      ['Texto de instituição', 'Levítico 16 (o ritual); Levítico 23:26–32 (a solenidade); Números 29:7–11 (as ofertas); Levítico 25:9 (o shofar do jubileu neste dia)'],
      ['Elementos materiais', 'Vestes de linho branco do sumo sacerdote, incenso e brasas do altar, sangue do novilho e do bode, dois bodes e as sortes, o propiciatório sobre a arca'],
      ['Alimentos', 'Nenhum: “afligireis as vossas almas” — o jejum é a leitura tradicional e a prática histórica do dia; quem não se aflige e quem trabalha é cortado do povo (Levítico 23:29–30)'],
      ['Sacrifícios (Nm 29)', 'Além do rito de Levítico 16 e do holocausto diário: um novilho, um carneiro e sete cordeiros em holocausto, com cereais e libações, e um bode pelo pecado (Números 29:8–11)'],
      ['Função sacerdotal', 'Só o sumo sacerdote, e só neste dia, entra atrás do véu, no Santo dos Santos — e não sem sangue, primeiro pelo seu próprio pecado e o da sua casa'],
      ['Contexto agrícola', 'Dez dias depois das Trombetas e cinco antes de Tabernáculos: o coração solene do sétimo mês, já encerrada a colheita'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'Levítico 16 é o capítulo mais solene do Pentateuco. Depois da morte dos filhos de Arão, Deus regula a entrada no lugar santíssimo: Arão não entrará a qualquer tempo, para não morrer. Uma vez por ano, com banho tomado e vestes de linho branco — não as vestes de glória —, o sumo sacerdote oferece um novilho pelo seu próprio pecado e pelo da sua casa, toma dois bodes da congregação e lança sortes: um bode para o Senhor, imolado como oferta pelo pecado do povo; outro para Azazel, apresentado vivo, sobre cuja cabeça ele confessa todas as iniquidades de Israel e o envia, pela mão de um homem designado, ao deserto.',
          'O sangue do novilho e o sangue do bode são levados para dentro do véu, com incenso cuja nuvem cobre o propiciatório, e aspergidos sobre ele e diante dele sete vezes. O alvo declarado é amplo: fazer expiação pelo lugar santo, pela tenda da congregação e pelo altar, “por causa das impurezas dos filhos de Israel e das suas transgressões em todos os seus pecados”. O santuário, contaminado durante o ano pela impureza de um povo que mora ao redor dele, é purificado; o povo, confessado sobre o bode vivo, vê os pecados levados para uma terra desabitada. O diagrama animado logo abaixo segue o rito passo a passo, na ordem do texto.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'O Dia da Expiação é o dia em que a distância entre Deus santo e povo pecador é tratada no ponto mais profundo. Ninguém trabalha, ninguém come: o país inteiro para, e um homem só age, escondido atrás do véu, enquanto a congregação espera fora. O sumo sacerdote precisa primeiro de expiação para si — o mediador também é pecador — e entra com sangue alheio, não com mérito próprio. A nuvem do incenso o protege da glória sobre o propiciatório: até o acesso mais alto é acesso velado.',
          'Os dois bodes dizem, juntos, o que nenhum diria sozinho: o pecado é punido com morte diante de Deus e removido para longe do arraial. Expiação e remoção, sangue e deserto. O significado de “Azazel” é debatido desde a antiguidade — nome de um ser do deserto, lugar áspero, ou “bode que se vai” — e esta revista declara o debate sem fechar a questão por decreto. O que o texto afirma sem ambiguidade é o resultado: “naquele dia se fará expiação por vós, para vos purificar; de todos os vossos pecados sereis purificados perante o Senhor”.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'No Segundo Templo, o dia é o ápice do ano litúrgico, com preparações de uma semana para o sumo sacerdote e expectativa tensa do povo pela sua saída vivo de trás do véu. Com a destruição do templo em 70 d.C., sem santuário, sem sumo sacerdote e sem bodes, o dia se concentra no jejum de vinte e cinco horas, na confissão coletiva e na oração — o Kol Nidrei na véspera, as confissões repetidas e o toque final do shofar ao entardecer. A expiação, na leitura rabínica, passa a ser buscada por arrependimento, oração e caridade.',
          'Daniel 8–9 mostra como o vocabulário do santuário e da expiação alimenta a esperança profética: a purificação do santuário profanado em Daniel 8:14 e, em Daniel 9:24, o decreto de “expiar a iniquidade e trazer justiça eterna” dentro das setenta semanas. Como cada escola lê esses textos é assunto da Publicação XI; aqui fica registrado que a linguagem de Levítico 16 continua viva na profecia, sem que Daniel descreva uma nova celebração da festa.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'Hebreus 7–10 é a leitura mais profunda do Dia da Expiação no Novo Testamento, e ela é explícita: o sumo sacerdote entrava uma vez por ano, não sem sangue, pelo seu próprio pecado e pelos do povo; Cristo, sumo sacerdote de uma ordem superior, entrou uma vez por todas no lugar santo, não com sangue de bodes e novilhos, mas com o seu próprio sangue, obtendo eterna redenção. O véu, o propiciatório, o sangue aspergido, a repetição anual que nunca aperfeiçoava — cada peça de Levítico 16 é retomada e contrastada pelo autor de Hebreus, que chama o rito de sombra e figura do verdadeiro.',
          'A correspondência é, portanto, declarada pelo próprio texto, e não invenção de pregador: Hebreus afirma que Cristo é ao mesmo tempo o sacerdote que entra e a oferta cujo sangue é levado. O bode emissário, que carrega os pecados para o deserto, ecoa na imagem do Cordeiro que tira o pecado do mundo, mas Hebreus concentra a comparação no sangue e na entrada atrás do véu — e esta revista segue o texto onde ele vai, sem montar um calendário em que cada festa do outono precise de um cumprimento datado e futuro para ser verdadeira.',
        ],
      },
    ],
    conexoes: [
      {
        texto: 'Hebreus 9:7, 12, 24–26 contrasta expressamente a entrada anual do sumo sacerdote com sangue alheio e a entrada única de Cristo com o seu próprio sangue: declaração do próprio texto.',
        nivel: 1,
        referencias: [
          r('heb', 'Hebreus', 9, 12, 'Hebreus 9:12 — uma vez por todas'),
          r('lev', 'Levítico', 16, 15, 'Levítico 16:15–16 — sangue dentro do véu'),
        ],
      },
      {
        texto: 'Hebreus 10:19–22 convida a entrar no Santo dos Santos pelo sangue de Jesus, “pelo novo e vivo caminho que ele nos consagrou, pelo véu”: citação da imagem do véu aplicada pelo autor.',
        nivel: 2,
        referencias: [
          r('heb', 'Hebreus', 10, 19, 'Hebreus 10:19–22 — pelo véu'),
          r('lev', 'Levítico', 16, 2, 'Levítico 16:2 — não a qualquer tempo'),
        ],
      },
      {
        texto: 'Daniel 9:24, “expiar a iniquidade e trazer justiça eterna”, retoma o vocabulário de Levítico 16 em chave profética; as leituras das setenta semanas divergem e ficam para a Publicação XI.',
        nivel: 3,
        referencias: [
          r('dan', 'Daniel', 9, 24, 'Daniel 9:24 — expiar a iniquidade'),
          r('dan', 'Daniel', 8, 14, 'Daniel 8:14 — santuário purificado'),
        ],
      },
    ],
    ligacao:
      'O santuário, o véu, o propiciatório e o serviço do sumo sacerdote estão no DALET | SANTUÁRIO, sem repetir aqui; sangue, véu e bode emissário como símbolos têm rede na Publicação V.',
  },
  {
    id: 'tempos-festas-tabernaculos',
    numero: '08',
    titulo: 'Sukkot — a Festa dos Tabernáculos',
    hebraico: 'חַג הַסֻּכּוֹת',
    transliteracao: 'chag ha-sukkot (pronúncia: rag ha-su-kót)',
    significado:
      '“Festa das cabanas”: sukká é a cabana de ramos onde Israel morava sete dias, lembrando as tendas do deserto e celebrando a colheita recolhida.',
    imagem: {
      src: IMG_TABERNACULOS,
      alt: 'Famílias antigas celebrando em cabanas de ramos com palmeiras, cidras, uvas e romãs ao entardecer, Jerusalém ao longe',
      legenda:
        'A alegria das cabanas na colheita — ilustração a partir de Levítico 23:39–43 e Neemias 8.',
    },
    dados: [
      ['Data e mês', '15 a 21 do sétimo mês, Etanim/Tisri, a partir da Lua cheia, cinco dias depois da Expiação; oitavo dia de santa convocação em seguida (Levítico 23:36)'],
      ['Duração', 'Sete dias morando em cabanas, mais o oitavo dia, Shemini Atzeret, de assembleia solene'],
      ['Texto de instituição', 'Levítico 23:33–43; Números 29:12–38; Deuteronômio 16:13–15; Neemias 8:13–18'],
      ['Elementos materiais', 'Cabanas de ramos; fruto de árvore formosa, ramos de palmeira, ramos de árvores frondosas e salgueiros do ribeiro, tomados no primeiro dia (Levítico 23:40)'],
      ['Alimentos', 'A mesa da colheita recolhida: grãos, vinho novo, azeite e frutas do outono — uvas, figos, romãs; nenhuma comida ritual única é prescrita'],
      ['Sacrifícios (Nm 29)', 'A maior série do ano: novilhos em número decrescente, de 13 no primeiro dia a 7 no sétimo (70 ao todo), com carneiros, cordeiros e um bode pelo pecado a cada dia, além do holocausto diário; no oitavo dia, um novilho, um carneiro e sete cordeiros (Números 29:12–38)'],
      ['Função sacerdotal', 'Os sacerdotes apresentam a série diária de ofertas pelo povo e pelos povos — os 70 novilhos foram lidos na tradição como oferta pelas nações, leitura declarada como tradição, não como texto de Números'],
      ['Contexto agrícola', 'Festa da Colheita (Chag ha-Asif): eira e lagar cheios, vindima e azeitonas recolhidas, antes das chuvas do inverno'],
    ],
    dimensoes: [
      {
        titulo: 'Instituição no Antigo Testamento',
        paragrafos: [
          'Tabernáculos junta, numa festa só, memória e colheita. Levítico 23 manda habitar em cabanas por sete dias, “para que as vossas gerações saibam que eu fiz habitar os filhos de Israel em cabanas, quando os tirei da terra do Egito”. No primeiro dia tomam-se o fruto da árvore formosa, ramos de palmeira, ramos frondosos e salgueiros, e o povo se alegra perante o Senhor. Êxodo 23:16 e Deuteronômio 16 a chamam de Festa da Colheita, celebrada quando se recolhe do campo o fruto do trabalho, com alegria partilhada com filhos, servos, levita, estrangeiro, órfão e viúva.',
          'É a festa da alegria por excelência: Deuteronômio repete “te alegrarás” e “estarás alegre” como ordem, não como sugestão. Depois do exílio, Neemias 8 registra a redescoberta da festa na leitura da Lei: o povo faz cabanas nos telhados, nos pátios e nas praças, com ramos de oliveira, murta e palmeira, e o texto diz que desde os dias de Josué não se fazia assim — com “mui grande alegria”. A cabana frágil, no auge da abundância, lembra que a provisão não vem da solidez da casa.',
        ],
      },
      {
        titulo: 'Significado histórico e ritual para Israel',
        paragrafos: [
          'Morar uma semana numa cabana de ramos, com o céu aparecendo pelo teto, é teologia com o corpo: o povo que acabou de encher celeiros volta a ser peregrino, dependente como no deserto. A festa fecha o ciclo agrícola e o ciclo das peregrinações do ano — quem subiu na Páscoa e em Shavuot sobe agora pela terceira vez, com a colheita inteira recolhida e as chuvas de inverno à porta. A alegria mandada é também gratidão antecipada pela chuva que ainda vai cair.',
          'As ofertas de Números 29 são as maiores do calendário: setenta novilhos ao longo dos sete dias, em contagem decrescente. A tradição judaica leu esse número como oferta pelas setenta nações de Gênesis 10 — leitura bela e antiga, declarada aqui como tradição, porque Números não explica o número. Zacarias 14, por sua vez, imagina as nações subindo ano a ano a Jerusalém para celebrar Tabernáculos, ligando a festa à chuva e ao reinado do Senhor sobre toda a terra.',
        ],
      },
      {
        titulo: 'Desenvolvimento na história judaica',
        paragrafos: [
          'No Segundo Templo, Sukkot é a festa mais popular e espetacular do ano. A tradição descrita na Mishná acrescenta dois ritos que Levítico não prescreve: a libação de água, tirada do tanque de Siloé e derramada sobre o altar com orações por chuva, e a iluminação festiva do pátio das mulheres com grandes candelabros de ouro, cuja luz, diz a tradição, iluminava os pátios de Jerusalém. É preciso declarar: libação de água e iluminação são tradição do Segundo Templo, não texto de Levítico 23 — mas são o pano de fundo indispensável para ler João 7–8.',
          'Depois da destruição do templo, a cabana continua no quintal e na varanda, com o lulav e o etrog nas mãos, refeições festivas e o oitavo dia celebrado com a alegria da Torá. A festa guarda até hoje o duplo sentido original: memória do deserto e gratidão pela colheita, fragilidade e alegria na mesma semana.',
        ],
      },
      {
        titulo: 'Relação com Cristo e o Novo Testamento',
        paragrafos: [
          'João 7–8 se passa durante Tabernáculos, e o evangelista faz questão de dizer isso. No último dia, o grande dia da festa, Jesus se levanta e clama: “Se alguém tem sede, venha a mim e beba” — palavras ditas no contexto da libação de água e da oração por chuva, que João explica como referência ao Espírito. No capítulo seguinte, diante da iluminação festiva, ele declara: “Eu sou a luz do mundo”. Água viva e luz são imagens da festa retomadas por Jesus diante do povo que as celebrava; a ligação é do próprio cenário narrado, não invenção posterior.',
          'A palavra grega para “tabernaculou” em João 1:14 — “o Verbo se fez carne e habitou entre nós”, literalmente armou a sua tenda entre nós — usa o vocabulário da cabana e da tenda da congregação. E Apocalipse 21:3 fecha o arco: “Eis aqui o tabernáculo de Deus com os homens, pois com eles habitará”. Da cabana de ramos no deserto à presença eterna, a correspondência é tipológica e fundamentada no vocabulário; Zacarias 14 e Apocalipse 21 apontam para uma consumação que nenhum texto data no calendário das festas.',
        ],
      },
    ],
    conexoes: [
      {
        texto: 'João 7:2, 37 situa expressamente o clamor da água viva no último e grande dia da Festa dos Tabernáculos: o cenário é declaração do próprio texto.',
        nivel: 1,
        referencias: [
          r('joa', 'João', 7, 37, 'João 7:37–39 — rios de água viva'),
          r('lev', 'Levítico', 23, 42, 'Levítico 23:42–43 — habitar em cabanas'),
        ],
      },
      {
        texto: 'João 8:12, “Eu sou a luz do mundo”, dito na festa da iluminação do pátio, retoma a imagem festiva do Segundo Templo: alusão identificável ao contexto.',
        nivel: 2,
        referencias: [
          r('joa', 'João', 8, 12, 'João 8:12 — a luz do mundo'),
          r('nee', 'Neemias', 8, 17, 'Neemias 8:17 — mui grande alegria'),
        ],
      },
      {
        texto: 'Apocalipse 21:3, o tabernáculo de Deus com os homens, e Zacarias 14:16, as nações celebrando Tabernáculos, são correspondência tipológica e esperança profética, sem data de calendário afirmada.',
        nivel: 3,
        referencias: [
          r('apo', 'Apocalipse', 21, 3, 'Apocalipse 21:3 — tabernáculo de Deus'),
          r('zac', 'Zacarias', 14, 16, 'Zacarias 14:16 — nações em Tabernáculos'),
        ],
      },
    ],
    ligacao:
      'Cabanas, ramos, água e luz como símbolos têm rede própria na Publicação V; a presença divina de João 7–8 à nova criação volta na Publicação VIII.',
  },
];

const BIBLIOGRAFIA: { fonte: string; tipo: string; nota: string }[] = [
  {
    fonte: 'Texto bíblico — Levítico 16; 23; 25; Números 10; 29; Deuteronômio 16; Neemias 8; Ester 9; Daniel 8–9; Joel 2; Zacarias 14; João 7–10; Hebreus 7–10; Apocalipse 8–11; 21',
    tipo: 'Fonte primária',
    nota: 'Toda afirmação de instituição, data, rito e sacrifício desta publicação sai destes textos, clicáveis na janela flutuante.',
  },
  {
    fonte: 'Flávio Josefo, Antiguidades Judaicas, na tradução inglesa de William Whiston',
    tipo: 'Fonte antiga em domínio público',
    nota: 'Testemunho do Segundo Templo sobre as solenidades do sétimo mês e a Dedicação do templo.',
  },
  {
    fonte: 'The Jewish Encyclopedia (1901–1906), verbetes Rosh Hashaná, Yom Kippur, Sukkot, Hanucá e Purim',
    tipo: 'Obra de referência em domínio público',
    nota: 'Desenvolvimento rabínico, libação de água, iluminação e liturgia posterior, conferidos como referência, não copiados.',
  },
  {
    fonte: 'Sacha Stern, Calendars in Antiquity (Oxford University Press, 2012)',
    tipo: 'Obra de referência',
    nota: 'História da contagem do tempo, ano civil e ano sagrado; citada como referência bibliográfica, com síntese em palavras próprias.',
  },
  {
    fonte: 'James C. VanderKam, Calendars in the Dead Sea Scrolls (Eerdmans, 1998)',
    tipo: 'Obra de referência',
    nota: 'Calendário de 364 dias e datação das festas do sétimo mês em Qumran.',
  },
];

/* Diagrama animado do ritual de Levítico 16, passo a passo:
   o sumo sacerdote se move pelo átrio, pelo Lugar Santo e
   atrás do véu; os dois bodes e o deserto aparecem nos
   passos próprios. Animação leve em SVG, com tocar/pausar,
   velocidade −/+ e passo persistidos como ele deixou, e
   respeito à redução de movimento do aparelho. */

interface PassoRitual {
  titulo: string;
  texto: string;
  referencia: Referencia;
  /** Posição do sumo sacerdote no diagrama (0–100). */
  x: number;
  y: number;
  zona: string;
}

const PASSOS_RITUAL: PassoRitual[] = [
  {
    titulo: 'Preparação: banho e vestes de linho',
    texto:
      'Arão se banha e veste as vestes santas de linho branco — túnica, calções, cinto e mitra — sem as vestes de glória. Ninguém estará na tenda da congregação enquanto ele fizer a expiação.',
    referencia: r('lev', 'Levítico', 16, 4, 'Levítico 16:4, 17 — vestes de linho'),
    x: 14,
    y: 62,
    zona: 'Átrio',
  },
  {
    titulo: 'O novilho pelo próprio pecado',
    texto:
      'O sumo sacerdote oferece o novilho da oferta pelo pecado que é por ele mesmo e faz expiação por si e pela sua casa: o mediador também precisa de expiação antes de mediar pelo povo.',
    referencia: r('lev', 'Levítico', 16, 11, 'Levítico 16:6, 11 — expiação por si'),
    x: 30,
    y: 62,
    zona: 'Átrio · altar de bronze',
  },
  {
    titulo: 'Os dois bodes e as sortes',
    texto:
      'Dois bodes da congregação são apresentados à porta da tenda e as sortes são lançadas: uma sorte para o Senhor e outra para Azazel. O bode do Senhor será imolado; o outro ficará vivo.',
    referencia: r('lev', 'Levítico', 16, 8, 'Levítico 16:7–10 — as duas sortes'),
    x: 42,
    y: 62,
    zona: 'Porta da tenda',
  },
  {
    titulo: 'O incenso dentro do véu',
    texto:
      'Com o incensário cheio de brasas do altar e as mãos cheias de incenso, ele entra atrás do véu e põe o incenso sobre o fogo, para que a nuvem cubra o propiciatório — “para que não morra”.',
    referencia: r('lev', 'Levítico', 16, 13, 'Levítico 16:12–13 — a nuvem do incenso'),
    x: 84,
    y: 40,
    zona: 'Santo dos Santos',
  },
  {
    titulo: 'O sangue do novilho sobre o propiciatório',
    texto:
      'Ele asperge com o dedo o sangue do novilho sobre o propiciatório, para o oriente, e diante dele sete vezes: expiação por si e pela sua casa no lugar mais santo.',
    referencia: r('lev', 'Levítico', 16, 14, 'Levítico 16:14 — sete vezes'),
    x: 88,
    y: 52,
    zona: 'Santo dos Santos · arca',
  },
  {
    titulo: 'O bode do Senhor e a purificação do santuário',
    texto:
      'Imolado o bode da oferta pelo pecado do povo, o sangue é levado para dentro do véu e aspergido como o do novilho. Faz-se expiação pelo lugar santo, pela tenda e pelo altar, por causa das impurezas e transgressões de Israel.',
    referencia: r('lev', 'Levítico', 16, 16, 'Levítico 16:15–19 — purificar o santuário'),
    x: 76,
    y: 62,
    zona: 'Tenda e altar',
  },
  {
    titulo: 'A confissão sobre o bode vivo',
    texto:
      'Sobre a cabeça do bode vivo, o sumo sacerdote põe ambas as mãos e confessa todas as iniquidades, transgressões e pecados dos filhos de Israel. O bode os leva para uma terra desabitada, enviado ao deserto pela mão de um homem designado.',
    referencia: r('lev', 'Levítico', 16, 21, 'Levítico 16:20–22 — o bode emissário'),
    x: 42,
    y: 30,
    zona: 'Porta da tenda · deserto',
  },
  {
    titulo: 'Banho, troca de vestes e holocaustos',
    texto:
      'Ele se banha, veste as suas vestes e oferece o seu holocausto e o holocausto do povo, fazendo expiação por si e pelo povo. A gordura da oferta pelo pecado é queimada sobre o altar.',
    referencia: r('lev', 'Levítico', 16, 24, 'Levítico 16:23–25 — holocaustos'),
    x: 30,
    y: 40,
    zona: 'Átrio · altar de bronze',
  },
  {
    titulo: 'Os restos fora do arraial',
    texto:
      'O novilho e o bode cujo sangue entrou no santuário são levados para fora do arraial e queimados — pele, carne e esterco. Quem os queima e quem soltou o bode lavam as vestes e se banham antes de voltar.',
    referencia: r('lev', 'Levítico', 16, 27, 'Levítico 16:26–28 — fora do arraial'),
    x: 10,
    y: 30,
    zona: 'Fora do arraial',
  },
  {
    titulo: 'Estatuto perpétuo: o dia 10 do sétimo mês',
    texto:
      '“Isto vos será por estatuto perpétuo: no sétimo mês, aos dez do mês, afligireis as vossas almas e nenhuma obra fareis... porque naquele dia se fará expiação por vós, para vos purificar; de todos os vossos pecados sereis purificados perante o Senhor.” Uma vez por ano.',
    referencia: r('lev', 'Levítico', 16, 30, 'Levítico 16:29–34 — uma vez por ano'),
    x: 50,
    y: 82,
    zona: 'Todo o arraial em descanso',
  },
];

function DiagramaExpiacao({ hostBridge }: { hostBridge: CalendarHostBridge }) {
  const [passo, setPasso] = usePersistedState<number>(
    'dalet-tempos-expiacao-passo-v1',
    0,
    (valor) =>
      typeof valor === 'number' && valor >= 0 && valor < PASSOS_RITUAL.length
        ? valor
        : undefined,
  );
  const [velocidade, setVelocidade] = usePersistedState<number>(
    'dalet-tempos-expiacao-velocidade-v1',
    1,
    (valor) =>
      typeof valor === 'number' && valor >= 0.5 && valor <= 2.5
        ? valor
        : undefined,
  );
  const [tocando, setTocando] = useState(false);

  useEffect(() => {
    if (!tocando) return;
    const intervalo = window.setInterval(() => {
      setPasso((atual) => (atual + 1) % PASSOS_RITUAL.length);
    }, 3200 / velocidade);
    return () => window.clearInterval(intervalo);
  }, [tocando, velocidade, setPasso]);

  const atual = PASSOS_RITUAL[passo];

  return (
    <section
      id="tempos-festas-expiacao-diagrama"
      aria-labelledby="tempos-festas-expiacao-diagrama-titulo"
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · diagrama do ritual
        </p>
        <h3
          id="tempos-festas-expiacao-diagrama-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
        >
          Levítico 16 passo a passo
        </h3>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          O caminho do sumo sacerdote no Dia da Expiação, na ordem do
          texto: átrio, porta da tenda, Lugar Santo e, uma vez por ano,
          atrás do véu. Toque em tocar para ver o rito andar sozinho, ou
          avance passo a passo com o dedo. O esquema é ilustração do
          percurso, não planta do santuário — a planta e as peças estão no
          DALET | SANTUÁRIO.
        </p>
      </header>

      <div className="space-y-4 p-5 sm:p-6">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={`Diagrama do ritual: passo ${passo + 1}, ${atual.titulo}, em ${atual.zona}`}
          className="w-full rounded-2xl border border-[#3A2E18] bg-[#14100A]"
        >
          {/* Zonas do santuário, de leste (esquerda) a oeste (direita) */}
          <rect x="2" y="18" width="40" height="58" fill="#1E180C" stroke="#A6843E" strokeOpacity="0.5" />
          <rect x="44" y="18" width="24" height="58" fill="#241B0D" stroke="#A6843E" strokeOpacity="0.7" />
          <rect x="70" y="18" width="28" height="58" fill="#2E2210" stroke="#C69B3A" />
          <line x1="70" y1="18" x2="70" y2="76" stroke="#DFB85C" strokeWidth="1.2" strokeDasharray="2 1.5" />
          <text x="22" y="14" textAnchor="middle" fontSize="4" fill="#C9B98F">ÁTRIO</text>
          <text x="56" y="14" textAnchor="middle" fontSize="4" fill="#C9B98F">LUGAR SANTO</text>
          <text x="84" y="14" textAnchor="middle" fontSize="4" fill="#DFB85C">SANTO DOS SANTOS</text>
          <text x="70" y="81" textAnchor="middle" fontSize="3.4" fill="#DFB85C">véu</text>
          {/* Peças */}
          <rect x="26" y="56" width="8" height="6" fill="#8A6D2F" />
          <text x="30" y="70" textAnchor="middle" fontSize="3.2" fill="#C9B98F">altar</text>
          <rect x="40" y="56" width="4" height="6" fill="#A6843E" />
          <text x="42" y="70" textAnchor="middle" fontSize="3.2" fill="#C9B98F">porta</text>
          <rect x="52" y="56" width="8" height="4" fill="#8A6D2F" />
          <text x="56" y="70" textAnchor="middle" fontSize="3.2" fill="#C9B98F">incenso</text>
          <rect x="80" y="44" width="10" height="6" fill="#C69B3A" />
          <text x="85" y="58" textAnchor="middle" fontSize="3.2" fill="#DFB85C">arca</text>
          {/* Deserto */}
          <text x="10" y="24" textAnchor="middle" fontSize="3.4" fill="#8A7A55">deserto</text>
          {/* Os dois bodes */}
          <circle cx="38" cy="34" r="2.2" fill="#E8DFC8" />
          <circle cx="46" cy="34" r="2.2" fill="#B9A87E" />
          <text x="42" y="29" textAnchor="middle" fontSize="3.2" fill="#C9B98F">dois bodes</text>
          {/* Sumo sacerdote */}
          <g style={{ transition: 'transform 900ms ease' }} transform={`translate(${atual.x} ${atual.y})`}>
            <circle r="3.4" fill="#DFB85C" stroke="#14100A" strokeWidth="0.8" />
            <circle r="1.4" fill="#14100A" />
          </g>
        </svg>

        <div aria-live="polite" className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
            Passo {passo + 1} de {PASSOS_RITUAL.length} · {atual.zona}
          </p>
          <h4 className="font-serif text-[20px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
            {atual.titulo}
          </h4>
          <p className="text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]">
            {atual.texto}
          </p>
          <Ref
            hostBridge={hostBridge}
            referencia={atual.referencia}
            contexto="Festas de outono — Diagrama de Levítico 16"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTocando((valor) => !valor)}
            aria-pressed={tocando}
            aria-label={tocando ? 'Pausar o diagrama' : 'Tocar o diagrama'}
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#C69B3A] bg-[#C69B3A] px-4 text-sm font-bold text-[#14100A]"
          >
            {tocando ? '❚❚ Pausar' : '▶ Tocar'}
          </button>
          <button
            type="button"
            aria-label="Passo anterior"
            onClick={() =>
              setPasso(
                (valor) =>
                  (valor - 1 + PASSOS_RITUAL.length) % PASSOS_RITUAL.length,
              )
            }
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#A6843E]/70 text-base font-bold text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Próximo passo"
            onClick={() =>
              setPasso((valor) => (valor + 1) % PASSOS_RITUAL.length)
            }
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#A6843E]/70 text-base font-bold text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
          >
            →
          </button>
          <span className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Diminuir a velocidade"
              onClick={() =>
                setVelocidade((valor) => Math.max(0.5, valor - 0.5))
              }
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#A6843E]/70 text-base font-bold text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
            >
              −
            </button>
            <span className="min-w-[52px] text-center text-sm font-bold tabular-nums text-[#52564E] dark:text-[#C2C7C0]">
              {velocidade.toFixed(1).replace('.', ',')}×
            </span>
            <button
              type="button"
              aria-label="Aumentar a velocidade"
              onClick={() =>
                setVelocidade((valor) => Math.min(2.5, valor + 0.5))
              }
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#A6843E]/70 text-base font-bold text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
            >
              +
            </button>
          </span>
        </div>

        <ol
          className="grid grid-cols-5 gap-1.5 sm:grid-cols-10"
          aria-label="Os dez passos do ritual de Levítico 16"
        >
          {PASSOS_RITUAL.map((item, indice) => (
            <li key={item.titulo} className="min-w-0">
              <button
                type="button"
                onClick={() => setPasso(indice)}
                aria-pressed={indice === passo}
                aria-label={`Passo ${indice + 1}: ${item.titulo}`}
                className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border font-serif text-[15px] font-semibold tabular-nums transition-colors ${
                  indice === passo
                    ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                    : 'border-[#E5E3DC] text-[#52564E] hover:border-[#A6843E]/70 dark:border-[#323B36] dark:text-[#C2C7C0]'
                }`}
              >
                {indice + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FestaArtigo({
  festa,
  hostBridge,
}: {
  festa: Festa;
  hostBridge: CalendarHostBridge;
}) {
  return (
    <section
      id={festa.id}
      aria-labelledby={`${festa.id}-titulo`}
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · artigo {festa.numero}
        </p>
        <h3
          id={`${festa.id}-titulo`}
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
        >
          {festa.titulo}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#C9B98F]">
          <span lang="he" dir="rtl" className="font-serif text-[17px] text-[#F5EBD0]">
            {festa.hebraico}
          </span>{' '}
          · {festa.transliteracao} — {festa.significado}
        </p>
      </header>

      <div className="space-y-6 p-5 sm:p-6">
        {festa.imagem ? (
        <figure className="min-w-0">
          <img
            src={festa.imagem.src}
            alt={festa.imagem.alt}
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-2xl object-cover"
          />
          <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
            {festa.imagem.legenda}
          </figcaption>
        </figure>
        ) : null}

        <dl className="grid gap-px overflow-hidden rounded-2xl border border-[#E5E3DC] bg-[#E5E3DC] dark:border-[#323B36] dark:bg-[#323B36] sm:grid-cols-2">
          {festa.dados.map(([rotulo, valor]) => (
            <div
              key={rotulo}
              className="min-w-0 bg-[#FFF8E8] px-4 py-3 dark:bg-[#2A2110]"
            >
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6D2F] dark:text-[#DFB85C]">
                {rotulo}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#33382F] dark:text-[#E8DFC8]">
                {valor}
              </dd>
            </div>
          ))}
        </dl>

        {festa.dimensoes.map((dimensao, indice) => (
          <div key={dimensao.titulo}>
            <h4 className="font-serif text-[19px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4] sm:text-[21px]">
              <span className="mr-2 tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                {indice + 1}.
              </span>
              {dimensao.titulo}
            </h4>
            {dimensao.paragrafos.map((paragrafo) => (
              <p
                key={paragrafo.slice(0, 48)}
                className="mt-2.5 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]"
              >
                {paragrafo}
              </p>
            ))}
          </div>
        ))}

        <div className="space-y-3 border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
            Conexões com o selo de evidência
          </h4>
          {festa.conexoes.map((conexao) => (
            <div key={conexao.texto.slice(0, 48)} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <SeloEvidencia nivel={conexao.nivel} />
                <p className="min-w-0 flex-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                  {conexao.texto}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {conexao.referencias.map((referencia) => (
                  <Ref
                    key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
                    hostBridge={hostBridge}
                    referencia={referencia}
                    contexto={`Festas de outono — ${festa.titulo}`}
                  />
                ))}
              </div>
            </div>
          ))}
          {festa.ligacao ? (
            <p className="text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
              {festa.ligacao}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

const DESCANSO: Festa = {
  id: 'tempos-festas-descanso',
  numero: '09',
  titulo: 'Sábados, ano sabático e jubileu — os ciclos de descanso',
  hebraico: 'שַׁבָּת · שְׁמִטָּה · יוֹבֵל',
  transliteracao: 'shabat · shemitá · yovel (pronúncia: sha-bát · she-mi-tá · io-vél)',
  significado:
    'Shabat, “cessar, descansar”; shemitá, “liberação, remissão”; yovel, o chifre de carneiro cujo toque anuncia o ano da libertação. Sete dias, sete anos, sete vezes sete anos: o ritmo de sete governa o tempo de Israel.',
  imagem: {
    src: IMG_DESCANSO,
    alt: 'Campo em repouso com flores e vinhas, boi e jumento descansando, agricultor de costas sob oliveira e shofar sobre a pedra',
    legenda:
      'A terra em descanso e o shofar do jubileu — ilustração a partir de Levítico 25.',
  },
  dados: [
    ['Data e mês', 'Sábado: o sétimo dia de cada semana. Shemitá: cada sétimo ano. Jubileu: o ano cinquenta, depois de sete semanas de anos, anunciado no Dia da Expiação (Levítico 25:9)'],
    ['Duração', 'Um dia; um ano de descanso da terra e remissão de dívidas; um ano de libertação, retorno das terras e dos escravos'],
    ['Texto de instituição', 'Êxodo 20:8–11; 23:10–12; Levítico 23:3; 25; Deuteronômio 5:12–15; 15:1–11'],
    ['Elementos materiais', 'Descanso de pessoas, animais e terra; colheita espontânea aberta ao pobre e ao animal; shofar tocado por toda a terra no jubileu'],
    ['Alimentos', 'No ano sabático come-se do que a terra produz por si; Deus promete colheita tripla no sexto ano (Levítico 25:20–22)'],
    ['Sacrifícios (Nm 28–29)', 'No sábado, além do diário: dois cordeiros em holocausto com cereais e libação (Números 28:9–10). Shemitá e jubileu não têm série sacrificial própria em Números 28–29'],
    ['Função sacerdotal', 'Os sacerdotes apresentam a oferta adicional do sábado; a contagem dos anos sabáticos e do jubileu é guardada pela comunidade e anunciada com o shofar'],
    ['Contexto agrícola', 'A terra descansa como as pessoas: pousio que restaura o solo, remissão que impede a dívida de virar escravidão permanente e retorno que impede a terra de sair para sempre das famílias'],
  ],
  dimensoes: [
    {
      titulo: 'Instituição no Antigo Testamento',
      paragrafos: [
        'O sábado abre a lista de Levítico 23 antes de qualquer festa anual: “Seis dias se trabalhará, mas o sétimo dia é o sábado de descanso solene, santa convocação”. Êxodo 20 o fundamenta na criação — Deus descansou no sétimo dia — e Deuteronômio 5, na libertação do Egito: o servo e a serva descansam porque Israel foi escravo. Descanso, aqui, não é prêmio de quem produz; é direito de quem foi libertado, estendido ao filho, ao servo, ao animal e ao estrangeiro.',
        'O ritmo de sete se amplia. A cada sétimo ano, a terra guarda sábado: não se semeia nem se poda, e o que nasce por si é comida comum do dono, do servo, do pobre e do animal; Deuteronômio 15 acrescenta a remissão das dívidas entre irmãos. Depois de sete semanas de anos, quarenta e nove, o shofar soa no Dia da Expiação e o ano cinquenta é santificado como jubileu: proclama-se liberdade na terra, cada um volta à sua possessão e à sua família, e a terra não pode ser vendida perpetuamente, “porque a terra é minha”, diz o Senhor.',
      ],
    },
    {
      titulo: 'Significado histórico e ritual para Israel',
      paragrafos: [
        'Os três ciclos desenham uma economia com freios embutidos: o dia impede o trabalho sem fim, o ano impede a terra e o devedor de serem espremidos sem fim, o jubileu impede a desigualdade de virar destino permanente. A terra é de Deus e Israel é usufrutuário; o preço da terra vendida é calculado pelos anos que faltam para o jubileu, porque o que se vende, no fundo, são colheitas, não o solo para sempre. O escravo hebreu sai livre; o parente resgatador pode recomprar a terra da família.',
        'A prática histórica, porém, é debatida e deve ser declarada: os textos bíblicos registram negligência dos anos sabáticos — 2 Crônicas 36:21 lê o exílio como a terra gozando os sábados que lhe foram negados — e não há registro claro de um jubileu celebrado na história narrada. No período do Segundo Templo, a shemitá é observada e gera adaptações jurídicas, como o prosbul de Hilel para as dívidas; quanto ao jubileu, a contagem se perde e a tradição o considera suspenso sem as tribos em suas terras. Instituição clara, prática irregular: as duas coisas ficam ditas.',
      ],
    },
    {
      titulo: 'Desenvolvimento na história judaica',
      paragrafos: [
        'O sábado se torna o sinal mais visível da identidade judaica: velas ao entardecer da sexta, refeições festivas, sinagoga, descanso guardado em detalhes que a tradição foi codificando. A shemitá continua sendo contada em Israel, com debates contemporâneos sobre agricultura, importação e venda formal da terra no ano sabático. O jubileu, sem templo e sem a posse tribal completa, permanece como ideal profético e memória jurídica, não como prática corrente.',
        'Isaías 61:1–2 retoma a linguagem do jubileu — proclamar liberdade aos cativos e o ano aceitável do Senhor — e é esse texto que Jesus lê na sinagoga de Nazaré. A esperança do descanso também vira linguagem escatológica: o sábado da terra em 2 Crônicas, o descanso que resta ao povo de Deus em Hebreus 4. O ciclo de sete, nascido no calendário agrícola, acaba dizendo respeito à história inteira.',
      ],
    },
    {
      titulo: 'Relação com Cristo e o Novo Testamento',
      paragrafos: [
        'Jesus guarda o sábado na sinagoga e, ao mesmo tempo, cura nele e colhe espigas com os discípulos, declarando que “o sábado foi feito por causa do homem, e não o homem por causa do sábado” e que o Filho do Homem é Senhor do sábado. Lucas 4 situa a leitura de Isaías 61 no sábado de Nazaré: “Hoje se cumpriu esta Escritura”. A proclamação do ano aceitável é apresentada pelo próprio texto como cumprimento na pessoa de Jesus — não como nova data de jubileu no calendário.',
        'Hebreus 4 desenvolve o descanso como promessa que permanece: quem entrou no descanso de Deus descansou das suas obras, como Deus das suas. Colossenses 2:16–17 coloca sábados entre as sombras cujo corpo é Cristo. Como cada tradição cristã guarda o dia do Senhor é debate posterior e real, tratado na Publicação VI; o que esta publicação afirma é o que os textos afirmam: o descanso de sete em sete aponta, no Novo Testamento, para uma pessoa e para uma promessa, não para um novo ciclo de contagem.',
      ],
    },
  ],
  conexoes: [
    {
      texto: 'Lucas 4:18–21: Jesus lê Isaías 61, com a proclamação de liberdade do jubileu, e declara “hoje se cumpriu esta Escritura” — declaração do próprio texto.',
      nivel: 1,
      referencias: [
        r('luc', 'Lucas', 4, 18, 'Lucas 4:18–21 — o ano aceitável'),
        r('lev', 'Levítico', 25, 10, 'Levítico 25:10 — proclamareis liberdade'),
      ],
    },
    {
      texto: 'Hebreus 4:9–10, “resta um descanso sabático para o povo de Deus”, retoma o vocabulário do sábado como promessa: correspondência tipológica fundamentada.',
      nivel: 3,
      referencias: [
        r('heb', 'Hebreus', 4, 9, 'Hebreus 4:9–10 — descanso sabático'),
        r('exo', 'Êxodo', 20, 10, 'Êxodo 20:8–11 — o sétimo dia'),
      ],
    },
  ],
  ligacao:
    'Descanso e alegria como símbolos têm rede própria na Publicação V; sombra e realidade em Colossenses 2 e Hebreus 4 voltam na Publicação VI.',
};

const FORA_LEVITICO: Festa = {
  id: 'tempos-festas-dedicacao-purim',
  numero: '10',
  titulo: 'Fora de Levítico 23 — Dedicação (Hanucá) e Purim',
  hebraico: 'חֲנֻכָּה · פּוּרִים',
  transliteracao: 'chanuká · purim (pronúncia: ra-nu-ká · pu-rím)',
  significado:
    'Chanuká, “dedicação” do altar purificado; Purim, “sortes”, do pur que Hamã lançou para marcar o dia da destruição dos judeus. Nenhuma das duas está em Levítico 23 — e é exatamente por isso que esta seção existe, declarada.',
  dados: [
    ['Data e mês', 'Dedicação: 25 de Quisleu (novembro–dezembro), oito dias. Purim: 14 de Adar (fevereiro–março), 15 nas cidades muradas desde Josué'],
    ['Duração', 'Oito dias de luzes e louvor; um dia de banquete, alegria e presentes, com jejum na véspera na tradição posterior'],
    ['Texto de instituição', 'Dedicação: 1 Macabeus 4:52–59 (livro deuterocanônico, declarado); Purim: Ester 9:20–32. Nenhuma das duas em Levítico 23'],
    ['Elementos materiais', 'Luzes acesas noite a noite na Dedicação; leitura pública do rolo de Ester, presentes de comida e esmolas em Purim'],
    ['Alimentos', 'Banquete e alegria em Purim, com envio de porções uns aos outros e dádivas aos pobres (Ester 9:22)'],
    ['Sacrifícios (Nm 28–29)', 'Nenhum: não há ofertas prescritas em Números 28–29 para as duas festas, porque elas nascem depois, na história, não na instituição do Sinai'],
    ['Função sacerdotal', 'Na Dedicação, os sacerdotes purificam e reinauguram o altar profanado; em Purim, não há rito sacerdotal — é festa do povo, instituída por carta de Mordecai e Ester'],
    ['Contexto agrícola', 'Dedicação no inverno, depois da colheita das azeitonas; Purim no fim do inverno, um mês antes da Páscoa'],
  ],
  dimensoes: [
    {
      titulo: 'Instituição — fora de Levítico 23, declarado',
      paragrafos: [
        'Levítico 23 fecha a lista das solenidades do Senhor sem Dedicação e sem Purim, e esta revista não as enfia na lista em silêncio. Purim nasce no livro de Ester: depois do livramento dos judeus no império persa, Mordecai e Ester instituem por carta que os dias 14 e 15 de Adar sejam guardados ano a ano, com banquete, alegria, envio de porções e dádivas aos pobres. É instituição histórica, registrada na Escritura, mas posterior e distinta das festas do Sinai.',
        'A Dedicação nasce ainda depois, no século II a.C.: depois da profanação do templo por Antíoco e da revolta dos Macabeus, Judas purifica o santuário, constrói novo altar e celebra oito dias de dedicação com cânticos e ramos, decidindo que a festa se repetisse todo ano. O relato está em 1 Macabeus 4, livro deuterocanônico — presente na Bíblia católica e ausente do cânon hebraico e protestante — e esse estatuto fica declarado, sem esconder de ninguém onde a fonte está.',
      ],
    },
    {
      titulo: 'Significado histórico e ritual para Israel',
      paragrafos: [
        'As duas festas guardam a memória de livramentos fora do roteiro do Êxodo: Purim, o livramento na diáspora, sem templo, sem sacrifício e sem o nome de Deus escrito no livro de Ester; Hanucá, o livramento em Jerusalém, com o altar reconsagrado depois de profanado. São festas da história posterior de Israel, e mostram o calendário vivo: o povo acrescenta memoriais ao ano sem apagar os tempos determinados de Levítico 23.',
        'A tradição posterior acrescenta a Hanucá o milagre do azeite — a botija que duraria um dia e durou oito — registrado no Talmude séculos depois, não em 1 Macabeus; e a Purim, o jejum de Ester na véspera e a leitura ruidosa do rolo, com o nome de Hamã abafado pelo barulho. Tradição declarada como tradição, outra vez: o que Ester e 1 Macabeus dizem é uma coisa; o que a festa se tornou é outra, e as duas merecem ser contadas sem mistura.',
      ],
    },
    {
      titulo: 'Desenvolvimento na história judaica',
      paragrafos: [
        'Hanucá se torna a festa das luzes do inverno: acende-se a chanukiá noite a noite, uma luz a mais por dia, com comidas fritas em azeite e o jogo do dreidel. Purim se torna a festa mais alegre e carnavalesca do ano judaico: fantasias, banquete, presentes de comida, esmolas e a leitura completa de Ester em público, duas vezes. As duas sobrevivem sem templo porque nunca dependeram de sacrifício.',
        'Zacarias 8:19 já mostra o calendário recebendo jejuns e festas novas depois do exílio, com a promessa de que os jejuns se tornariam “gozo, alegria e festas solenes”. O acréscimo de memoriais históricos ao ano, portanto, tem precedente dentro da própria Bíblia — o que não os transforma em solenidades de Levítico 23 nem apaga a diferença de origem.',
      ],
    },
    {
      titulo: 'Relação com Cristo e o Novo Testamento',
      paragrafos: [
        'João 10:22 situa Jesus em Jerusalém “na festa da Dedicação”, no inverno, andando no pórtico de Salomão — é o único registro da festa no Novo Testamento, e ele a trata como data do calendário, sem comentário teológico sobre ela. É nesse cenário que Jesus declara: “Eu e o Pai somos um”. Purim não é citado no Novo Testamento; a tentativa de identificar a “festa dos judeus” de João 5:1 com Purim é hipótese de comentaristas, declarada como hipótese.',
        'A lição para esta revista é de método: nem toda festa celebrada por Jesus ou pelo povo de Deus é solenidade de Levítico 23, e nem toda data do calendário carrega tipologia obrigatória. Dedicação e Purim entram aqui com a origem declarada, a fonte declarada e o selo certo — memória histórica de livramento, não sombra instituída no Sinai.',
      ],
    },
  ],
  conexoes: [
    {
      texto: 'João 10:22 situa Jesus na festa da Dedicação, no inverno: a festa posterior a Levítico 23 aparece no calendário do ministério como dado histórico do próprio texto.',
      nivel: 1,
      referencias: [
        r('joa', 'João', 10, 22, 'João 10:22–23 — a festa da Dedicação'),
        r('est', 'Ester', 9, 27, 'Ester 9:27–28 — a instituição de Purim'),
      ],
    },
    {
      texto: 'Identificar a “festa dos judeus” de João 5:1 com Purim é hipótese investigativa de comentaristas: o texto não nomeia a festa.',
      nivel: 5,
      referencias: [
        r('joa', 'João', 5, 1, 'João 5:1 — uma festa dos judeus'),
        r('est', 'Ester', 9, 22, 'Ester 9:22 — banquete e dádivas'),
      ],
    },
  ],
  ligacao:
    'As festas no ministério de Jesus, com a Dedicação no seu lugar cronológico, têm publicação própria nesta revista, a VII.',
};

export function FestasOutono({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const irPara = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const indice = [
    ...FESTAS.map((festa) => ({
      id: festa.id,
      numero: festa.numero,
      titulo: festa.titulo,
    })),
    {
      id: 'tempos-festas-expiacao-diagrama',
      numero: '07b',
      titulo: 'Diagrama de Levítico 16',
    },
    { id: DESCANSO.id, numero: DESCANSO.numero, titulo: DESCANSO.titulo },
    {
      id: FORA_LEVITICO.id,
      numero: FORA_LEVITICO.numero,
      titulo: FORA_LEVITICO.titulo,
    },
  ];

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · festas de outono e ciclos de descanso
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
          Do toque do shofar à alegria das cabanas
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Trombetas, Expiação e Tabernáculos em artigo completo, cada festa
          nas quatro dimensões, com o diagrama animado do ritual de
          Levítico 16 passo a passo; depois, os ciclos de descanso —
          sábado, ano sabático e jubileu — e a seção declarada fora de
          Levítico 23: Dedicação e Purim. Tradição posterior nunca é
          apresentada como texto de Levítico, e cada conexão traz o selo
          de evidência. Toque num artigo para ir direto a ele — e volte
          com o botão de retorno ao ponto de leitura.
        </p>
        <ol
          className="mt-4 grid grid-cols-2 gap-1.5 lg:grid-cols-3"
          aria-label="As festas de outono, o diagrama e os ciclos de descanso"
        >
          {indice.map((item) => (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                onClick={() => irPara(item.id)}
                className="flex min-h-[44px] w-full cursor-pointer items-baseline gap-2 rounded-xl border border-white/15 px-2.5 py-2 text-left transition-colors hover:border-[#C69B3A]/70"
              >
                <span className="font-serif text-[15px] font-semibold tabular-nums text-[#DFB85C]">
                  {item.numero}
                </span>
                <span className="min-w-0 text-xs font-semibold leading-snug text-[#E8DFC8]">
                  {item.titulo}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <FestaArtigo festa={FESTAS[0]} hostBridge={hostBridge} />
      <FestaArtigo festa={FESTAS[1]} hostBridge={hostBridge} />
      <DiagramaExpiacao hostBridge={hostBridge} />
      <FestaArtigo festa={FESTAS[2]} hostBridge={hostBridge} />
      <FestaArtigo festa={DESCANSO} hostBridge={hostBridge} />
      <FestaArtigo festa={FORA_LEVITICO} hostBridge={hostBridge} />

      <section
        id="tempos-festas-outono-bibliografia"
        aria-labelledby="tempos-festas-outono-bibliografia-titulo"
        className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação IV · fontes
        </p>
        <h3
          id="tempos-festas-outono-bibliografia-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[28px]"
        >
          Bibliografia das festas de outono
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Só fonte verificável, com o tipo declarado. Obra moderna entra
          como referência bibliográfica e síntese em palavras próprias,
          nunca como texto copiado.
        </p>
        <ul className="mt-4 space-y-3">
          {BIBLIOGRAFIA.map((item) => (
            <li
              key={item.fonte.slice(0, 48)}
              className="border-t border-white/10 pt-3"
            >
              <p className="text-sm font-semibold leading-relaxed text-[#F5EBD0]">
                {item.fonte}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#C9B98F]">
                <span className="font-bold uppercase tracking-[0.1em] text-[#DFB85C]">
                  {item.tipo}
                </span>{' '}
                — {item.nota}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
