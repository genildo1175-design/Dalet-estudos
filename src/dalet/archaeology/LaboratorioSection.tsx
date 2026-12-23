import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
import { ARCHAEOLOGY_MATERIAL } from './materialData';
import { ARCHAEOLOGY_CONTEXT } from './contextData';
import { CONTEXT_IMAGES } from './contextImages';
import { ArchaeologyDossierPanel } from './ArchaeologyDossierPanel';
import { GeographyDossierPanel } from './GeographyDossierPanel';
import { MaterialDossierPanel } from './MaterialDossierPanel';
import { ContextDossierPanel } from './ContextDossierPanel';
import {
  BIBLIOTECA_LABORATORIO,
  COLECOES_LABORATORIO,
  GALERIA_LABORATORIO,
  ITENS_LABORATORIO,
  buscarBibliotecaLaboratorio,
  buscarLaboratorio,
  compararLaboratorio,
  itemLaboratorioPorChave,
  itensLaboratorioDoCapitulo,
  type ColecaoArqueologia,
  type ImagemGaleria,
  type ItemLaboratorio,
} from './laboratorio';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyContextEntity,
  ArchaeologyGeographyEntity,
  ArchaeologyHostBridge,
  ArchaeologyMaterialEntity,
} from './contracts';

const STORAGE_KEY = 'dalet-arqueologia-laboratorio-v1';
const PADRAO_A = 'achados:tel-dan-stele';
const PADRAO_B = 'achados:mesha-stele';

type FiltroGaleria = 'todas' | 'fotografia' | 'ilustracao';

interface Props {
  hostBridge: ArchaeologyHostBridge;
  /** Na página, o achado abre na ficha do catálogo; no painel, abre aqui mesmo. */
  onSelectArtifact?: (artifact: ArchaeologyArtifactRecord) => void;
  /** Variante enxuta para painel estreito do Workspace, sem manchete. */
  compact?: boolean;
  /** Capítulo em leitura no Workspace, para ligar as fichas ao texto. */
  contextoCapitulo?: { bookId: string; chapter: number; label: string };
}

