import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Grego Bíblico não é mais página própria: aprender a língua mora
 * no Laboratório de Idiomas e analisar o texto mora na Bíblia
 * Interlinear. Este adaptador só recebe quem tinha a tela antiga
 * salva e leva à porta única, sem duplicar assunto.
 */
export default function GregoBiblicoModule({ onNavigateModule }: DaletModuleProps) {
  useEffect(() => {
    onNavigateModule('laboratorio-idiomas');
  }, [onNavigateModule]);
  return null;
}
