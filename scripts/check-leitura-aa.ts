/**
 * Prova do popup Aa "Leitura" corrigido (16 dez 2026, LOCAL).
 * Roda com `npx tsx scripts/check-leitura-aa.ts`, sem rede.
 *
 * Garante o pedido de Genildo a partir do print:
 * - 10 modelos de fonte com nome em português e prévia, sem baixar
 *   fonte nova (sistema + Cormorant/Lora/Plus Jakarta/JetBrains já
 *   carregadas), mantendo os ids antigos Clássica/Moderna/Confortável;
 * - espaço entre linhas com −/+ em passos de 0,1 de 1,4 a 2,2,
 *   migrando Normal→1,8 e Amplo→2,0 sem salto estranho;
 * - cor da fonte de verdade para todo o texto bíblico, com contraste
 *   calculado nos fundos Claro/Linho/Escuro/Preto, e leitura limpa
 *   numa cor só (texto, subtítulo e número), sem apagar destaques;
 * - escolhas salvas só no aparelho e popup compacto em grade, com
 *   teto de altura e rolagem interna só se indispensável.
 */
import { readFileSync } from 'node:fs';

// Armazenamento falso do aparelho, antes de importar o módulo.
const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  },
};

const {
  DEFAULT_READER_DISPLAY_PREFS,
  READER_ALIGNMENT_OPTIONS,
  READER_HANDWRITING_FONT_FAMILIES,
  READER_HEADING_COLORS,
  READER_HEADING_FONT_FAMILIES,
  READER_DISPLAY_PREFS_KEY,
  READER_FONT_FAMILIES,
  READER_LINE_SPACING_MAX,
  READER_LINE_SPACING_MIN,
  READER_LINE_SPACING_STEP,
  READER_TEXT_COLORS,
  READER_STRONG_ABOVE_COLORS,
  loadReaderDisplayPrefs,
  normalizeReaderHeadingFontSize,
  normalizeReaderLineSpacing,
  normalizeReaderSpacingPercent,
  readerVerseGapBasePx,
  stepReaderSpacingPercent,
  readerHeadingFontSizePx,
  persistReaderDisplayPrefs,
  readerFontFamilyStyle,
  sanitizeReaderDisplayPrefs,
  stepReaderHeadingFontSize,
  stepReaderLineSpacing,
  READER_STRONG_ABOVE_SIZE_MAX,
  READER_STRONG_ABOVE_SIZE_MIN,
  normalizeReaderStrongAboveSize,
  readerStrongAboveLineHeight,
  stepReaderStrongAboveSize,
} = await import('../src/dalet/services/readerDisplayPrefs');

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

