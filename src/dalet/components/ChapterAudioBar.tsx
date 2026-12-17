import { useState } from 'react';
import type { ChapterAudioSpeed } from '../services/chapterAudioService';
import { DaletBottomSheet, DaletButton, DaletIcon } from '../ui';
import { HidePlaybackBarButton } from './PlaybackStatusIcons';

export type ChapterAudioStatus =
  | 'idle'
  | 'playing'
  | 'loading'
  | 'paused'
  | 'finished'
  | 'unsupported'
  | 'error';

export interface ChapterAudioBarProps {
  /** Sessão ativa E barra visível; escondida, a narração segue. */
  isVisible: boolean;
  status: ChapterAudioStatus;
  bookName: string;
  bookAbbr: string;
  chapter: number;
  translationShortLabel: string;
  currentVerseNumber: number | null;
  totalVerses: number;
  speed: ChapterAudioSpeed;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string | null;
  errorMessage?: string | null;
  /** Texto do fim honesto (ex.: fim da Bíblia); sem ele, fim do capítulo. */
  finishedMessage?: string | null;
  /** Leitura contínua: seguir sozinho para o próximo capítulo. */
  continueNextChapter: boolean;
  onToggleContinueNextChapter: (value: boolean) => void;
  onTogglePlayPause: () => void;
  /** Setinha: esconde a barra sem pausar nem perder o versículo. */
  onHideBar: () => void;
  onStopAndClose: () => void;
  onPreviousVerse: () => void;
  onNextVerse: () => void;
  onRestartChapter: () => void;
  onCycleSpeed: () => void;
  onSelectVoice: (voiceURI: string | null) => void;
}

function formatSpeedLabel(speed: ChapterAudioSpeed): string {
  return `${String(speed).replace('.', ',')}x`;
}

/**
 * Barra inferior compacta e responsiva para narração do capítulo
 * usando a síntese de voz do aparelho (Fase 3A — gratuita, offline).
 * Esconde pela setinha sem parar a voz (14 dez 2026); quem a traz de
 * volta são os fones no cabeçalho. O X é que encerra.
 */
