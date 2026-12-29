import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import {
  consumirRetornoRevista,
  guardarEstadoRevista,
  lerEstadoRevista,
  rolarParaAncoraRevista,
  rolarParaPontoExatoRevista,
} from '../components/retornoRevista';
import { AlertCircle, GitFork, Search, ShieldCheck, X } from 'lucide-react';
import {
  GenealogiasRevista,
  type CapituloGenealogias,
} from './GenealogiasRevista';
// Corte de peso lote 2: sumário e a publicação visível carregam
// primeiro; cada publicação, a árvore, a ficha e o fechamento são
// pedaços preguiçosos próprios, baixados só quando aparecem na
// página. Nomes, visual, estado guardado e retorno exato intactos.
const AdaoNoe = lazy(() =>
  import('./AdaoNoe').then((m) => ({ default: m.AdaoNoe })),
);
const NoeAbraao = lazy(() =>
  import('./NoeAbraao').then((m) => ({ default: m.NoeAbraao })),
);
const AbraaoPatriarcas = lazy(() =>
  import('./AbraaoPatriarcas').then((m) => ({
    default: m.AbraaoPatriarcas,
  })),
);
const ReisIsraelJuda = lazy(() =>
  import('./ReisIsraelJuda').then((m) => ({ default: m.ReisIsraelJuda })),
);
const PosExilico = lazy(() =>
  import('./PosExilico').then((m) => ({ default: m.PosExilico })),
);
const GenealogiaJesus = lazy(() =>
  import('./GenealogiaJesus').then((m) => ({ default: m.GenealogiaJesus })),
);
const ProfeciasMessianicas = lazy(() =>
  import('./ProfeciasMessianicas').then((m) => ({
    default: m.ProfeciasMessianicas,
  })),
);
const CuriosidadesGenealogicas = lazy(() =>
  import('./CuriosidadesGenealogicas').then((m) => ({
    default: m.CuriosidadesGenealogicas,
  })),
);
const GenealogyTreeCanvas = lazy(() =>
  import('./GenealogyTreeCanvas').then((m) => ({
    default: m.GenealogyTreeCanvas,
  })),
);
const GenealogyPersonInspector = lazy(() =>
  import('./GenealogyPersonInspector').then((m) => ({
    default: m.GenealogyPersonInspector,
  })),
);
const FechamentoGenealogias = lazy(() =>
  import('./FechamentoGenealogias').then((m) => ({
    default: m.FechamentoGenealogias,
  })),
);

function CarregandoSecao() {
  return (
    <p className="py-10 text-center text-sm text-[#5C6458] dark:text-[#B5BDB6]">
      Carregando…
    </p>
  );
}
import { GRUPOS_GENEALOGIAS, PERIODOS_GENEALOGIAS } from './fichasData';
import { getPersonById } from './genealogyProvider';
import type {
  GenealogyDataProvider,
  GenealogyHostBridge,
  GenealogyLineageSection,
  GenealogyPersonNode,
} from './contracts';

