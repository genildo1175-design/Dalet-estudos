/**
 * Folha da busca universal: no celular sobe de baixo para cima; na
 * web é janela sem borrão (popup arrastável, gaveta ou tela cheia),
 * pela mesma casca das outras telas. É o que a lupa abre — em vez de
 * só trocar de página como antes.
 */

import { abrirBusca } from '../core/destinos';
import type { DaletDestino } from '../core/destinos';
import { useModoApp } from '../core/modoApp';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { ASSISTANT_PREFILL_KEY } from '../assistant/contracts';
import type { ReactNode } from 'react';
import type { DaletModuleId } from '../types/navigation';
import { BuscaUniversalView } from './BuscaUniversalView';
import type { BuscaChip } from './buscaUniversalService';
import type { BuscaDestino } from './buscaTipos';

export interface BuscaUniversalSheetProps {
  isOpen: boolean;
  onClose: () => void;
  consultaInicial?: string;
  onNavigateModule: (moduleId: DaletModuleId, destino?: DaletDestino) => void;
  /**
   * Destino dentro da tela atual (Leitor abrindo versículo sem sair
   * da leitura). Devolva true se tratou; senão navega normal.
   */
  onDestinoLocal?: (destino: BuscaDestino) => boolean;
  /** Painel de resposta à pergunta, composto pela entrada (Leitor). */
  renderRespostaPergunta?: (
    pergunta: string,
    responderAgora: number,
    aoResponder: (pergunta: string) => void,
  ) => ReactNode;
}

export function BuscaUniversalSheet({
  isOpen,
  onClose,
  consultaInicial = '',
  onNavigateModule,
  onDestinoLocal,
  renderRespostaPergunta,
}: BuscaUniversalSheetProps) {
  const { modo } = useModoApp();
  const abrirDestino = (destino: BuscaDestino) => {
    onClose();
    if (onDestinoLocal?.(destino)) return;
    onNavigateModule(destino.moduleId, destino.destino);
  };

  const perguntarIA = (consulta: string) => {
    try {
      window.localStorage.setItem(ASSISTANT_PREFILL_KEY, consulta);
    } catch {
      // Sem localStorage, abre o Assistente mesmo assim.
    }
    onClose();
    onNavigateModule('assistente-investigacao');
  };

  const verTodosEspecializado = (chip: BuscaChip, consulta: string) => {
    onClose();
    if (chip === 'biblia') {
      onNavigateModule('pesquisa-avancada', abrirBusca(consulta));
    } else if (chip === 'original') {
      onNavigateModule('dicionario-strong', abrirBusca(consulta));
    }
  };

  return (
    <DaletBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Buscar no Dalet"
      subtitle={
        modo === 'simples'
          ? 'Bíblia, pessoas, Biblioteca e suas notas — o avançado aparece como convite ao Modo Estudo'
          : 'Bíblia, original, pessoas, lugares, Biblioteca, comentários e suas notas'
      }
      size="lg"
      defaultExpanded
      ariaLabel="Busca universal do Dalet Estudos"
      contentClassName="p-4 sm:p-5"
    >
      {isOpen && (
        <BuscaUniversalView
          consultaInicial={consultaInicial}
          onAbrirDestino={abrirDestino}
          onPerguntarIA={perguntarIA}
          onVerTodosEspecializado={verTodosEspecializado}
          renderRespostaPergunta={renderRespostaPergunta}
        />
      )}
    </DaletBottomSheet>
  );
}
