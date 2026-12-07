import type { BibliotecaBookEntry } from '../data/bibliotecaBiblicaData';
import type { DaletModuleId, DaletToolItem } from '../types/navigation';

export interface BiblicalSelectionPayload {
  book: BibliotecaBookEntry;
  chapter: number;
}

/**
 * Interface independente de integração entre a Biblioteca Bíblica e o Leitor Bíblico.
 * Permite comunicar a intenção de leitura e contexto sem alterar o código interno do Leitor.
 */
export function buildReaderNavigationContext(
  payload: BiblicalSelectionPayload,
): DaletToolItem {
  const { book, chapter } = payload;
  return {
    id: `bib-${book.id}-${chapter}`,
    code: `${book.abbr.toUpperCase()} ${chapter}`,
    title: `${book.name} · Capítulo ${chapter}`,
    category: `${book.testamentLabel} · ${book.libraryCategoryLabel}`,
    summary: `Seleção estrutural preparada na Biblioteca Bíblica: ${book.name} possui ${book.chapters} ${
      book.chapters === 1 ? 'capítulo' : 'capítulos'
    } no cânon bíblico.`,
    availabilityLabel: 'Seleção da Biblioteca',
    iconName: 'book',
    targetModuleId: 'leitura-biblica',
    contextNotes: [
      `Livro ${book.order} de 66 (${book.testamentLabel}).`,
      `Categoria canônica: ${book.libraryCategoryLabel}.`,
      `Capítulo selecionado para leitura: ${chapter} de ${book.chapters}.`,
    ],
  };
}

export interface BibliotecaNavigationAdapter {
  openInReader: (
    payload: BiblicalSelectionPayload,
    navigate: (id: DaletModuleId) => void,
    selectContextTool: (tool: DaletToolItem | null) => void,
  ) => void;
}

export const bibliotecaNavigationAdapter: BibliotecaNavigationAdapter = {
  openInReader(payload, navigate, selectContextTool) {
    const contextTool = buildReaderNavigationContext(payload);
    navigate('leitura-biblica');
    selectContextTool(contextTool);
  },
};
