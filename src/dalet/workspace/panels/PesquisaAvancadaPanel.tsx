/**
 * Adaptador de painel: Pesquisa Avançada existente. A consulta só é
 * semeada quando outra ferramenta pede (ou pela palavra em estudo);
 * trocar de versículo no Leitor não apaga a pesquisa em andamento.
 */
import { useState } from 'react';
import PesquisaAvancadaModule from '../../modules/PesquisaAvancadaModule';
import { panelModuleProps, type PanelToolProps } from './panelTipos';

export default function PesquisaAvancadaPanel(props: PanelToolProps) {
  const [initial] = useState(() => {
    const term =
      props.seed?.term ??
      props.seed?.strongCode ??
      props.context.word ??
      props.context.strongCode;
    return term ? `q:${encodeURIComponent(term)}` : null;
  });
  const seedSection = props.seed
    ? `q:${encodeURIComponent(
        props.seed.term ?? props.seed.strongCode ?? '',
      )}`
    : initial;
  return (
    <PesquisaAvancadaModule
      {...panelModuleProps(props, 'pesquisa-avancada', {
        initialSectionId: seedSection,
        sectionRequestNonce: props.seed?.nonce ?? 0,
      })}
    />
  );
}
