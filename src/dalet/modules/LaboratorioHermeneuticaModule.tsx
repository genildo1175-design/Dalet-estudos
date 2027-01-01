import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador: quem tinha a tela antiga de Hermenêutica salva cai na
 * bancada única, na camada Interpretação.
 */
export default function LaboratorioHermeneuticaModule({ onSelectTool, onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    onSelectTool({
      id: 'camada-interpretacao-redirecionamento',
      code: 'camada:interpretacao',
      title: 'Interpretação',
      category: 'Exegese e Hermenêutica · Interpretação',
      summary: 'Interpretação como camada da bancada de exegese.',
      availabilityLabel: 'Exegese e Hermenêutica',
      iconName: 'scale',
      targetModuleId: 'laboratorio-exegese',
      contextNotes: [],
    });
    onNavigateModule('laboratorio-exegese');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
