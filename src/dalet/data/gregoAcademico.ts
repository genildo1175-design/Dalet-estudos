/**
 * Enciclopédia de Idiomas — Lote 3: Grego Acadêmico.
 * Texto editorial próprio, a partir de fatos gramaticais estabelecidos
 * e de obras em domínio público (ver BIBLIOGRAFIA_GREGO). Nenhum texto
 * copiado de obra protegida. Os cartões de alfabeto, acentos, espíritos
 * e gramática introdutória ficam na área Grego Bíblico do Laboratório;
 * o significado e as ocorrências das palavras ficam no Dicionário
 * Strong e no interlinear — aqui liga-se, não se duplica.
 */

import type { SeloAcademico } from './hebraicoAcademico';

export interface BlocoGrego {
  titulo: string;
  texto: string;
  selo?: SeloAcademico;
  tabela?: { cabecalho: string[]; linhas: string[][] };
  ouvir?: { grego: string; transliteracao: string; significado: string }[];
}

export interface SecaoGrego {
  id: string;
  titulo: string;
  chamada: string;
  blocos: BlocoGrego[];
}

export const SECOES_GREGO: SecaoGrego[] = [
  {
    id: 'laboratorio-greac-fonologia',
    titulo: 'Fonologia e pronúncia',
    chamada:
      'Como o grego do Novo Testamento soava e como ele é lido hoje nas salas de aula: duas convenções declaradas, sem fingir certeza onde não há. Os cartões de cada letra, acento e espírito ficam na área Grego Bíblico deste Laboratório; aqui estuda-se o sistema.',
    blocos: [
      {
        titulo: 'Erasmiana × restaurada: duas convenções, um texto',
        texto:
          'Ninguém gravou um apóstolo falando. A pronúncia ensinada nas escolas de grego bíblico é uma convenção de sala de aula, próxima da leitura restaurada: cada letra com um som estável e distinto, para ler em voz alta e reconhecer a grafia pelo ouvido. A pronúncia real do século I, reconstruída a partir de variantes de manuscritos, transcrições latinas e o grego moderno, já aproximava vários sons: η, ι, υ, ει, οι e υι convergiam para som de "i" (iotacismo), αι soava como "e", e β, γ, δ já se fricativizavam em muitos lugares. É por isso que manuscritos antigos trocam letras de som parecido sem mudar o sentido. Neste Laboratório lê-se pela convenção escolar, declarada como convenção; a voz grega do aparelho, quando existe, lê pela pronúncia moderna — a diferença é do sistema, não erro do leitor.',
        selo: 'hipotese',
        tabela: {
          cabecalho: ['Grafia', 'Leitura escolar', 'Século I (reconstrução)'],
          linhas: [
            ['η', 'ē longo, "e" aberto e longo', 'já perto de "i" em muitos lugares'],
            ['ει, οι, υι', 'ei, oi, ui (ditongos distintos)', 'convergindo para "i"'],
            ['αι', 'ai', 'perto de "e"'],
            ['β, γ, δ', 'b, g, d duros', 'fricativos v, gh, dh em crescimento'],
            ['φ, θ, χ', 'f, th, kh aspirados', 'fricativos f, th, kh (como hoje)'],
            ['αυ, ευ', 'au, eu', 'av/af, ev/ef conforme o som seguinte'],
          ],
        },
        ouvir: [
          { grego: 'λόγος', transliteracao: 'logos', significado: 'palavra, razão, Verbo' },
          { grego: 'ἀγάπη', transliteracao: 'agapē', significado: 'amor' },
          { grego: 'πνεῦμα', transliteracao: 'pneuma', significado: 'espírito, vento, sopro' },
        ],
      },
      {
        titulo: 'Vogais, ditongos e quantidade',
        texto:
          'O grego distingue vogal curta e longa, e a quantidade governa o acento e a métrica: α, ι, υ são curtas ou longas conforme a palavra; ε e ο são sempre curtas; η e ω são sempre longas. Os ditongos próprios (αι, ει, οι, υι, αυ, ευ, ου) contam como sílaba longa para o acento, salvo αι e οι finais de flexão, que contam como curtos. O iota subscrito (ᾳ, ῃ, ῳ) é o resto gráfico de um ditongo antigo: não se pronuncia na leitura escolar, mas marca caso — ῳ é dativo, e confundi-lo com ω muda a análise da frase.',
        selo: 'fato',
      },
      {
        titulo: 'Espíritos, acentos e a sílaba',
        texto:
          'Toda palavra começada por vogal leva espírito: áspero (ἁ, som de "h" aspirado) ou suave (ἀ, sem aspiração). O ρ inicial leva espírito áspero (ῥ). Os acentos — agudo, grave e circunflexo — marcam a sílaba tônica e obedecem a leis de quantidade: o circunflexo só cai sobre vogal longa ou ditongo e dentro das duas últimas sílabas. Na leitura, o acento não é enfeite: distingue palavras (τίς, quem? × τις, alguém) e formas verbais. Os cartões de cada acento e espírito, com exemplos, ficam na área Grego Bíblico; aqui vale a lei do sistema.',
        selo: 'fato',
        ouvir: [
          { grego: 'ἅγιος', transliteracao: 'hagios', significado: 'santo (espírito áspero)' },
          { grego: 'ἀπόστολος', transliteracao: 'apostolos', significado: 'enviado, apóstolo (espírito suave)' },
          { grego: 'ῥῆμα', transliteracao: 'rhēma', significado: 'palavra dita, dito' },
        ],
      },
    ],
  },
  {
    id: 'laboratorio-greac-nome',
    titulo: 'Artigo, declinações e pronomes',
    chamada:
      'O nome grego flexiona em caso, número e gênero: cinco casos vivos no Novo Testamento, três declinações, artigo definido completo e sistema pronominal inteiro.',
    blocos: [
      {
        titulo: 'Os cinco casos e o que cada um faz',
        texto:
          'O caso é a função da palavra na frase marcada na terminação, não na posição. Nominativo: sujeito e predicativo. Genitivo: posse, origem, separação, parte — responde "de quem, de quê, donde". Dativo: interesse, meio, lugar, companhia — "para quem, com quê, onde". Acusativo: objeto direto, extensão, direção — "o quê, até onde". Vocativo: chamamento. O grego clássico tinha também locativo e instrumental fundidos no dativo, e ablativo fundido no genitivo: por isso o dativo do Novo Testamento acumula funções e pede atenção ao contexto e à preposição que o acompanha.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Caso', 'Pergunta', 'Exemplo (λόγος)'],
          linhas: [
            ['Nominativo', 'quem / o quê (sujeito)', 'ὁ λόγος ἦν — o Verbo era'],
            ['Genitivo', 'de quem / de quê', 'τοῦ λόγου — do Verbo, da palavra'],
            ['Dativo', 'para quem / com quê / onde', 'τῷ λόγῳ — ao Verbo, pela palavra'],
            ['Acusativo', 'o quê / para onde', 'τὸν λόγον — o Verbo (objeto)'],
            ['Vocativo', 'chamamento', 'λόγε — ó palavra!'],
          ],
        },
      },
      {
        titulo: 'O artigo definido',
        texto:
          'O artigo (ὁ, ἡ, τό) flexiona em gênero, número e caso e é a chave da sintaxe grega: ele substantiva qualquer coisa — τὸ ἀγαθόν, "o bem"; οἱ ἐν Χριστῷ, "os que estão em Cristo"; τὸ εἶναι, "o ser". A presença ou ausência do artigo diante de substantivo predicativo carrega sentido: em João 1.1, ὁ λόγος tem artigo (sujeito definido) e θεός, predicativo antes do verbo, não tem — a construção indica natureza/qualidade, não identidade intercambiável nem indefinição. A leitura guiada desta área mostra isso palavra por palavra.',
        selo: 'fato',
        tabela: {
          cabecalho: ['', 'Masculino', 'Feminino', 'Neutro'],
          linhas: [
            ['Nom. sing.', 'ὁ', 'ἡ', 'τό'],
            ['Gen. sing.', 'τοῦ', 'τῆς', 'τοῦ'],
            ['Dat. sing.', 'τῷ', 'τῇ', 'τῷ'],
            ['Ac. sing.', 'τόν', 'τήν', 'τό'],
            ['Nom. pl.', 'οἱ', 'αἱ', 'τά'],
            ['Gen. pl.', 'τῶν', 'τῶν', 'τῶν'],
            ['Dat. pl.', 'τοῖς', 'ταῖς', 'τοῖς'],
            ['Ac. pl.', 'τούς', 'τάς', 'τά'],
          ],
        },
        ouvir: [
          { grego: 'ὁ θεός', transliteracao: 'ho theos', significado: 'Deus (com artigo)' },
          { grego: 'ἡ ζωή', transliteracao: 'hē zōē', significado: 'a vida' },
          { grego: 'τὸ φῶς', transliteracao: 'to phōs', significado: 'a luz' },
        ],
      },
      {
        titulo: 'As três declinações',
        texto:
          'Primeira declinação: temas em -α/-η, em regra femininos (ἀγάπη, καρδία), com masculinos em -ας/-ης (προφήτης). Segunda: temas em -ο, masculinos e neutros (λόγος, ἔργον). Terceira: temas consonantais e vocálicos variados (πνεῦμα, σάρξ, πόλις, βασιλεύς) — é a declinação do radical: quem aprende a reconhecer o tema pelo genitivo singular (πνεύματος, σαρκός, πόλεως) declina qualquer palavra dela. Neutro tem nominativo e acusativo iguais, e no plural o verbo costuma ir ao singular com sujeito neutro plural — fato sintático, não erro de cópia.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Declinação', 'Modelo', 'Genitivo sing.', 'Sinal de reconhecimento'],
          linhas: [
            ['1ª', 'ἀγάπη (amor), καρδία (coração)', 'ἀγάπης, καρδίας', 'tema em -α/-η'],
            ['2ª', 'λόγος (palavra), ἔργον (obra)', 'λόγου, ἔργου', 'tema em -ο'],
            ['3ª', 'πνεῦμα (espírito), σάρξ (carne)', 'πνεύματος, σαρκός', 'genitivo em -ος revela o tema'],
            ['3ª', 'πόλις (cidade), βασιλεύς (rei)', 'πόλεως, βασιλέως', 'tema vocálico com alternância'],
          ],
        },
        ouvir: [
          { grego: 'καρδία', transliteracao: 'kardia', significado: 'coração' },
          { grego: 'ἔργον', transliteracao: 'ergon', significado: 'obra' },
          { grego: 'σάρξ', transliteracao: 'sarx', significado: 'carne' },
          { grego: 'βασιλεύς', transliteracao: 'basileus', significado: 'rei' },
        ],
      },
      {
        titulo: 'Adjetivos, pronomes e graus',
        texto:
          'O adjetivo concorda em gênero, número e caso com o substantivo: com artigo entre adjetivo e nome, é atributivo (ὁ ἀγαθὸς ἄνθρωπος, o homem bom); sem essa posição, predicativo (ἀγαθὸς ὁ ἄνθρωπος, o homem é bom) — a mesma distinção do hebraico, com outra marca. Pronomes: pessoais (ἐγώ, σύ, αὐτός), demonstrativos (οὗτος este, ἐκεῖνος aquele), relativo (ὅς, ἥ, ὅ), interrogativo (τίς) e indefinido (τις), reflexivos (ἑαυτοῦ) e recíproco (ἀλλήλων). Comparativo em -τερος e superlativo em -τατος; no grego do Novo Testamento o comparativo muitas vezes faz papel de superlativo (μείζων, o maior) — o contexto decide, e a gramática declara a tendência em vez de escondê-la.',
        selo: 'fato',
        ouvir: [
          { grego: 'ἀγαθός', transliteracao: 'agathos', significado: 'bom' },
          { grego: 'οὗτος', transliteracao: 'houtos', significado: 'este' },
          { grego: 'ἀλλήλων', transliteracao: 'allēlōn', significado: 'uns aos outros' },
        ],
      },
      {
        titulo: 'Preposições e os casos que elas regem',
        texto:
          'A preposição grega não tem sentido único: o sentido nasce da combinação preposição + caso. ἐν com dativo é "em, dentro de"; εἰς com acusativo é "para dentro, em direção a"; ἐκ com genitivo é "de dentro para fora"; ἀπό com genitivo, "de, desde"; πρός com acusativo, "em direção a, junto a, com" — é a preposição de João 1.1, ἦν πρὸς τὸν θεόν, "estava com Deus", relação pessoal face a face, não mera proximidade. διά com genitivo é "através de" (meio), com acusativo "por causa de". Aprende-se a preposição pelo caso que ela governa em cada ocorrência.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Preposição', 'Caso', 'Sentido-base'],
          linhas: [
            ['ἐν', 'dativo', 'em, dentro de, entre'],
            ['εἰς', 'acusativo', 'para dentro de, em direção a'],
            ['ἐκ / ἐξ', 'genitivo', 'de dentro para fora, a partir de'],
            ['ἀπό', 'genitivo', 'de, desde, afastando-se de'],
            ['πρός', 'acusativo', 'em direção a, junto a, com'],
            ['διά', 'genitivo / acusativo', 'através de / por causa de'],
            ['μετά', 'genitivo / acusativo', 'com / depois de'],
            ['κατά', 'genitivo / acusativo', 'contra, de cima / segundo, conforme'],
            ['ὑπέρ', 'genitivo / acusativo', 'em favor de / acima de'],
            ['περί', 'genitivo / acusativo', 'acerca de / ao redor de'],
          ],
        },
      },
    ],
  },
  {
    id: 'laboratorio-greac-verbo',
    titulo: 'Sistema verbal',
    chamada:
      'O verbo grego marca aspecto antes de tempo: seis tempos, três vozes, quatro modos, infinitivo e particípio — e a família antiga dos verbos em -μι.',
    blocos: [
      {
        titulo: 'Aspecto: o coração do verbo grego',
        texto:
          'O sistema verbal grego não pergunta primeiro "quando?", mas "como a ação é vista?": presente e imperfeito veem a ação em curso (aspecto imperfeito); aoristo vê o fato inteiro, como ponto (aspecto aoristo); perfeito e mais-que-perfeito veem o estado resultante de ação completa (aspecto perfeito). O tempo propriamente dito só é marcado com clareza no indicativo, pelo aumento (ἔ- inicial) e pelas desinências primárias × secundárias. Fora do indicativo, o "tempo" do subjuntivo, do imperativo, do infinitivo e do particípio é quase só aspecto: μὴ φοβοῦ (presente: para de temer, ação em curso) × μὴ φοβηθῇς (aoristo: nem comeces a temer).',
        selo: 'fato',
        tabela: {
          cabecalho: ['Tempo', 'Aspecto', 'Valor no indicativo'],
          linhas: [
            ['Presente', 'em curso', 'ação presente, habitual ou em andamento'],
            ['Imperfeito', 'em curso', 'ação em curso no passado'],
            ['Futuro', '— (expectativa)', 'ação futura, muitas vezes com nuance de vontade'],
            ['Aoristo', 'fato inteiro', 'fato passado visto como um todo'],
            ['Perfeito', 'estado resultante', 'estado presente de ação completa (τέθνηκε, está morto)'],
            ['Mais-que-perfeito', 'estado resultante', 'estado passado de ação completa'],
          ],
        },
        ouvir: [
          { grego: 'λύω', transliteracao: 'lyō', significado: 'eu solto (presente)' },
          { grego: 'ἔλυσα', transliteracao: 'elysa', significado: 'eu soltei (aoristo)' },
          { grego: 'λέλυκα', transliteracao: 'lelyka', significado: 'tenho soltado / está solto (perfeito)' },
        ],
      },
      {
        titulo: 'As três vozes',
        texto:
          'Ativa: o sujeito age (λύω, eu solto). Média: o sujeito age com envolvimento próprio — para si, em si, sobre si (λύομαι, solto para mim, resgato; πορεύομαι, vou-me embora). Passiva: o sujeito recebe a ação (λύομαι no presente é forma média e passiva ao mesmo tempo; o aoristo distingue: ἐλυσάμην médio × ἐλύθην passivo, com o marcador -θη-). Muitos verbos são depoentes: forma média ou passiva com sentido ativo (ἔρχομαι, venho; ἀποκρίνομαι, respondo). A voz média é onde a tradução perde mais: βαπτίζομαι não é só "sou batizado" passivo, carrega o sujeito que se submete e participa.',
        selo: 'fato',
        ouvir: [
          { grego: 'ἔρχομαι', transliteracao: 'erchomai', significado: 'venho, vou' },
          { grego: 'ἀποκρίνομαι', transliteracao: 'apokrinomai', significado: 'respondo' },
          { grego: 'βαπτίζομαι', transliteracao: 'baptizomai', significado: 'sou batizado / deixo-me batizar' },
        ],
      },
      {
        titulo: 'Os quatro modos',
        texto:
          'Indicativo: afirma o fato. Subjuntivo (vogal longa temática, ἵνα, ἐάν): finalidade, exortação, dúvida deliberativa, proibição com μή. Optativo: desejo e possibilidade remota — raro no Novo Testamento, mas presente onde importa (μὴ γένοιτο, "de modo nenhum!", de Paulo). Imperativo: ordem e pedido, presente para conduta continuada, aoristo para ato definido. A negação acompanha o modo: οὐ nega fato (indicativo), μή nega vontade, desejo e hipótese (demais modos e infinitivo/particípio em regra).',
        selo: 'fato',
        ouvir: [
          { grego: 'μὴ γένοιτο', transliteracao: 'mē genoito', significado: 'de modo nenhum! (optativo)' },
          { grego: 'ἵνα πιστεύητε', transliteracao: 'hina pisteuēte', significado: 'para que creiais (subjuntivo)' },
          { grego: 'ἀκολούθει μοι', transliteracao: 'akolouthei moi', significado: 'segue-me (imperativo presente)' },
        ],
      },
      {
        titulo: 'Infinitivo e particípio',
        texto:
          'O infinitivo é substantivo verbal: com artigo vira nome declinável (τὸ πιστεύειν, o crer; τοῦ πιστεύειν, de crer — finalidade ou resultado conforme o contexto). O particípio é adjetivo verbal: concorda com um nome e carrega tempo-aspecto e voz — circunstancial (temporal, causal, concessivo: "tendo dito isso, saiu"), atributivo (ὁ πιστεύων, o que crê) e predicativo. A construção perifrástica (ἦν διδάσκων, estava ensinando) reforça o aspecto em curso e é marca do estilo de Lucas e Marcos. Quem domina o particípio lê o grego do Novo Testamento sem tropeçar: ele é a dobradiça das frases longas de Paulo.',
        selo: 'fato',
        ouvir: [
          { grego: 'ὁ πιστεύων', transliteracao: 'ho pisteuōn', significado: 'o que crê (particípio presente)' },
          { grego: 'πιστεῦσαι', transliteracao: 'pisteusai', significado: 'crer (infinitivo aoristo)' },
          { grego: 'ἦν διδάσκων', transliteracao: 'ēn didaskōn', significado: 'estava ensinando (perifrástica)' },
        ],
      },
      {
        titulo: 'Verbos em -μι: a família antiga',
        texto:
          'Ao lado dos verbos temáticos em -ω, vive a família atemática em -μι, a mais antiga da língua: εἰμί (ser/estar), δίδωμι (dar), τίθημι (pôr), ἵστημι (pôr de pé), δείκνυμι (mostrar), φημί (dizer). No Novo Testamento eles já se regularizam em direção aos verbos em -ω (διδοῖ ao lado de δίδωσι), sinal da língua viva mudando — declarado aqui como fato de história da língua, não como irregularidade a decorar sem entender. εἰμί é o verbo de João 1.1: ἦν, imperfeito, "era/estava" em curso no passado, sem começo marcado — contra ἐγένετο, aoristo de γίνομαι, "veio a ser", usado para tudo o que foi criado (Jo 1.3). A gramática sustenta a teologia do prólogo.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Verbo em -μι', 'Significado', 'Forma-chave no NT'],
          linhas: [
            ['εἰμί', 'ser, estar, existir', 'ἦν (era), ἐστί (é), ὤν (sendo)'],
            ['δίδωμι', 'dar', 'ἔδωκεν (deu), δότε (dai)'],
            ['τίθημι', 'pôr, colocar', 'ἔθηκεν (pôs), τιθείς (pondo)'],
            ['ἵστημι', 'pôr de pé, estar de pé', 'ἔστη (pôs-se de pé), ἑστώς (de pé)'],
            ['δείκνυμι', 'mostrar', 'ἔδειξεν (mostrou)'],
            ['φημί', 'dizer, afirmar', 'φησί (diz), ἔφη (disse)'],
          ],
        },
        ouvir: [
          { grego: 'εἰμί', transliteracao: 'eimi', significado: 'sou, estou' },
          { grego: 'δίδωμι', transliteracao: 'didōmi', significado: 'dou' },
          { grego: 'ἦν', transliteracao: 'ēn', significado: 'era, estava (imperfeito de εἰμί)' },
        ],
      },
    ],
  },
  {
    id: 'laboratorio-greac-sintaxe',
    titulo: 'Sintaxe',
    chamada:
      'Como as peças se juntam: concordância, genitivo absoluto, condicionais, partículas e a ordem das palavras como ênfase.',
    blocos: [
      {
        titulo: 'Concordância e ordem das palavras',
        texto:
          'Verbo concorda com o sujeito em número e pessoa, com a exceção declarada do neutro plural com verbo singular. Adjetivo e particípio concordam em gênero, número e caso. A ordem das palavras é livre para a gramática e significativa para o discurso: o que vem primeiro é o tema ou a ênfase. Em João 1.1, θεὸς ἦν ὁ λόγος põe θεός na frente como predicado enfatizado — "Deus era o Verbo", natureza divina afirmada antes do sujeito ser nomeado de novo. Ler grego é ler a ordem como argumento, não como acidente.',
        selo: 'fato',
      },
      {
        titulo: 'Genitivo absoluto',
        texto:
          'Substantivo ou pronome no genitivo com particípio no genitivo, desligado da oração principal: ταῦτα αὐτοῦ λαλοῦντος, "enquanto ele falava estas coisas" (Mt 9.18). É a moldura circunstancial favorita dos evangelistas: tempo, causa ou concessão decididos pelo contexto. Não se confunde com genitivo comum porque o sujeito do particípio não é o sujeito da oração principal — se fosse, o particípio concordaria com ele no nominativo.',
        selo: 'fato',
        ouvir: [
          { grego: 'ταῦτα αὐτοῦ λαλοῦντος', transliteracao: 'tauta autou lalountos', significado: 'enquanto ele falava estas coisas' },
        ],
      },
      {
        titulo: 'Orações condicionais',
        texto:
          'Quatro classes clássicas, vivas no Novo Testamento: primeira, εἰ + indicativo — condição assumida como real para o argumento ("se, como é fato..."); segunda, εἰ + indicativo passado com ἄν na principal — irreal ("se fosse, seria"); terceira, ἐάν + subjuntivo — eventual, futura ou geral ("se vier a acontecer"); quarta, εἰ + optativo — remota, quase só em citações e fórmulas. A classe escolhida pelo autor é parte do sentido: Paulo argumenta com condicionais de primeira classe o que ele tem por estabelecido, e a tradução que achata todas em "se" perde o argumento.',
        selo: 'fato',
        tabela: {
          cabecalho: ['Classe', 'Forma', 'Valor'],
          linhas: [
            ['1ª', 'εἰ + indicativo', 'assumida como real no argumento'],
            ['2ª', 'εἰ + indicativo passado … ἄν', 'irreal: se fosse (mas não é)'],
            ['3ª', 'ἐάν + subjuntivo', 'eventual: se vier a ser'],
            ['4ª', 'εἰ + optativo', 'remota, possibilidade distante'],
          ],
        },
      },
      {
        titulo: 'Partículas: as dobradiças do discurso',
        texto:
          'O grego costura o pensamento com partículas que o português muitas vezes apaga: γάρ (pois, explicação), οὖν (portanto, conclusão), δέ (e, mas — transição suave), ἀλλά (mas forte, contraste), μέν…δέ (de um lado… de outro), καί (e, também, até), ἵνα (para que, finalidade), ὅτι (que, porque), ὥστε (de modo que, resultado), εἴτε…εἴτε (quer… quer). Em Romanos e Hebreus, seguir as partículas é seguir o raciocínio: cada γάρ abre a prova, cada οὖν colhe a conclusão. Gramática aqui é exegese.',
        selo: 'fato',
        ouvir: [
          { grego: 'γάρ', transliteracao: 'gar', significado: 'pois, porque' },
          { grego: 'οὖν', transliteracao: 'oun', significado: 'portanto, então' },
          { grego: 'ἀλλά', transliteracao: 'alla', significado: 'mas, pelo contrário' },
        ],
      },
    ],
  },
];

