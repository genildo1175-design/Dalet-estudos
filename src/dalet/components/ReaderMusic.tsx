/**
 * Painel e barra da música instrumental da leitura (13 dez 2026).
 * Celular: folha de baixo para cima. Web: cartão flutuante leve.
 * A barra compacta vive no shell, acima da navegação inferior e,
 * quando a barra da narração está visível, acima dela também (voz
 * escondida, a música desce ao lugar normal); folhas (z-50+)
 * continuam por cima. Sem rolagem horizontal. A barra esconde pela
 * setinha sem parar a música (14 dez 2026); quem a traz de volta é
 * a nota no cabeçalho (PlaybackStatusIcons). O X é que para.
 */
import { useEffect, useState } from 'react';
import { DaletIcon } from '../ui';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { HidePlaybackBarButton } from './PlaybackStatusIcons';
import {
  READER_MUSIC_CATEGORIA_LABELS,
  READER_MUSIC_CROSSFADE_SECONDS,
  READER_MUSIC_LICENSE_URL,
  READER_MUSIC_TRACKS,
  currentReaderMusicTrack,
  nextReaderMusicTrack,
  readerMusicCredit,
  setReaderMusicBarVisible,
  setReaderMusicCrossfade,
  setReaderMusicPanelOpen,
  setReaderMusicRepeatOne,
  setReaderMusicVolume,
  stopReaderMusic,
  toggleReaderMusic,
  useReaderMusic,
} from '../services/readerMusicService';

