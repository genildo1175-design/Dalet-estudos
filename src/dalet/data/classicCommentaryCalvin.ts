/**
 * João Calvino (1509–1564) — reformador de Genebra, autor novo no
 * Dalet Estudos (Fase 4, lote 2, parte B).
 *
 * Obra: comentários bíblicos de Calvino, SÓ na tradução inglesa antiga
 * da Calvin Translation Society (Edimburgo, 1843–1855), em domínio
 * público. Edições e traduções modernas são protegidas: não foram
 * copiadas nem consultadas.
 *
 * Tradutores dos volumes usados: Gênesis, John King; Salmos, James
 * Anderson; João, William Pringle (1847); Romanos, John Owen (1849).
 *
 * Fonte conferida capítulo a capítulo antes da escrita, em 13 dez
 * 2026, na Christian Classics Ethereal Library (CCEL):
 * - Índice:     https://ccel.org/ccel/c/calvin/commentaries/
 * - Gênesis 1:  https://www.ccel.org/c/calvin/comment2/ge1-20.htm
 * - Salmo 23:   https://www.ccel.org/ccel/calvin/calcom08.xxix.html
 *               https://ccel.org/ccel/calvin/calcom08/calcom08.xxix.ii.html
 * - João 1:     https://ccel.org/ccel/calvin/calcom34.vii.ii.html
 *               (e subpáginas vii.i a vii.xi do mesmo volume)
 * - João 3:     https://ccel.org/ccel/calvin/calcom34.ix.i.html
 *               (e subpáginas ix.ii a ix.iv do mesmo volume)
 * - Romanos 8:  https://ccel.org/ccel/calvin/calcom38.xii.ii.html
 *               (e subpáginas xii.i a xii.xii do mesmo volume)
 * Algumas páginas da CCEL vieram truncadas na extração de texto;
 * nesses trechos, a conferência foi completada em transcrições da
 * mesma edição antiga da Calvin Translation Society, nunca em
 * tradução moderna. Notas dos editores antigos não foram atribuídas
 * a Calvino.
 *
 * Cada texto é um resumo/tradução NOSSA, em português brasileiro,
 * feito a partir desse original livre. Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Cobertura desta frente: Gn 1, Sl 23, Jo 1, Jo 3 e Rm 8 (24 seções).
 * O registro do autor em classicCommentary.ts fica para a integração.
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const CALVIN_SECTIONS: ClassicCommentarySection[] = [
  // ---- Gênesis 1 ----
  {
    authorId: 'john-calvin',
    bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      'Para Calvino, "no princípio" não é título de Cristo, mas a afirmação de que o mundo não nasceu perfeito como hoje o vemos: foi criado um caos vazio de céu e terra, semente de tudo o que viria. Bara, "criar" — não yatsar, "moldar" — ensina que o que não existia passou a existir: o mundo foi feito do nada, contra a matéria eterna apenas enfeitada depois. Do plural Elohim ele recusa tirar prova da Trindade, argumento frágil e capaz de confundir as Pessoas. A terra era tohu e bohu, massa informe sustentada pela eficácia secreta do Espírito; sem ele, dissolver-se-ia, como ainda hoje tudo subsiste pelo seu sopro. A luz veio antes do sol para não prendermos o poder de Deus aos instrumentos. E os seis dias são acomodação à nossa capacidade, para fixar a atenção na glória do Criador.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'gen', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'O "firmamento" é rakia, expansão: o espaço aberto acima de nós, ar e céus sem distinção fina, para que céu e terra não se misturem em desordem. As "águas acima" não pedem alegoria de anjos nem astronomia secreta: Moisés trata só da forma visível do mundo, e a história da criação é o livro dos iletrados — as águas que o povo simples percebe são as nuvens suspensas, contidas pela mão de Deus para não nos engolirem. Reunidas as águas de baixo, a terra seca aparece: milagre de bondade, pois por natureza a água cobriria tudo, e Deus nos deu morada. As plantas vieram antes do sol pelo mesmo ensino: a terra só frutifica porque a palavra de Deus lhe infundiu vigor, e a semente perpetua as espécies porque o decreto uma vez pronunciado continua em vigor. Causas segundas só têm o que emprestam da Causa primeira.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'gen', chapter: 1, verseStart: 14, verseEnd: 19,
    textPt:
      'A luz já existia; no quarto dia Deus institui nova ordem e faz do sol, da lua e das estrelas instrumentos que a difundem, para ensinar que toda criatura está sujeita à sua vontade e executa o que ele ordena. São "sinais" das coisas da ordem da natureza — estações, semeadura e colheita, meses e anos para a vida civil —, não licença para os "caldeus e fanáticos" adivinharem destinos pelos astros: o mesmo Deus dissipa os sinais dos adivinhos. Moisés fala em estilo popular, ao alcance de todos: chama a lua de luz menor pelo que ela nos ilumina, não por medida astronômica, e isso não condena a astronomia, arte agradável e útil que desdobra a sabedoria de Deus. Quem "governa" o dia e a noite continua servo e serva: é Deus quem governa, pelo ministério deles.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'gen', chapter: 1, verseStart: 20, verseEnd: 25,
    textPt:
      'No quinto dia, peixes e aves recebem bênção e geração própria, diferente da semente das plantas. Que as aves saiam das águas não deve escandalizar: quem criou o mundo do nada pode tirar aves da água, e Deus, autor da natureza, não seguiu a natureza como guia na criação, mas pôs demonstrações de poder que nos constrangem a admirar. "Deus criou" os grandes animais aquáticos refere-se à massa informe feita do nada, da qual a forma foi então tirada. A bênção não é oração, como a dos homens: ao mandar crescer e multiplicar, Deus infunde fecundidade pela palavra, e essa força, enraizada na natureza, frutifica até hoje. No sexto dia, a terra "produz" animais: elemento morto não gera vida, e o milagre é tão grande quanto criar do nada; as espécies distintas carregam estabilidade e multiplicação segundo o seu tipo.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'gen', chapter: 1, verseStart: 26, verseEnd: 31,
    textPt:
      'Até aqui Deus simplesmente mandava; diante do homem, "façamos" é linguagem de deliberação, tributo à excelência da obra: o homem é um mundo em miniatura, espécime preeminente da sabedoria, justiça e bondade divinas. Deus não consultou terra nem anjos, mas a si mesmo — e daí os cristãos concluem, com razão, a pluralidade de Pessoas. Imagem e semelhança não diferem: os hebreus repetem a mesma coisa com palavras diversas. A imagem não é o corpo, nem só o domínio, que é parte pequena dela; julga-se pela restauração: a regeneração espiritual a refaz, e justiça e verdadeira santidade são sua parte principal, dentro da perfeição de toda a natureza — juízo reto, afetos em harmonia com a razão, sentidos sãos. O domínio vale para toda a posteridade, e o mundo já estava provido antes de o homem nascer: rico antes de nascer, cuidado pelo Pai. No fim, "muito bom": simetria perfeita, nada a acrescentar.',
  },

  // ---- Salmo 23 ----
  {
    authorId: 'john-calvin',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 2,
    textPt:
      'Calvino lê o salmo como pura ação de graças, sem queixas: Davi, já em posse pacífica do reino e cercado de riquezas e honras, não enterra Deus no esquecimento, como fazem os mundanos quando a prosperidade os embriaga e gera insolência. Ao contrário, faz dos benefícios escadas para se aproximar de Deus, refreando a carne e acendendo a gratidão. Chamar Deus de pastor louva o cuidado providencial: ele toma nome e condição baixos, sinal de amor terno, e estranho é não sermos atraídos a descansar sob sua guarda. Mas ele é pastor só dos que, tocados pela própria fraqueza e pobreza, permanecem no aprisco e se rendem ao seu governo — Davi, poderoso e rico, confessa-se pobre ovelha. Abundância sem Deus é vazia e faminta; sob seu cuidado, nada falta: pastos verdejantes e águas tranquilas dizem alimento, bebida e sombra, sem que o Pastor omita coisa alguma.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'sal', chapter: 23, verseStart: 3, verseEnd: 4,
    textPt:
      '"Restaurar a alma" é o pastor nutrindo a ovelha doente e fraca: Deus sustenta, revigora e afasta o que é nocivo. As "veredas da justiça", mantida a metáfora, são caminhos fáceis, planos e diretos por onde a ovelha anda sem tropeçar — e tudo "por amor do seu nome", não por mérito nosso: termos sido escolhidos como ovelhas procede da bondade livre e soberana de Deus. Estar sob sua proteção não livra dos perigos e aflições comuns; Davi não promete prazeres contínuos, mas se fortalece, ainda na prosperidade, para suportar calamidades futuras. O vale da sombra da morte — treva densa, perigo iminente, como covis escuros de feras — não é atravessado sem medo: fé não é ausência total de temor, mas vencer o medo fixando os olhos no cajado e na presença do Pastor. Agora ele se apresentou como pastor na pessoa do Filho unigênito, mais claramente que sob a lei.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'sal', chapter: 23, verseStart: 5, verseEnd: 6,
    textPt:
      'Deixada a figura, Davi repete sem véu a beneficência de Deus: a mesa diante dos perseguidores é sustento dado sem trabalho de sua parte, como pai que estende a mão para alimentar o filho — e Deus não desiste de ser liberal, embora muitos invejem o abençoado. Óleo e cálice transbordante falam de abundância além do necessário, riqueza real; nem todos são tratados com a mesma liberalidade, mas todos devem gratidão, e os ricos, moderação: saber viver na escassez e na abundância, sem se dissolver em prazeres. Davi, mesmo vivendo das rendas do reino, via Deus como seu mordomo, que trazia comida e bebida do próprio depósito no tempo oportuno. A confiança de que bondade e misericórdia o seguirão nasce da promessa, não da experiência. E o alvo é habitar na casa do Senhor: não viver por viver, mas para o temor, o serviço e a herança eterna.',
  },

  // ---- João 1 ----
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      '"No princípio era o Verbo": para Calvino, a restauração humana precisava ser obra do Filho de Deus, por quem tudo foi criado e que sopra vida e energia nas criaturas e as sustenta. Ele é chamado Verbo porque é a Sabedoria e a Vontade eternas de Deus, imagem viva do seu propósito: como a fala humana revela a mente, Deus se revela pelo seu Verbo. "O Verbo estava com Deus" distingue o Filho das criaturas e refuta Sabélio: há distinção real de Pessoa, sem divisão da essência. "Nele estava a vida" não é só criação, mas preservação contínua — sem a inspiração constante do Verbo, tudo decairia —, e a vida humana vem unida à luz do entendimento. A luz brilha nas trevas: resta alguma luz natural e razão, suficiente para tirar desculpas, mas a mente caída está cega; vendo, não vê. Não é elogio da natureza depravada.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'João Batista é arauto enviado por Deus; seu testemunho não supre necessidade de Cristo, mas serve ao nosso bem. Ele não é a luz: advertência contra fixar os olhos no amanhecer e negligenciar o sol. Cristo é a fonte única e eterna de iluminação; tudo o mais empresta esplendor. A "luz verdadeira que ilumina todo homem" é sobretudo a luz comum da natureza, razão e distinção entre bem e mal gravadas na consciência, obscurecidas pelo pecado até restarem faíscas — muito inferior à fé, pois só o Espírito abre a porta do reino aos eleitos. O mundo feito por ele não o conheceu: ingratidão de beber do riacho sem pensar na fonte. Receber Cristo é crer nele; o direito de filhos de Deus não é mera possibilidade do livre-arbítrio: quem crê já é filho, e a fé é dom do céu, fruto da regeneração.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 1, verseStart: 14, verseEnd: 18,
    textPt:
      '"O Verbo se fez carne": carne sublinha a condição baixa, frágil e mortal assumida pelo Filho, não natureza corrupta nem corpo sem alma. Contra Apolinário, Nestório, Êutiques e Serveto, Calvino sustenta duas naturezas unidas numa só Pessoa, sem confusão nem separação. "Habitou" é armar tenda entre nós por tempo determinado. "Vimos a sua glória" — nem todos viram, só olhos abertos pelo Espírito; a majestade ficou velada sob a carne, mas seu esplendor apareceu. Unigênito, único Filho por natureza, cheio de graça e verdade como fonte inesgotável. João entrega a tocha: Cristo vem depois no tempo, mas é preferido por excelência eterna. Da sua plenitude recebemos graça por graça; fora dele não se busca bem espiritual, e os pais já bebiam da mesma plenitude. A lei por Moisés é sombra; graça e verdade em Cristo são o cumprimento — perdão gratuito e renovação do coração. Ninguém viu Deus: só é conhecido em Cristo, sua imagem viva.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      'A embaixada de sacerdotes e levitas não se explica só por ódio: havia expectativa messiânica, dever de guardar a Igreja contra novidades e ambição de autoridade — e a providência fez o testemunho ser público e solene. João confessa: não é o Cristo. Não é Elias no sentido carnal de o mesmo Elias voltar; Cristo interpreta Malaquias e diz que João é Elias quanto ao ofício. Não é "o profeta" com mensagem própria: é voz e arauto subordinado, que prepara para outro Mestre, embora Cristo o chame mais que profeta. "Voz no deserto" cumpre Isaías na manifestação de Cristo, e o deserto visível espelhava a desolação da Igreja. Questionado sobre batizar sem cargo público, João aponta Cristo presente no meio deles: ele batiza com água, administrando só o sinal exterior; Cristo é o autor do batismo e detém o poder e a eficácia do Espírito. O ministro empresta autoridade de Cristo e deve atribuir tudo a ele.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 39,
    textPt:
      '"Eis o Cordeiro de Deus": o ofício principal de Cristo é tirar os pecados do mundo pelo sacrifício da morte e reconciliar os homens com Deus; o perdão gratuito é a fonte das demais bênçãos. Cordeiro alude aos sacrifícios antigos, figuras sem poder próprio de expiar, dos quais Cristo é a verdade. "Pecado do mundo" é toda a iniquidade, com favor estendido sem distinção a toda a raça humana: todos sob condenação, benefício oferecido a todos e recebido pela fé. Só há um método de tirar pecados — Cristo carrega os pecados e, por carregá-los, os apaga e não imputa, em satisfação única sempre em vigor —, o que derruba satisfações inventadas por homens. O Espírito como pomba é sinal figurativo, não contenção do Espírito, e permanece sobre Cristo para que batize com o Espírito. João resigna o ofício, dois discípulos desconhecidos são o começo pequeno da Igreja, e "onde moras?" busca morada e instrução plena, não olhar de passagem.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 1, verseStart: 40, verseEnd: 51,
    textPt:
      'Os discípulos são trazidos gradualmente: André, com uma faísca, ilumina o irmão, porque a fé não esconde a luz, espalha. Deus determinou que Pedro, mais eminente, viesse pelo ministério de André — ninguém recuse ser ensinado por inferior. "Achamos o Messias", o Rei ungido esperado; espantoso que tão desejado fosse recebido por poucos. Cristo nomeia Simão Cefas, pedra, não pelo que ele já era, mas porque o faria pedra: todos os fiéis são pedras fundadas em Cristo, e Pedro se destaca por excelência singular, sem virar primado romano. Filipe segue por uma palavra: a pregação externa só frutifica quando a graça secreta a vivifica. Filipe traz Natanael com fé pequena e erros, mas Deus coroa a diligência sincera. "Verdadeiro israelita, sem dolo" define o cristão verdadeiro contra hipócritas e orgulho de descendência. Cristo viu Natanael sob a figueira: o olhar divino conhece segredos. O céu aberto com anjos sobre o Filho do homem cumpre a escada de Jacó.',
  },

  // ---- João 3 ----
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 8,
    textPt:
      'Nicodemos, fariseu e principal, mostra fé vã e fugaz excitada por milagres — e como poucos em Jerusalém estavam dispostos ao evangelho. A soma do discurso: para ser discípulo verdadeiro, é preciso tornar-se novo homem. Posição alta e reputação são armadilhas; vir de noite indica timidez e vergonha de descer de mestre a aluno. Cristo vai direto ao ponto: nascer de novo não é corrigir uma parte, mas renovar toda a natureza — logo, tudo em nós é pecaminoso. O reino de Deus não é só o céu futuro, mas a vida espiritual começada pela fé neste mundo. "Água e Espírito" dizem a mesma coisa: purificação e vivificação interior pelo Espírito Santo, sem confinar a salvação ao sinal exterior. "O que nasceu da carne é carne" inclui alma, entendimento, razão e afetos: corrupção total, sem gota de retidão natural. O vento sopra onde quer: efeito perceptível, maneira oculta.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 3, verseStart: 9, verseEnd: 15,
    textPt:
      '"Como podem ser estas coisas?" é o orgulho de querer ser sábio além do devido e limitar o poder infinito de Deus à razão: investigar com sobriedade é permitido, rejeitar como fábula por não entender, não. "Mestre de Israel" é reprovação severa: a regeneração é princípio elementar repetido na Escritura, não deveria ser desconhecida nem por iniciantes. "Falamos o que sabemos": Cristo fala com os profetas, doutrina certa, não invenções — ministros devem testemunhar o que ouviram do Senhor, sem sonhos próprios. Ninguém subiu ao céu senão o Filho do homem que desceu e está no céu: conhecimento puro dos mistérios só sob sua guia. A serpente levantada aponta Cristo exibido publicamente pela pregação, como estandarte para ser olhado pela fé: a serpente de bronze tinha só aparência de serpente, sem veneno; Cristo vestiu forma de carne pecaminosa, puro e sem pecado, para curar a ferida mortal do pecado.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 3, verseStart: 16, verseEnd: 21,
    textPt:
      'João 3:16 abre a primeira causa e fonte da salvação: o amor imerecido de Deus. Deus não foi movido por dignidade vista em nós: sem Cristo, todos destinados à destruição, e ele amou inimigos. O amor secreto do Pai é anterior, mas a graça é experimentada na reconciliação por Cristo. "Unigênito" magnifica esse amor: Deus não poupou o próprio Filho, e o Filho por natureza comunica filiação por adoção aos enxertados nele. "Todo aquele que crê" convida todos sem distinção e corta desculpas; mas a fé não é comum a todos — só os eleitos têm olhos abertos. Crer é receber Cristo com a eficácia de sua morte e o fruto da ressurreição, com certeza apoiada no perdão gratuito, junto com a renovação pelo Espírito. Deus não enviou o Filho para condenar, mas para salvar; a condenação é acidental, para quem rejeita a graça e ama as trevas.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 30,
    textPt:
      'Jesus e João batizam ao mesmo tempo, e a proximidade gera discussões; Cristo batiza por discípulos, mas é o autor do batismo. Os discípulos de João provocam a questão da purificação por ignorância, presunção e ambição de defender a autoridade do mestre contra Cristo; "todos vêm a ele" é linguagem de inveja e medo de perder a multidão. "Ninguém pode receber coisa alguma se não lhe for dada do céu": a medida de cada um é o que Deus quis, e isso refreia ambição e contendas — nem o Filho tomou honra para si. João repete que não é o Cristo, mas enviado adiante, servo sujeito ao Cabeça. Cristo não chama ministros para dominarem a Igreja, sua esposa, mas para servi-la e apresentá-la casta ao marido. "Convém que ele cresça e eu diminua": João cede lugar como aurora diante do sol, e pastores devem imitar, curvando a cabeça para elevar Cristo.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 3, verseStart: 31, verseEnd: 36,
    textPt:
      'Quem vem do alto está acima de todos: Cristo como rei em assento elevado, e João falando do escabelo mais baixo dele. Ministros, considerados em si, falam com autoridade do céu; comparados a Cristo, devem ser nada, servos — Cristo quer ser reconhecido nos ministros permanecendo único Senhor. Ele testemunha o que viu e ouviu: doutrina certa, recebida do Pai, não opiniões duvidosas. Quem recebe o testemunho sela que Deus é verdadeiro: a fé assente às verdades reveladas e se apoia em Deus, que não pode mentir, sem vacilar. O Espírito não foi dado por medida a Cristo: o Pai derramou abundância ilimitada sobre ele para todos beberem de sua plenitude. O Pai ama o Filho e deu tudo em suas mãos, abraçando-nos nele. Quem crê no Filho tem vida eterna, com fundamento no perdão gratuito; quem não crê não verá a vida, e a ira de Deus permanece.',
  },

  // ---- Romanos 8 ----
  {
    authorId: 'john-calvin',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 4,
    textPt:
      'Depois da luta perpétua dos piedosos com a carne, Paulo volta ao consolo: ainda cercados de pecado, estão livres do poder da morte e de toda maldição, se vivem não na carne, mas no Espírito. Três coisas andam juntas — imperfeição contínua dos fiéis, misericórdia de Deus que perdoa e regeneração do Espírito —, o que impede a falsa segurança de quem se entrega à carne e dá fortaleza às consciências tremulantes em Cristo. A lei do Espírito de vida liberta da lei do pecado e da morte: a lei de Deus ensina a justiça, mas não a confere, e prende em servidão; o Espírito de Cristo destrói os desejos dominantes da carne. O que era impossível à lei, Deus fez justificando por misericórdia gratuita em Cristo: o defeito não é da lei, regra perfeita, mas da corrupção da nossa carne. A justiça não mora em nós, deve ser buscada nele.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'rom', chapter: 8, verseStart: 5, verseEnd: 11,
    textPt:
      'A diferença entre carne e Espírito confirma que a graça pertence aos regenerados e consola fiéis conscientes de suas enfermidades: não se exige pureza angelical total, mas não soltar as rédeas da carne, deixando-se guiar pelo Espírito. A inclinação da carne inclui entendimento, vontade e afetos: é morte espiritual e inimizade contra Deus, enquanto a do Espírito é vida e paz. Nada em nós tende à vida senão o que o Espírito produz; a salvação não se atribui a obras, mas ao bom prazer de Deus que nos faz participantes de Cristo. "Nem pode" sujeitar-se à lei é golpe no livre-arbítrio dos escolásticos: o coração duro nunca se move naturalmente ao jugo de Deus. Quem não tem o Espírito de Cristo não é dele: separar Cristo de seu Espírito faz dele imagem morta, pois remissão gratuita nunca se separa da regeneração. Até uma faísca do Espírito é semente de vida: Deus vivificará o que resta sujeito à morte.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'rom', chapter: 8, verseStart: 12, verseEnd: 17,
    textPt:
      'Somos devedores não à carne, mas ao Espírito, e a doutrina vira exortação: não dizer "nada devemos fazer porque não temos poder", pois extinguir a graça por desprezo é lutar contra Deus. Se viver segundo a carne, morrerá — ameaça que confuta quem se gaba de justificação sem Espírito; justificados pela misericórdia são chamados a viver dignos da vocação, abraçando Cristo para justificação e santificação, sem rasgá-lo por fé mutilada. Mortificar as obras do corpo pelo Espírito não exige destruição completa da carne nesta vida, mas esforço para subjugar desejos, e a promessa de vida consola a enfermidade. É Espírito de adoção, não de servidão para medo: não atormenta com ansiedade, mas acalma e move a clamar "Aba, Pai" com confiança. O Espírito testifica com nosso espírito que somos filhos, contra a incerteza dos escolásticos. Se filhos, herdeiros de Deus e coerdeiros com Cristo; sofrer com Cristo é o caminho da salvação, não causa meritória da glória.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      'Os sofrimentos presentes não se comparam à glória futura: a comparação alivia o peso da cruz e confirma a paciência, sem estabelecer mérito de congruência ou condignidade dos escolásticos. A criação inteira espera ansiosamente a manifestação dos filhos de Deus; tocada pela miséria presente, espera ressurreição e renovação. Sujeita à vaidade e à corrupção, não voluntariamente, mas por ordem de Deus e em esperança, ela envergonha nossa estupidez: sol, lua, terra, ar e águas obedecem com esperança implantada de renovação, e criaturas inocentes sofrem por nossos pecados. Nós, com as primícias do Espírito — borrifados com algumas gotas nesta vida, longe da perfeição —, também gememos esperando a adoção e a redenção do corpo. Salvos em esperança: quem busca salvação visível rejeita a esperança como guardiã, e a paciência acompanha inseparavelmente a fé. O Espírito ajuda as fraquezas tomando parte do peso, indo debaixo da carga conosco, e intercede despertando em nós desejos que penetram o céu.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 39,
    textPt:
      'Todas as coisas cooperam para o bem dos que amam a Deus — Calvino lê sobretudo adversidades e cruz: Deus, por artifício maravilhoso, volta males aparentes para promoção da salvação e treina os fiéis por aflições. O amor a Deus não é mérito prévio: os chamados segundo o propósito foram antes escolhidos, e a adoção gratuita é a primeira causa. "Propósito" exclui causas humanas da eleição, que está no bom prazer secreto de Deus. Os adotados devem trazer a imagem de Cristo, primogênito entre muitos irmãos. A cadeia segue — chamados pelo poder do Espírito que atrai interiormente os eleitos, justificados por imputação gratuita, glorificados ainda só no Cabeça, mas com certeza comparável à posse presente. Quem acusará os eleitos, se Deus justifica? Quem condenará, se Cristo morreu, ressuscitou e intercede com sua presença contínua? Nada separará do amor de Deus em Cristo: mais que vencedores, não pelo fervor do nosso amor, mas pela bondade paternal de Deus.',
  },
];
