/**
 * Significado simples da palavra (lote 3 do Modo Simples, 16 dez
 * 2026): tocar numa palavra no Leitor simples abre esta folha —
 * palavra, versículo, palavra no original com pronúncia escrita e
 * os significados curtos em português, sem código Strong, sem
 * morfologia e sem lista de ocorrências. A ficha completa continua
 * no Modo Estudo, a um toque pelo convite no fim da folha.
 *
 * Mesma base honesta da ficha: o original vem dos tokens do
 * versículo e o significado do verbete Strong (dono único). Só
 * mostra significado quando o mapeamento liga a palavra clicada a
 * um original — pelo significado curto que traz a palavra, ou pelo
 * mapeamento por posição já usado na ficha. Sem ligação segura,
 * diz isso e convida ao Estudo, sem inventar significado.
 * Preguiçosa: só baixa ao tocar numa palavra no simples.
 */
import { useEffect, useState } from 'react';
import { DaletBottomSheet, DaletButton } from '../../ui';
import { TextoComReferencias } from '../TextoComReferencias';
import type { WordStudyContext } from '../WordStudySheet';
import {
  fetchStrongEntryResult,
  fetchVerseStrongTokens,
  mapClickedWordToStrong,
  splitDefinitionIntoSenses,
} from '../../services/wordStudyService';

export interface SignificadoSimplesSheetProps {
  context: WordStudyContext | null;
  onClose: () => void;
  /** Ativa o Modo Estudo e abre a ficha completa desta palavra. */
  onAbrirEstudo: (context: WordStudyContext) => void;
  /** Referência clicável dentro do significado cai no versículo. */
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
}

interface Significado {
  original: string;
  transliteration: string;
  senses: string[];
  definitionNote: string;
  occurrencesCount: number | null;
}

type Estado =
  | { status: 'carregando' }
  | { status: 'pronto'; significado: Significado }
  | { status: 'sem-significado' }
  | { status: 'erro' };

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function SignificadoSimplesSheet({
  context,
  onClose,
  onAbrirEstudo,
  onJumpToReference,
}: SignificadoSimplesSheetProps) {
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!context) return;
    let active = true;
    setEstado({ status: 'carregando' });
    (async () => {
      try {
        const { tokens, orderedTokens } = await fetchVerseStrongTokens(
          context.bookId,
          context.chapter,
          context.verse,
        );
        if (!active) return;
        // Ligação segura primeiro: token cujo significado curto traz
        // a palavra clicada; depois o mapeamento por posição da ficha.
        const palavra = normalize(context.word);
        const porSignificado = tokens.find((token) =>
          normalize(token.lexicalMeaning)
            .split(/[^a-z]+/)
            .includes(palavra),
        );
        const code =
          porSignificado?.code ??
          mapClickedWordToStrong({
            verseText: context.verseText,
            wordContentIndex: context.wordContentIndex ?? null,
            clickedWord: context.word,
            tokens: orderedTokens,
          });
        if (!code) {
          setEstado({ status: 'sem-significado' });
          return;
        }
        const result = await fetchStrongEntryResult(code);
        if (!active) return;
        if (result.status === 'ok') {
          const entry = result.entry;
          setEstado({
            status: 'pronto',
            significado: {
              original: entry.originalWord || entry.scriptText,
              transliteration: entry.transliteration,
              senses: splitDefinitionIntoSenses(entry.definition).slice(0, 4),
              definitionNote:
                entry.definitionPtStatus === 'ia'
                  ? 'Significado em português traduzido por IA a partir de Strong, ainda não revisado.'
                  : entry.definitionPtStatus === 'revisada'
                    ? 'Significado em português revisado, a partir de Strong.'
                    : 'Significado no inglês original de Strong; tradução ainda não revisada.',
              occurrencesCount: entry.occurrencesCount ?? null,
            },
          });
        } else if (result.status === 'absent' || result.status === 'invalid') {
          setEstado({ status: 'sem-significado' });
        } else {
          // Falha de consulta não é ausência (defeito H7225).
          setEstado({ status: 'erro' });
        }
      } catch {
        if (active) setEstado({ status: 'erro' });
      }
    })();
    return () => {
      active = false;
    };
  }, [context, reload]);

  return (
    <DaletBottomSheet
      isOpen={context !== null}
      onClose={onClose}
      size="md"
      subtitle={
        context
          ? `${context.bookName} ${context.chapter}:${context.verse} · ${context.translationLabel}`
          : undefined
      }
      title={context ? `“${context.word}”` : 'Significado da palavra'}
      ariaLabel="Significado simples da palavra"
      contentClassName="p-4 sm:p-5"
    >
      {context && (
        <div className="space-y-4">
          <p className="font-serif text-base leading-relaxed text-[var(--dalet-ink)]">
            {context.verseText}
          </p>

          {estado.status === 'carregando' && (
            <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
              Buscando o significado…
            </p>
          )}

          {estado.status === 'erro' && (
            <div className="space-y-3">
              <p role="alert" className="text-sm leading-relaxed text-[var(--dalet-ink)]">
                Não foi possível buscar o significado agora. Verifique a
                conexão e tente de novo.
              </p>
              <DaletButton
                variant="secondary"
                size="sm"
                onClick={() => setReload((n) => n + 1)}
              >
                Tentar de novo
              </DaletButton>
            </div>
          )}

          {estado.status === 'sem-significado' && (
            <p className="text-sm leading-relaxed text-[var(--dalet-ink)]">
              Não encontramos um significado simples seguro para esta
              palavra neste versículo. No Modo Estudo, a ficha completa
              mostra o original e todas as ocorrências.
            </p>
          )}

          {estado.status === 'pronto' && (
            <div className="space-y-3">
              <p className="text-base text-[var(--dalet-ink)]">
                No original:{' '}
                <span className="font-serif text-xl font-semibold text-[var(--dalet-olive-950)]">
                  {estado.significado.original}
                </span>
                {estado.significado.transliteration && (
                  <span className="text-[var(--dalet-ink-muted)]">
                    {' '}
                    ({estado.significado.transliteration})
                  </span>
                )}
              </p>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]">
                  Significado
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {estado.significado.senses.map((sense) => (
                    <li
                      key={sense}
                      className="text-base leading-relaxed text-[var(--dalet-ink)]"
                    >
                      <TextoComReferencias
                        text={sense}
                        onOpenReference={(ref) =>
                          onJumpToReference(ref.bookId, ref.chapter, ref.verseStart)
                        }
                      />
                    </li>
                  ))}
                </ul>
              </div>
              {estado.significado.occurrencesCount !== null &&
                estado.significado.occurrencesCount > 0 && (
                  <p className="text-sm text-[var(--dalet-ink-muted)]">
                    Esta palavra do original aparece{' '}
                    {estado.significado.occurrencesCount.toLocaleString('pt-BR')}{' '}
                    {estado.significado.occurrencesCount === 1 ? 'vez' : 'vezes'}{' '}
                    na Bíblia.
                  </p>
                )}
              <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                {estado.significado.definitionNote}
              </p>
            </div>
          )}

          <div className="border-t border-[var(--dalet-border)] pt-3">
            <DaletButton
              variant="secondary"
              size="sm"
              onClick={() => onAbrirEstudo(context)}
            >
              Ver a ficha completa no Modo Estudo
            </DaletButton>
          </div>
        </div>
      )}
    </DaletBottomSheet>
  );
}
