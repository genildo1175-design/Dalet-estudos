/**
 * Adaptador de painel: Pesquisa Avançada existente.
 * Ligação com o texto (21 dez 2026): palavra/Strong clicados no
 * texto principal viram a consulta e já executam; clicar outro
 * versículo sem palavra não apaga a pesquisa em andamento.
 * Antes a consulta ficava congelada na abertura do painel. O
 * destino é memorizado para o efeito do módulo não reexecutar
 * a busca a cada desenho do ambiente.
 */
import { useMemo } from 'react';
import {
  moduloDoRegistro,
  panelModuleProps,
  type PanelToolProps,
} from './panelTipos';

const PesquisaAvancadaModule = moduloDoRegistro('pesquisa-avancada');
import { abrirBusca } from '../../core/destinos';

export default function PesquisaAvancadaPanel(props: PanelToolProps) {
  const term =
    props.seed?.term ??
    props.seed?.strongCode ??
    props.context.strongCode ??
    props.context.word;
  const destino = useMemo(
    () => (term ? abrirBusca(term) : null),
    [term],
  );
  return (
    <PesquisaAvancadaModule
      {...panelModuleProps(props, 'pesquisa-avancada', {
        initialDestino: destino,
        destinoRequestNonce: props.seed?.nonce ?? props.context.revision,
      })}
    />
  );
}
