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
  pessoas: string[];
  lugares: LugarEvento[];
  referencias: ReferenciaBiblica[];
  /** Quem governava / o que acontecia ao mesmo tempo. */
  simultaneo?: string;
  guerra?: string;
  profecia?: string;
  /** Rota do mapa dinâmico ligada a este evento, quando houver. */
  rotaId?: string;
  fonteHistorica?: boolean;
}

export type TrechoRota = 'terra' | 'mar';

export interface ParadaRota {
  nome: string;
  lat: number;
  lon: number;
  referencia: ReferenciaBiblica;
  nota: string;
  /** Como se chega a esta parada a partir da anterior. */
  trecho: TrechoRota;
  principal?: boolean;
}

export interface RotaTempo {
  id: string;
  titulo: string;
  subtitulo: string;
  cor: string;
  /** Rota tradicional/debatida declarada na tela quando for o caso. */
  selo?: string;
  paradas: ParadaRota[];
}

/** Ponte com o hospedeiro: a vista só conhece esta intenção. */
export interface PonteLinhaTempo {
  abrirVersiculo: (referencia: ReferenciaBiblica, tituloEvento: string) => void;
}

export interface LinhaDoTempoProps {
  ponte: PonteLinhaTempo;
  /** Destino da busca universal `evento:<id>` (ids antigos incluídos). */
  destinoEventoId?: string | null;
  destinoNonce?: number;
}
