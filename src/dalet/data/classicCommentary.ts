/**
 * Comentário clássico da folha Descobrir — vários comentaristas em
 * domínio público, em formato acordeão (Matthew Henry aberto primeiro).
 *
 * Autores com cobertura inicial neste arquivo:
 * - Matthew Henry (1662–1714), comentário condensado — original em
 *   inglês em domínio público, conferido no Internet Archive.
 * - Jamieson, Fausset e Brown (1871), "Commentary Critical and
 *   Explanatory on the Whole Bible" — edição eletrônica do CCEL
 *   declarada domínio público.
 * - Albert Barnes (1798–1870), "Notes on the Bible" — original em
 *   domínio público. Barnes escreveu o Novo Testamento inteiro e, no
 *   Antigo, Jó, Salmos, Isaías e Daniel; por isso ele NÃO entra em
 *   Gênesis/Êxodo/1 Samuel (na coleção completa esses volumes são de
 *   outros autores — não atribuir a Barnes).
 * - John Wesley (1703–1791), "Notas Explicativas" (NT 1755; AT
 *   1765–1766) — original em domínio público, conferido no CCEL.
 * - Charles H. Spurgeon (1834–1892), "O Tesouro de Davi" (Salmos) —
 *   original em domínio público, conferido no Spurgeon Archive.
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida (a do Henry pela CPAD, por
 * exemplo, não foi copiada nem consultada). Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Cobertura inicial: as passagens do Descobrir/home (Gn 1, Sl 23,
 * Jo 1, Lc 15, Êx 20, Mt 9:9, Mc 4, 1Sm 17, Mt 5, Rm 8:28).
 * Passagem/autor sem seção aqui simplesmente não aparece no acordeão;
 * passagem sem nenhum autor mostra o estado honesto — nada inventado.
 * Relação completa de comentaristas em domínio público e caminho
 * para crescer: COMENTARISTAS-DOMINIO-PUBLICO.md (raiz do projeto).
 *
 * Fase 4, lote 1 (13 dez 2026): entrou Adam Clarke (1762–1832),
 * autor novo, com 20 seções (Gn 1, Sl 23, Jo 1, Jo 3, Rm 8 —
 * classicCommentaryClarke.ts), e Henry/JFB/Barnes/Wesley ganharam
 * João 3 inteiro e Romanos 8 inteiro (23 seções novas —
 * classicCommentaryPhase4.ts). A mesma base alimenta o acordeão do
 * Descobrir, o painel Comentários do Leitor (capítulo e versículo)
 * e os marcadores nos números dos versículos. Método de lotes da
 * Fase 4 registrado no PLANO-TELA-LEITURA.md (Etapa 5).
 *
 * Fase 4, lote 2 (13 dez 2026): João 1:19–51 completado nos cinco
 * autores presentes (20 seções — classicCommentaryPhase4b.ts) e
 * João Calvino entrou como autor novo, só pela tradução antiga da
 * Calvin Translation Society (1843–1855), com 24 seções em Gn 1,
 * Sl 23, Jo 1, Jo 3 e Rm 8 (classicCommentaryCalvin.ts). Total:
 * 133 seções, 7 autores.
 *
 * Fase 4, lote 3 (13 dez 2026): João 2 inteiro nos seis autores
 * presentes (27 seções — classicCommentaryPhase4c.ts) e John Gill
 * (1697–1771) entrou como autor novo, com 30 seções em Gn 1,
 * Sl 23, Jo 1, Jo 2, Jo 3 e Rm 8 (classicCommentaryGill.ts).
 * Total: 190 seções, 8 autores.
 *
 * Fase 4, lote 4 (13 dez 2026): João 4 e João 5 inteiros nos sete
 * autores que cobrem os capítulos (Henry, Clarke, Calvino, Gill,
 * JFB, Barnes, Wesley — 71 seções novas em
 * classicCommentaryPhase4d.ts e classicCommentaryPhase4e.ts).
 * Lacuna honesta: Gill em Jo 5:43–47 ficou de fora (a leitura da
 * fonte foi limitada no v. 42; nada inventado) — a última seção
 * dele cobre Jo 5:41–42. Total: 261 seções, 8 autores.
 *
 * Fase 4, lote 5 (13 dez 2026): João 6 e João 7 inteiros nos
 * sete autores que cobrem os capítulos (94 seções novas em
 * classicCommentaryPhase4f.ts e classicCommentaryPhase4g.ts) e
 * a lacuna do lote 4 foi completada — Gill em Jo 5:43–47
 * conferido na fonte e incluído, sem sobreposição com a seção
 * 41–42. Total: 355 seções, 8 autores.
 *
 * Mackintosh (15 dez 2026): C. H. Mackintosh entrou como 9º autor,
 * a pedido de Genildo, ligado ao texto bíblico como os outros.
 * As 48 seções (Gênesis 1–15) são derivadas dos mesmos arquivos da
 * prateleira "Notas de Mackintosh" da Biblioteca — fonte única,
 * sem duplicar texto (classicCommentaryMackintosh.ts). Gênesis 1–3
 * em texto completo traduzido por IA; 4–11 ainda em
 * tradução/resumo rotulado no selo do autor. Total: 403 seções,
 * 9 autores.
 *
 * Mackintosh, texto completo fase 2 (15 dez 2026): Gênesis 4–11
 * também integral (leituras 4–5, 6–9, 10 e 11 substituindo os
 * resumos na prateleira; as seções acompanharam pela fonte única,
 * com faixas editoriais revistas). São 55 seções dele em
 * Gênesis 1–11. Total: 410 seções, 9 autores.
 *
 * Mackintosh, lote Gênesis 12–15 (16 dez 2026): Capítulos
 * XII–XV integrais na prateleira, seções pela fonte única
 * (9+7+6+12 = 34 novas; Mackintosh 89 seções em Gênesis 1–15).
 * Total: 444 seções, 9 autores.
 *
 * Mackintosh, lote Gênesis 16–20 (16 dez 2026, LOCAL): Capítulos
 * XVI–XX integrais na prateleira, seções pela fonte única
 * (10+10+8+11+7 = 46 novas; Mackintosh 135 seções em
 * Gênesis 1–20). Total: 490 seções, 9 autores.
 *
 * Mackintosh, lote Gênesis 21–23 (16 dez 2026, LOCAL, aguardando
 * aprovação de publicação): Capítulos XXI–XXIII integrais na
 * prateleira, seções pela fonte única (10+14+6 = 30 novas;
 * Mackintosh 165 seções em Gênesis 1–23). Total: 520 seções,
 * 9 autores.
 *
 * Mackintosh, lote Gênesis 24–26 (16 dez 2026, LOCAL, aguardando
 * aprovação de publicação): Capítulos XXIV–XXVI integrais na
 * prateleira, seções pela fonte única (8+4+5 = 17 novas;
 * Mackintosh 182 seções em Gênesis 1–26). Total: 537 seções,
 * 9 autores.
 *
 * Mackintosh, lote Gênesis 27–35 (16 dez 2026): bloco
 * XXVII–XXXV integral na prateleira nas divisões internas do
 * autor (27, 28, 29–31, 32–34 e 35), seções pela fonte única
 * (10+6+8+11+5 = 40 novas; Mackintosh 222 seções em
 * Gênesis 1–35). Total: 577 seções, 9 autores.
 *
 * Mackintosh, lote Gênesis 36–50 (16 dez 2026, LOCAL, aguardando
 * aprovação de publicação): fecho do livro integral na
 * prateleira (36–38, 39–45 e 46–50), seções pela fonte única
 * (9+12+6 = 27 novas; Mackintosh 249 seções em Gênesis 1–50,
 * livro inteiro). Total: 604 seções, 9 autores.
 */

