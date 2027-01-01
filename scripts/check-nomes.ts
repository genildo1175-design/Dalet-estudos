/**
 * Prova do DALET | NOMES lote 1 + blocos 2 a 24 + redesign
 * (21 dez 2026): sem banner verde grande; ao abrir, só os nomes
 * (índice A–Z, busca com/sem acento, filtro por tipo, sem
 * significado na lista); tocar num nome abre o verbete completo
 * (selo de tradução por IA, original/Strong, referências
 * clicáveis, vínculos sem duplicar Personagens/Genealogias/Povos/
 * Atlas/Strong/busca), igual na página, no painel e na folha
 * sobre o texto bíblico; nome reconhecido tocado no texto abre o
 * verbete completo sem quebrar o toque no número Strong nem o da
 * palavra comum. Amostra verificável de Hitchcock (1869/1874,
 * domínio público). Cobertura declarada: fechamento da fonte — todos os nomes
 * com forma portuguesa segura; remissões, variantes e inseguros fora.
 *
 * Roda com `npx tsx scripts/check-nomes.ts`.
 */
import { readFileSync } from 'node:fs';
import {
  LETRAS_NOMES,
  buscarNomes as buscarNomesBase,
  carregarNomes,
  letraDoVerbete,
  nomesNoTexto as nomesNoTextoBase,
  reconhecerNomeNoTexto as reconhecerNomeBase,
} from '../src/dalet/nomes/nomesData';