/* Dez fontes, nomes únicos, ids antigos preservados, sem rede nova. */
check('10 modelos de fonte', READER_FONT_FAMILIES.length === 10);
check(
  'nomes em português sem repetir e pilhas distintas',
  new Set(READER_FONT_FAMILIES.map((font) => font.label)).size === 10 &&
    new Set(READER_FONT_FAMILIES.map((font) => font.fontFamily)).size === 10,
);
check(
  'escolhas antigas continuam existindo com o mesmo id',
  ['classica', 'moderna', 'confortavel'].every((id) =>
    READER_FONT_FAMILIES.some((font) => font.id === id),
  ) &&
    sanitizeReaderDisplayPrefs({ fontFamily: 'confortavel' }).fontFamily ===
      'confortavel',
);
const indexHtml = readFileSync('index.html', 'utf8');
const loadedFamilies = ['Cormorant Garamond', 'JetBrains Mono', 'Lora', 'Plus Jakarta Sans'];
check(
  'nenhuma fonte nova para baixar: só sistema e as já carregadas',
  loadedFamilies.every((family) => indexHtml.includes(family.replaceAll(' ', '+'))) &&
    READER_FONT_FAMILIES.every(
      (font) =>
        !/https?:|url\(/.test(font.fontFamily) &&
        font.fontFamily.includes('Noto Sans Hebrew'),
    ) &&
    readerFontFamilyStyle('elegante').fontFamily.includes('Cormorant Garamond') &&
    readerFontFamilyStyle('monoespacada').fontFamily.includes('JetBrains Mono'),
);

/* Espaçamento em passos, faixa e migração. */
check(
  'faixa 1,4 a 2,2 em passos de 0,1 (9 valores)',
  READER_LINE_SPACING_MIN === 1.4 &&
    READER_LINE_SPACING_MAX === 2.2 &&
    READER_LINE_SPACING_STEP === 0.1 &&
    normalizeReaderLineSpacing(1.84) === 1.8 &&
    normalizeReaderLineSpacing(99) === 2.2 &&
    normalizeReaderLineSpacing(0) === 1.4 &&
    normalizeReaderLineSpacing('x') ===
      DEFAULT_READER_DISPLAY_PREFS.lineSpacingValue,
);
check(
  'mais e menos andam um passo e param nas pontas',
  stepReaderLineSpacing(1.8, 1) === 1.9 &&
    stepReaderLineSpacing(1.8, -1) === 1.7 &&
    stepReaderLineSpacing(2.2, 1) === 2.2 &&
    stepReaderLineSpacing(1.4, -1) === 1.4,
);
check(
  'migração Normal→1,8 e Amplo→2,0, sem salto estranho',
  sanitizeReaderDisplayPrefs({ lineSpacing: 'normal' }).lineSpacingValue ===
    1.8 &&
    sanitizeReaderDisplayPrefs({ lineSpacing: 'amplo' }).lineSpacingValue ===
      2 &&
    sanitizeReaderDisplayPrefs({ lineSpacingValue: 2.13 })
      .lineSpacingValue === 2.1,
);

/* Contraste WCAG da cor da fonte nos quatro fundos. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
const lightBackgrounds = ['#F5F5F0', '#FAF3E3']; // Claro e Linho
const darkBackgrounds = ['#141816', '#000000']; // Escuro e Preto
for (const color of READER_TEXT_COLORS) {
  const worst = Math.min(
    ...lightBackgrounds.map((bg) => contrast(color.swatch, bg)),
    ...darkBackgrounds.map((bg) => contrast(color.swatchDark, bg)),
  );
  check(
    `cor da fonte ${color.label}: contraste ≥ 4,5 nos 4 fundos (pior ${worst.toFixed(2)})`,
    worst >= 4.5,
  );
}
const theme = readFileSync('src/styles/dalet-theme.css', 'utf8');
check(
  'token da cor da fonte com variante clara no Escuro/Preto',
  theme.includes('--dalet-reader-text: var(--dalet-ink)') &&
    READER_TEXT_COLORS.filter((color) => color.id !== 'padrao').every(
      (color) =>
        theme.includes(`data-dalet-reader-text-color='${color.id}'`) &&
        theme.includes(
          `html[data-dalet-theme='dark'][data-dalet-reader-text-color='${color.id}']`,
        ),
    ),
);

/* Persistência no aparelho, com as escolhas novas. */
const chosen = {
  ...DEFAULT_READER_DISPLAY_PREFS,
  cleanReading: true,
  fontFamily: 'livro' as const,
  lineSpacingValue: 2.1,
  textColor: 'vinho' as const,
  linkedColor: 'azul' as const,
};
persistReaderDisplayPrefs(chosen);
const loaded = loadReaderDisplayPrefs();
check(
  'fonte, cor, espaçamento e leitura limpa salvos no aparelho',
  store.has(READER_DISPLAY_PREFS_KEY) &&
    loaded.cleanReading &&
    loaded.fontFamily === 'livro' &&
    loaded.lineSpacingValue === 2.1 &&
    loaded.textColor === 'vinho' &&
    loaded.linkedColor === 'azul',
);
check(
  'valores desconhecidos voltam ao padrão sem quebrar',
  sanitizeReaderDisplayPrefs({
    fontFamily: 'inexistente',
    textColor: 'inexistente',
    lineSpacingValue: Number.NaN,
  }).fontFamily === 'classica',
);

/* Ligação real no Leitor: cor, leitura limpa e altura da linha. */
const verseList = readFileSync(
  'src/dalet/components/reader/ReaderVerseList.tsx',
  'utf8',
);
check(
  'texto bíblico usa a cor da fonte e a altura escolhida',
  verseList.includes('text-[var(--dalet-reader-text)]') &&
    verseList.includes('lineHeight,') &&
    !verseList.includes('lineClass'),
);
check(
  'leitura limpa: subtítulo e número na mesma cor, palavra ligada sem pintura',
  verseList.includes("cleanReading\n                ? 'text-[var(--dalet-reader-text)]'") &&
    verseList.includes('!cleanReading &&') &&
    verseList.includes('handlers.openWordStudy('),
);
check(
  'destaques do usuário não são apagados pela cor/leitura limpa',
  verseList.includes('highlightOption?.surfaceClass') &&
    verseList.includes('WORD_HIGHLIGHT_CLASS[wordTone]'),
);
const moduleSource = readFileSync(
  'src/dalet/modules/LeituraBiblicaModule.tsx',
  'utf8',
);
check(
  'módulo aplica cor da fonte, leitura limpa e espaçamento ao texto',
  moduleSource.includes('applyReaderTextColor(displayPrefs.textColor)') &&
    moduleSource.includes('cleanReading={displayPrefs.cleanReading}') &&
    moduleSource.includes('lineHeight={displayPrefs.lineSpacingValue}'),
);

/* Popup compacto: grade, sem Normal/Amplo, teto com rolagem interna. */
const settings = readFileSync(
  'src/dalet/components/reader/ReaderReadingSettings.tsx',
  'utf8',
);
check(
  'popup em grade com 10 fontes, cor da fonte e −/+ do espaçamento',
  settings.includes('@container') &&
    settings.includes('grid-cols-3') &&
    settings.includes('@min-[460px]:grid-cols-5') &&
    settings.includes('@min-[560px]:grid-cols-2') &&
    !settings.includes(' min-[560px]') &&
    !settings.includes('truncate') &&
    settings.includes('options={READER_FONT_FAMILIES}') &&
    settings.includes('options={READER_HEADING_FONT_FAMILIES}') &&
    settings.includes('label="Fonte do subtítulo"') &&
    settings.includes('label="Cor da fonte"') &&
    settings.includes('stepReaderLineSpacing') &&
    !settings.includes("label: 'Normal'") &&
    !settings.includes("label: 'Amplo'"),
);
const header = readFileSync(
  'src/dalet/components/reader/ReaderChapterHeader.tsx',
  'utf8',
);
check(
  'Aa na casca comum dos painéis, com cor própria "leitura-aa"',
  header.includes('<DaletBottomSheet') &&
    header.includes('panelColorId="leitura-aa"') &&
    header.includes('title="Leitura"') &&
    !header.includes('w-[38rem]'),
);

/* Tamanho do subtítulo: faixa, passo, padrão sem salto, persistência. */
check(
  'tamanho do subtítulo 70% a 150% em passos de 5, padrão 95% = 17px',
  normalizeReaderHeadingFontSize(93) === 95 &&
    normalizeReaderHeadingFontSize(999) === 150 &&
    normalizeReaderHeadingFontSize(0) === 70 &&
    normalizeReaderHeadingFontSize(undefined) === 95 &&
    stepReaderHeadingFontSize(95, 1) === 100 &&
    stepReaderHeadingFontSize(95, -1) === 90 &&
    stepReaderHeadingFontSize(150, 1) === 150 &&
    readerHeadingFontSizePx(18, 95) === 17 &&
    readerHeadingFontSizePx(20, 95) === 19 &&
    readerHeadingFontSizePx(15, 70) === 12,
);
check(
  'escolhas salvas do print continuam valendo (Moderna/Confortável/1,7)',
  (() => {
    const salvo = sanitizeReaderDisplayPrefs({
      fontFamily: 'moderna',
      headingFontFamily: 'confortavel',
      lineSpacingValue: 1.7,
      textColor: 'padrao',
      linkedColor: 'vinho',
    });
    return (
      salvo.fontFamily === 'moderna' &&
      salvo.headingFontFamily === 'confortavel' &&
      salvo.lineSpacingValue === 1.7 &&
      salvo.linkedColor === 'vinho' &&
      salvo.headingFontSizePercent === 95
    );
  })(),
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  headingFontSizePercent: 120,
});
check(
  'tamanho do subtítulo relido igual ao reiniciar',
  loadReaderDisplayPrefs().headingFontSizePercent === 120,
);
check(
  'grade pela largura do painel e controle do tamanho do subtítulo',
  settings.includes('label="Tamanho do subtítulo"') &&
    settings.includes('stepReaderHeadingFontSize') &&
    verseList.includes('readerHeadingFontSizePx(fontSizePx, headingFontSizePercent)') &&
    moduleSource.includes(
      'headingFontSizePercent={displayPrefs.headingFontSizePercent}',
    ),
);


