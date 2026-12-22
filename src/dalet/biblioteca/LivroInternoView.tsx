/**
 * Página interna do livro (Lote 2 de "Livros e capítulos",
 * 22 dez 2026, arranjo aprovado por Genildo): dentro da mesma aba
 * Livros da Bíblia, sem rota nem módulo novo. Mostra a ficha
 * honesta que já existe dos 66 livros (autor tradicional declarado
 * como tal, época com "cerca de", tema e contexto — nenhum texto
 * novo gerado), a grade real de capítulos e a navegação para o
 * livro anterior/próximo. Tocar num capítulo abre o Leitor pelo
 * contrato tipado, preservando a tradução que o usuário deixou.
 * Substitui a folha de capítulos antiga: uma entrada por função.
 * Mesma página no Modo Simples e no Estudo; nada do Workspace é
 * importado aqui.
 */
import { useEffect, useState } from 'react';
import type { BibliotecaBookEntry } from '../data/bibliotecaBiblicaData';
import type { BookIntroduction } from '../data/bookIntroductions';
import { DaletIcon } from '../ui/DaletIcons';
import {
  capituloEstaLido,
  capitulosDoLivro,
  ferramentasDoCapitulo,
  idFavoritoCapitulo,
  idFavoritoLivro,
  progressoDoLivro,
  vizinhosDoLivro,
  type CapitulosLidos,
  type FerramentaCapitulo,
} from './livrosBibliaPagina';
import {
  alternarFavoritoCapitulo,
  alternarFavoritoLivro,
  favoritosDeLivrosAtivos,
} from './livrosFavoritos';

interface LivroInternoViewProps {
  livro: BibliotecaBookEntry;
  onVoltar: () => void;
  onTrocarLivro: (livro: BibliotecaBookEntry) => void;
  onAbrirCapitulo: (livro: BibliotecaBookEntry, capitulo: number) => void;
  /** Só no Modo Estudo: ferramentas reais do capítulo selecionado. */
  modoEstudo?: boolean;
  traducao?: 'ARC' | 'CVC';
  onAbrirFerramenta?: (
    livro: BibliotecaBookEntry,
    capitulo: number,
    ferramenta: FerramentaCapitulo,
  ) => void;
  /** Registro local de capítulos lidos, dono na página de livros. */
  capitulosLidos?: CapitulosLidos;
  onAlternarCapituloLido?: (
    livro: BibliotecaBookEntry,
    capitulo: number,
  ) => void;
}

