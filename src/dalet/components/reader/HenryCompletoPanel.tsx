/**
 * Cartão do Matthew Henry no painel Comentários (16 dez 2026, LOCAL):
 * abas "Resumo" × "Texto completo".
 *
 * - Resumo: o condensado atual, intacto, recebido pronto de quem
 *   chama (`resumo`) — funciona sem rede, como sempre.
 * - Texto completo: tradução integral do capítulo, consultada na
 *   base só quando a aba é aberta (provedor preguiçoso em
 *   `henryCompletoProvider.ts`), com selo "Tradução por IA · não
 *   revisada", crédito curto com a cobertura honesta (tradução em
 *   andamento; continuadores em Romanos–Apocalipse, nomeados também
 *   na seção quando são eles) e sem fingir Bíblia inteira. Sem
 *   bastidor na tela: nada de contagem de palavras, nome do autor
 *   repetido por seção nem ritmo de lotes (Genildo, 16 dez 2026).
 *
 * Três estados honestos na aba completa: carregando; falha de rede
 * com "Tentar de novo" (falha nunca vira ausência); capítulo ainda
 * sem tradução na base (sem promessa falsa). Trocar de capítulo com
 * o painel aberto descarta a resposta atrasada: o resultado guarda
 * a chave livro/capítulo e só é mostrado se ela for a da tela, e
 * cada seção tem chave React única com livro e capítulo.
 *
 * Seção longa não despeja de uma vez no celular: os dois primeiros
 * parágrafos aparecem e o resto abre em "Continuar lendo", com o
 * texto já baixado (sem nova consulta). Referências bíblicas no
 * texto são clicáveis pelo componente existente
 * (`TextoComReferencias`), o mesmo dos outros autores.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TextoComReferencias } from '../TextoComReferencias';
import { oneOf, usePersistedState } from '../../core/usePersistedState';
import {
  HENRY_COMPLETO_SEAL,
  authorshipLabel,
  fullSectionKey,
  henryCompletoProvider,
  splitParagraphs,
  type FullCommentarySection,
  type FullCommentaryWork,
  type HenryCompletoResult,
} from './henryCompletoProvider';

export interface HenryAbasProps {
  bookId: string;
  bookName: string;
  chapter: number;
  /** Conteúdo da aba Resumo (condensado atual, montado por quem chama). */
  resumo: ReactNode;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
}

type HenryTab = 'resumo' | 'completo';

/** Parágrafos visíveis antes do "Continuar lendo" de cada seção. */
const PARAGRAPHS_BEFORE_EXPAND = 2;

function WorkCredit({ work }: { work: FullCommentaryWork | null }) {
  const seal = work?.translationLabel?.trim() || HENRY_COMPLETO_SEAL;
  return (
    <div className="space-y-1.5">
      <p>
        <span className="inline-block rounded-full border border-[var(--dalet-gold-600)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dalet-gold-700)]">
          {seal}
        </span>
      </p>
      {work ? (
        <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
          {/* Crédito uma vez só, curto: sem repetir o nome do autor
              (já está no cartão) e sem bastidor de lote. A cobertura
              honesta fica: tradução em andamento, capítulo a
              capítulo, e os continuadores de Romanos–Apocalipse. */}
          {work.title} — tradução integral em andamento, capítulo a
          capítulo. Gênesis–Atos de Matthew Henry; Romanos–Apocalipse,
          dos continuadores dele
          {work.sourceEdition ? `. Fonte: ${work.sourceEdition}` : ''}
          {work.license ? ` · ${work.license}` : ''}.
        </p>
      ) : null}
    </div>
  );
}

