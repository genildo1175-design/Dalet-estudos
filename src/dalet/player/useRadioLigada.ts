import { useSyncExternalStore } from 'react';
import { assinarRadio, estadoRadio } from './radioDalet';

/**
 * Estado vivo da Rádio para os botões flutuantes do canto
 * inferior direito (correção 27 dez 2026, print do PC): com a
 * rádio ligada, o miniplayer ocupa o canto e os botões de
 * retorno/topo sobem para logo acima dele, sem ficar
 * inclicáveis por baixo. Desligada, voltam ao canto de sempre.
 */
export function useRadioLigada(): boolean {
  return useSyncExternalStore(
    assinarRadio,
    () => estadoRadio().ligada,
    () => false,
  );
}

/** Altura do canto: miniplayer (bottom-20/lg:bottom-5) + folga. */
export function classeAcimaDaRadio(radioLigada: boolean): string {
  return radioLigada
    ? 'bottom-[10.25rem] lg:bottom-[6.5rem]'
    : 'bottom-24 lg:bottom-8';
}
