import { useCallback, useEffect, useRef, useState } from 'react';
import { loadReaderPosition } from '../services/readerPersistenceService';
import { radioLigada } from '../player/radioDalet';
import { DaletIcon, LoadingState } from '../ui';
import { TextoComReferencias } from '../components/TextoComReferencias';
import {
  PovoLeituraAbas,
  type PovoTextoVisivel,
} from '../components/PovoLeituraAbas';
import {
  loadPersistedValue,
  oneOf,
  usePersistedState,
} from '../core/usePersistedState';
import {
  CHAVE_ABA_POVOS,
  minutosAbaPovo,
  type PovoAba,
} from '../data/povosTextoCompleto';
import { carregarLeituraBiblioteca } from './bibliotecaAdaptadores';
import { arteDaChave, creditoCompleto } from './bibliotecaCapas';
import { BibliotecaCapa } from './BibliotecaCapa';
import type { BibliotecaProgressoMapa } from './bibliotecaProgresso';
import {
  colecaoPorId,
  rotuloMinutos,
  usaCapitularLeitura,
  type BibliotecaItem,
  type BibliotecaLeitura,
  type BibliotecaReferencia,
} from './bibliotecaTipos';

interface BibliotecaLeituraViewProps {
  item: BibliotecaItem;
  progresso: BibliotecaProgressoMapa;
  onVoltar: () => void;
  onProgresso: (item: BibliotecaItem, progresso: number) => void;
  onAlternarFavorito: (item: BibliotecaItem) => void;
  onAbrirReferencia: (referencia: BibliotecaReferencia) => void;
  /** Ficha completa atual (personagens/povos) ou livro no Leitor. */
  onVerFichaCompleta?: (item: BibliotecaItem) => void;
  rotuloFichaCompleta?: string;
}

type EstadoVoz = 'parada' | 'falando' | 'pausada';

