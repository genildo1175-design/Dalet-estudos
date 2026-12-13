/**
 * Fase 4 do comentário clássico, lote 4 — João 4 inteiro (1–54) e
 * João 5 inteiro (1–47).
 *
 * Quatro comentaristas. Recortes: Henry condensado tem seções
 * próprias — em João 4, 1–3 / 4–26 / 27–42 / 43–54; em João 5,
 * 1–9 / 10–16 / 17–23 / 24–29 / 30–38 / 39–44 / 45–47. Clarke,
 * Calvino e Gill comentam versículo a versículo (Calvino, por
 * blocos), sem seções próprias de capítulo; neles usam-se os
 * marcos narrativos: João 4 em 1–6 / 7–14 / 15–26 / 27–42 /
 * 43–54 e João 5 em 1–9 / 10–16 / 17–30 / 31–40 / 41–47.
 * Cobertura contínua, sem buracos nem sobreposição dentro do
 * mesmo autor/capítulo, com UMA exceção honesta abaixo.
 *
 * Ressalvas honestas:
 * - Gill em João 5:43–47 NÃO foi conferido: a página foi lida
 *   até o v. 42 e a leitura do trecho final foi interrompida por
 *   limite de requisições (HTTP 429) do serviço de leitura em
 *   13 dez 2026. Para não inventar, a última seção de Gill em
 *   João 5 cobre só 41–42; os versículos 43–47 dele ficam
 *   pendentes de conferência e complementação num próximo lote.
 * - Clarke não tem nota própria em Jo 4:3, 8, 13, 17, 41, 47 e
 *   51, nem em Jo 5:10, 12 e 29 (os versículos vizinhos cobrem
 *   o assunto). Calvino comenta por blocos e não tem nota
 *   separada em todos os versículos.
 * - As seções curtas de Henry (Jo 4:1–3; Jo 5:17–23 e 45–47)
 *   refletem a brevidade do condensado nesses trechos.
 * - Interpolações editoriais modernas entre parênteses nas
 *   páginas de Gill no Sacred Texts, quando presentes, foram
 *   excluídas e não atribuídas ao autor. Generalizações
 *   polêmicas datadas foram omitidas/neutralizadas quando
 *   dispensáveis, mantendo as posições características de cada
 *   autor (ex.: a polêmica de Calvino contra o excesso de
 *   cerimônias aparece em forma neutra).
 *
 * Fontes (originais em inglês em domínio público, páginas do
 * capítulo abertas e conferidas em 13 dez 2026):
 * - Matthew Henry (1662–1714), comentário CONDENSADO —
 *   BibleStudyTools, transcrição do condensado:
 *   https://www.biblestudytools.com/commentaries/matthew-henry-concise/john/4.html
 *   https://www.biblestudytools.com/commentaries/matthew-henry-concise/john/5.html
 *   A tradução da CPAD é protegida e não foi copiada nem consultada.
 * - Adam Clarke (1762–1832), "Commentary on the Bible" (edição
 *   de 1831) — Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/clarke/joh004.htm
 *   https://archive.sacred-texts.com/bib/cmt/clarke/joh005.htm
 * - João Calvino (1509–1564), comentário de João SÓ na tradução
 *   inglesa antiga da Calvin Translation Society (Edimburgo,
 *   1843–1855; João, trad. William Pringle, 1847) — transcrição
 *   da mesma edição antiga no BibleHub (a identidade com o texto
 *   da CCEL foi conferida no lote 3, em João 2:23–25):
 *   http://biblehub.com/commentaries/calvin/john/4.htm
 *   http://biblehub.com/commentaries/calvin/john/5.htm
 *   Edições e traduções modernas não foram copiadas nem consultadas.
 *   Notas dos editores antigos não foram atribuídas a Calvino.
 * - John Gill (1697–1771), "Exposition of the Old and New
 *   Testaments" (NT 1746–1748) — Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/gill/joh004.htm
 *   https://archive.sacred-texts.com/bib/cmt/gill/joh005.htm
 *   (João 5 lido até o v. 42; ver ressalva acima.)
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida (CPAD, SBB ou edições
 * modernas não foram copiadas nem consultadas). Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Pendente de integração ao app em classicCommentary.ts (lote 4
 * da Fase 4).
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4D_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Matthew Henry — comentário condensado (seções próprias)
  // ============================================================
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 3,
    textPt:
      'Jesus aplicou-se mais à pregação, que era mais o seu ofício (1 Coríntios 1:17), e empregou os discípulos no batismo. Ensina assim que o benefício dos sacramentos não depende da mão de quem os administra. Diante da atenção dos fariseus ao crescimento dos discípulos dele, deixou a Judeia rumo à Galileia — caminho que o levaria por Samaria, ao encontro junto ao poço de Jacó.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 4, verseStart: 4, verseEnd: 26,
    textPt:
      'Havia grande ódio entre samaritanos e judeus; não entremos em lugares de tentação senão por necessidade, e sem demorar. Cansado, pobre e a pé, ele sentou-se junto ao poço: verdadeiramente homem, sujeito ao cansaço que entrou com o pecado. Pediu água e tomou a ocasião de ensinar coisas divinas, convertendo-a ao mostrar-lhe ignorância, pecado e necessidade de Salvador. A água viva é o Espírito, cujas graças satisfazem a alma sedenta; das águas deste mundo bebemos e tornamos a ter sede. O coração carnal busca fins carnais e desvia as convicções, mas Cristo as leva de perto à consciência. O objeto do culto continua Deus como Pai, e acabam as diferenças de lugar; os judeus estavam certos, a salvação vinha deles, mas Deus seria Pai de todos os crentes. Adorar em espírito é afeições espirituais, oração e gratidão fervorosas. À samaritana ele se revelou mais plenamente que ainda a qualquer discípulo: nenhum pecado passado barra a aceitação de quem se humilha crendo nele.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Os discípulos se admiraram, mas sabiam que era por boa razão: diante de dificuldades na palavra e na providência, satisfaçamo-nos de que está bem o que Cristo diz e faz. Tocaram a mulher a extensão do conhecimento dele e o poder da palavra que expôs pecados secretos; ela se firmou no que muitos teriam vergonha de repetir — conhecimento de Cristo vindo da convicção do pecado tende a ser sólido e salvador. A comida dele é fazer a vontade do Pai com diligência e deleite. A colheita é esperada antes de vir, tempo de trabalho para todos e tempo curto: passado, não se recupera. Deus usa instrumentos fracos: ensinando uma pobre mulher, o Salvador espalhou conhecimento a uma cidade inteira. A fé deles cresceu na matéria — Salvador do mundo —, na certeza e no fundamento: “nós mesmos o ouvimos”.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      'O pai era nobre, e mesmo assim o filho estava doente: honras não protegem da doença e da morte; os maiores precisam ir a Deus e fazer-se mendigos. Ele não desistiu até prevalecer, mas mostrou fraqueza de fé: custa crer que distância não impede conhecimento, misericórdia e poder do Senhor. Cristo deu resposta de paz — o dizer dele que a alma vive, torna-a viva — e o pai foi-se embora, mostrando sinceridade de fé, sem correr para casa naquela noite. Boas notícias encontram os que esperam na palavra de Deus, e comparar as obras de Jesus com a palavra dele confirma a fé. A cura trazida à família trouxe salvação a ela: toda a casa creu, e o conhecimento de Cristo continua a espalhar-se pelas famílias.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'Por natureza somos impotentes nas coisas espirituais — cegos, coxos e mirrados —, mas há plena provisão para a cura, se atentarmos. Só o primeiro a entrar na água agitada recebia o benefício: não deixemos passar estação que pode nunca voltar. O homem perdera o uso dos membros havia trinta e oito anos; queixemo-nos menos de uma noite cansativa. Cristo escolheu este dentre os demais: Deus conta quanto tempo dura a aflição. Ele fala da falta de ajuda sem mau humor — sejamos gratos e pacientes — e foi curado sem pedir nem pensar nisso. “Levanta-te e anda” não supõe poder em nós sem a graça, como não supunha poder no impotente; foi pelo poder de Cristo, e dele é a glória. A prova da cura espiritual é levantar e andar diante dele.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      'Os aliviados do castigo do pecado correm perigo de voltar ao pecado quando passam o terror e a restrição, se a graça divina não secar a fonte. A miséria de que os crentes foram curados os adverte a não pecar mais, tendo sentido a dor do pecado; é a voz de toda providência: “vai, e não peques mais”. Cristo viu necessário dar esse aviso, pois é comum prometer muito na doença, cumprir só algo ao recuperar-se e, depois de um tempo, esquecer tudo. Ele falou da ira vindoura, incomparavelmente pior que as muitas horas, semanas e anos de dor que alguns sofrem em consequência de prazeres ilícitos. Se tais aflições são severas, quão terrível será o castigo eterno dos ímpios!',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 23,
    textPt:
      'O poder divino do milagre provou que Jesus é o Filho de Deus, e ele declarou que trabalhava com o Pai e como o Pai, conforme lhe aprouve. Os antigos inimigos o entenderam e se tornaram mais violentos, acusando-o não só de quebrar o sábado, mas de blasfêmia, por chamar Deus de seu próprio Pai e fazer-se igual a Deus. Mas todas as coisas, agora e no juízo final, estão entregues ao Filho, justamente para que todos honrem o Filho como honram o Pai; e quem não honra assim o Filho, pense ou pretenda o que for, não honra o Pai que o enviou.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 24, verseEnd: 29,
    textPt:
      'Nosso Senhor declarou a sua autoridade e o seu caráter de Messias. Chegara o tempo em que os mortos ouviriam a sua voz, como Filho de Deus, e viveriam. Ele se refere primeiro a levantar os mortos em pecado para novidade de vida, pelo poder do Espírito, e depois a levantar os mortos dos sepulcros. O ofício de Juiz de todos os homens só pode ser exercido por quem tem todo o conhecimento e poder onipotente. Creiamos no testemunho dele: assim a nossa fé e esperança estarão em Deus, e não viremos a condenação. Que a sua voz alcance os corações mortos em pecado, para que façam obras dignas de arrependimento e se preparem para o dia solene.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 30, verseEnd: 38,
    textPt:
      'Nosso Senhor volta a declarar o inteiro acordo entre o Pai e o Filho e afirma-se Filho de Deus. Tinha testemunho maior que o de João: as suas obras testemunhavam tudo o que ele dissera. Mas a palavra divina não tinha lugar de permanência nos corações deles, pois recusavam crer naquele que o Pai enviara, segundo as suas antigas promessas. A voz de Deus, acompanhada do poder do Espírito Santo e assim tornada eficaz para a conversão dos pecadores, continua a proclamar que este é o Filho amado, em quem o Pai se compraz. Quando os corações estão cheios de orgulho, ambição e amor ao mundo, não há lugar para a palavra de Deus permanecer neles.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 39, verseEnd: 44,
    textPt:
      'Os judeus pensavam ter a vida eterna por terem a palavra de Deus nas mãos. Jesus instou-os a examinar as Escrituras com mais diligência: “examinais”, e fazeis bem — mas eles examinavam visando à própria glória; é possível ser estudioso na letra e estranho ao poder dela. Ou é ordem a todos os cristãos: não só ler e ouvir, mas examinar. Examinemos buscando o céu como fim e Cristo como caminho novo e vivo. Ele repreende ainda incredulidade, negligência e falta de amor a Deus: muitos de grande profissão mostram não ter esse amor ao desprezar Cristo e os mandamentos dele; o amor aceito por Deus é princípio vivo e ativo no coração. Desprezaram Cristo porque supervalorizavam a si mesmos: como podem crer os que fazem do louvor dos homens o seu ídolo?',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 5, verseStart: 45, verseEnd: 47,
    textPt:
      'Muitos confiam em alguma forma de doutrinas ou em algum partido, sem entrar no sentido real dessas doutrinas ou nas opiniões das pessoas cujos nomes carregam — como os judeus em relação a Moisés, em quem diziam confiar e que, contudo, os acusaria. Examinemos as Escrituras e oremos sobre elas, intentando encontrar a vida eterna; observemos como Cristo é o grande assunto delas, do princípio ao fim, e recorramos diariamente a ele pela vida que ele concede a quem o busca.',
  },

  // ============================================================
  // Adam Clarke — notas versículo a versículo, agrupadas
  // ============================================================
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 6,
    textPt:
      '“Jesus fazia e batizava mais discípulos que João” parecem as próprias palavras levadas aos fariseus, tão irritados que buscariam tirar-lhe a vida; por isso deixou a Judeia. “Era necessário passar por Samaria”: era simplesmente a única estrada própria; de Jerusalém à Galileia por Samaria eram três dias, segundo Josefo. Sicar é a antiga Siquém, ao pé do Gerizim, capital samaritana desde Salmaneser; o campo, o que Jacó comprou e deixou a José. Do poço, Maundrell relata cerca de três jardas de diâmetro e trinta e cinco de profundidade, com água no fundo — desmente a lenda de que só borbulhava no aniversário da visita do Salvador. “Sentou-se assim”: no chão, sem trono ou almofada. A sexta hora, meio-dia, explica cansaço, sede e os discípulos comprarem comida, hora comum do jantar.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 4, verseStart: 7, verseEnd: 14,
    textPt:
      'Tirar água era trabalho das mulheres (Gênesis 24). Ela o reconheceu judeu talvez pela roupa, mais provavelmente pelo dialeto galileu. “Não têm comunhão”: explicação do evangelista; o termo indica não dever obrigação, não beber do mesmo copo, não comer à mesma mesa — “comunhão” exprime bem o sentido. O ódio era mortal: os judeus desejavam que os samaritanos não tivessem parte na ressurreição. O dom de Deus é gratuito: Jesus, dado sem ser pedido, por misericórdia eterna; por ele vem o Espírito. Água viva, no uso comum, é água de fonte contra água morta de cisterna; aqui é o Espírito Santo (João 7:38-39): mata a sede da alma, purifica e torna frutífero. “Não tens com que tirar”: sem balde para poço fundo. Os samaritanos de então eram raça misturada das nações de Salmaneser. Quem bebe de Cristo tem fonte eterna em si: não há vida eterna sem o Espírito habitando no coração.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 4, verseStart: 15, verseEnd: 26,
    textPt:
      'Ela ainda não compreendia, mas a curiosidade preparava a mente. “Chama o teu marido”: considerar o próprio estado e mostrar que ele conhecia coração e atos secretos. Clarke não a tem por prostituta comprovada: pôde ser casada e divorciada, divórcios comuns; registra exageros de seis e vinte e dois maridos. Com Pearce, talvez o atual fosse só contratado; improvável que mulher de vida tão má influenciasse tanto a cidade. Ela o percebe profeta para decidir o culto. Gerizim tinha templo de Sanballat e leitura própria de Deuteronômio 27:4, mas o lugar pouco importava. “Adorar o Pai” mostra a benignidade do evangelho. Sem os profetas, samaritanos conheciam imperfeitamente a Deus; “a salvação vem dos judeus” é o Salvador. Cultos defeituoso e carnal consumam-se na oferta de Cristo. “Deus é Espírito”: culto nasce do coração pelo Espírito e é regulado pela palavra. Esperavam o Messias por Moisés. “Eu o sou”: nunca tão direto aos compatriotas; ela estava só e não perturbaria o ministério.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Admiraram-se: conversar com mulher contrariava costume e cânones, e não esperavam espiritualidade numa samaritana. Ninguém perguntou, por reverência. Ela deixou o cântaro e voltou sem água. “Tudo quanto tenho feito”: o Messias conheceria segredos dos corações; Barcoquebas falhou nessa prova. Testemunho simples moveu a cidade. Ele eleva apóstolos das coisas terrenas, tipos das celestiais. “Minha comida” é zelo ministerial, almas acima da vida. Quatro meses é ilustração: na natureza espera-se à colheita; aqui semente de horas já frutificara, campos brancos eram samaritanos vindo crer. Semeador vira ceifeiro no mesmo dia; profetas semearam, apóstolos ceifariam. Ela foi primeira apóstola em Samaria. Dois dias sem milagres registrados: onde doutrina é crida, milagre não é necessário. Salvador de judeus e gentios.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      '“Profeta sem honra” refere-se a Nazaré, não à Galileia em geral, onde fez a maioria dos milagres. Galileus receberam-no pelos milagres da Páscoa. O nobre é oficial da corte de Herodes Antipas, talvez Chuza ou Manaém, sem prova sólida. “Se não virdes sinais, não crereis”: ele tinha fé, mas não o bastante — viera de Cafarnaum, mas pedia que descesse, como se não curasse à distância; plural aos galileus, sem simplicidade dos de Sicar. Graça de milagres difere da que salva. Espírito parecido com Naamã. Sétima hora, cerca da uma da tarde. Toda a casa converteu-se: doença virou meio de salvação; em fidelidade Deus os afligira. Segundo milagre em Caná. Providência particular ligou perseguição, caminho, cansaço, ausência dos discípulos e a mulher à conversão de uma cidade, sem fatalidade de decretos que fariam de Deus agente do destino.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'A festa é geralmente tida como Páscoa, “a festa” com artigo em alguns manuscritos; Calmet e Newcome a sustentam contra Purim, Tabernáculos e Pentecostes, segunda das quatro de João. “Há em Jerusalém” não prova escrita antes da destruição. Porta das Ovelhas; Betesda, “casa de misericórdia”, pórticos para pobres sem taxa — Clarke protesta contra lucrar com águas curativas. O v. 4 falta em alguns manuscritos, sem evidência suficiente contra ele. Rejeita virtude vinda de entranhas de sacrifícios: curar qualquer doença num momento não tem causa natural. “Anjo do Senhor”, de autoridades antigas, exclui mero mensageiro do Sinédrio. Tipo de Cristo, verdadeiro Betesda. Trinta e oito anos excluem conluio. “Queres ser curado?” excita fé e desejo. “Levanta-te e anda”: fala como Deus; leito carregado atestava cura. No sábado, para o pobre não perder o leito, por ser Senhor do sábado, sem contrariar o espírito da lei e para o milagre ser conhecido na capital.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      'O pobre raciocinou bem: quem fez tal milagre é ao menos o melhor dos homens; homem bom não faz nem manda fazer o mal; logo, carregar o leito por ordem dele não é mal. Jesus retirou-se na multidão, sem expor-se antes de terminar a obra. Achou-o no templo, onde fora agradecer, provavelmente no mesmo dia: quantos curados esquecem a mão que os curou e usam a saúde no pecado — restauração que é só adiamento da perdição. “Não peques mais” prova conhecimento perfeito: do passado, pois pecados anteriores causaram a longa aflição, e do futuro, pois repetida a iniquidade, maior o castigo. O homem contou que Jesus o curara, não que mandara carregar o leito, deixando inferir ser ele o poder de Deus. “Procuravam matá-lo” falta em alguns manuscritos, mas Clarke mantém: era verdade deles. Por curar doente de trinta e oito anos! Perseguição religiosa sempre foi a mais feroz deste lado da perdição.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 30,
    textPt:
      'Deus descansou de criar, nunca de preservar e governar; assim Cristo trabalha governando, consolando e salvando. Judeus entenderam que ele fazia a obra do Pai a sua, mostrando serem um. “Nada de si”, pela união inseparável — nem o Pai sem o Filho. Quem só faz o que Deus faz não erra nem peca, logo não é criatura; se quebrou sábado, Deus também. Obras maiores: ressuscitar mortos e julgar o mundo. Fala ora como Deus, ora como enviado, por duas naturezas. Vivifica a quem quer, soberanamente. Honrar Filho como Pai é adoração só de Deus: Criador, não criatura. Quem crê tem vida já semeada e passou da morte para a vida. Morte e vida naturais, espirituais e eternas; mortos em delitos agora ouvem e vivem. Vida em si e juízo são do Messias enviado, Juiz de vivos e mortos. Natureza humana, templo da divindade, é sujeita a ela.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 5, verseStart: 31, verseEnd: 40,
    textPt:
      'Só com o próprio testemunho, sem prova, o bom senso mandaria rejeitá-lo; milagres atestam as pretensões. “Há outro”: o Pai nos profetas descreveu pessoa, ofício e milagres dele, a quem ninguém respondeu senão ele. Incredulidade recebe Escrituras em bloco e não crê em parte alguma. João é testemunha inatacável: consultado pelos inimigos, sem interesse, destemido contra Herodes, sem ter visto Cristo ao testemunhar. Cristo apela a ele para serem salvos, não por precisar. João era lâmpada, não o sol; “era”, já preso. Ministro é vela que se consome servindo: arder é zelo, brilhar é clareza; zelo sem conhecimento tropeça, conhecimento sem zelo não converte. Rejubilaram-se esperando libertação dos romanos e rejeitaram a espiritual. Maior é o testemunho das obras. Pai testificou por profetas e voz no batismo. Palavra na boca, não na mente. “Examinais”, no indicativo: diligentemente, como leão farejando e mineiro cavando; comparar lugar com lugar para ser sábio para a salvação. E não querem vir a ele para ter vida.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 5, verseStart: 41, verseEnd: 47,
    textPt:
      'Não recebe glória por precisar dela: salvação deles nada lhe acrescenta, destruição nada o prejudica; fala por amor às almas. Oposição não era zelo de Deus, mas ignorância e ciúme, sem amor ao nome dele. Diligentes em alegorias, não em verdade, não viram Messias igual a Deus e Filho do homem herdeiro de Davi. Veio em nome do Pai, com autoridade dele; outro em nome próprio receberiam, como falsos cristos — quem rejeita a verdade é entregue a mentiras. Obstáculo maior: orgulho e reputação, perder a alma a perder a fama. Moisés, em quem confiam, acusa-os: leem a lei e a quebram na letra e no espírito. Escreveu dele: Siló, profeta como Moisés, símbolos, leis e sacrifícios como sombras da vida, morte e ressurreição, e marcas do profeta verdadeiro. Sem crer nos escritos, como crer nas palavras? Véu fica até se converterem. Foram-se sem resposta.',
  },

  // ============================================================
  // João Calvino — tradução antiga da Calvin Translation Society
  // ============================================================
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 6,
    textPt:
      'Sabendo os fariseus mal dispostos, Cristo não se expôs antes do tempo. Não veio morar em Samaria, mas de passagem: até a ressurreição abrir o evangelho, devia reunir Israel; ensinar samaritanos foi extraordinário, quase acidental. Retirar-se não era fugir de ser conhecido, mas seguir o curso sem perder ocasião. Moderação: nem medo que detém o dever, nem temeridade; não avançar além da vocação. Fariseus nomeados por ascensão e ira sob zelo; exasperaram-se com multidões indo a Cristo, a quem João resignava ensinar e batizar. Batismo por outros é de Cristo: poder depende do Autor, não do ministro. Nosso batismo não vale menos que pela mão do Filho de Deus; ele se absteve para testificar que nada perde por mão mortal, contra quem vicia batismo de ministro mau. Sicar é Siquém, depois Neápolis. Cansaço real: tomou nossas fraquezas para compadecer-se, sentado ao meio-dia como fatigado.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 4, verseStart: 7, verseEnd: 14,
    textPt:
      'Sede verdadeira, mas ele aproveitou a ocasião, preferindo a salvação dela. Resposta dela devolve desprezo nacional. Samaritanos corromperam culto e eram detestados, mas judeus usavam zelo como capa de ódio e ambição; separação tinha fundamento se sentimentos fossem puros. Desejamos estima até para vícios: orgulho que só o Espírito erradica. “Não têm comunhão” é zombaria dela. Cristo prega graça a quem não merecia: eleição sem mérito — “fui achado pelos que não me buscavam”. Conhecer o dom é conhecer quem fala; começa na pobreza, convidando sedentos. Deficiência sem esperança só faz vagar; Cristo presente, vamos a ele e orações não serão infrutíferas. Água viva é Espírito sobre solo seco, energia que restaura a vida, toda a graça da renovação. Zombaria sobre Jacó compara servo com senhor e morto com Deus vivo; vanglória de descendência era falsa. Uma água serve pouco tempo ao corpo; outra dá vigor perpétuo à alma. Sede de mais graça continua, fonte não seca.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 4, verseStart: 15, verseEnd: 26,
    textPt:
      '“Dá-me dessa água” é desprezo: sem reconhecer a autoridade de quem fala, a doutrina não entra. “Chama o marido” fere a consciência com convicção do pecado, compaixão que atrai quem não vinha por si; arrependimento amolece a dureza como arado a terra. Os cinco maridos foram provavelmente divórcios até a fornicação. “És profeta”: docilidade que abre a escola de Cristo. “Nossos pais adoraram neste monte” escuda culto falso; Patriarcas erguiam altares antes do lugar fixado; fixado Sião, Betel virou Bete-Áven. “Crê-me”: cerimônias temporárias, parede derrubada, Pai comum sem lugar ou nação. Adorar sem conhecimento é adorar fantasma; boas intenções são fulminadas. A salvação foi depositada nos judeus para fluir ao mundo; abandonar a palavra é idolatria. A hora vem e agora é: culto em espírito, fé, oração, pureza e negação de si, sem excesso de cerimônias. “Deus é Espírito”: regra na palavra, não na carne. O Messias anunciará tudo; “eu o sou”, Mestre que nunca falha.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Admiraram-se; olhassem para si, homens de nenhum nome elevados à maior honra. Não perguntaram: modéstia até oculto ser revelado. Cântaro deixado é fé partilhando vida: “cri, por isso falei”. Faísca espalhou nome dele; lentidão nos adiantados será vergonhosa. Ela foi trombeta, não mestra além dos limites, com estímulo de coisas ocultas reveladas. “Disse-me tudo” não é mentira: ele expusera muitos pecados, e ela não poupa reputação. Faminto, recusa comer por ora: reino antes de confortos, sem prender-se a horas quando ocasião passa. Fazer vontade do Pai é maior deleite; terminar obra é avançar reino e restaurar almas. Quatro meses mostram atenção terrena e sonolência celestial. Recompensa encoraja sem mérito: Deus recompensa o que deu e aceita obras imperfeitas por graça. Semeadura é lei e profetas; evangelho é colheita e maturidade, semente oculta em Samaria. Fundo comum sem inveja. Crer por ela é começo de fé; depois creem pela palavra dele. Fé repousa só em Cristo que fala por ministros. Salvador do mundo admite estranhos.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      '“Profeta sem honra” é Nazaré, com Cirilo; desprezado na cidade natal, retirou-se e vem Caná. Provérbio diz o comum: quem nos ouviu chorar no berço despreza, inveja e ingratidão explicam. Galileus receberam com reverência, duração incerta pelo esquecimento de dons. Milagres preparam caminho da doutrina. Oficial nobre da corte de Herodes ilustra o milagre. Pedir ajuda evidencia fé; limitar auxílio à presença mostra ignorância. Aspereza mira nação de doutrina desprezada e olhos só em milagres: mesmo sob montanhas deles, não ouviriam doutrina. Perseverança obtém; repreensão corrige falta sem rejeitar oração, como o impróprio nas nossas deve ser corrigido. Cortesão não murmura, humilhado pela necessidade. “Teu filho vive”: condescendência concede mais que pedido, por método inesperado, para não prescrevermos a Deus. Uma palavra despertou confiança rara após muitos sermões. Nem sempre age de imediato, mas com boa razão e fé nunca infrutífera. Perguntar a hora tornou milagre manifesto, não acaso. “Ele creu e toda a casa”: fé abraçando doutrina e discipulado, levando família.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'Festa provavelmente Pentecostes, pela ordem dos tempos, sem disputar. Veio pela multidão para publicar doutrina e por sujeitar-se à lei para nos redimir. Lugar mostra milagre público. Betesda, derramamento de água por canais; mercado das ovelhas de sacrifício. Curas com religião decaída porque, faltando profetas, precisavam de auxílio para não pensar Deus os abandonara, e Deus reteve testemunho ao templo e anúncio de redenção. Doenças sem remédio fazem teatro da majestade. Anjo é ministério sem entregar poder nem mediar obscurecendo glória: direto a Cristo, anjos assistentes. A intervalos, milagres têm desígnio e limite. Água agitada acostuma à obediência da fé contra razão, como Naamã; símbolo levanta olhos ao Autor da graça. Circunstâncias provam milagre: doença longa, tentativas frustradas, ninguém para ajudar, leito carregado. Pergunta acende desejo e atenção. “Não tenho ninguém” limita Deus ao pensamento; Cristo perdoa fraqueza além da fé. Trinta e oito anos ensinam paciência. Sábado escolhido para milagre ser conhecido e abrir discurso, glória proclamada guardados limites do ofício.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      'Acusação inicial era justa: manter sábado é dever. Erro foi não absolver conhecida a razão: Cristo, que pôs o fardo, dispensa pela autoridade dele. Contra juízo precipitado, inquirir com modéstia; preconceito fecha porta ao evangelho. Defesa é obedecer a quem tinha autoridade, convencido por poder divino, ainda sem saber quem era. Retirou-se para obra ser conhecida antes de se reconhecer Autor. Cura não se atribui à fé dele, que nem reconhece o Médico, só movimento secreto sem doutrina sólida. Encontrá-lo no templo mostra benefício não esquecido. “Estás curado” chama gratidão e serviço de vida toda; Deus instrui por golpes e convida por bondade, mantendo-nos devotados com memória do castigo. Males imputam-se a pecados, golpes de Pai sem deleite nem excesso. “Não peques mais” é comparativo, não liberdade de todo pecado. Coisa pior ameaça obstinação e recaída. Doença longa mostra bondade moderando rigor; raízes de vícios não se arrancam num dia. Contar aos judeus foi honrar o Médico; responderam com veneno.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 30,
    textPt:
      'A defesa não é abolir o sábado, mas não violá-lo por obra divina: só as próprias obras cessam, o descanso não se perturba com obras de Deus e o leito carregado aprova o milagre. O fim é ser reconhecido Filho e Autor da salvação; nunca cedamos à fúria dos maus. “Quebrou o sábado” é opinião deles; nada divino fora dele. Obras maiores restauram a vida ao mundo; vivificar achou-nos mortos e dá vida aos eleitos. Julgar é governar na pessoa do Filho, imagem viva do invisível; Honra é obedecer ao evangelho. Quem crê tem vida e absolvição, já passou da morte à vida. Mortos espirituais ouvem e vivem por graça e Espírito. A lei preservava filhos, o evangelho convida nações; o Pai derramou vida no Filho, fonte aberta. A ressurreição dos corpos completa a da alma, distinguindo eleitos e réprobos; boas obras marcam crentes, aceitas por perdão, sem mérito. Juízo justo, sem vontade separada do Pai.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 5, verseStart: 31, verseEnd: 40,
    textPt:
      '“Testemunho de mim não é verdadeiro” é concessão: ninguém é testemunha competente na própria causa, e ele cede direito para convencer pela autoridade de Deus. Pressiona com João, enviado como profeta; só malícia impede crer. Não precisa de testemunho humano, produz João “para que sejais salvos”. João é lâmpada: Deus acendeu luz e só são cegos porque querem; abusaram dela para esmagar Cristo. Alegrar-se por um tempo é folguedo com lâmpada do senhor. Lâmpada é título de ministros a cegos. Maior testemunho: Pai por milagres e Escrituras; milagres de profetas mostravam ministros, os do Filho o exaltam mais. Pai testificou sempre ao marcar Filho, não só no batismo. não reconhecê-lo é adorar invenção com véu. Palavra deve criar raiz; lei sem Cristo é vazia. Examinar Escrituras é buscar Cristo com atenção máxima; Pai o manifesta nelas. Não pensar que dão vida contra sentido e apagando luz. “Não quereis vir” imputa ignorância a malícia.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 5, verseStart: 41, verseEnd: 47,
    textPt:
      'Não recebe glória para não pleitear causa própria; grande demais para depender de opinião. Desprezemos opinião humana, ira santa só por honra de Deus negada. “Não tendes amor de Deus” resume religião, como amar de todo coração resume lei. Vir em nome do Pai é enviado que executa comissão, marca de mestres legítimos; rejeitar quem se exalta em nome próprio. Receber impostores prova preferência por falsidade, sobretudo iluminados que queriam ser enganados. Ambição por glória mútua fecha porta da fé; quem quer ser alguém no mundo é inconstante para Deus. Preparação é buscar aprovação de Deus, descer à consciência e fugir humilhado à misericórdia; glória de Deus anda com humildade. Obstinados ao tribunal: Moisés, usado como escudo, acusará; sem honrar Filho por fé, testemunhas acusarão. Confiar em Moisés era defender obstinação. Se cressem nele, creriam em Cristo, fim e alma da lei: tabernáculo, sacrifícios e cerimônias figuras, aliança ratificada nele, olhos dos pais no Mediador. Não crer nos escritos agrava incredulidade nas palavras.',
  },

  // ============================================================
  // John Gill — Exposição (notas versículo a versículo, agrupadas)
  // ============================================================
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 6,
    textPt:
      'O Senhor conhecia tudo como Deus, não só por informação humana. Fariseus do Sinédrio souberam por espiões, discípulos de João invejosos ou fama. Método: primeiro discípulos, depois batizar; regra de batizar só quem aprendeu Cristo como vida, justiça e salvação, negou eu pecador e justo, renunciou à própria justiça e aceita deixar tudo e reproche. Só esses participam dos benefícios; sem fé, impossível agradar a Deus. Ele não batizava: Rei deixava água aos servos, tendo obra maior e batismo do Espírito; batizar em nome dele geraria contendas. Deixou Judeia após oito meses, não por medo, mas para não irritar malícia antes do tempo. Samaria era caminho único e necessidade maior: chamamento de dados pelo Pai, tempo eficaz chegado. Sicar é Siquém, nome talvez de reproche por embriaguez efraimita. Cansado a pé, corpo como o nosso prova humanidade, sentado no chão ao meio-dia sem comer.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 4, verseStart: 7, verseEnd: 14,
    textPt:
      'Vinda dela foi providência: samaritana de vida má, vaso escolhido e meio para vizinhos, enquanto religiosos eram passados. Veio por água temporal e achou águas vivas. Sede prova humanidade, pedido introduzia conversa; sede maior era pela alma dela. Ausência dos discípulos deu ocasião sem escândalo nem vergonha; comida samaritana podia ser comprada. Judeus recusavam menor favor, sobretudo mesa, vinho e vinagre, embora houvesse negócios. Aversão vinha de bezerros, colonos idólatras, oposição ao templo e templo rival no Gerizim. Dom de Deus é ele mesmo: Cristo por eminência, dado por aliança, cabeça, Salvador, sacrifício e pão. Homens ignoram dignidade e caminho dele; quem o conhece pede graça tesourada nele. Zombaria sem balde e vanglória de Jacó, sendo mistura de nações. Carnais pensam carnalmente, como Nicodemos. Desta água, sede outra vez; da dele, nunca sede de pecados como antes, desejos refreados, nem seca. Poço superabunda pecado; quem tem graça terá glória.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 4, verseStart: 15, verseEnd: 26,
    textPt:
      '“Dá-me dessa água” ainda é escárnio para Gill, pela razão de livrar-se da fadiga. Cristo muda de método: convencer que não falava com pessoa comum e quão pecadora ela era. “Chama o marido” expõe o estado dela; cinco talvez lícitos, mais provavelmente divórcios por adultério, e o atual sem casamento. O onisciente expôs passado e presente. Pergunta pelo monte para desviar ou adorar certo. Gerizim estava à vista; Samaritanos falsificaram Deuteronômio 27:4; judeus pleiteavam com razão Jerusalém. Vem hora sem monte nem Jerusalém, destruídos e lugares cessados, com sacrifícios espirituais em todo lugar; contudo ele condena a ignorância samaritana e aprova os judeus. Como homem é adorador, como Deus objeto de adoração. A salvação vem dos judeus: promessas, meios, Messias vindo deles, linha da eleição. Adoradores em espírito e em verdade, corações sob o Espírito, em Cristo; Deus é Espírito simples e eterno. “Eu o sou”: graça revelar-se a pessoa baixa e infame.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Cânones proibiam multiplicar conversa com mulher, e era samaritana; talvez ouviram ele dizer ser o Messias, quando mandara calar. Ninguém perguntou, nem Pedro: reverência, o Senhor não devia contas. Cântaro deixado por mente impressionada e pressa, como discípulos deixaram redes; quem achou Cristo traz outros. “Vinde, vede”: iria junto por mais graça. “Tudo quanto fiz”: iniquidades diante dos olhos, como o Espírito convence. Homens saíram apesar da má fama dela, por relato e graça. A comida dele era conversão e colheita de almas; os discípulos só pensaram no corpo. Quatro meses situam novembro/dezembro; campos brancos são a multidão, hora de trabalhar. fruto são convertidos ao celeiro. Profetas, João, o Senhor e a providência entre gentios semearam; apóstolos ceifaram sucesso inédito. Muitos creram pelo dito dela, rogaram que ficasse e, em dois dias, mais creram pela palavra em poder, com ouvidos internos. Salvador do mundo é eleitos de judeus e gentios, além de Messias só nacional.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      'Dois dias converteram muitos; partiu à Galileia. Sem honra “na sua cidade”, Nazaré, razão de evitá-la. Galileus receberam com estima pelos milagres da Páscoa. Oficial da corte de Herodes, talvez Chuza ou Manaém, de Cafarnaum. Foi jornada de dia rogar descesse e curasse filho desenganado. Cria poder, mas exigia presença. Resposta áspera repreende incredulidade: pedir sinais era justo, pecado era querer sempre mais, sobretudo galileus que já viram obras. Insiste: fé com incredulidade, presença antes da morte, sem ressurreição. “Vai, teu filho vive”: paz, já recuperado. Poder curou filho à distância e pai da incredulidade; partiu manhã seguinte. Servos trouxeram notícia; ele já cria, confirmação deu prazer. Hora comparada: sétima, uma da tarde, febre deixou de uma vez, mesma hora da palavra. Casa toda creu; se Chuza, Joana serviu Cristo. História de Chanina talvez rivaliza para obscurecer glória. Segundo milagre em Caná nesta vinda.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'Quatro meses depois de Samaria, a festa é provavelmente a Páscoa; subiu por lei, cumprindo justiça, e para ensinar diante do povo. Não mercado, mas porta das Ovelhas. Cinco pórticos lembram a lei em cinco livros: sob a lei não há cura por obras. Impotentes são não regenerados sem vontade nem poder; cegos ignorantes, coxos incapazes de vir se o Pai não atrair, mirrados carnais sem o Espírito. Esperavam o movimento, como muitos frequentam meios exteriores. Anjo do Senhor, não mensageiro nem virtude de entranhas, em tempo certo agitando a água, só o primeiro curado. Ministro é anjo, pregação agita com o Espírito na conversão dos eleitos; quem crê é curado e justificado por graça soberana. Trinta e oito anos, talvez paralisia; Jesus sabia o tempo, onisciência. Sem ninguém, pobre escolhido; outro descia antes, como chamados em tempos diversos. A palavra, como a Lázaro, curou imediatamente; levantar figura sair do pecado e andar pela fé.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      'Carregar leito no sábado era proibido: tirar ou trazer era trabalho principal, tradição condenava qualquer modo e enrolar leito de latoeiro. Quem curou mandou andar: poder divino dispensa sábado e palavra é autoridade, ao menos grande profeta. Perguntaram quem era sem notar cura nem dar glória, chamando-o mero homem mau. Objeção “se curou, por que leito?” responde-se: mostrar cura. Não sabia quem era; Jesus escapuliu ao templo. Achou-o agradecendo, provavelmente mesmo dia. Pecado é doença original, hereditária, epidêmica, mortal e incurável senão pelo grande Médico; eleitos sensibilizados vêm e recebem cura. não viver sem pecado, mas não entregar-se a ele. Coisa pior: doença maior, juízo, ou esconder do rosto de Deus, presença vida e ausência morte; mero professo caído pior no fim. Contou que Jesus curara por boa intenção de dar glória e induzir Sinédrio a crer, sem mencionar leito. Perseguiram e procuraram matar, provavelmente judicialmente por sábado punível com morte.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 30,
    textPt:
      'O Pai, Pai por natureza, terminou a criação, mas trabalha sempre sustentando, governando e provendo, também no sábado; “e eu trabalho” em conjunção com ele na providência e fazendo bem como Senhor do sábado. Não quebrara o sábado em ato de misericórdia; Vê o Pai conhecendo-lhe o plano no seio e cooperando, e faz as mesmas obras do mesmo modo. Obras maiores são redenção, justificação e regeneração, maiores que criar o mundo. Vivifica a quem quer, os dados pelo Pai; todo juízo, governo da Igreja e juízo geral, está com o Filho, para ser honrado como o Pai. Quem ouve a palavra com fé interna tem vida eterna sem condenação, passou da morte e da sentença à justificação. Mortos em delitos ouvem a voz e vivem; a vida eterna está posta nas mãos do Filho sem perder ovelha alguma. Todos sairão dos sepulcros nos mesmos corpos, uns para vida, outros para condenação.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 5, verseStart: 31, verseEnd: 40,
    textPt:
      'Testemunhar de si mesmo não era admitido em tribunal, onde nada se estabelecia senão por duas ou três testemunhas; “não é verdadeiro” quer dizer não válido em lei, não falso, pois o testemunho dele é verdadeiro. testificou pessoa, ofício, eternidade, filiação e o Cordeiro. Cristo não precisa de testemunho humano; menciona João para que sejam salvos. Regozijaram-se uma hora esperando prosperidade temporal; achando testemunho contra reino temporal e justiça própria, enjoaram dele e desprezaram o batismo. Maior testemunho são as obras do Pai — evangelho, lei cumprida, redenção e milagres — provando filiação e igualdade. O Pai testificou em Moisés, nos profetas e na voz do batismo e da transfiguração. As Escrituras, padrão de fé lido e exposto aos sábados, testificam deidade, ofícios, encarnação, sofrimentos, cruz, ressurreição e juízo dele; pensavam ter vida eterna só por tê-las e lê-las. Vir a ele é fé espiritual, como pecadores, sem inclinação nem poder próprios; a vida está nele para quem vem.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 5, verseStart: 41, verseEnd: 42,
    textPt:
      'Não recebe glória dos homens por precisar dela: honra é devida e santos o honram em oração, louvor, fé e serviço, mas ao afirmar igualdade e produzir testemunhos não visava aplauso, e sim vindicar-se e glorificar o Pai; nem ajuntar partido para rei temporal em pompa, reino não deste mundo e sujeição espiritual. “Eu vos conheço”: onisciente, conhecia pessoas, corações e falta de amor de Deus, que não está naturalmente em ninguém — mente carnal é inimizade, homens odiadores de Deus até graça, fruto do Espírito, ser implantada na regeneração. Amor é matéria pesada da lei, sem ele ações nada significam. Pretendiam amor ao buscar matá-lo por sábado e igualdade, mas era má vontade sob piedade dissimulada e zelo falso, amantes de si e do mundo, incompatível com amor do Pai; se amassem, amariam o gerado dele.',
  },
];
