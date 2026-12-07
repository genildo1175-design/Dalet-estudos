export type LanguageLabArea = 'hebraico' | 'grego';

export type LabDetailKind =
  | 'hebrew-letter'
  | 'hebrew-vowel'
  | 'hebrew-masoretic'
  | 'hebrew-root'
  | 'greek-letter'
  | 'greek-diacritic'
  | 'greek-grammar'
  | 'sample-word';

export interface LabDetailItem {
  id: string;
  area: LanguageLabArea;
  kind: LabDetailKind;
  title: string;
  glyph: string;
  subtitle: string;
  transliteration?: string;
  pronunciation?: string;
  classification: string;
  isDemonstrativeSample: boolean;
  details: { label: string; value: string }[];
  notes: string;
}

export interface HebrewLetter {
  id: string;
  order: number;
  glyph: string;
  finalGlyph?: string;
  name: string;
  transliteration: string;
  pronunciation: string;
  numericalValue: number;
  isBegadkefat?: boolean;
  notes: string;
}

export interface HebrewVowelPoint {
  id: string;
  symbol: string;
  name: string;
  classType: string;
  transliteration: string;
  pronunciation: string;
  notes: string;
}

export interface MasoreticSignItem {
  id: string;
  symbol: string;
  name: string;
  category: string;
  functionSummary: string;
}

export interface HebrewRootDemo {
  id: string;
  root: string;
  transliteration: string;
  patternHint: string;
  demoGloss: string;
  isDemonstrative: true;
}

export interface GreekLetter {
  id: string;
  order: number;
  uppercase: string;
  lowercase: string;
  finalForm?: string;
  name: string;
  transliteration: string;
  pronunciation: string;
  notes: string;
}

export interface GreekDiacriticItem {
  id: string;
  symbol: string;
  name: string;
  category: 'Acento' | 'Espírito';
  functionSummary: string;
}

export interface GreekGrammarRow {
  id: string;
  category: 'Substantivo' | 'Verbo' | 'Flexão';
  topic: string;
  paradigmElements: string;
  structuralNotes: string;
}

export interface LabBiblicalWordSample {
  id: string;
  area: LanguageLabArea;
  word: string;
  transliteration: string;
  grammarHint: string;
  demoReference: string;
  demoGloss: string;
  isDemonstrative: true;
}

/**
 * 22 letras do alfabeto hebraico bíblico com formas finais (Sofit).
 */
