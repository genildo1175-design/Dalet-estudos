import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import {
  consumirRetornoRevista,
  guardarEstadoRevista,
  rolarParaAncoraRevista,
  rolarParaPontoExatoRevista,
} from '../components/retornoRevista';
import { CabecalhoRevista } from '../ui';
import {
  LETRAS_NOMES,
  NOMES_AMOSTRA,
  ROTULO_TIPO_NOME,
  buscarNomes,
  letraDoVerbete,
  type TipoNome,
} from './nomesData';
import {
  VerbeteNomeCompleto,
  type NomesHostBridge,
} from './NomeVerbeteCompleto';
import {
  NomesNoCapitulo,
  type CapituloAtualNomes,
} from './NomesNoCapitulo';
import {
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';

export type { NomesHostBridge };
export type { CapituloAtualNomes };

/**
 * DALET | NOMES — Dicionário de Nomes Bíblicos.
 * Redesign pedido por Genildo em 21 dez 2026: sem banner verde
 * grande; ao abrir, só os nomes, como dicionário digital — índice
 * A–Z, busca com ou sem acento e filtro por tipo, sem significado
 * na lista. Tocar num nome abre o verbete completo (o mesmo
 * componente da folha sobre o texto bíblico, sem duplicar); voltar
 * devolve a lista no ponto exato, com letra, busca e filtro como
 * estavam. Vale igual na página inteira (História → Nomes
 * bíblicos) e no painel do Workspace, que monta este mesmo módulo.
 *
 * Cobertura honesta na própria tela: verbetes da fonte de
 * Hitchcock (1869/1874, domínio público, mais de 2.500 nomes),
 * fechamento dos nomes com forma portuguesa segura; remissões, variantes e nomes inseguros da fonte ficaram fora, declarados na tela.
 */

const CHAVE_ESTADO = 'dalet-nomes-estado-v1';
type FiltroTipo = TipoNome | 'todos';

function textoSalvo(
  estado: Record<string, unknown> | undefined,
  chave: string,
): string | null {
  const valor = estado?.[chave];
  return typeof valor === 'string' ? valor : null;
}

function tipoSalvo(
  estado: Record<string, unknown> | undefined,
): FiltroTipo | null {
  const valor = textoSalvo(estado, 'tipo');
  return valor === 'todos' ||
    valor === 'pessoa' ||
    valor === 'lugar' ||
    valor === 'povo' ||
    valor === 'outro'
    ? valor
    : null;
}

/** Quem rola de verdade aqui: a área central na página inteira, o
 *  contêiner do painel no Workspace. */
function contenedorDeRolagem(raiz: HTMLElement | null): HTMLElement | null {
  let atual = raiz?.parentElement ?? null;
  while (atual) {
    const estilo = window.getComputedStyle(atual);
    if (
      (estilo.overflowY === 'auto' || estilo.overflowY === 'scroll') &&
      atual.scrollHeight > atual.clientHeight
    ) {
      return atual;
    }
    atual = atual.parentElement;
  }
  return document.getElementById('dalet-workspace');
}

export function NomesWorkspaceView({
  hostBridge,
  initialNomeId,
  destinoRequestNonce,
  capituloAtual,
}: {
  hostBridge: NomesHostBridge;
  /** Pedido da busca universal ou da semente do painel: abrir o verbete exato. */
  initialNomeId?: string | null;
  destinoRequestNonce?: number;
  /**
   * Capítulo em leitura quando a vista está no painel do
   * Workspace: a faixa de nomes acompanha a leitura e muda com
   * o contexto do painel. Na página inteira não vem — lá quem
   * mostra a faixa é o próprio Leitor, acima do texto.
   */
  capituloAtual?: CapituloAtualNomes & {
    onIrVersiculo: (verse: number) => void;
  };
}) {
  const [letra, setLetra] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState<FiltroTipo>('todos');
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [versiculosCapitulo, setVersiculosCapitulo] = useState<
    { number: number; text: string }[] | null
  >(null);
  const [erroCapitulo, setErroCapitulo] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);
  const pontoDaListaRef = useRef<{ el: HTMLElement; top: number } | null>(
    null,
  );
  const rolarAoAbrirRef = useRef(false);
  const retornoTratadoRef = useRef(false);

  useEffect(() => {
    guardarEstadoRevista(CHAVE_ESTADO, { letra, busca, tipo, abertoId });
  }, [letra, busca, tipo, abertoId]);

  // Retorno do Leitor: restaura letra, busca, filtro, verbete e rolagem.
  useEffect(() => {
    if (retornoTratadoRef.current) return;
    retornoTratadoRef.current = true;
    const retorno = consumirRetornoRevista('dicionario-nomes');
    if (!retorno) return;
    const estado = retorno.estado;
    setLetra(textoSalvo(estado, 'letra'));
    setBusca(textoSalvo(estado, 'busca') ?? '');
    const tipoRestaurado = tipoSalvo(estado);
    if (tipoRestaurado) setTipo(tipoRestaurado);
    setAbertoId(textoSalvo(estado, 'abertoId'));
    rolarParaPontoExatoRevista(retorno.scrollTop);
    // Só na abertura da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Painel acompanhando a leitura: o texto do capítulo vem do
  // mesmo serviço do Leitor (cache compartilhado, sem base
  // duplicada) e a faixa muda quando o contexto do painel muda.
  const chaveCapitulo = capituloAtual
    ? `${capituloAtual.translationId}:${capituloAtual.bookId}:${capituloAtual.chapter}`
    : null;
  useEffect(() => {
    if (!capituloAtual || !chaveCapitulo) return;
    let vivo = true;
    setVersiculosCapitulo(null);
    setErroCapitulo(false);
    getBiblicalTextService()
      .getChapterVerses(
        capituloAtual.bookId,
        capituloAtual.chapter,
        capituloAtual.translationId as BibleTranslationId,
      )
      .then((resultado) => {
        if (!vivo) return;
        setVersiculosCapitulo(
          resultado.verses.map((verse) => ({
            number: verse.verseNumber,
            text: verse.text,
          })),
        );
      })
      .catch(() => {
        if (vivo) setErroCapitulo(true);
      });
    return () => {
      vivo = false;
    };
    // Só quando o capítulo do contexto muda de verdade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveCapitulo]);

  // Busca universal / semente do painel: abre o verbete pedido, na letra dele.
  useEffect(() => {
    if (!initialNomeId) return;
    const verbete = NOMES_AMOSTRA.find((item) => item.id === initialNomeId);
    if (!verbete) return;
    pontoDaListaRef.current = null;
    rolarAoAbrirRef.current = true;
    setLetra(letraDoVerbete(verbete));
    setBusca('');
    setTipo('todos');
    setAbertoId(verbete.id);
  }, [initialNomeId, destinoRequestNonce]);

  // Abrir verbete pelo toque: o detalhe nasce no topo da vista,
  // sem arrastar a rolagem da lista junto.
  useEffect(() => {
    if (!abertoId || !rolarAoAbrirRef.current) return;
    rolarAoAbrirRef.current = false;
    requestAnimationFrame(() => {
      raizRef.current?.scrollIntoView({ block: 'start' });
    });
  }, [abertoId]);

  const contagemPorLetra = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const verbete of NOMES_AMOSTRA) {
      const l = letraDoVerbete(verbete);
      mapa.set(l, (mapa.get(l) ?? 0) + 1);
    }
    return mapa;
  }, []);

  const resultados = useMemo(() => {
    let lista = buscarNomes(busca);
    if (letra) lista = lista.filter((verbete) => letraDoVerbete(verbete) === letra);
    if (tipo !== 'todos') lista = lista.filter((verbete) => verbete.tipo === tipo);
    return [...lista].sort((a, b) => a.nomePt.localeCompare(b.nomePt, 'pt-BR'));
  }, [busca, letra, tipo]);

  const grupos = useMemo(() => {
    const mapa = new Map<string, typeof resultados>();
    for (const verbete of resultados) {
      const l = letraDoVerbete(verbete);
      const grupo = mapa.get(l) ?? [];
      grupo.push(verbete);
      mapa.set(l, grupo);
    }
    return [...mapa.entries()];
  }, [resultados]);

  const verbeteAberto =
    NOMES_AMOSTRA.find((item) => item.id === abertoId) ?? null;
  const indiceAberto = verbeteAberto
    ? resultados.findIndex((item) => item.id === verbeteAberto.id)
    : -1;
  const anterior = indiceAberto > 0 ? resultados[indiceAberto - 1] : null;
  const proximo =
    indiceAberto >= 0 && indiceAberto < resultados.length - 1
      ? resultados[indiceAberto + 1]
      : null;

  const abrirVerbete = (id: string) => {
    const contenedor = contenedorDeRolagem(raizRef.current);
    if (contenedor && !abertoId) {
      pontoDaListaRef.current = { el: contenedor, top: contenedor.scrollTop };
    }
    rolarAoAbrirRef.current = true;
    setAbertoId(id);
  };

  const voltarAosNomes = () => {
    const ponto = pontoDaListaRef.current;
    pontoDaListaRef.current = null;
    setAbertoId(null);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (ponto) {
          if (ponto.el.id === 'dalet-workspace') {
            rolarParaPontoExatoRevista(ponto.top);
          } else {
            ponto.el.scrollTop = ponto.top;
          }
        } else {
          raizRef.current?.scrollIntoView({ block: 'start' });
        }
      }),
    );
  };

  const secoes = useMemo(
    () => [
      { id: 'nomes-sumario', titulo: 'Sumário' },
      { id: 'nomes-indice', titulo: 'Índice A–Z e busca' },
      { id: 'nomes-lista', titulo: 'Nomes' },
      { id: 'nomes-fonte', titulo: 'Fonte, cobertura e limites' },
    ],
    [],
  );

  return (
    <div
      ref={raizRef}
      className="mx-auto w-full max-w-[1440px] space-y-4 px-4 py-3 sm:px-5 sm:py-4 lg:px-6"
    >
      {capituloAtual ? (
        <NomesNoCapitulo
          rotuloCapitulo={`${capituloAtual.bookName} ${capituloAtual.chapter}`}
          versiculos={versiculosCapitulo}
          erro={erroCapitulo}
          versiculoFoco={capituloAtual.verse}
          onAbrirVerbete={abrirVerbete}
          onIrVersiculo={capituloAtual.onIrVersiculo}
        />
      ) : null}
      {verbeteAberto ? (
        <>
          <button
            type="button"
            data-sem-retorno
            onClick={voltarAosNomes}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-bold text-[var(--dalet-ink)]"
          >
            <ArrowLeft size={17} />
            Voltar aos nomes
          </button>
          <div id="nomes-verbete" className="mx-auto w-full max-w-3xl">
            <VerbeteNomeCompleto
              verbete={verbeteAberto}
              hostBridge={hostBridge}
            />
            {anterior || proximo ? (
              <div className="mt-3 flex items-center justify-between gap-2">
                {anterior ? (
                  <button
                    type="button"
                    data-sem-retorno
                    onClick={() => abrirVerbete(anterior.id)}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 text-sm font-bold text-[var(--dalet-ink)]"
                  >
                    <ChevronLeft size={17} />
                    {anterior.nomePt}
                  </button>
                ) : (
                  <span />
                )}
                {proximo ? (
                  <button
                    type="button"
                    data-sem-retorno
                    onClick={() => abrirVerbete(proximo.id)}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 text-sm font-bold text-[var(--dalet-ink)]"
                  >
                    {proximo.nomePt}
                    <ChevronRight size={17} />
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <NavegacaoEditorialRevista
            rotulo="DALET | NOMES"
            sumarioId="nomes-sumario"
            secoes={secoes}
            moduleId="dicionario-nomes"
            capturarEstado={() => ({ letra, busca, tipo, abertoId })}
            restaurarEstado={(estado) => {
              setLetra(textoSalvo(estado, 'letra'));
              setBusca(textoSalvo(estado, 'busca') ?? '');
              const tipoRestaurado = tipoSalvo(estado);
              if (tipoRestaurado) setTipo(tipoRestaurado);
              setAbertoId(textoSalvo(estado, 'abertoId'));
            }}
          />

          {/* Padrão revista Genealogias (22 dez 2026): barra escura
              (acima, com o retorno ao ponto de leitura), linha,
              manchete DALET | NOMES, linha, painel numerado e o
              assunto. Margem ampla única já era a da página. */}
          <CabecalhoRevista
            titulo="DALET | NOMES"
            chamada={`${NOMES_AMOSTRA.length} verbetes · ${contagemPorLetra.size} letras com verbete · tradução por IA, não revisada. Toque num nome para abrir o verbete completo; a busca aceita com ou sem acento e também acha pelo nome na fonte e pelo significado.`}
          />

          <div
            id="nomes-sumario"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]"
          >
            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
                DALET | NOMES · sumário
              </p>
              <h2 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
                Dicionário de Nomes Bíblicos
              </h2>
              <ol className="mt-3 divide-y divide-white/10">
                {secoes.slice(1).map((secao, indice) => (
                  <li key={secao.id}>
                    <button
                      type="button"
                      onClick={() => rolarParaAncoraRevista(secao.id)}
                      className="grid w-full grid-cols-[44px_1fr_auto] items-baseline gap-3 px-2 py-3 text-left cursor-pointer hover:bg-white/5"
                    >
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                        {secao.titulo}
                      </span>
                      <span aria-hidden="true" className="text-[#DFB85C]">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <header id="nomes-indice" className="scroll-mt-24">

            <div className="relative mt-3">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dalet-ink-muted)]"
              />
              <input
                type="search"
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                placeholder="Buscar nome…"
                aria-label="Buscar nome"
                className="w-full rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-3 pl-11 pr-11 text-base text-[var(--dalet-ink)] outline-none focus:border-[#A6843E]"
              />
              {busca ? (
                <button
                  type="button"
                  onClick={() => setBusca('')}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--dalet-ink-muted)]"
                >
                  <X size={18} />
                </button>
              ) : null}
            </div>

            <div
              className="mt-3 flex flex-wrap gap-1.5"
              role="group"
              aria-label="Letras de A a Z"
            >
              <button
                type="button"
                onClick={() => setLetra(null)}
                aria-pressed={letra === null}
                className={`min-h-[40px] rounded-full px-3 py-1.5 text-sm font-bold ${
                  letra === null
                    ? 'bg-[#3E4F35] text-[#F5EFE0]'
                    : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
                }`}
              >
                Todas
              </button>
              {LETRAS_NOMES.map((l) => {
                const total = contagemPorLetra.get(l) ?? 0;
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLetra(letra === l ? null : l)}
                    aria-pressed={letra === l}
                    aria-label={`Letra ${l}, ${total} verbete${total === 1 ? '' : 's'} nesta edição`}
                    className={`min-h-[40px] rounded-full px-2.5 py-1.5 text-sm font-bold ${
                      letra === l
                        ? 'bg-[#3E4F35] text-[#F5EFE0]'
                        : total === 0
                          ? 'border border-dashed border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] opacity-60'
                          : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
                    }`}
                  >
                    {l}
                    {total > 0 ? (
                      <span className="ml-1 text-[10px]">{total}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div
              className="mt-3 flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Tipo de nome"
            >
              {(['todos', 'pessoa', 'lugar', 'povo', 'outro'] as FiltroTipo[]).map(
                (opcao) => (
                  <button
                    key={opcao}
                    type="button"
                    onClick={() => setTipo(opcao)}
                    aria-pressed={tipo === opcao}
                    className={`min-h-[40px] rounded-full px-3 py-1.5 text-sm font-bold ${
                      tipo === opcao
                        ? 'bg-[#A6843E] text-white'
                        : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
                    }`}
                  >
                    {opcao === 'todos'
                      ? 'Todos os tipos'
                      : ROTULO_TIPO_NOME[opcao]}
                  </button>
                ),
              )}
            </div>
          </header>

          <section id="nomes-lista" aria-live="polite" className="scroll-mt-24">
            <p className="mb-2 text-sm font-semibold text-[var(--dalet-ink-muted)]">
              {resultados.length} nome{resultados.length === 1 ? '' : 's'}
              {letra ? ` na letra ${letra}` : ''}
              {busca ? ` para “${busca}”` : ''}
            </p>
            {resultados.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 text-center text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                Nenhum verbete nesta edição para esse recorte. A fonte reúne
                mais de 2.500 nomes contando remissões e variantes; esta
                edição traz {NOMES_AMOSTRA.length} verbetes, todos os de
                nome português seguro e referência conferida.
              </div>
            ) : (
              grupos.map(([l, verbetes]) => (
                <div key={l} className="mb-4">
                  <h2 className="mb-1.5 flex items-baseline gap-2 text-lg font-bold text-[var(--dalet-ink)]">
                    {l}
                    <span className="text-xs font-semibold text-[var(--dalet-ink-muted)]">
                      {verbetes.length} nome{verbetes.length === 1 ? '' : 's'}
                    </span>
                  </h2>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-1.5">
                    {verbetes.map((verbete) => (
                      <button
                        key={verbete.id}
                        type="button"
                        data-sem-retorno
                        onClick={() => abrirVerbete(verbete.id)}
                        aria-label={`Abrir o verbete de ${verbete.nomePt}`}
                        className="min-h-[44px] break-words rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2.5 text-left text-[15px] font-semibold text-[var(--dalet-ink)] transition-colors hover:border-[#A6843E]/70 hover:bg-[#A6843E]/10"
                      >
                        {verbete.nomePt}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>

          <section
            id="nomes-fonte"
            className="scroll-mt-24 rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-sm leading-relaxed text-[var(--dalet-ink-muted)] sm:p-6"
          >
            <h2 className="text-lg font-bold text-[var(--dalet-ink)]">
              Fonte, cobertura e limites
            </h2>
            <p className="mt-2">
              Fonte: Roswell D. Hitchcock, “An Interpreting Dictionary of
              Scripture Proper Names”, em{' '}
              <em>
                Hitchcock&apos;s New and Complete Analysis of the Holy Bible
              </em>{' '}
              (Nova York: A. J. Johnson, 1874, c.1869, pp. 1104–1113). Texto
              eletrônico da Christian Classics Ethereal Library, declarado em
              domínio público na própria fonte. A fonte reúne mais de 2.500
              nomes e avisa que alguns nomes hebraicos de significado incerto
              ficaram de fora dela.
            </p>
            <p className="mt-2">
              Esta edição traz {NOMES_AMOSTRA.length} verbetes verificados em{' '}
              {contagemPorLetra.size} letras, de A a Z — K, W, X e Y não têm
              verbete em português nesta edição. É o fechamento da fonte:
              todos os nomes com forma portuguesa segura e referência
              conferida estão aqui; ficaram fora as remissões da fonte,
              variantes de verbete já existente, nomes sem forma
              portuguesa segura e colisões com palavra comum. O significado em português é tradução por
              IA, não revisada; o original hebraico ou grego e o número
              Strong só aparecem onde a correspondência é segura, e a
              contagem de ocorrências fica no verbete Strong, medido na base
              do aplicativo. Onde a etimologia é debatida, o verbete declara.
            </p>
            <p className="mt-2">
              Para ir além do significado: a ficha da pessoa está em
              Personagens, a linhagem em Genealogias, o povo em Povos e o
              lugar no Atlas — cada verbete aponta para lá quando o destino
              já existe, sem repetir o conteúdo.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
