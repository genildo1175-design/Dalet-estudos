/**
 * Prova da regra de persistência (Genildo, 17 dez 2026): opção
 * mudada pelo usuário volta igual ao reiniciar, só mudando quando
 * ele mudar. Roda com `npx tsx scripts/check-persistencia.ts`.
 *
 * - popup Aa na casca comum, cor própria "leitura-aa", nome da cor
 *   visível sob a amostra;
 * - 14 fontes de subtítulo (10 + 4 manuscritas), migração sem salto (nasce igual à
 *   fonte do texto) e escolha salva relida igual;
 * - janela de cada painel: modo, posição, tela cheia e folha
 *   expandida gravados e relidos, mesclando sem apagar o resto;
 * - interruptor Modo Estudo do Leitor e arranjo atual do Workspace
 *   gravados e relidos;
 * - ajudante genérico de opção salva e saneadores.
 */
import { readFileSync } from 'node:fs';

// Armazenamento falso do aparelho, antes de importar os módulos.
const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  },
};

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const prefs = await import('../src/dalet/services/readerDisplayPrefs');
const windowState = await import('../src/dalet/ui/windowState');
const persisted = await import('../src/dalet/core/usePersistedState');
const ambientes = await import('../src/dalet/workspace/workspaceAmbientes');
const registro = await import('../src/dalet/workspace/workspaceRegistro');
const livros = await import('../src/dalet/data/biblicalBooks');

/* Fontes de subtítulo (10 + 4 manuscritas) e migração sem salto. */
check(
  '14 fontes de subtítulo com nome em português',
  prefs.READER_HEADING_FONT_FAMILIES.length === 14 &&
    new Set(prefs.READER_HEADING_FONT_FAMILIES.map((f) => f.label)).size ===
      14,
);
check(
  'sem escolha salva, subtítulo nasce na fonte do texto (sem salto)',
  prefs.sanitizeReaderDisplayPrefs({ fontFamily: 'moderna' })
    .headingFontFamily === 'moderna' &&
    prefs.sanitizeReaderDisplayPrefs({}).headingFontFamily === 'classica' &&
    prefs.sanitizeReaderDisplayPrefs({ headingFontFamily: 'x' })
      .headingFontFamily === 'classica',
);
prefs.persistReaderDisplayPrefs({
  ...prefs.DEFAULT_READER_DISPLAY_PREFS,
  fontFamily: 'livro',
  headingFontFamily: 'elegante',
  cleanReading: true,
});
const relido = prefs.loadReaderDisplayPrefs();
check(
  'fonte do subtítulo e do texto relidas iguais ao reiniciar',
  relido.headingFontFamily === 'elegante' &&
    relido.fontFamily === 'livro' &&
    relido.cleanReading,
);

/* Janela de cada painel: gravar, reler, mesclar sem apagar. */
windowState.saveWindowState('leitura-aa', {
  mode: 'drawer',
  x: 120,
  y: 80,
});
windowState.saveWindowState('leitura-aa', { fullscreen: true });
windowState.saveWindowState('outro-painel', { expanded: true });
const janela = windowState.loadWindowState('leitura-aa');
check(
  'modo, posição e tela cheia do painel relidos iguais, sem apagar o resto',
  janela.mode === 'drawer' &&
    janela.x === 120 &&
    janela.y === 80 &&
    janela.fullscreen === true &&
    windowState.loadWindowState('outro-painel').expanded === true &&
    Object.keys(windowState.loadWindowState('nunca-aberto')).length === 0,
);
store.set(
  windowState.WINDOW_STATE_STORAGE_KEY,
  JSON.stringify({ x: { mode: 'voando', x: -5, y: 'alto' } }),
);
const saneado = windowState.loadWindowState('x');
check(
  'estado de janela inválido é saneado sem quebrar',
  saneado.mode === undefined && saneado.x === 0 && saneado.y === undefined,
);

/* Interruptor Modo Estudo do Leitor. */
check('Modo Estudo sem escolha salva entra desligado', !prefs.loadReaderStudyMode());
prefs.persistReaderStudyMode(true);
check('Modo Estudo ligado relido ligado', prefs.loadReaderStudyMode());
prefs.persistReaderStudyMode(false);
check('Modo Estudo desligado relido desligado', !prefs.loadReaderStudyMode());

