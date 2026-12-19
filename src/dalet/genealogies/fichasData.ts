/**
 * DALET | GENEALOGIAS, lote 9 (19 dez 2026): dados de ficha
 * biográfica completa das 85 pessoas fichadas — nome original
 * hebraico ou grego, transliteração, pronúncia, significado,
 * período, tribo/família e número Strong quando registrado.
 * Significado que o texto não explica ou que é debatido vem
 * declarado como tal; nenhum dado é inventado para fechar a
 * ficha. Família, idades, acontecimentos e referências vivem
 * em genealogyData.ts, sem duplicar.
 */

export interface FichaBiografica {
  original: string;
  lingua: 'hebraico' | 'grego';
  transliteracao: string;
  pronuncia: string;
  significado: string;
  periodo: string;
  grupo: string;
  strong?: string;
}

type Linha = [string, string, string, string, string, string, (string | undefined)?];

const ANTES = 'Antes do Dilúvio';
const DEPOIS = 'Depois do Dilúvio';
const PATRIARCAS = 'Patriarcas';
const TRIBOS = 'Doze tribos';
const REIS = 'Casa de Davi e reis';
const EXILIO = 'Exílio e retorno';
const NT = 'Novo Testamento';
const DEBATIDO = 'Significado não explicado no texto; etimologia debatida.';