/* Acréscimos de 17 dez 2026 (01:08): cor do subtítulo, alinhamento,
   manuscritas, espaço entre versículos e espaço do subtítulo. */
check(
  'padrões novos sem salto: esquerda, cor padrão, espaços em 100%',
  DEFAULT_READER_DISPLAY_PREFS.textAlignment === 'esquerda' &&
    DEFAULT_READER_DISPLAY_PREFS.headingColor === 'padrao' &&
    DEFAULT_READER_DISPLAY_PREFS.verseSpacingPercent === 100 &&
    DEFAULT_READER_DISPLAY_PREFS.headingSpacingPercent === 100 &&
    sanitizeReaderDisplayPrefs({}).textAlignment === 'esquerda' &&
    sanitizeReaderDisplayPrefs({
      fontFamily: 'moderna',
      headingFontFamily: 'confortavel',
      lineSpacingValue: 1.7,
    }).headingFontFamily === 'confortavel',
);
check(
  'alinhamento: esquerda, centralizado, justificado e direita',
  READER_ALIGNMENT_OPTIONS.map((o) => o.id).join(',') ===
    'esquerda,centralizado,justificado,direita' &&
    READER_ALIGNMENT_OPTIONS.map((o) => o.label).join(',') ===
      'Esquerda,Centralizado,Justificado,Direita' &&
    sanitizeReaderDisplayPrefs({ textAlignment: 'direita' })
      .textAlignment === 'direita' &&
    sanitizeReaderDisplayPrefs({ textAlignment: 'justificado' })
      .textAlignment === 'justificado' &&
    // Centralizado voltou (26 dez 2026): escolha salva vale de
    // novo e persiste; inválido volta à esquerda.
    sanitizeReaderDisplayPrefs({ textAlignment: 'centralizado' })
      .textAlignment === 'centralizado' &&
    sanitizeReaderDisplayPrefs({ textAlignment: 'meio' as never })
      .textAlignment === 'esquerda' &&
    settings.includes('label="Alinhamento do texto"') === false &&
    settings.includes('Alinhamento do texto') &&
    settings.includes('whitespace-nowrap') &&
    settings.includes('grid-cols-4') &&
    verseList.includes("textAlignment === 'justificado'") &&
    verseList.includes("'justify'") &&
    verseList.includes('headingTextAlign') &&
    verseList.includes("textAlignment === 'centralizado'") &&
    verseList.includes("'center'") &&
    moduleSource.includes("displayPrefs.textAlignment === 'justificado'") &&
    moduleSource.includes('max-w-none px-2 sm:px-3 lg:px-4') &&
    moduleSource.includes(
      "'mx-auto max-w-[800px] px-4 sm:px-6 lg:px-0'",
    ),
);
check(
  'texto amplo: interruptor próprio, nasce desligado e persiste',
  DEFAULT_READER_DISPLAY_PREFS.textWide === false &&
    sanitizeReaderDisplayPrefs({}).textWide === false &&
    sanitizeReaderDisplayPrefs({ textWide: true }).textWide === true &&
    sanitizeReaderDisplayPrefs({ textWide: 'sim' as never }).textWide === false &&
    settings.includes('title="Texto amplo"') &&
    settings.includes('checked={prefs.textWide}') &&
    moduleSource.includes('displayPrefs.textWide') &&
    moduleSource.includes('mx-auto max-w-none px-1.5 sm:px-3 lg:px-4') &&
    moduleSource.includes('textWide={displayPrefs.textWide}') &&
    verseList.includes('textWide ?') &&
    verseList.includes("gap-1.5 sm:gap-2") &&
    verseList.includes("pl-[30px] sm:pl-[34px]"),
);
check(
  'esquerda em coluna centrada com linhas à esquerda; direita à direita',
  // 26 dez 2026: Genildo escolheu a imagem do bloco centralizado
  // com linhas encostadas à esquerda. A coluna é a mesma do
  // centralizado (mx-auto, margens iguais); o que muda é só o
  // textAlign das linhas. Direita continua agrupada à direita.
  !moduleSource.includes("'mr-auto ml-0 max-w-[800px]") &&
    moduleSource.includes(
      "'mx-auto max-w-[800px] px-4 sm:px-6 lg:px-0'",
    ) &&
    moduleSource.includes("'ml-auto mr-0 max-w-[800px]") &&
    verseList.includes("textAlignment === 'direita' ? 'flex-row-reverse '") &&
    verseList.includes("'justify'") &&
    verseList.includes("'right'") &&
    verseList.includes("'left'") &&
    sanitizeReaderDisplayPrefs({ textAlignment: 'esquerda' })
      .textAlignment === 'esquerda',
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  textAlignment: 'esquerda',
  textWide: true,
});
check(
  'esquerda com texto amplo relida igual ao fechar e reabrir',
  loadReaderDisplayPrefs().textAlignment === 'esquerda' &&
    loadReaderDisplayPrefs().textWide === true,
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  textWide: true,
  textAlignment: 'centralizado',
});
check(
  'texto amplo e centralizado relidos iguais ao fechar e reabrir',
  loadReaderDisplayPrefs().textWide === true &&
    loadReaderDisplayPrefs().textAlignment === 'centralizado',
);
check(
  'fontes manuscritas do subtítulo: 4 a mais, sem baixar nada, escolha salva vale',
  READER_HEADING_FONT_FAMILIES.length === 14 &&
    READER_HANDWRITING_FONT_FAMILIES.length === 4 &&
    READER_HANDWRITING_FONT_FAMILIES.every(
      (font) =>
        font.fontFamily.includes('cursive') &&
        !/https?:|url\(/.test(font.fontFamily),
    ) &&
    new Set(READER_HEADING_FONT_FAMILIES.map((f) => f.label)).size ===
      14 &&
    sanitizeReaderDisplayPrefs({ headingFontFamily: 'manuscrita' })
      .headingFontFamily === 'manuscrita' &&
    readerFontFamilyStyle('caligrafia').fontFamily.includes('cursive'),
);
for (const color of READER_HEADING_COLORS) {
  const worst = Math.min(
    ...lightBackgrounds.map((bg) => contrast(color.swatch, bg)),
    ...darkBackgrounds.map((bg) => contrast(color.swatchDark, bg)),
  );
  check(
    `cor do subtítulo ${color.label}: contraste ≥ 4,5 nos 4 fundos (pior ${worst.toFixed(2)})`,
    worst >= 4.5,
  );
}
check(
  'cor do subtítulo ligada, leitura limpa manda na cor única',
  theme.includes('--dalet-reader-heading: var(--dalet-wine)') &&
    READER_HEADING_COLORS.filter((c) => c.id !== 'padrao').every(
      (color) =>
        theme.includes(`data-dalet-reader-heading-color='${color.id}'`) &&
        theme.includes(
          `html[data-dalet-theme='dark'][data-dalet-reader-heading-color='${color.id}']`,
        ),
    ) &&
    verseList.includes('text-[var(--dalet-reader-heading)]') &&
    settings.includes('label="Cor do subtítulo"') &&
    settings.includes('Na leitura limpa, o subtítulo segue a cor da fonte.') &&
    moduleSource.includes(
      'applyReaderHeadingColor(displayPrefs.headingColor)',
    ),
);
check(
  'espaços em %: 0 a 300 passo 25, base do versículo igual à de hoje',
  normalizeReaderSpacingPercent(undefined) === 100 &&
    normalizeReaderSpacingPercent(112) === 100 &&
    normalizeReaderSpacingPercent(113) === 125 &&
    normalizeReaderSpacingPercent(999) === 300 &&
    normalizeReaderSpacingPercent(-5) === 0 &&
    stepReaderSpacingPercent(100, 1) === 125 &&
    stepReaderSpacingPercent(0, -1) === 0 &&
    readerVerseGapBasePx(1.4) === 4 &&
    readerVerseGapBasePx(1.8) === 6 &&
    readerVerseGapBasePx(2.2) === 12 &&
    settings.includes('label="Espaço entre versículos"') &&
    settings.includes('label="Espaço do subtítulo"') &&
    verseList.includes('marginTop: isFirstVerse ? 0 : verseGapPx') &&
    verseList.includes('(8 * headingSpacingPercent) / 100'),
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  headingColor: 'azul',
  headingFontFamily: 'bilhete',
  textAlignment: 'justificado',
  verseSpacingPercent: 175,
  headingSpacingPercent: 50,
});
check(
  'acréscimos relidos iguais ao reiniciar',
  (() => {
    const relido = loadReaderDisplayPrefs();
    return (
      relido.headingColor === 'azul' &&
      relido.headingFontFamily === 'bilhete' &&
      relido.textAlignment === 'justificado' &&
      relido.verseSpacingPercent === 175 &&
      relido.headingSpacingPercent === 50
    );
  })(),
);

