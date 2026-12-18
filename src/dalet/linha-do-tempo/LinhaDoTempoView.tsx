/**
 * Vista da Linha do Tempo: dois modelos sobre a mesma base única —
 * Mapa dinâmico e Perspectiva — com filtro por era, busca e ficha.
 * Dados locais síncronos (sem espera de rede) e sem rolagem
 * horizontal da página: só a faixa de eras rola por dentro.
 * A escolha do modelo persiste como o usuário deixou.
 */
import { useEffect, useMemo, useState } from 'react';
import type {
  EventoTempo,
  LinhaDoTempoProps,
  ModeloLinhaTempo,
  ParadaRota,
} from './contracts';
import { ROTULO_CERTEZA } from './contracts';
import { ERAS, EVENTOS, MAPA_IDS_ANTIGOS, ROTAS, SELO_PILOTO } from './dados';
import { filtrarEventos, resolverEvento } from './motor';
import { MapaDinamico } from './MapaDinamico';
import { PerspectivaTempo } from './PerspectivaTempo';

const CHAVE_MODELO = 'dalet-linha-tempo-modelo-v1';

function lerModeloSalvo(): ModeloLinhaTempo {
  try {
    const salvo = window.localStorage.getItem(CHAVE_MODELO);
    return salvo === 'perspectiva' ? 'perspectiva' : 'mapa';
  } catch {
    return 'mapa';
  }
}

