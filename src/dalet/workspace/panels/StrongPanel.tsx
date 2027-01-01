/**
 * Adaptador de painel: Dicionário Strong existente.
 * Ligação com o texto (21 dez 2026): palavra/Strong clicados no
 * texto principal abrem o verbete aqui, mesmo com a Ficha da
 * Palavra aberta em outro painel. Clicar outro versículo sem
 * palavra mantém o verbete em leitura. O destino é memorizado:
 * antes, objeto novo a cada desenho reexecutava o efeito do
 * módulo e resetava a busca digitada no painel.
 */
import { useMemo } from 'react';
import {
  moduloDoRegistro,
  panelModuleProps,
  type PanelToolProps,
} from './panelTipos';

const DicionarioStrongModule = moduloDoRegistro('dicionario-strong');
import { abrirBusca, abrirStrong } from '../../core/destinos';

export default function StrongPanel(props: PanelToolProps) {
  const code = props.seed?.strongCode ?? props.context.strongCode;
  const term = props.seed?.term ?? props.context.word;
  const destino = useMemo(
    () =>
      code ? abrirStrong(code) : term ? abrirBusca(term) : null,
    [code, term],
  );
  return (
    <DicionarioStrongModule
      {...panelModuleProps(props, 'dicionario-strong', {
        initialDestino: destino,
        destinoRequestNonce: props.seed?.nonce ?? props.context.revision,
      })}
    />
  );
}
