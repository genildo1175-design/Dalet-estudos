/**
 * John Gill (1697–1771) — teólogo batista inglês, autor novo no
 * Dalet Estudos (Fase 4, lote 3).
 *
 * Obra: "Exposition of the Old and New Testaments" — Novo Testamento
 * em 3 volumes (1746–1748) e Antigo Testamento em 6 volumes
 * (1748–1763) —, original em inglês em domínio público, ilustrado,
 * como diz o próprio título, com notas dos mais antigos escritos
 * judaicos. Gill é forte nas línguas originais e na literatura
 * rabínica (Targuns, Talmude, Maimônides, Zohar) e calvinista
 * convicto. Nenhuma tradução ou edição moderna protegida foi copiada
 * nem consultada.
 *
 * Fonte conferida capítulo a capítulo antes da escrita, em 13 dez
 * 2026, no Internet Sacred Text Archive (sacred-texts.com), que
 * declara a obra de 1746–63 e em domínio público:
 * - Gênesis 1:  https://archive.sacred-texts.com/bib/cmt/gill/gen001.htm
 * - Salmo 23:   https://archive.sacred-texts.com/bib/cmt/gill/psa023.htm
 * - João 1:     https://archive.sacred-texts.com/bib/cmt/gill/joh001.htm
 * - João 2:     https://archive.sacred-texts.com/bib/cmt/gill/joh002.htm
 * - João 3:     https://archive.sacred-texts.com/bib/cmt/gill/joh003.htm
 * - Romanos 8:  https://archive.sacred-texts.com/bib/cmt/gill/rom008.htm
 * Ressalva honesta: essas páginas trazem algumas interpolações
 * editoriais modernas entre parênteses (ex.: notas sobre teoria do
 * intervalo e dia-era em Gn 1 e sobre a maldição da criação em
 * Rm 8:22), que NÃO são de Gill e não foram atribuídas a ele.
 *
 * Cada texto é um resumo/tradução NOSSA, em português brasileiro,
 * feito a partir desse original livre. Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Cobertura desta frente: Gn 1, Sl 23, Jo 1, Jo 2, Jo 3 e Rm 8
 * (30 seções, capítulos inteiros, sem buracos nem sobreposição).
 *
 * Registro do autor para a integração em classicCommentary.ts:
 * {
 *   id: 'john-gill',
 *   name: 'John Gill',
 *   years: '1697–1771',
 *   work: 'Exposição do Antigo e do Novo Testamento',
 *   coverage: 'Bíblia inteira',
 *   credit:
 *     'John Gill (1697–1771) · Exposição do Antigo e do Novo Testamento (NT 1746–1748; AT 1748–1763) · original em inglês em domínio público (Internet Sacred Text Archive)',
 * }
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const GILL_SECTIONS: ClassicCommentarySection[] = [
  // ---- Gênesis 1 ----
  {
    authorId: 'john-gill',
    bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      'Gill lê "céu e terra" como os céus visíveis e o globo terráqueo ainda caóticos, sem forma nem adorno, e "criar" (bara) como produzir do nada: não havia matéria preexistente, e só poder onipotente faz existir o que não era. Elohim, plural com verbo singular, aponta para a pluralidade de Pessoas na unidade da essência, embora a doutrina não dependa só disso; as três Pessoas agiram na criação. "No princípio" é o começo do tempo: o mundo não é eterno, como queriam Aristóteles e outros filósofos, nem fruto do acaso dos átomos, mas obra do poder e da sabedoria de Deus. Sobre as águas pairava o Espírito — não um vento, pois o ar ainda não existia —, chocando como ave sobre os ovos, para separar as partes misturadas e dar virtude vivificante. A luz do primeiro dia, distinta do sol, seria um corpo lúcido cuja rotação fazia dia e noite de vinte e quatro horas.',
  },
  {
    authorId: 'john-gill',
    bookId: 'gen', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'O "firmamento" é expansão estendida como cortina: o ar, da atmosfera que respiramos ao éter onde estão sol, lua e estrelas. As águas acima são as nuvens de chuva; as de baixo, as que restavam sobre a terra. Gill nota que o segundo dia não recebe o "Deus viu que era bom": com Rashi (Jarchi), explica que a obra das águas só se completou no terceiro dia — por isso a frase aparece duas vezes nele. Reunidas as águas num só lugar, apareceu a terra seca, e os mares, um só oceano com muitos nomes. A terra, impregnada pelo Espírito e aquecida pela luz primitiva, produziu erva, plantas com semente e árvores já crescidas e com fruto, provisão pronta dias antes de animais e homem existirem — obra que, sem o poder onipotente, a natureza sozinha não faria.',
  },
  {
    authorId: 'john-gill',
    bookId: 'gen', chapter: 1, verseStart: 14, verseEnd: 19,
    textPt:
      'No quarto dia, o corpo de luz do primeiro foi distribuído em sol, lua e estrelas, instrumentos que recolhem e transmitem aquela luz à terra. Servem de sinais, estações de arar, semear e colher, dias e anos — para toda a humanidade, não só para as festas de Israel, como liam o Targum de Jônatas e Rashi. Gill recolhe medidas dos astrônomos do seu século, mas o ponto teológico é outro: os luminares são criaturas feitas e postas por Deus, à distância exata para não nos queimarem nem congelarem, e adorá-los — como os pagãos desde os dias de Jó, sob nomes como Moloque e Baal — é servir à criatura em lugar do Criador. A lua é "grande luz" não pelo tamanho, mas pela luz que reflete sobre nós, maior que a de qualquer outro astro depois do sol. Como no quarto dia brilhou o sol, no quarto milênio, nota ele, nasceu o Sol da justiça.',
  },
  {
    authorId: 'john-gill',
    bookId: 'gen', chapter: 1, verseStart: 20, verseEnd: 25,
    textPt:
      'As águas, antes chocadas pelo Espírito, produziram abundantemente os seres que se movem — os primeiros com vida animal — e as aves, feitas de terra e água misturadas, semelhantes aos peixes como o ar se assemelha à água: asas e nadadeiras, cauda como leme, ovos em ambos. Os "grandes animais marinhos" são peixes enormes, como a baleia; Gill recolhe relatos antigos de tamanhos prodigiosos e observa que "criou", a mesma palavra de Gênesis 1:1, aparece aqui porque tirar tais criaturas das águas foi instância extraordinária de poder, ainda que não do nada. A bênção é poder de procriar e continuar a espécie. No sexto dia, a terra "produziu" gado, répteis e feras — não por força própria da natureza, como supunham egípcios e filósofos gregos, mas pela palavra onipotente de Deus acompanhando o comando.',
  },
  {
    authorId: 'john-gill',
    bookId: 'gen', chapter: 1, verseStart: 26, verseEnd: 31,
    textPt:
      '"Façamos o homem" não foi dito à terra nem aos anjos, que não são do conselho privado de Deus, nem é plural de majestade: o Pai falou ao Filho e ao Espírito Santo, em consulta entre as Pessoas divinas, em honra da criatura principal, para quem o mundo foi feito e mobiliado como casa pronta. A imagem de Deus abrange o corpo ereto — conforme a ideia do corpo preparado em aliança para o Filho assumir —, a alma imortal e seus poderes, a pureza original e o domínio como vice-regente. Homem e mulher, um só de cada, mostram que o homem deve ter uma só esposa de cada vez; o casamento é ordenança de Deus instituída no paraíso. Ervas e frutos foram dados por alimento, sem proibição expressa de carne. E o veredito final é mais forte que nos outros dias: "muito bom", complacência de Deus em tudo o que fez para si e para o seu prazer.',
  },

  // ---- Salmo 23 ----
  {
    authorId: 'john-gill',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 2,
    textPt:
      'Gill lê o salmo como o ofício de Cristo pastor em todas as suas partes, em continuação ao Salmo 22, onde ele dá a vida pelas ovelhas. "O Senhor" é Jeová, o Filho, nomeado pelo Pai e plenamente qualificado: onisciente, conhece cada ovelha e suas enfermidades; onipotente, pode proteger e salvar. Davi fala em nome de todos os crentes: "meu pastor", por dádiva do Pai, compra de Cristo e graça que subjuga. "Nada me faltará" vale para bens temporais convenientes e todos os espirituais, cuja plenitude está nele — e pode ler-se "não falharei", não ficarei aquém da glória, pois ninguém arrebata as ovelhas da sua mão. Pastos verdejantes são a aliança da graça, a plenitude de Cristo, doutrinas e ordenanças do evangelho; águas tranquilas, o amor eterno de Deus e a comunhão com ele, às quais conduz com brandura.',
  },
  {
    authorId: 'john-gill',
    bookId: 'sal', chapter: 23, verseStart: 3, verseEnd: 4,
    textPt:
      'Restaurar a alma é trazê-la de volta quando desviada, ou, desfalecente, reanimá-la com descobertas do amor de Cristo, promessas e consolações do Espírito. As veredas da justiça são caminhos planos de verdade e santidade, sem curva para direita ou esquerda; Cristo guia os seus pela fé, a andar nele e na sua justiça — tudo por amor do nome dele, não por mérito humano. O vale da sombra da morte não é trevas espirituais nem abandono do rosto de Deus, pois o Senhor está com ele; é a aflição mais severa e a beira da sepultura. Ainda assim, não teme mal algum — nem Satanás, o lobo, nem homens maus, nem calamidade — porque tudo é determinado por Deus e coopera para o bem. Vara e cajado não são aflições nem castigos, mas a palavra e as promessas: o cajado que conta as ovelhas, dirige, busca as extraviadas e afasta os lobos.',
  },
  {
    authorId: 'john-gill',
    bookId: 'sal', chapter: 23, verseStart: 5, verseEnd: 6,
    textPt:
      'A mesa preparada é provisão temporal na graça, as larguezas da casa de Deus: a mesa do Senhor, onde sua carne e sangue são alimento da fé, e por fim o banquete do céu. Tudo diante dos inimigos, que veem e invejam a prosperidade e a liberdade de culto dos santos. Ungir a cabeça com óleo alude ao costume oriental de ungir hóspedes em festas, mas aponta sobretudo o óleo de alegria, o Espírito e suas graças; o cálice transbordante é afluência de bens temporais e, principalmente, espirituais, pois o Senhor é a porção do cálice dos seus. Bondade e misericórdia seguem o crente sem que ele as persiga ansiosamente: buscando primeiro o reino, as demais coisas são acrescentadas — inclusive nos desvios e na angústia, porque a aliança é firme; nada vem com ira. Habitar na casa do Senhor para sempre é frequentar seu culto e, por fim, morar na casa do Pai, de muitas moradas.',
  },

  // ---- João 1 ----
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      'O Verbo é a Palavra essencial de Deus, Jesus Cristo como Filho, não como homem: gerado do Pai imagem sua, igual a ele e pessoa distinta. Gill insiste que João não tomou o termo de Platão, mas dos Targuns, onde "a Palavra do Senhor" cria, redime e é chamada Deus; se há semelhança com Platão, foi Platão quem bebeu das Escrituras no Egito. "No princípio" é o princípio do mundo: ele já era, existia desde a eternidade, no conselho e na aliança da graça, com os eleitos escolhidos nele. "Estava com Deus" marca distinção pessoal junto ao Pai; "era Deus", divindade própria e plena. Todas as coisas foram feitas por ele como causa eficiente, não mero instrumento, e sem ele nada do que foi feito se fez. Nele estava a vida: divina e independente, e fonte da vida natural, espiritual e eterna dos eleitos. Essa vida é a luz dos homens, que brilha nas trevas sem ser compreendida.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'João Batista, enviado por Deus, veio dar testemunho da luz — Cristo, a quem os escritos judaicos também chamam Luz — para que os judeus a quem pregava cressem; "todos" aqui tem sentido limitado,. Ele era lâmpada, aurora do evangelho, mas não a luz incriada. Cristo é a luz verdadeira, em oposição aos tipos da lei e a falsos mestres, e ilumina todo homem com a luz da natureza e da razão — o que desmascara a "luz interior" dos quakers como mera consciência natural. Ele estava no mundo desde a criação, sustentando-o e aparecendo aos patriarcas, e o mundo feito por ele não o conheceu. Veio para os seus, a nação judaica, e não foi recebido. Mas aos que o recebem, crendo no seu nome, deu o direito — honra e privilégio, não poder do livre-arbítrio — de serem filhos de Deus por adoção, nascidos não de sangue, nem da vontade da carne ou do homem, mas de Deus.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 1, verseStart: 14, verseEnd: 18,
    textPt:
      '"O Verbo se fez carne": não mudança de uma natureza em outra, nem confusão, nem separação em duas pessoas, mas assunção da natureza humana inteira — corpo e alma racional, com enfermidades sem pecado — em união pessoal indissolúvel; ele permaneceu o que era e tornou-se o que não era. "Habitou" é tabernaculou, alusão ao tabernáculo e à Shekiná: por fora, aparência humilde; por dentro, toda a plenitude da Divindade. Os discípulos viram sua glória, a do unigênito do Pai — gerado na mesma natureza, não por adoção, ofício ou ressurreição —, cheio de graça e de verdade como Mediador. Da sua plenitude todos os crentes receberam graça sobre graça, sem lugar para vanglória. A lei, dada por Moisés como ministro, descobre e condena o pecado, mas não dá força nem perdão; graça e verdade vieram por Jesus Cristo como autor. Ninguém viu a Deus Pai; o Filho unigênito, no seio do Pai, o declarou plena e finalmente.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 1, verseStart: 19, verseEnd: 28,
    textPt:
      'O Sinédrio enviou sacerdotes e levitas a João. Ele confessou sem reserva que não era o Cristo; nem Elias em pessoa, o tisbita dos dias de Acabe, embora fosse o Elias de Malaquias no espírito e poder; nem "o profeta" esperado: era mais que profeta, apontando Cristo e pregando remissão de pecados por ele. Definiu-se pela Escritura: a voz que clama no deserto, não voz vazia como a da lei, mas voz doce do evangelho, alta como trombeta, chamando ao arrependimento, à fé e ao batismo. Questionado sobre batizar sem ser Cristo, Elias ou profeta, Gill sublinha que o batismo de João era rito novo, sem semelhança com as abluções da tradição nem com o batismo de prosélitos, posterior: tal ordenança só viria com o Messias ou seu precursor. João responde que batiza em água por comissão de outro, presente no meio deles e desconhecido deles, de quem não é digno de desatar a correia da sandália.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 1, verseStart: 29, verseEnd: 39,
    textPt:
      '"Eis o Cordeiro de Deus": Gill o liga sobretudo aos cordeiros do sacrifício diário, manhã e tarde, tipos de Cristo imolado uma só vez, mas com virtude perpétua e aplicação diária ao coração dos seus. "Pecado do mundo" não é o pecado de cada indivíduo, pois alguns morrem nos seus pecados; é o pecado dos eleitos, com olhar especial para os eleitos entre os gentios, chamados "mundo" em distinção dos judeus. Tirar o pecado é tomá-lo sobre si, carregá-lo no madeiro como o bode emissário e removê-lo para longe — no presente, "tira", pela eficácia contínua do seu sangue e intercessão, alívio para mentes aflitas com as erupções contínuas do pecado. João não o conhecia pessoalmente, o que afasta suspeita de conluio entre parentes; o sinal do Espírito descendo e permanecendo sobre ele o identificou como quem batiza com o Espírito Santo e Filho de Deus eterno. Dois discípulos de João seguiram Jesus, e ele falou primeiro: "vinde e vede".',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 1, verseStart: 40, verseEnd: 51,
    textPt:
      'André, com o coração aquecido pela conversa com Cristo, correu a buscar o irmão: a graça é comunicativa. "Achamos o Messias", o Ungido, nome frequente nos Targuns, ungido desde a eternidade como profeta, sacerdote e rei. Pedro não foi o primeiro chamado — André o precedeu e o trouxe, o que, nota Gill, frustra a pretensão de primado. Jesus chamou-o pelo nome e pelo pai, prova de onisciência, e deu-lhe o nome Cefas, pedra viva no edifício espiritual, firme apesar da queda. Natanael tropeçou em Nazaré, lugar desprezado até pelos galileus, sabendo que o Messias nasceria em Belém; Filipe, sem saber resolver a dificuldade, convidou: "vem e vê". Cristo o declarou verdadeiro israelita, sem dolo — não sem pecado, mas sem hipocrisia dominante — e provou conhecer segredos: vira-o sob a figueira. Natanael confessou o Filho de Deus por natureza e Rei de Israel. O céu aberto com anjos sobre o Filho do homem cumpre a escada de Jacó.',
  },

  // ---- João 2 ----
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 5,
    textPt:
      'Gill se demora nas regras judaicas sobre dias de casamento e conclui que não se sabe ao certo o dia. O casamento em Caná parece de parentes de Maria, José provavelmente já morrera. Jesus e os cinco discípulos foram convidados, e a presença dele mostra humildade, sem desprezar parentes pobres, dá testemunho de que o casamento é honroso e ensina a alegrar-se com os que se alegram. Faltou vinho não por intemperança, mas por pobreza da família e número maior de hóspedes — providência que abriu ocasião para manifestar sua glória. Maria insinuou a necessidade. "Mulher" não é desrespeito, é modo usual e respeitoso de falar; mas "que tenho eu contigo?" é repreensão: como homem e filho, fora sujeito a ela; como Deus e Mediador, ela nada tinha a dirigir no seu ofício, nem a indicar a hora do milagre. Maria, tomando bem a repreensão, mandou os servos fazerem tudo o que ele dissesse.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 2, verseStart: 6, verseEnd: 12,
    textPt:
      'As seis talhas de pedra eram vasos de purificação, para lavar mãos e pés segundo a tradição, cada uma com duas ou três medidas — grande quantidade, para a família. Ele mandou enchê-las de água, não os odres vazios de vinho, para que ninguém dissesse que restara algo que desse cor e sabor; e até a borda, para não caber outro licor: os servos foram testemunhas de que só água entrou. O mestre-sala, que não sabia de onde vinha, provou vinho de verdade — a água deixou de ser o que era, sem semelhança com a transubstanciação que Gill rejeita — e elogiou o noivo por guardar o bom vinho até o fim. Gill lê aí figura do evangelho: publicado antes em promessas, tipos e sombras, de modo mais fraco e parcelado, agora é dispensado plenamente — o melhor vinho guardado para agora. Foi o primeiro milagre de Cristo; manifestou sua glória e confirmou a fé dos discípulos.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 2, verseStart: 13, verseEnd: 17,
    textPt:
      'Jesus desceu a Cafarnaum por poucos dias e subiu a Jerusalém para a Páscoa, a primeira depois do batismo. No pátio dos gentios encontrou vendedores de bois, cordeiros para a ceia pascal e pombas para as ofertas dos pobres, e cambistas. Fez um chicote de cordas pequenas — instrumento diminuto, mais sinal do castigo merecido e prova do seu poder do que força — e expulsou homens e animais, derramou o dinheiro e virou as mesas; aos vendedores de pombas, presas em gaiolas, mandou tirar tudo dali. "Casa de meu Pai" afirma filiação como nenhum profeta afirmou, e a ação, cumpre Malaquias: o Senhor vindo ao seu templo como dono dele. É milagre de autoridade: um só homem, desarmado e sem cargo, pôs em fuga mercadores. Os discípulos lembraram o Salmo 69: o zelo pela casa de Deus o consumia. Gill distingue esta purificação da do fim do ministério, quando a palavra foi mais dura: "covil de ladrões".',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 2, verseStart: 18, verseEnd: 22,
    textPt:
      'Os chefes não puseram as mãos nele nem defenderam a profanação; contidos pelo poder dele, pediram um sinal que provasse seu direito de purificar o templo e de chamar Deus de Pai. A resposta foi enigmática e pertinente: "destruí este templo e em três dias o levantarei" — não ordem para matá-lo, mas profecia do que fariam e sinal oferecido, a ressurreição. Eles entenderam o templo material: quarenta e seis anos em construção. Gill defende a conta pelo templo de Herodes, começado no décimo oitavo ano do seu reinado e ainda inacabado, com acréscimos por muitos anos; e observa que, mesmo se o número fosse erro, seria erro dos interlocutores, registrado pelo evangelista. O templo de que falava era o seu corpo, antítipo do templo material: nele habita corporalmente toda a plenitude da Divindade, nele Deus concede presença e aceita orações e sacrifícios espirituais. Só depois da ressurreição os discípulos lembraram e creram na Escritura e na palavra de Jesus.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'Durante a festa, muitos creram no nome dele vendo os milagres — sinais esperados do Messias segundo Isaías —, mas era, assentimento histórico e temporário: crentes nominais, com noções de um Messias temporal, que não continuaram. Jesus não se confiava a eles: não os tomou por íntimos nem se demorou, porque conhecia todos os homens. Gill desdobra esse conhecimento: conhece os bons como escolha do Pai, dádiva, compra e chamados pela graça, com suas corrupções diárias e suas graças; conhece os maus e suas obras secretas; e conhece os meros professos, distinguindo graça de profissão, as cobiças secretas que alimentam e o progresso da apostasia deles. Não precisava de testemunho de ninguém sobre o homem, pois sabia o que havia no homem, discernindo pensamentos e intenções do coração — justamente a capacidade que, segundo a tradição citada por Gill, se exigia do Messias. Entre esses crentes de ocasião estava, ao que parece, Nicodemos, que viria a ele de noite.',
  },

  // ---- João 3 ----
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 8,
    textPt:
      'Nicodemos, fariseu e membro do Sinédrio, talvez o rico Nicodemon ben Gorion dos escritos judaicos, veio de noite por medo de reprovação. Reconheceu Jesus como mestre vindo de Deus. Jesus foi direto ao ponto que desfazia a confiança dele: é preciso nascer de novo, ou do alto. Descendência de Abraão nada vale para o reino, nem o "novo nascimento" civil do prosélito. Nascer de novo é ser regenerado pelo Espírito. "Água e Espírito" são duas palavras para a mesma coisa, como observa Kimchi: a graça do Espírito sob figura da água que limpa. Não é água batismal: batismo não regenera — Simão, o Mago, foi batizado e não nasceu de novo — e deve-se nascer de novo antes da ordenança; a leitura contrária, diz Gill, deu origem ao batismo infantil nas igrejas africanas. O Espírito sopra livre e irresistível como o vento. E os escolhidos "devem" nascer de novo: propósito de Deus e necessidade de herdeiros.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 3, verseStart: 9, verseEnd: 15,
    textPt:
      '"Como podem ser estas coisas?" mostra o homem natural, que não discerne as coisas espirituais. "És mestre em Israel e não sabes isto?" é repreensão agravada pela dignidade: a regeneração já estava nas Escrituras — circuncisão do coração, graça sob metáfora da água, ossos secos vivificados pelo sopro. Jesus fala do que sabe e testifica do que viu; não receber esse testemunho agrava a incredulidade. Se as coisas "terrenas" — doutrinas celestiais ditas com semelhanças da terra: nascimento, água, vento — não são cridas, como crerão as celestiais? Ninguém subiu ao céu; só o Filho do homem que desceu, estando ao mesmo tempo no céu na natureza divina. A serpente de bronze tinha forma de serpente sem veneno, como Cristo veio em semelhança de carne pecaminosa sem pecado, feito pecado e maldição pelos seus; uma só serpente, um só Mediador; levantada para ser vista de longe, como Cristo crucificado é objeto de fé para pecadores feridos, mesmo de fé fraca.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 3, verseStart: 16, verseEnd: 21,
    textPt:
      'Em João 3:16, Gill lê "mundo" não como cada indivíduo — nem todos são objetos do amor especial de Deus, nem Cristo é dádiva a todos —, mas principalmente os gentios, e os eleitos entre eles, chamados "mundo" e "nações do mundo" em distinção de Israel. Jesus falava com um mestre judeu e contrariava a noção de que o Messias só beneficiaria Israel: Deus amou também os gentios e lhes deu o Filho unigênito, para que todo o que nele crê, não pereça, mas tenha vida eterna. Deus não enviou o Filho para condenar o mundo — julgar é obra da segunda vinda —, mas para que o mundo dos eleitos fosse salvo por ele. Quem crê não é condenado, pois a sentença foi executada em Cristo, seu fiador; quem não crê já está condenado, sob a sentença pronunciada em Adão. A luz veio ao mundo e os homens amaram mais as trevas, porque suas obras eram más.',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 30,
    textPt:
      'Jesus foi com os discípulos para a região da Judeia e ali batizava — não ele mesmo, mas seus discípulos por sua ordem e em seu nome. João batizava em Enom, porque havia muitas águas: abundância suficiente para imergir o corpo inteiro, conforme a prática judaica de mergulhar nas purificações. Surgiu disputa sobre purificação, e os discípulos de João vieram queixar-se, com desdém por Cristo, nem lhe dizendo o nome: "aquele que estava contigo além do Jordão batiza, e todos vão a ele". João respondeu sem inveja: ninguém pode receber coisa alguma se não lhe for dada do céu; ofício, honra e sucesso vêm da vontade soberana de Deus. Ele não é o Cristo, mas enviado adiante dele. Quem tem a noiva — os eleitos, dados pelo Pai e desposados para sempre — é o noivo; João é o amigo do noivo, que ouve a voz dele e se alegra grandemente. "É necessário que ele cresça e eu diminua."',
  },
  {
    authorId: 'john-gill',
    bookId: 'joa', chapter: 3, verseStart: 31, verseEnd: 36,
    textPt:
      'Quem vem do alto está acima de todos: acima de João, dos profetas, de Moisés e dos anjos. Quem é da terra é terreno e fala da terra, mesmo das coisas celestiais em modo baixo. Cristo testifica o que viu e ouviu junto ao Pai, declarando todo o conselho de Deus e ninguém recebe seu testemunho, senão quem recebe de cima, pois o homem natural não recebe as coisas do Espírito. Quem o recebe põe o selo de que Deus é verdadeiro; quem não crê faz Deus mentiroso. A Deus não aprouve dar o Espírito por medida a Cristo, como aos profetas e ministros; nele há plenitude de graça e unção sem medida. O Pai ama o Filho e entregou tudo nas suas mãos. Quem crê no Filho — fé dos eleitos, dom de Deus, não assentimento histórico — tem vida eterna já; quem não crê não verá a vida, e a ira de Deus sobre ele permanece.',
  },

  // ---- Romanos 8 ----
  {
    authorId: 'john-gill',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 4,
    textPt:
      'Depois da luta do capítulo 7, Paulo mostra o fundamento da paz dos justificados: nenhuma condenação, para os que estão em Cristo Jesus. Não que não haja neles nada condenável — o pecado habita neles —, mas nenhuma condenação legal subsiste: nem do Pai, que justifica; nem do Filho, por cuja justiça são justificados; nem da lei, da qual Cristo os resgatou. O "agora" não supõe condenação anterior nem possível depois: em Cristo, os eleitos nunca estiveram em estado de condenação, e a justificação abrange pecados passados, presentes e futuros. Andar não segundo a carne, mas segundo o Espírito, não é causa, mas evidência dessa segurança. O que a lei moral não podia fazer — condenar o próprio pecado, dar vida —, Deus fez enviando o próprio Filho em semelhança de carne pecaminosa e condenando o pecado na carne dele. Assim a justiça da lei se cumpre em nós, não por nós, mas cumprida por Cristo e imputada aos seus.',
  },
  {
    authorId: 'john-gill',
    bookId: 'rom', chapter: 8, verseStart: 5, verseEnd: 11,
    textPt:
      'Quem é segundo a carne — natureza corrupta como princípio governante — cuida das coisas da carne, saboreia-as; quem é segundo o Espírito, regenerado com a graça como princípio governante, cuida das coisas do Espírito. A inclinação da carne inclui a melhor parte do homem corrupto — entendimento, juízo, vontade, afetos — e é morte: aliena de Deus, expõe à maldição e, sem a graça, termina em morte eterna. A inclinação do Espírito é vida e paz. A mente carnal é a própria inimizade contra Deus — sobretudo contra as doutrinas da graça: eleição do Pai, redenção do Filho, regeneração do Espírito — e não se sujeita à lei de Deus, nem pode. Quem não tem o Espírito de Cristo não é dele. Mas o Espírito habita nos santos: o corpo está morto por causa do pecado, mas o espírito vive pela justiça imputada, e o mesmo Espírito que ressuscitou Cristo vivificará os corpos mortais na ressurreição.',
  },
  {
    authorId: 'john-gill',
    bookId: 'rom', chapter: 8, verseStart: 12, verseEnd: 17,
    textPt:
      'Somos devedores, não à carne, mas a Deus Pai: a liberdade cristã não é licenciosa, e quanto maiores os favores, maior a obrigação de obediência. Se viverdes segundo a carne, morrereis — o crente verdadeiro pode ser muito influenciado pela carne em recaídas, mas não para sempre, nem a ponto de perecer eternamente, morrerá, sim, quanto a disposições e consolações. Mortificar pelo Espírito as obras do corpo não é macerar o corpo, nem destruir o ser do pecado, nem regenerar-se — regeneração é obra do Espírito em que o homem é passivo —, mas subjugar as atuações externas do pecado. Quem é guiado pelo Espírito é filho de Deus por adoção gratuita. Adoção e regeneração diferem: a adoção é ato da graça fora de nós, completo na mente de Deus; a regeneração faz aparecer filhos. Não recebemos espírito de escravidão para medo, mas o Espírito de adoção, que nos faz clamar "Aba, Pai".',
  },
  {
    authorId: 'john-gill',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      'Os sofrimentos deste tempo — curto, único tempo de sofrimento dos santos — não se comparam, à glória que será revelada neles. Sobre a "criatura" que espera ansiosamente, Gill rejeita o universo material: é o mundo gentio, chamado "criaturas" nos escritos judaicos em distinção de Israel, como "toda criatura" em Marcos 16:15 designa as nações. Sujeita à vaidade da idolatria e escravizada a Satanás e aos ídolos, a criatura geme como mulher em dores de parto: o evangelho entre os gentios gerando muitos filhos a Deus. "Não somente eles, mas também nós", os judeus que temos as primícias do Espírito — primeiros a crer, com a graça como penhor da glória —, gememos esperando a adoção e a redenção do corpo. Salvos em esperança, esperamos com paciência o que não vemos. E o Espírito ajuda as nossas fraquezas, não sabemos pedir como convém, mas ele intercede nos corações, despertando gemidos inexprimíveis que Deus conhece, aprova e responde.',
  },
  {
    authorId: 'john-gill',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 30,
    textPt:
      '"Todas as coisas cooperam para o bem": prosperidade e adversidade, tentações, ocultações do rosto de Deus, aflições, até a morte. Até o pecado é sobrepujado para o bem: a queda tornou necessário o Salvador; o pecado que habita, descoberto, abate o orgulho e desmama do mundo. Mas disso não segue que Deus seja autor do pecado: o bem não vem da natureza maligna do pecado, mas do poder e da sabedoria de Deus que o governa. Os beneficiários amam a Deus — amor não natural, operado na regeneração — e são chamados segundo o propósito dele, sem outra razão que a vontade de Deus. "Conhecer de antemão" não é presciência geral, nem previsão de fé e obras como causa da predestinação, mas o amor eterno de Deus pelos seus, fundamento de tudo. Predestinados a serem conformes à imagem do Filho, foram chamados, justificados e glorificados — no passado, porque o que Deus decretou é certo.',
  },
  {
    authorId: 'john-gill',
    bookId: 'rom', chapter: 8, verseStart: 31, verseEnd: 39,
    textPt:
      'Se Deus é por nós, quem será contra nós? Nem lei, cumprida; nem justiça, satisfeita; nem pecado, Satanás, mundo ou morte prevalecerão para ruína. Quem não poupou o próprio Filho, entregando-o como fiador e substituto por todos nós — os que ele conheceu, predestinou, chamou, justificou e glorificou, não todos os homens —, como não nos dará também com ele, todas as coisas? Quem intentará acusação contra os eleitos de Deus, se é Deus quem justifica, pronunciando justos pela imputação da justiça do Filho? Quem condenará, se Cristo morreu uma só vez com eficácia eterna, ressuscitou como fiador liberto e cabeça dos seus, está à direita de Deus e intercede? O amor de Cristo não é o nosso amor a ele, mas o dele por nós: tribulação, perseguição, fome, nudez, perigo e espada podem separar cabeça e corpo, mas não desse amor. Em tudo somos mais que vencedores, não por força própria, mas por aquele que nos amou.',
  },
];
