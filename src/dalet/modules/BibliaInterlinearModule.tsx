import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { parseBibleReference } from '../core/bibleReference';
import {
  InterlinearWordDetailPanel,
  type WordPanelFocusTab,
} from '../components/InterlinearWordDetailPanel';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  INTERLINEAR_DEMO_PASSAGES,
  type InterlinearOrderMode,
  type InterlinearTestament,
  type InterlinearWordToken,
} from '../data/interlinearData';
import {
  createInterlinearProvider,
  type InterlinearVerseResult,
} from '../core/interlinearService';
import type { DaletModuleProps } from '../types/navigation';
import type { PanelContext } from '../workspace/workspaceTipos';
import { DaletBottomSheet, SumarioRevista } from '../ui';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import { carregarDadosServidor } from '../core/dadosServidor';
import {
  loadReaderDisplayPrefs,
  persistReaderDisplayPrefs,
} from '../services/readerDisplayPrefs';

const PORTUGUESE_UNAVAILABLE_LABEL = 'Glossa em português ainda não disponível';

// Morfologia e sintaxe são camadas desta bancada, não páginas
// rivais: só baixam quando a camada é aberta.
const AnaliseMorfologicaCamada = lazy(() => import('../morphology/MorfologiaCamada'));
const AnaliseSintaticaCamada = lazy(() => import('../syntax/SintaxeCamada'));

type CamadaInterlinear = 'palavra' | 'morfologia' | 'sintaxe';