export const HEBREW_ALPHABET: HebrewLetter[] = [
  { id: 'heb-01', order: 1, glyph: 'א', name: 'Alef', transliteration: 'ʼ', pronunciation: 'Consoante glotal silenciosa (assume o som da vogal)', numericalValue: 1, notes: 'Primeira letra; consoante gutural.' },
  { id: 'heb-02', order: 2, glyph: 'ב', name: 'Bet', transliteration: 'b / v', pronunciation: 'b (com dagesh) / v (sem dagesh)', numericalValue: 2, isBegadkefat: true, notes: 'Pertence ao grupo Begadkefat.' },
  { id: 'heb-03', order: 3, glyph: 'ג', name: 'Gimel', transliteration: 'g', pronunciation: 'g duro (como em "gato")', numericalValue: 3, isBegadkefat: true, notes: 'Pertence ao grupo Begadkefat.' },
  { id: 'heb-04', order: 4, glyph: 'ד', name: 'Dalet', transliteration: 'd', pronunciation: 'd (como em "dado")', numericalValue: 4, isBegadkefat: true, notes: 'Símbolo institucional do DALET ESTUDOS; pertence ao grupo Begadkefat.' },
  { id: 'heb-05', order: 5, glyph: 'ה', name: 'He', transliteration: 'h', pronunciation: 'h aspirado suave (silencioso no final)', numericalValue: 5, notes: 'Consoante gutural; atua também como mater lectionis.' },
  { id: 'heb-06', order: 6, glyph: 'ו', name: 'Vav', transliteration: 'w / v', pronunciation: 'v ou w', numericalValue: 6, notes: 'Consoante e mater lectionis para vogais o/u.' },
  { id: 'heb-07', order: 7, glyph: 'ז', name: 'Zayin', transliteration: 'z', pronunciation: 'z (como em "zebra")', numericalValue: 7, notes: 'Consoante sibilante sonora.' },
  { id: 'heb-08', order: 8, glyph: 'ח', name: 'Het', transliteration: 'ḥ', pronunciation: 'kh gutural forte (semelhante ao "j" espanhol)', numericalValue: 8, notes: 'Consoante gutural.' },
  { id: 'heb-09', order: 9, glyph: 'ט', name: 'Tet', transliteration: 'ṭ', pronunciation: 't enfático', numericalValue: 9, notes: 'Consoante enfática.' },
  { id: 'heb-10', order: 10, glyph: 'י', name: 'Yod', transliteration: 'y', pronunciation: 'i consonantal / y (como em "ioiô")', numericalValue: 10, notes: 'Menor letra; atua como mater lectionis para i/e.' },
  { id: 'heb-11', order: 11, glyph: 'כ', finalGlyph: 'ך', name: 'Kaf', transliteration: 'k / kh', pronunciation: 'k (com dagesh) / kh (sem dagesh)', numericalValue: 20, isBegadkefat: true, notes: 'Possui forma final (Kaf Sofit: ך) quando aparece no fim da palavra.' },
  { id: 'heb-12', order: 12, glyph: 'ל', name: 'Lamed', transliteration: 'l', pronunciation: 'l (como em "livro")', numericalValue: 30, notes: 'Única letra que se eleva acima da linha superior padrão.' },
  { id: 'heb-13', order: 13, glyph: 'מ', finalGlyph: 'ם', name: 'Mem', transliteration: 'm', pronunciation: 'm (como em "mar")', numericalValue: 40, notes: 'Possui forma final fechada (Mem Sofit: ם).' },
  { id: 'heb-14', order: 14, glyph: 'נ', finalGlyph: 'ן', name: 'Nun', transliteration: 'n', pronunciation: 'n (como em "nome")', numericalValue: 50, notes: 'Possui forma final alongada (Nun Sofit: ן).' },
  { id: 'heb-15', order: 15, glyph: 'ס', name: 'Samekh', transliteration: 's', pronunciation: 's (como em "sol")', numericalValue: 60, notes: 'Consoante sibilante surda.' },
  { id: 'heb-16', order: 16, glyph: 'ע', name: 'Ayin', transliteration: 'ʻ', pronunciation: 'Faringal sonora (silenciosa na pronúncia moderna simplificada)', numericalValue: 70, notes: 'Consoante gutural.' },
  { id: 'heb-17', order: 17, glyph: 'פ', finalGlyph: 'ף', name: 'Pe', transliteration: 'p / f', pronunciation: 'p (com dagesh) / f (sem dagesh)', numericalValue: 80, isBegadkefat: true, notes: 'Possui forma final (Pe Sofit: ף); pertence ao grupo Begadkefat.' },
  { id: 'heb-18', order: 18, glyph: 'צ', finalGlyph: 'ץ', name: 'Tsadi', transliteration: 'ṣ', pronunciation: 'ts (como em "pizza")', numericalValue: 90, notes: 'Possui forma final alongada (Tsadi Sofit: ץ).' },
  { id: 'heb-19', order: 19, glyph: 'ק', name: 'Qof', transliteration: 'q', pronunciation: 'k gutural / k posterior', numericalValue: 100, notes: 'Haste vertical desce abaixo da linha base.' },
  { id: 'heb-20', order: 20, glyph: 'ר', name: 'Resh', transliteration: 'r', pronunciation: 'r gutural ou vibrante', numericalValue: 200, notes: 'Comporta-se de forma semelhante às guturais em várias regras.' },
  { id: 'heb-21', order: 21, glyph: 'ש', name: 'Shin / Sin', transliteration: 'š / ś', pronunciation: 'sh (ponto à direita שׁ) / s (ponto à esquerda שׂ)', numericalValue: 300, notes: 'Diferencia-se pela posição do ponto diacrítico superior.' },
  { id: 'heb-22', order: 22, glyph: 'ת', name: 'Tav', transliteration: 't', pronunciation: 't (como em "tempo")', numericalValue: 400, isBegadkefat: true, notes: 'Última letra do alfabeto; pertence ao grupo Begadkefat.' },
];

export const HEBREW_FINAL_LETTERS = HEBREW_ALPHABET.filter((l) => Boolean(l.finalGlyph));

/**
 * Vogais e sinais de pontuação massorética (Niqqud).
 */