interface GenealogyWorkspaceViewProps {
  provider: GenealogyDataProvider;
  hostBridge: GenealogyHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

const CHAVE_ESTADO = 'dalet-genealogias-estado-v1';

const LINEAGE_SECTION_OPTIONS: Array<{
  id: GenealogyLineageSection;
  label: string;
}> = [
  { id: 'todas', label: 'Todas as linhagens' },
  { id: 'adao_sete', label: 'Adão e Sete' },
  { id: 'caim', label: 'Descendência de Caim' },
  { id: 'noe_sem', label: 'Noé e Sem' },
  { id: 'abraao_isaque_jaco', label: 'Abraão, Isaque e Jacó' },
  { id: 'doze_tribos', label: 'Doze Tribos de Israel' },
  { id: 'casa_davi', label: 'Casa de Davi' },
  { id: 'mateus_jesus', label: 'Jesus em Mateus 1' },
  { id: 'lucas_jesus', label: 'Jesus em Lucas 3' },
];

const PUBLICACAO_DA_LINHAGEM: Partial<
  Record<GenealogyLineageSection, string>
> = {
  adao_sete: 'adao-noe',
  caim: 'adao-noe',
  noe_sem: 'noe-abraao',
  abraao_isaque_jaco: 'abraao-patriarcas',
  doze_tribos: 'abraao-patriarcas',
  casa_davi: 'reis-israel-juda',
  mateus_jesus: 'genealogia-jesus',
  lucas_jesus: 'genealogia-jesus',
};

/**
 * Destinos antigos de comparação (busca universal) caem nas
 * seções novas da revista que tratam do mesmo assunto — o
 * bloco antigo de comparações escritas saiu por duplicar as
 * publicações, sem perder o caminho de quem chega pela busca.
 */
const DESTINO_DA_COMPARACAO: Record<
  string,
  { publicacaoId: string; ancora: string }
> = {
  'cmp-sete-caim': {
    publicacaoId: 'adao-noe',
    ancora: 'genealogias-adao-noe-nomes',
  },
  'cmp-gn11-tm-lxx': {
    publicacaoId: 'noe-abraao',
    ancora: 'genealogias-laboratorio-tradicoes',
  },
  'cmp-doze-tribos': {
    publicacaoId: 'abraao-patriarcas',
    ancora: 'genealogias-abraao-patriarcas-curiosidades',
  },
  'cmp-mateus-lucas': {
    publicacaoId: 'genealogia-jesus',
    ancora: 'genealogias-jesus-comparador',
  },
};

function textoSalvo(
  estado: Record<string, unknown> | undefined,
  chave: string,
): string | undefined {
  const valor = estado?.[chave];
  return typeof valor === 'string' ? valor : undefined;
}

function irParaAncora(id: string) {
  // A publicação de destino pode ainda estar carregando sob
  // demanda: espera a âncora existir (até ~3 s) antes de rolar,
  // em vez de desistir na primeira tentativa.
  let tentativas = 0;
  const tentar = () => {
    const alvo = document.getElementById(id);
    if (alvo) {
      alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    tentativas += 1;
    if (tentativas < 33) window.setTimeout(tentar, 90);
  };
  window.setTimeout(tentar, 90);
}

/**
 * DALET | GENEALOGIAS (lote 1, 19 dez 2026): a revista substitui
 * a página antiga, sem nada antigo por baixo e com uma linguagem
 * de rolagem só — quem rola é a área central do aplicativo; a
 * janela fica travada enquanto a revista está aberta e volta ao
 * estado anterior ao sair. Árvore, pesquisa acadêmica, índice
 * e fichas das 85 pessoas são recursos dentro da revista; a ficha é
 * seção da própria página, sem gaveta nem rolagem interna.
 */
export function GenealogyWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: GenealogyWorkspaceViewProps) {
  const estadoInicialRef = useRef(lerEstadoRevista(CHAVE_ESTADO));
  const estadoInicial = estadoInicialRef.current;
  const [publicacaoId, setPublicacaoId] = usePersistedState<string>(
    'dalet-genealogias-publicacao-v1',
    'adao-noe',
    (valor) => (typeof valor === 'string' && valor ? valor : 'adao-noe'),
  );
  const [searchQuery, setSearchQuery] = useState(
    () => textoSalvo(estadoInicial, 'searchQuery') ?? '',
  );
  const [section, setSection] = useState<GenealogyLineageSection>(() => {
    const salva = textoSalvo(estadoInicial, 'section');
    return LINEAGE_SECTION_OPTIONS.some((opcao) => opcao.id === salva)
      ? (salva as GenealogyLineageSection)
      : 'todas';
  });
  const [orientation, setOrientation] = usePersistedState<
    'vertical' | 'horizontal'
  >(
    'dalet-genealogias-orientacao-v1',
    'vertical',
    oneOf(['vertical', 'horizontal']),
  );

  const [people, setPeople] = useState<GenealogyPersonNode[]>([]);
  const [selectedPerson, setSelectedPerson] =
    useState<GenealogyPersonNode | null>(() => {
      const id = textoSalvo(estadoInicial, 'selectedPersonId');
      return id ? (getPersonById(id) ?? null) : null;
    });
  const [periodo, setPeriodo] = useState('');
  const [grupo, setGrupo] = useState('');
  const [inspectorOpen, setInspectorOpen] = useState(
    () => estadoInicial?.inspectorOpen === true,
  );
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const buscaAlvoRef = useRef<string | null>(selectedPerson?.id ?? null);
  const retornoTratadoRef = useRef(false);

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
  // publicação, capítulo/seção, busca, árvore e personagem.
  useEffect(() => {
    guardarEstadoRevista(CHAVE_ESTADO, {
      publicacaoId,
      searchQuery,
      section,
      orientation,
      selectedPersonId: selectedPerson?.id ?? null,
      inspectorOpen,
    });
  }, [
    publicacaoId,
    searchQuery,
    section,
    orientation,
    selectedPerson,
    inspectorOpen,
  ]);

  // Retorno do Leitor: restaura o ponto exato e limpa a marca.
  useEffect(() => {
    if (retornoTratadoRef.current) return;
    retornoTratadoRef.current = true;
    const retorno = consumirRetornoRevista('genealogias-biblicas');
    if (!retorno) return;
    const estado = retorno.estado;
    const publicacao = textoSalvo(estado, 'publicacaoId');
    if (publicacao) setPublicacaoId(publicacao);
    setSearchQuery(textoSalvo(estado, 'searchQuery') ?? '');
    const secao = textoSalvo(estado, 'section');
    if (LINEAGE_SECTION_OPTIONS.some((opcao) => opcao.id === secao)) {
      setSection(secao as GenealogyLineageSection);
    }
    const pessoaId = textoSalvo(estado, 'selectedPersonId');
    if (pessoaId) {
      const pessoa = getPersonById(pessoaId);
      if (pessoa) {
        buscaAlvoRef.current = pessoa.id;
        setSelectedPerson(pessoa);
      }
    }
    setInspectorOpen(estado?.inspectorOpen === true);
    rolarParaPontoExatoRevista(retorno.scrollTop);
    // Só na abertura da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadGenealogySlice({ searchQuery, section, periodo, grupo })
      .then((slice) => {
        if (!active) return;
        setPeople(slice.people);
        setNotice(slice.notice);

        setSelectedPerson((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (prev && slice.people.some((item) => item.id === prev.id)) {
            return prev;
          }
          return (
            slice.people.find((item) => item.id === 'davi') ??
            slice.people[0] ??
            null
          );
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, section, periodo, grupo]);

  const handleSelectPerson = (person: GenealogyPersonNode) => {
    buscaAlvoRef.current = person.id;
    setSelectedPerson(person);
    setInspectorOpen(true);
    irParaAncora('genealogias-ficha');
  };

  const irParaSecaoFechamento = (secao: {
    ancora: string;
    publicacaoId: string;
  }) => {
    if (secao.publicacaoId && secao.publicacaoId !== publicacaoId) {
      setPublicacaoId(secao.publicacaoId);
    }
    irParaAncora(secao.ancora);
  };

  // Escolha explícita no card: abre a publicação e rola até o
  // início dela (o sumário), em vez de ficar nos cards.
  // Restaurar estado guardado usa setPublicacaoId direto e
  // não rola.
  const escolherPublicacao = (id: string) => {
    setPublicacaoId(id);
    rolarParaAncoraRevista('genealogias-sumario');
  };

  const abrirCapitulo = (capitulo: CapituloGenealogias) => {
    if (capitulo.secao) {
      setSearchQuery('');
      setSection(capitulo.secao);
    }
    if (capitulo.ancora) irParaAncora(capitulo.ancora);
  };

  // Busca universal: `comparacao:<id>` abre a publicação e a
  // seção nova da revista que trata do mesmo assunto.
  useEffect(() => {
    if (initialDestino?.tipo !== 'comparacao') return;
    const destino = DESTINO_DA_COMPARACAO[initialDestino.id];
    if (!destino) return;
    setSearchQuery('');
    setSection('todas');
    setPublicacaoId(destino.publicacaoId);
    irParaAncora(destino.ancora);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce]);

  // Busca universal: `pessoa:<id>` seleciona a pessoa e abre a ficha.
  useEffect(() => {
    if (initialDestino?.tipo !== 'pessoa') return;
    const alvo = getPersonById(initialDestino.id);
    if (!alvo) return;
    setSearchQuery('');
    setSection('todas');
    const publicacao = PUBLICACAO_DA_LINHAGEM[alvo.lineageSections[0]];
    if (publicacao) setPublicacaoId(publicacao);
    handleSelectPerson(alvo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce]);

  const secoesNavegacao = useMemo(
    () => [
      { id: 'genealogias-sumario', titulo: 'Sumário' },
      ...(publicacaoId === 'adao-noe'
        ? [
            { id: 'genealogias-adao-noe-artigo', titulo: 'Adão até Noé: artigo' },
            { id: 'genealogias-adao-noe-nomes', titulo: 'Nomes de Caim e de Sete no hebraico' },
            { id: 'genealogias-adao-noe-tabela', titulo: 'Tabela de Gênesis 5' },
            { id: 'genealogias-adao-noe-calculadora', titulo: 'Calculadora de gerações' },
            { id: 'genealogias-adao-noe-sobreposicao', titulo: 'Sobreposição de gerações' },
            { id: 'genealogias-adao-noe-curiosidades', titulo: 'Curiosidades de Adão a Noé' },
          ]
        : []),
      ...(publicacaoId === 'noe-abraao'
        ? [
            { id: 'genealogias-noe-abraao-artigo', titulo: 'Noé até Abraão: artigo' },
            { id: 'genealogias-noe-abraao-tabela', titulo: 'Tabela de Gênesis 11' },
            { id: 'genealogias-noe-abraao-lacunas', titulo: 'O que a genealogia não conta' },
            { id: 'genealogias-laboratorio-tradicoes', titulo: 'Laboratório das tradições' },
          ]
        : []),
      ...(publicacaoId === 'abraao-patriarcas'
        ? [
            { id: 'genealogias-abraao-patriarcas-artigo', titulo: 'Abraão e patriarcas: artigo' },
            { id: 'genealogias-abraao-patriarcas-tribos', titulo: 'Árvore das doze tribos' },
            { id: 'genealogias-abraao-patriarcas-curiosidades', titulo: 'Primogenitura e direito familiar' },
          ]
        : []),
      ...(publicacaoId === 'reis-israel-juda'
        ? [
            { id: 'genealogias-reis-artigo', titulo: 'Reis de Israel e de Judá: artigo' },
            { id: 'genealogias-reis-arvores', titulo: 'Árvores dos dois reinos' },
            { id: 'genealogias-reis-tabelas', titulo: 'Tabelas de reinado' },
            { id: 'genealogias-reis-sucessao', titulo: 'Descendência × sucessão' },
          ]
        : []),
      ...(publicacaoId === 'pos-exilico'
        ? [
            { id: 'genealogias-pos-exilico-artigo', titulo: 'Genealogias pós-exílicas: artigo' },
            { id: 'genealogias-pos-exilico-grupos', titulo: 'Os grupos do retorno' },
            { id: 'genealogias-pos-exilico-listas', titulo: 'Esdras 2 × Neemias 7' },
            { id: 'genealogias-pos-exilico-identidade', titulo: 'Identidade depois do exílio' },
          ]
        : []),
      ...(publicacaoId === 'genealogia-jesus'
        ? [
            { id: 'genealogias-jesus-mateus', titulo: 'Mateus: filho de Davi e de Abraão' },
            { id: 'genealogias-jesus-mulheres', titulo: 'As mulheres da genealogia' },
            { id: 'genealogias-jesus-lucas', titulo: 'Lucas: de Jesus a Adão' },
            { id: 'genealogias-jesus-comparador', titulo: 'Comparador Mateus × Lucas' },
          ]
        : []),
      ...(publicacaoId === 'profecias-messianicas'
        ? [
            { id: 'genealogias-profecias-mulher-abraao', titulo: 'Descendência da mulher e de Abraão' },
            { id: 'genealogias-profecias-juda-davi', titulo: 'Judá, Davi e o rebento de Jessé' },
            { id: 'genealogias-profecias-belem', titulo: 'Belém e o Filho de Davi' },
            { id: 'genealogias-profecias-ultimo-adao', titulo: 'Último Adão' },
          ]
        : []),
      ...(publicacaoId === 'curiosidades'
        ? [
            { id: 'genealogias-curiosidades-geracoes-tempo', titulo: 'Quantas gerações, quanto tempo?' },
            { id: 'genealogias-curiosidades-contemporaneos-mulheres', titulo: 'Quem viveu junto — e as mulheres' },
            { id: 'genealogias-curiosidades-listas', titulo: 'Listas extensas e interrompidas' },
            { id: 'genealogias-curiosidades-identidade', titulo: 'Primogênitos, herança e identidade' },
          ]
        : []),
      { id: 'genealogias-busca', titulo: 'Pesquisa acadêmica e linhagens' },
      { id: 'genealogias-arvore', titulo: 'Árvore genealógica' },
      ...(inspectorOpen && selectedPerson
        ? [{ id: 'genealogias-ficha', titulo: `Ficha de ${selectedPerson.name}` }]
        : []),
      { id: 'genealogias-indice', titulo: 'Índice de personagens' },
      { id: 'genealogias-marcadores', titulo: 'Marcadores de leitura' },
      { id: 'genealogias-glossario', titulo: 'Glossário hebraico e grego' },
      { id: 'genealogias-bibliografia', titulo: 'Bibliografia' },
      { id: 'genealogias-notas', titulo: 'Notas de pesquisa' },
    ],
    [publicacaoId, inspectorOpen, selectedPerson],
  );

  return (
    <div id="genealogias-pagina" className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <NavegacaoEditorialRevista
        rotulo="DALET | GENEALOGIAS"
        sumarioId="genealogias-sumario"
        secoes={secoesNavegacao}
        moduleId="genealogias-biblicas"
        capturarEstado={() => ({
          publicacaoId,
          searchQuery,
          section,
          selectedPersonId: selectedPerson?.id ?? null,
          inspectorOpen,
        })}
        restaurarEstado={(estado) => {
          const publicacao = textoSalvo(estado, 'publicacaoId');
          if (publicacao) setPublicacaoId(publicacao);
          setSearchQuery(textoSalvo(estado, 'searchQuery') ?? '');
          const secao = textoSalvo(estado, 'section');
          if (LINEAGE_SECTION_OPTIONS.some((opcao) => opcao.id === secao)) {
            setSection(secao as GenealogyLineageSection);
          }
          const pessoaId = textoSalvo(estado, 'selectedPersonId');
          if (pessoaId) {
            const pessoa = getPersonById(pessoaId);
            if (pessoa) {
              buscaAlvoRef.current = pessoa.id;
              setSelectedPerson(pessoa);
            }
          }
          setInspectorOpen(estado?.inspectorOpen === true);
        }}
      />

      <GenealogiasRevista
        publicacaoId={publicacaoId}
        onEscolherPublicacao={escolherPublicacao}
        onAbrirCapitulo={abrirCapitulo}
      />

      {publicacaoId === 'adao-noe' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <AdaoNoe hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'noe-abraao' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <NoeAbraao hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'abraao-patriarcas' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <AbraaoPatriarcas hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'reis-israel-juda' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <ReisIsraelJuda hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'pos-exilico' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <PosExilico hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'genealogia-jesus' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <GenealogiaJesus hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'profecias-messianicas' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <ProfeciasMessianicas hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      {publicacaoId === 'curiosidades' ? (
        <Suspense fallback={<CarregandoSecao />}>
          <CuriosidadesGenealogicas hostBridge={hostBridge} />
        </Suspense>
      ) : null}

      <section
        id="genealogias-busca"
        className="scroll-mt-20 space-y-4 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            <GitFork className="h-3.5 w-3.5" />
            <span>Pesquisa acadêmica e árvore genealógica</span>
          </div>
          <h3 className="font-serif text-[26px] leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
            Investigação genealógica
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6458] dark:text-[#B5BDB6]">
            Pesquise por nome, família, tribo, linhagem, período, personagem,
            referência bíblica, palavra hebraica ou grega e número Strong quando
            registrado na ficha. Toque numa referência bíblica para ler o
            versículo 
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7267] dark:text-[#9AA39C]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar nome, família, referência (ex: Gênesis 5:3), hebraico, grego ou Strong (ex: H1732)..."
              className="w-full rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] py-2.5 pl-10 pr-9 text-sm text-[#1D2618] placeholder:text-[#7E857A] transition-colors focus:border-[#2C3B24] focus:bg-white focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar pesquisa"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#6B7267] hover:text-[#1D2618] dark:text-[#9AA39C] dark:hover:text-[#F0EDE4]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#E6E4DC] bg-[#FAFAF7] px-3.5 py-2 text-xs text-[#5C6458] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#B5BDB6]">
            <span className="font-mono font-semibold tabular-nums text-[#1D2618] dark:text-[#F0EDE4]">
              {people.length}
            </span>
            <span>personagens nesta seleção</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {LINEAGE_SECTION_OPTIONS.map((opt) => {
            const active = section === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSection(opt.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#2C3B24] bg-[#2C3B24] text-[#F5F5F0] dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                    : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#495244] hover:border-[#A6843E] dark:border-[#3B453F] dark:bg-[#242B27] dark:text-[#B5BDB6] dark:hover:border-[#DFB85C]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-[#5C6458] dark:text-[#B5BDB6]">
            Período
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#1D2618] focus:border-[#2C3B24] focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4]"
            >
              <option value="">Todos os períodos</option>
              {PERIODOS_GENEALOGIAS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-[#5C6458] dark:text-[#B5BDB6]">
            Tribo ou família
            <select
              value={grupo}
              onChange={(e) => setGrupo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#D8D4C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#1D2618] focus:border-[#2C3B24] focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4]"
            >
              <option value="">Todas as tribos e famílias</option>
              {GRUPOS_GENEALOGIAS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-[#D8E0D2] bg-[#F4F6F2] p-3 text-xs text-[#2A3324] dark:border-[#314A43] dark:bg-[#192824] dark:text-[#D5DAD2]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2C3B24] dark:text-[#6BC2B2]" />
          <p className="leading-relaxed">
            {notice ||
              'Parentescos, idades e lacunas seguem o registro bíblico no Texto Massorético, na Septuaginta e no Novo Testamento, sem preencher elos omitidos.'}
          </p>
        </div>
      </section>

      <section id="genealogias-arvore" className="scroll-mt-20">
        {loading ? (
          <div className="rounded-2xl border border-[#E6E4DC] bg-white p-8 text-center text-sm text-[#5C6458] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#B5BDB6]">
            Carregando genealogias…
          </div>
        ) : selectedPerson ? (
          <Suspense fallback={<CarregandoSecao />}>
            <GenealogyTreeCanvas
              focalPerson={selectedPerson}
              orientation={orientation}
              onChangeOrientation={setOrientation}
              onSelectPerson={handleSelectPerson}
            />
          </Suspense>
        ) : (
          <div className="space-y-2 rounded-2xl border border-[#E6E4DC] bg-white p-8 text-center dark:border-[#323B36] dark:bg-[#1D2320]">
            <p className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">
              Nenhum personagem encontrado para esta busca
            </p>
            <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6]">
              Ajuste o termo pesquisado ou selecione outra linhagem bíblica
              acima.
            </p>
          </div>
        )}
      </section>

      {inspectorOpen && selectedPerson ? (
        <section
          id="genealogias-ficha"
          className="scroll-mt-20 rounded-2xl border border-[#E6E4DC] bg-white p-4 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-5"
        >
          <div className="mb-3 flex items-start justify-between gap-3 border-b border-[#E6E4DC] pb-3 dark:border-[#323B36]">
            <div className="min-w-0">
              <p className="text-xs text-[#6B7267] dark:text-[#A4ADA6]">
                {selectedPerson.generationLabel}
              </p>
              <h3 className="font-serif text-[24px] font-semibold leading-tight text-[#1D2618] dark:text-[#F0EDE4]">
                {selectedPerson.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setInspectorOpen(false)}
              aria-label="Fechar ficha do personagem"
              className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5C6458] hover:bg-[#FAFAF7] dark:text-[#B5BDB6] dark:hover:bg-[#242B27]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <Suspense fallback={<CarregandoSecao />}>
            <GenealogyPersonInspector
              person={selectedPerson}
              onSelectPerson={handleSelectPerson}
              hostBridge={hostBridge}
            />
          </Suspense>
        </section>
      ) : null}

      {people.length > 0 && (
        <section
          id="genealogias-indice"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320]"
        >
          <div className="border-b border-[#E6E4DC] pb-3 dark:border-[#323B36]">
            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#A4ADA6]">
              Índice de Personagens ({people.length})
            </h3>
            <p className="mt-0.5 text-xs text-[#6B7267] dark:text-[#A4ADA6]">
              Selecione um personagem para centralizar sua árvore e abrir sua
              ficha genealógica.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => {
              const isSelected = selectedPerson?.id === person.id;
              return (
                <button
                  key={`idx-${person.id}`}
                  type="button"
                  onClick={() => handleSelectPerson(person)}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#2C3B24] bg-[#2C3B24] text-[#F5F5F0] dark:border-[#6BC2B2] dark:bg-[#24322D] dark:text-[#F0EDE4]'
                      : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#1D2618] hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#F0EDE4] dark:hover:border-[#DFB85C]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-lg font-semibold leading-snug">
                      {person.name}
                    </span>
                    {person.textualOmissionsOrDivergences && (
                      <AlertCircle
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected
                            ? 'text-[#E3C988] dark:text-[#DFB85C]'
                            : 'text-[#A6843E] dark:text-[#DFB85C]'
                        }`}
                        aria-label="Possui observação textual"
                      />
                    )}
                  </div>
                  <p
                    className={`mt-0.5 line-clamp-1 text-[11px] ${
                      isSelected
                        ? 'text-[#D6DBCF] dark:text-[#B5C9C2]'
                        : 'text-[#5C6458] dark:text-[#A4ADA6]'
                    }`}
                  >
                    {person.generationLabel}
                  </p>
                  {person.ages?.totalLifespan && (
                    <p
                      className={`mt-1 font-mono text-[11px] tabular-nums ${
                        isSelected
                          ? 'text-[#E3C988] dark:text-[#DFB85C]'
                          : 'text-[#2C3B24] dark:text-[#82D0C2]'
                      }`}
                    >
                      Vida: {person.ages.totalLifespan}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}


      <Suspense fallback={<CarregandoSecao />}>
        <FechamentoGenealogias
          hostBridge={hostBridge}
          publicacaoId={publicacaoId}
          onIrParaSecao={irParaSecaoFechamento}
        />
      </Suspense>
    </div>
  );
}