export function BibliotecaLeituraView({
  item,
  progresso,
  onVoltar,
  onProgresso,
  onAlternarFavorito,
  onAbrirReferencia,
  onVerFichaCompleta,
  rotuloFichaCompleta,
}: BibliotecaLeituraViewProps) {
  const [leitura, setLeitura] = useState<BibliotecaLeitura | null>(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [voz, setVoz] = useState<EstadoVoz>('parada');
  const [progressoAtual, setProgressoAtual] = useState(
    progresso[item.id]?.progresso ?? 0,
  );
  const restauradoRef = useRef(false);
  // Aba aberta da leitura de povo (Resumo × Texto completo), para a
  // voz ler a aba aberta. Amarrado ao povo: troca de item limpa.
  const [povoVisivel, setPovoVisivel] = useState<PovoTextoVisivel | null>(
    null,
  );
  // Aba Resumo × Texto completo dos Clássicos da fé (Murray lote 1),
  // salva no aparelho como a dos Povos (regra de Genildo: opção
  // mudada continua ao reiniciar).
  const [abaClassico, setAbaClassico] = usePersistedState<
    'resumo' | 'completo'
  >('dalet-classicos-aba-v1', 'resumo', oneOf(['resumo', 'completo']));
  const povoVisivelRef = useRef<PovoTextoVisivel | null>(null);
  const ultimoSalvoRef = useRef(0);
  const colecao = colecaoPorId(item.colecaoId);
  const arte = arteDaChave(item.arteId);
  const fontSizePx = loadReaderPosition().fontSizePx;

  useEffect(() => {
    let vivo = true;
    setLeitura(null);
    setErro(false);
    restauradoRef.current = false;
    carregarLeituraBiblioteca(item)
      .then((resultado) => {
        if (!vivo) return;
        if (resultado) setLeitura(resultado);
        else setErro(true);
      })
      .catch(() => {
        if (vivo) setErro(true);
      });
    return () => {
      vivo = false;
    };
  }, [item, tentativa]);

  // Progresso pela rolagem da área central do app.
  useEffect(() => {
    if (!leitura) return;
    const area = document.getElementById('dalet-workspace');
    if (!area) return;
    if (!restauradoRef.current) {
      restauradoRef.current = true;
      const salvo = progresso[item.id]?.progresso ?? 0;
      if (salvo > 0.02 && salvo < 0.98) {
        window.setTimeout(() => {
          const maximo = area.scrollHeight - area.clientHeight;
          area.scrollTo({ top: maximo * salvo });
        }, 60);
      } else {
        area.scrollTo({ top: 0 });
      }
    }
    const aoRolar = () => {
      const maximo = area.scrollHeight - area.clientHeight;
      const atual = maximo > 0 ? Math.min(1, Math.max(0, area.scrollTop / maximo)) : 1;
      setProgressoAtual(atual);
      const agora = Date.now();
      if (agora - ultimoSalvoRef.current > 800) {
        ultimoSalvoRef.current = agora;
        onProgresso(item, atual);
      }
    };
    area.addEventListener('scroll', aoRolar, { passive: true });
    return () => {
      area.removeEventListener('scroll', aoRolar);
      const maximo = area.scrollHeight - area.clientHeight;
      if (maximo > 0) {
        onProgresso(item, Math.min(1, Math.max(0, area.scrollTop / maximo)));
      }
    };
    // progresso inicial só na abertura; onProgresso é estável no pai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leitura, item]);

  const pararVoz = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setVoz('parada');
  }, []);

  useEffect(() => pararVoz, [pararVoz, item]);

  useEffect(() => {
    povoVisivelRef.current = null;
    setPovoVisivel(null);
  }, [item.id]);

  const aoTextoVisivelPovo = useCallback(
    (visivel: PovoTextoVisivel) => {
      const anterior = povoVisivelRef.current;
      // Trocar de aba com a voz falando para a leitura antiga:
      // a voz é da aba aberta, nunca da que saiu da tela.
      if (anterior && anterior.aba !== visivel.aba) pararVoz();
      povoVisivelRef.current = visivel;
      setPovoVisivel((atual) =>
        atual?.povoId === visivel.povoId &&
        atual.aba === visivel.aba &&
        atual.estado === visivel.estado &&
        atual.minutos === visivel.minutos &&
        atual.textoCompleto === visivel.textoCompleto
          ? atual
          : visivel,
      );
    },
    [pararVoz],
  );

  const ouvir = () => {
    if (!leitura || !('speechSynthesis' in window)) return;
    if (voz === 'falando') {
      window.speechSynthesis.pause();
      setVoz('pausada');
      return;
    }
    if (voz === 'pausada') {
      window.speechSynthesis.resume();
      setVoz('falando');
      return;
    }
    // Voz lê a aba aberta: no Texto completo de um povo, lê o texto
    // completo já baixado; carregando/erro/sem texto, lê o estado
    // honesto da tela — nunca o Resumo escondido atrás da aba.
    const visivel =
      item.colecaoId === 'povos' && povoVisivel?.povoId === item.fonteId
        ? povoVisivel
        : null;
    const classicoCompleto =
      (item.colecaoId === 'classicos' || item.colecaoId === 'sermoes' || item.colecaoId === 'personagens') &&
      abaClassico === 'completo' &&
      leitura.textoCompleto
        ? leitura.textoCompleto
        : null;
    const textos = classicoCompleto
      ? [
          item.titulo,
          classicoCompleto.abertura,
          ...classicoCompleto.partes.flatMap((parte) => [
            parte.titulo,
            ...(parte.citacao ? [parte.citacao] : []),
            ...parte.paragrafos,
          ]),
          classicoCompleto.conclusao,
        ]
      : visivel && visivel.aba === 'completo'
        ? visivel.estado === 'completo' && visivel.textoCompleto
          ? [
              item.titulo,
              visivel.textoCompleto.abertura,
              ...visivel.textoCompleto.partes.flatMap((parte) => [
                parte.titulo,
                ...parte.paragrafos,
              ]),
              visivel.textoCompleto.conclusao,
              ...visivel.textoCompleto.fontes,
            ]
          : visivel.estado === 'sem-texto'
            ? [
                item.titulo,
                `Ainda não há texto completo traduzido para ${item.titulo}.`,
              ]
            : visivel.estado === 'erro'
              ? [
                  item.titulo,
                  'Não consegui carregar o texto completo agora. O Resumo continua disponível.',
                ]
              : [item.titulo, `Carregando o texto completo de ${item.titulo}.`]
        : [
            item.titulo,
            leitura.abertura,
            ...leitura.partes.flatMap((parte) => [
              parte.titulo,
              ...parte.paragrafos,
            ]),
            ...(leitura.conclusao ? ['Conclusão', leitura.conclusao] : []),
          ];
    if (radioLigada()) return;
    window.speechSynthesis.cancel();
    for (const texto of textos) {
      const fala = new SpeechSynthesisUtterance(texto);
      fala.lang = 'pt-BR';
      const vozes = window.speechSynthesis.getVoices();
      const vozPt = vozes.find((v) => v.lang.toLowerCase().startsWith('pt'));
      if (vozPt) fala.voice = vozPt;
      fala.onend = () => {
        if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
          setVoz('parada');
        }
      };
      window.speechSynthesis.speak(fala);
    }
    setVoz('falando');
  };

  if (erro) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onVoltar}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[var(--dalet-gold-700)]"
        >
          <DaletIcon name="arrow-left" size={16} />
          Voltar
        </button>
        <p className="text-[15px] text-[var(--dalet-ink-muted)]">
          Não foi possível montar esta leitura agora. Isso costuma
          acontecer quando o aplicativo foi atualizado com esta página
          aberta. Tente de novo; se continuar, recarregue o aplicativo.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTentativa((valor) => valor + 1)}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[var(--dalet-olive-900)] px-5 text-sm font-semibold text-[var(--dalet-ivory)]"
          >
            Tentar de novo
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 text-sm font-semibold text-[var(--dalet-ink)]"
          >
            Recarregar o aplicativo
          </button>
        </div>
      </div>
    );
  }

  if (!leitura) {
    return (
      <LoadingState
        title={`Preparando ${item.titulo}`}
        description="Abrindo a leitura…"
      />
    );
  }

  const favorito = progresso[item.id]?.favorito === true;
  // Sem botões de referência no fim da parte nem rodapé “Confira
  // nas Escrituras” (decisão de Genildo, 15 dez 2026: tirar todos,
  // inclusive os só-no-fim). Fica só texto, subtítulo dourado e
  // links clicáveis no meio do texto. Os dados de referência
  // continuam no acervo; só a apresentação saiu.
  // Referência mencionada no meio do texto abre no Leitor, no lugar
  // onde está escrita (antes só havia os botões no fim da parte).
  const abrirReferenciaNoTexto = (ref: {
    bookId: string;
    chapter: number;
    verseStart: number;
    canonical: string;
  }) =>
    onAbrirReferencia({
      bookId: ref.bookId,
      chapter: ref.chapter,
      verse: ref.verseStart,
      rotulo: ref.canonical,
    });

  // Corpo da leitura (partes, caixa e conclusão): fonte única,
  // mostrada direto nas outras coleções e como aba Resumo nos povos.
  const corpoLeitura = (
    <div className="space-y-10">        {leitura.partes.map((parte, indice) => (
          <section key={`${parte.titulo}-${indice}`} aria-label={parte.titulo}>
            <h3 className="font-dalet-display mb-3 flex items-baseline gap-3 text-[1.35em] font-semibold leading-snug text-[var(--dalet-gold-700)]">
              <span className="font-dalet-mono text-[0.55em] font-medium text-[var(--dalet-gold-700)]">
                {String(indice + 1).padStart(2, '0')}
              </span>
              {parte.titulo}
            </h3>
            <div className="space-y-4">
              {parte.paragrafos.map((paragrafo, pIndice) => (
                <p
                  key={pIndice}
                  className={
                    indice === 0 && pIndice === 0 && usaCapitularLeitura(paragrafo)
                      ? 'dalet-leitura-capitular'
                      : undefined
                  }
                >
                  <TextoComReferencias
                    text={paragrafo}
                    onOpenReference={abrirReferenciaNoTexto}
                  />
                </p>
              ))}
              {parte.citacao ? (
                <blockquote className="border-l-4 border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)] px-5 py-4 italic">
                  <TextoComReferencias
                    text={parte.citacao}
                    onOpenReference={abrirReferenciaNoTexto}
                  />
                </blockquote>
              ) : null}
            </div>
          </section>
        ))}

        {leitura.caixaOriginal ? (
          <aside
            aria-label={leitura.caixaOriginal.titulo}
            className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5"
          >
            <h3 className="font-dalet-display mb-3 text-[1.2em] font-semibold text-[var(--dalet-gold-700)]">
              {leitura.caixaOriginal.titulo}
            </h3>
            <dl className="space-y-2 text-[0.92em]">
              {leitura.caixaOriginal.linhas.map((linha) => (
                <div key={linha.rotulo} className="flex flex-wrap gap-x-3">
                  <dt className="font-semibold text-[var(--dalet-ink-muted)]">
                    {linha.rotulo}:
                  </dt>
                  <dd>{linha.valor}</dd>
                </div>
              ))}
            </dl>
          </aside>
        ) : null}

        {leitura.conclusao ? (
          <section aria-label="Conclusão">
            <h3 className="font-dalet-display mb-3 text-[1.35em] font-semibold text-[var(--dalet-gold-700)]">
              Conclusão
            </h3>
            <p>
              <TextoComReferencias
                text={leitura.conclusao}
                onOpenReference={abrirReferenciaNoTexto}
              />
            </p>
          </section>
        ) : null}
    </div>
  );

  // Tempo do cabeçalho acompanha a aba aberta (correção de
  // 17 dez 2026: Persas ficava "1 min" no Texto completo). Com a
  // aba já avisada pelo componente, vale o tempo dela; antes do
  // primeiro aviso (abertura, troca de povo), vale a aba salva no
  // aparelho — a mesma chave única — para abrir já certo, sem
  // piscar o tempo do Resumo. Povo sem texto completo mantém o
  // tempo do Resumo (minutosAbaPovo).
  const minutosCabecalho =
    item.colecaoId === 'povos'
      ? povoVisivel?.povoId === item.fonteId
        ? povoVisivel.minutos
        : minutosAbaPovo(
            item.fonteId,
            loadPersistedValue<PovoAba>(
              CHAVE_ABA_POVOS,
              'resumo',
              oneOf(['resumo', 'completo']),
            ),
            item.minutos,
          )
      : (item.colecaoId === 'classicos' || item.colecaoId === 'sermoes' || item.colecaoId === 'personagens') &&
          leitura.textoCompleto &&
          abaClassico === 'completo' &&
          item.minutosTextoCompleto
        ? item.minutosTextoCompleto
        : item.minutos;

  // Corpo do Texto completo dos Clássicos: selo e crédito uma vez
  // só no topo, cobertura declarada, referências clicáveis no meio
  // do texto e nenhum botão de referência no fim.
  const completoClassico = leitura.textoCompleto;
  const corpoCompletoClassico = completoClassico ? (
    <div className="space-y-10">
      <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">
          {completoClassico.cobertura} · {completoClassico.selo}
        </p>
        <p className="mt-2">
          <TextoComReferencias
            text={completoClassico.abertura}
            onOpenReference={abrirReferenciaNoTexto}
          />
        </p>
        <p className="mt-2 text-xs italic text-[var(--dalet-ink-subtle)]">
          {completoClassico.credito}
        </p>
      </div>
      {completoClassico.partes.map((parte, indice) => (
        <section key={`${parte.titulo}-${indice}`} aria-label={parte.titulo}>
          <h3 className="font-dalet-display mb-3 flex items-baseline gap-3 text-[1.35em] font-semibold leading-snug text-[var(--dalet-gold-700)]">
            <span className="font-dalet-mono text-[0.55em] font-medium text-[var(--dalet-gold-700)]">
              {String(indice + 1).padStart(2, '0')}
            </span>
            {parte.titulo}
          </h3>
          <div className="space-y-4">
            {parte.citacao ? (
              <blockquote className="border-l-4 border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)] px-5 py-4 italic">
                <TextoComReferencias
                  text={parte.citacao}
                  onOpenReference={abrirReferenciaNoTexto}
                />
              </blockquote>
            ) : null}
            {parte.paragrafos.map((paragrafo, pIndice) => (
              <p key={pIndice}>
                <TextoComReferencias
                  text={paragrafo}
                  onOpenReference={abrirReferenciaNoTexto}
                />
              </p>
            ))}
          </div>
        </section>
      ))}
      <section aria-label="Conclusão">
        <p>
          <TextoComReferencias
            text={completoClassico.conclusao}
            onOpenReference={abrirReferenciaNoTexto}
          />
        </p>
      </section>
    </div>
  ) : null;

  return (
    <article className="dalet-biblioteca-imprimivel mx-auto w-full max-w-[760px] min-w-0">
      {/* Barra da leitura */}
      <div className="dalet-biblioteca-nao-imprimir sticky top-0 z-10 -mx-1 space-y-2 bg-[var(--dalet-ivory)] px-1 pb-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              pararVoz();
              onVoltar();
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]"
          >
            <DaletIcon name="arrow-left" size={15} />
            {item.titulo}
          </button>
          <span className="flex-1" />
          <button
            type="button"
            onClick={ouvir}
            aria-label={voz === 'falando' ? 'Pausar a leitura em voz alta' : 'Ouvir esta leitura'}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]"
          >
            <DaletIcon name={voz === 'falando' ? 'pause' : 'headphones'} size={15} />
            {voz === 'falando' ? 'Pausar' : voz === 'pausada' ? 'Continuar ouvindo' : 'Ouvir'}
          </button>
          {voz !== 'parada' ? (
            <button
              type="button"
              onClick={pararVoz}
              aria-label="Parar a leitura em voz alta"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]"
            >
              <DaletIcon name="stop" size={15} />
              Parar
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onAlternarFavorito(item)}
            aria-pressed={favorito}
            aria-label={favorito ? 'Remover dos favoritos' : 'Favoritar esta leitura'}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]"
          >
            <DaletIcon name="star" size={16} />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]"
          >
            Imprimir / salvar em PDF
          </button>
        </div>
        <div
          className="h-1 overflow-hidden rounded-full bg-[var(--dalet-border)]"
          role="progressbar"
          aria-label="Progresso da leitura"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressoAtual * 100)}
        >
          <div
            className="h-full rounded-full bg-[var(--dalet-gold-600)] transition-[width] duration-150"
            style={{ width: `${Math.round(progressoAtual * 100)}%` }}
          />
        </div>
      </div>

      {/* Capa e abertura */}
      <header className="flex flex-col items-start gap-6 pt-4 sm:flex-row">
        <BibliotecaCapa
          item={item}
          className="w-36 sm:w-44"
          minutos={minutosCabecalho}
        />
        <div className="min-w-0 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">
            {colecao.titulo} · {item.etiqueta} ·{' '}
            {rotuloMinutos(minutosCabecalho)}
          </p>
          <h2 className="font-dalet-display text-4xl font-semibold leading-tight text-[var(--dalet-olive-950)]">
            {item.titulo}
          </h2>
          <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4">
            <p className="text-[15px] leading-relaxed text-[var(--dalet-ink)]">
              <TextoComReferencias
                text={leitura.abertura}
                onOpenReference={abrirReferenciaNoTexto}
              />
            </p>
            <p className="mt-2 text-xs italic text-[var(--dalet-ink-subtle)]">
              {item.selo}
            </p>
          </div>
          {arte ? (
            <p className="text-[11px] leading-relaxed text-[var(--dalet-ink-subtle)]">
              Capa: {creditoCompleto(arte)}
            </p>
          ) : null}
        </div>
      </header>

      {/* Partes numeradas. Leitura de povo ganha abas Resumo ×
          Texto completo (piloto Persas): o corpo atual é o Resumo,
          intacto; o cabeçalho com capa e abertura fica acima das
          abas, nos dois casos. Progresso continua um só por item. */}
      <div
        className="mt-8 text-[var(--dalet-ink)]"
        style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.75 }}
      >
        {item.colecaoId === 'povos' ? (
          <PovoLeituraAbas
            povoId={item.fonteId}
            nome={item.titulo}
            minutosResumo={item.minutos}
            onTextoVisivelChange={aoTextoVisivelPovo}
            onJumpToReference={(bookId, chapter, verse, rotulo) =>
              onAbrirReferencia({ bookId, chapter, verse, rotulo })
            }
            resumo={corpoLeitura}
          />
        ) : (item.colecaoId === 'classicos' || item.colecaoId === 'sermoes' || item.colecaoId === 'personagens') && corpoCompletoClassico ? (
          <div>
            <div
              role="tablist"
              aria-label="Resumo ou texto completo"
              className="dalet-biblioteca-nao-imprimir mb-8 flex flex-wrap gap-2"
            >
              {(
                [
                  ['resumo', `Resumo · ${item.minutos} min`],
                  [
                    'completo',
                    `Texto completo${item.minutosTextoCompleto ? ` · ${item.minutosTextoCompleto} min` : ''}`,
                  ],
                ] as const
              ).map(([valor, rotulo]) => (
                <button
                  key={valor}
                  type="button"
                  role="tab"
                  aria-selected={abaClassico === valor}
                  onClick={() => {
                    pararVoz();
                    setAbaClassico(valor);
                  }}
                  className={
                    abaClassico === valor
                      ? 'inline-flex min-h-[44px] cursor-pointer items-center rounded-full bg-[var(--dalet-olive-900)] px-5 text-sm font-semibold text-[var(--dalet-ivory)]'
                      : 'inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 text-sm font-semibold text-[var(--dalet-ink)]'
                  }
                >
                  {rotulo}
                </button>
              ))}
            </div>
            {abaClassico === 'completo'
              ? corpoCompletoClassico
              : corpoLeitura}
          </div>
        ) : (
          corpoLeitura
        )}
      </div>

      {/* Referências e próximos passos */}
      <footer className="mt-12 space-y-5 border-t border-[var(--dalet-border)] pt-6">
        {onVerFichaCompleta ? (
          <button
            type="button"
            onClick={() => onVerFichaCompleta(item)}
            className="dalet-biblioteca-nao-imprimir inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-7 text-[15px] font-semibold text-[var(--dalet-ivory)]"
          >
            {rotuloFichaCompleta ?? 'Ver ficha completa'}
            <DaletIcon name="arrow-right" size={16} />
          </button>
        ) : null}
        {/* Crédito da capa fica uma vez só, no cabeçalho junto da
            capa. Nos Povos, a linha de procedência também fica
            uma vez só, no topo junto da abertura (antes das abas
            Resumo × Texto completo): o rodapé não a repete. Nas
            outras coleções o rodapé mantém o selo, como estava. */}
        {item.colecaoId !== 'povos' ? (
          <p className="text-xs italic text-[var(--dalet-ink-subtle)]">
            {item.selo}
          </p>
        ) : null}
      </footer>
    </article>
  );
}
