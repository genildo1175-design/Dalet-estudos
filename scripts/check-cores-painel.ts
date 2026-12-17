/**
 * Prova da cor de fundo por painel (16 dez 2026, LOCAL).
 * Roda com `npx tsx scripts/check-cores-painel.ts`, sem rede.
 *
 * Garante o desenho pedido por Genildo:
 * - pelo menos 10 cores da paleta da aplicação, com nome em
 *   português, claras e escuras;
 * - contraste calculado de cada cor: tinta, tinta suave, títulos,
 *   rótulos dourados, vinho, palavra ligada e número do versículo
 *   legíveis sobre fundo, cartão interno e apoio; texto do botão
 *   principal legível sobre o acento — cor clara em tema escuro e
 *   cor escura em tema claro continuam legíveis porque o painel
 *   troca o conjunto de variáveis, não só o fundo;
 * - cada painel guarda a própria cor, independente dos outros,
 *   salva só no aparelho, com volta ao padrão do tema;
 * - identidade estável: capítulo/versículo não trocam a cor, cada
 *   ferramenta de estudo tem a sua e o Workspace compartilha a cor
 *   da ferramenta com o painel fora dele;
 * - o seletor mora no cabeçalho da casca comum (folha do celular,
 *   gaveta, popup e tela cheia) e no cabeçalho dos painéis do
 *   Workspace, carregado preguiçosamente na casca.
 */
import { readFileSync } from 'node:fs';

// Armazenamento falso do aparelho, antes de importar o módulo.
const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  },
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
};

const {
  PANEL_COLORS,
  getPanelColorId,
  panelColorById,
  panelColorIdFromLabel,
  panelColorVars,
  setPanelColorId,
} = await import('../src/dalet/ui/panelColors');

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

/* Contraste WCAG calculado, cor a cor. */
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

check('pelo menos 10 cores', PANEL_COLORS.length >= 10);
check(
  'cores claras e escuras, nomes em português sem repetir',
  PANEL_COLORS.some((color) => color.modo === 'claro') &&
    PANEL_COLORS.some((color) => color.modo === 'escuro') &&
    new Set(PANEL_COLORS.map((color) => color.nome)).size === PANEL_COLORS.length &&
    new Set(PANEL_COLORS.map((color) => color.id)).size === PANEL_COLORS.length,
);

for (const color of PANEL_COLORS) {
  const vars = panelColorVars(color);
  const surfaces = [color.fundo, color.cartao, color.apoio];
  const pairs: [string, string, number][] = [
    ...surfaces.map((surface): [string, string, number] => [vars['--dalet-ink'], surface, 7]),
    ...surfaces.map((surface): [string, string, number] => [vars['--dalet-ink-muted'], surface, 4.5]),
    ...surfaces.map((surface): [string, string, number] => [vars['--dalet-ink-subtle'], surface, 4.5]),
    [vars['--dalet-olive-950'], color.fundo, 7],
    [vars['--dalet-gold-700'], color.fundo, 4.5],
    [vars['--dalet-gold-700'], color.seloFundo, 4.5],
    [vars['--dalet-wine'], color.fundo, 4.5],
    [vars['--dalet-linked-word'], color.fundo, 4.5],
    [vars['--dalet-verse-number'], color.fundo, 4.5],
    [vars['--dalet-ink'], color.realce, 4.5],
    [vars['--dalet-on-olive'], vars['--dalet-olive-900'], 4.5],
    // Aba ativa: texto --dalet-ivory sobre fundo --dalet-olive-900.
    [color.apoio, vars['--dalet-olive-900'], 4.5],
  ];
  const worst = Math.min(
    ...pairs.map(([text, surface, minimum]) => contrast(text, surface) - minimum),
  );
  check(
    `${color.nome}: contraste de leitura garantido (folga ${worst.toFixed(2)})`,
    worst >= 0,
  );
}

/* Persistência por painel, independente, com volta ao padrão. */
check('sem escolha, painel segue o tema', getPanelColorId('estudo-comentarios') === null);
setPanelColorId('estudo-comentarios', 'pergaminho');
setPanelColorId('estudo-chave-exegetica', 'oliva-profundo');
check(
  'cada painel guarda a própria cor',
  getPanelColorId('estudo-comentarios') === 'pergaminho' &&
    getPanelColorId('estudo-chave-exegetica') === 'oliva-profundo' &&
    getPanelColorId('descobrir') === null,
);
setPanelColorId('estudo-comentarios', null);
check(
  'voltar ao padrão do tema apaga só aquele painel',
  getPanelColorId('estudo-comentarios') === null &&
    getPanelColorId('estudo-chave-exegetica') === 'oliva-profundo',
);
setPanelColorId('descobrir', 'cor-que-nao-existe');
check('cor desconhecida não entra', getPanelColorId('descobrir') === null);
check(
  'salvo só no aparelho, numa chave só',
  store.size === 1 && store.has('dalet-panel-colors-v1'),
);
check('cor por id resolve e desconhecida não', panelColorById('noite')?.nome === 'Noite' && panelColorById('x') === null);

