/**
 * Barra fina de ferramentas e botão circular de anotação — só na versão web (lg+).
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import type { Dispatch, SetStateAction } from 'react';
import { DaletIcon } from '../../ui';
import type { BiblicalBook } from '../../data/biblicalBooks';
import type { DaletModuleId } from '../../types/navigation';

export interface ReaderToolsRailProps {
  annotationMode: boolean;
  currentBook: BiblicalBook;
  enterAnnotationMode: () => void;
  fontSizePx: number;
  handleOpenStudyTool: (targetModuleId: DaletModuleId, explicitTerm?: string) => void;
  openPanelTab: (tab: 'contexto' | 'salvos' | 'historico', options?: { focusNote?: boolean }) => void;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setTypographyOpen: Dispatch<SetStateAction<boolean>>;
  typographyOpen: boolean;
}

export function ReaderToolsRail({
  annotationMode,
  currentBook,
  enterAnnotationMode,
  fontSizePx,
  handleOpenStudyTool,
  openPanelTab,
  setSettingsOpen,
  setTypographyOpen,
  typographyOpen,
}: ReaderToolsRailProps) {
  return (
    <>
      {/* Barra fina de ferramentas — só na versão web (lg+) */}
      <div
        aria-label="Ferramentas de estudo"
        className="fixed right-3 top-32 z-30 hidden xl:flex flex-col items-center gap-1 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)]/95 py-2 shadow-sm"
      >
        <button
          type="button"
          onClick={() => handleOpenStudyTool('biblia-interlinear')}
          aria-label="Bíblia Interlinear no original"
          title="Interlinear no original"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full font-serif text-base font-semibold text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          {currentBook.testament === 'NT' ? 'α' : 'א'}
        </button>
        <button
          type="button"
          onClick={() => handleOpenStudyTool('dicionario-strong')}
          aria-label="Dicionário Strong"
          title="Dicionário Strong"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="book-marked" size={16} />
        </button>
        <button
          type="button"
          onClick={() => {
            setSettingsOpen(false);
            setTypographyOpen((prev) => !prev);
          }}
          aria-expanded={typographyOpen}
          aria-label="Tamanho da fonte"
          title={`Tamanho da fonte (${fontSizePx}px)`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-serif font-bold text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          Aa
        </button>
        <button
          type="button"
          onClick={() => handleOpenStudyTool('comparador-traducoes')}
          aria-label="Comparar traduções"
          title="Comparar traduções (ARC × CVC)"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="columns" size={16} />
        </button>
        <button
          type="button"
          onClick={() => openPanelTab('historico')}
          aria-label="Histórico de leitura"
          title="Histórico de leitura"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="history" size={16} />
        </button>
        <button
          type="button"
          onClick={() => openPanelTab('salvos')}
          aria-label="Favoritos e anotações salvas"
          title="Favoritos e salvos"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="star" size={16} />
        </button>
        <button
          type="button"
          onClick={() => handleOpenStudyTool('laboratorio-exegese')}
          aria-label="Estudo e Exegese"
          title="Estudo & Exegese"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="compass" size={16} />
        </button>
        <button
          type="button"
          onClick={() => handleOpenStudyTool('referencias-cruzadas')}
          aria-label="Referências cruzadas"
          title="Referências cruzadas"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="link" size={16} />
        </button>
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
