import { normalizeCanonicalBookId } from '../services/studyContextBridge';
import { CrossRefQueryCache } from './cache';
import type {
  CrossRefBookOption,
  CrossRefDataProvider,
  CrossRefQuery,
  CrossRefQueryResult,
  CrossReferenceConnection,
} from './contracts';

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

/**
 * Conjunto demonstrativo estruturado de conexões bíblicas com justificativa textual,
 * distinção metodológica (sem confundir semelhança com profecia/citação) e fonte.
 */
const DEMONSTRATIVE_CONNECTIONS: CrossReferenceConnection[] = [
  // === GÊNESIS 3 -> ROMANOS, HEBREUS, APOCALIPSE E OUTRAS EPÍSTOLAS ===
  {
    id: 'xref-gen3-rom5',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:6, 17–19',
    targetBookId: 'rom',
    targetBookName: 'Romanos',
    targetTestament: 'NT',
    targetChapter: 5,
    targetVerse: 12,
    targetVerseLabel: 'Romanos 5:12–19',
    nature: 'relacao_tipologica',
    secondaryAxes: ['personagem', 'acontecimento', 'tema'],
    sharedKeywords: ['transgressão', 'pecado', 'morte', 'Adão'],
    themes: ['Queda e universalidade do pecado', 'Justificação e restauração'],
    characters: ['Adão', 'Cristo'],
    events: ['Queda no Éden', 'Obediência de Cristo'],
    summary:
      'Paulo contrasta o ato único de desobediência de Adão (que introduziu pecado e morte) com o ato único de justiça de Cristo.',
    textualJustification:
      'Romanos 5:14 denomina explicitamente Adão de "tipo daquele que havia de vir" (τύπος τοῦ μέλλοντος), estabelecendo relação tipológica explícita — não uma profecia verbal de Gn 3.',
    methodologicalNote:
      'Trata-se de tipologia por contraste (antítese Adão/Cristo), não de citação direta de um versículo específico de Gênesis 3.',
    sourceCitation: 'Nestle-Aland NA28 (Aparato de alusões: Gn 3:6,19) · Treasury of Scripture Knowledge.',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-rom8',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:17–18',
    targetBookId: 'rom',
    targetBookName: 'Romanos',
    targetTestament: 'NT',
    targetChapter: 8,
    targetVerse: 20,
    targetVerseLabel: 'Romanos 8:20–22',
    nature: 'alusao_textual',
    secondaryAxes: ['tema', 'acontecimento', 'palavra'],
    sharedKeywords: ['maldição / sujeição', 'terra / criação', 'gemido'],
    themes: ['Sujeição da criação à vaidade', 'Redenção cósmica'],
    characters: ['Adão'],
    events: ['Sentença sobre o solo em Gn 3:17–19'],
    summary:
      'A sujeição da criação à futilidade (ματαιότης) ecoa a sentença divina sobre a terra por causa do pecado humano em Gênesis 3:17–18.',
    textualJustification:
      'Embora Rm 8:20 não cite a fórmula "Maldita é a terra por tua causa", o tema da criação submetida à corrupção pressupõe a narrativa de Gn 3:17–19 e 5:29.',
    methodologicalNote:
      'Alusão temático-narrativa à consequência cósmica da queda; não constitui citação direta nem cumprimento profético isolado.',
    sourceCitation: 'UBS5 / NA28 (Loci Citati vel Allegati: Gn 3:17ss) · Dunn, Romans 1–8.',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-rom16',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:15',
    targetBookId: 'rom',
    targetBookName: 'Romanos',
    targetTestament: 'NT',
    targetChapter: 16,
    targetVerse: 20,
    targetVerseLabel: 'Romanos 16:20',
    nature: 'alusao_textual',
    secondaryAxes: ['tema', 'palavra', 'personagem'],
    sharedKeywords: ['esmagar (συντρίψει)', 'pés', 'Satanás / serpente'],
    themes: ['Conflito entre descendência e serpente', 'Vitória escatológica'],
    characters: ['Serpente / Satanás'],
    events: ['Juízo sobre a serpente'],
    summary:
      'A promessa de que "o Deus da paz em breve esmagará a Satanás debaixo dos vossos pés" evoca a imagem de esmagamento da cabeça da serpente em Gn 3:15.',
    textualJustification:
      'Paralelo imagético e verbal com Gn 3:15 (esmagamento sob os pés), combinado à retórica apocalíptica judaica de subjugação do adversário (cf. Sl 91:13).',
    methodologicalNote:
      'Identificado pela maioria dos exegetas como alusão ecoada ou uso tipológico, não como citação formal introduzida por "está escrito".',
    sourceCitation: 'NA28 (Alusão: Gn 3:15) · Beale & Carson, Commentary on the NT Use of the OT.',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-heb2',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:15, 19',
    targetBookId: 'heb',
    targetBookName: 'Hebreus',
    targetTestament: 'NT',
    targetChapter: 2,
    targetVerse: 14,
    targetVerseLabel: 'Hebreus 2:14–15',
    nature: 'relacao_tematica',
    secondaryAxes: ['tema', 'personagem', 'acontecimento'],
    sharedKeywords: ['morte', 'diabo', 'descendência / filhos', 'temor'],
    themes: ['Vitória sobre a morte e o diabo', 'Solidariedade encarnacional'],
    characters: ['Diabo / Serpente', 'Descendência humana', 'Cristo'],
    events: ['Entrada do poder da morte', 'Morte redentora de Cristo'],
    summary:
      'Cristo participa de carne e sangue para destruir, pela morte, aquele que tinha o império da morte, isto é, o diabo, ecoando o conflito inaugural de Gênesis 3.',
    textualJustification:
      'Enquanto Gn 3 descreve a introdução da morte e da inimizade com a serpente, Hb 2:14–15 interpreta a cruz como destruição do poder da morte que escravizava a humanidade.',
    methodologicalNote:
      'Conexão teológico-temática e histórico-salvífica; Hb 2:14 não cita textualmente Gn 3:15, mas pressupõe o enredo da queda e da escravidão à morte.',
    sourceCitation: 'Attridge, Hebrews (Hermeneia) · OpenBible Cross References (Gn 3:15 ↔ Hb 2:14).',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-heb4',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:6',
    targetBookId: 'heb',
    targetBookName: 'Hebreus',
    targetTestament: 'NT',
    targetChapter: 4,
    targetVerse: 15,
    targetVerseLabel: 'Hebreus 4:15',
    nature: 'paralelo_narrativo',
    secondaryAxes: ['tema', 'acontecimento'],
    sharedKeywords: ['tentado (πεπειρασμένον)', 'sem pecado'],
    themes: ['Provação humana vs. fidelidade', 'Contraste Adão/Cristo'],
    characters: ['Adão / Eva', 'Jesus'],
    events: ['Tentação no Éden', 'Provações de Jesus'],
    summary:
      'Paralelo de contraste entre a queda sob tentação no Éden (Gn 3:1–6) e o Sumo Sacerdote tentado em todas as coisas, porém sem pecado.',
    textualJustification:
      'A cristologia de Hebreus contrasta a vulnerabilidade moral humana inaugurada em Gn 3 com a obediência impecável do Filho (cf. Hb 2:18; 5:7–8).',
    methodologicalNote:
      'Paralelo conceitual/narrativo de contraste; não deve ser rotulado como citação direta nem profecia.',
    sourceCitation: 'Cockerill, The Epistle to the Hebrews (NICNT) · Referência temática canônica.',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-heb6',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:17–18',
    targetBookId: 'heb',
    targetBookName: 'Hebreus',
    targetTestament: 'NT',
    targetChapter: 6,
    targetVerse: 8,
    targetVerseLabel: 'Hebreus 6:7–8',
    nature: 'alusao_textual',
    secondaryAxes: ['palavra', 'tema'],
    sharedKeywords: ['espinhos (ἀκάνθας)', 'abrolhos (τριβόλους)', 'maldição (κατάρας)'],
    themes: ['Terra que produz espinhos e abrolhos', 'Juízo por esterilidade'],
    characters: [],
    events: ['Maldição do solo em Gn 3:18'],
    summary:
      'A combinação rara "espinhos e abrolhos" (ἀκάνθας καὶ τριβόλους) associada à maldição da terra retoma o vocabulário exato da Septuaginta em Gênesis 3:18.',
    textualJustification:
      'Na LXX de Gn 3:18 ocorre o par ἀκάνθας καὶ τριβόλους ("espinhos e cardos/abrolhos"), reproduzido lexicalmente em Hb 6:8 dentro de uma analogia agrícola.',
    methodologicalNote:
      'Alusão lexical clara à LXX de Gn 3:18 aplicada a um argumento exortativo distinto; não é profecia preditiva.',
    sourceCitation: 'Septuaginta (LXX Gn 3:18) · NA28 Apparatus (Hb 6:8 → Gn 3:17–18).',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-rev12',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:1–5, 15',
    targetBookId: 'rev',
    targetBookName: 'Apocalipse',
    targetTestament: 'NT',
    targetChapter: 12,
    targetVerse: 9,
    targetVerseLabel: 'Apocalipse 12:9–17',
    nature: 'alusao_textual',
    secondaryAxes: ['personagem', 'tema', 'palavra'],
    sharedKeywords: ['antiga serpente (ὁ ὄφις ὁ ἀρχαῖος)', 'mulher', 'descendência (σπέρμα)'],
    themes: ['Inimizade entre a serpente e a descendência da mulher', 'Conflito cósmico'],
    characters: ['A antiga serpente / Satanás', 'A mulher e sua descendência'],
    events: ['Engano primordial', 'Guerra contra o remanescente'],
    summary:
      'Apocalipse identifica explicitamente o dragão como "a antiga serpente" que engana o mundo e trava guerra contra a mulher e "os demais da sua descendência" (v. 17).',
    textualJustification:
      'A expressão ὁ ὄφις ὁ ἀρχαῖος e a tríade mulher–serpente–descendência (σπέρμα) retomam diretamente Gn 3:1–15 na literatura apocalíptica.',
    methodologicalNote:
      'Alusão canônica e interpretação teológica retrospectiva que identifica a serpente de Gn 3 com Satanás.',
    sourceCitation: 'Beale, The Book of Revelation (NIGTC) · NA28 (Ap 12:9, 17 → Gn 3:1, 15).',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-rev20',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:1, 15',
    targetBookId: 'rev',
    targetBookName: 'Apocalipse',
    targetTestament: 'NT',
    targetChapter: 20,
    targetVerse: 2,
    targetVerseLabel: 'Apocalipse 20:2, 10',
    nature: 'relacao_profetica',
    secondaryAxes: ['personagem', 'tema', 'acontecimento'],
    sharedKeywords: ['antiga serpente', 'engano (πλανήσῃ)', 'juízo final'],
    themes: ['Derrota definitiva do enganador primordial', 'Reversão do Éden'],
    characters: ['A antiga serpente / Diabo'],
    events: ['Prisão e derrota final do adversário'],
    summary:
      'Completa o arco canônico iniciado em Gn 3:15 ao descrever a captura e destruição final da "antiga serpente, que é o Diabo e Satanás".',
    textualJustification:
      'Reitera o título de Ap 12:9 ("a antiga serpente") conectando a promessa de subjugação da serpente (Gn 3:15) à consumação escatológica.',
    methodologicalNote:
      'Escatologia apocalíptica construída em diálogo com o chamado protoevangelho (Gn 3:15); exegetas discutem o alcance originalmente messiânico de Gn 3:15 vs. sua leitura canônica retrospectiva.',
    sourceCitation: 'Bauckham, Theology of the Book of Revelation · OpenBible (Gn 3:15 ↔ Ap 20:2).',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-rev22',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:17, 22–24',
    targetBookId: 'rev',
    targetBookName: 'Apocalipse',
    targetTestament: 'NT',
    targetChapter: 22,
    targetVerse: 3,
    targetVerseLabel: 'Apocalipse 22:2–3 (e 2:7)',
    nature: 'relacao_tematica',
    secondaryAxes: ['tema', 'palavra', 'acontecimento'],
    sharedKeywords: ['árvore da vida (ξύλον ζωῆς)', 'maldição (κατάθεμα)', 'paraíso'],
    themes: ['Remoção da maldição', 'Restauração da Árvore da Vida'],
    characters: [],
    events: ['Expulsão do Éden (Gn 3:24)', 'Nova Jerusalém (Ap 22)'],
    summary:
      'Na Nova Jerusalém "nunca mais haverá maldição" e a Árvore da Vida volta a estar acessível, revertendo diretamente os juízos de Gênesis 3:17 e 3:22–24.',
    textualJustification:
      'Combina a expressão da LXX ξύλον τῆς ζωῆς (Gn 2:9; 3:22, 24) com a declaração explícita πᾶν κατάθεμα οὐκ ἔσται ἔτι ("já não haverá mais maldição", cf. Zc 14:11 e Gn 3:17).',
    methodologicalNote:
      'Inclusio canônica (Gênesis 1–3 ↔ Apocalipse 21–22): paralelo temático de restauração, não citação direta isolada.',
    sourceCitation: 'NA28 (Ap 22:2–3 → Gn 2:9; 3:17, 22, 24) · Koester, Revelation (Anchor Yale).',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-2cor11',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:1–4, 13',
    targetBookId: '2co',
    targetBookName: '2 Coríntios',
    targetTestament: 'NT',
    targetChapter: 11,
    targetVerse: 3,
    targetVerseLabel: '2 Coríntios 11:3',
    nature: 'alusao_textual',
    secondaryAxes: ['personagem', 'acontecimento', 'palavra'],
    sharedKeywords: ['serpente (ὄφις)', 'Eva (Εὕαν)', 'astúcia (πανουργίᾳ)', 'enganou (ἐξηπάτησεν)'],
    themes: ['Sedução espiritual e corrupção da mente'],
    characters: ['Eva', 'Serpente'],
    events: ['Diálogo da tentação em Gn 3:1–6'],
    summary:
      'Paulo compara o risco de a comunidade de Corinto ser desviada da sinceridade em Cristo à maneira como "a serpente, com a sua astúcia, enganou a Eva".',
    textualJustification:
      'Retoma o verbo ἐξαπατάω usado por Eva na Septuaginta de Gn 3:13 (ὁ ὄφις ἠπάτησέν με) e o substantivo πανουργία ("astúcia").',
    methodologicalNote:
      'Alusão histórica/exemplar direta ao relato de Gênesis 3, tratando o episódio como advertência pastoral.',
    sourceCitation: 'Septuaginta (LXX Gn 3:13) · Barnett, 2 Corinthians (NICNT).',
    isDemonstrative: true,
  },
  {
    id: 'xref-gen3-1cor15',
    sourceBookId: 'gen',
    sourceBookName: 'Gênesis',
    sourceTestament: 'AT',
    sourceChapter: 3,
    sourceVerseLabel: 'Gênesis 3:19',
    targetBookId: '1co',
    targetBookName: '1 Coríntios',
    targetTestament: 'NT',
    targetChapter: 15,
    targetVerse: 21,
    targetVerseLabel: '1 Coríntios 15:21–22',
    nature: 'relacao_tipologica',
    secondaryAxes: ['personagem', 'tema', 'acontecimento'],
    sharedKeywords: ['Adão (Ἀδάμ)', 'morte (θάνατος)', 'ressurreição'],
    themes: ['Solidariedade representativa em Adão e em Cristo', 'Mortalidade e ressurreição'],
    characters: ['Adão', 'Cristo'],
    events: ['Sentença da morte física', 'Ressurreição de Cristo'],
    summary:
      '"Assim como todos morrem em Adão, assim também todos serão vivificados em Cristo", articulando a consequência mortal de Gn 3:19.',
    textualJustification:
      'Pressupõe o veredicto de Gn 3:19 ("ao pó retornarás") como fundamento da mortalidade adâmica superada na ressurreição.',
    methodologicalNote:
      'Tipologia corporativa Adão–Cristo complementar a Rm 5:12–19.',
    sourceCitation: 'Thiselton, First Epistle to the Corinthians (NIGTC).',
    isDemonstrative: true,
  },

  // === CONEXÕES DE PIVOTEAMENTO E EXEMPLOS DE OUTROS GÊNEROS ===
  {
    id: 'xref-isa53-mat8',
    sourceBookId: 'isa',
    sourceBookName: 'Isaías',
    sourceTestament: 'AT',
    sourceChapter: 53,
    sourceVerseLabel: 'Isaías 53:4',
    targetBookId: 'mat',
    targetBookName: 'Mateus',
    targetTestament: 'NT',
    targetChapter: 8,
    targetVerse: 17,
    targetVerseLabel: 'Mateus 8:17',
    nature: 'citacao_direta',
    secondaryAxes: ['tema', 'palavra', 'personagem'],
    sharedKeywords: ['enfermidades', 'dores / fraquezas'],
    themes: ['Servo Sofredor', 'Curas messiânicas'],
    characters: ['O Servo Sofredor', 'Jesus'],
    events: ['Ministério de curas na Galileia'],
    summary:
      'Mateus cita explicitamente Isaías 53:4 com fórmula de cumprimento ("para que se cumprisse o que foi dito pelo profeta Isaías").',
    textualJustification:
      'Citação formal traduzida diretamente do Texto Massorético (חֳלָיֵנוּ / מַכְאֹבֵינוּ) em vez da versão espiritualizada da LXX.',
    methodologicalNote:
      'Citação direta inequívoca; demonstra como o NT aplica o escopo de Is 53:4 também às curas físicas do ministério de Jesus.',
    sourceCitation: 'NA28 (Mt 8:17 → Is 53:4 TM) · France, The Gospel of Matthew (NICNT).',
    isDemonstrative: true,
  },
  {
    id: 'xref-isa53-1pe2',
    sourceBookId: 'isa',
    sourceBookName: 'Isaías',
    sourceTestament: 'AT',
    sourceChapter: 53,
    sourceVerseLabel: 'Isaías 53:5, 9, 12',
    targetBookId: '1pe',
    targetBookName: '1 Pedro',
    targetTestament: 'NT',
    targetChapter: 2,
    targetVerse: 22,
    targetVerseLabel: '1 Pedro 2:22–25',
    nature: 'citacao_direta',
    secondaryAxes: ['tema', 'personagem', 'palavra'],
    sharedKeywords: ['engano na boca', 'pecados', 'pisaduras', 'ovelhas desgarradas'],
    themes: ['Sofrimento vicário do Servo', 'Ética da não-retaliação'],
    characters: ['O Servo / Cristo'],
    events: ['Paixão e crucificação'],
    summary:
      'Tece citações diretas e alusões contínuas a Is 53:9, 53:12, 53:5 e 53:6 ("pelas suas feridas fostes sarados") para fundamentar a paciência cristã.',
    textualJustification:
      'Reproduz quase literalmente a LXX de Is 53:9b (οὐδὲ εὑρέθη δόλος ἐν τῷ στόματι αὐτοῦ) e 53:5d (τῷ μώλωπι αὐτοῦ ἰάθητε).',
    methodologicalNote:
      'Combina citação direta da LXX com exortação ética comunitária.',
    sourceCitation: 'UBS5 (1Pe 2:22–25 → Is 53:5–12 LXX) · Jobes, 1 Peter (BECNT).',
    isDemonstrative: true,
  },
  {
    id: 'xref-exo12-1cor5',
    sourceBookId: 'exo',
    sourceBookName: 'Êxodo',
    sourceTestament: 'AT',
    sourceChapter: 12,
    sourceVerseLabel: 'Êxodo 12:5–15',
    targetBookId: '1co',
    targetBookName: '1 Coríntios',
    targetTestament: 'NT',
    targetChapter: 5,
    targetVerse: 7,
    targetVerseLabel: '1 Coríntios 5:7',
    nature: 'relacao_tipologica',
    secondaryAxes: ['acontecimento', 'tema', 'palavra'],
    sharedKeywords: ['Páscoa (τὸ πάσχα)', 'sacrifício', 'fermento'],
    themes: ['Páscoa e libertação', 'Pureza comunitária'],
    characters: ['Cordeiro pascal', 'Cristo'],
    events: ['Primeira Páscoa no Egito', 'Sacrifício de Cristo'],
    summary:
      'Paulo declara: "Cristo, nossa Páscoa, foi sacrificado por nós", reinterpretando o rito pascal de Êxodo 12 como tipo da morte redentora.',
    textualJustification:
      'Associa o sacrifício do cordeiro pascal (Ex 12:21) e a remoção do fermento (Ex 12:15) à santidade da comunidade em Cristo.',
    methodologicalNote:
      'Tipologia ritual clara, distinta de uma citação de texto profético.',
    sourceCitation: 'Ciampa & Rosner, First Corinthians (PNTC) · OpenBible Cross References.',
    isDemonstrative: true,
  },
  {
    id: 'xref-psa110-heb5',
    sourceBookId: 'psa',
    sourceBookName: 'Salmos',
    sourceTestament: 'AT',
    sourceChapter: 110,
    sourceVerseLabel: 'Salmos 110:4',
    targetBookId: 'heb',
    targetBookName: 'Hebreus',
    targetTestament: 'NT',
    targetChapter: 5,
    targetVerse: 6,
    targetVerseLabel: 'Hebreus 5:6 (e 7:17)',
    nature: 'citacao_direta',
    secondaryAxes: ['personagem', 'tema', 'palavra'],
    sharedKeywords: ['sacerdote para sempre', 'Melquisedeque'],
    themes: ['Sacerdócio real segundo a ordem de Melquisedeque'],
    characters: ['Melquisedeque', 'Rei-Sacerdote / Cristo'],
    events: ['Entronização sacerdotal'],
    summary:
      'Hebreus cita literalmente Salmos 110:4 (LXX Sl 109:4) para demonstrar a superioridade do sacerdócio eterno de Cristo sobre o sacerdócio levítico.',
    textualJustification:
      'Citação palavra por palavra da LXX: Σὺ ἱερεὺς εἰς τὸν αἰῶνα κατὰ τὴν τάξιν Μελχισέδεκ.',
    methodologicalNote:
      'Citação direta explícita usada em argumentação tipológico-sacerdotal.',
    sourceCitation: 'NA28 (Hb 5:6 → Sl 110:4 [109:4 LXX]).',
    isDemonstrative: true,
  },

  // === CONEXÕES RECÍPROCAS PARA PERMITIR NAVEGAÇÃO A PARTIR DE ROMANOS 5, HEBREUS 2 E APOCALIPSE 12 ===
  {
    id: 'xref-rom5-gen3',
    sourceBookId: 'rom',
    sourceBookName: 'Romanos',
    sourceTestament: 'NT',
    sourceChapter: 5,
    sourceVerseLabel: 'Romanos 5:12–19',
    targetBookId: 'gen',
    targetBookName: 'Gênesis',
    targetTestament: 'AT',
    targetChapter: 3,
    targetVerse: 6,
    targetVerseLabel: 'Gênesis 3:6–19',
    nature: 'relacao_tipologica',
    secondaryAxes: ['personagem', 'acontecimento', 'tema'],
    sharedKeywords: ['Adão', 'transgressão', 'morte'],
    themes: ['Queda e universalidade do pecado', 'Tipologia Adão-Cristo'],
    characters: ['Adão'],
    events: ['Queda no Éden'],
    summary:
      'Referência fundacional no Antigo Testamento para o argumento paulino sobre a entrada do pecado e da morte por meio de um só homem.',
    textualJustification:
      'Rm 5:14 refere-se explicitamente a Adão como "tipo" (τύπος) ligado à transgressão original narrada em Gênesis 3.',
    methodologicalNote:
      'Retorno analítico AT ← NT para investigar o texto-fonte da tipologia paulina.',
    sourceCitation: 'NA28 Apparatus (Rm 5:12–14 → Gn 3:6,19).',
    isDemonstrative: true,
  },
  {
    id: 'xref-heb2-psa8',
    sourceBookId: 'heb',
    sourceBookName: 'Hebreus',
    sourceTestament: 'NT',
    sourceChapter: 2,
    sourceVerseLabel: 'Hebreus 2:6–8',
    targetBookId: 'psa',
    targetBookName: 'Salmos',
    targetTestament: 'AT',
    targetChapter: 8,
    targetVerse: 4,
    targetVerseLabel: 'Salmos 8:4–6',
    nature: 'citacao_direta',
    secondaryAxes: ['tema', 'palavra'],
    sharedKeywords: ['filho do homem', 'coroado de glória', 'sujeitaste tudo'],
    themes: ['Vocação régia da humanidade e exaltação de Jesus'],
    characters: ['Filho do Homem / Jesus'],
    events: ['Humilhação temporária e coroação'],
    summary:
      'Hebreus 2:6–8 cita extensamente Salmos 8:4–6 segundo a LXX antes de aplicar a vitória sobre a morte em 2:14–15.',
    textualJustification:
      'Citação literal extensa da LXX de Sl 8:5–7 aplicada cristologicamente a Jesus.',
    methodologicalNote:
      'Citação direta que reinterpreta o domínio original da humanidade à luz da exaltação de Cristo.',
    sourceCitation: 'NA28 (Hb 2:6–8 → Sl 8:5–7 LXX).',
    isDemonstrative: true,
  },
  {
    id: 'xref-rev12-gen3',
    sourceBookId: 'rev',
    sourceBookName: 'Apocalipse',
    sourceTestament: 'NT',
    sourceChapter: 12,
    sourceVerseLabel: 'Apocalipse 12:9, 17',
    targetBookId: 'gen',
    targetBookName: 'Gênesis',
    targetTestament: 'AT',
    targetChapter: 3,
    targetVerse: 15,
    targetVerseLabel: 'Gênesis 3:15',
    nature: 'alusao_textual',
    secondaryAxes: ['personagem', 'tema', 'palavra'],
    sharedKeywords: ['serpente', 'mulher', 'descendência (σπέρμα)'],
    themes: ['Inimizade contínua entre a serpente e a descendência'],
    characters: ['Serpente / Dragão', 'Mulher e sua descendência'],
    events: ['Sentença sobre a serpente'],
    summary:
      'O combate do dragão ("a antiga serpente") contra o remanescente da mulher dialoga diretamente com a cena de inimizade em Gênesis 3.',
    textualJustification:
      'Retoma personagens e vocabulário-chave de Gn 3:1–15 em chave apocalíptica.',
    methodologicalNote:
      'Alusão intertextual canônica; não é citação literal com fórmula introdutória.',
    sourceCitation: 'NA28 (Ap 12:9,17 → Gn 3:1,15).',
    isDemonstrative: true,
  },
];

