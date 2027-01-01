import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador: quem tinha a tela antiga de Exegese salva cai na
 * bancada única, na camada Método.
 */
export default function ExegeseModule({ onSelectTool, onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    onSelectTool({
      id: 'camada-metodo-redirecionamento',
      code: 'camada:metodo',
      title: 'Método de exegese',
      category: 'Exegese e Hermenêutica · Método',
      summary: 'Método como camada da bancada de exegese.',
      availabilityLabel: 'Exegese e Hermenêutica',
      iconName: 'compass',
      targetModuleId: 'laboratorio-exegese',
      contextNotes: [],
    });
    onNavigateModule('laboratorio-exegese');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