export function ChapterAudioBar({
  isVisible,
  status,
  bookName,
  bookAbbr,
  chapter,
  translationShortLabel,
  currentVerseNumber,
  totalVerses,
  speed,
  voices,
  selectedVoiceURI,
  errorMessage,
  finishedMessage,
  continueNextChapter,
  onToggleContinueNextChapter,
  onTogglePlayPause,
  onHideBar,
  onStopAndClose,
  onPreviousVerse,
  onNextVerse,
  onRestartChapter,
  onCycleSpeed,
  onSelectVoice,
}: ChapterAudioBarProps) {
  const [voiceSheetOpen, setVoiceSheetOpen] = useState(false);

  if (!isVisible) return null;

  const activeVerse = currentVerseNumber ?? 1;
  const progressPct =
    totalVerses > 0 ? Math.min(100, Math.round((activeVerse / totalVerses) * 100)) : 0;

  const isPlaying = status === 'playing';
  const isLoadingNext = status === 'loading';
  const isUnsupported = status === 'unsupported';
  const isFinished = status === 'finished';
  const isError = status === 'error';

  const statusText = isUnsupported
    ? 'Voz do aparelho indisponível neste navegador.'
    : isError
      ? errorMessage || 'Não foi possível narrar neste aparelho.'
      : isFinished
        ? finishedMessage || `Capítulo concluído · ${totalVerses} versículos`
        : isLoadingNext
          ? 'Carregando próximo capítulo…'
          : isPlaying
          ? 'Narrando capítulo'
          : 'Narração pausada';

  const activeVoice = selectedVoiceURI
    ? voices.find((v) => v.voiceURI === selectedVoiceURI) ?? null
    : null;

  return (
    <>
      <section
        aria-label="Player de áudio do capítulo"
        className="sticky bottom-[64px] lg:bottom-2 z-20 mx-auto w-full max-w-[820px] rounded-xl bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] shadow-lg overflow-hidden"
      >
        {/* Barra discreta de progresso no capítulo */}
        {!isUnsupported && !isLoadingNext && totalVerses > 0 && (
          <div
            aria-hidden="true"
            className="h-1 w-full bg-[var(--dalet-ivory)]"
          >
            <div
              className="h-full bg-[var(--dalet-gold-600)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        <div className="px-3 py-2.5 sm:px-4 flex flex-col gap-2">
          {/* Linha superior: referência atual, status e botão fechar */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <DaletIcon
                  name="volume"
                  size={15}
                  className={
                    isPlaying
                      ? 'text-[var(--dalet-gold-700)]'
                      : 'text-[var(--dalet-olive-800)]'
                  }
                />
                <span className="truncate text-sm font-semibold text-[var(--dalet-olive-950)]">
                  {bookName} {chapter}
                  {!isUnsupported && totalVerses > 0 ? `:${activeVerse}` : ''}
                </span>
                <span className="shrink-0 font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                  · {translationShortLabel}
                </span>
              </div>
              <p className="truncate text-xs text-[var(--dalet-ink-muted)] mt-0.5">
                {statusText} · Voz do aparelho (gratuita)
              </p>
            </div>

            <div className="flex shrink-0 items-center">
              <HidePlaybackBarButton
                kind="narration"
                label="Esconder barra da narração, sem parar a narração"
                onHide={onHideBar}
                className="min-h-[44px] min-w-[44px]"
              />
              <button
                type="button"
                onClick={onStopAndClose}
                aria-label="Parar áudio e fechar player"
                title="Parar e fechar"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer touch-manipulation"
              >
                <DaletIcon name="close" size={18} />
              </button>
            </div>
          </div>

          {/* Linha de controles grandes e firmes para celular */}
          {!isUnsupported ? (
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onPreviousVerse}
                  disabled={isLoadingNext || activeVerse <= 1}
                  aria-label="Versículo anterior na narração"
                  title="Versículo anterior"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] disabled:opacity-40 cursor-pointer touch-manipulation"
                >
                  <DaletIcon name="skip-back" size={16} />
                </button>

                <button
                  type="button"
                  onClick={isFinished ? onRestartChapter : onTogglePlayPause}
                  aria-label={
                    isFinished
                      ? 'Ouvir capítulo novamente'
                      : isPlaying || isLoadingNext
                        ? 'Pausar narração'
                        : 'Continuar narração'
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[var(--dalet-olive-900)] px-3.5 text-sm font-semibold text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] cursor-pointer touch-manipulation"
                >
                  <DaletIcon
                    name={isPlaying || isLoadingNext ? 'pause' : 'play'}
                    size={16}
                  />
                  <span>
                    {isFinished
                      ? 'Ouvir de novo'
                      : isPlaying || isLoadingNext
                        ? 'Pausar'
                        : 'Ouvir'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onNextVerse}
                  disabled={isLoadingNext || totalVerses === 0 || activeVerse >= totalVerses}
                  aria-label="Próximo versículo na narração"
                  title="Próximo versículo"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] disabled:opacity-40 cursor-pointer touch-manipulation"
                >
                  <DaletIcon name="skip-forward" size={16} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onCycleSpeed}
                  aria-label={`Velocidade da narração: ${formatSpeedLabel(speed)}. Toque para mudar`}
                  title="Mudar velocidade da narração"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 font-dalet-mono text-xs font-semibold text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] cursor-pointer touch-manipulation"
                >
                  {formatSpeedLabel(speed)}
                </button>

                <button
                  type="button"
                  onClick={() => setVoiceSheetOpen(true)}
                  aria-label="Escolher voz em português do aparelho"
                  title={activeVoice ? activeVoice.name : 'Voz do aparelho'}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 text-xs font-medium text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] cursor-pointer touch-manipulation"
                >
                  <DaletIcon name="sliders" size={14} />
                  <span>Voz</span>
                </button>

                <span className="hidden sm:inline font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)] pl-1">
                  {bookAbbr} {chapter}:{activeVerse}/{totalVerses}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--dalet-ink-muted)] leading-relaxed">
              Abra em um navegador atualizado (Chrome, Safari ou Edge) com síntese de
              voz ativa no sistema para ouvir o capítulo gratuitamente.
            </p>
          )}

          {/* Leitura contínua: opção salva no aparelho, nasce ligada. */}
          {!isUnsupported && (
            <div className="flex items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-2">
              <span className="text-xs font-medium text-[var(--dalet-olive-950)]">
                Continuar no próximo capítulo
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={continueNextChapter}
                aria-label="Continuar no próximo capítulo"
                onClick={() =>
                  onToggleContinueNextChapter(!continueNextChapter)
                }
                className="inline-flex min-h-[44px] min-w-[56px] shrink-0 items-center justify-center cursor-pointer touch-manipulation"
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                    continueNextChapter
                      ? 'bg-[var(--dalet-olive-900)]'
                      : 'bg-[var(--dalet-border-strong)]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-[var(--dalet-surface)] shadow transition-transform ${
                      continueNextChapter ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Seletor de voz em Bottom Sheet (padrão global Dalet) */}
      <DaletBottomSheet
        isOpen={voiceSheetOpen}
        onClose={() => setVoiceSheetOpen(false)}
        size="sm"
        title="Voz da narração"
        subtitle="Vozes em português disponíveis neste aparelho"
        ariaLabel="Escolher voz para narração do capítulo"
        contentClassName="p-4 sm:p-5 space-y-3"
        footer={
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--dalet-ink-muted)]">
              Velocidade atual: {formatSpeedLabel(speed)}
            </span>
            <DaletButton
              variant="secondary"
              size="sm"
              onClick={() => setVoiceSheetOpen(false)}
            >
              Fechar
            </DaletButton>
          </div>
        }
      >
        <p className="text-xs text-[var(--dalet-ink-muted)] leading-relaxed">
          A narração usa a síntese de voz instalada no seu celular ou computador,
          sem custo e sem gastar internet de áudio.
        </p>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              onSelectVoice(null);
              setVoiceSheetOpen(false);
            }}
            aria-pressed={selectedVoiceURI === null}
            className={`w-full min-h-[48px] text-left rounded-md border px-3.5 py-2.5 transition-colors cursor-pointer touch-manipulation ${
              selectedVoiceURI === null
                ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-ivory)] ring-1 ring-[var(--dalet-olive-900)]'
                : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-olive-700)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                Padrão em português (automática)
              </span>
              {selectedVoiceURI === null && (
                <DaletIcon name="check" size={16} className="text-[var(--dalet-olive-900)]" />
              )}
            </div>
            <p className="text-xs text-[var(--dalet-ink-muted)] mt-0.5">
              Escolhe automaticamente a melhor voz pt-BR disponível no aparelho.
            </p>
          </button>

          {voices.length > 0 ? (
            voices.map((voice) => {
              const selected = selectedVoiceURI === voice.voiceURI;
              return (
                <button
                  key={voice.voiceURI}
                  type="button"
                  onClick={() => {
                    onSelectVoice(voice.voiceURI);
                    setVoiceSheetOpen(false);
                  }}
                  aria-pressed={selected}
                  className={`w-full min-h-[48px] text-left rounded-md border px-3.5 py-2.5 transition-colors cursor-pointer touch-manipulation ${
                    selected
                      ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-ivory)] ring-1 ring-[var(--dalet-olive-900)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-olive-700)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="truncate text-sm font-medium text-[var(--dalet-olive-950)]">
                      {voice.name}
                    </span>
                    {selected && (
                      <DaletIcon
                        name="check"
                        size={16}
                        className="shrink-0 text-[var(--dalet-olive-900)]"
                      />
                    )}
                  </div>
                  <p className="text-xs text-[var(--dalet-ink-muted)] mt-0.5">
                    Idioma: {voice.lang} {voice.localService ? '· Offline no aparelho' : '· Rede'}
                  </p>
                </button>
              );
            })
          ) : (
            <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5">
              <p className="text-xs text-[var(--dalet-ink-muted)] leading-relaxed">
                Este aparelho não listou vozes portuguesas separadas; o sistema usará
                a voz padrão pt-BR ao narrar.
              </p>
            </div>
          )}
        </div>
      </DaletBottomSheet>
    </>
  );
}
