/**
 * Adaptador de painel: DALET | NOMES existente (21 dez 2026),
 * o mesmo módulo da revista em História → Nomes bíblicos, sem
 * cópia nem base duplicada. Versículo tocado vai ao Leitor
 * principal e Strong/Povos/Atlas abrem pelos destinos do painel
 * (tradução em `panelTipos.ts`).
 */
import DicionarioNomesModule from '../../modules/DicionarioNomesModule';
import { panelModuleProps, type PanelToolProps } from './panelTipos';
import { abrirPorId } from '../../core/destinos';

export default function NomesPanel(props: PanelToolProps) {
  return (
    <DicionarioNomesModule
      {...panelModuleProps(props, 'dicionario-nomes', {
        initialDestino: props.seed?.nomeId
          ? abrirPorId('nome', props.seed.nomeId)
          : null,
        destinoRequestNonce: props.seed?.nonce ?? 0,
      })}
    />
  );
}