export function LivroInternoView({
  livro,
  onVoltar,
  onTrocarLivro,
  onAbrirCapitulo,
  modoEstudo = false,
  traducao = 'ARC',
  onAbrirFerramenta,
  capitulosLidos = {},
  onAlternarCapituloLido,
}: LivroInternoViewProps) {
  // Capítulo em estudo: no Estudo, tocar num capítulo seleciona;
  // abrir no Leitor é o botão próprio, sem perder o contexto.
  const [capituloEstudo, setCapituloEstudo] = useState(1);
  useEffect(() => {
    setCapituloEstudo(1);
  }, [livro.id]);
  // Ficha dos 66 sob demanda: só baixa ao abrir um livro, sem
  // pesar a página de livros nem o Modo Simples.
  const [ficha, setFicha] = useState<BookIntroduction | null>(null);
  const [fichaFalhou, setFichaFalhou] = useState(false);

  useEffect(() => {
    let vivo = true;
    setFicha(null);
    setFichaFalhou(false);
    import('../data/bookIntroductions')
      .then((modulo) => {
        if (vivo) setFicha(modulo.BOOK_INTRODUCTIONS[livro.id] ?? null);
      })
      .catch(() => {
        if (vivo) setFichaFalhou(true);
      });
    return () => {
      vivo = false;
    };
  }, [livro.id]);

  const { anterior, proximo } = vizinhosDoLivro(livro);
  const capitulos = capitulosDoLivro(livro);
  const progresso = progressoDoLivro(capitulosLidos, livro);
  // Favoritos de livro/capítulo lidos da base única ao abrir;
  // alternar grava lá e só então muda o estado mostrado.
  const [favoritosAtivos, setFavoritosAtivos] = useState<Set<string>>(
    () => favoritosDeLivrosAtivos(),
  );
  const livroFavoritado = favoritosAtivos.has(idFavoritoLivro(livro.id));
  const capituloFavoritado = favoritosAtivos.has(
    idFavoritoCapitulo(livro.id, capituloEstudo),
  );
  const capituloFocoLido = capituloEstaLido(
    capitulosLidos,
    livro,
    capituloEstudo,
  );
  const marcarFavorito = (id: string, ativo: boolean) =>
    setFavoritosAtivos((atual) => {
      const proximo = new Set(atual);
      if (ativo) proximo.add(id);
      else proximo.delete(id);
      return proximo;
    });

  return (
    <div className="dalet-livros-pagina space-y-7">
      {/* Cabeçalho contextual do livro, no padrão editorial. */}
      <header className="relative overflow-hidden rounded-2xl bg-[#10231a] text-[#f3ead2] shadow-[0_14px_32px_rgba(16,43,20,0.22)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 right-4 select-none font-dalet-display text-[9rem] leading-none text-[#d9b45c]/15"
        >
          ד
        </span>
        <div className="relative space-y-3 px-5 py-7 sm:px-9 sm:py-9">
          <nav
            aria-label="Caminho da página"
            className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#cdbd8f]"
          >
            <button
              type="button"
              onClick={onVoltar}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-2 uppercase tracking-[0.14em] text-[#e4c77b] transition-colors hover:text-[#f3ead2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4c77b]"
            >
              <DaletIcon name="arrow-left" size={14} />
              Livros e capítulos
            </button>
            <span aria-hidden="true">/</span>
            <span>{livro.testamentLabel}</span>
            <span aria-hidden="true">/</span>
            <span>{livro.libraryCategoryLabel}</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[#e4c77b]">
              {livro.name}
            </span>
          </nav>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#cdbd8f]">
            Livro {String(livro.order).padStart(2, '0')} de 66 · {livro.abbr}
          </p>
          <h2 className="dalet-livros-manchete font-dalet-display font-semibold">
            {livro.name}
          </h2>
          {ficha ? (
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#e8dfc6] sm:text-base">
              {ficha.theme}
            </p>
          ) : null}
          <dl className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-[#e8dfc6]">
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#cdbd8f]">
                Testamento
              </dt>
              <dd>{livro.testamentLabel}</dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#cdbd8f]">
                Categoria
              </dt>
              <dd>{livro.libraryCategoryLabel}</dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#cdbd8f]">
                Capítulos
              </dt>
              <dd>{livro.chapters}</dd>
            </div>
          </dl>
          <button
            type="button"
            aria-pressed={livroFavoritado}
            aria-label={
              livroFavoritado
                ? `Desfavoritar o livro ${livro.name}`
                : `Favoritar o livro ${livro.name}`
            }
            onClick={() =>
              marcarFavorito(
                idFavoritoLivro(livro.id),
                alternarFavoritoLivro(livro),
              )
            }
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#d9b45c]/60 px-4 text-sm font-semibold text-[#f3ead2] transition-colors hover:border-[#e4c77b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4c77b]"
          >
            <span aria-hidden="true">{livroFavoritado ? '★' : '☆'}</span>
            {livroFavoritado ? 'Livro favoritado' : 'Favoritar livro'}
          </button>
        </div>
      </header>

      {/* Ficha honesta existente; falha de carga é declarada, nunca
          disfarçada de ausência. */}
      <section aria-label={`Sobre ${livro.name}`} className="space-y-3">
        {ficha ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
                  Autoria
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink)]">
                  {ficha.author}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold-700)]">
                  Época
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink)]">
                  {ficha.era}
                </p>
              </div>
            </div>
            <p className="max-w-3xl text-[15px] leading-relaxed text-[var(--dalet-ink)]">
              {ficha.context}
            </p>
          </>
        ) : fichaFalhou ? (
          <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
            A ficha deste livro não carregou agora. Os capítulos abaixo
            continuam disponíveis.
          </p>
        ) : (
          <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
            Carregando a ficha do livro…
          </p>
        )}
      </section>

      {/* Grade real de capítulos: tocar abre o Leitor na referência
          exata, preservando a tradução deixada pelo usuário. */}
      <section aria-labelledby="livro-capitulos-titulo" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[var(--dalet-gold-500)]/50 pb-2.5">
          <h3
            id="livro-capitulos-titulo"
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Capítulos
          </h3>
          <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
            {livro.chapters} {livro.chapters === 1 ? 'capítulo' : 'capítulos'} ·
            {modoEstudo
              ? ' toque para selecionar o capítulo em estudo'
              : ' toque para abrir no Leitor'}
          </span>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {progresso.lidos > 0
              ? `${progresso.lidos} de ${progresso.total} ${
                  progresso.total === 1 ? 'capítulo lido' : 'capítulos lidos'
                } · ${progresso.percentual}%`
              : 'Nenhum capítulo marcado como lido ainda.'}
          </p>
          <div
            role="progressbar"
            aria-label={`Progresso de leitura de ${livro.name}`}
            aria-valuemin={0}
            aria-valuemax={progresso.total}
            aria-valuenow={progresso.lidos}
            aria-valuetext={`${progresso.lidos} de ${progresso.total} capítulos lidos, ${progresso.percentual}%`}
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--dalet-border)]"
          >
            <div
              aria-hidden="true"
              className="h-full rounded-full bg-[var(--dalet-gold-500)] transition-[width]"
              style={{ width: `${progresso.percentual}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="livro-capitulo-foco"
            className="text-sm font-medium text-[var(--dalet-ink)]"
          >
            Capítulo
          </label>
          <select
            id="livro-capitulo-foco"
            value={capituloEstudo}
            onChange={(evento) =>
              setCapituloEstudo(Number(evento.target.value))
            }
            aria-label={`Escolher capítulo de ${livro.name} para marcar ou favoritar`}
            className="min-h-[44px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm font-medium text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            {capitulos.map((capitulo) => (
              <option key={capitulo} value={capitulo}>
                {livro.name} {capitulo}
                {capituloEstaLido(capitulosLidos, livro, capitulo)
                  ? ' · lido'
                  : ''}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-pressed={capituloFocoLido}
            onClick={() => onAlternarCapituloLido?.(livro, capituloEstudo)}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-medium text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-olive-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            {capituloFocoLido
              ? `Marcar ${livro.name} ${capituloEstudo} como não lido`
              : `Marcar ${livro.name} ${capituloEstudo} como lido`}
          </button>
          <button
            type="button"
            aria-pressed={capituloFavoritado}
            onClick={() =>
              marcarFavorito(
                idFavoritoCapitulo(livro.id, capituloEstudo),
                alternarFavoritoCapitulo(livro, capituloEstudo),
              )
            }
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-medium text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-olive-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <span aria-hidden="true">{capituloFavoritado ? '★' : '☆'}</span>
            {capituloFavoritado
              ? `Desfavoritar ${livro.name} ${capituloEstudo}`
              : `Favoritar capítulo ${livro.name} ${capituloEstudo}`}
          </button>
        </div>
        <div className="dalet-livro-capitulos">
          {capitulos.map((capitulo) => {
            const lido = capituloEstaLido(capitulosLidos, livro, capitulo);
            return (
            <button
              key={capitulo}
              type="button"
              onClick={() =>
                modoEstudo
                  ? setCapituloEstudo(capitulo)
                  : onAbrirCapitulo(livro, capitulo)
              }
              aria-pressed={modoEstudo ? capituloEstudo === capitulo : undefined}
              aria-label={`${
                modoEstudo
                  ? `Selecionar ${livro.name} ${capitulo} para estudo`
                  : `Abrir ${livro.name} ${capitulo} no Leitor`
              }${lido ? ', lido' : ''}`}
              className={`relative min-h-[44px] cursor-pointer rounded-md border font-dalet-mono text-sm font-medium transition-colors hover:border-[var(--dalet-olive-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                modoEstudo && capituloEstudo === capitulo
                  ? 'border-[var(--dalet-gold-600)] bg-[#10231a] text-[#f3ead2]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
              }`}
            >
              {capitulo}
              {lido ? (
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-0.5 text-[10px] leading-none text-[var(--dalet-gold-600)]"
                >
                  ✓
                </span>
              ) : null}
            </button>
            );
          })}
        </div>
      </section>

      {/* Modo Estudo: ferramentas reais do capítulo selecionado.
          No Simples esta área não existe. Abrir uma ferramenta é
          toque explícito: ela entra no ambiente de estudo no
          painel que acompanha o texto principal; painel
          independente ou de grupo não é arrastado. */}
      {modoEstudo && onAbrirFerramenta ? (
        <section aria-labelledby="livro-ferramentas-titulo" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[var(--dalet-gold-500)]/50 pb-2.5">
            <h3
              id="livro-ferramentas-titulo"
              className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
            >
              Estudar {livro.name} {capituloEstudo}
            </h3>
            <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
              {livro.name} {capituloEstudo} · {traducao}
            </span>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Ferramentas do ambiente de estudo para este capítulo. A
            ferramenta abre no painel que acompanha o texto
            principal; painel independente ou de grupo continua
            onde você deixou.
          </p>
          <div className="flex flex-wrap gap-2">
            {ferramentasDoCapitulo(livro).map((ferramenta) => (
              <button
                key={ferramenta.id}
                type="button"
                onClick={() =>
                  onAbrirFerramenta(livro, capituloEstudo, ferramenta)
                }
                aria-label={`Abrir ${ferramenta.rotulo} em ${livro.name} ${capituloEstudo}`}
                className="inline-flex min-h-[44px] cursor-pointer flex-col items-start justify-center rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2 text-left text-sm font-medium text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-gold-600)] hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                {ferramenta.rotulo}
                {ferramenta.nota ? (
                  <span className="text-[11px] font-normal text-[var(--dalet-ink-subtle)]">
                    {ferramenta.nota}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onAbrirCapitulo(livro, capituloEstudo)}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[#10231a] px-5 text-sm font-semibold text-[#f3ead2] transition-colors hover:bg-[#1a3628] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            Abrir {livro.name} {capituloEstudo} no Leitor
          </button>
        </section>
      ) : null}

      {/* Anterior/próximo na ordem canônica e volta ao catálogo,
          que reabre com busca e filtros como o usuário deixou. */}
      <nav
        aria-label="Livros vizinhos"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <button
          type="button"
          disabled={!anterior}
          onClick={() => anterior && onTrocarLivro(anterior)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-medium text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-olive-700)] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="arrow-left" size={15} />
          {anterior ? anterior.name : 'Início do cânon'}
        </button>
        <button
          type="button"
          onClick={onVoltar}
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-4 text-sm font-medium text-[var(--dalet-olive-900)] transition-colors hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          Voltar aos livros
        </button>
        <button
          type="button"
          disabled={!proximo}
          onClick={() => proximo && onTrocarLivro(proximo)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-medium text-[var(--dalet-olive-900)] transition-colors hover:border-[var(--dalet-olive-700)] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          {proximo ? proximo.name : 'Fim do cânon'}
          <DaletIcon name="arrow-right" size={15} />
        </button>
      </nav>
    </div>
  );
}
