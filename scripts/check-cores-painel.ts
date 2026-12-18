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
 *
 * Correção de 17 dez 2026 (print de Genildo: versículo preto
 * sobre painel verde escuro): o texto bíblico, o subtítulo e a
 * palavra ligada resolvem dentro do painel pelo modo da cor
 * (data-dalet-panel-modo no CSS), a cor do Aa vale no tom do
 * modo, o `dark:` segue o painel e a barra superior é oliva em
 * todas as páginas — tudo com contraste calculado aqui, cor a
 * cor, lendo os valores do próprio CSS.
 *
 * Print de 17 dez 2026 às 16:12 (o inverso: tema escuro,
 * Painel 1 Bíblia em fundo claro creme no Workspace,
 * versículos quase brancos, subtítulo rosa claro, só palavras
 * ligadas e botões legíveis): texto e subtítulo passam a tom
 * explícito por modo no CSS, como a palavra ligada, e esta
 * prova simula a cascata inteira — tema (claro/linho/escuro/
 * preto) × painel (padrão + 15 cores) × cor do Aa (padrão +
 * 6) — resolvendo as variáveis regra a regra, com contraste
 * calculado de texto, subtítulo, palavra ligada, número do
 * versículo e botões, incluindo a combinação do print e o
 * inverso (tema claro + painel escuro).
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

/* Valores do CSS (fonte única): modo do painel e barra oliva. */
const temaCss = readFileSync('src/styles/dalet-theme.css', 'utf8');
function regraCss(seletor: string): string {
  const inicio = temaCss.indexOf(seletor);
  if (inicio === -1) throw new Error(`regra CSS não achada: ${seletor}`);
  return temaCss.slice(inicio, temaCss.indexOf('}', inicio));
}
function tokenCss(bloco: string, token: string): string {
  const casamento = bloco.match(
    new RegExp(`${token}:\\s*(#[0-9A-Fa-f]{6})`),
  );
  if (!casamento) throw new Error(`token não achado: ${token}`);
  return casamento[1];
}
const LIGADA_PADRAO: Record<'claro' | 'escuro', string> = {
  claro: tokenCss(
    regraCss("[data-dalet-panel-modo='claro']"),
    '--dalet-linked-word',
  ),
  escuro: tokenCss(
    regraCss("[data-dalet-panel-modo='escuro']"),
    '--dalet-linked-word',
  ),
};
/* Cores do Aa (texto, subtítulo e palavra ligada): tom por modo. */
const CORES_AA = ['petroleo', 'azul', 'roxo', 'verde', 'vinho', 'marrom'];
function corAa(
  atributo: string,
  cor: string,
  modo: 'claro' | 'escuro',
  token: string,
): string {
  return tokenCss(
    regraCss(`html[${atributo}='${cor}'] [data-dalet-panel-modo='${modo}']`),
    token,
  );
}

check('pelo menos 10 cores', PANEL_COLORS.length >= 10);
check('são as 15 cores do painel', PANEL_COLORS.length === 15);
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
    [LIGADA_PADRAO[color.modo], color.fundo, 4.5],
    [vars['--dalet-verse-number'], color.fundo, 4.5],
    [vars['--dalet-ink'], color.realce, 4.5],
    [vars['--dalet-on-olive'], vars['--dalet-olive-900'], 4.5],
    // Aba ativa: texto --dalet-ivory sobre fundo --dalet-olive-900.
    [color.apoio, vars['--dalet-olive-900'], 4.5],
    // Texto bíblico padrão = tinta do painel; subtítulo padrão =
    // vinho do painel (resolvidos no CSS pelo modo, não pelo tema).
    ...surfaces.map((surface): [string, string, number] => [vars['--dalet-ink'], surface, 7]),
    [vars['--dalet-wine'], color.fundo, 4.5],
    [vars['--dalet-wine'], color.cartao, 4.5],
    // Botões Resumo do livro/Chave Exegética/Comentários: texto
    // olive-950 e ícone gold-700 sobre a superfície do painel.
    [vars['--dalet-olive-950'], color.fundo, 4.5],
    [vars['--dalet-gold-700'], color.fundo, 4.5],
    // Número do versículo também sobre cartão e apoio.
    [vars['--dalet-verse-number'], color.cartao, 4.5],
    [LIGADA_PADRAO[color.modo], color.cartao, 4.5],
    // Cor escolhida no Aa (texto, subtítulo, palavra ligada):
    // mesma cor, tom do modo do painel, legível nas 15.
    ...CORES_AA.flatMap((cor): [string, string, number][] => [
      [corAa('data-dalet-reader-text-color', cor, color.modo, '--dalet-reader-text'), color.fundo, 4.5],
      [corAa('data-dalet-reader-heading-color', cor, color.modo, '--dalet-reader-heading'), color.fundo, 4.5],
      [corAa('data-dalet-linked-color', cor, color.modo, '--dalet-linked-word'), color.fundo, 4.5],
    ]),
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


