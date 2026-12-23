import { useCallback, useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { BannerRevista } from '../ui/CabecalhoRevista';
import { SumarioRevista } from '../ui/SumarioRevista';
import IMG_JOSIAS from '../../assets/images/genealogias/josias-livro-da-lei.webp';
import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import { ArchaeologyDossierPanel } from './ArchaeologyDossierPanel';
import { ArchaeologyTimelineBar } from './ArchaeologyTimelineBar';
import { LazyArtifactImage } from './LazyArtifactImage';
import { GeographySection } from './GeographySection';
import { MaterialSection } from './MaterialSection';
import { ContextSection } from './ContextSection';
import { ARCHAEOLOGY_MATERIAL } from './materialData';
import { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
import { ARCHAEOLOGY_CONTEXT } from './contextData';
import type {
  ArchaeologyArtifactCategory,
  ArchaeologyArtifactRecord,
  ArchaeologyDataProvider,
  ArchaeologyHostBridge,
  ArchaeologyPagedResult,
  ArchaeologyRegionFilter,
  ArchaeologyRelationFilter,
  ArchaeologySortOrder,
  ArchaeologyTestamentScope,
} from './contracts';

interface ArchaeologyWorkspaceViewProps {
  provider: ArchaeologyDataProvider;
  hostBridge: ArchaeologyHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
  /** Painel estreito do Workspace: variante enxuta, sem manchete/banner/sumário. */
  compact?: boolean;
}

const TESTAMENT_OPTIONS: Array<{ id: ArchaeologyTestamentScope; label: string }> = [
  { id: 'todos', label: 'Todos os Testamentos' },
  { id: 'AT', label: 'Antigo Testamento' },
  { id: 'NT', label: 'Novo Testamento' },
];

const REGION_OPTIONS: Array<{ id: ArchaeologyRegionFilter; label: string }> = [
  { id: 'todas', label: 'Todas as regiões' },
  { id: 'Egito', label: 'Egito' },
  { id: 'Israel', label: 'Israel' },
  { id: 'Judá', label: 'Judá' },
  { id: 'Babilônia', label: 'Babilônia' },
  { id: 'Assíria', label: 'Assíria' },
  { id: 'Pérsia', label: 'Pérsia' },
  { id: 'Grécia', label: 'Grécia' },
  { id: 'Roma', label: 'Roma' },
];

const CATEGORY_OPTIONS: Array<{ id: ArchaeologyArtifactCategory; label: string }> = [
  { id: 'todos', label: 'Todas as categorias' },
  { id: 'inscricao', label: 'Inscrições' },
  { id: 'manuscrito', label: 'Manuscritos' },
  { id: 'ceramica', label: 'Cerâmicas' },
  { id: 'moeda', label: 'Moedas' },
  { id: 'monumento', label: 'Monumentos' },
  { id: 'ruina', label: 'Ruínas' },
  { id: 'objeto', label: 'Objetos' },
];

const PAGE_SIZE = 6;

const RELATION_OPTIONS: Array<{ id: ArchaeologyRelationFilter; label: string }> = [
  { id: 'todas', label: 'Toda relação bíblica' },
  { id: 'direto', label: 'Relação direta' },
  { id: 'convergente', label: 'Convergente' },
  { id: 'contextual', label: 'Contextual' },
];

/** Indicadores calculados do acervo real — nenhum número fictício. */
function indicadoresDoAcervo() {
  const catalogo = ARCHAEOLOGY_CATALOG;
  const contar = (fn: (item: (typeof catalogo)[number]) => boolean) =>
    catalogo.filter(fn).length;
  return [
    { rotulo: 'Registros documentados', valor: catalogo.length },
    { rotulo: 'Inscrições', valor: contar((i) => i.category === 'inscricao') },
    { rotulo: 'Manuscritos', valor: contar((i) => i.category === 'manuscrito') },
    { rotulo: 'Monumentos e ruínas', valor: contar((i) => i.category === 'monumento' || i.category === 'ruina') },
    { rotulo: 'Cerâmica, moeda e objetos', valor: contar((i) => ['ceramica', 'moeda', 'objeto'].includes(i.category)) },
    { rotulo: 'Antigo Testamento', valor: contar((i) => i.testament === 'AT') },
    { rotulo: 'Novo Testamento', valor: contar((i) => i.testament === 'NT') },
    { rotulo: 'Com fotografia licenciada', valor: contar((i) => i.imageCredit.status === 'licenciada') },
    { rotulo: 'Regiões', valor: ARCHAEOLOGY_GEOGRAPHY.filter((e) => e.kind === 'regiao').length },
    { rotulo: 'Cidades', valor: ARCHAEOLOGY_GEOGRAPHY.filter((e) => e.kind === 'cidade').length },
    { rotulo: 'Sítios arqueológicos', valor: ARCHAEOLOGY_GEOGRAPHY.filter((e) => e.kind === 'sitio').length },
    { rotulo: 'Cultura material', valor: ARCHAEOLOGY_MATERIAL.length },
    { rotulo: 'Contexto histórico', valor: ARCHAEOLOGY_CONTEXT.length },
  ];
}

export function ArchaeologyWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
  compact,
}: ArchaeologyWorkspaceViewProps) {
  // Opções como o usuário deixou, salvas no aparelho (Fase 2).
  const salvo = (() => {
    try { return JSON.parse(window.localStorage.getItem('dalet-arqueologia-filtros-v1') ?? '{}'); }
    catch { return {}; }
  })();
  const [searchQuery, setSearchQuery] = useState('');
  const [testament, setTestament] = useState<ArchaeologyTestamentScope>(salvo.testament ?? 'todos');
  const [region, setRegion] = useState<ArchaeologyRegionFilter>(salvo.region ?? 'todas');
  const [category, setCategory] = useState<ArchaeologyArtifactCategory>(salvo.category ?? 'todos');
  const [relation, setRelation] = useState<ArchaeologyRelationFilter>(salvo.relation ?? 'todas');
  const [sort, setSort] = useState<ArchaeologySortOrder>(salvo.sort ?? 'datacao');
  useEffect(() => {
    try {
      window.localStorage.setItem('dalet-arqueologia-filtros-v1',
        JSON.stringify({ testament, region, category, relation, sort }));
    } catch { /* sem armazenamento, filtros valem na sessão */ }
  }, [testament, region, category, relation, sort]);
  const [page, setPage] = useState(1);

  const [result, setResult] = useState<ArchaeologyPagedResult>({
    items: [],
    timelineItems: [],
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 1,
    fromCache: false,
    supabaseConnected: false,
    notice: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedArtifact, setSelectedArtifact] =
    useState<ArchaeologyArtifactRecord | null>(() => ARCHAEOLOGY_CATALOG[1] ?? ARCHAEOLOGY_CATALOG[0] ?? null);
  const [artifactSheetOpen, setArtifactSheetOpen] = useState(false);
  // Alvo da busca universal: a paginação não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    provider
      .queryArtifacts({
        searchQuery,
        testament,
        region,
        category,
        relation,
        sort,
        page,
        pageSize: PAGE_SIZE,
      })
      .then((res) => {
        if (cancelled) return;
        setResult(res);
        setIsLoading(false);
        if (
          res.items.length > 0 &&
          selectedArtifact?.id !== buscaAlvoRef.current &&
          (!selectedArtifact ||
            !res.timelineItems.some((item) => item.id === selectedArtifact.id))
        ) {
          setSelectedArtifact(res.items[0]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [category, page, provider, region, relation, searchQuery, selectedArtifact, sort, testament]);

  const handleSelectTestament = useCallback((value: ArchaeologyTestamentScope) => {
    setTestament(value);
    setPage(1);
  }, []);

  const handleSelectRegion = useCallback((value: ArchaeologyRegionFilter) => {
    setRegion(value);
    setPage(1);
  }, []);

  const handleSelectCategory = useCallback((value: ArchaeologyArtifactCategory) => {
    setCategory(value);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const handleSelectArtifact = useCallback((artifact: ArchaeologyArtifactRecord) => {
    setSelectedArtifact(artifact);
    setArtifactSheetOpen(true);
  }, []);

  // Busca universal: `artefato:<id>` abre a ficha exata do artefato.
  useEffect(() => {
    if (initialDestino?.tipo !== 'artefato') return;
    const id = initialDestino.id;
    const alvo = ARCHAEOLOGY_CATALOG.find((item) => item.id === id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSearchQuery('');
    setTestament('todos');
    setRegion('todas');
    setCategory('todos');
    setRelation('todas');
    setPage(1);
    handleSelectArtifact(alvo);
  }, [initialDestino, destinoRequestNonce, handleSelectArtifact]);

  const startIndex = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const endIndex = Math.min(result.total, result.page * result.pageSize);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {/* Padrão revista Genealogias (22 dez 2026): manchete,
          sumário único e banner; fotos do acervo mantidas como
          documento, com crédito na ficha. */}
      {!compact && (<>
      <SumarioRevista
        rotulo="DALET | ARQUEOLOGIA"
        titulo="DALET | ARQUEOLOGIA"
        chamada="Inscrições, manuscritos, cerâmicas, moedas, monumentos e ruínas do mundo bíblico — evidência material, hipótese acadêmica e interpretação religiosa, cada uma no seu lugar."
        itens={[
          { id: 'arqueologia-visao', rotulo: 'Visão geral' },
          { id: 'arqueologia-acervo', rotulo: 'Acervo e filtros' },
          { id: 'arqueologia-linha', rotulo: 'Linha histórica' },
          { id: 'arqueologia-catalogo', rotulo: 'Catálogo' },
          { id: 'arqueologia-geografia', rotulo: 'Geografia e cidades' },
          { id: 'arqueologia-material', rotulo: 'Cultura material' },
          { id: 'arqueologia-contexto', rotulo: 'Contexto histórico' },
          { id: 'arqueologia-metodo', rotulo: 'Método e fontes' },
        ]}
      />
      <div className="border-t border-[var(--dalet-border)] pt-5">
        <BannerRevista
          imagem={IMG_JOSIAS}
          imagemAlt="Josias e o livro da Lei encontrado no templo"
          selo="Acervo arqueológico e epigráfico"
          titulo="O que a terra guardou do mundo da Bíblia"
        />
      </div>
      </>)}
      <section id="arqueologia-visao" className="scroll-mt-24 space-y-4">
        <div className="space-y-2">
          <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
            Visão geral
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C6458] dark:text-[#C2C7C0]">
            A arqueologia bíblica estuda a cultura material do mundo das Escrituras —
            inscrições, manuscritos, cerâmica, moedas, monumentos e cidades escavadas.
            Cada ficha separa evidência material, informação histórica, relação bíblica,
            interpretação acadêmica, hipótese e limites do que se pode afirmar.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#E6E4DC] bg-[#E6E4DC] dark:border-[#323B36] dark:bg-[#323B36] sm:grid-cols-4">
          {indicadoresDoAcervo().map((ind) => (
            <div key={ind.rotulo} className="bg-white px-4 py-3 dark:bg-[#1D2320]">
              <dd className="font-dalet-display text-2xl font-semibold tabular-nums text-[#2C3B24] dark:text-[#DFB85C]">
                {ind.valor}
              </dd>
              <dt className="text-[11px] uppercase tracking-[0.12em] text-[#5C6458] dark:text-[#9AA39C]">
                {ind.rotulo}
              </dt>
            </div>
          ))}
        </dl>
        <div className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#5C6458] dark:text-[#9AA39C]">
            Destaques do acervo
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {ARCHAEOLOGY_CATALOG.filter((i) => i.relationDegree === 'direto')
              .slice(0, 8)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectArtifact(item)}
                  className="rounded-md border border-[#E0DDD3] bg-white px-2.5 py-1 text-xs font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4] dark:hover:border-[#DFB85C]"
                >
                  {item.title}
                </button>
              ))}
          </div>
        </div>
      </section>
      <header
        id="arqueologia-acervo"
        className="scroll-mt-24 space-y-4 rounded-xl border border-[#E6E4DC] bg-white p-5 shadow-sm dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">Acervo e filtros</h2>
          <div className="w-full lg:w-80">
            <label htmlFor="archaeology-search" className="sr-only">
              Pesquisar descoberta, local, museu ou livro bíblico
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7267] absolute left-3 top-1/2 -translate-y-1/2 dark:text-[#9AA39C]" />
              <input
                id="archaeology-search"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Buscar artefato, museu, local ou livro..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFAF7] border border-[#D8D4C8] rounded-lg text-[#1D2618] placeholder:text-[#7B8276] focus:outline-none focus:border-[#2C3B24] focus:bg-white dark:bg-[#161B18] dark:border-[#424E47] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]"
              />
            </div>
          </div>
        </div>
        {/* Filtros: Testamentos + Regiões/Civilizações */}
        <div className="pt-3 border-t border-[#E6E4DC] space-y-3 dark:border-[#323B36]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {TESTAMENT_OPTIONS.map((opt) => {
                const active = testament === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectTestament(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                        : 'bg-[#FAFAF7] text-[#5C6458] border-[#E0DDD3] hover:border-[#2C3B24]/40 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#6BC2B2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_OPTIONS.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#A6843E]/15 text-[#2C3B24] border-[#A6843E] dark:bg-[#DFB85C]/20 dark:text-[#DFB85C] dark:border-[#DFB85C]'
                        : 'bg-white text-[#5C6458] border-[#E0DDD3] hover:border-[#A6843E]/60 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#DFB85C]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 civilizações e regiões históricas */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#F0EEE6] dark:border-[#323B36]">
            <span className="text-xs font-medium text-[#5C6458] mr-1 dark:text-[#9AA39C]">
              Regiões e civilizações:
            </span>
            {REGION_OPTIONS.map((reg) => {
              const active = region === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => handleSelectRegion(reg.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                      : 'bg-[#FAFAF7] text-[#5C6458] border-[#E0DDD3] hover:border-[#2C3B24]/40 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#6BC2B2]'
                  }`}
                >
                  {reg.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#F0EEE6] dark:border-[#323B36]">
            <span className="text-xs font-medium text-[#5C6458] mr-1 dark:text-[#9AA39C]">
              Relação bíblica:
            </span>
            {RELATION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => { setRelation(opt.id); setPage(1); }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  relation === opt.id
                    ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                    : 'bg-[#FAFAF7] text-[#5C6458] border-[#E0DDD3] hover:border-[#2C3B24]/40 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#6BC2B2]'
                }`}
              >
                {opt.label}
              </button>
            ))}
            <span className="text-xs font-medium text-[#5C6458] ml-3 mr-1 dark:text-[#9AA39C]">
              Ordenar:
            </span>
            {([
              { id: 'datacao', label: 'Datação' },
              { id: 'nome', label: 'Nome' },
            ] as Array<{ id: ArchaeologySortOrder; label: string }>).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => { setSort(opt.id); setPage(1); }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  sort === opt.id
                    ? 'bg-[#A6843E]/15 text-[#2C3B24] border-[#A6843E] dark:bg-[#DFB85C]/20 dark:text-[#DFB85C] dark:border-[#DFB85C]'
                    : 'bg-white text-[#5C6458] border-[#E0DDD3] hover:border-[#A6843E]/60 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#DFB85C]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Linha histórica cronológica dos achados */}
      <div id="arqueologia-linha" className="scroll-mt-24">
      <ArchaeologyTimelineBar
        items={result.timelineItems}
        selectedId={selectedArtifact?.id ?? null}
        onSelect={handleSelectArtifact}
      />
      </div>

      {/* Catálogo em largura ampla (ficha museológica abre em Bottom Sheet) */}
      <div id="arqueologia-catalogo" className="scroll-mt-24 space-y-5">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6458] dark:text-[#C2C7C0]">
            <p className="tabular-nums">
              {isLoading
                ? 'Carregando acervo arqueológico...'
                : `Exibindo ${startIndex}–${endIndex} de ${result.total} descobertas`}
            </p>
            <p className="text-[11px] text-[#6B7267] dark:text-[#9AA39C]">
              {result.fromCache ? 'Resultado salvo neste aparelho' : result.notice}
            </p>
          </div>

          {result.items.length === 0 ? (
            <div className="bg-white border border-[#E6E4DC] rounded-xl p-8 text-center space-y-2 dark:bg-[#1D2320] dark:border-[#323B36]">
              <p className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">
                Nenhuma descoberta encontrada para os filtros atuais
              </p>
              <p className="text-sm text-[#5C6458] dark:text-[#C2C7C0]">
                Ajuste a região, categoria ou termo de pesquisa para visualizar os achados.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTestament('todos');
                  setRegion('todas');
                  setCategory('todos');
                  setRelation('todas');
                  setPage(1);
                }}
                className="mt-2 px-4 py-2 text-xs font-medium rounded-md bg-[#2C3B24] text-[#F5F5F0] dark:bg-[#6BC2B2] dark:text-[#131715]"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.items.map((item) => {
                const isSelected = selectedArtifact?.id === item.id;
                return (
                  <article
                    key={item.id}
                    className={`group bg-white rounded-xl border overflow-hidden transition-colors cursor-pointer flex flex-col dark:bg-[#1D2320] ${
                      isSelected
                        ? 'border-[#2C3B24] ring-1 ring-[#2C3B24] dark:border-[#6BC2B2] dark:ring-[#6BC2B2]'
                        : 'border-[#E6E4DC] hover:border-[#A6843E] dark:border-[#323B36] dark:hover:border-[#DFB85C]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectArtifact(item)}
                      className="text-left flex-1 flex flex-col"
                    >
                      <LazyArtifactImage artifact={item} aspectClassName="aspect-[4/3]" />

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] text-[#5C6458] dark:text-[#9AA39C]">
                            <span className="font-mono text-[#A6843E] dark:text-[#DFB85C]">
                              {item.catalogCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{item.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.testament}</span>
                          </div>

                          <h3 className="font-serif text-xl text-[#1D2618] leading-snug dark:text-[#F0EDE4]">
                            {item.title}
                          </h3>

                          <p className="text-xs font-mono text-[#5C6458] tabular-nums dark:text-[#9AA39C]">
                            {item.datingLabel}
                          </p>

                          <p className="text-xs text-[#5C6458] line-clamp-3 leading-relaxed dark:text-[#C2C7C0]">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#F0EEE6] flex items-center justify-between gap-2 text-[11px] text-[#6B7267] dark:border-[#323B36] dark:text-[#9AA39C]">
                          <span className="truncate">{item.museumOrInstitution}</span>
                          <span className="shrink-0 font-medium text-[#2C3B24] dark:text-[#6BC2B2]">
                            Abrir ficha
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          {/* Paginação */}
          {result.totalPages > 1 && (
            <nav
              aria-label="Paginação do catálogo arqueológico"
              className="flex items-center justify-between bg-white border border-[#E6E4DC] rounded-xl px-4 py-3 dark:bg-[#1D2320] dark:border-[#323B36]"
            >
              <button
                type="button"
                disabled={result.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D8D4C8] text-[#2C3B24] disabled:opacity-40 hover:bg-[#FAFAF7] dark:border-[#3A453F] dark:text-[#82D0C2] dark:hover:bg-[#242B27]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Anterior
              </button>

              <div className="flex items-center gap-1 font-mono text-xs tabular-nums">
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={`pg-${pageNum}`}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-md transition-colors ${
                        pageNum === result.page
                          ? 'bg-[#2C3B24] text-[#F5F5F0] font-semibold dark:bg-[#6BC2B2] dark:text-[#131715]'
                          : 'text-[#5C6458] hover:bg-[#FAFAF7] dark:text-[#C2C7C0] dark:hover:bg-[#242B27]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                disabled={result.page >= result.totalPages}
                onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D8D4C8] text-[#2C3B24] disabled:opacity-40 hover:bg-[#FAFAF7] dark:border-[#3A453F] dark:text-[#82D0C2] dark:hover:bg-[#242B27]"
              >
                Próxima
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </nav>
          )}
        </div>

        <DaletBottomSheet
          isOpen={artifactSheetOpen && Boolean(selectedArtifact)}
          onClose={() => setArtifactSheetOpen(false)}
          size="xl"
          subtitle={
            selectedArtifact
              ? `${selectedArtifact.catalogCode} · ${selectedArtifact.categoryLabel}`
              : undefined
          }
          title={selectedArtifact?.title}
          ariaLabel="Ficha museológica e arqueológica"
          contentClassName="p-4 sm:p-5"
        >
          <ArchaeologyDossierPanel
            artifact={selectedArtifact}
            hostBridge={hostBridge}
          />
        </DaletBottomSheet>
      </div>

      <GeographySection
        searchQuery={searchQuery}
        testament={testament}
        region={region}
        hostBridge={hostBridge}
        onSelectArtifact={handleSelectArtifact}
        compact={compact}
        initialEntityId={initialDestino?.tipo === 'entidade-arqueologica' ? initialDestino.id : null}
        destinoRequestNonce={destinoRequestNonce}
      />

      <MaterialSection
        searchQuery={searchQuery}
        testament={testament}
        region={region}
        hostBridge={hostBridge}
        onSelectArtifact={handleSelectArtifact}
        compact={compact}
        initialEntityId={initialDestino?.tipo === 'entidade-arqueologica' ? initialDestino.id : null}
        destinoRequestNonce={destinoRequestNonce}
      />

      <ContextSection
        searchQuery={searchQuery}
        testament={testament}
        region={region}
        hostBridge={hostBridge}
        onSelectArtifact={handleSelectArtifact}
        compact={compact}
        initialEntityId={initialDestino?.tipo === 'entidade-arqueologica' ? initialDestino.id : null}
        destinoRequestNonce={destinoRequestNonce}
      />

      <section
        id="arqueologia-metodo"
        className="scroll-mt-24 space-y-3 border-t border-[var(--dalet-border)] pt-5"
      >
        <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Método e fontes
        </h2>
        <div className="grid gap-4 text-sm leading-relaxed text-[#5C6458] dark:text-[#C2C7C0] sm:grid-cols-3">
          <p>
            <strong className="text-[#2C3B24] dark:text-[#F0EDE4]">Evidência antes de conclusão.</strong>{' '}
            Cada registro distingue o objeto documentado, o que fontes antigas registram,
            a relação com o texto bíblico e o que segue hipótese ou debate.
          </p>
          <p>
            <strong className="text-[#2C3B24] dark:text-[#F0EDE4]">Imagem com procedência.</strong>{' '}
            Fotografia só entra com licença conferida e crédito na ficha. Sem licença
            segura, a placa editorial declara a ausência — ilustração gerada nunca é
            apresentada como foto do achado.
          </p>
          <p>
            <strong className="text-[#2C3B24] dark:text-[#F0EDE4]">Fontes verificáveis.</strong>{' '}
            As referências científicas de cada ficha são reais e conferíveis; datação
            aproximada aparece como faixa, e controvérsia relevante não é escondida.
          </p>
        </div>
      </section>
    </div>
  );
}
