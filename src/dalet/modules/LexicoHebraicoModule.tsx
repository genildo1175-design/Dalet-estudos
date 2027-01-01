import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador: Léxico Hebraico não é mais página própria; mora como camada
 * do Dicionário Strong. Quem tinha a tela antiga salva cai na
 * bancada, na camada certa.
 */
export default function LexicoHebraicoModule({ selectedTool, onSelectTool, onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    const termo = selectedTool?.code && !selectedTool.code.startsWith('camada:')
      ? selectedTool.code
      : '';
    onSelectTool({
      id: 'camada-lexico-hebraico-redirecionamento',
      code: termo ? `camada:lexico-hebraico:${termo}` : 'camada:lexico-hebraico',
      title: 'Léxico Hebraico',
      category: 'Dicionário Strong · Léxico Hebraico',
      summary: 'Léxico Hebraico como camada do Dicionário Strong.',
      availabilityLabel: 'Dicionário Strong',
      iconName: 'scroll',
      targetModuleId: 'dicionario-strong',
      contextNotes: [],
    });
    onNavigateModule('dicionario-strong');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