export default function BibliaInterlinearModule(props: DaletModuleProps & {
  /**
   * Workspace (Lote 2): quando aberto num painel do Ambiente de
   * Estudo, segue o versículo do contexto do painel. Fora do
   * Workspace a prop não existe e o módulo se comporta como sempre.
   */
  panelContext?: PanelContext;
}) {
  const { onNavigateModule, onSelectTool, panelContext, selectedTool, initialDestino, destinoRequestNonce } = props;
  const [camada, setCamada] = usePersistedState<CamadaInterlinear>(
    'dalet-interlinear-camada-v1',
    'palavra',
    oneOf(['palavra', 'morfologia', 'sintaxe']),
  );
  // Quem pede morfologia/sintaxe de outra tela cai nesta bancada,
  // na camada certa, sem abrir módulo separado.
  useEffect(() => {
    if (panelContext || selectedTool?.targetModuleId !== 'biblia-interlinear') return;
    if (selectedTool.code?.startsWith('camada:morfologia')) setCamada('morfologia');
    else if (selectedTool.code?.startsWith('camada:sintaxe')) setCamada('sintaxe');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTool?.id]);
  const navegarDaCamada: DaletModuleProps['onNavigateModule'] = (moduleId, destino) => {
    if (moduleId === 'analise-morfologica') { setCamada('morfologia'); return; }
    if (moduleId === 'analise-sintatica') { setCamada('sintaxe'); return; }
    if (moduleId === 'biblia-interlinear') { setCamada('palavra'); return; }
    onNavigateModule(moduleId, destino);
  };
  const provider = useMemo(() => createInterlinearProvider(), []);
  const [bookId, setBookId] = useState(panelContext?.bookId ?? 'gen');
  const [chapter, setChapter] = useState(panelContext?.chapter ?? 1);
  const [verse, setVerse] = useState(panelContext?.verse ?? 1);

  // Versículo pedido por outra tela abre exato (defeito corrigido
  // em 1 jan 2027: "Interlinear do versículo" caía em Gênesis 1:1).
  useEffect(() => {
    if (panelContext || initialDestino?.tipo !== 'versiculo') return;
    setBookId(initialDestino.bookId);
    setChapter(initialDestino.chapter);
    setVerse(initialDestino.verse ?? 1);
    setCamada('palavra');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce]);

  // Painel sincronizado: o versículo do Leitor principal manda.
  const panelRevision = panelContext?.revision;
  useEffect(() => {
    if (!panelContext) return;
    setBookId(panelContext.bookId);
    setChapter(panelContext.chapter);
    setVerse(panelContext.verse ?? 1);
    // Só a revisão dispara: navegar dentro do painel não é desfeito
    // enquanto o contexto principal não mudar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelRevision]);
  const [orderMode, setOrderMode] = usePersistedState<InterlinearOrderMode>(
    'dalet-interlinear-ordem-v1',
    'original',
    oneOf(['original', 'portuguese']),
  );
  // Pronúncia/morfologia são as mesmas preferências da faixa do
  // Leitor (interlinearTransliteration/interlinearMorphology).
  const [showPronunciation, setShowPronunciationState] = useState(
    () => loadReaderDisplayPrefs().interlinearTransliteration,
  );
  const setShowPronunciation = (value: boolean) => {
    setShowPronunciationState(value);
    persistReaderDisplayPrefs({
      ...loadReaderDisplayPrefs(),
      interlinearTransliteration: value,
    });
  };
  const [showMorphology, setShowMorphologyState] = useState(
    () => loadReaderDisplayPrefs().interlinearMorphology,
  );
  const setShowMorphology = (value: boolean) => {
    setShowMorphologyState(value);
    persistReaderDisplayPrefs({
      ...loadReaderDisplayPrefs(),
      interlinearMorphology: value,
    });
  };
  const [selectedTokenId, setSelectedTokenId] = useState<string>('at-1');
  const [panelFocusTab, setPanelFocusTab] = useState<WordPanelFocusTab>('lexical');
  const [wordSheetOpen, setWordSheetOpen] = useState(false);
  const [result, setResult] = useState<InterlinearVerseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  // Fase 1: ouvir o versículo em hebraico reaproveita o mesmo
  // áudio gravado do Leitor (/api/audio + tempos por versículo),
  // sem duplicar base nem player novo.
  const [ouvindoVersiculo, setOuvindoVersiculo] = useState(false);
  const [erroAudio, setErroAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pararEmRef = useRef<number | null>(null);
  useEffect(() => () => { audioRef.current?.pause(); }, []);
  useEffect(() => {
    audioRef.current?.pause();
    setOuvindoVersiculo(false);
    setErroAudio(false);
  }, [bookId, chapter, verse]);
  const ouvirVersiculoHebraico = async () => {
    if (ouvindoVersiculo) {
      audioRef.current?.pause();
      setOuvindoVersiculo(false);
      return;
    }
    setErroAudio(false);
    try {
      const tempos = await carregarDadosServidor<{
        livros: Record<string, Record<string, number[]>>;
      }>('hebraico-tempos-v1.json', (d: unknown): d is { livros: Record<string, Record<string, number[]>> } =>
        Boolean(d && typeof d === 'object' && 'livros' in d),
      ).then((d) => d.livros[bookId]?.[String(chapter)] ?? null).catch(() => null);
      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio();
        audio.preload = 'auto';
        audioRef.current = audio;
        audio.addEventListener('ended', () => setOuvindoVersiculo(false));
        audio.addEventListener('error', () => {
          setOuvindoVersiculo(false);
          setErroAudio(true);
        });
        audio.addEventListener('timeupdate', () => {
          if (pararEmRef.current !== null && audio && audio.currentTime >= pararEmRef.current) {
            audio.pause();
            pararEmRef.current = null;
            setOuvindoVersiculo(false);
          }
        });
      }
      const arquivo = `${bookId}-${String(chapter).padStart(3, '0')}.mp3`;
      const src = `${import.meta.env.BASE_URL}api/audio?f=hebraico/${arquivo}`;
      if (!audio.src.endsWith(src)) audio.src = src;
      const inicio = tempos?.[verse - 1] ?? 0;
      pararEmRef.current = tempos?.[verse] ?? null;
      const velocidade = Number(localStorage.getItem('dalet-audio-hebraico-velocidade-v1'));
      const tocar = () => {
        try { audio.currentTime = inicio; } catch { /* segue do começo */ }
        audio.playbackRate = Number.isFinite(velocidade) && velocidade >= 0.6 && velocidade <= 1.6 ? velocidade : 1;
        audio.preservesPitch = true;
        setOuvindoVersiculo(true);
        audio.play().catch(() => {
          setOuvindoVersiculo(false);
          setErroAudio(true);
        });
      };
      if (audio.readyState >= 1) tocar();
      else audio.addEventListener('loadedmetadata', tocar, { once: true });
    } catch {
      setErroAudio(true);
    }
  };

  const book = BIBLICAL_BOOKS.find((b) => b.id === bookId) ?? BIBLICAL_BOOKS[0];
  const testament: InterlinearTestament = book.testament;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    provider
      .getVerse({ bookId, chapter, verse })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [provider, bookId, chapter, verse, retryNonce]);

  const isLive = result?.status === 'ready' && result.tokens.length > 0;
  const demoPassage = INTERLINEAR_DEMO_PASSAGES[testament];

  /**
   * Passagem exibida: tokens reais do Supabase quando disponíveis;
   * os 2 trechos demonstrativos SÓ como fallback (Supabase não
   * configurado, erro de rede ou versículo sem tokens no banco).
   */
  const passage = useMemo(() => {
    if (isLive && result) {
      const tokens = result.tokens;
      return {
        id: `live-${result.bookId}-${result.chapter}-${result.verse}`,
        testament: result.testament,
        languageLabel: result.languageLabel,
        reference: result.reference,
        demoPortugueseSentence: result.portugueseTranslationAvailable
          ? tokens.map((t) => t.portugueseText).join(' ')
          : 'Sem glossa palavra por palavra em português neste livro ainda; significados em inglês.',
        demoOriginalOrderSentence: tokens.map((t) => t.originalWord).join(' · '),
        isDemonstrative: false as const,
        sourceNotice: result.notice,
        tokens,
      };
    }
    return demoPassage;
  }, [isLive, result, demoPassage]);

  const orderedTokens = useMemo(() => {
    const list = [...passage.tokens];
    // A ordem portuguesa só existe quando portuguese_order vem do banco
    // (hoje é NULL em todos os tokens — Fase 2b): sem ela, a "ordem em
    // português" cai para a ordem original e o aviso é exibido.
    if (orderMode === 'portuguese' && isLive && result?.portugueseOrderAvailable) {
      return list.sort((a, b) => a.portugueseOrder - b.portugueseOrder);
    }
    return list.sort((a, b) => a.originalOrder - b.originalOrder);
  }, [passage.tokens, orderMode, isLive, result?.portugueseOrderAvailable]);

  // Ao trocar de versículo, selecionar a primeira palavra do novo trecho.
  useEffect(() => {
    if (orderedTokens.length > 0) {
      setSelectedTokenId(orderedTokens[0].id);
      setPanelFocusTab('lexical');
      setWordSheetOpen(false);
    }
  }, [passage.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Palavra clicada no texto principal (21 dez 2026): o token
  // dela fica selecionado aqui, uma vez por clique — navegar
  // nos tokens do painel depois não é desfeito.
  const palavraSelecionadaRef = useMemo(
    () => ({ assinatura: '' }),
    [],
  );
  useEffect(() => {
    const codigo = panelContext?.strongCode?.trim().toUpperCase();
    if (!codigo || !isLive) return;
    const assinatura = `${panelContext?.bookId}:${panelContext?.chapter}:${panelContext?.verse}:${codigo}`;
    if (palavraSelecionadaRef.assinatura === assinatura) return;
    const token = passage.tokens.find(
      (t) => t.strongCode.trim().toUpperCase() === codigo,
    );
    if (token) {
      palavraSelecionadaRef.assinatura = assinatura;
      setSelectedTokenId(token.id);
    }
  }, [isLive, passage.tokens, panelContext, palavraSelecionadaRef]);

  const selectedToken = useMemo(
    () =>
      passage.tokens.find((t) => t.id === selectedTokenId) ?? passage.tokens[0] ?? null,
    [passage.tokens, selectedTokenId],
  );

  const handleChangeBook = (nextBookId: string) => {
    setBookId(nextBookId);
    setChapter(1);
    setVerse(1);
  };

  const handleChangeChapter = (nextChapter: number) => {
    setChapter(Math.min(Math.max(1, nextChapter), book.chapters));
  };

  const handleOpenStrongCode = (code: string, token: InterlinearWordToken) => {
    if (!code) return;
    onSelectTool({
      id: `interlinear-strong-${token.id}`,
      code,
      title: `${code} · ${token.originalWord}`,
      category: `Bíblia Interlinear · ${passage.languageLabel}`,
      summary: `Acesso ao Dicionário Strong a partir de "${token.portugueseText || PORTUGUESE_UNAVAILABLE_LABEL}" (${passage.reference}).`,
      availabilityLabel: 'Interlinear',
      iconName: 'book-marked',
      targetModuleId: 'dicionario-strong',
      contextNotes: [
        `Transliteração: ${token.transliteration}.`,
        `Classe: ${token.partOfSpeech}.`,
        `Morfologia: ${token.morphology}.`,
      ],
    });
    onNavigateModule('dicionario-strong');
  };

  const handleOpenReferenceInReader = (
    reference: string,
    token: InterlinearWordToken,
  ) => {
    onSelectTool({
      id: `interlinear-ref-${token.id}`,
      code: token.strongCode,
      title: reference,
      category: 'Referência relacionada',
      summary: `Referência associada ao termo ${token.originalWord} (${token.transliteration}).`,
      availabilityLabel: 'Acesso do Interlinear',
      iconName: 'book',
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Origem da consulta: ${passage.reference}.`,
        `Palavra selecionada: ${token.originalWord} (${token.strongCode}).`,
      ],
    });
    const ref = parseBibleReference(reference);
    onNavigateModule(
      'leitura-biblica',
      ref?.chapter
        ? abrirVersiculo(ref.bookId, ref.chapter, ref.verse ?? undefined)
        : undefined,
    );
  };

  const isRtlDisplay = testament === 'AT' && orderMode === 'original';
  const showPortugueseOrderWarning =
    orderMode === 'portuguese' && isLive && !result?.portugueseOrderAvailable;

  // Página cheia no padrão revista Genealogias (22 dez 2026);
  // no painel do Workspace (panelContext presente) fica enxuto,
  // sem manchete nem sumário, como sempre foi.
  const emPagina = !panelContext;

  return (
    <div
      className={
        emPagina
          ? '@container mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6'
          : '@container min-w-0 space-y-6'
      }
    >
      {emPagina ? (
        <SumarioRevista
          rotulo="DALET | BÍBLIA INTERLINEAR"
          titulo="DALET | BÍBLIA INTERLINEAR"
          chamada="Uma bancada só para o texto original: palavra por palavra, morfologia e sintaxe em camadas, com números Strong."
          itens={
            camada === 'palavra'
              ? [
                  { id: 'interlinear-referencia', rotulo: 'Referência e opções' },
                  { id: 'interlinear-comparacao', rotulo: 'Comparação sintática' },
                  { id: 'interlinear-palavras', rotulo: 'Palavra por palavra' },
                ]
              : [{ id: 'interlinear-camadas', rotulo: camada === 'morfologia' ? 'Morfologia' : 'Sintaxe' }]
          }
        />
      ) : null}
      {emPagina ? (
        <div id="interlinear-camadas" className="scroll-mt-24 flex flex-wrap items-center gap-2" role="tablist" aria-label="Camadas da Bíblia Interlinear">
          {([
            { id: 'palavra', rotulo: 'Palavra por palavra' },
            { id: 'morfologia', rotulo: 'Morfologia' },
            { id: 'sintaxe', rotulo: 'Sintaxe' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={camada === item.id}
              onClick={() => setCamada(item.id)}
              className={`min-h-[44px] cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                camada === item.id
                  ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-600)]'
              }`}
            >
              {item.rotulo}
            </button>
          ))}
        </div>
      ) : null}
      {emPagina && camada !== 'palavra' ? (
        <Suspense fallback={<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando a camada…</p>}>
          {camada === 'morfologia' ? (
            <AnaliseMorfologicaCamada {...props} onNavigateModule={navegarDaCamada} />
          ) : (
            <AnaliseSintaticaCamada {...props} onNavigateModule={navegarDaCamada} />
          )}
        </Suspense>
      ) : (
      <>
      {/* Controle: referência, ordem e opções (na página cheia, a
          abertura é a manchete; fica só o idioma da passagem) */}
      <header
        id={emPagina ? 'interlinear-referencia' : undefined}
        className={`rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 @[640px]:p-8 space-y-5 ${emPagina ? 'scroll-mt-24' : ''}`}
      >
        {emPagina ? (
          <p className="text-xs font-medium text-[var(--dalet-gold-700)]">
            {passage.languageLabel}
          </p>
        ) : (
          <div className="flex min-w-0 flex-col gap-4 @[760px]:flex-row @[760px]:items-end @[760px]:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--dalet-gold-700)]">
                <span>BÍBLIA INTERLINEAR</span>
                <span aria-hidden="true">·</span>
                <span>{passage.languageLabel}</span>
              </div>

              <h2 className="font-dalet-display text-3xl @[640px]:text-4xl font-semibold text-[var(--dalet-olive-950)]">
                Alinhamento palavra por palavra
              </h2>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
                Investigue cada palavra no idioma original alinhada à tradução portuguesa, consulte números Strong e compare a ordem sintática original.
              </p>
            </div>
          </div>
        )}

        {/* Seletor de referência: livro, capítulo e versículo */}
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--dalet-ink-muted)]">
            Livro
            <select
              value={bookId}
              onChange={(e) => handleChangeBook(e.target.value)}
              className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] cursor-pointer"
            >
              <optgroup label="Antigo Testamento">
                {BIBLICAL_BOOKS.filter((b) => b.testament === 'AT').map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Novo Testamento">
                {BIBLICAL_BOOKS.filter((b) => b.testament === 'NT').map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--dalet-ink-muted)]">
            Capítulo
            <select
              value={chapter}
              onChange={(e) => handleChangeChapter(Number(e.target.value))}
              className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] cursor-pointer"
            >
              {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--dalet-ink-muted)]">
            Versículo
            <input
              type="number"
              min={1}
              value={verse}
              onChange={(e) => setVerse(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)]"
            />
          </label>

          {loading && (
            <span className="pb-2 text-xs text-[var(--dalet-ink-muted)]">
              Carregando versículo…
            </span>
          )}
        </div>

        {/* Comparador de ordem sintática e visibilidade */}
        <div className="pt-4 border-t border-[var(--dalet-border)] flex flex-col gap-3 @[640px]:flex-row @[640px]:items-center @[640px]:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--dalet-ink-muted)]">
              Ordem de leitura:
            </span>
            <div
              role="group"
              aria-label="Comparar ordem do texto"
              className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
            >
              <button
                type="button"
                onClick={() => setOrderMode('original')}
                aria-pressed={orderMode === 'original'}
                className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  orderMode === 'original'
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                }`}
              >
                Ordem original ({testament === 'AT' ? 'RTL' : 'Koiné'})
              </button>
              <button
                type="button"
                onClick={() => setOrderMode('portuguese')}
                aria-pressed={orderMode === 'portuguese'}
                className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  orderMode === 'portuguese'
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                }`}
              >
                Ordem em português
              </button>
            </div>
            {showPortugueseOrderWarning && (
              <span className="text-[11px] text-[var(--dalet-gold-700)]">
                Na ordem original.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--dalet-ink)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showPronunciation}
                onChange={(e) => setShowPronunciation(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--dalet-border-strong)] accent-[var(--dalet-olive-900)]"
              />
              <span>Exibir pronúncia</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showMorphology}
                onChange={(e) => setShowMorphology(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--dalet-border-strong)] accent-[var(--dalet-olive-900)]"
              />
              <span>Exibir morfologia</span>
            </label>
          </div>
        </div>
      </header>

      {/* Aviso de fonte: base real ou conteúdo demonstrativo */}
      {passage.isDemonstrative ? (
        <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-gold-300)]/80 px-4 py-3 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          <strong className="font-semibold text-[var(--dalet-gold-700)]">
            Exemplo:
          </strong>{' '}
          {passage.sourceNotice}
        </div>
      ) : (
        <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-border)] px-4 py-3 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          <strong className="font-semibold text-[var(--dalet-olive-800)]">
            Fonte:
          </strong>{' '}
          {passage.sourceNotice}
          {result?.fontes?.length ? (
            <span className="block pt-1">
              Edição: {result.fontes.join(' · ')}
              {testament === 'AT'
                ? ' · Áudio em hebraico: voz sintética (tiny-voca-he, CC BY 4.0; ivrit.ai), pronúncia moderna.'
                : ''}
            </span>
          ) : null}
          {erroAudio && (
            <span className="block pt-1 font-semibold text-red-700">
              Não foi possível tocar o áudio em hebraico agora. Confira a internet e tente de novo.
            </span>
          )}
        </div>
      )}

      {/* Erro honesto ao consultar o banco, com nova tentativa */}
      {result?.status === 'error' && (
        <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-red-300 px-4 py-3 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          <strong className="font-semibold text-red-700">
            Não foi possível carregar o interlinear:
          </strong>{' '}
          {result.notice}{' '}
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="font-semibold text-[var(--dalet-olive-900)] underline cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Área principal: Blocos alinhados em tela ampla (detalhes abrem em Bottom Sheet) */}
      <div className="space-y-5">
        <div className="space-y-5">
          {/* Comparação entre tradução portuguesa e ordem do texto original */}
          <section
            id={emPagina ? 'interlinear-comparacao' : undefined}
            aria-label="Comparação entre tradução portuguesa e ordem original"
            className={`rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-3 ${emPagina ? 'scroll-mt-24' : ''}`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--dalet-border)]">
              <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                {passage.reference}
              </h3>
              <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                Comparação sintática
              </span>
            </div>

            <div className="grid grid-cols-1 @[720px]:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--dalet-gold-700)]">
                  {passage.isDemonstrative
                    ? 'Tradução portuguesa (exemplo)'
                    : 'Glossas em português, na ordem original (glossa por IA · não revisada)'}
                </p>
                <p className="text-[var(--dalet-ink)] leading-relaxed">
                  {passage.demoPortugueseSentence}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--dalet-olive-800)]">
                  Sequência na ordem do texto original
                </p>
                <p className="text-[var(--dalet-ink-muted)] leading-relaxed">
                  {passage.demoOriginalOrderSentence}
                </p>
              </div>
            </div>
          </section>

          {/* Alinhamento palavra por palavra */}
          <section
            id={emPagina ? 'interlinear-palavras' : undefined}
            aria-label="Alinhamento interlinear palavra por palavra"
            className={`rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-4 ${emPagina ? 'scroll-mt-24' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dalet-ink-subtle)]">
              <span>
                Clique na palavra para abrir a ficha, no código Strong para o dicionário ou no termo original para dados linguísticos.
              </span>
              <span className="font-dalet-mono">
                {orderedTokens.length} palavras
              </span>
            </div>

            {loading && orderedTokens.length === 0 ? (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Carregando palavras do interlinear…
              </p>
            ) : (
              <div
                dir={isRtlDisplay ? 'rtl' : 'ltr'}
                className="flex flex-wrap gap-3"
              >
                {orderedTokens.map((token) => {
                  const isSelected = selectedToken?.id === token.id;
                  return (
                    <article
                      key={token.id}
                      dir="ltr"
                      className={`min-w-[148px] max-w-[210px] flex-1 rounded-md border p-3.5 flex flex-col justify-between gap-2 transition-all duration-150 ${
                        isSelected
                          ? 'bg-[var(--dalet-surface-subtle)] border-[var(--dalet-gold-600)] ring-1 ring-[var(--dalet-gold-500)]/45'
                          : 'bg-[var(--dalet-ivory)]/75 border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]/65'
                      }`}
                    >
                      {/* Linha 1: Posição e número Strong clicável */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                          #{orderMode === 'original' ? token.originalOrder : token.portugueseOrder}
                        </span>
                        {token.strongCode ? (
                          <button
                            type="button"
                            onClick={() => handleOpenStrongCode(token.strongCode, token)}
                            title={`Abrir ${token.strongCode} no Dicionário Strong`}
                            className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)] hover:underline cursor-pointer focus-visible:outline-none focus-visible:underline"
                          >
                            {token.strongCode}
                          </button>
                        ) : (
                          <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                            Sem Strong
                          </span>
                        )}
                      </div>

                      {/* Linha 2: Palavra original clicável (abre dados linguísticos) */}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTokenId(token.id);
                          setPanelFocusTab('linguistic');
                          setWordSheetOpen(true);
                        }}
                        title="Visualizar informações linguísticas"
                        className="py-1 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        <span
                          dir={testament === 'AT' ? 'rtl' : 'ltr'}
                          lang={testament === 'AT' ? 'he' : 'el'}
                          className="block font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)] hover:text-[var(--dalet-olive-700)] transition-colors"
                        >
                          {token.originalWord}
                        </span>
                      </button>

                      {/* Linha 3: Transliteração, pronúncia e tradução alinhada clicável (abre ficha lexical) */}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTokenId(token.id);
                          setPanelFocusTab('lexical');
                          setWordSheetOpen(true);
                        }}
                        className="text-left space-y-1 pt-2 border-t border-[var(--dalet-border)] cursor-pointer focus-visible:outline-none"
                      >
                        <p className="text-xs italic text-[var(--dalet-ink-muted)] truncate">
                          {token.transliteration}
                        </p>

                        {showPronunciation && token.pronunciation && (
                          <p className="text-[11px] text-[var(--dalet-ink-subtle)] truncate">
                            {token.pronunciation}
                          </p>
                        )}

                        <p
                          className={`text-sm font-semibold ${
                            token.portugueseText
                              ? 'text-[var(--dalet-olive-900)]'
                              : 'text-[var(--dalet-ink-subtle)] italic font-normal'
                          }`}
                        >
                          {token.portugueseText || PORTUGUESE_UNAVAILABLE_LABEL}
                        </p>

                        {showMorphology && (
                          <p className="text-[11px] leading-snug text-[var(--dalet-ink-subtle)] pt-0.5">
                            {token.partOfSpeech}
                          </p>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Bottom Sheet de análise lexical e morfológica da palavra selecionada */}
        <DaletBottomSheet
          isOpen={wordSheetOpen && Boolean(selectedToken)}
          onClose={() => setWordSheetOpen(false)}
          size="lg"
          subtitle={
            selectedToken
              ? `${passage.reference} · ${selectedToken.strongCode || 'Sem Strong'}`
              : undefined
          }
          title={
            selectedToken
              ? `${selectedToken.originalWord} — ${selectedToken.portugueseText || PORTUGUESE_UNAVAILABLE_LABEL}`
              : 'Análise de Palavra'
          }
          ariaLabel="Detalhes da palavra no texto interlinear"
          contentClassName="p-4 sm:p-5"
        >
          <InterlinearWordDetailPanel
            token={selectedToken}
            testament={testament}
            focusTab={panelFocusTab}
            onChangeFocusTab={setPanelFocusTab}
            onOpenStrongCode={(code, token) => {
              setWordSheetOpen(false);
              handleOpenStrongCode(code, token);
            }}
            onOpenLanguagesLab={() => {
              setWordSheetOpen(false);
              onNavigateModule('laboratorio-idiomas');
            }}
            onOuvirVersiculo={testament === 'AT' ? ouvirVersiculoHebraico : undefined}
            ouvindoVersiculo={ouvindoVersiculo}
            onOpenReferenceInReader={(reference, token) => {
              setWordSheetOpen(false);
              handleOpenReferenceInReader(reference, token);
            }}
          />
        </DaletBottomSheet>
      </div>
      </>
      )}
    </div>
  );
}
