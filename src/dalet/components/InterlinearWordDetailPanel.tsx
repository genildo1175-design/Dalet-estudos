import type {
  InterlinearTestament,
  InterlinearWordToken,
} from '../data/interlinearData';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

export type WordPanelFocusTab = 'lexical' | 'linguistic';

interface InterlinearWordDetailPanelProps {
  token: InterlinearWordToken | null;
  testament: InterlinearTestament;
  focusTab: WordPanelFocusTab;
  onChangeFocusTab: (tab: WordPanelFocusTab) => void;
  onOpenStrongCode: (code: string, token: InterlinearWordToken) => void;
  onOpenLanguagesLab: (testament: InterlinearTestament) => void;
  onOpenReferenceInReader: (reference: string, token: InterlinearWordToken) => void;
  /** Fase 1: ouvir o versículo em hebraico (mesmo áudio do Leitor). */
  onOuvirVersiculo?: () => void;
  ouvindoVersiculo?: boolean;
}

/**
 * Painel de detalhes da palavra interlinear selecionada.
 * Apresenta ficha lexical completa (10 campos) e informações linguísticas dedicadas.
 */
export function InterlinearWordDetailPanel({
  token,
  testament,
  focusTab,
  onChangeFocusTab,
  onOpenStrongCode,
  onOpenLanguagesLab,
  onOpenReferenceInReader,
  onOuvirVersiculo,
  ouvindoVersiculo,
}: InterlinearWordDetailPanelProps) {
  const isHebrew = testament === 'AT';

  if (!token) {
    return (
      <aside
        aria-label="Painel de detalhes da palavra"
        className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 space-y-3"
      >
        <p className="text-xs font-medium text-[var(--dalet-gold-700)]">
          Painel interlinear
        </p>
        <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          Selecione uma palavra alinhada
        </h3>
        <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          Clique em qualquer bloco para abrir a ficha lexical completa, no número Strong para ir ao dicionário ou na palavra original para visualizar os dados linguísticos.
        </p>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Ficha lexical da palavra selecionada"
      className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden"
    >
      {/* Abas Ficha Lexical / Informações Linguísticas */}
      <div className="border-b border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-2.5">
        <div
          role="tablist"
          aria-label="Visões da palavra selecionada"
          className="grid grid-cols-2 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={focusTab === 'lexical'}
            onClick={() => onChangeFocusTab('lexical')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              focusTab === 'lexical'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Ficha lexical
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={focusTab === 'linguistic'}
            onClick={() => onChangeFocusTab('linguistic')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              focusTab === 'linguistic'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Dados linguísticos
          </button>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Cabeçalho da palavra */}
        <div className="pb-4 border-b border-[var(--dalet-border)] space-y-2">
          <div className="flex items-center justify-between gap-2">
            {token.strongCode ? (
              <button
                type="button"
                onClick={() => onOpenStrongCode(token.strongCode, token)}
                className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)] hover:underline cursor-pointer"
              >
                {token.strongCode}
              </button>
            ) : (
              <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                Sem Strong
              </span>
            )}
            <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
              Pos. original {token.originalOrder} · PT {token.portugueseOrder}
            </span>
          </div>

          <p
            dir={isHebrew ? 'rtl' : 'ltr'}
            lang={isHebrew ? 'he' : 'el'}
            className="font-dalet-display text-4xl font-semibold text-[var(--dalet-olive-950)]"
          >
            {token.originalWord}
          </p>

          <p className="text-sm font-medium text-[var(--dalet-olive-900)]">
            {token.portugueseText ? (
              <>
                Glossa nesta ocorrência: “{token.portugueseText}”{' '}
                <span className="rounded-full bg-[var(--dalet-olive-900)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dalet-ivory)]">
                  glossa por IA · não revisada
                </span>
              </>
            ) : (
              'Sem glossa palavra por palavra em português neste livro ainda.'
            )}
          </p>
          {onOuvirVersiculo && (
            <DaletButton variant="subtle" size="sm" onClick={onOuvirVersiculo}>
              {ouvindoVersiculo ? 'Parar áudio' : 'Ouvir versículo em hebraico'}
            </DaletButton>
          )}
        </div>

        {focusTab === 'lexical' ? (
          <dl className="space-y-3 text-sm">
            <div className="pb-2.5 border-b border-[var(--dalet-border)] space-y-0.5">
              <dt className="text-xs text-[var(--dalet-ink-subtle)]">Transliteração &amp; Pronúncia</dt>
              <dd className="text-[var(--dalet-ink)]">
                <span className="italic font-medium">{token.transliteration}</span>
                <span className="text-[var(--dalet-ink-muted)]"> · {token.pronunciation}</span>
              </dd>
            </div>

            <div className="pb-2.5 border-b border-[var(--dalet-border)] space-y-0.5">
              <dt className="text-xs text-[var(--dalet-ink-subtle)]">Significado lexical</dt>
              <dd className="text-[var(--dalet-ink)] leading-relaxed">{token.lexicalMeaning}</dd>
            </div>

            <div className="pb-2.5 border-b border-[var(--dalet-border)] space-y-0.5">
              <dt className="text-xs text-[var(--dalet-ink-subtle)]">Classe gramatical</dt>
              <dd className="text-[var(--dalet-ink)]">{token.partOfSpeech}</dd>
            </div>

            <div className="pb-2.5 border-b border-[var(--dalet-border)] space-y-0.5">
              <dt className="text-xs text-[var(--dalet-ink-subtle)]">Morfologia explicada</dt>
              <dd className="text-[var(--dalet-ink)] leading-relaxed">
                {token.morphologyExplained || token.morphology}
                {token.morphologyExplained && (
                  <span className="block text-xs text-[var(--dalet-ink-muted)]">
                    Código: {token.morphology}
                  </span>
                )}
              </dd>
            </div>

            <div className="pb-2.5 border-b border-[var(--dalet-border)] space-y-0.5">
              <dt className="text-xs text-[var(--dalet-ink-subtle)]">Raiz da palavra</dt>
              <dd className="text-[var(--dalet-ink)] font-medium">{token.rootWord}</dd>
            </div>

            {token.strongCode && (
              <div className="pt-1 flex flex-wrap gap-2">
                <DaletButton
                  variant="primary"
                  size="sm"
                  leadingIcon={<DaletIcon name="book-marked" size={14} />}
                  onClick={() => onOpenStrongCode(token.strongCode, token)}
                >
                  Abrir {token.strongCode} no Dicionário
                </DaletButton>
              </div>
            )}
          </dl>
        ) : (
          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
                Idioma e sistema de escrita
              </p>
              <p className="text-[var(--dalet-ink)]">
                {isHebrew
                  ? 'Hebraico Bíblico (escrita da direita para a esquerda, RTL)'
                  : 'Grego Koiné (escrita politônica da esquerda para a direita, LTR)'}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
                Análise morfológica e sintática
              </p>
              <p className="text-[var(--dalet-ink)] leading-relaxed">
                {token.morphologyExplained || token.morphology}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
                Nota linguística
              </p>
              <p className="text-[var(--dalet-ink-muted)] leading-relaxed">
                {token.linguisticNotes ||
                  'Sem nota linguística para esta palavra.'}
              </p>
            </div>

            <DaletButton
              variant="subtle"
              size="sm"
              leadingIcon={<DaletIcon name="lexicon" size={14} />}
              onClick={() => onOpenLanguagesLab(testament)}
            >
              Estudar no Laboratório de Idiomas
            </DaletButton>
          </div>
        )}

        {/* 10. Referências bíblicas relacionadas */}
        <div className="pt-4 border-t border-[var(--dalet-border)] space-y-2.5">
          <p className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
            Referências bíblicas relacionadas
          </p>

          <div className="space-y-1.5">
            {token.relatedReferences.map((rel) => (
              <button
                key={rel.reference}
                type="button"
                onClick={() => onOpenReferenceInReader(rel.reference, token)}
                className="w-full rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-3 py-2 text-left hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--dalet-olive-950)]">
                    {rel.reference}
                  </span>
                  <DaletIcon name="chevron-right" size={14} className="text-[var(--dalet-ink-subtle)]" />
                </div>
                <p className="text-[11px] text-[var(--dalet-ink-muted)] mt-0.5">
                  {rel.note}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
