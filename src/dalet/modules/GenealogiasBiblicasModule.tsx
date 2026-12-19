import { useCallback, useMemo, useState } from 'react';
import { GenealogyWorkspaceView } from '../genealogies/GenealogyWorkspaceView';
import { createGenealogyProvider } from '../genealogies/genealogyProvider';
import type { GenealogyHostBridge } from '../genealogies/contracts';
import { abrirVersiculo } from '../core/destinos';
import {
  JanelaVersiculoFlutuante,
  type ReferenciaJanelaVersiculo,
} from '../components/JanelaVersiculoFlutuante';
import {
  guardarRetornoRevista,
  lerEstadoRevista,
} from '../components/retornoRevista';
import type { BibleTranslationId } from '../services/biblicalTextService';
import type { DaletModuleProps } from '../types/navigation';
import {
  carregarCaderno,
  criarEntrada,
  gravarEntradaNaBase,
  salvarCaderno,
} from '../core/cadernoBase';

/**
 * Adaptador fino do DALET | GENEALOGIAS (lote 1, 19 dez 2026).
 * Referência tocada abre a mesma janela flutuante do versículo
 * do Santuário, sem ponte antiga nem painel de contexto por
 * cima. Ir ao texto completo guarda o retorno exato — publicação,
 * capítulo, rolagem, árvore e personagem — com botão visível
 * no Leitor para voltar ao ponto de leitura.
 */
export default function GenealogiasBiblicasModule({
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createGenealogyProvider(), []);
  const [versiculoAberto, setVersiculoAberto] =
    useState<ReferenciaJanelaVersiculo | null>(null);

  const hostBridge = useMemo<GenealogyHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, personName }) => {
        setVersiculoAberto({
          bookId,
          bookName,
          chapter,
          verse,
          elementName: personName,
        });
      },
      // Nota de pesquisa do fechamento na base única do
      // Caderno (lote 9), sem segunda base escondida.
      anotarNoCaderno: ({ titulo, corpo, etiqueta }) => {
        try {
          const entrada = criarEntrada({
            tipo: 'anotacao',
            titulo,
            corpo,
            tags: [etiqueta],
            origem: 'genealogias-biblicas',
          });
          return salvarCaderno(gravarEntradaNaBase(carregarCaderno(), entrada));
        } catch {
          return false;
        }
      },
    }),
    [],
  );

  const irAoTextoCompleto = useCallback(
    (referencia: ReferenciaJanelaVersiculo, traducao: BibleTranslationId) => {
      guardarRetornoRevista(
        'genealogias-biblicas',
        'DALET | GENEALOGIAS',
        lerEstadoRevista('dalet-genealogias-estado-v1'),
      );
      onSelectTool({
        id: `gen-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,
        code: 'GEN-REF',
        title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
        category: 'DALET | GENEALOGIAS',
        // "aberta a partir de" é o sinal que o shell usa para não
        // abrir o painel de contexto por cima do texto bíblico.
        summary: `Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,
        availabilityLabel: 'Via DALET | GENEALOGIAS',
        iconName: 'git-fork',
        targetModuleId: 'leitura-biblica',
        contextNotes: [
          `Personagem / Quadro: ${referencia.elementName}`,
          `Referência bíblica selecionada: ${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
        ],
      });
      onNavigateModule(
        'leitura-biblica',
        abrirVersiculo(
          referencia.bookId,
          referencia.chapter,
          referencia.verse,
          traducao,
        ),
      );
      setVersiculoAberto(null);
    },
    [onNavigateModule, onSelectTool],
  );

  return (
    <>
      <GenealogyWorkspaceView
        provider={provider}
        hostBridge={hostBridge}
        initialDestino={initialDestino}
        destinoRequestNonce={destinoRequestNonce}
      />
      {versiculoAberto ? (
        <JanelaVersiculoFlutuante
          referencia={versiculoAberto}
          onFechar={() => setVersiculoAberto(null)}
          onIrTextoCompleto={irAoTextoCompleto}
        />
      ) : null}
    </>
  );
}
