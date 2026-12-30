import type { StrongPreviewContent } from '../../services/strongPreview';

/** Balão único da prévia da ficha Strong: mesmo cartão no texto em
 * português e no original (print de Genildo, 30 dez 2026). */
export function StrongPreviewBalloon({ code, content, left, top, side, zClass = 'z-50', cliqueTexto = 'Clique na palavra para abrir o verbete completo.' }: {
  code: string;
  content: StrongPreviewContent | null;
  left: number;
  top: number;
  side: 'acima' | 'abaixo';
  zClass?: string;
  cliqueTexto?: string;
}) {
  return (
    <div role="tooltip" dir="ltr" aria-label={`Prévia do Strong ${code}`}
      className={`pointer-events-none fixed ${zClass} w-[272px] max-w-[calc(100vw-16px)] rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 text-left shadow-lg ${side === 'acima' ? '-translate-y-full' : ''}`}
      style={{ left, top }}>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="rounded-full bg-[var(--dalet-gold-100)] px-2 py-0.5 text-xs font-bold text-[var(--dalet-strong-above)]">{code}</span>
        {content?.original && <span className="font-serif text-lg font-semibold leading-none text-[var(--dalet-ink)]">{content.original}</span>}
        {content?.transliteration && <span className="text-sm italic text-[var(--dalet-ink)]">{content.transliteration}</span>}
      </div>
      {content?.pronunciation && (
        <p className="mt-1 text-sm leading-snug text-[var(--dalet-ink)]">Pronúncia: {content.pronunciation}</p>
      )}
      <p className="mt-1.5 text-sm leading-snug text-[var(--dalet-ink)]">
        {content ? content.text : 'Buscando prévia…'}
      </p>
      {content?.occurrencesCount && (
        <p className="mt-1 text-xs text-[var(--dalet-ink-muted)]">
          {content.occurrencesCount.toLocaleString('pt-BR')}{' '}
          {content.occurrencesCount === 1 ? 'ocorrência na Bíblia' : 'ocorrências na Bíblia'}
        </p>
      )}
      {content?.note && <p className="mt-1 text-[11px] leading-snug text-[var(--dalet-ink-muted)]">{content.note}</p>}
      <p className="mt-2 border-t border-[var(--dalet-border)] pt-1.5 text-[11px] font-medium text-[var(--dalet-ink-muted)]">{cliqueTexto}</p>
    </div>
  );
}
