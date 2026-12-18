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
 * Correção do celular (17 dez 2026, print de Genildo em Gênesis 1
 * no Modo Estudo): a barra empilhava tudo sempre aberto dentro do
 * cabeçalho fixo e cobria quase a tela inteira, sem ver o texto —
 * e marcar exige ver o texto. Em coluna estreita ou tela baixa
 * (`compacta`, decisão pura em `core/anotacoesBarra.ts`: celular em
 * pé e deitado, painel estreito do Workspace, janela baixa), a
 * barra vira faixa compacta fixa no topo — onde já morava, dentro
 * do cabeçalho fixo medido; embaixo já há a navegação do celular e
 * o áudio — com só o essencial sempre visível: voltar, ferramenta
 * atual, cores em tamanho de toque sem exagero, desfazer e
 * recolher/expandir (escolha que persiste como o usuário deixou).
 * O texto bíblico continua visível e rolável abaixo da faixa e
 * tocar nele marca de verdade: nenhuma camada cobre o texto. O
 * resto (ferramentas, faixa, estilo, categoria, projeto,
 * referência, Strong, lista, ajuda; no Simples: favorito,
 * escrever, ver deste capítulo, ajuda) abre numa gaveta com teto
 * de altura (`max-h-[40dvh]`) e rolagem própria, fechando ao
 * escolher, ao tocar fora ou com Escape — tocar no texto com a
 * gaveta aberta marca e só então a gaveta fecha, sem roubar o
 * toque nem deslocar o versículo no meio do gesto. No computador
 * com altura de sobra, a barra rica continua como estava, agora
 * com teto de altura e rolagem própria para nunca cobrir a tela
 * toda quando lista e ajuda abrem juntas.
 *
 * O modo é lido da fonte única (`useModoApp`), nunca por prop de
 * superfície — esse foi o defeito corrigido em 90e906b. Sem
 * rolagem horizontal: tudo quebra em linhas dentro da tela.
 * Opções (ferramenta, cor, estilo, categoria, projeto, alcance
 * da lista, barra recolhida) persistem como o usuário deixou;
 * busca e filtros da lista são passageiros, só da sessão.
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { DaletIcon, type DaletIconName } from '../../ui';
import {
  VERSE_HIGHLIGHT_OPTIONS,
  type VerseHighlightTone,
} from '../../data/biblicalBooks';
import { useModoApp } from '../../core/modoApp';
import {
  booleanValue,
  oneOf,
  usePersistedState,
} from '../../core/usePersistedState';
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
  /**
   * Coluna estreita ou tela baixa (celular, Workspace estreito):
   * faixa compacta + gaveta. É medida de tela, não o modo do
   * aplicativo — o modo continua vindo da fonte única.
   */
  compacta: boolean;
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

