/**
 * Persas — texto completo (piloto Povos, 17 dez 2026, LOCAL).
 *
 * Tradução nossa, por IA e não revisada, do artigo "PERSIANS" de
 * W. St. Clair Tisdall (1859–1928) na International Standard Bible
 * Encyclopaedia, edição de 1915, vol. IV, pp. 2335–2337 (exemplar
 * impresso de 1915 no Internet Archive, colacionado com
 * transcrições do mesmo texto; não é a republicação de 1939).
 * Original em domínio público. Afirmações datadas do autor de 1915
 * mantidas sem suavizar; o aviso de fonte antiga vai no crédito
 * (povosTextoCompleto.ts), uma vez só na tela.
 *
 * Forma: abertura = verbete + sumário de 20 linhas + parágrafo de
 * abertura do artigo; partes = os 23 títulos do autor, na ordem,
 * com os 23 parágrafos (o de abertura na abertura; os demais nas
 * suas seções — "II. Civilização." e "III. História." são títulos
 * sem parágrafo próprio, e o canal de Suez tem dois). A tabela
 * genealógica entra como parágrafo de linhas na seção
 * "3. Dinastia aquemênida:", onde o impresso a ancora, com os
 * sinais "|" dos ramos paralelos. As 2 legendas de ilustração
 * ("Guerreiros persas." e "Túmulo de Ciro.") vão declaradas em
 * fontes, sem reproduzir imagem. A conclusão é a assinatura do
 * autor. Os asteriscos de itálico da tradução conferida saem na
 * tela; as palavras ficam.
 *
 * Chunk próprio: só baixa quando a aba "Texto completo" abre
 * (CARREGADORES em povosTextoCompleto.ts).
 */
import type { PovoTextoCompleto } from '../povosTextoCompleto';