// ATENÇÃO (13 dez 2026): a extensão .ts nestes imports é obrigatória.
// Este arquivo também é importado pelo servidor (api/_lib/grounding.ts,
// Vercel Functions): lá o código vira .js e o Node ESM não resolve
// import sem extensão — a Function morria ao carregar com
// ERR_MODULE_NOT_FOUND e a tela mostrava "Erro HTTP 500".
import { CLARKE_SECTIONS } from './classicCommentaryClarke.ts';
import { PHASE4_SECTIONS } from './classicCommentaryPhase4.ts';
import { PHASE4B_SECTIONS } from './classicCommentaryPhase4b.ts';
import { CALVIN_SECTIONS } from './classicCommentaryCalvin.ts';
import { PHASE4C_SECTIONS } from './classicCommentaryPhase4c.ts';
import { GILL_SECTIONS } from './classicCommentaryGill.ts';
import { PHASE4D_SECTIONS } from './classicCommentaryPhase4d.ts';
import { PHASE4E_SECTIONS } from './classicCommentaryPhase4e.ts';
import { PHASE4F_SECTIONS } from './classicCommentaryPhase4f.ts';
import { PHASE4G_SECTIONS } from './classicCommentaryPhase4g.ts';
import { MACKINTOSH_SECTIONS } from './classicCommentaryMackintosh.ts';

export interface ClassicCommentaryAuthor {
  id: string;
  name: string;
  years: string;
  work: string;
  /** Cobertura da obra original. */
  coverage: string;
  credit: string;
  /**
   * Selo próprio do autor, quando difere do genérico
   * (CLASSIC_COMMENTARY_SEAL) — ex.: Mackintosh, com texto completo
   * em parte dos capítulos e perspectiva declarada.
   */
  seal?: string;
}

export interface ClassicCommentarySection {
  authorId: string;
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

const HENRY_SECTIONS: ClassicCommentarySection[] = [
  // ---- Gênesis 1 (capítulo inteiro, seção a seção) ----
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 2,
    textPt:
      'O primeiro versículo da Bíblia nos dá um relato satisfatório e útil da origem do céu e da terra. Do que vemos do céu e da terra, aprendemos o poder do grande Criador; e o nosso lugar como homens deve nos lembrar do dever de cristãos: manter sempre o céu diante dos olhos e a terra debaixo dos pés. O Filho de Deus, um com o Pai, estava com ele quando fez o mundo — mais: somos ensinados muitas vezes que o mundo foi feito por ele, e nada foi feito sem ele. E logo no começo do volume sagrado lemos daquele Espírito divino cuja obra no coração do homem é mencionada em tantas outras partes da Bíblia. No princípio, a terra era sem forma e vazia, confusão e vazio; assim também é a obra da graça na alma, uma nova criação: na alma sem Deus há desordem e trevas, até que a graça todo-poderosa opere a mudança.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 3, verseEnd: 5,
    textPt:
      'Deus disse "Haja luz", ele quis, e logo houve luz. Oh, o poder da palavra de Deus! Na nova criação, a primeira coisa operada na alma é a luz: o Espírito bendito trabalha na vontade e no afeto iluminando o entendimento. Os que pelo pecado eram trevas, pela graça se tornam luz no Senhor. Deus dividiu a luz das trevas — pois que comunhão tem a luz com as trevas? O dia e a noite são do Senhor; usemos ambos para a honra dele, trabalhando para ele de dia e descansando nele à noite, meditando na sua lei de dia e de noite.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 6, verseEnd: 13,
    textPt:
      'A terra era vazio, mas por uma palavra falada se encheu das riquezas de Deus — e elas continuam sendo dele. O uso delas é permitido ao homem, mas são de Deus e para o serviço e a honra dele devem ser usadas. A terra, ao comando dele, produz erva, plantas e frutos. Deus deve ter a glória de todo o bem que recebemos do produto da terra; e se, pela graça, temos parte nele, que é a Fonte, podemos nos alegrar nele mesmo quando as correntes das misericórdias temporais secarem.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 14, verseEnd: 19,
    textPt:
      'Na obra do quarto dia é contada a criação do sol, da lua e das estrelas — todas obras de Deus. As estrelas são descritas como aparecem aos nossos olhos, sem dizer seu número, natureza, lugar, tamanho ou movimentos: porque as Escrituras foram escritas não para satisfazer a curiosidade nem fazer de nós astrônomos, mas para nos conduzir a Deus e fazer de nós santos. As luzes do céu foram feitas para servi-lo, e o fazem fielmente, brilhando na sua estação sem falhar. Nós fomos postos como luzes neste mundo para servir a Deus — mas respondemos ao fim da nossa criação como elas respondem ao delas?',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 20, verseEnd: 25,
    textPt:
      'Deus ordenou que os peixes e as aves fossem produzidos, e ele mesmo executou o comando. A sabedoria e o poder do Criador devem ser admirados tanto numa formiga quanto num elefante. O poder da providência de Deus preserva todas as coisas, e a fecundidade é efeito da bênção dele.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 26, verseEnd: 28,
    textPt:
      'O homem foi feito por último de todas as criaturas — honra e favor para ele. Mas foi feito no mesmo dia que os animais, e o seu corpo, da mesma terra que o deles. O homem seria uma criatura diferente de tudo o que fora feito até então: carne e espírito, céu e terra juntos nele. Deus disse "Façamos o homem" — o homem foi feito para glorificar o Pai, o Filho e o Espírito Santo. É a alma do homem que especialmente traz a imagem de Deus: o homem foi feito reto, com o entendimento vendo as coisas divinas com clareza e a vontade consentindo de imediato à vontade de Deus. Como essa imagem de Deus no homem está desfigurada! Que o Senhor a renove nas nossas almas pela sua graça.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 29, verseEnd: 30,
    textPt:
      'Ervas e frutos seriam o alimento do homem, com todos os produtos da terra. Que o povo de Deus lance sobre ele o seu cuidado, sem se inquietar com o que comerá ou beberá: quem alimenta as suas aves não deixará os seus filhos passarem fome.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'gen', chapter: 1, verseStart: 31, verseEnd: 31,
    textPt:
      'Quando pensamos nas nossas obras, descobrimos com vergonha que muito foi muito mau; mas quando Deus viu a sua obra, tudo era muito bom — bom porque era exatamente como o Criador queria que fosse. Todas as obras dele, em todos os lugares do seu domínio, o bendizem; bendize, pois, ao Senhor, ó minha alma. Se formos recriados à imagem de Deus em santidade, entraremos por fim nos "novos céus e nova terra, onde habita a justiça".',
  },