function FullSection({
  section,
  bookName,
  onJumpToReference,
}: {
  section: FullCommentarySection;
  bookName: string;
  onJumpToReference: HenryAbasProps['onJumpToReference'];
}) {
  const [expanded, setExpanded] = useState(false);
  const paragraphs = splitParagraphs(section.body);
  const visible = expanded
    ? paragraphs
    : paragraphs.slice(0, PARAGRAPHS_BEFORE_EXPAND);
  const hiddenCount = paragraphs.length - visible.length;
  const isIntro = section.kind === 'chapter_intro';
  const rangeLabel =
    !isIntro && section.verseStart !== null
      ? `${bookName} ${section.chapter}:${section.verseStart}${
          section.verseEnd !== null && section.verseEnd > section.verseStart
            ? `–${section.verseEnd}`
            : ''
        }`
      : null;

  // Cabeçalho limpo (pedido de Genildo, 16 dez 2026): só a faixa de
  // versículos. Nome do autor repetido e contagem de palavras saem —
  // o autor já está no cartão e no crédito. A autoria só aparece
  // quando difere, ou seja, nos continuadores (Romanos–Apocalipse).
  // A introdução não ganha rótulo próprio: o título dela, vindo da
  // base ("Introdução do capítulo — Gênesis 1"), já diz o que é, sem
  // duplicar a frase. Sem título na base, o rótulo volta como reserva.
  const showAuthorship = section.authorship === 'continuadores';
  const showIntroLabel = isIntro && !section.title;
  return (
    <article className="min-w-0 break-words">
      {rangeLabel || showAuthorship || showIntroLabel ? (
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {rangeLabel && section.verseStart !== null ? (
            <button
              type="button"
              onClick={() =>
                onJumpToReference(
                  section.bookId,
                  section.chapter,
                  section.verseStart as number,
                )
              }
              className="min-h-[32px] text-xs font-semibold text-[var(--dalet-wine)] underline-offset-2 cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              aria-label={`Abrir ${rangeLabel} no Leitor`}
            >
              {rangeLabel}
            </button>
          ) : showIntroLabel ? (
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
              Introdução do capítulo
            </span>
          ) : null}
          {showAuthorship ? (
            <span className="text-xs text-[var(--dalet-ink-subtle)]">
              {authorshipLabel(section)}
            </span>
          ) : null}
        </div>
      ) : null}
      {section.title ? (
        <h4 className="mt-0.5 font-semibold text-[var(--dalet-olive-950)]">
          {section.title}
        </h4>
      ) : null}
      {section.quoteText ? (
        <blockquote className="mt-2 border-l-2 border-[var(--dalet-gold-600)] pl-3 text-[var(--dalet-ink-muted)]">
          <TextoComReferencias
            text={section.quoteText}
            onOpenReference={(ref) =>
              onJumpToReference(ref.bookId, ref.chapter, ref.verseStart)
            }
          />
          <span className="mt-1 block text-xs text-[var(--dalet-ink-subtle)]">
            Passagem citada por Henry, em versão nossa.
          </span>
        </blockquote>
      ) : null}
      <div className="mt-1 space-y-2 text-[var(--dalet-ink-muted)]">
        {visible.map((paragraph, paragraphIndex) => (
          <p key={paragraphIndex} className="whitespace-pre-line">
            <TextoComReferencias
              text={paragraph}
              onOpenReference={(ref) =>
                onJumpToReference(ref.bookId, ref.chapter, ref.verseStart)
              }
            />
          </p>
        ))}
      </div>
      {paragraphs.length > PARAGRAPHS_BEFORE_EXPAND ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          {expanded
            ? 'Mostrar menos'
            : `Continuar lendo · mais ${hiddenCount} ${
                hiddenCount === 1 ? 'parágrafo' : 'parágrafos'
              }`}
        </button>
      ) : null}
      {section.translationNotes ? (
        <p className="mt-2 text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
          Nota da tradução: {section.translationNotes}
        </p>
      ) : null}
    </article>
  );
}

export function HenryAbas(props: HenryAbasProps) {
  const { bookId, bookName, chapter, resumo, onJumpToReference } = props;
  const [tab, setTab] = usePersistedState<HenryTab>(
    'dalet-henry-aba-v1',
    'resumo',
    oneOf(['resumo', 'completo']),
  );
  const [attempt, setAttempt] = useState(0);
  // Resultado sempre amarrado à chave livro/capítulo que o pediu:
  // resposta de capítulo anterior nunca é mostrada no capítulo novo.
  const [loaded, setLoaded] = useState<{
    key: string;
    result: HenryCompletoResult;
  } | null>(null);
  const generationRef = useRef(0);
  const chapterKey = `${bookId}:${chapter}`;

  useEffect(() => {
    // Preguiçoso de verdade: sem abrir a aba, nenhuma consulta sai.
    if (tab !== 'completo') return;
    const generation = ++generationRef.current;
    let cancelled = false;
    henryCompletoProvider.fetchChapter(bookId, chapter).then((result) => {
      // Descarte de resposta atrasada: capítulo trocado (ou painel
      // fechado) enquanto a consulta estava a caminho.
      if (cancelled || generation !== generationRef.current) return;
      setLoaded({ key: chapterKey, result });
    });
    return () => {
      cancelled = true;
    };
  }, [tab, bookId, chapter, chapterKey, attempt]);

  const current = loaded?.key === chapterKey ? loaded.result : null;

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label="Matthew Henry: resumo ou texto completo"
        className="flex flex-wrap gap-1.5"
      >
        {(
          [
            { id: 'resumo', label: 'Resumo' },
            { id: 'completo', label: 'Texto completo' },
          ] as { id: HenryTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              tab === item.id
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-500)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'resumo' ? (
        <div className="mt-4 space-y-4">{resumo}</div>
      ) : (
        <div className="mt-4 min-w-0 space-y-4">
          {current === null ? (
            <p
              role="status"
              className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[var(--dalet-ink-muted)]"
            >
              Carregando o texto completo de {bookName} {chapter}…
            </p>
          ) : current.status === 'erro' ? (
            <div className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[var(--dalet-ink-muted)]">
              <p>
                Não consegui carregar o texto completo agora. Isso é falha
                de consulta — não quer dizer que o capítulo esteja sem
                tradução. O Resumo continua disponível sem rede.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoaded(null);
                  setAttempt((prev) => prev + 1);
                }}
                className="mt-3 min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                Tentar de novo
              </button>
            </div>
          ) : current.status === 'sem-traducao' ? (
            // Sem selo nem crédito aqui: não há tradução nesta tela
            // para selar. Só o estado honesto, curto e sem promessa.
            <p className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[var(--dalet-ink-muted)]">
              Ainda não há texto completo do Henry traduzido para{' '}
              {bookName} {chapter}.
            </p>
          ) : (
            <>
              <WorkCredit work={current.chapter.work} />
              {current.chapter.sections.map((section, sectionIndex) => (
                <FullSection
                  key={fullSectionKey(section, sectionIndex)}
                  section={section}
                  bookName={bookName}
                  onJumpToReference={onJumpToReference}
                />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