export function LinhaDoTempoView({
  ponte,
  destinoEventoId,
  destinoNonce,
}: LinhaDoTempoProps) {
  const [modelo, setModelo] = useState<ModeloLinhaTempo>(() => lerModeloSalvo());
  const [eraId, setEraId] = useState('todas');
  const [busca, setBusca] = useState('');
  const [selecionado, setSelecionado] = useState<EventoTempo | null>(null);
  const [rotaId, setRotaId] = useState('exodo');
  const [paradaFicha, setParadaFicha] = useState<ParadaRota | null>(null);
  const [indicePerspectiva, setIndicePerspectiva] = useState(0);

  const eventos = useMemo(
    () => filtrarEventos(EVENTOS, { eraId, busca }),
    [eraId, busca],
  );
  const rota = ROTAS.find((r) => r.id === rotaId) ?? ROTAS[0];
  const eraPorId = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);

  const trocarModelo = (novo: ModeloLinhaTempo) => {
    setModelo(novo);
    try {
      window.localStorage.setItem(CHAVE_MODELO, novo);
    } catch {
      // Armazenamento restrito: o modelo vale nesta sessão.
    }
  };

  // Busca universal: evento:<id> (novo ou antigo) abre a ficha exata.
  useEffect(() => {
    const alvo = resolverEvento(EVENTOS, MAPA_IDS_ANTIGOS, destinoEventoId);
    if (!alvo) return;
    setBusca('');
    setEraId('todas');
    setSelecionado(alvo);
    if (alvo.rotaId) setRotaId(alvo.rotaId);
    const lista = filtrarEventos(EVENTOS, { eraId: 'todas', busca: '' });
    const pos = lista.findIndex((e) => e.id === alvo.id);
    if (pos >= 0) setIndicePerspectiva(pos);
  }, [destinoEventoId, destinoNonce]);

  useEffect(() => {
    setIndicePerspectiva((i) => Math.min(i, Math.max(eventos.length - 1, 0)));
  }, [eventos.length]);

  const abrirEvento = (evento: EventoTempo) => {
    setSelecionado(evento);
    setParadaFicha(null);
    if (evento.rotaId) setRotaId(evento.rotaId);
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-x-hidden px-4 py-5 sm:px-6">
      <header className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B6B2B]">
          Da criação aos dias de hoje
        </p>
        <h2 className="text-2xl font-bold text-[#24301D]">Linha do Tempo Bíblica</h2>
        <p className="max-w-[760px] text-sm leading-relaxed text-[#374151]">
          {ERAS.length} eras e {EVENTOS.length} eventos fichados neste piloto,
          com reis, juízes, profetas, guerras, profecias e o exílio em detalhe.
          {' '}{SELO_PILOTO}
        </p>
      </header>

      {/* Dois modelos, escolha persistida */}
      <div
        className="mt-4 grid grid-cols-2 gap-2"
        role="tablist"
        aria-label="Modelo da linha do tempo"
      >
        {(
          [
            ['mapa', 'Mapa dinâmico'],
            ['perspectiva', 'Perspectiva'],
          ] as Array<[ModeloLinhaTempo, string]>
        ).map(([id, rotulo]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={modelo === id}
            onClick={() => trocarModelo(id)}
            className={`inline-flex h-[48px] items-center justify-center rounded-xl px-3 text-sm font-bold ${
              modelo === id
                ? 'bg-[#2C3B24] text-white'
                : 'border border-[#C9D2C0] bg-white text-[#24301D]'
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {/* Busca */}
      <label className="mt-3 block">
        <span className="sr-only">Buscar na linha do tempo</span>
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar: rei, juiz, profeta, guerra, lugar…"
          className="h-[48px] w-full max-w-full rounded-xl border border-[#C9D2C0] bg-white px-4 text-base"
        />
      </label>

      {/* Faixa de eras: rola por dentro, nunca a página */}
      <div
        className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-2"
        aria-label="Filtrar por era"
      >
        <button
          type="button"
          onClick={() => setEraId('todas')}
          aria-pressed={eraId === 'todas'}
          className={`inline-flex h-[44px] shrink-0 items-center rounded-full px-4 text-sm font-semibold ${
            eraId === 'todas'
              ? 'bg-[#2C3B24] text-white'
              : 'border border-[#C9D2C0] bg-white'
          }`}
        >
          Todas as eras
        </button>
        {ERAS.map((era) => (
          <button
            key={era.id}
            type="button"
            onClick={() => setEraId(era.id)}
            aria-pressed={eraId === era.id}
            className={`inline-flex h-[44px] shrink-0 items-center rounded-full px-4 text-sm font-semibold ${
              eraId === era.id
                ? 'text-white'
                : 'border border-[#C9D2C0] bg-white'
            }`}
            style={eraId === era.id ? { backgroundColor: era.cor } : undefined}
          >
            {era.titulo}
          </button>
        ))}
      </div>

      <section className="mt-2 rounded-2xl border border-[#E5E7EB] bg-[#FBFBF7] p-3 sm:p-4">
        {modelo === 'mapa' ? (
          <>
            <div
              className="mb-3 flex max-w-full gap-2 overflow-x-auto pb-1"
              aria-label="Escolher rota do mapa"
            >
              {ROTAS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRotaId(r.id);
                    setParadaFicha(null);
                  }}
                  aria-pressed={rota.id === r.id}
                  className={`inline-flex h-[44px] shrink-0 items-center rounded-full px-4 text-sm font-semibold ${
                    rota.id === r.id
                      ? 'text-white'
                      : 'border border-[#C9D2C0] bg-white'
                  }`}
                  style={rota.id === r.id ? { backgroundColor: r.cor } : undefined}
                >
                  {r.titulo}
                </button>
              ))}
            </div>
            <h3 className="text-lg font-bold text-[#24301D]">{rota.titulo}</h3>
            <p className="mb-2 text-sm text-[#4B5563]">{rota.subtitulo}</p>
            <MapaDinamico
              rota={rota}
              onParada={(parada) => {
                setParadaFicha(parada);
                setSelecionado(null);
              }}
            />
            {paradaFicha && (
              <div className="mt-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
                <h4 className="font-bold text-[#24301D]">{paradaFicha.nome}</h4>
                <p className="mt-1 text-sm text-[#374151]">{paradaFicha.nota}</p>
                <button
                  type="button"
                  onClick={() =>
                    ponte.abrirVersiculo(paradaFicha.referencia, rota.titulo)
                  }
                  className="mt-2 inline-flex h-[44px] items-center rounded-full bg-[#2C3B24] px-4 text-sm font-semibold text-white"
                >
                  Abrir {paradaFicha.referencia.rotulo} no Leitor
                </button>
              </div>
            )}
          </>
        ) : (
          <PerspectivaTempo
            eventos={eventos}
            eras={ERAS}
            indice={indicePerspectiva}
            onIndice={setIndicePerspectiva}
            onAbrirFicha={abrirEvento}
          />
        )}
      </section>

      {/* Lista de eventos do filtro */}
      <section className="mt-5" aria-label="Eventos da linha do tempo">
        <h3 className="text-base font-bold text-[#24301D]">
          {eventos.length} evento(s)
          {eraId !== 'todas' ? ` em ${eraPorId.get(eraId)?.titulo}` : ''}
        </h3>
        {eventos.length === 0 ? (
          <p className="mt-2 rounded-xl border border-[#E5E7EB] bg-white p-4 text-sm">
            Nada encontrado para esta busca. Tente um nome, como “Davi”,
            “Sansão” ou “exílio”.
          </p>
        ) : (
          <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {eventos.map((evento) => {
              const era = eraPorId.get(evento.eraId);
              return (
                <li key={evento.id}>
                  <button
                    type="button"
                    onClick={() => abrirEvento(evento)}
                    className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3 text-left"
                  >
                    <span
                      aria-hidden="true"
                      className="h-9 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: era?.cor ?? '#2C3B24' }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-[#24301D]">
                        {evento.titulo}
                      </span>
                      <span className="block text-xs text-[#6B7280]">
                        {evento.data} · {era?.titulo}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Ficha completa do evento */}
      {selecionado && (
        <section
          className="mt-5 rounded-2xl border border-[#D8DFCE] bg-white p-4 sm:p-5"
          aria-label={`Ficha: ${selecionado.titulo}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B6B2B]">
                {eraPorId.get(selecionado.eraId)?.titulo} · {selecionado.data} ·{' '}
                {ROTULO_CERTEZA[selecionado.certeza]}
                {selecionado.fonteHistorica
                  ? ' · História da igreja: fonte histórica, perspectiva declarada'
                  : ''}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#24301D]">
                {selecionado.titulo}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelecionado(null)}
              aria-label="Fechar ficha"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#C9D2C0] text-lg"
            >
              ×
            </button>
          </div>
          <p className="mt-2 text-sm font-medium text-[#374151]">
            {selecionado.resumo}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            {selecionado.detalhe}
          </p>
          {selecionado.pessoas.length > 0 && (
            <p className="mt-3 text-sm">
              <strong>Pessoas:</strong> {selecionado.pessoas.join(', ')}
            </p>
          )}
          {selecionado.lugares.length > 0 && (
            <p className="mt-1 text-sm">
              <strong>Lugares:</strong>{' '}
              {selecionado.lugares.map((l) => l.nome).join(', ')}
            </p>
          )}
          {selecionado.simultaneo && (
            <p className="mt-1 text-sm">
              <strong>Ao mesmo tempo:</strong> {selecionado.simultaneo}
            </p>
          )}
          {selecionado.guerra && (
            <p className="mt-1 text-sm">
              <strong>Guerra:</strong> {selecionado.guerra}
            </p>
          )}
          {selecionado.profecia && (
            <p className="mt-1 text-sm">
              <strong>Profecia:</strong> {selecionado.profecia}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {selecionado.referencias.map((referencia) => (
              <button
                key={referencia.rotulo}
                type="button"
                onClick={() => ponte.abrirVersiculo(referencia, selecionado.titulo)}
                className="inline-flex h-[44px] items-center rounded-full bg-[#2C3B24] px-4 text-sm font-semibold text-white"
              >
                {referencia.rotulo} no Leitor
              </button>
            ))}
            {selecionado.rotaId && (
              <button
                type="button"
                onClick={() => {
                  setRotaId(selecionado.rotaId as string);
                  trocarModelo('mapa');
                }}
                className="inline-flex h-[44px] items-center rounded-full border border-[#2C3B24] bg-white px-4 text-sm font-semibold text-[#2C3B24]"
              >
                Ver rota no mapa dinâmico
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-[#6B7280]">{SELO_PILOTO}</p>
        </section>
      )}
    </div>
  );
}