  // ---- Salmo 23 (o salmo inteiro numa seção) ----
  {
    authorId: 'matthew-henry',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 6,
    textPt:
      '"O Senhor é o meu pastor": nestas palavras o crente aprende a expressar a sua satisfação no cuidado do grande Pastor do universo, o Redentor e Preservador dos homens. A maior abundância é pasto seco para o ímpio, que só saboreia nela o que agrada aos sentidos; mas para o piedoso, que pela fé prova a bondade de Deus em tudo o que desfruta, mesmo tendo pouco do mundo, é pasto verdejante. O Senhor dá quietude e contentamento à mente, seja qual for a sorte. As consolações do Espírito Santo são as águas tranquilas junto às quais os santos são guiados — e só é guiado junto a elas quem anda nas veredas da justiça. O vale da sombra da morte é apenas sombra: a sombra de uma serpente não pica, nem a sombra de uma espada mata; é um vale pelo qual se passa, e os que o atravessam não se perdem nele, mas chegam seguros ao monte do outro lado. O povo do Senhor se banqueteia à mesa dele, sobre as provisões do seu amor, ungido pelo Espírito Santo. A experiência passada ensina os crentes a confiar que a bondade e a misericórdia de Deus os seguirão todos os dias da sua vida.',
  },

  // ---- João 1 ----
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 5,
    textPt:
      'A razão mais clara de o Filho de Deus ser chamado "a Palavra" parece ser esta: assim como as nossas palavras explicam a nossa mente aos outros, o Filho de Deus foi enviado para revelar a mente do Pai ao mundo. O que o evangelista diz de Cristo prova que ele é Deus: afirma a sua existência no princípio e a sua coexistência com o Pai — a Palavra estava com Deus. Todas as coisas foram feitas por ele, e não como instrumento: sem ele nada do que foi feito se fez, do anjo mais alto ao verme mais humilde. Isso mostra como ele estava qualificado para a obra da nossa redenção e salvação. Essa Palavra eterna, essa verdadeira Luz, brilha — mas as trevas não a compreendem. Oremos sem cessar para que os nossos olhos se abram para contemplar essa Luz e andar nela, e assim sejamos feitos sábios para a salvação, pela fé em Jesus Cristo.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 6, verseEnd: 14,
    textPt:
      'João Batista veio dar testemunho de Jesus. Nada mostra mais plenamente as trevas da mente dos homens do que isto: quando a Luz já tinha aparecido, ainda foi preciso uma testemunha para chamar a atenção para ela. Cristo era a verdadeira Luz, que pelo seu Espírito e graça ilumina todos os que são iluminados para a salvação. Ele estava no mundo, mas não era do mundo; veio para salvar um mundo perdido, porque era um mundo feito por ele — e, contudo, o mundo não o conheceu. Muitos dizem que são de Cristo, mas não o recebem, porque não querem deixar os seus pecados nem que ele reine sobre eles. Todos os filhos de Deus nascem de novo, pela palavra de Deus como meio e pelo Espírito de Deus como Autor. Os raios da glória divina atravessavam o véu da carne: os mais íntimos dele viram mais da sua glória. Ele era cheio de graça e de verdade.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 1, verseStart: 15, verseEnd: 18,
    textPt:
      'Na ordem do tempo e da entrada na sua obra, Cristo veio depois de João, mas em tudo o mais era antes dele — a expressão mostra claramente que Jesus já existia antes de aparecer na terra como homem. Nele habita toda a plenitude, e dele todos nós recebemos graça sobre graça: um dom tão grande, tão rico, tão inestimável. A lei de Deus é santa, justa e boa, mas não pode nos dar perdão, justiça nem força; ela nos ensina a adornar a doutrina de Deus, nosso Salvador, mas não pode tomar o lugar dessa doutrina. Como nenhuma misericórdia vem de Deus aos pecadores senão por Jesus Cristo, ninguém pode ir ao Pai senão por ele, nem conhecer a Deus senão como ele se fez conhecido no Filho unigênito e amado.',
  },

  // ---- Cartões do Descobrir na tela inicial ----
  {
    authorId: 'matthew-henry',
    bookId: 'luc', chapter: 15, verseStart: 11, verseEnd: 16,
    textPt:
      'A parábola do filho pródigo mostra a natureza do arrependimento e a prontidão do Senhor em acolher e abençoar todos os que voltam para ele; ela expõe plenamente as riquezas da graça do evangelho e tem sido, e será enquanto o mundo durar, de uso indizível para os pobres pecadores, dirigindo-os e encorajando-os a se arrepender e voltar para Deus. É mau — e começo de coisa pior — quando os homens tratam os dons de Deus como dívidas que lhes são devidas. A grande loucura dos pecadores, e o que os arruína, é contentar-se em receber nesta vida os seus bens. Um estado de pecado é estado de afastamento e distância de Deus, de desperdício, de falta, de escravidão vil, de descontentamento constante e de morte: o pecador está morto em delitos e pecados, destituído da vida espiritual. Todos nós podemos discernir alguns traços do nosso próprio caráter no filho pródigo.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'luc', chapter: 15, verseStart: 17, verseEnd: 24,
    textPt:
      'Tendo visto o pródigo no seu estado abjeto de miséria, consideramos agora a sua recuperação. Ela começa quando ele cai em si — esse é o ponto de virada na conversão do pecador: o Senhor abre os seus olhos e o convence do pecado, e então ele vê a si mesmo e a todas as coisas sob outra luz. Assim, o pecador convencido percebe que o servo mais humilde de Deus é mais feliz do que ele. Olhar para Deus como Pai, e nosso Pai, é de grande proveito no arrependimento e no retorno a ele. O pródigo se levantou e não parou até chegar em casa; assim o pecador arrependido abandona resolutamente a escravidão de Satanás e das suas concupiscências e volta para Deus em oração, apesar dos temores e desânimos. O Senhor o encontra com sinais inesperados do seu amor perdoador: ele é vestido com o manto da justiça do Redentor, feito participante do Espírito de adoção, preparado pela paz de consciência e pela graça do evangelho para andar nos caminhos da santidade, e banqueteado com consolações divinas.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'luc', chapter: 15, verseStart: 25, verseEnd: 32,
    textPt:
      'Na última parte da parábola temos o caráter dos fariseus — embora não só deles. Ela mostra a bondade do Senhor e o modo orgulhoso como a sua bondade graciosa é muitas vezes recebida. Os judeus, em geral, mostraram o mesmo espírito para com os gentios convertidos, e multidões em todas as épocas objetam ao evangelho e aos seus pregadores pelo mesmo motivo. É a felicidade indizível de todos os filhos de Deus, que se mantêm perto da casa do Pai, que eles são e serão sempre com ele. Felizes os que aceitam de bom grado o convite de Cristo.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'exo', chapter: 20, verseStart: 1, verseEnd: 2,
    textPt:
      'Deus fala de muitos modos aos filhos dos homens — pela consciência, pelas providências, pela sua voz — e a todos devemos atender com cuidado; mas nunca falou como quando falou os Dez Mandamentos. Essa lei Deus já tinha dado ao homem antes, escrita no coração dele; mas o pecado a desfigurou tanto que foi necessário reviver o conhecimento dela. A lei é espiritual e toma conhecimento dos pensamentos, desejos e disposições secretos do coração. A sua grande exigência é o amor, sem o qual a obediência exterior é mera hipocrisia; ela exige obediência perfeita, infalível e constante — nenhuma lei no mundo admite desobediência a si mesma. Quem guardar toda a lei e tropeçar num só ponto se torna culpado de todos (Tiago 2:10).',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'exo', chapter: 20, verseStart: 3, verseEnd: 11,
    textPt:
      'Os quatro primeiros dos Dez Mandamentos, comumente chamados a primeira tábua, nos dizem o nosso dever para com Deus. Era justo que viessem primeiro, porque o homem tinha um Criador para amar antes de ter um próximo para amar: não se pode esperar que seja fiel ao irmão quem é falso ao seu Deus. O primeiro mandamento diz respeito ao objeto da adoração: o Senhor, e só ele; tudo o que fica aquém do amor, da gratidão, da reverência ou da adoração perfeitos quebra este mandamento. O segundo diz respeito à adoração que devemos prestar ao Senhor nosso Deus, e proíbe fazer qualquer imagem da Divindade e toda superstição. O terceiro diz respeito ao modo da adoração, que deve ser com toda a reverência e seriedade: todo juramento falso e todo apelo leviano a Deus é uma quebra horrível dele. E a forma do quarto mandamento, "Lembra-te", mostra que ele não foi dado então pela primeira vez, mas já era conhecido do povo: um dia em sete deve ser guardado santo.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'mat', chapter: 9, verseStart: 9, verseEnd: 9,
    textPt:
      'Mateus estava na sua ocupação, como os demais que Cristo chamou. Assim como Satanás vem com as suas tentações aos ociosos, Cristo vem com os seus chamados aos que estão ocupados. Somos todos naturalmente avessos a ti, ó Deus; ordena-nos que te sigamos, atrai-nos pela tua palavra poderosa, e correremos atrás de ti. Uma mudança salvadora é operada na alma tendo Cristo como autor e a sua palavra como meio. Nem o lugar de Mateus nem os seus ganhos puderam detê-lo quando Cristo o chamou: ele os deixou, e, embora os discípulos pescadores às vezes pescassem de novo, nunca mais encontramos Mateus no seu ganho pecaminoso.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'mar', chapter: 4, verseStart: 35, verseEnd: 41,
    textPt:
      'Cristo dormia na tempestade para provar a fé dos discípulos e despertá-los para orar. A fé deles pareceu fraca, e as orações, fortes. Quando os nossos corações maus estão como o mar agitado que não pode descansar, quando as nossas paixões estão desenfreadas, ouçamos a lei de Cristo dizendo: "Cala-te, aquieta-te". Quando por fora há lutas e por dentro temores, e o espírito está em tumulto, se ele disser "Paz, aquieta-te", logo há grande bonança. Por que sois tão medrosos? Pode haver motivo para algum medo, mas não para um medo como este: é grande a imperfeição dos melhores santos. Fé e medo se revezam enquanto estamos neste mundo; mas em breve o medo será vencido, e a fé se perderá na visão.',
  },
  {
    authorId: 'matthew-henry',
    bookId: '1sa', chapter: 17, verseStart: 40, verseEnd: 47,
    textPt:
      'A segurança e a presunção dos tolos os destroem. Nada excede a humildade, a fé e a piedade que aparecem nas palavras de Davi: ele expressou a sua expectativa segura de sucesso e se gloriou na sua aparência e armas humildes, para que a vitória fosse atribuída somente ao Senhor.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'mat', chapter: 5, verseStart: 3, verseEnd: 12,
    textPt:
      'Nosso Salvador apresenta aqui oito caracteres de pessoas bem-aventuradas, que representam as principais graças de um cristão. 1. Felizes os pobres de espírito: humildes e baixos aos próprios olhos, veem a sua falta, lamentam a sua culpa e têm sede de um Redentor; deles é o reino da graça e o reino da glória. 2. Felizes os que choram: a tristeza segundo Deus, que opera verdadeiro arrependimento e vigilância. 3. Felizes os mansos, que se submetem quietamente a Deus e respondem com brandura. 4. Felizes os que têm fome e sede de justiça — desejo que é obra do próprio Deus, e ele não abandonará a obra das suas mãos. 5. Felizes os misericordiosos, que fazem todo o bem que podem aos que estão em miséria. 6. Felizes os limpos de coração, porque verão a Deus: só os puros são capazes de vê-lo. 7. Felizes os pacificadores, que amam e promovem a paz. 8. Felizes os perseguidos por causa da justiça: nada nos nossos sofrimentos pode merecer de Deus, mas Deus fará com que os que perdem por ele, mesmo a própria vida, não percam por ele no fim.',
  },

  // ---- Capítulo mais lido ----
  {
    authorId: 'matthew-henry',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 31,
    textPt:
      'É bom para os santos o que faz bem às suas almas. Toda providência tende ao bem espiritual dos que amam a Deus: separando-os do pecado, aproximando-os de Deus, desmamando-os do mundo e preparando-os para o céu. E aqui está a ordem das causas da nossa salvação, uma cadeia de ouro que não pode ser quebrada: os que Deus de antemão conheceu, também predestinou para serem conformados à imagem do seu Filho; os que predestinou, também chamou — um chamado eficaz, do eu e da terra para Deus, Cristo e o céu; os que chamou, também justificou; e os que justificou, também glorificou. O poder da corrupção quebrado no chamado eficaz e a culpa do pecado removida na justificação: nada pode se interpor entre essa alma e a glória. Enquanto Deus é por nós, e nos mantemos no seu amor, podemos desafiar com santa ousadia todos os poderes das trevas.',
  },
];