const texto: PovoTextoCompleto = {
  abertura:
    'PERSAS, pur\'-shanz, -zhanz (paras, também = PÉRSIA, PÉRSIS [veja-se]; adjetivo parsi, hebraico, e parsay, aramaico; Persai, adjetivo somente em Neemias 12:22; Daniel 6:28; persa aquemênida Parsa, nome tanto do país como do povo; não ocorre no Avesta):\n\nI. AFINIDADE\n1. Três classes\n2. Divisões tribais e de clã\n3. Dinastia aquemênida\nII. CIVILIZAÇÃO\n1. Escrita\n2. Instituições e costumes\nIII. HISTÓRIA\n1. Ciro\n2. Tomada da Babilônia\n3. Cambises\n4. Pseudo-Esmérdis\n5. Dario I\n6. Canal de Suez de Dario\n7. Xerxes I\n8. Artaxerxes II\n9. Xerxes II\n10. Reis persas posteriores\nIV. PRIMEIRA MENÇÃO EM INSCRIÇÕES\nLITERATURA\n\nOs persas não são mencionados na Bíblia até os livros do exílio (2 Crônicas 36:20,22,23; Esdras 1:1,2,8; 3:7; Ester 1:19, etc.; Daniel 5:28; 6:8,12,15,28), estando antes incluídos sob os medos (Gênesis 10:2), como estavam em Tucídides, e mesmo em Xenofonte muitas vezes.',
  partes: [
    {
      titulo: 'I. Afinidade.',
      paragrafos: [
        'Sendo do mesmo tronco que os medos, eles compartilhavam o nome de arianos (aquemênida ariya; avéstico airya; sânscrito arya, “nobre”); compare a inscrição de Naqsh-i Rustam, onde Dario I chama a si mesmo “um persa, filho de um persa, um ariano, de descendência ariana” (II, 13, 14). A tradição atribui como seu hábitat mais antigo conhecido o chamado Airyanem Vaejo (“germe ariano”), um distrito entre o Jaxartes e o Oxo (Vendidad I), de onde migraram gradualmente para o que depois foi conhecido como Pérsis (a moderna Fars), incluindo provavelmente parte de Elão.',
      ],
    },
    {
      titulo: '1. Três classes:',
      paragrafos: [
        'O Avesta mostra que a comunidade medo-persa era dividida em 3 classes (zantu): os athravans ou sacerdotes do fogo, os rathaestars ou condutores de carros de guerra, e os vastryafshuyans ou criadores de gado (compare as três castas hindi originais, os brâmanes, os kshattriyas e os vaisyas). Uma quarta classe, os artesãos ou hutis, veio depois. Mas essas eram classes, não castas.',
      ],
    },
    {
      titulo: '2. Divisões tribais e de clã:',
      paragrafos: [
        'Eles também eram divididos em tribos, clãs (aquemênida vith; avéstico vis; compare vicus) e famílias ou casas (aquemênida tauma; avéstico nmana). Heródoto (I,125) menciona dez tribos persas, sendo a principal a dos pasárgadas, à qual pertencia o clã aquemênida (phretre), que incluía a família real. Essa dinastia traçava sua origem a Aquêmenes (Hakhamanish), segundo Dario e Heródoto.',
      ],
    },
    {
      titulo: '3. Dinastia aquemênida:',
      paragrafos: [
        'O esquema seguinte servirá para mostrar a descendência da linhagem dos reis persas mencionados na Bíblia e na história secular até o tempo da queda da dinastia em 331 a.C.',
        'Aquêmenes (Hakhamanish)\nTeispes (Chaishpish, Sispis)\nCiro | Ariaramnes (Ariyaramna)\nCambises | Arsames (Arshama)\nCiro, o Grande | Histaspes (Vishtaspa)\nCambises | Dario I\nXerxes I (Assuero)\nArtaxerxes I (Longímano)\nXerxes II | Sogdiano | Dario II (Notos, Ocos)\nArtaxerxes II (Mnémon)\nArtaxerxes III (Ocos) | (Sisigâmbis, uma filha)\nArses\nDario III (Codomano)\n(Neemias 12:22; 1 Macabeus 1:1)',
      ],
    },
    {
      titulo: 'II. Civilização.',
      paragrafos: [],
    },
    {
      titulo: '1. Escrita:',
      paragrafos: [
        'Os persas haviam se entregado menos ao luxo do que os medos, até que sua conquista da Média e de outras terras sob Ciro, o Grande, lhes deu a oportunidade, que não tardaram em aproveitar, sendo famosos por sua prontidão em adotar costumes estrangeiros. A escrita foi introduzida da Babilônia por meio de Elão.',
      ],
    },
    {
      titulo: '2. Instituições e costumes:',
      paragrafos: [
        'Esse caractere cuneiforme foi depois substituído por um derivado da Síria, do qual veio a escrita avéstica, que, em sua forma pálavi corrupta, durou até a conquista árabe impor o caractere arábico ao povo. Os reis aquemênidas provavelmente tomaram emprestado da Babilônia e desenvolveram mais seu sistema de correios reais (Ester 8:14) ou mensageiros (e mesmo as palavras aggaroi e astandai, usadas para denotá-los, são quase certamente babilônicas). Da velocidade desses homens dizia-se: “Nenhuma coisa mortal é mais rápida.” O costume de mostrar honra especial aos “Benfeitores do Rei” (Heródoto VIII,85: orosaggai = avéstico uru mais sanh, “amplamente renomado”) é referido em Ester 6:1,2,3, e o de cobrir a (cabeça e) o rosto de um criminoso condenado à morte (com um grande gorro preto) (Ester 7:8,9) ocorre também no Shahnamah.',
      ],
    },
    {
      titulo: '(1) O rei.',
      paragrafos: [
        'O rei era um governante arbitrário com poder ilimitado, não tendo o conselho de sete príncipes que estavam mais perto do trono (Ester 1:14; compare Heródoto III,70-84) nenhuma participação no governo.',
      ],
    },
    {
      titulo: '(2) O exército.',
      paragrafos: [
        'Como soldados, os persas eram famosos como arqueiros e lançadores de dardo; também eram hábeis no uso da funda e, acima de tudo, em cavalgar. Os meninos eram levados da parte das mulheres para a parte dos homens da casa aos 5 anos de idade, e ali eram treinados em “cavalgar, atirar com arco e falar a verdade” até os 20 anos. Nas inscrições de Dario, assim como no Avesta, mentir é considerado um grande crime.',
      ],
    },
    {
      titulo: '(3) Casamento.',
      paragrafos: [
        'Os persas praticavam a poligamia, e casamentos entre os parentes mais próximos eram aprovados. Orgulho e tagarelice são mencionados como distintivos do caráter persa.',
      ],
    },
    {
      titulo: 'III. História.',
      paragrafos: [],
    },
    {
      titulo: '1. Ciro:',
      paragrafos: [
        'A história persa, como conhecida por nós, começa com Ciro, o Grande. Seus antepassados, pelo menos por algumas gerações, parecem ter sido chefes ou “reis” de Anshan, um distrito na Pérsia ou em Elão. O próprio Ciro (Western Asiatic Inscriptions, V, lâmina 35) dá sua genealogia até Teispes inclusive, intitulando todos os seus antepassados que menciona reis de Anshan. Diz-se que Fraortes, rei dos medos, primeiro subjugou os persas a esse reino cerca de 97 anos antes de Ciro (Heródoto I,102). O próprio Ciro chefiou a revolta de seus compatriotas contra Astíages, que avançou para atacar Pasárgadas (549 a.C.). Seu exército se amotinou e o entregou a Ciro, a quem os gregos consideravam seu neto pelo lado materno. Ciro, tornando-se governante supremo tanto dos medos como dos persas, avançou para a conquista da Lídia. Ele derrotou e capturou Creso, invadiu a Lídia e obrigou as colônias gregas na Ásia Menor a pagar tributo (547 a.C.).',
      ],
    },
    {
      titulo: '2. Tomada da Babilônia:',
      paragrafos: [
        'Ele derrubou os sute (beduínos) do outro lado do Tigre no ano seguinte, e foi então convidado por um grande partido na Babilônia a vir em seu auxílio contra o usurpador Nabunahid, cujo zelo religioso o levara a reunir o maior número possível dos ídolos de outras partes da Babilônia e removê-los para a Babilônia, aumentando assim a santidade e a magnificência daquela cidade, mas infligindo dano a santuários vizinhos e mais antigos. Derrotando o exército de Nabunahid e capturando o rei, Ciro enviou suas próprias forças sob Góbrias (Gubaru, Gaubaruva) para tomar posse da Babilônia. Isso ele fez em junho de 538, “sem oposição e sem batalha”. A cidadela, porém, onde Belsazar, “o filho do rei”, estava no comando, resistiu por alguns meses, e foi então tomada em um ataque noturno no qual “o filho do rei” foi morto. Ciro fez de Góbrias vice-rei da Caldeia, e ele “nomeou governadores na Babilônia” (“Tábua Analística” de Ciro). Quando Góbrias morreu dentro do ano, Cambises, filho de Ciro, foi feito vice-rei do país, agora tornado uma província do império persa. Ciro restaurou os deuses aos seus santuários, e isso sem dúvida levou a ser dada permissão aos judeus para retornar a Jerusalém, levando consigo seus vasos sagrados, e reconstruir seu templo. Ciro foi morto em batalha contra alguma tribo de fronteira (os relatos diferem quanto a onde) em 529 a.C. Seu túmulo em Murghab, perto das ruínas de Pasárgadas, ainda está de pé.',
      ],
    },
    {
      titulo: '3. Cambises:',
      paragrafos: [
        'Cambises, filho e sucessor de Ciro, invadiu o Egito e o conquistou depois de uma grande batalha perto de Pelúsio (525 a.C.). Durante sua ausência, um mago, Gaumata, que fingia ser Esmérdis (Bardiya), o irmão assassinado de Cambises, tomou o trono. Marchando contra ele, Cambises cometeu suicídio.',
      ],
    },
    {
      titulo: '4. Pseudo-Esmérdis:',
      paragrafos: [
        'Depois de um reinado de 7 meses, o usurpador foi derrubado e morto por Dario e seus 6 nobres irmãos (seus nomes em Heródoto III,70 são confirmados, com uma exceção, na inscrição de Besitun de Dario, coluna IV, 80-86). Dario tornou-se rei como herdeiro de Cambises (521 a.C.). Mas em quase todas as partes do império irromperam rebeliões, na maioria dos casos chefiadas por descendentes reais ou fingidos dos antigos reis de cada país.',
      ],
    },
    {
      titulo: '5. Dario I:',
      paragrafos: [
        'Depois de pelo menos 3 anos de luta, a autoridade de Dario foi firmemente estabelecida em toda parte. Ele então dividiu o império em satrapias, ou províncias (dahyava), das quais houve a princípio 23 (inscrição de Beh., coluna I, 13-17), e por fim pelo menos 29 (inscrição de Naqsh-i Rustam, 22-30). Sobre essas ele colocou sátrapas de nobre descendência persa ou meda, em vez de representantes de seus antigos reis. Seu império estendia-se do Indo ao Mar Negro, do Jaxartes até além do Nilo.',
      ],
    },
    {
      titulo: '6. Canal de Suez de Dario:',
      paragrafos: [
        'Dario uniu o último rio ao Mar Vermelho por um canal, cuja inscrição comemorativa, parcialmente apagada, pode talvez ser assim restaurada e traduzida: “Eu sou um persa; com a Pérsia tomei o Egito. Ordenei cavar este canal do rio chamado Nilo (Pirava), que corre pelo Egito, até este mar que vem da Pérsia. Então este canal foi cavado, conforme ordenei. E eu disse: ‘Vinde do Nilo por este canal até a Pérsia.’”',
        'A expedição de Dario à Cítia, seu sucesso em subjugar a rebelião entre os gregos asiáticos, suas tentativas de conquistar a própria Grécia e sua derrota em Maratona (499-490 a.C.) fazem parte da história da Grécia. Uma rebelião no Egito não havia sido reprimida quando Dario morreu em 485 a.C.',
      ],
    },
    {
      titulo: '7. Xerxes I:',
      paragrafos: [
        'Xerxes I, que sucedeu a seu pai, recuperou o Egito, mas seu fracasso em suas tentativas de conquistar a Grécia esgotou em grande parte seu império. Em 464 a.C. ele foi assassinado. Seu filho Artaxerxes I, apelidado “o de braço longo”, sucedeu-lhe, sendo ele próprio sucedido em 424 a.C. por seu filho Xerxes II, que foi assassinado no ano seguinte. Isso pôs fim à linhagem aquemênida legítima, sendo o rei seguinte, Dario II (chamado Notos, ou “bastardo”, assim como Ocos), um dos filhos ilegítimos de Artaxerxes (passamos por cima do breve reinado de Sogdiano).',
      ],
    },
    {
      titulo: '8. Artaxerxes II:',
      paragrafos: [
        'Artaxerxes II, Mnémon, sucedeu a seu pai e deixou o trono a seu filho Artaxerxes III, Ocos. Este último foi assassinado com todos os seus filhos, exceto o mais novo, Arses, por um eunuco egípcio, Bagoas, provavelmente em vingança pela conduta de Artaxerxes no Egito (338 a.C.).',
      ],
    },
    {
      titulo: '9. Xerxes II:',
      paragrafos: [
        'Arses foi assassinado por Bagoas 3 anos depois, quando Dario III, Codomano, filho de Sisigâmbis, filha de Artaxerxes II, e de seu marido, um nobre persa, ascendeu ao trono.',
      ],
    },
    {
      titulo: '10. Reis persas posteriores:',
      paragrafos: [
        'Dario foi completamente derrubado por Alexandre, o Grande, na batalha de Gaugamela ou Arbela, 331 a.C., e pouco depois caiu pela mão de um assassino. Isso pôs fim ao império persa dos aquemênidas, tornando-se todas as terras que o compunham parte do império da Macedônia.',
      ],
    },
    {
      titulo: 'IV. Primeira menção em inscrições.',
      paragrafos: [
        'A Pérsia (Parsua) é mencionada pela primeira vez como país em uma inscrição de Rammanu Nirari III (WAI, I, lâmina 35, número 1, linha 8), que se vangloria de tê-la conquistado, bem como outras terras (ele reinou de 812 a 783 ou de 810 a 781 a.C.).',
      ],
    },
    {
      titulo: 'LITERATURA.',
      paragrafos: [
        'Além das principais autoridades mencionadas no texto, aprendemos muito de Spiegel, Die Altper-sischen Keilinschriften, Arriano, Tucídides, Políbio, Estrabão, Cúrcio.',
      ],
    },
  ],
  conclusao: 'W. St. Clair Tisdall',
  fontes: [
    'Ilustração do impresso de 1915: “Guerreiros persas.” A imagem não é reproduzida aqui; fica só a legenda do autor, na ordem em que aparece no artigo (depois de “(2) O exército.”).',
    'Ilustração do impresso de 1915: “Túmulo de Ciro.” A imagem não é reproduzida aqui; fica só a legenda do autor, na ordem em que aparece no artigo (depois de “2. Tomada da Babilônia:”).',
    'Fonte do texto: exemplar impresso de 1915 da International Standard Bible Encyclopaedia (vol. IV, pp. 2335–2337), digitalizado no Internet Archive e colacionado com transcrições do mesmo texto de 1915. Não é a republicação de 1939.',
  ],
};

export default texto;
