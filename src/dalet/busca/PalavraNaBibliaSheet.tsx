/**
 * Janela "Palavra na Bíblia" — a lupa do Leitor como concordância
 * (pedido de Genildo, 14 dez 2026): a pessoa procura a palavra e ela
 * busca em toda a Bíblia, os 66 livros, mostrando onde a palavra
 * aparece para a pessoa escolher a ocorrência. No topo, o verbete
 * Strong da palavra, como dicionário, quando existir.
 *
 * Mesma casca das outras janelas: celular folha de baixo para cima;
 * web popup arrastável, gaveta lateral ou tela cheia, sem borrão e
 * com o texto atrás livre. Na web, tocar numa ocorrência leva o
 * Leitor ao versículo e a janela continua aberta; no celular a folha
 * fecha, o estado fica guardado neste componente (que continua
 * montado) e o Leitor mostra "Voltar às ocorrências".
 *
 * Aba "Neste capítulo" mantém o filtro que a lupa já tinha; rodapé
 * mantém os atalhos para a busca universal e a Pesquisa Avançada.
 */

import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import {
  booleanValue,
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import { DaletButton, DaletIcon, DaletSearchInput } from '../ui';
import type { BiblicalBook, ReaderVerse } from '../data/biblicalBooks';
import type { DiscoverWord } from '../services/discoverService';
import type { SentidosPainelProps } from '../core/semanticaContrato';
import {
  buscarOcorrenciasPalavra,
  buscarVerbetesPalavra,
  codigoStrongDaConsulta,
  type OcorrenciaPalavra,
  type PaginaConcordancia,
  type TraducaoConcordancia,
} from './concordanciaPalavra';
import { nomeDaPerguntaQuem } from './respostaDireta';
import { respostaPerguntaFrequente } from './perguntasFrequentes';

// Resposta direta "quem foi X?" também na lupa do Leitor (28 dez
// 2026), preguiçosa: só baixa quando a pergunta tem essa forma.
const RespostaDiretaPersonagem = lazy(() =>
  import('./RespostaDiretaPersonagem').then((m) => ({
    default: m.RespostaDiretaPersonagem,
  })),
);
// Resposta direta de pergunta frequente também na lupa do Leitor
// (29 dez 2026), preguiçosa e sem IA.
const RespostaDiretaPergunta = lazy(() =>
  import('./RespostaDiretaPergunta').then((m) => ({
    default: m.RespostaDiretaPergunta,
  })),
);

export interface DestinoOcorrencia {
  bookId: string;
  chapter: number;
  verse: number;
  traducao: TraducaoConcordancia;
}

export interface PalavraNaBibliaSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Abertura nova (lupa, campo do menu, Ctrl+K): nonce novo com
   * consulta e tradução da leitura. Consulta null = reabrir guardada
   * ("Voltar às ocorrências"), sem mexer em nada.
   */
  abertura: {
    nonce: number;
    consulta: string | null;
    traducao: TraducaoConcordancia | null;
  };
  currentBook: BiblicalBook;
  currentChapter: number;
  verses: ReaderVerse[];
  /** Leva o Leitor à ocorrência; fecharFolha=true no celular. */
  onIrParaOcorrencia: (destino: DestinoOcorrencia, fecharFolha: boolean, palavra: string) => void;
  onAbrirFichaStrong: (code: string) => void;
  onOpenUniversalSearch: (consulta: string) => void;
  onOpenPesquisaAvancada: (consulta: string) => void;
  /**
   * Aba "Sentidos" (sistema semântico isolado, camada 1): painel
   * preguiçoso composto pelo módulo do Leitor pelo contrato do core,
   * para a busca não importar a ferramenta semântica. Sem ele, a aba
   * não aparece.
   */
  renderSentidos?: (props: SentidosPainelProps) => ReactNode;
}

type Aba = 'toda' | 'sentidos' | 'capitulo';

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Trecho do versículo com a palavra destacada. */
function TextoDestacado({
  texto,
  forma,
  palavraInteira,
}: {
  texto: string;
  forma: string;
  palavraInteira: boolean;
}) {
  const partes = useMemo<ReactNode>(() => {
    const termo = forma.trim();
    if (!termo) return texto;
    const padrao = palavraInteira
      ? new RegExp(`(?<![\\p{L}])(${escaparRegex(termo)})(?![\\p{L}])`, 'giu')
      : new RegExp(`(${escaparRegex(termo)})`, 'gi');
    const pedacos = texto.split(padrao);
    if (pedacos.length === 1) return texto;
    return pedacos.map((pedaco, indice) =>
      indice % 2 === 1 ? (
        <mark
          key={indice}
          className="rounded-sm bg-[var(--dalet-gold-100,#f3e5c3)] px-0.5 font-semibold text-inherit"
        >
          {pedaco}
        </mark>
      ) : (
        <span key={indice}>{pedaco}</span>
      ),
    );
  }, [texto, forma, palavraInteira]);
  return <>{partes}</>;
}

