/**
 * DALET | NOMES — Dicionário de Nomes Bíblicos (lote 1, 21 dez 2026).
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
 * Cobertura real deste lote: amostra verificável de verbetes
 * espalhados de A a Z (contagem viva em NOMES_AMOSTRA.length, mostrada
 * na tela), NÃO o dicionário inteiro. Cada verbete guarda o nome e o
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
  // B
  v({ id: 'belem', nomePt: 'Belém', nomeFonte: 'Beth-lehem', tipo: 'lugar', significadoFonte: 'house of bread', significadoPt: 'casa do pão', original: 'בֵּית לֶחֶם', transliteracao: 'Beit Lehem', strong: 'H1035', referencias: [r('miq', 'Miqueias', 5, 2, 'Miqueias 5:2'), r('mat', 'Mateus', 2, 1, 'Mateus 2:1')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'barnabe', nomePt: 'Barnabé', nomeFonte: 'Barnabas', tipo: 'pessoa', significadoFonte: 'son of the prophet, or of consolation', significadoPt: 'filho do profeta, ou da consolação', original: 'Βαρναβᾶς', transliteracao: 'Barnabas', strong: 'G921', referencias: [r('ato', 'Atos', 4, 36, 'Atos 4:36')], vinculo: { tipo: 'personagem', id: 'barnabe', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'benjamim', nomePt: 'Benjamim', nomeFonte: 'Benjamin', tipo: 'pessoa', significadoFonte: 'son of the right hand', significadoPt: 'filho da mão direita', original: 'בִּנְיָמִין', transliteracao: 'Binyamin', strong: 'H1144', referencias: [r('gen', 'Gênesis', 35, 18, 'Gênesis 35:18')] }),
  // C
  v({ id: 'caim', nomePt: 'Caim', nomeFonte: 'Cain', tipo: 'pessoa', significadoFonte: 'possession, or possessed', significadoPt: 'possessão, ou possuído', original: 'קַיִן', transliteracao: 'Qayin', strong: 'H7014', referencias: [r('gen', 'Gênesis', 4, 1, 'Gênesis 4:1')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'canaa', nomePt: 'Canaã', nomeFonte: 'Canaan', tipo: 'lugar', significadoFonte: 'merchant; trader; or that humbles and subdues', significadoPt: 'mercador; comerciante; ou o que humilha e subjuga', original: 'כְּנַעַן', transliteracao: 'Kenaan', strong: 'H3667', referencias: [r('gen', 'Gênesis', 12, 5, 'Gênesis 12:5')], vinculo: { tipo: 'povo', id: 'cananeus', rotulo: 'Ver em Povos' }, incerteza: 'Nome de pessoa, terra e povo no texto; a etimologia é debatida e os sentidos são os da fonte.' }),
  v({ id: 'corinto', nomePt: 'Corinto', nomeFonte: 'Corinth', tipo: 'lugar', significadoFonte: 'which is satisfied; ornament; beauty', significadoPt: 'a que se satisfaz; ornamento; beleza', original: 'Κόρινθος', transliteracao: 'Korinthos', strong: 'G2882', referencias: [r('ato', 'Atos', 18, 1, 'Atos 18:1')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia incerta; sentidos conforme a fonte de 1869.' }),
  // D
  v({ id: 'davi', nomePt: 'Davi', nomeFonte: 'David', tipo: 'pessoa', significadoFonte: 'well-beloved, dear', significadoPt: 'bem-amado, querido', original: 'דָּוִד', transliteracao: 'David', strong: 'H1732', referencias: [r('1sa', '1 Samuel', 16, 13, '1 Samuel 16:13')], vinculo: { tipo: 'personagem', id: 'davi', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'debora', nomePt: 'Débora', nomeFonte: 'Deborah', tipo: 'pessoa', significadoFonte: 'word; thing; a bee', significadoPt: 'palavra; coisa; abelha', original: 'דְּבוֹרָה', transliteracao: 'Devorah', strong: 'H1683', referencias: [r('jui', 'Juízes', 4, 4, 'Juízes 4:4')], vinculo: { tipo: 'personagem', id: 'debora', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'daniel', nomePt: 'Daniel', nomeFonte: 'Daniel', tipo: 'pessoa', significadoFonte: 'judgment of God; God my judge', significadoPt: 'juízo de Deus; Deus é meu juiz', original: 'דָּנִיֵּאל', transliteracao: 'Daniyyel', strong: 'H1840', referencias: [r('dan', 'Daniel', 1, 6, 'Daniel 1:6')], vinculo: { tipo: 'personagem', id: 'daniel', rotulo: 'Ficha em Personagens' } }),
  // E
  v({ id: 'eva', nomePt: 'Eva', nomeFonte: 'Eve', tipo: 'pessoa', significadoFonte: 'living; enlivening', significadoPt: 'vivente; a que dá vida', original: 'חַוָּה', transliteracao: 'Chavvah', strong: 'H2332', referencias: [r('gen', 'Gênesis', 3, 20, 'Gênesis 3:20')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'elias', nomePt: 'Elias', nomeFonte: 'Elijah', tipo: 'pessoa', significadoFonte: 'God the Lord, the strong Lord', significadoPt: 'Deus é o Senhor, o Senhor forte', original: 'אֵלִיָּהוּ', transliteracao: 'Eliyahu', strong: 'H452', referencias: [r('1re', '1 Reis', 17, 1, '1 Reis 17:1')], vinculo: { tipo: 'personagem', id: 'elias', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'ester', nomePt: 'Ester', nomeFonte: 'Esther', tipo: 'pessoa', significadoFonte: 'secret; hidden', significadoPt: 'secreta; oculta', original: 'אֶסְתֵּר', transliteracao: 'Ester', strong: 'H635', referencias: [r('est', 'Ester', 2, 7, 'Ester 2:7')], vinculo: { tipo: 'personagem', id: 'ester', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome de origem persa provável; o sentido acima é o da fonte.' }),
  // F
  v({ id: 'filipe', nomePt: 'Filipe', nomeFonte: 'Philip', tipo: 'pessoa', significadoFonte: 'warlike; a lover of horses', significadoPt: 'guerreiro; amante de cavalos', original: 'Φίλιππος', transliteracao: 'Philippos', strong: 'G5376', referencias: [r('mat', 'Mateus', 10, 3, 'Mateus 10:3')] }),
  v({ id: 'felix', nomePt: 'Félix', nomeFonte: 'Felix', tipo: 'pessoa', significadoFonte: 'happy, prosperous', significadoPt: 'feliz, próspero', original: 'Φῆλιξ', transliteracao: 'Phelix', strong: 'G5344', referencias: [r('ato', 'Atos', 23, 24, 'Atos 23:24')] }),
  v({ id: 'farao', nomePt: 'Faraó', nomeFonte: 'Pharaoh', tipo: 'outro', significadoFonte: 'that disperses; that spoils', significadoPt: 'o que dispersa; o que despoja', original: 'פַּרְעֹה', transliteracao: 'Paroh', strong: 'H6547', referencias: [r('exo', 'Êxodo', 5, 1, 'Êxodo 5:1')], incerteza: 'Título dos reis do Egito, não nome próprio de uma só pessoa; etimologia conforme a fonte.' }),
  // G
  v({ id: 'gabriel', nomePt: 'Gabriel', nomeFonte: 'Gabriel', tipo: 'pessoa', significadoFonte: 'God is my strength', significadoPt: 'Deus é a minha força', original: 'גַּבְרִיאֵל', transliteracao: 'Gavriyel', strong: 'H1403', referencias: [r('dan', 'Daniel', 8, 16, 'Daniel 8:16'), r('luc', 'Lucas', 1, 26, 'Lucas 1:26')] }),
  v({ id: 'gideao', nomePt: 'Gideão', nomeFonte: 'Gideon', tipo: 'pessoa', significadoFonte: 'he that bruises or breaks; a destroyer', significadoPt: 'o que fere ou quebra; destruidor', original: 'גִּדְעוֹן', transliteracao: 'Gidon', strong: 'H1439', referencias: [r('jui', 'Juízes', 6, 11, 'Juízes 6:11')], vinculo: { tipo: 'personagem', id: 'gideao', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'golias', nomePt: 'Golias', nomeFonte: 'Goliath', tipo: 'pessoa', significadoFonte: 'passage; revolution; heap', significadoPt: 'passagem; revolução; monte', original: 'גָּלְיָת', transliteracao: 'Golyat', strong: 'H1555', referencias: [r('1sa', '1 Samuel', 17, 4, '1 Samuel 17:4')], incerteza: 'Etimologia incerta; sentidos conforme a fonte de 1869.' }),
  // H
  v({ id: 'hebrom', nomePt: 'Hebrom', nomeFonte: 'Hebron', tipo: 'lugar', significadoFonte: 'society; friendship', significadoPt: 'sociedade; amizade', original: 'חֶבְרוֹן', transliteracao: 'Chevron', strong: 'H2275', referencias: [r('gen', 'Gênesis', 13, 18, 'Gênesis 13:18')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  v({ id: 'herodes', nomePt: 'Herodes', nomeFonte: 'Herod', tipo: 'pessoa', significadoFonte: 'son of a hero', significadoPt: 'filho de um herói', original: 'Ἡρῴδης', transliteracao: 'Herodes', strong: 'G2264', referencias: [r('mat', 'Mateus', 2, 1, 'Mateus 2:1')], vinculo: { tipo: 'personagem', id: 'herodes-grande', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome de vários governantes da mesma família; a ficha ligada é a de Herodes, o Grande.' }),
  // I
  v({ id: 'isaque', nomePt: 'Isaque', nomeFonte: 'Isaac', tipo: 'pessoa', significadoFonte: 'laughter', significadoPt: 'riso', original: 'יִצְחָק', transliteracao: 'Yitzchak', strong: 'H3327', referencias: [r('gen', 'Gênesis', 21, 3, 'Gênesis 21:3')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'israel', nomePt: 'Israel', nomeFonte: 'Israel', tipo: 'pessoa', significadoFonte: 'who prevails with God', significadoPt: 'o que prevalece com Deus', original: 'יִשְׂרָאֵל', transliteracao: 'Yisrael', strong: 'H3478', referencias: [r('gen', 'Gênesis', 32, 28, 'Gênesis 32:28')], incerteza: 'Nome dado a Jacó e depois ao povo; a leitura do nome é debatida e o sentido acima é o da fonte.' }),
  v({ id: 'isaias', nomePt: 'Isaías', nomeFonte: 'Isaiah', tipo: 'pessoa', significadoFonte: 'the salvation of the Lord', significadoPt: 'a salvação do Senhor', original: 'יְשַׁעְיָהוּ', transliteracao: 'Yeshayahu', strong: 'H3470', referencias: [r('isa', 'Isaías', 1, 1, 'Isaías 1:1')], vinculo: { tipo: 'personagem', id: 'isaias', rotulo: 'Ficha em Personagens' } }),
  // J
  v({ id: 'jaco', nomePt: 'Jacó', nomeFonte: 'Jacob', tipo: 'pessoa', significadoFonte: 'that supplants, undermines; the heel', significadoPt: 'o que suplanta, enfraquece; o calcanhar', original: 'יַעֲקֹב', transliteracao: 'Yaakov', strong: 'H3290', referencias: [r('gen', 'Gênesis', 25, 26, 'Gênesis 25:26')], vinculo: { tipo: 'personagem', id: 'jaco', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'jesus', nomePt: 'Jesus', nomeFonte: 'Jesus', tipo: 'pessoa', significadoFonte: 'savior; deliverer', significadoPt: 'Salvador; libertador', original: 'Ἰησοῦς', transliteracao: 'Iesous', strong: 'G2424', referencias: [r('mat', 'Mateus', 1, 21, 'Mateus 1:21')] }),
  v({ id: 'jerusalem', nomePt: 'Jerusalém', nomeFonte: 'Jerusalem', tipo: 'lugar', significadoFonte: 'vision of peace', significadoPt: 'visão de paz', original: 'יְרוּשָׁלַיִם', transliteracao: 'Yerushalayim', strong: 'H3389', referencias: [r('2sa', '2 Samuel', 5, 6, '2 Samuel 5:6')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'A etimologia antiga da cidade é debatida; o sentido acima é o da fonte.' }),
  v({ id: 'jonas', nomePt: 'Jonas', nomeFonte: 'Jonah, or Jonas', tipo: 'pessoa', significadoFonte: 'a dove; he that oppresses; destroyer', significadoPt: 'pomba; o que oprime; destruidor', original: 'יוֹנָה', transliteracao: 'Yonah', strong: 'H3124', referencias: [r('jon', 'Jonas', 1, 1, 'Jonas 1:1')] }),
  v({ id: 'jose', nomePt: 'José', nomeFonte: 'Joseph', tipo: 'pessoa', significadoFonte: 'increase; addition', significadoPt: 'aumento; acréscimo', original: 'יוֹסֵף', transliteracao: 'Yosef', strong: 'H3130', referencias: [r('gen', 'Gênesis', 30, 24, 'Gênesis 30:24')], vinculo: { tipo: 'personagem', id: 'jose-egito', rotulo: 'Ficha em Personagens' }, incerteza: 'Nome de várias pessoas; a ficha ligada é a de José do Egito.' }),
  // L
  v({ id: 'levi', nomePt: 'Levi', nomeFonte: 'Levi', tipo: 'pessoa', significadoFonte: 'associated with him', significadoPt: 'associado a ele', original: 'לֵוִי', transliteracao: 'Levi', strong: 'H3878', referencias: [r('gen', 'Gênesis', 29, 34, 'Gênesis 29:34')] }),
  v({ id: 'lucas', nomePt: 'Lucas', nomeFonte: 'Luke', tipo: 'pessoa', significadoFonte: 'luminous; white', significadoPt: 'luminoso; branco', original: 'Λουκᾶς', transliteracao: 'Loukas', strong: 'G3065', referencias: [r('col', 'Colossenses', 4, 14, 'Colossenses 4:14')] }),
  // M
  v({ id: 'moises', nomePt: 'Moisés', nomeFonte: 'Moses', tipo: 'pessoa', significadoFonte: 'taken out; drawn forth', significadoPt: 'tirado; retirado (das águas)', original: 'מֹשֶׁה', transliteracao: 'Mosheh', strong: 'H4872', referencias: [r('exo', 'Êxodo', 2, 10, 'Êxodo 2:10')], vinculo: { tipo: 'personagem', id: 'moises', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'maria', nomePt: 'Maria', nomeFonte: 'Mary', tipo: 'pessoa', significadoFonte: 'same as Miriam — Miriam: rebellion', significadoPt: 'o mesmo que Miriã — Miriã: rebelião', original: 'Μαρία', transliteracao: 'Maria', strong: 'G3137', referencias: [r('luc', 'Lucas', 1, 27, 'Lucas 1:27')], vinculo: { tipo: 'personagem', id: 'maria-nazare', rotulo: 'Ficha em Personagens' }, incerteza: 'Na fonte, Maria apenas remete a Miriã, e a etimologia é muito debatida; não tome o sentido como certo.' }),
  v({ id: 'miqueias', nomePt: 'Miqueias', nomeFonte: 'Micah', tipo: 'pessoa', significadoFonte: 'poor; humble', significadoPt: 'pobre; humilde', original: 'מִיכָה', transliteracao: 'Mikhah', strong: 'H4318', referencias: [r('miq', 'Miqueias', 1, 1, 'Miqueias 1:1')], incerteza: 'Forma curta de Micaías (“quem é como o Senhor?”); o sentido acima é o que a fonte dá ao verbete.' }),
  // N
  v({ id: 'noe', nomePt: 'Noé', nomeFonte: 'Noah', tipo: 'pessoa', significadoFonte: 'repose; consolation', significadoPt: 'descanso; consolo', original: 'נֹחַ', transliteracao: 'Noach', strong: 'H5146', referencias: [r('gen', 'Gênesis', 5, 29, 'Gênesis 5:29')], vinculo: { tipo: 'genealogias', rotulo: 'Ver nas Genealogias' } }),
  v({ id: 'nazare', nomePt: 'Nazaré', nomeFonte: 'Nazareth', tipo: 'lugar', significadoFonte: 'separated; crowned; sanctified', significadoPt: 'separada; coroada; santificada', original: 'Ναζαρέθ', transliteracao: 'Nazareth', strong: 'G3478', referencias: [r('mat', 'Mateus', 2, 23, 'Mateus 2:23')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' }, incerteza: 'Etimologia debatida; sentidos conforme a fonte.' }),
  v({ id: 'natanael', nomePt: 'Natanael', nomeFonte: 'Nathanael', tipo: 'pessoa', significadoFonte: 'the gift of God', significadoPt: 'dom de Deus', original: 'Ναθαναήλ', transliteracao: 'Nathanael', strong: 'G3482', referencias: [r('joa', 'João', 1, 45, 'João 1:45')] }),
  // O
  v({ id: 'obadias', nomePt: 'Obadias', nomeFonte: 'Obadiah', tipo: 'pessoa', significadoFonte: 'servant of the Lord', significadoPt: 'servo do Senhor', original: 'עֹבַדְיָה', transliteracao: 'Ovadyah', strong: 'H5662', referencias: [r('oba', 'Obadias', 1, 1, 'Obadias 1:1')] }),
  v({ id: 'oseias', nomePt: 'Oseias', nomeFonte: 'Hosea, Hoshea', tipo: 'pessoa', significadoFonte: 'savior; safety', significadoPt: 'salvador; segurança', original: 'הוֹשֵׁעַ', transliteracao: 'Hoshea', strong: 'H1954', referencias: [r('ose', 'Oseias', 1, 1, 'Oseias 1:1')] }),
  // P
  v({ id: 'paulo', nomePt: 'Paulo', nomeFonte: 'Paul', tipo: 'pessoa', significadoFonte: 'small; little', significadoPt: 'pequeno; miúdo', original: 'Παῦλος', transliteracao: 'Paulos', strong: 'G3972', referencias: [r('ato', 'Atos', 13, 9, 'Atos 13:9')], vinculo: { tipo: 'personagem', id: 'paulo', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'pedro', nomePt: 'Pedro', nomeFonte: 'Peter', tipo: 'pessoa', significadoFonte: 'a rock or stone', significadoPt: 'rocha ou pedra', original: 'Πέτρος', transliteracao: 'Petros', strong: 'G4074', referencias: [r('mat', 'Mateus', 16, 18, 'Mateus 16:18')], vinculo: { tipo: 'personagem', id: 'pedro', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'pilatos', nomePt: 'Pilatos', nomeFonte: 'Pilate', tipo: 'pessoa', significadoFonte: 'armed with a dart', significadoPt: 'armado de dardo', original: 'Πιλᾶτος', transliteracao: 'Pilatos', strong: 'G4091', referencias: [r('mat', 'Mateus', 27, 2, 'Mateus 27:2')], vinculo: { tipo: 'personagem', id: 'pilatos', rotulo: 'Ficha em Personagens' } }),
  // Q
  v({ id: 'quirino', nomePt: 'Quirino', nomeFonte: 'Cyrenius', tipo: 'pessoa', significadoFonte: 'who governs', significadoPt: 'o que governa', original: 'Κυρήνιος', transliteracao: 'Kurenios', strong: 'G2958', referencias: [r('luc', 'Lucas', 2, 2, 'Lucas 2:2')] }),
  // R
  v({ id: 'raquel', nomePt: 'Raquel', nomeFonte: 'Rachel', tipo: 'pessoa', significadoFonte: 'sheep', significadoPt: 'ovelha', original: 'רָחֵל', transliteracao: 'Rachel', strong: 'H7354', referencias: [r('gen', 'Gênesis', 29, 6, 'Gênesis 29:6')] }),
  v({ id: 'rute', nomePt: 'Rute', nomeFonte: 'Ruth', tipo: 'pessoa', significadoFonte: 'drunk; satisfied', significadoPt: 'embriagada; satisfeita', original: 'רוּת', transliteracao: 'Rut', strong: 'H7327', referencias: [r('rut', 'Rute', 1, 4, 'Rute 1:4')], vinculo: { tipo: 'personagem', id: 'rute', rotulo: 'Ficha em Personagens' }, incerteza: 'Etimologia debatida (também ligada a “amiga/companheira”); o sentido acima é o da fonte.' }),
  v({ id: 'roboao', nomePt: 'Roboão', nomeFonte: 'Rehoboam', tipo: 'pessoa', significadoFonte: 'who sets the people at liberty', significadoPt: 'o que liberta o povo', original: 'רְחַבְעָם', transliteracao: 'Rechavam', strong: 'H7346', referencias: [r('1re', '1 Reis', 11, 43, '1 Reis 11:43')] }),
  // S
  v({ id: 'salomao', nomePt: 'Salomão', nomeFonte: 'Solomon', tipo: 'pessoa', significadoFonte: 'peaceable; perfect; one who recompenses', significadoPt: 'pacífico; perfeito; o que recompensa', original: 'שְׁלֹמֹה', transliteracao: 'Shelomoh', strong: 'H8010', referencias: [r('2sa', '2 Samuel', 12, 24, '2 Samuel 12:24')], vinculo: { tipo: 'personagem', id: 'salomao', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'samuel', nomePt: 'Samuel', nomeFonte: 'Samuel', tipo: 'pessoa', significadoFonte: 'heard of God; asked of God', significadoPt: 'ouvido por Deus; pedido a Deus', original: 'שְׁמוּאֵל', transliteracao: 'Shemuel', strong: 'H8050', referencias: [r('1sa', '1 Samuel', 1, 20, '1 Samuel 1:20')], vinculo: { tipo: 'personagem', id: 'samuel', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'sara', nomePt: 'Sara', nomeFonte: 'Sarah', tipo: 'pessoa', significadoFonte: 'lady; princess; princess of the multitude', significadoPt: 'senhora; princesa; princesa da multidão', original: 'שָׂרָה', transliteracao: 'Sarah', strong: 'H8283', referencias: [r('gen', 'Gênesis', 17, 15, 'Gênesis 17:15')], vinculo: { tipo: 'personagem', id: 'sara', rotulo: 'Ficha em Personagens' } }),
  // T
  v({ id: 'timoteo', nomePt: 'Timóteo', nomeFonte: 'Timotheus', tipo: 'pessoa', significadoFonte: 'honor of God; valued of God', significadoPt: 'honra de Deus; estimado por Deus', original: 'Τιμόθεος', transliteracao: 'Timotheos', strong: 'G5095', referencias: [r('ato', 'Atos', 16, 1, 'Atos 16:1')], vinculo: { tipo: 'personagem', id: 'timoteo', rotulo: 'Ficha em Personagens' } }),
  v({ id: 'tito', nomePt: 'Tito', nomeFonte: 'Titus', tipo: 'pessoa', significadoFonte: 'pleasing', significadoPt: 'agradável', original: 'Τίτος', transliteracao: 'Titos', strong: 'G5103', referencias: [r('tit', 'Tito', 1, 4, 'Tito 1:4')] }),
  v({ id: 'tiro', nomePt: 'Tiro', nomeFonte: 'Tyre, Tyrus', tipo: 'lugar', significadoFonte: 'strength; rock; sharp', significadoPt: 'força; rocha; afiada', original: 'צֹר', transliteracao: 'Tzor', strong: 'H6865', referencias: [r('eze', 'Ezequiel', 26, 2, 'Ezequiel 26:2')], vinculo: { tipo: 'atlas', rotulo: 'Ver no Atlas' } }),
  // U
  v({ id: 'urias', nomePt: 'Urias', nomeFonte: 'Uriah, or Urijah', tipo: 'pessoa', significadoFonte: 'the Lord is my light or fire', significadoPt: 'o Senhor é minha luz ou meu fogo', original: 'אוּרִיָּה', transliteracao: 'Uriyah', strong: 'H223', referencias: [r('2sa', '2 Samuel', 11, 3, '2 Samuel 11:3')] }),
  v({ id: 'uzias', nomePt: 'Uzias', nomeFonte: 'Uzziah, Uzziel', tipo: 'pessoa', significadoFonte: 'the strength, or kid, of the Lord', significadoPt: 'a força, ou o cabrito, do Senhor', original: 'עֻזִּיָּה', transliteracao: 'Uzziyah', strong: 'H5818', referencias: [r('2re', '2 Reis', 15, 1, '2 Reis 15:1')], incerteza: 'A fonte junta Uzias e Uziel num verbete só; aqui vale o rei Uzias.' }),
  // V
  v({ id: 'vasti', nomePt: 'Vasti', nomeFonte: 'Vashti', tipo: 'pessoa', significadoFonte: 'that drinks; thread', significadoPt: 'a que bebe; fio', original: 'וַשְׁתִּי', transliteracao: 'Vashti', strong: 'H2060', referencias: [r('est', 'Ester', 1, 9, 'Ester 1:9')], incerteza: 'Nome persa de etimologia incerta; sentidos conforme a fonte.' }),
  // Z
  v({ id: 'zacarias', nomePt: 'Zacarias', nomeFonte: 'Zachariah', tipo: 'pessoa', significadoFonte: 'memory of the Lord', significadoPt: 'memória do Senhor', original: 'זְכַרְיָה', transliteracao: 'Zekharyah', strong: 'H2148', referencias: [r('zac', 'Zacarias', 1, 1, 'Zacarias 1:1'), r('luc', 'Lucas', 1, 5, 'Lucas 1:5')], incerteza: 'Nome de várias pessoas, do profeta ao pai de João Batista.' }),
  v({ id: 'zorobabel', nomePt: 'Zorobabel', nomeFonte: 'Zerubbabel', tipo: 'pessoa', significadoFonte: 'a stranger at Babylon; dispersion of confusion', significadoPt: 'estrangeiro na Babilônia; dispersão da confusão', original: 'זְרֻבָּבֶל', transliteracao: 'Zerubbavel', strong: 'H2216', referencias: [r('esd', 'Esdras', 3, 2, 'Esdras 3:2')] }),
  v({ id: 'zaqueu', nomePt: 'Zaqueu', nomeFonte: 'Zaccheus', tipo: 'pessoa', significadoFonte: 'pure; clean; just', significadoPt: 'puro; limpo; justo', original: 'Ζακχαῖος', transliteracao: 'Zacchaios', strong: 'G2195', referencias: [r('luc', 'Lucas', 19, 2, 'Lucas 19:2')] }),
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
