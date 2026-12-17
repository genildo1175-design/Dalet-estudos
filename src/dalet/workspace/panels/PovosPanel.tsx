/**
 * Adaptador de painel: "Povos do mundo" (17 dez 2026). Monta a
 * vista estreita da mesma base dos 15 povos recebendo o contexto
 * do painel — sincronizado com o texto principal, salvo escolha
 * do usuário — como as outras ferramentas do catálogo. Versículo
 * tocado na ficha volta ao Principal pela política do painel.
 */
import { PovosDoMundoPanelView } from '../../civilizations/PovosDoMundoPanelView';
import type { PanelToolProps } from './panelTipos';

export default function PovosPanel(props: PanelToolProps) {
  return (
    <PovosDoMundoPanelView
      contextBookId={props.context.bookId}
      contextChapter={props.context.chapter}
      contextLabel={props.contextLabel}
      onJumpToReference={props.onJumpToReference}
    />
  );
}
