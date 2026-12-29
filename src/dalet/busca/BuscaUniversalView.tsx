/**
 * Tela da busca universal: campo grande já focado, sugestões,
 * recentes do aparelho, chips por área e resultados agrupados com
 * o caminho visível de cada um. Usada na folha da lupa, no Leitor e
 * na página Descobrir — a mesma busca em todo lugar.
 *
 * Separação honesta: "Nas bases do Dalet" é fato com caminho; a IA
 * só entra pelo botão explícito e mora no Assistente, com selo.
 * Pergunta identificada (perguntaBusca.ts) responde primeiro pelo
 * painel composto pela entrada, com o cérebro do Assistente; os
 * resultados vêm depois como exploração. Busca comum não muda.
 *
 * Página da pergunta em modelo de revista eletrônica (pedido de
 * Genildo em 21 dez 2026, imagem de DALET | GENEALOGIAS): cabeçalho
 * serifado central, barra escura de sumário com os capítulos reais
 * da página e cartões largos com capa própria por área. Só quando
 * é pergunta — a busca comum mantém a tela de sempre, e a casca
 * (lateral verde e barra superior com paisagem) não é tocada.
 *
 * Busca por modo (lote 4 do Modo Simples): no Estudo, completa
 * como sempre; no simples só abre destino simples e o resultado
 * avançado aparece agrupado em "No Modo Estudo", como convite
 * honesto — ativar pelo convite abre o destino exato, sem baixar
 * nem montar o módulo avançado antes disso. Quem classifica cada
 * destino é o contrato do core (core/modoApp.ts), lendo a
 * declaração `modos` do registro; esta tela não decide sozinha.
 */

import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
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
  resultadoDireto,
  sugerirBusca,
  type BuscaChip,
} from './buscaUniversalService';
import { BUSCA_GRUPOS, type BuscaDestino, type BuscaGrupoId, type BuscaResposta, type BuscaResultado } from './buscaTipos';
import { classificarConsultaBusca } from './perguntaBusca';
import { nomeDaPerguntaQuem } from './respostaDireta';
import { respostaPerguntaFrequente } from './perguntasFrequentes';

// Resposta direta "quem foi X?" do conteúdo do Dalet, sem IA: só
// baixa quando a pergunta tem essa forma (28 dez 2026).
const RespostaDiretaPersonagem = lazy(() =>
  import('./RespostaDiretaPersonagem').then((m) => ({
    default: m.RespostaDiretaPersonagem,
  })),
);
// Resposta direta de pergunta frequente, sem IA e sem botão
// (29 dez 2026): só baixa quando a pergunta é uma das cobertas.
const RespostaDiretaPergunta = lazy(() =>
  import('./RespostaDiretaPergunta').then((m) => ({
    default: m.RespostaDiretaPergunta,
  })),
);
import CAPA_BIBLIA from '../../assets/images/inicio-hoje-biblia-v4.webp';
import CAPA_ORIGINAL from '../../assets/images/inicio-descobrir-sinai-v4.webp';
import CAPA_PESSOAS from '../../assets/images/inicio-comunidade-v4.webp';
import CAPA_LUGARES from '../../assets/images/inicio-original-01-v4.webp';
import CAPA_BIBLIOTECA from '../../assets/images/inicio-hoje-biblioteca-v4.webp';
import CAPA_COMENTARIOS from '../../assets/images/inicio-cursos-v4.webp';
import CAPA_ASSUNTOS from '../../assets/images/inicio-descobrir-criacao-v4.webp';
import CAPA_NOTAS from '../../assets/images/inicio-hoje-caderno-v4.webp';
import CAPA_FERRAMENTAS from '../../assets/images/inicio-hoje-pesquisa-v4.webp';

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

/**
 * Capas dos capítulos de exploração da página da pergunta: imagens
 * que já existem na aplicação, uma por área, motivo diferente em
 * cada uma e sem texto legível. A legenda honesta fica no alt e na
 * descrição do capítulo — ilustração da área, não do resultado.
 */
const CAPAS_GRUPO: Record<
  BuscaGrupoId,
  { src: string; alt: string; descricao: string }
