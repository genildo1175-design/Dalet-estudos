import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador: Pesquisa Avançada não é mais página própria; mora como
 * camada da bancada Concordância e Pesquisa, preservando o termo
 * pedido.
 */
export default function PesquisaAvancadaModule({ initialDestino, onSelectTool, onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    onSelectTool({
      id: 'camada-pesquisa-redirecionamento',
      code: 'camada:pesquisa',
      title: 'Pesquisa avançada',
      category: 'Concordância e Pesquisa · Pesquisa',
      summary: 'Pesquisa como camada da bancada de concordância.',
      availabilityLabel: 'Concordância e Pesquisa',
      iconName: 'search',
      targetModuleId: 'concordancia-biblica',
      contextNotes: [],
    });
    onNavigateModule(
      'concordancia-biblica',
      initialDestino?.tipo === 'busca' ? initialDestino : undefined,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
