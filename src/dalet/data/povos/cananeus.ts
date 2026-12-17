/**
 * Cananeus — texto completo (piloto Povos, 17 dez 2026, LOCAL).
 *
 * Tradução nossa, por IA e não revisada, do artigo "CANAAN,
 * CANAANITES" de A. H. Sayce (1845–1933) na International
 * Standard Bible Encyclopaedia, edição de 1915, vol. I
 * (A—Clemency), pp. 549–552 (exemplar impresso de 1915 no
 * Internet Archive, colacionado com transcrições do mesmo
 * texto; não é a republicação de 1939 nem a edição revisada).
 * Original em domínio público. Afirmações datadas do autor de
 * 1915 mantidas sem suavizar; o aviso de fonte antiga vai no
 * crédito (povosTextoCompleto.ts), uma vez só na tela.
 *
 * Forma: abertura = verbete + sumário de 17 linhas +
 * parágrafo de abertura do artigo; partes = os 17 títulos do
 * autor, na ordem, com os 18 parágrafos das partes
 * ("4. História:" é título sem parágrafo próprio; Geografia e
 * Literatura têm dois cada). Não há tabela no artigo. A legenda
 * de ilustração ("Sacrifício de fundação achado em Gezer.") vai declarada em
 * fontes, sem reproduzir imagem. A conclusão é a assinatura do autor.
 *
 * Dúvidas registradas na nota final de
 * povos-piloto/cananeus-completo.md: abreviaturas do impresso
 * (Pal., Egyp., Bab., Am. Tab., AV, LXX) expandidas na tradução;
 * uma transcrição troca "Palestina" por "Israel" em vários
 * pontos e foi preterida pelo impresso; gralhas do impresso
 * ("commerical travelers") e das transcrições ("Caaan",
 * "Israelitsh", Provérbios 3:1 por 31:24) não foram copiadas
 * em silêncio — ver a nota. Contagens por script: original
 * 3560 palavras × tradução 3479 palavras; 40 blocos dos
 * dois lados; texto do aplicativo 3492 palavras por espaço.
 *
 * Chunk próprio: só baixa quando a aba "Texto completo" abre
 * (CARREGADORES em povosTextoCompleto.ts).
 */
import type { PovoTextoCompleto } from '../povosTextoCompleto';

