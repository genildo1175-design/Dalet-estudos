import { BIBLICAL_BOOKS } from '../core/biblicalBooks';

/** Regras puras da aba Comentários da Biblioteca (Lote 2, 22 dez 2026). */

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/** "Gênesis 1:1", "gn 1", "João 3" -> livro/capítulo/versículo. */
export function interpretarReferenciaComentario(texto: string): {
  bookId: string;
  chapter: number;
  verse?: number;
} | null {
  const limpo = semAcento(texto);
  const m = limpo.match(/^(.+?)\s+(\d+)(?:\s*[:.]\s*(\d+))?$/);
  if (!m) return null;
  const nome = m[1].trim();
  const nomeBusca = nome === 'salmo' ? 'salmos' : nome;
  const livro = BIBLICAL_BOOKS.find(
    (b) =>
      semAcento(b.name) === nomeBusca ||
      semAcento(b.abbr) === nomeBusca ||
      semAcento(b.name).startsWith(nomeBusca),
  );
  if (!livro) return null;
  const chapter = Math.min(Math.max(1, Number(m[2])), livro.chapters);
  const verse = m[3] ? Math.max(1, Number(m[3])) : undefined;
  return { bookId: livro.id, chapter, verse };
}

