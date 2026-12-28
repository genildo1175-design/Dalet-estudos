import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  FAIXAS_RADIO,
  aplicarEfeitosSalvos,
  aplicarVolumeRadio,
  assinarRadio,
  estadoRadio,
  pararRadio,
} from './radioDalet';
import { AMBIENTES, CHAVE_AMBIENTE, CHAVE_REFORCO, REFORCOS_DB, ambienteSalvo, reforcoSalvo } from './ambientes';

/**
 * Miniplayer da Rádio Dalet (24 dez 2026): canto inferior, sinal de
 * antena piscando, música e artista, só efeitos e parar. Sem
 * adiantar/atrasar, sem player grande. Vive no shell e persiste
 * entre telas enquanto a rádio estiver ligada.
 */
const PREDEFINICOES_EQ = [
  { nome: 'Acústico', valores: [4, 2, 4] },
  { nome: 'Clássico', valores: [3, 0, 3] },
  { nome: 'Dance', valores: [7, -2, 5] },
  { nome: 'Pop', valores: [3, 3, 4] },
  { nome: 'Hip Hop', valores: [8, 0, 4] },
  { nome: 'Flat', valores: [0, 0, 0] },
  { nome: 'Jazz', valores: [4, 2, 3] },
  { nome: 'Rock', valores: [6, -1, 5] },
  { nome: 'Speaker', valores: [-4, 5, 2] },
] as const;
const SURROUND = ['Desligado', 'Room', 'Hall 1', 'Hall 2'];

function lerSalvo<T>(chave: string, padrao: T): T {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto === null ? padrao : (JSON.parse(bruto) as T);
  } catch {
    return padrao;
  }
}
function guardar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, typeof valor === 'string' ? valor : JSON.stringify(valor));
  } catch {
    /* sem armazenamento */
  }
}