/* Correção de 17 dez 2026: resolução dentro do painel. */
check(
  'CSS resolve texto e subtítulo do Leitor dentro do painel, tom explícito por modo',
  temaCss.includes(
    "[data-dalet-panel-modo='claro'] {\n  --dalet-reader-text: #1C2119;\n  --dalet-reader-heading: #7A2434;\n  --dalet-linked-word: #1F5F5B;\n}",
  ) &&
    temaCss.includes(
      "[data-dalet-panel-modo='escuro'] {\n  --dalet-reader-text: #F0EDE4;\n  --dalet-reader-heading: #E8A3AD;\n  --dalet-linked-word: #8FD0C2;\n}",
    ) &&
    !temaCss.includes('--dalet-reader-text: var(--dalet-ink);\n}\n[data-dalet-panel-modo'),
);
const indiceCss = readFileSync('src/index.css', 'utf8');
check(
  'dark: segue o modo do painel, não só o tema',
  indiceCss.includes("[data-dalet-panel-modo='escuro'] *") &&
    indiceCss.includes("*:not([data-dalet-panel-modo='claro']"),
);
const hostFonte = readFileSync('src/dalet/workspace/WorkspaceHost.tsx', 'utf8');
check(
  'Workspace marca o modo da cor no contêiner do painel',
  hostFonte.includes('panelColorModoAttr(color)'),
);
check(
  'casca comum marca o modo na folha e na janela (celular e web)',
  (shell.match(/data-dalet-panel-modo=\{colorModo\}/g) ?? []).length === 2,
);
const coresFonte = readFileSync('src/dalet/ui/panelColors.ts', 'utf8');
check(
  'palavra ligada não é mais estilo inline por cima do Aa',
  !coresFonte.includes("'--dalet-linked-word':"),
);

/* Destaques de versículo/palavra: fundo fixo claro no modo claro
   e fundo fixo escuro no modo escuro (dark: pelo painel), com a
   tinta do painel legível sobre os dois. */
