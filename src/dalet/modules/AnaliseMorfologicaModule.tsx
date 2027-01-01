import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Análise Morfológica não é mais página própria: mora como camada da Bíblia
 * Interlinear. Este adaptador só recebe quem tinha a tela antiga
 * salva e leva à bancada, na camada certa.
 */
export default function AnaliseMorfologicaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
}: DaletModuleProps) {
  useEffect(() => {
    onSelectTool({
      id: 'camada-morfologia-redirecionamento',
      code: selectedTool?.code && !selectedTool.code.startsWith('camada:')
        ? `camada:morfologia:${selectedTool.code}`
        : 'camada:morfologia',
      title: selectedTool?.title ?? 'Morfologia',
      category: 'Bíblia Interlinear · Morfologia',
      summary: 'Morfologia como camada da Bíblia Interlinear.',
      availabilityLabel: 'Bíblia Interlinear',
      iconName: 'sliders',
      targetModuleId: 'biblia-interlinear',
      contextNotes: [],
    });
    onNavigateModule('biblia-interlinear');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
