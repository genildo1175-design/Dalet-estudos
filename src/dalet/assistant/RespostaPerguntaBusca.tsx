/**
 * Resposta à pergunta dentro da busca universal/Descobrir
 * (21 dez 2026: "quem foi Jesus?" devolvia 408 resultados de
 * busca, sem responder).
 *
 * Não é um segundo Assistente: usa o mesmo serviço e o mesmo
 * cérebro de respostas do Assistente de Investigação
 * (createAssistantAiService → /api/assistant/investigate), com o
 * modo de investigação que a pessoa já deixou escolhido lá.
 * Contagem/lista é medida na base sem IA; explicação/tema vai à
 * IA com texto bíblico e comentários existentes, crédito e selo.
 *
 * A resposta só é pedida no toque em "Responder" ou no Enter da
 * busca — nunca enquanto a pessoa ainda está digitando, para não
 * gastar chamada de IA a cada letra. Os resultados da busca
 * continuam abaixo, como exploração, sem substituir a resposta.
 * Seguimento ("e no Novo Testamento?", "mostra mais 10") herda a
 * pergunta anterior pelo mesmo contexto do Assistente.
 *
 * Página em modelo de revista eletrônica (pedido de Genildo em
 * 21 dez 2026, a partir da imagem de DALET | GENEALOGIAS): a
 * resposta é o artigo largo da edição — capa de estudo, título
 * serifado, selo e seções editoriais. O cabeçalho da revista e a
 * barra escura de sumário moram na tela da busca, que conhece os
 * capítulos de exploração; aqui fica só o artigo, sem duplicar.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  loadPersistedValue,
  oneOf,
} from '../core/usePersistedState';
import CAPA_RESPOSTA from '../../assets/images/inicio-hoje-assistente-v4.webp';
import { createAssistantAiService } from './assistantAiService';
import { INVESTIGATION_MODES } from './verifiableSourcesRetriever';
import type {
  AssistantInvestigationResult,
  AssistantQuestionContext,
  InvestigationModeId,
} from './contracts';

export interface RespostaPerguntaBuscaProps {
  /** Pergunta atual digitada na busca. */
  pergunta: string;
  /** Enter na busca incrementa: responde agora, sem novo toque. */
  responderAgora: number;
  /** Avisa a busca que a pergunta foi feita (recentes do aparelho). */
  aoResponder?: (pergunta: string) => void;
  onAbrirVersiculo: (bookId: string, chapter: number, verse: number) => void;
  onAbrirStrong?: (code: string) => void;
  /** Abre o Assistente com a pergunta, para o dossiê completo. */
  onContinuarNoAssistente: (pergunta: string) => void;
}

function bookIdPorNome(bookName: string): string | null {
  const norm = bookName
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
  const match = BIBLICAL_BOOKS.find(
    (book) =>
      book.name
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase() === norm ||
      book.abbr
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase() === norm,
  );
  return match?.id ?? null;
}