export function RadioMiniPlayer({ aoAbrirRadio }: { aoAbrirRadio: () => void }) {
  const estado = useSyncExternalStore(assinarRadio, estadoRadio, estadoRadio);
  const [efeitosAbertos, setEfeitosAbertos] = useState(false);
  const [eq, setEq] = useState<[number, number, number]>(() =>
    lerSalvo('dalet-player-eq-v1', [0, 0, 0] as [number, number, number]),
  );
  const [predefinicao, setPredefinicao] = useState(() => {
    try {
      return localStorage.getItem('dalet-player-eq-preset-v1') ?? 'Flat';
    } catch {
      return 'Flat';
    }
  });
  const [surround, setSurround] = useState(() => {
    try {
      return Number(localStorage.getItem('dalet-player-surround-v1') ?? 0);
    } catch {
      return 0;
    }
  });
  const [ambiente, setAmbiente] = useState(ambienteSalvo);
  const [reforco, setReforco] = useState(reforcoSalvo);
  const [volume, setVolume] = useState(() => {
    try {
      const v = Number(localStorage.getItem('dalet-player-volume-v1') ?? 1);
      return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    if (!estado.ligada) setEfeitosAbertos(false);
  }, [estado.ligada]);

  if (!estado.ligada) return null;
  const faixa = FAIXAS_RADIO[estado.indice];

  const aplicarEq = (novo: [number, number, number], nome: string) => {
    setEq(novo);
    setPredefinicao(nome);
    guardar('dalet-player-eq-v1', novo);
    guardar('dalet-player-eq-preset-v1', nome);
    aplicarEfeitosSalvos();
  };
  const mudarSurround = (valor: number) => {
    setSurround(valor);
    guardar('dalet-player-surround-v1', String(valor));
    aplicarEfeitosSalvos();
  };
  const mudarAmbiente = (valor: number) => {
    setAmbiente(valor);
    guardar(CHAVE_AMBIENTE, String(valor));
    aplicarEfeitosSalvos();
  };
  const mudarReforco = (valor: number) => {
    setReforco(valor);
    guardar(CHAVE_REFORCO, String(valor));
    aplicarEfeitosSalvos();
  };
  const mudarVolume = (valor: number) => {
    setVolume(valor);
    guardar('dalet-player-volume-v1', String(valor));
    aplicarVolumeRadio(valor);
  };

  return (
    <div className="fixed right-3 bottom-20 z-40 w-[min(92vw,340px)] lg:right-5 lg:bottom-5">
      <style>{`@keyframes dalet-antena{0%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}100%{opacity:.25;transform:scale(.8)}}`}</style>
      {efeitosAbertos && (
        <div className="mb-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#10281A] p-4 text-white shadow-2xl">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Predefinições do equalizador">
            {PREDEFINICOES_EQ.map((preset) => (
              <button
                key={preset.nome}
                type="button"
                aria-pressed={predefinicao === preset.nome}
                onClick={() =>
                  aplicarEq([...preset.valores] as [number, number, number], preset.nome)
                }
                className={`min-h-[36px] rounded-full px-3 text-[13px] font-semibold cursor-pointer ${
                  predefinicao === preset.nome
                    ? 'bg-[#F2C94C] text-[#173F1B]'
                    : 'border border-white/25 text-white'
                }`}
              >
                {preset.nome}
              </button>
            ))}
          </div>
          {(['Grave', 'Médio', 'Agudo'] as const).map((rotulo, i) => (
            <label key={rotulo} className="mt-3 block text-[13px] font-semibold">
              {rotulo}
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={eq[i]}
                aria-label={rotulo}
                onChange={(evento) => {
                  const novo = [...eq] as [number, number, number];
                  novo[i] = Number(evento.target.value);
                  aplicarEq(novo, 'Personalizado');
                }}
                className="w-full accent-[#F2C94C]"
              />
            </label>
          ))}
          <p className="mt-3 text-[13px] font-semibold">Surround</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Surround">
            {SURROUND.map((nome, valor) => (
              <button
                key={nome}
                type="button"
                aria-pressed={surround === valor}
                onClick={() => mudarSurround(valor)}
                className={`min-h-[36px] rounded-full px-3 text-[13px] font-semibold cursor-pointer ${
                  surround === valor
                    ? 'bg-[#F2C94C] text-[#173F1B]'
                    : 'border border-white/25 text-white'
                }`}
              >
                {nome}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] font-semibold">Ambiente</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Ambiente">
            {AMBIENTES.map((item, valor) => (
              <button
                key={item.nome}
                type="button"
                aria-pressed={ambiente === valor}
                onClick={() => mudarAmbiente(valor)}
                className={`min-h-[36px] rounded-full px-3 text-[13px] font-semibold cursor-pointer ${
                  ambiente === valor
                    ? 'bg-[#F2C94C] text-[#173F1B]'
                    : 'border border-white/25 text-white'
                }`}
              >
                {item.nome}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] font-semibold">Reforço de volume</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Reforço de volume">
            {REFORCOS_DB.map((db) => (
              <button
                key={db}
                type="button"
                aria-pressed={reforco === db}
                onClick={() => mudarReforco(db)}
                className={`min-h-[36px] rounded-full px-3 text-[13px] font-semibold cursor-pointer ${
                  reforco === db
                    ? 'bg-[#F2C94C] text-[#173F1B]'
                    : 'border border-white/25 text-white'
                }`}
              >
                {db === 0 ? 'Desligado' : `+${db} dB`}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-[13px] font-semibold">
            Volume
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              aria-label="Volume da rádio"
              onChange={(evento) => mudarVolume(Number(evento.target.value) / 100)}
              className="w-full accent-[#F2C94C]"
            />
          </label>
        </div>
      )}
      <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#10281A]/95 px-3.5 py-3 text-white shadow-2xl">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center" aria-hidden="true">
          <span className="absolute h-9 w-9 rounded-full border-2 border-[#F2C94C]/70" style={{ animation: 'dalet-antena 1.6s ease-in-out infinite' }} />
          <span className="absolute h-5 w-5 rounded-full border-2 border-[#F2C94C]" style={{ animation: 'dalet-antena 1.6s ease-in-out .35s infinite' }} />
          <span className="h-2 w-2 rounded-full bg-[#F2C94C]" />
        </span>
        <button
          type="button"
          onClick={aoAbrirRadio}
          className="min-w-0 flex-1 text-left cursor-pointer"
          aria-label={`Rádio Dalet tocando ${faixa.titulo}, de ${faixa.artista}. Abrir a rádio`}
        >
          <span className="block truncate text-[14px] font-bold leading-tight">{faixa.titulo}</span>
          <span className="block truncate text-[12px] text-white/80 leading-tight">{faixa.artista}</span>
        </button>
        <button
          type="button"
          onClick={() => setEfeitosAbertos((aberto) => !aberto)}
          aria-label="Equalizador e efeitos"
          aria-expanded={efeitosAbertos}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 text-lg cursor-pointer"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" />
            <circle cx="15" cy="7" r="2" />
            <circle cx="9" cy="12" r="2" />
            <circle cx="17" cy="17" r="2" />
          </svg>
        </button>
        <button
          type="button"
          onClick={pararRadio}
          aria-label="Parar a rádio"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2C94C] text-[#173F1B] cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="5" y="5" width="14" height="14" rx="2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
