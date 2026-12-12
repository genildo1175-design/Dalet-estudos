/**
 * Comentário clássico da folha Descobrir — cobertura inicial.
 *
 * Fonte: Matthew Henry (1662–1714), "Concise Commentary on the Bible"
 * (comentário condensado), original em inglês em domínio público,
 * conferido no texto integral do Internet Archive
 * (english-christian-ebook-matthew-henrys-concise-commentary-on-the-bible,
 * declarado domínio público no próprio arquivo).
 *
 * Cada texto abaixo é um resumo/tradução NOSSA, feito a partir desse
 * original livre — nunca da tradução brasileira da CPAD, que tem
 * direitos reservados e não foi copiada nem consultada. Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Estrutura pronta para crescer por livro, no caminho da Fase 4
 * (FASE4-COMENTARIO-MATTHEW-HENRY.md): o condensado tem 3.571 seções
 * nos 66 livros; aqui entram as seções das passagens do Descobrir/home
 * e dos capítulos mais lidos. Passagem sem seção aqui mostra o estado
 * honesto na tela — nada é inventado sem base.
 */

export interface ClassicCommentarySection {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  /** Resumo/tradução nossa do comentário clássico, em português. */
  textPt: string;
}

export const CLASSIC_COMMENTARY_CREDIT =
  'Matthew Henry (1662–1714) · Comentário condensado da Bíblia · original em inglês em domínio público';

export const CLASSIC_COMMENTARY_SEAL =
  'Resumo/tradução nossa a partir do original · não revisado';