export const HEBREW_VOWELS_NIQQUD: HebrewVowelPoint[] = [
  { id: 'niq-1', symbol: 'בָ', name: 'Qamats', classType: 'Vogal longa (classe A)', transliteration: 'ā', pronunciation: 'a longo (como em "pá")', notes: 'Em sílaba átona fechada pode atuar como Qamats Hatuf (o breve).' },
  { id: 'niq-2', symbol: 'בַ', name: 'Patach', classType: 'Vogal breve (classe A)', transliteration: 'a', pronunciation: 'a breve', notes: 'Frequente com consoantes guturais.' },
  { id: 'niq-3', symbol: 'בֵ', name: 'Tsere', classType: 'Vogal longa (classe E)', transliteration: 'ē', pronunciation: 'ê fechado', notes: 'Pode aparecer acompanhado de Yod (Tsere-Yod: בֵי).' },
  { id: 'niq-4', symbol: 'בֶ', name: 'Segol', classType: 'Vogal breve (classe E)', transliteration: 'e', pronunciation: 'é aberto', notes: 'Presente em substantivos segolados.' },
  { id: 'niq-5', order: 5, symbol: 'בִ', name: 'Hiriq', classType: 'Vogal breve (classe I)', transliteration: 'i', pronunciation: 'i breve', notes: 'Com Yod forma Hiriq-Yod (בִי), vogal longa.' } as HebrewVowelPoint,
  { id: 'niq-6', symbol: 'בֹ / בוֹ', name: 'Holam', classType: 'Vogal longa (classe O)', transliteration: 'ō', pronunciation: 'ô fechado', notes: 'Ponto superior acima da consoante ou sobre o Vav.' },
  { id: 'niq-7', symbol: 'בֻ / בוּ', name: 'Qubuts / Shureq', classType: 'Vogais (classe U)', transliteration: 'u / ū', pronunciation: 'u breve / u longo', notes: 'Qubuts usa três pontos diagonais; Shureq usa Vav com ponto interno.' },
  { id: 'niq-8', symbol: 'בְ', name: 'Shva', classType: 'Semivogal / divisor silábico', transliteration: 'ə / —', pronunciation: 'e muito breve (sonoro) ou mudo', notes: 'Combina-se com vogais breves para formar os Hatef-vogais.' },
];

/**
 * Sinais massoréticos de pontuação e cantilação (Te'amim e diacríticos).
 */
export const HEBREW_MASORETIC_SIGNS: MasoreticSignItem[] = [
  { id: 'mas-1', symbol: 'בּ', name: 'Dagesh (Lene / Forte)', category: 'Diacrítico consonantal', functionSummary: 'Ponto interno que endurece letras Begadkefat (Lene) ou indica duplicação consonantal (Forte).' },
  { id: 'mas-2', symbol: 'הּ', name: 'Mappiq', category: 'Diacrítico consonantal', functionSummary: 'Ponto no interior do He final indicando pronúncia consonantal plena.' },
  { id: 'mas-3', symbol: '־', name: 'Maqqef', category: 'Ligação prosódica', functionSummary: 'Traço superior que une duas ou mais palavras em uma única unidade acentual.' },
  { id: 'mas-4', symbol: '׃', name: 'Sof Pasuq', category: 'Divisão versicular', functionSummary: 'Sinal que marca o término de um versículo no texto massorético.' },
  { id: 'mas-5', symbol: '֑', name: 'Atnach', category: 'Acento disjuntivo (Ta\'am)', functionSummary: 'Principal divisor interno que separa o versículo em duas metades sintáticas.' },
  { id: 'mas-6', symbol: 'ֽ', name: 'Meteg / Silluq', category: 'Acento prosódico', functionSummary: 'Traço vertical inferior para pausa secundária ou marcação da última palavra antes do Sof Pasuq.' },
];

export const HEBREW_ROOTS_DEMO: HebrewRootDemo[] = [
  { id: 'hroot-1', root: 'ב-ר-א', transliteration: 'b-r-ʼ', patternHint: 'Raiz trilítera verbal (demonstração)', demoGloss: 'Criar, formar (amostra demonstrativa)', isDemonstrative: true },
  { id: 'hroot-2', root: 'ד-ב-ר', transliteration: 'd-b-r', patternHint: 'Raiz trilítera verbal/nominal (demonstração)', demoGloss: 'Falar; palavra, assunto (amostra demonstrativa)', isDemonstrative: true },
  { id: 'hroot-3', root: 'ש-מ-ר', transliteration: 'š-m-r', patternHint: 'Raiz trilítera verbal (demonstração)', demoGloss: 'Guardar, observar, preservar (amostra demonstrativa)', isDemonstrative: true },
  { id: 'hroot-4', root: 'ה-ל-ך', transliteration: 'h-l-k', patternHint: 'Raiz trilítera verbal (demonstração)', demoGloss: 'Andar, caminhar, proceder (amostra demonstrativa)', isDemonstrative: true },
];