const OTHER_AUTHORS_SECTIONS: ClassicCommentarySection[] = [
  // ---- John Wesley (NT; conferido na CCEL / Sacred Texts) ----
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 18,
    textPt:
      'Quando todas as coisas começaram a ser feitas pela Palavra — no princípio do céu e da terra e de toda esta estrutura de seres criados —, a Palavra já existia, sem princípio algum. Ele é a Palavra que o Pai gerou, ou falou, desde a eternidade; por ele o Pai, falando, faz todas as coisas, e é ele quem fala o Pai a nós. "A Palavra estava com Deus": portanto, distinta de Deus Pai, em unidade de essência; "e a Palavra era Deus": suprema, eterna, independente. Nele estava a vida — fundamento da vida de todo ser vivo — e a vida era a luz dos homens, fonte de sabedoria, santidade e felicidade. A luz brilha mesmo sobre o homem caído, mas o homem, em trevas, não a percebe. A Palavra eterna se fez carne e habitou entre nós, cheia de graça e de verdade; e de sua plenitude todos nós recebemos graça sobre graça — bênção sobre bênção, graça e amor sem medida.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'luc', chapter: 15, verseStart: 11, verseEnd: 32,
    textPt:
      'As três parábolas deste capítulo declaram, em direta contrariedade aos fariseus e escribas, de que maneira Deus recebe os pecadores. "Dá-me a parte dos bens que me cabe": veja a raiz de todo pecado — o desejo de dispor de nós mesmos, de independência de Deus. O filho parte para um país distante, longe de Deus, e dissipa toda a graça que recebera; na falta, junta-se a um cidadão daquele país e é empregado no serviço vil do pecado, tentando em vão saciar-se com os consolos do mundo. "E, caindo em si" — porque até então estava fora de si, como todos os homens enquanto estão sem Deus no mundo —, resolve voltar ao Pai: assim são apontados com exatidão os primeiros passos do verdadeiro arrependimento. O pai o vê ainda longe, interrompe a confissão com a demonstração do seu amor perdoador, e a festa é alegria sólida e religiosa. O filho mais velho representa os fariseus e escribas; e a parábola é um emblema vivo da condição dos pecadores: enriquecidos pela bondade do Pai comum, fogem dele ingratamente, mas, ao voltarem, encontram recepção graciosa. Que nenhum "irmão mais velho" murmure dessa bondade.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'mat', chapter: 9, verseStart: 9, verseEnd: 9,
    textPt:
      'Mateus — modestamente assim chamado por si mesmo; os outros evangelistas o chamam pelo nome mais honroso, Levi — estava sentado na coletoria, no auge dos seus negócios, no lugar onde se recebiam os impostos. Os publicanos, coletores dos tributos que os judeus pagavam aos romanos, eram infames pelas suas exações ilegais; e foi a um deles, no meio do trabalho, que Jesus dirigiu o chamado: "Segue-me".',
  },
  {
    authorId: 'john-wesley',
    bookId: 'mar', chapter: 4, verseStart: 35, verseEnd: 41,
    textPt:
      'Jesus dormia na popa do barco, sobre a almofada — assim traduzimos, por falta de expressão própria, aquela parte da embarcação perto do leme onde ele repousava. Ao ser despertado, repreendeu o vento e disse ao mar: "Paz" — cessa de te agitar; "aquieta-te" — cessa de rugir, literalmente: "cala-te". E o vento cessou, e houve grande bonança.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'mat', chapter: 5, verseStart: 3, verseEnd: 12,
    textPt:
      'Abençoar os homens, fazê-los felizes, era o grande negócio para o qual o nosso Senhor veio ao mundo; por isso ele pronuncia oito bênçãos juntas, ligadas a outros tantos passos do cristianismo. Felizes os pobres de espírito: os sinceramente penitentes, verdadeiramente convencidos do pecado, que veem e sentem o estado em que estão por natureza — deles é o reino dos céus, o reino interior presente, justiça, paz e alegria no Espírito Santo, e também o reino eterno, se perseverarem até o fim. Felizes os que choram, seja pelos próprios pecados ou pelos dos outros. Felizes os mansos, que mantêm paixões e afeições em equilíbrio. Felizes os que têm fome e sede de justiça: serão saciados dela. Felizes os misericordiosos, de coração terno: alcançarão misericórdia. Felizes os limpos de coração, os santificados, que amam a Deus de todo o coração: verão a Deus em todas as coisas aqui, e depois em glória. Felizes os pacificadores, que por amor a Deus e aos homens fazem todo o bem possível a todos. E felizes os perseguidos por causa da justiça: a recompensa deles vai além da felicidade que naturalmente resulta da santidade.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 31,
    textPt:
      '"E sabemos" — isto em geral, ainda que nem sempre saibamos em particular o que pedir. "Que todas as coisas" — conforto ou dor, pobreza ou riqueza, e as dez mil mudanças da vida — "cooperam para o bem", fortemente e docemente, para o bem espiritual e eterno, "daqueles que são chamados segundo o seu propósito": o seu desígnio gracioso de salvar um mundo perdido pela morte do seu Filho. Paulo, ao recapitular a bênção inteira da justificação, volta primeiro ao propósito de Deus, expresso em linguagem humana por condescendência: não que Deus delibere como um homem, mas ele faz todas as coisas com a sabedoria de quem planejou perfeitamente, e com a firmeza de quem segue o método traçado. Aos que chamou pelo evangelho e pelo Espírito, e que obedeceram ao chamado celestial, ele justificou — perdoou e aceitou —; e aos que justificou, se continuarem na sua bondade, no fim glorificará. Paulo não afirma que exatamente o mesmo número seja chamado, justificado e glorificado, nem nega que um crente possa cair; afirma o método pelo qual Deus nos conduz, passo a passo, ao céu. E a glória é como graça começada: penhor e antegozo da glória eterna.',
  },

  // ---- Charles H. Spurgeon (Salmos; conferido no Spurgeon Archive) ----
  {
    authorId: 'charles-spurgeon',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 6,
    textPt:
      'Este salmo não tem título inspirado, e nenhum é necessário: não registra nenhum acontecimento especial e não precisa de outra chave senão a que cada cristão encontra no próprio peito. É a "pastoral celestial" de Davi, a pérola dos salmos, cuja piedade e poesia são iguais, cuja doçura e espiritualidade não têm rival. "O Senhor é o meu pastor": que condescendência é esta, que o Senhor infinito assuma para com o seu povo o ofício e o caráter de Pastor! Davi tinha sido guarda de ovelhas e entendia as necessidades e os cuidados do rebanho; ele se compara a uma criatura fraca, indefesa e tola, e toma Deus como seu Provedor, Preservador, Diretor — o seu tudo. Há um tom nobre de confiança nesta frase: nenhum "se", nenhum "mas", nem mesmo um "espero que sim"; a palavra mais doce é aquele monossílabo: "meu". "Nada me faltará": não faltará o temporal, nem o espiritual, porque a graça dele basta. Os pastos verdejantes são as Escrituras da verdade, sempre frescas e nunca esgotadas; as águas tranquilas, as influências e graças do Espírito Santo, que guia sem empurrar: Jesus não nos empurra, ele nos conduz. Ele restaura a alma — quando triste, a reanima; quando pecadora, a santifica; quando fraca, a fortalece — e guia nas veredas da justiça, por amor do seu nome. No vale, não andamos "no" vale, mas "pelo" vale: atravessamos o túnel escuro da morte e emergimos na luz da imortalidade; é sombra de morte, e sombra de cão não morde, sombra de espada não mata. "Não temerei mal algum, porque tu estás comigo": esta é a alegria do cristão.',
  },
  // ---- Jamieson, Fausset e Brown (1871; CCEL, domínio público) ----
  // ---- Albert Barnes (só NT + Salmos, onde é Barnes de fato) ----
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'gen', chapter: 1, verseStart: 1, verseEnd: 31,
    textPt: "Para Jamieson, “no princípio” indica uma antiguidade remota, e o nome plural de Deus já sugere, de forma velada, a pluralidade de pessoas — Pai, Filho e Espírito — atuando na criação. “Criou” significa fazer do nada, não formar a partir de matéria preexistente. A terra estava em confusão e vazia, e o Espírito pairava sobre ela preparando a nova criação. Depois, dia após dia, Deus ordena e o resultado é imediato: luz, firmamento, terra seca e plantas, luminares, animais aquáticos e aves, animais terrestres e, por fim, o ser humano, criado à imagem de Deus — entendida sobretudo como retidão moral original — para representá-lo e governar o mundo. Ao contemplar a obra ordenada, Deus a declara muito boa.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 6,
    textPt: "Fausset lê o salmo como metáfora da vida pastoril, familiar a Davi, para descrever o cuidado providencial de Deus: refrigério, direção, proteção e abundância. Cristo é frequentemente apresentado como pastor do seu povo, e ele considera razoável identificar o Senhor aqui com Cristo. As pastagens verdes são descanso fresco, e as águas tranquilas convidam ao repouso. Restaurar a alma é revivê-la; os caminhos da justiça são caminhos seguros, dirigidos por Deus, por amor do seu nome. No vale sombrio, Deus está perto na hora mais escura, e vara e cajado simbolizam o ofício do pastor que guia. Mesa, óleo e cálice transbordante expressam alimento, alegria e abundância mesmo diante dos inimigos, e as bênçãos finais são espirituais.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 18,
    textPt: "Brown apresenta o Verbo como eterno, existente antes de todo tempo e de toda criação, pois foi ele quem deu ser a todas as coisas. O Verbo é para Deus o que a palavra humana é para o homem: a manifestação de si mesmo. Estava com Deus, em existência pessoal distinta, mas inseparável dele, e era Deus em substância e essência. Todas as coisas foram feitas por ele, sem exceção. Nele estava a vida original, fonte da verdadeira luz dos homens, que brilha nas trevas; João Batista veio testificar dela, sem ser a Luz. O Verbo veio ao mundo e aos seus, que nacionalmente não o receberam; mas aos que creem em seu nome deu autoridade de se tornarem filhos de Deus. No clímax, o Verbo se fez carne, habitou entre nós cheio de graça e verdade, e dele recebemos graça sobre graça; a graça e a verdade vieram por Jesus Cristo, que declarou plenamente o Pai.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'luc', chapter: 15, verseStart: 11, verseEnd: 32,
    textPt: "Brown lê a parábola como retrato do pecador que, consciente e voluntariamente, se afasta de Deus. O filho mais novo, cansado da restrição, representa o homem impaciente com o governo divino, desejando ser seu próprio senhor. O pai permite a experiência, e o filho descobre que deixar Deus não é trocar um jugo por liberdade, mas um jugo leve por muitos tiranos. Na terra distante, desperdiça tudo; a fome chega quando já não tem recursos, e ele passa a cuidar de porcos, degradação extrema para um judeu. Esse fundo é o ponto de virada: ele volta a si, lembra a abundância da casa paterna e decide ir ao pai, confessando não ser digno de ser chamado filho. Antes que chegue, o pai o reconhece de longe, corre e o beija em sua miséria. Roupa, anel e sandálias simbolizam liberdade e honra restauradas; o bezerro cevado celebra o filho morto que reviveu. Ao irmão mais velho, ressentido, o pai também sai e suplica: a festa é a alegria do pai pela recuperação, sem tirar a herança do filho fiel.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'exo', chapter: 20, verseStart: 1, verseEnd: 11,
    textPt: "Para Jamieson, foi o próprio Deus quem falou os Dez Mandamentos, com voz audível e inteligível a toda a multidão, em meio a fenômenos terríveis — não como a criaturas inocentes, mas a criaturas caídas, para imprimir o caráter e as sanções da lei revelada. “Eu sou o Senhor teu Deus” é o prefácio: a libertação do Egito diz respeito especialmente a Israel, mas a relação entre Criador e criaturas fundamenta a lei para toda a humanidade. Não ter outros deuses é não colocá-los ao lado de Deus ou em lugar dele. Quanto às imagens, o pecado não está em simplesmente fazer figuras — querubins foram feitos sob Moisés sem condenação —, mas em fazê-las para culto idólatra. “Lembra-te do sábado” implica que o dia já era conhecido como descanso sagrado. Os quatro primeiros mandamentos tratam dos deveres para com Deus e os seis seguintes, para com o próximo; interpretados por Cristo, alcançam o coração.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'mat', chapter: 9, verseStart: 9, verseEnd: 9,
    textPt: "Brown situa o chamado logo depois da cura do paralítico em Cafarnaum, quando Jesus seguia em direção à margem do mar da Galileia. Mateus, autor deste Evangelho, conta a própria vocação com modéstia e brevidade. Marcos e Lucas o chamam Levi, provavelmente seu nome de família, enquanto Mateus parece ser o nome pelo qual ficou conhecido como discípulo. Ele não esconde sua ocupação de publicano, colocando suas associações odiosas em contraste com a graça que o chamou e o fez apóstolo. Estava sentado na coletoria, talvez cobrando taxa de travessia de pessoas e mercadorias pelo lago. Ao ouvir “Segue-me”, Mateus deixou tudo, levantou-se e o seguiu.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'mar', chapter: 4, verseStart: 35, verseEnd: 41,
    textPt: "Brown observa que Marcos marca com precisão o tempo: foi no mesmo dia das parábolas, ao entardecer. Jesus manda atravessar para o lado oriental do lago. Os discípulos o levam no barco como ele estava, sem preparação, acompanhados por outros barquinhos. Levanta-se uma grande tempestade, típica das rajadas súbitas do mar da Galileia; as ondas batiam no barco, que já se enchia. Jesus dormia profundamente na popa, exausto após um dia de ensino. Os discípulos o acordam com medo: “Mestre, não te importa que pereçamos?” Jesus repreende o vento e ordena ao mar: “Paz, aquieta-te”, e vento e mar cessam juntos. Só depois de remover o perigo, ele repreende o medo incrédulo deles: tinham fé, pois recorreram a ele, mas pouca, pois temeram mesmo com Cristo no barco. Tomados de temor reverente, perguntam quem é aquele a quem vento e mar obedecem.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: '1sa', chapter: 17, verseStart: 40, verseEnd: 47,
    textPt: "Jamieson explica os instrumentos simples de Davi: o ribeiro é um uádi; o alforje guardava o alimento diário; a funda era uma corda dupla com uma tira, provavelmente de couro, para receber a pedra. Davi escolheu cinco pedras como reserva, caso a primeira falhasse; pastores orientais ainda carregavam funda e pedras contra animais que rondavam o rebanho. Quando os dois campeões se encontravam, era costume cada um fazer um discurso cheio de desprezo e desafio. A fala de Davi, porém, contrasta com esse tom: é cheia de confiança piedosa e atribui a Deus toda a glória do triunfo que ele antecipa. O contraste não está apenas nas armas, mas na confiança: Davi não se apresenta como herói autossuficiente, e sim como servo que espera a vitória do Senhor.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'mat', chapter: 5, verseStart: 3, verseEnd: 12,
    textPt: "Brown observa que “bem-aventurados” aponta para uma felicidade interior e elevada. São oito bem-aventuranças, mas sete traços de caráter; a oitava, a dos perseguidos por causa da justiça, descreve o tratamento que os possuidores dos sete traços recebem do mundo. A linguagem vem do Antigo Testamento, mostrando que o novo reino é o antigo em nova forma. As promessas nascem dos caracteres a que estão ligadas, com cumprimento presente parcial e futuro perfeito. Pobres de espírito reconhecem sua necessidade total diante de Deus; os que choram sentem essa pobreza e serão consolados; os mansos herdarão a terra; os que têm fome e sede de justiça serão saciados. As quatro primeiras mostram os santos conscientes da necessidade de salvação; as três seguintes, os que já a encontraram: misericordiosos, puros de coração e pacificadores. Por viverem assim, contra o espírito do mundo, serão perseguidos por causa de Cristo — e devem alegrar-se.",
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 31,
    textPt: "O comentário chama Romanos 8:28-39 de resumo triunfante de todo o argumento: “Sabemos que, aos que amam a Deus, todas as coisas cooperam para o bem, aos chamados segundo o seu propósito”. Quem ama a Deus, persuadido de que aquele que entregou o próprio Filho só pode querer seu bem, aprende a receber bem o que ele envia, mesmo quando é provação. Sabendo que foram chamados segundo um propósito eterno de amor, concluem que Deus fará todas as coisas cooperarem para sua conclusão. “Conhecer de antemão” não é mera previsão, mas a complacência graciosa de Deus por seu povo, da qual flui seu propósito firme de salvá-los. Ele os predestinou para serem conformados à imagem do Filho. A cadeia é completa: predestinados, chamados, justificados e glorificados. Diante disso: “Se Deus é por nós, quem será contra nós?”",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'sal', chapter: 23, verseStart: 1, verseEnd: 6,
    textPt: "Barnes aceita a autoria de Davi indicada no título, mas considera incerta a ocasião: as imagens correspondem à juventude do salmista como pastor, sem referências históricas precisas. A ideia central é a confiança de que Deus provê e nunca deixará o salmista em necessidade. Isso se desenvolve em duas imagens: Deus como pastor que conduz a pastos verdes e águas tranquilas, restaura a alma e guia por caminhos de justiça; e Deus como anfitrião que prepara mesa diante dos inimigos. Mesmo no vale da sombra da morte, o salmista não teme, pois a vara e o cajado o consolam. O cuidado passado fundamenta a certeza futura: bondade e misericórdia o seguirão, e ele habitará na casa do Senhor.",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 1, verseStart: 1, verseEnd: 18,
    textPt: "Para Barnes, “no princípio” remete a Gênesis 1:1 e afirma que o Verbo existia antes da criação; logo, não é criatura, mas eterno e divino. Chama-se Verbo (Logos) porque é o meio pelo qual Deus comunica sua vontade e se revela aos homens. Estava “com Deus”, em íntima comunhão, e “era Deus”, igual ao Pai. Nele estava a vida, que é a luz dos homens: como a luz natural mostra os objetos, Cristo ensina e guia num mundo de ignorância, culpa e miséria, que em grande parte o rejeita. Aos que o recebem, porém, dá o direito de se tornarem filhos de Deus, nascidos de Deus. O Verbo se fez carne, cheio de graça e verdade, e o Filho unigênito, que conhece intimamente o Pai, o revelou.",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'luc', chapter: 15, verseStart: 11, verseEnd: 32,
    textPt: "Barnes lê a parábola como defesa da conduta de Jesus ao receber pecadores: o filho mais novo representa os pecadores que retornam; o mais velho, os fariseus e escribas; o pai, Deus disposto a recebê-los. O jovem pede a herança por egoísmo e impaciência, desperdiça tudo longe de casa e, reduzido à fome e a cuidar de porcos, “cai em si” — a aflição o leva à reflexão. Ele volta envergonhado; o pai, ao vê-lo de longe, corre, abraça-o e o restaura com festa. O irmão mais velho, que nada perdeu, recusa-se a alegrar-se. A lição: é justo celebrar o pecador arrependido, que estava morto e reviveu, perdido e foi achado.",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'mat', chapter: 9, verseStart: 9, verseEnd: 9,
    textPt: "Barnes explica que Mateus estava sentado no lugar onde se cobravam impostos: era um publicano, cobrador de tributos. É o mesmo homem chamado Levi por Marcos e Lucas, como mostram as circunstâncias idênticas do chamado e do banquete que se seguiu; os judeus costumavam dar vários nomes à mesma pessoa, como Simão, também chamado Pedro e Cefas. Mateus é o autor deste evangelho. Barnes observa ainda um traço de humildade: Lucas registra que ele “deixou tudo” para seguir Jesus, detalhe que o próprio Mateus omite. O chamado “Segue-me” alcança, assim, um homem em sua ocupação desprezada e o transforma em discípulo e evangelista.",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'mar', chapter: 4, verseStart: 35, verseEnd: 41,
    textPt: "Barnes destaca detalhes de Marcos: os discípulos levaram Jesus “como estava”, no mesmo barco em que ensinava, sem preparativos e mal equipado para uma tempestade no lago — o que tornava o perigo mais iminente e o milagre mais impressionante. Outros barquinhos os acompanhavam. Ao comando “Paz, aquieta-te!”, Barnes vê autoridade majestosa: em meio à tempestade e à escuridão, só o Deus dos ventos e das ondas poderia, com uma palavra, impor silêncio universal aos elementos; logo, Jesus deve ser divino. Ele cita ainda as tempestades súbitas do lago, situado bem abaixo do nível do mar e cercado por planaltos e gargantas que canalizam os ventos frios das montanhas.",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'mat', chapter: 5, verseStart: 3, verseEnd: 12,
    textPt: "Para Barnes, “bem-aventurado” significa feliz. Pobres de espírito são os humildes, conscientes de que são pecadores sem justiça própria e dispostos a ser salvos só pela graça; deles é o reino dos céus. Os que choram — sobretudo pelo pecado — serão consolados pelo evangelho. Mansidão é paciência diante de ofensas, sem covardia nem vingança, confiando que Deus vindicará; os mansos herdarão a terra. Quem tem fome e sede de justiça será saciado. Os misericordiosos, que imitam Deus ao aliviar o sofrimento alheio, alcançarão misericórdia. Os limpos de coração, puros em motivos, verão a Deus como amigos. Os pacificadores serão chamados filhos de Deus. E os perseguidos por causa da justiça devem alegrar-se: grande é sua recompensa.",
  },
  {
    authorId: 'albert-barnes',
    bookId: 'rom', chapter: 8, verseStart: 28, verseEnd: 31,
    textPt: "Barnes vê nestes versículos uma fonte de consolo: todas as coisas — aflições, perseguições e calamidades — estão sob a direção de um Ser infinitamente sábio que propôs a salvação do cristão, e cooperam para o seu bem real, afastando-o do mundo e produzindo humildade, paciência e ternura. Isso vale para os que amam a Deus e são chamados segundo o seu propósito eterno, sem mérito do pecador. Os que Deus conheceu de antemão, predestinou para serem conformes à imagem de seu Filho, não para viverem no pecado, mas para serem santos e salvos. Há uma sequência certa: predestinados, chamados eficazmente pelo Espírito, justificados e glorificados. Daí a conclusão: se Deus é por nós, quem será contra nós?",
  },
];

