import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { SanctuaryElementDossierPanel } from './SanctuaryElementDossierPanel';
import { TabernacleFloorplanDiagram } from './TabernacleFloorplanDiagram';
import { TabernaculoAnimado } from './TabernaculoAnimado';
import { FiguraDoVerdadeiro } from './FiguraDoVerdadeiro';
import { SacerdocioSacrificios } from './SacerdocioSacrificios';
import { RituaisMateriaisRotina } from './RituaisMateriaisRotina';
import { SalomaoPosExilico } from './SalomaoPosExilico';
import { TemploHerodes } from './TemploHerodes';
import { FechamentoEditorial } from './FechamentoEditorial';
import { SantuarioRevista } from './SantuarioRevista';
import {
  ConstructionHistoryTimeline,
  TempleComparisonTable,
} from './TempleComparisonAndHistoryView';
import { getElementById } from './tabernacleProvider';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import {
  consumirRetornoRevista,
  guardarEstadoRevista,
  lerEstadoRevista,
} from '../components/retornoRevista';
import type {
  SanctuaryElementEntry,
  TabernacleDataProvider,
  TabernacleDatasetSlice,
  TabernacleHostBridge,
} from './contracts';

interface TabernacleWorkspaceViewProps {
  provider: TabernacleDataProvider;
  hostBridge: TabernacleHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

type TabernacleViewMode = 'planta' | 'comparacao' | 'historico';

const CHAVE_ESTADO_SANTUARIO = 'dalet-santuario-estado-v1';

const SECOES_SANTUARIO = [
  { id: 'santuario-sumario', titulo: 'Sumário da publicação' },
  { id: 'santuario-planta', titulo: 'Planta interativa' },
  { id: 'santuario-curiosidades', titulo: 'Curiosidades' },
  { id: 'santuario-sacerdocio', titulo: 'O sacerdócio' },
  { id: 'santuario-enciclopedia-sacrificios', titulo: 'Enciclopédia dos Sacrifícios' },
  { id: 'santuario-rituais', titulo: 'Rituais e cerimônias' },
  { id: 'santuario-materiais', titulo: 'Atlas dos materiais' },
  { id: 'santuario-rotina', titulo: 'Um dia de serviço do sacerdote' },
  { id: 'santuario-herodes-complexo', titulo: 'Templo de Herodes' },
  { id: 'santuario-glossario', titulo: 'Glossário' },
  { id: 'santuario-bibliografia', titulo: 'Bibliografia' },
  { id: 'santuario-conteudo', titulo: 'Conteúdo da revista' },
];

export function TabernacleWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: TabernacleWorkspaceViewProps) {
  const estadoInicialRef = useRef(lerEstadoRevista(CHAVE_ESTADO_SANTUARIO));
  const [viewMode, setViewMode] = useState<TabernacleViewMode>(() => {
    const salvo = estadoInicialRef.current?.viewMode;
    return salvo === 'comparacao' || salvo === 'historico' ? salvo : 'planta';
  });
  const [dataset, setDataset] = useState<TabernacleDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedElement, setSelectedElement] =
    useState<SanctuaryElementEntry | null>(() => {
      const id = estadoInicialRef.current?.selectedElementId;
      return typeof id === 'string' ? (getElementById(id) ?? null) : null;
    });
  const retornoTratadoRef = useRef(false);
  const detalheRef = useRef<HTMLDivElement | null>(null);
  const rolarAoDetalhe = () =>
    requestAnimationFrame(() =>
      detalheRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  // Alvo da busca universal: a recarga não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  // Uma rolagem só (prints da web de Genildo, 19 dez 2026): a
  // área central do aplicativo já rola por dentro
  // (main#dalet-workspace, overflow-y-auto) e a janela também
  // ganhava a barra dela ao lado, prendendo a leitura entre
  // duas rolagens. Enquanto esta página está aberta, a janela
  // fica travada e só a rolagem normal da página anda; ao sair,
  // o estado anterior da janela volta como estava.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const anteriorHtml = html.style.overflowY;
    const anteriorBody = body.style.overflowY;
    html.style.overflowY = 'hidden';
    body.style.overflowY = 'hidden';
    return () => {
      html.style.overflowY = anteriorHtml;
      body.style.overflowY = anteriorBody;
    };
  }, []);

  // Navegação editorial e retorno exato (lote 1 de
  // Genealogias, 19 dez 2026): só navegação nova; conteúdo e
  // funcionalidades do Santuário não mudam. O estado vivo fica
  // guardado para voltar do texto completo no mesmo ponto.
  useEffect(() => {
    guardarEstadoRevista(CHAVE_ESTADO_SANTUARIO, {
      viewMode,
      selectedElementId: selectedElement?.id ?? null,
    });
  }, [viewMode, selectedElement]);

  useEffect(() => {
    if (retornoTratadoRef.current) return;
    retornoTratadoRef.current = true;
    const retorno = consumirRetornoRevista('tabernaculo-templo');
    if (!retorno) return;
    const modo = retorno.estado?.viewMode;
    if (modo === 'planta' || modo === 'comparacao' || modo === 'historico') {
      setViewMode(modo);
    }
    const elementoId = retorno.estado?.selectedElementId;
    if (typeof elementoId === 'string') {
      const elemento = getElementById(elementoId);
      if (elemento) {
        buscaAlvoRef.current = elemento.id;
        setSelectedElement(elemento);
      }
    }
    window.setTimeout(() => {
      document
        .getElementById('dalet-workspace')
        ?.scrollTo({ top: retorno.scrollTop, behavior: 'auto' });
    }, 180);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadTabernacleData({ searchQuery: '', category: 'todas' })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        // Nenhuma ficha antiga aberta por padrão (19 dez 2026):
        // a resposta de cada peça aparece quando o usuário clica
        // nela na planta interativa, sem ocupar a página antes.
        setSelectedElement((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && slice.elements.some((el) => el.id === prev.id)) {
            return slice.elements.find((el) => el.id === prev.id) ?? prev;
          }
          return null;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider]);

  const handleSelectElementById = (id: string) => {
    // Assunto antigo “Altar de Bronze (Holocaustos)” removido
    // (19 dez 2026): o clique no altar da planta não fica sem
    // resposta — vai ao conteúdo correspondente da revista, a
    // Enciclopédia dos Sacrifícios, sem duplicar a ficha antiga.
    if (id === 'altar-bronze') {
      setViewMode('planta');
      window.setTimeout(
        () =>
          document
            .getElementById('santuario-enciclopedia-sacrificios')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        60,
      );
      return;
    }
    const found =
      dataset?.elements.find((el) => el.id === id) ?? getElementById(id);
    if (found) {
      setSelectedElement(found);
      rolarAoDetalhe();
    }
  };

  // Busca universal: `elemento:<id>` abre o dossiê exato do elemento.
  useEffect(() => {
    if (initialDestino?.tipo !== 'elemento') return;
    const id = initialDestino.id;
    if (id === 'altar-bronze') {
      handleSelectElementById(id);
      return;
    }
    const alvo = getElementById(id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSelectedElement(alvo);
    rolarAoDetalhe();
  }, [initialDestino, destinoRequestNonce]);

  const elements = dataset?.elements ?? [];
  // Leve por camadas: só a imagem do assunto aberto e a do próximo.
  useEffect(() => {
    if (!selectedElement || elements.length === 0) return;
    const idx = elements.findIndex((el) => el.id === selectedElement.id);
    const proximo = elements[(idx + 1) % elements.length];
    if (proximo?.didacticImageUrl) {
      const img = new Image();
      img.src = proximo.didacticImageUrl;
    }
  }, [selectedElement, elements]);
  const comparisons = dataset?.comparisons ?? [];
  const historyTimeline = dataset?.historyTimeline ?? [];

  // A animação abre a página (print da web de Genildo, 18 dez
  // 2026, 20:25): cena grande e livre na primeira tela, sem o
  // cabeçalho empurrando a imagem nem tarja preta comendo a
  // vista. Cabeçalho, busca, filtros e todas as informações
  // continuam logo abaixo, sem perder nada.
  const cabecalho = (
      <header className="rounded-xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
              DALET | SANTUÁRIO · arquitetura, sacerdócio, sacrifícios e história dos templos
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C] dark:text-[#F0EDE4]">
              Tabernáculo e Templo
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              Revista eletrônica em quatro publicações: animação do sacerdote, planta
              interativa em 3D, fichas, curiosidades, vestes, tipologia e escala —
              distinguindo texto bíblico, tradição, arqueologia e interpretação.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode('planta')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'planta'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C]'
              }`}
            >
              Planta &amp; Figura do verdadeiro
            </button>
            <button
              type="button"
              onClick={() => setViewMode('comparacao')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'comparacao'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#82D0C2] dark:hover:border-[#6BC2B2]'
              }`}
            >
              Comparação Tabernáculo vs. Templos
            </button>
            <button
              type="button"
              onClick={() => setViewMode('historico')}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'historico'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0] dark:hover:border-[#DFB85C]'
              }`}
            >
              Histórico das Construções
            </button>
          </div>
        </div>

      </header>
  );

  return (
    <div id="santuario-pagina" className="mx-auto w-full max-w-[1440px] space-y-4 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <NavegacaoEditorialRevista
        rotulo="DALET | SANTUÁRIO"
        sumarioId="santuario-sumario"
        secoes={SECOES_SANTUARIO}
        moduleId="tabernaculo-templo"
        capturarEstado={() => ({
          viewMode,
          selectedElementId: selectedElement?.id ?? null,
          publicacaoId:
            window.localStorage.getItem('dalet-santuario-publicacao-v1') ??
            undefined,
        })}
        restaurarEstado={(estado) => {
          const modo = estado?.viewMode;
          if (modo === 'planta' || modo === 'comparacao' || modo === 'historico') {
            setViewMode(modo);
          }
          const elementoId = estado?.selectedElementId;
          if (typeof elementoId === 'string') {
            const elemento = getElementById(elementoId);
            if (elemento) {
              buscaAlvoRef.current = elemento.id;
              setSelectedElement(elemento);
            }
          } else if (elementoId === null) {
            setSelectedElement(null);
          }
          if (typeof estado?.publicacaoId === 'string') {
            window.dispatchEvent(
              new CustomEvent('dalet-santuario-restaurar-publicacao', {
                detail: estado.publicacaoId,
              }),
            );
          }
        }}
      />

      {viewMode === 'planta' && (
        <TabernaculoAnimado hostBridge={hostBridge} />
      )}

      {cabecalho}

      {/* DALET | SANTUÁRIO, lote 1 (19 dez 2026): capas das
          quatro publicações e sumário de capítulos incorporando
          as curiosidades; o conteúdo existente entra como seção
          sem duplicar e capítulo futuro aparece como “em breve”. */}
      <SantuarioRevista
        onSelectElementById={handleSelectElementById}
        onViewMode={setViewMode}
      />

      {/* Conteúdo principal */}
      {loading && !dataset ? (
        <div className="rounded-xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#9AA39C]">
          Carregando planta interativa e fichas do Tabernáculo e Templos...
        </div>
      ) : viewMode === 'comparacao' ? (
        <div id="santuario-conteudo" className="min-w-0 scroll-mt-4">
          <TempleComparisonTable rows={comparisons} />
        </div>
      ) : viewMode === 'historico' ? (
        <div id="santuario-conteudo" className="min-w-0 scroll-mt-4">
          <ConstructionHistoryTimeline
            entries={historyTimeline}
            hostBridge={hostBridge}
          />
        </div>
      ) : (
        <div id="santuario-conteudo" className="min-w-0 scroll-mt-4 space-y-5">
          <div id="santuario-planta" className="min-w-0 scroll-mt-4">
            <TabernacleFloorplanDiagram
              selectedElementId={selectedElement?.id ?? ''}
              onSelectElementById={handleSelectElementById}
            />
          </div>

          {/* Cards do índice removidos (19 dez 2026): duplicavam a
              explicação já alcançável pela animação e pela planta
              interativa. No lugar, a edição “Tabernáculo: uma
              figura do verdadeiro”, sem joguinho, sem comparação
              repetindo a imagem frontal e sem perder nenhuma ficha. */}
          <FiguraDoVerdadeiro hostBridge={hostBridge} />

          {/* DALET | SANTUÁRIO, lote 2 (19 dez 2026): O
              sacerdócio e a Enciclopédia dos Sacrifícios na
              publicação Tabernáculo de Moisés, sem duplicar
              vestes, curiosidades, sacrifícios curtos e
              tipologia já existentes. */}
          <SacerdocioSacrificios hostBridge={hostBridge} />

          {/* DALET | SANTUÁRIO, lote 3 (19 dez 2026): Rituais
              e cerimônias, Atlas dos materiais e Um dia de
              serviço do sacerdote na publicação Tabernáculo de
              Moisés, sem duplicar curiosidades, sacerdócio,
              enciclopédia, vestes, tipologia e sacrifícios
              curtos já existentes. */}
          <RituaisMateriaisRotina hostBridge={hostBridge} />

          {/* DALET | SANTUÁRIO, lote 4 (19 dez 2026): Templo
              de Salomão e Templo Pós-Exílico em artigo completo,
              sem duplicar frontal, planta, fichas, comparação e
              histórico já existentes. */}
          <SalomaoPosExilico hostBridge={hostBridge} />

          {/* DALET | SANTUÁRIO, lote 5 (19 dez 2026): Templo
              de Herodes completo, imagens próprias com etiquetas
              clicáveis, sem duplicar planta, fichas, comparação
              e histórico já existentes. */}
          <TemploHerodes hostBridge={hostBridge} />

          {/* DALET | SANTUÁRIO, lote 6 (19 dez 2026): fechamento
              editorial — glossário, bibliografia, marcadores,
              continuar lendo, notas no Caderno e PDF pela
              impressão do navegador. */}
          <FechamentoEditorial hostBridge={hostBridge} />
        </div>
      )}

      {/* Ficha do assunto na própria página (print de Genildo,
          18 dez 2026, 20:45): a gaveta por cima cortava o índice
          e os textos ao lado. Aqui nada fica por cima de nada:
          índice inteiro, ficha inteira, sem rolagem horizontal. */}
      {viewMode === 'planta' && selectedElement && (
        <div ref={detalheRef} className="min-w-0 scroll-mt-4">
          <SanctuaryElementDossierPanel
            element={selectedElement}
            hostBridge={hostBridge}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                const idx = elements.findIndex((el) => el.id === selectedElement.id);
                const anterior = elements[(idx - 1 + elements.length) % elements.length];
                if (anterior) { setSelectedElement(anterior); rolarAoDetalhe(); }
              }}
              className="rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C3B24] hover:border-[#A6843E] cursor-pointer dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]"
            >
              ← Assunto anterior
            </button>
            <button
              type="button"
              onClick={() => {
                const idx = elements.findIndex((el) => el.id === selectedElement.id);
                const proximo = elements[(idx + 1) % elements.length];
                if (proximo) { setSelectedElement(proximo); rolarAoDetalhe(); }
              }}
              className="rounded-lg border border-[#DCD8CD] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C3B24] hover:border-[#A6843E] cursor-pointer dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]"
            >
              Próximo assunto →
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