export function RespostaPerguntaBusca({
  pergunta,
  responderAgora,
  aoResponder,
  onAbrirVersiculo,
  onAbrirStrong,
  onContinuarNoAssistente,
}: RespostaPerguntaBuscaProps) {
  const aiService = useMemo(() => createAssistantAiService(), []);
  // Modo que a pessoa deixou no Assistente continua valendo aqui;
  // esta tela só lê, nunca grava por cima da escolha dela.
  const [modo] = useState<InvestigationModeId>(() =>
    loadPersistedValue(
      'dalet-assistente-modo-v1',
      'passagens',
      oneOf(INVESTIGATION_MODES.map((item) => item.id)),
    ),
  );
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] =
    useState<AssistantInvestigationResult | null>(null);
  const [perguntaRespondida, setPerguntaRespondida] = useState('');
  const [ultimaTroca, setUltimaTroca] = useState<{
    query: string;
    context: AssistantQuestionContext | null;
  } | null>(null);
  const sequenciaRef = useRef(0);
  const ultimoEnterRef = useRef(0);

  const perguntaLimpa = pergunta.trim().replace(/\s+/g, ' ');
  const respostaEhDestaPergunta =
    resultado !== null && perguntaRespondida === perguntaLimpa;

  const responder = async (texto: string) => {
    const limpa = texto.trim().replace(/\s+/g, ' ');
    if (limpa.length < 2 || carregando) return;
    const sequencia = ++sequenciaRef.current;
    setCarregando(true);
    setErro(null);
    aoResponder?.(limpa);
    try {
      const resposta = await aiService.runInvestigation({
        mode: modo,
        query: limpa,
        reference: '',
        strongCode: '',
        researcherNotes: '',
        previousQuery: ultimaTroca?.query ?? '',
        previousContext: ultimaTroca?.context ?? null,
      });
      if (sequencia !== sequenciaRef.current) return;
      setResultado(resposta);
      setPerguntaRespondida(limpa);
      setUltimaTroca({
        query: limpa,
        context: resposta.questionContext ?? null,
      });
    } catch (err) {
      if (sequencia !== sequenciaRef.current) return;
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível responder agora. Os resultados abaixo continuam para explorar; tente de novo em instantes.',
      );
    } finally {
      if (sequencia === sequenciaRef.current) setCarregando(false);
    }
  };

  // Enter na busca: responde a pergunta atual uma vez por Enter.
  useEffect(() => {
    if (responderAgora > 0 && responderAgora !== ultimoEnterRef.current) {
      ultimoEnterRef.current = responderAgora;
      void responder(pergunta);
    }
    // Só o Enter dispara; digitar não chama a IA.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responderAgora]);

  return (
    <section
      aria-label="Resposta à sua pergunta"
      data-pergunta-ancora="resposta"
      className="min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] shadow-sm"
    >
      <figure className="min-w-0">
        <img
          src={CAPA_RESPOSTA}
          alt="Caminho de pedra entre oliveiras ao entardecer, com lamparina acesa"
          width={960}
          height={540}
          loading="lazy"
          decoding="async"
          className="h-32 w-full object-cover sm:h-56"
        />
        <figcaption className="px-5 pt-3 text-xs leading-relaxed text-[var(--dalet-ink-subtle)] sm:px-7">
          Ilustração de estudo — o caminho da pergunta; não retrata a
          resposta nem as pessoas citadas nela.
        </figcaption>
      </figure>

      <div className="min-w-0 space-y-4 p-5 pt-4 sm:p-7 sm:pt-5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dalet-gold-700)]">
            01 · Artigo principal
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 className="font-serif text-[30px] font-semibold leading-tight text-[var(--dalet-olive-950)] sm:text-[36px]">
              Resposta
            </h3>
            {resultado && respostaEhDestaPergunta && (
              <span className="rounded-full border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dalet-gold-700)]">
                {resultado.seal ??
                  'Resposta gerada por IA a partir do acervo do Dalet · não revisada'}
              </span>
            )}
          </div>
        </div>

      {!resultado && !carregando && !erro && (
        <>
          <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
            Isso é uma pergunta, então a resposta vem primeiro — a partir
            do texto bíblico e dos comentários que já existem no Dalet,
            com as fontes e o selo indicados. Os resultados abaixo são
            para explorar depois, sem substituir a resposta.
          </p>
          <button
            type="button"
            onClick={() => void responder(perguntaLimpa)}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-5 text-base font-semibold text-white"
          >
            <Sparkles className="h-5 w-5" aria-hidden />
            Responder à pergunta
          </button>
        </>
      )}

      {carregando && (
        <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]" role="status">
          Consultando o texto bíblico e os comentários do Dalet…
          Contagem e lista são medidas na base; explicação leva alguns
          segundos.
        </p>
      )}

      {erro && !carregando && (
        <div className="space-y-3">
          <p className="text-base leading-relaxed text-[var(--dalet-ink)]" role="alert">
            {erro}
          </p>
          <button
            type="button"
            onClick={() => void responder(perguntaLimpa)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 text-base font-semibold text-[var(--dalet-olive-950)]"
          >
            Tentar responder de novo
          </button>
        </div>
      )}

      {resultado && !carregando && (
        <div className="min-w-0 space-y-4">
          {!respostaEhDestaPergunta && (
            <div className="space-y-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4">
              <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
                A resposta abaixo foi para “{perguntaRespondida}”. Você
                mudou a pergunta — responda a nova quando quiser, ou
                continue a conversa com ela (por exemplo: “e no Novo
                Testamento?”).
              </p>
              <button
                type="button"
                onClick={() => void responder(perguntaLimpa)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-5 text-base font-semibold text-white"
              >
                <Sparkles className="h-5 w-5" aria-hidden />
                Responder a esta pergunta
              </button>
            </div>
          )}

          <div>
            <h4 className="font-serif text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)] [overflow-wrap:anywhere] sm:text-[30px]">
              {resultado.summaryTitle}
            </h4>
            {resultado.understoodAs?.trim() && (
              <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
                Entendi assim: {resultado.understoodAs}
              </p>
            )}
            <p className="mt-3 max-w-3xl whitespace-pre-line text-[17px] leading-[1.75] text-[var(--dalet-ink)] [overflow-wrap:anywhere]">
              {resultado.directSynthesis}
            </p>
            {resultado.measuredCriterion?.trim() && (
              <p className="mt-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5 text-sm leading-relaxed text-[var(--dalet-ink-muted)] [overflow-wrap:anywhere]">
                {resultado.measuredCriterion}
                {resultado.measuredTiming?.trim() && (
                  <>
                    <br />
                    {resultado.measuredTiming}
                  </>
                )}
              </p>
            )}
            {(!resultado.hasSufficientData ||
              resultado.insufficientDataNotice.trim()) && (
              <p className="mt-3 rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-3.5 text-sm leading-relaxed text-[var(--dalet-ink)] [overflow-wrap:anywhere]">
                {resultado.insufficientDataNotice ||
                  'Não há base completa no Dalet para todos os detalhes desta pergunta; confira sempre no texto bíblico.'}
              </p>
            )}
          </div>

          {resultado.biblicalReferences.length > 0 && (
            <div className="space-y-3 border-t border-[var(--dalet-border)] pt-5">
              <h5 className="font-serif text-[21px] font-semibold leading-snug text-[var(--dalet-olive-950)]">
                Para conferir na Bíblia
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {resultado.biblicalReferences.map((ref, index) => {
                  const bookId = bookIdPorNome(ref.bookName);
                  const rotulo = `${ref.bookName} ${ref.chapter}:${ref.verse}`;
                  return bookId ? (
                    <button
                      key={`${rotulo}-${index}`}
                      type="button"
                      onClick={() =>
                        onAbrirVersiculo(bookId, ref.chapter, ref.verse)
                      }
                      aria-label={`Abrir ${rotulo} no Leitor`}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3.5 text-sm font-semibold text-[var(--dalet-olive-950)]"
                    >
                      {rotulo}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  ) : (
                    <span
                      key={`${rotulo}-${index}`}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--dalet-border)] px-3.5 text-sm text-[var(--dalet-ink-muted)]"
                    >
                      {rotulo}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {(resultado.classicCommentaries?.length ?? 0) > 0 && (
            <div className="space-y-3 border-t border-[var(--dalet-border)] pt-5">
              <h5 className="font-serif text-[21px] font-semibold leading-snug text-[var(--dalet-olive-950)]">
                Nos comentários que já existem no Dalet
              </h5>
              {resultado.classicCommentaries!.map((item, index) => (
                <article
                  key={`${item.authorName}-${item.label}-${index}`}
                  className="min-w-0 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="min-w-0 font-serif text-[20px] font-semibold leading-snug text-[var(--dalet-olive-950)] [overflow-wrap:anywhere]">
                      {item.authorName}{' '}
                      <span className="text-sm font-normal text-[var(--dalet-ink-muted)]">
                        ({item.authorYears})
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onAbrirVersiculo(item.bookId, item.chapter, item.verseStart)
                      }
                      className="min-h-[44px] text-sm font-semibold text-[var(--dalet-linked-word)] underline-offset-4 hover:underline"
                    >
                      {item.label} — abrir no Leitor →
                    </button>
                  </div>
                  <p className="mt-1.5 line-clamp-4 text-base leading-relaxed text-[var(--dalet-ink)] [overflow-wrap:anywhere]">
                    {item.excerpt}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                    {item.credit} · {item.seal}
                  </p>
                </article>
              ))}
            </div>
          )}

          {(resultado.originalWords?.length ?? 0) > 0 && onAbrirStrong && (
            <div className="space-y-3 border-t border-[var(--dalet-border)] pt-5">
              <h5 className="font-serif text-[21px] font-semibold leading-snug text-[var(--dalet-olive-950)]">
                No original
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {resultado.originalWords!.map((word) => (
                  <button
                    key={word.code}
                    type="button"
                    onClick={() => onAbrirStrong(word.code)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3.5 text-sm font-semibold text-[var(--dalet-olive-950)]"
                  >
                    <span dir={word.language === 'hebraico' ? 'rtl' : 'ltr'}>
                      {word.original}
                    </span>
                    · Strong {word.code}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                Definições em português traduzidas por IA a partir do
                verbete Strong · não revisadas.
              </p>
            </div>
          )}

          <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)] [overflow-wrap:anywhere]">
            {resultado.nonAuthoritativeNotice}
          </p>

          <button
            type="button"
            onClick={() => onContinuarNoAssistente(perguntaRespondida)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 text-base font-semibold text-[var(--dalet-olive-950)]"
          >
            Continuar no Assistente
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
      </div>
    </section>
  );
}
