/**
 * Ferramentas de estudo da tela de leitura — os 10 itens levantados:
 * Palavra, Chave Exegética, Original, Comparar, Quando foi isso,
 * Comentários, Versículo Vivo, Até onde o texto vai, Decorar e
 * Raio-X do livro.
 *
 * Na web (lg+) é a fileira/coluna fina de ícones (xl+: coluna fixa à
 * direita). No celular a fileira não aparece: as mesmas ferramentas
 * moram dentro da chave de boca no topo, que abre o menu de baixo
 * para cima (ReaderToolsMenu) — pedido de Genildo, 13 dez 2026.
 * Item sem conteúdo para o versículo em foco fica apagado, com o
 * motivo — nada inventado.
 */
import { DaletIcon, type DaletIconName } from '../../ui';
import { useRadioLigada } from '../../player/useRadioLigada';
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

export interface ReaderToolItem {
  id: ReaderStudyToolId;
  label: string;
  /** Nome curto para o menu da chave de boca no celular. */
  shortLabel: string;
  description: string;
  icon?: DaletIconName;
  glyph?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export function buildReaderToolItems(
  currentBook: BiblicalBook,
  livingVerseAvailable: boolean,
  verseScopeAvailable: boolean,
): ReaderToolItem[] {
  return [
    {
      id: 'palavra',
      label: 'Palavra no original (Strong)',
      shortLabel: 'Palavra',
      description: 'Palavras do versículo no original, com Strong',
      glyph: currentBook.testament === 'NT' ? 'α' : 'א',
    },
    {
      id: 'chave-exegetica',
      label: 'Chave exegética',
      shortLabel: 'Chave Exegética',
      description: 'Léxico, hermenêutica, exegese e glossário',
      icon: 'compass',
    },
    {
      id: 'original',
      label: 'Original · interlinear',
      shortLabel: 'Original',
      description: 'Interlinear palavra por palavra',
      glyph: currentBook.testament === 'NT' ? 'Aα' : 'Aא',
    },
    {
      id: 'comparar',
      label: 'Comparar versões (ARC × CVC)',
      shortLabel: 'Comparar',
      description: 'ARC ao lado da CVC',
      icon: 'columns',
    },
    {
      id: 'quando',
      label: 'Quando foi isso',
      shortLabel: 'Quando foi isso',
      description: 'Época, autoria e linha do tempo',
      icon: 'clock',
    },
    {
      id: 'comentarios',
      label: 'Comentários',
      shortLabel: 'Comentários',
      description: 'Comentaristas clássicos com crédito',
      icon: 'commentary',
    },
    {
      id: 'versiculo-vivo',
      label: 'Versículo vivo',
      shortLabel: 'Versículo Vivo',
      description: 'Esboços e estudos com este versículo como base',
      icon: 'star',
      disabled: !livingVerseAvailable,
      disabledReason:
        'Sem esboço para este versículo',
    },
    {
      id: 'ate-onde-vai',
      label: 'Até onde o texto vai',
      shortLabel: 'Até onde o texto vai',
      description: 'O alcance do texto na Bíblia inteira',
      icon: 'globe',
      disabled: !verseScopeAvailable,
      disabledReason:
        'Estudo editorial disponível em alguns versículos',
    },
    {
      id: 'decorar',
      label: 'Decorar o versículo',
      shortLabel: 'Decorar',
      description: 'Memorizar em 5 níveis',
      icon: 'layers',
    },
    {
      id: 'raio-x',
      label: 'Raio-X do livro',
      shortLabel: 'Raio-X',
      description: 'Ficha, palavras-chave e cobertura do livro',
      icon: 'search',
    },
  ];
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
  const radioLigada = useRadioLigada();
  const items = buildReaderToolItems(
    currentBook,
    livingVerseAvailable,
    verseScopeAvailable,
  );

  const openItem = (item: ReaderToolItem) => {
    if (item.disabled) return;
    if (item.id === 'ate-onde-vai') {
      onOpenVerseScope();
      return;
    }
    onOpenTool({ id: item.id, scope: 'verse' });
  };

  return (
    <>
      {/* Só web: no celular as ferramentas ficam na chave de boca. */}
      <div
        aria-label="Ferramentas de estudo do versículo"
        className="hidden w-full grid-cols-10 items-center lg:grid xl:fixed xl:right-3 xl:top-32 xl:z-30 xl:flex xl:w-auto xl:flex-col xl:gap-1"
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
              className={`inline-flex h-11 w-full items-center justify-center rounded-full font-serif text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] xl:h-9 xl:w-9 ${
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
          className={`fixed right-6 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] shadow-lg hover:opacity-90 lg:inline-flex cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${radioLigada ? 'bottom-[6.5rem]' : 'bottom-6'}`}
        >
          <DaletIcon name="notes" size={22} />
        </button>
      )}
    </>
  );
}
