/**
 * Esboços de sermões e estudos clássicos em domínio público, para as
 * abas Esboços e Estudos do Descobrir.
 *
 * Fontes conferidas (original em inglês, domínio público):
 * - C. H. Spurgeon (1834–1892), sermões do Metropolitan Tabernacle
 *   Pulpit (texto integral no Internet Archive / Spurgeon Library) e
 *   "Morning and Evening" (1865–1868; CCEL declara domínio público).
 * - John Wesley (1703–1791), "Sermons on Several Occasions" (141
 *   sermões; CCEL, edição Jackson 1872, domínio público).
 * - D. L. Moody (1837–1899), sermões e "Short Talks" (1900; texto
 *   integral no Internet Archive, domínio público).
 * - Jonathan Edwards (1703–1758), "Sinners in the Hands of an
 *   Angry God" (1741; original em domínio público, transcrição
 *   conferida em jonathan-edwards.org).
 * - Charles G. Finney (1792–1875), "Lectures on Revivals of
 *   Religion" (1835; CCEL / Internet Archive, domínio público).
 * - R. A. Torrey (1856–1928), "What the Bible Teaches" (1898;
 *   Internet Archive, domínio público).
 * - Andrew Murray (1828–1917), "Abide in Christ" (1882) e "With
 *   Christ in the School of Prayer" (CCEL, domínio público).
 * - M. G. Easton, "Illustrated Bible Dictionary" (1897) e Orville J.
 *   Nave, "Topical Bible" (1896) — ambos "Public Domain — Copy
 *   Freely" no CCEL; usados como base dos estudos temáticos.
 *
 * Cada item é resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida. Selo honesto em tudo:
 * "resumo/tradução nossa · não revisado", com crédito do autor/obra.
 *
 * Cobertura inicial honesta: esboços e estudos de passagens/temas
 * conhecidos. A estrutura (autor, obra, texto-base, pontos) aceita
 * crescer item a item, em lotes, sem mudar a tela.
 */

export type ClassicContentKind = 'esboco' | 'estudo';

export interface ClassicContentItem {
  id: string;
  kind: ClassicContentKind;
  /** Título em português (tradução nossa do título original). */
  titlePt: string;
  /** Título original da obra/sermão, quando houver. */
  originalTitle: string;
  author: string;
  authorYears: string;
  work: string;
  /** Referência exibida, ex.: "João 3:7". */
  reference: string;
  bookId: string;
  chapter: number;
  verse: number;
  /** Tema curto para o cartão. */
  theme: string;
  /** Introdução resumida (redação nossa a partir do original). */
  introPt: string;
  /** Estrutura: pontos do esboço ou tópicos do estudo. */
  pointsPt: string[];
  /** Conclusão/aplicação resumida. */
  conclusionPt: string;
  /** Referências de apoio para conferir no Leitor. */
  supportRefs: string[];
}

export const CLASSIC_CONTENT_SEAL =
  'Resumo/tradução nossa a partir do original em domínio público · não revisado';