export const CLASSIC_COMMENTARY_AUTHORS: ClassicCommentaryAuthor[] = [
  {
    id: 'matthew-henry',
    name: 'Matthew Henry',
    years: '1662–1714',
    work: 'Comentário condensado da Bíblia',
    coverage: 'Bíblia inteira (3.571 seções no condensado)',
    credit: CLASSIC_COMMENTARY_CREDIT,
  },
  {
    id: 'jamieson-fausset-brown',
    name: 'Jamieson, Fausset e Brown',
    years: 'séc. XIX (1871)',
    work: 'Comentário Crítico e Explicativo de toda a Bíblia',
    coverage: 'Bíblia inteira',
    credit:
      'Robert Jamieson, A. R. Fausset e David Brown (1871) · Comentário Crítico e Explicativo de toda a Bíblia · original em inglês em domínio público (edição eletrônica CCEL)',
  },
  {
    id: 'adam-clarke',
    name: 'Adam Clarke',
    years: '1762–1832',
    work: 'Comentário e Notas Críticas sobre a Bíblia',
    coverage: 'Bíblia inteira',
    credit:
      'Adam Clarke (1762–1832) · Comentário e Notas Críticas sobre a Bíblia (1810–1826) · original em inglês em domínio público (Internet Sacred Text Archive)',
  },
  {
    id: 'john-calvin',
    name: 'João Calvino',
    years: '1509–1564',
    work: 'Comentários bíblicos',
    coverage:
      'Pentateuco, Josué, Salmos e profetas (Ezequiel até o cap. 20); Novo Testamento inteiro, exceto 2 e 3 João e Apocalipse',
    credit:
      'João Calvino (1509–1564) · Comentários bíblicos · tradução inglesa antiga da Calvin Translation Society (1843–1855), em domínio público (CCEL)',
  },
  {
    id: 'john-gill',
    name: 'John Gill',
    years: '1697–1771',
    work: 'Exposição do Antigo e do Novo Testamento',
    coverage: 'Bíblia inteira',
    credit:
      'John Gill (1697–1771) · Exposição do Antigo e do Novo Testamento (NT 1746–1748; AT 1748–1763) · original em inglês em domínio público (Internet Sacred Text Archive)',
  },
  {
    id: 'albert-barnes',
    name: 'Albert Barnes',
    years: '1798–1870',
    work: 'Notas sobre a Bíblia',
    coverage: 'Novo Testamento inteiro; no Antigo, Jó, Salmos, Isaías e Daniel',
    credit:
      'Albert Barnes (1798–1870) · Notas sobre a Bíblia · original em inglês em domínio público',
  },
  {
    id: 'john-wesley',
    name: 'John Wesley',
    years: '1703–1791',
    work: 'Notas Explicativas sobre a Bíblia',
    coverage: 'Bíblia inteira (Novo Testamento 1755; Antigo Testamento 1765–1766)',
    credit:
      'John Wesley (1703–1791) · Notas Explicativas sobre o Novo Testamento (1755) · original em inglês em domínio público (CCEL)',
  },
  {
    id: 'charles-spurgeon',
    name: 'Charles H. Spurgeon',
    years: '1834–1892',
    work: 'O Tesouro de Davi',
    coverage: 'Salmos',
    credit:
      'Charles H. Spurgeon (1834–1892) · O Tesouro de Davi · original em inglês em domínio público',
  },
  {
    id: 'c-h-mackintosh',
    name: 'C. H. Mackintosh',
    years: '1820–1896',
    work: 'Notas sobre o Pentateuco',
    coverage:
      'Pentateuco inteiro, capítulo a capítulo (no Dalet por ora: Gênesis inteiro, 1–50; Êxodo a Deuteronômio lote a lote)',
    credit:
      'C. H. Mackintosh (1820–1896) · Notas sobre o Livro de Gênesis (1863) · original em inglês em domínio público (Project Gutenberg nº 37915)',
    seal: 'Gênesis 1–50 em tradução completa por IA · não revisado · perspectiva dos Irmãos (dispensacionalista)',
  },
];