/* Identidade estável entre capítulos e passagens. */
check(
  'capítulo e versículo não trocam a identidade',
  panelColorIdFromLabel('Capítulos de Gênesis 1') ===
    panelColorIdFromLabel('Capítulos de Gênesis 50') &&
    panelColorIdFromLabel('Ficha lexical Strong') === 'ficha-lexical-strong',
);

/* Alcance no código: casca comum, ferramentas e Workspace. */
const shell = readFileSync('src/dalet/ui/DaletBottomSheet.tsx', 'utf8');
check(
  'seletor preguiçoso no cabeçalho da casca comum (celular e web)',
  shell.includes("lazy(() =>\n  import('./PanelColorPicker')") &&
    (shell.match(/\{colorPicker\}/g) ?? []).length === 2 &&
    shell.includes('style={colorStyle}') &&
    shell.includes('...colorStyle'),
);
const study = readFileSync('src/dalet/components/reader/ReaderStudyPanel.tsx', 'utf8');
check(
  'cada ferramenta de estudo tem identidade própria',
  study.includes('panelColorId={`estudo-${request.id}`}'),
);
const host = readFileSync('src/dalet/workspace/WorkspaceHost.tsx', 'utf8');
check(
  'Workspace: seletor no cabeçalho e cor compartilhada com a ferramenta',
  host.includes('<PanelColorPicker panelId={workspacePanelColorId(moduleId)} />') &&
    host.includes('`estudo-${moduleId.slice(') &&
    host.includes('PanelColorScope'),
);
const picker = readFileSync('src/dalet/ui/PanelColorPicker.tsx', 'utf8');
check(
  'seletor com toque grande, nome visível sob a amostra e padrão do tema',
  picker.includes('min-h-11') &&
    picker.includes('{color.nome}') &&
    picker.includes('Padrão do tema') &&
    picker.includes('aria-label="Cor do painel"'),
);


/* Balão preso à tela (print do celular, 17 dez 2026). */
const { posicaoBalaoAncora } = await import(
  '../src/dalet/ui/anchoredPopover'
);
// Celular 360px, botão da paleta no meio do cabeçalho (direita em
// 220px): ancorado só à direita, o balão de 324px começaria em
// -104px, fora da tela. Preso à tela, começa na margem e cabe.
const celular = posicaoBalaoAncora({
  ancoraDireita: 220,
  ancoraBaixo: 120,
  larguraDesejada: 324,
  larguraTela: 360,
  alturaTela: 640,
});
check(
  'celular: balão inteiro na tela, sem sair pela esquerda',
  celular.left >= 8 &&
    celular.left + celular.width <= 360 - 8 &&
    celular.width === 324,
);
// Tela mais estreita que o balão: largura encolhe para caber.
const estreita = posicaoBalaoAncora({
  ancoraDireita: 200,
  ancoraBaixo: 120,
  larguraDesejada: 324,
  larguraTela: 320,
  alturaTela: 568,
});
check(
  'tela estreita: largura presa às margens',
  estreita.width === 304 && estreita.left === 8,
);
// Gaveta estreita no computador: botão perto da direita da gaveta,
// balão alinhado à direita dele e dentro da tela.
const gaveta = posicaoBalaoAncora({
  ancoraDireita: 1520,
  ancoraBaixo: 90,
  larguraDesejada: 324,
  larguraTela: 1600,
  alturaTela: 739,
});
check(
  'gaveta no computador: alinhado à direita do botão',
  gaveta.left === 1520 - 324 && gaveta.top === 94,
);
// Janela larga: idem, sem empurrar para dentro sem necessidade.
const larga = posicaoBalaoAncora({
  ancoraDireita: 1200,
  ancoraBaixo: 90,
  larguraDesejada: 324,
  larguraTela: 1920,
  alturaTela: 959,
});
check('janela larga: posição natural à direita da âncora', larga.left === 876);
// Âncora baixa: altura máxima com rolagem interna, sem sair por baixo.
const baixa = posicaoBalaoAncora({
  ancoraDireita: 220,
  ancoraBaixo: 600,
  larguraDesejada: 324,
  larguraTela: 360,
  alturaTela: 640,
});
check(
  'âncora baixa: balão rola por dentro sem sair da tela',
  baixa.top + baixa.maxHeight <= 640 - 8 && baixa.maxHeight > 0,
);
const seletor = readFileSync('src/dalet/ui/PanelColorPicker.tsx', 'utf8');
check(
  'seletor em portal preso à tela, grade de 3 com nome inteiro',
  seletor.includes('createPortal') &&
    seletor.includes('useBalaoAncora') &&
    seletor.includes('grid-cols-3') &&
    seletor.includes('max-w-[calc(100vw-16px)]') &&
    !seletor.includes('absolute right-0'),
);
for (const arquivo of [
  'src/dalet/workspace/WorkspaceSyncControl.tsx',
  'src/dalet/workspace/WorkspaceLayoutMenu.tsx',
]) {
  const fonte = readFileSync(arquivo, 'utf8');
  check(
    `${arquivo.split('/').pop()}: mesma causa corrigida, sem âncora solta`,
    fonte.includes('useBalaoAncora') && !fonte.includes('absolute right-0'),
  );
}

console.log(`\n${passed} verificações de cores de painel passaram.`);