export const CLASSIC_SERMON_OUTLINES: ClassicContentItem[] = [
  {
    id: 'wesley-novo-nascimento',
    kind: 'esboco',
    titlePt: 'O novo nascimento',
    originalTitle: 'The New Birth (Sermão 45)',
    author: 'John Wesley',
    authorYears: '1703–1791',
    work: 'Sermons on Several Occasions',
    reference: 'João 3:7',
    bookId: 'joa', chapter: 3, verse: 7,
    theme: 'Regeneração',
    introPt:
      'Wesley trata o novo nascimento e a justificação como as duas doutrinas fundamentais: a justificação é a obra que Deus faz por nós, perdoando os pecados; o novo nascimento é a obra que ele faz em nós, renovando a natureza caída. O sermão responde a três perguntas.',
    pointsPt: [
      'I. Por que é preciso nascer de novo? — O fundamento: nascemos em pecado, mortos espiritualmente, e sem vida nova não há entrada no reino de Deus.',
      'II. Como se nasce de novo? — Não por esforço humano, mas pela obra do Espírito Santo, recebida pela fé em Cristo.',
      'III. Quais são os frutos de quem nasceu de novo? — Fé viva, esperança, amor a Deus e ao próximo, e vitória sobre o pecado.',
    ],
    conclusionPt:
      'Examine-se: a mudança interior já aconteceu? Quem nasceu de Deus não se contenta com a forma da religião — busca a vida nova que só o Espírito dá.',
    supportRefs: ['João 3:3–8', 'Ezequiel 36:26–27', 'Tito 3:5', '1 João 5:4'],
  },
  {
    id: 'wesley-quase-cristao',
    kind: 'esboco',
    titlePt: 'O quase cristão',
    originalTitle: 'The Almost Christian (Sermão 2)',
    author: 'John Wesley',
    authorYears: '1703–1791',
    work: 'Sermons on Several Occasions',
    reference: 'Atos 26:28',
    bookId: 'ato', chapter: 26, verse: 28,
    theme: 'Conversão verdadeira',
    introPt:
      'Pregado em Oxford em 1741, este sermão contrasta o "quase cristão" de Agripa com o cristão de verdade. Muita gente tem a aparência sem ter a vida.',
    pointsPt: [
      'I. O que é o quase cristão — honesto nas relações, tem forma de piedade, usa os meios da graça, mas sem amor a Deus no coração.',
      'II. O que é o cristão de verdade — ama a Deus de todo o coração, ama o próximo como a si mesmo e vive pela fé no Filho de Deus.',
      'III. A diferença decisiva — não é o exterior, é o princípio interior: o amor que governa a vida.',
    ],
    conclusionPt:
      'A pergunta de Wesley continua atual: sou quase cristão, ou cristão por inteiro? A fé verdadeira se mostra no amor.',
    supportRefs: ['Atos 26:27–29', 'Mateus 22:37–40', 'Gálatas 2:20', '2 Timóteo 3:5'],
  },
  {
    id: 'wesley-salvacao-fe',
    kind: 'esboco',
    titlePt: 'Salvação pela fé',
    originalTitle: 'Salvation by Faith (Sermão 1)',
    author: 'John Wesley',
    authorYears: '1703–1791',
    work: 'Sermons on Several Occasions',
    reference: 'Efésios 2:8',
    bookId: 'efe', chapter: 2, verse: 8,
    theme: 'Graça e fé',
    introPt:
      'O primeiro sermão da coleção de Wesley: a salvação é dom de Deus, recebido pela fé, e alcança a vida inteira — do perdão à santidade.',
    pointsPt: [
      'I. O que é a fé que salva — não é só crer que Deus existe, é confiar em Cristo como Salvador pessoal.',
      'II. O que é a salvação pela fé — libertação da culpa do pecado, do poder do pecado e, por fim, da presença do pecado.',
      'III. Por que só pela fé — para que ninguém se glorie; toda a glória é da graça de Deus.',
    ],
    conclusionPt:
      'Se a salvação é dom, receba-a como dom: pela fé, hoje, sem tentar comprá-la com obras.',
    supportRefs: ['Efésios 2:8–10', 'Romanos 3:24–28', 'Romanos 5:1', 'Tito 3:5–7'],
  },
  {
    id: 'spurgeon-cristo-imutavel',
    kind: 'esboco',
    titlePt: 'Jesus Cristo, o mesmo ontem, hoje e eternamente',
    originalTitle: 'Jesus Christ Immutable (Sermão nº 848, 1869)',
    author: 'Charles H. Spurgeon',
    authorYears: '1834–1892',
    work: 'Metropolitan Tabernacle Pulpit',
    reference: 'Hebreus 13:8',
    bookId: 'heb', chapter: 13, verse: 8,
    theme: 'Cristo imutável',
    introPt:
      'Primeiro sermão de 1869: num mundo que muda, Spurgeon aponta para o Cristo que não muda — consolo para o crente e fundamento da fé.',
    pointsPt: [
      'I. Cristo é o mesmo na sua pessoa — o mesmo Deus e homem, ontem na cruz, hoje no trono, para sempre.',
      'II. Cristo é o mesmo nos seus ofícios — Profeta que ensina, Sacerdote que intercede, Rei que governa.',
      'III. Cristo é o mesmo no seu amor e poder — quem ele salvou ontem, salva hoje; a sua mão não encurtou.',
    ],
    conclusionPt:
      'Anos passam, circunstâncias mudam, sentimentos oscilam — Cristo não. Descanse nele neste ano como no passado.',
    supportRefs: ['Hebreus 13:8', 'Malaquias 3:6', 'Tiago 1:17', 'Salmo 102:27'],
  },
  {
    id: 'spurgeon-ganhar-almas',
    kind: 'esboco',
    titlePt: 'Ganhar almas',
    originalTitle: 'Soul-Winning (Sermão nº 850, 1869)',
    author: 'Charles H. Spurgeon',
    authorYears: '1834–1892',
    work: 'Metropolitan Tabernacle Pulpit',
    reference: 'Provérbios 11:30',
    bookId: 'pro', chapter: 11, verse: 30,
    theme: 'Evangelismo',
    introPt:
      'O fruto do justo é árvore de vida, e quem ganha almas é sábio. Spurgeon mostra que ganhar almas é obra de todo crente, não só do pregador.',
    pointsPt: [
      'I. Ganhar almas é a ocupação mais sábia — nenhuma sabedoria se compara a conduzir uma pessoa a Cristo.',
      'II. Quem pode ganhar almas — quem conhece o Salvador, ora pelos perdidos e fala com amor e verdade.',
      'III. Como se ganham almas — pela palavra, pelo exemplo, pela oração perseverante e pela dependência do Espírito.',
    ],
    conclusionPt:
      'Não espere um púlpito: a sua casa, o seu trabalho e a sua rua são o seu campo. Comece por uma alma.',
    supportRefs: ['Provérbios 11:30', 'Daniel 12:3', 'Tiago 5:20', '1 Coríntios 9:22'],
  },
  {
    id: 'spurgeon-salvacao-graca',
    kind: 'esboco',
    titlePt: 'Salvação inteiramente pela graça',
    originalTitle: 'Salvation Altogether by Grace (Sermão nº 703, 1866)',
    author: 'Charles H. Spurgeon',
    authorYears: '1834–1892',
    work: 'Metropolitan Tabernacle Pulpit',
    reference: '2 Timóteo 1:9',
    bookId: '2ti', chapter: 1, verse: 9,
    theme: 'Graça soberana',
    introPt:
      'Ele nos salvou e nos chamou não segundo as nossas obras, mas segundo o seu propósito e graça, dada em Cristo antes dos tempos eternos.',
    pointsPt: [
      'I. A doutrina do texto — salvação e chamado santo nascem do propósito de Deus, não do mérito humano.',
      'II. A graça é anterior às obras — foi dada em Cristo antes da fundação do mundo; ninguém a comprou.',
      'III. A graça produz santidade — o chamado é "santo": quem foi salvo pela graça vive em santidade, não em licença.',
    ],
    conclusionPt:
      'Se tudo é graça, toda a glória é de Deus — e o salvo responde com gratidão e vida santa.',
    supportRefs: ['2 Timóteo 1:9', 'Efésios 1:4–7', 'Tito 2:11–12', 'Romanos 11:6'],
  },
  {
    id: 'spurgeon-viuva-importuna',
    kind: 'esboco',
    titlePt: 'A viúva importuna e a oração perseverante',
    originalTitle: 'The Importunate Widow (Sermão nº 856, 1869)',
    author: 'Charles H. Spurgeon',
    authorYears: '1834–1892',
    work: 'Metropolitan Tabernacle Pulpit',
    reference: 'Lucas 18:1',
    bookId: 'luc', chapter: 18, verse: 1,
    theme: 'Oração',
    introPt:
      'Jesus contou a parábola para mostrar que devemos orar sempre e nunca desanimar. Spurgeon aplica a perseverança da viúva à vida de oração do crente.',
    pointsPt: [
      'I. A viúva não desistiu — voltou, insistiu, bateu de novo; a oração perseverante não é falta de fé, é fé em ação.',
      'II. O juiz injusto cedeu por cansaço — quanto mais o Pai justo ouvirá os seus escolhidos que clamam dia e noite.',
      'III. O perigo é desanimar — a demora de Deus não é recusa; é preparo da resposta e do coração.',
    ],
    conclusionPt:
      'Continue orando pelo que você já orou cem vezes. O céu não se cansa de ouvir quem não se cansa de clamar.',
    supportRefs: ['Lucas 18:1–8', '1 Tessalonicenses 5:17', 'Romanos 12:12', 'Salmo 40:1'],
  },
  {
    id: 'moody-pedra-removida',
    kind: 'esboco',
    titlePt: 'Pedras que precisam ser removidas',
    originalTitle: 'Stones to Be Rolled Away',
    author: 'D. L. Moody',
    authorYears: '1837–1899',
    work: 'Sermons, Addresses and Prayers',
    reference: 'João 11:39',
    bookId: 'joa', chapter: 11, verse: 39,
    theme: 'Fé e obstáculos',
    introPt:
      '"Tirai a pedra", disse Jesus diante do túmulo de Lázaro. Moody aplica: há pedras que nós mesmos precisamos remover para ver a glória de Deus.',
    pointsPt: [
      'I. A pedra da incredulidade — Marta cria na ressurreição futura, mas hesitava diante do túmulo presente.',
      'II. A pedra do pecado escondido — o que guardamos no escuro impede a vida nova de aparecer.',
      'III. A pedra da desobediência — Deus faz o milagre, mas manda a nós tirar a pedra: obediência vem antes da manifestação.',
    ],
    conclusionPt:
      'Qual é a pedra diante da sua vida? Tire-a hoje, em obediência, e veja o que Cristo faz.',
    supportRefs: ['João 11:38–44', 'Marcos 16:3–4', 'Isaías 57:14', 'Hebreus 12:1'],
  },
  {
    id: 'moody-que-farei',
    kind: 'esboco',
    titlePt: 'Que farei para me salvar?',
    originalTitle: 'What Must I Do to Be Saved?',
    author: 'D. L. Moody',
    authorYears: '1837–1899',
    work: 'Sermões evangelísticos',
    reference: 'Atos 16:31',
    bookId: 'ato', chapter: 16, verse: 31,
    theme: 'Salvação',
    introPt:
      'A pergunta do carcereiro de Filipos é a pergunta de todo coração despertado. A resposta de Paulo é simples e completa: crê no Senhor Jesus.',
    pointsPt: [
      'I. A pergunta certa — não "o que devo sentir?", mas "que farei?": a salvação se recebe por uma decisão de fé.',
      'II. A resposta certa — crer no Senhor Jesus Cristo: não em obras, não em rituais, numa Pessoa.',
      'III. A promessa certa — "serás salvo, tu e a tua casa": a fé que salva transforma também o lar.',
    ],
    conclusionPt:
      'Não adie a resposta. Quem crê em Cristo recebe perdão, paz e vida nova — hoje.',
    supportRefs: ['Atos 16:30–34', 'João 3:16', 'Romanos 10:9–10', 'Efésios 2:8'],
  },
  {
    id: 'edwards-pecadores-maos',
    kind: 'esboco',
    titlePt: 'Pecadores nas mãos de um Deus irado',
    originalTitle: 'Sinners in the Hands of an Angry God (1741)',
    author: 'Jonathan Edwards',
    authorYears: '1703–1758',
    work: 'Sermão pregado em Enfield, 8 de julho de 1741',
    reference: 'Deuteronômio 32:35',
    bookId: 'deu', chapter: 32, verse: 35,
    theme: 'Ira de Deus e arrependimento',
    introPt:
      'O sermão mais famoso do Grande Despertamento: nada mantém o pecador fora do inferno senão o mero prazer de Deus. Edwards mostra o perigo de quem está fora de Cristo — e termina com a porta da misericórdia aberta.',
    pointsPt: [
      'I. O texto — "o seu pé escorregará no tempo devido": o ímpio anda em terreno escorregadio, exposto a cair a qualquer momento.',
      'II. A observação — não há nada que mantenha os homens ímpios fora do inferno senão o mero prazer de Deus, provado em dez considerações.',
      'III. A aplicação — despertar os não convertidos: fuja da ira vindoura enquanto Cristo mantém aberta a porta da misericórdia.',
    ],
    conclusionPt:
      'A mão que sustenta hoje pode soltar amanhã. Não adie: fuja para Cristo enquanto a porta está aberta.',
    supportRefs: ['Deuteronômio 32:35', 'Salmo 73:18–19', 'João 3:18', 'Lucas 13:7'],
  },
  {
    id: 'finney-oracao-prevalecente',
    kind: 'esboco',
    titlePt: 'Oração que prevalece',
    originalTitle: 'Prevailing Prayer (Palestra IV)',
    author: 'Charles G. Finney',
    authorYears: '1792–1875',
    work: 'Lectures on Revivals of Religion (1835)',
    reference: 'Tiago 5:16',
    bookId: 'tia', chapter: 5, verse: 16,
    theme: 'Oração e avivamento',
    introPt:
      'Nas suas palestras sobre avivamento, Finney ensina que a oração que prevalece não é formalidade: é clamor com coração quebrantado e fé expectante.',
    pointsPt: [
      'I. Oração prevalecente nasce de sentimento profundo — quem vê a necessidade, clama; quem não sente, apenas recita.',
      'II. Oração prevalecente é específica e perseverante — pede algo definido e não larga até receber.',
      'III. Oração prevalecente anda com obediência — Deus ouve quem confessa, abandona o pecado e busca a sua vontade.',
    ],
    conclusionPt:
      'Avivamento começa no quarto de oração. Antes de pedir fogo sobre a igreja, deixe Deus acender o seu coração.',
    supportRefs: ['Tiago 5:16–18', 'Lucas 11:5–10', '2 Crônicas 7:14', 'Salmo 85:6'],
  },
  {
    id: 'finney-crescer-graca',
    kind: 'esboco',
    titlePt: 'Crescimento na graça',
    originalTitle: 'Growth in Grace (Palestra XXII)',
    author: 'Charles G. Finney',
    authorYears: '1792–1875',
    work: 'Lectures on Revivals of Religion (1835)',
    reference: '2 Pedro 3:18',
    bookId: '2pe', chapter: 3, verse: 18,
    theme: 'Santidade e crescimento',
    introPt:
      'A última palestra de Finney sobre avivamento: o convertido não pode parar no começo; a vida cristã é crescimento contínuo na graça e no conhecimento de Cristo.',
    pointsPt: [
      'I. Crescer é a lei da vida espiritual — o que não cresce, definha; a estagnação é sinal de doença.',
      'II. Cresce-se usando os meios — Palavra, oração, comunhão e obediência diária alimentam a nova vida.',
      'III. O alvo é Cristo — crescer "na graça e no conhecimento" é parecer-se cada vez mais com ele.',
    ],
    conclusionPt:
      'Não se contente com a fé de ontem. Busque hoje um passo a mais de santidade e intimidade com Deus.',
    supportRefs: ['2 Pedro 3:18', 'Efésios 4:15', 'Colossenses 1:10', 'Filipenses 3:13–14'],
  },
  {
    id: 'spurgeon-coracao-aberto',
    kind: 'esboco',
    titlePt: 'Coração aberto para o grande Salvador',
    originalTitle: 'Open Heart for the Great Savior (Sermão nº 669, 1865)',
    author: 'Charles H. Spurgeon',
    authorYears: '1834–1892',
    work: 'Metropolitan Tabernacle Pulpit',
    reference: 'João 1:12',
    bookId: 'joa', chapter: 1, verse: 12,
    theme: 'Receber a Cristo',
    introPt:
      'A todos quantos o receberam, deu-lhes o poder de serem feitos filhos de Deus. Spurgeon mostra o que é receber Cristo de coração aberto.',
    pointsPt: [
      'I. Receber é mais que admirar — muitos elogiam Jesus de longe; filhos de Deus são os que o recebem.',
      'II. Receber é crer no seu nome — confiar em quem ele é e no que ele fez, sem reservas.',
      'III. Quem recebe, recebe também o direito — adoção, perdão e vida nova são dom de quem abre a porta.',
    ],
    conclusionPt:
      'Cristo não força a entrada: ele bate. Abra o coração hoje e receba o Salvador por inteiro.',
    supportRefs: ['João 1:12–13', 'Apocalipse 3:20', 'Romanos 8:15–17', 'Gálatas 4:4–7'],
  },
];

