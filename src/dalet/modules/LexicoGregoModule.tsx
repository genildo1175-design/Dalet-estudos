import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador: Léxico Grego não é mais página própria; mora como camada
 * do Dicionário Strong. Quem tinha a tela antiga salva cai na
 * bancada, na camada certa.
 */
export default function LexicoGregoModule({ selectedTool, onSelectTool, onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    const termo = selectedTool?.code && !selectedTool.code.startsWith('camada:')
      ? selectedTool.code
      : '';
    onSelectTool({
      id: 'camada-lexico-grego-redirecionamento',
      code: termo ? `camada:lexico-grego:${termo}` : 'camada:lexico-grego',
      title: 'Léxico Grego',
      category: 'Dicionário Strong · Léxico Grego',
      summary: 'Léxico Grego como camada do Dicionário Strong.',
      availabilityLabel: 'Dicionário Strong',
      iconName: 'lexicon',
      targetModuleId: 'dicionario-strong',
      contextNotes: [],
    });
    onNavigateModule('dicionario-strong');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
