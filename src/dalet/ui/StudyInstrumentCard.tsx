import type { DaletStudyInstrument } from '../types/navigation';
import { DaletIcon } from './DaletIcons';

interface StudyInstrumentCardProps {
  instrument: DaletStudyInstrument;
  isSelected?: boolean;
  isFavorite?: boolean;
  onOpen: (instrument: DaletStudyInstrument) => void;
  onInspect: (instrument: DaletStudyInstrument) => void;
  onToggleFavorite: (instrumentId: string) => void;
}

/**
 * Cartão acadêmico refinado para acesso rápido aos instrumentos bíblicos do DALET ESTUDOS.
 * Oferece estados visuais de foco, seleção, favoritado e navegação direta para a página do módulo.
 */
export function StudyInstrumentCard({
  instrument,
  isSelected = false,
  isFavorite = false,
  onOpen,
  onInspect,
  onToggleFavorite,
}: StudyInstrumentCardProps) {
  return (
    <article
      className={`group flex flex-col justify-between rounded-lg border p-5 transition-all duration-150 ${
        isSelected
          ? 'bg-[var(--dalet-surface-subtle)] border-[var(--dalet-gold-600)] ring-1 ring-[var(--dalet-gold-500)]/45'
          : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]/70 hover:-translate-y-[1px]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpen(instrument)}
            aria-label={`Abrir ${instrument.title}`}
            className={`flex h-11 w-11 items-center justify-center rounded-md border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              isSelected
                ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-olive-800)] group-hover:bg-[var(--dalet-olive-900)] group-hover:border-[var(--dalet-olive-900)] group-hover:text-[var(--dalet-ivory)]'
            }`}
          >
            <DaletIcon name={instrument.iconName} size={20} />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(instrument.id)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remover ${instrument.title} dos favoritos`
                  : `Adicionar ${instrument.title} aos favoritos`
              }
              title={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                isFavorite
                  ? 'bg-[var(--dalet-gold-100)] border-[var(--dalet-gold-300)] text-[var(--dalet-gold-700)]'
                  : 'bg-transparent border-transparent text-[var(--dalet-ink-subtle)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-900)]'
              }`}
            >
              <DaletIcon
                name="star"
                size={16}
                className={isFavorite ? 'fill-[var(--dalet-gold-500)] text-[var(--dalet-gold-700)]' : ''}
              />
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--dalet-ink-subtle)]">
          <span>{instrument.discipline}</span>
          <span aria-hidden="true">·</span>
          <span className="font-dalet-mono text-[11px]">{instrument.code}</span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(instrument)}
          className="mt-1.5 block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-dalet-display text-[1.4rem] leading-snug font-semibold text-[var(--dalet-olive-950)] group-hover:text-[var(--dalet-olive-800)] transition-colors">
            {instrument.title}
          </h3>
        </button>

        <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          {instrument.description}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-[var(--dalet-border)] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpen(instrument)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dalet-olive-900)] hover:text-[var(--dalet-gold-700)] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded px-1 py-1"
        >
          <span>Acessar</span>
          <DaletIcon
            name="arrow-right"
            size={14}
            className="transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </button>

        <button
          type="button"
          onClick={() => onInspect(instrument)}
          aria-pressed={isSelected}
          className={`text-xs font-medium whitespace-nowrap px-2 py-1 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isSelected
              ? 'text-[var(--dalet-gold-700)] bg-[var(--dalet-gold-100)]'
              : 'text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
          }`}
        >
          {isSelected ? 'No painel' : 'Detalhes'}
        </button>
      </div>
    </article>
  );
}
