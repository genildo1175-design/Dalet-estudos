/**
 * Enciclopédia de Idiomas — Lote 5: Latim e a inscrição da cruz.
 * Texto editorial próprio, a partir de fatos gramaticais estabelecidos
 * e de obras em domínio público (ver BIBLIOGRAFIA_LATIM). A Vulgata de
 * Jerônimo é domínio público. Nenhum texto copiado de obra protegida.
 * Liga para o Dicionário Strong e o interlinear sem duplicar.
 */
import type {
  ExercicioEnciclopedia,
  LeituraGuiada,
  SecaoEnciclopedia,
} from './enciclopediaIdiomas';

export const SECOES_LATIM: SecaoEnciclopedia[] = [
  {
    id: 'laboratorio-lat-essencial',
    titulo: 'Latim essencial',
    chamada:
      'O latim necessário para ler a inscrição da cruz, a Vulgata e o latim da igreja: alfabeto, pronúncia declarada, declinações básicas, o verbo esse e a sintaxe mínima.',
    blocos: [
      {
        titulo: 'Alfabeto e as duas pronúncias declaradas',
        texto:
          'O latim clássico escrevia-se com 23 letras (sem j, u/v distintos nem w; i e v serviam de vogal e consoante). Duas pronúncias convivem hoje e precisam ser declaradas: a clássica restaurada, reconstrução do som de Cícero e César (c sempre duro como k, g sempre duro, v como w, ae como ai, ti sempre ti), e a eclesiástica, a leitura italiana da igreja ocidental (c antes de e/i como tch, g antes de e/i como dj, v como v, ae como e, ti antes de vogal como tsi). Nenhuma das duas é "a errada": são convenções com história. Neste Laboratório, os botões de ouvir usam a voz italiana do aparelho, aproximação declarada da pronúncia eclesiástica; a clássica lê-se pela tabela.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Grafia', 'Clássica restaurada', 'Eclesiástica (italiana)'],
          linhas: [
            ['c (antes de e, i)', 'k: Kikero', 'tch: Tchitchero'],
            ['g (antes de e, i)', 'g duro', 'dj'],
            ['v', 'w: weni, widi, wiki', 'v: veni, vidi, vici'],
            ['ae, oe', 'ai, oi', 'e'],
            ['ti + vogal', 'ti', 'tsi (gratia → gratsia)'],
            ['h', 'aspirado leve', 'mudo'],
            ['gn', 'ngn', 'nh (agnus → anhus)'],
          ],
        },
        ouvir: [
          { texto: 'Iesus Nazarenus Rex Iudaeorum', transliteracao: 'Iesus Nazarenus Rex Iudaeorum', significado: 'Jesus Nazareno, Rei dos Judeus' },
          { texto: 'Verbum caro factum est', transliteracao: 'Verbum caro factum est', significado: 'o Verbo se fez carne (Jo 1.14)' },
          { texto: 'pax vobiscum', transliteracao: 'pax vobiscum', significado: 'a paz seja convosco' },
        ],
      },
      {
        titulo: 'Declinações básicas: o caso manda',
        texto:
          'O latim flexiona o nome em seis casos: nominativo (sujeito), vocativo (chamamento), acusativo (objeto direto), genitivo (posse, "de"), dativo (objeto indireto, "a/para") e ablativo (meio, origem, companhia: "com, por, de"). Cinco declinações agrupam os substantivos; as três primeiras cobrem a maior parte do vocabulário bíblico: 1ª em -a (gloria, gratia, ecclesia), 2ª em -us/-um (dominus, verbum, caelum) e 3ª de tema consonântico (rex, regis; lux, lucis; pax, pacis). Não há artigo definido nem indefinido: rex é "rei" ou "o rei" pelo contexto. A ordem das palavras é livre porque o caso marca a função — e é aí que o leitor português tropeça: em latim, quem manda é a terminação, não a posição.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Caso', '1ª decl. (gloria)', '2ª decl. (dominus)', '3ª decl. (rex)'],
          linhas: [
            ['Nominativo', 'gloria', 'dominus', 'rex'],
            ['Acusativo', 'gloriam', 'dominum', 'regem'],
            ['Genitivo', 'gloriae', 'domini', 'regis'],
            ['Dativo', 'gloriae', 'domino', 'regi'],
            ['Ablativo', 'gloria', 'domino', 'rege'],
            ['Plural nominativo', 'gloriae', 'domini', 'reges'],
            ['Plural genitivo', 'gloriarum', 'dominorum', 'regum'],
          ],
        },
        ouvir: [
          { texto: 'gloria in excelsis Deo', transliteracao: 'gloria in excelsis Deo', significado: 'glória a Deus nas alturas' },
          { texto: 'Dominus vobiscum', transliteracao: 'Dominus vobiscum', significado: 'o Senhor seja convosco' },
        ],
      },
      {
        titulo: 'O verbo esse e a sintaxe mínima',
        texto:
          'Esse, "ser/estar", é irregular e onipresente: sum (sou), es (és), est (é), sumus (somos), estis (sois), sunt (são); imperfeito eram, eras, erat; futuro ero, eris, erit; perfeito fui. Com o particípio perfeito forma a passiva dos tempos perfeitos (factum est, foi feito/fez-se). A sintaxe mínima para ler a Vulgata: sujeito no nominativo, objeto no acusativo, posse no genitivo, verbo geralmente no fim da frase, adjetivo concordando em gênero, número e caso com o substantivo, e preposições regendo acusativo (ad, in com movimento, per) ou ablativo (in com repouso, cum, de, ex). In principio, "no princípio", é in + ablativo de repouso; in Deum credere seria movimento de fé para dentro de Deus — a diferença de caso carrega teologia.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Pessoa', 'Presente', 'Imperfeito', 'Futuro'],
          linhas: [
            ['eu', 'sum', 'eram', 'ero'],
            ['tu', 'es', 'eras', 'eris'],
            ['ele/ela', 'est', 'erat', 'erit'],
            ['nós', 'sumus', 'eramus', 'erimus'],
            ['vós', 'estis', 'eratis', 'eritis'],
            ['eles/elas', 'sunt', 'erant', 'erunt'],
          ],
        },
        ouvir: [
          { texto: 'in principio erat Verbum', transliteracao: 'in principio erat Verbum', significado: 'no princípio era o Verbo' },
          { texto: 'ego sum', transliteracao: 'ego sum', significado: 'eu sou' },
        ],
      },
    ],
  },
  {
    id: 'laboratorio-lat-cruz',
    titulo: 'O título da cruz nas três línguas',
    chamada:
      'João 19.19–20: Pilatos escreveu o título em hebraico, grego e latim. INRI são as iniciais latinas. O que cada língua dizia — e o que é reconstrução declarada.',
    blocos: [
      {
        titulo: 'João 19.19–20: o titulus trilingue',
        texto:
          'João registra que Pilatos escreveu um título (titulus, a placa com a causa da condenação) e o pôs sobre a cruz: "Jesus Nazareno, o Rei dos Judeus", e que muitos judeus o leram porque o lugar era perto da cidade, "e estava escrito em hebraico, em grego e em latim" (Jo 19.19–20). As três línguas são as três do mundo do texto: a língua da Escritura e da terra, a língua comum do Oriente grego e a língua do poder romano. Os chefes dos sacerdotes protestaram da redação — "não escrevas Rei dos Judeus, mas que ele disse: sou Rei dos Judeus" — e Pilatos respondeu: "o que escrevi, escrevi" (quod scripsi, scripsi, na Vulgata).',
        selo: 'fato',
      },
      {
        titulo: 'INRI: as iniciais latinas',
        texto:
          'Em latim, o título lê-se Iesus Nazarenus Rex Iudaeorum — "Jesus Nazareno, Rei dos Judeus" — e suas iniciais, I·N·R·I, são as que a arte cristã ocidental gravou sobre a cruz. Note a gramática: Iesus e Nazarenus e Rex no nominativo, em aposição (quem é o condenado); Iudaeorum no genitivo plural, "dos judeus" (de quem ele é rei). Nazarenus é adjetivo de origem (de Nazaré). A placa, na prática romana, declarava o crime; na leitura de João, declara a verdade que Pilatos não pretendia pregar.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Palavra', 'Caso e função', 'Sentido'],
          linhas: [
            ['Iesus', 'nominativo (aposição)', 'Jesus'],
            ['Nazarenus', 'nominativo, adjetivo de origem', 'o Nazareno'],
            ['Rex', 'nominativo (aposição)', 'Rei'],
            ['Iudaeorum', 'genitivo plural', 'dos Judeus'],
          ],
        },
        ouvir: [
          { texto: 'Iesus Nazarenus Rex Iudaeorum', transliteracao: 'Iesus Nazarenus Rex Iudaeorum', significado: 'Jesus Nazareno, Rei dos Judeus' },
          { texto: 'quod scripsi scripsi', transliteracao: 'quod scripsi, scripsi', significado: 'o que escrevi, escrevi (Jo 19.22)' },
        ],
      },
      {
        titulo: 'O título em hebraico/aramaico e em grego',
        texto:
          'João diz "em hebraico" (hebraisti) — termo que no Novo Testamento frequentemente designa o aramaico falado, como em João 5.2 e Atos 21.40. A redação exata da placa nas três línguas não se conservou: o que temos é o conteúdo nos evangelhos, com variações de redação entre eles (Mateus: "Este é Jesus, o Rei dos Judeus"; Marcos: "O Rei dos Judeus"; Lucas: "Este é o Rei dos Judeus"; João: "Jesus Nazareno, o Rei dos Judeus"). Reconstruções do hebraico/aramaico (por exemplo, Yeshua ha-Notzri, melekh ha-Yehudim) e do grego (Iesous ho Nazoraios ho basileus ton Ioudaion) são reconstruções plausíveis, seladas aqui como hipótese: úteis para imaginar a placa, proibidas de se apresentar como o texto original recuperado.',
        selo: 'hipotese',
        tabela: {
          cabecalho: ['Língua', 'Redação (reconstrução declarada)', 'Estado'],
          linhas: [
            ['Latim', 'Iesus Nazarenus Rex Iudaeorum (INRI)', 'forma tradicional consolidada'],
            ['Grego', 'Ἰησοῦς ὁ Ναζωραῖος ὁ βασιλεὺς τῶν Ἰουδαίων', 'reconstrução a partir de Jo 19.19'],
            ['Hebraico/aramaico', 'ישוע הנוצרי מלך היהודים (Yeshua ha-Notzri, melekh ha-Yehudim)', 'reconstrução; redação exata desconhecida'],
          ],
        },
      },
    ],
  },
  {
    id: 'laboratorio-lat-vulgata',
    titulo: 'A Vulgata e o latim da igreja',
    chamada:
      'Jerônimo, a tradução que governou o Ocidente por mil anos, e o vocabulário latino que entrou na fé e na língua portuguesa: gratia, gloria, ecclesia, evangelium.',
    blocos: [
      {
        titulo: 'Jerônimo e a Vulgata',
        texto:
          'No fim do século IV, Jerônimo traduziu a Bíblia para o latim a partir dos originais hebraico e grego — trabalho encomendado pelo papa Dâmaso e concluído por volta de 405. A tradução, chamada depois Vulgata ("a divulgada, a comum"), tornou-se a Bíblia do Ocidente latino por mais de mil anos: foi o texto de Agostinho, dos mosteiros, das universidades e da liturgia. A edição clementina (1592) fixou um texto oficial católico; edições críticas modernas (Stuttgart) reconstruíram o texto de Jerônimo a partir dos manuscritos. A Vulgata é domínio público e pode ser lida e citada livremente — inclusive aqui, na leitura guiada.',
        selo: 'fato',
      },
      {
        titulo: 'Traduzir é interpretar: exemplos da Vulgata',
        texto:
          'A Vulgata mostra escolhas de Jerônimo que marcaram a teologia ocidental: em Gênesis 3.15, o hebraico "ele te ferirá a cabeça" virou ipsa conteret caput tuum, "ela esmagará a tua cabeça", leitura que alimentou séculos de mariologia a partir de uma variante de tradução; em Romanos 5.12, o grego eph’ ho pantes hemarton ("porque todos pecaram") virou in quo omnes peccaverunt ("em quem todos pecaram"), base latina da doutrina do pecado original em Agostinho. Conhecer o latim da Vulgata é conhecer por que o Ocidente leu como leu — sem precisar concordar com cada escolha.',
        selo: 'fato',
        ouvir: [
          { texto: 'ipsa conteret caput tuum', transliteracao: 'ipsa conteret caput tuum', significado: 'ela esmagará a tua cabeça (Gn 3.15, Vulgata)' },
          { texto: 'in quo omnes peccaverunt', transliteracao: 'in quo omnes peccaverunt', significado: 'em quem todos pecaram (Rm 5.12, Vulgata)' },
        ],
      },
      {
        titulo: 'O latim que ficou na fé e no português',
        texto:
          'O latim da igreja deixou vocabulário vivo: gratia (graça), gloria (glória), ecclesia (igreja, do grego ekklesia via latim), evangelium (evangelho), baptisma, eucharistia, apostolus, martyr, spiritus sanctus (Espírito Santo), corpus Christi, agnus Dei (Cordeiro de Deus), kyrie eleison (grego guardado na liturgia latina). E expressões que o português herdou inteiras: in saecula saeculorum (pelos séculos dos séculos), deo gratias (graças a Deus), pax vobiscum, et cum spiritu tuo. Ler esse latim é ler a camada ocidental da história da igreja — distinta da camada grega e da hebraica, sem apagar nenhuma das três.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Latim', 'Sentido', 'Onde vive'],
          linhas: [
            ['gratia', 'graça, favor', 'teologia, "graças a Deus"'],
            ['gloria in excelsis Deo', 'glória a Deus nas alturas', 'Lc 2.14, liturgia'],
            ['agnus Dei', 'Cordeiro de Deus', 'Jo 1.29, liturgia'],
            ['in saecula saeculorum', 'pelos séculos dos séculos', 'doxologias'],
            ['deo gratias', 'graças a Deus', 'resposta litúrgica e fala comum'],
            ['maranatha', 'vem, Senhor (aramaico guardado)', '1 Co 16.22'],
          ],
        },
        ouvir: [
          { texto: 'agnus Dei qui tollis peccata mundi', transliteracao: 'agnus Dei qui tollis peccata mundi', significado: 'Cordeiro de Deus, que tiras o pecado do mundo' },
          { texto: 'in saecula saeculorum amen', transliteracao: 'in saecula saeculorum, amen', significado: 'pelos séculos dos séculos, amém' },
        ],
      },
    ],
  },
];

