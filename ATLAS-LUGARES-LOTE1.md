# Atlas — lugares do lote 1

Gerado localmente em 13 de dezembro de 2026. Este arquivo fica fora do bundle; os dados que a tela usa estão em `src/dalet/atlas/biblePlacesData.ts`.

## Fonte e licença

OpenBible.info Bible Geocoding Data (https://github.com/openbibleinfo/Bible-Geocoding-Data), licença Creative Commons Attribution 4.0 (CC BY 4.0), conforme o readme do repositório oficial. Foram baixados para área temporária e processados só os dados JSON `ancient.jsonl`, `modern.jsonl`, `source.jsonl` e o readme, com scripts próprios; nenhum código externo foi executado e nenhuma geometria ou imagem da fonte foi usada. A licença do conjunto não cobre dados do OpenStreetMap (ODbL), por isso coordenadas com fonte OpenStreetMap ou Google ficaram fora.

## Critérios e reprodução

- Lugar com versículo na fonte.
- Melhor identificação (a primeira, ordenada pela confiança da fonte) sem modificador: nada de “perto de”, “dentro de”, “ao longo de”, “sobre” ou região em volta.
- Primeira resolução dessa identificação com ponto real (`lonlat_type = point`) e tipo povoado, monte, colina, fonte, poço ou ilha (nenhuma ilha e nenhum poço passaram nos demais critérios).
- Confiança efetiva de pelo menos 800: `time_total` limitado a 1000, multiplicado pela confiança do caminho de resolução (`best_time_score` limitado a 1000, dividido por 1000; sem esse campo, fator 1).
- Coordenada do sítio moderno sem fonte OpenStreetMap nem Google e precisão de até 1 km.
- Um ponto por sítio moderno, ficando o nome antigo com mais versículos.
- Fora as paradas das rotas atuais de `src/dalet/atlas/journeyMaps.ts` (73 paradas, 59 nomes únicos, 58 coordenadas).

Reprodução exata da auditoria: 201 registros passaram nos critérios de ponto, tipo, confiança, fonte da coordenada e precisão; um ponto por sítio moderno reduziu para 177; 48 desses registros já eram paradas das rotas (Aco e Ptolemaida contam como a mesma parada, Ptolemaida), restando **129 candidatos: 116 povoados, 7 montes, 5 colinas e 1 fonte**. Na conferência dos nomes e da licença saíram 5, restando **124 lugares** neste lote: 112 povoados, 5 colinas, 1 fonte, 6 montes.

Sítios com mais de um nome antigo fundidos num ponto só, ficando o nome com mais versículos: Babilônia (também Babel, Merathaim e Sheshach na fonte), Bete-Horom de baixo (Bete-Horom e a de baixo), Bete-Semes (também Ir-shemesh), Hamate (duas entradas de Hamath), Monte Gerizim (também Tabbur-erez), Monte Hermom (também Baal-hermon e Senir), Quiriate-Jearim (também Baalah e Baale-judah) e Ramote-Gileade (também Ramoth). Os nomes entre parênteses são os da fonte em inglês, não nomes exibidos.

## Nomes em português

Cada nome foi conferido num versículo da ARC carregada no app, pela rota pública `/api/bible/chapter`, com os capítulos em cache local temporário; a tabela abaixo traz a referência de prova e um trecho curto com o nome. A grafia é a da ARC do app, inclusive Samária, Pelúsio, Sevené, Tapanes, Adramítio e Quiriate-Jearim. Homônimos e confusões prováveis levam qualificador visível: Carmelo (cidade) × Monte Carmelo, Afeque (Sarom), Caná (de Aser) — a de Josué 19:28, não a do Evangelho —, Socó (baixada) × Socó (região montanhosa), Jericó (Novo Testamento), Belém da Galileia, Bete-Horom de baixo × de cima, Samária (cidade), Jizreel (cidade), Adã (cidade), Om (Egito) e Tebas (Egito).

Observações honestas de grafia e numeração:

- A ARC carregada no app não é uniforme em Gibeão: nas 39 referências da fonte aparecem 26 vezes “Gibeão” e 9 vezes “Gibeom” (estas em Josué 9:17 e 10). Ficou “Gibeão”, a forma da primeira referência (Josué 9:3) e a mais frequente no texto do app.
- Timnate também aparece como “Timna” em Josué 15:10 e 2 Crônicas 28:18; ficou “Timnate”, forma de Josué 19:43 e de Juízes 14.
- Salmos conferidos (48, 68, 74, 78 e 83) seguem a mesma numeração da fonte, sem deslocamento do título. Um deslocamento real foi achado na ARC do app: em Mateus 27 o homem cireneu está no versículo 31 do app (32 na fonte); a referência de Cirene foi ajustada para Mateus 27:31 para abrir o versículo certo no app.
- Algumas referências da fonte não trazem o nome próprio na ARC, porque ela traduz de outro modo ou usa gentílico/pronome (ex.: Siló em Gênesis 49:10, Sevené como “Sinim” em Isaías 49:12, Afeque como Antipátride em Atos 23:31). As até 5 primeiras referências canônicas da fonte foram mantidas como estão, salvo o ajuste de numeração acima; o nome exibido, esse sim, sempre tem versículo de prova na tabela.
- Macpela vem classificada como povoado na fonte; na ARC é a cova/campo de Macpela, junto a Hebrom. O tipo exibido segue a fonte.

## Só com o mapa bem aproximado (`detailOnly`)

Areópago (cerca de 0,21 km da parada de Atenas) e, em Jerusalém, Cidade de Davi (0,36 km), Giom (0,46 km), Monte Moriá (0,16 km), Monte Sião (0,79 km), Monte das Oliveiras (1,07 km) e Ofel (0,22 km), distâncias medidas até a coordenada atual da parada. Betânia (2,10 km de Jerusalém), Macpela (1,36 km de Hebrom) e Laséia (1,55 km de Bons Portos) não entraram nessa marca, porque o critério combinado era pontos dentro de Jerusalém e de Atenas.

## Lugares

| Nome (ARC) | Nome na fonte | Versículo de prova na ARC | Tipo | Local moderno provável | Fonte da coordenada |
| --- | --- | --- | --- | --- | --- |
| Abdom | Abdon | Josué 21:30: “E da tribo de Aser, Misal e seus arrabaldes, Abdom e seus arrabaldes,” | Povoado | Tel Avdon | IAA |
| Adã (cidade) | Adam | Josué 3:16: “… num montão, mui longe, à altura de Adã, cidade que está junto a Zaretã; e as que …” | Povoado | Tell ed Damiyeh | Wikidata |
| Adoraim | Adoraim | 2 Crônicas 11:9: “Adoraim, Laquis, Azeca,” | Povoado | Dura | Wikidata |
| Adramítio | Adramyttium | Atos 27:2: “E, embarcando em um navio de Adramítio, que estava prestes a navegar em demanda dos …” | Povoado | Oren | Wikidata |
| Afeque (Sarom) | Aphek 2 | Josué 12:18: “o rei de Afeque, o rei de Lassarom,” | Povoado | Tell Ras el Ain | Wikidata |
| Alemete | Alemeth | 1 Crônicas 6:60: “e da tribo de Benjamim: Geba e seus campos, Alemete e seus campos, Anatote e seus campos; todas as …” | Povoado | Khirbet Almit | IAA |
| Alexandria | Alexandria | Atos 18:24: “… a Éfeso certo judeu chamado Apolo, natural de Alexandria, homem eloqüente e poderoso nas Escrituras.” | Povoado | Alexandria | Wikidata |
| Areópago | Areopagus | Atos 17:19: “E, tomando-o, o levaram ao Areópago, dizendo: Poderemos nós saber que nova …” | Colina | Areópago | Wikidata |
| Aroer | Aroer 1 | Deuteronômio 2:36: “Desde Aroer, que está à borda do vale do Arnom, e desde a …” | Povoado | Arair | MEGAJordan |
| Arvade | Arvad | Ezequiel 27:8: “Os habitantes de Sidom e de Arvade eram os teus remadores; os teus peritos, ó …” | Povoado | Arwad | Wikidata |
| Asdode | Ashdod | Josué 11:22: “… somente ficaram alguns em Gaza, em Gate, e em Asdode.” | Povoado | Tel Ashdod | Wikidata |
| Asquelom | Ashkelon | Juízes 1:18: “Judá tomou também a Gaza, a Asquelom e a Ecrom, com os seus respectivos territórios.” | Povoado | Tel Ashkelon | Wikidata |
| Assur | Asshur | Números 24:22: “todavia será o quenita assolado, até que Assur te leve por prisioneiro.” | Povoado | Assur | Wikidata |
| Babilônia | Babylon 1 | 2 Reis 17:24: “Depois o rei da Assíria trouxe gente de Babilônia, de Cuta, de Ava, de Hamate e de Sefarvaim, e …” | Povoado | Babilônia | Wikidata |
| Belém da Galileia | Bethlehem 2 | Josué 19:15: “e Catate, Naalal, Sinrom, Idala e Belém; doze cidades e as suas aldeias.” | Povoado | Beit Lahm | IAA |
| Bene-Beraque | Bene-berak | Josué 19:45: “Jeúde, Bene-Beraque, Gate-Rimom,” | Povoado | Al Khayriyya | Wikidata |
| Betânia | Bethany 1 | Mateus 21:17: “E deixando-os, saiu da cidade para Betânia, e ali passou a noite.” | Povoado | Al Eizariya | Wikidata |
| Bete-Horom de baixo | Beth-horon | Josué 16:3: “… até o termo dos jafletitas, até o termo de Bete-Horom de baixo, e daí até Gezer, indo terminar no mar.” | Povoado | Beit Ur al Tahta | Wikidata |
| Bete-Horom de cima | Upper Beth-horon | Josué 16:5: “… o termo da sua herança é Atarote-Adar até Bete-Horom de cima;” | Povoado | Beit Ur al Fauqa | Wikidata |
| Bete-Seã | Beth-shan | Josué 17:11: “Porque em Issacar e em Aser couberam a Manassés Bete-Seã e suas vilas, Ibleão e suas vilas, os …” | Povoado | Tel Bet Shean | Wikidata |
| Bete-Semes | Beth-shemesh 1 | Josué 15:10: “… da banda do norte {este é Quesalom} , desce a Bete-Semes e passa por Timna;” | Povoado | Tel Bet Shemesh | Wikidata |
| Bete-Tapua | Beth-tappuah | Josué 15:53: “Janim, Bete-Tapua, Afeca,” | Povoado | Taffuh | DAAHL |
| Bete-Zur | Beth-zur | Josué 15:58: “Halul, Bete-Zur, Gedor,” | Povoado | Khirbet et Tubeiqa | Wikidata |
| Bozra | Bozrah 1 | Gênesis 36:33: “Morreu Belá; e Jobabe, filho de Zerá de Bozra, reinou em seu lugar.” | Povoado | Buseira | MEGAJordan |
| Calá | Calah | Gênesis 10:11: “… para a Assíria e edificou Nínive, Reobote-Ir, Calá,” | Povoado | Nimrud | Wikidata |
| Caná (de Aser) | Kanah 2 | Josué 19:28: “Ebrom, Reobe, Hamom e Caná, até a grande Sidom;” | Povoado | Qana | Wikidata |
| Carmelo (cidade) | Carmel 1 | Josué 15:55: “Maom, Carmelo, Zife, Jutá,” | Povoado | Khirbet el Kirmil | Pleiades |
| Carquêmis | Carchemish | 2 Crônicas 35:20: “… subiu Neco, rei do Egito, para guerrear contra Carquêmis, junto ao Eufrates; e Josias lhe saiu ao …” | Povoado | Jerabis | Wikidata |
| Cefira | Chephirah | Josué 9:17: “… dia às cidades deles, que eram Gibeom, Cefira, Beerote e Quiriate-Jearir.” | Povoado | Khirbet el Kefireh | Wikidata |
| Cidade de Davi | City of David | 2 Samuel 5:7: “… Davi tomou a fortaleza de Sião; esta é a cidade de Davi.” | Povoado | Cidade de Davi | Wikidata |
| Cirene | Cyrene | Atos 2:10: “… o Egito e as partes da Líbia próximas a Cirene, e forasteiros romanos, tanto judeus como …” | Povoado | Cirene | Wikidata |
| Cnido | Cnidus | Atos 27:7: “… e havendo chegado com dificuldade defronte de Cnido, não nos permitindo o vento ir mais adiante, …” | Povoado | Cnido | Wikidata |
| Colossos | Colossae | Colossenses 1:2: “… santos e fiéis irmãos em Cristo que estão em Colossos: Graças a vós, e paz da parte de Deus nosso …” | Povoado | Colossos | Wikidata |
| Cuta | Cuth | 2 Reis 17:24: “… o rei da Assíria trouxe gente de Babilônia, de Cuta, de Ava, de Hamate e de Sefarvaim, e a fez …” | Povoado | Tell Ibrahim | Wikidata |
| Damasco | Damascus | Gênesis 14:15: “… até Hobá, que fica à esquerda de Damasco.” | Povoado | Damasco | Wikidata |
| Dedã | Dedan | Jeremias 25:23: “a Dedã, a Tema, a Buz e a todos os que habitam nos …” | Povoado | Al Khuraybah | GeoNames |
| Dibom | Dibon 1 | Números 21:30: “Nós os asseteamos; Hesbom está destruída até Dibom, e os assolamos até Nofá, que se estende até …” | Povoado | Tall Dhiban | MEGAJordan |
| Dor | Dor | Josué 12:23: “o rei de Dor no outeiro de Dor, o rei de Goim em Gilgal,” | Povoado | Tel Dor | Wikidata |
| Dotã | Dothan | Gênesis 37:17: “… Foram-se daqui; pois ouvi-lhes dizer: Vamos a Dotã. José, pois, seguiu seus irmãos, e os achou em …” | Povoado | Tel Dotan | Wikidata |
| Ecbatana | Ecbatana | Esdras 6:2: “E em Ecbatana, a capital, que está na província da Média, se …” | Povoado | Tell Hagmatana | Wikidata |
| Ecrom | Ekron | Josué 13:3: “… que está defronte do Egito, até o termo de Ecrom para o norte, que se tem como pertencente aos …” | Povoado | Tel Miqne | Wikidata |
| Edrei | Edrei 1 | Números 21:33: “… e todo o seu povo, para lhes dar batalha em Edrei.” | Povoado | Daraa | Wikidata |
| Ereque | Erech | Gênesis 10:10: “O princípio do seu reino foi Babel, Ereque, Acade e Calné, na terra de Sinar.” | Povoado | Uruk | Wikidata |
| Esmirna | Smyrna | Apocalipse 1:11: “… livro, e envia-o às sete igrejas: a Éfeso, a Esmirna, a Pérgamo, a Tiatira, a Sardes, a Filadélfia …” | Povoado | Izmir (Esmirna) | Wikidata |
| Filadélfia | Philadelphia | Apocalipse 1:11: “… a Esmirna, a Pérgamo, a Tiatira, a Sardes, a Filadélfia e a Laodicéia.” | Povoado | Alaşehir | Wikidata |
| Gate | Gath 1 | Josué 11:22: “… de Israel; somente ficaram alguns em Gaza, em Gate, e em Asdode.” | Povoado | Tell es Safi | Wikidata |
| Gaza | Gaza | Gênesis 10:19: “… cananeus desde Sidom, em direção a Gerar, até Gaza; e daí em direção a Sodoma, Gomorra, Admá e …” | Povoado | Tell Harube | Wikidata |
| Gebal | Gebal 1 | Ezequiel 27:9: “Os anciãos de Gebal e seus peritos eram em ti os teus calafates; …” | Povoado | Biblos | Wikidata |
| Gezer | Gezer | Josué 10:33: “Então Horão, rei de Gezer, subiu para ajudar a Laquis; porém Josué o …” | Povoado | Tel Gezer | Wikidata |
| Gibeão | Gibeon | Josué 9:3: “Ora, os moradores de Gibeão, ouvindo o que Josué fizera a Jericó e a Ai.” | Povoado | El Jib | Wikidata |
| Ginzo | Gimzo | 2 Crônicas 28:18: “… Socó e suas aldeias, Timna e suas aldeias, e Ginzo e suas aldeias, estabelecendo-se ali.” | Povoado | Jimzu | IAA |
| Giom | Gihon 2 | 1 Reis 1:33: “… meu filho Salomão na minha mula, e levai-o a Giom.” | Fonte | Fonte de Giom | Wikidata |
| Hadide | Hadid | Esdras 2:33: “Os filhos de Lode, de Hadide e de Ono, setecentos e vinte e cinco.” | Povoado | Al Haditha | Wikidata |
| Halul | Halhul | Josué 15:58: “Halul, Bete-Zur, Gedor,” | Povoado | Halhul | DAAHL |
| Hamate | Hamath 1 | 2 Samuel 8:9: “Quando Toí, rei de Hamate, ouviu que Davi ferira todo o exército de …” | Povoado | Hama | Wikidata |
| Hanatom | Hannathon | Josué 19:14: “vira ao norte para Hanatom, e chega ao vale de Iftael;” | Povoado | Tel Hanaton | Wikidata |
| Hazor | Hazor 1 | Josué 11:1: “Quando Jabim, rei de Hazor, ouviu isso, enviou mensageiros a Jobabe, rei …” | Povoado | Tel Hazor | Wikidata |
| Hierápolis | Hierapolis | Colossenses 4:13: “… que estão em Laodicéia, e pelos que estão em Hierápolis.” | Povoado | Hierápolis | Wikidata |
| Ibleão | Ibleam | Josué 17:11: “… couberam a Manassés Bete-Seã e suas vilas, Ibleão e suas vilas, os habitantes de Dor e suas …” | Povoado | Khirbet Belameh | DAAHL |
| Jarmute | Jarmuth 1 | Josué 10:3: “… a Hoão, rei de Hebrom, a Pirã, rei de Jarmute, a Jafia, rei de Laquis, e a Debir, rei de …” | Povoado | Tel Yarmuth | Wikidata |
| Jatir | Jattir | Josué 15:48: “E na região montanhosa: Samir, Jatir, Socó,” | Povoado | Khirbet Attir | Wikidata |
| Jericó (Novo Testamento) | Jericho 2 | Mateus 20:29: “Saindo eles de Jericó, seguiu-o uma grande multidão;” | Povoado | Tell el Alayiq | Wikidata |
| Jesana | Jeshanah | 2 Crônicas 13:19: “… e tomou-lhe cidades: Betel e seus arrabaldes, Jesana e seus arrabaldes, e Efrom e seus arrabaldes.” | Povoado | Burj el Isaneh | DAAHL |
| Jeúde | Jehud | Josué 19:45: “Jeúde, Bene-Beraque, Gate-Rimom,” | Povoado | Yehud | Wikidata |
| Jizreel (cidade) | Jezreel 2 | Josué 19:18: “Vai o seu termo até Jizreel, Quesulote, Suném.” | Povoado | Tel Yizre’el | Wikidata |
| Jocneão | Jokneam | Josué 12:22: “o rei de Quedes, o rei de Jocneão do Carmelo,” | Povoado | Tel Yokneam | Wikidata |
| Jope | Joppa | Josué 19:46: “Me-Jarcom e Racom, com o território defronte de Jope.” | Povoado | Jaffa | Wikidata |
| Laodicéia | Laodicea | Colossenses 2:1: “… luta tenho por vós, e pelos que estão em Laodicéia, e por quantos não viram a minha pessoa;” | Povoado | Laodiceia do Lico | Wikidata |
| Laquis | Lachish | Josué 10:3: “… a Pirã, rei de Jarmute, a Jafia, rei de Laquis, e a Debir, rei de Eglom, para lhes dizer:” | Povoado | Tell ed Duweir | Wikidata |
| Laséia | Lasea | Atos 27:8: “… Bons Portos, perto do qual estava a cidade de Laséia.” | Povoado | Lasaea | Wikidata |
| Lode | Lod | 1 Crônicas 8:12: “… Eber, Misã, Semede {este edificou Ono e Lode e suas aldeias},” | Povoado | Lod | Wikidata |
| Macpela | Machpelah | Gênesis 23:9: “para que ele me dê a cova de Macpela, que possui no fim do seu campo; que ma dê …” | Povoado | Cova dos Patriarcas | Wikidata |
| Maom | Maon | Josué 15:55: “Maom, Carmelo, Zife, Jutá,” | Povoado | Tel Main | Wikidata |
| Maressa | Mareshah | Josué 15:44: “Queila, Aczibe e Maressa; nove cidades e as suas aldeias.” | Povoado | Tel Maresha | Wikidata |
| Medeba | Medeba | Números 21:30: “… e os assolamos até Nofá, que se estende até Medeba.” | Povoado | Madaba | Wikidata |
| Megido | Megiddo | Josué 12:21: “o rei de Taanaque, o rei de Megido,” | Povoado | Tel Megiddo | Wikidata |
| Mênfis | Memphis | Isaías 19:13: “… de Zoã, enganados estão os príncipes de Mênfis; fizeram errar o Egito, os que são a pedra de …” | Povoado | Mênfis | Wikidata |
| Monte Carmelo | Mount Carmel | 1 Reis 18:19: “… pois manda reunir-se a mim todo o Israel no monte Carmelo, como também os quatrocentos e cinqüenta …” | Monte | Monte Carmelo | Wikidata |
| Monte das Oliveiras | Mount of Olives | 2 Samuel 15:30: “Mas Davi, subindo pela encosta do monte das Oliveiras, ia chorando; tinha a cabeça coberta, e …” | Colina | Monte das Oliveiras | Wikidata |
| Monte Ebal | Mount Ebal | Deuteronômio 11:29: “… sobre o monte Gerizim, e a maldição sobre o monte Ebal.” | Monte | Monte Ebal | Wikidata |
| Monte Gerizim | Mount Gerizim | Deuteronômio 11:29: “… para possuí-la, pronunciarás a bênção sobre o monte Gerizim, e a maldição sobre o monte Ebal.” | Monte | Monte Gerizim | Wikidata |
| Monte Gilboa | Mount Gilboa | 1 Samuel 31:1: “… de diante dos filisteus, e caíram mortos no monte Gilboa.” | Monte | Monte Gilboa | Wikidata |
| Monte Hermom | Mount Hermon | Deuteronômio 3:8: “… além do Jordão, desde o rio Arnom até o monte Hermom” | Monte | Monte Hermom | Wikidata |
| Monte Moriá | Mount Moriah | 2 Crônicas 3:1: “… a edificar a casa do Senhor em Jerusalém, no monte Moriá, onde o Senhor aparecera a Davi, seu pai, no …” | Colina | Monte Moriá | Wikidata |
| Monte Sião | Mount Zion | 2 Reis 19:31: “Porque de Jerusalém sairá o restante, e do monte Sião os que escaparem; o zelo do Senhor fará isto.” | Colina | Monte Sião | Wikidata |
| Monte Tabor | Mount Tabor | Juízes 4:6: “… não te ordena, dizendo: Vai, e atrai gente ao monte Tabor, e toma contigo dez mil homens dos filhos de …” | Monte | Jebel et Tur | Wikidata |
| Naim | Nain | Lucas 7:11: “… seguiu ele viagem para uma cidade chamada Naim; e iam com ele seus discípulos e uma grande …” | Povoado | Nein | Wikidata |
| Nebalate | Neballat | Neemias 11:34: “em Hadide, em Zeboim, em Nebalate,” | Povoado | Beit Nabala | Wikidata |
| Nicópolis | Nicopolis | Tito 3:12: “… ou Tíquico, apressa-te a vir ter comigo a Nicópolis; porque tenho resolvido invernar ali.” | Povoado | Nicópolis | Wikidata |
| Nínive | Nineveh | Gênesis 10:11: “… mesma terra saiu ele para a Assíria e edificou Nínive, Reobote-Ir, Calá,” | Povoado | Nínive | Wikidata |
| Ofel | Ophel | 2 Crônicas 27:3: “… e edificou extensivamente sobre o muro de Ofel.” | Colina | Ofel | Wikidata |
| Om (Egito) | Heliopolis | Gênesis 41:45: “… Asenate, filha de Potífera, sacerdote de Om. Depois saiu José por toda a terra do Egito.” | Povoado | Ain Shams | Wikidata |
| Pelúsio | Pelusium | Ezequiel 30:15: “e derramarei o meu furor sobre Pelúsio, a fortaleza do Egito, e exterminarei a …” | Povoado | Tell el Farama | Wikidata |
| Pérgamo | Pergamum | Apocalipse 1:11: “… envia-o às sete igrejas: a Éfeso, a Esmirna, a Pérgamo, a Tiatira, a Sardes, a Filadélfia e a …” | Povoado | Pergamon | Wikidata |
| Pi-Besete | Pi-beseth | Ezequiel 30:17: “Os mancebos de Om e Pi-Besete cairão à espada, e estas cidades irão ao …” | Povoado | Tell Basteh | Wikidata |
| Queila | Keilah | Josué 15:44: “Queila, Aczibe e Maressa; nove cidades e as suas …” | Povoado | Khirbet Qila | DAAHL |
| Quesulote | Chesulloth | Josué 19:18: “Vai o seu termo até Jizreel, Quesulote, Suném.” | Povoado | Iksal | IAA |
| Quir-Haresete | Kir-hareseth | 2 Reis 3:25: “… e cortaram todas as boas árvores; somente a Quir-Haresete deixaram ficar as pedras; contudo os fundeiros …” | Povoado | Kerak | Wikidata |
| Quiriate-Jearim | Kiriath-jearim | Josué 15:9: “… de Efrom, estende-se ainda até Baalá {esta é Quiriate-Jearim} ;” | Povoado | Deir el Azar | Wikidata |
| Rabá dos amonitas | Rabbah 1 | Deuteronômio 3:11: “… um leito de ferro, não está porventura em Rabá dos amonitas? o seu comprimento é de nove côvados, e de …” | Povoado | Amã | Wikidata |
| Ramote-Gileade | Ramoth-gilead | 1 Reis 4:13: “o filho de Geber, em Ramote-Gileade; tinha este as aldeias de Jair, filho de …” | Povoado | Tall er Rumeith | MEGAJordan |
| Samária (cidade) | Samaria 1 | 1 Reis 16:24: “E de Semer comprou o outeiro de Samária por dois talentos de prata, e edificou nele; e …” | Povoado | Samária | Wikidata |
| Sardes | Sardis | Apocalipse 1:11: “… a Éfeso, a Esmirna, a Pérgamo, a Tiatira, a Sardes, a Filadélfia e a Laodicéia.” | Povoado | Sardes | Wikidata |
| Sevené | Syene | Ezequiel 30:6: “… a soberba de seu poder; desde Migdol até Sevené cairão nela à espada, diz o Senhor Deus.” | Povoado | Assuã | Wikidata |
| Siló | Shiloh | Josué 18:1: “… havendo conquistado a terra, se reuniu em Siló, e ali armou a tenda da revelação.” | Povoado | Khirbet Seilun | Wikidata |
| Sinrom | Shimron | Josué 11:1: “… a Jobabe, rei de Madom, e ao rei de Sinrom, e ao rei de Acsafe,” | Povoado | Tel Shimron | Wikidata |
| Socó (baixada) | Socoh 1 | Josué 15:35: “Jarmute, Adulão, Socó, Azeca,” | Povoado | Tel Socho | DAAHL |
| Socó (região montanhosa) | Socoh 2 | Josué 15:48: “E na região montanhosa: Samir, Jatir, Socó,” | Povoado | Khirbet Shuweikah | IAA |
| Suném | Shunem | Josué 19:18: “Vai o seu termo até Jizreel, Quesulote, Suném.” | Povoado | Sulam | Wikidata |
| Susã | Susa | Neemias 1:1: “… mês de quisleu, no ano vigésimo, estando eu em Susã, a capital,” | Povoado | Shush | Wikidata |
| Taanaque | Taanach | Josué 12:21: “o rei de Taanaque, o rei de Megido,” | Povoado | Tell Ta’anakh | Wikidata |
| Tadmor | Tadmor | 2 Crônicas 8:4: “E edificou Tadmor no deserto, e todas as cidades-armazéns, que …” | Povoado | Palmira | Wikidata |
| Tapanes | Tahpanhes | Jeremias 2:16: “Até os filhos de Mênfis e de Tapanes te quebraram o alto da cabeça.” | Povoado | Tell Defenneh | Wikidata |
| Tarso | Tarsus | Atos 9:11: “… Direita e procura em casa de Judas um homem de Tarso chamado Saulo; pois eis que ele está orando;” | Povoado | Tarso | Wikidata |
| Tebas (Egito) | Thebes | Jeremias 46:25: “… de Israel: Eis que eu castigarei a Amom de Tebas, e a Faraó, e ao Egito, juntamente com os seus …” | Povoado | Tebas | Wikidata |
| Tecoa | Tekoa | 2 Samuel 14:2: “mandou a Tecoa trazer de lá uma mulher sagaz, e disse-lhe: …” | Povoado | Khirbet Teku’a | DAAHL |
| Tema | Tema | Jó 6:19: “As caravanas de Tema olham; os viandantes de Sabá por eles esperam.” | Povoado | Tayma | Wikidata |
| Tiatira | Thyatira | Atos 16:14: “… Lídia, vendedora de púrpura, da cidade de Tiatira, e que temia a Deus, nos escutava e o Senhor …” | Povoado | Akhisar | GeoNames |
| Tiberíades | Tiberias | João 6:23: “{contudo, outros barquinhos haviam chegado a Tiberíades para perto do lugar onde comeram o pão, …” | Povoado | Tiberíades | Wikidata |
| Timnate | Timnah 1 | Juízes 14:1: “Desceu Sansão a Timnate; e vendo em Timnate uma mulher das filhas dos …” | Povoado | Tel Batash | Wikidata |
| Timnate-Heres | Timnath-heres | Juízes 2:9: “e o sepultaram no território da sua herança, em Timnate-Heres, na região montanhosa de Efraim, para o norte …” | Povoado | Khirbet Tibnah | DAAHL |
| Tirza | Tirzah | Josué 12:24: “o rei de Tirza: trinta e um reis ao todo.” | Povoado | Tell el Farah | Wikidata |
| Zoã | Zoan | Números 13:22: “… {Ora, Hebrom foi edificada sete anos antes de Zoã no Egito. }” | Povoado | Tânis | Wikidata |
| Zorá | Zorah | Josué 15:33: “Na baixada: Estaol, Zorá, Asná,” | Povoado | Tel Tzora | Wikidata |

## Exclusões

| Candidato na fonte | Motivo |
| --- | --- |
| Zaphon 2 (Zafon) | na ARC do app não é nome próprio do lugar: Jó 26:7, Salmo 48:2 e Isaías 14:13 dizem apenas “norte” |
| Gadara | só gentílico na ARC: Mateus 8:28, “terra dos gadarenos”, sem nome próprio português da cidade |
| Gerasa | só gentílico/região na ARC: Marcos 5:1 e Lucas 8:26,37, “terra/região dos gerasenos”, sem nome próprio português da cidade |
| Dan (Dã) | coordenada atual de Cesareia de Filipe nas rotas está praticamente sobre Tel Dã (cerca de 0,04 km); Dã fica fora deste lote e Cesareia não foi corrigida aqui |
| Riblah 1 (Ribla) | coordenada vem do KML/KMZ acadêmico ANE de Olof Pedersén (Uppsala); a página indicada na fonte retornou 404 e o registro do conjunto no Zenodo não mostra licença clara, por isso ficou fora |

Além dessas, ficaram fora pelos critérios, sem entrar nos 129: lugares sem versículo, com modificador, sem ponto real, de outros tipos (regiões, rios, vales, portas etc.), com confiança efetiva abaixo de 800, com coordenada de fonte OpenStreetMap ou Google, com precisão acima de 1 km, duplicatas do mesmo sítio moderno e as 48 paradas das rotas atuais. Nenhum nome duvidoso além dos 5 acima precisou ficar fora: todos os outros 124 têm nome próprio português conferido na ARC do app.

## Confiança exibida

“muito alta” quando a confiança efetiva da fonte é de pelo menos 950; “alta” nos demais casos do lote (800 a 949). É a confiança da identificação na fonte, não certeza absoluta do lugar.