function matchesQueryAxes(
  item: CrossReferenceConnection,
  query: CrossRefQuery,
): boolean {
  // Filtro por ponte entre testamentos
  const isAtNt = item.sourceTestament !== item.targetTestament;
  if (query.testamentBridge === 'at_nt' && !isAtNt) return false;
  if (
    query.testamentBridge === 'at_at' &&
    !(item.sourceTestament === 'AT' && item.targetTestament === 'AT')
  ) {
    return false;
  }
  if (
    query.testamentBridge === 'nt_nt' &&
    !(item.sourceTestament === 'NT' && item.targetTestament === 'NT')
  ) {
    return false;
  }

  // Filtro explícito por natureza da conexão
  if (query.natureFilter !== 'all' && item.nature !== query.natureFilter) {
    return false;
  }

  // Regras por modo de pesquisa (11 funcionalidades)
  const kw = query.keywordQuery.trim().toLowerCase();

  switch (query.mode) {
    case 'versiculo': {
      if (
        normalizeCanonicalBookId(item.sourceBookId) !==
        normalizeCanonicalBookId(query.bookId)
      ) {
        return false;
      }
      if (item.sourceChapter !== query.chapter) return false;
      if (query.verse !== null) {
        // Verifica se o versículo aparece na etiqueta ou representa o capítulo inteiro
        const verseToken = `:${query.verse}`;
        const hasVerseMatch =
          item.sourceVerseLabel.includes(verseToken) ||
          item.sourceVerseLabel.includes('–') ||
          item.sourceVerseLabel.includes(',');
        if (!hasVerseMatch) return false;
      }
      break;
    }
    case 'palavra': {
      if (
        !item.secondaryAxes.includes('palavra') &&
        item.sharedKeywords.length === 0
      ) {
        return false;
      }
      break;
    }
    case 'tema': {
      if (!item.secondaryAxes.includes('tema') && item.themes.length === 0) {
        return false;
      }
      break;
    }
    case 'personagem': {
      if (
        !item.secondaryAxes.includes('personagem') &&
        item.characters.length === 0
      ) {
        return false;
      }
      break;
    }
    case 'acontecimento': {
      if (
        !item.secondaryAxes.includes('acontecimento') &&
        item.events.length === 0
      ) {
        return false;
      }
      break;
    }
    case 'profetica': {
      if (item.nature !== 'relacao_profetica') return false;
      break;
    }
    case 'at_nt': {
      if (!isAtNt) return false;
      break;
    }
    case 'citacao_direta': {
      if (item.nature !== 'citacao_direta') return false;
      break;
    }
    case 'alusao_textual': {
      if (item.nature !== 'alusao_textual') return false;
      break;
    }
    case 'paralelo_narrativo': {
      if (item.nature !== 'paralelo_narrativo') return false;
      break;
    }
    case 'tipologica': {
      if (item.nature !== 'relacao_tipologica') return false;
      break;
    }
  }

  if (kw) {
    const haystack = [
      item.sourceBookName,
      item.sourceVerseLabel,
      item.targetBookName,
      item.targetVerseLabel,
      item.summary,
      item.textualJustification,
      ...item.sharedKeywords,
      ...item.themes,
      ...item.characters,
      ...item.events,
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(kw)) return false;
  }

  return true;
}

