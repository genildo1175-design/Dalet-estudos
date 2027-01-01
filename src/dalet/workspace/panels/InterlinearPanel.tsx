/** Adaptador de painel: Bíblia Interlinear existente, no contexto do painel. */
import type { DaletModuleProps } from '../../types/navigation';
import type { PanelContext } from '../workspaceTipos';
import {
  moduloDoRegistro,
  panelModuleProps,
  type PanelToolProps,
} from './panelTipos';

const BibliaInterlinearModule = moduloDoRegistro<
  DaletModuleProps & { panelContext?: PanelContext }
>('biblia-interlinear');

export default function InterlinearPanel(props: PanelToolProps) {
  return (
    <BibliaInterlinearModule
      {...panelModuleProps(props, 'biblia-interlinear')}
      panelContext={props.context}
    />
  );
}