const SECTIONS: ClassicCommentarySection[] = [
  ...HENRY_SECTIONS,
  ...OTHER_AUTHORS_SECTIONS,
  ...CLARKE_SECTIONS,
  ...PHASE4_SECTIONS,
  ...PHASE4B_SECTIONS,
  ...CALVIN_SECTIONS,
  ...PHASE4C_SECTIONS,
  ...GILL_SECTIONS,
  ...PHASE4D_SECTIONS,
  ...PHASE4E_SECTIONS,
  ...PHASE4F_SECTIONS,
  ...PHASE4G_SECTIONS,
  ...MACKINTOSH_SECTIONS,
];

/**
 * Comentários clássicos (um por autor) da seção que cobre o versículo,
 * na ordem de CLASSIC_COMMENTARY_AUTHORS — Matthew Henry primeiro.
 * Lista vazia = ainda em preparação (estado honesto).
 */
export function classicCommentariesFor(
  bookId: string,
  chapter: number,
  verse: number,
): { author: ClassicCommentaryAuthor; section: ClassicCommentarySection }[] {
  return CLASSIC_COMMENTARY_AUTHORS.flatMap((author) => {
    const section = SECTIONS.find(
      (s) =>
        s.authorId === author.id &&
        s.bookId === bookId &&
        s.chapter === chapter &&
        verse >= s.verseStart &&
        verse <= s.verseEnd,
    );
    return section ? [{ author, section }] : [];
  });
}

