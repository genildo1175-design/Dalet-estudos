/**
 * Fase 4 do comentário clássico, lote 5 (metade) — João 6
 * inteiro (1–71) e João 7 inteiro (1–53), nos autores
 * Jamieson-Fausset-Brown, Albert Barnes e John Wesley.
 *
 * Cobertura contínua, sem buracos nem sobreposição dentro do
 * mesmo autor/capítulo. Recortes: João 6 em 1–15 / 16–21 /
 * 22–27 / 28–40 / 41–51 / 52–59 / 60–71; João 7 em 1–9 /
 * 10–13 / 14–24 / 25–36 / 37–44 / 45–53. JFB (em João,
 * David Brown) tem títulos próprios — João 6: “cinco mil
 * alimentados miraculosamente” (1–13), “Jesus anda sobre o
 * mar” (14–21) e “Jesus, seguido pelas multidões a
 * Cafarnaum, discursa na sinagoga sobre o Pão da Vida —
 * efeito sobre duas classes de discípulos” (22–71); João 7
 * inteiro sob um só título, “Cristo na Festa dos
 * Tabernáculos” (1–53) —, aqui subdivididos pelos marcos
 * narrativos acima. Barnes e Wesley comentam versículo a
 * versículo, sem seções próprias.
 *
 * Ressalvas honestas: nem todo versículo tem nota de cada
 * autor. Em João 6, JFB não tem nota própria em 1, 2, 5–13,
 * 17, 24, 42, 50, 55 e 71 (o v. 62 é tratado sob o v. 61; a
 * seção 1–15 dele é curta por remeter aos sinóticos); Barnes
 * não tem nota em 3, 5, 7–11, 13, 17–20, 25, 34, 41–43, 47,
 * 50, 52, 54, 59, 61 e 65; Wesley não tem nota em 2, 4,
 * 6–14, 17–21, 23–25, 38, 41–43, 47–49, 54, 56, 59, 61, 67
 * e 71 (as seções 1–15 e 16–21 dele ficam bem mais curtas).
 * Em João 7, JFB não tem nota própria em 4, 5, 7–9, 23, 29,
 * 34, 36 e 43; Barnes não tem nota em 5, 9–11, 25, 29, 36,
 * 42–44 e 46; Wesley não tem nota em 5, 8, 9, 23–26, 31, 32,
 * 36, 41, 43–47 e 51. Generalizações polêmicas datadas foram
 * omitidas/neutralizadas quando dispensáveis (p. ex. a
 * polêmica de Barnes contra a transubstanciação, resumida só
 * na sua leitura não literal), mantidas as posições
 * características de cada autor.
 *
 * Fontes (originais em inglês em domínio público, páginas dos
 * capítulos abertas e conferidas em 13 dez 2026):
 * - Jamieson, Fausset e Brown (1871), “Commentary Critical and
 *   Explanatory on the Whole Bible” (em João, o autor da seção
 *   é David Brown) — Internet Sacred Text Archive (edição
 *   eletrônica do CCEL declarada domínio público):
 *   https://archive.sacred-texts.com/bib/cmt/jfb/joh006.htm
 *   https://archive.sacred-texts.com/bib/cmt/jfb/joh007.htm
 * - Albert Barnes (1798–1870), “Notes on the Bible” (1834) —
 *   Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/barnes/joh006.htm
 *   https://archive.sacred-texts.com/bib/cmt/barnes/joh007.htm
 * - John Wesley (1703–1791), “Notas Explicativas” sobre o NT
 *   (1755) — CCEL:
 *   https://www.ccel.org/ccel/wesley/notes.i.v.vii.html
 *   https://www.ccel.org/ccel/wesley/notes.i.v.viii.html
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do
 * original livre — nunca de tradução protegida (CPAD, SBB ou
 * edições modernas não foram copiadas nem consultadas). Selo
 * honesto: “resumo/tradução nossa · não revisado”.
 *
 * Para integração ao app em classicCommentary.ts (lote 5 da
 * Fase 4) pelo agente pai.
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4G_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Jamieson, Fausset e Brown — em João, David Brown (João 6)
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 15,
    textPt:
      'Brown intitula 1–13 “cinco mil alimentados miraculosamente” e remete os detalhes aos sinóticos. O monte ficava em algum ponto da cadeia de colinas que margeia o lado leste do lago. A Páscoa estava perto, mas, pela razão de João 7:1, Jesus ficou longe dela, permanecendo na Galileia. “Aquele profeta” é o profeta esperado. Ao perceber que queriam fazê-lo rei, retirou-se sozinho ao monte: para descansar, propósito com que viera ao lugar deserto antes do milagre, impedido pela multidão; e para orar. Do alto, porém, vigiava o barco e sem dúvida orava pelos discípulos e em vista da nova manifestação de glória que lhes daria.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 16, verseEnd: 21,
    textPt:
      'Brown intitula 14–21 “Jesus anda sobre o mar”. Os discípulos foram “constrangidos” a embarcar, para pôr fim à excitação mal dirigida a seu favor; rumavam a Cafarnaum, a Betsaida da Galileia de Marcos. Demoraram esperando que Jesus se juntasse, deixando a escuridão cair. O mar se levantou; Marcos acrescenta: “ele os viu fatigados a remar” — via-os do monte, com o coração neles, mas não foi socorrê-los antes da sua hora. Na quarta vigília, andando sobre o mar: o que Jó celebra como prerrogativa de Deus, “pisar as ondas do mar”, é feito em carne pelo Filho do homem. Tomaram-no por um espírito: quantas vezes chamamos mal nossas maiores misericórdias! “Sou eu; não temais.” Logo o barco chegou à terra, milagre só aqui registrado: acalmada a tempestade, deslizou impelido pelo poder secreto do Senhor da natureza nela embarcado.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      'Brown intitula 22–71: “Jesus, seguido pelas multidões a Cafarnaum, discursa na sinagoga sobre o Pão da Vida — efeito sobre duas classes de discípulos”. O povo que ficara do outro lado não era toda a multidão alimentada, mas os que pernoitaram na margem leste; tinham visto que só havia um barco ali e que Jesus não embarcara. Barcos vindos de Tiberíades foram requisitados para levá-los de volta. Achando-o em Cafarnaum, perguntam quando viera: ignorando que andara sobre o mar, não viam como chegaria antes deles. Jesus não explica: mostra quão superficiais eram suas vistas — “buscais-me não porque vistes os sinais”, tokens de uma presença mais alta, “mas porque comestes dos pães e vos saciastes” — e passa ao outro Pão, como com a samaritana passara à outra Água. Provavelmente, convidado a exortar no fim do culto da sinagoga, tomou os dois pães por tema. O Pai selou o Filho do homem, autenticando-o para impartir o pão da vida eterna.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 40,
    textPt:
      'Crer no Enviado é a obra no limiar de toda obediência, seu pré-requisito e fonte. Pedem um sinal um dia depois de um sinal sem igual. Insinuam a inferioridade dos pães diante do maná, dado a milhões diariamente. “Não foi Moisés que vos deu o maná, e ele era só dos céus inferiores; meu Pai vos dá o verdadeiro pão, e esse do céu.” “Eu sou o pão da vida”: daqui em diante o discurso é todo na primeira pessoa. Viram-no na majestade de vida, ensino e obras, e não creram. “Tudo o que o Pai me dá virá a mim”: minha missão não será frustrada; o dado vem como massa única que o Filho desdobra um a um, com certeza gloriosa. “O que vem a mim de modo nenhum o lançarei fora” é o lado humano: a certeza se efetiva pelos avanços voluntários dos homens. Desceu para fazer a vontade do Pai: nada perder do que lhe foi dado e dar vida eterna a quem vê o Filho e nele crê.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 41, verseEnd: 51,
    textPt:
      'Murmuravam, sem que ele ouvisse — mas ele sabia. Perdendo o sentido do dito, prendem-se ao “pão do céu”: “não conhecemos tudo dele?” “Não murmureis”: é preciso ensino divino para entender e atração divina para se submeter. Ninguém pode vir se o Pai não o atrair — por operação interna e eficaz, porém por meios racionais e de modo consonante à natureza moral. “Todos serão ensinados por Deus”: iluminação interna, não só revelação externa; como nenhum pode vir senão atraído, nenhum assim atraído deixará de vir. Só o que é de Deus viu o Pai, com acesso imediato, diverso do ouvir dos crentes. “Vossos pais” comeram o maná e morreram; o Pão de que falo desce do céu, o que o maná nunca fez. “O pão que eu darei é a minha carne, pela vida do mundo”: introduz explicitamente a morte sacrificial, o elemento com virtude vivificadora; some a figura “pão” e entra a realidade.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      '“Como pode dar-nos a sua carne a comer?” A resposta é a palavra mais áspera até então: “é indispensável”. Mas comer a carne e beber o sangue sugere a morte, na separação de carne e sangue; e “minha carne darei pela vida do mundo” já indicava morte nada natural. A declaração confundia, e devia confundir: anunciava verdades profundas aos mais cândidos, sem se importar com o desgosto dos inensináveis. A verdade é a do v. 51 em termos mais enfáticos: ele mesmo, na virtude da morte sacrificial, é a vida espiritual e eterna; sem apropriar-se voluntariamente dessa morte como alimento do homem interior, não há vida espiritual. Quem come tem vida eterna já, distinta da ressurreição que a consuma. Como o alimento se incorpora a nós, Cristo e os que comem tornam-se espiritualmente uma só vida. Não suaviza as figuras: despi-las faz a verdade escapar. O discurso nada tem com o sacramento da Ceia, mas o sacramento tem tudo com ele: sua encarnação visível e participação real, para quem crê.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 71,
    textPt:
      'Muitos discípulos acham a palavra insuportável: “quem a pode ouvir?” “Isto vos escandaliza? E se virdes o Filho do homem subir?”: recuando diante da morte, não receberiam a ascensão. “A carne para nada aproveita”: mera carne não imparte a vida que só o Espírito Santo comunica; o discurso é “espírito” e “vida” no sentido mais alto. “Alguns de vós não creem”: dito também do círculo interno, pois conhecia o traidor. Vir a Cristo precisa ser “dado”: a atração do Pai é operação interna e eficaz. Muitos voltaram atrás para sempre. “Quereis vós também retirar-vos?” — apelo aos doze, aqui mencionados pela primeira vez neste evangelho. Pedro responde: também nós ficamos abalados, mas “para quem iremos?” — ao formalismo sem vida, aos deuses dos gentios, à incredulidade vazia? Tu tens as palavras da vida eterna; ficaremos. “Nós cremos” fortalece a si e aos irmãos contra o recuo. “Bem dito — mas um dos doze é um diabo.”',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento (João 6)
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 15,
    textPt:
      'Foi para o lado leste do mar, a Betsaida; João acrescenta circunstâncias omitidas pelos outros. Seguiam-no porque viram poder de suprir suas necessidades. “Festa dos judeus” mostra João escrevendo para quem não conhecia os costumes judaicos. “Para o provar”: ver se Filipe tinha fé de que Jesus podia supri-los. “Recolhei os fragmentos”, ordem só de João, ensina que as dádivas da Providência não se esbanjam: ele era econômico, sendo Senhor de tudo; quanto mais nós, e os ricos, cujo bem é dom de Deus dado para sustentar a vida, excitar gratidão e servir a Deus. “Aquele profeta” é o Messias. Supondo-o príncipe temporal e vendo-o retraído, quiseram proclamá-lo rei e constrangê-lo a títulos terrenos; Jesus buscou retiro e profunda humildade.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 16, verseEnd: 21,
    textPt:
      'Barnes remete o milagre de andar sobre o mar às notas em Mateus 14. “Logo” o barco chegou à terra: rapidamente, sem longo intervalo — não há evidência de milagre nisso, pois a palavra traduzida “imediatamente” não implica ausência de intervalo, como em Mateus 13:5, onde as sementes “logo” nasceram. Não sabemos a que distância estavam da terra.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      'O povo estava no lado leste, chamado “outro lado” porque escritor e povo viviam no oeste. Jesus subira ao monte para orar sozinho; barcos vindos de Tiberíades, cidade construída por Herodes Antipas em honra de Tibério e capital da Galileia, levaram-nos a Cafarnaum, residência habitual de Jesus. “Buscais-me não porque vistes os milagres”: segui-lo convencido de que era o Messias seria próprio; só porque as necessidades foram supridas é egoísmo grosseiro — como muitos buscam religião só por felicidade terrena ou fuga do sofrimento. Se esse é o motivo predominante, miramos os pães e peixes, não a honra de Deus. “Não trabalheis pela comida que perece” proíbe a ansiedade e fazer disso o objeto supremo, não prover as necessidades. A comida que permanece são as doutrinas do evangelho, nutrindo a alma para a vida eterna. “O Pai o selou”: pelos milagres, Deus aprovou e ratificou suas obras, como o selo ratifica o documento.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 40,
    textPt:
      'Esperam achar a vida pelas obras — ideia de merecer a salvação, das últimas que o pecador abandona. Há uma obra imperativa: crer no Messias. Pedem sinal tendo visto o dos pães. O maná foi milagre contínuo; esperava-se que o Messias provesse como Moisés. “Moisés não vos deu o pão do céu”: alimentou o corpo, sem preservá-lo da morte; Deus deu no Filho o pão verdadeiro, que impede a alma de morrer. “Eu sou o pão da vida”: minha doutrina dá vida e paz à alma. Viram-no com plena prova e não creram; a obra não seria em vão. “Tudo o que o Pai me dá”: os que vêm são dados por Deus, capacitados por ele, que atrai pela Palavra e pelo Espírito e concede arrependimento. Vir é crer; ninguém é compelido: o Espírito inclina a vontade e o homem vem livremente. “O que vem a mim de modo nenhum o lançarei fora”: só não se salvam os que não querem vir. “Nada perca”: guardará o crente para a ressurreição no último dia. Crer é a evidência de ter sido dado, para ninguém abusar da eleição.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 41, verseEnd: 51,
    textPt:
      '“Ninguém pode vir a mim se o Pai não o atrair”: não abraçariam a doutrina por si. Não criam por reverência imprópria a Moisés, relutância em crer superior a Moisés quem conheciam como filho do carpinteiro, oposição da vontade e amor da honra — não falta de faculdades, mas orgulho; “não pode” exprime forte oposição da vontade. “Atrair” assegura o resultado sem compulsão: Deus ilumina a mente, inclina a vontade, aplica a verdade pelo Espírito; removidos os obstáculos, o homem cede livremente. “Todos serão ensinados por Deus” explica o atrair. Ninguém viu o Pai visivelmente; só o Filho unigênito, Deus sobre todos, o conhece intimamente, o que implica igualdade com Deus. Os pais comeram o maná e morreram: riqueza e comida não preservam da morte. “O pão que eu darei é a minha carne”: corpo oferecido em sacrifício, propiciação pelos pecados do mundo inteiro; aqui introduz sua morte e expiação.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      '“Se não comerdes a carne do Filho do homem e não beberdes o seu sangue”: não literal, pois nunca foi feito assim; na Ceia, estando ele vivo diante deles, não comeram literalmente sua carne. Não há evidência de referência à Ceia, ainda não instituída. O sentido claro: pela morte sangrenta, corpo e sangue oferecidos em sacrifício pelo pecado, ele procuraria perdão e vida; quem participa disso obtém vida eterna. A figura vem do tema do discurso e do orgulho pelo maná: dito pão da vida, o pão precisa ser comido para aproveitar. Comer e beber também exprimia compartilhar os privilégios da amizade. “Minha carne é verdadeiramente comida”: minha doutrina dá vida à alma. “Permanece em mim”: ligado a ele, na crença da doutrina e na participação dos benefícios da morte; “e eu nele”, pelo Espírito, quando mansidão, humildade e amor permeiam o coração. Quem come deste pão viverá para sempre, nos gozos de um mundo melhor.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 71,
    textPt:
      '“Discípulo” é aprendiz sob ensino, sem implicar cristão verdadeiro. “Palavra dura” é ofensiva, não difícil de entender. Ofendia: ser superior a Moisés; Deus salvar os que escolheu; ser o pão do céu; ser preciso participar dele, com expiação. “E se virdes subir?”: havendo de ascender, claro que não pretendia comida literal da sua carne. “É o espírito que vivifica”: a doutrina espiritual que ensina, contra as noções terrenas deles; “a carne para nada aproveita” são as vistas carnais e o entendimento literal. Conhecer o traidor desde o princípio mostra onisciência. Muitos voltaram atrás: não nos espantemos com apostasia de professos movidos por benefício temporal. “Quereis vós também retirar-vos?” foi submetido à escolha deles: Deus não compelle ninguém a ficar. Pedro responde com ardor: só Jesus pode salvá-los, não há outro a quem ir; doutrinas misteriosas não se rejeitam por difíceis. Jesus adverte: um era traidor. “Não vos escolhi, os doze?”: favores especiais, maior o pecado de trair. “Um é um diabo”: espírito de inimigo. Os discípulos não entenderam ser Judas; Jesus falou para levar ao autoexame.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas (João 6)
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 1, verseEnd: 15,
    textPt:
      '“Depois destas coisas”: a história de entre dez e onze meses deve ser suprida pelos outros evangelistas. Jesus subiu ao monte antes que o povo o alcançasse. Fala a Filipe talvez porque este tinha o cuidado de prover alimento para a família dos apóstolos. Retirou-se sozinho ao monte, tendo ordenado aos discípulos que atravessassem o lago.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 16, verseEnd: 21,
    textPt:
      'Wesley só remete aos relatos paralelos de Mateus 14 e Marcos 6, sem nota própria sobre o andar sobre o mar nem sobre a chegada do barco.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 22, verseEnd: 27,
    textPt:
      'Os que ficaram do outro lado foram forçados a esperar um pouco, por não haver então outras embarcações; e esperaram menos a contragosto por verem que Jesus não embarcara. O Senhor não satisfaz a curiosidade deles, mas corrige o motivo errado de buscá-lo: “porque comestes”, só por vantagem temporal. Até aqui Cristo vinha reunindo ouvintes; agora começa a provar a sinceridade deles, por um discurso figurado sobre a sua paixão e o fruto dela, a ser recebido pela fé. “Não trabalheis pela comida que perece”: não só por ela, não principalmente; nada senão em subordinação à graça, fé e amor, a comida que permanece para a vida eterna. Trabalhai por esta: o Senhor manda expressamente trabalhar pela vida, e também a partir da vida, de um princípio de fé e amor. “O Pai o selou”: por este mesmo milagre, como por todo o seu testemunho acerca dele; selar é marca da autenticidade de um escrito.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 28, verseEnd: 40,
    textPt:
      '“Esta é a obra de Deus”: a que mais agrada a Deus e fundamento de todas, crer — expressa primeiro propriamente, depois figuradamente. “Que sinal fazes?”: espantoso, depois do que acabavam de ver! O maná veio do céu inferior; Jesus opõe o céu mais alto, sentido em que diz sete vezes ter descido do céu. O Pai agora dá o verdadeiro pão do céu, que dá vida ao mundo, de geração em geração. “Dá-nos esse pão”: entendendo literalmente, mas já não longe de crer. “Eu sou o pão da vida”, tendo e dando vida; vir e crer são equivalentes; nunca ter fome nem sede é ser feliz para sempre. “Tudo o que o Pai me dá”: os que se sentem perdidos e seguem as atrações do Pai, ele dá ao Filho; virão pela fé, e a quem vem dará perdão, santidade e céu, se perseverar até o fim. “Nada perca”: se perseverarem — mas Judas não perseverou. Quem verdadeiramente crê terá vida eterna e será ressuscitado.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 41, verseEnd: 51,
    textPt:
      'Contida a murmuração, Cristo continua o que dizia no v. 40. “Ninguém pode vir a mim se o Pai não o atrair”: ninguém pode crer em Cristo se Deus não lhe der poder; ele nos atrai primeiro por bons desejos — não por compulsão, não pondo a vontade sob necessidade, mas pelos movimentos fortes e suaves, porém ainda resistíveis, da sua graça celestial. “Todo o que ouviu do Pai”: a voz secreta de Deus; esse, e só esse, crê. Ninguém deve esperar que o Pai apareça em forma visível; o que é de Deus o é de modo mais eminente que qualquer criatura. “Não morrerá”: não espiritualmente, não eternamente. “Se alguém comer deste pão”, isto é, crer em mim, viverá para sempre: quem crê até o fim será salvo. “Minha carne, que eu darei”: todo este discurso sobre sua carne e sangue refere-se diretamente à sua paixão, e só remotamente, se é que se refere, à Ceia do Senhor.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 52, verseEnd: 59,
    textPt:
      'Observem-se os graus da prova: os judeus são provados aqui; os discípulos nos vv. 60–66; os apóstolos no v. 67. “Se não comerdes a carne do Filho do homem”: espiritualmente; se não extrairdes dele virtude contínua pela fé. Comer a sua carne é só outra expressão para crer. “Comida e bebida verdadeiras”: com que a alma do crente é tão verdadeiramente alimentada como o corpo com comida e bebida. “Eu vivo pelo Pai”, sendo um com ele; “quem me come viverá por mim”, sendo um comigo — união espantosa! “Este é o pão”, isto é, eu sou o pão, não como o maná que os pais comeram e, apesar disso, morreram.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 6, verseStart: 60, verseEnd: 71,
    textPt:
      '“Palavra dura”: dura para os filhos do mundo, doce para os filhos de Deus. “E se virdes o Filho do homem subir?”: quanto mais incrível parecerá que dê a sua carne a comer? “É o espírito que vivifica”: o sentido espiritual das palavras, pelo qual Deus dá vida; “a carne para nada aproveita”: o sentido nu, carnal e literal. As palavras são espírito e, assim entendidas, são vida aos ouvintes. Alguns não creem, por tomá-las em sentido grosseiro e literal. Jesus sabia desde o princípio quem o trairia: Deus prevê contingências futuras, mas sua presciência não causa a falta. “Se não lhe for dado”: dado só aos que o recebem nos termos de Deus. Muitos voltaram atrás: o Senhor joeirou a eira; ficaram os aptos para o uso do Mestre. “Tu tens as palavras da vida eterna”: tu, e só tu, mostras o caminho dela. “Nós cremos e conhecemos”: absolutamente certos de que és o Cristo. “Não vos escolhi, os doze?”: podiam cair até dessa eleição; um é um diabo — com esse aviso, Judas deveria ter-se arrependido.',
  },

  // ============================================================
  // Jamieson, Fausset e Brown — em João, David Brown (João 7)
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 9,
    textPt:
      'Brown intitula o capítulo “Cristo na Festa dos Tabernáculos”. Andava na Galileia em vez de ir à Judeia, pois procuravam matá-lo (5:18) — donde se vê que não assistiu à Páscoa de 6:4. A festa, última das três anuais, caía no dia quinze do sétimo mês. Os irmãos mandam-no partir para a Judeia: fala atribuída à incredulidade, mas é mais forte preconceito e suspeita de parentes, com toque de vaidade — “aqui os discípulos estão caindo; buscando ser conhecido abertamente, teus milagres não devem ficar neste canto distante, mas ser submetidos, na sede, à inspeção do mundo”. “Meu tempo ainda não chegou”, para mostrar-se ao mundo; “o vosso sempre está pronto”: nada pende dos vossos movimentos. O mundo não tem querela convosco; eu vim denunciar sua hipocrisia, e um passo falso precipitaria sua fúria antes do tempo.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 7, verseStart: 10, verseEnd: 13,
    textPt:
      'Subiu não abertamente — não na companhia da caravana —, mas como que em segredo, talvez por outra rota e sem atrair atenção. Os judeus, os chefes, procuravam-no, sem bom fim: “onde está ele?” — não estivera em Jerusalém havia provavelmente ano e meio. Havia muita murmuração, um zumbido, entre o povo, as multidões — expressão natural de escritor judeu, indicando sem desígnio o estado apinhado de Jerusalém na festa. “É um homem bom” contra “não, ele engana o povo”: as duas vistas opostas das suas pretensões, honestas ou impostura. Ninguém falava abertamente dele, isto é, a seu favor, por medo dos judeus chefes.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'Em meados da festa, quarto ou quinto dos oito dias, ensinava no templo — ensino formal e contínuo, provavelmente a primeira vez abertamente em Jerusalém; esperara o alvoroço assentar. “Como sabe letras, sem ter aprendido?” em escola rabínica: os chefes sabiam que não estudara com mestre humano, admissão contra derivar sua sabedoria de fontes humanas. “Minha doutrina não é minha”: estou aqui por comissão. “Se alguém quiser fazer a vontade dele”: singeleza de desejo de agradar a Deus é a grande entrada da luz; sua falta, a causa principal da incredulidade. “Moisés não vos deu a lei?”: fingindo zelo por Moisés, sois estranhos ao espírito da lei e, procurando matar-me, seus maiores inimigos. O povo, fora do segredo do complô, diz “tens demônio”. Recorda a cura do paralítico, ano e meio antes: a tentativa presente avivava a cena e expunha a hipocrisia deles. A circuncisão no sábado não era infração; quanto menos culpar quem fez um homem inteiramente são no sábado. “Não julgueis segundo a aparência”: erguei-vos da letra ao espírito da lei.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 36,
    textPt:
      'Cidadãos que conheciam o propósito de matá-lo estranhavam deixarem-no ensinar abertamente: “sabem os chefes que este é o Cristo?” “Conhecemos este homem, de onde é”: opinião de que a origem do Messias seria misteriosa — não de todo errada —, donde concluíam não poder ser ele, conhecendo sua família em Nazaré. Jesus clamou em tom solene: “conheceis-me e minha parentela, e contudo não vim de mim mesmo; o que me enviou é o único verdadeiro Enviador”. Procuravam prendê-lo e ninguém lhe pôs as mãos: impotência igual à malignidade. “Quando o Cristo vier, fará mais sinais?”: que poderá fazer que este já não tenha antecipado e eclipsado? Linguagem de gente amiga, abafada pelos superiores. Os fariseus, ouvindo os murmúrios, mandaram prendê-lo. “Ainda um pouco de tempo estou convosco”: vosso desejo de livrar-vos de mim será cedo demais cumprido; parto para onde não podeis vir, e nem quando buscardes quem agora desprezais o achareis — gritos egoístas, não penitentes. Não o compreendem, mas temem o aviso solene.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 44,
    textPt:
      'O último e grande dia é o oitavo: enquanto o sacerdote derramava sobre o altar água de Siloé, cantando “com alegria tirareis água das fontes da salvação”, Jesus pôs-se de pé e clamou: “se alguém tem sede, venha a mim e beba!” À samaritana, o proeminente era o dom da água viva; aqui, ele mesmo como Fonte de toda satisfação — a proclamação de Jeová, “todos vós que tendes sede, vinde às águas”, soando por carne humana. Restam duas alternativas: “é réu de morte” ou “meu Senhor e meu Deus!”. “Como diz a Escritura” refere-se a Isaías 58:11, Joel 3:18, Zacarias 14:8 e Ezequiel 47. “Do seu ventre”, do homem interior, fluirão rios de água viva: copiosidade e difusão para outros. Falava do Espírito, que abre essa fonte e assegura seu fluxo; só em ligação crente com Cristo alguém o recebe. “Ainda não fora dado”: dependia da partida ao Pai, e o dom indicava que o crucificado era o Eleito de Deus. “Da Galileia virá o Cristo?” contra Belém: tivessem indagado, achariam que veio da Galileia e de Belém.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 7, verseStart: 45, verseEnd: 53,
    textPt:
      '“Por que não o trouxestes?” “Nunca homem algum falou como este homem”: nobre testemunho de homens sem sofisticação, enfeitiçados pela grandeza misteriosa e pureza do ensino; foi de Deus, para o braço ficar paralisado, pois a hora ainda não viera. “Também vós fostes enganados?”: nos próprios servos, intolerável. “Creu nele algum dos chefes?”: muitos criam, inclusive Nicodemos e José, mas nenhum o confessara abertamente. “Este povo”, a multidão ignorante, “que não conhece a lei” por saber escolar, “é maldito”: xingamento de raiva e escárnio. Nicodemos reaparece após quase três anos, membro do conselho. “A nossa lei julga alguém sem primeiro o ouvir?”: réplica própria, mas mansa demais. “Também tu és da Galileia?” “Da Galileia não se levanta profeta”: estranho — Jonas e Elias não surgiram da Galileia? A raiva é cega; era por ter “pesquisado” que Nicodemos fora até onde foi. Cada um foi para sua casa: é assim impotente vossa raiva?',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento (João 7)
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 9,
    textPt:
      'Andava e ensinava pela Galileia, pois os chefes — não o povo comum — procuravam matá-lo. A Festa dos Tabernáculos, no dia quinze de tisri, celebrava-se em cabanas, em memória das tendas no deserto; oito dias, o oitavo o grande dia; Josefo e Filo a chamam a maior festa. Os irmãos supunham Jesus buscando popularidade: a multidão seria ocasião de tornar-se conhecido — dito provavelmente em escárnio, sofrimento que também devemos esperar de parentes. Talvez nunca tivessem presenciado milagre, sabendo só por relato. “Meu tempo ainda não chegou”: ir com as multidões teria aparência de parada. “Vosso tempo sempre está pronto”: vossa ida não excita tumulto. “O mundo não pode odiar-vos”: tendes o mesmo espírito dele; “a mim me odeia, porque testifico dele” — proclamar os homens depravados causou a oposição. Ficou até meados da festa: prudência e oposição a parada.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 7, verseStart: 10, verseEnd: 13,
    textPt:
      'Havia murmuração, contenção e disputa: “ele engana o povo”, iludindo-o ao pretender ser o Messias. “Ninguém falava abertamente dele”: a palavra é comumente “ousadamente”, e refere-se aos que realmente criam — os inimigos não estavam calados, mas os amigos não tinham confiança de falar o que pensavam. Muitos supunham-no o Messias e nem isso ousavam professar; tudo o que diziam a favor era ser homem bom. Há sempre muitos assim, que louvam a moral, os preceitos e a vida santa de Jesus, envergonhados de falar da sua divindade, da expiação e de depender dele para a salvação.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'Em meados da festa, ensinava no templo diante de multidões. “Como sabe letras?”: conhecimento das Escrituras que excitava espanto, sem instrução nas escolas judaicas. “Minha doutrina não é minha”: é de Deus, que me comissionou a ensinar. “Se alguém quiser fazer a vontade dele”: disposição de render tudo a Deus; conhecerá a doutrina por evidência interna — ela se recomenda à razão e à consciência, e o desejo de obedecer leva a sentir a necessidade de Salvador, expiação e Espírito Santo. Exige coração honesto, não grande saber. Quem fala por autoridade própria busca a própria glória; “nele não há injustiça”, falsidade ou engano. “Moisés não vos deu a lei?”: acusaram-no de violá-la curando no sábado e buscaram sua vida; fingindo reverência, eram seus violadores. Circuncisão e sábado são anteriores a Moisés. Se circuncidar no sábado é lícito, quanto mais restaurar inteiramente um homem. “Não julgueis segundo a aparência”: candidamente, buscando o espírito da lei; obras de misericórdia são lícitas.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 36,
    textPt:
      '“Sabem os chefes que este é o Cristo?”: supunham que se convenceram, mas não queriam fazê-lo saber — tentaram matá-lo e agora ele fala ousadamente sem interrupção. “Conhecemos este homem, de onde é” contra “ninguém saberá de onde é”: esperava-se o Messias nascer em Belém, mas fingira-se que depois se esconderia e reapareceria de lugar inesperado, como Moisés no Egito. “Vós me conheceis”: tendes evidência suficiente da minha missão. Procuravam prendê-lo; sua hora, tempo designado da morte, ainda não chegara. “Fará mais milagres?”: evidência abundante os fazia crer. Os fariseus mandaram prendê-lo. “Ainda um pouco de tempo estou convosco”: fala de ternura a quem buscava sua vida, oferecendo salvação. “Buscar-me-eis e não me achareis”: a nação buscará o Messias para livrá-la dos romanos e será desapontada — não pecadores buscando Cristo devidamente, o que nunca é em vão. “Irá aos dispersos entre os gregos?” Jesus não respondeu, desviando-os da especulação para a salvação pessoal.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 44,
    textPt:
      'O último dia, o oitavo, encerramento da festa; nele provavelmente se tirava água de Siloé, derramada com vinho sobre o sacrifício — cerimônia não ordenada por Moisés. Jesus clamou durante ela, para ilustrar sua doutrina e desviar de rito incapaz de dar vida eterna. “Se alguém tem sede”, espiritualmente: convite pleno e livre; “venha a mim”, o Messias, e ache suprimento superabundante. “Como diz a Escritura”: não uma passagem só, mas a substância das declarações, particularmente Isaías 58:11. “Do seu ventre”, do coração, fluirão rios: piedade que estende bênçãos a outros; cristãos serão instrumentos do derramamento do Espírito. A piedade cristã é difusiva: ninguém crê sem desejar que outros creiam. “O Espírito ainda não fora dado” nas medidas plenas de depois da ascensão; certas medidas sempre foram dadas aos antigos santos. As influências do Espírito desceriam principalmente após sua morte, causa procuradora da bênção.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 7, verseStart: 45, verseEnd: 53,
    textPt:
      'Os guardas, impressionados e tomados de temor, não ousaram prendê-lo: testemunho da eloquência de Jesus; homens maus podem ser contidos pela verdade; Deus preserva seus amigos mesmo contra a mais alta autoridade. “Também vós fostes enganados?”: tinham suas pretensões por impostura certa, sem examinar; candura exigiria indagar a evidência. “Creu nele algum dos chefes?”: reprimiam o juízo privado e tratavam a doutrina de Jesus com desprezo, sobretudo por abraçada pelo povo. “Este povo”, a ralé, “que não conhece a lei” das escolas dos fariseus, “é maldito”: desprezo — mas dele foram escolhidos a maioria dos cristãos; se era ignorante, culpa dos chefes, cujo ofício era ensiná-lo. Nicodemos: quem foi tímido pode ser ousado. “A nossa lei julga alguém sem primeiro o ouvir?”: condenar sem acusação, defesa ou testemunha violava todo direito; presume-se inocente até provado culpado. “Também tu és da Galileia?”: ridículo, arma dos orgulhosos. Cada um foi para sua casa, em confusão: Deus fez a ira do homem louvá-lo.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas (João 7)
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 7, verseStart: 1, verseEnd: 9,
    textPt:
      'Jesus continuou na Galileia por alguns meses depois da segunda Páscoa; não queria continuar na Judeia, porque os que não criam — em particular principais sacerdotes, escribas e fariseus — buscavam ocasião de matá-lo. Da Festa dos Tabernáculos, tempo, modo e razão vejam-se em Levítico 23. Os irmãos, assim chamados segundo o modo judaico de falar, eram primos, filhos da irmã de sua mãe: “sai daqui”, deste lugar obscuro. “Ninguém faz coisa assim em segredo”, mas deseja ser de utilidade pública; “se realmente fazes estas coisas”, os milagres relatados, “mostra-te ao mundo”, a todos os homens. “Vosso tempo sempre está pronto”: este ou qualquer tempo vos convém. “O mundo não pode odiar-vos”, porque sois do mundo; “a mim me odeia”, e a todos os que dão o mesmo testemunho.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 7, verseStart: 10, verseEnd: 13,
    textPt:
      'Subiu também à festa: foi sua penúltima viagem a Jerusalém; na seguinte, subiu e sofreu. Os judeus são os homens da Judeia, particularmente de Jerusalém. Havia muita murmuração entre a multidão: muitos cochichos, muitos debates privados entre os vindos de lugares distantes. Ninguém falava abertamente dele, a seu favor, por medo dos que estavam em autoridade.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 7, verseStart: 14, verseEnd: 24,
    textPt:
      'Em meados da festa de oito dias — provavelmente no sábado —, subiu ao templo diretamente. “Como sabe letras, sem ter aprendido?”: como conhece tão bem a literatura sagrada, sem ter aprendido em lugar algum de educação? “Minha doutrina não é minha”, adquirida por aprendizagem, “mas do que me enviou”, imediatamente infundida por ele. “Se alguém quiser fazer a vontade dele, conhecerá a doutrina”: regra universal; quem está inteiramente disposto a fazê-la saberá certamente a vontade de Deus. “Nele não há injustiça”: nenhum engano. “Vós sois injustos”: violais a lei de que professais zelo. O povo diz “tens demônio”, espírito mentiroso; os de longe provavelmente não conheciam o desígnio dos chefes. “Uma obra fiz” em Betesda, e vos maravilhais por ser no sábado. Se circuncidar no sábado não é mal, por que ira — já de dezesseis meses — por curar um homem, corpo e alma, no sábado?',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 7, verseStart: 25, verseEnd: 36,
    textPt:
      '“Quando o Cristo vier, ninguém saberá de onde é”: tradição verdadeira quanto à natureza divina, cuja geração ninguém podia declarar; não quanto à humana, pois família e nascimento foram plainamente preditos. Jesus clamou: conheceis de onde sou como homem, mas não minha natureza divina nem que sou enviado de Deus. “Eu sou dele”, por geração eterna, “e ele me enviou”: a missão segue-se à geração. “Sua hora” é o tempo do sofrimento. “Buscar-me-eis”, a quem agora desprezais: texto comentado neste capítulo e no seguinte. “Onde eu estou”, dito na terra falando de estar no céu, insinua presença perpétua lá em sua natureza divina. “Irá aos dispersos entre os gregos?”: judeus espalhados em nações pagãs; ou ensinará os próprios pagãos?',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 7, verseStart: 37, verseEnd: 44,
    textPt:
      'No último e grande dia havia a maior afluência de povo; buscavam água na fonte de Siloé, que os sacerdotes derramavam sobre o grande altar cantando: “com alegria tirareis água das fontes da salvação”. Comemoravam também a água da rocha e oravam por chuvas oportunas. “Quem crê em mim” responde ao “venha a mim”: quem vem pela fé terá a alma mais íntima cheia de água viva, abundância de paz, alegria e amor, que fluirá também para outros. “Como diz a Escritura”: referência geral às Escrituras que falam da efusão do Espírito sob a semelhança de derramar água. “O Espírito Santo ainda não fora dado”: seus frutos ainda não eram dados, mesmo aos verdadeiros crentes, nessa medida plena. “O profeta” é o precursor esperado do Messias. “De Belém”: como esqueceram que Jesus nascera lá? Herodes não lhes dera razão terrível de lembrar?',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 7, verseStart: 45, verseEnd: 53,
    textPt:
      '“Creu nele algum dos chefes”, homens de posição, “ou dos fariseus”, homens de saber e religião? “Este povo, que não conhece a lei”, ralé ignorante, “é maldito”: exposto, por essa ignorância, a ser seduzido. Nicodemos, agora com um pouco mais de coragem, membro do grande conselho, diz: não agimos como quem não conhece a lei, sentenciando um homem antes de ouvi-lo? Responderam com reflexão pessoal; o argumento não podiam responder. “Também tu és da Galileia?” “Da Galileia não se levanta profeta”: não podiam deixar de saber o contrário — Jonas, Naum e Elias surgiram da Galileia; e Jesus nascera em Belém, pelo registro público e genealogias de Davi. A pobre resposta não suportaria exame, e impediram réplica. Cada um foi para sua casa: a pergunta curta e plaina de Nicodemos estragou as medidas deles e dissolveu o conselho! Palavra dita a tempo, como é boa, sobretudo com a bênção de Deus.',
  },
];
