import { useCallback, useSyncExternalStore } from 'react';

/**
 * Contrato de modo do aplicativo (lotes 1–4 do Modo Simples, 16 dez
 * 2026, desenho em dalet-modo-simples/DESENHO.md): um app só, dois
 * modos. `simples` é a Bíblia limpa para o usuário comum (ler,
 * escutar, significado simples, anotar); `estudo` abre tudo que é
 * avançado. Cada módulo do registro declara em quais modos aparece
 * (`modos` em DaletModuleDefinition); desde o lote 2, menu,
 * inicial e barra inferior leem essa declaração e o botão de troca
 * fica na inicial e no menu; o lote 3 deu as duas caras ao Leitor
 * e o lote 4, à busca e aos destinos dela. Atlas segue só no
 * Estudo — entrar no simples como consulta é decisão de Genildo,
 * pode mudar depois só mudando a declaração no registro.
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
 * ativando, a tela pedida abre no mesmo lugar. A busca usa a mesma
 * decisão, resultado a resultado (lote 4, abaixo).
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
  /**
   * Número Strong acima da palavra e os controles dele no Aa
   * (interruptor, tamanho e cor). Regra de Genildo (26 dez 2026):
   * funcionalidade que não pertence ao Modo Simples não aparece no
   * Simples — nem na tela de configuração/Aa; aparece só no Estudo.
   * Vale para toda funcionalidade nova: classificar Simples ou
   * Estudo na criação. Esconder no Simples nunca apaga a preferência
   * salva: ao voltar ao Estudo, volta como o usuário deixou.
   */
  numeroStrong: boolean;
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
    numeroStrong: estudo,
  };
}

/**
 * Busca e destinos por modo (lote 4). A busca universal é a mesma
 * na inicial (via Descobrir), na lupa do Leitor e no Descobrir; o
 * que muda é o destino de cada resultado. No simples só abre
 * destino simples — versículo, leitura da Biblioteca (inclusive
 * personagem/povo como leitura), nota do Caderno, quiz e
 * Assistente. Resultado avançado não some nem finge que não
 * existe: aparece agrupado como convite honesto ao Modo Estudo, e
 * ativar pelo convite abre o destino exato que a busca achou, sem
 * baixar nem montar o módulo avançado antes disso. No Estudo a
 * busca é completa, como sempre foi.
 *
 * Código Strong no simples é convite, não significado simples: o
 * desenho reserva código, ficha e Dicionário ao Estudo, e o
 * significado simples mora no toque na palavra dentro do Leitor
 * (lote 3). A busca por palavra continua achando os versículos e
 * mostrando o verbete do original no grupo do convite, com a
 * definição curta que a base já devolve.
 *
 * Quem classifica é este contrato, lendo a declaração `modos` do
 * registro — nenhuma tela de busca decide sozinha. Dois destinos
 * são avançados mesmo morando em módulo simples: comentário
 * clássico aberto dentro do Leitor e verbete Strong.
 */
export type AcessoDestinoBusca = 'simples' | 'estudo';

/** Destino de um resultado de busca, visto pelo contrato. */
export interface DestinoBuscaModo {
  moduleId: string;
  destino?: { tipo: string } | null;
}

const TIPOS_DESTINO_SO_ESTUDO: ReadonlySet<string> = new Set([
  'comentario',
  'comentarios',
  'strong',
]);

/**
 * O destino abre no simples ou fica no Estudo? Módulo fora do
 * registro nunca abre no simples: vira convite, em vez de tela
 * quebrada ou módulo desconhecido baixado.
 */
export function acessoDestinoBusca(
  destino: DestinoBuscaModo,
  definicoes: readonly { id: string; modos: readonly ModoApp[] }[],
): AcessoDestinoBusca {
  if (destino.destino && TIPOS_DESTINO_SO_ESTUDO.has(destino.destino.tipo)) {
    return 'estudo';
  }
  const definicao = definicoes.find((item) => item.id === destino.moduleId);
  if (!definicao) return 'estudo';
  return moduloVisivelNoModo(definicao, 'simples') ? 'simples' : 'estudo';
}

/** Resultado de busca neste modo: abre agora ou convida ao Estudo. */
export function decisaoResultadoBusca(
  destino: DestinoBuscaModo,
  definicoes: readonly { id: string; modos: readonly ModoApp[] }[],
  modo: ModoApp,
): 'abrir' | 'convidar-estudo' {
  if (modo === 'estudo') return 'abrir';
  return acessoDestinoBusca(destino, definicoes) === 'simples'
    ? 'abrir'
    : 'convidar-estudo';
}

/**
 * Separa os resultados de um grupo (ou da busca inteira) entre os
 * que abrem neste modo e os que viram convite ao Estudo, na ordem
 * em que chegaram. No Estudo tudo abre e o convite fica vazio.
 */
export function separarResultadosBuscaDoModo<
  T extends { destino: DestinoBuscaModo },
>(
  resultados: readonly T[],
  definicoes: readonly { id: string; modos: readonly ModoApp[] }[],
  modo: ModoApp,
): { abrem: T[]; conviteEstudo: T[] } {
  const abrem: T[] = [];
  const conviteEstudo: T[] = [];
  for (const resultado of resultados) {
    if (decisaoResultadoBusca(resultado.destino, definicoes, modo) === 'abrir') {
      abrem.push(resultado);
    } else {
      conviteEstudo.push(resultado);
    }
  }
  return { abrem, conviteEstudo };
}

/**
 * Grupos da busca com chip próprio em cada modo. No simples,
 * Original, Lugares e Comentários não ganham chip: são grupos só
 * do Estudo e os resultados deles já aparecem no "Tudo", agrupados
 * no convite — existência honesta sem porta técnica na cara do
 * usuário comum. Pessoas, Assuntos e Ferramentas ficam porque
 * misturam leitura simples (Biblioteca, quiz, Caderno) com ficha
 * avançada, e a separação resultado a resultado resolve.
 */
const GRUPOS_BUSCA_SO_ESTUDO: ReadonlySet<string> = new Set([
  'original',
  'lugares',
  'comentarios',
]);

export function grupoBuscaVisivelNoModo(
  grupoId: string,
  modo: ModoApp,
): boolean {
  return modo === 'estudo' || !GRUPOS_BUSCA_SO_ESTUDO.has(grupoId);
}

/** Recursos da tela de busca por modo. */
export interface RecursosBusca {
  /** "Filtrar na Pesquisa Avançada" / "Abrir no Dicionário Strong". */
  verTodosEspecializado: boolean;
  /** Grupo agrupado "No Modo Estudo" com os resultados avançados. */
  conviteEstudo: boolean;
}

export function recursosBuscaDoModo(modo: ModoApp): RecursosBusca {
  const estudo = modo === 'estudo';
  return {
    verTodosEspecializado: estudo,
    conviteEstudo: !estudo,
  };
}

/**
 * Abas do Descobrir por modo: a aba Original (palavras do
 * original abrindo o Dicionário Strong) é só do Estudo; Para
 * você, Esboços e Estudos são leitura e ficam nos dois modos,
 * com os atalhos de ferramenta filtrados pela declaração `modos`
 * de cada módulo. No simples a vitrine do original nem é buscada.
 */
const ABAS_DESCOBRIR_SO_ESTUDO: ReadonlySet<string> = new Set(['original']);

export function abaDescobrirVisivelNoModo(
  abaId: string,
  modo: ModoApp,
): boolean {
  return modo === 'estudo' || !ABAS_DESCOBRIR_SO_ESTUDO.has(abaId);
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
