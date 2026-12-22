/**
 * Aba "Livros da Bíblia" da Biblioteca, elevada a página editorial
 * "Livros e capítulos" (22 dez 2026, arranjo aprovado por Genildo):
 * cabeçalho DALET | LIVROS verde profundo/dourado reaproveitando a
 * arte da estante da Biblioteca, sumário interno discreto rolando
 * para as seções reais, indicadores calculados do catálogo, busca
 * sem acento e filtros que continuam como o usuário deixou
 * (salvos no aparelho). Mesma página no Modo Simples e no Estudo;
 * nenhum módulo/menu novo — a entrada continua sendo esta aba, e o
 * clique no livro abre a página interna dele (Lote 2), sem perder
 * busca nem filtros ao voltar.
 */
import { useMemo, useRef, useState } from 'react';
import imgEstante from '../../assets/images/biblioteca-estante-larga-seis-livros-v5.webp';
import { usePersistedState } from '../core/usePersistedState';
import { useModoApp } from '../core/modoApp';
import {
  BIBLIOTECA_BOOKS,
  BIBLIOTECA_CATEGORIES,
  type BibliotecaBookEntry,
  type BibliotecaCategoryId,
} from '../data/bibliotecaBiblicaData';
import {
  loadReaderFavorites,
  loadReaderHistory,
  loadReaderPosition,
  persistReaderPosition,
} from '../services/readerPersistenceService';
import { LivroInternoView } from './LivroInternoView';
import type { DaletModuleProps } from '../types/navigation';
import { BookLibraryCard, DaletSearchInput, EmptyState } from '../ui';
import {
  alternarCapituloLido,
  CAPITULOS_LIDOS_PADRAO,
  CHAVE_CAPITULOS_LIDOS,
  CHAVE_FILTROS_LIVROS,
  continuarLendo,
  destinoFerramentaDoLivro,
  destinoLeitorDoLivro,
  favoritosRecentes,
  FILTROS_LIVROS_PADRAO,
  filtrarLivros,
  indicadoresLivros,
  progressoDoLivro,
  progressoGeral,
  sanearCapitulosLidos,
  sanearFiltrosLivros,
  type CapitulosLidos,
  type FiltrosLivros,
  type ReferenciaLeitura,
  type TestamentoFiltro,
  type TraducaoLivros,
} from './livrosBibliaPagina';
import './livros-biblia.css';

type SecaoSumario = 'visao-geral' | 'antigo' | 'novo' | 'categorias';

const SUMARIO: Array<{ id: SecaoSumario; rotulo: string }> = [
  { id: 'visao-geral', rotulo: 'Visão geral' },
  { id: 'antigo', rotulo: 'Antigo Testamento' },
  { id: 'novo', rotulo: 'Novo Testamento' },
  { id: 'categorias', rotulo: 'Categorias' },
];

