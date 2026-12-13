/**
 * Fase 4 do comentário clássico — lote João 3 + Romanos 8.
 *
 * Seções NOVAS dos quatro comentaristas que já existem no app
 * (Matthew Henry, Jamieson-Fausset-Brown, Albert Barnes e
 * John Wesley), expandindo a cobertura para João 3 inteiro e
 * Romanos 8 inteiro. O trecho Romanos 8:28–31 já existia em
 * classicCommentary.ts para os quatro autores e NÃO é repetido aqui.
 *
 * Fontes (originais em inglês em domínio público, conferidas em
 * 13 dez 2026 — relação em COMENTARISTAS-DOMINIO-PUBLICO.md):
 * - Matthew Henry (1662–1714), comentário CONDENSADO — conferido no
 *   BibleStudyTools (transcrição do condensado). A tradução da CPAD
 *   é protegida e não foi copiada nem consultada.
 * - Jamieson, Fausset e Brown (1871), "Commentary Critical and
 *   Explanatory on the Whole Bible" — edição eletrônica do CCEL
 *   declarada domínio público; João 3 conferido no Internet Sacred
 *   Text Archive e Romanos 8 no Blue Letter Bible (mesmo texto).
 *   Em Romanos o autor da seção é David Brown.
 * - Albert Barnes (1798–1870), "Notes on the Bible" (NT) — João 3
 *   conferido no King James Bible Online e Romanos 8 no Internet
 *   Sacred Text Archive (mesmo texto das Notas; CCEL confere).
 * - John Wesley (1703–1791), "Notas Explicativas" sobre o NT
 *   (1755) — João 3 conferido no CCEL e Romanos 8 no Internet
 *   Sacred Text Archive (mesmo texto).
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida. Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Este arquivo ainda não está importado pelo app; a integração
 * (juntar PHASE4_SECTIONS às seções de classicCommentary.ts) é de
 * outra frente.
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Matthew Henry — comentário condensado
  // ============================================================
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 21,
    textPt:
      'Nicodemos teve medo ou vergonha de ser visto com Cristo, e veio de noite — quando a religião está fora de moda, há muitos “nicodemitas”. Jesus o recebeu bem, ensinando-nos a encorajar bons começos fracos; e quem veio de noite depois o confessou publicamente. Ele não falou de assuntos de Estado, mas da própria alma. Nascer de novo é nova natureza, novos princípios e afeições, por obra do Espírito. A água aponta para o batismo que significa esse nascimento, sem que todos os batizados, e só eles, sejam salvos. Como o vento, o Espírito sopra onde quer: causas ocultas, efeitos claros. Como os israelitas picados sararam olhando para a serpente de bronze, somos curados crendo em Cristo levantado: “Olha e vive”. Quem não crê já está condenado — a incredulidade é pecado contra o próprio remédio. A regeneração é o grande assunto, diante do qual tudo o mais é ninharia.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 36,
    textPt:
      'João estava plenamente satisfeito com o lugar e a obra que lhe foram designados, mas Jesus vinha para uma obra mais importante. João sabia que Jesus cresceria em honra e influência — do seu governo e da sua paz não haveria fim — enquanto ele mesmo seria menos seguido. Sabia também que Jesus veio do céu como Filho de Deus, ao passo que ele era um homem pecador e mortal, que só podia falar dos assuntos mais simples da religião. As palavras de Jesus eram as palavras de Deus, pois ele tinha o Espírito não por medida, como os profetas, mas em toda a plenitude. A vida eterna só pode ser obtida pela fé nele; e os que não creem no Filho de Deus não podem participar da salvação — sobre eles a ira de Deus permanece para sempre.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 10,
    textPt:
      'Os crentes podem ser corrigidos pelo Senhor, mas não serão condenados com o mundo: estão seguros pela união com Cristo mediante a fé. A pergunta decisiva é qual é o princípio do nosso andar — a carne ou o Espírito, a velha ou a nova natureza; para qual deles fazemos provisão, por qual somos governados? A lei exigia obediência interior, além dos deveres exteriores. Deus mostrou o seu horror ao pecado nos sofrimentos do seu Filho na carne, para que o crente fosse perdoado e justificado: fez-se satisfação à justiça divina e abriu-se o caminho da salvação. Pelo Espírito, a lei do amor é escrita no coração; a justiça da lei não é cumprida por nós, mas, bendito seja Deus, é cumprida em nós. A mente carnal não é só inimiga de Deus: é a própria inimizade, e precisa ser quebrada e expulsa. Se o Espírito está em nós, Cristo está em nós, e a alma está viva para Deus.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'rom', chapter: 8, verseStart: 11, verseEnd: 17,
    textPt:
      'A justiça de Cristo imputada guarda a alma, a melhor parte, da morte, e há vida reservada também para o corpo mortal, que o Espírito vivificará. Daí o dever de andar não segundo a carne, mas segundo o Espírito: quem vive habitualmente segundo as cobiças corruptas certamente perecerá nos seus pecados, professe o que professar. Que pode uma vida mundana apresentar que valha esse nobre prêmio da nossa alta vocação? Mortifiquemos, pois, a carne pelo Espírito. A regeneração traz uma vida nova e divina, ainda que fraca; e os filhos de Deus têm o Espírito trabalhando neles a disposição de filhos, não o espírito de escravidão da antiga dispensação, nem aquele sob o qual muitos estiveram na conversão. Muitos falam paz a si mesmos, a quem Deus não fala paz; mas os santificados têm o Espírito testificando com o espírito deles. Embora agora pareçamos perdedores por Cristo, no fim não seremos perdedores por ele.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      'Os sofrimentos dos santos não atingem além das coisas do tempo, nem duram além do tempo presente: são aflições leves e de um momento. Toda a criação espera com ardente expectativa a manifestação dos filhos de Deus na glória; sobre ela caiu impureza e fraqueza pela queda do homem, mas esse estado é em esperança: Deus a livrará de estar escravizada à depravação humana. O pecado é a causa culpada de todo o sofrimento que existe na criação. Tendo recebido as primícias do Espírito, os nossos desejos se avivam; o consolo do crente está mais na esperança do que na posse, e ele precisa de paciência — o caminho é áspero e longo, mas aquele que há de vir virá. E o Espírito sustenta os cristãos nas orações: ilumina, ensinando o que pedir; santifica, despertando as graças da oração; consola, silenciando os temores. Ele é a fonte de desejos para com Deus maiores do que as palavras podem expressar.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'rom', chapter: 8, verseStart: 32, verseEnd: 39,
    textPt:
      'Nada no céu e na terra exibe tanto o amor livre de Deus quanto o dom do seu Filho coigual, dado como expiação na cruz; todo o resto decorre da união com ele. Quem nos preparou uma coroa e um reino dará o que precisamos no caminho até lá. Se Deus justifica, isso responde a todas as acusações. Pela morte de Cristo a nossa dívida foi paga; a ressurreição é a evidência de que a justiça divina foi satisfeita. Temos esse Amigo à direita de Deus, fazendo intercessão. Tendo Deus manifestado o seu amor ao dar o próprio Filho, como pensar que alguma coisa anularia esse amor? As tribulações não mostram diminuição dele. Ninguém pode tirar Cristo do crente, nem o crente de Cristo — e isso basta. Quando a morte quebra todas as outras uniões, ela leva a alma do crente à união mais próxima com o seu amado Senhor, para sempre.',
  },

  // ============================================================
  // Jamieson, Fausset e Brown (1871) — em Romanos, David Brown
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 15,
    textPt:
      'Em Nicodemos, sinceridade e timidez lutam: ele vem de noite e confessa Jesus vindo de Deus, porém só como “mestre”. A resposta é brusca e cortante, feita para abalar todo o edifício da religião daquele homem: “um homem” — não só um judeu — precisa nascer de novo, com revolução fundamental no pensar, sentir e agir. Que os próprios judeus precisassem disso era incompreensível para ele. “Da água e do Espírito” é purificação completa pelo Espírito (Ezequiel 36:25–27), sendo a água o símbolo. A carne é o homem inteiro corrompido: nem voltar ao ventre da mãe o aproximaria do novo nascimento. “Vós deveis” — vós, não nós: Jesus se apresenta separado dos pecadores. Como mestre de Israel, Nicodemos era culpável por ignorar doutrina já revelada no Antigo Testamento. E a serpente levantada vela a cruz: o remédio se assemelha à doença, está exposto à vista, e a cura vem pelo olhar da fé.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 3, verseStart: 16, verseEnd: 21,
    textPt:
      'O quadro tem compartimentos: “o mundo”, prestes a perecer; o imenso “amor de Deus”, medido pelo dom; o dom — “deu o seu Filho unigênito”; o fruto — vida eterna; e o modo — crer no Filho. Como o judaísmo estreito de Nicodemos desapareceria no brilho desse Sol da justiça nascendo sobre “o mundo”! A condenação pode ser o desfecho da missão para muitos, mas não é o objetivo dela, que é puramente salvador. Quem crê já passou da morte para a vida; quem não crê permanece voluntariamente condenado. Amar as trevas só se conhece pela rejeição deliberada de Cristo — mas isso o revela terrivelmente. Quem pratica a verdade vem para a luz, para que tudo nele se mostre divinamente operado: o “israelita de verdade, em quem não há dolo”.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 36,
    textPt:
      'João ainda batiza porque ainda não fora preso — o ministério do Senhor não começou com a prisão dele. À queixa ciumenta dos discípulos, ele responde nobremente: cada um tem a sua obra designada do céu; a noiva não é dele, e basta-lhe ser o amigo do Noivo — “Ele deve crescer, e eu diminuir”. A razão: o Mestre vem de cima e não é “da terra” nem na pessoa nem na palavra; os servos, nascidos da terra, participam da sua terrenidade. É a linha mais nítida entre Cristo e todos os mestres humanos: eles têm o Espírito em grau limitado, mas a ele Deus não o dá por medida — é a plenitude inteira, em comunicação permanente. Quem crê já tem a vida eterna; sobre quem não crê, a ira de Deus permanece.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 17,
    textPt:
      'Brown chama o capítulo de conclusão de todo o argumento. “Nenhuma condenação” é fato jurídico, mas não mero arranjo legal: é união de vida com a Cabeça, pelo Espírito que habita em nós. A cláusula “que não andam segundo a carne” parece, pelos manuscritos, ter vindo do versículo 4. A lei não podia libertar, fraca por falar a uma natureza corrompida; Deus enviou o seu “próprio Filho” — Filho antes de ser enviado — em semelhança de carne pecaminosa: realidade da nossa carne, só semelhança da condição pecaminosa, pois o pecado não é propriedade da humanidade. Assim Deus condenou o pecado a perder o poder. Quem não tem o Espírito de Cristo “não é dele”; o corpo está morto, mas o espírito é vida, e o Espírito vivificará os corpos mortais. “Se não matais o pecado, ele vos matará.” Guiados pelo Espírito, somos filhos por adoção — herdeiros, sofrendo com Cristo para com ele sermos glorificados.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      'Diante da glória que há de vir, os sofrimentos presentes afundam na insignificância. A criação geme sob a degradação e anseia pela revelação dessa glória: sujeita à vaidade não por decadência natural, mas pelo poder que ligou o seu destino ao do homem, será libertada para a liberdade da glória dos filhos de Deus — se por causa do homem a terra foi amaldiçoada, é justo que participe da sua recuperação. Nós também gememos esperando a adoção: a redenção do próprio corpo da sepultura. “Em esperança somos salvos”: mais em esperança do que em posse, e a espera paciente é a nossa atitude. Na oração, a dificuldade é pedir “como convém”, com a visão ainda velada. Então os gemidos inarticulados são o veículo do Espírito: ele está neles, dando às emoções que acendeu a única linguagem de que são capazes, e o Perscrutador dos corações sabe o que ele quer dizer.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'rom', chapter: 8, verseStart: 32, verseEnd: 39,
    textPt:
      '“Não poupou o próprio Filho” ecoa Gênesis 22, onde Abraão “não reteve” o filho, o único: em Deus, foi misterioso autossacrifício paternal, inconcebível se Cristo não fosse o Filho próprio de Deus. Com ele, Deus nos dá todas as coisas, incluídas no Dom dos dons. “Quem intentará acusação?” mostra o sentido de justificar: absolver da culpa, o oposto de ter alguém por culpado. Cristo morreu, e mais: ressuscitou, vivo para ver a eficácia da sua morte. A sessão à direita denota o poder de salvar; a intercessão, a vontade de fazê-lo: “Pai, quero que onde eu estiver estejam comigo os que me deste”. O amor é o de Cristo por nós, não o nosso por ele: a confiança está em que o amor dele nunca mudará. Paulo diz não “o quê”, mas “quem”, como se aflições fossem gladiadores armados; e somos “mais que vencedores”, de modo preeminente. Nada criado poderá separar-nos: o capítulo nos deixa nos braços do Amor eterno.',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 15,
    textPt:
      'Barnes lê Nicodemos com caridade: não se diz por que veio de noite, mas, como o Salvador não o repreendeu, não devemos culpar onde Jesus não culpou. A melhor oportunidade de ensinar homens de posição é quando estão sozinhos. “Se alguém não nascer de novo” inclui cada homem: não bastava ser judeu. “Água” é o batismo, sinal e selo das influências renovadoras do Espírito e caminho regular de entrada na igreja; negligenciá-lo é negligenciar mandamento claro — embora não se possa dizer que nenhum não batizado possa ser salvo. É preciso também nascer do Espírito: coração mudado, amor ao pecado abandonado. O vento não se vê, mas os efeitos se veem — o licencioso torna-se puro, o rebelde, manso; ora tempestade, ora brisa suave, assim varia a operação do Espírito. A serpente de bronze ilustra a obra de Cristo: remédio levantado à vista de todos, cura pelo olhar da fé.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 3, verseStart: 16, verseEnd: 21,
    textPt:
      '“Deus amou o mundo” não significa que aprovou a conduta dos homens: é amor de benevolência, não de complacência — Deus odeia o pecado e ama o pecador, como pai que ama o filho e se opõe à sua conduta. “O mundo” é toda a humanidade rebelada: todos em ruína, e Deus deu o Filho, dom imerecido, entregando-o à cruz por todos. Jesus não veio então para condenar: a sentença foi adiada e ofereceu-se perdão. Quem crê, confiando nele como quem morreu em seu lugar, não é condenado; quem não crê já está condenado pela consciência, pela lei e no juízo de Deus. Quem rejeita a oferta agrava a culpa numa “dupla condenação”. Os homens amam as trevas porque as suas obras são más; quem pratica a verdade vem para a luz, querendo que as suas obras sejam feitas em Deus.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 36,
    textPt:
      'Que houvesse “muitas águas” em Enom prova nada quanto ao modo do batismo: fontes eram necessárias para as multidões, qualquer que fosse o modo. João, ainda não preso, continuava trabalhando. A queixa dos seus discípulos era ciúme: muitos amam mais a sua seita do que a Cristo; a piedade verdadeira alegra-se de que pecadores se voltem para Cristo. João responde sem espírito de partido: todo o sucesso vem do céu; a noiva pertence ao Noivo, e a honra do amigo é ouvir a sua voz. “Ele deve crescer, e eu diminuir”, como a estrela da manhã diante do sol nascente. Quem recebe o testemunho de Cristo põe-lhe o selo, empenhando-se de que Deus é verdadeiro. A ele o Espírito não é dado por medida, como aos profetas, mas plena e continuamente. Quem crê já tem a vida eterna, vida começada aqui; sobre quem não crê a ira de Deus permanece.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 17,
    textPt:
      'O evangelho efetua o que a lei não podia: a lei só produzia conflito; o evangelho dá vida e livra da condenação. “Nenhuma condenação” não quer dizer que o pecado nos crentes não seja condenado, mas que o evangelho não pronuncia condenação como a lei — o ofício dele é perdoar — e que não há condenação final para os unidos a Cristo. Quem vive para gratificar os desejos corruptos não pode ser cristão; quem tem os frutos do Espírito, esse é cristão. A lei era fraca pela força das paixões; Deus enviou o Filho como oferta pelo pecado. Em nota suplementar, Barnes sublinha que os versículos 1–4 tratam da justificação. Ou os pecados morrem, ou morremos nós. Os guiados pelo Espírito são filhos por adoção, recebidos por puro amor soberano. O Espírito testemunha produzindo os seus frutos. Coerdeiros com Cristo — ele Filho por natureza, nós por adoção —, sofrendo com ele para com ele sermos glorificados.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      'Os sofrimentos do presente são nada diante da glória: nada em grau, leves diante do peso eterno de glória; nada em duração, de um momento diante do eterno. Quanto a “a criatura” que espera, Barnes reconhece a dificuldade, mas defende a sua leitura: é o cristão renovado, sujeito por designação de Deus — não por escolha — a vaidade e conflito, com esperança de libertação. Permanecemos aqui para fazer bem aos semelhantes e ser treinados para o céu. A esperança une desejo forte e expectativa correspondente; por isso o cristão suporta provações com paciência. O Espírito ajuda as nossas fraquezas como quem sustenta junto um fardo: dá força, desperta esforço, ministra consolações. Não sabemos o que pedir, por ignorarmos o que é melhor e as nossas necessidades; o Espírito intercede não orando por nós, mas nas nossas orações, sustentando-nos nos suspiros interiores que não se expressam em linguagem e são entendidos por aquele que perscruta os corações.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'rom', chapter: 8, verseStart: 32, verseEnd: 39,
    textPt:
      'Deus entregou o Filho por todos os cristãos — até pelo mais humilde do rebanho. O argumento é do maior para o menor: quem deu o dom maior dará gratuitamente tudo o que for necessário — tudo é graça. “Quem intentará acusação” é linguagem dos tribunais. Seria absurdo que o mesmo Ser que justifica — perdoa e declara justo — voltasse a condenar. E quem condenará? Cristo, o Juiz, morreu para salvar, não para destruir; ressuscitou para a nossa justificação; está à direita de Deus, entronizado com referência à salvação da sua igreja; e intercede por nós. Tendo o Juiz por amigo, estamos seguros. Quanto a “quem nos separará do amor de Cristo”, Barnes entende, na sua leitura característica, o nosso amor a Cristo: tão forte que sobrevive a tribulação, angústia, perseguição, fome, perigo e espada — provações que poderiam cansar os seus seguidores, mas tornam o amor mais forte e a confiança inabalável.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas sobre o Novo Testamento
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 21,
    textPt:
      'Nicodemos veio por desejo, mas de noite, por vergonha. Jesus responde que esse conhecimento não aproveitará se ele não nascer de novo; de outro modo, não experimentará nem o reino interior nem o glorioso. Nenhum privilégio de nascimento dá direito às bênçãos do Messias: é necessária mudança inteira de coração e de vida. Nascer da água e do Espírito é experimentar a mudança interior e ser batizado — onde o batismo pode ser obtido — como sinal e meio dela. Nascer de novo é ser mudado de toda a pecaminosidade para toda a santidade. O fato do vento é claro, o modo das operações do Espírito, inexplicável. Deus amou o mundo — todos, até os que desprezam o seu amor e por isso perecerão; de outro modo, não crer não seria pecado para eles. Crer é com a fé que opera pelo amor, firme até o fim.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 36,
    textPt:
      'Jesus batizava pelos discípulos, por sua ordem; João também batizava, mas referia os que se ofereciam a Jesus. À disputa ciumenta dos seus discípulos, João responde com doce compostura: ninguém pode receber coisa alguma se não lhe for dada do céu. O amigo do Noivo alegra-se, longe de invejar. “Ele deve crescer, e eu diminuir”: assim as luzes que ardem devem diminuir enquanto outros crescem. Aprendamos a pôr-nos, bem como a levantar-nos; e isto console os dias de declínio. Não é improvável que o fim do capítulo sejam palavras do evangelista, não do Batista. Poucos recebem o testemunho de Cristo com fé verdadeira; quem o recebe põe-lhe o selo. A ele Deus não dá o Espírito por medida, mas imensuravelmente. Quem crê já tem a vida eterna, porque ama a Deus; não obedecer é consequência de não crer.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 17,
    textPt:
      '“Agora nenhuma condenação há” — nem pelo presente nem pelo passado. A lei do Espírito é o evangelho, que libertou da lei do pecado e da morte, isto é, da dispensação mosaica. A lei de Moisés não podia conquistar a nossa natureza má; Deus enviou o próprio Filho, puro de pecado, para condenar o pecado na nossa carne — dar sentença de que fosse destruído e o crente inteiramente libertado dele. A justiça da lei é a santidade que ela requeria, cumprida em nós. Quem não tem o Espírito de Cristo governando nele não é cristão — declaração sem exceção. Mortificar é matar também desejos e pensamentos maus. Os guiados pelo Espírito são filhos de Deus: pelos sofrimentos, à glória. Escravidão e adoção são o mesmo Espírito em operações diversas; depois a alma clama “Aba, Pai”. O Espírito testemunha com o nosso espírito, distinto da boa consciência.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      '“A criação” são todas as criaturas visíveis, exceto os crentes; todas sofreram pelo pecado e a todas — exceto os finalmente impenitentes — redundará refrigério da glória dos filhos de Deus. Nem os pagãos retos estão excluídos: nas horas aflitas, até os mais vãos derramam suspiros ao ouvido de Deus. Sujeita à vaidade por Deus, mas não sem esperança, a criação será libertada: destruição não é libertação. Nós também gememos esperando a adoção — como os adotados entre os romanos eram publicamente reconhecidos no fórum, assim os filhos de Deus o serão na ressurreição, com o corpo redimido para a glória. Somos salvos só em esperança, ainda não em posse plena. E o Espírito geme ao ajudar as nossas fraquezas: fracos são entendimentos, desejos e orações. Ele intercede nos nossos corações com gemidos cuja matéria é nossa, mas que ele forma — inexprimíveis até pelos fiéis. Deus conhece a mente do Espírito.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'rom', chapter: 8, verseStart: 32, verseEnd: 39,
    textPt:
      'Quatro sentenças: não poupou o próprio Filho, logo nos dará gratuitamente todas as coisas; entregou-o por todos nós, logo ninguém pode acusar-nos. Títulos como eleitos foram dados a toda a nação de Israel, bons e maus, e depois estendidos aos cristãos gentios — e nada podia cortá-los disso senão a própria apostasia voluntária. A fé não deve parar na morte de Cristo, mas exercitar-se na ressurreição, no reino e na segunda vinda; ele intercede apresentando a sua obediência e as nossas orações santificadas por meio dele. Somos mais que vencedores: ganhamos abundantemente com as provações. “Estou persuadido” segue ordem admirável: nem a morte, porque Cristo morreu; nem a vida, porque ressuscitou; nem anjos, presente ou futuro, porque está à direita de Deus; nem altura nem profundidade, porque intercede por nós.',
  },
];