type GavetaAnotacoes = 'opcoes' | 'lista' | 'ajuda';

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
  const ferramentaAtual =
    FERRAMENTAS.find((f) => f.id === ferramenta) ?? FERRAMENTAS[0];
  const [opcoesAbertas, setOpcoesAbertas] = useState(false);
  const [listaAberta, setListaAberta] = useState(false);
  // Recolher/expandir a faixa compacta é opção do usuário: continua
  // como ele deixou ao reiniciar (regra de Genildo, 17 dez 2026).
  const [recolhida, setRecolhida] = usePersistedState<boolean>(
    'dalet-reader-annotation-bar-recolhida-v1',
    false,
    booleanValue,
  );
  const [alcance, setAlcance] = usePersistedState<'capitulo' | 'livro'>(
    'dalet-reader-annotation-lista-alcance-v1',
    'capitulo',
    oneOf(['capitulo', 'livro'] as const),
  );
  const [busca, setBusca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroCor, setFiltroCor] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const raizRef = useRef<HTMLDivElement | null>(null);

  // No compacto, uma gaveta de cada vez (opções, lista ou ajuda);
  // no computador, lista e ajuda seguem como painéis empilhados.
  const gaveta: GavetaAnotacoes | null = props.annotationHelpOpen
    ? 'ajuda'
    : listaAberta
      ? 'lista'
      : opcoesAbertas
        ? 'opcoes'
        : null;

  const fecharGaveta = () => {
    setOpcoesAbertas(false);
    setListaAberta(false);
    props.setAnnotationHelpOpen(false);
  };
  const abrirGaveta = (qual: GavetaAnotacoes) => {
    setOpcoesAbertas(qual === 'opcoes');
    setListaAberta(qual === 'lista');
    props.setAnnotationHelpOpen(qual === 'ajuda');
  };

  /*
   * Gaveta do compacto fecha ao tocar fora ou com Escape, sem
   * bloquear o texto: não há camada sobre o texto bíblico. O toque
   * fora é ouvido na captura só para agendar o fechamento para
   * depois do clique — assim tocar numa palavra ou versículo marca
   * de verdade primeiro (o gesto não é roubado nem o versículo
   * desloca no meio do toque) e a gaveta fecha em seguida,
   * devolvendo a tela ao texto.
   */
  const gavetaAbertaCompacta = props.compacta && gaveta !== null && !recolhida;
  useEffect(() => {
    if (!gavetaAbertaCompacta) return;
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target || raizRef.current?.contains(target)) return;
      window.setTimeout(() => {
        setOpcoesAbertas(false);
        setListaAberta(false);
        props.setAnnotationHelpOpen(false);
      }, 0);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented ||
          event.isComposing) {
        return;
      }
      // Folha/editor/popover por cima ficam com o Escape deles.
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-dalet-bottom-sheet]')) return;
      setOpcoesAbertas(false);
      setListaAberta(false);
      props.setAnnotationHelpOpen(false);
    };
    document.addEventListener('click', handleClick, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
    // setAnnotationHelpOpen é estável na prática (setState do pai).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gavetaAbertaCompacta]);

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
    fecharAoEscolher = false,
  ) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        props.setAnnotationTool(id);
        if (fecharAoEscolher) fecharGaveta();
      }}
      aria-pressed={ferramenta === id}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
        fecharAoEscolher
          ? ferramenta === id
            ? 'bg-[var(--dalet-annotation-bar-bg)] text-[var(--dalet-annotation-bar-text)]'
            : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
          : ferramenta === id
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
    claro = false,
  ) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold disabled:opacity-35 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
        claro
          ? 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
          : 'hover:bg-white/10'
      }`}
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

  const escolherCor = (tone: VerseHighlightTone) => {
    props.setAnnotationTone(tone);
    if (ferramenta !== 'range') props.setAnnotationTool('marker');
  };

  /* Cores da barra rica (computador): amostras de 36px com nome. */
  const coresRicas = (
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
          onClick={() => escolherCor(opt.id)}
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
  );

  /*
   * Cores da faixa compacta: as 10 cores sempre visíveis numa
   * fileira só, sem rolagem horizontal e sem exagero — cada toque
   * divide a largura da tela (flex-1, mínimo zero) e a amostra é
   * um círculo de 28px no meio do toque.
   */
  const coresCompactas = (
    <div
      className="mt-1 flex items-center"
      role="group"
      aria-label={`Cor do marcador — atual: ${corAtual?.label ?? ''}`}
    >
      {VERSE_HIGHLIGHT_OPTIONS.filter((o) => o.id !== 'none').map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => escolherCor(opt.id)}
          aria-pressed={
            (ferramenta === 'marker' || ferramenta === 'range') &&
            props.annotationTone === opt.id
          }
          aria-label={`Cor ${opt.label}`}
          title={opt.label}
          className="flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
        >
          <span
            aria-hidden="true"
            className={`h-7 w-7 shrink-0 rounded-full border ${opt.swatchClass} ${
              props.annotationTone === opt.id
                ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--dalet-annotation-bar-bg)]'
                : ''
            }`}
          />
        </button>
      ))}
    </div>
  );

  /* Estilo, categoria, projeto, referência e Strong (Estudo). */
  const opcoesEstudo = (fecharAoEscolher: boolean) => (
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
            aria-label={`Estilo ${e.label} — ${e.ajuda}`}
            aria-pressed={props.estilo === e.id}
            onClick={() => {
              props.setEstilo(e.id);
              if (fecharAoEscolher) fecharGaveta();
            }}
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
          onClick={() => {
            props.setCategoria('');
            if (fecharAoEscolher) fecharGaveta();
          }}
          className={chip(props.categoria === '')}
        >
          Sem categoria
        </button>
        {CATEGORIAS_MARCA.map((c) => (
          <button
            key={c.id}
            type="button"
            title={`${c.significado} Etiqueta no Caderno: ${c.etiqueta}`}
            aria-label={`Categoria ${c.label} — ${c.significado}`}
            aria-pressed={props.categoria === c.id}
            onClick={() => {
              props.setCategoria(c.id);
              if (fecharAoEscolher) fecharGaveta();
            }}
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
      <div className={`grid gap-2 ${fecharAoEscolher ? '' : 'sm:grid-cols-3'}`}>
        <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
          Projeto do Caderno
          <select
            className={campo}
            value={props.projetoId}
            onChange={(e) => {
              props.setProjetoId(e.target.value);
              if (fecharAoEscolher) fecharGaveta();
            }}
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
            onKeyDown={(e) => {
              if (fecharAoEscolher && e.key === 'Enter') fecharGaveta();
            }}
            placeholder="Ex.: João 1:1"
          />
        </label>
        <label className="text-[13px] font-semibold text-[var(--dalet-ink)]">
          Ficha Strong
          <input
            className={campo}
            value={props.strong}
            onChange={(e) => props.setStrong(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (fecharAoEscolher && e.key === 'Enter') fecharGaveta();
            }}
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
      {fecharAoEscolher && (
        <button
          type="button"
          onClick={fecharGaveta}
          className={chip(false)}
        >
          Pronto — voltar ao texto
        </button>
      )}
    </>
  );

  /* Lista de marcas/notas/favoritos (capítulo; livro no Estudo). */
  const listaConteudo = (fecharAoIr: boolean) => (
    <>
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
          <div className={`grid gap-2 ${fecharAoIr ? '' : 'sm:grid-cols-2'}`}>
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
        <ul className="max-h-64 space-y-1 overflow-y-auto overflow-x-hidden overscroll-contain">
          {itens.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  props.onJumpItem(item);
                  if (fecharAoIr) fecharGaveta();
                }}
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
    </>
  );

  const ajudaConteudo = (
    <>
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
          fecharGaveta();
          props.exitAnnotationMode();
          props.openPanelTab('salvos');
        }}
        className="font-semibold text-[var(--dalet-olive-900)] underline underline-offset-2 cursor-pointer"
      >
        Ver favoritos e anotações salvas
      </button>
    </>
  );

  if (props.compacta) {
    const tituloGaveta =
      gaveta === 'lista'
        ? estudo
          ? 'Ver marcas e notas'
          : 'Ver deste capítulo'
        : gaveta === 'ajuda'
          ? 'Ajuda'
          : `Ferramentas e opções · Modo ${estudo ? 'Estudo' : 'Simples'}`;
    return (
      <div
        ref={raizRef}
        data-dalet-annotation-bar="compacta"
        className="relative min-w-0"
      >
        <div
          role="toolbar"
          aria-label={`Ferramentas de anotações — Modo ${estudo ? 'Estudo' : 'Simples'}`}
          className="rounded-xl bg-[var(--dalet-annotation-bar-bg)] px-2 py-1.5 shadow-lg text-[var(--dalet-annotation-bar-text)]"
        >
          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              onClick={props.exitAnnotationMode}
              aria-label="Sair do modo de anotações"
              title="Voltar à leitura normal"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="arrow-left" size={17} />
              Voltar
            </button>
            <span
              aria-hidden="true"
              className="hidden max-w-[110px] shrink-0 truncate px-1 text-[12px] font-bold uppercase tracking-wide opacity-80 min-[480px]:block"
            >
              {props.livroNome} {props.capituloAtual}
            </span>
            <button
              type="button"
              onClick={() => {
                if (recolhida) {
                  setRecolhida(false);
                  abrirGaveta('opcoes');
                } else if (gaveta === 'opcoes') {
                  fecharGaveta();
                } else {
                  abrirGaveta('opcoes');
                }
              }}
              aria-haspopup="dialog"
              aria-expanded={gaveta === 'opcoes'}
              aria-label={`Ferramenta atual: ${ferramentaAtual.label}. Abrir ferramentas e opções`}
              title={`Ferramenta atual: ${ferramentaAtual.label} — toque para trocar e ver as opções`}
              className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-white/25 px-2 text-[13px] font-semibold cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name={ferramentaAtual.icon} size={17} />
              <span className="truncate">
                {ferramentaAtual.label}
                {ferramenta === 'range' && props.faixaInicio !== null
                  ? ` (${props.faixaInicio}→…)`
                  : ''}
              </span>
              <DaletIcon name="chevron-down" size={15} />
            </button>
            <button
              type="button"
              onClick={props.undoAnnotation}
              disabled={!props.canUndoAnnotation}
              aria-label="Desfazer"
              title="Desfazer a última marcação"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="undo" size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!recolhida) fecharGaveta();
                setRecolhida(!recolhida);
              }}
              aria-expanded={!recolhida}
              aria-label={
                recolhida
                  ? 'Expandir a barra de anotações'
                  : 'Recolher a barra de anotações — ver mais texto'
              }
              title={
                recolhida
                  ? 'Expandir a barra de anotações'
                  : 'Recolher a barra de anotações'
              }
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon
                name={recolhida ? 'chevron-down' : 'chevron-up'}
                size={19}
              />
            </button>
          </div>
          {!recolhida && coresCompactas}
        </div>

        {gaveta !== null && !recolhida && (
          <div
            role="dialog"
            aria-label={tituloGaveta}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-[40dvh] space-y-2 overflow-y-auto overflow-x-hidden overscroll-contain rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2 shadow-xl"
          >
            <div className="flex min-w-0 items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-[var(--dalet-ink)]">
                {tituloGaveta}
              </p>
              <button
                type="button"
                onClick={fecharGaveta}
                aria-label="Fechar e voltar ao texto"
                title="Fechar e voltar ao texto"
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="close" size={16} />
                Fechar
              </button>
            </div>
            {gaveta === 'opcoes' && (
              <>
                <p className="text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
                  {ajudaFerramenta} Cor atual: {corAtual?.label ?? ''}.
                  Fica neste aparelho, sem sincronização.
                </p>
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Ferramentas"
                >
                  {FERRAMENTAS.filter((f) => estudo || !f.estudo).map((f) =>
                    botaoFerramenta(f.id, f.label, f.icon, true),
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {botaoAcao(
                    'Desfazer',
                    'undo',
                    () => {
                      props.undoAnnotation();
                      fecharGaveta();
                    },
                    !props.canUndoAnnotation,
                    undefined,
                    true,
                  )}
                  {botaoAcao(
                    'Refazer',
                    'redo',
                    () => {
                      props.redoAnnotation();
                      fecharGaveta();
                    },
                    !props.canRedoAnnotation,
                    undefined,
                    true,
                  )}
                  {botaoAcao(
                    estudo ? 'Ver marcas e notas' : 'Ver deste capítulo',
                    'list-tree',
                    () => abrirGaveta('lista'),
                    false,
                    undefined,
                    true,
                  )}
                  {botaoAcao(
                    'Ajuda',
                    'more',
                    () => abrirGaveta('ajuda'),
                    false,
                    undefined,
                    true,
                  )}
                </div>
                {estudo && opcoesEstudo(true)}
              </>
            )}
            {gaveta === 'lista' && listaConteudo(true)}
            {gaveta === 'ajuda' && (
              <div className="space-y-1.5 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">
                {ajudaConteudo}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  /* Computador com altura de sobra: barra rica, como estava. */
  return (
    <div
      ref={raizRef}
      data-dalet-annotation-bar="rica"
      className="sticky top-2 z-30 max-h-[calc(100dvh-176px)] space-y-1.5 overflow-y-auto overflow-x-hidden overscroll-contain"
    >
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
        {coresRicas}
        {estudo && opcoesEstudo(false)}
        <p className="text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
          {ajudaFerramenta} Fica neste aparelho, sem sincronização.
        </p>
      </div>

      {listaAberta && (
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 space-y-2">
          {listaConteudo(false)}
        </div>
      )}

      {props.annotationHelpOpen && (
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)] space-y-1.5">
          {ajudaConteudo}
        </div>
      )}
    </div>
  );
}
