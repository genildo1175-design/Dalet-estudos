import { useEffect, useRef, useState } from 'react';
import { EVENTO_RADIO_LIGOU, radioLigada } from './radioDalet';
import { READER_MUSIC_TRACKS, READER_MUSIC_LICENSE_URL, readerMusicCredit } from '../services/readerMusicService';

/**
 * Fundo musical único do Podcast e da Pregação, sobre a mesma
 * lista da música de leitura dos textos bíblicos — sem duplicar
 * faixas nem controle. Desligado por padrão; ligado, faixa e
 * volume salvos no aparelho, valendo nos dois lugares. Só toca
 * junto com o áudio da página e nunca com a Rádio.
 */
const CHAVE = 'dalet-podcast-fundo-musical-v1';

export function FundoMusical({ tocando }: { tocando: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [pref, setPref] = useState({ ligado: false, faixaId: READER_MUSIC_TRACKS[0].id, volume: 0.08 });
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
      if (s) setPref({
        ligado: s.ligado === true,
        faixaId: READER_MUSIC_TRACKS.some((t) => t.id === s.faixaId) ? s.faixaId : READER_MUSIC_TRACKS[0].id,
        volume: typeof s.volume === 'number' ? Math.min(0.25, Math.max(0, s.volume)) : 0.08,
      });
    } catch { /* sem armazenamento, fica desligado */ }
  }, []);
  const mudar = (patch: Partial<typeof pref>) => {
    const novo = { ...pref, ...patch };
    setPref(novo);
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)); } catch { /* conforto */ }
  };
  const faixa = READER_MUSIC_TRACKS.find((t) => t.id === pref.faixaId) ?? READER_MUSIC_TRACKS[0];
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = pref.volume;
    if (pref.ligado && tocando && !radioLigada()) void a.play().catch(() => undefined);
    else a.pause();
  }, [pref, tocando]);
  useEffect(() => {
    const parar = () => audioRef.current?.pause();
    window.addEventListener(EVENTO_RADIO_LIGOU, parar);
    return () => window.removeEventListener(EVENTO_RADIO_LIGOU, parar);
  }, []);
  return (
    <div className="mt-6 rounded-2xl border p-4">
      <audio ref={audioRef} src={`${import.meta.env.BASE_URL}api/audio?f=${faixa.pasta ?? 'musicas'}/${faixa.file}`} crossOrigin="anonymous" loop preload="none" />
      <div className="flex flex-wrap gap-3 items-center">
        <button type="button" aria-pressed={pref.ligado} onClick={() => mudar({ ligado: !pref.ligado })} className="rounded-full border px-4 py-2 text-sm font-semibold">
          Fundo musical: {pref.ligado ? 'ligado' : 'desligado'}
        </button>
        <label className="flex gap-2 text-sm items-center">Faixa
          <select value={pref.faixaId} onChange={(e) => mudar({ faixaId: e.target.value })} className="rounded-lg border bg-transparent px-2 py-1">
            {READER_MUSIC_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
        <label className="flex gap-2 text-sm items-center">Volume
          <input type="range" min={0} max={25} value={Math.round(pref.volume * 100)} aria-label="Volume do fundo" onChange={(e) => mudar({ volume: Number(e.target.value) / 100 })} />
        </label>
      </div>
      <p className="mt-3 text-xs">{readerMusicCredit(faixa)}{' '}
        <a href={READER_MUSIC_LICENSE_URL} target="_blank" rel="noreferrer" className="underline">CC BY 4.0</a>. Baixinho, sob a voz.
      </p>
    </div>
  );
}