export function createCrossRefProvider(
  books: CrossRefBookOption[],
): CrossRefDataProvider {
  const cache = new CrossRefQueryCache(50, 5 * 60 * 1000);
  const bookMap = new Map(books.map((b) => [b.id, b]));

  return {
    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
    },

    async queryConnections(query: CrossRefQuery): Promise<CrossRefQueryResult> {
      const cached = cache.get(query);
      if (cached) {
        return cached;
      }

      const config = readSupabaseConfig();
      const canonicalQueryBookId = normalizeCanonicalBookId(query.bookId);
      const anchorBook =
        bookMap.get(canonicalQueryBookId) ?? bookMap.get(query.bookId) ?? books[0];
      const anchorLabel =
        query.mode === 'versiculo'
          ? query.verse !== null
            ? `${anchorBook.name} ${query.chapter}:${query.verse}`
            : `${anchorBook.name} ${query.chapter}`
          : query.keywordQuery.trim()
            ? `Pesquisa: "${query.keywordQuery.trim()}"`
            : `Filtro: ${query.mode.replace('_', ' ')}`;

      if (config) {
        try {
          const res = await fetch(
            `${config.url}/rest/v1/rpc/dalet_cross_references_search`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
              body: JSON.stringify({
                p_mode: query.mode,
                p_book_id: query.bookId,
                p_chapter: query.chapter,
                p_verse: query.verse,
                p_keyword: query.keywordQuery.trim(),
                p_nature: query.natureFilter,
                p_testament_bridge: query.testamentBridge,
                p_page: query.page,
                p_page_size: query.pageSize,
              }),
            },
          );

          if (res.ok) {
            const payload = (await res.json()) as {
              items?: CrossReferenceConnection[];
              totalItems?: number;
            } | null;

            if (payload && Array.isArray(payload.items)) {
              const totalItems = payload.totalItems ?? payload.items.length;
              const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
              const result: CrossRefQueryResult = {
                anchorLabel,
                anchorBookId: anchorBook.id,
                anchorChapter: query.chapter,
                anchorTestament: anchorBook.testament,
                items: payload.items,
                totalItems,
                page: Math.min(query.page, totalPages),
                pageSize: query.pageSize,
                totalPages,
                fromCache: false,
                supabaseConnected: true,
                isDemonstrative: false,
                notice:
                  totalItems === 0
                    ? 'Nenhuma referência cruzada encontrada para estes critérios na base conectada.'
                    : 'Resultados recuperados de forma paginada via Supabase.',
              };
              cache.set(query, result);
              return result;
            }
          }
        } catch {
          // Prossegue para amostra demonstrativa ou retorno vazio honesto
        }
      }

      const matched = DEMONSTRATIVE_CONNECTIONS.filter((item) =>
        matchesQueryAxes(item, query),
      );

      const totalItems = matched.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
      const safePage = Math.min(Math.max(1, query.page), totalPages);
      const startIndex = (safePage - 1) * query.pageSize;
      const pageItems = matched.slice(startIndex, startIndex + query.pageSize);

      const result: CrossRefQueryResult = {
        anchorLabel,
        anchorBookId: anchorBook.id,
        anchorChapter: query.chapter,
        anchorTestament: anchorBook.testament,
        items: pageItems,
        totalItems,
        page: safePage,
        pageSize: query.pageSize,
        totalPages,
        fromCache: false,
        supabaseConnected: Boolean(config),
        isDemonstrative: pageItems.length > 0,
        notice:
          pageItems.length > 0
            ? 'Conexões demonstrativas documentadas com justificativa textual e fonte. Sem base completa conectada, não simulamos resultados inexistentes.'
            : 'Nenhuma referência cruzada demonstrativa cadastrada para este filtro específico. Experimente Gênesis 3, Isaías 53, Êxodo 12 ou Salmos 110, ou conecte o banco de referências no Supabase.',
      };

      cache.set(query, result);
      return result;
    },
  };
}