/**
 * 24 letras do alfabeto grego bíblico (maiúsculas, minúsculas e sigma final).
 */
export const GREEK_ALPHABET: GreekLetter[] = [
  { id: 'gre-01', order: 1, uppercase: 'Α', lowercase: 'α', name: 'Alfa', transliteration: 'a', pronunciation: 'a (breve ou longo)', notes: 'Primeira letra e vogal.' },
  { id: 'gre-02', order: 2, uppercase: 'Β', lowercase: 'β', name: 'Beta', transliteration: 'b', pronunciation: 'b (clássico/erasmita) ou v (koiné tardio)', notes: 'Consoante labial.' },
  { id: 'gre-03', order: 3, uppercase: 'Γ', lowercase: 'γ', name: 'Gama', transliteration: 'g / n', pronunciation: 'g duro; som nasal "n" antes de γ, κ, χ, ξ', notes: 'Consoante gutural.' },
  { id: 'gre-04', order: 4, uppercase: 'Δ', lowercase: 'δ', name: 'Delta', transliteration: 'd', pronunciation: 'd (erasmita) ou dh suave', notes: 'Consoante dental.' },
  { id: 'gre-05', order: 5, uppercase: 'Ε', lowercase: 'ε', name: 'Épsilon', transliteration: 'e', pronunciation: 'e breve fechado', notes: 'Vogal sempre breve.' },
  { id: 'gre-06', order: 6, uppercase: 'Ζ', lowercase: 'ζ', name: 'Zeta', transliteration: 'z', pronunciation: 'dz / z', notes: 'Consoante dupla.' },
  { id: 'gre-07', order: 7, uppercase: 'Η', lowercase: 'η', name: 'Eta', transliteration: 'ē', pronunciation: 'ê aberto longo', notes: 'Vogal sempre longa.' },
  { id: 'gre-08', order: 8, uppercase: 'Θ', lowercase: 'θ', name: 'Teta', transliteration: 'th', pronunciation: 'th aspirado (como em "think")', notes: 'Consoante dental aspirada.' },
  { id: 'gre-09', order: 9, uppercase: 'Ι', lowercase: 'ι', name: 'Iota', transliteration: 'i', pronunciation: 'i', notes: 'Pode aparecer subscrito sob α, η, ω (ᾳ, ῃ, ῳ).' },
  { id: 'gre-10', order: 10, uppercase: 'Κ', lowercase: 'κ', name: 'Capa', transliteration: 'k', pronunciation: 'k', notes: 'Consoante gutural surda.' },
  { id: 'gre-11', order: 11, uppercase: 'Λ', lowercase: 'λ', name: 'Lambda', transliteration: 'l', pronunciation: 'l', notes: 'Consoante líquida.' },
  { id: 'gre-12', order: 12, uppercase: 'Μ', lowercase: 'μ', name: 'Mi', transliteration: 'm', pronunciation: 'm', notes: 'Consoante nasal.' },
  { id: 'gre-13', order: 13, uppercase: 'Ν', lowercase: 'ν', name: 'Ni', transliteration: 'n', pronunciation: 'n', notes: 'Consoante nasal.' },
  { id: 'gre-14', order: 14, uppercase: 'Ξ', lowercase: 'ξ', name: 'Csi', transliteration: 'x', pronunciation: 'ks (como em "táxi")', notes: 'Consoante dupla.' },
  { id: 'gre-15', order: 15, uppercase: 'Ο', lowercase: 'ο', name: 'Ômicron', transliteration: 'o', pronunciation: 'o breve', notes: 'Vogal sempre breve.' },
  { id: 'gre-16', order: 16, uppercase: 'Π', lowercase: 'π', name: 'Pi', transliteration: 'p', pronunciation: 'p', notes: 'Consoante labial surda.' },
  { id: 'gre-17', order: 17, uppercase: 'Ρ', lowercase: 'ρ', name: 'Rô', transliteration: 'r / rh', pronunciation: 'r vibrante', notes: 'No início de palavra recebe espírito áspero (ῥ).' },
  { id: 'gre-18', order: 18, uppercase: 'Σ', lowercase: 'σ', finalForm: 'ς', name: 'Sigma', transliteration: 's', pronunciation: 's (como em "sol")', notes: 'Usa ς no fim de palavra e σ nas demais posições.' },
  { id: 'gre-19', order: 19, uppercase: 'Τ', lowercase: 'τ', name: 'Tau', transliteration: 't', pronunciation: 't', notes: 'Consoante dental surda.' },
  { id: 'gre-20', order: 20, uppercase: 'Υ', lowercase: 'υ', name: 'Ípsilon', transliteration: 'y / u', pronunciation: 'u francês / ü', notes: 'Vogal; em ditongos soa como u.' },
  { id: 'gre-21', order: 21, uppercase: 'Φ', lowercase: 'φ', name: 'Fi', transliteration: 'ph', pronunciation: 'f (koiné) ou ph', notes: 'Consoante labial aspirada.' },
  { id: 'gre-22', order: 22, uppercase: 'Χ', lowercase: 'χ', name: 'Qui', transliteration: 'ch', pronunciation: 'kh gutural', notes: 'Consoante gutural aspirada.' },
  { id: 'gre-23', order: 23, uppercase: 'Ψ', lowercase: 'ψ', name: 'Psi', transliteration: 'ps', pronunciation: 'ps', notes: 'Consoante dupla.' },
  { id: 'gre-24', order: 24, uppercase: 'Ω', lowercase: 'ω', name: 'Ômega', transliteration: 'ō', pronunciation: 'ô longo aberto', notes: 'Última letra do alfabeto; vogal sempre longa.' },
];