> = {
  biblia: {
    src: CAPA_BIBLIA,
    alt: 'Bíblia aberta sobre mesa de madeira, com lamparina acesa',
    descricao: 'Versículos que tratam do assunto, para conferir no texto.',
  },
  original: {
    src: CAPA_ORIGINAL,
    alt: 'Montanha rochosa e tábuas de pedra lisas no deserto',
    descricao: 'Palavras do hebraico e do grego, com o número Strong.',
  },
  pessoas: {
    src: CAPA_PESSOAS,
    alt: 'Família antiga reunida à mesa em pátio de pedra',
    descricao: 'Personagens e povos citados, com ficha de cada um.',
  },
  lugares: {
    src: CAPA_LUGARES,
    alt: 'Oliveira antiga sobre colinas e vale ao longe',
    descricao: 'Lugares do Atlas ligados ao assunto.',
  },
  biblioteca: {
    src: CAPA_BIBLIOTECA,
    alt: 'Prateleiras altas de livros antigos com escada de madeira',
    descricao: 'Leituras e livros da Biblioteca sobre o tema.',
  },
  comentarios: {
    src: CAPA_COMENTARIOS,
    alt: 'Mestre ensinando discípulos sentados, com pergaminhos abertos',
    descricao: 'Comentários clássicos, com crédito.',
  },
  assuntos: {
    src: CAPA_ASSUNTOS,
    alt: 'Luz sobre rio e árvores na criação, em pintura clássica',
    descricao: 'Assuntos e temas relacionados para continuar o estudo.',
  },
  notas: {
    src: CAPA_NOTAS,
    alt: 'Caderno fechado com pena e tinteiro sobre mesa de madeira',
    descricao: 'Suas anotações.',
  },
  ferramentas: {
    src: CAPA_FERRAMENTAS,
    alt: 'Pergaminho aberto com lupa sobre mesa de estudo',
    descricao: 'Ferramentas do Dalet para aprofundar a pergunta.',
  },
};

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
  /**
   * Painel de resposta à pergunta, composto por quem monta a busca
   * (a busca não importa o Assistente; a entrada compõe). Recebe a
   * pergunta, o contador do Enter e o aviso para registrar recente.
   * Sem ele, pergunta cai no botão explícito de IA de sempre.
   */
  renderRespostaPergunta?: (
    pergunta: string,
    responderAgora: number,
    aoResponder: (pergunta: string) => void,
  ) => ReactNode;
}

