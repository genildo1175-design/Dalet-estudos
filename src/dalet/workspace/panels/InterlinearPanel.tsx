/** Adaptador de painel: Bíblia Interlinear existente, no contexto do painel. */
import BibliaInterlinearModule from '../../modules/BibliaInterlinearModule';
import { panelModuleProps, type PanelToolProps } from './panelTipos';

export default function InterlinearPanel(props: PanelToolProps) {
  return (
    <BibliaInterlinearModule
      {...panelModuleProps(props, 'biblia-interlinear')}
      panelContext={props.context}
    />
  );
}
