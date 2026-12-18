/**
 * Barra do modo de anotações evoluída (17 dez 2026, pedido de
 * Genildo): no Modo Simples, ferramentas nomeadas e enxutas
 * (marcar com cores vivas, apagar, desfazer/refazer, escrever,
 * favorito, ver o capítulo, ajuda curta); no Modo Estudo,
 * extremamente avançada (faixa de versículos, estilos além da
 * cor, categorias com significado e etiqueta no Caderno, projeto,
 * referência cruzada, Strong, buscar/filtrar no capítulo e no
 * livro, contagem honesta e exportar o capítulo).
 *
 * O modo é lido da fonte única (`useModoApp`), nunca por prop de
 * superfície — esse foi o defeito corrigido em 90e906b. Sem
 * rolagem horizontal: tudo quebra em linhas dentro da tela.
 * Opções (ferramenta, cor, estilo, categoria, projeto, alcance
 * da lista) persistem como o usuário deixou; busca e filtros da
 * lista são passageiros, só da sessão.
 */
import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { DaletIcon, type DaletIconName } from '../../ui';
import {
  VERSE_HIGHLIGHT_OPTIONS,
  type VerseHighlightTone,
} from '../../data/biblicalBooks';
import { useModoApp } from '../../core/modoApp';
import { oneOf, usePersistedState } from '../../core/usePersistedState';
import {
  CATEGORIAS_MARCA,
  ESTILOS_MARCA,
  TIPO_ITEM_LABELS,
  categoriaMarca,
  contarItensAnotacao,
  ferramentaDoModo,
  filtrarItensAnotacao,
  gerarExportacaoCapitulo,
  strongValido,
  type EstiloMarca,
  type FerramentaAnotacao,
  type ItemAnotacao,
} from '../../core/anotacoesBarra';

export interface ReaderAnnotationBarProps {
  annotationHelpOpen: boolean;
  annotationMode: boolean;
  annotationTone: VerseHighlightTone;
  annotationTool: FerramentaAnotacao;
  canRedoAnnotation: boolean;
  canUndoAnnotation: boolean;
  /** Primeiro versículo da faixa aguardando o segundo toque (Estudo). */
  faixaInicio: number | null;
  /** Marcas/notas/favoritos do livro aberto (lista filtra capítulo/livro). */
  itensDoLivro: ItemAnotacao[];
  livroNome: string;
  capituloAtual: number;
  projetos: { id: string; titulo: string }[];
  projetoId: string;
  referenciaCruzada: string;
  strong: string;
  estilo: EstiloMarca;
  categoria: string;
  exitAnnotationMode: () => void;
  onJumpItem: (item: ItemAnotacao) => void;
  openPanelTab: (tab: 'contexto' | 'salvos' | 'historico', options?: { focusNote?: boolean }) => void;
  redoAnnotation: () => void;
  setAnnotationHelpOpen: Dispatch<SetStateAction<boolean>>;
  setAnnotationTone: Dispatch<SetStateAction<VerseHighlightTone>>;
  setAnnotationTool: Dispatch<SetStateAction<FerramentaAnotacao>>;
  setCategoria: Dispatch<SetStateAction<string>>;
  setEstilo: Dispatch<SetStateAction<EstiloMarca>>;
  setProjetoId: Dispatch<SetStateAction<string>>;
  setReferenciaCruzada: Dispatch<SetStateAction<string>>;
  setStrong: Dispatch<SetStateAction<string>>;
  undoAnnotation: () => void;
}

const FERRAMENTAS: {
  id: FerramentaAnotacao;
  label: string;
  icon: DaletIconName;
  estudo?: boolean;
}[] = [
  { id: 'marker', label: 'Marcar', icon: 'highlighter' },
  { id: 'range', label: 'Faixa', icon: 'list-tree', estudo: true },
  { id: 'eraser', label: 'Apagar', icon: 'eraser' },
  { id: 'note', label: 'Escrever', icon: 'notes' },
  { id: 'favorite', label: 'Favorito', icon: 'star' },
];

