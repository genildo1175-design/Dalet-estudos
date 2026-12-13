/**
 * Fase 4 do comentário clássico, lote 4 — João 4 inteiro (1–54)
 * e João 5 inteiro (1–47), nos autores Jamieson-Fausset-Brown,
 * Albert Barnes e John Wesley.
 *
 * Cobertura contínua, sem buracos nem sobreposição dentro do
 * mesmo autor/capítulo. Recortes: João 4 em 1–6 / 7–14 /
 * 15–26 / 27–42 / 43–54; João 5 em 1–9 / 10–16 / 17–30 /
 * 31–40 / 41–47. JFB (em João, David Brown) tem títulos
 * próprios — João 4: “Cristo e a mulher de Samaria — os
 * samaritanos de Sicar” (1–42) e “segundo milagre galileu —
 * cura do filho do cortesão” (43–54); João 5 inteiro sob um
 * só título, “o paralítico curado — discurso ocasionado pela
 * perseguição que daí surgiu” (1–47) —, aqui subdivididos
 * pelos marcos narrativos acima. Barnes e Wesley comentam
 * versículo a versículo, sem seções próprias.
 *
 * Ressalvas honestas: nem todo versículo tem nota de cada
 * autor. Em João 4, Wesley não tem nota, entre outros, nos
 * vv. 2, 11, 13, 30, 32, 33, 39–41, 45, 46, 49–51, 53 e 54
 * (as seções 1–6 e 43–54 dele ficam mais curtas por isso);
 * JFB não tem nota própria em 8, 11, 14, 17, 18, 20, 24, 33,
 * 37, 41, 42, 47 e 51–54 (o v. 50 cobre a confirmação da
 * cura); Barnes não tem nota em 40–42, 51 e 54. Em João 5,
 * Wesley não tem nota em 3, 5, 6, 8–13, 16, 36 e 47 (a
 * seção 10–16 dele é mais curta); JFB não tem nota própria
 * em 11, 12 e 40; Barnes não tem nota em 6, 15, 42 e 46
 * (o v. 45 cobre Moisés escrever de Cristo). Sobre a festa
 * de João 5:1, os autores divergem — JFB e Barnes
 * inclinam-se à Páscoa, com ressalvas; Wesley diz
 * Pentecostes — e cada seção registra a posição do seu
 * autor. Generalizações polêmicas datadas foram
 * omitidas/neutralizadas quando dispensáveis, mantidas as
 * posições características de cada autor.
 *
 * Fontes (originais em inglês em domínio público, páginas dos
 * capítulos abertas e conferidas em 13 dez 2026):
 * - Jamieson, Fausset e Brown (1871), “Commentary Critical and
 *   Explanatory on the Whole Bible” (em João, o autor da seção
 *   é David Brown) — Internet Sacred Text Archive (edição
 *   eletrônica do CCEL declarada domínio público):
 *   https://archive.sacred-texts.com/bib/cmt/jfb/joh004.htm
 *   https://archive.sacred-texts.com/bib/cmt/jfb/joh005.htm
 * - Albert Barnes (1798–1870), “Notes on the Bible” (1834) —
 *   Internet Sacred Text Archive:
 *   https://archive.sacred-texts.com/bib/cmt/barnes/joh004.htm
 *   https://archive.sacred-texts.com/bib/cmt/barnes/joh005.htm
 * - John Wesley (1703–1791), “Notas Explicativas” sobre o NT
 *   (1755) — CCEL:
 *   https://www.ccel.org/ccel/wesley/notes.i.v.v.html
 *   https://www.ccel.org/ccel/wesley/notes.i.v.vi.html
 *
 * Cada texto é um resumo/tradução NOSSA, feita a partir do
 * original livre — nunca de tradução protegida (CPAD, SBB ou
 * edições modernas não foram copiadas nem consultadas). Selo
 * honesto: “resumo/tradução nossa · não revisado”.
 *
 * Para integração ao app em classicCommentary.ts (lote 4 da
 * Fase 4) pelo agente pai.
 */

import type { ClassicCommentarySection } from './classicCommentary';

