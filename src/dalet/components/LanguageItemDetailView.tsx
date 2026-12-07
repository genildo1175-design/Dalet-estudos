import type { LabDetailItem } from '../data/originalLanguagesData';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface LanguageItemDetailViewProps {
  item: LabDetailItem;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
  onOpenStrongModule: () => void;
}

/**
 * Página individual de letra, sinal massorético, vogal, diacrítico, raiz ou palavra
 * dentro do Laboratório de Idiomas Originais.
 */
export function LanguageItemDetailView({
  item,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onBack,
  onOpenStrongModule,
}: LanguageItemDetailViewProps) {
  const isHebrew = item.area === 'hebraico';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton
          variant="ghost"
          size="sm"
          leadingIcon={<DaletIcon name="arrow-left" size={15} />}
          onClick={onBack}
        >
          Voltar ao laboratório ({isHebrew ? 'Hebraico' : 'Grego'})
        </DaletButton>

        <div className="flex items-center gap-2">
          <DaletButton
            variant="secondary"
            size="sm"
            disabled={!hasPrev}
            leadingIcon={<DaletIcon name="chevron-left" size={14} />}
            onClick={onPrev}
          >
            Anterior
          </DaletButton>
          <DaletButton
            variant="secondary"
            size="sm"
            disabled={!hasNext}
            trailingIcon={<DaletIcon name="chevron-right" size={14} />}
            onClick={onNext}
          >
            Próximo
          </DaletButton>
        </div>
      </div>

      {item.isDemonstrativeSample && (
        <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-gold-300)]/80 px-4 py-3 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
          <strong className="font-semibold text-[var(--dalet-gold-700)]">
            Conteúdo demonstrativo:
          </strong>{' '}
          amostra estrutural exibida até a integração com bases linguísticas e morfológicas confiáveis.
        </div>
      )}

      <article className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-6">
        <header className="flex flex-col gap-5 pb-6 border-b border-[var(--dalet-border)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[var(--dalet-ivory)] border border-[var(--dalet-gold-300)] px-2 text-center">
              <span
                dir={isHebrew ? 'rtl' : 'ltr'}
                lang={isHebrew ? 'he' : 'el'}
                className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)] leading-none"
              >
                {item.glyph}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--dalet-ink-subtle)]">
                <span className="font-medium text-[var(--dalet-gold-700)]">
                  {isHebrew ? 'Hebraico Bíblico' : 'Grego Bíblico'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.classification}</span>
              </div>
              <h2 className="font-dalet-display text-3xl sm:text-4xl font-semibold text-[var(--dalet-olive-950)]">
                {item.title}
              </h2>
              <p className="text-sm text-[var(--dalet-ink-muted)]">{item.subtitle}</p>
            </div>
          </div>

          <div className="shrink-0">
            <DaletButton
              variant="subtle"
              size="sm"
              leadingIcon={<DaletIcon name="book-marked" size={15} />}
              onClick={onOpenStrongModule}
            >
              Consultar Dicionário Strong
            </DaletButton>
          </div>
        </header>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
          {item.details.map((row) => (
            <div
              key={row.label}
              className="space-y-1 pb-3 border-b border-[var(--dalet-border)]"
            >
              <dt className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
                {row.label}
              </dt>
              <dd className="text-[var(--dalet-ink)] font-medium leading-relaxed">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="space-y-1.5 pt-1">
          <h3 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
            Observações linguísticas e estruturais
          </h3>
          <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            {item.notes}
          </p>
        </div>
      </article>
    </div>
  );
}