export interface ExercicioGrego {
  pergunta: string;
  opcoes: string[];
  resposta: number;
  explicacao: string;
}

export const EXERCICIOS_GREGO: ExercicioGrego[] = [
  {
    pergunta: 'Em θεὸς ἦν ὁ λόγος (Jo 1.1), θεός sem artigo, antes do verbo, é:',
    opcoes: [
      'Sujeito indefinido: "um deus era o Verbo"',
      'Predicativo de natureza: o Verbo era Deus em natureza',
      'Vocativo: "ó Deus, era o Verbo"',
    ],
    resposta: 1,
    explicacao:
      'O sujeito definido é ὁ λόγος, com artigo. Θεός é predicativo anteposto sem artigo: afirma a natureza divina do Verbo, sem torná-lo intercambiável com "o Deus" da oração anterior nem indefinido.',
  },
  {
    pergunta: 'μὴ φοβοῦ (presente) × μὴ φοβηθῇς (aoristo): a diferença é de:',
    opcoes: [
      'Tempo: presente × passado',
      'Aspecto: parar ação em curso × nem começar',
      'Voz: ativa × passiva apenas',
    ],
    resposta: 1,
    explicacao:
      'Fora do indicativo, o tempo verbal marca aspecto: imperativo presente nega a conduta em curso ("para de temer"); subjuntivo aoristo com μή proíbe o ato como um todo ("não temas", nem comeces).',
  },
  {
    pergunta: 'πρὸς τὸν θεόν (Jo 1.1) com πρός + acusativo indica:',
    opcoes: [
      'Distância: longe de Deus',
      'Relação pessoal: com Deus, face a face',
      'Origem: vindo de Deus',
    ],
    resposta: 1,
    explicacao:
      'Πρός com acusativo de pessoa é direção e presença relacional: o Verbo estava voltado para Deus, em comunhão com ele — não apenas perto no espaço.',
  },
  {
    pergunta: 'ταῦτα αὐτοῦ λαλοῦντος (Mt 9.18) é exemplo de:',
    opcoes: ['Genitivo absoluto', 'Genitivo de posse', 'Acusativo absoluto'],
    resposta: 0,
    explicacao:
      'Pronome e particípio no genitivo, com sujeito próprio desligado da oração principal: "enquanto ele falava estas coisas". É a moldura circunstancial dos evangelistas.',
  },
  {
    pergunta: 'ἦν (Jo 1.1) × ἐγένετο (Jo 1.3): o contraste gramatical é:',
    opcoes: [
      'Imperfeito de εἰμί (era, sem começo) × aoristo de γίνομαι (veio a ser)',
      'Dois sinônimos sem diferença',
      'Presente × futuro',
    ],
    resposta: 0,
    explicacao:
      'Do Verbo diz-se ἦν, existência em curso no passado; das coisas criadas, ἐγένετο, vieram a existir. A gramática do prólogo separa o Verbo da criação.',
  },
  {
    pergunta: 'Para negar um fato afirmado no indicativo, o grego usa:',
    opcoes: ['μή', 'οὐ', 'ἵνα'],
    resposta: 1,
    explicacao:
      'Οὐ nega fato (indicativo); μή nega vontade, desejo e hipótese (imperativo, subjuntivo, optativo). Trocar a negação muda o modo do discurso.',
  },
];