export const GREEK_DIACRITICS: GreekDiacriticItem[] = [
  { id: 'gdia-1', symbol: 'ά / έ', name: 'Acento Agudo (Oxeia)', category: 'Acento', functionSummary: 'Indica elevação tonal na sílaba acentuada (pode ocorrer nas três últimas sílabas).' },
  { id: 'gdia-2', symbol: 'ὰ / ὲ', name: 'Acento Grave (Bareia)', category: 'Acento', functionSummary: 'Substitui o acento agudo na sílaba final quando seguida imediatamente por outra palavra sem pontuação.' },
  { id: 'gdia-3', symbol: 'ᾶ / ῶ', name: 'Acento Circunflexo (Perispomene)', category: 'Acento', functionSummary: 'Ocorre somente sobre vogal longa ou ditongo nas duas últimas sílabas.' },
  { id: 'gdia-4', symbol: 'ἀ / ἐ', name: 'Espírito Brando (Psile)', category: 'Espírito', functionSummary: 'Indica ausência de aspiração na vogal ou ditongo inicial da palavra.' },
  { id: 'gdia-5', symbol: 'ἁ / ἑ / ῥ', name: 'Espírito Áspero (Dasia)', category: 'Espírito', functionSummary: 'Indica aspiração inicial ("h"), obrigatório também no rô inicial (ῥ) e ípsilon inicial (ὑ).' },
];

export const GREEK_GRAMMAR_STRUCTURES: GreekGrammarRow[] = [
  {
    id: 'ggram-1',
    category: 'Substantivo',
    topic: 'Três declinações nominais',
    paradigmElements: '1ª Declinação (tema em α/η) · 2ª Declinação (tema em ο) · 3ª Declinação (temas consonantais)',
    structuralNotes: 'Classificação estrutural dos substantivos por tema, gênero (masculino, feminino, neutro) e número (singular, plural).',
  },
  {
    id: 'ggram-2',
    category: 'Substantivo',
    topic: 'Sistema de cinco casos',
    paradigmElements: 'Nominativo · Genitivo · Dativo · Acusativo · Vocativo',
    structuralNotes: 'Define a função sintática do nome na oração (sujeito, posse/origem, objeto indireto/meio, objeto direto, interpelação).',
  },
  {
    id: 'ggram-3',
    category: 'Verbo',
    topic: 'Tempo, aspecto e voz verbal',
    paradigmElements: 'Presente · Imperfeito · Futuro · Aoristo · Perfeito · Mais-que-perfeito | Voz Ativa · Média · Passiva',
    structuralNotes: 'No grego koiné, o aspecto verbal (contínuo, indefinido/pontual, estativo) é central na interpretação.',
  },
  {
    id: 'ggram-4',
    category: 'Verbo',
    topic: 'Modos verbais',
    paradigmElements: 'Indicativo · Subjuntivo · Optativo · Imperativo · Infinitivo · Particípio',
    structuralNotes: 'Expressa a relação da ação verbal com a realidade, contingência, comando ou subordinação.',
  },
  {
    id: 'ggram-5',
    category: 'Flexão',
    topic: 'Flexões e desinências morfológicas',
    paradigmElements: 'Desinências nominais de caso/número · Aumento silábico/temporal · Reduplicação · Desinências pessoais primárias e secundárias',
    structuralNotes: 'Estrutura preparada para integração com analisador morfológico confiável (ex.: MorphGNT / SBLGNT).',
  },
];