export function PalavraNaBibliaSheet({
  isOpen,
  onClose,
  abertura,
  currentBook,
  currentChapter,
  verses,
  onIrParaOcorrencia,
  onAbrirFichaStrong,
  onOpenUniversalSearch,
  onOpenPesquisaAvancada,
  renderSentidos,
}: PalavraNaBibliaSheetProps) {
  const [aba, setAba] = useState<Aba>('toda');
  const [consulta, setConsulta] = useState(abertura.consulta ?? '');
  // Tradução e variações lembradas: abertura nova não reseta a
  // escolha; sem escolha salva, vale a tradução da leitura.
  const [traducao, setTraducao] = useState<TraducaoConcordancia>(() =>
    loadPersistedValue(
      'dalet-palavra-traducao-v1',
      abertura.traducao ?? 'ARC',
      oneOf(['ARC', 'CVC']),
    ),
  );
  const [incluirVariacoes, setIncluirVariacoes] = useState<boolean>(() =>
    loadPersistedValue('dalet-palavra-variacoes-v1', false, booleanValue),
  );
  const [strongSelecionado, setStrongSelecionado] = useState<string | null>(null);
  const [pagina, setPagina] = useState<PaginaConcordancia | null>(null);
  const [itens, setItens] = useState<OcorrenciaPalavra[]>([]);
  const [verbetes, setVerbetes] = useState<DiscoverWord[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const rolagemRef = useRef<HTMLDivElement | null>(null);
  const rolagemGuardadaRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const sequenciaRef = useRef(0);
  const aberturaTratadaRef = useRef(abertura.nonce);

  const consultaLimpa = consulta.trim();
  // "quem foi Anaque?" procura ocorrências de "Anaque", não da frase.
  const nomePergunta = nomeDaPerguntaQuem(consultaLimpa);
  const respostaFrequente = respostaPerguntaFrequente(consultaLimpa);
  // Pergunta frequente procura o termo da resposta, não a frase.
  const termoBusca =
    nomePergunta ?? respostaFrequente?.termoBusca ?? consultaLimpa;
  const codigoDigitado = codigoStrongDaConsulta(consultaLimpa);
  const strongAtivo = strongSelecionado ?? codigoDigitado;
  const podeBuscar = codigoDigitado !== null || termoBusca.length >= 2;

  // Abertura nova: consulta nova, aba "Toda a Bíblia", lista do
  // começo. Tradução e variações são escolha lembrada e não
  // resetam. Reabrir guardada não mexe em nada.
  useEffect(() => {
    if (aberturaTratadaRef.current === abertura.nonce) return;
    aberturaTratadaRef.current = abertura.nonce;
    if (abertura.consulta === null) return;
    setConsulta(abertura.consulta);
    setAba('toda');
    setStrongSelecionado(null);
    rolagemGuardadaRef.current = 0;
  }, [abertura]);

  // Campo focado ao abrir; rolagem da lista restaurada ao reabrir.
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      if (rolagemRef.current) {
        rolagemRef.current.scrollTop = rolagemGuardadaRef.current;
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Busca da aba "Toda a Bíblia": debounce, cancelamento real e
  // cache no serviço. O verbete do topo busca junto, sem travar a
  // lista se falhar.
  useEffect(() => {
    abortRef.current?.abort();
    if (!podeBuscar) {
      setPagina(null);
      setItens([]);
      setVerbetes([]);
      setBuscando(false);
      setErro(null);
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    const sequencia = ++sequenciaRef.current;
    setBuscando(true);
    setErro(null);
    const timer = window.setTimeout(() => {
      void buscarOcorrenciasPalavra({
        consulta: termoBusca,
        traducao,
        incluirVariacoes,
        strongCode: strongSelecionado,
        deslocamento: 0,
        signal: controller.signal,
      })
        .then((resultado) => {
          if (sequencia !== sequenciaRef.current) return;
          setPagina(resultado);
          setItens(resultado.itens);
          setBuscando(false);
          rolagemGuardadaRef.current = 0;
          if (rolagemRef.current) rolagemRef.current.scrollTop = 0;
        })
        .catch((falha: unknown) => {
          if (sequencia !== sequenciaRef.current || controller.signal.aborted) return;
          setBuscando(false);
          setPagina(null);
          setItens([]);
          setErro(
            falha instanceof Error
              ? falha.message
              : 'Não foi possível buscar agora. Tente de novo.',
          );
        });
      void buscarVerbetesPalavra(strongAtivo ?? termoBusca, controller.signal)
        .then((resultado) => {
          if (sequencia === sequenciaRef.current) setVerbetes(resultado);
        })
        .catch(() => {
          if (sequencia === sequenciaRef.current) setVerbetes([]);
        });
    }, 400);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
    // strongAtivo deriva de consulta/strongSelecionado, já nas deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termoBusca, traducao, incluirVariacoes, strongSelecionado, podeBuscar]);

  const mostrarMais = () => {
    if (!pagina || carregandoMais || itens.length >= pagina.total) return;
    const controller = new AbortController();
    const sequencia = sequenciaRef.current;
    setCarregandoMais(true);
    void buscarOcorrenciasPalavra({
      consulta: termoBusca,
      traducao,
      incluirVariacoes,
      strongCode: strongSelecionado,
      deslocamento: itens.length,
      signal: controller.signal,
    })
      .then((resultado) => {
        if (sequencia !== sequenciaRef.current) return;
        setItens((atuais) => [...atuais, ...resultado.itens]);
        setCarregandoMais(false);
      })
      .catch(() => {
        if (sequencia === sequenciaRef.current) setCarregandoMais(false);
      });
  };

  // Aba "Neste capítulo": o filtro que a lupa já tinha, intacto.
  const matchesCapitulo = useMemo(() => {
    const q = termoBusca.toLowerCase();
    if (!q) return verses.slice(0, 12);
    return verses.filter(
      (v) => v.text.toLowerCase().includes(q) || String(v.number) === q,
    );
  }, [termoBusca, verses]);

  // Agrupa as ocorrências carregadas por livro, na ordem em que vêm
  // (ordem bíblica), com a contagem do livro quando a base a dá.
  const grupos = useMemo(() => {
    const saida: Array<{
      bookId: string;
      bookName: string;
      bookCount: number | null;
      itens: OcorrenciaPalavra[];
    }> = [];
    for (const item of itens) {
      const ultimo = saida[saida.length - 1];
      if (ultimo && ultimo.bookId === item.bookId) {
        ultimo.itens.push(item);
      } else {
        saida.push({
          bookId: item.bookId,
          bookName: item.bookName,
          bookCount: item.bookCount,
          itens: [item],
        });
      }
    }
    return saida;
  }, [itens]);

  const formaDestacada = pagina?.formaBuscada ?? termoBusca;
  const palavraInteira = pagina?.modo === 'palavra-inteira';

  const rotuloTotal = (() => {
    if (!pagina) return null;
    const total = pagina.total.toLocaleString('pt-BR');
    if (pagina.modo === 'strong') {
      return `${total} versículo(s) com ${strongAtivo} no original · texto ARC`;
    }
    const base =
      pagina.modo === 'palavra-inteira'
        ? `versículo(s) com a palavra “${pagina.formaBuscada}”`
        : `versículo(s) com o trecho “${pagina.formaBuscada}”`;
    return `${total} ${base} na ${pagina.traducao}`;
  })();

  const trocarConsulta = (valor: string) => {
    setConsulta(valor);
    // Digitar outra palavra sai do modo Strong escolhido no verbete.
    if (strongSelecionado) setStrongSelecionado(null);
  };

  return (
    <DaletBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Palavra na Bíblia"
      subtitle="Onde a palavra aparece nos 66 livros"
      size="lg"
      defaultExpanded
      ariaLabel="Concordância da palavra em toda a Bíblia"
      bodyScroll={false}
      contentClassName="p-0"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[var(--dalet-ink-muted)]">
            Procurar assunto, pessoa ou lugar?
          </span>
          <span className="flex flex-wrap gap-2">
            <DaletButton
              variant="primary"
              size="sm"
              leadingIcon={<DaletIcon name="search" size={14} />}
              onClick={() => {
                onClose();
                onOpenUniversalSearch(consultaLimpa);
              }}
            >
              Busca universal
            </DaletButton>
            <DaletButton
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                onOpenPesquisaAvancada(strongAtivo ?? termoBusca);
              }}
            >
              Pesquisa Avançada
            </DaletButton>
          </span>
        </div>
      }
    >
      {(janela) => (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 space-y-3 px-4 pt-4 sm:px-5">
            <DaletSearchInput
              autoFocus
              value={consulta}
              onChange={trocarConsulta}
              placeholder="Palavra, expressão ou código Strong (ex.: coração, H7225)"
              aria-label="Palavra para procurar em toda a Bíblia"
            />
            <div
              role="tablist"
              aria-label="Onde procurar"
              className="flex rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-1"
            >
              {(
                [
                  ['toda', 'Toda a Bíblia'],
                  ...(renderSentidos
                    ? [['sentidos', 'Sentidos'] as [Aba, string]]
                    : []),
                  ['capitulo', 'Neste capítulo'],
                ] as Array<[Aba, string]>
              ).map(([id, rotulo]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={aba === id}
                  onClick={() => setAba(id)}
                  className={`min-h-[44px] flex-1 rounded-full px-3 text-sm font-semibold transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    aba === id
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-olive-950)]'
                  }`}
                >
                  {rotulo}
                </button>
              ))}
            </div>

            {aba === 'toda' && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <div
                  role="group"
                  aria-label="Tradução da busca"
                  className="flex rounded-full border border-[var(--dalet-border)] p-0.5"
                >
                  {(['ARC', 'CVC'] as TraducaoConcordancia[]).map((opcao) => (
                    <button
                      key={opcao}
                      type="button"
                      aria-pressed={traducao === opcao && !strongAtivo}
                      disabled={Boolean(strongAtivo)}
                      onClick={() => {
                        setTraducao(opcao);
                        persistValue('dalet-palavra-traducao-v1', opcao);
                      }}
                      className={`min-h-[44px] rounded-full px-4 text-sm font-bold transition-colors cursor-pointer touch-manipulation disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        traducao === opcao && !strongAtivo
                          ? 'bg-[var(--dalet-gold-600)] text-white'
                          : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-olive-950)]'
                      }`}
                    >
                      {opcao}
                    </button>
                  ))}
                </div>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-[var(--dalet-ink)]">
                  <input
                    type="checkbox"
                    checked={incluirVariacoes}
                    disabled={Boolean(strongAtivo) || traducao === 'CVC'}
                    onChange={(event) => {
                      setIncluirVariacoes(event.target.checked);
                      persistValue(
                        'dalet-palavra-variacoes-v1',
                        event.target.checked,
                      );
                    }}
                    className="h-5 w-5 accent-[var(--dalet-gold-600)]"
                  />
                  Incluir variações (plural e derivações)
                </label>
              </div>
            )}
          </div>

          <div
            ref={rolagemRef}
            onScroll={(event) => {
              rolagemGuardadaRef.current = event.currentTarget.scrollTop;
            }}
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 pb-5 pt-3 sm:px-5"
          >
            {aba === 'sentidos' && renderSentidos ? (
              renderSentidos({
                termo: termoBusca,
                onVerOcorrencias: (code) => {
                  setStrongSelecionado(code);
                  setAba('toda');
                },
                onAbrirFichaStrong,
                onIrParaReferencia: (ref) =>
                  onIrParaOcorrencia(
                    { ...ref, traducao: 'ARC' },
                    !janela.isWeb,
                    consultaLimpa,
                  ),
              })
            ) : aba === 'capitulo' ? (
              <div className="space-y-2">
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  {consultaLimpa
                    ? `${matchesCapitulo.length} versículo(s) correspondente(s) em ${currentBook.name} ${currentChapter}`
                    : `Versículos de ${currentBook.name} ${currentChapter} (toque para ir diretamente)`}
                </p>
                {matchesCapitulo.length > 0 ? (
                  <div className="space-y-1.5">
                    {matchesCapitulo.map((v) => (
                      <button
                        key={v.number}
                        type="button"
                        onClick={() =>
                          onIrParaOcorrencia(
                            {
                              bookId: currentBook.id,
                              chapter: currentChapter,
                              verse: v.number,
                              traducao,
                            },
                            !janela.isWeb,
                            termoBusca || `${currentBook.name} ${currentChapter}`,
                          )
                        }
                        className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/50 px-3.5 py-2.5 text-left transition-colors cursor-pointer hover:border-[var(--dalet-gold-500)] hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                      >
                        <span className="mb-0.5 block font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                          {currentBook.abbr} {currentChapter}:{v.number}
                        </span>
                        <span className="block font-serif text-sm leading-relaxed text-[var(--dalet-ink)]">
                          <TextoDestacado
                            texto={v.text}
                            forma={termoBusca}
                            palavraInteira={false}
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-center text-sm text-[var(--dalet-ink-muted)]">
                    Nenhuma ocorrência para “{termoBusca}” neste capítulo.
                    Veja na aba “Toda a Bíblia”.
                  </p>
                )}
              </div>
            ) : !podeBuscar ? (
              <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                Digite uma palavra para ver todos os versículos em que ela
                aparece nos 66 livros, com o verbete do original no topo
                quando existir. Também aceita código Strong, como H7225.
              </p>
            ) : (
              <div className="space-y-3">
                {respostaFrequente && (
                  <Suspense fallback={null}>
                    <RespostaDiretaPergunta
                      consulta={consultaLimpa}
                      onAbrirDestino={() => undefined}
                      onAbrirVersiculo={(bookId, chapter, verse) =>
                        onIrParaOcorrencia(
                          { bookId, chapter, verse, traducao },
                          !janela.isWeb,
                          termoBusca,
                        )
                      }
                    />
                  </Suspense>
                )}
                {nomePergunta && (
                  <Suspense fallback={null}>
                    <RespostaDiretaPersonagem
                      consulta={consultaLimpa}
                      onAbrirDestino={() => undefined}
                      onAbrirVersiculo={(bookId, chapter, verse) =>
                        onIrParaOcorrencia(
                          { bookId, chapter, verse, traducao },
                          !janela.isWeb,
                          termoBusca,
                        )
                      }
                    />
                  </Suspense>
                )}
                {verbetes.length > 0 && (
                  <div className="space-y-2">
                    {verbetes.map((verbete) => (
                      <div
                        key={verbete.code}
                        className="rounded-lg border border-[var(--dalet-gold-500)]/60 bg-[var(--dalet-ivory)]/70 px-3.5 py-3"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-dalet-mono text-xs font-bold text-[var(--dalet-gold-700)]">
                            {verbete.code}
                          </span>
                          <span className="text-lg font-semibold leading-none text-[var(--dalet-olive-950)]">
                            {verbete.originalWord}
                          </span>
                          {verbete.transliteration && (
                            <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                              {verbete.transliteration}
                            </span>
                          )}
                          <span className="text-[11px] text-[var(--dalet-ink-subtle)]">
                            {verbete.language === 'hebrew' ? 'Hebraico' : 'Grego'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink)]">
                          {verbete.shortDefinitionPt}
                        </p>
                        {verbete.definitionPtStatus === 'ia' && (
                          <p className="mt-0.5 text-[11px] text-[var(--dalet-ink-subtle)]">
                            Português por IA · não revisado
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-2">
                          <DaletButton
                            variant={strongAtivo === verbete.code ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setStrongSelecionado(verbete.code)}
                          >
                            Ocorrências de {verbete.code}
                          </DaletButton>
                          <DaletButton
                            variant="secondary"
                            size="sm"
                            onClick={() => onAbrirFichaStrong(verbete.code)}
                          >
                            Ficha completa
                          </DaletButton>
                        </div>
                      </div>
                    ))}
                    {strongSelecionado && (
                      <button
                        type="button"
                        onClick={() => setStrongSelecionado(null)}
                        className="min-h-[44px] text-sm font-semibold text-[var(--dalet-gold-700)] underline-offset-2 cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                      >
                        Voltar à palavra “{termoBusca}” em português
                      </button>
                    )}
                  </div>
                )}

                {buscando && (
                  <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
                    Procurando em toda a Bíblia…
                  </p>
                )}
                {erro && !buscando && (
                  <p
                    role="alert"
                    className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-sm text-[var(--dalet-ink)]"
                  >
                    {erro}
                  </p>
                )}
                {pagina && !buscando && (
                  <>
                    <p className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                      {rotuloTotal}
                    </p>
                    {pagina.formaBuscada !== termoBusca && !strongAtivo && (
                      <p className="text-xs text-[var(--dalet-ink-muted)]">
                        A forma digitada não aparece; buscamos “{pagina.formaBuscada}”.
                      </p>
                    )}
                    {pagina.modo === 'trecho' && pagina.traducao === 'CVC' && (
                      <p className="text-xs text-[var(--dalet-ink-muted)]">
                        Na CVC a busca é por trecho: inclui plural e derivações.
                      </p>
                    )}
                    {pagina.total === 0 ? (
                      <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-center text-sm text-[var(--dalet-ink-muted)]">
                        Nenhum versículo com “{termoBusca}” na {pagina.traducao}.
                        Confira a grafia ou inclua as variações.
                      </p>
                    ) : (
                      <>
                        {grupos.map((grupo) => (
                          <div key={grupo.bookId} className="space-y-1.5">
                            <h3 className="pt-1 text-xs font-bold uppercase tracking-wide text-[var(--dalet-gold-700)]">
                              {grupo.bookName}
                              {grupo.bookCount !== null &&
                                ` · ${grupo.bookCount.toLocaleString('pt-BR')} versículo(s)`}
                            </h3>
                            {grupo.itens.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() =>
                                  onIrParaOcorrencia(
                                    {
                                      bookId: item.bookId,
                                      chapter: item.chapter,
                                      verse: item.verse,
                                      traducao: pagina.traducao,
                                    },
                                    !janela.isWeb,
                                    strongAtivo ?? termoBusca,
                                  )
                                }
                                className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/50 px-3.5 py-2.5 text-left transition-colors cursor-pointer hover:border-[var(--dalet-gold-500)] hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                              >
                                <span className="mb-0.5 flex flex-wrap items-baseline gap-x-2">
                                  <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                                    {item.bookName} {item.chapter}:{item.verse}
                                  </span>
                                  {item.originalWord && (
                                    <span className="text-xs text-[var(--dalet-ink-muted)]">
                                      {item.originalWord}
                                    </span>
                                  )}
                                </span>
                                <span className="block font-serif text-sm leading-relaxed text-[var(--dalet-ink)]">
                                  <TextoDestacado
                                    texto={item.text}
                                    forma={strongAtivo ? '' : formaDestacada}
                                    palavraInteira={palavraInteira}
                                  />
                                </span>
                              </button>
                            ))}
                          </div>
                        ))}
                        {itens.length < pagina.total && (
                          <DaletButton
                            variant="secondary"
                            size="sm"
                            onClick={mostrarMais}
                            disabled={carregandoMais}
                            className="w-full"
                          >
                            {carregandoMais
                              ? 'Carregando…'
                              : `Mostrar mais (${itens.length.toLocaleString('pt-BR')} de ${pagina.total.toLocaleString('pt-BR')})`}
                          </DaletButton>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </DaletBottomSheet>
  );
}

export interface PalavraNaBibliaHostProps
  extends Omit<PalavraNaBibliaSheetProps, 'isOpen' | 'onClose' | 'abertura'> {
  estado: {
    open: boolean;
    abertura: PalavraNaBibliaSheetProps['abertura'];
    voltarPalavra: string | null;
    fechar: () => void;
    reabrir: () => void;
    descartarVoltar: () => void;
  };
}

/**
 * Janela + botão flutuante do celular ("Voltar às ocorrências"),
 * para o LeituraBiblicaModule só ligar os destinos. Na web a janela
 * continua aberta ao ir a uma ocorrência, então não há botão.
 */
export function PalavraNaBibliaHost({
  estado,
  ...props
}: PalavraNaBibliaHostProps) {
  return (
    <>
      <PalavraNaBibliaSheet
        isOpen={estado.open}
        onClose={estado.fechar}
        abertura={estado.abertura}
        {...props}
      />
      {estado.voltarPalavra && !estado.open && (
        <div className="fixed bottom-24 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={estado.reabrir}
            className="flex min-h-[48px] min-w-0 items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] py-2 pl-4 pr-3 text-sm font-semibold text-[var(--dalet-ivory)] shadow-lg cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="search" size={16} className="shrink-0" />
            <span className="truncate">
              Voltar às ocorrências de “{estado.voltarPalavra}”
            </span>
          </button>
          <button
            type="button"
            onClick={estado.descartarVoltar}
            aria-label="Descartar voltar às ocorrências"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] shadow-lg cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="close" size={16} />
          </button>
        </div>
      )}
    </>
  );
}
