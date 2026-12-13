/**
 * Fase 4 do comentário clássico, lote 2 (parte A) — João 1:19–51.
 *
 * Completa João 1 nos cinco comentaristas já presentes no app
 * (Matthew Henry, Adam Clarke, Jamieson-Fausset-Brown, Albert
 * Barnes e John Wesley). Todos já cobriam João 1:1–18; nenhuma
 * seção existente é repetida aqui. Os recortes seguem as seções
 * do próprio comentário quando existem (Henry condensado:
 * 19–28 / 29–36 / 37–42 / 43–51; Clarke, pelo sumário do
 * capítulo, agrupado em 19–28 / 29–34 / 35–42 / 43–51; JFB:
 * "testemunho do Batista" 19–36 e "primeira reunião de
 * discípulos" 37–51, subdivididos nos mesmos marcos). Barnes e
 * Wesley comentam versículo a versículo, sem seções próprias;
 * neles usam-se os mesmos marcos narrativos. Cobertura contínua
 * de 19 a 51, sem buracos nem sobreposição dentro do mesmo autor.
 *
 * Fontes (originais em inglês em domínio público, páginas do
 * capítulo abertas e conferidas em 13 dez 2026):
 * - Matthew Henry (1662–1714), comentário CONDENSADO —
 *   BibleStudyTools, transcrição do condensado:
 *   https://www.biblestudytools.com/commentaries/matthew-henry-concise/john/1.html
 *   A tradução da CPAD é protegida e não foi copiada nem consultada.
 * - Adam Clarke (1762–1832), "Commentary on the Bible" (edição
 *   de 1831) — Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/clarke/joh001.htm
 * - Jamieson, Fausset e Brown (1871), "Commentary Critical and
 *   Explanatory on the Whole Bible" (em João, o autor da seção é
 *   David Brown) — Internet Sacred Text Archive (edição
 *   eletrônica do CCEL declarada domínio público):
 *   https://archive.sacred-texts.com/bib/cmt/jfb/joh001.htm
 * - Albert Barnes (1798–1870), "Notes on the Bible" (1834) —
 *   Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/barnes/joh001.htm
 * - John Wesley (1703–1791), "Notas Explicativas" sobre o NT
 *   (1755) — CCEL:
 *   https://www.ccel.org/ccel/wesley/notes.i.v.ii.html
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida (CPAD, SBB ou edições
 * modernas não foram copiadas nem consultadas). Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Integrado ao app em classicCommentary.ts (lote 2 da Fase 4).
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4B_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Matthew Henry — comentário condensado (seções próprias)
  // ============================================================
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      'João declara não ser o Cristo, então esperado e aguardado. Veio no espírito e no poder de Elias, mas não era a pessoa de Elias; nem era aquele Profeta de quem Moisés disse que o Senhor levantaria dentre os irmãos, semelhante a ele — e menos ainda um profeta como o que eles esperavam, que os livrasse dos romanos. Deu de si mesmo um relato capaz de despertá-los a ouvi-lo: batizava o povo com água como profissão de arrependimento e sinal exterior das bênçãos espirituais que seriam conferidas pelo Messias, o qual já estava no meio deles, embora não o conhecessem, e a quem João se julgava indigno de prestar o serviço mais humilde.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 36,
    textPt:
      'João viu Jesus vindo a ele e o apontou como o Cordeiro de Deus. O cordeiro pascal — no sangue derramado e aspergido, na carne assada e comida e em todas as circunstâncias da ordenança — representava a salvação dos pecadores pela fé em Cristo; e os cordeiros de manhã e tarde só podem referir-se a Cristo morto como sacrifício para nos redimir pelo seu sangue. Pregador do arrependimento, João mandou os seguidores buscarem o perdão só em Jesus e na sua morte. Ele tira o pecado do mundo e compra perdão para todos os que se arrependem e creem: se tira o pecado do mundo, por que não o meu? Deus poderia ter tirado o pecado tirando o pecador, como fez com o mundo antigo; aqui faz o Filho oferta pelo pecado por nós. Ver Jesus tirando o pecado deve gerar ódio ao pecado: não seguremos o que o Cordeiro veio tirar.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 37, verseEnd: 42,
    textPt:
      'O argumento mais forte e prevalecente junto a uma alma despertada para seguir a Cristo é que só ele tira o pecado. Qualquer comunhão que haja entre a nossa alma e Cristo, é ele quem começa a conversa: “Que buscais?” — pergunta que todos devemos fazer a nós mesmos ao começar a segui-lo: buscamos o favor de Deus e a vida eterna? Ele convida a vir sem demora; o “agora” de 2 Coríntios 6:2 vale onde quer que estejamos. Devemos trabalhar pelo bem espiritual dos nossos parentes e procurar trazê-los a ele, como André fez com o irmão. E os que vêm a Cristo devem vir com resolução firme de serem constantes para com ele, como uma pedra, sólidos e firmes — e é pela graça dele que assim o são.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 43, verseEnd: 51,
    textPt:
      'Vejamos a natureza do verdadeiro cristianismo: é seguir a Jesus, dedicar-nos a ele e andar nos seus passos. Observemos a objeção de Natanael: quem deseja aproveitar a palavra de Deus deve guardar-se de preconceitos contra lugares ou denominações, examinar por si mesmo, e às vezes achará bem onde não esperava nenhum. Muitos são afastados da religião por preconceitos irrazoáveis; o melhor modo de remover noções falsas é fazer a prova. Em Natanael não havia dolo: a profissão não era hipócrita, ele era íntegro e piedoso de verdade. Cristo sabe o que os homens são de fato — sabe ele quem somos? Desejemos ser israelitas de verdade, sem dolo. Jesus testemunhou o que se passou debaixo da figueira: provavelmente Natanael orava fervorosamente, buscando direção quanto à Esperança de Israel, onde nenhum olho humano o observava. Por Cristo temos comunhão com os santos anjos, e céu e terra se reconciliam nele.',
  },

  // ============================================================
  // Adam Clarke — sumário do capítulo agrupado
  // ============================================================
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      'Clarke lê a confissão de João como renúncia de si mesmo, para que Jesus seja tudo em tudo: honrado por Deus, ele sabia nada ter senão o que recebera — quem usa os dons de Deus para alimentar orgulho será despojado dos bens em que confia. João não era Elias em pessoa, mas veio no espírito e poder dele, proclamando a necessidade de reforma. Quanto ao batismo: prosélitos eram batizados e circuncidados, sempre por ordenança do Sinédrio ou diante de três magistrados, e nenhum judeu era batizado, pois já nascia na aliança. Ao admitir os judeus em geral, João alterou essencialmente o costume; o Sinédrio concluiu que só o profeta, Elias ou o Messias teria tal autoridade. Ele usava a forma comum, mas dirigia os batizados a outro fim: arrepender-se e crer no Messias, que já habitava na Judeia.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 34,
    textPt:
      '“Eis o Cordeiro de Deus” alude a Isaías 53:7: Jesus é o verdadeiro Sacrifício designado por Deus, do qual os oferecidos diariamente no templo, e sobretudo o cordeiro pascal, eram só tipos. Todos os cordeiros anteriores foram fornecidos por homens; este foi providenciado por Deus, único sacrifício suficiente pelo pecado do mundo. Difere em três aspectos: é o Cordeiro de Deus, o mais eficaz; fez expiação de verdade, carregando o pecado para longe, enquanto os outros só o faziam representativamente; e carregou o pecado do mundo, não só do povo judeu. João não conhecia o Senhor pessoalmente — nada estranho, tendo passado trinta anos nas montanhas de Hebrom enquanto Jesus vivia em privacidade em Nazaré. E quem o enviara lhe falara por inspiração imediata: só proclama Jesus quem tem comunhão contínua com Deus.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 35, verseEnd: 42,
    textPt:
      'Dos dois discípulos, um era André e o outro, muito provavelmente, o próprio João, que esconde o nome onde pudesse receber honra. “Olhando para Jesus” é contemplá-lo com atenção firme: quem deseja descobrir as excelências do Cordeiro deve olhar assim — à primeira vista parece só um homem; com mais atenção, é Deus manifestado em carne, fazendo expiação pelo pecado do mundo. Ao repeti-lo aos discípulos, João os dirigia a Jesus como sacrifício e como mestre completo da verdade celestial; e eles seguiram sem demora — “leitor, não percas outro momento”. “Vinde e vede”: onde Cristo habita? Não no tumulto dos negócios nem nos prazeres do mundo, mas no seu templo, na oração secreta e no espírito humilde e contrito. E André achou primeiro o irmão: quem achou Jesus não quer comer o pão sozinho, e a primeira atenção deve ser a própria casa.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 43, verseEnd: 51,
    textPt:
      'Natanael é provavelmente Bartolomeu: os evangelistas que nomeiam Bartolomeu nada dizem de Natanael, e João, que fala de Natanael, nada diz de Bartolomeu; Bartolomeu significa “filho de Tolomeu”, podendo Natanael ser o nome próprio; e João o coloca entre os apóstolos (João 21:2). “Pode vir alguma coisa boa de Nazaré?” — Pearce supõe eco de Jeremias 33:14–15, o Renovo de justiça: não Nazaré, mas Belém seria o lugar do nascimento do Messias; ou Nazaré era tão abandonada que a maldade virara provérbio. “Vem e vê”: quem examina candidamente as evidências da religião de Cristo se tornará infalivelmente crente. Debaixo da figueira — “a” figueira, lugar habitual de retiro — provavelmente orava pela salvação de Israel: é consolo do sincero que Deus conhece o seu coração. E o céu aberto é expressão figurada: revelação abundante e intercâmbio perpétuo entre céu e terra por meio de Cristo, sem referência necessária à visão de Jacó.',
  },

  // ============================================================
  // Jamieson, Fausset e Brown — em João, David Brown
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      'Brown abre aqui “o testemunho do Batista a Cristo” (19–36). “Os judeus” são os chefes da nação, os membros do Sinédrio — sentido peculiar em que o evangelista parece usar sempre o termo. A confissão de João é notável: enquanto muitos estavam prontos a aclamá-lo como o Cristo, ele não deu o menor fundamento a tais ideias, nem lhes deu acolhimento. “Elias” seria Elias em pessoa; “aquele profeta”, anunciado em Deuteronômio 18:15, sobre o qual pareciam não concordar se era o mesmo que o Messias ou não. “Por que batizas, então?” — pensando que ele recusava qualquer ligação especial com o reino do Messias, exigem o seu direito de reunir discípulos pelo batismo. “Está um entre vós” deve ter sido dito depois do batismo de Cristo, possivelmente logo depois da tentação. E “Betabara” deve ler-se antes “Betânia”, segundo quase todos os melhores e mais antigos manuscritos — não a Betânia de Lázaro, mas outra do mesmo nome, além do Jordão.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 36,
    textPt:
      'Jesus vinha, provavelmente, fresco da tentação; e João, tomado de sublime inspiração, diz: “Eis o Cordeiro de Deus” — a única oferta ordenada e dada por Deus. “Que tira” é também “que toma sobre si”: aplicada ao pecado, a palavra é ser responsável pela culpa dele e levá-lo embora. “O pecado”, no singular, marca o fardo coletivo; “do mundo”, não só de Israel: onde quer que viva um pecador, afundando sob esse fardo, achará neste Cordeiro um ombro igual ao peso. João “não o conhecia”: vivendo apartados, um em Nazaré e outro no deserto — para evitar aparência de conluio —, só sabia que o Mestre se mostraria; o sinal era a descida visível do Espírito. No dia seguinte, fixando os olhos em Jesus, repete a proclamação em termos idênticos, sem outra palavra: suave insinuação para irem atrás dele — como fizeram.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 1, verseStart: 37, verseEnd: 42,
    textPt:
      'Começa a “primeira reunião de discípulos” (37–51). “Que buscais?” é pergunta gentil e cativante, notável como a primeira palavra pública do Redentor. “Vinde e vede” é a segunda palavra, ainda mais cativante. A décima hora são quatro da tarde, pelo cômputo judaico, mencionada para mostrar por que ficaram o resto do dia com ele. Um dos dois era André; o outro, sem dúvida, o próprio evangelista, cuja sensibilidade se mostra neste contato — lembra até a hora —, mas que não relata as conversas pelas quais foi ligado ao Senhor por toda a vida. “Achamos o Messias”: a preparação dos corações simples sob o ministério do Batista fez obra rápida dessa convicção, enquanto outros hesitaram até a dúvida endurecer — assim é ainda. André trouxe o irmão a Jesus: felizes os irmãos que assim fazem um ao outro.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 1, verseStart: 43, verseEnd: 51,
    textPt:
      '“Segue-me”, dito a Filipe, é o primeiro chamado expresso; os três anteriores tinham vindo espontaneamente. “Filho de José” é o modo corrente de falar. “Pode vir alguma coisa boa de Nazaré?” — lembrando talvez Belém como lugar predito do nascimento do Messias, a pergunta nasceu de mero temor de engano em assunto tão vital. “Vem e vê” é nobre remédio contra opiniões preconcebidas. “Israelita de verdade, em quem não há dolo”: não só não hipócrita, mas com simplicidade sem dolo, pronto a seguir a verdade, como Samuel: “Fala, Senhor, que o teu servo ouve”. Debaixo da figueira, lugar de oração, ele provavelmente derramara a alma pedindo um sinal para o bem — e agora o tem. “Filho de Deus” denota a pessoa, “Rei de Israel” o ofício. E a chave do dito final é a visão de Jacó: o Filho do homem é a verdadeira Escada entre céu e terra.',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      'A fama de João chegara a Jerusalém e a nação parecia supor que ele fosse o Messias; o grande conselho julgou dever inquirir. “Não sou o Cristo” prova que João não era impostor: com multidões prontas a crê-lo, um impostor teria aproveitado o sentimento público e formado um grande partido; ele viera só como precursor. É marca do verdadeiro ministro depor as honras aos pés de Jesus e manter-se atrás. Os fariseus são mencionados por alusão incidental que não ocorreria a um impostor: tenazes de ritos, guardavam as cerimônias; batizar um judeu era mudança de costume, e perguntavam com que autoridade ele a fazia. João não se dignou declarar a autoridade: mudanças maiores viriam, e o poder sairia das mãos deles. O Messias já estava entre o povo, indistinto na multidão: há grande excelência obscura, e Jesus pode estar perto sem ser conhecido. Desatar a correia da sandália era ofício de servo: João, honrado por milhares, diz-se indigno do ofício mais humilde para o Jesus então desconhecido.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 36,
    textPt:
      'Um cordeiro era comido na Páscoa, em memória da libertação do Egito; oferecido manhã e tarde no templo; o Messias fora predito como cordeiro levado ao matadouro; e o cordeiro era emblema de mansidão. Por todas essas razões juntas Jesus foi chamado o Cordeiro: inocente, sacrifício pelo pecado — a substância da oferta diária — e o representado pela Páscoa, desviando a ira de Deus. “Que tira” denota carregar os pecados do mundo: ele tira o pecado carregando os sofrimentos que Deus designou para mostrar o seu senso do mal do pecado, magnificando a lei e tornando consistente com ela o perdão. “Do mundo”: de toda a humanidade, judeu e gentio. João não tinha conhecimento pessoal de Jesus — um nas montanhas da Judeia, outro em Nazaré —, o que prova que não havia conluio. O sinal infalível seria o Espírito descer e pousar sobre ele; e a voz do céu declarou que ele é o Filho de Deus.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 1, verseStart: 37, verseEnd: 42,
    textPt:
      'Os dois tinham sido discípulos de João, cujo ofício era apontar o Messias; feito isso, deixaram o mestre e seguiram Jesus. João era sincero, não desejava formar partido nem seita — o objeto dos ministros não deve ser construir os próprios interesses. E devemos deixar tudo e seguir Jesus sem demora, ainda que aos olhos do mundo ele pareça pobre e desprezado. “Que buscais?” não foi dito para obter informação nem como repreensão, mas como inquérito bondoso: Jesus atende às primeiras inclinações da alma, e os ministros devem ser acessíveis e ternos com quem inquire o caminho da vida. “Onde moras?” significava desejo de instrução, sem interrompê-lo — a religião ensina verdadeira polidez. “Vinde e vede”: ele não os adiou. André contou primeiro ao irmão: é da natureza da religião buscar os amigos para lhes dizer que um Salvador foi achado. Cefas é pedra, firmeza que Pedro mostraria depois; “Jonas”, pomba, talvez nome de timidez trocado por constância.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 1, verseStart: 43, verseEnd: 51,
    textPt:
      'Achar Filipe não é o chamamento para apóstolos, que se deu junto ao mar de Tiberíades, mas o convencimento de que Jesus era o Cristo; Mateus registra o chamamento apostólico, sem contradição. O caráter de Nazaré era proverbialmente mau: Natanael julgou por preconceito, não por exame de evidência, como muitos fazem com a religião. “Vem e vê” foi a melhor resposta: examinar por si mesmo. “Israelita de verdade” é quem o é não só por nascimento, mas digno do nome; “sem dolo” é sem engano ou hipocrisia — não sem pecado, mas sincero e reto. Debaixo da figueira, provavelmente lugar de oração, Jesus conheceu os pensamentos secretos dele: ele vê o que se faz em segredo, sobretudo nas devoções privadas, e por elas julga o caráter. “Filho de Deus”, na boca de Natanael, significava o Messias; o caso é aduzido como evidência de que Jesus era o Cristo, pois o objeto de João era reunir tais evidências. “Céu aberto” é expressão figurada, com alusão à escada de Jacó: Natanael teria evidência da proteção dos anjos sobre Jesus.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas (notas esparsas, por versículo)
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      '“Os judeus” que enviaram sacerdotes e levitas eram provavelmente o grande conselho. “Não sou o Cristo” — porque muitos supunham que ele fosse. “És tu Elias?” Ele não era aquele Elias, o tisbita, de quem falavam; “és tu o profeta”, aquele de quem Moisés fala em Deuteronômio 18:15? “Eu sou a voz”: como se dissesse — longe de ser o Cristo, ou mesmo Elias, não sou senão uma voz, um som que, logo que exprimiu o pensamento de que é sinal, morre no ar e não é mais conhecido. Os enviados eram dos fariseus, peculiarmente tenazes dos costumes antigos e ciumentos de qualquer inovação, a menos que o inovador tivesse provas incontestáveis de autoridade divina. “Por que batizas, então?” — sem comissão do Sinédrio? E não só gentios, sempre batizados antes da circuncisão, mas também judeus? João batizava para preparar para o Messias e mostrar que judeus e gentios devem ser prosélitos de Cristo, pois todos precisam ser lavados dos pecados.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 36,
    textPt:
      '“Eis o Cordeiro”: inocente; para ser oferecido; profetizado por Isaías 53:7; tipificado pelo cordeiro pascal e pelo sacrifício diário. “Cordeiro de Deus”: aquele que Deus deu, aprova e aceita. “Que tira”: que expia. “O pecado”: isto é, todos os pecados. “Do mundo”: de toda a humanidade — pecado e mundo são de igual extensão. “Eu não o conhecia” até que ele veio para ser batizado: quão surpreendente, considerando o parentesco próximo e quão notáveis foram a concepção e o nascimento de ambos! Mas houve providência peculiar na vida do nosso Salvador, da infância ao batismo, em Nazaré, enquanto João viveu todo esse tempo como eremita nos desertos da Judeia, a noventa milhas ou mais de Nazaré: assim foi evitado o conhecimento que poderia ter tornado suspeito o testemunho de João a respeito de Cristo. “Eu vi” o Espírito descer e pousar sobre ele, “e testifiquei” desde então que este é o Filho de Deus.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 1, verseStart: 37, verseEnd: 42,
    textPt:
      'Os dois discípulos seguiram Jesus: caminharam atrás dele, mas não tiveram coragem de falar com ele. André achou primeiro o seu irmão Simão — provavelmente ambos o procuravam. “Messias, que, traduzido, é o Cristo”: isto o evangelista acrescenta, como também as palavras do versículo 38, “Rabi, que, traduzido, quer dizer Mestre”. E Jesus disse: “Tu és Simão, filho de Jonas”: como ninguém tinha dito ao nosso Senhor esses nomes, isso não podia deixar de impressionar Pedro. “Cefas, que é Pedro”, significa o mesmo em siríaco que Pedro em grego, a saber, uma pedra.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 1, verseStart: 43, verseEnd: 51,
    textPt:
      '“Jesus de Nazaré”: assim Filipe pensava, não sabendo que ele nascera em Belém. Natanael era provavelmente Bartolomeu: Mateus junta Bartolomeu a Filipe, e João coloca Natanael entre os apóstolos, logo depois de Tomé (João 21:2), como Bartolomeu em Atos 1:13. “Pode vir alguma coisa boa de Nazaré?” — como devemos guardar-nos dos preconceitos populares! Quando se apoderaram de um coração tão honesto como o de Natanael, levaram-no a suspeitar que o próprio bendito Jesus fosse impostor, porque fora criado em Nazaré. Mas a sua integridade prevaleceu sobre esse viés tolo e o abriu à força da evidência, que um inquiridor cândido sempre admitirá. “Debaixo da figueira te vi”: talvez em oração. “Filho de Deus, Rei de Israel” confessa a pessoa e o ofício de Cristo, mais do que Filipe dissera. E os que creem nele na humilhação o verão vir em glória, com os anjos de Deus — sentido mais natural, embora possa referir-se também à ascensão.',
  },
];