function baixarTexto(nome: string, texto: string) {
  const url = URL.createObjectURL(
    new Blob([texto], { type: 'text/markdown;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ReaderAnnotationBar(props: ReaderAnnotationBarProps) {
  const { modo } = useModoApp();
  const estudo = modo === 'estudo';
  const ferramenta = ferramentaDoModo(props.annotationTool, modo);
  const [listaAberta, setListaAberta] = useState(false);
  const [alcance, setAlcance] = usePersistedState<'capitulo' | 'livro'>(
    'dalet-reader-annotation-lista-alcance-v1',
    'capitulo',
    oneOf(['capitulo', 'livro'] as const),
  );
  const [busca, setBusca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroCor, setFiltroCor] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');

  const itensCapitulo = useMemo(
    () => props.itensDoLivro.filter((i) => i.chapter === props.capituloAtual),
    [props.itensDoLivro, props.capituloAtual],
  );
  const itensBase = estudo && alcance === 'livro'
    ? props.itensDoLivro
    : itensCapitulo;
  const itens = useMemo(
    () => estudo
      ? filtrarItensAnotacao(itensBase, {
          termo: busca,
          categoria: filtroCategoria,
          cor: filtroCor,
          tipo: filtroTipo,
        })
      : itensBase,
    [estudo, itensBase, busca, filtroCategoria, filtroCor, filtroTipo],
  );
  const contagem = contarItensAnotacao(itensBase);
  const corAtual = VERSE_HIGHLIGHT_OPTIONS.find(
    (o) => o.id === props.annotationTone,
  );
  const categoriaAtual = categoriaMarca(props.categoria);

  if (!props.annotationMode) return null;

  const ajudaFerramenta =
    ferramenta === 'marker'
      ? 'Marcar: toque numa palavra para destacar só ela, ou no número para destacar o versículo inteiro. Tocar de novo na mesma cor apaga.'
      : ferramenta === 'range'
        ? props.faixaInicio === null
          ? 'Faixa: toque no primeiro versículo da faixa.'
          : `Faixa: começou no versículo ${props.faixaInicio}. Toque no último versículo para marcar a faixa inteira.`
        : ferramenta === 'eraser'
          ? 'Apagar: toque numa palavra marcada ou no número do versículo para apagar a marcação.'
          : ferramenta === 'favorite'
            ? 'Favorito: toque num versículo para guardar ou tirar dos favoritos.'
            : `Escrever: toque num versículo para escrever ou editar a anotação dele no Caderno (Modo ${estudo ? 'Estudo' : 'Simples'}).`;

  const botaoFerramenta = (
    id: FerramentaAnotacao,
    label: string,
    icon: DaletIconName,
  ) => (
    <button
      key={id}
      type="button"
      onClick={() => props.setAnnotationTool(id)}
      aria-pressed={ferramenta === id}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
        ferramenta === id
          ? 'bg-white/25 text-white'
          : 'hover:bg-white/10'
      }`}
    >
      <DaletIcon name={icon} size={17} />
      {label}
    </button>
  );

  const botaoAcao = (
    label: string,
    icon: DaletIconName,
    onClick: () => void,
    disabled = false,
    pressed?: boolean,
  ) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
    >
      <DaletIcon name={icon} size={17} />
      {label}
    </button>
  );

  const chip = (ativo: boolean) =>
    `min-h-10 rounded-full border px-3 text-[13px] font-semibold cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
      ativo
        ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-white'
        : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
    }`;
  const campo =
    'min-h-11 w-full min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm text-[var(--dalet-ink)]';

  return (
    <div className="sticky top-2 z-30 space-y-1.5">
      <div
        role="toolbar"
        aria-label={`Ferramentas de anotações — Modo ${estudo ? 'Estudo' : 'Simples'}`}
        className="flex flex-wrap items-center gap-1 rounded-xl bg-[var(--dalet-annotation-bar-bg)] px-2 py-1.5 shadow-lg text-[var(--dalet-annotation-bar-text)]"
      >
        <button
          type="button"
          onClick={props.exitAnnotationMode}
          aria-label="Sair do modo de anotações"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
        >
          <DaletIcon name="arrow-left" size={17} />
          Voltar
        </button>
        <span className="px-1 text-[12px] font-bold uppercase tracking-wide opacity-80">
          {estudo ? 'Modo Estudo' : 'Modo Simples'}
        </span>
        {FERRAMENTAS.filter((f) => estudo || !f.estudo).map((f) =>
          botaoFerramenta(f.id, f.label, f.icon),
        )}
        {botaoAcao('Desfazer', 'undo', props.undoAnnotation, !props.canUndoAnnotation)}
        {botaoAcao('Refazer', 'redo', props.redoAnnotation, !props.canRedoAnnotation)}
        {botaoAcao(
          estudo ? 'Ver marcas e notas' : 'Ver deste capítulo',
          'list-tree',
          () => setListaAberta((v) => !v),
          false,
          listaAberta,
        )}
        {botaoAcao(
          'Ajuda',
          'more',
          () => props.setAnnotationHelpOpen((v) => !v),
          false,
          props.annotationHelpOpen,
        )}
      </div>

      <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 space-y-2">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Cor do marcador"
        >
          <span className="text-[13px] font-semibold text-[var(--dalet-ink)]">
            Cor:
          </span>
          {VERSE_HIGHLIGHT_OPTIONS.filter((o) => o.id !== 'none').map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                props.setAnnotationTone(opt.id);
                if (ferramenta !== 'range') props.setAnnotationTool('marker');
              }}
              aria-pressed={
                (ferramenta === 'marker' || ferramenta === 'range') &&
                props.annotationTone === opt.id
              }
              aria-label={`Cor ${opt.label}`}
              title={opt.label}
              className={`h-9 w-9 shrink-0 rounded-full border cursor-pointer touch-manipulation ${opt.swatchClass} ${
                props.annotationTone === opt.id
                  ? 'ring-2 ring-[var(--dalet-olive-900)] scale-110'
                  : 'hover:scale-110'
              }`}
            />
          ))}
          <span className="text-[13px] text-[var(--dalet-ink-muted)]">
            {corAtual?.label ?? ''}
          </span>
        </div>

        {estudo && (
          <>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Estilo da marca">
              <span className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                Estilo:
              </span>
              {ESTILOS_MARCA.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  title={e.ajuda}
                  aria-pressed={props.estilo === e.id}
                  onClick={() => props.setEstilo(e.id)}
                  className={chip(props.estilo === e.id)}
                >
                  {e.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Categoria da marca">
              <span className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                Categoria:
              </span>
              <button
                type="button"
                aria-pressed={props.categoria === ''}
                onClick={() => props.setCategoria('')}
                className={chip(props.categoria === '')}
              >
                Sem categoria
              </button>
              {CATEGORIAS_MARCA.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={`${c.significado} Etiqueta no Caderno: ${c.etiqueta}`}
                  aria-pressed={props.categoria === c.id}
                  onClick={() => props.setCategoria(c.id)}
                  className={chip(props.categoria === c.id)}
                >
                  {c.label}
                </button>
              ))}
              {categoriaAtual && (
                <span className="text-[13px] text-[var(--dalet-ink-muted)]">
                  {categoriaAtual.significado} Etiqueta:{' '}
                  {categoriaAtual.etiqueta}
                </span>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                Projeto do Caderno
                <select
                  className={campo}
                  value={props.projetoId}
                  onChange={(e) => props.setProjetoId(e.target.value)}
                >
                  <option value="">Sem projeto</option>
                  {props.projetos.map((p) => (
                    <option key={p.id} value={p.id}>{p.titulo}</option>
                  ))}
                </select>
                {props.projetos.length === 0 && (
                  <span className="font-normal text-[var(--dalet-ink-muted)]">
                    Nenhum projeto ainda — crie no Caderno (Modo Estudo).
                  </span>
                )}
              </label>
              <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                Referência cruzada
                <input
                  className={campo}
                  value={props.referenciaCruzada}
                  onChange={(e) => props.setReferenciaCruzada(e.target.value)}
                  placeholder="Ex.: João 1:1"
                />
              </label>
              <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                Ficha Strong
                <input
                  className={campo}
                  value={props.strong}
                  onChange={(e) => props.setStrong(e.target.value.toUpperCase())}
                  placeholder="Ex.: H7225 ou G26"
                />
                {props.strong.trim() && !strongValido(props.strong) && (
                  <span className="font-normal text-[var(--dalet-wine)]">
                    Formato esperado: H ou G seguido de número. Sem isso, a
                    marca entra sem o Strong.
                  </span>
                )}
              </label>
            </div>
          </>
        )}

        <p className="text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
          {ajudaFerramenta} Fica neste aparelho, sem sincronização.
        </p>
      </div>

      {listaAberta && (
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 space-y-2">
          <p className="text-[13px] font-semibold text-[var(--dalet-ink)]">
            {estudo && alcance === 'livro'
              ? `Marcas e notas de ${props.livroNome}`
              : `Marcas e notas de ${props.livroNome} ${props.capituloAtual}`}
            {' — '}
            {contagem.total} no total ({contagem.versiculos} versículo(s)
            marcado(s), {contagem.palavras} palavra(s), {contagem.notas}{' '}
            anotação(ões) escrita(s), {contagem.favoritos} favorito(s)).
          </p>
          {estudo && (
            <>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Alcance da lista">
                <button type="button" aria-pressed={alcance === 'capitulo'} onClick={() => setAlcance('capitulo')} className={chip(alcance === 'capitulo')}>
                  Este capítulo
                </button>
                <button type="button" aria-pressed={alcance === 'livro'} onClick={() => setAlcance('livro')} className={chip(alcance === 'livro')}>
                  Livro inteiro
                </button>
                <button
                  type="button"
                  onClick={() =>
                    baixarTexto(
                      `marcas-${props.livroNome}-${props.capituloAtual}.md`,
                      gerarExportacaoCapitulo(
                        `${props.livroNome} ${props.capituloAtual}`,
                        itensCapitulo,
                      ),
                    )
                  }
                  className={chip(false)}
                >
                  Exportar marcas e notas do capítulo (.md)
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                  Buscar nas marcas e notas
                  <input
                    className={campo}
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Palavra, referência ou trecho da nota"
                  />
                </label>
                <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                  Tipo
                  <select className={campo} value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
                    <option value="">Todos</option>
                    {Object.entries(TIPO_ITEM_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                  Categoria
                  <select className={campo} value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
                    <option value="">Todas</option>
                    {CATEGORIAS_MARCA.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </label>
                <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
                  Cor
                  <select className={campo} value={filtroCor} onChange={(e) => setFiltroCor(e.target.value)}>
                    <option value="">Todas</option>
                    {VERSE_HIGHLIGHT_OPTIONS.filter((o) => o.id !== 'none').map((o) => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}
          {itens.length === 0 ? (
            <p className="text-[13px] text-[var(--dalet-ink-muted)]">
              {contagem.total === 0
                ? 'Ainda não há marcas nem notas aqui. Use Marcar ou Escrever e toque num versículo.'
                : 'Nada encontrado com essa busca/filtro. Limpe a busca para ver tudo.'}
            </p>
          ) : (
            <ul className="max-h-64 space-y-1 overflow-y-auto overflow-x-hidden">
              {itens.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => props.onJumpItem(item)}
                    className="w-full rounded-lg border border-[var(--dalet-border)] px-3 py-2 text-left cursor-pointer touch-manipulation hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    <span className="block text-[13px] font-bold text-[var(--dalet-ink)]">
                      {item.referencia} · {TIPO_ITEM_LABELS[item.tipo]}
                      {item.corLabel ? ` · ${item.corLabel}` : ''}
                      {categoriaMarca(item.categoria)
                        ? ` · ${categoriaMarca(item.categoria)?.label}`
                        : ''}
                    </span>
                    {(item.detalhe || item.texto) && (
                      <span className="block truncate text-[13px] text-[var(--dalet-ink-muted)]">
                        {item.texto || item.detalhe}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {props.annotationHelpOpen && (
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)] space-y-1.5">
          <p>
            Esta barra serve para marcar o texto e guardar suas anotações
            neste aparelho (sem login e sem sincronização). Voltar sai
            para a leitura normal sem perder a posição nem o áudio.
            {estudo
              ? ' No Modo Estudo, Faixa marca vários versículos de uma vez; estilo, categoria com etiqueta, projeto, referência cruzada e Strong ficam guardados na mesma anotação do Caderno.'
              : ' Escrever abre a anotação do versículo no Caderno, do jeito simples.'}
          </p>
          <button
            type="button"
            onClick={() => {
              props.exitAnnotationMode();
              props.openPanelTab('salvos');
            }}
            className="font-semibold text-[var(--dalet-olive-900)] underline underline-offset-2 cursor-pointer"
          >
            Ver favoritos e anotações salvas
          </button>
        </div>
      )}
    </div>
  );
}