export const LAB_SAMPLE_WORDS: LabBiblicalWordSample[] = [
  {
    id: 'word-h1',
    area: 'hebraico',
    word: 'דָּבָר',
    transliteration: 'dābār',
    grammarHint: 'Substantivo masculino singular (demonstração)',
    demoReference: 'Salmos 119:105 (amostra)',
    demoGloss: 'Palavra, assunto (conteúdo demonstrativo)',
    isDemonstrative: true,
  },
  {
    id: 'word-h2',
    area: 'hebraico',
    word: 'בְּרֵאשִׁית',
    transliteration: 'bərēʼšît',
    grammarHint: 'Preposição inseparável בְּ + substantivo feminino (demonstração)',
    demoReference: 'Gênesis 1:1 (amostra)',
    demoGloss: 'No princípio (conteúdo demonstrativo)',
    isDemonstrative: true,
  },
  {
    id: 'word-g1',
    area: 'grego',
    word: 'λόγος',
    transliteration: 'lógos',
    grammarHint: 'Substantivo masculino nominativo singular, 2ª declinação (demonstração)',
    demoReference: 'João 1:1 (amostra)',
    demoGloss: 'Palavra, verbo (conteúdo demonstrativo)',
    isDemonstrative: true,
  },
  {
    id: 'word-g2',
    area: 'grego',
    word: 'χάρις',
    transliteration: 'cháris',
    grammarHint: 'Substantivo feminino nominativo singular, 3ª declinação (demonstração)',
    demoReference: 'Efésios 2:8 (amostra)',
    demoGloss: 'Graça, favor (conteúdo demonstrativo)',
    isDemonstrative: true,
  },
];

