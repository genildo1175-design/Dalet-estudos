import { useCallback, useMemo, useState } from 'react';
import { NomesWorkspaceView, type NomesHostBridge } from '../nomes/NomesWorkspaceView';
import { abrirPorId, abrirStrong, abrirVersiculo } from '../core/destinos';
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

/**
 * Adaptador fino do DALET | NOMES (lote 1, 21 dez 2026).
 * Referência tocada abre a mesma janela flutuante do versículo
 * das Genealogias; ir ao texto completo guarda o retorno exato
 * (letra, busca, filtro, verbete e rolagem). Strong, Personagens,
 * Povos, Genealogias e Atlas abrem pelos destinos que já existem.
 */
export default function DicionarioNomesModule({
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const [versiculoAberto, setVersiculoAberto] =
    useState<ReferenciaJanelaVersiculo | null>(null);

  const hostBridge = useMemo<NomesHostBridge>(
    () => ({
      openVerse: (referencia, nome) => {
        setVersiculoAberto({
          bookId: referencia.bookId,
          bookName: referencia.bookName,
          chapter: referencia.chapter,
          verse: referencia.verse,
          elementName: nome,
        });
      },
      openStrong: (code) => {
        onNavigateModule('dicionario-strong', abrirStrong(code));
      },
      openVinculo: (vinculo) => {
        if (vinculo.tipo === 'personagem' && vinculo.id) {
          onNavigateModule(
            'enciclopedia-personagens',
            abrirPorId('personagem', vinculo.id),
          );
        } else if (vinculo.tipo === 'povo' && vinculo.id) {
          onNavigateModule('povos-civilizacoes', abrirPorId('povo', vinculo.id));
        } else if (vinculo.tipo === 'genealogias') {
          onNavigateModule('genealogias-biblicas');
        } else if (vinculo.tipo === 'atlas') {
          onNavigateModule('atlas-biblico');
        }
      },
    }),
    [onNavigateModule],
  );

  const irAoTextoCompleto = useCallback(
    (referencia: ReferenciaJanelaVersiculo, traducao: BibleTranslationId) => {
      guardarRetornoRevista(
        'dicionario-nomes',
        'DALET | NOMES',
        lerEstadoRevista('dalet-nomes-estado-v1'),
      );
      onSelectTool({
        id: `nomes-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,
        code: 'NOMES-REF',
        title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
        category: 'DALET | NOMES',
        summary: `Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,
        availabilityLabel: 'Via DALET | NOMES',
        iconName: 'lexicon',
        targetModuleId: 'leitura-biblica',
        contextNotes: [
          `Nome: ${referencia.elementName}`,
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
      <NomesWorkspaceView
        hostBridge={hostBridge}
        initialNomeId={initialDestino?.tipo === 'nome' ? initialDestino.id : null}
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