export const LEITURA_JOAO_1_LATIM: LeituraGuiada[] = [
  {
    referencia: 'João 1.1 na Vulgata — In principio erat Verbum',
    palavras: [
      { texto: 'In', transliteracao: 'in', analise: 'preposição + ablativo (repouso)', significado: 'em, no', strong: 'G1722 (grego en)' },
      { texto: 'principio', transliteracao: 'principio', analise: 'ablativo singular de principium', significado: 'princípio', strong: 'G0746 (grego archē)' },
      { texto: 'erat', transliteracao: 'erat', analise: 'imperfeito de esse, 3ª pessoa', significado: 'era, estava sendo', strong: 'G2258 (grego ēn)' },
      { texto: 'Verbum', transliteracao: 'Verbum', analise: 'nominativo singular neutro (sujeito)', significado: 'o Verbo, a Palavra', strong: 'G3056 (grego logos)' },
      { texto: 'et', transliteracao: 'et', analise: 'conjunção', significado: 'e', strong: 'G2532 (grego kai)' },
      { texto: 'Verbum', transliteracao: 'Verbum', analise: 'nominativo singular (sujeito)', significado: 'o Verbo', strong: 'G3056' },
      { texto: 'erat', transliteracao: 'erat', analise: 'imperfeito de esse', significado: 'era, estava', strong: 'G2258' },
      { texto: 'apud', transliteracao: 'apud', analise: 'preposição + acusativo', significado: 'junto de, com (na presença de)', strong: 'G4314 (grego pros)' },
      { texto: 'Deum', transliteracao: 'Deum', analise: 'acusativo singular de Deus', significado: 'Deus', strong: 'G2316 (grego theos)' },
      { texto: 'et', transliteracao: 'et', analise: 'conjunção', significado: 'e', strong: 'G2532' },
      { texto: 'Deus', transliteracao: 'Deus', analise: 'nominativo singular (predicado)', significado: 'Deus', strong: 'G2316' },
      { texto: 'erat', transliteracao: 'erat', analise: 'imperfeito de esse', significado: 'era', strong: 'G2258' },
      { texto: 'Verbum', transliteracao: 'Verbum', analise: 'nominativo singular (sujeito)', significado: 'o Verbo', strong: 'G3056' },
    ],
  },
];