/* Arranjo atual do Workspace. */
const sanitizeOptions = {
  moduleIds: registro.WORKSPACE_ALL_MODULES.map((entry) => entry.id),
  bookIds: livros.BIBLICAL_BOOKS.map((book) => book.id),
};
check(
  'sem arranjo salvo, nada é inventado',
  ambientes.loadArranjoAtual(sanitizeOptions) === null,
);
const tipos = await import('../src/dalet/workspace/workspaceTipos');
const arranjo = {
  ...structuredClone(tipos.WORKSPACE_CONFIG_PADRAO),
  layout: 'quatro' as const,
  paintLinkedWords: false,
};
ambientes.saveArranjoAtual(arranjo);
const arranjoRelido = ambientes.loadArranjoAtual(sanitizeOptions);
check(
  'arranjo atual do Workspace relido igual (modelo e pintura)',
  arranjoRelido?.layout === 'quatro' &&
    arranjoRelido.paintLinkedWords === false &&
    arranjoRelido.panelModuleIds.length ===
      arranjo.panelModuleIds.length,
);

/* Ajudante genérico de opção salva. */
persisted.persistValue('dalet-teste-v1', 'vinho');
check(
  'opção salva relida igual; valor fora da lista volta ao padrão',
  persisted.loadPersistedValue(
    'dalet-teste-v1',
    'padrao',
    persisted.oneOf(['padrao', 'vinho'] as const),
  ) === 'vinho' &&
    persisted.loadPersistedValue(
      'dalet-teste-v1',
      'padrao',
      persisted.oneOf(['padrao', 'azul'] as const),
    ) === 'padrao' &&
    persisted.loadPersistedValue('dalet-sem-escolha-v1', 7) === 7,
);

/* Ligação no código: Aa na casca, cor própria, nome visível. */
const header = readFileSync(
  'src/dalet/components/reader/ReaderChapterHeader.tsx',
  'utf8',
);
check(
  'Aa na casca comum com identidade de cor leitura-aa',
  header.includes('panelColorId="leitura-aa"') &&
    header.includes('<DaletBottomSheet') &&
    !header.includes('w-[38rem]'),
);
const shell = readFileSync('src/dalet/ui/DaletBottomSheet.tsx', 'utf8');
check(
  'casca restaura e grava modo/posição/tela cheia/folha por painel',
  shell.includes('loadWindowState(colorPanelId)') &&
    (shell.match(/saveWindowState\(colorPanelId/g) ?? []).length >= 7,
);
const picker = readFileSync('src/dalet/ui/PanelColorPicker.tsx', 'utf8');
check(
  'nome da cor visível sob a amostra antes de escolher',
  picker.includes('{color.nome}') && picker.includes('grid-cols-3'),
);
const verseList = readFileSync(
  'src/dalet/components/reader/ReaderVerseList.tsx',
  'utf8',
);
check(
  'subtítulo usa a fonte própria, leitura limpa mantém a cor única',
  verseList.includes('readerFontFamilyStyle(headingFontFamily)') &&
    verseList.includes("cleanReading\n                ? 'text-[var(--dalet-reader-text)]'"),
);
const settings = readFileSync(
  'src/dalet/components/reader/ReaderReadingSettings.tsx',
  'utf8',
);
check(
  'menu Aa com grade da fonte do subtítulo',
  settings.includes('label="Fonte do subtítulo"') &&
    settings.includes('headingFontFamily: next'),
);

/* Aba dos Povos (piloto Persas): chave única, inválido volta a resumo. */
const povosRegistro = await import('../src/dalet/data/povosTextoCompleto');
check(
  'aba dos povos sem escolha salva entra em resumo',
  persisted.loadPersistedValue(
    povosRegistro.CHAVE_ABA_POVOS,
    'resumo',
    persisted.oneOf(['resumo', 'completo'] as const),
  ) === 'resumo',
);
persisted.persistValue(povosRegistro.CHAVE_ABA_POVOS, 'completo');
check(
  'aba Texto completo dos povos relida igual ao reiniciar',
  persisted.loadPersistedValue(
    povosRegistro.CHAVE_ABA_POVOS,
    'resumo',
    persisted.oneOf(['resumo', 'completo'] as const),
  ) === 'completo',
);
store.set(povosRegistro.CHAVE_ABA_POVOS, JSON.stringify('voando'));
check(
  'aba dos povos inválida volta a resumo',
  persisted.loadPersistedValue(
    povosRegistro.CHAVE_ABA_POVOS,
    'resumo',
    persisted.oneOf(['resumo', 'completo'] as const),
  ) === 'resumo',
);
const abasPovos = readFileSync(
  'src/dalet/components/PovoLeituraAbas.tsx',
  'utf8',
);
check(
  'componente das abas dos povos usa a chave única salva',
  abasPovos.includes('CHAVE_ABA_POVOS') &&
    povosRegistro.CHAVE_ABA_POVOS === 'dalet-povos-aba-v1',
);

console.log(`\n${passed} verificações de persistência passaram.`);
