import { useCallback, useSyncExternalStore } from 'react';

/**
 * Contrato de modo do aplicativo (lotes 1–2 do Modo Simples, 16 dez
 * 2026, desenho em dalet-modo-simples/DESENHO.md): um app só, dois
 * modos. `simples` é a Bíblia limpa para o usuário comum (ler,
 * escutar, significado simples, anotar); `estudo` abre tudo que é
 * avançado. Cada módulo do registro declara em quais modos aparece
 * (`modos` em DaletModuleDefinition); desde o lote 2, menu,
 * inicial e barra inferior leem essa declaração e o botão de troca
 * fica na inicial e no menu. Atlas segue só no Estudo neste lote —
 * entrar no simples como consulta é decisão de Genildo, pode mudar
 * depois só mudando a declaração no registro.
 *
 * Não confundir com o interruptor do Leitor: ele continua existindo
 * dentro do Estudo, ligando o Workspace na sessão. São dois níveis:
 * modo do app (simples/estudo, salvo no aparelho) e Workspace do
 * Leitor (sessão, só no estudo).
 *
 * Padrão sem rebaixar quem já usa: preferência salva manda; sem
 * preferência, quem já tinha uso salvo neste aparelho (ambientes do
 * Workspace, tema ou aparência da letra) começa em `estudo`, como
 * hoje; aparelho novo começa em `simples`.
 */

export type ModoApp = 'simples' | 'estudo';

export const MODOS_APP: readonly ModoApp[] = ['simples', 'estudo'];

export const MODO_APP_LABELS: Record<ModoApp, string> = {
  simples: 'Simples',
  estudo: 'Modo Estudo',
};

/** Chave versionada da preferência neste aparelho. */
export const MODO_APP_STORAGE_KEY = 'dalet-modo-app-v1';

/**
 * Sinais de uso anterior neste aparelho, para o padrão não rebaixar
 * quem já usa o app. São chaves literais de outros donos (ambientes
 * do Workspace, tema da inicial, aparência da letra): o core só lê a
 * existência, nunca o conteúdo, e não importa esses módulos.
 */
export const MODO_APP_SINAIS_USO_ANTERIOR: readonly string[] = [
  'dalet_workspace_ambientes_v1',
  'dalet-home-theme',
  'dalet-font-scale',
  'dalet-font-style',
];

export interface ModoAppStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function parseModoApp(value: string | null): ModoApp | null {
  return value === 'simples' || value === 'estudo' ? value : null;
}

/**
 * Resolve o modo de abertura: preferência salva válida manda; sem
 * ela, uso anterior neste aparelho mantém `estudo` e aparelho novo
 * começa em `simples`.
 */
export function resolverModoInicial(
  preferenciaSalva: string | null,
  jaUsavaNesteAparelho: boolean,
): ModoApp {
  return parseModoApp(preferenciaSalva) ??
    (jaUsavaNesteAparelho ? 'estudo' : 'simples');
}

function defaultStorage(): ModoAppStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function lerModoApp(
  storage: ModoAppStorage | null = defaultStorage(),
): ModoApp {
  if (!storage) return 'simples';
  try {
    const jaUsava = MODO_APP_SINAIS_USO_ANTERIOR.some(
      (key) => storage.getItem(key) !== null,
    );
    return resolverModoInicial(storage.getItem(MODO_APP_STORAGE_KEY), jaUsava);
  } catch {
    return 'simples';
  }
}

export function salvarModoApp(
  modo: ModoApp,
  storage: ModoAppStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(MODO_APP_STORAGE_KEY, modo);
  } catch {
    // Armazenamento privado/restrito: o modo vale em memória.
  }
}

/** O módulo aparece neste modo? Lê a declaração do registro. */
export function moduloVisivelNoModo(
  definicao: { modos: readonly ModoApp[] },
  modo: ModoApp,
): boolean {
  return definicao.modos.includes(modo);
}

/** Filtra definições do registro para um modo, na ordem do registro. */
export function modulosDoModo<T extends { modos: readonly ModoApp[] }>(
  definicoes: readonly T[],
  modo: ModoApp,
): T[] {
  return definicoes.filter((definicao) => moduloVisivelNoModo(definicao, modo));
}

/**
 * Destino para módulo só-estudo estando no simples não quebra nem
 * baixa o módulo: a casca mostra o convite para ativar o Estudo e,
 * ativando, a tela pedida abre no mesmo lugar. Busca/destinos por
 * modo em detalhe ficam para o lote 4; aqui a decisão já é única.
 */
export function decisaoDestinoNoModo(
  definicao: { modos: readonly ModoApp[] },
  modo: ModoApp,
): 'abrir' | 'convidar-estudo' {
  return moduloVisivelNoModo(definicao, modo) ? 'abrir' : 'convidar-estudo';
}

/** Item de menu visto pelo contrato: só importa o módulo de destino. */
export interface ItemMenuModo {
  targetModuleId: string;
}

/**
 * Categorias do menu nas duas caras: item cujo módulo não aparece
 * no modo sai, categoria que esvazia some inteira. No estudo nada
 * muda; no simples o menu fica curto sem o menu decidir sozinho —
 * quem manda é a declaração `modos` de cada módulo no registro.
 */
export function categoriasMenuDoModo<
  C extends { items: readonly ItemMenuModo[] },
