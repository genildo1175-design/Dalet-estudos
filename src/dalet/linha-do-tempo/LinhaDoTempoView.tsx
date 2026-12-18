/**
 * Vista da Linha do Tempo: dois modelos sobre a mesma base única —
 * o mapa do Atlas (um mapa só, com as 17 eras e a animação da rota,
 * entregue pelo adaptador) e os cards em passagem horizontal 2D —
 * com filtro por era,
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
import { ERAS, EVENTOS, MAPA_IDS_ANTIGOS } from './dados';
import { filtrarEventos, resolverEvento } from './motor';
import { PerspectivaTempo } from './PerspectivaTempo';
import { AssuntoEventoTempo } from './AssuntoEventoTempo';
import { FUNDO_TEMPO } from './imagens';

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

  // Assunto aberto, um só: nos cards ele é desenhado dentro da
  // cena (para aparecer também na tela cheia, por cima, sem
  // apresentar o card duas vezes); nos outros caminhos, sobre a tela.
  const assuntoAberto = selecionado ? (
    <AssuntoEventoTempo
      key={selecionado.id}
      evento={selecionado}
      onAbrirVersiculo={ponte.abrirVersiculo}
      onFechar={() => setSelecionado(null)}
      onVerMapa={
        selecionado.rotaId || selecionado.lugares.length > 0
          ? () => {
              if (selecionado.rotaId) setRotaId(selecionado.rotaId);
              setMapaNonce((n) => n + 1);
              setSelecionado(null);
              trocarModelo('mapa');
            }
          : undefined
      }
    />
  ) : null;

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
    <div
      className="relative mx-auto w-full max-w-[1440px] overflow-x-hidden rounded-none px-2 py-2 sm:rounded-3xl sm:px-5 sm:py-4"
      style={{
        backgroundImage: `linear-gradient(rgba(23,18,8,0.86), rgba(23,18,8,0.72) 38%, rgba(23,18,8,0.92)), url(${FUNDO_TEMPO})`,
        backgroundSize: 'cover',
        backgroundPosition: '50% 42%',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Primeira tela do celular sem rolagem (print de Genildo):
          do título aos botões de pausar/acelerar tudo aparece ao
          abrir — título menor, botões de cima menores, busca e
          eras contidas e cena mais baixa. A apresentação completa
          só aparece na web; a lista de eventos rola depois. */}
      <header className="space-y-0.5 sm:space-y-2">
        <p className="hidden text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300 sm:block">
          Da criação aos dias de hoje
        </p>
        <h2 className="text-base font-bold leading-tight text-amber-50 sm:text-2xl">
          Linha do Tempo Bíblica
        </h2>
        <p className="hidden max-w-[760px] text-sm leading-relaxed text-amber-50/90 sm:block">
          Patriarcas, juízes, reis, profetas, guerras, o exílio e o
          retorno, Jesus, a igreja em Atos, a Reforma e os dias de hoje —
          no mapa, com as rotas animadas, ou nos cards, um ao lado do
          outro.
        </p>
      </header>

      {/* Dois modelos, escolha persistida */}
      <div
        className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-4 sm:gap-2"
        role="tablist"
        aria-label="Modelo da linha do tempo"
      >
        {(
          [
            ['mapa', 'Mapa (Atlas)'],
            ['perspectiva', 'Cards'],
          ] as Array<[ModeloLinhaTempo, string]>
        ).map(([id, rotulo]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={modelo === id}
            onClick={() => trocarModelo(id)}
            className={`inline-flex h-[40px] items-center justify-center rounded-xl px-2 text-xs font-bold sm:h-[48px] sm:px-3 sm:text-sm ${
              modelo === id
                ? 'bg-[#2C3B24] text-white'
                : 'border border-amber-100/40 bg-black/45 text-amber-50'
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {/* Busca */}
      <label className="mt-1.5 block sm:mt-3">
        <span className="sr-only">Buscar na linha do tempo</span>
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar na linha do tempo…"
          className="h-[40px] w-full max-w-full rounded-xl border border-[#C9D2C0] bg-white px-3 text-sm sm:h-[44px] sm:px-4 sm:text-base"
        />
      </label>

      {/* Faixa de eras: rola por dentro, nunca a página */}
      <div
        className="mt-1.5 flex max-w-full gap-1.5 overflow-x-auto pb-1 sm:mt-3 sm:gap-2 sm:pb-2"
        aria-label="Filtrar por era"
      >
        <button
          type="button"
          onClick={() => escolherEra('todas')}
          aria-pressed={eraId === 'todas'}
          className={`inline-flex h-[40px] shrink-0 items-center rounded-full px-2.5 text-[11px] font-semibold sm:h-[44px] sm:px-4 sm:text-sm ${
            eraId === 'todas'
              ? 'bg-[#2C3B24] text-white'
              : 'border border-amber-100/40 bg-black/45 text-amber-50'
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
            className={`inline-flex h-[40px] shrink-0 items-center rounded-full px-2.5 text-[11px] font-semibold sm:h-[44px] sm:px-4 sm:text-sm ${
              eraId === era.id
                ? 'text-white'
                : 'border border-amber-100/40 bg-black/45 text-amber-50'
            }`}
            style={eraId === era.id ? { backgroundColor: era.cor } : undefined}
          >
            {era.titulo}
          </button>
        ))}
      </div>

      <section className="mt-1 p-0 sm:mt-2 sm:rounded-2xl sm:border sm:border-amber-100/25 sm:bg-black/35 sm:p-3">
        {modelo === 'mapa' ? (
          <>
            <p className="mb-2 hidden px-1 text-sm text-amber-50/90 sm:block">
              Todas as rotas no mapa, cada uma na sua cor: Abraão, o
              Êxodo, Jesus e as viagens de Paulo. Escolha uma rota para
              animar, com a câmera acompanhando, e toque num ponto para
              abrir a ficha daquele lugar.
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
            onAbrirEvento={abrirEvento}
            pausadoExterno={selecionado !== null}
            sobreposicao={assuntoAberto}
          />
        )}
      </section>

      {/* Lista de eventos do filtro */}
      <section className="mt-3 sm:mt-5" aria-label="Eventos da linha do tempo">
        <h3 className="text-sm font-bold text-amber-50 sm:text-base">
          {eraId !== 'todas' ? eraPorId.get(eraId)?.titulo : 'Todos os eventos'}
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
                    className="flex min-h-[52px] w-full items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white p-2.5 text-left sm:min-h-[56px] sm:gap-3 sm:p-3"
                  >
                    <span
                      aria-hidden="true"
                      className="h-9 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: era?.cor ?? '#2C3B24' }}
                    />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-bold text-[#24301D] sm:text-sm">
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

      {/* Fora dos cards (lista/mapa), o mesmo assunto abre sobre
          a tela; nos cards ele já vai dentro da cena. */}
      {modelo !== 'perspectiva' ? assuntoAberto : null}
    </div>
  );
}
