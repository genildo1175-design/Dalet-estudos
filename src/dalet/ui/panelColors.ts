/**
 * Cor de fundo por painel (pedido de Genildo, 16 dez 2026).
 *
 * Cada painel guarda a própria cor, independente dos outros e do
 * tema geral, salva só neste aparelho. A cor não é só o fundo: ela
 * troca o conjunto de variáveis do painel (superfícies, tinta,
 * títulos, links, selos, cartões internos e bordas), então uma cor
 * clara continua legível dentro do tema Escuro/Preto e uma cor
 * escura continua legível no tema Claro/Linho. Sem escolha salva,
 * o painel segue o tema, como sempre.
 *
 * As cores saem da paleta da aplicação (dalet-theme.css): marfim,
 * pergaminho, linho, oliva, sálvia, dourado, vinho, petróleo,
 * lavanda dos números e os fundos escuros já usados. Contrastes
 * conferidos por script (scripts/check-cores-painel.ts).
 */
import { useSyncExternalStore, type CSSProperties } from 'react';

export interface PanelColor {
  id: string;
  /** Nome mostrado ao usuário, em português. */
  nome: string;
  /** 'claro' = tinta escura sobre fundo claro; 'escuro' = o inverso. */
  modo: 'claro' | 'escuro';
  /** Fundo principal do painel (--dalet-surface). */
  fundo: string;
  /** Cartões internos (--dalet-surface-subtle). */
  cartao: string;
  /** Fundo de apoio (--dalet-ivory): abas, campos, realces. */
  apoio: string;
  /** Apoio mais fundo (--dalet-ivory-soft). */
  apoioFundo: string;
  borda: string;
  bordaForte: string;
  /** Realce suave da família da cor (--dalet-olive-100). */
  realce: string;
  /** Realce mais suave (--dalet-olive-50). */
  realceSuave: string;
  /** Fundo dos selos dourados (--dalet-gold-100). */
  seloFundo: string;
}

export const PANEL_COLORS: PanelColor[] = [
  // Claras — tinta escura, como nos temas Claro e Linho.
  { id: 'marfim', nome: 'Marfim', modo: 'claro', fundo: '#FDFBF5', cartao: '#F7F3E8', apoio: '#F5F5F0', apoioFundo: '#ECECE4', borda: '#E3E0D2', bordaForte: '#C9C4AE', realce: '#E9EDE5', realceSuave: '#F2F5EF', seloFundo: '#F4EFE2' },
  { id: 'pergaminho', nome: 'Pergaminho', modo: 'claro', fundo: '#FFF9EC', cartao: '#F7ECD4', apoio: '#FAF3E3', apoioFundo: '#F3E8CF', borda: '#E2D2B4', bordaForte: '#C9B183', realce: '#EADFC6', realceSuave: '#F5EBD7', seloFundo: '#F3E3BC' },
  { id: 'areia-dourada', nome: 'Areia dourada', modo: 'claro', fundo: '#F8F1DE', cartao: '#F1E6C8', apoio: '#F4EFE2', apoioFundo: '#EADFC6', borda: '#DFD0A8', bordaForte: '#C2A96E', realce: '#EFE3C2', realceSuave: '#F6EFDB', seloFundo: '#EFDFB4' },
  { id: 'oliva-claro', nome: 'Oliva claro', modo: 'claro', fundo: '#F2F5EF', cartao: '#E6ECDF', apoio: '#E9EDE5', apoioFundo: '#DCE4D3', borda: '#CBD6BE', bordaForte: '#A9BC93', realce: '#DCE6CF', realceSuave: '#EAF0E0', seloFundo: '#F0EAD2' },
  { id: 'salvia', nome: 'Sálvia', modo: 'claro', fundo: '#EAF1E9', cartao: '#DCE8DC', apoio: '#E1EBE0', apoioFundo: '#CFE0CE', borda: '#B9CFB6', bordaForte: '#8FAE8B', realce: '#CFE2CB', realceSuave: '#E2EEE0', seloFundo: '#EFE8CE' },
  { id: 'petroleo-claro', nome: 'Petróleo claro', modo: 'claro', fundo: '#E9F2F0', cartao: '#D8E8E4', apoio: '#DEECE9', apoioFundo: '#C9DED9', borda: '#AFCFC8', bordaForte: '#7FA8A0', realce: '#CBE2DC', realceSuave: '#DFEDE9', seloFundo: '#F0EAD2' },
  { id: 'vinho-suave', nome: 'Vinho suave', modo: 'claro', fundo: '#FAEFF0', cartao: '#F3DFE2', apoio: '#F6E6E8', apoioFundo: '#EDD3D8', borda: '#DFB7BE', bordaForte: '#C08A94', realce: '#F0D8DC', realceSuave: '#F7E7E9', seloFundo: '#F4EAD2' },
  { id: 'lavanda', nome: 'Lavanda', modo: 'claro', fundo: '#F2EFF8', cartao: '#E4DEF1', apoio: '#EAE5F4', apoioFundo: '#DAD2EC', borda: '#C4B8DE', bordaForte: '#9C8AC2', realce: '#DCD2EE', realceSuave: '#EAE4F5', seloFundo: '#F0EAD2' },
  { id: 'linho', nome: 'Linho', modo: 'claro', fundo: '#F5EBD7', cartao: '#EFE0C2', apoio: '#F1E5CC', apoioFundo: '#E8D8B4', borda: '#D8C294', bordaForte: '#B99B5E', realce: '#EBDCB8', realceSuave: '#F3E9D2', seloFundo: '#EFDFB4' },
  // Escuras — tinta clara, como nos temas Escuro e Preto.
  { id: 'oliva-profundo', nome: 'Oliva profundo', modo: 'escuro', fundo: '#2C3B24', cartao: '#36472D', apoio: '#24301D', apoioFundo: '#1F2A1A', borda: '#465A3B', bordaForte: '#5D7550', realce: '#3A4D30', realceSuave: '#31402A', seloFundo: '#3D341C' },
  { id: 'petroleo-escuro', nome: 'Petróleo escuro', modo: 'escuro', fundo: '#17332F', cartao: '#1D403A', apoio: '#122924', apoioFundo: '#0E2420', borda: '#2C554E', bordaForte: '#3E7268', realce: '#21473F', realceSuave: '#1A3A34', seloFundo: '#38301C' },
  { id: 'grafite', nome: 'Grafite', modo: 'escuro', fundo: '#1D2320', cartao: '#252C28', apoio: '#141816', apoioFundo: '#1B211E', borda: '#323B36', bordaForte: '#46534C', realce: '#1D3531', realceSuave: '#182926', seloFundo: '#302715' },
  { id: 'noite', nome: 'Noite', modo: 'escuro', fundo: '#101010', cartao: '#171716', apoio: '#000000', apoioFundo: '#0D0D0C', borda: '#2A2A28', bordaForte: '#3D3D3A', realce: '#14302A', realceSuave: '#0E2420', seloFundo: '#2A2110' },
  { id: 'vinho-profundo', nome: 'Vinho profundo', modo: 'escuro', fundo: '#3D1E28', cartao: '#4A2531', apoio: '#331822', apoioFundo: '#2A121C', borda: '#5E3442', bordaForte: '#7A4757', realce: '#522C3A', realceSuave: '#452532', seloFundo: '#3D341C' },
  { id: 'marrom-escuro', nome: 'Marrom escuro', modo: 'escuro', fundo: '#33261B', cartao: '#40301F', apoio: '#2B2118', apoioFundo: '#211912', borda: '#55402A', bordaForte: '#735334', realce: '#4A3826', realceSuave: '#3E2F20', seloFundo: '#453A1C' },
];

