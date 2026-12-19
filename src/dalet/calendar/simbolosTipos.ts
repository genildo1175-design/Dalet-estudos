import type { NivelEvidencia } from './SeloEvidencia';

/**
 * Tipos da Publicação V — símbolos das festas (lote 7,
 * 19 dez 2026). Cada símbolo nas oito dimensões combinadas
 * com Genildo e cada conexão da rede com selo de evidência.
 */

export interface ReferenciaSimbolo {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

export const r = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): ReferenciaSimbolo => ({ bookId, bookName, chapter, verse, rotulo });

export interface DimensaoSimbolo {
  titulo: string;
  texto: string;
}

export interface ConexaoSimbolo {
  /** id do símbolo ligado na rede. */
  para: string;
  texto: string;
  nivel: NivelEvidencia;
  referencias: ReferenciaSimbolo[];
}

export interface SimboloFesta {
  id: string;
  nome: string;
  original: string;
  transliteracao: string;
  festas: string;
  /** Ficha correspondente no módulo Simbolismo, quando existe. */
  simbolismo?: string;
  dimensoes: DimensaoSimbolo[];
  conexoes: ConexaoSimbolo[];
}

export const TITULOS_DIMENSOES = [
  'Função original',
  'No Antigo Testamento',
  'Nos profetas',
  'Nos Evangelhos',
  'Nas cartas apostólicas',
  'Em Apocalipse',
  'Relações cristológicas possíveis',
  'Explícito × interpretação posterior',
] as const;

export function dimensoes(
  textos: [string, string, string, string, string, string, string, string],
): DimensaoSimbolo[] {
  return TITULOS_DIMENSOES.map((titulo, indice) => ({
    titulo,
    texto: textos[indice],
  }));
}
