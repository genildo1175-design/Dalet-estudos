import { Suspense, lazy, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AbasBancada } from '../centro/AbasBancada';
import { usePersistedState } from '../core/usePersistedState';
import { abrirVersiculo } from '../core/destinos';
import { parseBibleReference } from '../core/bibleReference';
import {
  SECOES_VERBETE_STRONG,
  StrongEntryDetailView,
} from '../components/StrongEntryDetailView';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import { StudyContextBanner } from '../components/StudyContextBanner';
import {
  GREEK_MAX_ID,
  HEBREW_MAX_ID,
  parseStrongCode,
  strongService,
  type StrongLexicalEntry,
  type StrongLexiconArea,
  type StrongOccurrenceItem,
  type StrongSearchMode,
} from '../core/strongService';
import {
  resolveStrongEntry,
  searchStrongEntries,
} from '../services/strongLexiconService';
import {
  readStudyHandoffForModule,
  type StudyHandoffContext,
} from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, DaletSearchInput, EmptyState } from '../ui';
import { CabecalhoRevista } from '../ui/CabecalhoRevista';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import imgBannerStrong from '../../assets/images/inicio-strong-chave-vinho-v3.webp';
import imgArte01 from '../../assets/images/inicio-original-01-v4.webp';
import imgArte03 from '../../assets/images/inicio-original-03-v4.webp';
import imgArte05 from '../../assets/images/inicio-original-05-v4.webp';
import imgArte07 from '../../assets/images/inicio-original-07-v4.webp';
import imgArte09 from '../../assets/images/inicio-original-09-v4.webp';

const ARTES_VERBETE = [imgArte01, imgArte03, imgArte05, imgArte07, imgArte09];

const SEARCH_MODES: { id: StrongSearchMode; label: string; placeholder: string }[] = [
  {
    id: 'all',
    label: 'Todos os campos',
    placeholder: 'Código (H1697, G3056), palavra original ou significado...',
  },
  {
    id: 'code',
    label: 'Código Strong',
    placeholder: 'Digite de H0001–H8674 ou G0001–G5624...',
  },
  {
    id: 'original',
    label: 'Palavra original',
    placeholder: 'Escrita original ou transliteração (ex.: ברא, λόγος)...',
  },
  {
    id: 'portuguese',
    label: 'Significado em português',
    placeholder: 'Buscar no significado...',
  },
];

