/**
 * Barra de ferramentas da tela de leitura — os 10 itens levantados:
 * Palavra, Chave Exegética, Original, Comparar, Quando foi isso,
 * Comentários, Versículo Vivo, Até onde o texto vai, Decorar e
 * Raio-X do livro.
 *
 * Na web (xl+) é a coluna vertical fixa à direita; abaixo disso é
 * uma faixa de botões que quebra em linhas acima do texto, sem
 * rolagem horizontal da página. Item sem conteúdo para o versículo
 * em foco fica apagado, com o motivo no título — nada inventado.
 */
import { DaletIcon, type DaletIconName } from '../../ui';
import type { BiblicalBook } from '../../data/biblicalBooks';
import type {
  ReaderStudyToolId,
  ReaderStudyToolRequest,
} from './readerShared';

export interface ReaderToolsRailProps {
  annotationMode: boolean;
  currentBook: BiblicalBook;
  enterAnnotationMode: () => void;
  activeToolId: ReaderStudyToolId | null;
  /** Versículo vivo e Até onde o texto vai dependem de cobertura. */
  livingVerseAvailable: boolean;
  verseScopeAvailable: boolean;
  onOpenTool: (request: ReaderStudyToolRequest) => void;
  onOpenVerseScope: () => void;
}

interface RailItem {
  id: ReaderStudyToolId;
  label: string;
  icon?: DaletIconName;
  glyph?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export function ReaderToolsRail({
  annotationMode,
  currentBook,
  enterAnnotationMode,
  activeToolId,
  livingVerseAvailable,
  verseScopeAvailable,
  onOpenTool,
  onOpenVerseScope,
}: ReaderToolsRailProps) {
  const items: RailItem[] = [
    {
      id: 'palavra',
      label: 'Palavra no original (Strong)',
      glyph: currentBook.testament === 'NT' ? 'α' : 'א',
    },
    { id: 'chave-exegetica', label: 'Chave exegética', icon: 'compass' },
    {
      id: 'original',
      label: 'Original · interlinear',
      glyph: currentBook.testament === 'NT' ? 'Aα' : 'Aא',
    },
    { id: 'comparar', label: 'Comparar versões (ARC × CVC)', icon: 'columns' },
    { id: 'quando', label: 'Quando foi isso', icon: 'clock' },
    { id: 'comentarios', label: 'Comentários', icon: 'commentary' },
    {
      id: 'versiculo-vivo',
      label: 'Versículo vivo',
      icon: 'star',
      disabled: !livingVerseAvailable,
      disabledReason:
        'Versículo vivo — ainda não há esboço/estudo clássico com este versículo como texto-base',
    },
    {
      id: 'ate-onde-vai',
      label: 'Até onde o texto vai',
      icon: 'globe',
      disabled: !verseScopeAvailable,
      disabledReason:
        'Até onde o texto vai — piloto disponível só em alguns versículos por enquanto',
    },
    { id: 'decorar', label: 'Decorar o versículo', icon: 'layers' },
    { id: 'raio-x', label: 'Raio-X do livro', icon: 'search' },
  ];

  const openItem = (item: RailItem) => {
    if (item.disabled) return;
    if (item.id === 'ate-onde-vai') {
      onOpenVerseScope();
      return;
    }
    onOpenTool({ id: item.id, scope: 'verse' });
  };

  return (
    <>
      <div
        aria-label="Ferramentas de estudo do versículo"
        className="mx-auto flex w-full max-w-[880px] flex-wrap items-center justify-center gap-1 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)]/95 px-2 py-1.5 shadow-sm xl:fixed xl:right-3 xl:top-32 xl:z-30 xl:w-auto xl:flex-col xl:px-1 xl:py-2"
      >
        {items.map((item) => {
          const active = activeToolId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={() => openItem(item)}
              aria-label={item.disabled ? item.disabledReason : item.label}
              aria-pressed={active}
              title={item.disabled ? item.disabledReason : item.label}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full font-serif text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] xl:h-9 xl:w-9 ${
                item.disabled
                  ? 'cursor-not-allowed text-[var(--dalet-ink-subtle)] opacity-40'
                  : active
                    ? 'bg-[var(--dalet-wine)] text-white cursor-pointer'
                    : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer'
              }`}
            >
              {item.glyph ?? (
                <DaletIcon name={item.icon ?? 'compass'} size={17} />
              )}
            </button>
          );
        })}
      </div>

      {/* Botão circular de anotação — só na versão web (lg+) */}
      {!annotationMode && (
        <button
          type="button"
          onClick={enterAnnotationMode}
          aria-label="Abrir modo de anotações"
          title="Anotações — marcar e anotar no texto"
          className="fixed bottom-6 right-6 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] shadow-lg hover:opacity-90 lg:inline-flex cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="notes" size={22} />
        </button>
      )}
    </>
  );
}
