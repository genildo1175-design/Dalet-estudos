/**
 * DALET | NOMES — Dicionário de Nomes Bíblicos (lote 1, bloco 2 e bloco 3, 21 dez 2026).
 *
 * Fonte principal: Roswell D. Hitchcock, "An Interpreting Dictionary
 * of Scripture Proper Names", em Hitchcock's New and Complete
 * Analysis of the Holy Bible (Nova York: A. J. Johnson, 1874, c.1869,
 * pp. 1104–1113). Texto eletrônico da Christian Classics Ethereal
 * Library (CCEL), digitalizado por Brad Haugaard e declarado em
 * domínio público na própria página da fonte, conferida em
 * 21 dez 2026: https://www.ccel.org/h/hitchcock/bible_names/title.html
 * A fonte declara mais de 2.500 nomes e que alguns nomes hebraicos de
 * significado incerto ficaram de fora.
 *
 * Cobertura real: amostra verificável de verbetes espalhados de A a Z
 * (contagem viva em NOMES_AMOSTRA.length, mostrada na tela), NÃO o
 * dicionário inteiro. Bloco 2 (21 dez 2026): +44 verbetes conferidos
 * um a um no mesmo texto da CCEL, dois por letra nas 22 letras com
 * verbete em português (três em J, um em V); K, W, X e Y seguem sem
 * verbete em português — nomes da fonte com K entram na letra
 * portuguesa deles (Kish→Quis, Keturah→Quetura). Queila (Keilah) não
 * está na fonte e ficou de fora, sem inventar. Bloco 3 (21 dez 2026):
 * +44 verbetes conferidos um a um no mesmo texto da CCEL, dois por
 * letra nas 22 letras com verbete em português (três em J, um em V,
 * porque V só tem Vasti, Vasni e Vofsi na fonte com nome português
 * seguro); remissões da fonte (Judas→Judá, Penuel→Peniel) e verbetes
 * que a fonte junta (Ló/Lotã, Naamá/Naamã, Raabe mulher/Egito) vão
 * declarados em `incerteza`. Cada verbete guarda o nome e o
 * significado como estão na fonte (inglês) e a tradução do significado
 * para português feita por IA, ainda não revisada — selo visível na
 * tela. Nome em português, original hebraico/grego e número Strong só
 * entram onde a correspondência é segura; onde Hitchcock apenas
 * remete a outro verbete ou a etimologia é debatida, a incerteza é
 * declarada no campo `incerteza`, sem inventar.
 *
 * Não duplica o que já existe: Personagens (fichas de pessoas),
 * Genealogias (linhagens), Povos (15 povos), Atlas (lugares no mapa),
 * Strong (léxico do original) e a busca universal continuam donos do
 * seu conteúdo; aqui o verbete é o significado do nome e aponta para
 * eles por `vinculo` quando o destino já existe.
 */

export type TipoNome = 'pessoa' | 'lugar' | 'povo' | 'outro';

export interface ReferenciaNome {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

export interface VinculoNome {
  /** Destino já existente no aplicativo; nada de página duplicada. */
  tipo: 'personagem' | 'povo' | 'genealogias' | 'atlas';
  id?: string;
  rotulo: string;
}

export interface VerbeteNome {
  id: string;
  /** Nome como se lê em português (correspondência segura). */
  nomePt: string;
  /** Nome como está na fonte de Hitchcock (inglês). */
  nomeFonte: string;
  tipo: TipoNome;
  /** Significado como está na fonte (inglês, domínio público). */
  significadoFonte: string;
  /** Tradução do significado por IA, não revisada (selo na tela). */
  significadoPt: string;
  /** Original hebraico ou grego, só quando confirmado. */
  original?: string;
  transliteracao?: string;
  /** Número Strong (H/G), só quando a correspondência é segura. */
  strong?: string;
  referencias: ReferenciaNome[];
  vinculo?: VinculoNome;
  /** Incerteza declarada: remissão da fonte, etimologia debatida. */
  incerteza?: string;
}

const r = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): ReferenciaNome => ({ bookId, bookName, chapter, verse, rotulo });

const v = (verbete: VerbeteNome): VerbeteNome => verbete;