function salvo(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

const chipClass = (ativo: boolean) =>
  `shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
    ativo
      ? 'border-[#2C3B24] bg-[#2C3B24] text-[#F5F5F0] dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
      : 'border-[#E0DDD3] bg-[#FAFAF7] text-[#3E463B] hover:border-[#2C3B24]/40 dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
  }`;

const campoClass =
  'w-full min-w-0 rounded-lg border border-[#D8D4C8] bg-[#FAFAF7] px-3 py-2 text-sm text-[#1D2618] placeholder:text-[#7B8276] focus:border-[#2C3B24] focus:bg-white focus:outline-none dark:border-[#424E47] dark:bg-[#161B18] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]';

/**
 * Laboratório de pesquisa: busca nas quatro coleções, comparador,
 * galeria creditada e biblioteca das referências já registradas nas
 * fichas. Mesma seção na página e, enxuta, no painel do Workspace.
 */
export function LaboratorioSection({ hostBridge, onSelectArtifact, compact, contextoCapitulo }: Props) {
  const inicial = useMemo(salvo, []);
  const [termo, setTermo] = useState('');
  const [colecao, setColecao] = useState<ColecaoArqueologia | 'todas'>(() =>
    COLECOES_LABORATORIO.some((c) => c.id === inicial.colecao)
      ? (inicial.colecao as ColecaoArqueologia | 'todas')
      : 'todas',
  );
  const [visiveisBusca, setVisiveisBusca] = useState(8);
  const [chaveA, setChaveA] = useState(() =>
    itemLaboratorioPorChave(inicial.a ?? '') ? inicial.a : PADRAO_A,
  );
  const [chaveB, setChaveB] = useState(() =>
    itemLaboratorioPorChave(inicial.b ?? '') ? inicial.b : PADRAO_B,
  );
  const [filtroGaleria, setFiltroGaleria] = useState<FiltroGaleria>(() =>
    inicial.galeria === 'fotografia' || inicial.galeria === 'ilustracao'
      ? inicial.galeria
      : 'todas',
  );
  const [termoBiblioteca, setTermoBiblioteca] = useState('');
  const [visiveisBiblioteca, setVisiveisBiblioteca] = useState(20);

  const [artifact, setArtifact] = useState<ArchaeologyArtifactRecord | null>(null);
  const [place, setPlace] = useState<ArchaeologyGeographyEntity | null>(null);
  const [material, setMaterial] = useState<ArchaeologyMaterialEntity | null>(null);
  const [contexto, setContexto] = useState<ArchaeologyContextEntity | null>(null);
  const [imagemAberta, setImagemAberta] = useState<ImagemGaleria | null>(null);

  // Opções como a pessoa deixou, salvas no aparelho.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ a: chaveA, b: chaveB, colecao, galeria: filtroGaleria }),
      );
    } catch { /* sem armazenamento, vale na sessão */ }
  }, [chaveA, chaveB, colecao, filtroGaleria]);

  const abrirItem = (item: ItemLaboratorio) => {
    setImagemAberta(null);
    if (item.colecao === 'achados') {
      const alvo = ARCHAEOLOGY_CATALOG.find((a) => a.id === item.id);
      if (!alvo) return;
      if (onSelectArtifact) onSelectArtifact(alvo);
      else setArtifact(alvo);
    } else if (item.colecao === 'geografia') {
      setPlace(ARCHAEOLOGY_GEOGRAPHY.find((e) => e.id === item.id) ?? null);
    } else if (item.colecao === 'material') {
      setMaterial(ARCHAEOLOGY_MATERIAL.find((e) => e.id === item.id) ?? null);
    } else {
      setContexto(ARCHAEOLOGY_CONTEXT.find((e) => e.id === item.id) ?? null);
    }
  };

  const resultados = useMemo(() => buscarLaboratorio(termo, colecao), [termo, colecao]);
  const itemA = itemLaboratorioPorChave(chaveA) ?? ITENS_LABORATORIO[0];
  const itemB = itemLaboratorioPorChave(chaveB) ?? ITENS_LABORATORIO[1];
  const comparacao = useMemo(() => compararLaboratorio(itemA, itemB), [itemA, itemB]);
  const galeria = GALERIA_LABORATORIO.filter(
    (img) => filtroGaleria === 'todas' || img.tipo === filtroGaleria,
  );
  const biblioteca = useMemo(
    () => buscarBibliotecaLaboratorio(termoBiblioteca),
    [termoBiblioteca],
  );
  const doCapitulo = useMemo(
    () =>
      contextoCapitulo
        ? itensLaboratorioDoCapitulo(contextoCapitulo.bookId, contextoCapitulo.chapter)
        : [],
    [contextoCapitulo],
  );

  const seletorComparador = (
    rotulo: string,
    valor: string,
    aoMudar: (chave: string) => void,
  ) => (
    <label className="block min-w-0 space-y-1">
      <span className="text-xs font-medium text-[#3E463B] dark:text-[#9AA39C]">{rotulo}</span>
      <select
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className={campoClass}
      >
        {COLECOES_LABORATORIO.filter((c) => c.id !== 'todas').map((c) => (
          <optgroup key={c.id} label={c.label}>
            {ITENS_LABORATORIO.filter((i) => i.colecao === c.id).map((i) => (
              <option key={i.chave} value={i.chave}>
                {i.titulo}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );

  const passagens = (item: ItemLaboratorio) => (
    <span className="flex flex-wrap gap-1.5">
      {item.referenciasBiblicas.map((ref) => (
        <button
          key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}
          type="button"
          onClick={() =>
            hostBridge.openVerseInReader({
              bookId: ref.bookId,
              bookName: ref.bookName,
              chapter: ref.chapter,
              verse: ref.verse,
              artifactTitle: item.titulo,
            })
          }
          className="inline-flex items-center gap-1 rounded border border-[#D8D4C8] bg-white px-2 py-0.5 text-[11px] font-medium text-[#2C3B24] hover:border-[#2C3B24] dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2]"
        >
          <BookOpen className="h-3 w-3" />
          {ref.bookName} {ref.chapter}:{ref.verse}
        </button>
      ))}
    </span>
  );

  return (
    <section id="arqueologia-laboratorio" className="@container scroll-mt-24 min-w-0 space-y-6">
      <div className="space-y-2">
        <h2 className="font-dalet-display text-2xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Laboratório de pesquisa
        </h2>
        {!compact && (
          <p className="max-w-3xl text-[15px] leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
            Pesquise em todas as fichas, compare duas lado a lado, veja as imagens com
            crédito e consulte as referências citadas em cada ficha.
          </p>
        )}
      </div>

      {contextoCapitulo && (
        <div className="space-y-2 rounded-xl border border-[#E6E4DC] bg-white p-4 dark:border-[#323B36] dark:bg-[#1D2320]">
          <h3 className="font-dalet-display text-lg font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
            Ligado a {contextoCapitulo.label}
          </h3>
          {doCapitulo.length === 0 ? (
            <p className="text-sm text-[#3E463B] dark:text-[#C2C7C0]">
              Nenhuma ficha ligada a este capítulo. A busca abaixo cobre todas as fichas.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {doCapitulo.map((item) => (
                <button
                  key={item.chave}
                  type="button"
                  onClick={() => abrirItem(item)}
                  className="rounded-md border border-[#E0DDD3] bg-[#FAFAF7] px-2.5 py-1 text-xs font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4] dark:hover:border-[#DFB85C]"
                >
                  {item.titulo}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Busca dentro da Arqueologia, nas quatro coleções */}
      <div className="space-y-3">
        <h3 className="font-dalet-display text-xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Busca na Arqueologia
        </h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7267] dark:text-[#9AA39C]" />
          <label htmlFor="arqueologia-laboratorio-busca" className="sr-only">
            Buscar em achados, lugares, cultura material e contexto histórico
          </label>
          <input
            id="arqueologia-laboratorio-busca"
            type="search"
            value={termo}
            onChange={(e) => { setTermo(e.target.value); setVisiveisBusca(8); }}
            placeholder="Buscar nome, lugar, museu, passagem ou referência..."
            className={`${campoClass} pl-9`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Coleção da busca">
          {COLECOES_LABORATORIO.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setColecao(c.id); setVisiveisBusca(8); }}
              aria-pressed={colecao === c.id}
              className={chipClass(colecao === c.id)}
            >
              {c.label}
            </button>
          ))}
          <span className="text-xs tabular-nums text-[#3E463B] dark:text-[#9AA39C]">
            {resultados.length} {resultados.length === 1 ? 'ficha' : 'fichas'}
          </span>
        </div>
        {resultados.length === 0 ? (
          <p className="rounded-xl border border-[#E6E4DC] bg-white p-6 text-center text-sm text-[#3E463B] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#C2C7C0]">
            Nenhuma ficha para esta busca. Tente outro nome, lugar ou passagem.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @4xl:grid-cols-3">
              {resultados.slice(0, visiveisBusca).map((item) => (
                <article
                  key={item.chave}
                  className="flex min-w-0 flex-col rounded-xl border border-[#E6E4DC] bg-white p-4 transition-colors hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320] dark:hover:border-[#DFB85C]"
                >
                  <p className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7A5E22] dark:text-[#DFB85C]">
                    {item.colecaoLabel} · {item.tipoLabel}
                  </p>
                  <h4 className="mt-1 font-serif text-lg font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                    {item.titulo}
                  </h4>
                  <p className="text-xs font-mono font-medium tabular-nums text-[#3E463B] dark:text-[#9AA39C]">
                    {item.datacaoLabel}
                  </p>
                  <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
                    {item.resumo}
                  </p>
                  <button
                    type="button"
                    onClick={() => abrirItem(item)}
                    className="mt-auto pt-3 text-left text-[11px] font-medium text-[#2C3B24] dark:text-[#6BC2B2]"
                  >
                    Abrir ficha
                  </button>
                </article>
              ))}
            </div>
            {visiveisBusca < resultados.length && (
              <button
                type="button"
                onClick={() => setVisiveisBusca((v) => v + 12)}
                className="rounded-md border border-[#D8D4C8] bg-white px-4 py-2 text-xs font-medium text-[#2C3B24] hover:border-[#2C3B24] dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2]"
              >
                Mostrar mais fichas
              </button>
            )}
          </>
        )}
      </div>

      {/* Comparador lado a lado, só com dados das fichas */}
      <div className="space-y-3">
        <h3 className="font-dalet-display text-xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Comparador
        </h3>
        <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
          {seletorComparador('Primeira ficha', chaveA, setChaveA)}
          {seletorComparador('Segunda ficha', chaveB, setChaveB)}
        </div>
        {(comparacao.regioesComuns.length > 0 ||
          comparacao.livrosComuns.length > 0 ||
          comparacao.diferencaAnos !== null) && (
          <p className="text-sm leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
            {comparacao.regioesComuns.length > 0 && (
              <>Regiões em comum: {comparacao.regioesComuns.join(', ')}. </>
            )}
            {comparacao.livrosComuns.length > 0 && (
              <>Livros bíblicos em comum: {comparacao.livrosComuns.join(', ')}. </>
            )}
            {comparacao.diferencaAnos !== null && (
              <>Diferença entre as datações de referência: {comparacao.diferencaAnos} anos.</>
            )}
          </p>
        )}
        <div className="overflow-hidden rounded-xl border border-[#E6E4DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]">
          <div className="grid grid-cols-1 gap-1 border-b border-[#E6E4DC] bg-[#FAFAF7] p-4 dark:border-[#323B36] dark:bg-[#242B27] @lg:grid-cols-[170px_1fr_1fr] @lg:gap-4">
            <span className="hidden @lg:block" />
            {[itemA, itemB].map((item) => (
              <button
                key={item.chave}
                type="button"
                onClick={() => abrirItem(item)}
                className="min-w-0 text-left font-serif text-lg font-semibold leading-snug text-[#1D2618] underline decoration-[#A6843E] underline-offset-4 dark:text-[#F0EDE4]"
              >
                {item.titulo}
              </button>
            ))}
          </div>
          {comparacao.linhas.map((linha) => (
            <div
              key={linha.rotulo}
              className="grid grid-cols-1 gap-2 border-b border-[#F0EEE6] p-4 last:border-b-0 dark:border-[#323B36] @lg:grid-cols-[170px_1fr_1fr] @lg:gap-4"
            >
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#3E463B] dark:text-[#9AA39C]">
                {linha.rotulo}
              </p>
              {[linha.a, linha.b].map((valor, i) => (
                <p
                  key={i}
                  className="min-w-0 break-words text-sm leading-relaxed text-[#2A3324] dark:text-[#D5DAD2]"
                >
                  <span className="mb-0.5 block text-[11px] font-medium text-[#7A5E22] dark:text-[#DFB85C] @lg:hidden">
                    {i === 0 ? itemA.titulo : itemB.titulo}
                  </span>
                  {valor}
                </p>
              ))}
            </div>
          ))}
          <div className="grid grid-cols-1 gap-2 p-4 @lg:grid-cols-[170px_1fr_1fr] @lg:gap-4">
            <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#3E463B] dark:text-[#9AA39C]">
              Passagens relacionadas
            </p>
            <div className="min-w-0">{passagens(itemA)}</div>
            <div className="min-w-0">{passagens(itemB)}</div>
          </div>
        </div>
      </div>

      {/* Galeria: fotografia licenciada creditada e ilustração declarada */}
      <div className="space-y-3">
        <h3 className="font-dalet-display text-xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Galeria
        </h3>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Tipo de imagem da galeria">
          {([
            { id: 'todas', label: 'Todas as imagens' },
            { id: 'fotografia', label: 'Fotografias licenciadas' },
            { id: 'ilustracao', label: 'Ilustrações' },
          ] as Array<{ id: FiltroGaleria; label: string }>).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFiltroGaleria(opt.id)}
              aria-pressed={filtroGaleria === opt.id}
              className={chipClass(filtroGaleria === opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
          {galeria.map((img) => {
            const src = img.imagemUrl ?? CONTEXT_IMAGES[img.chaveIlustracao ?? '']?.src;
            if (!src) return null;
            return (
              <article
                key={img.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E6E4DC] bg-white transition-colors hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320] dark:hover:border-[#DFB85C]"
              >
                <button type="button" onClick={() => setImagemAberta(img)} className="flex flex-1 flex-col text-left">
                  <img
                    src={src}
                    alt={img.tipo === 'fotografia' ? img.titulo : `Ilustração: ${img.titulo}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-44 w-full object-cover"
                  />
                  <span className="flex flex-1 flex-col p-4">
                    <span className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7A5E22] dark:text-[#DFB85C]">
                      {img.tipo === 'fotografia'
                        ? `Fotografia licenciada${img.licenca ? ` · ${img.licenca}` : ''}`
                        : 'Ilustração — não é fotografia de achado'}
                    </span>
                    <span className="mt-1 font-serif text-lg font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
                      {img.titulo}
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
                      {img.creditoLabel}
                    </span>
                    <span className="mt-auto pt-3 text-[11px] font-medium text-[#2C3B24] dark:text-[#6BC2B2]">
                      Ver imagem e crédito
                    </span>
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* Biblioteca acadêmica: referências já registradas nas fichas */}
      <div className="space-y-3">
        <h3 className="font-dalet-display text-xl font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
          Referências e biblioteca acadêmica
        </h3>
        {!compact && (
          <p className="max-w-3xl text-sm leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
            As obras e registros citados nas fichas, reunidos para conferir a fonte de
            cada afirmação. Toque numa ficha para ver onde a referência é usada.
          </p>
        )}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7267] dark:text-[#9AA39C]" />
          <label htmlFor="arqueologia-biblioteca-busca" className="sr-only">
            Buscar nas referências acadêmicas
          </label>
          <input
            id="arqueologia-biblioteca-busca"
            type="search"
            value={termoBiblioteca}
            onChange={(e) => { setTermoBiblioteca(e.target.value); setVisiveisBiblioteca(20); }}
            placeholder="Buscar autor, obra, museu ou ficha..."
            className={`${campoClass} pl-9`}
          />
        </div>
        <p className="text-xs tabular-nums text-[#3E463B] dark:text-[#9AA39C]">
          {biblioteca.length} de {BIBLIOTECA_LABORATORIO.length} referências
        </p>
        {biblioteca.length === 0 ? (
          <p className="rounded-xl border border-[#E6E4DC] bg-white p-6 text-center text-sm text-[#3E463B] dark:border-[#323B36] dark:bg-[#1D2320] dark:text-[#C2C7C0]">
            Nenhuma referência para esta busca.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-[#ECEAE2] rounded-xl border border-[#E6E4DC] bg-white px-4 dark:divide-[#323B36] dark:border-[#323B36] dark:bg-[#1D2320]">
              {biblioteca.slice(0, visiveisBiblioteca).map((entrada) => (
                <li key={entrada.citacao} className="min-w-0 space-y-1.5 py-3">
                  <p className="break-words text-sm leading-relaxed text-[#2A3324] dark:text-[#D5DAD2]">
                    {entrada.citacao}
                  </p>
                  <span className="flex flex-wrap gap-1.5">
                    {entrada.fichas.map((ficha) => (
                      <button
                        key={ficha.chave}
                        type="button"
                        onClick={() => abrirItem(ficha)}
                        className="rounded-md border border-[#E0DDD3] bg-[#FAFAF7] px-2 py-0.5 text-[11px] font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4] dark:hover:border-[#DFB85C]"
                      >
                        {ficha.titulo}
                      </button>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            {visiveisBiblioteca < biblioteca.length && (
              <button
                type="button"
                onClick={() => setVisiveisBiblioteca((v) => v + 20)}
                className="rounded-md border border-[#D8D4C8] bg-white px-4 py-2 text-xs font-medium text-[#2C3B24] hover:border-[#2C3B24] dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2]"
              >
                Mostrar mais referências
              </button>
            )}
          </>
        )}
      </div>

      {/* Imagem aberta: crédito completo e fichas relacionadas */}
      <DaletBottomSheet
        isOpen={Boolean(imagemAberta)}
        onClose={() => setImagemAberta(null)}
        size="xl"
        subtitle={imagemAberta?.tipo === 'fotografia' ? 'Fotografia licenciada' : 'Ilustração'}
        title={imagemAberta?.titulo}
        ariaLabel="Imagem da galeria de arqueologia"
        contentClassName="p-4 sm:p-5"
      >
        {imagemAberta && (
          <figure className="space-y-3">
            <img
              src={imagemAberta.imagemUrl ?? CONTEXT_IMAGES[imagemAberta.chaveIlustracao ?? '']?.src}
              alt={imagemAberta.titulo}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full rounded-xl object-cover"
            />
            <figcaption className="space-y-1 text-sm leading-relaxed text-[#3E463B] dark:text-[#C2C7C0]">
              <p className="font-serif italic">{imagemAberta.legenda}</p>
              <p>
                {imagemAberta.tipo === 'fotografia'
                  ? `Fotografia: ${imagemAberta.creditoLabel}${imagemAberta.licenca ? ` · ${imagemAberta.licenca}` : ''}`
                  : imagemAberta.creditoLabel}
                {imagemAberta.fonteUrl && (
                  <>
                    {' · '}
                    <a
                      href={imagemAberta.fonteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-[#A6843E] underline-offset-2"
                    >
                      fonte e licença
                    </a>
                  </>
                )}
              </p>
            </figcaption>
            <div className="flex flex-wrap gap-1.5">
              {imagemAberta.fichas.map((ficha) => (
                <button
                  key={ficha.chave}
                  type="button"
                  onClick={() => abrirItem(ficha)}
                  className="rounded-md border border-[#E0DDD3] bg-[#FAFAF7] px-2.5 py-1 text-xs font-medium text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4] dark:hover:border-[#DFB85C]"
                >
                  Abrir ficha: {ficha.titulo}
                </button>
              ))}
            </div>
          </figure>
        )}
      </DaletBottomSheet>

      <DaletBottomSheet
        isOpen={Boolean(artifact)}
        onClose={() => setArtifact(null)}
        size="xl"
        subtitle={artifact?.categoryLabel}
        title={artifact?.title}
        ariaLabel="Ficha museológica e arqueológica"
        contentClassName="p-4 sm:p-5"
      >
        {artifact && <ArchaeologyDossierPanel artifact={artifact} hostBridge={hostBridge} />}
      </DaletBottomSheet>

      <DaletBottomSheet
        isOpen={Boolean(place)}
        onClose={() => setPlace(null)}
        size="xl"
        subtitle={place ? `${place.kindLabel} · ${place.regiaoHistorica}` : undefined}
        title={place?.nome}
        ariaLabel="Ficha de lugar arqueológico"
        contentClassName="p-4 sm:p-5"
      >
        {place && (
          <GeographyDossierPanel
            entity={place}
            hostBridge={hostBridge}
            onSelectEntity={setPlace}
            onSelectArtifact={(a) => {
              setPlace(null);
              if (onSelectArtifact) onSelectArtifact(a);
              else setArtifact(a);
            }}
          />
        )}
      </DaletBottomSheet>

      <DaletBottomSheet
        isOpen={Boolean(material)}
        onClose={() => setMaterial(null)}
        size="xl"
        subtitle={material ? `${material.kindLabel} · ${material.datacaoLabel}` : undefined}
        title={material?.nome}
        ariaLabel="Ficha de cultura material"
        contentClassName="p-4 sm:p-5"
      >
        {material && (
          <MaterialDossierPanel
            entity={material}
            hostBridge={hostBridge}
            onSelectMaterial={setMaterial}
            onSelectGeography={(e) => { setMaterial(null); setPlace(e); }}
            onSelectArtifact={(a) => {
              setMaterial(null);
              if (onSelectArtifact) onSelectArtifact(a);
              else setArtifact(a);
            }}
          />
        )}
      </DaletBottomSheet>

      <DaletBottomSheet
        isOpen={Boolean(contexto)}
        onClose={() => setContexto(null)}
        size="xl"
        subtitle={contexto ? `${contexto.kindLabel} · ${contexto.datacaoLabel}` : undefined}
        title={contexto?.nome}
        ariaLabel="Ficha de contexto histórico"
        contentClassName="p-4 sm:p-5"
      >
        {contexto && (
          <ContextDossierPanel
            entity={contexto}
            hostBridge={hostBridge}
            onSelectContext={setContexto}
            onSelectGeography={(e) => { setContexto(null); setPlace(e); }}
            onSelectMaterial={(e) => { setContexto(null); setMaterial(e); }}
            onSelectArtifact={(a) => {
              setContexto(null);
              if (onSelectArtifact) onSelectArtifact(a);
              else setArtifact(a);
            }}
          />
        )}
      </DaletBottomSheet>
    </section>
  );
}