export const EXERCICIOS_LATIM: ExercicioEnciclopedia[] = [
  {
    pergunta: 'INRI significa:',
    opcoes: [
      'Iesus Nazarenus Rex Iudaeorum',
      'In Nomine Regis Israel',
      'Iesus Natus Rex Imperii',
      'Inri é nome próprio hebraico',
    ],
    resposta: 0,
    explicacao:
      'São as iniciais de Iesus Nazarenus Rex Iudaeorum, "Jesus Nazareno, Rei dos Judeus" — o título latino da cruz (Jo 19.19).',
  },
  {
    pergunta: 'Em Iudaeorum, a terminação -orum marca:',
    opcoes: ['nominativo singular', 'genitivo plural: "dos judeus"', 'acusativo plural', 'vocativo'],
    resposta: 1,
    explicacao:
      'Iudaeorum é genitivo plural da 2ª declinação: Rex Iudaeorum, "Rei dos Judeus". Quem manda é a terminação, não a posição.',
  },
  {
    pergunta: 'In principio (Jo 1.1) usa ablativo porque:',
    opcoes: [
      'in sempre pede ablativo',
      'in de repouso ("em, no") pede ablativo; in de movimento pede acusativo',
      'principio é neutro',
      'é erro da Vulgata',
    ],
    resposta: 1,
    explicacao:
      'In + ablativo = repouso ("no princípio"); in + acusativo = movimento para dentro. A diferença de caso carrega sentido.',
  },
  {
    pergunta: 'Erat é:',
    opcoes: [
      'presente de esse: "é"',
      'imperfeito de esse: "era, estava sendo"',
      'futuro de esse: "será"',
      'particípio: "sido"',
    ],
    resposta: 1,
    explicacao:
      'Erat é o imperfeito de esse, como o grego ēn de João 1.1: existência contínua no passado, "era" — em contraste com factum est, "fez-se" (Jo 1.14).',
  },
  {
    pergunta: 'A pronúncia eclesiástica lê c antes de e/i como:',
    opcoes: ['k duro, como na clássica', 'tch, como no italiano', 's', 'mudo'],
    resposta: 1,
    explicacao:
      'Eclesiástica é a leitura italiana da igreja ocidental: caelum soa "tchelum". A clássica restaurada lê k: "kailum". Duas convenções declaradas.',
  },
  {
    pergunta: 'A redação exata da placa da cruz em hebraico/aramaico:',
    opcoes: [
      'conservou-se no original e está num museu',
      'não se conservou; as redações propostas são reconstruções declaradas',
      'é o INRI',
      'foi escrita só em latim',
    ],
    resposta: 1,
    explicacao:
      'João registra o conteúdo e as três línguas, com variações de redação entre os evangelhos. A placa não sobreviveu: reconstrução honesta é hipótese selada, não texto recuperado.',
  },
];

export const BIBLIOGRAFIA_LATIM: string[] = [
  'Allen, J. H. e Greenough, J. B. New Latin Grammar for Schools and Colleges. Edição de 1903 (domínio público).',
  'Bennett, Charles E. A Latin Grammar. 1895 (domínio público).',
  'Gildersleeve, B. L. e Lodge, G. Latin Grammar. 3ª edição, 1895 (domínio público).',
  'Lewis, Charlton T. e Short, Charles. A Latin Dictionary. Oxford, 1879 (domínio público).',
  'Vulgata de Jerônimo (séculos IV–V) e edição clementina de 1592 (domínio público).',
  'João 19.19–22 no texto grego do Novo Testamento (domínio público).',
];