const destaques: (readonly [string, string, number, number])[] = [
  // Superfície do versículo: 4 tons de antes + 6 vivas (17 dez 2026).
  ...readFileSync('src/dalet/core/biblicalBooks.ts', 'utf8').matchAll(
    /surfaceClass: 'bg-\[(#[0-9A-Fa-f]{6})\](?:\/(\d+))? dark:bg-\[(#[0-9A-Fa-f]{6})\](?:\/(\d+))?'/g,
  ),
  // Palavra: idem, menos o amarelo vivo (fundo #FFEA00 com texto
  // escuro fixo nos dois temas, provado na prova do Caderno).
  ...readFileSync(
    'src/dalet/components/reader/readerShared.ts',
    'utf8',
  ).matchAll(
    /bg-\[(#[0-9A-Fa-f]{6})\]\/(\d+) dark:bg-\[(#[0-9A-Fa-f]{6})\]\/(\d+)/g,
  ),
].map((casamento) => [
  casamento[1],
  casamento[3],
  casamento[2] ? Number(casamento[2]) / 100 : 1,
  casamento[4] ? Number(casamento[4]) / 100 : 1,
] as const);
/* Fundo com transparência sobre o fundo do painel, composto. */
function composto(frente: string, alfa: number, fundo: string): string {
  const canal = (hex: string, indice: number) =>
    parseInt(hex.slice(indice, indice + 2), 16);
  return (
    '#' +
    [1, 3, 5]
      .map((indice) =>
        Math.round(
          canal(frente, indice) * alfa + canal(fundo, indice) * (1 - alfa),
        )
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
check('destaques claro/escuro achados no código', destaques.length === 19);
for (const color of PANEL_COLORS) {
  const vars = panelColorVars(color);
  const fundos = destaques.map(([claro, escuro, alfaClaro, alfaEscuro]) =>
    color.modo === 'claro'
      ? composto(claro, alfaClaro, color.fundo)
      : composto(escuro, alfaEscuro, color.fundo),
  );
  check(
    `${color.nome}: texto legível sobre os destaques`,
    fundos.every(
      (fundo) => contrast(vars['--dalet-ink'], fundo) >= 4.5,
    ),
  );
}

/* Barra superior verde-oliva em todas as páginas. */
const barra = regraCss('.dalet-topbar {');
const barraFundo = barra.match(/background-color:\s*(#[0-9A-Fa-f]{6})/)?.[1];
check('barra superior no oliva profundo da paleta', barraFundo === '#2C3B24');
const barraTokens = {
  superficie: tokenCss(barra, '--dalet-surface'),
  marfimTexto: tokenCss(barra, '--dalet-ink'),
  suave: tokenCss(barra, '--dalet-ink-muted'),
  dourado: tokenCss(barra, '--dalet-gold-600'),
  ativo: tokenCss(barra, '--dalet-olive-900'),
  sobreAtivo: tokenCss(barra, '--dalet-ivory'),
  trilhaDesligada: tokenCss(barra, '--dalet-border-strong'),
};
const barraPares: [string, string, number][] = [
  [barraTokens.marfimTexto, barraFundo!, 7],
  [barraTokens.marfimTexto, barraTokens.superficie, 7],
  [barraTokens.suave, barraFundo!, 4.5],
  [barraTokens.suave, barraTokens.superficie, 4.5],
  [barraTokens.dourado, barraFundo!, 4.5],
  [barraTokens.dourado, barraTokens.superficie, 4.5],
  // Botão ativo/Aa aberto/original ligado: texto fundo sobre dourado.
  [barraTokens.sobreAtivo, barraTokens.ativo, 4.5],
  // Interruptor Modo Estudo: bolinha branca na trilha desligada e
  // bolinha escura na trilha dourada ligada.
  ['#FFFFFF', barraTokens.trilhaDesligada, 3],
  ['#24301D', barraTokens.ativo, 4.5],
  // Seletor ARC: marfim sobre a pílula e lista aberta legível.
  [barraTokens.marfimTexto, barraTokens.superficie, 4.5],
  ['#1C2119', '#FDFBF5', 7],
];
check(
  'barra oliva: texto, ícones, interruptor e ARC legíveis (contraste calculado)',
  barraPares.every(
    ([texto, fundo, minimo]) => contrast(texto, fundo) >= minimo,
  ),
);
check(
  'barra oliva no cabeçalho geral e na faixa fixa do Leitor',
  readFileSync('src/dalet/components/WorkspaceHeader.tsx', 'utf8').includes(
    'dalet-topbar sticky',
  ) &&
    readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8').includes(
      'dalet-topbar sticky',
    ) &&
    temaCss.includes('.dalet-topbar select option'),
);
check(
  'interruptor Modo Estudo com bolinha escura sobre o dourado',
  readFileSync(
    'src/dalet/components/reader/ReaderChapterHeader.tsx',
    'utf8',
  ).includes("'left-[22px] bg-[#24301D]'"),
);

/* ------------------------------------------------------------------ */
/* Cascata simulada: tema × painel × Aa (print das 16:12 e inverso)  */
/* ------------------------------------------------------------------ */

/* Regras do CSS na ordem do arquivo, só variáveis --dalet-*. */
interface RegraVar {
  seletores: string[];
  vars: Record<string, string>;
  ordem: number;
}
const regrasVar: RegraVar[] = [];
{
  let ordem = 0;
  const cssSemComentarios = temaCss.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const casamento of cssSemComentarios.matchAll(
    /([^{}]+)\{([^{}]*)\}/g,
  )) {
    const vars: Record<string, string> = {};
    for (const decl of casamento[2].matchAll(
      /(--dalet-[a-z0-9-]+):\s*([^;]+);/g,
    )) {
      vars[decl[1]] = decl[2].trim();
    }
    if (Object.keys(vars).length > 0) {
      regrasVar.push({
        seletores: casamento[1].split(',').map((s) => s.trim()),
        vars,
        ordem: ordem++,
      });
    }
  }
}

interface ElementoSim {
  tag: string;
  classes: string[];
  attrs: Record<string, string>;
}

/* Seletor simples do tema: html, :root, .classe, [attr='valor']. */
function casaSimples(simples: string, el: ElementoSim): boolean {
  let resto = simples.trim();
  if (resto === ':root') return el.tag === 'html';
  const tag = resto.match(/^[a-z]+/);
  if (tag) {
    if (tag[0] !== el.tag) return false;
    resto = resto.slice(tag[0].length);
  }
  for (const parte of resto.matchAll(
    /\.([a-z-]+)|\[([a-z-]+)='([^']+)'\]/g,
  )) {
    if (parte[1] && !el.classes.includes(parte[1])) return false;
    if (parte[2] && el.attrs[parte[2]] !== parte[3]) return false;
  }
  return true;
}
function especificidade(seletor: string): [number, number] {
  const classes =
    (seletor.match(/\.[a-z-]+|\[[a-z-]+='[^']+'\]|:root/g) ?? []).length;
  const elementos = (seletor.match(/(^|\s)html(?=[.[\s]|$)/g) ?? []).length;
  return [classes, elementos];
}
/* Seletor com descendente: último simples no elemento, o resto
   em algum ancestral (a cadeia aqui é html > painel > texto). */
function casaSeletor(
  seletor: string,
  el: ElementoSim,
  ancestrais: ElementoSim[],
): boolean {
  if (
    /[>+~:#]/.test(
      seletor
        .replace(/\[([a-z-]+)='([^']+)'\]/g, '')
        .replace(/:root/g, ''),
    )
  ) {
    return false;
  }
  const partes = seletor.trim().split(/\s+/);
  if (!casaSimples(partes[partes.length - 1], el)) return false;
  return partes
    .slice(0, -1)
    .every((parte) => ancestrais.some((anc) => casaSimples(parte, anc)));
}

/* Variáveis computadas do elemento: herança, regras por
   especificidade/ordem, estilo inline por cima, var() resolvido
   no próprio elemento. */
function varsComputadas(
  el: ElementoSim,
  ancestrais: ElementoSim[],
  herdadas: Record<string, string>,
  inline: Record<string, string>,
): Record<string, string> {
  const aplicadas: { vars: Record<string, string>; chave: string }[] = [];
  for (const regra of regrasVar) {
    for (const seletor of regra.seletores) {
      if (casaSeletor(seletor, el, ancestrais)) {
        const [c, e] = especificidade(seletor);
        aplicadas.push({
          vars: regra.vars,
          chave: `${String(c).padStart(3, '0')}-${e}-${String(regra.ordem).padStart(5, '0')}`,
        });
      }
    }
  }
  aplicadas.sort((a, b) => a.chave.localeCompare(b.chave));
  const brutas: Record<string, string> = { ...herdadas };
  for (const aplicada of aplicadas) Object.assign(brutas, aplicada.vars);
  Object.assign(brutas, inline);
  const resolvidas: Record<string, string> = {};
  const resolver = (nome: string, vistos: Set<string>): string => {
    if (resolvidas[nome]) return resolvidas[nome];
    const bruto = brutas[nome] ?? '';
    const valor = bruto.replace(
      /var\((--dalet-[a-z0-9-]+)\)/g,
      (_todo, ref: string) =>
        vistos.has(ref) ? '' : resolver(ref, new Set([...vistos, nome])),
    );
    resolvidas[nome] = valor;
    return valor;
  };
  for (const nome of Object.keys(brutas)) resolver(nome, new Set());
  return resolvidas;
}

/* Resolve a combinação: tema no <html>, cor do painel (ou
   padrão) no contêiner, cor do Aa nos atributos do <html>. */
function resolverCombinacao(
  tema: string | null,
  corPainel: (typeof PANEL_COLORS)[number] | null,
  corAa: string | null,
): { fundo: string; vars: Record<string, string> } {
  const html: ElementoSim = {
    tag: 'html',
    classes: tema === 'dark' || tema === 'black' ? ['dark'] : [],
    attrs: {
      ...(tema ? { 'data-dalet-theme': tema } : {}),
      ...(corAa
        ? {
            'data-dalet-reader-text-color': corAa,
            'data-dalet-reader-heading-color': corAa,
            'data-dalet-linked-color': corAa,
          }
        : {}),
    },
  };
  const varsHtml = varsComputadas(html, [], {}, {});
  const painel: ElementoSim = {
    tag: 'div',
    classes: [],
    attrs: corPainel
      ? { 'data-dalet-panel-modo': corPainel.modo }
      : {},
  };
  const varsPainel = varsComputadas(
    painel,
    [html],
    varsHtml,
    corPainel ? panelColorVars(corPainel) : {},
  );
  return {
    fundo: corPainel ? corPainel.fundo : varsHtml['--dalet-surface'],
    vars: varsPainel,
  };
}

const TOKENS_LEITURA = [
  '--dalet-reader-text',
  '--dalet-reader-heading',
  '--dalet-linked-word',
  '--dalet-verse-number',
  '--dalet-olive-950',
  '--dalet-gold-700',
] as const;
let combinacoes = 0;
let piorFolga = Infinity;
let piorCombinacao = '';
for (const tema of [null, 'linen', 'dark', 'black']) {
  for (const corPainel of [null, ...PANEL_COLORS]) {
    for (const corAa of [null, ...CORES_AA]) {
      const { fundo, vars } = resolverCombinacao(tema, corPainel, corAa);
      combinacoes += 1;
      for (const token of TOKENS_LEITURA) {
        const folga = contrast(vars[token], fundo) - 4.5;
        if (folga < piorFolga) {
          piorFolga = folga;
          piorCombinacao = `tema ${tema ?? 'claro'} × painel ${corPainel?.nome ?? 'padrão'} × Aa ${corAa ?? 'padrão'} × ${token} ${vars[token]} sobre ${fundo}`;
        }
      }
    }
  }
}
check(
  `cascata tema × painel × Aa: ${combinacoes} combinações legíveis (pior folga ${piorFolga.toFixed(2)} em ${piorCombinacao})`,
  piorFolga >= 0,
);

/* A combinação exata do print das 16:12: tema escuro, painel
   claro creme no Workspace, Aa padrão. */
for (const nomeCreme of ['Pergaminho', 'Marfim', 'Linho']) {
  const cor = PANEL_COLORS.find((c) => c.nome === nomeCreme)!;
  const { fundo, vars } = resolverCombinacao('dark', cor, null);
  const numeros = TOKENS_LEITURA.map(
    (token) => `${token.replace('--dalet-', '')} ${vars[token]} ${contrast(vars[token], fundo).toFixed(1)}:1`,
  ).join(', ');
  check(
    `print 16:12 tema escuro + painel ${nomeCreme} (${fundo}): ${numeros}`,
    vars['--dalet-reader-text'] === '#1C2119' &&
      vars['--dalet-reader-heading'] === '#7A2434' &&
      TOKENS_LEITURA.every(
        (token) => contrast(vars[token], fundo) >= 4.5,
      ),
  );
}
/* O inverso: tema claro + painel escuro, Aa padrão e com cor. */
for (const nomeEscuro of ['Oliva profundo', 'Noite']) {
  const cor = PANEL_COLORS.find((c) => c.nome === nomeEscuro)!;
  for (const corAa of [null, 'vinho']) {
    const { fundo, vars } = resolverCombinacao(null, cor, corAa);
    check(
      `inverso tema claro + painel ${nomeEscuro} (${fundo}) Aa ${corAa ?? 'padrão'}: texto ${vars['--dalet-reader-text']} ${contrast(vars['--dalet-reader-text'], fundo).toFixed(1)}:1, subtítulo ${vars['--dalet-reader-heading']} ${contrast(vars['--dalet-reader-heading'], fundo).toFixed(1)}:1`,
      TOKENS_LEITURA.every(
        (token) => contrast(vars[token], fundo) >= 4.5,
      ),
    );
  }
}
/* Painel padrão segue o tema nos dois modos (Modo Simples). */
check(
  'painel padrão em tema escuro: texto claro sobre fundo escuro do tema',
  (() => {
    const { fundo, vars } = resolverCombinacao('dark', null, null);
    return (
      vars['--dalet-reader-text'] === '#F0EDE4' &&
      contrast(vars['--dalet-reader-text'], fundo) >= 4.5
    );
  })(),
);

console.log(`\n${passed} verificações de cores de painel passaram.`);