/**
 * Tinta e acentos por modo, tirados dos temas existentes: cor clara
 * usa a tinta do tema Claro (com o dourado de rótulo do Linho, mais
 * escuro, para segurar o contraste nos fundos tintados); cor escura
 * usa a tinta do tema Escuro.
 *
 * Texto bíblico, subtítulo e palavra ligada NÃO moram aqui: eles
 * dependem também da cor escolhida no Aa, então quem resolve é o
 * CSS pelo atributo data-dalet-panel-modo (dalet-theme.css), com
 * tom explícito por modo — estilo inline aqui por cima apagaria
 * a escolha do Aa e foi a falta dessa resolução dentro do painel
 * que deixou o versículo preto sobre fundo escuro e, no inverso
 * (tema escuro × painel claro no Workspace), quase branco sobre
 * o creme (17 dez 2026).
 */
const TOKENS_CLARO: Record<string, string> = {
  '--dalet-olive-950': '#1F2A1A',
  '--dalet-olive-900': '#2C3B24',
  '--dalet-olive-800': '#36472D',
  '--dalet-olive-700': '#465A3B',
  '--dalet-gold-700': '#7A5514',
  '--dalet-gold-600': '#8F621B',
  '--dalet-gold-500': '#A97A2A',
  '--dalet-gold-300': '#D8B878',
  '--dalet-ink': '#1C2119',
  '--dalet-ink-muted': '#454E40',
  '--dalet-ink-subtle': '#57614F',
  '--dalet-text': '#1C2119',
  '--dalet-text-muted': '#454E40',
  '--dalet-text-subtle': '#57614F',
  '--dalet-olive': '#2C3B24',
  '--dalet-olive-deep': '#1F2A1A',
  '--dalet-on-olive': '#F5F5F0',
  '--dalet-gold': '#7A5514',
  '--dalet-wine': '#7A2434',
  '--dalet-danger': '#8C3524',
  '--dalet-verse-number': '#5E2B6E',
  '--dalet-original-word': '#8C2F2E',
};