/**
 * Comentário clássico da seção que cobre o versículo, se já houver
 * cobertura para ela; null = ainda em preparação (estado honesto).
 */
export function classicCommentaryFor(
  bookId: string,
  chapter: number,
  verse: number,
): ClassicCommentarySection | null {
  return classicCommentariesFor(bookId, chapter, verse)[0]?.section ?? null;
}

/** Total de seções com comentário na cobertura atual (todos os autores). */
export const CLASSIC_COMMENTARY_SECTION_COUNT = SECTIONS.length;

/** Todas as seções, para o índice da busca universal (só leitura). */
export const CLASSIC_COMMENTARY_SECTIONS: ClassicCommentarySection[] = SECTIONS;

/**
 * Todas as seções de comentário clássico já cobertas num capítulo,
 * agrupadas por autor na ordem do acordeão. Lista vazia = capítulo
 * ainda sem cobertura (estado honesto).
 */
export function classicCommentariesForChapter(
  bookId: string,
  chapter: number,
): { author: ClassicCommentaryAuthor; sections: ClassicCommentarySection[] }[] {
  return CLASSIC_COMMENTARY_AUTHORS.flatMap((author) => {
    const sections = SECTIONS.filter(
      (s) =>
        s.authorId === author.id &&
        s.bookId === bookId &&
        s.chapter === chapter,
    ).sort((a, b) => a.verseStart - b.verseStart);
    return sections.length > 0 ? [{ author, sections }] : [];
  });
}
