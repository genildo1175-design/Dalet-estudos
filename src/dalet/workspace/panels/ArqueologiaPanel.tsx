/**
 * Adaptador de painel: Arqueologia Bíblica no Workspace (22 dez
 * 2026). Monta o laboratório de pesquisa enxuto, sem manchete,
 * acompanhando o capítulo em leitura — como as outras ferramentas
 * do catálogo. Versículo tocado volta ao Leitor principal no livro,
 * capítulo e versículo exatos; lugar abre no Atlas existente.
 */
import { LaboratorioSection } from '../../archaeology/LaboratorioSection';
import { abrirCidade, normalizarBookIdCanonico } from '../../core/destinos';
import type { PanelToolProps } from './panelTipos';

export default function ArqueologiaPanel(props: PanelToolProps) {
  return (
    <div className="min-w-0 px-3 py-3">
      <LaboratorioSection
        compact
        contextoCapitulo={{
          bookId: props.context.bookId,
          chapter: props.context.chapter,
          label: props.contextLabel,
        }}
        hostBridge={{
          openVerseInReader: ({ bookId, chapter, verse }) =>
            props.onJumpToReference(
              normalizarBookIdCanonico(bookId),
              chapter,
              verse,
            ),
          openInAtlas: (destino) => {
            if (destino.tipo === 'lugar') props.onOpenAtlas(destino.id);
            else props.onOpenAppModule?.('atlas-biblico', abrirCidade(destino.nome));
          },
        }}
      />
    </div>
  );
}
