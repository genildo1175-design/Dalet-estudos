import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
  usePersistedState,
} from '../core/usePersistedState';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import {
  consumirRetornoRevista,
  guardarEstadoRevista,
  lerEstadoRevista,
  rolarParaAncoraRevista,
  rolarParaPontoExatoRevista,
} from '../components/retornoRevista';
import { CalendarAnnualTimeline } from './CalendarAnnualTimeline';
import { CalendarSystemComparisonView } from './CalendarSystemComparisonView';
import { CalendarVisualGrid } from './CalendarVisualGrid';
import { FeastDossierPanel } from './FeastDossierPanel';
import { LegendaEvidencia } from './SeloEvidencia';
import {
  PUBLICACOES_TEMPOS,
  TemposDeDeusRevista,
  type CapituloTempos,
  type VistaCalendario,
} from './TemposDeDeusRevista';
import { getFeastsByIds } from './calendarProvider';
import type {
  BiblicalFeastEntry,
  CalendarDataProvider,
  CalendarDatasetSlice,
  CalendarHostBridge,
  FeastCategory,
} from './contracts';

interface CalendarWorkspaceViewProps {
  provider: CalendarDataProvider;
  hostBridge: CalendarHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

const CHAVE_ESTADO = 'dalet-tempos-estado-v1';

// Publicação I sob demanda: o artigo do quarto dia só baixa
// quando essa publicação está aberta, como nos outros módulos.
const QuartoDia = lazy(() =>
  import('./QuartoDia').then((m) => ({ default: m.QuartoDia })),
);

const LaboratorioAstronomico = lazy(() =>
  import('./LaboratorioAstronomico').then((m) => ({
    default: m.LaboratorioAstronomico,
  })),
);

const TempoRedencao = lazy(() =>
  import('./TempoRedencao').then((m) => ({ default: m.TempoRedencao })),
);

const FestasPrimavera = lazy(() =>
  import('./FestasPrimavera').then((m) => ({ default: m.FestasPrimavera })),
);

const FestasOutono = lazy(() =>
  import('./FestasOutono').then((m) => ({ default: m.FestasOutono })),
);

const SimbolosFestas = lazy(() =>
  import('./SimbolosFestas').then((m) => ({ default: m.SimbolosFestas })),
);

const JesusFestas = lazy(() =>
  import('./JesusFestas').then((m) => ({ default: m.JesusFestas })),
);

const CalendarioMinisterio = lazy(() =>
  import('./CalendarioMinisterio').then((m) => ({
    default: m.CalendarioMinisterio,
  })),
);

const SECOES_FESTAS_PRIMAVERA = [
  { id: 'tempos-festas-pascoa', titulo: 'Pessach — a Páscoa' },
  { id: 'tempos-festas-azimos', titulo: 'Chag ha-Matzot — os Pães Asmos' },
  { id: 'tempos-festas-primicias', titulo: 'Primícias e o molho do Ômer' },
  { id: 'tempos-festas-shavuot', titulo: 'Shavuot — Semanas, Pentecostes' },
  { id: 'tempos-festas-omer', titulo: 'Calculadora da contagem do Ômer' },
  { id: 'tempos-festas-bibliografia', titulo: 'Bibliografia das festas de primavera' },
  { id: 'tempos-festas-trombetas', titulo: 'Yom Teruah — as Trombetas' },
  { id: 'tempos-festas-expiacao', titulo: 'Yom Kippur — a Expiação' },
  { id: 'tempos-festas-expiacao-diagrama', titulo: 'Diagrama de Levítico 16' },
  { id: 'tempos-festas-tabernaculos', titulo: 'Sukkot — os Tabernáculos' },
  { id: 'tempos-festas-descanso', titulo: 'Sábados, shemitá e jubileu' },
  { id: 'tempos-festas-dedicacao-purim', titulo: 'Dedicação e Purim' },
  { id: 'tempos-festas-outono-bibliografia', titulo: 'Bibliografia das festas de outono' },
];

const SECOES_SIMBOLOS = [
  { id: 'tempos-simbolos-rede', titulo: 'Rede de conexões dos símbolos' },
  { id: 'tempos-simbolos-cordeiro', titulo: 'Cordeiro, sangue e ázimos' },
  { id: 'tempos-simbolos-colheita', titulo: 'Água, vinho e colheita' },
  { id: 'tempos-simbolos-santuario', titulo: 'Trombetas, véu e bode emissário' },
  { id: 'tempos-simbolos-cabanas', titulo: 'Cabanas, luz e descanso' },
  { id: 'tempos-simbolos-bibliografia', titulo: 'Bibliografia dos símbolos' },
];

const SECOES_JESUS = [
  { id: 'tempos-jesus-tabela', titulo: 'Tabela sombra × realidade' },
  { id: 'tempos-jesus-artigos', titulo: 'Colossenses 2 e Hebreus 8–10' },
  { id: 'tempos-jesus-bibliografia', titulo: 'Bibliografia de Jesus e as festas' },
];

const SECOES_MINISTERIO = [
  { id: 'tempos-ministerio-comparador', titulo: 'Comparador dos Evangelhos' },
  { id: 'tempos-ministerio-cronologia', titulo: 'Cronologia do ministério' },
  { id: 'tempos-ministerio-bibliografia', titulo: 'Bibliografia do ministério' },
];

const SECOES_TEMPO_REDENCAO = [
  { id: 'tempos-redencao-origens', titulo: 'Criação, Dilúvio e Abraão' },
  { id: 'tempos-redencao-exodo', titulo: 'Êxodo e tempos determinados' },
  { id: 'tempos-redencao-reinos', titulo: 'Monarquia, exílio e restauração' },
  { id: 'tempos-redencao-cristo', titulo: 'Jesus, Pentecostes e nova criação' },
];

const SECOES_LABORATORIO = [
  { id: 'tempos-lab-ciclo-lunar', titulo: 'O ciclo lunar, fase por fase' },
  { id: 'tempos-lab-lua-nova', titulo: 'Lua nova e o início dos meses' },
  { id: 'tempos-lab-estacoes', titulo: 'Sol, estações e o ano agrícola' },
  { id: 'tempos-lab-agricultura', titulo: 'Ciclos celestes e o ano agrícola' },
  { id: 'tempos-lab-simulador', titulo: 'Simulador do calendário lunissolar' },
];

const SECOES_QUARTO_DIA = [
  { id: 'tempos-quarto-exegese', titulo: 'Exegese de Gênesis 1:14–19' },
  { id: 'tempos-quarto-porque', titulo: 'Por que o quarto dia?' },
  { id: 'tempos-quarto-calendario', titulo: 'Luminares e calendário bíblico' },
  { id: 'tempos-quarto-restante', titulo: 'O quarto dia no restante da Bíblia' },
  { id: 'tempos-quarto-consumacao', titulo: 'Sol e Lua na consumação' },
];

const CATEGORY_FILTERS: { id: FeastCategory; label: string }[] = [
  { id: 'todas', label: 'Todas as Solenidades' },
  { id: 'levitico_primavera', label: 'Levítico 23 · Primavera' },
  { id: 'levitico_outono', label: 'Levítico 23 · Outono' },
  { id: 'ciclo_semanal_anual', label: 'Sábados, Shemitá e Jubileu' },
];

const VISTAS: { id: VistaCalendario; label: string }[] = [
  { id: 'calendario', label: 'Calendário Visual (12 Meses)' },
  { id: 'linha_tempo', label: 'Linha do Tempo Anual' },
  { id: 'sistemas', label: 'Bíblico vs. Rabínico vs. Gregoriano' },
];

function textoSalvo(
  estado: Record<string, unknown> | undefined,
  chave: string,
): string | undefined {
  const valor = estado?.[chave];
  return typeof valor === 'string' ? valor : undefined;
}

function irParaAncora(id: string) {
  window.setTimeout(() => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 90);
}

/**
 * DALET | OS TEMPOS DE DEUS (lote 1, 19 dez 2026): a revista
 * substitui a página antiga de Calendário e Festas, sem nada
 * antigo por baixo e com uma linguagem de rolagem só — quem
 * rola é a área central do aplicativo; a janela fica travada
 * enquanto a revista está aberta e volta ao estado anterior
 * ao sair. Grade dos 12 meses, linha do tempo anual,
 * comparação de sistemas, busca, filtros e fichas das festas
 * são recursos dentro da revista; a ficha é seção da própria
 * página, sem gaveta nem rolagem interna. Referência bíblica
 * abre a janela flutuante do versículo, sem sair da página.
 */
export function CalendarWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: CalendarWorkspaceViewProps) {
  const estadoInicialRef = useRef(lerEstadoRevista(CHAVE_ESTADO));
  const estadoInicial = estadoInicialRef.current;
  const [publicacaoId, setPublicacaoId] = usePersistedState<string>(
    'dalet-tempos-publicacao-v1',
    'quarto-dia',
    (valor) =>
      typeof valor === 'string' &&
      PUBLICACOES_TEMPOS.some((item) => item.id === valor)
        ? valor
        : 'quarto-dia',
  );
  const [searchQuery, setSearchQuery] = useState(
    () => textoSalvo(estadoInicial, 'searchQuery') ?? '',
  );
  const [category, setCategory] = useState<FeastCategory>(() => {
    const salva = textoSalvo(estadoInicial, 'category');
    return CATEGORY_FILTERS.some((item) => item.id === salva)
      ? (salva as FeastCategory)
      : 'todas';
  });
  // Vista lembrada; destino da busca universal troca a vista na
  // hora sem apagar a escolha salva.
  const [viewMode, setViewMode] = useState<VistaCalendario>(() =>
    loadPersistedValue(
      'dalet-calendario-vista-v1',
      'calendario',
      oneOf(['calendario', 'linha_tempo', 'sistemas']),
    ),
  );
  const handleViewMode = (next: VistaCalendario) => {
    setViewMode(next);
    persistValue('dalet-calendario-vista-v1', next);
  };
  const [dataset, setDataset] = useState<CalendarDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFeast, setSelectedFeast] = useState<BiblicalFeastEntry | null>(
    () => {
      const id = textoSalvo(estadoInicial, 'selectedFeastId');
      return id ? (getFeastsByIds([id])[0] ?? null) : null;
    },
  );
  const [fichaAberta, setFichaAberta] = useState(
    () => estadoInicial?.fichaAberta === true,
  );
  const [focusedMonthOrder, setFocusedMonthOrder] = useState<number>(() => {
    const salvo = estadoInicial?.focusedMonthOrder;
    return typeof salvo === 'number' && salvo >= 1 && salvo <= 12 ? salvo : 1;
  });
  // Pedido da busca já aplicado (nonce+destino), para a recarga
  // do conjunto de dados não reabrir a ficha nem refiltrar o mês.
  const buscaAplicadaRef = useRef('');
  const retornoTratadoRef = useRef(false);

  const handleOpenFeast = (feast: BiblicalFeastEntry) => {
    setSelectedFeast(feast);
    setFichaAberta(true);
    irParaAncora('tempos-ficha-festa');
  };

  // Uma rolagem só: trava a janela enquanto a revista está
  // aberta e restaura exatamente o estado anterior ao sair.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const anterior = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
    };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = anterior.htmlOverflow;
      body.style.overflow = anterior.bodyOverflow;
    };
  }, []);

  // Estado vivo para o retorno exato ao voltar do texto completo:
  // publicação, vista, busca, filtro, mês e ficha aberta.
  useEffect(() => {
    guardarEstadoRevista(CHAVE_ESTADO, {
      publicacaoId,
      viewMode,
      searchQuery,
      category,
      selectedFeastId: selectedFeast?.id ?? null,
      fichaAberta,
      focusedMonthOrder,
    });
  }, [
    publicacaoId,
    viewMode,
    searchQuery,
    category,
    selectedFeast,
    fichaAberta,
    focusedMonthOrder,
  ]);

  const restaurarEstado = (estado?: Record<string, unknown>) => {
    const publicacao = textoSalvo(estado, 'publicacaoId');
    if (
      publicacao &&
      PUBLICACOES_TEMPOS.some((item) => item.id === publicacao)
    ) {
      setPublicacaoId(publicacao);
    }
    const vista = textoSalvo(estado, 'viewMode');
    if (VISTAS.some((item) => item.id === vista)) {
      setViewMode(vista as VistaCalendario);
    }
    setSearchQuery(textoSalvo(estado, 'searchQuery') ?? '');
    const categoria = textoSalvo(estado, 'category');
    if (CATEGORY_FILTERS.some((item) => item.id === categoria)) {
      setCategory(categoria as FeastCategory);
    }
    const festaId = textoSalvo(estado, 'selectedFeastId');
    if (festaId) {
      const festa = getFeastsByIds([festaId])[0];
      if (festa) setSelectedFeast(festa);
    }
    setFichaAberta(estado?.fichaAberta === true);
    const mes = estado?.focusedMonthOrder;
    if (typeof mes === 'number' && mes >= 1 && mes <= 12) {
      setFocusedMonthOrder(mes);
    }
  };

  // Retorno do Leitor: restaura o ponto exato e limpa a marca.
  useEffect(() => {
    if (retornoTratadoRef.current) return;
    retornoTratadoRef.current = true;
    const retorno = consumirRetornoRevista('calendario-festas');
    if (!retorno) return;
    restaurarEstado(retorno.estado);
    rolarParaPontoExatoRevista(retorno.scrollTop);
    // Só na abertura da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadCalendarData({ searchQuery, category })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        setSelectedFeast((prev) => {
          if (prev && slice.feasts.some((f) => f.id === prev.id)) {
            return slice.feasts.find((f) => f.id === prev.id) ?? prev;
          }
          if (
            prev &&
            buscaAplicadaRef.current.includes('"tipo":"festa"') &&
            buscaAplicadaRef.current.includes(JSON.stringify(prev.id))
          ) {
            return prev;
          }
          return slice.feasts[0] ?? prev;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, category]);

  // Busca universal: `festa:<id>` abre a publicação das festas
  // e a ficha da solenidade na própria página; `mes:<sacredOrder>`
  // (ex.: mes:1 = Nisã; nome também é aceito) abre a grade no
  // mês exato. Se os dados ainda não chegaram, o pedido fica
  // guardado e aplica quando chegarem.
  useEffect(() => {
    if (!initialDestino) return;
    const chave = `${destinoRequestNonce ?? 0}:${JSON.stringify(initialDestino)}`;
    if (buscaAplicadaRef.current === chave) return;
    if (initialDestino.tipo === 'festa') {
      const alvo = getFeastsByIds([initialDestino.id])[0];
      if (!alvo) return;
      buscaAplicadaRef.current = chave;
      setSearchQuery('');
      setCategory('todas');
      setPublicacaoId('festas-senhor');
      setViewMode('calendario');
      handleOpenFeast(alvo);
      return;
    }
    if (initialDestino.tipo === 'mes') {
      if (!dataset) return; // espera os meses carregarem
      const valor = initialDestino.valor;
      const normalizar = (texto: string) =>
        texto
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[-_]+/g, ' ')
          .trim();
      const procurado = normalizar(valor);
      const mes = dataset.months.find(
        (item) =>
          String(item.sacredOrder) === valor.trim() ||
          normalizar(item.postExilicName) === procurado ||
          (item.preExilicName
            ? normalizar(item.preExilicName) === procurado
            : false),
      );
      if (!mes) return;
      buscaAplicadaRef.current = chave;
      setCategory('todas');
      setSearchQuery('');
      setPublicacaoId('festas-senhor');
      setViewMode('calendario');
      setFichaAberta(false);
      setFocusedMonthOrder(mes.sacredOrder);
      irParaAncora(`tempos-mes-${mes.sacredOrder}`);
    }
    // handleOpenFeast e setPublicacaoId são estáveis o bastante.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce, dataset]);

  // Escolha explícita no card: abre a publicação e rola até o
  // início dela (o sumário), em vez de ficar nos cards
  // (observação do lote 8). Restaurar estado guardado usa
  // setPublicacaoId direto e não rola.
  const escolherPublicacao = (id: string) => {
    setPublicacaoId(id);
    rolarParaAncoraRevista('tempos-sumario');
  };

  const abrirCapitulo = (capitulo: CapituloTempos) => {
    if (capitulo.vista) setViewMode(capitulo.vista);
    if (capitulo.ancora) irParaAncora(capitulo.ancora);
  };

  const months = dataset?.months ?? [];
  const feasts = dataset?.feasts ?? [];
  const systemComparisons = dataset?.systemComparisons ?? [];

  const secoesNavegacao = useMemo(
    () => [
      { id: 'tempos-sumario', titulo: 'Sumário da publicação' },
      ...(publicacaoId === 'quarto-dia' ? SECOES_QUARTO_DIA : []),
      ...(publicacaoId === 'laboratorio-astronomico' ? SECOES_LABORATORIO : []),
      ...(publicacaoId === 'tempo-redencao' ? SECOES_TEMPO_REDENCAO : []),
      ...(publicacaoId === 'festas-senhor' ? SECOES_FESTAS_PRIMAVERA : []),
      ...(publicacaoId === 'simbolos-festas' ? SECOES_SIMBOLOS : []),
      ...(publicacaoId === 'jesus-festas' ? SECOES_JESUS : []),
      ...(publicacaoId === 'calendario-ministerio' ? SECOES_MINISTERIO : []),
      { id: 'tempos-evidencia', titulo: 'Classificação da evidência' },
      { id: 'tempos-calendario-anual', titulo: 'Calendário anual e festas' },
      ...(fichaAberta && selectedFeast
        ? [{ id: 'tempos-ficha-festa', titulo: `Ficha: ${selectedFeast.name}` }]
        : []),
    ],
    [publicacaoId, fichaAberta, selectedFeast],
  );

  return (
    <div
      id="tempos-pagina"
      className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6"
    >
      <NavegacaoEditorialRevista
        rotulo="DALET | OS TEMPOS DE DEUS"
        sumarioId="tempos-sumario"
        secoes={secoesNavegacao}
        moduleId="calendario-festas"
        capturarEstado={() => ({
          publicacaoId,
          viewMode,
          searchQuery,
          category,
          selectedFeastId: selectedFeast?.id ?? null,
          fichaAberta,
          focusedMonthOrder,
        })}
        restaurarEstado={restaurarEstado}
      />

      <TemposDeDeusRevista
        publicacaoId={publicacaoId}
        onEscolherPublicacao={escolherPublicacao}
        onAbrirCapitulo={abrirCapitulo}
      />

      {publicacaoId === 'quarto-dia' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação I — O quarto dia...
            </div>
          }
        >
          <QuartoDia hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'laboratorio-astronomico' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação II — Laboratório astronômico...
            </div>
          }
        >
          <LaboratorioAstronomico hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'tempo-redencao' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação III — O tempo na história da redenção...
            </div>
          }
        >
          <TempoRedencao hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'festas-senhor' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação IV — Festas de primavera...
            </div>
          }
        >
          <FestasPrimavera hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'festas-senhor' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação IV — Festas de outono e descanso...
            </div>
          }
        >
          <FestasOutono hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'simbolos-festas' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação V — Símbolos das festas...
            </div>
          }
        >
          <SimbolosFestas hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'jesus-festas' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação VI — Jesus e as festas...
            </div>
          }
        >
          <JesusFestas hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'calendario-ministerio' ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
              Carregando a Publicação VII — O calendário no ministério...
            </div>
          }
        >
          <CalendarioMinisterio hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      <LegendaEvidencia />

      {/* Recurso da revista: calendário anual, busca e fichas */}
      <section
        id="tempos-calendario-anual"
        aria-labelledby="tempos-calendario-heading"
        className="scroll-mt-20 space-y-5"
      >
        <header className="rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
                Publicação IV · recurso de consulta
              </p>
              <h3
                id="tempos-calendario-heading"
                className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]"
              >
                Calendário anual e festas do Senhor
              </h3>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
                Os doze meses lunissolares, as estações e o ciclo agrícola da
                Terra de Israel, as festas de Levítico 23 e os ciclos
                sabáticos de Levítico 25 — distinguindo o texto bíblico, a
                sistematização rabínica e o calendário gregoriano.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {VISTAS.map((vista) => (
                <button
                  key={vista.id}
                  type="button"
                  onClick={() => handleViewMode(vista.id)}
                  aria-pressed={viewMode === vista.id}
                  className={`min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    viewMode === vista.id
                      ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                      : 'border-[#C69B3A]/60 text-[#DFB85C] hover:bg-white/10'
                  }`}
                >
                  {vista.label}
                </button>
              ))}
            </div>
          </div>

          {/* Barra de pesquisa e filtros */}
          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <label htmlFor="calendar-search-input" className="sr-only">
                Pesquisar festas, meses, termos em hebraico ou culturas
                agrícolas
              </label>
              <input
                id="calendar-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar festa, mês (Abibe, Tisri), cevada, shofar, Lv 23..."
                className="min-h-[44px] w-full rounded-full border border-[#C69B3A]/50 bg-white/5 px-4 py-2 text-sm text-[#F5EBD0] placeholder:text-[#8A7A55] focus:border-[#DFB85C] focus:outline-none"
              />
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filtros por categoria de solenidade"
            >
              {CATEGORY_FILTERS.map((item) => {
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                        : 'border-white/20 text-[#C9B98F] hover:border-[#C69B3A]/60 hover:text-[#DFB85C]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Índice rápido das festas e ciclos */}
          {feasts.length > 0 && viewMode !== 'sistemas' && (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9B98F]">
                Fichas:
              </span>
              {feasts.map((feast) => {
                const active = fichaAberta && selectedFeast?.id === feast.id;
                return (
                  <button
                    key={`chip-${feast.id}`}
                    type="button"
                    onClick={() => handleOpenFeast(feast)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-full border px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                        : 'border-white/20 text-[#E8DFC8] hover:border-[#C69B3A]/60 hover:text-[#DFB85C]'
                    }`}
                  >
                    {feast.name}
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {loading && !dataset ? (
          <div className="rounded-2xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#A4ADA6]">
            Carregando calendário bíblico e fichas de solenidades...
          </div>
        ) : viewMode === 'sistemas' ? (
          <CalendarSystemComparisonView systems={systemComparisons} />
        ) : (
          <div className="min-w-0">
            {viewMode === 'calendario' ? (
              <CalendarVisualGrid
                months={months}
                allFeasts={feasts}
                selectedFeastId={selectedFeast?.id ?? ''}
                onSelectFeast={handleOpenFeast}
                hostBridge={hostBridge}
                focusedMonthOrder={focusedMonthOrder}
                onFocusMonth={setFocusedMonthOrder}
              />
            ) : (
              <CalendarAnnualTimeline
                months={months}
                allFeasts={feasts}
                selectedFeastId={selectedFeast?.id ?? ''}
                onSelectFeast={handleOpenFeast}
              />
            )}
          </div>
        )}

        {/* Ficha da festa na própria página, sem gaveta */}
        {fichaAberta && selectedFeast ? (
          <div id="tempos-ficha-festa" className="scroll-mt-20">
            <FeastDossierPanel feast={selectedFeast} hostBridge={hostBridge} />
          </div>
        ) : null}
      </section>
    </div>
  );
}