export const CLASSIC_STUDIES: ClassicContentItem[] = [
  {
    id: 'torrey-deus-espirito',
    kind: 'estudo',
    titlePt: 'O que a Bíblia ensina sobre Deus: Deus é Espírito',
    originalTitle: 'What the Bible Teaches — God as Spirit',
    author: 'R. A. Torrey',
    authorYears: '1856–1928',
    work: 'What the Bible Teaches (1898)',
    reference: 'João 4:24',
    bookId: 'joa', chapter: 4, verse: 24,
    theme: 'Doutrina de Deus',
    introPt:
      'O método de Torrey é indutivo: reunir o que a Bíblia diz sobre um tema e declarar, com exatidão, o que ela ensina. O primeiro estudo trata da natureza de Deus.',
    pointsPt: [
      'Proposição 1 — Deus é Espírito: não é matéria, não está limitado a lugar nem a forma (Jo 4:24; Lc 24:39).',
      'Proposição 2 — Como Espírito, Deus é invisível aos olhos naturais, mas se revela a quem o busca (Cl 1:15; 1Tm 1:17).',
      'Proposição 3 — Sendo Espírito, Deus deve ser adorado em espírito e em verdade, não só com rituais externos (Jo 4:23–24).',
    ],
    conclusionPt:
      'Adoração verdadeira nasce do coração regenerado, guiado pela verdade da Palavra — não do lugar nem da forma.',
    supportRefs: ['João 4:23–24', 'Colossenses 1:15', '1 Timóteo 1:17', 'Salmo 139:7–10'],
  },
  {
    id: 'torrey-justificacao',
    kind: 'estudo',
    titlePt: 'O que a Bíblia ensina sobre a justificação',
    originalTitle: 'What the Bible Teaches — Justification',
    author: 'R. A. Torrey',
    authorYears: '1856–1928',
    work: 'What the Bible Teaches (1898)',
    reference: 'Romanos 5:1',
    bookId: 'rom', chapter: 5, verse: 1,
    theme: 'Salvação',
    introPt:
      'Torrey reúne as passagens sobre justificação e mostra que ela é ato de Deus que declara justo o pecador que crê em Cristo.',
    pointsPt: [
      'Proposição 1 — A justificação é pela fé, não pelas obras da lei (Rm 3:28; Gl 2:16).',
      'Proposição 2 — O fundamento é o sangue de Cristo: Deus é justo e justificador de quem crê (Rm 3:25–26; Rm 5:9).',
      'Proposição 3 — O fruto é paz com Deus e acesso à graça, com esperança da glória (Rm 5:1–2).',
    ],
    conclusionPt:
      'Quem foi justificado não vive tentando merecer aceitação: vive a partir dela, em paz e gratidão.',
    supportRefs: ['Romanos 5:1–2', 'Romanos 3:24–28', 'Gálatas 2:16', 'Filipenses 3:9'],
  },
  {
    id: 'torrey-novo-nascimento',
    kind: 'estudo',
    titlePt: 'O que a Bíblia ensina sobre o novo nascimento',
    originalTitle: 'What the Bible Teaches — The New Birth',
    author: 'R. A. Torrey',
    authorYears: '1856–1928',
    work: 'What the Bible Teaches (1898)',
    reference: 'João 3:3',
    bookId: 'joa', chapter: 3, verse: 3,
    theme: 'Regeneração',
    introPt:
      'Sem nascer de novo, ninguém pode ver o reino de Deus. Torrey organiza o ensino bíblico sobre a regeneração em proposições claras.',
    pointsPt: [
      'Proposição 1 — O novo nascimento é necessidade universal: religião, moralidade e conhecimento não substituem vida nova (Jo 3:3–7).',
      'Proposição 2 — É obra do Espírito Santo por meio da Palavra (Jo 3:5–8; Tg 1:18; 1Pe 1:23).',
      'Proposição 3 — Produz nova criatura: quem está em Cristo é nova criação, com desejos e direção novos (2Co 5:17).',
    ],
    conclusionPt:
      'A pergunta não é "sou religioso?", mas "nasci de novo?". A vida nova se reconhece pelos frutos.',
    supportRefs: ['João 3:3–8', '2 Coríntios 5:17', 'Tito 3:5', '1 Pedro 1:23'],
  },
  {
    id: 'murray-permanecer-cristo',
    kind: 'estudo',
    titlePt: 'Permanecer em Cristo',
    originalTitle: 'Abide in Christ (1882)',
    author: 'Andrew Murray',
    authorYears: '1828–1917',
    work: 'Abide in Christ',
    reference: 'João 15:4',
    bookId: 'joa', chapter: 15, verse: 4,
    theme: 'Vida devocional',
    introPt:
      'Murray escreveu meditações diárias sobre a videira e os ramos: a vida cristã frutífera não é esforço isolado, é permanência contínua em Cristo.',
    pointsPt: [
      'I. A união é real — como o ramo na videira, o crente está ligado a Cristo e recebe dele a vida.',
      'II. A permanência é diária — confiar, obedecer e descansar nele, não só em momentos de culto.',
      'III. O fruto é consequência — quem permanece, frutifica; separado dele, nada pode fazer.',
    ],
    conclusionPt:
      'Antes de buscar fruto, busque permanência. A seiva faz o trabalho que o esforço sozinho não faz.',
    supportRefs: ['João 15:1–8', 'Colossenses 2:6–7', 'Gálatas 2:20', '1 João 2:28'],
  },
  {
    id: 'murray-escola-oracao',
    kind: 'estudo',
    titlePt: 'Com Cristo na escola da oração: a condição que tudo abrange',
    originalTitle: 'With Christ in the School of Prayer — Lição XXI',
    author: 'Andrew Murray',
    authorYears: '1828–1917',
    work: 'With Christ in the School of Prayer',
    reference: 'João 15:7',
    bookId: 'joa', chapter: 15, verse: 7,
    theme: 'Oração',
    introPt:
      '"Se permanecerdes em mim, e as minhas palavras permanecerem em vós, pedireis o que quiserdes, e vos será feito." Murray mostra que promessa e condição andam juntas.',
    pointsPt: [
      'I. A promessa é ilimitada — "pedireis o que quiserdes": Deus não economiza na promessa.',
      'II. A condição é uma só e abrange tudo — permanecer em Cristo e deixar a Palavra dele permanecer em nós.',
      'III. A oração não respondida aponta primeiro para a condição — antes de duvidar da promessa, examine a permanência.',
    ],
    conclusionPt:
      'O segredo da oração eficaz não é uma técnica: é uma vida em Cristo, da qual os pedidos nascem alinhados com o Pai.',
    supportRefs: ['João 15:7', 'João 14:13–14', '1 João 5:14–15', 'Salmo 37:4'],
  },
  {
    id: 'spurgeon-devocional-descanso',
    kind: 'estudo',
    titlePt: 'Manhã e Noite: o descanso prometido',
    originalTitle: 'Morning and Evening (1865–1868)',
    author: 'Charles H. Spurgeon',
    authorYears: '1834–1892',
    work: 'Morning and Evening: Daily Readings',
    reference: 'Josué 5:12',
    bookId: 'jos', chapter: 5, verse: 12,
    theme: 'Devocional',
    introPt:
      'O devocional diário de Spurgeon traz uma leitura para a manhã e outra para a noite de cada dia do ano — 732 leituras curtas ancoradas num versículo.',
    pointsPt: [
      'I. As peregrinações cansativas de Israel terminaram — o maná cessou porque a terra prometida chegou.',
      'II. Deus troca a provisão do deserto pela abundância da terra — cada estação tem o cuidado próprio de Deus.',
      'III. O descanso prometido é real — quem crê entra no descanso que Deus preparou.',
    ],
    conclusionPt:
      'Se o maná de ontem cessou, não desespere: pode ser sinal de que você chegou à terra da promessa.',
    supportRefs: ['Josué 5:10–12', 'Hebreus 4:9–11', 'Mateus 11:28', 'Salmo 95:11'],
  },
  {
    id: 'moody-bencao-perdao',
    kind: 'estudo',
    titlePt: 'A bênção dos pecados perdoados',
    originalTitle: 'The Blessing of Sins Forgiven (Short Talks)',
    author: 'D. L. Moody',
    authorYears: '1837–1899',
    work: 'Short Talks (1900)',
    reference: 'Salmo 32:1',
    bookId: 'sal', chapter: 32, verse: 1,
    theme: 'Perdão',
    introPt:
      '"Bem-aventurado aquele cuja transgressão é perdoada." Moody afirma que não há bênção maior deste lado do céu do que ter os pecados perdoados.',
    pointsPt: [
      'I. Deus lança os pecados nas profundezas do mar — perdoados por completo, não guardados para cobrança futura (Mq 7:19).',
      'II. Deus apaga as transgressões como a nuvem — o registro é removido, não apenas coberto (Is 44:22).',
      'III. O perdoado vive livre — a consciência limpa devolve alegria, oração e coragem para servir.',
    ],
    conclusionPt:
      'Não carregue o que Deus já lançou no fundo do mar. Receba o perdão e viva como perdoado.',
    supportRefs: ['Salmo 32:1–2', 'Miqueias 7:18–19', 'Isaías 44:22', '1 João 1:9'],
  },
  {
    id: 'moody-sete-andares',
    kind: 'estudo',
    titlePt: 'Os sete "andares" de Efésios',
    originalTitle: 'The Seven Walks of Ephesians (Short Talks)',
    author: 'D. L. Moody',
    authorYears: '1837–1899',
    work: 'Short Talks (1900)',
    reference: 'Efésios 4:1',
    bookId: 'efe', chapter: 4, verse: 1,
    theme: 'Vida cristã prática',
    introPt:
      'Moody reúne as exortações de Efésios sobre "andar": a vida cristã descrita como caminhada diária, passo a passo.',
    pointsPt: [
      'I. Andar digno da vocação — humildade, mansidão e paciência com os irmãos (Ef 4:1–3).',
      'II. Não andar como os gentios — abandonar a velha maneira de viver e vestir o novo homem (Ef 4:17–24).',
      'III. Andar em amor, como filhos da luz e com sabedoria — aproveitando o tempo e cheios do Espírito (Ef 5:2, 8, 15–18).',
    ],
    conclusionPt:
      'A fé se prova no andar de segunda a sábado. Examine hoje o seu passo: digno, luminoso e sábio?',
    supportRefs: ['Efésios 4:1–3', 'Efésios 5:2', 'Efésios 5:8', 'Efésios 5:15–18'],
  },
  {
    id: 'nave-estudo-fe',
    kind: 'estudo',
    titlePt: 'Estudo temático: a fé',
    originalTitle: "Nave's Topical Bible — Faith",
    author: 'Orville J. Nave',
    authorYears: '1841–1917',
    work: "Nave's Topical Bible (1896)",
    reference: 'Hebreus 11:1',
    bookId: 'heb', chapter: 11, verse: 1,
    theme: 'Tema bíblico',
    introPt:
      'Nave passou 14 anos reunindo mais de 20 mil temas bíblicos com suas referências. Este estudo segue o tema "fé" pelas passagens principais.',
    pointsPt: [
      'I. O que é a fé — certeza das coisas que se esperam e convicção de fatos que não se veem (Hb 11:1).',
      'II. A fé vem pelo ouvir a Palavra de Deus (Rm 10:17) e é dom da graça, não mérito (Ef 2:8).',
      'III. A fé viva age — sem obras é morta; os heróis de Hebreus 11 creram e obedeceram.',
    ],
    conclusionPt:
      'Alimente a fé ouvindo a Palavra e exercite-a obedecendo: fé que não anda, adoece.',
    supportRefs: ['Hebreus 11:1–6', 'Romanos 10:17', 'Tiago 2:17–26', 'Marcos 11:22–24'],
  },
  {
    id: 'easton-estudo-oracao',
    kind: 'estudo',
    titlePt: 'Estudo temático: a oração',
    originalTitle: "Easton's Bible Dictionary — Prayer",
    author: 'M. G. Easton',
    authorYears: '1823–1894',
    work: "Illustrated Bible Dictionary (1897)",
    reference: 'Filipenses 4:6',
    bookId: 'fil', chapter: 4, verse: 6,
    theme: 'Tema bíblico',
    introPt:
      'O dicionário bíblico de Easton resume o ensino das Escrituras sobre a oração: comunhão com Deus que envolve adoração, confissão, gratidão e súplica.',
    pointsPt: [
      'I. Oração é comunhão, não só pedido — inclui adoração, confissão, ações de graças e intercessão.',
      'II. Ora-se em nome de Jesus e segundo a vontade de Deus, com fé e perseverança (Jo 14:13; 1Jo 5:14).',
      'III. A oração troca ansiedade por paz — apresente tudo a Deus e a paz dele guarda o coração (Fp 4:6–7).',
    ],
    conclusionPt:
      'Não ande ansioso por coisa alguma: transforme cada preocupação em oração, com gratidão.',
    supportRefs: ['Filipenses 4:6–7', 'Mateus 6:9–13', '1 Tessalonicenses 5:17–18', 'Tiago 5:16'],
  },
  {
    id: 'finney-avivamento',
    kind: 'estudo',
    titlePt: 'O que é um avivamento?',
    originalTitle: 'What a Revival of Religion Is (Palestra I)',
    author: 'Charles G. Finney',
    authorYears: '1792–1875',
    work: 'Lectures on Revivals of Religion (1835)',
    reference: 'Salmo 85:6',
    bookId: 'sal', chapter: 85, verse: 6,
    theme: 'Avivamento',
    introPt:
      'Finney abre suas palestras definindo avivamento: não é milagre isolado nem emoção passageira, mas renovação da vida espiritual da igreja pelos meios que Deus ordenou.',
    pointsPt: [
      'I. Avivamento é renovação da vida — cristãos despertados do sono espiritual, com convicção de pecado e fome de Deus.',
      'II. Avivamento usa meios — pregação da verdade, oração prevalecente e obediência; Deus abençoa o uso dos meios.',
      'III. Avivamento frutifica — conversões, santidade e amor renovado marcam a igreja avivada.',
    ],
    conclusionPt:
      '"Não nos tornarás a vivificar?" A oração do salmista é o começo: peça, busque e use os meios.',
    supportRefs: ['Salmo 85:6', 'Habacuque 3:2', 'Atos 2:41–47', '2 Crônicas 7:14'],
  },
  {
    id: 'wesley-meios-graca',
    kind: 'estudo',
    titlePt: 'Os meios da graça',
    originalTitle: 'The Means of Grace (Sermão 16)',
    author: 'John Wesley',
    authorYears: '1703–1791',
    work: 'Sermons on Several Occasions',
    reference: 'Malaquias 3:7',
    bookId: 'mal', chapter: 3, verse: 7,
    theme: 'Disciplinas espirituais',
    introPt:
      'Wesley ensina que Deus ordenou meios pelos quais comunica a sua graça — e que desprezá-los é desprezar o canal, não confiar mais em Deus.',
    pointsPt: [
      'I. Os meios ordenados — oração, leitura e audição da Palavra, ceia do Senhor, comunhão e jejum.',
      'II. Os meios não têm poder em si — o poder é de Deus; os meios são canais, não fontes.',
      'III. Use os meios esperando a graça — quem busca Deus nos caminhos dele, encontra-o neles.',
    ],
    conclusionPt:
      'Não espere crescimento sem alimento. Volte hoje aos meios simples: Palavra, oração e comunhão.',
    supportRefs: ['Malaquias 3:7', 'Atos 2:42', 'Lucas 11:9–10', 'Hebreus 10:25'],
  },
];

/** Item do dia (determinístico): esboço e estudo alternam pelo dia do ano. */
export function classicContentOfDay(date = new Date()): ClassicContentItem {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  const pool = [...CLASSIC_SERMON_OUTLINES, ...CLASSIC_STUDIES];
  return pool[day % pool.length];
}
