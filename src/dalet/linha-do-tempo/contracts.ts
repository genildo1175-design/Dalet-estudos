/**
 * Contratos puros da Linha do Tempo do Dalet Estudos.
 *
 * Pasta isolada do núcleo (core), do Atlas, do Leitor e do banco:
 * nada aqui importa de fora de `linha-do-tempo/`. A comunicação com o
 * resto do aplicativo acontece só pelas props que o adaptador
 * (modules/CronologiaBiblicaModule.tsx) entrega à vista.
 */

export type CertezaData = 'firme' | 'cerca-de' | 'debatida' | 'sem-datacao';

export const ROTULO_CERTEZA: Record<CertezaData, string> = {
  firme: 'Data firme',
  'cerca-de': 'Data aproximada',
  debatida: 'Data debatida',
  'sem-datacao': 'Sem datação histórica',
};

export type ModeloLinhaTempo = 'mapa' | 'perspectiva';

export interface EraTempo {
  id: string;
  ordem: number;
  titulo: string;
  periodo: string;
  resumo: string;
  /** Motivo da ilustração esquemática própria (SVG), sem imagem externa. */
  motivo: string;
  cor: string;
  /** História da igreja: fonte histórica e perspectiva declaradas. */
  fonteHistorica?: boolean;
}

export interface ReferenciaBiblica {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

export interface LugarEvento {
  nome: string;
  lat?: number;
  lon?: number;
}

export interface EventoTempo {
  id: string;
  eraId: string;
  titulo: string;
  /** Ex.: "cerca de 1446 ou 1260 a.C." — sempre "cerca de" quando aproximada. */
  data: string;
  certeza: CertezaData;
  /** Só para ordenar (negativo = a.C.). Não é afirmação de data exata. */
  anoOrdem: number;
  resumo: string;
  detalhe: string;
  /** Detalhe completo e curiosidades do evento, sem resumo cortado. */
  curiosidades?: string;
  pessoas: string[];
  lugares: LugarEvento[];
  referencias: ReferenciaBiblica[];
  /** Quem governava / o que acontecia ao mesmo tempo. */
  simultaneo?: string;
  guerra?: string;
  profecia?: string;
  /** Rota do mapa do Atlas ligada a este evento, quando houver. */
  rotaId?: string;
  fonteHistorica?: boolean;
}

/** Ponte com o hospedeiro: a vista só conhece esta intenção. */
export interface PonteLinhaTempo {
  abrirVersiculo: (referencia: ReferenciaBiblica, tituloEvento: string) => void;
  /**
   * O mapa é um só: o do Atlas (MapLibre, Mapa/Relevo/Satélite),
   * entregue pelo adaptador já com as 17 eras e a animação da rota.
   * A pasta isolada não importa o Atlas nem duplica motor de mapa;
   * só pede era/rota e recebe o elemento pronto do hospedeiro.
   */
  renderMapa?: (pedido: PedidoMapaTempo) => unknown;
  /** Avisa o hospedeiro da era escolhida, para sincronizar o mapa. */
  aoEscolherEra?: (eraId: string) => void;
  /**
   * Botão de anotações do card (pedido de Genildo, 18 dez 2026):
   * o hospedeiro compõe a imagem do card e cria a anotação no
   * Caderno — a pasta isolada não conhece o Caderno.
   */
  anotarCard?: (evento: EventoTempo) => void;
  /**
   * Controles da música da História (pedido de Genildo, 18 dez
   * 2026, 15:20): o hospedeiro entrega o grupo pronto — parar/
   * continuar, as três faixas, volume e crédito — para a vista
   * encaixar na barra de baixo dos cards, do lado esquerdo, sem
   * barra extra em cima do painel. A pasta isolada não conhece o
   * serviço de música.
   */
  renderControlesMusica?: () => unknown;
  /**
   * Botão "Pesquisa por IA" em cada card aberto (pedido de
   * Genildo, 18 dez 2026): o hospedeiro chama a rota de IA do
   * servidor com o contexto do evento; a pasta isolada não
   * conhece rede, chave nem provedor.
   */
  pesquisarIa?: (evento: EventoTempo) => Promise<RespostaPesquisaIa>;
}

/** Resposta do botão "Pesquisa por IA" do assunto aberto. */
export interface RespostaPesquisaIa {
  titulo: string;
  resposta: string;
  pontos: string[];
  limites: string;
  selo: string;
  /** Só fontes realmente consultadas pelo servidor nesta resposta. */
  fontes: Array<{ titulo: string; url: string }>;
}

export interface PedidoMapaTempo {
  eraId: string;
  rotaId: string | null;
  nonce: number;
  /** Era escolhida no controle do mapa, de volta para o filtro. */
  onEraSelecionada?: (eraId: string) => void;
}

export interface LinhaDoTempoProps {
  ponte: PonteLinhaTempo;
  /** Chegada vinda do mapa do texto/Atlas: abre no Mapa, nesta era/rota. */
  chegadaEraId?: string | null;
  chegadaRotaId?: string | null;
  /** Destino da busca universal `evento:<id>` (ids antigos incluídos). */
  destinoEventoId?: string | null;
  destinoNonce?: number;
}
