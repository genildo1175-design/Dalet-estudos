import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Comparador de Traduções aposentado como página própria (1 jan
 * 2027): era demonstração com capítulos fixos, e a comparação real
 * ARC × CVC, capítulo inteiro, já mora no Leitor em tela dividida.
 * Quem tinha a tela antiga salva cai no Leitor. O conteúdo antigo
 * ficou preservado fora da tela, sem entrada.
 */
export default function ComparadorTraducoesModule({ onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    onNavigateModule('leitura-biblica');
  }, [onNavigateModule]);
  return null;
}