function MusicPanelBody() {
  const music = useReaderMusic();
  const track = currentReaderMusicTrack();
  const playing = music.status === 'playing';

  return (
    <div className="min-w-0">
      <p className="text-xs leading-snug text-[var(--dalet-ink-muted)]">
        Desligada por padrão. Toca só quando você toca em uma faixa e
        consome internet enquanto carrega.
      </p>

      {(['leitura', 'epica', 'medieval'] as const).map((categoria) => (
      <div key={categoria} className="mt-3">
        <h3 className="text-[11px] font-bold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
          {READER_MUSIC_CATEGORIA_LABELS[categoria]}
        </h3>
      <div className="divide-y divide-[var(--dalet-border)]">
        {READER_MUSIC_TRACKS.filter((t) => t.categoria === categoria).map((item) => {
          const selected = item.id === music.trackId;
          const itemPlaying = selected && playing;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleReaderMusic(item.id)}
              aria-pressed={itemPlaying}
              aria-label={`${itemPlaying ? 'Pausar' : 'Tocar'} ${item.label}, ${item.durationLabel}`}
              className={`flex min-h-[56px] w-full items-center gap-3 rounded-md px-2 py-2 text-left touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                selected && music.status !== 'idle'
                  ? 'bg-[var(--dalet-ivory)]'
                  : ''
              }`}
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border)] text-[var(--dalet-gold-700)]">
                <DaletIcon name={itemPlaying ? 'pause' : 'play'} size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[var(--dalet-olive-950)]">
                  {item.label}
                </span>
                <span className="block truncate text-[11px] text-[var(--dalet-ink-muted)]">
                  {item.title} · {item.artista}
                </span>
              </span>
              <span className="shrink-0 text-xs text-[var(--dalet-ink-muted)]">
                {selected && music.status === 'loading'
                  ? 'Carregando…'
                  : item.durationLabel}
              </span>
            </button>
          );
        })}
      </div>
      </div>
      ))}

      {music.status === 'error' && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--dalet-border)] px-3 py-2"
        >
          <p className="min-w-0 flex-1 text-sm text-[var(--dalet-olive-950)]">
            Não consegui carregar a música agora.
          </p>
          <button
            type="button"
            onClick={() => toggleReaderMusic(music.trackId)}
            className="min-h-[44px] rounded-md bg-[var(--dalet-olive-900)] px-3 text-sm font-semibold text-[var(--dalet-ivory)] cursor-pointer touch-manipulation"
          >
            Tentar de novo
          </button>
        </div>
      )}

      <div className="mt-4">
        <span className="text-xs font-medium text-[var(--dalet-olive-950)]">
          Volume {Math.round(music.volume * 100)}%
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Diminuir volume"
            onClick={() => setReaderMusicVolume(Math.max(0, music.volume - 0.05))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border)] text-base font-bold cursor-pointer touch-manipulation"
          >
            −
          </button>
          <input
            type="range"
            aria-label="Volume da música"
            min={0}
            max={100}
            value={Math.round(music.volume * 100)}
            onChange={(event) =>
              setReaderMusicVolume(Number(event.target.value) / 100)
            }
            className="h-11 min-w-0 flex-1 cursor-pointer"
          />
          <button
            type="button"
            aria-label="Aumentar volume"
            onClick={() => setReaderMusicVolume(Math.min(1, music.volume + 0.05))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border)] text-base font-bold cursor-pointer touch-manipulation"
          >
            +
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Quando a faixa terminar"
        className="grid grid-cols-2 gap-2"
      >
        {[
          { repeatOne: false, label: 'Em sequência' },
          { repeatOne: true, label: 'Repetir a faixa' },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={music.repeatOne === option.repeatOne}
            onClick={() => setReaderMusicRepeatOne(option.repeatOne)}
            className={`min-h-[44px] rounded-lg border px-2 text-sm font-medium cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              music.repeatOne === option.repeatOne
                ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border-[var(--dalet-border)] text-[var(--dalet-olive-950)]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={music.crossfade}
        onClick={() => setReaderMusicCrossfade(!music.crossfade)}
        className="mt-3 flex min-h-[56px] w-full items-center gap-3 rounded-lg border border-[var(--dalet-border)] px-3 py-2 text-left cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-[var(--dalet-olive-950)]">
            Transição suave sem pausa
          </span>
          <span className="block text-[11px] leading-snug text-[var(--dalet-ink-muted)]">
            Mistura {READER_MUSIC_CROSSFADE_SECONDS} segundos entre uma
            faixa e a outra, sem silêncio no meio; a próxima carrega um
            pouco antes.
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            music.crossfade
              ? 'bg-[var(--dalet-olive-900)]'
              : 'bg-[var(--dalet-border-strong)]'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              music.crossfade ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </span>
      </button>

      <p className="mt-4 break-words text-[11px] leading-relaxed text-[var(--dalet-ink-muted)]">
        {readerMusicCredit(track)}{' '}
        <a
          href={track.fonteUrl ?? READER_MUSIC_LICENSE_URL}
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          {track.fonteUrl ? 'página da fonte e da licença' : 'creativecommons.org/licenses/by/4.0'}
        </a>
        {track.note ? ` ${track.note}` : ''}
        {track.file ? ' Áudio recomprimido para 96 kbps.' : ' Toca por transmissão da fonte, só quando você pede.'}
      </p>
    </div>
  );
}

export function ReaderMusic() {
  const music = useReaderMusic();
  const track = currentReaderMusicTrack();
  const [isDesktop, setIsDesktop] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(query.matches);
    onChange();
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Só com sessão ativa e barra visível; o painel completo aberto
  // cobre a barra sem mexer na visibilidade escolhida.
  const showBar =
    music.status !== 'idle' && music.barVisible && !music.panelOpen;

  return (
    <>
      {isDesktop ? (
        music.panelOpen && (
          <section
            aria-label="Música instrumental"
            className="fixed right-4 top-20 z-50 max-h-[calc(100dvh-6rem)] w-[380px] max-w-[calc(100vw-2rem)] overflow-y-auto overflow-x-hidden rounded-2xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-4 shadow-2xl"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--dalet-olive-950)]">
                Música instrumental
              </h2>
              <button
                type="button"
                onClick={() => setReaderMusicPanelOpen(false)}
                aria-label="Fechar música instrumental"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer"
              >
                <DaletIcon name="close" size={18} />
              </button>
            </div>
            <MusicPanelBody />
          </section>
        )
      ) : (
        <DaletBottomSheet
          isOpen={music.panelOpen}
          onClose={() => setReaderMusicPanelOpen(false)}
          title="Música instrumental"
          ariaLabel="Música instrumental da leitura"
          size="sm"
        >
          <MusicPanelBody />
        </DaletBottomSheet>
      )}

      {showBar && (
        <section
          aria-label="Música instrumental tocando"
          className={`fixed left-2 right-2 z-40 mx-auto flex max-w-[520px] items-center gap-1 rounded-xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2 py-1.5 shadow-lg lg:left-auto lg:right-4 lg:mx-0 lg:w-[380px] ${
            music.narrationBarOpen
              ? 'bottom-[196px] lg:bottom-[148px]'
              : 'bottom-[64px] lg:bottom-4'
          }`}
        >
          {/* Sem nota decorativa: o lugar é da setinha de esconder,
              e o título continua abrindo o painel completo. */}
          <button
            type="button"
            onClick={() => setReaderMusicPanelOpen(true)}
            className="min-h-[44px] min-w-0 flex-1 px-1 text-left cursor-pointer touch-manipulation"
            aria-label={`Abrir música instrumental — ${track.label}`}
          >
            <span className="block truncate text-sm font-semibold text-[var(--dalet-olive-950)]">
              {track.label}
            </span>
            <span className="block truncate text-[11px] text-[var(--dalet-ink-muted)]">
              {music.status === 'loading'
                ? 'Carregando…'
                : music.status === 'error'
                  ? 'Não consegui carregar a música agora'
                  : music.status === 'paused'
                    ? 'Pausada'
                    : 'Música instrumental'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => toggleReaderMusic()}
            aria-label={
              music.status === 'playing' ? 'Pausar música' : 'Tocar música'
            }
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] cursor-pointer touch-manipulation"
          >
            <DaletIcon
              name={music.status === 'playing' ? 'pause' : 'play'}
              size={17}
            />
          </button>
          <button
            type="button"
            onClick={nextReaderMusicTrack}
            aria-label="Próxima faixa"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation"
          >
            <DaletIcon name="skip-forward" size={17} />
          </button>
          <HidePlaybackBarButton
            kind="music"
            label="Esconder barra da música, sem parar a música"
            onHide={() => setReaderMusicBarVisible(false)}
            className="h-11 w-11"
          />
          <button
            type="button"
            onClick={stopReaderMusic}
            aria-label="Parar música e fechar barra"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation"
          >
            <DaletIcon name="close" size={18} />
          </button>
        </section>
      )}
    </>
  );
}