const LINHAS: Record<string, Linha> = {
  adao: ['אָדָם', 'adam', 'a-DAM', '“Homem, humanidade”, ligado a adamah, a terra (Gn 2:7).', ANTES, 'Origens', 'H121'],
  caim: ['קַיִן', 'qayin', 'KA-in', 'Eva o liga a “adquiri” (qaniti) em Gn 4:1; também associado a ferreiro/lança, debatido.', ANTES, 'Ramo de Caim', 'H7014'],
  abel: ['הֶבֶל', 'hevel', 'HE-vel', '“Sopro, vapor” — vida breve, como o relato mostra.', ANTES, 'Origens', 'H1893'],
  'enoque-caim': ['חֲנוֹךְ', 'chanokh', 'kha-NOKH', '“Dedicado, iniciado”.', ANTES, 'Ramo de Caim'],
  irade: ['עִירָד', 'irad', 'i-RAD', DEBATIDO, ANTES, 'Ramo de Caim'],
  meujael: ['מְחוּיָאֵל', 'mechuyael', 'me-khu-ia-EL', 'Possível “ferido/apagado por Deus”, debatido.', ANTES, 'Ramo de Caim'],
  metusael: ['מְתוּשָׁאֵל', 'metushael', 'me-tu-sha-EL', 'Possível “homem de Deus”, debatido.', ANTES, 'Ramo de Caim'],
  'lameque-caim': ['לֶמֶךְ', 'lemekh', 'LE-mekh', DEBATIDO, ANTES, 'Ramo de Caim'],
  jabal: ['יָבָל', 'yaval', 'ia-VAL', 'Ligado a conduzir/transportar; pai dos que habitam em tendas.', ANTES, 'Ramo de Caim'],
  jubal: ['יוּבָל', 'yuval', 'iu-VAL', 'Ligado a som/trombeta; pai dos que tocam harpa e flauta.', ANTES, 'Ramo de Caim'],
  tubalcaim: ['תּוּבַל קַיִן', 'tuval qayin', 'tu-VAL KA-in', 'Tubal + Caim; artífice de bronze e ferro.', ANTES, 'Ramo de Caim'],
  naama: ['נַעֲמָה', 'naamah', 'na-a-MA', '“Agradável, bela”.', ANTES, 'Ramo de Caim'],
  sete: ['שֵׁת', 'shet', 'SHET', 'Eva: “Deus me deu outro filho” (shat) em lugar de Abel (Gn 4:25).', ANTES, 'Ramo de Sete', 'H8352'],
  enos: ['אֱנוֹשׁ', 'enosh', 'e-NOSH', '“Homem” em sua fragilidade; em seu tempo invocou-se o nome do Senhor.', ANTES, 'Ramo de Sete', 'H583'],
  caina: ['קֵינָן', 'qenan', 'ke-NAN', DEBATIDO, ANTES, 'Ramo de Sete'],
  maalalel: ['מַהֲלַלְאֵל', 'mahalalel', 'ma-ha-lal-EL', '“Louvor de Deus”.', ANTES, 'Ramo de Sete'],
  jarede: ['יֶרֶד', 'yered', 'IE-red', '“Descida”.', ANTES, 'Ramo de Sete'],
  'enoque-sete': ['חֲנוֹךְ', 'chanokh', 'kha-NOKH', '“Dedicado”; andou com Deus e foi tomado (Gn 5:24).', ANTES, 'Ramo de Sete', 'H2585'],
  matusalem: ['מְתוּשֶׁלַח', 'metushelach', 'me-tu-SHE-lakh', '“Homem do dardo” ou “quando ele morrer, será enviado” — etimologia popular sem prova, declarada hipótese.', ANTES, 'Ramo de Sete', 'H4968'],
  'lameque-sete': ['לֶמֶךְ', 'lemekh', 'LE-mekh', DEBATIDO, ANTES, 'Ramo de Sete'],
  noe: ['נֹחַ', 'noach', 'NO-akh', 'Lameque o liga a consolo/descanso (Gn 5:29).', ANTES, 'Família de Noé', 'H5146'],
  cam: ['חָם', 'cham', 'KHAM', '“Quente”; pai de Canaã e das nações do sul em Gn 10.', DEPOIS, 'Família de Noé', 'H2526'],
  jafe: ['יֶפֶת', 'yefet', 'IE-fet', 'Noé o liga a “Deus dilate” (Gn 9:27).', DEPOIS, 'Família de Noé', 'H3315'],
  sem: ['שֵׁם', 'shem', 'SHEM', '“Nome, renome”; linhagem que chega a Abraão.', DEPOIS, 'Família de Noé', 'H8035'],
  arfaxade: ['אַרְפַּכְשַׁד', 'arpakhshad', 'ar-pakh-SHAD', DEBATIDO, DEPOIS, 'Linhagem de Sem'],
  'caina-2-lxx': ['Καϊνάν', 'kainan', 'kai-NAN', 'Forma grega de Cainã; consta só na Septuaginta e em Lucas 3:36.', DEPOIS, 'Linhagem de Sem'],
  sala: ['שֶׁלַח', 'shelach', 'SHE-lakh', '“Dardo, broto” ou “enviado”, debatido.', DEPOIS, 'Linhagem de Sem'],
  eber: ['עֵבֶר', 'ever', 'E-ver', '“Do outro lado”; dele vem “hebreu” na leitura tradicional.', DEPOIS, 'Linhagem de Sem', 'H5677'],
  pelegue: ['פֶּלֶג', 'peleg', 'PE-leg', '“Divisão”: em seus dias a terra foi repartida (Gn 10:25).', DEPOIS, 'Linhagem de Sem'],
  reu: ['רְעוּ', 'reu', 're-U', '“Amigo, companheiro”, debatido.', DEPOIS, 'Linhagem de Sem'],
  serugue: ['שְׂרוּג', 'serug', 'se-RUG', DEBATIDO, DEPOIS, 'Linhagem de Sem'],
  'naor-pai': ['נָחוֹר', 'nachor', 'na-KHOR', DEBATIDO, DEPOIS, 'Linhagem de Sem'],
  tera: ['תֶּרַח', 'terach', 'TE-rakh', DEBATIDO, DEPOIS, 'Família de Terá'],
  abraao: ['אַבְרָהָם', 'avraham', 'av-ra-HAM', '“Pai de muitas nações”, nome dado por Deus (Gn 17:5); antes Abrão, “pai exaltado”.', PATRIARCAS, 'Família de Abraão', 'H85'],
  'naor-irmao': ['נָחוֹר', 'nachor', 'na-KHOR', DEBATIDO, PATRIARCAS, 'Família de Terá'],
  hara: ['הָרָן', 'haran', 'ha-RAN', DEBATIDO, PATRIARCAS, 'Família de Terá'],
  ismael: ['יִשְׁמָעֵאל', 'yishmael', 'ish-ma-EL', '“Deus ouve”, nome dado pelo anjo a Agar (Gn 16:11).', PATRIARCAS, 'Família de Abraão', 'H3458'],
  isaque: ['יִצְחָק', 'yitschaq', 'its-KHAK', '“Ele ri”: riso de Abraão e Sara diante da promessa (Gn 17:17; 18:12).', PATRIARCAS, 'Família de Abraão', 'H3327'],
  esau: ['עֵשָׂו', 'esav', 'e-SAV', 'Ligado a “peludo” ao nascer; também Edom, “vermelho” (Gn 25:25,30).', PATRIARCAS, 'Família de Isaque', 'H6215'],
  jaco: ['יַעֲקֹב', 'yaaqov', 'ia-a-KOV', '“Ele agarra o calcanhar”, depois Israel, nome dado por Deus (Gn 32:28).', PATRIARCAS, 'Família de Jacó', 'H3290'],
  sara: ['שָׂרָה', 'sarah', 'sa-RA', '“Princesa”; antes Sarai (Gn 17:15).', PATRIARCAS, 'Família de Abraão', 'H8283'],
  agar: ['הָגָר', 'hagar', 'ha-GAR', 'Nome egípcio, significado debatido; serva egípcia de Sara.', PATRIARCAS, 'Família de Abraão'],
  lo: ['לוֹט', 'lot', 'LOT', '“Véu, cobertura”, debatido; sobrinho de Abraão.', PATRIARCAS, 'Família de Terá'],
  rebeca: ['רִבְקָה', 'rivqah', 'riv-KA', DEBATIDO, PATRIARCAS, 'Família de Isaque'],
  lia: ['לֵאָה', 'leah', 'le-A', 'Possível “vaca selvagem” ou “cansada”, debatido.', PATRIARCAS, 'Família de Jacó'],
  raquel: ['רָחֵל', 'rachel', 'ra-KHEL', '“Ovelha”.', PATRIARCAS, 'Família de Jacó'],
  bila: ['בִּלְהָה', 'bilhah', 'bil-HA', DEBATIDO, PATRIARCAS, 'Família de Jacó'],
  zilpa: ['זִלְפָּה', 'zilpah', 'zil-PA', DEBATIDO, PATRIARCAS, 'Família de Jacó'],
  dina: ['דִּינָה', 'dinah', 'di-NA', '“Julgada, vindicada”, da raiz de Dan.', PATRIARCAS, 'Família de Jacó'],
  tamar: ['תָּמָר', 'tamar', 'ta-MAR', '“Palmeira de tâmaras”.', PATRIARCAS, 'Tribo de Judá'],
  azenate: ['אָסְנַת', 'asenat', 'a-se-NAT', 'Nome egípcio; mulher de José, mãe de Manassés e Efraim.', PATRIARCAS, 'Família de José'],
  manasses: ['מְנַשֶּׁה', 'menasheh', 'me-na-SHE', 'José: “Deus me fez esquecer” (Gn 41:51).', TRIBOS, 'Tribo de Manassés'],
  efraim: ['אֶפְרַיִם', 'efrayim', 'ef-RA-im', 'José: “Deus me fez frutificar” (Gn 41:52).', TRIBOS, 'Tribo de Efraim'],
  zera: ['זֶרַח', 'zerach', 'ZE-rakh', '“Aurora, brilho”; fio escarlate no nascimento (Gn 38:28–30).', PATRIARCAS, 'Tribo de Judá'],
  ruben: ['רְאוּבֵן', 'reuven', 're-u-VEN', 'Lia: “o Senhor viu a minha aflição” (Gn 29:32).', TRIBOS, 'Tribo de Rúben'],
  simeao: ['שִׁמְעוֹן', 'shimon', 'shi-MON', 'Lia: “o Senhor ouviu” (Gn 29:33).', TRIBOS, 'Tribo de Simeão'],
  levi: ['לֵוִי', 'levi', 'le-VI', 'Lia: “meu marido se unirá a mim” (Gn 29:34).', TRIBOS, 'Tribo de Levi'],
  juda: ['יְהוּדָה', 'yehudah', 'ie-hu-DA', 'Lia: “desta vez louvarei o Senhor” (Gn 29:35).', TRIBOS, 'Tribo de Judá', 'H3063'],
  issacar: ['יִשָּׂשכָר', 'yissakhar', 'i-sa-KHAR', 'Lia: “Deus me recompensou” (Gn 30:18).', TRIBOS, 'Tribo de Issacar'],
  zebulom: ['זְבֻלוּן', 'zevulun', 'ze-vu-LUN', 'Lia: “meu marido habitará comigo” (Gn 30:20).', TRIBOS, 'Tribo de Zebulom'],
  da: ['דָּן', 'dan', 'DAN', 'Raquel: “Deus me julgou/vindicou” (Gn 30:6).', TRIBOS, 'Tribo de Dã'],
  naftali: ['נַפְתָּלִי', 'naftali', 'naf-ta-LI', 'Raquel: “lutas de Deus eu lutei” (Gn 30:8).', TRIBOS, 'Tribo de Naftali'],
  gade: ['גָּד', 'gad', 'GAD', 'Lia: “boa sorte” ou “tropa” (Gn 30:11), leitura debatida.', TRIBOS, 'Tribo de Gade'],
  aser: ['אָשֵׁר', 'asher', 'a-SHER', 'Lia: “feliz sou eu” (Gn 30:13).', TRIBOS, 'Tribo de Aser'],
  jose: ['יוֹסֵף', 'yosef', 'io-SEF', 'Raquel: “acrescente-me o Senhor outro filho” (Gn 30:24).', TRIBOS, 'Casa de José', 'H3130'],
  benjamim: ['בִּנְיָמִין', 'binyamin', 'bin-ia-MIN', '“Filho da mão direita”; Raquel o chamou Benoni, “filho da minha dor” (Gn 35:18).', TRIBOS, 'Tribo de Benjamim'],
  perez: ['פֶּרֶץ', 'perets', 'PE-rets', '“Brecha”: rompeu primeiro no nascimento (Gn 38:29).', PATRIARCAS, 'Tribo de Judá'],
  esrom: ['חֶצְרוֹן', 'chetsron', 'khets-RON', DEBATIDO, PATRIARCAS, 'Tribo de Judá'],
  rao: ['רָם', 'ram', 'RAM', '“Alto, exaltado”; Rão em Mateus, Arão/Admin em variantes de Lucas.', REIS, 'Tribo de Judá'],
  aminadabe: ['עַמִּינָדָב', 'amminadav', 'a-mi-na-DAV', '“Meu povo é generoso/nobre”.', REIS, 'Tribo de Judá'],
  naassom: ['נַחְשׁוֹן', 'nachshon', 'nakh-SHON', 'Ligado a serpente ou adivinhação, debatido; príncipe de Judá no deserto.', REIS, 'Tribo de Judá'],
  salmom: ['שַׂלְמוֹן', 'salmon', 'sal-MON', DEBATIDO, REIS, 'Tribo de Judá'],
  boaz: ['בֹּעַז', 'boaz', 'BO-az', DEBATIDO, REIS, 'Tribo de Judá'],
  obede: ['עוֹבֵד', 'oved', 'o-VED', '“Servo, adorador”; filho de Boaz e Rute.', REIS, 'Tribo de Judá'],
  jesse: ['יִשַׁי', 'yishay', 'i-SHAI', DEBATIDO, REIS, 'Casa de Davi'],
  davi: ['דָּוִד', 'david', 'da-VID', '“Amado”.', REIS, 'Casa de Davi', 'H1732'],
  salomao: ['שְׁלֹמֹה', 'shelomoh', 'she-lo-MO', 'Ligado a shalom, paz; também Jedidias, “amado do Senhor” (2Sm 12:25).', REIS, 'Casa de Davi', 'H8010'],
  jeconias: ['יְכָנְיָה', 'yekhonyah', 'ie-khon-IA', '“O Senhor estabelece”; também Joaquim e Conias.', EXILIO, 'Casa de Davi'],
  salatiel: ['שְׁאַלְתִּיאֵל', 'shealtiel', 'she-al-ti-EL', '“Pedi a Deus”.', EXILIO, 'Casa de Davi'],
  zorobabel: ['זְרֻבָּבֶל', 'zerubbavel', 'ze-ru-BA-vel', '“Nascido na Babilônia”, nome acadiano.', EXILIO, 'Casa de Davi'],
  'jaco-pai-jose': ['Ἰακώβ', 'iakob', 'ia-KOB', 'Forma grega de Jacó; pai de José em Mateus 1:16.', NT, 'Casa de Davi'],
  nata: ['נָתָן', 'natan', 'na-TAN', '“Ele deu”; filho de Davi sem trono, fio de Lucas.', REIS, 'Casa de Davi'],
  eli: ['Ἠλί', 'eli', 'e-LI', 'Forma grega; o texto não explica a relação com Jacó de Mateus — hipótese declarada no comparador.', NT, 'Casa de Davi'],
  'jose-nazare': ['Ἰωσήφ', 'iosef', 'io-SEF', 'Forma grega de José, “acrescente”.', NT, 'Casa de Davi', 'G2501'],
  jesus: ['Ἰησοῦς', 'iesous', 'ie-SUS', 'Forma grega de Yeshua, “o Senhor salva” (Mt 1:21).', NT, 'Casa de Davi', 'G2424'],
};

export const FICHAS_BIOGRAFICAS: Record<string, FichaBiografica> = Object.fromEntries(
  Object.entries(LINHAS).map(([id, [original, transliteracao, pronuncia, significado, periodo, grupo, strong]]) => [
    id,
    {
      original,
      lingua: /[\u0370-\u03FF]/.test(original) ? ('grego' as const) : ('hebraico' as const),
      transliteracao,
      pronuncia,
      significado,
      periodo,
      grupo,
      strong,
    },
  ]),
);

export const PERIODOS_GENEALOGIAS = [ANTES, DEPOIS, PATRIARCAS, TRIBOS, REIS, EXILIO, NT];

export const GRUPOS_GENEALOGIAS = [...new Set(Object.values(FICHAS_BIOGRAFICAS).map((f) => f.grupo))].sort(
  (a, b) => a.localeCompare(b, 'pt-BR'),
);
