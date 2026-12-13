/**
 * Fase 4 do comentário clássico, lote 3 — João 2 inteiro (1–25).
 *
 * Seis comentaristas, cobertura contínua de 1 a 25, sem buracos
 * nem sobreposição dentro do mesmo autor. Recortes: Henry
 * condensado tem seções próprias (1–11 / 12–22 / 23–25). Clarke,
 * pelo sumário do capítulo, agrupado em 1–5 / 6–11 / 12–17 /
 * 18–22 / 23–25. Calvino comenta por blocos de versículos, aqui
 * em 1–5 / 6–11 / 12–17 / 18–22 / 23–25. JFB (em João, David Brown) tem
 * dois títulos próprios — "primeiro milagre... breve visita a
 * Cafarnaum" (1–12) e "primeira Páscoa... primeira purificação
 * do templo" (13–25) —, o primeiro subdividido em 1–5 / 6–12 e o segundo em 13–22 / 23–25.
 * Barnes e Wesley comentam versículo a versículo, sem seções
 * próprias; neles usam-se os marcos narrativos 1–5 / 6–11 / 12–17 /
 * 18–22 / 23–25. Ressalvas honestas: Wesley não tem nota nos
 * versículos 7, 8, 12, 13, 16 e 21 (as seções dele em 12–17 e
 * 23–25 ficam mais curtas por isso); Clarke não tem nota própria
 * em 12, 15, 16 e 25 (o v. 13 explica a breve estadia em
 * Cafarnaum e o v. 24 cobre o conhecimento dos corações).
 *
 * Fontes (originais em inglês em domínio público, páginas do
 * capítulo abertas e conferidas em 13 dez 2026):
 * - Matthew Henry (1662–1714), comentário CONDENSADO —
 *   BibleStudyTools, transcrição do condensado:
 *   https://www.biblestudytools.com/commentaries/matthew-henry-concise/john/2.html
 *   A tradução da CPAD é protegida e não foi copiada nem consultada.
 * - Adam Clarke (1762–1832), "Commentary on the Bible" (edição
 *   de 1831) — Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/clarke/joh002.htm
 * - João Calvino (1509–1564), comentário de João SÓ na tradução
 *   inglesa antiga da Calvin Translation Society (Edimburgo,
 *   1843–1855; João, trad. William Pringle, 1847) — CCEL,
 *   subpágina de João 2:23–25 conferida diretamente:
 *   https://ccel.org/ccel/calvin/calcom34.viii.iv.html
 *   Os versículos 1–22 foram conferidos na transcrição da mesma
 *   edição antiga no BibleHub (texto idêntico ao da CCEL no
 *   trecho comum, 23–25):
 *   http://biblehub.com/commentaries/calvin/john/2.htm
 *   Edições e traduções modernas não foram copiadas nem consultadas.
 * - Jamieson, Fausset e Brown (1871), "Commentary Critical and
 *   Explanatory on the Whole Bible" (em João, o autor da seção é
 *   David Brown) — Internet Sacred Text Archive (edição
 *   eletrônica do CCEL declarada domínio público):
 *   https://archive.sacred-texts.com/bib/cmt/jfb/joh002.htm
 * - Albert Barnes (1798–1870), "Notes on the Bible" (1834) —
 *   Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/barnes/joh002.htm
 * - John Wesley (1703–1791), "Notas Explicativas" sobre o NT
 *   (1755) — CCEL:
 *   https://www.ccel.org/ccel/wesley/notes.i.v.iii.html
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do original
 * livre — nunca de tradução protegida (CPAD, SBB ou edições
 * modernas não foram copiadas nem consultadas). Selo honesto:
 * "resumo/tradução nossa · não revisado".
 *
 * Integrado ao app em classicCommentary.ts (lote 3 da Fase 4).
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4C_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Matthew Henry — comentário condensado (seções próprias)
  // ============================================================
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 11,
    textPt:
      'É desejável, num casamento, que Cristo o reconheça e abençoe; quem o quer consigo convide-o em oração. Exponhamos humildemente o caso a Cristo e entreguemo-nos a ele. Na resposta à mãe não houve desrespeito — a mesma palavra, com afeição, da cruz —, mas é testemunho contra a idolatria posterior, que lhe deu honras indevidas. Demoras da misericórdia não são recusas da oração; quem espera os favores de Cristo observe as suas ordens: o caminho do dever é o caminho da misericórdia. Moisés começou com água em sangue; Cristo, com água em vinho — diferença entre lei e evangelho. Ele melhora os confortos da criatura, e as suas obras são para uso: se transformou a tua água em vinho, dando-te graça, tira agora e usa. Era o melhor vinho. Autoriza o uso correto, sem anular a cautela contra embriaguez; todo encontro social deve admitir o Redentor como convidado.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 2, verseStart: 12, verseEnd: 22,
    textPt:
      'A primeira obra pública de Cristo foi expulsar do templo os comerciantes que sacerdotes e governantes cobiçosos encorajavam a fazer dos pátios um mercado. Hoje fazem da casa de Deus casa de comércio os que, nos exercícios religiosos, têm a mente cheia de negócios mundanos, ou desempenham ofícios divinos por amor ao lucro. Purificado o templo, Cristo deu o sinal que provava a sua autoridade. Prediz a morte pela malícia dos judeus: “Destruí este templo” — permitirei que o destruais. E prediz a ressurreição pelo próprio poder: “em três dias o levantarei”; Cristo retomou a própria vida. Os homens se enganam ao entender ao pé da letra o que a Escritura fala por figura. Quando Jesus ressuscitou, os discípulos se lembraram do que ele dissera: ajuda muito a entender a palavra divina observar o cumprimento das Escrituras.',
  },
  {
    authorId: 'matthew-henry',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'Nosso Senhor conhecia todos os homens — natureza, disposições, afeições e desígnios — como nós não conhecemos ninguém, nem a nós mesmos. Conhece os inimigos astutos e os seus projetos secretos; os falsos amigos e os seus verdadeiros caracteres. Sabe quem são verdadeiramente dele, conhece a sua retidão e as suas fraquezas. Nós sabemos o que é feito pelos homens; Cristo sabe o que há neles, ele prova o coração. Guardemo-nos de uma fé morta ou de uma profissão formal: professos carnais e vazios não são dignos de confiança e, por mais que enganem a outros ou a si mesmos, não podem enganar o Deus que sonda os corações.',
  },

  // ============================================================
  // Adam Clarke — sumário do capítulo agrupado
  // ============================================================
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 5,
    textPt:
      'Clarke nota circunstâncias notáveis: provavelmente o primeiro casamento cristão do mundo; o Autor da religião cristã, com os discípulos — então talvez só quatro ou cinco —, foi convidado; o primeiro milagre de Jesus foi feito nele e em honra dele; a mãe de Cristo estava presente. O casamento era segundo Deus, ou tais pessoas santas não o teriam frequentado. Honroso em si, nem sempre é usado honrosamente: onde Jesus não é convidado a abençoar a união, nada de bom se pode esperar. “Mulher” não é desrespeito: o mesmo termo grego aparece com a siro-fenícia, a samaritana, a mãe na cruz e Maria Madalena, com ternura.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 2, verseStart: 6, verseEnd: 11,
    textPt:
      '“Minha hora ainda não chegou”: o que faço, faço quando necessário; é loucura achar que Deus faz tudo cedo ou tarde demais. No número seis das talhas, nenhum mistério: era proporcionado aos convidados. Não há prova de que transformou toda a água: ela se fazia vinho ao ser tirada, só o necessário, sem ministrar ao vício. “Quando já beberam bem” não diz que aqueles convidados estivessem embriagados; o verbo significa também beber o suficiente. O milagre manifestou a suprema divindade dele e confirmou os discípulos.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 2, verseStart: 12, verseEnd: 17,
    textPt:
      'Ficou poucos dias em Cafarnaum porque a Páscoa estava perto. Clarke conta quatro Páscoas — esta, a de Lucas 6:1, a de João 6:4 e a da crucificação —, concluindo ministério de cerca de três anos e meio, conforme Daniel 9:27: batizado no começo do trigésimo ano, crucificado no meio do trigésimo terceiro. Sobre a purificação, registra a disputa: Mann, Priestley e Pearce sustentam uma só, na última Páscoa; Calvino, Mede, Lardner, Hurd e Newcome, duas. Clarke segue Newcome: João afirma uma purificação antiga, pela série da história, e os outros três uma posterior; só João menciona o açoite de juncos e a expulsão de ovelhas e bois. Na primeira, entrando no ministério, Jesus evitou ofender os governantes; na última, prestes a dar a vida, fala sem reserva. Vindicar a casa de Deus da profanação foi o primeiro e o último cuidado do Senhor. O zelo da casa é zelo de promover a glória de Deus e manter puro o culto.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 2, verseStart: 18, verseEnd: 22,
    textPt:
      '“Que sinal nos mostras?” Moisés deu sinais de comissão divina; que milagre fazes tu para mostrar autoridade semelhante? “Destruí este templo” — este mesmo templo, talvez apontando ao mesmo tempo para o próprio corpo. Os quarenta e seis anos: Herodes começou a reconstruir no décimo oitavo ano do reinado, dezesseis anos antes do nascimento do Senhor; os fatos ocorreram no trigésimo ano dele, exatamente quarenta e seis, embora reparos continuassem e o conjunto só se concluísse no reinado de Nero. O corpo dele era o templo da sua divindade, onde a Deidade habitava como no templo antigo. Depois da ressurreição, creram na Escritura — provavelmente o Salmo 16:10 e o Salmo 2:7 —, entendendo-a num sentido nunca antes entendido. É propriedade de muitas profecias só serem entendidas pelo cumprimento; estas, cumpridas, não podem ser mal entendidas nem aplicadas a outro evento.',
  },
  {
    authorId: 'adam-clarke',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'Muitos creram nele como o Messias prometido, mas não para a salvação das almas: os corações não estavam mudados, pois o Senhor não podia confiar-se a eles. Clarke inclina-se a ler no v. 24 “conhecia todas as coisas”, com cerca de trinta manuscritos: conhecia todas as coisas porque fez todas as coisas (João 1:3) e era o Deus sapientíssimo (João 1:1); e conhecia todos os homens porque só ele sonda o coração. Sabe quem é sincero e quem é hipócrita, em quem pode confiar e a quem não pode confiar nem a si mesmo nem os dons. “Leitor, ele também te conhece”: cuidados, temores, tentações, desejos, progressos ou declínios. Se hipócrita, olha-te com abominação; se de espírito manso e quebrantado, com piedade e deleite. Toma coragem: Senhor, tu sabes que te amo e lamento amá-lo tão pouco.',
  },

  // ============================================================
  // João Calvino — tradução antiga da Calvin Translation Society
  // ============================================================
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 5,
    textPt:
      'A falta de vinho foi regulada pela providência de Deus, para haver lugar para o milagre; o convite aos discípulos mostra o modo de viver simples e frugal dele. As palavras da mãe são compaixão sincera, não ambição, contra Crisóstomo; ainda assim ela errou ao ultrapassar os limites próprios, pois poderia obscurecer a glória de Cristo. A resposta foi mais pelos outros que por ela, para ninguém pensar que o milagre obedeceu à ordem dela: advertência perpétua a não elevar supersticiosamente a honra da mãe, transferindo-lhe o que pertence só a Deus.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 2, verseStart: 6, verseEnd: 11,
    textPt:
      '“Minha hora ainda não chegou”: quando o Senhor demora o auxílio, não dorme; regula as obras para o tempo próprio, sem destino fatal. A mãe renuncia à autoridade e a atribui toda a Cristo; ele não nos envia à mãe, convida-nos a si. As seis talhas grandes provam a verdade do milagre e nasceram de superstição, lavagens além da simplicidade ordenada. Vinho abundante e do melhor, dado por um mestre de sobriedade, prova a nossa sobriedade na abundância. Primeiro milagre de que Cristo foi o Autor e alta honra ao casamento. Os discípulos, de fé ainda fraca, creram mais firmemente: a fé tem infância e todos devem progredir.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 2, verseStart: 12, verseEnd: 17,
    textPt:
      'Duas purificações do templo: uma ao começar a comissão, outra ao deixar o mundo. Vender animais e trocar dinheiro tinha desculpa plausível — comodidade para os ofertantes —, e ainda assim Cristo se desagradou: os sacerdotes abusavam do comércio para ganho e avareza, escárnio de Deus; e afastar-se, ainda que levemente, do mandamento de Deus merece correção, qualquer que seja a desculpa. Por que não começar pela doutrina? Foi prefácio da reforma que o Pai o enviou a realizar. Subiu à Páscoa sujeito à lei por nós e para aproveitar a multidão. Na segunda purificação dirá “covil de ladrões”; agora só adverte a não profanar a casa do Pai. O dito do templo antigo aplica-se à Igreja, santuário celestial que não deve ser contaminado. Os discípulos só depois lembraram o Salmo 69:9. Todos tenhamos o zelo dele, mas nem todos podem tomar um chicote: ninguém transgrida a sua vocação.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 2, verseStart: 18, verseEnd: 22,
    textPt:
      'Ninguém pôr as mãos em Cristo, um só e desarmado contra grande multidão, já era milagre bastante: foram atordoados pela mão de Deus. A pergunta tinha algum fundamento — mudança pública no templo exige vocação indubitável —, mas erraram ao recusar a vocação dele sem milagre: profetas nem sempre faziam milagres, e exigir sinal é impor lei a Deus. “Destruí este templo” é expressão alegórica e intencionalmente obscura, porque os julgava indignos de resposta direta; recusa o sinal pedido, mas promete confirmação de valor nada comum: a ressurreição. O corpo dele é propriamente templo, pois a majestade eterna habitava na carne assumida como em santuário, sem dividir a Pessoa, contra Nestório; nele a plenitude da Deidade habita corporalmente. “Eu o levantarei” reivindica a glória da ressurreição e afirma a divindade. Depois, a doutrina aparentemente inútil frutificou: comparando a Escritura com a palavra de Cristo, os discípulos progrediram.',
  },
  {
    authorId: 'john-calvin',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'Muitos milagres só produziram fé fria, sombra de fé — prova de que não mereciam o sinal exigido. Creram no nome dele, isto é, na autoridade, professando seguir a doutrina; essa aparência poderia tornar-se fé verdadeira. Hipócritas assentem ao evangelho sem obediência; quando a doutrina fere a carne, ofendem-se ou se retiram. Dependendo só de milagres, sem raiz no evangelho, não podia ser firme: admirar o poder de Deus sem se sujeitar a ele não é crer. Há fé só do entendimento, que logo desaparece — a fé morta de Tiago —; a verdadeira depende do Espírito de regeneração. Não confiar neles é não os contar discípulos genuínos. Nada mais perigoso que a hipocrisia: Deus pesa os corações; ninguém é discípulo senão quem ele aprova. E o exemplo não autoriza suspeitarmos de outros: ele conhecia as raízes, nós só os frutos.',
  },

  // ============================================================
  // Jamieson, Fausset e Brown — em João, David Brown
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 5,
    textPt:
      'Brown intitula: “primeiro milagre, água feita vinho — breve visita a Cafarnaum” (1–12). Terceiro dia: dois dias para chegar à Galileia, e este era o terceiro. A mãe estava lá, provavelmente casamento de parente; João nunca a nomeia, observa Bengel. “Não têm vinho”: esperando manifestação da glória dele. “Mulher” não é desrespeito na linguagem daquele tempo. “Que tenho eu contigo?” é: nos negócios de meu Pai, tenho a ver só com ele — repreensão suave por interferência oficiosa. “Minha hora” insinua que faria algo, no seu próprio tempo; ela assim o entendeu. Talhas enormes, de vinte ou mais galões, para as lavagens das festas.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 2, verseStart: 6, verseEnd: 12,
    textPt:
      '“Enchei... tirai... levai”, sem tocar em nada ele mesmo, para evitar aparência de conluio. “Já beberam bem” é “beberam abundantemente”, prática geral. O mordomo, ignorando a fonte, testemunha vinho de verdade, melhor que qualquer um da festa. “Manifestou a sua glória”: nada parecido se diz de profeta ou apóstolo, nem de mera criatura sem blasfêmia. Num casamento, a primeira aparição pública e o primeiro milagre: a sanção mais nobre à instituição dada por Deus. O milagre não fez o mau bom, mas o bom melhor: Cristo transforma a água da terra no vinho do céu, longe do ascetismo. A autoridade romanista da Virgem contraria esta e outras Escrituras.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 2, verseStart: 13, verseEnd: 22,
    textPt:
      '“Primeira Páscoa — primeira purificação do templo” (13–25). No templo é o pátio. Cordéis eram juncos de cama dos animais, torcidos; citando Grócio: não pelo chicote frágil, mas pela majestade divina se fez a expulsão, o chicote só sinal do açoite da ira de Deus. “Casa de meu Pai” lembra Lucas 2:49; jovem, era “filho na sua própria casa”; agora, “filho sobre a sua própria casa” (Hebreus 3:6), Representante e Herdeiro dos direitos do Pai. Nada de errado no comércio; trazê-lo ao lugar santíssimo era profanação que o olho de Jesus não suportou. O zelo que o devora é traço do Messias sofredor predito (Salmo 69:9). Templo do corpo, onde estava encerrada a glória do Verbo: pela ressurreição ergueu-se o verdadeiro templo, do qual o de pedra era sombra e os crentes são “pedras vivas”. O sinal da autoridade é anunciar, no começo do ministério, a morte pelas mãos deles e a ressurreição pelo próprio poder.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'As coisas anteriores ocorreram provavelmente antes de a festa começar. Muitos creram superficialmente, impressionados apenas pelos milagres que ele fazia; deles não temos registro. “Não se confiava” é não se entregar familiarmente a eles, como aos discípulos genuínos. “Conhecia o que havia no homem”: é impossível a linguagem afirmar mais claramente de Cristo o que em Jeremias 17:9-10, e em outros lugares, é negado a todas as meras criaturas.',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 5,
    textPt:
      'Barnes lê a resposta à mãe como exortação branda, não repreensão áspera: “Minha mãe, não fiques ansiosa; o tempo próprio da minha intervenção ainda não chegou; quando chegar, fornecerei o suprimento”. Ela não entendeu repulsa, mas disposição para o tempo próprio. Ele esperou o vinho esgotar-se, para o milagre ficar livre de suspeita. Servos encheram as talhas, para ninguém dizer que os discípulos puseram vinho; até a borda, sem caber mistura; vasos nunca usados para vinho, só água de ablução. “Tirai agora”: milagre imediato, sem alarde — quis, e foi feito. O mordomo ignorar a origem mostra juízo não enviesado e testemunha vinho de verdade, superior ao providenciado; nenhum conluio.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 2, verseStart: 6, verseEnd: 11,
    textPt:
      '“Já beberam bem” não prova embriaguez daqueles convidados nem aprovação da intemperança: é dito do mordomo sobre o costume geral. “Vinho bom” não é mais forte: Plínio, Plutarco e Horácio chamam bom o vinho inofensivo e não adulterado; o da Palestina era suco puro da uva, sem álcool acrescentado. Sem evidência de conversão além da parte tirada para os convidados. Manifestou a glória de Messias e confirmou a fé dos discípulos. Lições: casamento honroso, com bênção de Jesus buscada; conduta em festa que a presença dele não interrompesse; ele se deleitava em fazer o bem.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 2, verseStart: 12, verseEnd: 17,
    textPt:
      'Poucos dias em Cafarnaum, porque a Páscoa estava perto; em obediência à lei, subiu a observá-la. Primeira Páscoa do ministério; com outras três e o batismo cerca de seis meses antes, ministério de cerca de três anos e meio, conforme Daniel 9:27. Transação semelhante à de Mateus 21:12: esta no começo, aquela no fim; em cada ocasião, apreço pelo culto puro do Pai e reforma dos abusos. Por que cederam tão prontamente a um desconhecido? Consciências repreendidas da impiedade; respeito nacional por um profeta, e a aparência destemida e autoritativa dele; reputação de possível Messias; e maravilhoso domínio sobre as pessoas, que ninguém resistia. O açoite era emblema de autoridade e para o gado, sem evidência de violência contra homens. Zelo da casa é solicitude intensa por culto puro, sentimento comandante da vida dele, no qual começou e terminou o ministério: exemplo a ministros, pois nenhuma combinação ímpia resiste à pregação fiel e zelosa.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 2, verseStart: 18, verseEnd: 22,
    textPt:
      'Assumira caráter de profeta e reformava o templo; natural perguntar a autoridade, e, acostumados a milagres de Moisés e Elias, exigiram evidência. Provavelmente apontou para o próprio corpo. “Destruí”, imperativo com força de futuro: vocês profanaram o templo e desprezaram a minha autoridade; a maldade não parará — opor-se-ão até tirarem a minha vida. Predição distinta da morte e da causa. Corpo chamado templo porque nele habitava corporalmente a plenitude da Deidade. O sinal pleno seria a ressurreição, evidência a que ele se refere em outras ocasiões; tão cedo previu morte e ressurreição, mostrando que veio do céu e a extensão do amor, disposto a salvar sabendo o custo. “Eu o levantarei” prova poder divino: mero homem não diria isso. Os judeus perverteram o sentido, como no julgamento e na cruz. Os discípulos guardaram o dito sem entender, e o evento o esclareceu: guardemos as verdades da Bíblia mesmo sem entendê-las perfeitamente.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'Milagres da festa não registrados particularmente; com multidão de toda a Judeia, Jesus aproveitou para fazer milagres e pregar, oportunidade favorável abraçada por ele — também nós busquemos oportunidades de fazer o bem, excitados, não detidos, pela multidão. “Não se confiava” usa a palavra de “creram” no v. 23: pôr confiança. Não se deixou nas mãos deles; agiu cautelosa e prudentemente, pois o tempo de morrer não chegara. Conhecia a inconstância da multidão, facilmente voltada contra ele pelos líderes, e o risco de sedição. “Conhecia o que havia no homem” porque fizera todas as coisas (João 1:3) e era Deus (João 1:1): evidência maior de onisciência e divindade, pois sondar o coração é prerrogativa só de Deus (Jeremias 17:10). Conhece as falsas profissões dos hipócritas — ninguém o engana — e as necessidades dos amigos verdadeiros: ouve gemidos, vê lágrimas e socorrerá no dia da necessidade.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas (notas esparsas, por versículo)
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 2, verseStart: 1, verseEnd: 5,
    textPt:
      'Cristo não tira a sociedade humana, mas a santifica. Água poderia matar a sede; contudo, nosso Senhor permite vinho, especialmente numa solenidade festiva. Tal foi a facilidade dele em atrair os discípulos no começo, que depois passariam por caminhos mais ásperos. “Não têm vinho”: ela poderia querer dizer “supre-os por milagre”, ou “vai-te embora, para que outros também vão, antes que a falta apareça”. “Mulher”: assim fala também em João 19:26, provavelmente a apelação constante com ela. Ele considerava o Pai acima de tudo, não conhecendo nem a mãe segundo a carne. “Que tenho eu contigo?” é repreensão branda da preocupação desordenada e da interposição inoportuna.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 2, verseStart: 6, verseEnd: 11,
    textPt:
      '“Minha hora ainda não chegou”: o tempo deste milagre, ou de eu me retirar. Se a mãe foi repreendida por tentar dirigi-lo nos dias da carne, quão absurdo dirigi-la como se comandasse no trono da glória! E quão indecente dirigirmos a sabedoria suprema dele quanto a tempo e modo de aparecer por nós! A mãe, colhendo que ele faria algo extraordinário, fala aos servos. Talhas para purificação, lavagens frequentes, sobretudo antes de comer. O mordomo era amigo encarregado pelo noivo de ordenar o banquete. João relata as palavras dele sem aprová-las; “quando já beberam bem” é só “perto do fim do banquete”. Os discípulos creram mais firmemente.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 2, verseStart: 12, verseEnd: 17,
    textPt:
      'Wesley não tem nota nos versículos 12, 13 e 16. Bois, ovelhas e pombas eram usados para sacrifício; os cambistas trocavam dinheiro estrangeiro pelo corrente em Jerusalém, para conveniência dos que vinham de países distantes. Tendo feito um açoite de juncos — espalhados pelo chão —, expulsou todos do templo, isto é, do pátio dele, tanto as ovelhas como os bois; embora não pareça que tenha batido nem mesmo neles, e muito menos em algum dos homens. Mas um terror de Deus, é evidente, caiu sobre eles. O v. 17 remete ao Salmo 69:9.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 2, verseStart: 18, verseEnd: 22,
    textPt:
      '“Então responderam os judeus” — ou alguns dos que ele acabara de expulsar, ou amigos deles. “Que sinal nos mostras?” Assim exigem um milagre para confirmar um milagre! “Este templo”: sem dúvida apontando, enquanto falava, para o próprio corpo, o templo e habitação da Deidade. Quarenta e seis anos: exatamente tantos anos antes desta conversa Herodes, o Grande, começara a sua magnífica reparação do templo, uma parte depois da outra, que continuou por toda a vida, ainda prosseguia então e continuou por mais trinta e seis anos, até seis ou sete anos antes da destruição do Estado, da cidade e do templo pelos romanos. Wesley não tem nota no v. 21. Creram na Escritura e na palavra que Jesus dissera acerca da sua ressurreição.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 2, verseStart: 23, verseEnd: 25,
    textPt:
      'Muitos creram que ele era um mestre enviado por Deus. “Ele não se confiava a eles”: aprendamos daqui a não nos pôr precipitadamente no poder de outros. Estudemos um meio-termo sábio e feliz entre a desconfiança universal e aquela facilidade que nos faria propriedade de todo pretendente a bondade e respeito. Ele, a quem todas as coisas estão nuas, conhecia o que havia no homem: a saber, um coração desesperadamente enganoso.',
  },
];