/* Duas colunas como livro digital (20 dez 2026): interruptor no Aa,
   escolha salva, colunas só na lista de versículos e uma coluna em
   área estreita, sem duplicar controle nem quebrar painéis. */
check(
  'duas colunas nascem desligadas e só ligam com escolha salva verdadeira',
  DEFAULT_READER_DISPLAY_PREFS.twoColumns === false &&
    sanitizeReaderDisplayPrefs({}).twoColumns === false &&
    sanitizeReaderDisplayPrefs({ twoColumns: true }).twoColumns === true &&
    sanitizeReaderDisplayPrefs({ twoColumns: 'sim' as never }).twoColumns === false,
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  twoColumns: true,
});
check(
  'duas colunas relidas iguais ao fechar e reabrir',
  loadReaderDisplayPrefs().twoColumns === true,
);
const indexCss = readFileSync('src/index.css', 'utf8');
check(
  'interruptor único no Aa, nos dois modos, com aviso do estreito',
  settings.includes('title="Texto em duas colunas"') &&
    settings.includes('checked={prefs.twoColumns}') &&
    settings.includes('onChangePrefs({ twoColumns: next })') &&
    settings.includes('em tela estreita fica uma coluna') &&
    (settings.match(/Texto em duas colunas/g) ?? []).length === 1,
);
check(
  'colunas só na lista de versículos; cartões e navegação fora',
  verseList.includes('twoColumns: boolean') &&
    verseList.includes("twoColumns ? 'dalet-reader-two-columns' : ''") &&
    verseList.includes('<article className="@container') &&
    moduleSource.includes('twoColumns={displayPrefs.twoColumns}') &&
    moduleSource.includes("displayPrefs.twoColumns") &&
    moduleSource.includes('max-w-[1080px]') &&
    !verseList.includes('column-count'),
);
check(
  'regra de largura do painel: 700px ou mais duas colunas, abaixo uma',
  indexCss.includes('@container (min-width: 700px)') &&
    indexCss.includes('.dalet-reader-two-columns') &&
    indexCss.includes('column-count: 2') &&
    indexCss.includes('column-gap: 2.75rem') &&
    indexCss.includes('break-inside: avoid') &&
    !indexCss.includes('@media (min-width: 700px)'),
);
check(
  'desligado volta ao atual e painéis/ferramentas seguem no módulo',
  DEFAULT_READER_DISPLAY_PREFS.twoColumns === false &&
    moduleSource.includes('max-w-[800px] px-4 sm:px-6 lg:px-0') &&
    moduleSource.includes('<ReaderToolsRail') &&
    moduleSource.includes('<ReaderCadernoCapitulo') &&
    verseList.includes('handlePreviousChapter') &&
    verseList.includes('handleNextChapter'),
);