export interface PalavraLeituraGrego {
  grego: string;
  transliteracao: string;
  analise: string;
  significado: string;
  strong: string;
}

export const LEITURA_JOAO_1: { referencia: string; palavras: PalavraLeituraGrego[] }[] = [
  {
    referencia: 'João 1.1 — Ἐν ἀρχῇ ἦν ὁ λόγος',
    palavras: [
      { grego: 'Ἐν', transliteracao: 'en', analise: 'preposição com dativo', significado: 'em, no', strong: 'G1722' },
      { grego: 'ἀρχῇ', transliteracao: 'archē', analise: 'substantivo fem. dat. sing. (1ª declinação)', significado: 'princípio', strong: 'G0746' },
      { grego: 'ἦν', transliteracao: 'ēn', analise: 'εἰμί, imperfeito indic. ativo 3ª sing.', significado: 'era, estava (existência em curso)', strong: 'G2258' },
      { grego: 'ὁ', transliteracao: 'ho', analise: 'artigo masc. nom. sing.', significado: 'o', strong: 'G3588' },
      { grego: 'λόγος', transliteracao: 'logos', analise: 'substantivo masc. nom. sing. (2ª declinação), sujeito', significado: 'Palavra, Verbo', strong: 'G3056' },
    ],
  },
  {
    referencia: 'João 1.1 — καὶ ὁ λόγος ἦν πρὸς τὸν θεόν',
    palavras: [
      { grego: 'καὶ', transliteracao: 'kai', analise: 'conjunção coordenativa', significado: 'e', strong: 'G2532' },
      { grego: 'ὁ λόγος', transliteracao: 'ho logos', analise: 'artigo + substantivo, sujeito', significado: 'o Verbo', strong: 'G3056' },
      { grego: 'ἦν', transliteracao: 'ēn', analise: 'εἰμί, imperfeito 3ª sing.', significado: 'estava', strong: 'G2258' },
      { grego: 'πρὸς', transliteracao: 'pros', analise: 'preposição com acusativo: relação pessoal', significado: 'com, junto a, voltado para', strong: 'G4314' },
      { grego: 'τὸν θεόν', transliteracao: 'ton theon', analise: 'artigo + substantivo masc. ac. sing.', significado: 'Deus', strong: 'G2316' },
    ],
  },
  {
    referencia: 'João 1.1 — καὶ θεὸς ἦν ὁ λόγος',
    palavras: [
      { grego: 'καὶ', transliteracao: 'kai', analise: 'conjunção', significado: 'e', strong: 'G2532' },
      { grego: 'θεὸς', transliteracao: 'theos', analise: 'substantivo masc. nom. sing. sem artigo, predicativo anteposto: natureza', significado: 'Deus (em natureza)', strong: 'G2316' },
      { grego: 'ἦν', transliteracao: 'ēn', analise: 'εἰμί, imperfeito 3ª sing.', significado: 'era', strong: 'G2258' },
      { grego: 'ὁ λόγος', transliteracao: 'ho logos', analise: 'sujeito definido, com artigo', significado: 'o Verbo', strong: 'G3056' },
    ],
  },
];

export const BIBLIOGRAFIA_GREGO: string[] = [
  'Smyth, H. W. A Greek Grammar for Colleges (Nova York, 1920) — domínio público.',
  'Goodwin, W. W. A Greek Grammar (Boston, 1894) — domínio público.',
  'Moulton, J. H. A Grammar of New Testament Greek, vol. I: Prolegomena (Edimburgo, 1906) — domínio público.',
  'Texto grego: Novo Testamento grego, tradição textual antiga (texto antigo, domínio público).',
];
