/**
 * Destinos da busca que abrem dentro do Leitor, já tipados no core
 * (Lote 5): versículo e comentário. Texto antigo salvo é lido por
 * `decodeDestinoLegado` antes de chegar aqui.
 */

import type { DaletDestino } from '../core/destinos';

export type DestinoLeitor = Extract<
  DaletDestino,
  { tipo: 'versiculo' } | { tipo: 'comentario' } | { tipo: 'ferramenta-estudo' }
>;

export function parseDestinoLeitor(
  destino: DaletDestino | undefined | null,
): DestinoLeitor | null {
  if (!destino) return null;
  return destino.tipo === 'versiculo' || destino.tipo === 'comentario' ||
    destino.tipo === 'ferramenta-estudo'
    ? destino
    : null;
}