const texto: PovoTextoCompleto = {
  abertura:
    'CANAÃ, ka\'nan, CANANEUS, ka\'nan-its (kena‘an; Chanaan):\n\n1. Geografia\n2. Significado do nome\n3. Os resultados das escavações recentes\n4. História\n(1) Idade da Pedra\n(2) Idade do Bronze\n(3) Uma província babilônica\n(4) Jerusalém fundada\n(5) Os hicsos\n(6) Conquista egípcia\n(7) Tábuas de Tell el-Amarna\n5. A invasão israelita\n6. Cultura\n7. Arte\n8. Comércio\n9. Arte da escrita\nLITERATURA\n\nDiz-se em Gênesis 10:6 que Canaã foi filho de Cam e irmão de Mizraim, ou Egito. Isso indica o período mosaico, quando os conquistadores das XVIII e XIX dinastias egípcias fizeram de Canaã, por algum tempo, uma província do império egípcio. Sob o faraó Meneptah, no tempo do Êxodo, ela deixou de estar ligada ao Egito, e as guarnições egípcias no sul do país foram expulsas pelos filisteus, que provavelmente se fizeram senhores da maior parte dele, fazendo assim que o nome de Filístia ou Palestina se tornasse sinônimo do de Canaã (veja-se Sofonias 2:5). Nas Cartas de Tell el-Amarna, Canaã é escrita Kinakhna e Kinakhkhi. A última forma corresponde ao grego Chna, nome dado à Fenícia (Hecateu, Fragmentos 254; Eusébio, Praep. Ev., I,10; IX,17).',
  partes: [
    {
      titulo: '1. Geografia:',
      paragrafos: [
        'Em Números 13:29 os cananeus são descritos como habitando “junto ao mar e ao longo da margem do Jordão”, isto é, nas terras baixas da Palestina. O nome limitava-se ao país a oeste do Jordão (Números 33:51; Josué 22:9) e era aplicado especialmente à Fenícia (Isaías 23:11; compare Mateus 15:22). Daí Sidom ser chamada a “primogênita” de Canaã (Gênesis 10:15, embora compare Juízes 3:3), e a Septuaginta traduzir “cananeus” por “fenícios” e “Canaã” por “terra dos fenícios” (Êxodo 16:35; Josué 5:12). Kinakhkhi é usado no mesmo sentido restrito nas Cartas de Tell el-Amarna, mas também é estendido de modo a incluir a Palestina em geral. Por outro lado, nos monumentos egípcios Seti I chama uma cidade no extremo sul da Palestina de “a cidade de Pa-Kana’na” ou “a Canaã”, que Conder identifica com a moderna Khurbet Kenan, perto de Hebrom.',
        'Como nas Cartas de Tell el-Amarna, assim no Antigo Testamento, Canaã é usado em sentido estendido para denotar toda a Palestina a oeste do Jordão (Gênesis 12:5; 23:2,19; 28:1; 31:18; 35:6; 36:2; 37:1; 48:7; Êxodo 15:15; Números 13:2; Josué 14:1; 21:2; Salmos 135:11). Assim, Jerusalém, que teve fundadores amorreus e hititas, é declarada ser da “terra do cananeu” (Ezequiel 16:3), e Isaías 19:18 chama o hebraico, que era compartilhado pelos israelitas com os fenícios e, aparentemente, também com os amorreus, de “a língua de Canaã”. Jabim é chamado “o rei de Canaã” em Juízes 4:2,23,24; mas é incerto se o nome é empregado aqui em sentido restrito ou estendido.',
      ],
    },
    {
      titulo: '2. Significado do nome:',
      paragrafos: [
        'Como os fenícios eram famosos como comerciantes, supôs-se que o nome “cananeu” é sinônimo de “mercador” em certas passagens do Antigo Testamento. A atividade comercial, porém, era característica só das cidades marítimas da Fenícia, não das cidades cananeias conquistadas pelos israelitas. Em Isaías 23:11 devemos traduzir “Canaã” (como a Septuaginta) em vez de “cidade mercadora” (a Versão Autorizada); em Oseias 12:7 (8), “quanto a Canaã” (Septuaginta), em vez de “ele é um mercador” (a Versão Autorizada); em Sofonias 1:11, “povo de Canaã” (Septuaginta), em vez de “povo mercador” (a Versão Autorizada); por outro lado, “cananeu” parece ter adquirido o sentido de “mercador”, como “caldeu” o de “astrólogo”, em Isaías 23:8 e Provérbios 31:24, embora provavelmente não em Zacarias 14:21 e Jó 41:6 (hebraico 40:30).',
      ],
    },
    {
      titulo: '3. Os resultados da escavação recente:',
      paragrafos: [
        'Muita luz foi lançada sobre a história de Canaã antes da ocupação israelita pelas escavações recentes, suplementadas pelos monumentos da Babilônia e do Egito. A Exploração da Palestina abriu caminho com suas escavações em 1890-92 em Tell el-Hesy, que se revelou ser o local de Laquis, primeiro sob o professor Flinders Petrie e depois sob o dr. Bliss. O professor Petrie lançou os fundamentos da arqueologia da Palestina ao fixar a sequência cronológica da cerâmica de Laquis e traçar os restos de seis cidades sucessivas, a quarta das quais foi a fundada pelos israelitas. Entre ela e a cidade precedente havia uma camada de cinzas, marcando o período em que a cidade ficou desolada e desabitada. As escavações em Laquis foram seguidas por outras em Tell es-Safi, o suposto local de Gate; em Tell Sandahanna, a antiga Marissa, a uma milha ao sul de Bet Jibrin, onde foram achadas relíquias interessantes do período grego; e em Jerusalém, onde se tentou traçar as muralhas da cidade. Depois de Laquis, as escavações mais frutíferas foram as de Gezer, explorada pelo sr. Macalister com minúcia e habilidade científicas, e onde foi descoberta uma grande necrópole, bem como os restos de sete povoamentos sucessivos, o último dos quais desce até a era selêucida, correspondendo o terceiro ao primeiro povoamento em Laquis. Os dois primeiros povoamentos remontam à idade neolítica. Com o terceiro começa o período semítico ou “amorreu” de Canaã; o bronze faz sua aparição; lugares altos formados de monólitos são erguidos e a inumação dos mortos é introduzida, enquanto as cidades são cercadas por grandes muralhas de pedra. Enquanto o sr. Macalister trabalhava em Gezer, expedições alemãs e austríacas sob o dr. Schumacher escavavam em Tell em-Mutesellim, local de Megido, e sob o dr. Sellin primeiro em Tell Taanak, a antiga Taanaque, e depois em Jericó. Em Taanaque foram achadas tábuas cuneiformes da idade mosaica na casa do governador da cidade; em Samaria e Gezer também foram achadas tábuas cuneiformes, mas pertencem aos períodos assírio tardio e babilônico. Em Jericó, no teto plano de uma casa adjacente à muralha da cidade cananeia destruída pelos israelitas, foram descobertas várias tábuas de argila postas a secar antes de serem inscritas com caracteres cuneiformes. Antes, porém, que as cartas fossem escritas e despachadas, a cidade, ao que parece, foi capturada e queimada. Uma expedição americana, sob o dr. Reisner, está agora explorando Sebastiyeh (Samaria), onde foram trazidos à luz as ruínas do palácio de Acabe, com inscrições hebraicas antigas, bem como uma grande muralha da cidade construída na idade de Nabucodonosor.',
      ],
    },
    {
      titulo: '4. História:',
      paragrafos: [],
    },
    {
      titulo: '(1) A idade da pedra.',
      paragrafos: [
        'A história de Canaã começa com a idade paleolítica, tendo sido achados implementos paleolíticos nas terras baixas. Nosso primeiro conhecimento de sua população data do período neolítico. Os habitantes neolíticos de Gezer eram de baixa estatura (cerca de 5 pés e 4 polegadas de altura) e viviam em cavernas — pelo menos no tempo do primeiro povoamento pré-histórico — e queimavam seus mortos. Seu lugar sagrado era uma caverna dupla, à qual estavam ligadas marcas de taça na rocha, e sua cerâmica era rude; parte dela era ornamentada com listras vermelhas ou pretas sobre uma aguada amarela ou vermelha. No tempo do segundo povoamento, uma rude muralha de pedra foi construída ao redor da cidade. Os detritos dos dois povoamentos neolíticos têm nada menos que 12 pés de profundidade, implicando um longo período de acumulação.',
      ],
    },
    {
      titulo: '(2) A idade do bronze.',
      paragrafos: [
        'A população neolítica foi sucedida por uma de tipo semítico, que introduziu o uso do metal e sepultava seus mortos. Deu-se-lhe o nome de amorreia, sendo esse o nome pelo qual a população semítica de Canaã era conhecida pelos babilônios. Gezer era cercada por uma grande muralha de pedra cortada por torres de tijolo; em Laquis, a muralha amorreia era de tijolo cru, com quase 29 pés de espessura (compare Deuteronômio 1:28). Um “lugar alto” foi erguido em Gezer, consistindo de 9 monólitos, correndo de norte a sul e cercados por uma plataforma de grandes pedras. O segundo monólito foi polido pelos beijos dos adoradores; o sétimo foi trazido de longe. Sob o pavimento do santuário jaziam os ossos de crianças, mais raramente de adultos, que haviam sido sacrificadas e às vezes queimadas, e os restos depositados em jarros. Evidências semelhantes de sacrifício humano foram encontradas sob as paredes de casas tanto aqui como em Taanaque e Megido. Nos estratos israelitas, a tigela de comida e a lâmpada para iluminar os mortos no outro mundo são mantidas, mas todo vestígio de sacrifício humano desapareceu. Em Laquis, nos tempos israelitas, a tigela e a lâmpada eram enchidas com areia. A segunda cidade “amorreia” em Gezer teve longa existência. O lugar alto foi ampliado, e um egípcio da idade da XII dinastia foi sepultado dentro de seus recintos. Escaravelhos egípcios das XII e XIII dinastias são agora encontrados; estes dão lugar a escaravelhos do período dos hicsos e, finalmente, aos da XVIII dinastia (1600 a.C.). Cerâmica pintada hitita de tipo capadócio também é achada nos detritos posteriores da cidade, bem como cilindros-selo do padrão babilônico.',
      ],
    },
    {
      titulo: '(3) Uma província babilônica.',
      paragrafos: [
        'Entretanto, Canaã formara por algum tempo parte do império babilônico. Gudea, vice-rei de Lagas sob os reis da dinastia de Ur (2500 a.C.), trouxera “calcário” da “terra dos amorreus”, alabastro do monte Líbano, vigas de cedro do Amanus e pó de ouro do deserto entre a Palestina e o Egito. Um levantamento cadastral foi elaborado cerca do mesmo tempo por Uru-malik, “o governador da terra dos amorreus”, nome pelo qual a Síria e Canaã eram conhecidas pelos babilônios, e colônias de “amorreus” dedicados ao comércio foram estabelecidas nas cidades da Babilônia. Depois da queda da dinastia de Ur, a própria Babilônia foi conquistada pelos amorreus, que fundaram a dinastia à qual pertencia Khammu-rabi, o Anrafel de Gênesis 14:1 (veja-se HAMMURABI). Numa inscrição achada perto de Diarbekir, o único título dado a Khammu-rabi é “rei da terra dos amorreus”. O babilônico tornou-se agora a língua oficial, literária e comercial de Canaã, e escolas foram estabelecidas ali, nas quais a escrita cuneiforme era ensinada. A cultura cananeia tornou-se inteiramente babilônica; até sua teologia e seus deuses derivavam da Babilônia. O famoso código legal de Khammu-rabi (veja-se HAMMURABI, CÓDIGO DE) era imposto em Canaã como em outras partes do império, e vestígios de suas disposições são achados em Gênesis. A adoção, por Abrão, de seu escravo Eliézer, a conduta de Sarai para com Agar e o recebimento, por Rebeca, de um dote do pai do noivo são exemplos disso. Assim também a venda da caverna de Macpela estava de acordo com as formas legais babilônicas da idade de Khammu-rabi. Os pequenos reis de Canaã pagavam tributo ao seu suserano babilônico, e oficiais babilônicos e “viajantes comerciais” (damgari) frequentavam o país.',
      ],
    },
    {
      titulo: '(4) Jerusalém fundada.',
      paragrafos: [
        'Devemos atribuir a este período a fundação de Jerusalém, que traz um nome babilônico (Uru-Salim, “a cidade de Salim”) e dominava a estrada para as fontes de nafta do Mar Morto. O betume era um dos artigos mais importantes do comércio babilônico, por causa de seu emprego para fins de construção e iluminação, e parece ter sido um monopólio do governo. Daí a rebelião dos príncipes cananeus no distrito da nafta (Gênesis 14) ter sido suficientemente séria para exigir uma força considerável para sua supressão.',
      ],
    },
    {
      titulo: '(5) Os hicsos.',
      paragrafos: [
        'A dinastia amorreia na Babilônia foi derrubada por uma invasão hitita, e a autoridade babilônica em Canaã chegou ao fim, embora a influência da cultura babilônica continuasse sem diminuição. No norte, os hititas eram dominantes; no sul, onde a influência egípcia fora poderosa desde a idade da XII dinastia, a conquista dos hicsos sobre o Egito uniu a Palestina ao Delta. Os reis hicsos trazem nomes cananeus, e sua invasão do Egito provavelmente formou parte daquele movimento geral que levou ao estabelecimento de uma dinastia “amorreia” na Babilônia. O Egito tornou-se agora um apanágio de Canaã, com sua capital, consequentemente, perto de sua fronteira asiática. Um dos reis hicsos traz o nome caracteristicamente cananeu de Jacob-el, escrito da mesma maneira que nas tábuas babilônicas da idade de Khammu-rabi, e um lugar do mesmo nome é mencionado por Tutmés III como existente no sul da Palestina.',
      ],
    },
    {
      titulo: '(6) Conquista egípcia.',
      paragrafos: [
        'Os faraós da XVIII dinastia expulsaram os hicsos e conquistaram a Palestina e a Síria. Por cerca de 200 anos Canaã foi uma província egípcia. Com a conquista egípcia chega ao fim a história da segunda cidade amorreia em Gezer. A antiga muralha foi parcialmente destruída, sem dúvida por Tutmés III (cerca de 1480 a.C.). Uma terceira cidade amorreia agora surgiu, com uma muralha maior e mais forte, de 14 pés de espessura. As casas construídas no local das torres da primeira muralha estavam cheias de escaravelhos e outras relíquias do reinado de Amon-hotep III (1440 a.C.). Em Laquis, as ruínas da terceira cidade estavam cheias de restos semelhantes, e entre eles havia uma tábua cuneiforme referente a um governador de Laquis mencionado nas Cartas de Tell el-Amarna. Em Taanaque foram descobertas tábuas cuneiformes da mesma idade, escritas por cananeus uns aos outros, mas todas na escrita e na língua babilônicas.',
      ],
    },
    {
      titulo: '(7) Tábuas de Tell el-Amarna.',
      paragrafos: [
        'Nas Cartas de Tell el-Amarna temos um quadro de Canaã no momento em que o império asiático do Egito estava se desfazendo por causa dos distúrbios religiosos e sociais que marcaram o reinado de Amon-hotep IV. Os hititas o atacavam no norte; no sul de Canaã, os khabiri, ou bandos “confederados” de lanceiros livres, estavam adquirindo principados para si. Os pequenos reis e governadores tinham tropas estrangeiras a seu soldo, com as quais lutavam uns contra os outros; e seus mercenários transferiam prontamente sua lealdade de um pagador para outro, ou tomavam a cidade que haviam sido contratados para defender. Hititas, mitanianos da Mesopotâmia e outros estrangeiros aparecem como governadores das cidades; o governo egípcio era fraco demais para depô-los e contentava-se se eles se professassem leais. Às vezes os príncipes cananeus intrigavam com os assírios contra seus senhores egípcios; outras vezes, com os mitanianos de “Aram-Naharaim” ou os hititas da Capadócia. As tropas enviadas pelo faraó egípcio eram insuficientes para suprimir a rebelião, e a autoridade dos comissários egípcios tornava-se cada vez menor. Por fim, o rei dos amorreus foi compelido a passar abertamente para o lado do rei hitita, e Canaã foi perdida para os faraós.',
      ],
    },
    {
      titulo: '5. A invasão israelita:',
      paragrafos: [
        'Gaza e as cidades vizinhas, porém, ainda permaneciam em suas mãos e, com a recuperação do poder egípcio sob a XIX dinastia, permitiram que Seti I marchasse mais uma vez para dentro de Canaã e a reduzisse de novo à sujeição. Apesar dos ataques hititas, o país de ambos os lados do Jordão reconheceu o domínio de Seti e de seu filho Ramsés II, e no 21º ano deste último faraó a longa guerra com os hititas chegou ao fim, sendo feito um tratado que fixou a fronteira egípcia mais ou menos onde depois correu a fronteira israelita. Uma obra, conhecida como As Viagens do Mohar, que satiriza os infortúnios de um turista em Canaã, dá um quadro de Canaã nos dias de Ramsés II. Com a morte de Ramsés II, o domínio egípcio na Palestina chegou finalmente ao fim. Os filisteus expulsaram as guarnições egípcias das cidades que dominavam a estrada militar através de Canaã, e a longa guerra com os hititas exauriu as cidades do interior, de modo que elas ofereceram apenas uma resistência fraca aos israelitas que as assaltaram pouco depois. Os egípcios, porém, nunca renunciaram à sua pretensão de serem senhores de Canaã, e, quando o poder dos filisteus fora derrubado por Davi, achamos o rei egípcio marchando de novo para o norte e capturando Gezer (1 Reis 9:16). Entretanto, o país se tornara em grande medida israelita. Nos primeiros dias da invasão israelita, as cidades cananeias haviam sido destruídas e o povo massacrado; mais tarde, os dois povos se casaram entre si, e uma raça mista foi o resultado. Os retratos que acompanham os nomes dos lugares tomados por Sisaque no sul da Palestina têm feições amorreias, e os modernos fellahin da Palestina são cananeus, e não judeus, em tipo.',
      ],
    },
    {
      titulo: '6. Cultura:',
      paragrafos: [
        'A cultura cananeia baseava-se na da Babilônia e começa com a introdução do uso do cobre e do bronze. Quando Canaã se tornou uma província babilônica, ela naturalmente compartilhou da civilização do poder dominante. As crenças religiosas e as divindades da Babilônia foram sobrepostas às do cananeu primitivo. O Baal local, ou “senhor” do solo, deu lugar ao “senhor do céu”, o deus-sol dos babilônios. O “lugar alto” tornou-se gradualmente um templo construído à maneira babilônica. A pedra sagrada, outrora o objeto supremo do culto cananeu, foi transformada num Betel ou santuário de um deus habitante. Os deuses e deusas da Babilônia migraram para Canaã; lugares receberam seus nomes de Nebo ou Nin-ip; Hadad tornou-se Amurru, “o deus amorreu”; Ishtar passou a Astarote, e Asirtu, a contrapartida feminina de Asir, o deus nacional da Assíria, tornou-se Aserá, enquanto seu santuário, que na Assíria era um templo, foi identificado em Canaã com o antigo fetiche de uma pedra ou tronco ereto. Mas o sacrifício humano, e mais especialmente o sacrifício do filho primogênito, do qual achamos poucos vestígios na Babilônia, continuou a ser praticado com frequência sem diminuição até que, como aprendemos das escavações, a conquista israelita trouxe sua supressão. A vítima humana também está ausente das tarifas sacrificiais posteriores de Cartago e Marselha, sendo seu lugar tomado nelas pelo carneiro. Segundo essas tarifas, os sacrifícios e as ofertas eram de dois tipos, o zaw‘at, ou oferta pelo pecado, e o shelem, ou oferta de gratidão. A oferta pelo pecado era dada inteiramente ao deus; parte da oferta de gratidão seria tomada pelo ofertante. Aves que não eram permitidas como oferta pelo pecado podiam constituir uma oferta de gratidão. Além dos sacrifícios, havia também ofertas de grãos, vinho, fruta e óleo.',
      ],
    },
    {
      titulo: '7. Arte:',
      paragrafos: [
        'Como era a arte cananeia primitiva pode ser visto nas esculturas rudes no Wadi el-Qana, perto de Tiro. Sob influência babilônica, ela se desenvolveu rapidamente. Entre o despojo cananeu capturado por Tutmés III havia mesas, cadeiras e bastões de cedro e ébano incrustados com ouro ou simplesmente dourados, vestes ricamente bordadas, carros lavrados com prata, estacas de tenda de ferro cravejadas de pedras preciosas, “tigelas com cabeças de cabras nelas, e uma com cabeça de leão, obra da terra de Zahi” (a costa fenícia), armadura de ferro com incrustação de ouro e anéis de ouro e prata usados como dinheiro. Em Taanaque, foram achados ornamentos de ouro e prata de alto mérito artístico. Para os israelitas, recém-saídos do deserto, a vida do cananeu rico teria parecido luxuosa ao extremo.',
      ],
    },
    {
      titulo: '8. Comércio:',
      paragrafos: [
        'A posição de Canaã fez dela o ponto de encontro das rotas comerciais do mundo antigo. As frotas das cidades fenícias são celebradas nas Cartas de Tell el-Amarna, e é provável que já estivessem empenhadas no comércio da púrpura. As cidades do interior de Canaã dependiam não só da agricultura, mas também de um comércio de transporte: caravanas, bem como “viajantes comerciais” (damgari), vinham a elas da Capadócia, da Babilônia e do Egito. Bronze, prata, chumbo e louça pintada eram trazidos da Ásia Menor, juntamente com cavalos; nafta era exportada para a Babilônia em troca de tecidos bordados; cobre vinha de Chipre, vasos ricamente lavrados dos metais preciosos vinham de Creta e grãos do Egito. Âmbar báltico foi achado em Laquis, onde uma fornalha com escória de ferro, descoberta na terceira cidade amorreia, mostra que o ferro nativo era trabalhado antes da idade da conquista israelita. A fabricação de vidro remonta à mesma época. Já em 2500 a.C., alabastro e calcário haviam sido enviados para a Babilônia das pedreiras do Líbano.',
      ],
    },
    {
      titulo: '9. Arte da escrita:',
      paragrafos: [
        'Muito antes da idade de Abraão, o cilindro-selo babilônico se tornara conhecido e fora imitado na Síria e em Canaã. Mas foi só quando Canaã fora feita uma província babilônica sob a dinastia de Khammu-rabi que o sistema cuneiforme de escrita foi introduzido, juntamente com a língua e a literatura babilônicas. Daí em diante, escolas foram estabelecidas e bibliotecas ou câmaras de arquivo formadas, onde a língua estrangeira e seu complicado silabário podiam ser ensinados e guardados. Na idade mosaica, as tábuas de Taanaque mostram que os habitantes de uma pequena cidade do interior podiam corresponder-se uns com os outros sobre assuntos locais na língua e na escrita estrangeiras, e duas das cartas de Tell el-Amarna são de uma senhora cananeia. Os avisos oficiais do nome pelo qual cada ano era conhecido na Babilônia eram enviados a Canaã, como a outras províncias do império babilônico, na escrita cuneiforme; um destes, datado do reinado do sucessor de Khammurabi, foi achado no Líbano.',
      ],
    },
    {
      titulo: 'LITERATURA.',
      paragrafos: [
        'H. Vincent, Canaan d\'après l\'exploration récente, 1907; G. A. Smith, Historical Geography of the Holy Land, 1894; Publications of the Palestine Exploration Fund; E. Sellin, Tell Ta‘annek e Eine Nachlese auf dem Tell Ta‘annek, 1904-5; Schumacher, Tell Mutesellim, 1909; Thiersch, Die neueren Ausgrabungen in Palästina, 1908.',
        'Veja-se ainda ARQUITA; ARVADITA; BAAL; GIRGASITA; HITITA; HIVITA; JEBUSITA; CADMONITA; QUENIZITA; PALESTINA; FEREZITA; REFAIM; SINITA; TEMANITA.',
      ],
    },
  ],
  conclusao: 'A. H. Sayce',
  fontes: [
    'Ilustração do impresso de 1915: “Sacrifício de fundação achado em Gezer.” A imagem não é reproduzida aqui; fica só a legenda do autor, na ordem em que aparece no artigo (depois de “(1) A idade da pedra.”).',
    'Fonte do texto: exemplar impresso de 1915 da International Standard Bible Encyclopaedia (vol. I, pp. 549–552), digitalizado no Internet Archive e colacionado com transcrições do mesmo texto de 1915. Não é a republicação de 1939 nem a edição revisada.',
  ],
};

export default texto;
