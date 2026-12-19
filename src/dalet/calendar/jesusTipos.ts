import type { NivelEvidencia } from './SeloEvidencia';
import type { ReferenciaSimbolo } from './simbolosTipos';

/**
 * Tipos das Publicações VI e VII — Jesus e as festas e o
 * calendário no ministério (lote 8, 19 dez 2026). Cada
 * conexão carrega o selo de evidência; a natureza da relação
 * (cumprimento explícito, tipologia, alusão, interpretação ou
 * hipótese) é declarada linha a linha, sem apresentar todas
 * as festas como cumprimento cronológico declarado no NT.
 */

export type ReferenciaJesus = ReferenciaSimbolo;

export type NaturezaRelacao =
  | 'cumprimento-explicito'
  | 'correspondencia-tipologica'
  | 'alusao-literaria'
  | 'interpretacao-teologica'
  | 'hipotese-escatologica'
  | 'hipotese-historica';

export const ROTULOS_NATUREZA: Record<NaturezaRelacao, string> = {
  'cumprimento-explicito': 'Cumprimento explícito',
  'correspondencia-tipologica': 'Correspondência tipológica',
  'alusao-literaria': 'Alusão literária',
  'interpretacao-teologica': 'Interpretação teológica',
  'hipotese-escatologica': 'Hipótese escatológica',
  'hipotese-historica': 'Hipótese histórica',
};

export interface ConexaoJesus {
  texto: string;
  natureza: NaturezaRelacao;
  nivel: NivelEvidencia;
  referencias: ReferenciaJesus[];
}

/** Linha da tabela comparativa sombra × realidade (Publicação VI). */
export interface LinhaSombraRealidade {
  id: string;
  festa: string;
  /** O que a festa/rito era no Antigo Testamento. */
  sombra: string;
  /** O que o Novo Testamento diz, sem forçar. */
  realidade: string;
  /** O que o texto NÃO afirma — limite honesto da linha. */
  limite: string;
  conexoes: ConexaoJesus[];
}

/** Artigo de aprofundamento (Colossenses 2, Hebreus 8–10 etc.). */
export interface ArtigoJesus {
  id: string;
  titulo: string;
  chamada: string;
  paragrafos: string[];
  conexoes: ConexaoJesus[];
}

/** Presença de um evangelista num evento do ministério. */
export interface PresencaEvangelho {
  evangelho: 'Mateus' | 'Marcos' | 'Lucas' | 'João';
  /** Referência clicável, ou null quando o evangelista não registra. */
  referencia: ReferenciaJesus | null;
  nota: string;
}

/** Evento da cronologia das festas no ministério (Publicação VII). */
export interface EventoMinisterio {
  id: string;
  titulo: string;
  festa: string;
  /** Momento no ministério, com a incerteza declarada. */
  quando: string;
  resumo: string;
  presencas: PresencaEvangelho[];
  conexoes: ConexaoJesus[];
}
