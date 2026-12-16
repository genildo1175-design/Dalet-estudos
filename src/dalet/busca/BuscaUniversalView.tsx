/**
 * Tela da busca universal: campo grande já focado, sugestões,
 * recentes do aparelho, chips por área e resultados agrupados com
 * o caminho visível de cada um. Usada na folha da lupa, no Leitor e
 * na página Descobrir — a mesma busca em todo lugar.
 *
 * Separação honesta: "Nas bases do Dalet" é fato com caminho; a IA
 * só entra pelo botão explícito e mora no Assistente, com selo.
 *
 * Busca por modo (lote 4 do Modo Simples): no Estudo, completa
 * como sempre; no simples só abre destino simples e o resultado
 * avançado aparece agrupado em "No Modo Estudo", como convite
 * honesto — ativar pelo convite abre o destino exato, sem baixar
 * nem montar o módulo avançado antes disso. Quem classifica cada
 * destino é o contrato do core (core/modoApp.ts), lendo a
 * declaração `modos` do registro; esta tela não decide sozinha.
 */

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Clock, Compass, Search, Sparkles, X } from 'lucide-react';
import {
  grupoBuscaVisivelNoModo,
  recursosBuscaDoModo,
  separarResultadosBuscaDoModo,
  useModoApp,
} from '../core/modoApp';
import { DALET_MODULES } from '../core/modulesRegistry';
import {
  buscarUniversal,
  carregarRecentes,
  limparRecentes,
  maisVersiculos,
  registrarRecente,
  sugerirBusca,
  type BuscaChip,
} from './buscaUniversalService';
import { BUSCA_GRUPOS, type BuscaDestino, type BuscaResposta, type BuscaResultado } from './buscaTipos';

const CHIPS: Array<{ id: BuscaChip; rotulo: string }> = [
  { id: 'tudo', rotulo: 'Tudo' },
  ...BUSCA_GRUPOS.map((grupo) => ({
    id: grupo.id as BuscaChip,
    rotulo:
      grupo.id === 'biblia'
        ? 'Bíblia'
        : grupo.id === 'original'
          ? 'Original'
          : grupo.id === 'pessoas'
            ? 'Pessoas'
            : grupo.rotulo,
  })),
];

const MOSTRAR_POR_GRUPO = 8;

export interface BuscaUniversalViewProps {
  consultaInicial?: string;
  autoFocus?: boolean;
  /** Abre o destino exato; quem chama fecha a folha/navega. */
  onAbrirDestino: (destino: BuscaDestino, resultado: BuscaResultado) => void;
  /** Botão explícito de IA (Assistente com a pergunta preenchida). */
  onPerguntarIA: (consulta: string) => void;
  /** "Ver todos" especializado (Pesquisa Avançada/Dicionário). */
  onVerTodosEspecializado?: (chip: BuscaChip, consulta: string) => void;
  /** Avisa a página quando há consulta (Descobrir esconde as abas). */
  onConsultaChange?: (consulta: string) => void;
}