export function LivrosBibliaView({ onNavigateModule }: DaletModuleProps) {
  const { modo } = useModoApp();
  // Busca e filtros persistem no aparelho (regra de Genildo).
  const [filtros, setFiltros] = usePersistedState<FiltrosLivros>(
    CHAVE_FILTROS_LIVROS,
    FILTROS_LIVROS_PADRAO,
    sanearFiltrosLivros,
  );
  // Capítulos marcados como lidos neste aparelho: progresso sai
  // só deste registro, nunca de abrir um capítulo.
  const [capitulosLidos, setCapitulosLidos] =
    usePersistedState<CapitulosLidos>(
      CHAVE_CAPITULOS_LIDOS,
      CAPITULOS_LIDOS_PADRAO,
      sanearCapitulosLidos,
    );
  const [focusedBook, setFocusedBook] =
    useState<BibliotecaBookEntry>(BIBLIOTECA_BOOKS[0]);
  // Página interna do livro aberto; null = catálogo. Voltar não
  // perde busca nem filtros, que vivem no estado persistido acima.
  const [livroAberto, setLivroAberto] = useState<BibliotecaBookEntry | null>(
    null,
  );
  const [secaoAtiva, setSecaoAtiva] = useState<SecaoSumario>('visao-geral');
  // Contexto real do aparelho — última referência do
  // histórico, favoritos recentes e a tradução salva no Leitor,
  // visível e trocável aqui sem perder o contexto.
  const [traducao, setTraducao] = useState<TraducaoLivros>(
    () => loadReaderPosition().translationId,
  );
  const [ultimaLeitura] = useState(() =>
    continuarLendo(loadReaderHistory()),
  );
  const [favoritos] = useState(() =>
    favoritosRecentes(Object.values(loadReaderFavorites())),
  );
  const paginaRef = useRef<HTMLDivElement>(null);

  const indicadores = useMemo(() => indicadoresLivros(), []);
  const progresso = useMemo(
    () => progressoGeral(capitulosLidos),
    [capitulosLidos],
  );
  const { busca, testamento, categoria } = filtros;

  const availableCategories = useMemo(() => {
    if (testamento === 'ALL') return BIBLIOTECA_CATEGORIES;
    return BIBLIOTECA_CATEGORIES.filter((c) => c.testament === testamento);
  }, [testamento]);

  const filteredBooks = useMemo(() => filtrarLivros(filtros), [filtros]);

  const groupedSections = useMemo(() => {
    return availableCategories
      .filter((cat) => categoria === 'ALL' || cat.id === categoria)
      .map((cat) => ({
        category: cat,
        books: filteredBooks.filter((b) => b.libraryCategoryId === cat.id),
      }))
      .filter((section) => section.books.length > 0);
  }, [availableCategories, categoria, filteredBooks]);

  const rolarPara = (id: string) => {
    const alvo = paginaRef.current?.querySelector<HTMLElement>(`#${id}`);
    if (!alvo) return;
    const movimentoReduzido = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    alvo.scrollIntoView({
      behavior: movimentoReduzido ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const irParaSecao = (secao: SecaoSumario) => {
    setSecaoAtiva(secao);
    if (secao === 'visao-geral') {
      rolarPara('livros-visao-geral');
    } else if (secao === 'categorias') {
      rolarPara('livros-categorias');
    } else {
      // Leva à seção real do testamento: o filtro acompanha para a
      // seção existir na página; a busca digitada é preservada.
      setFiltros((atual) => ({
        ...atual,
        testamento: secao === 'antigo' ? 'AT' : 'NT',
        categoria: 'ALL',
      }));
      // Espera a grade remontar com o testamento escolhido.
      requestAnimationFrame(() => rolarPara('livros-grade'));
    }
  };

  const handleTestamentChange = (next: TestamentoFiltro) => {
    setFiltros((atual) => ({ ...atual, testamento: next, categoria: 'ALL' }));
  };

  const handleCategoryChange = (next: 'ALL' | BibliotecaCategoryId) => {
    setFiltros((atual) => ({ ...atual, categoria: next }));
  };

  const limparTudo = () => setFiltros(FILTROS_LIVROS_PADRAO);

  const handleOpenBookSelector = (book: BibliotecaBookEntry) => {
    setFocusedBook(book);
    setLivroAberto(book);
  };

  // Contrato tipado livro → Leitor, preservando a tradução que o
  // usuário deixou salva no Leitor (ARC/CVC).
  const handleOpenInReader = (book: BibliotecaBookEntry, chapter: number) => {
    onNavigateModule(
      'leitura-biblica',
      destinoLeitorDoLivro(book, chapter, traducao),
    );
  };

  const abrirReferencia = (ref: ReferenciaLeitura) => {
    onNavigateModule(
      'leitura-biblica',
      destinoLeitorDoLivro(ref.livro, ref.capitulo, traducao, ref.versiculo),
    );
  };

  // Trocar a tradução aqui grava na mesma posição do Leitor
  // (livro/capítulo/versículo/fonte preservados): ao abrir, o
  // Leitor já nasce na tradução escolhida.
  const trocarTraducao = (nova: TraducaoLivros) => {
    setTraducao(nova);
    persistReaderPosition({ ...loadReaderPosition(), translationId: nova });
  };

  if (livroAberto) {
    return (
      <LivroInternoView
        livro={livroAberto}
        onVoltar={() => setLivroAberto(null)}
        onTrocarLivro={(livro) => {
          setFocusedBook(livro);
          setLivroAberto(livro);
        }}
        onAbrirCapitulo={handleOpenInReader}
        modoEstudo={modo === 'estudo'}
        traducao={traducao}
        capitulosLidos={capitulosLidos}
        onAlternarCapituloLido={(book, chapter) =>
          setCapitulosLidos((atual) =>
            alternarCapituloLido(atual, book, chapter),
          )
        }
        onAbrirFerramenta={(book, chapter, ferramenta) =>
          onNavigateModule(
            'leitura-biblica',
            destinoFerramentaDoLivro(book, chapter, ferramenta.id, traducao),
          )
        }
      />
    );
  }

  const numero = (valor: number) => valor.toLocaleString('pt-BR');

  return (
    <div ref={paginaRef} className="dalet-livros-pagina space-y-7">
      {/* Cabeçalho editorial: arte existente da Biblioteca sob véu
          verde profundo, manchete e caminho da página. */}
      <header className="relative overflow-hidden rounded-2xl bg-[#10231a] text-[#f3ead2] shadow-[0_14px_32px_rgba(16,43,20,0.22)]">
        <img
          src={imgEstante}
          alt=""
          aria-hidden="true"
          decoding="async"
          width={1920}
          height={913}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#10231a] via-[#10231a]/82 to-[#3a2c12]/55"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 right-4 select-none font-dalet-display text-[9rem] leading-none text-[#d9b45c]/15"
        >
          ד
        </span>
        <div className="relative space-y-3 px-5 py-7 sm:px-9 sm:py-9">
          <nav
            aria-label="Caminho da página"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#cdbd8f]"
          >
            Dalet <span aria-hidden="true">/</span> Biblioteca{' '}
            <span aria-hidden="true">/</span>{' '}
            <span aria-current="page" className="text-[#e4c77b]">
              Livros e capítulos
            </span>
          </nav>
          <h2 className="dalet-livros-manchete font-dalet-display font-semibold">
            DALET <span className="text-[#e4c77b]">|</span> LIVROS
          </h2>
          <p className="max-w-2xl text-[15px] leading-relaxed text-[#e8dfc6] sm:text-base">
            Explore os livros das Escrituras, navegue pelos capítulos e
            aprofunde sua compreensão da Palavra de Deus.
          </p>
        </div>
      </header>

      {/* Sumário interno discreto: rola para as seções reais desta
          página, sem repetir as abas da Biblioteca. */}
      <nav
        aria-label="Sumário desta página"
        className="dalet-livros-sumario -mt-3 flex items-center gap-1.5 px-0.5 py-1"
      >
        <span
          aria-hidden="true"
          className="shrink-0 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-gold-700)]"
        >
          Sumário
        </span>
        {SUMARIO.map((item) => {
          const ativa = secaoAtiva === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => irParaSecao(item.id)}
              aria-current={ativa ? 'true' : undefined}
              className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                ativa
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              {item.rotulo}
            </button>
          );
        })}
      </nav>

      {/* Visão geral: indicadores reais calculados do catálogo. */}
      <section
        id="livros-visao-geral"
        aria-labelledby="livros-visao-geral-titulo"
        className="dalet-livros-secao space-y-5"
      >
        <div className="space-y-1.5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--dalet-gold-700)]">
            Biblioteca Bíblica
          </p>
          <h3
            id="livros-visao-geral-titulo"
            className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)] sm:text-4xl"
          >
            Os {numero(indicadores.livros)} livros em ordem canônica
          </h3>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Agrupados por categoria — toque num livro para ver os capítulos e
            abrir a leitura.
          </p>
          <div
            aria-hidden="true"
            className="mx-auto h-0.5 w-28 bg-[var(--dalet-gold-500)]"
          />
        </div>

        <dl className="dalet-livros-indicadores">
          {[
            { valor: indicadores.livros, rotulo: 'Livros' },
            { valor: indicadores.capitulos, rotulo: 'Capítulos' },
            {
              valor: indicadores.antigoTestamento,
              rotulo: 'Antigo Testamento',
            },
            { valor: indicadores.novoTestamento, rotulo: 'Novo Testamento' },
          ].map((indicador) => (
            <div
              key={indicador.rotulo}
              className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-4 text-center"
            >
              <dd className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)] sm:text-4xl">
                {numero(indicador.valor)}
              </dd>
              <dt className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
                {indicador.rotulo}
              </dt>
            </div>
          ))}
        </dl>


        <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
            Capítulos lidos
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            {progresso.lidos > 0
              ? `${numero(progresso.lidos)} de ${numero(progresso.total)} capítulos lidos · ${progresso.percentual}%`
              : 'Nenhum capítulo marcado como lido ainda. Abra um livro e marque os capítulos que você já leu.'}
          </p>
          <div
            role="progressbar"
            aria-label="Progresso geral de leitura da Bíblia"
            aria-valuemin={0}
            aria-valuemax={progresso.total}
            aria-valuenow={progresso.lidos}
            aria-valuetext={`${numero(progresso.lidos)} de ${numero(progresso.total)} capítulos lidos, ${progresso.percentual}%`}
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--dalet-border)]"
          >
            <div
              aria-hidden="true"
              className="h-full rounded-full bg-[var(--dalet-gold-500)] transition-[width]"
              style={{ width: `${progresso.percentual}%` }}
            />
          </div>
        </div>

        {/* Continuar lendo e tradução: contexto real do aparelho,
            sem inventar histórico. Favoritos/Histórico completos
            continuam nas abas próprias da Biblioteca. */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
              Continuar lendo
            </p>
            {ultimaLeitura ? (
              <>
                <p className="mt-1 font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                  {ultimaLeitura.rotulo}
                </p>
                <button
                  type="button"
                  onClick={() => abrirReferencia(ultimaLeitura)}
                  className="mt-2 min-h-[40px] cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-4 text-sm font-medium text-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                >
                  Continuar em {traducao}
                </button>
              </>
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                Você ainda não leu neste aparelho. Escolha um livro
                abaixo e comece — a última referência aparece aqui.
              </p>
            )}
            {favoritos.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {favoritos.map((fav) => (
                  <button
                    key={fav.rotulo}
                    type="button"
                    onClick={() => abrirReferencia(fav)}
                    aria-label={`Abrir favorito ${fav.rotulo}`}
                    className="min-h-[40px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-3 text-xs font-medium text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    ★ {fav.rotulo}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
              Tradução da leitura
            </p>
            <div
              role="group"
              aria-label="Escolher a tradução"
              className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--dalet-border)] p-1"
            >
              {(['ARC', 'CVC'] as const).map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  onClick={() => trocarTraducao(opcao)}
                  aria-pressed={traducao === opcao}
                  className={`min-h-[40px] cursor-pointer rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    traducao === opcao
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)]'
                  }`}
                >
                  {opcao}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              {traducao === 'ARC'
                ? 'Almeida Revista e Corrigida — vale para o capítulo que você abrir e fica como você deixou.'
                : 'CVC — vale para o capítulo que você abrir e fica como você deixou.'}
            </p>
          </div>
        </div>

        <DaletSearchInput
          value={busca}
          onChange={(valor) =>
            setFiltros((atual) => ({ ...atual, busca: valor }))
          }
          placeholder="Buscar livro por nome ou abreviação — ex.: genesis, Gn, salmos…"
          aria-label="Buscar livro por nome, abreviação ou categoria"
        />
      </section>

      {/* Filtros de testamento e categoria, salvos no aparelho. */}
      <section
        id="livros-categorias"
        aria-label="Filtrar os livros"
        className="dalet-livros-secao space-y-3"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filtrar por testamento"
            className="inline-flex max-w-full flex-wrap items-center gap-1 self-start rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1"
          >
            {[
              {
                id: 'ALL' as const,
                label: `Todos (${numero(indicadores.livros)})`,
              },
              {
                id: 'AT' as const,
                label: `Antigo Testamento (${numero(indicadores.antigoTestamento)})`,
              },
              {
                id: 'NT' as const,
                label: `Novo Testamento (${numero(indicadores.novoTestamento)})`,
              },
            ].map((tab) => {
              const active = testamento === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTestamentChange(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span
            aria-live="polite"
            className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]"
          >
            {numero(filteredBooks.length)}{' '}
            {filteredBooks.length === 1 ? 'livro exibido' : 'livros exibidos'}
            {' · busca sem acento, filtros como você deixou'}
          </span>
        </div>

        <div
          role="group"
          aria-label="Filtrar por categoria literária"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange('ALL')}
            aria-pressed={categoria === 'ALL'}
            className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              categoria === 'ALL'
                ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)]'
            }`}
          >
            Todas as categorias
          </button>

          {availableCategories.map((cat) => {
            const active = categoria === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                aria-pressed={active}
                className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  active
                    ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)]'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Grade agrupada por categoria; o clique abre a página
          interna do livro, sem sair desta aba. */}
      <div id="livros-grade" className="dalet-livros-secao">
        {groupedSections.length > 0 ? (
          <div className="space-y-9">
            {groupedSections.map(({ category: cat, books }) => {
              const sectionChapters = books.reduce(
                (sum, b) => sum + b.chapters,
                0,
              );
              return (
                <section
                  key={cat.id}
                  id={`livros-categoria-${cat.id}`}
                  aria-labelledby={`cat-heading-${cat.id}`}
                  className="dalet-livros-secao space-y-4"
                >
                  <div className="flex flex-col gap-1 border-b-2 border-[var(--dalet-gold-500)]/50 pb-2.5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
                        {cat.testamentLabel}
                      </p>
                      <h3
                        id={`cat-heading-${cat.id}`}
                        className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                      >
                        {cat.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--dalet-ink-muted)] sm:text-sm">
                        {cat.description}
                      </p>
                    </div>

                    <span className="shrink-0 font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                      {numero(books.length)}{' '}
                      {books.length === 1 ? 'livro' : 'livros'} ·{' '}
                      {numero(sectionChapters)}{' '}
                      {sectionChapters === 1 ? 'capítulo' : 'capítulos'}
                    </span>
                  </div>

                  <div className="dalet-livros-grade">
                    {books.map((book) => {
                      const progressoLivro = progressoDoLivro(
                        capitulosLidos,
                        book,
                      );
                      return (
                        <div key={book.id} className="min-w-0 space-y-1.5">
                          <BookLibraryCard
                            book={book}
                            isSelected={focusedBook.id === book.id}
                            onSelectBook={handleOpenBookSelector}
                          />
                          {progressoLivro.lidos > 0 ? (
                            <p className="px-1 font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                              {numero(progressoLivro.lidos)} de{' '}
                              {numero(progressoLivro.total)} lidos ·{' '}
                              {progressoLivro.percentual}%
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Nenhum livro encontrado"
            description={
              busca.trim()
                ? `Não há livro correspondente a “${busca.trim()}” com os filtros atuais. Confira a escrita ou limpe a busca e os filtros.`
                : 'Não há livros correspondentes aos filtros selecionados.'
            }
            actionLabel={`Mostrar os ${numero(indicadores.livros)} livros`}
            onAction={limparTudo}
          />
        )}
      </div>

    </div>
  );
}
