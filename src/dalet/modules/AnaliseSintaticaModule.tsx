import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Análise Sintática não é mais página própria: mora como camada da Bíblia
 * Interlinear. Este adaptador só recebe quem tinha a tela antiga
 * salva e leva à bancada, na camada certa.
 */
export default function AnaliseSintaticaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
}: DaletModuleProps) {
  useEffect(() => {
    onSelectTool({
      id: 'camada-sintaxe-redirecionamento',
      code: selectedTool?.code && !selectedTool.code.startsWith('camada:')
        ? `camada:sintaxe:${selectedTool.code}`
        : 'camada:sintaxe',
      title: selectedTool?.title ?? 'Sintaxe',
      category: 'Bíblia Interlinear · Sintaxe',
      summary: 'Sintaxe como camada da Bíblia Interlinear.',
      availabilityLabel: 'Bíblia Interlinear',
      iconName: 'git-fork',
      targetModuleId: 'biblia-interlinear',
      contextNotes: [],
    });
    onNavigateModule('biblia-interlinear');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