/* Número Strong acima da palavra (20 dez 2026): interruptor e cor
   no Aa, persistência, paleta viva com contraste e cobertura
   honesta — só palavra com correspondência confirmada ganha
   número, hebraico e grego, sem inventar onde não há. */
check(
  'Strong acima nasce desligado, cor padrão vermelho vivo, só liga com escolha verdadeira',
  DEFAULT_READER_DISPLAY_PREFS.strongAboveWord === false &&
    DEFAULT_READER_DISPLAY_PREFS.strongAboveWordColor === 'vermelho' &&
    sanitizeReaderDisplayPrefs({}).strongAboveWord === false &&
    sanitizeReaderDisplayPrefs({ strongAboveWord: true }).strongAboveWord ===
      true &&
    sanitizeReaderDisplayPrefs({ strongAboveWord: 'sim' as never })
      .strongAboveWord === false &&
    sanitizeReaderDisplayPrefs({ strongAboveWordColor: 'inexistente' as never })
      .strongAboveWordColor === 'vermelho',
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  strongAboveWord: true,
  strongAboveWordColor: 'roxo',
});
check(
  'interruptor e cor do Strong relidos iguais ao fechar e reabrir',
  loadReaderDisplayPrefs().strongAboveWord === true &&
    loadReaderDisplayPrefs().strongAboveWordColor === 'roxo',
);
check(
  'paleta viva com 8 cores, nomes em português sem repetir',
  READER_STRONG_ABOVE_COLORS.length === 8 &&
    new Set(READER_STRONG_ABOVE_COLORS.map((color) => color.label)).size ===
      8 &&
    new Set(READER_STRONG_ABOVE_COLORS.map((color) => color.id)).size === 8,
);
const { PANEL_COLORS } = await import('../src/dalet/ui/panelColors');
const panelLight = PANEL_COLORS.filter((c) => c.modo === 'claro').flatMap(
  (c) => [c.fundo, c.cartao, c.apoio, c.realce],
);
const panelDark = PANEL_COLORS.filter((c) => c.modo === 'escuro').flatMap(
  (c) => [c.fundo, c.cartao, c.apoio, c.realce],
);
for (const color of READER_STRONG_ABOVE_COLORS) {
  const worstLight = Math.min(
    ...[...lightBackgrounds, '#FFFFFF', '#FFF9EC', ...panelLight].map((bg) =>
      contrast(color.swatch, bg),
    ),
  );
  const worstDark = Math.min(
    ...[...darkBackgrounds, '#1D2320', '#101010', ...panelDark].map((bg) =>
      contrast(color.swatchDark, bg),
    ),
  );
  check(
    `cor do Strong ${color.label}: contraste ≥ 4,5 em temas e painéis (claro ${worstLight.toFixed(2)}, escuro ${worstDark.toFixed(2)})`,
    worstLight >= 4.5 && worstDark >= 4.5,
  );
}
check(
  'token do Strong no CSS: 8 cores × tema claro/escuro × painel claro/escuro',
  READER_STRONG_ABOVE_COLORS.every(
    (color) =>
      theme.includes(
        `html[data-dalet-strong-above-color='${color.id}'] { --dalet-strong-above: ${color.swatch}; }`,
      ) &&
      theme.includes(
        `html[data-dalet-theme='dark'][data-dalet-strong-above-color='${color.id}']`,
      ) &&
      theme.includes(
        `html[data-dalet-strong-above-color='${color.id}'] [data-dalet-panel-modo='claro']`,
      ) &&
      theme.includes(
        `html[data-dalet-strong-above-color='${color.id}'] [data-dalet-panel-modo='escuro']`,
      ),
  ),
);
check(
  'interruptor e paleta únicos no Aa, só no Estudo, com aviso honesto',
  settings.includes('title="Número Strong acima da palavra"') &&
    settings.includes('checked={prefs.strongAboveWord}') &&
    settings.includes('onChangePrefs({ strongAboveWord: next })') &&
    settings.includes('label="Cor do número Strong"') &&
    settings.includes('options={READER_STRONG_ABOVE_COLORS}') &&
    settings.includes('strongAboveWordColor: next') &&
    settings.includes('Sem correspondência, fica sem número') &&
    (settings.match(/title="Número Strong acima da palavra"/g) ?? []).length === 1,
);
check(
  'módulo busca uma vez só, aplica a cor e repassa ao texto',
  moduleSource.includes('fetchChapterWordStrongCodes') &&
    moduleSource.includes('applyReaderStrongAboveColor(displayPrefs.strongAboveWordColor)') &&
    moduleSource.includes('strongAboveWord={strongAboveEfetivo}') &&
    moduleSource.includes('recursos.numeroStrong && displayPrefs.strongAboveWord') &&
    moduleSource.includes('strongAboveCodes={strongAboveCodes}') &&
    !moduleSource.includes('fetchChapterLinkedWordKeys'),
);
check(
  'número em ruby sobre a palavra, toque no caminho de sempre com o verbete',
  verseList.includes('dalet-strong-ruby') &&
    verseList.includes('aria-hidden="true"') &&
    verseList.includes('{strongCode}') &&
    verseList.includes('strongCode,\n                          part.contentIndex') &&
    verseList.includes('readerStrongAboveLineHeight(') &&
    indexCss.includes('.dalet-strong-ruby rt') &&
    indexCss.includes(
      'font-size: max(9px, calc(0.52em * var(--dalet-strong-above-scale, 1)))',
    ) &&
    indexCss.includes('color: var(--dalet-strong-above'),
);
const { buildChapterWordStrongCodes } = await import(
  '../src/dalet/services/wordStudyService'
);
const genesis = buildChapterWordStrongCodes(
  [{ number: 1, text: 'No princípio, Deus criou os céus e a terra.' }],
  new Map([
    [
      1,
      [
        { code: 'H7225', partOfSpeech: 'substantivo', lexicalMeaning: 'beginning' },
        { code: 'H1254', partOfSpeech: 'verbo', lexicalMeaning: 'create' },
        { code: 'H0430', partOfSpeech: 'substantivo', lexicalMeaning: 'god' },
        { code: 'H0853', partOfSpeech: 'particula', lexicalMeaning: 'object marker' },
        { code: 'H8064', partOfSpeech: 'substantivo', lexicalMeaning: 'heaven' },
        { code: 'H0776', partOfSpeech: 'substantivo', lexicalMeaning: 'earth land' },
      ],
    ],
  ]),
);
check(
  'cobertura AT (hebraico): princípio/Deus/criou/céus/terra ganham o Strong certo',
  genesis.get('1:0') === 'H7225' &&
    genesis.get('1:1') === 'H0430' &&
    genesis.get('1:2') === 'H1254' &&
    genesis.get('1:3') === 'H8064' &&
    genesis.get('1:4') === 'H0776' &&
    genesis.size === 5,
);
const joao = buildChapterWordStrongCodes(
  [
    {
      number: 1,
      text: 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.',
    },
  ],
  new Map([
    [
      1,
      [
        { code: 'G0746', partOfSpeech: 'substantivo', lexicalMeaning: 'beginning' },
        { code: 'G1510', partOfSpeech: 'verbo', lexicalMeaning: 'was is' },
        { code: 'G3056', partOfSpeech: 'substantivo', lexicalMeaning: 'word' },
        { code: 'G2316', partOfSpeech: 'substantivo', lexicalMeaning: 'god' },
      ],
    ],
  ]),
);
check(
  'cobertura NT (grego): Verbo e Deus ganham G3056/G2316',
  [...joao.values()].includes('G3056') &&
    [...joao.values()].includes('G2316') &&
    [...joao.values()].every((code) => code.startsWith('G')),
);
const semCorrespondencia = buildChapterWordStrongCodes(
  [
    { number: 1, text: 'A mesa de madeira ficou na sala.' },
    { number: 2, text: 'Deus é amor.' },
  ],
  new Map([
    [
      1,
      [
        { code: 'H7979', partOfSpeech: 'substantivo', lexicalMeaning: 'table' },
      ],
    ],
  ]),
);
check(
  'sem correspondência confirmada ou sem tokens: palavra fica sem número, nada inventado',
  semCorrespondencia.size === 0,
);



