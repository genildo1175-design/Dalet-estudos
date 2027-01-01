/**
 * Pré-carga leve do módulo destino (28 dez 2026, pedido de Genildo:
 * clicar num banner demorava para entrar na página).
 *
 * Causa: cada módulo é React.lazy; o chunk (85–200 KB nos destinos
 * da inicial) só baixava DEPOIS do clique, e o aparelho ainda tinha
 * de processá-lo antes de montar a tela. Aqui o download começa no
 * primeiro sinal de intenção — passar o mouse, focar pelo teclado ou
 * encostar o dedo (pointerdown) — sem baixar nada de quem só passa
 * pela página. É o mesmo import dinâmico do registro de módulos,
 * então o navegador reaproveita o mesmo arquivo; nada é duplicado.
 * Falha de rede aqui é silenciosa: o clique tenta de novo pelo
 * caminho normal e o aviso de atualização cuida de chunk velho.
 */

const importadores: Record<string, () => Promise<unknown>> = {
  'leitura-biblica': () => import('../modules/LeituraBiblicaModule'),
  descobrir: () => import('../modules/BuscaDescobrirModule'),
  devocional: () => import('../modules/DevocionalModule'),
  'biblioteca-biblica': () => import('../modules/BibliotecaBiblicaModule'),
  'dicionario-strong': () => import('../modules/DicionarioStrongModule'),
  'biblia-interlinear': () => import('../modules/BibliaInterlinearModule'),
  'pregacao-dalet': () => import('../modules/PregacaoDaletModule'),
  'podcast-dalet': () => import('../modules/PodcastDaletModule'),
  'radio-dalet': () => import('../modules/RadioDaletModule'),
  'notas-estudo': () => import('../modules/NotasEstudoModule'),
};

const jaPedidos = new Set<string>();

/** Começa a baixar o chunk do destino; uma vez por módulo. */
export function precarregarModulo(moduleId: string): void {
  const importar = importadores[moduleId];
  if (!importar || jaPedidos.has(moduleId)) return;
  jaPedidos.add(moduleId);
  importar().catch(() => {
    // Sem rede ou chunk de versão antiga: libera nova tentativa no
    // clique, que segue o fluxo normal de atualização.
    jaPedidos.delete(moduleId);
  });
}

/**
 * Props para espalhar num botão/banner que navega para `moduleId`:
 * pré-carrega no hover, no foco e ao encostar o dedo.
 */
export function propsPrecarga(moduleId: string) {
  const precarregar = () => precarregarModulo(moduleId);
  return {
    onPointerEnter: precarregar,
    onPointerDown: precarregar,
    onFocus: precarregar,
  };
}