function VerbeteStrongConteudo({
  selectedTool,
  onNavigateModule,
  onSelectTool,
  initialDestino,
  destinoRequestNonce,
  onGoBack,
}: DaletModuleProps) {
  const [incomingContext, setIncomingContext] =
    useState<StudyHandoffContext | null>(() =>
      readStudyHandoffForModule('dicionario-strong', selectedTool),
    );
  const directSelectedCode =
    selectedTool?.targetModuleId === 'dicionario-strong'
      ? (parseStrongCode(selectedTool.code)?.code ?? null)
      : null;
  const [activeArea, setActiveArea] = useState<StrongLexiconArea>(() =>
    directSelectedCode?.startsWith('G') || incomingContext?.testament === 'NT'
      ? 'grego'
      : 'hebraico',
  );
  // Modo de busca lembrado; destino da busca universal volta a
  // "todos os campos" na hora sem apagar a escolha salva.
  const [searchMode, setSearchMode] = useState<StrongSearchMode>(() =>
    loadPersistedValue(
      'dalet-strong-modo-busca-v1',
      'all',
      oneOf(SEARCH_MODES.map((item) => item.id)),
    ),
  );
  const [searchQuery, setSearchQuery] = useState(
    () => directSelectedCode ?? incomingContext?.selectedTerm ?? '',
  );
  const [selectedCode, setSelectedCode] = useState<string | null>(() => {
    if (directSelectedCode) return directSelectedCode;
    if (!incomingContext?.selectedTerm) return null;
    const area: StrongLexiconArea =
      incomingContext.testament === 'NT' ? 'grego' : 'hebraico';
    return parseStrongCode(incomingContext.selectedTerm, area)?.code ?? null;
  });

  // Porta de entrada do verbete (unificação, 27 dez 2026): quem
  // veio de fora (card da inicial, Leitor, Centro, busca) volta
  // ao ponto de onde veio; quem abriu pelo índice volta ao índice.
  const [origemVerbete, setOrigemVerbete] = useState<'indice' | 'externa'>(
    () =>
      directSelectedCode ||
      (incomingContext?.selectedTerm &&
        parseStrongCode(
          incomingContext.selectedTerm,
          incomingContext.testament === 'NT' ? 'grego' : 'hebraico',
        ))
        ? 'externa'
        : 'indice',
  );

  useEffect(() => {
    // Cartões do Descobrir (e outras telas) podem abrir a ficha direto
    // pelo código Strong da ferramenta selecionada, sem depender de um
    // contexto de versículo do Leitor.
    if (selectedTool?.targetModuleId === 'dicionario-strong') {
      const parsed = parseStrongCode(selectedTool.code);
      if (parsed) {
        setActiveArea(parsed.area);
        setSearchQuery(parsed.code);
        setSelectedCode(parsed.code);
        setOrigemVerbete('externa');
        return;
      }
    }

    const nextCtx = readStudyHandoffForModule('dicionario-strong', selectedTool);
    if (!nextCtx) return;
    const nextArea: StrongLexiconArea =
      nextCtx.testament === 'NT' ? 'grego' : 'hebraico';
    setIncomingContext(nextCtx);
    setActiveArea(nextArea);
    if (nextCtx.selectedTerm) {
      setSearchQuery(nextCtx.selectedTerm);
      const parsed = parseStrongCode(nextCtx.selectedTerm, nextArea);
      setSelectedCode(parsed ? parsed.code : null);
      if (parsed) setOrigemVerbete('externa');
    }
  }, [selectedTool]);

  // Busca universal: `strong:<CODE>` abre o verbete exato e
  // `q:<termo>` preenche a busca do dicionário (que roda sozinha ao
  // mudar searchQuery). Reaplica a cada pedido (nonce), mesmo já
  // estando nesta tela.
  useEffect(() => {
    if (!initialDestino) return;
    if (initialDestino.tipo === 'strong') {
      const parsed = parseStrongCode(initialDestino.code.trim());
      if (!parsed) return;
      setActiveArea(parsed.area);
      setSearchMode('all');
      setSearchQuery(parsed.code);
      setSelectedCode(parsed.code);
      setOrigemVerbete('externa');
      return;
    }
    if (initialDestino.tipo === 'busca') {
      const termo = initialDestino.termo.trim();
      if (!termo) return;
      const parsed = parseStrongCode(termo);
      if (parsed) {
        setActiveArea(parsed.area);
        setSelectedCode(parsed.code);
        setOrigemVerbete('externa');
      } else if (/[\u0370-\u03ff\u1f00-\u1fff]/.test(termo)) {
        setActiveArea('grego');
        setSelectedCode(null);
      } else if (/[\u0590-\u05ff]/.test(termo)) {
        setActiveArea('hebraico');
        setSelectedCode(null);
      } else {
        setSelectedCode(null);
      }
      setSearchMode('all');
      setSearchQuery(termo);
    }
  }, [initialDestino, destinoRequestNonce]);

  // Fonte primária: base Strong real no Supabase (14.197 verbetes) via
  // RPC. Os 8 verbetes demo (síncronos, abaixo) são FALLBACK APENAS:
  // usados quando o Supabase não está configurado ou a RPC falha.
  // Ver AJUSTE-BASE-NOVA.md.
  const [remoteEntries, setRemoteEntries] = useState<StrongLexicalEntry[] | null>(null);
  const [remoteDirectEntry, setRemoteDirectEntry] = useState<StrongLexicalEntry | null>(null);
  const [remoteSelectedEntry, setRemoteSelectedEntry] = useState<StrongLexicalEntry | null>(null);
  const [remoteSelectedMissing, setRemoteSelectedMissing] = useState(false);
  const [isLoadingRemote, setIsLoadingRemote] = useState(false);
  const [dataSource, setDataSource] = useState<'supabase' | 'demo'>('demo');
  const [remoteNotice, setRemoteNotice] = useState<string | null>(null);

  const demoResult = useMemo(
    () => searchStrongEntries(activeArea, searchQuery, searchMode),
    [activeArea, searchQuery, searchMode],
  );

  useEffect(() => {
    if (!strongService.isConfigured()) {
      setRemoteEntries(null);
      setRemoteDirectEntry(null);
      setDataSource('demo');
      setRemoteNotice(null);
      return;
    }
    let cancelled = false;
    setIsLoadingRemote(true);
    strongService.searchEntries(activeArea, searchQuery, searchMode)
      .then(({ entries, totalCount }) => {
        if (cancelled) return;
        setRemoteEntries(entries);
        setDataSource('supabase');
        setRemoteNotice(
          `${totalCount.toLocaleString('pt-BR')} ${totalCount === 1 ? 'verbete' : 'verbetes'} no dicionário Strong.`,
        );
        // Código digitado que não veio na página: busca direta na base.
        const parsed = parseStrongCode(searchQuery, activeArea);
        if (parsed && !entries.some((e) => e.code === parsed.code)) {
          strongService
            .getEntry(parsed.code)
            .then((result) => {
              if (!cancelled && result.status === 'ok') {
                setRemoteDirectEntry(result.entry);
              }
            })
            .catch(() => {
              // Sem entrada direta: o fallback demo cobre abaixo.
            });
        } else {
          setRemoteDirectEntry(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRemoteEntries(null);
        setRemoteDirectEntry(null);
        setDataSource('demo');
        setRemoteNotice(
          'Não consegui consultar agora. Exemplos abaixo.',
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingRemote(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeArea, searchQuery, searchMode]);

  useEffect(() => {
    if (!selectedCode) {
      setRemoteSelectedEntry(null);
      setRemoteSelectedMissing(false);
      return;
    }
    if (!strongService.isConfigured()) {
      setRemoteSelectedEntry(null);
      setRemoteSelectedMissing(false);
      return;
    }
    let cancelled = false;
    strongService
      .getEntry(selectedCode)
      .then((result) => {
        if (cancelled) return;
        if (result.status === 'ok') {
          setRemoteSelectedEntry(result.entry);
          setRemoteSelectedMissing(false);
        } else if (result.status === 'absent' || result.status === 'invalid') {
          // Base respondeu sem o verbete: número válido, mas nunca
          // atribuído por Strong (ex.: G2717) — não cair no demo.
          setRemoteSelectedEntry(null);
          setRemoteSelectedMissing(true);
        } else {
          // Falha de consulta não é ausência: fallback demo cobre,
          // sem declarar o verbete inexistente.
          setRemoteSelectedEntry(null);
          setRemoteSelectedMissing(false);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRemoteSelectedEntry(null);
        setRemoteSelectedMissing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCode]);

  const usingSupabase = dataSource === 'supabase';
  const entries = remoteEntries ?? demoResult.entries;
  const directParsedEntry = remoteDirectEntry ?? demoResult.directParsedEntry;
  const selectedEntry = remoteSelectedMissing
    ? null
    : (remoteSelectedEntry ?? (selectedCode ? resolveStrongEntry(selectedCode) : null));

  const activeModeMeta =
    SEARCH_MODES.find((m) => m.id === searchMode) ?? SEARCH_MODES[0];

  // Na página única, o verbete aberto não se repete como cartão
  // na lista abaixo: a lista mostra os outros verbetes.
  const outrosVerbetes = selectedCode
    ? entries.filter((entry) => entry.code !== selectedCode)
    : entries;

  const handleOpenCode = (
    code: string,
    origem: 'indice' | 'externa' = 'indice',
  ) => {
    const parsed = parseStrongCode(code, activeArea);
    if (parsed) {
      setActiveArea(parsed.area);
      setSelectedCode(parsed.code);
      setOrigemVerbete(origem);
    }
  };

  // Volta do verbete pela porta certa: externa volta ao ponto de
  // onde veio (card da inicial → inicial, Leitor → leitura, com a
  // rolagem guardada pela casca); do índice, fecha o verbete e
  // volta à busca/lista como estavam (área, modo e termo salvos).
  // No painel do Workspace não há pilha da casca: cai no índice
  // do próprio painel, sem sair dele.
  const voltarDoVerbete = () => {
    if (origemVerbete === 'externa' && onGoBack) {
      onGoBack();
      return;
    }
    setSelectedCode(null);
    window.setTimeout(() => {
      document
        .getElementById('strong-busca')
        ?.scrollIntoView({ block: 'start' });
    }, 60);
  };

  // Verbete aberto (por qualquer porta) entra em cena na mesma
  // página: rola até a seção dele, com busca acima e os outros
  // verbetes abaixo — uma página só, uma rolagem só.
  useEffect(() => {
    if (!selectedCode) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById('strong-verbete')
        ?.scrollIntoView({ block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [selectedCode]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = parseStrongCode(searchQuery, activeArea);
    if (parsed) {
      setActiveArea(parsed.area);
      setSelectedCode(parsed.code);
      setOrigemVerbete('indice');
    }
  };

  const handleOpenVerseInReader = (
    occurrence: StrongOccurrenceItem,
    entry: StrongLexicalEntry,
  ) => {
    onSelectTool({
      id: `strong-occ-${occurrence.id}`,
      code: entry.code,
      title: `${occurrence.reference} · ${entry.originalWord}`,
      category: `Dicionário Strong · ${entry.area === 'hebraico' ? 'Hebraico' : 'Grego'}`,
      summary: `Passagem aberta a partir do verbete ${entry.code} (${entry.transliteration}).`,
      availabilityLabel: 'Acesso do Dicionário Strong',
      iconName: 'book-marked',
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Identificador: ${entry.code} (${entry.partOfSpeech}).`,
        `Referência selecionada: ${occurrence.reference}.`,
        'Integrado ao Leitor Bíblico via painel contextual.',
      ],
    });
    const ref = parseBibleReference(
      `${occurrence.bookName} ${occurrence.chapter}:${occurrence.verse}`,
    );
    onNavigateModule(
      'leitura-biblica',
      ref?.chapter
        ? abrirVersiculo(ref.bookId, ref.chapter, ref.verse ?? undefined)
        : undefined,
    );
  };

  return (
    <div className="@container w-full space-y-5 min-w-0 pb-8">
      {/* Padrão revista Genealogias (22 dez 2026): barra de
          sumário escura, manchete DALET | página e o assunto.
          A faixa de contexto do Leitor entra depois da manchete. */}
      {/* Strong em página única (27 dez 2026): índice, busca,
          verbete e outros verbetes são a mesma página do mesmo
          módulo, com sumário único — Centro de Estudos, card da
          inicial e todos os outros caminhos caem aqui. */}
      <NavegacaoEditorialRevista
        rotulo={
          selectedCode
            ? `DICIONÁRIO STRONG · ${selectedCode}`
            : 'DICIONÁRIO STRONG'
        }
        sumarioId="strong-indice-sumario"
        secoes={[
          { id: 'strong-busca', titulo: 'Busca no dicionário' },
          ...(selectedCode ? SECOES_VERBETE_STRONG : []),
          ...(outrosVerbetes.length > 0 || !selectedCode
            ? [
                {
                  id: 'strong-entradas',
                  titulo: selectedCode ? 'Outros verbetes' : 'Verbetes',
                },
              ]
            : []),
        ]}
        moduleId="dicionario-strong"
        capturarEstado={() => ({ code: selectedCode })}
        restaurarEstado={(estado) => {
          const code =
            typeof estado?.code === 'string' ? estado.code : null;
          if (code && code !== selectedCode) {
            handleOpenCode(code, origemVerbete);
          } else if (!code && selectedCode) {
            setSelectedCode(null);
          }
        }}
      />
      <CabecalhoRevista
        titulo="DALET | DICIONÁRIO STRONG"
        chamada={
          usingSupabase
            ? 'Pesquise por código Strong, palavra original ou significado em português. Definições em português: traduzidas por IA, não revisadas.'
            : 'Pesquise por código Strong, palavra original ou significado em português. Exemplos:'
        }
      />
      {!selectedCode && (
      <figure className="min-w-0 overflow-hidden rounded-lg border border-[var(--dalet-border)]">
        <img src={imgBannerStrong} alt="" loading="eager" decoding="async" className="block h-52 w-full object-cover sm:h-80" />
        <figcaption className="bg-[var(--dalet-surface)] px-4 py-5 text-center sm:px-8">
          <span className="block font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)] sm:text-4xl">Hebraico e grego, palavra por palavra</span>
          <span className="mt-2 block text-[15px] text-[var(--dalet-ink-muted)]">14.197 verbetes numerados, com raiz, significado e ocorrências. Toque num verbete para abrir a página completa.</span>
          <span className="mt-3 block text-xs text-[var(--dalet-ink-subtle)]">Arte Dalet Estudos</span>
        </figcaption>
      </figure>
      )}

      {incomingContext && !selectedCode && (
        <StudyContextBanner
          context={incomingContext}
          onApplyTerm={(term) => {
            setSearchQuery(term);
            const parsed = parseStrongCode(term, activeArea);
            if (parsed) {
              setActiveArea(parsed.area);
              setSelectedCode(parsed.code);
            }
          }}
          onReturnToReader={() => {
            onNavigateModule(
              'leitura-biblica',
              abrirVersiculo(
                incomingContext.bookId,
                incomingContext.chapter,
                incomingContext.verse,
                incomingContext.translationId === 'CVC' ? 'CVC' : 'ARC',
              ),
            );
            onSelectTool({
              id: `return-reader-${incomingContext.handoffId}`,
              code: incomingContext.translationId,
              title: incomingContext.reference,
              category: 'Leitura Bíblica',
              summary: `Retorno à passagem ${incomingContext.reference} (${incomingContext.translationId}).`,
              availabilityLabel: 'Retorno do Dicionário Strong',
              iconName: 'book',
              targetModuleId: 'leitura-biblica',
              contextNotes: [`Passagem: ${incomingContext.reference}`],
            });
          }}
          onDismiss={() => setIncomingContext(null)}
        />
      )}

      {/* Seletor das duas áreas: Hebraico e Grego */}
      <header id="strong-busca" className="scroll-mt-24 min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 @[640px]:p-8 space-y-6">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <p className="font-dalet-mono text-xs font-medium text-[var(--dalet-gold-700)]">
            H0001–H{HEBREW_MAX_ID} &amp; G0001–G{GREEK_MAX_ID}
          </p>

          {/* Seletor das duas áreas — em grade de 2 colunas no celular: as
              duas abas juntas (com `whitespace-nowrap`) somavam ~366px e
              estouravam a largura da tela (~328px úteis), criando a
              rolagem lateral vista no print. */}
          <div
            role="tablist"
            aria-label="Áreas do Dicionário Strong"
            className="grid w-full grid-cols-2 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 self-start @[560px]:w-auto @[560px]:inline-flex @[560px]:items-center shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'hebraico'}
              onClick={() => setActiveArea('hebraico')}
              className={`min-w-0 px-3 py-2 rounded text-xs font-semibold text-center transition-colors cursor-pointer ${
                activeArea === 'hebraico'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Hebraico (H0001–H8674)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'grego'}
              onClick={() => setActiveArea('grego')}
              className={`min-w-0 px-3 py-2 rounded text-xs font-semibold text-center transition-colors cursor-pointer ${
                activeArea === 'grego'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Grego (G0001–G5624)
            </button>
          </div>
        </div>

        {/* Barra de pesquisa com os 3 modos exigidos */}
        <form onSubmit={handleSearchSubmit} className="space-y-4 pt-2 border-t border-[var(--dalet-border)]">
          <div className="flex flex-wrap items-center gap-1.5">
            {SEARCH_MODES.map((mode) => {
              const active = searchMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setSearchMode(mode.id);
                    persistValue('dalet-strong-modo-busca-v1', mode.id);
                  }}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 @[560px]:flex-row @[560px]:items-center">
            <DaletSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={activeModeMeta.placeholder}
              aria-label={`Pesquisar no Dicionário Strong (${activeModeMeta.label})`}
              containerClassName="flex-1"
            />
            <DaletButton
              type="submit"
              variant="primary"
              size="lg"
              leadingIcon={<DaletIcon name="search" size={16} />}
            >
              Consultar
            </DaletButton>
          </div>
        </form>
      </header>

      {/* Verbete na mesma página (unificação, 27 dez 2026): o
          card da inicial e o índice de Estudos abrem esta mesma
          seção; busca acima, outros verbetes abaixo, sumário
          único no topo. Nada do índice nem do verbete se perde. */}
      {selectedCode && (
        <section
          id="strong-verbete"
          aria-label={`Verbete ${selectedCode}`}
          className="scroll-mt-24 min-w-0"
        >
          {selectedEntry ? (
            <StrongEntryDetailView
              entry={selectedEntry}
              onBack={voltarDoVerbete}
              rotuloVoltar={
                origemVerbete === 'externa' && onGoBack
                  ? 'Voltar ao ponto anterior'
                  : `Voltar ao índice ${selectedEntry.area === 'hebraico' ? 'Hebraico' : 'Grego'}`
              }
              onSelectStrongCode={(code) =>
                handleOpenCode(code, origemVerbete)
              }
              onOpenVerseInReader={handleOpenVerseInReader}
            />
          ) : (
            <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-4">
              <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
                {remoteSelectedMissing
                  ? `${selectedCode} não existe no dicionário Strong — número nunca atribuído.`
                  : `Abrindo o verbete ${selectedCode}…`}
              </p>
              <DaletButton variant="ghost" size="sm" onClick={voltarDoVerbete}>
                {origemVerbete === 'externa' && onGoBack
                  ? 'Voltar ao ponto anterior'
                  : 'Voltar ao índice'}
              </DaletButton>
            </div>
          )}
        </section>
      )}

      {isLoadingRemote && (
        <p className="text-xs text-[var(--dalet-ink-muted)]" role="status">
          Consultando o dicionário Strong…
        </p>
      )}


      {/* Acesso direto a qualquer código válido dentro da faixa H0001–H8674 / G0001–G5624 */}
      {!selectedCode && directParsedEntry && !entries.some((e) => e.code === directParsedEntry.code) && (
        <section className="min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-gold-300)] p-5 flex flex-col gap-3 @[560px]:flex-row @[560px]:items-center @[560px]:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
              {directParsedEntry.code}
            </p>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {usingSupabase
                ? `Abrir a ficha de ${directParsedEntry.code}.`
                : `Abra a ficha de ${directParsedEntry.code}.`}
            </p>
          </div>
          <DaletButton
            variant="primary"
            size="sm"
            trailingIcon={<DaletIcon name="arrow-right" size={14} />}
            onClick={() => handleOpenCode(directParsedEntry.code)}
          >
            Abrir {directParsedEntry.code}
          </DaletButton>
        </section>
      )}

      {/* Lista de entradas demonstrativas da área selecionada */}
{(outrosVerbetes.length > 0 || !selectedCode) && (
      <section id="strong-entradas" aria-labelledby="strong-entries-heading" className="scroll-mt-24 space-y-4">
        <div className="flex flex-col gap-1 @[560px]:flex-row @[560px]:items-end @[560px]:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
              {activeArea === 'hebraico'
                ? 'Léxico Hebraico · H0001 até H8674'
                : 'Léxico Grego · G0001 até G5624'}
            </p>
            <h3
              id="strong-entries-heading"
              className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
            >
              {selectedCode ? 'Outros verbetes' : usingSupabase ? 'Verbetes' : 'Verbetes de exemplo'}
            </h3>
          </div>

          <span className="min-w-0 font-dalet-mono text-xs break-words text-[var(--dalet-ink-subtle)]">
            {outrosVerbetes.length} {outrosVerbetes.length === 1 ? 'entrada' : 'entradas'}{' '}
            {usingSupabase ? '' : 'de exemplo'}
            {remoteNotice ? ` · ${remoteNotice}` : ''}
          </span>
        </div>

        {outrosVerbetes.length > 0 ? (
          <div className="grid grid-cols-1 @[720px]:grid-cols-2 gap-4">
            {outrosVerbetes.map((entry) => {
              const isHebrew = entry.area === 'hebraico';
              return (
                <article
                  key={entry.code}
                  className="min-w-0 overflow-hidden rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] flex flex-col justify-between gap-4 hover:border-[var(--dalet-olive-700)]/70 transition-colors"
                >
                  <img src={ARTES_VERBETE[entry.numericId % ARTES_VERBETE.length]} alt="" loading="lazy" decoding="async" className="block h-36 w-full object-cover" />
                  <div className="min-w-0 space-y-2.5 px-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                        {entry.code}
                      </span>
                      <span className="text-xs text-[var(--dalet-ink-subtle)]">
                        {entry.partOfSpeech}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h4
                        dir={isHebrew ? 'rtl' : 'ltr'}
                        lang={isHebrew ? 'he' : 'el'}
                        className="min-w-0 font-dalet-display text-3xl font-semibold break-words text-[var(--dalet-olive-950)]"
                      >
                        {entry.originalWord}
                      </h4>
                      <span className="min-w-0 text-sm italic break-words text-[var(--dalet-ink-muted)]">
                        {entry.transliteration}
                      </span>
                    </div>

                    <p className="text-xs break-words text-[var(--dalet-ink-subtle)]">
                      Raiz: {entry.rootInfo}
                    </p>

                    <p className="text-sm leading-relaxed break-words text-[var(--dalet-ink-muted)]">
                      {entry.definition}
                    </p>
                  </div>

                  <div className="mx-5 mb-5 pt-3 border-t border-[var(--dalet-border)] flex flex-wrap items-center justify-between gap-3">
                    <span className="min-w-0 font-dalet-mono text-xs break-words text-[var(--dalet-ink-subtle)]">
                      {(entry.occurrencesCount ?? entry.occurrences.length).toLocaleString('pt-BR')}{' '}
                      {(entry.occurrencesCount ?? entry.occurrences.length) === 1 ? 'ocorrência' : 'ocorrências'}
                      {entry.isDemonstrativeSample ? ' · exemplo' : ''}
                    </span>

                    <DaletButton
                      variant="subtle"
                      size="sm"
                      trailingIcon={<DaletIcon name="arrow-right" size={14} />}
                      onClick={() => handleOpenCode(entry.code)}
                    >
                      Abrir entrada
                    </DaletButton>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Nenhuma entrada encontrada"
            description={
              activeArea === 'hebraico'
                ? 'Você também pode digitar qualquer código válido de H0001 até H8674 (ex.: H0430) para abrir a ficha estrutural correspondente.'
                : 'Você também pode digitar qualquer código válido de G0001 até G5624 (ex.: G1411) para abrir a ficha estrutural correspondente.'
            }
            actionLabel="Limpar pesquisa"
            onAction={() => setSearchQuery('')}
          />
        )}
      </section>
      )}

    </div>
  );
}

const LexicoHebraicoCamada = lazy(() =>
  import('../centro/LexicoHebraicoCamada').then((m) => ({ default: m.LexicoHebraicoConteudo })),
);
const LexicoGregoCamada = lazy(() =>
  import('../centro/LexicoGregoCamada').then((m) => ({ default: m.LexicoGregoConteudo })),
);

type CamadaStrong = 'verbete' | 'lexico-hebraico' | 'lexico-grego';

/**
 * Bancada única do verbete (1 jan 2027): Dicionário Strong com os
 * léxicos hebraico e grego como camadas preguiçosas — três páginas
 * para o mesmo verbete viram uma só.
 */
export default function DicionarioStrongModule(props: DaletModuleProps) {
  const [camada, setCamada] = usePersistedState<CamadaStrong>(
    'dalet-strong-camada-v1',
    'verbete',
    oneOf(['verbete', 'lexico-hebraico', 'lexico-grego']),
  );
  const { selectedTool, initialDestino } = props;
  useEffect(() => {
    if (initialDestino?.tipo === 'strong' || initialDestino?.tipo === 'busca') {
      setCamada('verbete');
      return;
    }
    if (selectedTool?.targetModuleId !== 'dicionario-strong') return;
    if (selectedTool.code?.startsWith('camada:lexico-hebraico')) setCamada('lexico-hebraico');
    else if (selectedTool.code?.startsWith('camada:lexico-grego')) setCamada('lexico-grego');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTool?.id, initialDestino, props.destinoRequestNonce]);
  // Termo pedido para a camada do léxico (código depois dos dois-pontos).
  const termoCamada = selectedTool?.code?.startsWith('camada:lexico-')
    ? selectedTool.code.split(':').slice(2).join(':') || undefined
    : undefined;
  const propsCamada: DaletModuleProps = termoCamada
    ? {
        ...props,
        selectedTool: props.selectedTool
          ? { ...props.selectedTool, code: termoCamada }
          : props.selectedTool,
      }
    : props;
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <AbasBancada
        rotulo="Camadas do Dicionário Strong"
        ativa={camada}
        onTrocar={setCamada}
        abas={[
          { id: 'verbete', rotulo: 'Verbete Strong' },
          { id: 'lexico-hebraico', rotulo: 'Léxico Hebraico' },
          { id: 'lexico-grego', rotulo: 'Léxico Grego' },
        ]}
      />
      {camada === 'verbete' ? (
        <VerbeteStrongConteudo {...props} />
      ) : (
        <Suspense fallback={<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando a camada…</p>}>
          {camada === 'lexico-hebraico' ? (
            <LexicoHebraicoCamada {...propsCamada} emBancada />
          ) : (
            <LexicoGregoCamada {...propsCamada} emBancada />
          )}
        </Suspense>
      )}
    </div>
  );
}