// Base no servidor (29 dez 2026): prova sem navegador lê o JSON público.
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (async (entrada: string | URL | Request, init?: RequestInit) => {
  const url = typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
  if (url.startsWith('/dados/')) {
    return new Response(readFileSync(`public${url}`, 'utf8'), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return fetchOriginal(entrada as never, init);
}) as typeof fetch;
const NOMES_AMOSTRA = await carregarNomes();
const buscarNomes = (termo: string) => buscarNomesBase(termo, NOMES_AMOSTRA);
const reconhecerNomeNoTexto = (palavra: string) =>
  reconhecerNomeBase(palavra, NOMES_AMOSTRA);
const nomesNoTexto = (
  versiculos: readonly { number: number; text: string }[],
) => nomesNoTextoBase(versiculos, NOMES_AMOSTRA);
import { reconhecerIdNomeNoTexto } from '../src/dalet/nomes/nomesIndiceLeve';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks';

let falhas = 0;
function check(rotulo: string, ok: boolean) {
  if (!ok) {
    falhas += 1;
    console.error(`FALHA: ${rotulo}`);
  }
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

// Amostra: tamanho, ids únicos, campos obrigatórios.
check('2396 verbetes (fechamento: 2305 até o bloco 52 + 44 do bloco 53 + 47 do bloco 54)', NOMES_AMOSTRA.length === 2396);
const idsBloco2 = ['abel','ana','babilonia','boaz','caifas','ciro','dalila','damasco','eliseu','esdras','febe','filemom','gamaliel','getsemani','habacuque','hulda','ismael','isabel','jeremias','joao','josue','lazaro','lia','marta','mateus','neemias','nicodemos','obede','onesimo','priscila','pergamo','quis','quetura','rebeca','ruben','sansao','saul','tiago','tome','urim','uz','vasni','zedequias','zipora'];
check('bloco 2 com 44 verbetes', idsBloco2.length === 44);
for (const id of idsBloco2) {
  check(`bloco 2 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco3 = ['abigail','absalao','betsaida','betel','cafarnaum','calebe','dina','dario','enoque','ezequiel','filadelfia','festo','galacia','golgota','hermom','hazael','isbosete','icabode','juda','jezabel','judas','lameque','lo','miria','mefibosete','naama','ninive','ofir','onri','patmos','penuel','quedorlaomer','quebar','raabe','roma','samaria','siao','tabor','tessalonica','ur','uri','vofsi','zebedeu','zilpa'];
check('bloco 3 com 44 verbetes', idsBloco3.length === 44);
for (const id of idsBloco3) {
  check(`bloco 3 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco4 = ['aser','andre','amos','bate-seba','betania','cedrom','cirene','da','dota','efraim','esau','filipos','fineias','gaza','gileade','hama','horebe','iconio','itamar','jesse','joel','jonatas','laodiceia','lidia','manasses','mardoqueu','naftali','nata','orfa','otniel','penina','potifar','quiliom','querite','rama','rodes','simao','safira','tabita','tarso','uriel','uza','zebulom','zofar'];
check('bloco 4 com 44 verbetes', idsBloco4.length === 44);
for (const id of idsBloco4) {
  check(`bloco 4 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco5 = ['ananias','apolo','asafe','balaao','balaque','cades','cornelio','dorcas','demetrio','emaus','efeso','fenicia','frigia','gade','gomorra','hazor','heber','idumeia','iscariotes','josias','jerico','jordao','laquis','listra','malaquias','marcos','nabucodonosor','naum','ogue','obede-edom','persia','ponto','quisom','quenaz','reuel','rimom','siquem','sodoma','tamar','tera','uziel','utai','zadoque','zila'];
check('bloco 5 com 44 verbetes', idsBloco5.length === 44);
for (const id of idsBloco5) {
  check(`bloco 5 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco6 = ['abimeleque', 'aca', 'alexandre', 'baal', 'baraque', 'core', 'crispo', 'dagom', 'diotrefes', 'eude', 'eutico', 'fares', 'fortunato', 'gerizim', 'gerson', 'hadade', 'hiram', 'issacar', 'ilirico', 'jabes', 'jafe', 'jairo', 'loide', 'licaonia', 'midia', 'moabe', 'naasom', 'nabal', 'ona', 'onesiforo', 'pisidia', 'pafos', 'quiriate-jearim', 'quemuel', 'ramote', 'rufo', 'sardes', 'silas', 'tercio', 'tirza', 'ufaz', 'uzi', 'zefanias', 'zera'];
check('bloco 6 com 44 verbetes', idsBloco6.length === 44);
for (const id of idsBloco6) {
  check(`bloco 6 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco7 = ['abner', 'acaia', 'adonias', 'bezalel', 'betuel', 'cana', 'cuxe', 'derbe', 'dibom', 'elifaz', 'eliu', 'fara', 'farfar', 'gibeao', 'giom', 'hete', 'husai', 'ira', 'ijom', 'jabal', 'jubal', 'joabe', 'libna', 'libano', 'maaca', 'maquir', 'naim', 'neri', 'obal', 'ofra', 'pasur', 'peor', 'quiriate-arba', 'quiriate-sefer', 'rispa', 'ribla', 'senaqueribe', 'seraias', 'tola', 'tiquico', 'ulai', 'ucal', 'zeba', 'zelofeade'];
check('bloco 7 com 44 verbetes', idsBloco7.length === 44);
for (const id of idsBloco7) {
  check(`bloco 7 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco8 = ['acabe', 'aquila', 'asa', 'benaia', 'bete-semes', 'carmelo', 'cilicia', 'demas', 'dura', 'eleazar', 'enom', 'fileto', 'filologo', 'gate', 'geazi', 'hananias', 'himeneu', 'ido', 'itiel', 'jeu', 'jeroboao', 'joacaz', 'labao', 'lisias', 'mical', 'mesac', 'nabote', 'nereu', 'ooliabe', 'omar', 'pitom', 'peca', 'quedar', 'quezia', 'rode', 'recabe', 'sadraque', 'seba', 'teofilo', 'tarsis', 'ulao', 'uzal', 'zif', 'zuzins'];
check('bloco 8 com 44 verbetes', idsBloco8.length === 44);
for (const id of idsBloco8) {
  check(`bloco 8 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco9 = ['abiatar', 'aitofel', 'amnom', 'bartimeu', 'bereia', 'cosbi', 'colossos', 'dalmanuta', 'dofca', 'eli', 'eglom', 'flegonte', 'fua', 'gibea', 'gilgal', 'hefziba', 'hamor', 'ibsa', 'igal', 'jeconias', 'joaquim', 'jotao', 'lino', 'lode', 'merari', 'milca', 'nefegue', 'nod', 'ocozias', 'ooliba', 'publio', 'perside', 'queriote', 'quitim', 'refaim', 'ramatem-zofim', 'sete', 'silo', 'tirano', 'tabeera', 'uel', 'urbano', 'zicri', 'zaana'];
check('bloco 9 com 44 verbetes', idsBloco9.length === 44);
for (const id of idsBloco9) {
  check(`bloco 9 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco10 = ['abednego', 'abisague', 'acsa', 'belsazar', 'berseba', 'cefas', 'chipre', 'damaris', 'dionisio', 'ebenezer', 'elcana', 'ficol', 'filisteus', 'gaio', 'gemarias', 'hadasa', 'hagite', 'ibleao', 'imer', 'jael', 'jemima', 'jetro', 'lais', 'lapidote', 'matias', 'matusalem', 'nacor', 'nadabe', 'oola', 'oolibama', 'pada-ara', 'pisga', 'quesede', 'quibrote-hataava', 'raba', 'refidim', 'salome', 'salem', 'tadeu', 'tecoa', 'ula', 'uzem-seera', 'zafnate-paneia', 'zeruia'];
check('bloco 10 com 44 verbetes', idsBloco10.length === 44);
for (const id of idsBloco10) {
  check(`bloco 10 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco11 = ['amom', 'anatote', 'arimateia', 'basemate', 'ben-hadade', 'claudia', 'crescente', 'debir', 'deda', 'epafras', 'euodia', 'fariseus', 'figelo', 'gezer', 'gogue', 'hamutal', 'hara', 'ismaias', 'itureia', 'joana', 'josafa', 'julia', 'lemuel', 'lo-ami', 'melquisedeque', 'misael', 'nebo', 'noemi', 'odede', 'omega', 'pelegue', 'pisom', 'quidom', 'quima', 'remalias', 'reuma', 'simeao', 'sinai', 'tiberio', 'troade', 'uni', 'ufarsim', 'ziclag', 'zoar'];
check('bloco 11 com 44 verbetes', idsBloco11.length === 44);
for (const id of idsBloco11) {
  check(`bloco 11 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco12 = ['abadom', 'aba', 'agripa', 'abana', 'bartolomeu', 'beltesazar', 'cesar', 'claudio', 'diana', 'didimo', 'eliezer', 'enos', 'fanuel', 'filacterios', 'genesis', 'girgaseus', 'hagabe', 'hacufe', 'ibri', 'ibneias', 'jo', 'judite', 'julio', 'lael', 'laai-roi', 'maalaleel', 'maadai', 'naara', 'nacom', 'obil', 'ocra', 'paltiel', 'paate-moabe', 'quedema', 'quedemote', 'raama', 'raamias', 'saalabim', 'saalim', 'taan', 'taanaque', 'uzai', 'zaanaim', 'zaava'];
check('bloco 12 com 44 verbetes', idsBloco12.length === 44);
for (const id of idsBloco12) {
  check(`bloco 12 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco13 = ['abarim', 'abdom', 'abdeel', 'abdi', 'abdiel', 'baraquias', 'barjesus', 'cadmiel', 'calai', 'daberate', 'diblata', 'ebal', 'ebede-meleque', 'gaal', 'gaas', 'hacalias', 'hagias', 'idala', 'igdalias', 'jaaca', 'jaala', 'jaaziel', 'jabeze', 'jabim', 'laada', 'laade', 'maadias', 'maasias', 'naa', 'naarai', 'ozem', 'ozni', 'paai', 'paarai', 'queeelata', 'quelaias', 'rabi', 'radai', 'saafe', 'saaraim', 'taate', 'taas', 'zabade', 'zabai'];
check('bloco 13 com 44 verbetes', idsBloco13.length === 44);
for (const id of idsBloco13) {
  check(`bloco 13 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco14 = ['abrao', 'acaz', 'amaleque', 'antioquia', 'apocalipse', 'babel', 'barrabas', 'calvario', 'candace', 'data', 'decapolis', 'eden', 'edom', 'gabata', 'galileia', 'hamate', 'havila', 'india', 'isca', 'jabneel', 'jaquim', 'jarede', 'jasom', 'java', 'lucio', 'lebeu', 'macedonia', 'macpela', 'narciso', 'nazareno', 'obote', 'oade', 'palestina', 'panfilia', 'quarto', 'quenitas', 'rab-mague', 'rab-saris', 'sabaote', 'saduceus', 'talita-cumi', 'tamuz', 'zanoa', 'zara'];
check('bloco 14 com 44 verbetes', idsBloco14.length === 44);
for (const id of idsBloco14) {
  check(`bloco 14 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco15 = ['ararate', 'asdode', 'assuero', 'atalia', 'azazel', 'baruque', 'basa', 'capadocia', 'carquemis', 'deuteronomio', 'drusila', 'egito', 'elimeleque', 'galio', 'gedalias', 'hebreus', 'hesbom', 'italia', 'imla', 'jebuseu', 'jedidias', 'jeova', 'jerubaal', 'jope', 'libia', 'lo-ruama', 'madalena', 'magogue', 'neapolis', 'nebuzarada', 'olimpas', 'omri', 'para', 'peniel', 'quenizeus', 'queren-hapuque', 'raca', 'ramate-lei', 'salamina', 'sambalate', 'tarta', 'tebete', 'zarefate', 'zeboim'];
check('bloco 15 com 44 verbetes', idsBloco15.length === 44);
for (const id of idsBloco15) {
  check(`bloco 15 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco16 = ['abias', 'abisai', 'abiu', 'adoni-zedeque', 'adulao', 'baana', 'barzilai', 'caina', 'cala', 'dalaias', 'dalmacia', 'ecrom', 'elao', 'gadarenos', 'galeede', 'hadade-ezer', 'hanameel', 'ibar', 'ije-abarim', 'jaboque', 'jadua', 'jaleel', 'jamim', 'janes', 'laema', 'lami', 'maanaim', 'maqueda', 'nabaiote', 'naas', 'oel', 'ofel', 'pagiel', 'palu', 'quelita', 'queros', 'racate', 'ramias', 'salatiel', 'samotracia', 'tadmor', 'tafnes', 'zacur', 'zalmuna'];
check('bloco 16 com 44 verbetes', idsBloco16.length === 44);
for (const id of idsBloco16) {
  check(`bloco 16 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco17 = ['agabo', 'agague', 'aias', 'aicao', 'aimaas', 'berenice', 'betesda', 'carmi', 'carpo', 'darda', 'deuel', 'eldade', 'eliabe', 'genezare', 'gibetom', 'hanani', 'hanum', 'inri', 'isbi-benobe', 'jafia', 'jarmute', 'jaser', 'jebus', 'jedida', 'laseia', 'leca', 'malco', 'mamom', 'naor', 'naiote', 'ofni', 'orebe', 'parmenas', 'patara', 'queziz', 'quibzaim', 'reaias', 'reobe', 'sarai', 'satanas', 'tatenai', 'tel-abibe', 'zanzumim', 'zebul'];
check('bloco 17 com 44 verbetes', idsBloco17.length === 44);
for (const id of idsBloco17) {
  check(`bloco 17 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco18 = ['amarias', 'amasa', 'amoz', 'anas', 'andronico', 'bete-horom', 'bila', 'cencreia', 'cloe', 'diblaim', 'doegue', 'eliaquim', 'emanuel', 'gesur', 'gilboa', 'hema', 'hermas', 'isua', 'itai', 'jedutum', 'jegar-saaduta', 'jerameel', 'jerusa', 'jeter', 'lesem', 'letusim', 'manre', 'manoa', 'neco', 'neusta', 'orna', 'otni', 'pedaias', 'pentecostes', 'quina', 'quir', 'reobote', 'reum', 'seir', 'seleucia', 'terafim', 'tertulo', 'zeebe', 'zelote'];
check('bloco 18 com 44 verbetes', idsBloco18.length === 44);
for (const id of idsBloco18) {
  check(`bloco 18 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco19 = ['antipas', 'antipatris', 'apeles', 'afia', 'arquelau', 'asenate', 'belial', 'ben-ami', 'corazim', 'cristo', 'dinaba', 'disa', 'eneias', 'epafrodito', 'gomer', 'gosem', 'hilquias', 'hosana', 'itreao', 'izar', 'jetur', 'joquebede', 'jocsa', 'judeia', 'junia', 'lisanias', 'lucifer', 'maranata', 'megido', 'nicanor', 'ninrode', 'ono', 'perizeus', 'poncio', 'quiriataim', 'quisi', 'rezim', 'regio', 'sergio', 'silvano', 'tiatira', 'tobias', 'zenas', 'ziba'];
check('bloco 19 com 44 verbetes', idsBloco19.length === 44);
for (const id of idsBloco19) {
  check(`bloco 19 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco20 = ['aceldama', 'aquis', 'ada', 'agur', 'ai', 'alfeu', 'baal-zebube', 'baasa', 'caftor', 'cam', 'dalfon', 'dana', 'eclesiastes', 'en-gedi', 'gadi', 'gadiel', 'hegai', 'hermogenes', 'iim', 'iques', 'jair', 'jambres', 'jasobeao', 'jatir', 'jedaias', 'jediael', 'luz', 'lebona', 'mesopotamia', 'messias', 'nebate', 'ner', 'patros', 'patrobas', 'quenani', 'quenanias', 'rao', 'reba', 'sadoque', 'salmom', 'teudas', 'tumim', 'zalmom', 'zalmona'];
check('bloco 20 com 44 verbetes', idsBloco20.length === 44);
for (const id of idsBloco20) {
  check(`bloco 20 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 20 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco21 = ['amazias', 'aminadabe', 'amitai', 'anaque', 'anticristo', 'apolonia', 'barsabas', 'benoni', 'cemos', 'cleofas', 'darcom', 'dedanim', 'efata', 'eufrates', 'galim', 'gate-rimom', 'herodiao', 'hidequel', 'imna', 'irade', 'jeiel', 'jeoiada', 'jeorao', 'jeoseba', 'jeozadaque', 'jefone', 'laam', 'laemi', 'micaias', 'micmas', 'nergal', 'nicolau', 'perga', 'petuel', 'quesil', 'quesulote', 'regem-meleque', 'ruama', 'samos', 'sarom', 'tiberiades', 'tidal', 'zareta', 'zebadias'];
check('bloco 21 com 44 verbetes', idsBloco21.length === 44);
for (const id of idsBloco21) {
  check(`bloco 21 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 21 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco22 = ['apoliom', 'arabia', 'ara', 'arquipo', 'areopago', 'aristarco', 'bete-aven', 'bete-fage', 'conias', 'creta', 'dibri', 'dicla', 'ezequias', 'esmirna', 'geba', 'gerar', 'hierapolis', 'hinom', 'irijas', 'irpeel', 'jera', 'jeremote', 'jeroao', 'jerubesete', 'joas', 'jobabe', 'leabim', 'libni', 'mileto', 'mizpa', 'nicolaitas', 'nicopolis', 'pi-hairote', 'potifera', 'quios', 'quisleu', 'refa', 'rafael', 'serafins', 'salmaneser', 'tiglate-pileser', 'timeu', 'zeres', 'zibeao'];
check('bloco 22 com 44 verbetes', idsBloco22.length === 44);
for (const id of idsBloco22) {
  check(`bloco 22 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 22 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco23 = ['armagedom', 'arnom', 'artaxerxes', 'artemas', 'assiria', 'augusto', 'bete-sea', 'bildade', 'cuta', 'coate', 'dilea', 'dimom', 'espanha', 'estevao', 'gergeseus', 'gola', 'hobabe', 'hilel', 'isbaque', 'itma', 'joede', 'joiaribe', 'jocta', 'jonadabe', 'jorao', 'juta', 'lota', 'lud', 'moloque', 'moria', 'nisa', 'nisroque', 'procoro', 'puteoli', 'quislom', 'quiriate-baal', 'reu', 'rifate', 'sifra', 'sisaque', 'timom', 'tubalcaim', 'zinra', 'zim'];
check('bloco 23 com 44 verbetes', idsBloco23.length === 44);
for (const id of idsBloco23) {
  check(`bloco 23 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 23 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco24 = ['abagta', 'abda', 'abi', 'abi-albom', 'abiasafe', 'abibe', 'baalate', 'baal-berite', 'cabom', 'cabul', 'dabesete', 'decar', 'ebede', 'eber', 'gabai', 'galal', 'haastari', 'habaias', 'idbas', 'igeal', 'jaacoba', 'jaalam', 'jaanai', 'jaasau', 'jaasiel', 'jaazanias', 'lada', 'lasa', 'maacati', 'maai', 'nage', 'naaliel', 'padom', 'palal', 'quedmoneus', 'quir-haresete', 'ragau', 'raguel', 'sabta', 'sabteca', 'tabate', 'tabeal', 'zabdi', 'zacai'];
check('bloco 24 com 44 verbetes', idsBloco24.length === 44);
for (const id of idsBloco24) {
  check(`bloco 24 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 24 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco25 = ['aava', 'abida', 'abiel', 'abiezer', 'abiail', 'abilene', 'baal-gade', 'baal-hamom', 'calcol', 'calne', 'delaias', 'dibom-gade', 'ebiasafe', 'ebrona', 'gamul', 'garebe', 'habazinias', 'habor', 'imra', 'ifedeias', 'jaaza', 'jada', 'jadau', 'jagur', 'jaate', 'jadiel', 'lebaote', 'leumim', 'maale-acrabim', 'maarate', 'naalal', 'naam', 'palti', 'parbar', 'quiriate-huzote', 'quiriate-sana', 'raao', 'racom', 'sacar', 'sala', 'tabrimom', 'talmai', 'zaa', 'zair'];
check('bloco 25 com 44 verbetes', idsBloco25.length === 44);
for (const id of idsBloco25) {
  check(`bloco 25 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 25 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco26 = ['abimael', 'abinadabe', 'abinoao', 'abirao', 'abisalao', 'abisua', 'baal-hermom', 'baali', 'calno', 'camom', 'di-zaabe', 'dimona', 'eder', 'edrei', 'garmita', 'gata', 'hacmoni', 'hadadrimom', 'itra', 'iri', 'jado', 'jamai', 'jazeel', 'jecameao', 'jalom', 'jamleque', 'lubim', 'luite', 'maasiai', 'maate', 'neelamita', 'naate', 'parmasta', 'parnaque', 'quisiom', 'quitlis', 'ramate', 'ramate-mizpa', 'salca', 'salai', 'tama', 'taneumete', 'zalafe', 'zatu'];
check('bloco 26 com 44 verbetes', idsBloco26.length === 44);
for (const id of idsBloco26) {
  check(`bloco 26 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 26 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 26 fecha L com 52 verbetes (Ladã a Luíte são os últimos nomes seguros da letra)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53);
const idsBloco27 = ['abisur', 'abital', 'abitube', 'abiude', 'acade', 'aco', 'acaico', 'baalim', 'baal-meom', 'carcas', 'carsena', 'disom', 'dodanim', 'egla', 'eglaim', 'gazabar', 'gazer', 'hadar', 'hacoz', 'ir-semes', 'isi', 'janoa', 'janum', 'jaflete', 'jara', 'jarebe', 'jaresias', 'jaribe', 'maaz', 'macbena', 'naabi', 'nafis', 'paros', 'parsandata', 'quitrom', 'quelal', 'rafa', 'reelaias', 'salma', 'samla', 'tafate', 'tapua', 'zaza', 'zebina'];
check('bloco 27 com 44 verbetes', idsBloco27.length === 44);
for (const id of idsBloco27) {
  check(`bloco 27 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 27 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco28 = ['acbor', 'aquim', 'acmeta', 'acor', 'acsafe', 'aczibe', 'adada', 'baal-peor', 'baal-perazim', 'casifia', 'casluim', 'dodava', 'dodo', 'equer', 'elada', 'gazez', 'gazao', 'hadide', 'hadlai', 'issias', 'isma', 'jarva', 'jasem', 'jemuel', 'jasube', 'jasiel', 'jatniel', 'jeova-sama', 'maqui', 'macnadebai', 'nason', 'nata-meleque', 'parua', 'pasaque', 'quelube', 'quelui', 'regem', 'reabias', 'sanedrim', 'sansana', 'tequel', 'tarala', 'zebuda', 'zedade'];
check('bloco 28 com 44 verbetes', idsBloco28.length === 44);
for (const id of idsBloco28) {
  check(`bloco 28 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 28 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 28 fecha D com 59 verbetes (57 + Dara e Dodai no fechamento) (Dabesete a Dodô são os últimos nomes seguros da letra)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59);
const idsBloco29 = ['adaias', 'adalias', 'adama', 'adami', 'adar', 'adbeel', 'ageu', 'adom', 'baal-salisa', 'baal-tamar', 'caldea', 'clauda', 'ela', 'elasa', 'gebal', 'geber', 'hadorao', 'hadraque', 'ismerai', 'isode', 'jaziz', 'jearim', 'jeaterai', 'jeberequias', 'jecamias', 'jecolias', 'jedeias', 'jediel', 'madai', 'madia', 'nea', 'nearias', 'pas-damim', 'pasea', 'quelubai', 'quemarins', 'rezom', 'requem', 'safe', 'safir', 'tarea', 'tarpeleus', 'zela', 'zeleque'];
check('bloco 29 com 44 verbetes', idsBloco29.length === 44);
for (const id of idsBloco29) {
  check(`bloco 29 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 29 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco30 = ['adiel', 'adim', 'aditaim', 'adlai', 'adma', 'admata', 'adna', 'adoni-bezeque', 'baal-zefom', 'baara', 'clemente', 'cnido', 'elate', 'el-betel', 'gebim', 'geder', 'hala', 'hagari', 'ispa', 'iste-tobe', 'jeezer', 'jeleleel', 'jedias', 'jeezquel', 'jeias', 'jeisquias', 'jeoada', 'jeozabade', 'madmena', 'madom', 'nebai', 'nebalate', 'peda-zur', 'pecaias', 'quenaana', 'quefira', 'remom', 'refaias', 'sargom', 'saride', 'tartaque', 'teba', 'zelza', 'zemaraim'];
check('bloco 30 com 44 verbetes', idsBloco30.length === 44);
for (const id of idsBloco30) {
  check(`bloco 30 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 30 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco31 = ['adonicao', 'adonirao', 'adoraim', 'adorao', 'adrameleque', 'adramitio', 'adriel', 'adumim', 'baaseias', 'baque', 'col-hoze', 'cos', 'eldaa', 'eleade', 'gederotaim', 'gelilote', 'halul', 'hacata', 'ismaquias', 'izri', 'jeoanan', 'jeoiaquim', 'jeoiaribe', 'jeonata', 'jeova-jire', 'jeova-nissi', 'jeova-salom', 'jeova-zidquenu', 'magbis', 'magdala', 'nedabias', 'neginote', 'pecode', 'pelaias', 'quera', 'queretins', 'resem', 'rezefe', 'sarsequim', 'saruque', 'tebalias', 'teina', 'zemira', 'zefate'];
check('bloco 31 com 44 verbetes', idsBloco31.length === 44);
for (const id of idsBloco31) {
  check(`bloco 31 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 31 sem verbete novo em F, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco32 = ['aara', 'aareel', 'asbai', 'aia', 'aian', 'aiezer', 'aiude', 'ailude', 'baalate-beer', 'baalis', 'carea', 'cades-barneia', 'eleale', 'el-elohe-israel', 'gamali', 'genubate', 'haquila', 'halaque', 'isui', 'ita-cazim', 'jaca', 'jaza', 'jaazias', 'jeuba', 'jeucal', 'jeudi', 'jeudias', 'jeus', 'magdiel', 'magor-missabibe', 'nebusazba', 'neum', 'pelalias', 'pelatias', 'quiriate', 'quiriate-arim', 'rab-saque', 'racal', 'sabeus', 'sarepta', 'taanate-silo', 'taapenes', 'zarea', 'zarede'];
check('bloco 32 com 44 verbetes', idsBloco32.length === 44);
for (const id of idsBloco32) {
  check(`bloco 32 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 32 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco33 = ['aima', 'aimeleque', 'aimote', 'ainadabe', 'ainoa', 'aio', 'aira', 'aisamaque', 'baurim', 'bajite', 'carcaa', 'carcor', 'elefe', 'el-hana', 'gera', 'geter', 'hali', 'haloes', 'iva', 'izraias', 'jecabzeel', 'jecutiel', 'jeremai', 'jerias', 'jeribai', 'jeriel', 'jerimote', 'jeriote', 'magpias', 'maalate', 'neiel', 'necoda', 'peletitas', 'perazim', 'quilmade', 'quislote-tabor', 'remfa', 'resa', 'sebate', 'secaca', 'taarea', 'tela', 'zefo', 'zer'];
check('bloco 33 com 44 verbetes', idsBloco33.length === 44);
for (const id of idsBloco33) {
  check(`bloco 33 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 33 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 33 fecha Q com 66 verbetes (65 + Quileabe no fechamento) (Quiriate a Quislote-Tabor são os últimos nomes seguros da letra)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66);
const idsBloco34 = ['aisaar', 'aisar', 'aitube', 'alabe', 'alai', 'aoa', 'aumai', 'ausao', 'auzate', 'aiate', 'balada', 'baraquel', 'carnaim', 'cosa', 'eliada', 'eliasafe', 'geuel', 'gia', 'hamate-zoba', 'hamedata', 'iram', 'ir', 'jeruel', 'jesaias', 'jesebeabe', 'jeser', 'jesimom', 'jesoaias', 'jesias', 'jesimiel', 'mali', 'maane-da', 'nemuel', 'nefisesim', 'peres', 'perez', 'ribai', 'rina', 'secu', 'segube', 'telasar', 'telem', 'zeraias', 'zeredata'];
check('bloco 34 com 44 verbetes', idsBloco34.length === 44);
for (const id of idsBloco34) {
  check(`bloco 34 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 34 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco35 = ['aim', 'aijalom', 'acube', 'acrabim', 'alameleque', 'alemete', 'alia', 'aleluia', 'alom', 'alom-bacute', 'almodade', 'barjonas', 'bealias', 'coz', 'cozeba', 'eliasibe', 'eliata', 'gibbar', 'gidel', 'hameleque', 'hamom', 'imanuel', 'jesui', 'jetete', 'jetla', 'jeuel', 'jezanias', 'jezer', 'jezias', 'jezoar', 'maarai', 'maaziote', 'neftoa', 'nergal-sarezer', 'perez-uza', 'perida', 'rissa', 'ritma', 'sela', 'sela-hamalequote', 'tel-harsa', 'tel-mela', 'zeror', 'zerua'];
check('bloco 35 com 44 verbetes', idsBloco35.length === 44);
for (const id of idsBloco35) {
  check(`bloco 35 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 35 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 35 fecha I com 70 verbetes (Isui a Imanuel são os últimos nomes seguros da letra)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70);
const idsBloco36 = ['almom', 'almom-diblataim', 'alus', 'amade', 'amal', 'amana', 'amasai', 'ami', 'amiel', 'amiude', 'amisadai', 'amizabade', 'bealote', 'bebai', 'cum', 'cusa-risataim', 'elidade', 'eliel', 'gideoni', 'gilalai', 'hamona', 'hamom-gogue', 'jezraias', 'jibsam', 'jidlafe', 'jimna', 'jifta', 'jiftael', 'joa', 'joela', 'maer-salal-has-baz', 'malcao', 'nerias', 'netanias', 'petaias', 'peultai', 'rogelim', 'roga', 'selede', 'semaquias', 'tema', 'tetrarca', 'zetar', 'zia'];
check('bloco 36 com 44 verbetes', idsBloco36.length === 44);
for (const id of idsBloco36) {
  check(`bloco 36 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 36 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco37 = ['amoque', 'amoreu', 'ampliato', 'anrao', 'anrafel', 'anzi', 'anabe', 'anarate', 'anamim', 'anameleque', 'anani', 'anatema', 'bequer', 'becorate', 'cuza', 'coa', 'elienai', 'eliorefe', 'gilo', 'ginzo', 'hamote', 'hamul', 'joezer', 'jogbea', 'jogli', 'jona', 'jora', 'jorim', 'josabade', 'josa', 'malquias', 'malquiel', 'netinins', 'nezias', 'pi-besete', 'pinom', 'romanti-ezer', 'romano', 'semaias', 'semei', 'tebes', 'tibate', 'zibia', 'zidim'];
check('bloco 37 com 44 verbetes', idsBloco37.length === 44);
for (const id of idsBloco37) {
  check(`bloco 37 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 37 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco38 = ['anem', 'aner', 'anim', 'antotias', 'anube', 'apaim', 'arabe', 'arade', 'arauna', 'arba', 'arde', 'ardom', 'areli', 'bedade', 'bedaias', 'colaias', 'elica', 'elim', 'ginate', 'gispa', 'hana', 'hananeel', 'josavias', 'josbecasa', 'josibias', 'josifias', 'jotbata', 'jozacar', 'jucal', 'jupiter', 'malote', 'maluque', 'nezibe', 'nibaz', 'pirao', 'piratom', 'ros', 'ruma', 'senaa', 'sene', 'tibni', 'ticva', 'zidquias', 'ziltai'];
check('bloco 38 com 44 verbetes', idsBloco38.length === 44);
for (const id of idsBloco38) {
  check(`bloco 38 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 38 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 38 fecha C com 76 (77 após Chibolete nos blocos 40 a 47) e R com 77 verbetes', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'C').length === 79 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77);
const idsBloco39 = ['aretas', 'argobe', 'ariel', 'arioque', 'aristobulo', 'asael', 'asaias', 'asareel', 'asbel', 'asima', 'asquenaz', 'asna', 'astarote', 'asur', 'asia', 'asiel', 'asquelom', 'beda', 'beer', 'elioenai', 'elisa', 'gate-hefer', 'gitim', 'hanes', 'haniel', 'jusabe-hesede', 'jeoas', 'jerede', 'jocdeao', 'joquim', 'jocmeao', 'jocneao', 'manaem', 'maom', 'nibsa', 'ninfas', 'poquerete', 'porata', 'saalbim', 'saasgaz', 'tilom', 'timna', 'zima', 'zina'];
check('bloco 39 com 44 verbetes', idsBloco39.length === 44);
for (const id of idsBloco39) {
  check(`bloco 39 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 39 sem verbete novo em D, F, L, O, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 39 fecha J com 218 verbetes (216 + Jesisai e Jeuz) (Jacã a Jocneão são os últimos nomes seguros da letra)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218);
const idsBloco40 = ["asriel", "beera", "elisama", "hemor", "mara", "sabetai", "chibolete", "tifsa", "zifrom", "geteus", "prisca", "saquias", "beeri", "hanatom", "marala", "sage", "elisafate", "salisa", "assir", "beerote", "hafaraim", "maresa", "salum", "elisua", "beemote", "tiraca", "samlai", "harada", "marote", "semarias", "assurim", "beca", "eliude", "zipor", "semer", "harbona", "marsena", "sangar", "bela", "harefe", "samute", "elizur", "assom", "masal"];
check('bloco 40 com 44 verbetes', idsBloco40.length === 44);
for (const id of idsBloco40) {
  check(`bloco 40 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 40 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Asriel (bloco 40)', buscarNomes('asriel').some((v) => v.id === 'asriel'));
check('reconhece Asriel no texto (bloco 40)', reconhecerNomeNoTexto('Asriel')?.id === 'asriel');
const idsBloco41 = ["beno", "tiria", "samir", "haraias", "masreca", "sama", "elasar", "beom", "samai", "assincrito", "harur", "goa", "massa", "samote", "beor", "elcosita", "zis", "sanserai", "harim", "bera", "matrede", "tirsata", "pudente", "safa", "atara", "elmoda", "safate", "harnefer", "beraca", "matri", "sarar", "berequias", "harode", "sarezer", "elnaa", "atarote", "mata", "sasai", "beraias", "tesbita", "harosete", "sasaque", "matanias", "elnata"];
check('bloco 41 com 44 verbetes', idsBloco41.length === 44);
for (const id of idsBloco41) {
  check(`bloco 41 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 41 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Beno (bloco 41)', buscarNomes('beno').some((v) => v.id === 'beno'));
check('reconhece Beno no texto (bloco 41)', reconhecerNomeNoTexto('Beno')?.id === 'beno');
const idsBloco42 = ["zoa", "searias", "berede", "ater", "harsa", "matata", "sebanias", "elom", "beri", "sebarim", "harum", "matatias", "seber", "atac", "berias", "toa", "elpaal", "sebna", "harumafe", "gobe", "mea", "sebuel", "berotai", "harufita", "secanias", "elteque", "zoba", "ataias", "meara", "besai", "sedeur", "harus", "selemias", "besodias", "eltolade", "mebunai", "tobe", "pul", "selefe", "atlai", "hasadias", "besor", "seles", "medade"];
check('bloco 42 com 44 verbetes', idsBloco42.length === 44);
for (const id of idsBloco42) {
  check(`bloco 42 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 42 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Zoã (bloco 42)', buscarNomes('zoa').some((v) => v.id === 'zoa'));
check('reconhece Zoã no texto (bloco 42)', reconhecerNomeNoTexto('Zoã')?.id === 'zoa');
const idsBloco43 = ["elul", "selomi", "hasabias", "beta", "meda", "sema", "ava", "eluzai", "zoelete", "semeber", "hasabna", "betem", "toquem", "medeba", "semida", "beter", "hasem", "seminite", "elimas", "avim", "meetabel", "semiramote", "betonim", "hasube", "goza", "senazar", "elzabade", "meida", "senir", "bezeque", "togarma", "avite", "hasuba", "sem", "meir", "elzafa", "zoete", "bezer", "sen", "hasum", "sefatias", "meujael", "bicri", "asalias"];
check('bloco 43 com 44 verbetes', idsBloco43.length === 44);
for (const id of idsBloco43) {
  check(`bloco 43 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 43 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Elul (bloco 43)', buscarNomes('elul').some((v) => v.id === 'elul'));
check('reconhece Elul no texto (bloco 43)', reconhecerNomeNoTexto('Elul')?.id === 'elul');
const idsBloco44 = ["emins", "sefi", "hasufa", "bidcar", "meuma", "sefo", "tou", "punom", "hasra", "sefufa", "ena", "azanias", "bigta", "mecona", "serebias", "hataque", "sesaque", "bigvai", "en-dor", "zofa", "melatias", "sesai", "hatate", "azareel", "bilea", "toi", "sesa", "melea", "epeneto", "sesbazar", "hatita", "gudgoda", "bilga", "seva", "melita", "azarias", "efa", "sibma", "hatil", "bilsa", "sicrom", "menfis", "bina", "tolade"];
check('bloco 44 com 44 verbetes', idsBloco44.length === 44);
for (const id of idsBloco44) {
  check(`bloco 44 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 44 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Emins (bloco 44)', buscarNomes('emins').some((v) => v.id === 'emins'));
check('reconhece Emins no texto (bloco 44)', reconhecerNomeNoTexto('Emins')?.id === 'emins');
const idsBloco45 = ["hatus", "silqui", "efer", "zofim", "azaz", "memuca", "silem", "binui", "hazaias", "silsa", "eflal", "menaem", "simeia", "birsa", "hazarmavete", "azazias", "simei", "bislao", "efrata", "mena", "tofel", "pur", "simrate", "hazelelponi", "simsai", "bitia", "mene", "azeca", "efrom", "zora", "sinri", "hazo", "bitrom", "sinabe", "meonenim", "hela", "guni", "sinar", "er", "bitinia", "tofete", "azgade", "sifi", "mefaate"];
check('bloco 45 com 44 verbetes', idsBloco45.length === 44);
for (const id of idsBloco45) {
  check(`bloco 45 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 45 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Hatus (bloco 45)', buscarNomes('hatus').some((v) => v.id === 'hatus'));
check('reconhece Hatus no texto (bloco 45)', reconhecerNomeNoTexto('Hatus')?.id === 'hatus');
const idsBloco46 = ["heleque", "sisa", "blasto", "erasto", "merabe", "sitrai", "helem", "azmavete", "boanerges", "sitim", "ereque", "zur", "meraiote", "siza", "helefe", "boceru", "traconites", "soa", "mercurio", "azmom", "eri", "sobabe", "heles", "boquim", "sobaque", "merede", "boa", "helom", "sobai", "esar-hadom", "azor", "sobal", "bozez", "meremote", "trofimo", "putiel", "hena", "sobeque", "eseque", "zuriel", "bosra", "soco", "meres", "henadade"];
check('bloco 46 com 44 verbetes', idsBloco46.length === 44);
for (const id of idsBloco46) {
  check(`bloco 46 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 46 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('busca sem acento acha Heleque (bloco 46)', buscarNomes('heleque').some((v) => v.id === 'heleque'));
check('reconhece Heleque no texto (bloco 46)', reconhecerNomeNoTexto('Heleque')?.id === 'heleque');
const idsBloco47 = ["gur", "azricao", "sitri", "buci", "esba", "meriba", "soao", "hefer", "somer", "buquias", "trifena", "merom", "azuba", "escol", "sofaque", "heres", "bul", "sofa", "meronotita", "hetlom", "sua", "estaol", "zurisadai", "buna", "azur", "sual", "meroz", "hesrai", "subael", "buni", "trifosa", "esrom", "suao", "meseque", "hezrom", "buz", "assa", "sulamita", "eta", "sunem", "meselemias", "hidai", "buzi", "suni"];
check('bloco 47 com 44 verbetes', idsBloco47.length === 44);
for (const id of idsBloco47) {
  check(`bloco 47 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('bloco 47 sem verbete novo nas letras fechadas D, F, I, J, L, N, O, Q, R, U e V', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'D').length === 59 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'I').length === 70 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'J').length === 218 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'L').length === 53 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'N').length === 91 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'Q').length === 66 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'R').length === 77 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
const idsBloco48 = ["abel-bete-maaca", "abel-maim", "abel-meola", "abel-mizraim", "abel-sitim", "ebes", "adi", "age", "airao", "aniao", "afec", "aroer", "arpade", "arfaxade", "aruma", "asnapar", "atarote-adar", "aven", "baala", "bama", "beeliada", "beer-elim", "bene-beraque", "bene-jaaca", "ben-hail", "ben-hana", "benzoete", "berite", "berodaque-balada", "bete-anate", "bete-araba", "bete-ara", "bete-azmavete", "bete-baal-meom", "bete-bara", "bete-biri", "bete-car", "bete-dagom", "bete-diblataim", "bete-emeque", "bete-gader", "bete-gamul", "bete-aquerem", "bete-hara"];
check('bloco 48 com 44 verbetes', idsBloco48.length === 44);
for (const id of idsBloco48) {
  check(`bloco 48 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('busca sem acento acha Abel-Bete-Maaca (bloco 48)', buscarNomes('abel-bete-maaca').some((v) => v.id === 'abel-bete-maaca'));
check('reconhece Abel-Bete-Maaca no texto (bloco 48)', reconhecerNomeNoTexto('Abel-Bete-Maaca')?.id === 'abel-bete-maaca');
const idsBloco49 = ["ed", "eliaba", "elia", "elifal", "elifelete", "en-eglaim", "en-ganim", "en-hada", "en-hazor", "en-mispate", "en-rimom", "en-rogel", "en-semes", "en-tapua", "era", "esa", "estemoa", "etanim", "etbaal", "etiopia", "etna", "etni", "eubulo", "eunice", "evi", "evil-merodaque", "esbom", "ezel", "esem", "eser", "eziom-geber", "ezri", "gamaditas", "gur-baal", "pelonita", "pura", "puvitas", "tara", "timnate-heres", "tobadonias", "tubal", "zufe", "nodab", "sefar"];
check('bloco 49 com 44 verbetes', idsBloco49.length === 44);
for (const id of idsBloco49) {
  check(`bloco 49 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('busca sem acento acha Ed (bloco 49)', buscarNomes('ed').some((v) => v.id === 'ed'));
check('reconhece Ed no texto (bloco 49)', reconhecerNomeNoTexto('Ed')?.id === 'ed');
const idsBloco50 = ["haras", "haura", "havote-jair", "hazar-adar", "hazar-ena", "hazar-gada", "hazar-sual", "hazar-susa", "hazerote", "hazezom-tamar", "helcate-hazurim", "hesmom", "hiel", "hira", "heteu", "heveus", "hisquias", "hoba", "hod", "hodaias", "hodes", "hogla", "hoao", "holom", "hor", "horao", "horem", "hor-hagidgade", "hori", "horeus", "horma", "horonaim", "hosa", "hosaias", "hosama", "hotao", "hotir", "hucoque", "hul", "hufao", "hupim", "hur", "hurao", "husa"];
check('bloco 50 com 44 verbetes', idsBloco50.length === 44);
for (const id of idsBloco50) {
  check(`bloco 50 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('busca sem acento acha Harás (bloco 50)', buscarNomes('haras').some((v) => v.id === 'haras'));
check('reconhece Harás no texto (bloco 50)', reconhecerNomeNoTexto('Harás')?.id === 'haras');
const idsBloco51 = ["maquelote", "mejarcao", "melqui", "malquisua", "meleque", "meribe-baal", "merodaque", "metusael", "meunim", "mezaabe", "miamim", "mibar", "mibsao", "mibzar", "micmetate", "micri", "midim", "migdal-el", "migdal-gade", "migdol", "migrom", "miclote", "milalai", "milcom", "milo", "miniamim", "mini", "misal", "misa", "misma", "mismana", "mitca", "mitnita", "mitredate", "mitilene", "mizraim", "miza", "mnason", "molada", "molide", "more", "mupim", "musi", "misia"];
check('bloco 51 com 44 verbetes', idsBloco51.length === 44);
for (const id of idsBloco51) {
  check(`bloco 51 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('busca sem acento acha Maquelote (bloco 51)', buscarNomes('maquelote').some((v) => v.id === 'maquelote'));
check('reconhece Maquelote no texto (bloco 51)', reconhecerNomeNoTexto('Maquelote')?.id === 'maquelote');
const idsBloco52 = ["jesisai", "cabzeel", "lei", "niger", "ninrim", "ninsi", "noadia", "noba", "nobe", "nofe", "noga", "ceva", "estaquis", "estefanas", "samua", "save", "sefarade", "sefarvaim", "seom", "serede", "setar", "sevene", "sibecai", "sicar", "sidim", "sidom", "sinim", "sintique", "siom", "sior", "siracusa", "sisera", "sitna", "siva", "sodi", "sopatro", "sostenes", "sucote", "sur", "susa", "susana", "sutela", "vaizata", "vanias"];
check('bloco 52 com 44 verbetes', idsBloco52.length === 44);
for (const id of idsBloco52) {
  check(`bloco 52 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco53 = ["abia", "aznote-tabor", "beer-laai-roi", "ben", "berota", "betabara", "bete-ezel", "bete-lebaote", "bete-marcabote", "bete-meom", "bete-ninra", "bete-palete", "bete-pases", "bete-peor", "bete-rafa", "bete-zur", "beula", "bezai", "biziotia", "boscate", "eli-eli", "elom-bete-hana", "efes-damim", "epicureu", "esbaal", "esli", "exodo", "timnate", "zive", "zior", "hatifa", "hazer-haticom", "helba", "helbom", "heldai", "helebe", "hem", "hezir", "higaion", "hilem", "homa", "horonita", "huri", "husatita"];
check('bloco 53 com 44 verbetes', idsBloco53.length === 44);
for (const id of idsBloco53) {
  check(`bloco 53 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco54 = ["husim", "huzabe", "maavita", "manaatitas", "merodaque-balada", "mesa", "mesezabeel", "mesilemite", "mesulao", "mesobaita", "metegue-ama", "misraeus", "mispar", "misrefote-maim", "mosera", "moza", "mira", "num", "nofa", "noa", "sereditas", "seorim", "serugue", "setur", "saalbonita", "samede", "sear-jasube", "setar-bozenai", "sigaiom", "sior-libnate", "simom", "sosanim", "supim", "sia", "sigionote", "sipai", "sismai", "soferete", "soreque", "sotai", "sucote-benote", "susi", "quileabe", "dara", "dodai", "jeuz", "om"];
check('bloco 54 (fechamento) com 47 verbetes', idsBloco54.length === 47);
for (const id of idsBloco54) {
  check(`bloco 54 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check('busca sem acento acha Jesisai (bloco 52)', buscarNomes('jesisai').some((v) => v.id === 'jesisai'));
check('reconhece Jesisai no texto (bloco 52)', reconhecerNomeNoTexto('Jesisai')?.id === 'jesisai');
check('busca sem acento acha Gur (bloco 47)', buscarNomes('gur').some((v) => v.id === 'gur'));
check('reconhece Gur no texto (bloco 47)', reconhecerNomeNoTexto('Gur')?.id === 'gur');
check('bloco 16 sem verbete novo em F, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 17 sem verbete novo em F, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 18 sem verbete novo em F, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 19 sem verbete novo em F, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 19 fecha O com 38 verbetes (37 + Om no fechamento)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'O').length === 38);
check('bloco 15 sem verbete novo em F, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 14 sem verbete novo em F, U e V (letras fechadas)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 13 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 13 sem verbete novo em F e U (letras fechadas no bloco 12)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'F').length === 25 && NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'U').length === 23);
check('bloco 12 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 11 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 10 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 9 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 8 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 7 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 6 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check('bloco 5 sem verbete novo em V (Vasti, Vasni e Vofsi são os únicos da fonte)', NOMES_AMOSTRA.filter((v) => letraDoVerbete(v) === 'V').length === 5);
check(
  'ids únicos',
  new Set(NOMES_AMOSTRA.map((v) => v.id)).size === NOMES_AMOSTRA.length,
);
const livros = new Map(BIBLICAL_BOOKS.map((livro) => [livro.id, livro]));
for (const verbete of NOMES_AMOSTRA) {
  check(`${verbete.id}: nome pt e fonte`, Boolean(verbete.nomePt && verbete.nomeFonte));
  check(
    `${verbete.id}: significado fonte e tradução`,
    Boolean(verbete.significadoFonte && verbete.significadoPt),
  );
  check(`${verbete.id}: pelo menos uma referência`, verbete.referencias.length >= 1);
  for (const ref of verbete.referencias) {
    const livro = livros.get(ref.bookId);
    check(`${verbete.id}: livro ${ref.bookId} existe`, Boolean(livro));
    check(
      `${verbete.id}: capítulo ${ref.chapter} dentro de ${ref.bookName}`,
      Boolean(livro && ref.chapter >= 1 && ref.chapter <= livro.chapters),
    );
    check(`${verbete.id}: versículo válido`, ref.verse >= 1);
  }
  if (verbete.strong) {
    check(
      `${verbete.id}: Strong H/G válido`,
      /^[HG]\d+$/.test(verbete.strong),
    );
    check(`${verbete.id}: Strong com original`, Boolean(verbete.original));
  }
}

// Índice A–Z: 26 letras, amostra espalhada, vazias declaradas.
check('26 letras', LETRAS_NOMES.length === 26);
const letrasComVerbete = new Set(NOMES_AMOSTRA.map(letraDoVerbete));
check('amostra cobre 22 letras', letrasComVerbete.size === 22);
for (const letra of ['K', 'W', 'X', 'Y']) {
  check(`letra ${letra} sem verbete neste lote (declarado)`, !letrasComVerbete.has(letra));
}

// Busca com e sem acento, nome da fonte e significado.
check('busca sem acento acha Adão', buscarNomes('adao').some((v) => v.id === 'adao'));
check('busca com acento acha Adão', buscarNomes('Adão').some((v) => v.id === 'adao'));
check('busca pelo nome da fonte', buscarNomes('beth-lehem').some((v) => v.id === 'belem'));
check('busca pelo significado', buscarNomes('casa do pão').some((v) => v.id === 'belem'));
check('busca vazia devolve a amostra', buscarNomes('').length === NOMES_AMOSTRA.length);
check('busca sem resultado é vazia, sem inventar', buscarNomes('zzzz').length === 0);
check('busca sem acento acha João (bloco 2)', buscarNomes('joao').some((v) => v.id === 'joao'));
check('busca com acento acha Zípora (bloco 2)', buscarNomes('Zípora').some((v) => v.id === 'zipora'));
check('busca pelo nome da fonte acha Quetura', buscarNomes('keturah').some((v) => v.id === 'quetura'));
check('busca pelo nome da fonte acha Febe', buscarNomes('phebe').some((v) => v.id === 'febe'));
check('busca pelo significado acha Quetura', buscarNomes('incenso').some((v) => v.id === 'quetura'));
check('busca pelo significado acha Onésimo', buscarNomes('proveitoso').some((v) => v.id === 'onesimo'));
check('busca sem acento acha Gólgota (bloco 3)', buscarNomes('golgota').some((v) => v.id === 'golgota'));
check('busca com acento acha Sião (bloco 3)', buscarNomes('Sião').some((v) => v.id === 'siao'));
check('busca pelo nome da fonte acha Quedorlaomer', buscarNomes('chedorlaomer').some((v) => v.id === 'quedorlaomer'));
check('busca pelo nome da fonte acha Vofsi', buscarNomes('vophsi').some((v) => v.id === 'vofsi'));
check('busca pelo significado acha Betel', buscarNomes('casa de Deus').some((v) => v.id === 'betel'));
check('busca pelo significado acha Icabode', buscarNomes('onde está a glória').some((v) => v.id === 'icabode'));
check('busca sem acento acha Bate-Seba (bloco 4)', buscarNomes('bate-seba').some((v) => v.id === 'bate-seba'));
check('busca com acento acha Simão (bloco 4)', buscarNomes('Simão').some((v) => v.id === 'simao'));
check('busca pelo nome da fonte acha Quiliom', buscarNomes('chilion').some((v) => v.id === 'quiliom'));
check('busca pelo nome da fonte acha Mardoqueu', buscarNomes('mordecai').some((v) => v.id === 'mardoqueu'));
check('busca pelo significado acha Betânia', buscarNomes('casa de cântico').some((v) => v.id === 'betania'));
check('busca pelo significado acha Jônatas', buscarNomes('dado por Deus').some((v) => v.id === 'jonatas'));
check('busca sem acento acha Nabucodonosor (bloco 5)', buscarNomes('nabucodonosor').some((v) => v.id === 'nabucodonosor'));
check('busca com acento acha Éfeso (bloco 5)', buscarNomes('Éfeso').some((v) => v.id === 'efeso'));
check('busca pelo nome da fonte acha Cades', buscarNomes('kadesh').some((v) => v.id === 'cades'));
check('busca pelo nome da fonte acha Quenaz', buscarNomes('kenaz').some((v) => v.id === 'quenaz'));
check('busca pelo significado acha Jordão', buscarNomes('rio do juízo').some((v) => v.id === 'jordao'));
check('busca pelo significado acha Tamar', buscarNomes('palmeira').some((v) => v.id === 'tamar'));
check('busca sem acento acha Abimeleque (bloco 6)', buscarNomes('abimeleque').some((v) => v.id === 'abimeleque'));
check('busca com acento acha Zefanias (bloco 6)', buscarNomes('Zefanias').some((v) => v.id === 'zefanias'));
check('busca pelo nome da fonte acha Coré', buscarNomes('korah').some((v) => v.id === 'core'));
check('busca pelo nome da fonte acha Quiriate-Jearim', buscarNomes('kirjath-jearim').some((v) => v.id === 'quiriate-jearim'));
check('busca pelo significado acha Quiriate-Jearim', buscarNomes('cidade de bosques').some((v) => v.id === 'quiriate-jearim'));
check('busca pelo significado acha Nabal', buscarNomes('insensato').some((v) => v.id === 'nabal'));
check('busca sem acento acha Senaqueribe (bloco 7)', buscarNomes('senaqueribe').some((v) => v.id === 'senaqueribe'));
check('busca com acento acha Líbano (bloco 7)', buscarNomes('Líbano').some((v) => v.id === 'libano'));
check('busca pelo nome da fonte acha Fara', buscarNomes('parah').some((v) => v.id === 'fara'));
check('busca pelo nome da fonte acha Quiriate-Sefer', buscarNomes('kirjath-sepher').some((v) => v.id === 'quiriate-sefer'));
check('busca pelo significado acha Quiriate-Sefer', buscarNomes('cidade das letras').some((v) => v.id === 'quiriate-sefer'));
check('busca pelo significado acha Bezalel', buscarNomes('sombra de Deus').some((v) => v.id === 'bezalel'));
check('busca sem acento acha Jeroboão (bloco 8)', buscarNomes('jeroboao').some((v) => v.id === 'jeroboao'));
check('busca com acento acha Áquila (bloco 8)', buscarNomes('Áquila').some((v) => v.id === 'aquila'));
check('busca pelo nome da fonte acha Quedar', buscarNomes('kedar').some((v) => v.id === 'quedar'));
check('busca pelo nome da fonte acha Fileto', buscarNomes('philetus').some((v) => v.id === 'fileto'));
check('busca pelo significado acha Bete-Semes', buscarNomes('casa do sol').some((v) => v.id === 'bete-semes'));
check('busca pelo significado acha Teófilo', buscarNomes('amigo de Deus').some((v) => v.id === 'teofilo'));
check('busca sem acento acha Hefzibá (bloco 9)', buscarNomes('hefziba').some((v) => v.id === 'hefziba'));
check('busca com acento acha Cósbi (bloco 9)', buscarNomes('Cósbi').some((v) => v.id === 'cosbi'));
check('busca pelo nome da fonte acha Ocozias', buscarNomes('ahaziah').some((v) => v.id === 'ocozias'));
check('busca pelo nome da fonte acha Quitim', buscarNomes('kittim').some((v) => v.id === 'quitim'));
check('busca pelo significado acha Milca', buscarNomes('rainha').some((v) => v.id === 'milca'));
check('busca pelo significado acha Bartimeu', buscarNomes('filho do honrado').some((v) => v.id === 'bartimeu'));
check('busca sem acento acha Matusalém (bloco 10)', buscarNomes('matusalem').some((v) => v.id === 'matusalem'));
check('busca com acento acha Céfas (bloco 10)', buscarNomes('Céfas').some((v) => v.id === 'cefas'));
check('busca pelo nome da fonte acha Quibrote-Hataavá', buscarNomes('kibroth-hattaavah').some((v) => v.id === 'quibrote-hataava'));
check('busca pelo nome da fonte acha Ficol', buscarNomes('phichol').some((v) => v.id === 'ficol'));
check('busca pelo significado acha Berseba', buscarNomes('poço do juramento').some((v) => v.id === 'berseba'));
check('busca pelo significado acha Jemima', buscarNomes('formosa como o dia').some((v) => v.id === 'jemima'));
check('busca sem acento acha Josafá (bloco 11)', buscarNomes('josafa').some((v) => v.id === 'josafa'));
check('busca com acento acha Ômega (bloco 11)', buscarNomes('Ômega').some((v) => v.id === 'omega'));
check('busca pelo nome da fonte acha Melquisedeque', buscarNomes('melchizedek').some((v) => v.id === 'melquisedeque'));
check('busca pelo nome da fonte acha Quimã', buscarNomes('chimham').some((v) => v.id === 'quima'));
check('busca pelo significado acha Noemi', buscarNomes('formosa; agradável').some((v) => v.id === 'noemi'));
check('busca pelo significado acha Lo-Ami', buscarNomes('não meu povo').some((v) => v.id === 'lo-ami'));
check('busca sem acento acha Bartolomeu (bloco 12)', buscarNomes('bartolomeu').some((v) => v.id === 'bartolomeu'));
check('busca com acento acha César (bloco 12)', buscarNomes('César').some((v) => v.id === 'cesar'));
check('busca pelo nome da fonte acha Fanuel', buscarNomes('phanuel').some((v) => v.id === 'fanuel'));
check('busca pelo nome da fonte acha Quedemote', buscarNomes('kedemoth').some((v) => v.id === 'quedemote'));
check('busca pelo significado acha Abadom', buscarNomes('o destruidor').some((v) => v.id === 'abadom'));
check('busca pelo significado acha Gênesis', buscarNomes('princípio').some((v) => v.id === 'genesis'));
check('busca sem acento acha Baraquias (bloco 13)', buscarNomes('baraquias').some((v) => v.id === 'baraquias'));
check('busca com acento acha Jaacã (bloco 13)', buscarNomes('Jaacã').some((v) => v.id === 'jaaca'));
check('busca pelo nome da fonte acha Cadmiel', buscarNomes('kadmiel').some((v) => v.id === 'cadmiel'));
check('busca pelo nome da fonte acha Queelata', buscarNomes('kehelahath').some((v) => v.id === 'queeelata'));
check('busca pelo significado acha Jabeze', buscarNomes('dor; aflição').some((v) => v.id === 'jabeze'));
check('busca pelo significado acha Rabi', buscarNomes('meu mestre').some((v) => v.id === 'rabi'));
check('busca sem acento acha Abrão (bloco 14)', buscarNomes('abrao').some((v) => v.id === 'abrao'));
check('busca com acento acha Éden (bloco 14)', buscarNomes('Éden').some((v) => v.id === 'eden'));
check('busca pelo nome da fonte acha Quenitas', buscarNomes('kenites').some((v) => v.id === 'quenitas'));
check('busca pelo nome da fonte acha Talita-Cumi', buscarNomes('talitha-cumi').some((v) => v.id === 'talita-cumi'));
check('busca pelo significado acha Babel', buscarNomes('confusão; mistura').some((v) => v.id === 'babel'));
check('busca pelo significado acha Apocalipse', buscarNomes('descoberta, revelação').some((v) => v.id === 'apocalipse'));
check('busca sem acento acha Jeová (bloco 15)', buscarNomes('jeova').some((v) => v.id === 'jeova'));
check('busca com acento acha Líbia (bloco 15)', buscarNomes('Líbia').some((v) => v.id === 'libia'));
check('busca pelo nome da fonte acha Queren-Hapuque', buscarNomes('keren-happuch').some((v) => v.id === 'queren-hapuque'));
check('busca pelo nome da fonte acha Nebuzaradã', buscarNomes('nebuzar-adan').some((v) => v.id === 'nebuzarada'));
check('busca pelo significado acha Egito', buscarNomes('angústia').some((v) => v.id === 'egito'));
check('busca pelo significado acha Peniel', buscarNomes('face ou visão de Deus').some((v) => v.id === 'peniel'));
check('busca sem acento acha Dalaías (bloco 16)', buscarNomes('dalaias').some((v) => v.id === 'dalaias'));
check('busca com acento acha Cainã (bloco 16)', buscarNomes('Cainã').some((v) => v.id === 'caina'));
check('busca pelo nome da fonte acha Jaboque', buscarNomes('jabbok').some((v) => v.id === 'jaboque'));
check('busca pelo nome da fonte acha Ecrom', buscarNomes('ekron').some((v) => v.id === 'ecrom'));
check('busca pelo significado acha Galeede', buscarNomes('monte do testemunho').some((v) => v.id === 'galeede'));
check('busca pelo significado acha Abias', buscarNomes('o Senhor é meu pai').some((v) => v.id === 'abias'));
check('busca sem acento acha Satanás (bloco 17)', buscarNomes('satanas').some((v) => v.id === 'satanas'));
check('busca com acento acha Aías (bloco 17)', buscarNomes('Aías').some((v) => v.id === 'aias'));
check('busca pelo nome da fonte acha Betesda', buscarNomes('bethesda').some((v) => v.id === 'betesda'));
check('busca pelo nome da fonte acha Jarmute', buscarNomes('jarmuth').some((v) => v.id === 'jarmute'));
check('busca pelo significado acha Betesda', buscarNomes('casa de piedade').some((v) => v.id === 'betesda'));
check('busca pelo significado acha Mamom', buscarNomes('riquezas').some((v) => v.id === 'mamom'));
check('busca sem acento acha Neustã (bloco 18)', buscarNomes('neusta').some((v) => v.id === 'neusta'));
check('busca com acento acha Selêucia (bloco 18)', buscarNomes('Selêucia').some((v) => v.id === 'seleucia'));
check('busca pelo nome da fonte acha Emanuel', buscarNomes('emmanuel').some((v) => v.id === 'emanuel'));
check('busca pelo nome da fonte acha Pentecostes', buscarNomes('pentecost').some((v) => v.id === 'pentecostes'));
check('busca pelo significado acha Emanuel', buscarNomes('Deus conosco').some((v) => v.id === 'emanuel'));
check('busca pelo significado acha Neustã', buscarNomes('coisa de bronze sem valor').some((v) => v.id === 'neusta'));
check('busca sem acento acha Júnia (bloco 19)', buscarNomes('junia').some((v) => v.id === 'junia'));
check('busca com acento acha Pôncio (bloco 19)', buscarNomes('Pôncio').some((v) => v.id === 'poncio'));
check('busca pelo nome da fonte acha Cristo', buscarNomes('christ').some((v) => v.id === 'cristo'));
check('busca pelo nome da fonte acha Ninrode', buscarNomes('nimrod').some((v) => v.id === 'ninrode'));
check('busca pelo significado acha Cristo', buscarNomes('ungido').some((v) => v.id === 'cristo'));
check('busca pelo significado acha Maranata', buscarNomes('o Senhor vem').some((v) => v.id === 'maranata'));

check('busca sem acento acha Acéldama (bloco 20)', buscarNomes('aceldama').some((v) => v.id === 'aceldama'));
check('busca com acento acha Jair (bloco 20)', buscarNomes('Jair').some((v) => v.id === 'jair'));
check('busca pelo nome da fonte acha Cam', buscarNomes('ham').some((v) => v.id === 'cam'));
check('busca pelo nome da fonte acha Quenani', buscarNomes('chenani').some((v) => v.id === 'quenani'));
check('busca pelo significado acha Acéldama', buscarNomes('campo de sangue').some((v) => v.id === 'aceldama'));
check('busca pelo significado acha Messias', buscarNomes('ungido').some((v) => v.id === 'messias'));

check('busca sem acento acha Amazias (bloco 21)', buscarNomes('amazias').some((v) => v.id === 'amazias'));
check('busca com acento acha Jefoné (bloco 21)', buscarNomes('Jefoné').some((v) => v.id === 'jefone'));
check('busca pelo nome da fonte acha Cemos', buscarNomes('chemosh').some((v) => v.id === 'cemos'));
check('busca pelo nome da fonte acha Quesil', buscarNomes('chesil').some((v) => v.id === 'quesil'));
check('busca pelo significado acha Benoni', buscarNomes('filho da minha tristeza').some((v) => v.id === 'benoni'));
check('busca pelo significado acha Eufrates', buscarNomes('torna frutífero').some((v) => v.id === 'eufrates'));

check('busca sem acento acha Apoliom (bloco 22)', buscarNomes('apoliom').some((v) => v.id === 'apoliom'));
check('busca com acento acha Ezequias (bloco 22)', buscarNomes('Ezequias').some((v) => v.id === 'ezequias'));
check('busca pelo nome da fonte acha Ezequias', buscarNomes('hezekiah').some((v) => v.id === 'ezequias'));
check('busca pelo nome da fonte acha Quios', buscarNomes('chios').some((v) => v.id === 'quios'));
check('busca pelo significado acha Apoliom', buscarNomes('destruidor').some((v) => v.id === 'apoliom'));
check('busca pelo significado acha Serafins', buscarNomes('ardentes').some((v) => v.id === 'serafins'));

check('busca sem acento acha Armagedom (bloco 23)', buscarNomes('armagedom').some((v) => v.id === 'armagedom'));
check('busca com acento acha Estevão (bloco 23)', buscarNomes('Estevão').some((v) => v.id === 'estevao'));
check('busca pelo nome da fonte acha Coate', buscarNomes('kohath').some((v) => v.id === 'coate'));
check('busca pelo nome da fonte acha Quiriate-Baal', buscarNomes('kirjath-baal').some((v) => v.id === 'quiriate-baal'));
check('busca pelo significado acha Armagedom', buscarNomes('monte de Megido').some((v) => v.id === 'armagedom'));
check('busca pelo significado acha Augusto', buscarNomes('engrandecido').some((v) => v.id === 'augusto'));

// Tipos presentes sem inventar povo onde não há.
const tipos = new Set(NOMES_AMOSTRA.map((v) => v.tipo));
check('tem pessoa, lugar e outro', tipos.has('pessoa') && tipos.has('lugar') && tipos.has('outro'));

// Ligação no aplicativo: registro, menu, retorno, busca, fronteira.
const registro = ler('src/dalet/core/modulesRegistry.ts');
check('módulo registrado', registro.includes("id: 'dicionario-nomes'"));
check('módulo preguiçoso', registro.includes("import('../modules/DicionarioNomesModule')"));
check('menu aponta para o módulo', ler('src/dalet/core/navigationMenuData.ts').includes("targetModuleId: 'dicionario-nomes'"));
check('retorno de revista aceita nomes', ler('src/dalet/components/retornoRevista.ts').includes("'dicionario-nomes'"));
check('margem de revista no workspace', ler('src/dalet/components/CentralWorkspace.tsx').includes('REGRA DO PADRÃO DALET'));
const busca = ler('src/dalet/busca/buscaIndiceEstatico.ts');
check('busca universal indexa verbetes', busca.includes("'nomesBiblicos'") && busca.includes("abrirPorId('nome', verbete.id)"));
check('destino nome tipado', ler('src/dalet/core/destinos.ts').includes("{ tipo: 'nome'; id: string }"));
check('fronteira conhece a zona nomes', ler('scripts/check-fronteiras.mjs').includes("'nomes'"));
// Painéis do Workspace (21 dez 2026): mesmo módulo, grupo lexical.
const registroPaineis = ler('src/dalet/workspace/workspaceRegistro.ts');
check('nomes na relação dos painéis', registroPaineis.includes("id: 'catalogo:nomes-biblicos', label: 'Nomes bíblicos', category: 'Análise lexical'"));
check('painel preguiçoso ligado', ler('src/dalet/workspace/WorkspaceCatalogPanel.tsx').includes("'catalogo:nomes-biblicos': lazy(() => import('./panels/NomesPanel'))"));
// Lote 7 (1 jan 2027): adaptador compõe o mesmo módulo pelo registro
// central, sem importar a entrada (composicao->entrada zerada).
check('adaptador monta o mesmo módulo', ler('src/dalet/workspace/panels/NomesPanel.tsx').includes("moduloDoRegistro<") && ler('src/dalet/workspace/panels/NomesPanel.tsx').includes(">('dicionario-nomes')"));

// Reconhecimento no texto bíblico: só verbete existente, com
// inicial maiúscula; palavra comum e nome sem verbete não abrem.
check('reconhece Abraão no texto', reconhecerNomeNoTexto('Abraão')?.id === 'abraao');
check('reconhece Belém no texto', reconhecerNomeNoTexto('Belém')?.id === 'belem');
check('reconhece Ló com acento e maiúscula', reconhecerNomeNoTexto('Ló')?.id === 'lo');
check('pronome lo minúsculo não é nome', reconhecerNomeNoTexto('lo') === null);
check('lia minúscula não é nome', reconhecerNomeNoTexto('lia') === null);
check('sara minúscula não é nome', reconhecerNomeNoTexto('sara') === null);
check('nome sem verbete não é reconhecido (Saulo)', reconhecerNomeNoTexto('Saulo') === null);
check('reconhece Simão no texto (bloco 4)', reconhecerNomeNoTexto('Simão')?.id === 'simao');
check('reconhece Nabucodonosor no texto (bloco 5)', reconhecerNomeNoTexto('Nabucodonosor')?.id === 'nabucodonosor');
check('reconhece Abimeleque no texto (bloco 6)', reconhecerNomeNoTexto('Abimeleque')?.id === 'abimeleque');
check('reconhece Senaqueribe no texto (bloco 7)', reconhecerNomeNoTexto('Senaqueribe')?.id === 'senaqueribe');
check('reconhece Jeroboão no texto (bloco 8)', reconhecerNomeNoTexto('Jeroboão')?.id === 'jeroboao');
check('reconhece Bartimeu no texto (bloco 9)', reconhecerNomeNoTexto('Bartimeu')?.id === 'bartimeu');
check('reconhece Jetro no texto (bloco 10)', reconhecerNomeNoTexto('Jetro')?.id === 'jetro');
check('reconhece Melquisedeque no texto (bloco 11)', reconhecerNomeNoTexto('Melquisedeque')?.id === 'melquisedeque');
check('reconhece Bartolomeu no texto (bloco 12)', reconhecerNomeNoTexto('Bartolomeu')?.id === 'bartolomeu');
check('reconhece Jó no texto (bloco 12)', reconhecerNomeNoTexto('Jó')?.id === 'jo');
check('reconhece Jabeze no texto (bloco 13)', reconhecerNomeNoTexto('Jabeze')?.id === 'jabeze');
check('reconhece Ebede-Meleque no texto (bloco 13)', reconhecerNomeNoTexto('Ebede-Meleque')?.id === 'ebede-meleque');
check('reconhece Abrão no texto (bloco 14)', reconhecerNomeNoTexto('Abrão')?.id === 'abrao');
check('reconhece Galileia no texto (bloco 14)', reconhecerNomeNoTexto('Galileia')?.id === 'galileia');
check('reconhece Jeová no texto (bloco 15)', reconhecerNomeNoTexto('Jeová')?.id === 'jeova');
check('reconhece Madalena no texto (bloco 15)', reconhecerNomeNoTexto('Madalena')?.id === 'madalena');
check('reconhece Jaboque no texto (bloco 16)', reconhecerNomeNoTexto('Jaboque')?.id === 'jaboque');
check('reconhece Ecrom no texto (bloco 16)', reconhecerNomeNoTexto('Ecrom')?.id === 'ecrom');
check('reconhece Satanás no texto (bloco 17)', reconhecerNomeNoTexto('Satanás')?.id === 'satanas');
check('reconhece Betesda no texto (bloco 17)', reconhecerNomeNoTexto('Betesda')?.id === 'betesda');
check('reconhece Emanuel no texto (bloco 18)', reconhecerNomeNoTexto('Emanuel')?.id === 'emanuel');
check('reconhece Pentecostes no texto (bloco 18)', reconhecerNomeNoTexto('Pentecostes')?.id === 'pentecostes');
check('reconhece Cristo no texto (bloco 19)', reconhecerNomeNoTexto('Cristo')?.id === 'cristo');
check('reconhece Joquebede no texto (bloco 19)', reconhecerNomeNoTexto('Joquebede')?.id === 'joquebede');
check('reconhece Acéldama no texto (bloco 20)', reconhecerNomeNoTexto('Acéldama')?.id === 'aceldama');
check('reconhece Messias no texto (bloco 20)', reconhecerNomeNoTexto('Messias')?.id === 'messias');
check('reconhece Anticristo no texto (bloco 21)', reconhecerNomeNoTexto('Anticristo')?.id === 'anticristo');
check('reconhece Eufrates no texto (bloco 21)', reconhecerNomeNoTexto('Eufrates')?.id === 'eufrates');
check('reconhece Ezequias no texto (bloco 22)', reconhecerNomeNoTexto('Ezequias')?.id === 'ezequias');
check('reconhece Serafins no texto (bloco 22)', reconhecerNomeNoTexto('Serafins')?.id === 'serafins');
check('reconhece Armagedom no texto (bloco 23)', reconhecerNomeNoTexto('Armagedom')?.id === 'armagedom');
check('reconhece Estevão no texto (bloco 23)', reconhecerNomeNoTexto('Estevão')?.id === 'estevao');
check('busca sem acento acha Abagta (bloco 24)', buscarNomes('abagta').some((v) => v.id === 'abagta'));
check('reconhece Abagta no texto (bloco 24)', reconhecerNomeNoTexto('Abagta')?.id === 'abagta');
check('reconhece Jaacoba no texto (bloco 24)', reconhecerNomeNoTexto('Jaacoba')?.id === 'jaacoba');
check('busca sem acento acha Aava (bloco 25)', buscarNomes('aava').some((v) => v.id === 'aava'));
check('reconhece Aava no texto (bloco 25)', reconhecerNomeNoTexto('Aava')?.id === 'aava');
check('reconhece Jaaza no texto (bloco 25)', reconhecerNomeNoTexto('Jaaza')?.id === 'jaaza');
check('busca sem acento acha Abimael (bloco 26)', buscarNomes('abimael').some((v) => v.id === 'abimael'));
check('reconhece Abimael no texto (bloco 26)', reconhecerNomeNoTexto('Abimael')?.id === 'abimael');
check('reconhece Jado no texto (bloco 26)', reconhecerNomeNoTexto('Jado')?.id === 'jado');
check('busca sem acento acha Abisur (bloco 27)', buscarNomes('abisur').some((v) => v.id === 'abisur'));
check('reconhece Abisur no texto (bloco 27)', reconhecerNomeNoTexto('Abisur')?.id === 'abisur');
check('reconhece Janoa no texto (bloco 27)', reconhecerNomeNoTexto('Janoa')?.id === 'janoa');
check('busca sem acento acha Acbor (bloco 28)', buscarNomes('acbor').some((v) => v.id === 'acbor'));
check('reconhece Acbor no texto (bloco 28)', reconhecerNomeNoTexto('Acbor')?.id === 'acbor');
check('reconhece Jarvá no texto (bloco 28)', reconhecerNomeNoTexto('Jarvá')?.id === 'jarva');
check('busca sem acento acha Adaías (bloco 29)', buscarNomes('adaias').some((v) => v.id === 'adaias'));
check('reconhece Adaías no texto (bloco 29)', reconhecerNomeNoTexto('Adaías')?.id === 'adaias');
check('reconhece Jaziz no texto (bloco 29)', reconhecerNomeNoTexto('Jaziz')?.id === 'jaziz');
check('busca sem acento acha Adiel (bloco 30)', buscarNomes('adiel').some((v) => v.id === 'adiel'));
check('reconhece Adiel no texto (bloco 30)', reconhecerNomeNoTexto('Adiel')?.id === 'adiel');
check('reconhece Jeezer no texto (bloco 30)', reconhecerNomeNoTexto('Jeezer')?.id === 'jeezer');
check('busca sem acento acha Adonicão (bloco 31)', buscarNomes('adonicao').some((v) => v.id === 'adonicao'));
check('reconhece Adonicão no texto (bloco 31)', reconhecerNomeNoTexto('Adonicão')?.id === 'adonicao');
check('reconhece Jeoanan no texto (bloco 31)', reconhecerNomeNoTexto('Jeoanan')?.id === 'jeoanan');
check('busca sem acento acha Aará (bloco 32)', buscarNomes('aara').some((v) => v.id === 'aara'));
check('reconhece Aará no texto (bloco 32)', reconhecerNomeNoTexto('Aará')?.id === 'aara');
check('busca sem acento acha Aimã (bloco 33)', buscarNomes('aima').some((v) => v.id === 'aima'));
check('reconhece Aimã no texto (bloco 33)', reconhecerNomeNoTexto('Aimã')?.id === 'aima');
check('busca sem acento acha Aisaar (bloco 34)', buscarNomes('aisaar').some((v) => v.id === 'aisaar'));
check('reconhece Aisaar no texto (bloco 34)', reconhecerNomeNoTexto('Aisaar')?.id === 'aisaar');
check('busca sem acento acha Aim (bloco 35)', buscarNomes('aim').some((v) => v.id === 'aim'));
check('reconhece Aim no texto (bloco 35)', reconhecerNomeNoTexto('Aim')?.id === 'aim');
check('busca sem acento acha Almom (bloco 36)', buscarNomes('almom').some((v) => v.id === 'almom'));
check('reconhece Almom no texto (bloco 36)', reconhecerNomeNoTexto('Almom')?.id === 'almom');
check('busca sem acento acha Amoque (bloco 37)', buscarNomes('amoque').some((v) => v.id === 'amoque'));
check('reconhece Amoque no texto (bloco 37)', reconhecerNomeNoTexto('Amoque')?.id === 'amoque');
check('busca sem acento acha Anem (bloco 38)', buscarNomes('anem').some((v) => v.id === 'anem'));
check('reconhece Anem no texto (bloco 38)', reconhecerNomeNoTexto('Anem')?.id === 'anem');
check('busca sem acento acha Aretas (bloco 39)', buscarNomes('aretas').some((v) => v.id === 'aretas'));
check('reconhece Aretas no texto (bloco 39)', reconhecerNomeNoTexto('Aretas')?.id === 'aretas');
check('palavra comum não é nome', reconhecerNomeNoTexto('Graça') === null);
check(
  'todo verbete é reconhecido na própria forma',
  NOMES_AMOSTRA.every(
    (verbete) => reconhecerNomeNoTexto(verbete.nomePt)?.id === verbete.id,
  ),
);

// Tela redesenhada: sem banner, lista só de nomes, verbete
// completo único, retorno exato, persistência da opção, sem SQL.
const vista = ler('src/dalet/nomes/NomesWorkspaceView.tsx');
const completo = ler('src/dalet/nomes/NomeVerbeteCompleto.tsx');
check('sem banner verde grande', !vista.includes('nomes-capa') && !vista.includes('from-[#2E3B2A]'));
check('lista apresenta só nomes, sem significado', vista.includes('Abrir o verbete de') && !vista.includes('significadoPt'));
check('toque no nome abre o verbete completo', vista.includes('<VerbeteNomeCompleto'));
check('voltar aos nomes no ponto exato', vista.includes('Voltar aos nomes') && vista.includes('pontoDaListaRef') && vista.includes('rolarParaPontoExatoRevista(ponto.top)'));
check('selo de tradução por IA no verbete completo', completo.includes('Tradução por IA, não revisada'));
check('verbete completo tem referências, Strong e vínculo', completo.includes('hostBridge.openVerse') && completo.includes('hostBridge.openStrong') && completo.includes('hostBridge.openVinculo'));
check('folha sobre o texto fecha e volta ao ponto', completo.includes('NomeVerbeteSheet') && completo.includes('data-dalet-bottom-sheet'));
check('selo honesto curto na tela, sem fechamento da fonte', vista.includes('Significado em português: tradução por IA, não revisada') && vista.includes('etimologia é debatida') && !vista.includes('fechamento da fonte'));
check('sem contagem de letras/verbetes na tela', !vista.includes('letras com verbete'));
check('sem declaração de letras vazias na tela', !vista.includes('K, W, X e Y não têm'));
check('opção da fonte persiste na mesma chave', completo.includes('dalet-nomes-mostrar-fonte-v1'));
check('busca com/sem acento declarada', vista.includes('com ou sem acento'));
const dados = ler('src/dalet/nomes/nomesData.ts');
check('fonte e licença registradas', dados.includes('domínio público') && dados.includes('ccel.org'));
check('sem SQL nem tabela nova', !dados.includes('/rest/v1') && !vista.includes('/rest/v1') && !completo.includes('/rest/v1'));

// Texto bíblico: nome reconhecido abre o verbete completo; toque
// no número Strong e palavra comum seguem o caminho de sempre.
const listaVersiculos = ler('src/dalet/components/reader/ReaderVerseList.tsx');
const leitor = ler('src/dalet/modules/LeituraBiblicaModule.tsx');
check('toque no número Strong distinguido do toque na palavra', listaVersiculos.includes("tocouNumero ? 'numero-strong' : 'palavra'") && listaVersiculos.includes("closest('rt')"));
check('faixa interlinear segue ficha Strong', listaVersiculos.includes("'numero-strong',\n        ),"));
check('nome reconhecido abre verbete completo no Leitor', leitor.includes('reconhecerIdNomeNoTexto(rawWord)') && leitor.includes('setNomeVerbeteAbertoId(nomeId)'));
check(
  'Leitor não baixa a base de Nomes inteira sozinho (índice leve, verbete no toque)',
  leitor.includes("from '../nomes/nomesIndiceLeve'") &&
    !leitor.includes("import('../nomes/nomesData')") &&
    !leitor.includes('carregarNomeVerbeteSheet().catch'),
);
check(
  'índice leve equivalente à base, verbete a verbete',
  NOMES_AMOSTRA.every(
    (verbete) => reconhecerIdNomeNoTexto(verbete.nomePt) === verbete.id,
  ) &&
    reconhecerIdNomeNoTexto('Abraão') === 'abraao' &&
    reconhecerIdNomeNoTexto('lo') === null &&
    reconhecerIdNomeNoTexto('lia') === null &&
    reconhecerIdNomeNoTexto('sara') === null &&
    reconhecerIdNomeNoTexto('Graça') === null &&
    reconhecerIdNomeNoTexto('Saulo') === null,
);
check('palavra comum e número Strong como sempre', leitor.includes('abrirPalavraComoSempre') && leitor.includes("origemToque === 'palavra'"));
check('folha do verbete preguiçosa no Leitor', leitor.includes("import('../nomes/NomeVerbeteCompleto')") && leitor.includes('<NomeVerbeteSheet'));
check('modo de anotações intacto (toque marca, não abre nome)', listaVersiculos.includes('handlers.applyWordAnnotation(verse.number, idx)'));

// Ligação com o módulo de Bíblia (21 dez 2026): nomes do
// capítulo aberto só com verbete real, painel acompanhando a
// leitura, retorno exato da folha e vínculo do painel abrindo.
const capituloTeste = nomesNoTexto([
  { number: 1, text: 'Disse Deus a Abraão: sai da tua terra.' },
  { number: 2, text: 'E Abraão partiu, e Ló foi com ele; Saulo não estava lá.' },
  { number: 3, text: 'a graça e o lo minúsculo não são nomes.' },
]);
check('capítulo acha Abraão e Ló, na ordem', capituloTeste.map((n) => n.verbete.id).join(',') === 'abraao,lo');
check('Abraão nos versículos 1 e 2, duas ocorrências', capituloTeste[0]?.versiculos.join(',') === '1,2' && capituloTeste[0]?.ocorrencias === 2);
check('nome sem verbete fora da faixa, sem inventar (Saulo)', !capituloTeste.some((n) => n.verbete.nomePt === 'Saulo'));
check('capítulo sem nome com verbete devolve vazio honesto', nomesNoTexto([{ number: 1, text: 'No princípio criou Deus os céus e a terra.' }]).length === 0);
const faixa = ler('src/dalet/nomes/NomesNoCapitulo.tsx');
check('faixa sem bastidor de edição', !faixa.includes('nesta edição') && !faixa.includes('nada é inventado'));
check('faixa abrir/fechar persiste na chave própria', faixa.includes('dalet-nomes-capitulo-aberto-v1'));
check('faixa nome abre verbete e versículo leva à leitura', faixa.includes('onAbrirVerbete(verbete.id)') && faixa.includes('onIrVersiculo?.(verse)'));
check('faixa destaca nome do versículo em foco', faixa.includes('no versículo em foco'));
check('Leitor sem faixa Nomes neste capítulo acima do subtítulo', !leitor.includes('<NomesNoCapitulo') && !leitor.includes("import('../nomes/NomesNoCapitulo')") && !leitor.includes('Nomes neste capítulo'));
check('faixa continua só no painel Nomes, sem duplicar', vista.includes('<NomesNoCapitulo') && vista.includes('capituloAtual ?'));
check('retorno exato guarda ponto antes do salto da folha', leitor.includes('setRetornoNomeVerbete({') && leitor.includes('voltarAoPontoDoNome') && leitor.includes('rolarParaPontoExatoRevista(retorno.scrollTop)'));
const painelNomes = ler('src/dalet/workspace/panels/NomesPanel.tsx');
check('painel acompanha o capítulo do contexto', painelNomes.includes('capituloAtual={{') && painelNomes.includes('props.context.chapter') && painelNomes.includes('onJumpToReference'));
check('vista busca o capítulo pelo serviço do Leitor', vista.includes('getChapterVerses(') && vista.includes('<NomesNoCapitulo'));
const tiposPainel = ler('src/dalet/workspace/panels/panelTipos.ts');
check('vínculo Personagens/Genealogias abre a partir do painel', tiposPainel.includes("'enciclopedia-personagens'") && tiposPainel.includes('props.onOpenAppModule?.(target, destino)'));
check('navegação do aplicativo chega ao painel', ler('src/dalet/workspace/WorkspaceCatalogPanel.tsx').includes('onOpenAppModule={props.onOpenAppModule}') && ler('src/dalet/workspace/WorkspaceArea.tsx').includes('onOpenAppModule={props.onNavigateModule}'));

if (falhas > 0) {
  console.error(`check-nomes: ${falhas} falha(s)`);
  process.exit(1);
}
console.log(
  `check-nomes: ok — ${NOMES_AMOSTRA.length} verbetes, ${letrasComVerbete.size} letras com verbete, busca e ligações conferidas`,
);
