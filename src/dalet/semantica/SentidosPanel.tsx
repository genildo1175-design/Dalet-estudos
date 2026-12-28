/**
 * Aba "Sentidos" da folha "Palavra na Bíblia" (camadas 1–3 do
 * sistema semântico isolado, 15 dez 2026).
 *
 * Painel preguiçoso: só baixa quando a pessoa abre a aba. Recebe tudo
 * pelo contrato do core (`SentidosPainelProps`) e devolve destinos
 * pelos callbacks — não conhece Leitor nem concordância. Ocorrências
 * completas continuam na concordância que já existe; aqui vão os
 * sentidos pelo original, contagem da base e amostra para conferir.
 * Referências na definição usam o link clicável com prévia dos
 * comentários; referência da amostra leva ao versículo.
 */
import { useEffect, useRef, useState } from 'react';
import { TextoComReferencias } from '../components/TextoComReferencias';
import type {
  ResultadoSentidos,
  SentidosPainelProps,
} from '../core/semanticaContrato';
import { DaletButton } from '../ui';
import { semanticaService } from './semanticaService';

export function SentidosPanel({
  termo,
  onVerOcorrencias,
  onAbrirFichaStrong,
  onIrParaReferencia,
}: SentidosPainelProps) {
  const [resultado, setResultado] = useState<ResultadoSentidos | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const sequenciaRef = useRef(0);
  const termoProp = termo.trim();
  // Camada 2: tocar numa palavra ligada abre os sentidos dela na
  // mesma folha (pelo código), com voltar para a palavra anterior.
  const [termoAtual, setTermoAtual] = useState(termoProp);
  const [historico, setHistorico] = useState<string[]>([]);
  const termoPropAnteriorRef = useRef(termoProp);
  if (termoPropAnteriorRef.current !== termoProp) {
    termoPropAnteriorRef.current = termoProp;
    setTermoAtual(termoProp);
    setHistorico([]);
    setResultado(null);
  }
  const termoLimpo = termoAtual.trim();

  const abrirLigada = (code: string) => {
    setHistorico((antes) => [...antes, termoAtual]);
    setResultado(null);
    setTermoAtual(code);
  };
  const voltar = () => {
    setHistorico((antes) => {
      const anterior = antes[antes.length - 1];
      if (anterior !== undefined) {
        setResultado(null);
        setTermoAtual(anterior);
      }
      return antes.slice(0, -1);
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    const sequencia = ++sequenciaRef.current;
    if (termoLimpo.length < 2) {
      setResultado(null);
      setBuscando(false);
      return () => controller.abort();
    }
    setBuscando(true);
    const timer = window.setTimeout(() => {
      void semanticaService
        .buscarSentidos(termoLimpo, controller.signal)
        .then((resposta) => {
          if (sequencia !== sequenciaRef.current) return;
          setResultado(resposta);
          setBuscando(false);
        })
        .catch(() => {
          if (sequencia !== sequenciaRef.current || controller.signal.aborted)
            return;
          setResultado({
            status: 'erro',
            mensagem:
              'Não foi possível consultar os sentidos agora. Tente de novo.',
          });
          setBuscando(false);
        });
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [termoLimpo, tentativa]);

  if (termoLimpo.length < 2) {
    return (
      <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        Digite uma palavra para ver os sentidos dela pelo original
        hebraico e grego, cada um com suas ocorrências.
      </p>
    );
  }

  if (buscando && !resultado) {
    return (
      <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
        Agrupando os sentidos de “{termoLimpo}” pelo original…
      </p>
    );
  }

  if (resultado?.status === 'erro') {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-sm text-[var(--dalet-ink)]"
      >
        <p>{resultado.mensagem}</p>
        <DaletButton
          variant="secondary"
          size="sm"
          onClick={() => setTentativa((valor) => valor + 1)}
        >
          Tentar de novo
        </DaletButton>
      </div>
    );
  }

  if (resultado?.status === 'ausente') {
    return (
      <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-center text-sm text-[var(--dalet-ink-muted)]">
        Sem registro de sentido para “{termoLimpo}” na base Strong em
        português. A aba “Toda a Bíblia” continua mostrando as
        ocorrências da palavra.
      </p>
    );
  }

  if (!resultado) return null;

  const { pagina } = resultado;
  return (
    <div className="space-y-3">
      {historico.length > 0 && (
        <DaletButton variant="secondary" size="sm" onClick={voltar}>
          ← Voltar para “{historico[historico.length - 1]}”
        </DaletButton>
      )}
      <div>
        <h3 className="text-sm font-semibold text-[var(--dalet-olive-950)]">
          {pagina.sentidos.length} sentido(s) de “{pagina.termo}” pelo
          original
        </h3>
        <p className="mt-0.5 text-xs text-[var(--dalet-ink-muted)]">
          {pagina.selo} A contagem é do código no interlinear; o mesmo
          original pode ser traduzido de outros jeitos. Os versículos
          abaixo de cada sentido são só uma amostra — a lista completa,
          de Gênesis a Apocalipse, abre no botão “Ver todas as
          ocorrências”.
        </p>
      </div>

      {pagina.sentidos.map((sentido) => (
        <article
          key={sentido.code}
          className="rounded-lg border border-[var(--dalet-gold-500)]/60 bg-[var(--dalet-ivory)]/70 px-3.5 py-3"
        >
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-dalet-mono text-xs font-bold text-[var(--dalet-gold-700)]">
              {sentido.code}
            </span>
            <span className="text-lg font-semibold leading-none text-[var(--dalet-olive-950)]">
              {sentido.originalWord}
            </span>
            {sentido.transliteration && (
              <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                {sentido.transliteration}
              </span>
            )}
            <span className="text-[11px] text-[var(--dalet-ink-subtle)]">
              {sentido.language === 'hebraico' ? 'Hebraico' : 'Grego'}
              {sentido.partOfSpeech ? ` · ${sentido.partOfSpeech}` : ''}
            </span>
            {sentido.totalOcorrencias !== null && (
              <span className="ml-auto text-xs font-semibold text-[var(--dalet-gold-700)]">
                {sentido.totalOcorrencias.toLocaleString('pt-BR')}{' '}
                ocorrência(s)
              </span>
            )}
          </div>

          <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-ink)]">
            <TextoComReferencias
              text={sentido.definitionPt}
              onOpenReference={(ref) =>
                onIrParaReferencia({
                  bookId: ref.bookId,
                  chapter: ref.chapter,
                  verse: ref.verseStart,
                })
              }
            />
          </p>
          {sentido.definitionPtStatus === 'ia' && (
            <p className="mt-0.5 text-[11px] text-[var(--dalet-ink-subtle)]">
              Português por IA · não revisado
            </p>
          )}

          {sentido.amostra.length > 0 && (
            <div className="mt-2 space-y-1.5">
              <p className="text-[11px] font-semibold text-[var(--dalet-ink-subtle)]">
                Amostra: {sentido.amostra.length}
                {sentido.totalOcorrencias !== null
                  ? ` de ${sentido.totalOcorrencias.toLocaleString('pt-BR')}`
                  : ''}{' '}
                ocorrência(s)
              </p>
              {sentido.amostra.map((ocorrencia) => (
                <button
                  key={`${ocorrencia.bookId}-${ocorrencia.chapter}-${ocorrencia.verse}`}
                  type="button"
                  onClick={() => onIrParaReferencia(ocorrencia)}
                  className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)]/60 px-3 py-2 text-left transition-colors cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                >
                  <span className="mb-0.5 block font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                    {ocorrencia.bookName} {ocorrencia.chapter}:
                    {ocorrencia.verse}
                  </span>
                  <span className="block font-serif text-sm leading-relaxed text-[var(--dalet-ink)]">
                    {ocorrencia.text}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap gap-2">
            <DaletButton
              variant="primary"
              size="sm"
              onClick={() => onVerOcorrencias(sentido.code)}
            >
              Ver todas as{' '}
              {sentido.totalOcorrencias !== null
                ? `${sentido.totalOcorrencias.toLocaleString('pt-BR')} `
                : ''}
              ocorrências de {sentido.code} · Gênesis a Apocalipse
            </DaletButton>
            <DaletButton
              variant="secondary"
              size="sm"
              onClick={() => onAbrirFichaStrong(sentido.code)}
            >
              Ficha completa
            </DaletButton>
          </div>
        </article>
      ))}

      <section aria-label="Palavras ligadas" className="space-y-2 pt-1">
        <div>
          <h4 className="text-sm font-semibold text-[var(--dalet-gold-700)]">
            Palavras ligadas
          </h4>
          <p className="mt-0.5 text-xs text-[var(--dalet-ink-muted)]">
            Família da raiz na base Strong, com a categoria gramatical
            indicada. Ligação de base, sem revisão editorial; tocar
            abre os sentidos da palavra ligada aqui mesmo.
          </p>
        </div>
        {pagina.palavrasLigadas.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {pagina.palavrasLigadas.map((ligada) => (
              <button
                key={ligada.code}
                type="button"
                onClick={() => abrirLigada(ligada.code)}
                className="max-w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]/70 px-3 py-2 text-left transition-colors cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="font-dalet-mono text-xs font-bold text-[var(--dalet-gold-700)]">
                    {ligada.code}
                  </span>
                  <span className="font-semibold text-[var(--dalet-olive-950)]">
                    {ligada.originalWord}
                  </span>
                  {ligada.transliteration && (
                    <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                      {ligada.transliteration}
                    </span>
                  )}
                  {ligada.totalOcorrencias !== null && (
                    <span className="text-[11px] font-semibold text-[var(--dalet-gold-700)]">
                      {ligada.totalOcorrencias.toLocaleString('pt-BR')}{' '}
                      ocorrência(s)
                    </span>
                  )}
                </span>
                {ligada.definitionPtCurta && (
                  <span className="mt-0.5 block text-sm leading-snug text-[var(--dalet-ink)]">
                    {ligada.definitionPtCurta}
                    {ligada.definitionPtStatus === 'ia'
                      ? ' · português por IA, não revisado'
                      : ''}
                  </span>
                )}
                <span className="mt-0.5 block text-[11px] text-[var(--dalet-ink-subtle)]">
                  {ligada.relacaoRotulo}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {pagina.ligadasIndisponiveis
              ? 'Não foi possível consultar as palavras ligadas agora; os sentidos acima continuam válidos.'
              : 'Sem palavras ligadas pela raiz na base para este termo.'}
          </p>
        )}
      </section>
      <section aria-label="Passagens relacionadas" className="space-y-2 pt-1">
        <div>
          <h4 className="text-sm font-semibold text-[var(--dalet-gold-700)]">
            Passagens relacionadas
          </h4>
          <p className="mt-0.5 text-xs text-[var(--dalet-ink-muted)]">
            Destinos das referências cruzadas das ocorrências acima,
            ordenados por ligações e votos da base. Não são ocorrências
            de “{pagina.termo}” nem entram na contagem da palavra;
            relação da base, sem revisão editorial.
          </p>
        </div>
        {pagina.passagensRelacionadas.length > 0 ? (
          <div className="space-y-2">
            {pagina.passagensRelacionadas.map((passagem) => (
              <article
                key={`${passagem.bookId}-${passagem.chapter}-${passagem.verse}-${passagem.verseEnd}`}
                className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)]/60 px-3 py-2"
              >
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-dalet-mono text-xs font-semibold">
                    <TextoComReferencias
                      text={`${passagem.bookName} ${passagem.chapter}:${passagem.verse}`}
                      onOpenReference={(ref) =>
                        onIrParaReferencia({
                          bookId: ref.bookId,
                          chapter: ref.chapter,
                          verse: ref.verseStart,
                        })
                      }
                    />
                  </span>
                  {passagem.verseEnd > passagem.verse && (
                    <span className="text-[11px] text-[var(--dalet-ink-subtle)]">
                      até o v. {passagem.verseEnd}
                    </span>
                  )}
                  <span className="ml-auto text-[11px] font-semibold text-[var(--dalet-gold-700)]">
                    {passagem.ligacoes} ligação(ões)
                  </span>
                </div>
                {passagem.text && (
                  <p className="mt-0.5 font-serif text-sm leading-relaxed text-[var(--dalet-ink)]">
                    {passagem.text}
                  </p>
                )}
                <p className="mt-0.5 text-[11px] text-[var(--dalet-ink-subtle)]">
                  {passagem.motivoRotulo}
                </p>
              </article>
            ))}
            <p className="text-[11px] text-[var(--dalet-ink-subtle)]">
              {pagina.relacionadasAtribuicao}
            </p>
          </div>
        ) : (
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {pagina.relacionadasIndisponiveis
              ? 'Não foi possível consultar as passagens relacionadas agora; os sentidos acima continuam válidos.'
              : 'Sem passagens relacionadas por referência cruzada para as ocorrências acima.'}
          </p>
        )}
      </section>
    </div>
  );
}
