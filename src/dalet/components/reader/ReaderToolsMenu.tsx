/**
 * Menu da chave de boca (celular): todas as ferramentas de estudo
 * que antes ficavam na fileira abaixo dos cartões, agora dentro de
 * uma folha que sobe de baixo para cima — pedido de Genildo com
 * print da versão mobile, 13 dez 2026. Abre os mesmos painéis de
 * sempre; item sem cobertura fica apagado com o motivo, sem fingir.
 */
import { DaletIcon, type DaletIconName } from '../../ui';
import { DaletBottomSheet } from '../../ui/DaletBottomSheet';
import type { BiblicalBook } from '../../data/biblicalBooks';
import { buildReaderToolItems } from './ReaderToolsRail';
import { setReaderMusicPanelOpen } from '../../services/readerMusicService';
import type {
  ReaderStudyToolId,
  ReaderStudyToolRequest,
} from './readerShared';

export interface ReaderToolsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentBook: BiblicalBook;
  currentChapter: number;
  contextVerseNumber: number | null;
  activeToolId: ReaderStudyToolId | null;
  livingVerseAvailable: boolean;
  verseScopeAvailable: boolean;
  verseNumbers: number[];
  historyCount: number;
  onOpenTool: (request: ReaderStudyToolRequest) => void;
  onOpenVerseScope: () => void;
  onOpenDiscover: () => void;
  onOpenSaved: () => void;
  onOpenHistory: () => void;
  onJumpToVerse: (verseNumber: number) => void;
  onShareChapter: () => void;
}

export function ReaderToolsMenu({
  isOpen,
  onClose,
  currentBook,
  currentChapter,
  contextVerseNumber,
  activeToolId,
  livingVerseAvailable,
  verseScopeAvailable,
  verseNumbers,
  historyCount,
  onOpenTool,
  onOpenVerseScope,
  onOpenDiscover,
  onOpenSaved,
  onOpenHistory,
  onJumpToVerse,
  onShareChapter,
}: ReaderToolsMenuProps) {
  const items = buildReaderToolItems(
    currentBook,
    livingVerseAvailable,
    verseScopeAvailable,
  );

  const extras: Array<{
    id: string;
    label: string;
    description: string;
    icon: DaletIconName;
    onClick: () => void;
  }> = [
    {
      id: 'musica',
      label: 'Música instrumental',
      description: 'Fundo suave opcional para ler ou ouvir',
      icon: 'music',
      onClick: () => {
        onClose();
        setReaderMusicPanelOpen(true);
      },
    },
    {
      id: 'descobrir',
      label: 'Descobrir',
      description: 'Buscar na Bíblia e no acervo',
      icon: 'compass',
      onClick: onOpenDiscover,
    },
    {
      id: 'salvos',
      label: 'Favoritos e salvos',
      description: 'Versículos favoritos, notas e destaques',
      icon: 'star',
      onClick: onOpenSaved,
    },
    {
      id: 'historico',
      label: `Histórico de leitura (${historyCount})`,
      description: 'Onde você já leu neste aparelho',
      icon: 'history',
      onClick: onOpenHistory,
    },
    {
      id: 'compartilhar',
      label: 'Compartilhar capítulo',
      description: 'Enviar o texto do capítulo',
      icon: 'share',
      onClick: onShareChapter,
    },
  ];

  return (
    <DaletBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Ferramentas de estudo"
      subtitle={`${currentBook.name} ${currentChapter}${
        contextVerseNumber ? ` · versículo ${contextVerseNumber}` : ''
      }`}
      ariaLabel="Ferramentas de estudo do capítulo"
      size="md"
    >
      <div className="grid grid-cols-2 gap-2 pb-2">
        {items.map((item) => {
          const active = activeToolId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                if (item.id === 'ate-onde-vai') {
                  onOpenVerseScope();
                  return;
                }
                onOpenTool({ id: item.id, scope: 'verse' });
              }}
              aria-label={
                item.disabled
                  ? `${item.shortLabel} — ${item.disabledReason}`
                  : item.label
              }
              aria-pressed={active}
              className={`flex min-h-[76px] flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                item.disabled
                  ? 'cursor-not-allowed border-[var(--dalet-border)] opacity-45'
                  : active
                    ? 'border-[var(--dalet-wine)] bg-[var(--dalet-ivory)] cursor-pointer'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-gold-500)] cursor-pointer'
              }`}
            >
              <span className="flex items-center gap-2 text-[var(--dalet-gold-700)]">
                {item.glyph ? (
                  <span
                    aria-hidden="true"
                    className="font-serif text-lg font-semibold leading-none"
                  >
                    {item.glyph}
                  </span>
                ) : (
                  <DaletIcon name={item.icon ?? 'compass'} size={18} />
                )}
                <span className="text-sm font-semibold leading-tight text-[var(--dalet-olive-950)]">
                  {item.shortLabel}
                </span>
              </span>
              <span className="text-[11px] leading-snug text-[var(--dalet-ink-muted)]">
                {item.disabled ? item.disabledReason : item.description}
              </span>
            </button>
          );
        })}
      </div>

      <div className="border-t border-[var(--dalet-border)] pt-3">
        <label
          htmlFor="reader-tools-verse-jump"
          className="block text-xs font-medium text-[var(--dalet-olive-950)]"
        >
          Ir para versículo ({verseNumbers.length} v.)
        </label>
        <select
          id="reader-tools-verse-jump"
          defaultValue=""
          onChange={(e) => {
            const val = Number(e.target.value);
            if (val) onJumpToVerse(val);
          }}
          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 text-sm font-medium text-[var(--dalet-olive-950)] focus:outline-none focus:border-[var(--dalet-olive-700)] cursor-pointer"
        >
          <option value="">Escolher versículo…</option>
          {verseNumbers.map((n) => (
            <option key={n} value={n}>
              Versículo {n}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 divide-y divide-[var(--dalet-border)]">
        {extras.map((extra) => (
          <button
            key={extra.id}
            type="button"
            onClick={extra.onClick}
            className="flex min-h-[52px] w-full items-center gap-3 py-2 text-left touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
          >
            <DaletIcon
              name={extra.icon}
              size={19}
              className="shrink-0 text-[var(--dalet-gold-700)]"
            />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--dalet-olive-950)]">
                {extra.label}
              </span>
              <span className="block text-[11px] leading-snug text-[var(--dalet-ink-muted)]">
                {extra.description}
              </span>
            </span>
          </button>
        ))}
      </div>
    </DaletBottomSheet>
  );
}