export function buildAllLabDetailItems(): LabDetailItem[] {
  const hebrewLetters: LabDetailItem[] = HEBREW_ALPHABET.map((l) => ({
    id: l.id,
    area: 'hebraico',
    kind: 'hebrew-letter',
    title: l.name,
    glyph: l.finalGlyph ? `${l.glyph} · ${l.finalGlyph}` : l.glyph,
    subtitle: `Letra ${l.order} de 22 do alfabeto hebraico`,
    transliteration: l.transliteration,
    pronunciation: l.pronunciation,
    classification: l.finalGlyph ? 'Consoante com forma final (Sofit)' : 'Consoante hebraica',
    isDemonstrativeSample: false,
    details: [
      { label: 'Ordem no Alef-Bet', value: `${l.order}ª letra` },
      { label: 'Valor numérico tradicional', value: String(l.numericalValue) },
      { label: 'Forma padrão', value: l.glyph },
      { label: 'Forma final (Sofit)', value: l.finalGlyph ?? 'Não possui forma final distinta' },
      { label: 'Transliteração', value: l.transliteration },
      { label: 'Pronúncia', value: l.pronunciation },
    ],
    notes: l.notes,
  }));

  const hebrewVowels: LabDetailItem[] = HEBREW_VOWELS_NIQQUD.map((v) => ({
    id: v.id,
    area: 'hebraico',
    kind: 'hebrew-vowel',
    title: v.name,
    glyph: v.symbol,
    subtitle: 'Vogal e pontuação massorética (Niqqud)',
    transliteration: v.transliteration,
    pronunciation: v.pronunciation,
    classification: v.classType,
    isDemonstrativeSample: false,
    details: [
      { label: 'Classificação', value: v.classType },
      { label: 'Transliteração', value: v.transliteration },
      { label: 'Pronúncia', value: v.pronunciation },
    ],
    notes: v.notes,
  }));

  const hebrewMasoretic: LabDetailItem[] = HEBREW_MASORETIC_SIGNS.map((m) => ({
    id: m.id,
    area: 'hebraico',
    kind: 'hebrew-masoretic',
    title: m.name,
    glyph: m.symbol,
    subtitle: 'Sinal massorético',
    classification: m.category,
    isDemonstrativeSample: false,
    details: [
      { label: 'Categoria', value: m.category },
      { label: 'Função no texto massorético', value: m.functionSummary },
    ],
    notes: m.functionSummary,
  }));

  const hebrewRoots: LabDetailItem[] = HEBREW_ROOTS_DEMO.map((r) => ({
    id: r.id,
    area: 'hebraico',
    kind: 'hebrew-root',
    title: `Raiz ${r.root}`,
    glyph: r.root,
    subtitle: 'Amostra demonstrativa de raiz hebraica',
    transliteration: r.transliteration,
    classification: r.patternHint,
    isDemonstrativeSample: true,
    details: [
      { label: 'Consoantes radicais', value: r.root },
      { label: 'Transliteração', value: r.transliteration },
      { label: 'Glosa demonstrativa', value: r.demoGloss },
    ],
    notes: 'Conteúdo demonstrativo preparado para integração com base morfológica hebraica confiável.',
  }));

  const greekLetters: LabDetailItem[] = GREEK_ALPHABET.map((g) => ({
    id: g.id,
    area: 'grego',
    kind: 'greek-letter',
    title: g.name,
    glyph: g.finalForm ? `${g.uppercase} ${g.lowercase} (${g.finalForm})` : `${g.uppercase} ${g.lowercase}`,
    subtitle: `Letra ${g.order} de 24 do alfabeto grego`,
    transliteration: g.transliteration,
    pronunciation: g.pronunciation,
    classification: 'Alfabeto Grego Koiné',
    isDemonstrativeSample: false,
    details: [
      { label: 'Maiúscula', value: g.uppercase },
      { label: 'Minúscula', value: g.lowercase },
      { label: 'Forma final', value: g.finalForm ?? 'Não possui' },
      { label: 'Transliteração', value: g.transliteration },
      { label: 'Pronúncia', value: g.pronunciation },
    ],
    notes: g.notes,
  }));

  const greekDiacritics: LabDetailItem[] = GREEK_DIACRITICS.map((d) => ({
    id: d.id,
    area: 'grego',
    kind: 'greek-diacritic',
    title: d.name,
    glyph: d.symbol,
    subtitle: `${d.category} no grego politônico`,
    classification: d.category,
    isDemonstrativeSample: false,
    details: [
      { label: 'Tipo', value: d.category },
      { label: 'Função', value: d.functionSummary },
    ],
    notes: d.functionSummary,
  }));

  const greekGrammar: LabDetailItem[] = GREEK_GRAMMAR_STRUCTURES.map((gr) => ({
    id: gr.id,
    area: 'grego',
    kind: 'greek-grammar',
    title: gr.topic,
    glyph: gr.category,
    subtitle: `Estrutura morfossintática · ${gr.category}`,
    classification: gr.category,
    isDemonstrativeSample: false,
    details: [
      { label: 'Categoria gramatical', value: gr.category },
      { label: 'Elementos do paradigma', value: gr.paradigmElements },
    ],
    notes: gr.structuralNotes,
  }));

  const sampleWords: LabDetailItem[] = LAB_SAMPLE_WORDS.map((w) => ({
    id: w.id,
    area: w.area,
    kind: 'sample-word',
    title: w.word,
    glyph: w.word,
    subtitle: `Exemplo demonstrativo · ${w.demoReference}`,
    transliteration: w.transliteration,
    classification: w.grammarHint,
    isDemonstrativeSample: true,
    details: [
      { label: 'Palavra', value: w.word },
      { label: 'Transliteração', value: w.transliteration },
      { label: 'Análise demonstrativa', value: w.grammarHint },
      { label: 'Glosa demonstrativa', value: w.demoGloss },
    ],
    notes: 'Exemplo demonstrativo exibido apenas para ilustrar o layout até a conexão com base linguística confiável.',
  }));

  return [
    ...hebrewLetters,
    ...hebrewVowels,
    ...hebrewMasoretic,
    ...hebrewRoots,
    ...greekLetters,
    ...greekDiacritics,
    ...greekGrammar,
    ...sampleWords,
  ];
}