const SECTIONS: ClassicCommentarySection[] = [
  // ---- Gênesis 1 (capítulo inteiro, seção a seção) ----
  {
    bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 2,
    textPt:
      'O primeiro versículo da Bíblia nos dá um relato satisfatório e útil da origem do céu e da terra. Do que vemos do céu e da terra, aprendemos o poder do grande Criador; e o nosso lugar como homens deve nos lembrar do dever de cristãos: manter sempre o céu diante dos olhos e a terra debaixo dos pés. O Filho de Deus, um com o Pai, estava com ele quando fez o mundo — mais: somos ensinados muitas vezes que o mundo foi feito por ele, e nada foi feito sem ele. E logo no começo do volume sagrado lemos daquele Espírito divino cuja obra no coração do homem é mencionada em tantas outras partes da Bíblia. No princípio, a terra era sem forma e vazia, confusão e vazio; assim também é a obra da graça na alma, uma nova criação: na alma sem Deus há desordem e trevas, até que a graça todo-poderosa opere a mudança.',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 3, verseEnd: 5,
    textPt:
      'Deus disse "Haja luz", ele quis, e logo houve luz. Oh, o poder da palavra de Deus! Na nova criação, a primeira coisa operada na alma é a luz: o Espírito bendito trabalha na vontade e no afeto iluminando o entendimento. Os que pelo pecado eram trevas, pela graça se tornam luz no Senhor. Deus dividiu a luz das trevas — pois que comunhão tem a luz com as trevas? O dia e a noite são do Senhor; usemos ambos para a honra dele, trabalhando para ele de dia e descansando nele à noite, meditando na sua lei de dia e de noite.',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'A terra era vazio, mas por uma palavra falada se encheu das riquezas de Deus — e elas continuam sendo dele. O uso delas é permitido ao homem, mas são de Deus e para o serviço e a honra dele devem ser usadas. A terra, ao comando dele, produz erva, plantas e frutos. Deus deve ter a glória de todo o bem que recebemos do produto da terra; e se, pela graça, temos parte nele, que é a Fonte, podemos nos alegrar nele mesmo quando as correntes das misericórdias temporais secarem.',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 14, verseEnd: 19,
    textPt:
      'Na obra do quarto dia é contada a criação do sol, da lua e das estrelas — todas obras de Deus. As estrelas são descritas como aparecem aos nossos olhos, sem dizer seu número, natureza, lugar, tamanho ou movimentos: porque as Escrituras foram escritas não para satisfazer a curiosidade nem fazer de nós astrônomos, mas para nos conduzir a Deus e fazer de nós santos. As luzes do céu foram feitas para servi-lo, e o fazem fielmente, brilhando na sua estação sem falhar. Nós fomos postos como luzes neste mundo para servir a Deus — mas respondemos ao fim da nossa criação como elas respondem ao delas?',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 20, verseEnd: 25,
    textPt:
      'Deus ordenou que os peixes e as aves fossem produzidos, e ele mesmo executou o comando. A sabedoria e o poder do Criador devem ser admirados tanto numa formiga quanto num elefante. O poder da providência de Deus preserva todas as coisas, e a fecundidade é efeito da bênção dele.',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 26, verseEnd: 28,
    textPt:
      'O homem foi feito por último de todas as criaturas — honra e favor para ele. Mas foi feito no mesmo dia que os animais, e o seu corpo, da mesma terra que o deles. O homem seria uma criatura diferente de tudo o que fora feito até então: carne e espírito, céu e terra juntos nele. Deus disse "Façamos o homem" — o homem foi feito para glorificar o Pai, o Filho e o Espírito Santo. É a alma do homem que especialmente traz a imagem de Deus: o homem foi feito reto, com o entendimento vendo as coisas divinas com clareza e a vontade consentindo de imediato à vontade de Deus. Como essa imagem de Deus no homem está desfigurada! Que o Senhor a renove nas nossas almas pela sua graça.',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 29, verseEnd: 30,
    textPt:
      'Ervas e frutos seriam o alimento do homem, com todos os produtos da terra. Que o povo de Deus lance sobre ele o seu cuidado, sem se inquietar com o que comerá ou beberá: quem alimenta as suas aves não deixará os seus filhos passarem fome.',
  },
  {
    bookId: 'gen', chapter: 1, verseStart: 31, verseEnd: 31,
    textPt:
      'Quando pensamos nas nossas obras, descobrimos com vergonha que muito foi muito mau; mas quando Deus viu a sua obra, tudo era muito bom — bom porque era exatamente como o Criador queria que fosse. Todas as obras dele, em todos os lugares do seu domínio, o bendizem; bendize, pois, ao Senhor, ó minha alma. Se formos recriados à imagem de Deus em santidade, entraremos por fim nos "novos céus e nova terra, onde habita a justiça".',
  },

  // ---- Salmo 23 (o salmo inteiro numa seção) ----
  {
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 6,
    textPt:
      '"O Senhor é o meu pastor": nestas palavras o crente aprende a expressar a sua satisfação no cuidado do grande Pastor do universo, o Redentor e Preservador dos homens. A maior abundância é pasto seco para o ímpio, que só saboreia nela o que agrada aos sentidos; mas para o piedoso, que pela fé prova a bondade de Deus em tudo o que desfruta, mesmo tendo pouco do mundo, é pasto verdejante. O Senhor dá quietude e contentamento à mente, seja qual for a sorte. As consolações do Espírito Santo são as águas tranquilas junto às quais os santos são guiados — e só é guiado junto a elas quem anda nas veredas da justiça. O vale da sombra da morte é apenas sombra: a sombra de uma serpente não pica, nem a sombra de uma espada mata; é um vale pelo qual se passa, e os que o atravessam não se perdem nele, mas chegam seguros ao monte do outro lado. O povo do Senhor se banqueteia à mesa dele, sobre as provisões do seu amor, ungido pelo Espírito Santo. A experiência passada ensina os crentes a confiar que a bondade e a misericórdia de Deus os seguirão todos os dias da sua vida.',
  },

  // ---- João 1 ----
  {
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      'A razão mais clara de o Filho de Deus ser chamado "a Palavra" parece ser esta: assim como as nossas palavras explicam a nossa mente aos outros, o Filho de Deus foi enviado para revelar a mente do Pai ao mundo. O que o evangelista diz de Cristo prova que ele é Deus: afirma a sua existência no princípio e a sua coexistência com o Pai — a Palavra estava com Deus. Todas as coisas foram feitas por ele, e não como instrumento: sem ele nada do que foi feito se fez, do anjo mais alto ao verme mais humilde. Isso mostra como ele estava qualificado para a obra da nossa redenção e salvação. Essa Palavra eterna, essa verdadeira Luz, brilha — mas as trevas não a compreendem. Oremos sem cessar para que os nossos olhos se abram para contemplar essa Luz e andar nela, e assim sejamos feitos sábios para a salvação, pela fé em Jesus Cristo.',
  },
  {
    bookId: 'joa', chapter: 1, verseStart: 6, verseEnd: 14,
    textPt:
      'João Batista veio dar testemunho de Jesus. Nada mostra mais plenamente as trevas da mente dos homens do que isto: quando a Luz já tinha aparecido, ainda foi preciso uma testemunha para chamar a atenção para ela. Cristo era a verdadeira Luz, que pelo seu Espírito e graça ilumina todos os que são iluminados para a salvação. Ele estava no mundo, mas não era do mundo; veio para salvar um mundo perdido, porque era um mundo feito por ele — e, contudo, o mundo não o conheceu. Muitos dizem que são de Cristo, mas não o recebem, porque não querem deixar os seus pecados nem que ele reine sobre eles. Todos os filhos de Deus nascem de novo, pela palavra de Deus como meio e pelo Espírito de Deus como Autor. Os raios da glória divina atravessavam o véu da carne: os mais íntimos dele viram mais da sua glória. Ele era cheio de graça e de verdade.',
  },
  {
    bookId: 'joa', chapter: 1, verseStart: 15, verseEnd: 18,
    textPt:
      'Na ordem do tempo e da entrada na sua obra, Cristo veio depois de João, mas em tudo o mais era antes dele — a expressão mostra claramente que Jesus já existia antes de aparecer na terra como homem. Nele habita toda a plenitude, e dele todos nós recebemos graça sobre graça: um dom tão grande, tão rico, tão inestimável. A lei de Deus é santa, justa e boa, mas não pode nos dar perdão, justiça nem força; ela nos ensina a adornar a doutrina de Deus, nosso Salvador, mas não pode tomar o lugar dessa doutrina. Como nenhuma misericórdia vem de Deus aos pecadores senão por Jesus Cristo, ninguém pode ir ao Pai senão por ele, nem conhecer a Deus senão como ele se fez conhecido no Filho unigênito e amado.',
  },

  // ---- Cartões do Descobrir na tela inicial ----
  {
    bookId: 'luc', chapter: 15, verseStart: 11, verseEnd: 16,
    textPt:
      'A parábola do filho pródigo mostra a natureza do arrependimento e a prontidão do Senhor em acolher e abençoar todos os que voltam para ele; ela expõe plenamente as riquezas da graça do evangelho e tem sido, e será enquanto o mundo durar, de uso indizível para os pobres pecadores, dirigindo-os e encorajando-os a se arrepender e voltar para Deus. É mau — e começo de coisa pior — quando os homens tratam os dons de Deus como dívidas que lhes são devidas. A grande loucura dos pecadores, e o que os arruína, é contentar-se em receber nesta vida os seus bens. Um estado de pecado é estado de afastamento e distância de Deus, de desperdício, de falta, de escravidão vil, de descontentamento constante e de morte: o pecador está morto em delitos e pecados, destituído da vida espiritual. Todos nós podemos discernir alguns traços do nosso próprio caráter no filho pródigo.',
  },
  {
    bookId: 'luc', chapter: 15, verseStart: 17, verseEnd: 24,
    textPt:
      'Tendo visto o pródigo no seu estado abjeto de miséria, consideramos agora a sua recuperação. Ela começa quando ele cai em si — esse é o ponto de virada na conversão do pecador: o Senhor abre os seus olhos e o convence do pecado, e então ele vê a si mesmo e a todas as coisas sob outra luz. Assim, o pecador convencido percebe que o servo mais humilde de Deus é mais feliz do que ele. Olhar para Deus como Pai, e nosso Pai, é de grande proveito no arrependimento e no retorno a ele. O pródigo se levantou e não parou até chegar em casa; assim o pecador arrependido abandona resolutamente a escravidão de Satanás e das suas concupiscências e volta para Deus em oração, apesar dos temores e desânimos. O Senhor o encontra com sinais inesperados do seu amor perdoador: ele é vestido com o manto da justiça do Redentor, feito participante do Espírito de adoção, preparado pela paz de consciência e pela graça do evangelho para andar nos caminhos da santidade, e banqueteado com consolações divinas.',
  },
  {
    bookId: 'luc', chapter: 15, verseStart: 25, verseEnd: 32,
    textPt:
      'Na última parte da parábola temos o caráter dos fariseus — embora não só deles. Ela mostra a bondade do Senhor e o modo orgulhoso como a sua bondade graciosa é muitas vezes recebida. Os judeus, em geral, mostraram o mesmo espírito para com os gentios convertidos, e multidões em todas as épocas objetam ao evangelho e aos seus pregadores pelo mesmo motivo. É a felicidade indizível de todos os filhos de Deus, que se mantêm perto da casa do Pai, que eles são e serão sempre com ele. Felizes os que aceitam de bom grado o convite de Cristo.',
  },
  {
    bookId: 'exo', chapter: 20, verseStart: 1, verseEnd: 2,
    textPt:
      'Deus fala de muitos modos aos filhos dos homens — pela consciência, pelas providências, pela sua voz — e a todos devemos atender com cuidado; mas nunca falou como quando falou os Dez Mandamentos. Essa lei Deus já tinha dado ao homem antes, escrita no coração dele; mas o pecado a desfigurou tanto que foi necessário reviver o conhecimento dela. A lei é espiritual e toma conhecimento dos pensamentos, desejos e disposições secretos do coração. A sua grande exigência é o amor, sem o qual a obediência exterior é mera hipocrisia; ela exige obediência perfeita, infalível e constante — nenhuma lei no mundo admite desobediência a si mesma. Quem guardar toda a lei e tropeçar num só ponto se torna culpado de todos (Tiago 2:10).',
  },
  {
    bookId: 'exo', chapter: 20, verseStart: 3, verseEnd: 11,
    textPt:
      'Os quatro primeiros dos Dez Mandamentos, comumente chamados a primeira tábua, nos dizem o nosso dever para com Deus. Era justo que viessem primeiro, porque o homem tinha um Criador para amar antes de ter um próximo para amar: não se pode esperar que seja fiel ao irmão quem é falso ao seu Deus. O primeiro mandamento diz respeito ao objeto da adoração: o Senhor, e só ele; tudo o que fica aquém do amor, da gratidão, da reverência ou da adoração perfeitos quebra este mandamento. O segundo diz respeito à adoração que devemos prestar ao Senhor nosso Deus, e proíbe fazer qualquer imagem da Divindade e toda superstição. O terceiro diz respeito ao modo da adoração, que deve ser com toda a reverência e seriedade: todo juramento falso e todo apelo leviano a Deus é uma quebra horrível dele. E a forma do quarto mandamento, "Lembra-te", mostra que ele não foi dado então pela primeira vez, mas já era conhecido do povo: um dia em sete deve ser guardado santo.',
  },
  {
    bookId: 'mat', chapter: 9, verseStart: 9, verseEnd: 9,
    textPt:
      'Mateus estava na sua ocupação, como os demais que Cristo chamou. Assim como Satanás vem com as suas tentações aos ociosos, Cristo vem com os seus chamados aos que estão ocupados. Somos todos naturalmente avessos a ti, ó Deus; ordena-nos que te sigamos, atrai-nos pela tua palavra poderosa, e correremos atrás de ti. Uma mudança salvadora é operada na alma tendo Cristo como autor e a sua palavra como meio. Nem o lugar de Mateus nem os seus ganhos puderam detê-lo quando Cristo o chamou: ele os deixou, e, embora os discípulos pescadores às vezes pescassem de novo, nunca mais encontramos Mateus no seu ganho pecaminoso.',
  },
  {
    bookId: 'mar', chapter: 4, verseStart: 35, verseEnd: 41,
    textPt:
      'Cristo dormia na tempestade para provar a fé dos discípulos e despertá-los para orar. A fé deles pareceu fraca, e as orações, fortes. Quando os nossos corações maus estão como o mar agitado que não pode descansar, quando as nossas paixões estão desenfreadas, ouçamos a lei de Cristo dizendo: "Cala-te, aquieta-te". Quando por fora há lutas e por dentro temores, e o espírito está em tumulto, se ele disser "Paz, aquieta-te", logo há grande bonança. Por que sois tão medrosos? Pode haver motivo para algum medo, mas não para um medo como este: é grande a imperfeição dos melhores santos. Fé e medo se revezam enquanto estamos neste mundo; mas em breve o medo será vencido, e a fé se perderá na visão.',
  },
  {
    bookId: '1sa', chapter: 17, verseStart: 40, verseEnd: 47,
    textPt:
      'A segurança e a presunção dos tolos os destroem. Nada excede a humildade, a fé e a piedade que aparecem nas palavras de Davi: ele expressou a sua expectativa segura de sucesso e se gloriou na sua aparência e armas humildes, para que a vitória fosse atribuída somente ao Senhor.',
  },
  {
    bookId: 'mat', chapter: 5, verseStart: 3, verseEnd: 12,
    textPt:
      'Nosso Salvador apresenta aqui oito caracteres de pessoas bem-aventuradas, que representam as principais graças de um cristão. 1. Felizes os pobres de espírito: humildes e baixos aos próprios olhos, veem a sua falta, lamentam a sua culpa e têm sede de um Redentor; deles é o reino da graça e o reino da glória. 2. Felizes os que choram: a tristeza segundo Deus, que opera verdadeiro arrependimento e vigilância. 3. Felizes os mansos, que se submetem quietamente a Deus e respondem com brandura. 4. Felizes os que têm fome e sede de justiça — desejo que é obra do próprio Deus, e ele não abandonará a obra das suas mãos. 5. Felizes os misericordiosos, que fazem todo o bem que podem aos que estão em miséria. 6. Felizes os limpos de coração, porque verão a Deus: só os puros são capazes de vê-lo. 7. Felizes os pacificadores, que amam e promovem a paz. 8. Felizes os perseguidos por causa da justiça: nada nos nossos sofrimentos pode merecer de Deus, mas Deus fará com que os que perdem por ele, mesmo a própria vida, não percam por ele no fim.',
  },

  // ---- Capítulo mais lido ----
  {
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 31,
    textPt:
      'É bom para os santos o que faz bem às suas almas. Toda providência tende ao bem espiritual dos que amam a Deus: separando-os do pecado, aproximando-os de Deus, desmamando-os do mundo e preparando-os para o céu. E aqui está a ordem das causas da nossa salvação, uma cadeia de ouro que não pode ser quebrada: os que Deus de antemão conheceu, também predestinou para serem conformados à imagem do seu Filho; os que predestinou, também chamou — um chamado eficaz, do eu e da terra para Deus, Cristo e o céu; os que chamou, também justificou; e os que justificou, também glorificou. O poder da corrupção quebrado no chamado eficaz e a culpa do pecado removida na justificação: nada pode se interpor entre essa alma e a glória. Enquanto Deus é por nós, e nos mantemos no seu amor, podemos desafiar com santa ousadia todos os poderes das trevas.',
  },
];

/**
 * Comentário clássico da seção que cobre o versículo, se já houver
 * cobertura para ela; null = ainda em preparação (estado honesto).
 */
export function classicCommentaryFor(
  bookId: string,
  chapter: number,
  verse: number,
): ClassicCommentarySection | null {
  return (
    SECTIONS.find(
      (s) =>
        s.bookId === bookId &&
        s.chapter === chapter &&
        verse >= s.verseStart &&
        verse <= s.verseEnd,
    ) ?? null
  );
}

/** Total de seções com comentário na cobertura atual. */
export const CLASSIC_COMMENTARY_SECTION_COUNT = SECTIONS.length;
