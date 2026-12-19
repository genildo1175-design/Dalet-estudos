import { useCallback, useMemo, useState } from 'react';
import { TabernacleWorkspaceView } from '../tabernacle/TabernacleWorkspaceView';
import { createTabernacleProvider } from '../tabernacle/tabernacleProvider';
import type { TabernacleHostBridge } from '../tabernacle/contracts';
import { abrirVersiculo } from '../core/destinos';
import {
  JanelaVersiculoFlutuante,
  type ReferenciaJanelaVersiculo,
} from '../components/JanelaVersiculoFlutuante';
import type { DaletModuleProps } from '../types/navigation';
import {
  guardarRetornoRevista,
  lerEstadoRevista,
} from '../components/retornoRevista';
import type { BibleTranslationId } from '../services/biblicalTextService';
import {
  carregarCaderno,
  criarEntrada,
  gravarEntradaNaBase,
  salvarCaderno,
} from '../core/cadernoBase';

/**
 * Adaptador fino do micronúcleo independente Tabernáculo e Templo.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function TabernaculoTemploModule({
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createTabernacleProvider(), []);
  // Referência tocada abre a janela flutuante do versículo sobre a
  // página (pedido de Genildo, 18 dez 2026, 23:44), sem sair dela.
  const [versiculoAberto, setVersiculoAberto] =
    useState<ReferenciaJanelaVersiculo | null>(null);

  const hostBridge = useMemo<TabernacleHostBridge>(
    () => ({
      openVerseInReader: (payload) => {
        setVersiculoAberto(payload);
      },
      // Nota de pesquisa do fechamento editorial na base única
      // do Caderno (lote 6), sem segunda base escondida.
      anotarNoCaderno: ({ titulo, corpo, etiqueta }) => {
        try {
          const entrada = criarEntrada({
            tipo: 'anotacao',
            titulo,
            corpo,
            tags: [etiqueta],
            origem: 'tabernaculo-templo',
          });
          return salvarCaderno(gravarEntradaNaBase(carregarCaderno(), entrada));
        } catch {
          return false;
        }
      },
    }),
    [],
  );

  // "Ir ao texto completo" da janela: aí sim troca de tela, com o
  // destino tipado livro/capítulo/versículo na tradução escolhida
  // na janela e retorno exato ao ponto de leitura (lote 1 de
  // Genealogias, 19 dez 2026).
  const irAoTextoCompleto = useCallback(
    (referencia: ReferenciaJanelaVersiculo, traducao: BibleTranslationId) => {
    const { bookId, bookName, chapter, verse, elementName } = referencia;
    guardarRetornoRevista(
      'tabernaculo-templo',
      'DALET | SANTUÁRIO',
      lerEstadoRevista('dalet-santuario-estado-v1'),
    );
    // Dentro da tela cheia da animação, sair dela antes de trocar
    // de tela: senão o Leitor abre atrás da cena cheia.
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    onSelectTool({
      id: `tab-ref-${bookName}-${chapter}-${verse}`,
      code: 'TAB-REF',
      title: `${bookName} ${chapter}:${verse}`,
      category: 'Tabernáculo e Templo',
      // "aberta a partir de" é o sinal que o shell usa para não
      // abrir o painel de contexto por cima do texto bíblico.
      summary: `Passagem aberta a partir de "${elementName}" no Leitor Bíblico.`,
      availabilityLabel: 'Via Tabernáculo e Templo',
      iconName: 'landmark',
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Elemento / Estrutura: ${elementName}`,
        `Referência bíblica selecionada: ${bookName} ${chapter}:${verse}`,
      ],
    });
    // Destino tipado com livro, capítulo e versículo: sem ele o
    // Leitor abria na última posição salva, não na passagem tocada
    // (print de Genildo, 18 dez 2026, 23:06). O Leitor rola até o
    // versículo ao receber o destino.
    onNavigateModule(
      'leitura-biblica',
      abrirVersiculo(bookId, chapter, verse, traducao),
    );
    setVersiculoAberto(null);
    },
    [onNavigateModule, onSelectTool],
  );

  return (
    <>
      <TabernacleWorkspaceView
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