const TOKENS_ESCURO: Record<string, string> = {
  '--dalet-olive-950': '#F2EFE6',
  '--dalet-olive-900': '#6BC2B2',
  '--dalet-olive-800': '#82D0C2',
  '--dalet-olive-700': '#5FB2A3',
  '--dalet-gold-700': '#DFB85C',
  '--dalet-gold-600': '#D5AA4A',
  '--dalet-gold-500': '#C69B3A',
  '--dalet-gold-300': '#8A6D2F',
  '--dalet-ink': '#F0EDE4',
  '--dalet-ink-muted': '#C2C7C0',
  '--dalet-ink-subtle': '#A9B2AA',
  '--dalet-text': '#F0EDE4',
  '--dalet-text-muted': '#C2C7C0',
  '--dalet-text-subtle': '#A9B2AA',
  '--dalet-olive': '#6BC2B2',
  '--dalet-olive-deep': '#82D0C2',
  '--dalet-on-olive': '#131715',
  '--dalet-gold': '#E0BA61',
  '--dalet-wine': '#E8A3AD',
  '--dalet-danger': '#E88477',
  '--dalet-verse-number': '#DFB85C',
  '--dalet-original-word': '#F0A8B8',
};

/** Variáveis CSS completas de uma cor, para aplicar na raiz do painel. */
export function panelColorVars(color: PanelColor): Record<string, string> {
  return {
    ...(color.modo === 'claro' ? TOKENS_CLARO : TOKENS_ESCURO),
    '--dalet-surface': color.fundo,
    '--dalet-surface-subtle': color.cartao,
    '--dalet-ivory': color.apoio,
    '--dalet-ivory-soft': color.apoioFundo,
    '--dalet-reader-sidebar': color.apoio,
    '--dalet-border': color.borda,
    '--dalet-border-strong': color.bordaForte,
    '--dalet-olive-100': color.realce,
    '--dalet-olive-50': color.realceSuave,
    '--dalet-gold-100': color.seloFundo,
  };
}

/** Estilo da raiz do painel: variáveis + tinta + esquema de cor. */
export function panelColorStyle(color: PanelColor): CSSProperties {
  return {
    ...panelColorVars(color),
    backgroundColor: color.fundo,
    color: color.modo === 'claro' ? TOKENS_CLARO['--dalet-ink'] : TOKENS_ESCURO['--dalet-ink'],
    colorScheme: color.modo === 'claro' ? 'light' : 'dark',
  } as CSSProperties;
}

/**
 * Marca do contêiner do painel para o CSS resolver, dentro dele,
 * o texto do Leitor e a variante `dark:` pelo modo da cor
 * escolhida — não pelo tema geral (ver dalet-theme.css e
 * index.css). Quem aplica panelColorStyle aplica isto junto.
 */
export function panelColorModoAttr(
  color: PanelColor,
): { 'data-dalet-panel-modo': 'claro' | 'escuro' } {
  return { 'data-dalet-panel-modo': color.modo };
}

export function panelColorById(id: string | null | undefined): PanelColor | null {
  if (!id) return null;
  return PANEL_COLORS.find((color) => color.id === id) ?? null;
}

/**
 * Identidade estável do painel quando quem chama não passa uma:
 * o rótulo acessível (ou título) sem acento, minúsculo e sem
 * números — "Descobrir Gênesis 1:1" e "Descobrir João 3:16" caem
 * no mesmo painel, e capítulo/versículo não trocam a cor.
 */
export function panelColorIdFromLabel(label: string | undefined): string {
  const slug = (label ?? 'painel')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[0-9]+/g, '')
    .replace(/[^a-z]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'painel';
}

/* ------------------------------------------------------------------ */
/* Persistência só neste aparelho, uma cor por painel                  */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'dalet-panel-colors-v1';

type PanelColorMap = Record<string, string>;

let cache: PanelColorMap | null = null;
const listeners = new Set<() => void>();

function readMap(): PanelColorMap {
  if (cache) return cache;
  let parsed: PanelColorMap = {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        parsed = Object.fromEntries(
          Object.entries(value as Record<string, unknown>).filter(
            (entry): entry is [string, string] =>
              typeof entry[1] === 'string' && panelColorById(entry[1]) !== null,
          ),
        );
      }
    }
  } catch {
    parsed = {};
  }
  cache = parsed;
  return cache;
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function getPanelColorId(panelId: string): string | null {
  if (typeof window === 'undefined') return null;
  return readMap()[panelId] ?? null;
}

/** Define a cor do painel; `null` volta ao padrão do tema. */
export function setPanelColorId(panelId: string, colorId: string | null) {
  if (typeof window === 'undefined') return;
  const next = { ...readMap() };
  if (colorId && panelColorById(colorId)) next[panelId] = colorId;
  else delete next[panelId];
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sem armazenamento disponível, a cor vale só nesta sessão.
  }
  emitChange();
}

/** Assina mudanças de cor (mesma aba e outras abas do aparelho). */
export function subscribePanelColorChanges(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = null;
      emitChange();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Cor atual do painel (ou null = padrão do tema), reativa. */
export function usePanelColor(panelId: string): PanelColor | null {
  const colorId = useSyncExternalStore(
    subscribePanelColorChanges,
    () => getPanelColorId(panelId),
    () => null,
  );
  return panelColorById(colorId);
}
