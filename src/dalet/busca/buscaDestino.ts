/**
 * Leitura dos destinos da busca que abrem dentro do Leitor:
 * `ref:<bookId>:<cap>:<vers|0>:<ARC|CVC>` e
 * `comentario:<authorId>:<bookId>:<cap>:<vers>`.
 */

export type DestinoLeitor =
  | {
      tipo: 'ref';
      bookId: string;
      chapter: number;
      verse?: number;
      edition: 'ARC' | 'CVC';
    }
  | {
      tipo: 'comentario';
      authorId: string;
      bookId: string;
      chapter: number;
      verse?: number;
    };

export function parseDestinoLeitor(
  sectionId: string | undefined,
): DestinoLeitor | null {
  if (!sectionId) return null;
  const partes = sectionId.split(':');
  if (partes[0] === 'ref' && partes.length >= 5) {
    return {
      tipo: 'ref',
      bookId: partes[1],
      chapter: Math.max(1, Number(partes[2]) || 1),
      verse: Number(partes[3]) || undefined,
      edition: partes[4] === 'CVC' ? 'CVC' : 'ARC',
    };
  }
  if (partes[0] === 'comentario' && partes.length >= 5) {
    return {
      tipo: 'comentario',
      authorId: partes[1],
      bookId: partes[2],
      chapter: Math.max(1, Number(partes[3]) || 1),
      verse: Number(partes[4]) || undefined,
    };
  }
  return null;
}
