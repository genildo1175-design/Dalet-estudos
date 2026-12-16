/**
 * Adaptador de painel: Pesquisa Avançada existente. A consulta só é
 * semeada quando outra ferramenta pede (ou pela palavra em estudo);
 * trocar de versículo no Leitor não apaga a pesquisa em andamento.
 */
import { useState } from 'react';
import PesquisaAvancadaModule from '../../modules/PesquisaAvancadaModule';
import { panelModuleProps, type PanelToolProps } from './panelTipos';
import { abrirBusca } from '../../core/destinos';

export default function PesquisaAvancadaPanel(props: PanelToolProps) {
  const [initial] = useState(() => {
    const term =
      props.seed?.term ??
      props.seed?.strongCode ??
      props.context.word ??
      props.context.strongCode;
    return term ? abrirBusca(term) : null;
  });
  const seedDestino = props.seed
    ? abrirBusca(props.seed.term ?? props.seed.strongCode ?? '')
    : initial;
  return (
    <PesquisaAvancadaModule
      {...panelModuleProps(props, 'pesquisa-avancada', {
        initialDestino: seedDestino,
        destinoRequestNonce: props.seed?.nonce ?? 0,
      })}
    />
  );
}
