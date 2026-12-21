import { useMemo } from 'react';
import { CommentaryLibraryView } from '../commentary-library/CommentaryLibraryView';
import { createCommentaryProvider } from '../commentary-library/commentaryProvider';
import type {
  CommentaryBookOption,
  CommentaryHostBridge,
} from '../commentary-library/contracts';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type { DaletModuleProps } from '../types/navigation';
import { CabecalhoRevistaMinhaBiblioteca } from '../minha-biblioteca/MinhaBibliotecaRevista';
import imgRevistaComentarios from '../../assets/images/inicio-hoje-pesquisa-v4.webp';
import '../minha-biblioteca/minha-biblioteca-revista.css';
import '../biblioteca/biblioteca-revista.css';

/**
 * Adaptador fino do micronúcleo independente Biblioteca de Comentários.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou outros módulos.
 */
export default function BibliotecaComentariosModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createCommentaryProvider(), []);

  const books = useMemo<CommentaryBookOption[]>(
    () =>
      BIBLICAL_BOOKS.map((book) => ({
        id: book.id,
        order: book.order,
        name: book.name,
        abbr: book.abbr,
        testament: book.testament,
        chapters: book.chapters,
      })),
    [],
  );

  const hostBridge = useMemo<CommentaryHostBridge>(
    () => ({
      openPassageInReader: ({ bookName, chapter, verse, workTitle }) => {
        onSelectTool({
          id: `com-leitor-${bookName}-${chapter}-${verse}`,
          code: 'COM-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Biblioteca de Comentários',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada a partir da obra "${workTitle}".`,
          availabilityLabel: 'Via Biblioteca de Comentários',
          iconName: 'commentary',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem de estudo: ${bookName} ${chapter}:${verse}`,
            `Obra consultada: ${workTitle}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  // Visual revista digital da Biblioteca (21 dez 2026, mesmo modelo
  // da Minha Biblioteca): cabeçalho editorial e CSS isolado em volta
  // da tela de comentários, sem tocar no micronúcleo nem em função,
  // destino ou dado nenhum.
  return (
    <div className="min-w-0 space-y-6 dalet-mb-revista dalet-bib-revista">
      <CabecalhoRevistaMinhaBiblioteca
        selo="Biblioteca"
        titulo="Comentários"
        imagem={imgRevistaComentarios}
      />
      <CommentaryLibraryView
        books={books}
        provider={provider}
        hostBridge={hostBridge}
        initialDestino={initialDestino}
        destinoRequestNonce={destinoRequestNonce}
      />
    </div>
  );
}
