/**
 * Estado da janela "Palavra na Bíblia" (lupa concordância do
 * Leitor) fora do LeituraBiblicaModule, que precisa ficar abaixo de
 * ~90 KB para a publicação pelo conector continuar funcionando.
 * A janela em si é preguiçosa (PalavraNaBibliaSheet); este gancho é
 * leve e só guarda abertura, montagem e o "voltar às ocorrências".
 */

import { useCallback, useEffect, useState } from 'react';
import type { BibleTranslationId } from '../services/biblicalTextService';

export interface PalavraAbertura {
  nonce: number;
  /** Null = reabrir guardada, sem mexer em consulta/tradução. */
  consulta: string | null;
  traducao: BibleTranslationId | null;
}

export interface PalavraNaBibliaEstado {
  open: boolean;
  montada: boolean;
  abertura: PalavraAbertura;
  voltarPalavra: string | null;
  abrir: (consulta?: string) => void;
  reabrir: () => void;
  fechar: () => void;
  guardarVoltar: (palavra: string) => void;
  descartarVoltar: () => void;
}

export function usePalavraNaBiblia(
  traducaoAtual: BibleTranslationId,
): PalavraNaBibliaEstado {
  const [open, setOpen] = useState(false);
  // Continua montada depois da primeira abertura para guardar
  // palavra, lista e rolagem da janela.
  const [montada, setMontada] = useState(false);
  const [abertura, setAbertura] = useState<PalavraAbertura>({
    nonce: 0,
    consulta: '',
    traducao: null,
  });
  const [voltarPalavra, setVoltarPalavra] = useState<string | null>(null);

  // Abertura nova: consulta (vazia pela lupa) e a tradução que a
  // pessoa está lendo.
  const abrir = useCallback(
    (consulta = '') => {
      setAbertura({ nonce: Date.now(), consulta, traducao: traducaoAtual });
      setMontada(true);
      setOpen(true);
      setVoltarPalavra(null);
    },
    [traducaoAtual],
  );

  return {
    open,
    montada,
    abertura,
    voltarPalavra,
    abrir,
    reabrir: () => {
      setAbertura({ nonce: Date.now(), consulta: null, traducao: null });
      setMontada(true);
      setOpen(true);
      setVoltarPalavra(null);
    },
    fechar: () => setOpen(false),
    guardarVoltar: (palavra) => {
      setOpen(false);
      setVoltarPalavra(palavra);
    },
    descartarVoltar: () => setVoltarPalavra(null),
  };
}

/** Ctrl/Cmd+K na web abre a concordância, como a lupa do cabeçalho. */
export function useCtrlKPalavraNaBiblia(abrir: () => void): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        if (!window.matchMedia('(min-width: 1024px)').matches) return;
        event.preventDefault();
        abrir();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abrir]);
}
