/** Adaptador de painel: Dicionário Strong existente, semeado pelo pedido. */
import DicionarioStrongModule from '../../modules/DicionarioStrongModule';
import { panelModuleProps, type PanelToolProps } from './panelTipos';
import { abrirBusca, abrirStrong } from '../../core/destinos';

export default function StrongPanel(props: PanelToolProps) {
  const code = props.seed?.strongCode ?? props.context.strongCode;
  const term = props.seed?.term ?? props.context.word;
  return (
    <DicionarioStrongModule
      {...panelModuleProps(props, 'dicionario-strong', {
        initialDestino: code ? abrirStrong(code) : term ? abrirBusca(term) : null,
        destinoRequestNonce: props.seed?.nonce ?? 0,
      })}
    />
  );
}