/* Melhorias do número Strong (20 dez 2026 às 21:22): tamanho com
   − e + salvo, número clicável com prévia ao passar o mouse (ao
   lado e um pouco acima) e seleção separada palavra × número.
   Clique continua abrindo o popup completo que já existe; no
   celular o toque abre o completo e toque longo não vira prévia,
   para não conflitar com marcação/anotação. */
check(
  'tamanho do Strong nasce em 100% (o de sempre) e normaliza faixa/passo',
  DEFAULT_READER_DISPLAY_PREFS.strongAboveWordSizePercent === 100 &&
    sanitizeReaderDisplayPrefs({}).strongAboveWordSizePercent === 100 &&
    normalizeReaderStrongAboveSize(137) === 140 &&
    normalizeReaderStrongAboveSize(10) === READER_STRONG_ABOVE_SIZE_MIN &&
    normalizeReaderStrongAboveSize(999) === READER_STRONG_ABOVE_SIZE_MAX &&
    normalizeReaderStrongAboveSize('grande' as never) === 100 &&
    stepReaderStrongAboveSize(100, 1) === 110 &&
    stepReaderStrongAboveSize(100, -1) === 90 &&
    stepReaderStrongAboveSize(READER_STRONG_ABOVE_SIZE_MAX, 1) ===
      READER_STRONG_ABOVE_SIZE_MAX &&
    stepReaderStrongAboveSize(READER_STRONG_ABOVE_SIZE_MIN, -1) ===
      READER_STRONG_ABOVE_SIZE_MIN,
);
persistReaderDisplayPrefs({
  ...DEFAULT_READER_DISPLAY_PREFS,
  strongAboveWord: true,
  strongAboveWordColor: 'azul',
  strongAboveWordSizePercent: 150,
});
check(
  'tamanho do Strong relido igual ao fechar e reabrir, junto de interruptor e cor',
  loadReaderDisplayPrefs().strongAboveWordSizePercent === 150 &&
    loadReaderDisplayPrefs().strongAboveWord === true &&
    loadReaderDisplayPrefs().strongAboveWordColor === 'azul',
);
check(
  'respiro da linha acompanha o tamanho sem apertar o de sempre',
  readerStrongAboveLineHeight(1.4, 100) === 1.9 &&
    readerStrongAboveLineHeight(1.4, 70) === 1.9 &&
    readerStrongAboveLineHeight(1.4, 160) === 2.2 &&
    readerStrongAboveLineHeight(2.2, 100) === 2.2 &&
    readerStrongAboveLineHeight(2.2, 160) === 2.2,
);
check(
  'Aa tem − e + do tamanho do Strong uma vez só, com limites e aviso de salvo',
  settings.includes('label="Tamanho do número Strong"') &&
    (settings.match(/label="Tamanho do número Strong"/g) ?? []).length === 1 &&
    settings.includes('minusLabel="Diminuir o tamanho do número Strong"') &&
    settings.includes('plusLabel="Aumentar o tamanho do número Strong"') &&
    settings.includes('stepReaderStrongAboveSize(') &&
    settings.includes('strongAboveWordSizePercent: stepReaderStrongAboveSize(') &&
    settings.includes('100% é o tamanho de sempre') &&
    settings.includes('volta') &&
    moduleSource.includes(
      'strongAboveWordSizePercent={displayPrefs.strongAboveWordSizePercent}',
    ) &&
    verseList.includes("'--dalet-strong-above-scale'"),
);
check(
  'seleção separada: palavra pinta só a palavra, número pinta só o número',
  verseList.includes("kind: 'palavra' | 'numero'") &&
    verseList.includes("setHoverStrong({ idx, kind: 'palavra' })") &&
    verseList.includes("setHoverStrong({ idx, kind: 'numero' })") &&
    verseList.includes('palavraSelecionada') &&
    verseList.includes('numeroSelecionado') &&
    verseList.includes("'dalet-strong-rt-selecionado'") &&
    indexCss.includes('.dalet-strong-ruby rt.dalet-strong-rt-selecionado') &&
    verseList.includes('handlers.hideStrongPreview()'),
);
check(
  'prévia só com mouse de verdade; celular toca e abre o completo, sem toque longo',
  verseList.includes("window.matchMedia('(hover: hover) and (pointer: fine)')") &&
    !verseList.includes('onTouchStart') &&
    !verseList.includes('onContextMenu') &&
    verseList.includes('handlers.showStrongPreview(strongCode, {') &&
    verseList.includes('fetchStrongEntryResult(code)') &&
    verseList.includes('role="tooltip"') &&
    verseList.includes('Clique no número para abrir o verbete completo.') &&
    verseList.includes('Clique no número para ver o significado completo.'),
);
check(
  'número Strong sem título nativo sobre a prévia, nome acessível no aria-label',
  // A frase do sistema ("passe o mouse no número para a prévia…")
  // não existe mais em nenhum lugar do Leitor.
  !verseList.includes('passe o mouse no número para a prévia') &&
    // Com número, title é undefined; sem número, título de sempre.
    verseList.includes('strongCode\n                          ? undefined') &&
    verseList.includes('`Significado de “${part.clean}”`') &&
    verseList.includes(
      '`Estudar “${part.clean}” — ocorrências em toda a Bíblia`',
    ) &&
    // Acessibilidade mantida nos dois modos, com o código Strong.
    verseList.includes(
      '`Ver o significado de ${part.clean}, Strong ${strongCode}`',
    ) &&
    verseList.includes(
      '`Estudar a palavra ${part.clean}, Strong ${strongCode}`',
    ) &&
    // Caso parecido conferido: prévia de referência clicável
    // também não tem título nativo e mantém aria-label.
    (() => {
      const referencias = readFileSync(
        'src/dalet/components/TextoComReferencias.tsx',
        'utf8',
      );
      return (
        !referencias.includes('title=') &&
        referencias.includes(
          'aria-label={`Abrir ${reference.canonical} no Leitor`}',
        )
      );
    })(),
);
check(
  'clique no número reaproveita o popup completo existente, sem popup novo',
  verseList.includes('handlers.openWordStudy(') &&
    !verseList.includes('WordStudySheet') &&
    !verseList.includes('SignificadoSimplesSheet') &&
    !verseList.includes('DaletBottomSheet'),
);
check(
  'modo de anotações fora da prévia/seleção separada: toque continua marcando',
  verseList.includes('!!strongCode && !!part.clean && !annotationMode') &&
    verseList.includes('handlers.applyWordAnnotation(verse.number, idx)'),
);
const { buildStrongPreview, strongPreviewPosition } = await import(
  '../src/dalet/services/strongPreview'
);
const previaOk = buildStrongPreview('H0430', {
  status: 'ok',
  entry: {
    code: 'H0430',
    numericId: 430,
    area: 'hebraico',
    originalWord: 'אֱלֹהִים',
    scriptText: 'אֱלֹהִים',
    transliteration: 'elohim',
    pronunciation: '',
    rootInfo: '',
    partOfSpeech: 'substantivo',
    definition: 'Deus; deuses no sentido comum.',
    definitionPtStatus: 'ia',
    occurrences: [],
    occurrencesCount: 2602,
    derivedWords: [],
    isDemonstrativeSample: false,
    sourceNotice: '',
  },
});
const previaLonga = buildStrongPreview('H0430', {
  status: 'ok',
  entry: {
    ...({
      code: 'H0430',
      numericId: 430,
      area: 'hebraico',
      originalWord: 'אֱלֹהִים',
      scriptText: 'אֱלֹהִים',
      transliteration: 'elohim',
      pronunciation: '',
      rootInfo: '',
      partOfSpeech: 'substantivo',
      occurrences: [],
      derivedWords: [],
      isDemonstrativeSample: false,
      sourceNotice: '',
    } as const),
    definition: 'palavra '.repeat(60).trim(),
    definitionPtStatus: null,
  },
});
check(
  'prévia com dado real do verbete, selo honesto e corte com reticências',
  previaOk.original === 'אֱלֹהִים' &&
    previaOk.transliteration === 'elohim' &&
    previaOk.text === 'Deus; deuses no sentido comum.' &&
    previaOk.note.includes('traduzido por IA') &&
    previaOk.occurrencesCount === 2602 &&
    previaLonga.text.endsWith('…') &&
    previaLonga.text.length <= 171 &&
    previaLonga.note.includes('inglês original') &&
    previaLonga.occurrencesCount === null,
);
check(
  'prévia sem verbete e com falha são estados honestos diferentes',
  buildStrongPreview('G2717', { status: 'absent', code: 'G2717' }).text ===
    'Sem verbete nesta base para este número.' &&
    buildStrongPreview('H0430', {
      status: 'error',
      error: undefined as never,
    }).text.startsWith('Prévia indisponível agora.'),
);
check(
  'prévia nasce ao lado e um pouco acima, virando na borda e dentro da tela',
  (() => {
    const direita = strongPreviewPosition(
      { left: 100, right: 140, top: 200 },
      { width: 1200, height: 800 },
    );
    const esquerda = strongPreviewPosition(
      { left: 1100, right: 1140, top: 200 },
      { width: 1200, height: 800 },
    );
    const topo = strongPreviewPosition(
      { left: 100, right: 140, top: 10 },
      { width: 1200, height: 800 },
    );
    const baixo = strongPreviewPosition(
      { left: 100, right: 140, top: 790 },
      { width: 1200, height: 800 },
    );
    return (
      direita.side === 'direita' &&
      direita.left === 150 &&
      direita.top === 170 &&
      esquerda.side === 'esquerda' &&
      esquerda.left + 272 <= 1200 - 8 &&
      topo.top === 8 &&
      baixo.top + 230 <= 800 - 8
    );
  })(),
);