export function BuscaUniversalView({
  consultaInicial = '',
  autoFocus = true,
  onAbrirDestino,
  onPerguntarIA,
  onVerTodosEspecializado,
  onConsultaChange,
}: BuscaUniversalViewProps) {
  const [consulta, setConsulta] = useState(consultaInicial);
  const [chip, setChip] = useState<BuscaChip>('tudo');
  const [resposta, setResposta] = useState<BuscaResposta | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [recentes, setRecentes] = useState<string[]>(() => carregarRecentes());
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());
  const [conviteExpandido, setConviteExpandido] = useState(false);
  const [versiculosExtras, setVersiculosExtras] = useState<BuscaResultado[]>([]);
  const { modo, setModo } = useModoApp();
  const simples = modo === 'simples';
  const recursosBusca = recursosBuscaDoModo(modo);
  const chipsDoModo = CHIPS.filter(
    (item) => item.id === 'tudo' || grupoBuscaVisivelNoModo(item.id, modo),
  );
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [semMaisVersiculos, setSemMaisVersiculos] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sequenciaRef = useRef(0);

  useEffect(() => {
    onConsultaChange?.(consulta);
  }, [consulta, onConsultaChange]);

  // Trocar para o simples com um chip só-estudo ativo (Original,
  // Lugares, Comentários) volta para "Tudo": o resultado avançado
  // continua visível, agrupado no convite, sem chip técnico.
  useEffect(() => {
    if (chip !== 'tudo' && !grupoBuscaVisivelNoModo(chip, modo)) {
      setChip('tudo');
    }
  }, [chip, modo]);

  useEffect(() => {
    if (autoFocus) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [autoFocus]);

  useEffect(() => {
    const limpa = consulta.trim();
    abortRef.current?.abort();
    setExpandidos(new Set());
    setConviteExpandido(false);
    setVersiculosExtras([]);
    setSemMaisVersiculos(false);
    if (limpa.length < 2) {
      setResposta(null);
      setBuscando(false);
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    const sequencia = ++sequenciaRef.current;
    setBuscando(true);
    const timer = window.setTimeout(() => {
      void buscarUniversal(limpa, {
        chip,
        signal: controller.signal,
        onProgresso: (parcial) => {
          if (sequencia === sequenciaRef.current) setResposta(parcial);
        },
      })
        .then((final) => {
          if (sequencia !== sequenciaRef.current) return;
          setResposta(final);
          setBuscando(false);
        })
        .catch(() => {
          if (sequencia === sequenciaRef.current) setBuscando(false);
        });
    }, 400);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [consulta, chip]);

  const sugestoes = useMemo(
    () => (consulta.trim().length >= 2 ? sugerirBusca(consulta) : []),
    [consulta, resposta],
  );

  const abrir = (resultado: BuscaResultado) => {
    setRecentes(registrarRecente(consulta));
    onAbrirDestino(resultado.destino, resultado);
  };

  // Convite ao Estudo: ativar pelo resultado avançado troca o modo
  // (salvo no aparelho) e abre o destino exato que a busca achou.
  // Antes do toque, nenhum módulo avançado baixa nem monta.
  const abrirPeloConvite = (resultado: BuscaResultado) => {
    setRecentes(registrarRecente(consulta));
    setModo('estudo');
    onAbrirDestino(resultado.destino, resultado);
  };

  // Separação por modo de todos os resultados já chegados,
  // incluindo os versículos extras paginados (destino simples).
  const separados = useMemo(() => {
    const todos = (resposta?.grupos ?? []).flatMap((grupo) =>
      grupo.grupo.id === 'biblia'
        ? [...grupo.resultados, ...versiculosExtras]
        : grupo.resultados,
    );
    return separarResultadosBuscaDoModo(todos, DALET_MODULES, modo);
  }, [resposta, versiculosExtras, modo]);

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    // Enter abre o primeiro resultado que abre neste modo; nunca
    // ativa o Estudo sozinho — isso é toque explícito no convite.
    const primeiro = separados.abrem[0];
    if (primeiro) abrir(primeiro);
    else if (separados.conviteEstudo.length > 0) setConviteExpandido(true);
  };

  const carregarMaisVersiculos = async () => {
    if (carregandoMais) return;
    setCarregandoMais(true);
    const controller = new AbortController();
    try {
      const grupoBiblia = resposta?.grupos.find((g) => g.grupo.id === 'biblia');
      const jaTem = (grupoBiblia?.resultados.length ?? 0) + versiculosExtras.length;
      const pagina = await maisVersiculos(
        consulta,
        Math.ceil(jaTem / 2),
        controller.signal,
      );
      setVersiculosExtras((atuais) => {
        const ids = new Set(atuais.map((r) => r.id));
        return [...atuais, ...pagina.resultados.filter((r) => !ids.has(r.id))];
      });
      if (!pagina.temMais || pagina.resultados.length === 0) {
        setSemMaisVersiculos(true);
      }
    } catch {
      setSemMaisVersiculos(true);
    } finally {
      setCarregandoMais(false);
    }
  };

  const buscandoTexto = consulta.trim().length >= 2;
  const total = resposta?.totalResultados ?? 0;
  const poucosResultados =
    buscandoTexto &&
    !buscando &&
    (simples ? separados.abrem.length <= 3 : total <= 3);

  return (
    <div className="min-w-0 space-y-4">
      <form onSubmit={enviar} role="search" aria-label="Buscar em todo o Dalet">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[var(--dalet-ink-subtle)]"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="search"
            value={consulta}
            onChange={(event) => setConsulta(event.target.value)}
            placeholder={
              simples
                ? 'Palavra, passagem, pessoa, leitura… Ex.: graça · Romanos 8:1'
                : 'Palavra, assunto, pessoa, lugar, Jo 3:16, H7225…'
            }
            aria-label="Buscar em todo o Dalet Estudos"
            autoComplete="off"
            enterKeyHint="search"
            className="min-h-[56px] w-full min-w-0 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] pr-12 pl-12 text-base text-[var(--dalet-ink)] shadow-sm outline-none placeholder:text-[var(--dalet-ink-subtle)] focus:border-[var(--dalet-gold-600)] focus:ring-2 focus:ring-[var(--dalet-gold-300)]"
          />
          {consulta && (
            <button
              type="button"
              onClick={() => setConsulta('')}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-black/5"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </form>

      <div
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Áreas da busca"
      >
        {chipsDoModo.map((item) => {
          const ativo = chip === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={ativo}
              onClick={() => setChip(item.id)}
              className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                ativo
                  ? 'bg-[var(--dalet-olive-900)] text-white'
                  : 'bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] border border-[var(--dalet-border)]'
              }`}
            >
              {item.rotulo}
            </button>
          );
        })}
      </div>

      {!buscandoTexto && recentes.length > 0 && (
        <section aria-label="Buscas recentes" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--dalet-ink-muted)]">
              Recentes neste aparelho
            </h3>
            <button
              type="button"
              onClick={() => {
                limparRecentes();
                setRecentes([]);
              }}
              className="min-h-[36px] text-sm font-semibold text-[var(--dalet-olive-900)] underline underline-offset-4"
            >
              Limpar
            </button>
          </div>
          <ul className="divide-y divide-[var(--dalet-border)]">
            {recentes.map((recente) => (
              <li key={recente}>
                <button
                  type="button"
                  onClick={() => setConsulta(recente)}
                  className="flex min-h-[48px] w-full items-center gap-3 text-left text-base text-[var(--dalet-ink)]"
                >
                  <Clock className="h-4 w-4 shrink-0 text-[var(--dalet-ink-subtle)]" aria-hidden />
                  <span className="min-w-0 truncate">{recente}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!buscandoTexto && (
        <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          {simples
            ? 'Busque uma palavra, uma passagem como Romanos 8:1, uma pessoa ou uma leitura da Biblioteca. O que fica no Modo Estudo aparece agrupado no fim dos resultados, sem esconder que existe.'
            : 'Busca em tudo que já existe no Dalet: Bíblia ARC e CVC, original hebraico e grego, personagens, povos, lugares do Atlas, Biblioteca, comentários clássicos, cronologia, festas, símbolos e suas notas. Cada resultado mostra o caminho de onde mora.'}
        </p>
      )}

      {buscandoTexto && sugestoes.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Sugestões">
          {sugestoes.map((sugestao) => (
            <button
              key={sugestao}
              type="button"
              onClick={() => setConsulta(sugestao)}
              className="min-h-[40px] rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 text-sm text-[var(--dalet-ink)]"
            >
              {sugestao}
            </button>
          ))}
        </div>
      )}

      {buscandoTexto && (
        <div aria-live="polite" className="min-w-0 space-y-6">
          <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
            {buscando
              ? 'Buscando nas bases do Dalet…'
              : total > 0
                ? simples && separados.conviteEstudo.length > 0
                  ? `${separados.abrem.length} ${separados.abrem.length === 1 ? 'resultado para abrir agora' : 'resultados para abrir agora'} e ${separados.conviteEstudo.length} no Modo Estudo para “${consulta.trim()}”`
                  : `${total} ${total === 1 ? 'resultado' : 'resultados'} nas bases do Dalet para “${consulta.trim()}”`
                : `Nada nas bases do Dalet para “${consulta.trim()}”`}
          </p>

          {resposta && resposta.fontes.indice === 'erro' && (
            <p className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
              O acervo do aplicativo não carregou agora; os resultados abaixo
              podem estar incompletos.
            </p>
          )}
          {resposta &&
            (resposta.fontes.biblia === 'erro' ||
              resposta.fontes.original === 'erro') && (
              <p className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
                Parte da base na nuvem não respondeu agora
                {resposta.fontes.biblia === 'erro' ? ' (texto bíblico)' : ''}
                {resposta.fontes.original === 'erro' ? ' (original)' : ''}. O
                que está abaixo é o que foi encontrado de verdade.
              </p>
            )}

          {resposta?.grupos.map(({ grupo, resultados, temMais }) => {
            const expandido = expandidos.has(grupo.id);
            const doGrupo =
              grupo.id === 'biblia'
                ? [...resultados, ...versiculosExtras]
                : resultados;
            // No simples, o grupo mostra só o que abre agora; o
            // avançado do grupo vai para o convite agrupado abaixo.
            const todos = separarResultadosBuscaDoModo(
              doGrupo,
              DALET_MODULES,
              modo,
            ).abrem;
            if (todos.length === 0) return null;
            const visiveis = expandido
              ? todos
              : todos.slice(0, MOSTRAR_POR_GRUPO);
            return (
              <section key={grupo.id} aria-label={grupo.rotulo} className="space-y-2">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                    {grupo.rotulo}
                  </h3>
                  <span className="text-xs text-[var(--dalet-ink-subtle)]">
                    {todos.length}
                    {temMais && grupo.id === 'biblia' && !semMaisVersiculos ? '+' : ''}{' '}
                    {todos.length === 1 ? 'resultado' : 'resultados'}
                  </span>
                </div>
                <ul className="divide-y divide-[var(--dalet-border)] rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                  {visiveis.map((resultado) => (
                    <li key={resultado.id}>
                      <button
                        type="button"
                        onClick={() => abrir(resultado)}
                        className="flex min-h-[56px] w-full min-w-0 items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-black/[0.03] active:bg-black/[0.05]"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base font-semibold text-[var(--dalet-ink)]">
                            {resultado.titulo}
                          </span>
                          {resultado.subtitulo && (
                            <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-[var(--dalet-ink-muted)]">
                              {resultado.subtitulo}
                            </span>
                          )}
                          <span className="mt-1 block truncate text-xs font-medium text-[var(--dalet-gold-700)]">
                            {resultado.caminho.join(' › ')}
                            {resultado.selo ? ` · ${resultado.selo}` : ''}
                          </span>
                        </span>
                        <ArrowRight
                          className="mt-1 h-4 w-4 shrink-0 text-[var(--dalet-ink-subtle)]"
                          aria-hidden
                        />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  {!expandido && todos.length > MOSTRAR_POR_GRUPO && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandidos((atuais) => new Set(atuais).add(grupo.id))
                      }
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-olive-950)]"
                    >
                      Ver todos os {todos.length}
                    </button>
                  )}
                  {grupo.id === 'biblia' && temMais && !semMaisVersiculos && (
                    <button
                      type="button"
                      disabled={carregandoMais}
                      onClick={() => void carregarMaisVersiculos()}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-olive-950)] disabled:opacity-60"
                    >
                      {carregandoMais ? 'Carregando…' : 'Carregar mais versículos'}
                    </button>
                  )}
                  {recursosBusca.verTodosEspecializado &&
                    onVerTodosEspecializado &&
                    (grupo.id === 'biblia' || grupo.id === 'original') && (
                      <button
                        type="button"
                        onClick={() => {
                          setRecentes(registrarRecente(consulta));
                          onVerTodosEspecializado(grupo.id, consulta.trim());
                        }}
                        className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-olive-950)]"
                      >
                        {grupo.id === 'biblia'
                          ? 'Filtrar na Pesquisa Avançada'
                          : 'Abrir no Dicionário Strong'}
                      </button>
                    )}
                </div>
              </section>
            );
          })}

          {recursosBusca.conviteEstudo &&
            separados.conviteEstudo.length > 0 && (
              <section aria-label="No Modo Estudo" className="space-y-2">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                    No Modo Estudo
                  </h3>
                  <span className="text-xs text-[var(--dalet-ink-subtle)]">
                    {separados.conviteEstudo.length}{' '}
                    {separados.conviteEstudo.length === 1
                      ? 'resultado avançado'
                      : 'resultados avançados'}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  Isto também existe no Dalet e fica nas ferramentas de
                  estudo — original e Strong, Atlas, comentários,
                  cronologia e outras. Ativar o Modo Estudo abre o
                  resultado exato e fica salvo neste aparelho; você pode
                  voltar ao simples quando quiser.
                </p>
                <ul className="divide-y divide-[var(--dalet-border)] rounded-3xl border border-dashed border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)]">
                  {(conviteExpandido
                    ? separados.conviteEstudo
                    : separados.conviteEstudo.slice(0, MOSTRAR_POR_GRUPO)
                  ).map((resultado) => (
                    <li key={resultado.id}>
                      <button
                        type="button"
                        onClick={() => abrirPeloConvite(resultado)}
                        aria-label={`Ativar o Modo Estudo e abrir ${resultado.titulo}`}
                        className="flex min-h-[56px] w-full min-w-0 items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-black/[0.03] active:bg-black/[0.05]"
                      >
                        <Compass
                          className="mt-1 h-4 w-4 shrink-0 text-[var(--dalet-gold-700)]"
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base font-semibold text-[var(--dalet-ink)]">
                            {resultado.titulo}
                          </span>
                          {resultado.subtitulo && (
                            <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-[var(--dalet-ink-muted)]">
                              {resultado.subtitulo}
                            </span>
                          )}
                          <span className="mt-1 block truncate text-xs font-medium text-[var(--dalet-gold-700)]">
                            {resultado.caminho.join(' › ')}
                            {resultado.selo ? ` · ${resultado.selo}` : ''}
                          </span>
                          <span className="mt-1 block text-xs font-semibold text-[var(--dalet-olive-900)]">
                            Ativar o Modo Estudo e abrir →
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {!conviteExpandido &&
                  separados.conviteEstudo.length > MOSTRAR_POR_GRUPO && (
                    <button
                      type="button"
                      onClick={() => setConviteExpandido(true)}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-olive-950)]"
                    >
                      Ver todos os {separados.conviteEstudo.length} do Modo
                      Estudo
                    </button>
                  )}
              </section>
            )}

          {!buscando && (
            <div className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
              <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
                {total === 0
                  ? 'Isso não foi encontrado nas bases do Dalet. Pode ser palavra fora do texto bíblico, assunto ainda sem verbete ou grafia diferente. A IA pode explicar a relação com a Bíblia a partir das bases, com fontes e selo — sem inventar versículo nem código Strong.'
                  : poucosResultados
                    ? 'Achou pouco? A IA pode aprofundar a partir das bases do Dalet, com fontes e selo, separando o que é fato do acervo do que é resposta dela.'
                    : 'Quer aprofundar? A IA responde a partir das bases do Dalet, com fontes e selo.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setRecentes(registrarRecente(consulta));
                  onPerguntarIA(consulta.trim());
                }}
                className="mt-3 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-5 text-base font-semibold text-white"
              >
                <Sparkles className="h-5 w-5" aria-hidden />
                Perguntar à IA sobre isto
              </button>
              <p className="mt-3 text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
                Na Bíblia, a busca é pelo trecho exato e ainda sensível a
                acento na base; tentamos também a forma acentuada comum
                (coracao → coração).
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
