/** Adaptador de painel: Dicionário Strong existente, semeado pelo pedido. */
import DicionarioStrongModule from '../../modules/DicionarioStrongModule';
import { panelModuleProps, type PanelToolProps } from './panelTipos';

export default function StrongPanel(props: PanelToolProps) {
  const code = props.seed?.strongCode ?? props.context.strongCode;
  const term = props.seed?.term ?? props.context.word;
  return (
    <DicionarioStrongModule
      {...panelModuleProps(props, 'dicionario-strong', {
        initialSectionId: code
          ? `strong:${code}`
          : term
            ? `q:${encodeURIComponent(term)}`
            : null,
        sectionRequestNonce: props.seed?.nonce ?? 0,
      })}
    />
  );
}