/* Simples × Estudo no Aa (regra de Genildo, 26 dez 2026, print da
   tela Leitura): controle de Estudo não aparece no Simples — cor do
   original, marcadores e a seção inteira do número Strong — e a
   preferência salva não é apagada; leitura e aparência ficam nos
   dois modos. */
check(
  'Aa: cor do original, marcadores e número Strong só no Estudo',
  (settings.match(/\{!modoSimples && \(/g) ?? []).length === 3 &&
    settings.indexOf('{!modoSimples && (') <
      settings.indexOf('label="Cor do original"') &&
    settings.lastIndexOf('{!modoSimples && (') <
      settings.indexOf('title="Número Strong acima da palavra"') &&
    settings.includes('label="Cor do número Strong"'),
);
check(
  'Aa: leitura e aparência continuam no Simples',
  [
    'label="Tamanho da letra"',
    'Alinhamento do texto',
    'title="Texto amplo"',
    'label="Modelo de fonte"',
    'label="Cor da fonte"',
    'title="Texto em duas colunas"',
    'title="Leitura limpa"',
  ].every((trecho) => settings.includes(trecho)),
);
check(
  'esconder no Simples não apaga a preferência do Strong',
  sanitizeReaderDisplayPrefs({ strongAboveWord: true }).strongAboveWord ===
    true &&
    moduleSource.includes('strongAboveEfetivo') &&
    !moduleSource.includes('strongAboveWord: false'),
);

console.log(`\n${passed} verificações do popup de leitura passaram.`);