export function BuscaUniversalView({
  consultaInicial = '',
  autoFocus = true,
  onAbrirDestino,
  onPerguntarIA,
  onVerTodosEspecializado,
  onConsultaChange,
  renderRespostaPergunta,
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
  // Enter numa pergunta incrementa: o painel responde sem novo toque.
  const [responderAgora, setResponderAgora] = useState(0);
  const [semMaisVersiculos, setSemMaisVersiculos] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const raizRef = useRef<HTMLDivElement | null>(null);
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

  // Fidelidade à pergunta (21 dez 2026): pergunta identificada
  // responde primeiro; os resultados viram exploração depois.
  // Termo/referência/código continua sendo busca comum.
  const classificacao = useMemo(
    () =>
      classificarConsultaBusca(consulta, {
        direto: resultadoDireto(consulta.trim()) !== null,
      }),
    [consulta],
  );
  const respostaFrequente = useMemo(
    () => respostaPerguntaFrequente(consulta),
    [consulta],
  );
  const ehPergunta =
    classificacao.tipo === 'pergunta' &&
    Boolean(renderRespostaPergunta) &&
    !respostaFrequente;
  // Uma vez pergunta, o painel fica montado (oculto na busca comum)
  // para o seguimento não perder a conversa ao apagar e redigitar.
  const [conversaIniciada, setConversaIniciada] = useState(false);
  useEffect(() => {
    if (ehPergunta) setConversaIniciada(true);
  }, [ehPergunta]);

  // Capítulos reais da página da pergunta para a barra de sumário:
  // só entra área com resultado que abre neste modo, com a contagem
  // verdadeira; o convite ao Estudo vira capítulo próprio.
  const capitulosExplorar = (resposta?.grupos ?? [])
    .map(({ grupo, resultados, temMais }) => {
      const doGrupo =
        grupo.id === 'biblia'
          ? [...resultados, ...versiculosExtras]
          : resultados;
      const abrem = separarResultadosBuscaDoModo(
        doGrupo,
        DALET_MODULES,
        modo,
      ).abrem.length;
      return { grupo, abrem, temMais };
    })
    .filter((capitulo) => capitulo.abrem > 0);
  const irParaCapitulo = (ancora: string) => {
    raizRef.current
      ?.querySelector(`[data-pergunta-ancora="${ancora}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    // Enter numa pergunta responde a pergunta — não abre o primeiro
    // resultado da busca como se ela fosse um termo.
    if (ehPergunta) {
      setRecentes(registrarRecente(consulta));
      setResponderAgora((atual) => atual + 1);
      return;
    }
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
    <div ref={raizRef} className="min-w-0 space-y-4">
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
                ? 'Palavra, passagem, pessoa ou pergunta… Ex.: quem foi Jesus?'
                : 'Palavra, assunto, pessoa, Jo 3:16, H7225 ou pergunta…'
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
              Recentes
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
            ? 'Palavra, passagem, pessoa ou pergunta.'
            : 'Palavra, passagem, pessoa ou pergunta.'}
        </p>
      )}

      {buscandoTexto && !ehPergunta && sugestoes.length > 0 && (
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

      {buscandoTexto && respostaFrequente && (
        <Suspense fallback={null}>
          <RespostaDiretaPergunta
            consulta={consulta}
            onAbrirDestino={(destino) => {
              setRecentes(registrarRecente(consulta));
              onAbrirDestino(destino, {
                id: 'resposta-direta-pergunta',
                grupo: 'biblia',
                titulo: consulta.trim(),
                caminho: ['Busca', 'Resposta direta'],
                destino,
                pontuacao: 0,
              });
            }}
          />
        </Suspense>
      )}

      {buscandoTexto && nomeDaPerguntaQuem(consulta) && (
        <Suspense fallback={null}>
          <RespostaDiretaPersonagem
            consulta={consulta}
            onAbrirDestino={(destino) => {
              setRecentes(registrarRecente(consulta));
              onAbrirDestino(destino, {
                id: 'resposta-direta-personagem',
                grupo: 'pessoas',
                titulo: consulta.trim(),
                caminho: ['Busca', 'Resposta direta'],
                destino,
                pontuacao: 0,
              });
            }}
          />
        </Suspense>
      )}

      {ehPergunta && (
        <>
          {/* Cabeçalho da revista: mesmo modelo de DALET |
              GENEALOGIAS — título serifado central entre filetes. */}
          <div className="border-y-2 border-[var(--dalet-olive-950)] px-1 py-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[var(--dalet-gold-700)]">
              Revista eletrônica de estudos bíblicos
            </p>
            <h2 className="mt-1 font-serif text-[32px] font-semibold leading-tight tracking-tight text-[var(--dalet-olive-950)] sm:text-[44px]">
              DALET{' '}
              <span className="text-[var(--dalet-gold-700)]">|</span>{' '}
              PERGUNTAS
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Resposta com fontes, a partir do texto bíblico e dos comentários.
            </p>
          </div>

          {/* Barra escura de sumário, como nas Genealogias: a
              pergunta é a manchete e cada capítulo leva ao trecho
              real da página, com a contagem verdadeira. */}
          <nav
            aria-label="Sumário desta página"
            className="min-w-0 overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]"
          >
            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
                Nesta página · sumário
              </p>
              <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] [overflow-wrap:anywhere] sm:text-[32px]">
                {consulta.trim()}
              </h3>
              <ol className="mt-4 divide-y divide-white/10">
                <li>
                  <button
                    type="button"
                    onClick={() => irParaCapitulo('resposta')}
                    className="grid w-full min-w-0 grid-cols-[40px_1fr_auto] items-baseline gap-3 py-3 text-left cursor-pointer"
                  >
                    <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                      01
                    </span>
                    <span className="min-w-0">
                      <span className="block font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                        Resposta
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-[#C9B98F]">
                        O artigo principal, com fontes, selo e limite
                        honesto.
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-[#DFB85C]">
                      →
                    </span>
                  </button>
                </li>
                {capitulosExplorar.map((capitulo, indice) => (
                  <li key={capitulo.grupo.id}>
                    <button
                      type="button"
                      onClick={() =>
                        irParaCapitulo(`grupo-${capitulo.grupo.id}`)
                      }
                      className="grid w-full min-w-0 grid-cols-[40px_1fr_auto] items-baseline gap-3 py-3 text-left cursor-pointer"
                    >
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                        {String(indice + 2).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                          Explorar · {capitulo.grupo.rotulo}
                        </span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-[#C9B98F]">
                          {CAPAS_GRUPO[capitulo.grupo.id].descricao}{' '}
                          {capitulo.abrem}
                          {capitulo.temMais &&
                          capitulo.grupo.id === 'biblia' &&
                          !semMaisVersiculos
                            ? '+'
                            : ''}{' '}
                          {capitulo.abrem === 1
                            ? 'resultado'
                            : 'resultados'}
                          .
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-[#DFB85C]">
                        →
                      </span>
                    </button>
                  </li>
                ))}
                {recursosBusca.conviteEstudo &&
                  separados.conviteEstudo.length > 0 && (
                    <li>
                      <button
                        type="button"
                        onClick={() => irParaCapitulo('modo-estudo')}
                        className="grid w-full min-w-0 grid-cols-[40px_1fr_auto] items-baseline gap-3 py-3 text-left cursor-pointer"
                      >
                        <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                          {String(capitulosExplorar.length + 2).padStart(
                            2,
                            '0',
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                            Explorar · No Modo Estudo
                          </span>
                          <span className="mt-0.5 block text-sm leading-relaxed text-[#C9B98F]">
                            {separados.conviteEstudo.length}{' '}
                            {separados.conviteEstudo.length === 1
                              ? 'resultado avançado'
                              : 'resultados avançados'}{' '}
                            nas ferramentas de estudo.
                          </span>
                        </span>
                        <span aria-hidden="true" className="text-[#DFB85C]">
                          →
                        </span>
                      </button>
                    </li>
                  )}
                {capitulosExplorar.length === 0 && (
                  <li className="grid grid-cols-[40px_1fr] items-baseline gap-3 py-3">
                    <span className="font-serif text-[19px] font-semibold tabular-nums text-[#8A7A55]">
                      02
                    </span>
                    <span className="min-w-0">
                      <span className="block font-serif text-[17px] font-semibold leading-snug text-[#C9B98F]">
                        Explorar no Dalet
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-[#8A7A55]">
                        {buscando
                          ? 'Buscando os caminhos para explorar…'
                          : 'Nada encontrado para explorar; a resposta continua acima.'}
                      </span>
                    </span>
                  </li>
                )}
              </ol>
            </div>
          </nav>
        </>
      )}

      {conversaIniciada && renderRespostaPergunta && (
        <div className={ehPergunta ? undefined : 'hidden'}>
          {renderRespostaPergunta(consulta.trim(), responderAgora, (pergunta) =>
            setRecentes(registrarRecente(pergunta)),
          )}
        </div>
      )}

      {buscandoTexto && (
        <div aria-live="polite" className="min-w-0 space-y-6">
          {/* Na pergunta, quem diz isso é o sumário escuro acima;
              repetir aqui seria a mesma frase duas vezes na tela. */}
          {!ehPergunta && (
            <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
              {buscando
                ? 'Buscando no Dalet…'
                : total > 0
                  ? simples && separados.conviteEstudo.length > 0
                    ? `${separados.abrem.length} ${separados.abrem.length === 1 ? 'resultado para abrir agora' : 'resultados para abrir agora'} e ${separados.conviteEstudo.length} no Modo Estudo para “${consulta.trim()}”`
                    : `${total} ${total === 1 ? 'resultado' : 'resultados'} no Dalet para “${consulta.trim()}”`
                  : `Nada no Dalet para “${consulta.trim()}”`}
            </p>
          )}

          {resposta && resposta.fontes.indice === 'erro' && (
            <p className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
              Parte da busca não respondeu agora; os resultados podem estar incompletos.
            </p>
          )}
          {resposta &&
            (resposta.fontes.biblia === 'erro' ||
              resposta.fontes.original === 'erro') && (
              <p className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
                Parte da busca não respondeu agora; os resultados podem estar incompletos.
              </p>
            )}

          {ehPergunta && total > 0 && (
            <div
              data-pergunta-ancora="explorar"
              className="scroll-mt-24 border-t-2 border-[var(--dalet-olive-950)] pt-5 text-center"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[var(--dalet-gold-700)]">
                Depois da resposta
              </p>
              <h3 className="mt-1 font-serif text-[30px] font-semibold leading-tight text-[var(--dalet-olive-950)] sm:text-[36px]">
                Explorar no Dalet
              </h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                {total} {total === 1 ? 'resultado' : 'resultados'} para conferir e continuar o estudo.
              </p>
            </div>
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
            const capa = CAPAS_GRUPO[grupo.id];
            return (
              <section
                key={grupo.id}
                aria-label={grupo.rotulo}
                data-pergunta-ancora={`grupo-${grupo.id}`}
                className={
                  ehPergunta
                    ? 'min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] shadow-sm'
                    : 'space-y-2'
                }
              >
                {ehPergunta && (
                  <img
                    src={capa.src}
                    alt={capa.alt}
                    width={960}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    className="h-36 w-full object-cover sm:h-52"
                  />
                )}
                <div
                  className={
                    ehPergunta ? 'min-w-0 space-y-3 p-5 sm:p-6' : 'space-y-2'
                  }
                >
                  <div className="min-w-0">
                    {ehPergunta && (
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dalet-gold-700)]">
                        Explorar ·{' '}
                        {todos.length}
                        {temMais && grupo.id === 'biblia' && !semMaisVersiculos
                          ? '+'
                          : ''}{' '}
                        {todos.length === 1 ? 'resultado' : 'resultados'}
                      </p>
                    )}
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <h3
                        className={
                          ehPergunta
                            ? 'mt-1 font-serif text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)] sm:text-[30px]'
                            : 'font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]'
                        }
                      >
                        {grupo.rotulo}
                      </h3>
                      {!ehPergunta && (
                        <span className="text-xs text-[var(--dalet-ink-subtle)]">
                          {todos.length}
                          {temMais && grupo.id === 'biblia' && !semMaisVersiculos ? '+' : ''}{' '}
                          {todos.length === 1 ? 'resultado' : 'resultados'}
                        </span>
                      )}
                    </div>
                    {ehPergunta && (
                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                        {capa.descricao}
                      </p>
                    )}
                  </div>
                  <ul
                    className={
                      ehPergunta
                        ? 'divide-y divide-[var(--dalet-border)]'
                        : 'divide-y divide-[var(--dalet-border)] rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)]'
                    }
                  >
                  {visiveis.map((resultado) => (
                    <li key={resultado.id}>
                      <button
                        type="button"
                        onClick={() => abrir(resultado)}
                        className={`flex min-h-[56px] w-full min-w-0 items-start gap-3 py-3 text-left transition-colors hover:bg-black/[0.03] active:bg-black/[0.05] ${ehPergunta ? 'px-1' : 'px-4'}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span
                            className={
                              ehPergunta
                                ? 'block truncate font-serif text-[18px] font-semibold leading-snug text-[var(--dalet-ink)]'
                                : 'block truncate text-base font-semibold text-[var(--dalet-ink)]'
                            }
                          >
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
                </div>
              </section>
            );
          })}

          {recursosBusca.conviteEstudo &&
            separados.conviteEstudo.length > 0 && (
              <section
                aria-label="No Modo Estudo"
                data-pergunta-ancora="modo-estudo"
                className={
                  ehPergunta
                    ? 'min-w-0 scroll-mt-24 space-y-3 rounded-2xl border border-dashed border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)] p-5 shadow-sm sm:p-6'
                    : 'space-y-2'
                }
              >
                {ehPergunta && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dalet-gold-700)]">
                    Explorar · ferramentas de estudo
                  </p>
                )}
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3
                    className={
                      ehPergunta
                        ? 'font-serif text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)] sm:text-[30px]'
                        : 'font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]'
                    }
                  >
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
                  Estes resultados ficam nas ferramentas do Modo Estudo.
                </p>
                <ul
                  className={
                    ehPergunta
                      ? 'divide-y divide-[var(--dalet-border)]'
                      : 'divide-y divide-[var(--dalet-border)] rounded-3xl border border-dashed border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)]'
                  }
                >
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

          {!buscando && !ehPergunta && (
            <div className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
              <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
                {total === 0
                  ? 'Não encontrei. Quer perguntar à IA, com fontes?'
                  : poucosResultados
                    ? 'Achou pouco? A IA pode aprofundar, com fontes.'
                    : 'Quer aprofundar? A IA responde com fontes.'}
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
