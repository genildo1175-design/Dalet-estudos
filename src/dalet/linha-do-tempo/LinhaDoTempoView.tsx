/**
 * Vista da Linha do Tempo: dois modelos sobre a mesma base única —
 * o mapa do Atlas (um mapa só, com as 17 eras e a animação da rota,
 * entregue pelo adaptador) e a Perspectiva — com filtro por era,
 * busca e ficha completa. Dados locais síncronos (sem espera de
 * rede) e sem rolagem horizontal da página: só a faixa de eras rola
 * por dentro. A escolha do modelo persiste como o usuário deixou.
 */
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  EventoTempo,
  LinhaDoTempoProps,
  ModeloLinhaTempo,
} from './contracts';
import { ERAS, EVENTOS, MAPA_IDS_ANTIGOS, SELO_PILOTO } from './dados';
import { filtrarEventos, resolverEvento } from './motor';
import { PerspectivaTempo } from './PerspectivaTempo';
import { CartaoEventoTempo } from './CartaoEventoTempo';
import { CAPA_MODULO, SELO_ILUSTRACAO_IA } from './imagens';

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
  const [rotaId, setRotaId] = useState<string | null>(null);
  const [mapaNonce, setMapaNonce] = useState(0);
  const [indicePerspectiva, setIndicePerspectiva] = useState(0);

  const eventos = useMemo(
    () => filtrarEventos(EVENTOS, { eraId, busca }),
    [eraId, busca],
  );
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
    if (alvo.rotaId) {
      setRotaId(alvo.rotaId);
      setMapaNonce((n) => n + 1);
    }
    const lista = filtrarEventos(EVENTOS, { eraId: 'todas', busca: '' });
    const pos = lista.findIndex((e) => e.id === alvo.id);
    if (pos >= 0) setIndicePerspectiva(pos);
  }, [destinoEventoId, destinoNonce]);

  useEffect(() => {
    setIndicePerspectiva((i) => Math.min(i, Math.max(eventos.length - 1, 0)));
  }, [eventos.length]);

  const abrirEvento = (evento: EventoTempo) => {
    setSelecionado(evento);
    if (evento.rotaId) {
      setRotaId(evento.rotaId);
      setMapaNonce((n) => n + 1);
    }
  };

  const escolherEra = (novaEraId: string) => {
    setEraId(novaEraId);
    setIndicePerspectiva(0);
    if (novaEraId !== 'todas') {
      setRotaId(null);
      setMapaNonce((n) => n + 1);
      ponte.aoEscolherEra?.(novaEraId);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] overflow-x-hidden px-4 py-5 sm:px-6">
      <figure className="relative mb-4 overflow-hidden rounded-3xl">
        <img
          src={CAPA_MODULO}
          alt="Painéis cinematográficos das eras da história bíblica"
          loading="lazy"
          decoding="async"
          className="h-[132px] w-full object-cover sm:h-[168px]"
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-amber-100">
          {SELO_ILUSTRACAO_IA}
        </span>
      </figure>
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
            ['mapa', 'Mapa (Atlas)'],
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
          onClick={() => escolherEra('todas')}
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
            onClick={() => escolherEra(era.id)}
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
            <p className="mb-2 text-sm text-[#4B5563]">
              O mesmo mapa do Atlas e da tela do texto bíblico — Mapa,
              Relevo ou Satélite, com as {ERAS.length} eras no seletor do
              mapa e a rota se desenhando com a câmera acompanhando.
            </p>
            {ponte.renderMapa ? (
              (ponte.renderMapa({
                eraId: eraId === 'todas' ? (selecionado?.eraId ?? 'exodo') : eraId,
                rotaId,
                nonce: mapaNonce,
              }) as ReactNode)
            ) : (
              <p className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-sm">
                Mapa indisponível nesta tela.
              </p>
            )}
          </>
        ) : (
          <PerspectivaTempo
            eventos={eventos}
            indice={indicePerspectiva}
            onIndice={setIndicePerspectiva}
            onAbrirVersiculo={ponte.abrirVersiculo}
            onVerMapa={(evento) => {
              setSelecionado(evento);
              if (evento.rotaId) setRotaId(evento.rotaId);
              setMapaNonce((n) => n + 1);
              trocarModelo('mapa');
            }}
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
                      <span className="block text-sm font-bold text-[#24301D]">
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

      {/* Ficha completa: o mesmo card flutuante, aberto */}
      {selecionado && (
        <section
          className="mt-5 flex max-h-[86dvh] flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-xl"
          aria-label={`Ficha: ${selecionado.titulo}`}
        >
          <CartaoEventoTempo
            key={selecionado.id}
            evento={selecionado}
            detalhesAbertos
            capaPrioritaria
            onAbrirVersiculo={ponte.abrirVersiculo}
            onFechar={() => setSelecionado(null)}
            onVerMapa={
              selecionado.rotaId || selecionado.lugares.length > 0
                ? () => {
                    if (selecionado.rotaId) setRotaId(selecionado.rotaId);
                    setMapaNonce((n) => n + 1);
                    trocarModelo('mapa');
                  }
                : undefined
            }
          />
          <p className="shrink-0 px-4 pb-3 text-xs text-[#6B7280]">{SELO_PILOTO}</p>
        </section>
      )}
    </div>
  );
}
