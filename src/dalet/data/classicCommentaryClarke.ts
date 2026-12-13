/**
 * Adam Clarke (1762–1832) — comentarista metodista, autor novo no
 * Dalet Estudos (Fase 4, conteúdo editorial).
 *
 * Obra: "The Holy Bible ... with a Commentary and Critical Notes"
 * (publicada em volumes entre 1810 e 1826; edição de 1831), original
 * em inglês em domínio público.
 *
 * Fonte conferida capítulo a capítulo antes da escrita, no Internet
 * Sacred Text Archive (sacred-texts.com), edição declarada de 1831:
 * - Gênesis 1:  https://archive.sacred-texts.com/bib/cmt/clarke/gen001.htm
 * - Salmo 23:   https://archive.sacred-texts.com/bib/cmt/clarke/psa023.htm
 * - João 1:     https://archive.sacred-texts.com/bib/cmt/clarke/joh001.htm
 * - João 3:     https://archive.sacred-texts.com/bib/cmt/clarke/joh003.htm
 * - Romanos 8:  https://archive.sacred-texts.com/bib/cmt/clarke/rom008.htm
 *
 * Cada texto é um resumo/tradução NOSSA, em português brasileiro,
 * feito a partir desse original livre — nunca de tradução protegida,
 * que não foi copiada nem consultada. Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Cobertura desta frente: Gn 1, Sl 23, Jo 1, Jo 3 e Rm 8 (20 seções).
 * Integrado em classicCommentary.ts (autor no acordeão e seções na
 * base única do Descobrir, do painel Comentários e dos marcadores).
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const CLARKE_SECTIONS: ClassicCommentarySection[] = [
  // ---- Gênesis 1 ----
  {
    authorId: 'adam-clarke',
    bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      'Clarke abre pelo original: Elohim é forma plural, o que para ele indica pluralidade de Pessoas na natureza divina, enquanto o verbo bara, "criou", no singular aponta a unidade dessas Pessoas na obra — a Trindade já insinuada nas primeiras palavras da revelação. Bara, diz ele com os rabinos, é fazer existir o que não existia, não reformar matéria eterna preexistente. A terra estava tohu e bohu, confusão e desordem, massa ainda sem arranjo, sobre a qual o Espírito de Deus pairava — merachepheth, como a ave que choca e comunica vida. "Haja luz" (yehi or) ele lê também como fogo/calor latente criado no primeiro dia, agente sem o qual nenhuma operação da natureza prosseguiria; e a separação entre luz e trevas antecipa a rotação da terra, causa do dia e da noite.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'gen', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'O "firmamento" ele corrige pelo hebraico: rakia, de raka, "estender como as cortinas de uma tenda", é simplesmente expansão ou espaço — a atmosfera que separa as nuvens de cima dos mares de baixo, e em sentido mais amplo todo o espaço ocupado pelo sistema solar. Reunidas as águas, terra seca e mares formam o globo "terráqueo", e Clarke se demora na proporção sábia entre eles: cerca de três quartos de água, superfície necessária, segundo os experimentos de evaporação que ele cita, para regar a terra. No terceiro dia, "árvore frutífera" abrange todas as árvores que se propagam por semente; e a semente traz em si os rudimentos de gerações sem fim — ele calcula, espantado, os bilhões de sementes de um só olmo. Deus se manifesta no pequeno como no grande.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'gen', chapter: 1, verseStart: 14, verseEnd: 19,
    textPt:
      'Os luminares servem de sinais (othoth) do cuidado contínuo de Deus, de marcos das estações e festas (moadim), dos dias e dos anos. Contra quem zomba de a lua ser chamada "grande luz", Clarke responde que Moisés fala não do tamanho do corpo, mas da luz que ela derrama sobre a terra: depois do sol, é a maior luz do nosso céu, maior que planetas e estrelas juntos, ainda que sua luz refletida seja dezenas de milhares de vezes mais fraca que a solar. Nota ainda a correspondência que o encanta: no quarto dia brilhou o sol sobre o mundo físico; ao fim do quarto milênio, segundo a conta hebraica, brilhou o Sol da justiça sobre um mundo mergulhado na treva moral do pecado.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'gen', chapter: 1, verseStart: 20, verseEnd: 25,
    textPt:
      '"Produzam as águas abundantemente" ele leva ao pé da letra e à ciência do seu tempo: naturalistas contaram dezenas de milhares de animalículos numa só gota de água, cada um animal perfeito, e a fecundidade dos peixes é prodigiosa — milhões de ovas num só bacalhau —, provisão misericordiosa para o sustento do homem em todas as gerações. Os "grandes monstros marinhos" (hattanninim haggedolim) são termo geral para os grandes animais aquáticos, da baleia ao tubarão. Nas aves, admira a estrutura de uma só pena e o corpo feito para voar, asas como remos e cauda como leme, do avestruz ao beija-flor. E cada criatura foi feita "segundo a sua espécie", de modo que as raças se mantêm distintas desde o princípio.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'gen', chapter: 1, verseStart: 26, verseEnd: 31,
    textPt:
      '"Façamos o homem" anuncia algo extraordinário: adam designa a espécie, e a imagem e semelhança não são corporais — Deus, infinito, não tem imagem corpórea —, mas intelectuais e morais: a alma saiu das mãos do Criador santa, justa, sábia e boa, imagem que Paulo descreve como justiça, verdadeira santidade e conhecimento. O domínio não é a imagem, mas o ofício para o qual o homem, já capaz, foi instalado, com a casa pronta e provida antes de o morador chegar. Clarke rejeita que Deus falasse aos anjos: não se prova que já existissem, que pudessem criar, nem que tenham a imagem de Deus. O alimento original, ervas e frutos, sugere que nenhum animal foi feito para devorar outro antes da queda. E o veredito final, tob meod, é "superlativamente bom": nada a acrescentar sem estragar.',
  },

  // ---- Salmo 23 ----
  {
    authorId: 'adam-clarke',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 3,
    textPt:
      'Clarke vê no salmo duas alegorias sustentadas com arte: a do pastor e a do anfitrião generoso. Deus condescende em chamar-se Pastor do seu povo: conduz, sabe onde apascentar, guarda das feras, traz de volta o extraviado e não deixa faltar bem algum. Mas quem é o rebanho? Só penitentes verdadeiros e crentes obedientes, de vida santa — não o antinomiano que supõe estar coberto pela justiça de Cristo vivendo em pecado. "Nada me faltará": o Pastor tem todo o poder, a prata e o ouro são dele, e o seu coração não reterá bem algum. Os "pastos verdejantes" (binoth deshe) seriam antes currais de relva onde o rebanho dorme seguro; as águas tranquilas, águas profundas que o calor não seca. Restaurar a alma é trazê-la de volta da destruição e curar os desvios; e as "veredas da justiça" (bemageley tsedek) ele lê como órbitas em torno do Sol da justiça, por amor do nome dele, não por mérito nosso.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'sal', chapter: 23, verseStart: 4, verseEnd: 4,
    textPt:
      'A imagem continua sendo a do pastor: ainda que a ovelha atravesse o vale mais sombrio, em noite fechada, entre armadilhas, precipícios e feras devoradoras, não teme, porque o Pastor conhece todas as passagens, os desfiladeiros perigosos e os poços ocultos, e guia ao redor, por entre e através deles. Quem tem Deus por companheiro não erra o caminho nem sofre dano. Quanto à vara e ao cajado, Clarke insiste no original: shebet é cetro, insígnia, o cajado de pastor com que ele defende as ovelhas e as puxa pelos chifres ou pernas para fora de espinheiros, covas e águas; misheneth é apoio, arrimo. Não há ali ideia de correção: castigo não consola, e quem traduz "vara" por disciplina abusa do texto. O consolo está na presença e no cuidado que sustenta.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'sal', chapter: 23, verseStart: 5, verseEnd: 6,
    textPt:
      'Aqui começa a segunda alegoria: um banquete magnífico servido por anfitrião liberal, que tem não só liberalidade para alimentar, mas poder para proteger; cercado de inimigos, o convidado senta-se em perfeita segurança. Ungir a cabeça com óleo perfumado era o costume com hóspedes distintos nos festins dos grandes — costume que o anfitrião de Jesus, lembra Clarke, vergonhosamente negligenciou. O cálice transbordante é abundância com o melhor vinho. Bondade e misericórdia seguem cada passo pelo vale da vida, como as águas da rocha ferida seguiram Israel pelo deserto até a terra prometida: nunca faltarão providências, influências da graça e intervenções quando necessárias. E "habitarei" ele lê no hebraico veshabti, "voltarei à casa do Senhor", para o resto dos dias, sem separação das suas ordenanças, até habitar com ele em glória.',
  },

  // ---- João 1 ----
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      '"No princípio" remete a Gênesis 1:1 e prova, para Clarke, que Cristo não faz parte da criação: existia quando nada criado existia e fez todas as coisas, logo é o Deus eterno, e não um ser subordinado — "o Verbo era Deus", o supremo Jeová. Ele preferia deixar Logos sem tradução, como Jesus e Cristo: palavra, discurso, razão — nome de quem é fonte de sabedoria e declarou o Deus invisível; João o tomou das Escrituras, não de Platão. Dizer que Cristo criou por poder delegado é absurdo: criar é fazer existir o que não tinha ser, obra só da onipotência, e Deus não pode delegar a onipotência sem deixar de ser Deus. "Nele estava a vida" é a vida eterna que ele revelou, comprou e dá aos crentes; essa vida é a luz dos homens, que brilha nas trevas — mundo pagão, povo judeu e espírito caído — sem ser apagada nem impedida por elas.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 6, verseEnd: 14,
    textPt:
      'João Batista testemunhou que Jesus era a verdadeira luz e o Cordeiro que tira o pecado do mundo, convidando a crer para remissão e para o batismo do Espírito Santo. Essa luz ilumina todo homem: a razão humana é raio do seu resplendor, e é por essa luz dada por Cristo que a consciência discerne bem e mal. Ele estava no mundo desde o começo, governando, falando pelos profetas e aparecendo aos patriarcas, mas os seus — família, cidade e povo — não o reconheceram como Messias. Recebê-lo é reconhecê-lo, crer nele como vítima pelo pecado, obedecer ao evangelho e participar da sua santidade; a esses deu exousia, direito de filhos de Deus, nascidos não de sangue nem de vontade humana, mas de Deus. E o Verbo se fez carne e "tabernaculou" entre nós (eskenosen), alusão à Shechiná no tabernáculo: a natureza humana como tenda temporária da Divindade, cheio de graça e de verdade.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 1, verseStart: 15, verseEnd: 18,
    textPt:
      'João testemunha com zelo que o que vem depois dele já era antes dele: falava pelos profetas desde a eternidade, e dele o próprio Batista derivou ser e ministério. Da plenitude de Cristo — graça que fez expiação e sabedoria que revelou os mistérios do céu — recebemos graça sobre graça, bênção após bênção, até sermos cheios de toda a plenitude de Deus. A lei, dada por Moisés, era dispensação de graça e verdade apenas como sombra bem definida do bem vindouro, lei de rigor, condenação e morte, incapaz de expiar o pecado pelos sacrifícios; a graça e a verdade vieram por Jesus Cristo para toda a humanidade. Ninguém viu a Deus, isto é, ninguém o conheceu plenamente; o Filho unigênito, que está no seio do Pai — imagem da intimidade de quem reclina junto ao dono da festa —, ele o declarou, anunciando os oráculos divinos aos homens.',
  },

  // ---- João 3 ----
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 3, verseStart: 1, verseEnd: 8,
    textPt:
      'Nicodemos, membro do grande Sinédrio, veio de noite talvez menos por medo do que para ter Jesus a sós, longe da multidão. Jesus vai direto ao estado da alma dele: é preciso nascer anothen, "do alto", pela ação do Espírito Santo — diferente do "novo nascimento" que os judeus atribuíam ao prosélito batizado, nascimento de água, de baixo. Todo homem precisa de dois nascimentos, o do corpo e o da alma. Esse nascimento abrange justificação e santificação: pecado perdoado e impureza lavada, renovação em justiça e verdadeira santidade — céu é lugar de santidade e só o semelhante a ele entra nele. "De água e do Espírito" é o Espírito sob a figura da água que limpa e refresca; quem só teve batismo de água, adverte Clarke, ainda não pode entrar no reino. O vento sopra sem se deixar ver, mas os efeitos se percebem: assim o nascido do Espírito, que tem o testemunho em si mesmo.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 3, verseStart: 9, verseEnd: 15,
    textPt:
      '"Como podem ser estas coisas?" revela, para Clarke, o homem que quer submeter tudo aos sentidos e só crer no que compreende — impostura, pois ninguém compreende plenamente nem uma só operação de Deus ou da natureza, e ainda assim crê. Mestre em Israel, Nicodemos mandava batizar prosélitos como emblema do novo nascimento sem conhecer sua causa, necessidade, natureza e efeitos; e Clarke é duro: batismo de água não é o novo nascimento, como fogo pintado não é fogo real — é o Espírito quem destrói o pecado e enche a alma de santidade. Ninguém subiu ao céu para conhecer os mistérios do reino; Moisés não subiu para buscar a lei, mas o Filho do homem desceu do céu e, onipresente, está no céu. Como a serpente de bronze levantada curou os picados que olharam, assim Cristo levantado — crucificado — é o remédio certo para as almas doentes de pecado que olham e creem.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 3, verseStart: 16, verseEnd: 21,
    textPt:
      'No "de tal maneira" (houto) Clarke vê uma eternidade de sentido deixada à contemplação de anjos e homens. O mundo estava arruinado, sem poder de se resgatar; Deus, por amor eterno, deu o Filho, sacrifício único e suficiente; e o pecado deve ser mal indescritível, pois exigiu Deus manifestado em carne. Ninguém é salvo por esse sacrifício senão quem crê, e quem crê recebe benefício duplo: não perece e tem vida eterna — o que aponta as duas grandes operações da graça, justificação, que tira a culpa, e santificação, que purifica a natureza e prepara para a glória. Deus não enviou o Filho para destruir os gentios, como os judeus esperavam, mas para salvar o mundo; quem recusa o único remédio perece por recusá-lo. A condenação final não é ter nascido corrupto, mas ter recusado a salvação enviada: amaram as trevas porque as obras eram más, e a perdição procede deles mesmos.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 3, verseStart: 22, verseEnd: 36,
    textPt:
      'Jesus sai de Jerusalém para o campo da Judeia, e batiza por meio dos discípulos; João, em Enom, onde havia muita água, batizava provavelmente por imersão, segundo o costume judaico de o candidato mergulhar a si mesmo após instrução e aliança. Na disputa sobre purificação, João responde que ninguém recebe coisa alguma se não lhe for dada do céu: ele veio só como precursor apontando o Cordeiro. O noivo é Cristo, a noiva a congregação dos crentes, e João é o paranymphos, o amigo do noivo, oficial de honra nos casamentos judaicos, cuja alegria se cumpre ao ouvir a voz do noivo: "Ele deve crescer, e eu diminuir." Quem vem do alto está acima de todos; Deus não lhe dá o Espírito por medida, como aos profetas, mas em plenitude para todo o tempo. Quem crê no Filho já tem a semente da vida eterna; quem não crê nem obedece permanece sob o desagrado de Deus enquanto durar a incredulidade.',
  },

  // ---- Romanos 8 ----
  {
    authorId: 'adam-clarke',
    bookId: 'rom', chapter: 8, verseStart: 1, verseEnd: 4,
    textPt:
      'O capítulo deve ser lido colado ao anterior: o judeu despertado buscava perdão e santidade numa lei sem provisão para perdoar nem poder para santificar, e, à beira do desespero, recebe a redenção por Cristo. O "agora" é sobretudo essa transição pessoal das trevas para a luz, da condenação para o perdão. Num só versículo está a virtude do evangelho: ele perdoa e santifica, o que a lei não podia fazer — o penitente é primeiro livremente justificado, não sente condenação, e plenamente santificado, andando não segundo a carne, mas segundo o Espírito. A lei do Espírito de vida liberta da lei do pecado e da morte: estados opostos que não coexistem na mesma pessoa. Deus enviou o Filho em semelhança de carne pecaminosa, como sacrifício pelo pecado, para condenar o pecado na carne — não tolerá-lo, mas executar e aniquilar seu poder, culpa e ser na alma do crente, cumprindo em nós a justiça da lei.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'rom', chapter: 8, verseStart: 5, verseEnd: 11,
    textPt:
      'Quem é segundo a carne "saboreia" (phronousin) as coisas da carne, só a vida presente; quem é segundo o Espírito, regenerado e nascido dele, saboreia as coisas do Espírito e atravessa as temporais sem perder as eternas — marca que distingue, então e hoje, o cristão nominal do real. A mente carnal é inimizade irreconciliável contra Deus e não pode sujeitar-se à lei dele, porque é o próprio princípio da rebelião: o desígnio do evangelho não é enfraquecê-la nem acorrentá-la, mas destruí-la, pois enquanto tiver poder se rebelará. Quem não tem o Espírito de Cristo — a mente que nele havia, produzida pelo Espírito Santo — não é dele, não pertence ao reino, rebanho ou família de Deus: conclusão solene, diz Clarke, para o leitor levar ao coração. E quem aqui recebe a graça e continua em obediência terá ressurreição para a vida eterna, no padrão da ressurreição de Cristo.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'rom', chapter: 8, verseStart: 12, verseEnd: 17,
    textPt:
      'Se vivermos segundo a carne, morreremos; mas, pelo Espírito, mortificando as obras da carne, viveremos vida de fé, amor e santa obediência aqui, e de glória depois. Ninguém acha o caminho do céu sem auxílio divino: o Espírito ilumina, vivifica, fortalece e guia, e ninguém pode pretender ser filho de Deus sem ser assim guiado. Não recebemos espírito de escravidão — judeus sob ritos e medo da morte, gentios sob multidão de deuses por apaziguar —, mas o Espírito de adoção, que nos põe na família de Deus e testemunha essa graça fazendo-nos clamar "Aba, Pai", com confiança filial. Para Clarke, essa adoção só pode ser conhecida pelo testemunho direto do Espírito na alma: sem ele, aceitação, amor, gratidão e obediência seriam todos hipotéticos, e o cristianismo, letra morta. Filhos, somos herdeiros — não de uma porção, mas do próprio Deus, maior que o céu — e coerdeiros com Cristo, se com ele sofrermos.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'rom', chapter: 8, verseStart: 18, verseEnd: 27,
    textPt:
      'Os sofrimentos deste tempo, momentâneos diante da eternidade, não se comparam à glória de desfrutar o próprio Deus. Sobre a "criação" que geme, Clarke segue Lightfoot: pasa he ktisis, "toda a criação", no uso judaico e em Marcos e Colossenses designa as nações, o mundo gentio, que espera de pescoço estendido (apokaradokia) a manifestação dos filhos de Deus, sujeito à vaidade da idolatria desde Babel e destinado a ser liberto da escravidão da corrupção pecaminosa para a liberdade dos filhos de Deus. Somos salvos em esperança: esperança vista, isto é, já desfrutada, não é esperança; por isso esperamos com paciência a ressurreição e a glorificação. E o Espírito ajuda nossas fraquezas — synantilambanetai, carrega a carga junto conosco, como dois que levam o mesmo peso: quem ora recebe ajuda, quem não ora, não. Fluência não é essencial à oração; o gemido inexprimível é cheio de sentido, e Deus nele lê a linguagem do seu Espírito.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 39,
    textPt:
      'Todas as coisas cooperam — no presente, synergei — para o bem de quem ama a Deus agora e vive em obediência; dizer que o pecado coopera para o bem de quem ama a Deus é, para Clarke, absurdo blasfemo, pois quem ama não está pecando. "Chamados segundo o seu propósito" é convite ao banquete da aliança, promessa a Abraão estendida aos gentios: vale para os chamados que amam a Deus, não sem condição. "Conhecer de antemão" é favor gracioso prévio, e predestinar, determinar de antemão que judeus e gentios seriam conformados à imagem do Filho; justificação implica santificação, e ninguém será glorificado sem ser santificado — as promessas são feitas ao caráter, não a pessoas sem condição. Daí a confiança: se Deus é por nós, quem será contra nós? Tribulação, angústia, perseguição, fome, nudez, perigo e espada — Clarke define cada palavra grega — não separam de Cristo quem o ama; nada nos separará do amor de Deus.',
  },
];