export const PHASE4E_SECTIONS: ClassicCommentarySection[] = [
  // ============================================================
  // Jamieson, Fausset e Brown — em João, David Brown (João 4)
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 6,
    textPt:
      'Brown intitula 1–42: “Cristo e a mulher de Samaria — os samaritanos de Sicar”. “O Senhor soube” não por relato, mas no sentido de João 2:25; por isso é chamado aqui “o Senhor”. Jesus não batizava com a própria mão: João, servo, batizava assim; Cristo, o Mestre que batiza com o Espírito Santo, administrava o símbolo exterior só pelos discípulos. Deixou a Judeia para evitar perseguição que, tão cedo, estragaria a obra; ao partir, João já fora preso. “Era necessário passar por Samaria”: razão geográfica, pois ficava no caminho, mas certamente não sem desígnio mais alto. Sicar é a Siquém do Antigo Testamento, depois Neápolis, hoje Nablus. Cansado, sentou-se “assim”, como um homem fatigado: talvez a cena mais humana da história terrena do Senhor, misturando majestade, graça, piedade e paciência divinas. Sexta hora é meio-dia; até os rebanhos descansavam, mas ele negou-se o repouso, provavelmente para alcançar o poço quando a mulher estaria lá.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 4, verseStart: 7, verseEnd: 14,
    textPt:
      '“Dá-me de beber”: o sol do meio-dia lhe secara os lábios. A mulher estranha o pedido de um judeu a uma samaritana; “Se conhecesses o dom de Deus”: em mim vês só um suplicante; se soubesses quem é o Suplicante e o Dom que Deus está dando, trocarias de lugar com ele e pedirias água viva — e não em vão. “És maior que Jacó?” já percebe neste Estranho pretensão a grandeza misteriosa. O contraste é fundamental: a água natural, e toda satisfação terrena, vem de fora, alcança só a superfície e logo se gasta; a água que Cristo dá — a vida espiritual — brota das profundezas, fazendo da alma não cisterna, mas fonte a jorrar dentro de nós, sempre fresca. O segredo é a habitação do Espírito Santo: quem nunca tem sede tem o suprimento em casa, fluindo para a vida eterna.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 4, verseStart: 15, verseEnd: 26,
    textPt:
      '“Dá-me dessa água” não é obtusidade: é desejo admirado por algo que ela mal sabia o que era. “Chama o teu marido”: ele desperta a consciência adormecida, expondo a vida culposa dela e preparando-a para receber, no verdadeiro caráter, quem tinha diante dos olhos a vida dela nos menores detalhes. O Príncipe dos pregadores deixa-a conduzir, responde, derrama luz sobre a espiritualidade da adoração verdadeira e assim a traz ao ponto de lhe revelar quem era. Três informações pesadas: a questão logo perderá importância, pois vem mudança total de dispensação; os samaritanos erram quanto ao lugar e aos fundamentos da adoração, e a verdade está com os judeus; Deus é Espírito e exige adoração espiritual. “A salvação vem dos judeus”: não ao alcance de quem vagamente a deseja, mas revelada e depositada com um povo particular. “Eu sou” — quase nunca disse isso tão plainamente ao seu povo; com ela era seguro.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Os discípulos se admiraram de ele falar com a mulher — nunca de ele falar com eles mesmos; aos olhos dele, estava tão nobremente empregado. Ela deixou o cântaro: a água viva já brotava nela, e o coração transbordando a fez esquecer tudo, menos Um. “Não é este o Cristo?” é forma modesta, que só meio insinua; e ela cita não o que ele disse de si, só a revelação da vida dela. “Minha comida”: cumprir e terminar a obra prescrita — disso tivera o bastante: condescendência, piedade, paciência e sabedoria despendidas numa só alma humilde; ganhara-a e, por ela, ganharia mais. O salário de quem ceifa é a alegria de colher fruto para a vida eterna; semeadura e colheita se alegram juntas, sem sucesso que dispense predecessores. Muitos creram sem milagre ali — só conhecimento sobrenatural e a palavra ouvida dele: “o Salvador do mundo”. Ficou dois dias: os que não eram seus o convidaram, antegozo da entrada do mundo gentio na Igreja.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      '“Segundo milagre galileu — cura do filho do cortesão” (43–54). Foi para a Galileia, mas não para “sua própria terra”, Nazaré, pela máxima de que profeta não tem honra na sua terra. O “nobre” é cortesão, servo do rei ou ligado à casa real; Cafarnaum ficava embaixo, na margem noroeste do mar da Galileia. “Se não virdes sinais” é resposta brusca para aprofundar fé que já existia, como com Nicodemos. “Desce, antes que meu filho morra”: fé parcial, que não concebia cura sem o Médico vir ao paciente; Jesus o elevaria num instante. “Vai, teu filho vive”: o homem creu na palavra e a cura, mais rápida que um relâmpago de Caná a Cafarnaum, foi sentida pelo jovem. Crera imperfeitamente; depois com confiança na palavra; agora com fé coroada pela vista — e a onda rolou à casa inteira: “Hoje veio salvação a esta casa”.',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento (João 4)
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 6,
    textPt:
      '“O Senhor soube”: como, não nos é dito — se por onisciência ou por alguém lhe ter informado. Os fariseus são os do Sinédrio ou os em autoridade, que se julgavam com direito de regular os ritos e inquirir de João e do Senhor; desgostosos com João, estavam-no também com Jesus, que fazia o mesmo em maior escala, sem autorização deles. Jesus mesmo não batizava, provavelmente para não gerar divisões: os batizados por ele poderiam julgar-se mais honrados. Deixou a Judeia porque a inveja punha-lhe a vida em perigo e o seu tempo de morrer não chegara; não temia a morte, mas não se lançava inutilmente ao perigo. Samaria ficava entre Judeia e Galileia, caminho direto. O poço de Jacó, não mencionado no Antigo Testamento, teria cerca de trinta metros em rocha calcária. Sexta hora: meio-dia, hora da refeição.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 4, verseStart: 7, verseEnd: 14,
    textPt:
      'A mulher era samaritana, sem dúvida de Sicar. “Dá-me de beber” foi pedido no calor, cansado da viagem, e para dar ocasião de falar de religião: espécime da maneira feliz com que ele conduzia a conversa até o assunto. “O dom de Deus” pode ser o próprio Jesus, dom de Deus ao mundo, ou a oportunidade de buscar salvação. “Água viva” era expressão judaica para fontes e correntes, contra águas paradas; Jesus denota a sua doutrina, graça e religião, contra as noções mortas de judeus e samaritanos. “És maior que Jacó?” mostra como pecadores entendem mal Cristo; com ansiedade pela alma, ao menos suspeitaria sentido espiritual. Os samaritanos, parte remanescente das dez tribos e parte gente da Caldeia, julgavam-se descendentes de Jacó. A água que ele dá é ensino, graça e Espírito: a alma é deserto sedento de felicidade; quem bebe fica satisfeito para sempre, com fonte no coração borbulhando em calor e frio, prosperidade e adversidade, até a vida eterna.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 4, verseStart: 15, verseEnd: 26,
    textPt:
      'Ela ainda não entendia: como pecadores demoram a entender a religião! “Chama o teu marido”: mostrando conhecer-lhe a vida e os pecados, de modo delicado e pungente, convenceu-a de ser qualificado para ensinar o caminho do céu. Propôs o lugar de adoração porque ele poderia decidi-lo — e talvez para desviar de tema desagradável: pecadores mudam a conversa quando ela aperta a consciência, refugiando-se em especulação ou exterioridades. Jerusalém fora construída por direção divina; os samaritanos erravam, e o Salvador decidiu pelos judeus, mostrando a questão menos importante do que supunham. A velha dispensação passaria; a adoração não ficaria confinada a um lugar. “Em espírito” opõe-se a ritos e pompa: coração sincero; “em verdade”, não por sombras e sacrifícios, mas acesso direto por Cristo. Deus é Espírito — sem corpo, invisível, puro e santo — e busca a homenagem do coração. “Eu sou”: primeira profissão aberta de Messias; aos judeus ainda não, por inveja e oposição; em Samaria nada havia a temer.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Os discípulos se admiraram, pois judeus não tinham contato com samaritanos; a reverência impediu perguntas — confiemos que Jesus está certo, mesmo sem entender tudo. Ela deixou o cântaro e correu a anunciar: nosso primeiro negócio, ao achar o Salvador, é fazê-lo conhecido. “Minha comida”: o grande desígnio dele era fazer a vontade de Deus; cansado, sedento e faminto, esqueceu fadiga e fome na alegria de salvar uma alma. O negócio principal da vida não é suprir necessidades temporais, mas fazer a vontade de Deus e terminar a sua obra. Esperemos impressão imediata do evangelho e avivamentos; não sabemos quanto bem faz a conversa com um só indivíduo. Quem ceifa colhe fruto para a vida eterna; semear e ceifar é obra unida, e Deus dá o crescimento. Outros trabalharam: profetas, mestres, João Batista e o próprio Salvador, que viu pouco fruto. Muitos samaritanos creram: nunca desesperemos de fazer o bem.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      'Foi para partes da Galileia, não Nazaré, provavelmente direto a Caná — embora profeta não tenha honra na sua terra, prevendo que muitos galileus creriam. Receberam-no como mensageiro de Deus, tendo visto os milagres. O “nobre” era da família real, ligado a Herodes Antipas, ou oficial da corte, residente em Cafarnaum, a um dia de viagem. Fé forte ao ir, mas errou supondo que Jesus só curava presente; o milagre mostraria que não era necessário. “Se não virdes sinais” foi aos galileus em geral: samaritanos creram sem milagre; estes, com milagres bastantes, não creriam sem vê-los continuamente. “Desce”: ansiedade de pai, ainda supondo poder só na presença. “Vai, teu filho vive”: Deus atendeu ao pedido principal, não na maneira pedida — ouve orações, mas julga o melhor modo. Sétima hora, cerca de uma da tarde, o mesmo momento da palavra: poder à distância, sem conluio possível. Ele e a casa creram: aflição como meio de bem, pai como meio da salvação dos filhos.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas (João 4; notas esparsas)
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 4, verseStart: 1, verseEnd: 6,
    textPt:
      'Wesley não tem nota no v. 2. “O Senhor soube”, embora ninguém lho tivesse informado. Deixou a Judeia para fugir aos efeitos do ressentimento deles. “Era necessário passar por Samaria”: a estrada passava diretamente por ela. Sicar fora antes chamada Siquém; Jacó deu a terra, no leito de morte, a José (Gênesis 48:22). Jesus sentou-se cansado como estava; sexta hora é meio-dia, o calor do dia. São notas breves e diretas, como é o feitio das Notas Explicativas: cada uma prende-se à palavra do versículo e dela tira a observação, sem rodeios.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 4, verseStart: 7, verseEnd: 14,
    textPt:
      'Wesley não tem nota nos vv. 11 e 13. “Dá-me de beber”: nesta única conversa ele a trouxe ao conhecimento que os apóstolos demoraram tanto a alcançar. os judeus não tinham trato de amizade com samaritanos e não receberiam favor algum deles. “Se conhecesses o dom” — a água viva — “e quem é” o único capaz de dá-la: “terias pedido a ele”, e nisso está a ênfase. Água viva é o Espírito e os seus frutos; ela podia enganar-se porque “água viva” era frase comum para água de fonte. “Nosso pai Jacó”: assim imaginavam; na verdade eram mistura de nações postas ali pelo rei da Assíria no lugar dos israelitas cativos. “Nunca terá sede”: nunca — contanto que continue a beber — será miserável e sem refrigério; se a sede voltar, será culpa do homem, não da água. O espírito de fé que opera pelo amor torna-se fonte interior, não mero poço que logo se esgota, jorrando para a vida eterna.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 4, verseStart: 15, verseEnd: 26,
    textPt:
      '“Para que não tenha sede”: ela ainda o toma em sentido grosseiro. “Chama o teu marido”: ele abre caminho para água melhor que a pedida, atingindo diretamente o pecado do peito dela. “Disseste bem”: em todos os discursos do Senhor, o máximo peso e, contudo, a máxima cortesia. “Crê-me”: expressão usada assim uma só vez, e a uma samaritana; aos seus, diz “digo-vos”. Nem neste monte nem em Jerusalém como preferível: a adoração verdadeira não ficará confinada a lugar ou nação. “A salvação vem dos judeus”: assim falaram os profetas, e dali o conhecimento dele se espalharia às nações. “Eu sou”: não falou tão plainamente aos judeus, cheios do reino temporal do Messias; mas declarou o fato, como Filho do homem e Filho de Deus.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 4, verseStart: 27, verseEnd: 42,
    textPt:
      'Wesley não tem nota nos vv. 30, 32, 33 e 39–41. Os discípulos se admiraram de ele falar com uma mulher — o que os rabinos julgavam escandaloso para homem de distinção — e ainda daquela nação, tão odiada; contudo nenhum perguntou a ela “o que buscas?” nem a Cristo “por que falas com ela?”. Ela deixou o cântaro, esquecendo as coisas menores. “Não é este o Cristo?”: ela não duvida, mas incita-os a inquirir. “Minha comida” é o que satisfaz o apetite mais forte da alma dele. Os campos já estavam brancos: a ceifa espiritual estava madura, e os samaritanos, maduros para o evangelho, cobriam o chão ao redor. Quem ceifa — quem salva almas — recebe salário e colhe muitos; quem semeia, Cristo, e quem ceifa se alegrarão juntos no céu. Um semeia — profetas e Cristo — e outro ceifa: apóstolos e ministros. “Sabemos que este é o Salvador do mundo” — e não só dos judeus.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 4, verseStart: 43, verseEnd: 54,
    textPt:
      'Wesley tem poucas notas aqui: nenhuma nos vv. 45, 46, 49–51, 53 e 54. Foi para a Galileia, isto é, para a região da Galileia, mas não para Nazaré: só naquela cidade não tinha honra; por isso foi a outras. O v. 44 remete a Mateus 13:57. “Desce”: Caná ficava muito mais alto que Cafarnaum. “Se não virdes sinais e prodígios” — embora os samaritanos tivessem crido sem eles. Perguntou a hora em que melhorou: quanto mais exatamente as obras de Deus são consideradas, mais a fé aumenta.',
  },

  // ============================================================
  // Jamieson, Fausset e Brown — em João, David Brown (João 5)
  // ============================================================
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'Brown intitula o capítulo: “o paralítico curado — discurso ocasionado pela perseguição que daí surgiu” (1–47). Que festa? Nenhuma pergunta dividiu mais os harmonistas, e dela pode depender a duração do ministério: se Páscoa, como a maioria pensou, três anos e meio; se não, um ano menos. Para Brown, a evidência favorece a Páscoa. “Porta das ovelhas”, não mercado; Betesda é “casa de misericórdia”; cinco alpendres, abrigo dos doentes. O milagre do tanque diferia de todos: sucessão periódica de curas, só com as águas agitadas e só no primeiro a entrar — peculiaridades que proclamavam o sobrenatural. Trinta e oito anos — não todos junto ao tanque —: provavelmente o caso mais lastimável, por isso escolhido. “Queres ficar são?”: fixar a atenção nele, aprofundar a impotência e gerar esperança. Carregar a cama aos ombros mostrava a perfeição da cura. Era sábado, intencionalmente, para a oposição obrigar a ouvir-lhe as pretensões.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      '“Os judeus” são os em autoridade. “Não te é lícito carregar o leito”: testemunho glorioso da cura instantânea, dos lábios mais preconceituosos! Em circunstâncias ordinárias, os governantes tinham a lei do lado deles; mas, referido o homem a “quem me curou”, o argumento era irresistível. Desviaram o golpe: perguntaram não quem o curara — isso os condenaria —, mas quem mandara tomar o leito, quem ousara ordenar quebra do sábado, esperando abalar-lhe a fé no Curador. “Encontrou-o no templo”: não por acaso. “Não peques mais”: vislumbre da vida desenfreada anterior aos trinta e oito anos, que provavelmente trouxera a enfermidade em justo juízo — severidade de Deus e conhecimento do que havia no homem. Perseguiram-no pelo sábado: que eram milagres benéficos comparados à atrocidade de fazê-los no sábado! Dera-lhes essa alça de propósito, para a primeira controvérsia pública e expor as suas pretensões.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 30,
    textPt:
      '“Meu Pai trabalha até agora, e eu trabalho”: a atividade do Pai não conheceu cessação sabática, e essa é a lei do meu trabalhar. “O Filho nada pode fazer de si mesmo”: à parte do Pai e em rivalidade, como supunham; nenhum interesse separado. Ressuscitar mortos é prerrogativa absoluta; o Filho vivifica quem quer, por vontade própria — diferente de profetas e apóstolos, instrumentos. Todo o juízo foi dado ao Filho, para ser honrado como o Pai; quem não o honra não honra o Pai. Quem crê já tem vida eterna e passou da morte para a vida; os mortos espirituais ouvem a voz do Filho com poder de ressurreição. Os juízos dele estão antecipados no seio do Pai; ele vive para cumprir a vontade de quem o enviou.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 5, verseStart: 31, verseEnd: 40,
    textPt:
      '“Se eu testifico de mim mesmo”: sozinho, pondo interesse separado. “Há outro”: o Pai — como brilha a distinção das Pessoas! Enviaram a João; ele não depende de testemunho humano, mas cita João só para ajudar a salvação deles. João era “a lâmpada que ardia e brilhava”; Cristo nunca é chamado portador de luz, mas a Luz em sentido absoluto. “Maior testemunho”: as obras, feitas com vontade, poder, majestade e graça manifestamente seus. O Pai testificou — provavelmente na Escritura do Antigo Testamento; nunca reconheceram a voz nem a forma dele nesse caráter. A palavra dele não permanecia neles: rejeitavam aquele a quem o testemunho era dado. “Examinai as Escrituras”: nelas achais a carta de vida eterna; examinai-as e vereis que sou o tema delas; contudo não quereis vir a mim. Honra de Cristo às Escrituras, que todos devem examinar; o extremo oposto é descansar no mero Livro sem o Cristo vivo, a quem dirigir a alma é o seu uso principal.',
  },
  {
    authorId: 'jamieson-fausset-brown',
    bookId: 'joa', chapter: 5, verseStart: 41, verseEnd: 47,
    textPt:
      '“Não recebo glória dos homens”: contraste entre o fim dele e o deles, obter aplauso humano. “Se outro vier em seu próprio nome, recebereis”: como se verificou, com dezenas de falsos cristos a enganá-los, conta Bengel. “Como podeis crer, recebendo glória uns dos outros?”: “não quereis” e “não podeis” são aspectos do mesmo estado terrível do coração. “Não penseis que eu vos acusarei”: a missão dele não era coletar evidências para condená-los; isso outro faria muito bem — Moisés, objeto da vanglória deles, posto pela Lei. “Ele escreveu de mim”: testemunho sobre o tema de todo o Pentateuco. “Seus escritos” e “minhas palavras”: contraste notável, apontando o ofício daqueles documentos de preparar o caminho de Cristo e a necessidade de testemunho documental na religião revelada — talvez a relação da “letra” do Antigo Testamento com as “palavras” de espírito e vida do Novo.',
  },

  // ============================================================
  // Albert Barnes — Notas sobre o Novo Testamento (João 5)
  // ============================================================
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'A festa era provavelmente a Páscoa, embora não certo; poderia ser Pentecostes ou Tabernáculos, e não importa qual. Betesda é “casa de misericórdia”; cinco alpendres cobertos onde os doentes ficavam. O tanque só tinha propriedades medicinais quando agitado: em tempos regulares a fonte lançava água incomum. Nada parece milagroso nas águas: fortes propriedades medicinais após agitação periódica, como outras fontes; especial é só o ministério do anjo, nem absurdo nem indigno da benevolência deles. “O primeiro” não é um só curado, mas os primeiros a descer; cura provavelmente gradual. “Levanta-te”: saúde e evidência do milagre; quem manda pode dar força para obedecer, mas o relato não é desculpa para adiar o arrependimento. Carregar leitos no sábado era proibido; Jesus mandou porque o Filho do homem é Senhor do sábado e para corrigir observância supersticiosa: obras de necessidade e misericórdia são lícitas.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      'Barnes não tem nota no v. 15. O homem raciocinou corretamente: se Jesus tinha poder de tal milagre, tinha direito de explicar a lei; a misericórdia impõe obediência, quaisquer que sejam as opiniões dos homens. “Que homem é esse?”: perversidade humana — em vez do milagre, olharam só a suposta violação, presumindo certa a própria opinião. “Não peques mais” implica enfermidade causada por pecado, talvez vício da juventude; o pecado sempre resulta em miséria. Restaurado, evite aparência do mal, tentação e velhos companheiros: juízo mais pesado para quem volta ao pecado. “Coisa pior”: doença mais grave ou dores do inferno. Perseguiram Jesus como violador da lei, presumindo que devia estar errado — assim todo perseguidor. Procuraram matá-lo: inimizade por restaurar um homem, o que fariam por um animal; inveja do bem fora do partido; hipocrisia que cobre inimizade contra o poder da religião com zelo pela forma. Nada Cristo mais opôs que piedade só de formas.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 30,
    textPt:
      '“Meu Pai trabalha até agora”: Deus não cessou no sábado — faz o sol nascer, rola as estrelas, faz crescer a erva; cessou a criação, não o governo. “E eu trabalho”: como Deus faz o bem sem estar preso ao descanso, assim eu; o Filho do homem é Senhor do sábado. Igualdade com Deus: chamou Deus de Pai e reclamou a mesma isenção da lei, direito de impor e revogar leis. “O Filho nada pode fazer de si mesmo”: nada sem o Pai; união sem ação separada, perfeita unidade de ser e ação. Quem ouve a palavra — recebe e obedece — já tem vida eterna e passou da morte para a vida. Deus tem vida em si, não derivada; deu ao Filho, como Mediador em ofício, sem inferioridade de natureza, ter vida em si e imparti-la por poder próprio. Todos ouvirão a voz dele: os que fizeram o bem, mostrando-se amigos de Cristo, para a vida; os que fizeram o mal, para a condenação futura.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 5, verseStart: 31, verseEnd: 40,
    textPt:
      '“Se eu testifico de mim mesmo”: sem outra evidência, não seria decisivo; “verdadeiro” é digno de crédito, estabelecido por evidência adequada. A lei exigia duas testemunhas; ele admitia que só a sua palavra não bastava — tinham direito a confirmação, dada nos milagres. Não depende de testemunho de homens; cita João para que sejam salvos — evidência que eles mesmos buscaram. “Maior testemunho”: as obras mostram que foi enviado por Deus, pois ninguém senão Deus as faria e Deus não daria tal poder a quem não aprovasse. Mais decisivas que João: João não fez milagres; homem pode ser impostor, Deus não engana; quem ressuscita mortos tem todo o poder. “Examinai as Escrituras”: buscar como mineiros metal precioso; indicativo ou imperativo, ambos fazem sentido — eles examinavam, e todos devem. São os livros do Antigo Testamento, que testificam do Messias e ensinam o caminho da vida. “Não quereis vir a mim”: a vida está em Cristo; pecadores não são salvos porque não querem, mais que porque não podem.',
  },
  {
    authorId: 'albert-barnes',
    bookId: 'joa', chapter: 5, verseStart: 41, verseEnd: 47,
    textPt:
      'Barnes não tem nota nos vv. 42 e 46. “Não recebo glória dos homens”: não por desejo de aplauso, mas para explicar a incredulidade — não tinham o amor de Deus no coração. “Se outro vier em seu próprio nome”: falso mestre sem comissão divina; os judeus, acostumados a mestres particulares e divididos entre Hillel e Shammai, o receberiam. “Recebeis glória uns dos outros”: orgulho, ambição e vanglória — grande razão da incredulidade: não renunciariam às honras mundanas para seguir um humilde, esperando Messias de pompa. “Não penseis que eu vos acusarei”: não seguiria o exemplo deles, embora pudesse acusá-los. Moisés os acusava: escreveu do Messias, predisse-lhe a vinda e mandou ouvi-lo. “Se não credes nos escritos dele”: quem desconsidera a Bíblia quando cruza as suas opiniões não crê de fato; quem rejeita parte rejeitará tudo.',
  },

  // ============================================================
  // John Wesley — Notas Explicativas (João 5; notas esparsas)
  // ============================================================
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 5, verseStart: 1, verseEnd: 9,
    textPt:
      'Wesley não tem nota nos vv. 3, 5, 6 e 8–9. A festa era Pentecostes. “Há em Jerusalém”: daqui aparece que João escreveu antes da destruição de Jerusalém, supõe-se cerca de trinta anos depois da ascensão. Cinco pórticos para uso dos doentes; provavelmente a bacia tinha cinco lados! Betesda significa casa de misericórdia. “Um anjo”: contudo muitos julgavam tudo puramente natural. Em certos tempos — talvez a certa hora do dia, naquela semana pascal — descia; o grego implica que cessara de descer antes de João escrever. Deus podia destinar isso a levantar expectativa do tempo aceitável, dar maior lustre aos milagres do Filho e mostrar que o povo antigo não estava esquecido. O primeiro era curado; o Filho de Deus curava cada dia multidões inteiras. O doente respondeu dando a razão de não ter sido curado, apesar do desejo.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 5, verseStart: 10, verseEnd: 16,
    textPt:
      'Wesley não tem nota nos vv. 10–13 e 16; esta é a seção mais curta dele. “Não peques mais”: parece que a doença anterior fora efeito ou castigo do pecado. O homem contou aos judeus que fora Jesus quem o curara: esperar-se-ia que multidões se aglomerassem ao redor de Jesus para ouvir-lhe as palavras e receber as bênçãos do evangelho; em vez disso, cercam-no com intenção hostil e conspiram contra a vida dele, querendo apagar essa luz de Israel por transgressão imaginada em ponto de cerimônia. Não nos admiremos se o nosso bem for mal falado: nem candura, benevolência e utilidade desarmam a inimizade dos ensinados a preferir sacrifício a misericórdia, que, desgostando do evangelho genuíno, buscam caluniar e perseguir os que o professam, sobretudo os que o defendem.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 5, verseStart: 17, verseEnd: 30,
    textPt:
      '“Meu Pai trabalha até agora, e eu trabalho”: da criação até agora ele trabalhou sem interrupção; eu faço o mesmo. “Igual a Deus”: todos os ouvintes assim entenderam, e o Senhor nunca contradisse, antes confirmou. “O Filho nada pode fazer de si mesmo”: não imperfeição, mas glória, da unidade eterna e indissolúvel com o Pai; impossível julgar, querer, testificar ou ensinar sem o Pai, ou ser crido separado dele. Obras maiores: ressuscitar mortos e julgar o mundo; vivificar quem quer segue-se ao julgar. Honrar o Filho como o Pai, querendo pela fé ou não querendo sob a ira do Juiz: demonstra igualdade; se fosse Deus só por ofício, não receberia a mesma honra. Quem não o honra desonra o Pai. “Não vem a condenação” — a menos que naufrague na fé. “Deu ao Filho”, por geração eterna, vida em si mesmo — absoluta, independente. “Nada posso fazer de mim mesmo”: como ouve e vê, assim julga e faz, essencialmente unido ao Pai.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 5, verseStart: 31, verseEnd: 40,
    textPt:
      'Wesley não tem nota no v. 36. “Se eu testifico de mim mesmo”: se eu sozinho — o que é impossível —, o testemunho não é válido. “Há outro”: o Pai, e sei que, mesmo no juízo deles, o testemunho dele está acima de exceção. João testificou que eu sou o Cristo. Não preciso de testemunho de homem; digo-o acerca de João, que reverenciais, para que sejais salvos — tão seriamente ele quis a salvação deles; contudo não foram salvos, e a maioria morreu nos seus pecados. O Pai testificou no batismo; não falo do suposto pai José: sois estranhos àquele de quem falo. Quem crê tem a palavra do Pai — a mesma que a do Filho — enxertada no coração. “Examinai as Escrituras”: mandamento claro a todos; nelas estais assegurados de vida eterna, sabeis que mostram o caminho dela, e elas testificam de mim. “Não quereis vir a mim”, como elas vos dirigem.',
  },
  {
    authorId: 'john-wesley',
    bookId: 'joa', chapter: 5, verseStart: 41, verseEnd: 47,
    textPt:
      'Wesley não tem nota no v. 47. “Não recebo glória dos homens”: não preciso dela, não a busco de vós por mim mesmo. “Conheço-vos”: com este raio ele perfura o coração dos ouvintes, e sem dúvida falou com a mais terna compaixão. “Se outro vier”: qualquer falso Cristo. “Recebeis glória uns dos outros”: enquanto buscais o louvor dos homens em vez do louvor de Deus. Na festa de Pentecostes, em comemoração da entrega da lei no Sinai, os sermões deles costumavam estar cheios dos louvores da lei e do povo a quem foi dada; quão mortificantes devem ter sido as palavras seguintes do Senhor, enquanto exultavam em Moisés e na lei dele! “Há quem vos acuse”: pelos escritos dele. “Ele escreveu de mim”: em toda parte, em todos os escritos, particularmente Deuteronômio 18:15, 18.',
  },
];
