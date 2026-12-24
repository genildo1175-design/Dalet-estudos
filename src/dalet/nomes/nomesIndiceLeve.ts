/**
 * Índice leve de reconhecimento de nomes no texto bíblico
 * (desempenho, 24 dez 2026 — arquivo gerado, não editar à mão;
 * regenerar com `npx tsx scripts/gerar-nomes-indice-leve.ts`).
 *
 * Só nome normalizado -> id do verbete (2396 verbetes, cerca de
 * 17 KB; a base completa tem cerca de 712 KB no build). O Leitor
 * reconhece o toque com este índice, sem baixar a base inteira em
 * tempo ocioso; o verbete completo só baixa ao tocar num nome.
 * Entrada sem ':' tem id igual ao nome normalizado; '_' vale por
 * espaço no nome normalizado.
 */

const INDICE =
  'adao abraao arao agar abel ana abigail absalao aser andre amos ananias apolo asafe abimeleque aca ' +
  'alexandre abner acaia adonias acabe aquila asa abiatar aitofel amnom abednego abisague acsa amom ' +
  'anatote arimateia abadom aba agripa abana abarim abdom abdeel abdi abdiel abrao acaz amaleque ' +
  'antioquia apocalipse ararate asdode assuero atalia azazel abias abisai abiu adoni-zedeque adulao ' +
  'agabo agague aias aicao aimaas amarias amasa amoz anas andronico antipas antipatris apeles afia ' +
  'arquelau asenate aceldama aquis ada agur ai alfeu amazias aminadabe amitai anaque anticristo ' +
  'apolonia apoliom arabia ara arquipo areopago aristarco armagedom arnom artaxerxes artemas assiria ' +
  'augusto abagta abda abi abi-albom abiasafe abibe aava abida abiel abiezer abiail abilene abimael ' +
  'abinadabe abinoao abirao abisalao abisua abisur abital abitube abiude acade aco acaico acbor aquim ' +
  'acmeta acor acsafe aczibe adada adaias adalias adama adami adar adbeel ageu adom adiel adim aditaim ' +
  'adlai adma admata adna adoni-bezeque adonicao adonirao adoraim adorao adrameleque adramitio adriel ' +
  'adumim aara aareel asbai aia aian aiezer aiude ailude aima aimeleque aimote ainadabe ainoa aio aira ' +
  'aisamaque aisaar aisar aitube alabe alai aoa aumai ausao auzate aiate aim aijalom acube acrabim ' +
  'alameleque alemete alia aleluia alom alom-bacute almodade almom almom-diblataim alus amade amal ' +
  'amana amasai ami amiel amiude amisadai amizabade amoque amoreu ampliato anrao anrafel anzi anabe ' +
  'anarate anamim anameleque anani anatema anem aner anim antotias anube apaim arabe arade arauna arba ' +
  'arde ardom areli aretas argobe ariel arioque aristobulo asael asaias asareel asbel asima asquenaz ' +
  'asna astarote asur asia asiel asquelom asriel assir assurim assom assincrito atara atarote ater atac ' +
  'ataias atlai ava avim avite asalias azanias azareel azarias azaz azazias azeca azgade azmavete azmom ' +
  'azor azricao azuba azur assa abel-bete-maaca abel-maim abel-meola abel-mizraim abel-sitim adi age ' +
  'airao aniao afec aroer arpade arfaxade aruma asnapar atarote-adar aven abia aznote-tabor belem ' +
  'barnabe benjamim babilonia boaz betsaida betel bate-seba betania balaao balaque baal baraque bezalel ' +
  'betuel benaia bete-semes bartimeu bereia belsazar berseba basemate ben-hadade bartolomeu beltesazar ' +
  'baraquias barjesus babel barrabas baruque basa baana barzilai berenice betesda bete-horom bila ' +
  'belial ben-ami baal-zebube baasa barsabas benoni bete-aven bete-fage bete-sea bildade baalate ' +
  'baal-berite baal-gade baal-hamom baal-hermom baali baalim baal-meom baal-peor baal-perazim ' +
  'baal-salisa baal-tamar baal-zefom baara baaseias baque baalate-beer baalis baurim bajite balada ' +
  'baraquel barjonas bealias bealote bebai bequer becorate bedade bedaias beda beer beera beeri beerote ' +
  'beemote beca bela beno beom beor bera beraca berequias beraias berede beri berias berotai besai ' +
  'besodias besor beta betem beter betonim bezeque bezer bicri bidcar bigta bigvai bilea bilga bilsa ' +
  'bina binui birsa bislao bitia bitrom bitinia blasto boanerges boceru boquim boa bozez bosra buci ' +
  'buquias bul buna buni buz buzi baala bama beeliada beer-elim bene-beraque bene-jaaca ben-hail ' +
  'ben-hana benzoete berite berodaque-balada bete-anate bete-araba bete-ara bete-azmavete ' +
  'bete-baal-meom bete-bara bete-biri bete-car bete-dagom bete-diblataim bete-emeque bete-gader ' +
  'bete-gamul bete-aquerem bete-hara beer-laai-roi ben berota betabara bete-ezel bete-lebaote ' +
  'bete-marcabote bete-meom bete-ninra bete-palete bete-pases bete-peor bete-rafa bete-zur beula bezai ' +
  'biziotia boscate caim canaa corinto caifas ciro cafarnaum calebe cedrom cirene cades cornelio core ' +
  'crispo cana cuxe carmelo cilicia cosbi colossos cefas chipre claudia crescente cesar claudio cadmiel ' +
  'calai calvario candace capadocia carquemis caina cala carmi carpo cencreia cloe corazim cristo ' +
  'caftor cam cemos cleofas conias creta cuta coate cabom cabul calcol calne calno camom carcas carsena ' +
  'casifia casluim caldea clauda clemente cnido col-hoze cos carea cades-barneia carcaa carcor carnaim ' +
  'cosa coz cozeba cum cusa-risataim cuza coa colaias chibolete cabzeel ceva davi debora daniel dalila ' +
  'damasco dina dario da dota dorcas demetrio dagom diotrefes derbe dibom demas dura dalmanuta dofca ' +
  'damaris dionisio debir deda diana didimo daberate diblata data decapolis deuteronomio drusila ' +
  'dalaias dalmacia darda deuel diblaim doegue dinaba disa dalfon dana darcom dedanim dibri dicla dilea ' +
  'dimom dabesete decar delaias dibom-gade di-zaabe dimona disom dodanim dodava dodo dara dodai eva ' +
  'elias ester eliseu esdras enoque ezequiel efraim esau emaus efeso eude eutico elifaz eliu eleazar ' +
  'enom eli eglom ebenezer elcana epafras euodia eliezer enos ebal ebede-meleque eden edom egito ' +
  'elimeleque ecrom elao eldade eliabe eliaquim emanuel eneias epafrodito eclesiastes en-gedi efata ' +
  'eufrates ezequias esmirna espanha estevao ebede eber ebiasafe ebrona eder edrei egla eglaim equer ' +
  'elada ela elasa elate el-betel eldaa eleade eleale el-elohe-israel elefe el-hana eliada eliasafe ' +
  'eliasibe eliata elidade eliel elienai eliorefe elica elim elioenai elisa elisama elisafate elisua ' +
  'eliude elizur elasar elcosita elmoda elnaa elnata elom elpaal elteque eltolade elul eluzai elimas ' +
  'elzabade elzafa emins ena en-dor epeneto efa efer eflal efrata efrom er erasto ereque eri esar-hadom ' +
  'eseque esba escol estaol esrom eta ebes ed eliaba elia elifal elifelete en-eglaim en-ganim en-hada ' +
  'en-hazor en-mispate en-rimom en-rogel en-semes en-tapua era esa estemoa etanim etbaal etiopia etna ' +
  'etni eubulo eunice evi evil-merodaque esbom ezel esem eser eziom-geber ezri estaquis estefanas ' +
  'eli,_eli:eli-eli elom-bete-hana efes-damim epicureu esbaal esli exodo filipe felix farao febe ' +
  'filemom filadelfia festo filipos fineias fenicia frigia fares fortunato fara farfar fileto filologo ' +
  'flegonte fua ficol filisteus fariseus figelo fanuel filacterios gabriel gideao golias gamaliel ' +
  'getsemani galacia golgota gaza gileade gade gomorra gerizim gerson gibeao giom gate geazi gibea ' +
  'gilgal gaio gemarias gezer gogue genesis girgaseus gaal gaas gabata galileia galio gedalias ' +
  'gadarenos galeede genezare gibetom gesur gilboa gomer gosem gadi gadiel galim gate-rimom geba gerar ' +
  'gergeseus gola gabai galal gamul garebe garmita gata gazabar gazer gazez gazao gebal geber gebim ' +
  'geder gederotaim gelilote gamali genubate gera geter geuel gia gibbar gidel gideoni gilalai gilo ' +
  'ginzo ginate gispa gate-hefer gitim geteus goa gobe goza gudgoda guni gur gamaditas gur-baal hebrom ' +
  'herodes habacuque hulda hermom hazael hama horebe hazor heber hadade hiram hete husai hananias hilel ' +
  'hefziba hamor hadasa hagite hamutal hara hagabe hacufe hacalias hagias hamate havila hebreus hesbom ' +
  'hadade-ezer hanameel hanani hanum hema hermas hilquias hosana hegai hermogenes herodiao hidequel ' +
  'hierapolis hinom hobabe himeneu haastari habaias habazinias habor hacmoni hadadrimom hadar hacoz ' +
  'hadide hadlai hadorao hadraque hala hagari halul hacata haquila halaque hali haloes hamate-zoba ' +
  'hamedata hameleque hamom hamona hamom-gogue hamote hamul hana hananeel hanes haniel hemor hanatom ' +
  'hafaraim harada harbona harefe haraias harur harim harnefer harode harosete harsa harum harumafe ' +
  'harufita harus hasadias hasabias hasabna hasem hasube hasuba hasum hasufa hasra hataque hatate ' +
  'hatita hatil hatus hazaias hazarmavete hazelelponi hazo hela heleque helem helefe heles helom hena ' +
  'henadade hefer heres hetlom hesrai hezrom hidai haras haura havote-jair hazar-adar hazar-ena ' +
  'hazar-gada hazar-sual hazar-susa hazerote hazezom-tamar helcate-hazurim hesmom hiel hira heteu ' +
  'heveus hisquias hoba hod hodaias hodes hogla hoao holom hor horao horem hor-hagidgade hori horeus ' +
  'horma horonaim hosa hosaias hosama hotao hotir hucoque hul hufao hupim hur hurao husa hatifa ' +
  'hazer-haticom helba helbom heldai helebe hem hezir higaion hilem homa horonita huri husatita husim ' +
  'huzabe isaque israel isaias ismael isabel isbosete icabode iconio itamar idumeia iscariotes issacar ' +
  'ilirico ira ijom ido itiel ibsa igal ibleao imer ismaias itureia ibri ibneias idala igdalias india ' +
  'isca italia imla ibar ije-abarim inri isbi-benobe isua itai itreao izar iim iques imna irade irijas ' +
  'irpeel isbaque itma idbas igeal imra ifedeias itra iri ir-semes isi issias isma ismerai isode ispa ' +
  'iste-tobe ismaquias izri isui ita-cazim iva izraias iram ir imanuel jaco jesus jerusalem jonas jose ' +
  'jeremias joao josue juda jezabel judas jesse joel jonatas josias jerico jordao jabes jafe jairo ' +
  'jabal jubal joabe jeu jeroboao joacaz jeconias joaquim jotao jael jemima jetro joana josafa julia jo ' +
  'judite julio jaaca jaala jaaziel jabeze jabim jabneel jaquim jarede jasom java jebuseu jedidias ' +
  'jeova jerubaal jope jaboque jadua jaleel jamim janes jafia jarmute jaser jebus jedida jedutum ' +
  'jegar-saaduta jerameel jerusa jeter jetur joquebede jocsa judeia junia jair jambres jasobeao jatir ' +
  'jedaias jediael jeiel jeoiada jeorao jeoseba jeozadaque jefone jera jeremote jeroao jerubesete joas ' +
  'jobabe joede joiaribe jocta jonadabe jorao juta jaacoba jaalam jaanai jaasau jaasiel jaazanias jaaza ' +
  'jada jadau jagur jaate jadiel jado jamai jazeel jecameao jalom jamleque janoa janum jaflete jara ' +
  'jarebe jaresias jaribe jarva jasem jemuel jasube jasiel jatniel jeova-sama jaziz jearim jeaterai ' +
  'jeberequias jecamias jecolias jedeias jediel jeezer jeleleel jedias jeezquel jeias jeisquias jeoada ' +
  'jeozabade jeoanan jeoiaquim jeoiaribe jeonata jeova-jire jeova-nissi jeova-salom jeova-zidquenu jaca ' +
  'jaza jaazias jeuba jeucal jeudi jeudias jeus jecabzeel jecutiel jeremai jerias jeribai jeriel ' +
  'jerimote jeriote jeruel jesaias jesebeabe jeser jesimom jesoaias jesias jesimiel jesui jetete jetla ' +
  'jeuel jezanias jezer jezias jezoar jezraias jibsam jidlafe jimna jifta jiftael joa joela joezer ' +
  'jogbea jogli jona jora jorim josabade josa josavias josbecasa josibias josifias jotbata jozacar ' +
  'jucal jupiter jusabe-hesede jeoas jerede jocdeao joquim jocmeao jocneao jesisai jeuz levi lucas ' +
  'lazaro lia lameque lo laodiceia lidia laquis listra loide licaonia libna libano labao lisias lino ' +
  'lode lais lapidote lemuel lo-ami lael laai-roi laada laade lucio lebeu libia lo-ruama laema lami ' +
  'laseia leca lesem letusim lisanias lucifer luz lebona laam laemi leabim libni lota lud lada lasa ' +
  'lebaote leumim lubim luite lei moises maria miqueias marta mateus miria mefibosete manasses ' +
  'mardoqueu malaquias marcos midia moabe maaca maquir mical mesac merari milca matias matusalem ' +
  'melquisedeque misael maalaleel maadai maadias maasias macedonia macpela madalena magogue maanaim ' +
  'maqueda malco mamom manre manoa maranata megido mesopotamia messias micaias micmas mileto mizpa ' +
  'moloque moria maacati maai maale-acrabim maarate maasiai maate maaz macbena maqui macnadebai madai ' +
  'madia madmena madom magbis magdala magdiel magor-missabibe magpias maalate mali maane-da maarai ' +
  'maaziote maer-salal-has-baz malcao malquias malquiel malote maluque manaem maom mara marala maresa ' +
  'marote marsena masal masreca massa matrede matri mata matanias matata matatias mea meara mebunai ' +
  'medade meda medeba meetabel meida meir meujael meuma mecona melatias melea melita menfis memuca ' +
  'menaem mena mene meonenim mefaate merabe meraiote mercurio merede meremote meres meriba merom ' +
  'meronotita meroz meseque meselemias maquelote mejarcao melqui malquisua meleque meribe-baal ' +
  'merodaque metusael meunim mezaabe miamim mibar mibsao mibzar micmetate micri midim migdal-el ' +
  'migdal-gade migdol migrom miclote milalai milcom milo miniamim mini misal misa misma mismana mitca ' +
  'mitnita mitredate mitilene mizraim miza mnason molada molide more mupim musi misia maavita ' +
  'manaatitas merodaque-balada mesa mesezabeel mesilemite mesulao mesobaita metegue-ama misraeus mispar ' +
  'misrefote-maim mosera moza mira noe nazare natanael neemias nicodemos naama ninive naftali nata ' +
  'nabucodonosor naum naasom nabal naim neri nabote nereu nefegue nod nacor nadabe nebo noemi naara ' +
  'nacom naa naarai narciso nazareno neapolis nebuzarada nabaiote naas naor naiote neco neusta nicanor ' +
  'ninrode nebate ner nergal nicolau nicolaitas nicopolis nisa nisroque nage naaliel naalal naam ' +
  'neelamita naate naabi nafis nason nata-meleque nea nearias nebai nebalate nedabias neginote ' +
  'nebusazba neum neiel necoda nemuel nefisesim neftoa nergal-sarezer nerias netanias netinins nezias ' +
  'nezibe nibaz nibsa ninfas nodab niger ninrim ninsi noadia noba nobe nofe noga num nofa noa obadias ' +
  'oseias obede onesimo ofir onri orfa otniel ogue obede-edom ona onesiforo obal ofra ooliabe omar ' +
  'ocozias ooliba oola oolibama odede omega obil ocra ozem ozni obote oade olimpas omri oel ofel ofni ' +
  'orebe orna otni ono om paulo pedro pilatos priscila pergamo patmos penuel penina potifar persia ' +
  'ponto pisidia pafos pasur peor pitom peca publio perside pada-ara pisga pelegue pisom paltiel ' +
  'paate-moabe paai paarai palestina panfilia para peniel pagiel palu parmenas patara pedaias ' +
  'pentecostes perizeus poncio patros patrobas perga petuel pi-hairote potifera procoro puteoli padom ' +
  'palal palti parbar parmasta parnaque paros parsandata parua pasaque pas-damim pasea peda-zur pecaias ' +
  'pecode pelaias pelalias pelatias peletitas perazim peres perez perez-uza perida petaias peultai ' +
  'pi-besete pinom pirao piratom poquerete porata prisca pudente pul punom pur putiel pelonita pura ' +
  'puvitas quirino quis quetura quedorlaomer quebar quiliom querite quisom quenaz quiriate-jearim ' +
  'quemuel quiriate-arba quiriate-sefer quedar quezia queriote quitim quesede quibrote-hataava quidom ' +
  'quima quedema quedemote queelata:queeelata quelaias quarto quenitas quenizeus queren-hapuque quelita ' +
  'queros queziz quibzaim quina quir quiriataim quisi quenani quenanias quesil quesulote quios quisleu ' +
  'quislom quiriate-baal quedmoneus quir-haresete quiriate-huzote quiriate-sana quisiom quitlis quitrom ' +
  'quelal quelube quelui quelubai quemarins quenaana quefira quera queretins quiriate quiriate-arim ' +
  'quilmade quislote-tabor quileabe raquel rute roboao rebeca ruben raabe roma rama rodes reuel rimom ' +
  'ramote rufo rispa ribla rode recabe refaim ramatem-zofim raba refidim remalias reuma raama raamias ' +
  'rabi radai rab-mague rab-saris raca ramate-lei racate ramias reaias reobe ruama reum rezim regio rao ' +
  'reba regem-meleque reobote refa rafael reu rifate ragau raguel raao racom ramate ramate-mizpa rafa ' +
  'reelaias regem reabias rezom requem remom refaias resem rezefe rab-saque racal remfa resa ribai rina ' +
  'rissa ritma rogelim roga romanti-ezer romano ros ruma salomao samuel sara sansao saul samaria siao ' +
  'simao safira siquem sodoma sardes silas senaqueribe seraias sadraque seba sete silo salome salem ' +
  'simeao sinai saalabim saalim saafe saaraim sabaote saduceus salamina sambalate salatiel samotracia ' +
  'sarai satanas seir seleucia sergio silvano sadoque salmom samos sarom serafins salmaneser sifra ' +
  'sisaque sabta sabteca sacar sala salca salai salma samla sanedrim sansana safe safir sargom saride ' +
  'sarsequim saruque sabeus sarepta sebate secaca secu segube sela sela-hamalequote selede semaquias ' +
  'semaias semei senaa sene saalbim saasgaz sabetai saquias sage salisa salum samlai semarias semer ' +
  'sangar samute samir sama samai samote sanserai safa safate sarar sarezer sasai sasaque searias ' +
  'sebanias sebarim seber sebna sebuel secanias sedeur selemias selefe seles selomi sema semeber semida ' +
  'seminite semiramote senazar senir sem sen sefatias sefi sefo sefufa serebias sesaque sesai sesa ' +
  'sesbazar seva sibma sicrom silqui silem silsa simeia simei simrate simsai sinri sinabe sinar sifi ' +
  'sisa sitrai sitim siza soa sobabe sobaque sobai sobal sobeque soco sitri soao somer sofaque sofa sua ' +
  'sual subael suao sulamita sunem suni sefar samua save sefarade sefarvaim seom serede setar sevene ' +
  'sibecai sicar sidim sidom sinim sintique siom sior siracusa sisera sitna siva sodi sopatro sostenes ' +
  'sucote sur susa susana sutela sereditas seorim serugue setur saalbonita samede sear-jasube ' +
  'setar-bozenai sigaiom sior-libnate simom sosanim supim sia sigionote sipai sismai soferete soreque ' +
  'sotai sucote-benote susi timoteo tito tiro tiago tome tabor tessalonica tabita tarso tamar tera ' +
  'tercio tirza tola tiquico teofilo tarsis tirano tabeera tadeu tecoa tiberio troade taa:taan taanaque ' +
  'taate taas talita-cumi tamuz tarta tebete tadmor tafnes tatenai tel-abibe terafim tertulo tiatira ' +
  'tobias teudas tumim tiberiades tidal tiglate-pileser timeu timom tubalcaim tabate tabeal tabrimom ' +
  'talmai tama taneumete tafate tapua tequel tarala tarea tarpeleus tartaque teba tebalias teina ' +
  'taanate-silo taapenes taarea tela telasar telem tel-harsa tel-mela tema tetrarca tebes tibate tibni ' +
  'ticva tilom timna tifsa tiraca tiria tirsata tesbita toa tobe toquem togarma tou toi tolade tofel ' +
  'tofete traconites trofimo trifena trifosa tara timnate-heres tobadonias tubal timnate urias uzias ' +
  'urim uz ur uri uriel uza uziel utai ufaz uzi ulai ucal ulao uzal uel urbano ula uzem-seera uni ' +
  'ufarsim uzai vasti vasni vofsi vaizata vanias zacarias zorobabel zaqueu zedequias zipora zebedeu ' +
  'zilpa zebulom zofar zadoque zila zefanias zera zeba zelofeade zif zuzins zicri zaana zafnate-paneia ' +
  'zeruia ziclag zoar zaanaim zaava zabade zabai zanoa zara zarefate zeboim zacur zalmuna zanzumim ' +
  'zebul zeebe zelote zenas ziba zalmom zalmona zareta zebadias zeres zibeao zinra zim zabdi zacai zaa ' +
  'zair zalafe zatu zaza zebina zebuda zedade zela zeleque zelza zemaraim zemira zefate zarea zarede ' +
  'zefo zer zeraias zeredata zeror zerua zetar zia zibia zidim zidquias ziltai zima zina zifrom zipor ' +
  'zis zoa zoba zoelete zoete zofa zofim zora zur zuriel zurisadai zufe zive zior ';

let mapa: Map<string, string> | null = null;

function mapaIndice(): Map<string, string> {
  if (mapa) return mapa;
  mapa = new Map();
  for (const entrada of INDICE.split(' ')) {
    if (!entrada) continue;
    const separador = entrada.indexOf(':');
    if (separador === -1) {
      mapa.set(entrada.replace(/_/g, ' '), entrada);
    } else {
      mapa.set(
        entrada.slice(0, separador).replace(/_/g, ' '),
        entrada.slice(separador + 1),
      );
    }
  }
  return mapa;
}

/** Sem acento e minúsculo, igual ao `normalizarNome` da base. */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Id do verbete do nome tocado, ou null. Mesma regra de sempre:
 * forma portuguesa do verbete, com inicial maiúscula — palavra
 * comum minúscula ("lo", "lia", "sara") não é nome.
 */
export function reconhecerIdNomeNoTexto(palavra: string): string | null {
  const limpa = palavra.trim();
  if (!limpa) return null;
  const inicial = limpa.charAt(0);
  if (inicial !== inicial.toUpperCase() || inicial === inicial.toLowerCase()) {
    return null;
  }
  return mapaIndice().get(normalizar(limpa)) ?? null;
}