>(
  categorias: readonly C[],
  definicoes: readonly { id: string; modos: readonly ModoApp[] }[],
  modo: ModoApp,
): Array<Omit<C, 'items'> & { items: C['items'][number][] }> {
  const porId = new Map(definicoes.map((definicao) => [definicao.id, definicao]));
  return categorias
    .map((categoria) => ({
      ...categoria,
      items: categoria.items.filter((item) => {
        const definicao = porId.get(item.targetModuleId);
        // Item para módulo fora do registro não aparece em modo nenhum:
        // melhor sumir do menu do que abrir tela quebrada.
        return definicao ? moduloVisivelNoModo(definicao, modo) : false;
      }),
    }))
    .filter((categoria) => categoria.items.length > 0);
}

/**
 * Abas da barra inferior do celular por modo. Estudo mantém as 6
 * atuais; simples fica com Início, Bíblia, Biblioteca, Anotações
 * (aba `esbocos`, o Caderno) e Eu — sem Curso nem Estudos
 * avançados. Rótulo e ícone de cada aba moram na barra; aqui fica
 * só o contrato de quais abas existem em cada modo.
 */
export type AbaInferiorId =
  | 'inicio'
  | 'biblia'
  | 'biblioteca'
  | 'curso'
  | 'esbocos'
  | 'estudos'
  | 'eu';

export const ABAS_INFERIORES: readonly {
  id: AbaInferiorId;
  modos: readonly ModoApp[];
}[] = [
  { id: 'inicio', modos: ['simples', 'estudo'] },
  { id: 'biblia', modos: ['simples', 'estudo'] },
  { id: 'biblioteca', modos: ['simples'] },
  { id: 'curso', modos: ['estudo'] },
  { id: 'esbocos', modos: ['simples', 'estudo'] },
  { id: 'estudos', modos: ['estudo'] },
  { id: 'eu', modos: ['simples', 'estudo'] },
];

export function abasInferioresDoModo(modo: ModoApp): AbaInferiorId[] {
  return ABAS_INFERIORES.filter((aba) => aba.modos.includes(modo)).map(
    (aba) => aba.id,
  );
}

/**
 * Recursos do Leitor por modo (lote 3). O Leitor é um só; quem
 * decide o que aparece é este contrato, não cada tela. No simples
 * fica o usuário comum: ler ARC/CVC, ouvir, música, letra,
 * favoritos, anotação, significado simples ao tocar na palavra e
 * busca simples de referência/palavra. Todo o resto é Estudo:
 * interruptor do Workspace, interlinear א/α, ficha completa,
 * concordância completa, sistema semântico, cartões técnicos do
 * capítulo, ferramentas da chave de boca/fileira e Estudo &
 * Exegese na barrinha do versículo. Recurso desligado aqui também
 * não é baixado: as peças avançadas do Leitor são preguiçosas e só
 * montam no Estudo.
 */
export interface RecursosLeitor {
  /** Interruptor Modo Estudo + Workspace multijanelas. */
  workspace: boolean;
  /** Botão א/α e faixa interlinear sob cada versículo. */
  interlinear: boolean;
  /** Ficha completa da palavra (Strong, ocorrências, original). */
  fichaCompleta: boolean;
  /** Toque na palavra abre significado simples, sem código Strong. */
  significadoSimples: boolean;
  /** Lupa de concordância completa (Palavra na Bíblia + Sentidos). */
  concordanciaCompleta: boolean;
  /** Cartões técnicos do capítulo (mini-mapa, Chave, Comentários). */
  cartoesTecnicos: boolean;
  /** Chave de boca e fileira de ferramentas de estudo. */
  ferramentasAvancadas: boolean;
  /** Botão Estudo & Exegese na barrinha do versículo. */
  estudoExegese: boolean;
  /** Pontinho de conteúdo extra (comentário/estudo) no versículo. */
  marcadoresConteudoExtra: boolean;
}

export function recursosLeitorDoModo(modo: ModoApp): RecursosLeitor {
  const estudo = modo === 'estudo';
  return {
    workspace: estudo,
    interlinear: estudo,
    fichaCompleta: estudo,
    significadoSimples: !estudo,
    concordanciaCompleta: estudo,
    cartoesTecnicos: estudo,
    ferramentasAvancadas: estudo,
    estudoExegese: estudo,
    marcadoresConteudoExtra: estudo,
  };
}

let currentModo: ModoApp = lerModoApp();
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function getModoApp(): ModoApp {
  return currentModo;
}

/** Troca o modo na hora, salva no aparelho e avisa quem escuta. */
export function setModoApp(modo: ModoApp): void {
  if (modo === currentModo) return;
  currentModo = modo;
  salvarModoApp(modo);
  notifyListeners();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener);
    };
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === MODO_APP_STORAGE_KEY) {
      currentModo = lerModoApp();
      notifyListeners();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSnapshot(): ModoApp {
  return currentModo;
}

function getServerSnapshot(): ModoApp {
  return 'simples';
}

/**
 * Hook global do modo do app: modo atual e troca que vale na hora
 * para o aplicativo inteiro e fica salva neste aparelho. Lido pela
 * inicial, pelo menu, pela barra inferior e pela casca desde o
 * lote 2; trocar de modo não recarrega nem perde a posição.
 */
export function useModoApp(): {
  modo: ModoApp;
  setModo: (modo: ModoApp) => void;
} {
  const modo = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setModo = useCallback((next: ModoApp) => {
    setModoApp(next);
  }, []);
  return { modo, setModo };
}