export const NOMES_AMOSTRA: VerbeteNome[] = [
  // A
  v({ id: 'adao', nomePt: 'Adão', nomeFonte: 'Adam', tipo: 'pessoa', significadoFonte: 'earthy; red', significadoPt: 'terroso; vermelho', original: 'אָדָם', transliteracao: 'Adam', strong: 'H121', referencias: [r('gen', 'Gênesis', 2, 7, 'Gênesis 2:7')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'abraao', nomePt: 'Abraão', nomeFonte: 'Abraham', tipo: 'pessoa', significadoFonte: 'father of a great multitude', significadoPt: 'pai de uma grande multidão', original: 'אַבְרָהָם', transliteracao: 'Avraham', strong: 'H85', referencias: [r('gen', 'Gênesis', 17, 5, 'Gênesis 17:5')], vinculo: { tipo: 'personagem', id: 'abraao', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'arao', nomePt: 'Arão', nomeFonte: 'Aaron', tipo: 'pessoa', significadoFonte: 'a teacher; lofty; mountain of strength', significadoPt: 'mestre; elevado; montanha de força', original: 'אַהֲרֹן', transliteracao: 'Aharon', strong: 'H175', referencias: [r('exo', 'Êxodo', 4, 14, 'Êxodo 4:14')], vinculo: { tipo: 'personagem', id: 'arao', rotulo: 'Ficha em Personagens' }, incerteza: 'A etimologia de Arão é debatida; os sentidos acima são os da fonte de 1869.' }),
  v({ id: 'agar', nomePt: 'Agar', nomeFonte: 'Agar, or Hagar', tipo: 'pessoa', significadoFonte: 'a stranger; one that fears', significadoPt: 'estrangeira; a que teme', original: 'הָגָר', transliteracao: 'Hagar', strong: 'H1904', referencias: [r('gen', 'Gênesis', 16, 1, 'Gênesis 16:1')] }),
  v({ id: 'abel', nomePt: 'Abel', nomeFonte: 'Abel', tipo: 'pessoa', significadoFonte: 'vanity; breath; vapor', significadoPt: 'vaidade; fôlego; vapor', original: 'הֶבֶל', transliteracao: 'Hevel', strong: 'H1893', referencias: [r('gen', 'Gênesis', 4, 2, 'Gênesis 4:2')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'ana', nomePt: 'Ana', nomeFonte: 'Anna', tipo: 'pessoa', significadoFonte: 'gracious; one who gives', significadoPt: 'graciosa; a que dá', original: 'Ἅννα', transliteracao: 'Anna', strong: 'G451', referencias: [r('luc', 'Lucas', 2, 36, 'Lucas 2:36')], incerteza: 'Verbete na forma grega do Novo Testamento (a profetisa Ana); a Ana do Antigo Testamento, mãe de Samuel, é outra pessoa.' }),
  v({ id: 'abigail', nomePt: 'Abigail', nomeFonte: 'Abigail', tipo: 'pessoa', significadoFonte: 'the father\'s joy', significadoPt: 'a alegria do pai', original: 'אֲבִיגַיִל', transliteracao: 'Avigayil', strong: 'H26', referencias: [r('1sa','1 Samuel',25,3,'1 Samuel 25:3')] }),
  v({ id: 'absalao', nomePt: 'Absalão', nomeFonte: 'Absalom', tipo: 'pessoa', significadoFonte: 'father of peace', significadoPt: 'pai da paz', original: 'אַבְשָׁלוֹם', transliteracao: 'Avshalom', strong: 'H53', referencias: [r('2sa','2 Samuel',3,3,'2 Samuel 3:3')] }),
  // B
  v({ id: 'belem', nomePt: 'Belém', nomeFonte: 'Beth-lehem', tipo: 'lugar', significadoFonte: 'house of bread', significadoPt: 'casa do pão', original: 'בֵּית לֶחֶם', transliteracao: 'Beit Lehem', strong: 'H1035', referencias: [r('miq', 'Miqueias', 5, 2, 'Miqueias 5:2'), r('mat', 'Mateus', 2, 1, 'Mateus 2:1')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'barnabe', nomePt: 'Barnabé', nomeFonte: 'Barnabas', tipo: 'pessoa', significadoFonte: 'son of the prophet, or of consolation', significadoPt: 'filho do profeta, ou da consolação', original: 'Βαρναβᾶς', transliteracao: 'Barnabas', strong: 'G921', referencias: [r('ato', 'Atos', 4, 36, 'Atos 4:36')], vinculo: { tipo: 'personagem', id: 'barnabe', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'benjamim', nomePt: 'Benjamim', nomeFonte: 'Benjamin', tipo: 'pessoa', significadoFonte: 'son of the right hand', significadoPt: 'filho da mão direita', original: 'בִּנְיָמִין', transliteracao: 'Binyamin', strong: 'H1144', referencias: [r('gen', 'Gênesis', 35, 18, 'Gênesis 35:18')] }),
  v({ id: 'babilonia', nomePt: 'Babilônia', nomeFonte: 'Babylon', tipo: 'lugar', significadoFonte: 'same as Babel — Babel: confusion; mixture', significadoPt: 'o mesmo que Babel — Babel: confusão; mistura', original: 'בָּבֶל', transliteracao: 'Bavel', strong: 'H894', referencias: [r('gen', 'Gênesis', 11, 9, 'Gênesis 11:9'), r('dan', 'Daniel', 1, 1, 'Daniel 1:1')], vinculo: { tipo: 'povo', id: 'babilonios', rotulo: 'Ver em Povos' }, incerteza: 'Na fonte, Babilônia apenas remete a Babel; cidade, império e povo levam o mesmo nome.' }),
  v({ id: 'boaz', nomePt: 'Boaz', nomeFonte: 'Boaz, or Booz', tipo: 'pessoa', significadoFonte: 'in strength', significadoPt: 'na força', original: 'בֹּעַז', transliteracao: 'Boaz', strong: 'H1162', referencias: [r('rut', 'Rute', 2, 1, 'Rute 2:1')], incerteza: 'Boaz também é o nome de uma das colunas do templo (1 Reis 7:21).' }),
  v({ id: 'betsaida', nomePt: 'Betsaida', nomeFonte: 'Bethsaida', tipo: 'lugar', significadoFonte: 'house of fruits, or of food, or of snares', significadoPt: 'casa de frutos, ou de alimento, ou de armadilhas', original: 'Βηθσαϊδά', transliteracao: 'Bethsaida', strong: 'G966', referencias: [r('mat','Mateus',11,21,'Mateus 11:21')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'A etimologia é debatida; os sentidos acima são os da fonte de 1869.' }),
  v({ id: 'betel', nomePt: 'Betel', nomeFonte: 'Beth-el', tipo: 'lugar', significadoFonte: 'the house of God', significadoPt: 'a casa de Deus', original: 'בֵּית־אֵל', transliteracao: 'Beit-El', strong: 'H1008', referencias: [r('gen','Gênesis',28,19,'Gênesis 28:19')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  // C
  v({ id: 'caim', nomePt: 'Caim', nomeFonte: 'Cain', tipo: 'pessoa', significadoFonte: 'possession, or possessed', significadoPt: 'possessão, ou possuído', original: 'קַיִן', transliteracao: 'Qayin', strong: 'H7014', referencias: [r('gen', 'Gênesis', 4, 1, 'Gênesis 4:1')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'canaa', nomePt: 'Canaã', nomeFonte: 'Canaan', tipo: 'lugar', significadoFonte: 'merchant; trader; or that humbles and subdues', significadoPt: 'mercador; comerciante; ou o que humilha e subjuga', original: 'כְּנַעַן', transliteracao: 'Kenaan', strong: 'H3667', referencias: [r('gen', 'Gênesis', 12, 5, 'Gênesis 12:5')], vinculo: { tipo: 'povo', id: 'cananeus', rotulo: 'Ver em Povos' }, incerteza: 'Nome de pessoa, terra e povo no texto; a etimologia é debatida e os sentidos são os da fonte.' }),
  v({ id: 'corinto', nomePt: 'Corinto', nomeFonte: 'Corinth', tipo: 'lugar', significadoFonte: 'which is satisfied; ornament; beauty', significadoPt: 'a que se satisfaz; ornamento; beleza', original: 'Κόρινθος', transliteracao: 'Korinthos', strong: 'G2882', referencias: [r('ato', 'Atos', 18, 1, 'Atos 18:1')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia incerta; sentidos conforme a fonte de 1869.' }),
  v({ id: 'caifas', nomePt: 'Caifás', nomeFonte: 'Caiphas', tipo: 'pessoa', significadoFonte: 'he that seeks with diligence; one that vomiteth', significadoPt: 'o que busca com diligência; o que vomita', original: 'Καϊάφας', transliteracao: 'Kaiaphas', strong: 'G2533', referencias: [r('mat', 'Mateus', 26, 3, 'Mateus 26:3')], vinculo: { tipo: 'personagem', id: 'caifas', rotulo: 'Ficha em Personagens' }, incerteza: 'Etimologia incerta; sentidos conforme a fonte de 1869.' }),
  v({ id: 'ciro', nomePt: 'Ciro', nomeFonte: 'Cyrus', tipo: 'pessoa', significadoFonte: 'as miserable; as heir', significadoPt: 'como miserável; como herdeiro', original: 'כּוֹרֶשׁ', transliteracao: 'Koresh', strong: 'H3566', referencias: [r('esd', 'Esdras', 1, 1, 'Esdras 1:1')], vinculo: { tipo: 'personagem', id: 'ciro', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome persa de etimologia debatida; os sentidos acima são os da fonte.' }),
  v({ id: 'cafarnaum', nomePt: 'Cafarnaum', nomeFonte: 'Capernaum', tipo: 'lugar', significadoFonte: 'the field of repentance; city of comfort', significadoPt: 'o campo do arrependimento; cidade de consolo', original: 'Καφαρναούμ', transliteracao: 'Kapharnaoum', strong: 'G2584', referencias: [r('mat','Mateus',4,13,'Mateus 4:13')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia debatida; sentidos conforme a fonte.' }),
  v({ id: 'calebe', nomePt: 'Calebe', nomeFonte: 'Caleb', tipo: 'pessoa', significadoFonte: 'a dog; a crow; a basket', significadoPt: 'cão; corvo; cesto', original: 'כָּלֵב', transliteracao: 'Kalev', strong: 'H3612', referencias: [r('num','Números',13,6,'Números 13:6')], incerteza: 'Etimologia debatida; sentidos conforme a fonte de 1869.' }),
  // D
  v({ id: 'davi', nomePt: 'Davi', nomeFonte: 'David', tipo: 'pessoa', significadoFonte: 'well-beloved, dear', significadoPt: 'bem-amado, querido', original: 'דָּוִד', transliteracao: 'David', strong: 'H1732', referencias: [r('1sa', '1 Samuel', 16, 13, '1 Samuel 16:13')], vinculo: { tipo: 'personagem', id: 'davi', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'debora', nomePt: 'Débora', nomeFonte: 'Deborah', tipo: 'pessoa', significadoFonte: 'word; thing; a bee', significadoPt: 'palavra; coisa; abelha', original: 'דְּבוֹרָה', transliteracao: 'Devorah', strong: 'H1683', referencias: [r('jui', 'Juízes', 4, 4, 'Juízes 4:4')], vinculo: { tipo: 'personagem', id: 'debora', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'daniel', nomePt: 'Daniel', nomeFonte: 'Daniel', tipo: 'pessoa', significadoFonte: 'judgment of God; God my judge', significadoPt: 'juízo de Deus; Deus é meu juiz', original: 'דָּנִיֵּאל', transliteracao: 'Daniyyel', strong: 'H1840', referencias: [r('dan', 'Daniel', 1, 6, 'Daniel 1:6')], vinculo: { tipo: 'personagem', id: 'daniel', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'dalila', nomePt: 'Dalila', nomeFonte: 'Delilah', tipo: 'pessoa', significadoFonte: 'poor; small; head of hair', significadoPt: 'pobre; pequena; cabeleira', original: 'דְּלִילָה', transliteracao: 'Delilah', strong: 'H1807', referencias: [r('jui', 'Juízes', 16, 4, 'Juízes 16:4')] }),
  v({ id: 'damasco', nomePt: 'Damasco', nomeFonte: 'Damascus', tipo: 'lugar', significadoFonte: 'a sack full of blood; the similitude of burning', significadoPt: 'um saco cheio de sangue; semelhança de queimadura', original: 'דַּמֶּשֶׂק', transliteracao: 'Dammeseq', strong: 'H1834', referencias: [r('gen', 'Gênesis', 14, 15, 'Gênesis 14:15'), r('ato', 'Atos', 9, 3, 'Atos 9:3')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia antiga incerta; sentidos conforme a fonte de 1869.' }),
  v({ id: 'dina', nomePt: 'Diná', nomeFonte: 'Dinah', tipo: 'pessoa', significadoFonte: 'judgment; who judges', significadoPt: 'juízo; a que julga', original: 'דִּינָה', transliteracao: 'Dinah', strong: 'H1783', referencias: [r('gen','Gênesis',30,21,'Gênesis 30:21')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'dario', nomePt: 'Dario', nomeFonte: 'Darius', tipo: 'pessoa', significadoFonte: 'he that informs himself', significadoPt: 'o que se informa', original: 'דָּרְיָוֶשׁ', transliteracao: 'Daryavesh', strong: 'H1867', referencias: [r('esd','Esdras',4,5,'Esdras 4:5')], incerteza: 'Nome persa de vários reis; a referência é ao rei Dario dos dias de Esdras. Etimologia conforme a fonte.' }),
  // E
  v({ id: 'eva', nomePt: 'Eva', nomeFonte: 'Eve', tipo: 'pessoa', significadoFonte: 'living; enlivening', significadoPt: 'vivente; a que dá vida', original: 'חַוָּה', transliteracao: 'Chavvah', strong: 'H2332', referencias: [r('gen', 'Gênesis', 3, 20, 'Gênesis 3:20')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'elias', nomePt: 'Elias', nomeFonte: 'Elijah', tipo: 'pessoa', significadoFonte: 'God the Lord, the strong Lord', significadoPt: 'Deus é o Senhor, o Senhor forte', original: 'אֵלִיָּהוּ', transliteracao: 'Eliyahu', strong: 'H452', referencias: [r('1re', '1 Reis', 17, 1, '1 Reis 17:1')], vinculo: { tipo: 'personagem', id: 'elias', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'ester', nomePt: 'Ester', nomeFonte: 'Esther', tipo: 'pessoa', significadoFonte: 'secret; hidden', significadoPt: 'secreta; oculta', original: 'אֶסְתֵּר', transliteracao: 'Ester', strong: 'H635', referencias: [r('est', 'Ester', 2, 7, 'Ester 2:7')], vinculo: { tipo: 'personagem', id: 'ester', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome de origem persa provável; o sentido acima é o da fonte.' }),
  v({ id: 'eliseu', nomePt: 'Eliseu', nomeFonte: 'Elisha', tipo: 'pessoa', significadoFonte: 'salvation of God', significadoPt: 'salvação de Deus', original: 'אֱלִישָׁע', transliteracao: 'Elisha', strong: 'H477', referencias: [r('1re', '1 Reis', 19, 16, '1 Reis 19:16')] }),
  v({ id: 'esdras', nomePt: 'Esdras', nomeFonte: 'Ezra', tipo: 'pessoa', significadoFonte: 'help; court', significadoPt: 'ajuda; pátio', original: 'עֶזְרָא', transliteracao: 'Ezra', strong: 'H5830', referencias: [r('esd', 'Esdras', 7, 6, 'Esdras 7:6')], vinculo: { tipo: 'personagem', id: 'esdras', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'enoque', nomePt: 'Enoque', nomeFonte: 'Enoch', tipo: 'pessoa', significadoFonte: 'dedicated; disciplined', significadoPt: 'dedicado; disciplinado', original: 'חֲנוֹךְ', transliteracao: 'Chanokh', strong: 'H2585', referencias: [r('gen','Gênesis',5,18,'Gênesis 5:18')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' }, incerteza: 'Há dois Enoques em Gênesis; a referência é ao filho de Jarede, pai de Matusalém.' }),
  v({ id: 'ezequiel', nomePt: 'Ezequiel', nomeFonte: 'Ezekiel', tipo: 'pessoa', significadoFonte: 'the strength of God', significadoPt: 'a força de Deus', original: 'יְחֶזְקֵאל', transliteracao: 'Yechezqel', strong: 'H3168', referencias: [r('eze','Ezequiel',1,3,'Ezequiel 1:3')] }),
  // F
  v({ id: 'filipe', nomePt: 'Filipe', nomeFonte: 'Philip', tipo: 'pessoa', significadoFonte: 'warlike; a lover of horses', significadoPt: 'guerreiro; amante de cavalos', original: 'Φίλιππος', transliteracao: 'Philippos', strong: 'G5376', referencias: [r('mat', 'Mateus', 10, 3, 'Mateus 10:3')] }),
  v({ id: 'felix', nomePt: 'Félix', nomeFonte: 'Felix', tipo: 'pessoa', significadoFonte: 'happy, prosperous', significadoPt: 'feliz, próspero', original: 'Φῆλιξ', transliteracao: 'Phelix', strong: 'G5344', referencias: [r('ato', 'Atos', 23, 24, 'Atos 23:24')] }),
  v({ id: 'farao', nomePt: 'Faraó', nomeFonte: 'Pharaoh', tipo: 'outro', significadoFonte: 'that disperses; that spoils', significadoPt: 'o que dispersa; o que despoja', original: 'פַּרְעֹה', transliteracao: 'Paroh', strong: 'H6547', referencias: [r('exo', 'Êxodo', 5, 1, 'Êxodo 5:1')], incerteza: 'Título dos reis do Egito, não nome próprio de uma só pessoa; etimologia conforme a fonte.' }),
  v({ id: 'febe', nomePt: 'Febe', nomeFonte: 'Phebe', tipo: 'pessoa', significadoFonte: 'shining; pure', significadoPt: 'brilhante; pura', original: 'Φοίβη', transliteracao: 'Phoibe', strong: 'G5402', referencias: [r('rom', 'Romanos', 16, 1, 'Romanos 16:1')] }),
  v({ id: 'filemom', nomePt: 'Filemom', nomeFonte: 'Philemon', tipo: 'pessoa', significadoFonte: 'who kisses', significadoPt: 'o que beija', original: 'Φιλήμων', transliteracao: 'Philemon', strong: 'G5371', referencias: [r('flm', 'Filemom', 1, 1, 'Filemom 1:1')] }),
  v({ id: 'filadelfia', nomePt: 'Filadélfia', nomeFonte: 'Philadelphia', tipo: 'lugar', significadoFonte: 'love of a brother', significadoPt: 'amor de irmão', original: 'Φιλαδέλφεια', transliteracao: 'Philadelpheia', strong: 'G5359', referencias: [r('apo','Apocalipse',3,7,'Apocalipse 3:7')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'festo', nomePt: 'Festo', nomeFonte: 'Festus', tipo: 'pessoa', significadoFonte: 'festive, joyful', significadoPt: 'festivo, alegre', original: 'Φῆστος', transliteracao: 'Phestos', strong: 'G5347', referencias: [r('ato','Atos',24,27,'Atos 24:27')] }),
  // G
  v({ id: 'gabriel', nomePt: 'Gabriel', nomeFonte: 'Gabriel', tipo: 'pessoa', significadoFonte: 'God is my strength', significadoPt: 'Deus é a minha força', original: 'גַּבְרִיאֵל', transliteracao: 'Gavriyel', strong: 'H1403', referencias: [r('dan', 'Daniel', 8, 16, 'Daniel 8:16'), r('luc', 'Lucas', 1, 26, 'Lucas 1:26')] }),
  v({ id: 'gideao', nomePt: 'Gideão', nomeFonte: 'Gideon', tipo: 'pessoa', significadoFonte: 'he that bruises or breaks; a destroyer', significadoPt: 'o que fere ou quebra; destruidor', original: 'גִּדְעוֹן', transliteracao: 'Gidon', strong: 'H1439', referencias: [r('jui', 'Juízes', 6, 11, 'Juízes 6:11')], vinculo: { tipo: 'personagem', id: 'gideao', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'golias', nomePt: 'Golias', nomeFonte: 'Goliath', tipo: 'pessoa', significadoFonte: 'passage; revolution; heap', significadoPt: 'passagem; revolução; monte', original: 'גָּלְיָת', transliteracao: 'Golyat', strong: 'H1555', referencias: [r('1sa', '1 Samuel', 17, 4, '1 Samuel 17:4')], incerteza: 'Etimologia incerta; sentidos conforme a fonte de 1869.' }),
  v({ id: 'gamaliel', nomePt: 'Gamaliel', nomeFonte: 'Gamaliel', tipo: 'pessoa', significadoFonte: 'recompense of God; camel of God', significadoPt: 'recompensa de Deus; camelo de Deus', original: 'Γαμαλιήλ', transliteracao: 'Gamaliel', strong: 'G1059', referencias: [r('ato', 'Atos', 5, 34, 'Atos 5:34')], vinculo: { tipo: 'personagem', id: 'gamaliel', rotulo: 'Ficha em Personagens' }, incerteza: 'Também há um Gamaliel no Antigo Testamento (Números 1:10), outra pessoa.' }),
  v({ id: 'getsemani', nomePt: 'Getsêmani', nomeFonte: 'Gethsemane', tipo: 'lugar', significadoFonte: 'a very fat or plentiful vale', significadoPt: 'um vale muito fértil ou abundante', original: 'Γεθσημανί', transliteracao: 'Gethsemani', strong: 'G1068', referencias: [r('mat', 'Mateus', 26, 36, 'Mateus 26:36')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'O sentido da fonte difere da leitura mais comum do nome, ligada a prensa de azeite; aqui fica o que a fonte diz.' }),
  v({ id: 'galacia', nomePt: 'Galácia', nomeFonte: 'Galatia', tipo: 'lugar', significadoFonte: 'white; the color of milk', significadoPt: 'branca; cor de leite', original: 'Γαλατία', transliteracao: 'Galatia', strong: 'G1053', referencias: [r('ato','Atos',16,6,'Atos 16:6')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Região da Ásia Menor; etimologia conforme a fonte.' }),
  v({ id: 'golgota', nomePt: 'Gólgota', nomeFonte: 'Golgotha', tipo: 'lugar', significadoFonte: 'a heap of skulls; something skull-shaped', significadoPt: 'monte de caveiras; algo em forma de caveira', original: 'Γολγοθᾶ', transliteracao: 'Golgotha', strong: 'G1115', referencias: [r('mat','Mateus',27,33,'Mateus 27:33')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  // H
  v({ id: 'hebrom', nomePt: 'Hebrom', nomeFonte: 'Hebron', tipo: 'lugar', significadoFonte: 'society; friendship', significadoPt: 'sociedade; amizade', original: 'חֶבְרוֹן', transliteracao: 'Chevron', strong: 'H2275', referencias: [r('gen', 'Gênesis', 13, 18, 'Gênesis 13:18')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'herodes', nomePt: 'Herodes', nomeFonte: 'Herod', tipo: 'pessoa', significadoFonte: 'son of a hero', significadoPt: 'filho de um herói', original: 'Ἡρῴδης', transliteracao: 'Herodes', strong: 'G2264', referencias: [r('mat', 'Mateus', 2, 1, 'Mateus 2:1')], vinculo: { tipo: 'personagem', id: 'herodes-grande', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome de vários governantes da mesma família; a ficha ligada é a de Herodes, o Grande.' }),
  v({ id: 'habacuque', nomePt: 'Habacuque', nomeFonte: 'Habakkuk', tipo: 'pessoa', significadoFonte: 'he that embraces; a wrestler', significadoPt: 'o que abraça; lutador', original: 'חֲבַקּוּק', transliteracao: 'Chavaqquq', strong: 'H2265', referencias: [r('hab', 'Habacuque', 1, 1, 'Habacuque 1:1')] }),
  v({ id: 'hulda', nomePt: 'Hulda', nomeFonte: 'Huldah', tipo: 'pessoa', significadoFonte: 'the world', significadoPt: 'o mundo', original: 'חֻלְדָּה', transliteracao: 'Chuldah', strong: 'H2468', referencias: [r('2re', '2 Reis', 22, 14, '2 Reis 22:14')], incerteza: 'Etimologia debatida; o sentido acima é o da fonte.' }),
  v({ id: 'hermom', nomePt: 'Hermom', nomeFonte: 'Hermon', tipo: 'lugar', significadoFonte: 'anathema; devoted to destruction', significadoPt: 'anátema; consagrado à destruição', original: 'חֶרְמוֹן', transliteracao: 'Chermon', strong: 'H2768', referencias: [r('deu','Deuteronômio',3,8,'Deuteronômio 3:8')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Monte ao norte da terra; etimologia conforme a fonte.' }),
  v({ id: 'hazael', nomePt: 'Hazael', nomeFonte: 'Hazael', tipo: 'pessoa', significadoFonte: 'that sees God', significadoPt: 'o que vê Deus', original: 'חֲזָאֵל', transliteracao: 'Chazael', strong: 'H2371', referencias: [r('1re','1 Reis',19,15,'1 Reis 19:15')] }),
  // I
  v({ id: 'isaque', nomePt: 'Isaque', nomeFonte: 'Isaac', tipo: 'pessoa', significadoFonte: 'laughter', significadoPt: 'riso', original: 'יִצְחָק', transliteracao: 'Yitzchak', strong: 'H3327', referencias: [r('gen', 'Gênesis', 21, 3, 'Gênesis 21:3')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'israel', nomePt: 'Israel', nomeFonte: 'Israel', tipo: 'pessoa', significadoFonte: 'who prevails with God', significadoPt: 'o que prevalece com Deus', original: 'יִשְׂרָאֵל', transliteracao: 'Yisrael', strong: 'H3478', referencias: [r('gen', 'Gênesis', 32, 28, 'Gênesis 32:28')], incerteza: 'Nome dado a Jacó e depois ao povo; a leitura do nome é debatida e o sentido acima é o da fonte.' }),
  v({ id: 'isaias', nomePt: 'Isaías', nomeFonte: 'Isaiah', tipo: 'pessoa', significadoFonte: 'the salvation of the Lord', significadoPt: 'a salvação do Senhor', original: 'יְשַׁעְיָהוּ', transliteracao: 'Yeshayahu', strong: 'H3470', referencias: [r('isa', 'Isaías', 1, 1, 'Isaías 1:1')], vinculo: { tipo: 'personagem', id: 'isaias', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'ismael', nomePt: 'Ismael', nomeFonte: 'Ishmael', tipo: 'pessoa', significadoFonte: 'God that hears', significadoPt: 'Deus que ouve', original: 'יִשְׁמָעֵאל', transliteracao: 'Yishmael', strong: 'H3458', referencias: [r('gen', 'Gênesis', 16, 11, 'Gênesis 16:11')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'isabel', nomePt: 'Isabel', nomeFonte: 'Elisabeth, Elizabeth', tipo: 'pessoa', significadoFonte: 'the oath, or fullness, of God', significadoPt: 'o juramento, ou a plenitude, de Deus', original: 'Ἐλισάβετ', transliteracao: 'Elisabet', strong: 'G1665', referencias: [r('luc', 'Lucas', 1, 5, 'Lucas 1:5')] }),
  v({ id: 'isbosete', nomePt: 'Isbosete', nomeFonte: 'Ishbosheth', tipo: 'pessoa', significadoFonte: 'a man of shame', significadoPt: 'homem de vergonha', original: 'אִישׁ־בֹּשֶׁת', transliteracao: 'Ish-Boshet', strong: 'H378', referencias: [r('2sa','2 Samuel',2,8,'2 Samuel 2:8')] }),
  v({ id: 'icabode', nomePt: 'Icabode', nomeFonte: 'Ichabod', tipo: 'pessoa', significadoFonte: 'where is the glory? or, no glory', significadoPt: 'onde está a glória? ou, sem glória', original: 'אִי־כָבוֹד', transliteracao: 'I-Khavod', strong: 'H350', referencias: [r('1sa','1 Samuel',4,21,'1 Samuel 4:21')] }),
  // J
  v({ id: 'jaco', nomePt: 'Jacó', nomeFonte: 'Jacob', tipo: 'pessoa', significadoFonte: 'that supplants, undermines; the heel', significadoPt: 'o que suplanta, enfraquece; o calcanhar', original: 'יַעֲקֹב', transliteracao: 'Yaakov', strong: 'H3290', referencias: [r('gen', 'Gênesis', 25, 26, 'Gênesis 25:26')], vinculo: { tipo: 'personagem', id: 'jaco', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'jesus', nomePt: 'Jesus', nomeFonte: 'Jesus', tipo: 'pessoa', significadoFonte: 'savior; deliverer', significadoPt: 'Salvador; libertador', original: 'Ἰησοῦς', transliteracao: 'Iesous', strong: 'G2424', referencias: [r('mat', 'Mateus', 1, 21, 'Mateus 1:21')] }),
  v({ id: 'jerusalem', nomePt: 'Jerusalém', nomeFonte: 'Jerusalem', tipo: 'lugar', significadoFonte: 'vision of peace', significadoPt: 'visão de paz', original: 'יְרוּשָׁלַיִם', transliteracao: 'Yerushalayim', strong: 'H3389', referencias: [r('2sa', '2 Samuel', 5, 6, '2 Samuel 5:6')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'A etimologia antiga da cidade é debatida; o sentido acima é o da fonte.' }),
  v({ id: 'jonas', nomePt: 'Jonas', nomeFonte: 'Jonah, or Jonas', tipo: 'pessoa', significadoFonte: 'a dove; he that oppresses; destroyer', significadoPt: 'pomba; o que oprime; destruidor', original: 'יוֹנָה', transliteracao: 'Yonah', strong: 'H3124', referencias: [r('jon', 'Jonas', 1, 1, 'Jonas 1:1')] }),
  v({ id: 'jose', nomePt: 'José', nomeFonte: 'Joseph', tipo: 'pessoa', significadoFonte: 'increase; addition', significadoPt: 'aumento; acréscimo', original: 'יוֹסֵף', transliteracao: 'Yosef', strong: 'H3130', referencias: [r('gen', 'Gênesis', 30, 24, 'Gênesis 30:24')], vinculo: { tipo: 'personagem', id: 'jose-egito', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome de várias pessoas; a ficha ligada é a de José do Egito.' }),
  v({ id: 'jeremias', nomePt: 'Jeremias', nomeFonte: 'Jeremiah', tipo: 'pessoa', significadoFonte: 'exaltation of the Lord', significadoPt: 'exaltação do Senhor', original: 'יִרְמְיָהוּ', transliteracao: 'Yirmeyahu', strong: 'H3414', referencias: [r('jer', 'Jeremias', 1, 1, 'Jeremias 1:1')], vinculo: { tipo: 'personagem', id: 'jeremias', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'joao', nomePt: 'João', nomeFonte: 'John', tipo: 'pessoa', significadoFonte: 'the grace or mercy of the Lord', significadoPt: 'a graça ou misericórdia do Senhor', original: 'Ἰωάννης', transliteracao: 'Ioannes', strong: 'G2491', referencias: [r('luc', 'Lucas', 1, 13, 'Lucas 1:13'), r('joa', 'João', 1, 6, 'João 1:6')], incerteza: 'Nome de várias pessoas, de João Batista ao apóstolo João; cada um tem sua ficha em Personagens.' }),
  v({ id: 'josue', nomePt: 'Josué', nomeFonte: 'Joshua', tipo: 'pessoa', significadoFonte: 'a savior; a deliverer', significadoPt: 'salvador; libertador', original: 'יְהוֹשֻׁעַ', transliteracao: 'Yehoshua', strong: 'H3091', referencias: [r('jos', 'Josué', 1, 1, 'Josué 1:1')] }),
  v({ id: 'juda', nomePt: 'Judá', nomeFonte: 'Judah', tipo: 'pessoa', significadoFonte: 'the praise of the Lord; confession', significadoPt: 'o louvor do Senhor; confissão', original: 'יְהוּדָה', transliteracao: 'Yehudah', strong: 'H3063', referencias: [r('gen','Gênesis',29,35,'Gênesis 29:35')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' }, incerteza: 'Nome do filho de Jacó e depois da tribo e do reino do sul.' }),
  v({ id: 'jezabel', nomePt: 'Jezabel', nomeFonte: 'Jezebel', tipo: 'pessoa', significadoFonte: 'chaste', significadoPt: 'casta', original: 'אִיזֶבֶל', transliteracao: 'Izevel', strong: 'H348', referencias: [r('1re','1 Reis',16,31,'1 Reis 16:31')], incerteza: 'Etimologia muito debatida; o sentido acima é o da fonte de 1869.' }),
  v({ id: 'judas', nomePt: 'Judas', nomeFonte: 'Judas, Jude', tipo: 'pessoa', significadoFonte: 'same as Judah — Judah: the praise of the Lord; confession', significadoPt: 'o mesmo que Judá — Judá: o louvor do Senhor; confissão', original: 'Ἰούδας', transliteracao: 'Ioudas', strong: 'G2455', referencias: [r('mat','Mateus',10,4,'Mateus 10:4')], incerteza: 'Na fonte, Judas apenas remete a Judá; nome de várias pessoas, a referência é ao apóstolo que traiu Jesus.' }),
  // L
  v({ id: 'levi', nomePt: 'Levi', nomeFonte: 'Levi', tipo: 'pessoa', significadoFonte: 'associated with him', significadoPt: 'associado a ele', original: 'לֵוִי', transliteracao: 'Levi', strong: 'H3878', referencias: [r('gen', 'Gênesis', 29, 34, 'Gênesis 29:34')] }),
  v({ id: 'lucas', nomePt: 'Lucas', nomeFonte: 'Luke', tipo: 'pessoa', significadoFonte: 'luminous; white', significadoPt: 'luminoso; branco', original: 'Λουκᾶς', transliteracao: 'Loukas', strong: 'G3065', referencias: [r('col', 'Colossenses', 4, 14, 'Colossenses 4:14')] }),
  v({ id: 'lazaro', nomePt: 'Lázaro', nomeFonte: 'Lazarus', tipo: 'pessoa', significadoFonte: 'assistance of God', significadoPt: 'auxílio de Deus', original: 'Λάζαρος', transliteracao: 'Lazaros', strong: 'G2976', referencias: [r('joa', 'João', 11, 1, 'João 11:1')], incerteza: 'Também é o nome do mendigo da parábola de Lucas 16, outra figura.' }),
  v({ id: 'lia', nomePt: 'Lia', nomeFonte: 'Leah', tipo: 'pessoa', significadoFonte: 'weary; tired', significadoPt: 'cansada; fatigada', original: 'לֵאָה', transliteracao: 'Leah', strong: 'H3812', referencias: [r('gen', 'Gênesis', 29, 16, 'Gênesis 29:16')] }),
  v({ id: 'lameque', nomePt: 'Lameque', nomeFonte: 'Lamech', tipo: 'pessoa', significadoFonte: 'poor; made low', significadoPt: 'pobre; humilhado', original: 'לֶמֶךְ', transliteracao: 'Lemekh', strong: 'H3929', referencias: [r('gen','Gênesis',4,18,'Gênesis 4:18')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' }, incerteza: 'Há dois Lameques em Gênesis; a referência é ao da linhagem de Caim.' }),
  v({ id: 'lo', nomePt: 'Ló', nomeFonte: 'Lot, Lotan', tipo: 'pessoa', significadoFonte: 'wrapt up; hidden; covered; myrrh; rosin', significadoPt: 'envolto; oculto; coberto; mirra; resina', original: 'לוֹט', transliteracao: 'Lot', strong: 'H3876', referencias: [r('gen','Gênesis',11,27,'Gênesis 11:27')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' }, incerteza: 'A fonte junta Ló e Lotã num verbete só; aqui vale Ló, sobrinho de Abraão.' }),
  // M
  v({ id: 'moises', nomePt: 'Moisés', nomeFonte: 'Moses', tipo: 'pessoa', significadoFonte: 'taken out; drawn forth', significadoPt: 'tirado; retirado (das águas)', original: 'מֹשֶׁה', transliteracao: 'Mosheh', strong: 'H4872', referencias: [r('exo', 'Êxodo', 2, 10, 'Êxodo 2:10')], vinculo: { tipo: 'personagem', id: 'moises', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'maria', nomePt: 'Maria', nomeFonte: 'Mary', tipo: 'pessoa', significadoFonte: 'same as Miriam — Miriam: rebellion', significadoPt: 'o mesmo que Miriã — Miriã: rebelião', original: 'Μαρία', transliteracao: 'Maria', strong: 'G3137', referencias: [r('luc', 'Lucas', 1, 27, 'Lucas 1:27')], vinculo: { tipo: 'personagem', id: 'maria-nazare', rotulo: 'Ficha em Personagens' }, incerteza: 'Na fonte, Maria apenas remete a Miriã, e a etimologia é muito debatida; não tome o sentido como certo.' }),
  v({ id: 'miqueias', nomePt: 'Miqueias', nomeFonte: 'Micah', tipo: 'pessoa', significadoFonte: 'poor; humble', significadoPt: 'pobre; humilde', original: 'מִיכָה', transliteracao: 'Mikhah', strong: 'H4318', referencias: [r('miq', 'Miqueias', 1, 1, 'Miqueias 1:1')], incerteza: 'Forma curta de Micaías (“quem é como o Senhor?”); o sentido acima é o que a fonte dá ao verbete.' }),
  v({ id: 'marta', nomePt: 'Marta', nomeFonte: 'Martha', tipo: 'pessoa', significadoFonte: 'who becomes bitter; provoking', significadoPt: 'a que se torna amarga; provocante', original: 'Μάρθα', transliteracao: 'Martha', strong: 'G3136', referencias: [r('luc', 'Lucas', 10, 38, 'Lucas 10:38')] }),
  v({ id: 'mateus', nomePt: 'Mateus', nomeFonte: 'Matthew', tipo: 'pessoa', significadoFonte: 'given; a reward', significadoPt: 'dado; recompensa', original: 'Μαθθαῖος', transliteracao: 'Matthaios', strong: 'G3156', referencias: [r('mat', 'Mateus', 9, 9, 'Mateus 9:9')] }),
  v({ id: 'miria', nomePt: 'Miriã', nomeFonte: 'Miriam', tipo: 'pessoa', significadoFonte: 'rebellion', significadoPt: 'rebelião', original: 'מִרְיָם', transliteracao: 'Miryam', strong: 'H4813', referencias: [r('exo','Êxodo',15,20,'Êxodo 15:20')], incerteza: 'Etimologia muito debatida; o sentido acima é o da fonte, e é a ele que o verbete Maria remete.' }),
  v({ id: 'mefibosete', nomePt: 'Mefibosete', nomeFonte: 'Mephibosheth', tipo: 'pessoa', significadoFonte: 'out of my mouth proceeds reproach', significadoPt: 'da minha boca procede reprovação', original: 'מְפִיבֹשֶׁת', transliteracao: 'Mefivoshet', strong: 'H4648', referencias: [r('2sa','2 Samuel',4,4,'2 Samuel 4:4')], incerteza: 'Etimologia debatida; sentido conforme a fonte.' }),
  // N
  v({ id: 'noe', nomePt: 'Noé', nomeFonte: 'Noah', tipo: 'pessoa', significadoFonte: 'repose; consolation', significadoPt: 'descanso; consolo', original: 'נֹחַ', transliteracao: 'Noach', strong: 'H5146', referencias: [r('gen', 'Gênesis', 5, 29, 'Gênesis 5:29')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'nazare', nomePt: 'Nazaré', nomeFonte: 'Nazareth', tipo: 'lugar', significadoFonte: 'separated; crowned; sanctified', significadoPt: 'separada; coroada; santificada', original: 'Ναζαρέθ', transliteracao: 'Nazareth', strong: 'G3478', referencias: [r('mat', 'Mateus', 2, 23, 'Mateus 2:23')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia debatida; sentidos conforme a fonte.' }),
  v({ id: 'natanael', nomePt: 'Natanael', nomeFonte: 'Nathanael', tipo: 'pessoa', significadoFonte: 'the gift of God', significadoPt: 'dom de Deus', original: 'Ναθαναήλ', transliteracao: 'Nathanael', strong: 'G3482', referencias: [r('joa', 'João', 1, 45, 'João 1:45')] }),
  v({ id: 'neemias', nomePt: 'Neemias', nomeFonte: 'Nehemiah', tipo: 'pessoa', significadoFonte: 'consolation; repentance of the Lord', significadoPt: 'consolo; arrependimento do Senhor', original: 'נְחֶמְיָה', transliteracao: 'Nechemyah', strong: 'H5166', referencias: [r('nee', 'Neemias', 1, 1, 'Neemias 1:1')], vinculo: { tipo: 'personagem', id: 'neemias', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'nicodemos', nomePt: 'Nicodemos', nomeFonte: 'Nicodemus', tipo: 'pessoa', significadoFonte: 'victory of the people', significadoPt: 'vitória do povo', original: 'Νικόδημος', transliteracao: 'Nikodemos', strong: 'G3530', referencias: [r('joa', 'João', 3, 1, 'João 3:1')] }),
  v({ id: 'naama', nomePt: 'Naamã', nomeFonte: 'Naamah, Naaman', tipo: 'pessoa', significadoFonte: 'beautiful; agreeable', significadoPt: 'belo; agradável', original: 'נַעֲמָן', transliteracao: 'Naaman', strong: 'H5283', referencias: [r('2re','2 Reis',5,1,'2 Reis 5:1')], incerteza: 'A fonte junta Naamá e Naamã num verbete só; aqui vale Naamã, o comandante sírio.' }),
  v({ id: 'ninive', nomePt: 'Nínive', nomeFonte: 'Nineveh', tipo: 'lugar', significadoFonte: 'handsome; agreeable', significadoPt: 'formosa; agradável', original: 'נִינְוֵה', transliteracao: 'Nineveh', strong: 'H5210', referencias: [r('jon','Jonas',1,2,'Jonas 1:2')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Capital da Assíria; etimologia conforme a fonte.' }),
  // O
  v({ id: 'obadias', nomePt: 'Obadias', nomeFonte: 'Obadiah', tipo: 'pessoa', significadoFonte: 'servant of the Lord', significadoPt: 'servo do Senhor', original: 'עֹבַדְיָה', transliteracao: 'Ovadyah', strong: 'H5662', referencias: [r('oba', 'Obadias', 1, 1, 'Obadias 1:1')] }),
  v({ id: 'oseias', nomePt: 'Oseias', nomeFonte: 'Hosea, Hoshea', tipo: 'pessoa', significadoFonte: 'savior; safety', significadoPt: 'salvador; segurança', original: 'הוֹשֵׁעַ', transliteracao: 'Hoshea', strong: 'H1954', referencias: [r('ose', 'Oseias', 1, 1, 'Oseias 1:1')] }),
  v({ id: 'obede', nomePt: 'Obede', nomeFonte: 'Obed', tipo: 'pessoa', significadoFonte: 'a servant; workman', significadoPt: 'servo; trabalhador', original: 'עוֹבֵד', transliteracao: 'Oved', strong: 'H5744', referencias: [r('rut', 'Rute', 4, 17, 'Rute 4:17')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' }, incerteza: 'Nome de várias pessoas; a referência é ao filho de Rute e Boaz.' }),
  v({ id: 'onesimo', nomePt: 'Onésimo', nomeFonte: 'Onesimus', tipo: 'pessoa', significadoFonte: 'profitable; useful', significadoPt: 'proveitoso; útil', original: 'Ὀνήσιμος', transliteracao: 'Onesimos', strong: 'G3682', referencias: [r('flm', 'Filemom', 1, 10, 'Filemom 1:10')] }),
  v({ id: 'ofir', nomePt: 'Ofir', nomeFonte: 'Ophir', tipo: 'lugar', significadoFonte: 'fruitful region', significadoPt: 'região frutífera', original: 'אוֹפִיר', transliteracao: 'Ofir', strong: 'H211', referencias: [r('1re','1 Reis',9,28,'1 Reis 9:28')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Terra do ouro de Salomão, de localização debatida; Ofir também é nome de pessoa (Gênesis 10:29).' }),
  v({ id: 'onri', nomePt: 'Onri', nomeFonte: 'Omri', tipo: 'pessoa', significadoFonte: 'sheaf of corn', significadoPt: 'feixe de trigo', original: 'עָמְרִי', transliteracao: 'Omri', strong: 'H6018', referencias: [r('1re','1 Reis',16,21,'1 Reis 16:21')] }),
  // P
  v({ id: 'paulo', nomePt: 'Paulo', nomeFonte: 'Paul', tipo: 'pessoa', significadoFonte: 'small; little', significadoPt: 'pequeno; miúdo', original: 'Παῦλος', transliteracao: 'Paulos', strong: 'G3972', referencias: [r('ato', 'Atos', 13, 9, 'Atos 13:9')], vinculo: { tipo: 'personagem', id: 'paulo', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'pedro', nomePt: 'Pedro', nomeFonte: 'Peter', tipo: 'pessoa', significadoFonte: 'a rock or stone', significadoPt: 'rocha ou pedra', original: 'Πέτρος', transliteracao: 'Petros', strong: 'G4074', referencias: [r('mat', 'Mateus', 16, 18, 'Mateus 16:18')], vinculo: { tipo: 'personagem', id: 'pedro', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'pilatos', nomePt: 'Pilatos', nomeFonte: 'Pilate', tipo: 'pessoa', significadoFonte: 'armed with a dart', significadoPt: 'armado de dardo', original: 'Πιλᾶτος', transliteracao: 'Pilatos', strong: 'G4091', referencias: [r('mat', 'Mateus', 27, 2, 'Mateus 27:2')], vinculo: { tipo: 'personagem', id: 'pilatos', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'priscila', nomePt: 'Priscila', nomeFonte: 'Priscilla', tipo: 'pessoa', significadoFonte: 'same as Prisca — Prisca: ancient', significadoPt: 'o mesmo que Prisca — Prisca: antiga', original: 'Πρίσκιλλα', transliteracao: 'Priskilla', strong: 'G4252', referencias: [r('ato', 'Atos', 18, 2, 'Atos 18:2')], vinculo: { tipo: 'personagem', id: 'priscila', rotulo: 'Ficha em Personagens' }, incerteza: 'Na fonte, Priscila apenas remete a Prisca.' }),
  v({ id: 'pergamo', nomePt: 'Pérgamo', nomeFonte: 'Pergamos', tipo: 'lugar', significadoFonte: 'height; elevation', significadoPt: 'altura; elevação', original: 'Πέργαμος', transliteracao: 'Pergamos', strong: 'G4010', referencias: [r('apo', 'Apocalipse', 2, 12, 'Apocalipse 2:12')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'patmos', nomePt: 'Patmos', nomeFonte: 'Patmos', tipo: 'lugar', significadoFonte: 'mortal', significadoPt: 'mortal', original: 'Πάτμος', transliteracao: 'Patmos', strong: 'G3963', referencias: [r('apo','Apocalipse',1,9,'Apocalipse 1:9')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Ilha do exílio de João; etimologia incerta, sentido conforme a fonte.' }),
  v({ id: 'penuel', nomePt: 'Penuel', nomeFonte: 'Penuel', tipo: 'lugar', significadoFonte: 'same as Peniel — Peniel: face or vision of God; that sees God', significadoPt: 'o mesmo que Peniel — Peniel: face ou visão de Deus; o que vê Deus', original: 'פְּנוּאֵל', transliteracao: 'Penuel', strong: 'H6439', referencias: [r('gen','Gênesis',32,30,'Gênesis 32:30')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Na fonte, Penuel apenas remete a Peniel; também é nome de pessoa.' }),
  // Q
  v({ id: 'quirino', nomePt: 'Quirino', nomeFonte: 'Cyrenius', tipo: 'pessoa', significadoFonte: 'who governs', significadoPt: 'o que governa', original: 'Κυρήνιος', transliteracao: 'Kurenios', strong: 'G2958', referencias: [r('luc', 'Lucas', 2, 2, 'Lucas 2:2')] }),
  v({ id: 'quis', nomePt: 'Quis', nomeFonte: 'Kish', tipo: 'pessoa', significadoFonte: 'hard; difficult; straw; for age', significadoPt: 'duro; difícil; palha; para a idade', original: 'קִישׁ', transliteracao: 'Qish', strong: 'H7027', referencias: [r('1sa', '1 Samuel', 9, 1, '1 Samuel 9:1')], incerteza: 'Nome de várias pessoas; a referência é ao pai do rei Saul.' }),
  v({ id: 'quetura', nomePt: 'Quetura', nomeFonte: 'Keturah', tipo: 'pessoa', significadoFonte: 'that makes the incense to fume', significadoPt: 'a que faz o incenso fumegar', original: 'קְטוּרָה', transliteracao: 'Qeturah', strong: 'H6989', referencias: [r('gen', 'Gênesis', 25, 1, 'Gênesis 25:1')] }),
  v({ id: 'quedorlaomer', nomePt: 'Quedorlaomer', nomeFonte: 'Chedorlaomer', tipo: 'pessoa', significadoFonte: 'roundness of a sheaf', significadoPt: 'redondeza de um feixe', original: 'כְּדָרְלָעֹמֶר', transliteracao: 'Kedorlaomer', strong: 'H3540', referencias: [r('gen','Gênesis',14,1,'Gênesis 14:1')], incerteza: 'Nome elamita de etimologia incerta; sentido conforme a fonte.' }),
  v({ id: 'quebar', nomePt: 'Quebar', nomeFonte: 'Chebar', tipo: 'lugar', significadoFonte: 'force or strength', significadoPt: 'força ou vigor', original: 'כְּבָר', transliteracao: 'Kevar', strong: 'H3529', referencias: [r('eze','Ezequiel',1,1,'Ezequiel 1:1')], incerteza: 'Rio da Babilônia junto ao qual Ezequiel teve as visões.' }),
  // R
  v({ id: 'raquel', nomePt: 'Raquel', nomeFonte: 'Rachel', tipo: 'pessoa', significadoFonte: 'sheep', significadoPt: 'ovelha', original: 'רָחֵל', transliteracao: 'Rachel', strong: 'H7354', referencias: [r('gen', 'Gênesis', 29, 6, 'Gênesis 29:6')] }),
  v({ id: 'rute', nomePt: 'Rute', nomeFonte: 'Ruth', tipo: 'pessoa', significadoFonte: 'drunk; satisfied', significadoPt: 'embriagada; satisfeita', original: 'רוּת', transliteracao: 'Rut', strong: 'H7327', referencias: [r('rut', 'Rute', 1, 4, 'Rute 1:4')], vinculo: { tipo: 'personagem', id: 'rute', rotulo: 'Ficha em Personagens' }, incerteza: 'Etimologia debatida (também ligada a “amiga/companheira”); o sentido acima é o da fonte.' }),
  v({ id: 'roboao', nomePt: 'Roboão', nomeFonte: 'Rehoboam', tipo: 'pessoa', significadoFonte: 'who sets the people at liberty', significadoPt: 'o que liberta o povo', original: 'רְחַבְעָם', transliteracao: 'Rechavam', strong: 'H7346', referencias: [r('1re', '1 Reis', 11, 43, '1 Reis 11:43')] }),
  v({ id: 'rebeca', nomePt: 'Rebeca', nomeFonte: 'Rebekah', tipo: 'pessoa', significadoFonte: 'fat; fattened; a quarrel appeased', significadoPt: 'gorda; engordada; contenda apaziguada', original: 'רִבְקָה', transliteracao: 'Rivqah', strong: 'H7259', referencias: [r('gen', 'Gênesis', 24, 15, 'Gênesis 24:15')] }),
  v({ id: 'ruben', nomePt: 'Rúben', nomeFonte: 'Reuben', tipo: 'pessoa', significadoFonte: 'who sees the son; the vision of the son', significadoPt: 'o que vê o filho; a visão do filho', original: 'רְאוּבֵן', transliteracao: 'Reuven', strong: 'H7205', referencias: [r('gen', 'Gênesis', 29, 32, 'Gênesis 29:32')] }),
  v({ id: 'raabe', nomePt: 'Raabe', nomeFonte: 'Rahab', tipo: 'pessoa', significadoFonte: 'large; extended (name of a woman)', significadoPt: 'ampla; extensa (nome de mulher)', original: 'רָחָב', transliteracao: 'Rachav', strong: 'H7343', referencias: [r('jos','Josué',2,1,'Josué 2:1')], incerteza: 'A fonte traz outro verbete Raabe, aplicado ao Egito; aqui vale a mulher de Jericó.' }),
  v({ id: 'roma', nomePt: 'Roma', nomeFonte: 'Rome', tipo: 'lugar', significadoFonte: 'strength; power', significadoPt: 'força; poder', original: 'Ῥώμη', transliteracao: 'Rhome', strong: 'G4516', referencias: [r('ato','Atos',28,14,'Atos 28:14')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  // S
  v({ id: 'salomao', nomePt: 'Salomão', nomeFonte: 'Solomon', tipo: 'pessoa', significadoFonte: 'peaceable; perfect; one who recompenses', significadoPt: 'pacífico; perfeito; o que recompensa', original: 'שְׁלֹמֹה', transliteracao: 'Shelomoh', strong: 'H8010', referencias: [r('2sa', '2 Samuel', 12, 24, '2 Samuel 12:24')], vinculo: { tipo: 'personagem', id: 'salomao', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'samuel', nomePt: 'Samuel', nomeFonte: 'Samuel', tipo: 'pessoa', significadoFonte: 'heard of God; asked of God', significadoPt: 'ouvido por Deus; pedido a Deus', original: 'שְׁמוּאֵל', transliteracao: 'Shemuel', strong: 'H8050', referencias: [r('1sa', '1 Samuel', 1, 20, '1 Samuel 1:20')], vinculo: { tipo: 'personagem', id: 'samuel', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'sara', nomePt: 'Sara', nomeFonte: 'Sarah', tipo: 'pessoa', significadoFonte: 'lady; princess; princess of the multitude', significadoPt: 'senhora; princesa; princesa da multidão', original: 'שָׂרָה', transliteracao: 'Sarah', strong: 'H8283', referencias: [r('gen', 'Gênesis', 17, 15, 'Gênesis 17:15')], vinculo: { tipo: 'personagem', id: 'sara', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'sansao', nomePt: 'Sansão', nomeFonte: 'Samson', tipo: 'pessoa', significadoFonte: 'his sun; his service; there the second time', significadoPt: 'seu sol; seu serviço; ali pela segunda vez', original: 'שִׁמְשׁוֹן', transliteracao: 'Shimshon', strong: 'H8123', referencias: [r('jui', 'Juízes', 13, 24, 'Juízes 13:24')], vinculo: { tipo: 'personagem', id: 'sansao', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'saul', nomePt: 'Saul', nomeFonte: 'Saul', tipo: 'pessoa', significadoFonte: 'demanded; lent; ditch; death', significadoPt: 'pedido; emprestado; cova; morte', original: 'שָׁאוּל', transliteracao: 'Shaul', strong: 'H7586', referencias: [r('1sa', '1 Samuel', 9, 2, '1 Samuel 9:2')], vinculo: { tipo: 'personagem', id: 'saul', rotulo: 'Ficha em Personagens' }, incerteza: 'Saulo, nome hebraico de Paulo, é outra pessoa.' }),
  v({ id: 'samaria', nomePt: 'Samaria', nomeFonte: 'Samaria', tipo: 'lugar', significadoFonte: 'watch-mountain', significadoPt: 'montanha de vigia', original: 'שֹׁמְרוֹן', transliteracao: 'Shomron', strong: 'H8111', referencias: [r('1re','1 Reis',16,24,'1 Reis 16:24')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Cidade fundada por Onri e depois nome da região.' }),
  v({ id: 'siao', nomePt: 'Sião', nomeFonte: 'Zion', tipo: 'lugar', significadoFonte: 'monument; raised up; sepulcher', significadoPt: 'monumento; levantado; sepulcro', original: 'צִיּוֹן', transliteracao: 'Tziyyon', strong: 'H6726', referencias: [r('2sa','2 Samuel',5,7,'2 Samuel 5:7')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia debatida; sentidos conforme a fonte de 1869.' }),
  // T
  v({ id: 'timoteo', nomePt: 'Timóteo', nomeFonte: 'Timotheus', tipo: 'pessoa', significadoFonte: 'honor of God; valued of God', significadoPt: 'honra de Deus; estimado por Deus', original: 'Τιμόθεος', transliteracao: 'Timotheos', strong: 'G5095', referencias: [r('ato', 'Atos', 16, 1, 'Atos 16:1')], vinculo: { tipo: 'personagem', id: 'timoteo', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'tito', nomePt: 'Tito', nomeFonte: 'Titus', tipo: 'pessoa', significadoFonte: 'pleasing', significadoPt: 'agradável', original: 'Τίτος', transliteracao: 'Titos', strong: 'G5103', referencias: [r('tit', 'Tito', 1, 4, 'Tito 1:4')] }),
  v({ id: 'tiro', nomePt: 'Tiro', nomeFonte: 'Tyre, Tyrus', tipo: 'lugar', significadoFonte: 'strength; rock; sharp', significadoPt: 'força; rocha; afiada', original: 'צֹר', transliteracao: 'Tzor', strong: 'H6865', referencias: [r('eze', 'Ezequiel', 26, 2, 'Ezequiel 26:2')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'tiago', nomePt: 'Tiago', nomeFonte: 'James', tipo: 'pessoa', significadoFonte: 'same as Jacob — Jacob: that supplants, undermines; the heel', significadoPt: 'o mesmo que Jacó — Jacó: o que suplanta, enfraquece; o calcanhar', original: 'Ἰάκωβος', transliteracao: 'Iakobos', strong: 'G2385', referencias: [r('mat', 'Mateus', 4, 21, 'Mateus 4:21')], vinculo: { tipo: 'personagem', id: 'tiago-zebedeu', rotulo: 'Ficha em Personagens' }, incerteza: 'Na fonte, Tiago apenas remete a Jacó; nome de várias pessoas, a ficha ligada é a de Tiago, filho de Zebedeu.' }),
  v({ id: 'tome', nomePt: 'Tomé', nomeFonte: 'Thomas', tipo: 'pessoa', significadoFonte: 'a twin', significadoPt: 'gêmeo', original: 'Θωμᾶς', transliteracao: 'Thomas', strong: 'G2381', referencias: [r('joa', 'João', 11, 16, 'João 11:16')] }),
  v({ id: 'tabor', nomePt: 'Tabor', nomeFonte: 'Tabor', tipo: 'lugar', significadoFonte: 'choice; purity; bruising', significadoPt: 'escolha; pureza; esmagamento', original: 'תָּבוֹר', transliteracao: 'Tavor', strong: 'H8396', referencias: [r('jui','Juízes',4,6,'Juízes 4:6')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Monte da Galileia; também nome de cidade.' }),
  v({ id: 'tessalonica', nomePt: 'Tessalônica', nomeFonte: 'Thessalonica', tipo: 'lugar', significadoFonte: 'victory against the Thessalians', significadoPt: 'vitória contra os tessálios', original: 'Θεσσαλονίκη', transliteracao: 'Thessalonike', strong: 'G2332', referencias: [r('ato','Atos',17,1,'Atos 17:1')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  // U
  v({ id: 'urias', nomePt: 'Urias', nomeFonte: 'Uriah, or Urijah', tipo: 'pessoa', significadoFonte: 'the Lord is my light or fire', significadoPt: 'o Senhor é minha luz ou meu fogo', original: 'אוּרִיָּה', transliteracao: 'Uriyah', strong: 'H223', referencias: [r('2sa', '2 Samuel', 11, 3, '2 Samuel 11:3')] }),
  v({ id: 'uzias', nomePt: 'Uzias', nomeFonte: 'Uzziah, Uzziel', tipo: 'pessoa', significadoFonte: 'the strength, or kid, of the Lord', significadoPt: 'a força, ou o cabrito, do Senhor', original: 'עֻזִּיָּה', transliteracao: 'Uzziyah', strong: 'H5818', referencias: [r('2re', '2 Reis', 15, 1, '2 Reis 15:1')], incerteza: 'A fonte junta Uzias e Uziel num verbete só; aqui vale o rei Uzias.' }),
  v({ id: 'urim', nomePt: 'Urim', nomeFonte: 'Urim', tipo: 'outro', significadoFonte: 'lights; fires', significadoPt: 'luzes; fogos', original: 'אוּרִים', transliteracao: 'Urim', strong: 'H224', referencias: [r('exo', 'Êxodo', 28, 30, 'Êxodo 28:30')], incerteza: 'Objeto ligado à consulta a Deus pelo sumo sacerdote; como funcionava não é totalmente conhecido.' }),
  v({ id: 'uz', nomePt: 'Uz', nomeFonte: 'Uz', tipo: 'lugar', significadoFonte: 'counsel; words', significadoPt: 'conselho; palavras', original: 'עוּץ', transliteracao: 'Utz', strong: 'H5780', referencias: [r('jo', 'Jó', 1, 1, 'Jó 1:1')], incerteza: 'Terra de Jó, de localização debatida; Uz também é nome de pessoa (Gênesis 10:23).' }),
  v({ id: 'ur', nomePt: 'Ur', nomeFonte: 'Ur', tipo: 'lugar', significadoFonte: 'fire, light, a valley', significadoPt: 'fogo, luz, um vale', original: 'אוּר', transliteracao: 'Ur', strong: 'H218', referencias: [r('gen','Gênesis',11,28,'Gênesis 11:28')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Ur dos caldeus, terra de Abraão, de localização debatida; Ur também é nome de pessoa.' }),
  v({ id: 'uri', nomePt: 'Uri', nomeFonte: 'Uri', tipo: 'pessoa', significadoFonte: 'my light, my fire', significadoPt: 'minha luz, meu fogo', original: 'אוּרִי', transliteracao: 'Uri', strong: 'H221', referencias: [r('exo','Êxodo',31,2,'Êxodo 31:2')], incerteza: 'Nome de várias pessoas; a referência é ao pai de Bezalel.' }),
  // V
  v({ id: 'vasti', nomePt: 'Vasti', nomeFonte: 'Vashti', tipo: 'pessoa', significadoFonte: 'that drinks; thread', significadoPt: 'a que bebe; fio', original: 'וַשְׁתִּי', transliteracao: 'Vashti', strong: 'H2060', referencias: [r('est', 'Ester', 1, 9, 'Ester 1:9')], incerteza: 'Nome persa de etimologia incerta; sentidos conforme a fonte.' }),
  v({ id: 'vasni', nomePt: 'Vasni', nomeFonte: 'Vashni', tipo: 'pessoa', significadoFonte: 'the second; changed; a tooth', significadoPt: 'o segundo; mudado; um dente', original: 'וַשְׁנִי', transliteracao: 'Vashni', strong: 'H2059', referencias: [r('1cr', '1 Crônicas', 6, 28, '1 Crônicas 6:28')], incerteza: 'Leitura do nome debatida no texto de 1 Crônicas 6:28.' }),
  v({ id: 'vofsi', nomePt: 'Vofsi', nomeFonte: 'Vophsi', tipo: 'pessoa', significadoFonte: 'fragrant; diminution', significadoPt: 'perfumado; diminuição', original: 'וָפְסִי', transliteracao: 'Vofsi', strong: 'H2058', referencias: [r('num','Números',13,14,'Números 13:14')] }),
  // Z
  v({ id: 'zacarias', nomePt: 'Zacarias', nomeFonte: 'Zachariah', tipo: 'pessoa', significadoFonte: 'memory of the Lord', significadoPt: 'memória do Senhor', original: 'זְכַרְיָה', transliteracao: 'Zekharyah', strong: 'H2148', referencias: [r('zac', 'Zacarias', 1, 1, 'Zacarias 1:1'), r('luc', 'Lucas', 1, 5, 'Lucas 1:5')], incerteza: 'Nome de várias pessoas, do profeta ao pai de João Batista.' }),
  v({ id: 'zorobabel', nomePt: 'Zorobabel', nomeFonte: 'Zerubbabel', tipo: 'pessoa', significadoFonte: 'a stranger at Babylon; dispersion of confusion', significadoPt: 'estrangeiro na Babilônia; dispersão da confusão', original: 'זְרֻבָּבֶל', transliteracao: 'Zerubbavel', strong: 'H2216', referencias: [r('esd', 'Esdras', 3, 2, 'Esdras 3:2')] }),
  v({ id: 'zaqueu', nomePt: 'Zaqueu', nomeFonte: 'Zaccheus', tipo: 'pessoa', significadoFonte: 'pure; clean; just', significadoPt: 'puro; limpo; justo', original: 'Ζακχαῖος', transliteracao: 'Zacchaios', strong: 'G2195', referencias: [r('luc', 'Lucas', 19, 2, 'Lucas 19:2')] }),
  v({ id: 'zedequias', nomePt: 'Zedequias', nomeFonte: 'Zedekiah', tipo: 'pessoa', significadoFonte: 'the Lord is my justice; the justice of the Lord', significadoPt: 'o Senhor é a minha justiça; a justiça do Senhor', original: 'צִדְקִיָּהוּ', transliteracao: 'Tzidqiyahu', strong: 'H6667', referencias: [r('2re', '2 Reis', 24, 17, '2 Reis 24:17')], incerteza: 'Nome de várias pessoas; a referência é ao último rei de Judá.' }),
  v({ id: 'zipora', nomePt: 'Zípora', nomeFonte: 'Zipporah', tipo: 'pessoa', significadoFonte: 'beauty; trumpet; mourning', significadoPt: 'beleza; trombeta; luto', original: 'צִפֹּרָה', transliteracao: 'Tzipporah', strong: 'H6855', referencias: [r('exo', 'Êxodo', 2, 21, 'Êxodo 2:21')] }),
  v({ id: 'zebedeu', nomePt: 'Zebedeu', nomeFonte: 'Zebedee', tipo: 'pessoa', significadoFonte: 'abundant; portion', significadoPt: 'abundante; porção', original: 'Ζεβεδαῖος', transliteracao: 'Zebedaios', strong: 'G2199', referencias: [r('mat','Mateus',4,21,'Mateus 4:21')] }),
  v({ id: 'zilpa', nomePt: 'Zilpa', nomeFonte: 'Zilpah', tipo: 'pessoa', significadoFonte: 'distillation from the mouth', significadoPt: 'destilação da boca', original: 'זִלְפָּה', transliteracao: 'Zilpah', strong: 'H2153', referencias: [r('gen','Gênesis',29,24,'Gênesis 29:24')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' }, incerteza: 'Etimologia debatida; sentido conforme a fonte.' }),
];

/** Letras do índice A–Z (português). K, W, X e Y podem ficar sem
 *  verbete neste lote — a tela declara, sem fingir cobertura. */
export const LETRAS_NOMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Sem acento e minúsculo, para busca e letra do índice. */
export function normalizarNome(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function letraDoVerbete(verbete: VerbeteNome): string {
  return normalizarNome(verbete.nomePt).charAt(0).toUpperCase();
}

/** Busca com ou sem acento no nome português, no nome da fonte,
 *  na transliteração e no significado traduzido. */
export function buscarNomes(termo: string): VerbeteNome[] {
  const busca = normalizarNome(termo);
  if (!busca) return NOMES_AMOSTRA;
  return NOMES_AMOSTRA.filter((verbete) =>
    [verbete.nomePt, verbete.nomeFonte, verbete.transliteracao ?? '', verbete.significadoPt]
      .some((campo) => normalizarNome(campo).includes(busca)),
  );
}

export const ROTULO_TIPO_NOME: Record<TipoNome, string> = {
  pessoa: 'Pessoa',
  lugar: 'Lugar',
  povo: 'Povo',
  outro: 'Outro',
};

/**
 * Reconhecimento do nome no texto bíblico (redesign 21 dez 2026):
 * só nome que já tem verbete nesta edição, na forma portuguesa do
 * verbete e com inicial maiúscula, como o nome próprio aparece no
 * texto. Inicial maiúscula evita confundir palavra comum com nome
 * ("lo", "lia", "sara" minúsculas não abrem verbete); forma que
 * ainda não tem verbete (Saulo, Simão e os demais nomes fora dos
 * 149) não é reconhecida — o toque segue o caminho de sempre da
 * palavra, sem inventar correspondência.
 */
const VERBETE_POR_NOME_NO_TEXTO = new Map(
  NOMES_AMOSTRA.map((verbete) => [normalizarNome(verbete.nomePt), verbete]),
);

export function reconhecerNomeNoTexto(palavra: string): VerbeteNome | null {
  const limpa = palavra.trim();
  if (!limpa) return null;
  const inicial = limpa.charAt(0);
  if (inicial !== inicial.toUpperCase() || inicial === inicial.toLowerCase()) {
    return null;
  }
  return VERBETE_POR_NOME_NO_TEXTO.get(normalizarNome(limpa)) ?? null;
}
