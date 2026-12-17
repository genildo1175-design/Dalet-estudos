import { useCallback, useState } from 'react';
import {
  ArrowRight, BookOpen, Check, HelpCircle, RotateCcw, Trophy, X,
} from 'lucide-react';
import { wikimediaThumb } from '../data/wikimediaThumb';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  generateQuizRound,
  QUIZ_LEVELS,
  QUIZ_QUESTIONS_PER_ROUND,
  type QuizLevel,
  type QuizQuestion,
} from '../services/quizService';

/**
 * Quiz bíblico em português brasileiro, em três níveis por faixa
 * (baixo/crianças, médio/adolescentes e jovens, avançado/adultos e
 * estudantes), escolhido pelo próprio usuário. Perguntas sorteadas a
 * cada rodada das bases reais do Dalet, placar, feedback imediato com
 * a referência e botão para abrir a passagem no Leitor.
 */

type Phase = 'choose' | 'loading' | 'playing' | 'finished' | 'error';

const WIKI = (file: string) => wikimediaThumb(file, 500);

/** Imagem de fundo por nível — domínio público, com crédito no cartão;
 *  se falhar, o gradiente sustenta. */
const LEVEL_STYLES: Record<QuizLevel, {
  bg: string; ink: string; art: { src: string; credit: string };
}> = {
  baixo: {
    bg: 'linear-gradient(135deg,#3E6B35,#1A524F)', ink: '#fff',
    art: { src: WIKI('David_with_the_Head_of_Goliath-Caravaggio_(1610).jpg'), credit: 'Caravaggio, Davi e Golias · domínio público' },
  },
  medio: {
    bg: 'linear-gradient(135deg,#224B79,#0F5E6B)', ink: '#fff',
    art: { src: WIKI('Rembrandt_Christ_in_the_Storm_on_the_Lake_of_Galilee.jpg'), credit: 'Rembrandt, Cristo na Tempestade · domínio público' },
  },
  avancado: {
    bg: 'linear-gradient(135deg,#6B4C9A,#3B2A5D)', ink: '#fff',
    art: { src: WIKI('Codex_Sinaiticus.jpg'), credit: 'Códice Sinaítico, British Library · domínio público' },
  },
};

export default function QuizBiblico({
  onOpenVerse,
}: {
  onOpenVerse: (reference: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>('choose');
  const [level, setLevel] = usePersistedState<QuizLevel>(
    'dalet-quiz-nivel-v1',
    'medio',
    oneOf(QUIZ_LEVELS.map((item) => item.id)),
  );
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const start = useCallback(async (chosen: QuizLevel) => {
    setLevel(chosen);
    setPhase('loading');
    setPicked(null);
    setScore(0);
    setCurrent(0);
    try {
      const round = await generateQuizRound(chosen, QUIZ_QUESTIONS_PER_ROUND);
      if (round.length === 0) {
        setPhase('error');
        return;
      }
      setQuestions(round);
      setPhase('playing');
    } catch {
      setPhase('error');
    }
  }, []);

  const question = questions[current];
  const levelInfo = QUIZ_LEVELS.find((l) => l.id === level);

  const choose = (index: number) => {
    if (picked !== null || !question) return;
    setPicked(index);
    if (index === question.correctIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (current + 1 >= questions.length) {
      setPhase('finished');
    } else {
      setCurrent((c) => c + 1);
      setPicked(null);
    }
  };

  return (
    <div className="dalet-home-card p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-[#6B4C9A]">
          <HelpCircle className="w-4 h-4" /> Quiz bíblico
        </div>
        {phase === 'playing' && (
          <span className="text-sm font-semibold text-[var(--home-ink-muted)]">
            {levelInfo?.label} · Pergunta {current + 1} de {questions.length} · Acertos: {score}
          </span>
        )}
      </div>

      {phase === 'choose' && (
        <>
          <h3 className="dalet-home-serif text-[1.45rem] font-semibold text-[var(--home-ink)] leading-snug">
            Escolha o nível e responda {QUIZ_QUESTIONS_PER_ROUND} perguntas sorteadas
          </h3>
          <p className="text-[15px] text-[var(--home-ink-muted)]">
            Perguntas em português, geradas das bases reais do Dalet — a cada
            rodada, perguntas diferentes. Quem escolhe o nível é você.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {QUIZ_LEVELS.map((info) => (
              <button
                key={info.id}
                type="button"
                onClick={() => void start(info.id)}
                className="relative overflow-hidden rounded-3xl p-4 text-left cursor-pointer shadow-sm min-h-[132px] flex flex-col justify-between gap-2"
                style={{ background: LEVEL_STYLES[info.id].bg, color: LEVEL_STYLES[info.id].ink }}
              >
                <img src={LEVEL_STYLES[info.id].art.src} alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.42 }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(160deg,rgba(0,0,0,0.42),rgba(0,0,0,0.66))' }} />
                <span className="relative">
                  <span className="block text-[19px] font-semibold leading-snug">{info.label}</span>
                  <span className="block text-[13px] font-semibold uppercase tracking-wider opacity-85">
                    {info.audience}
                  </span>
                </span>
                <span className="relative block text-[13px] opacity-90">{info.description}</span>
                {/* Crédito no fluxo, abaixo da descrição: visível e sem
                    sobrepor quando quebra de linha em cartão estreito. */}
                <span className="relative block text-right text-[11px] leading-tight text-white/80 break-words">{LEVEL_STYLES[info.id].art.credit}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {phase === 'loading' && (
        <p className="text-[15px] text-[var(--home-ink-muted)]">
          Sorteando perguntas do nível {levelInfo?.label.toLowerCase()} nas bases do Dalet…
        </p>
      )}

      {phase === 'error' && (
        <div className="space-y-3">
          <p className="text-[15px] text-[var(--home-ink-muted)]">
            Não foi possível montar a rodada agora. Confira a conexão e tente de novo.
          </p>
          <button
            type="button"
            onClick={() => setPhase('choose')}
            className="min-h-[44px] px-5 rounded-full text-sm font-semibold text-white cursor-pointer"
            style={{ backgroundColor: '#6B4C9A' }}
          >
            Voltar aos níveis
          </button>
        </div>
      )}

      {phase === 'playing' && question && (
        <>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--home-surface-soft)' }}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${((current + (picked !== null ? 1 : 0)) / questions.length) * 100}%`,
                backgroundColor: '#6B4C9A',
              }}
            />
          </div>
          <p className="text-[13px] font-semibold uppercase tracking-wider text-[var(--home-ink-subtle)]">
            {question.typeLabel}
            {question.usesStrongPt ? ' · PT · IA' : ''}
          </p>
          <h3 className="dalet-home-serif text-[1.35rem] sm:text-[1.45rem] font-semibold text-[var(--home-ink)] leading-snug break-words">
            {question.prompt}
          </h3>
          <div className="space-y-2">
            {question.options.map((option, index) => {
              const answered = picked !== null;
              const isCorrect = index === question.correctIndex;
              const isPicked = index === picked;
              return (
                <button
                  key={`${question.id}-${index}`}
                  type="button"
                  onClick={() => choose(index)}
                  disabled={answered}
                  className="w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left cursor-pointer flex items-center justify-between gap-3 disabled:cursor-default"
                  style={{
                    backgroundColor:
                      answered && isCorrect
                        ? 'var(--home-quiz-correct-bg)'
                        : answered && isPicked
                          ? 'var(--home-quiz-wrong-bg)'
                          : 'var(--home-surface-soft)',
                    borderColor:
                      answered && isCorrect
                        ? 'var(--home-quiz-correct-border)'
                        : answered && isPicked
                          ? 'var(--home-quiz-wrong-border)'
                          : 'var(--home-border)',
                    color: 'var(--home-ink)',
                  }}
                >
                  <span className="text-[16px] break-words">{option}</span>
                  {answered && isCorrect && <Check className="w-5 h-5 shrink-0" />}
                  {answered && isPicked && !isCorrect && <X className="w-5 h-5 shrink-0" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="space-y-3">
              <p className="text-[15px] text-[var(--home-ink)]">
                <strong>{picked === question.correctIndex ? 'Isso mesmo! ' : 'Não foi dessa vez. '}</strong>
                {question.explanation}
              </p>
              <p className="text-[13px] text-[var(--home-ink-subtle)]">
                {question.sourceLabel}
                {question.usesStrongPt ? ' · significado em português traduzido por IA, não revisado' : ''}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenVerse(question.reference)}
                  className="min-h-[44px] px-4 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center gap-2 border"
                  style={{
                    borderColor: 'var(--home-border)',
                    color: 'var(--home-teal)',
                    backgroundColor: 'var(--home-surface-soft)',
                  }}
                >
                  <BookOpen className="w-4 h-4" /> Abrir {question.reference} no Leitor
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="min-h-[44px] px-5 rounded-full text-sm font-semibold text-white cursor-pointer inline-flex items-center gap-2"
                  style={{ backgroundColor: '#6B4C9A' }}
                >
                  {current + 1 >= questions.length ? 'Ver resultado' : 'Próxima pergunta'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {phase === 'finished' && (
        <div className="space-y-4 text-center py-2">
          <Trophy className="w-10 h-10 mx-auto text-[#C69B3A]" />
          <h3 className="dalet-home-serif text-[1.6rem] font-semibold text-[var(--home-ink)]">
            Você acertou {score} de {questions.length}
          </h3>
          <p className="text-[15px] text-[var(--home-ink-muted)]">
            {score === questions.length
              ? 'Rodada perfeita no nível ' + (levelInfo?.label.toLowerCase() ?? '') + '!'
              : score >= Math.ceil(questions.length * 0.7)
                ? 'Muito bem! Continue firme no nível ' + (levelInfo?.label.toLowerCase() ?? '') + '.'
                : 'Bom começo — cada rodada sorteia perguntas novas para aprender mais.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => void start(level)}
              className="min-h-[46px] px-5 rounded-full text-sm font-semibold text-white cursor-pointer inline-flex items-center gap-2"
              style={{ backgroundColor: '#6B4C9A' }}
            >
              <RotateCcw className="w-4 h-4" /> Jogar de novo (perguntas novas)
            </button>
            <button
              type="button"
              onClick={() => setPhase('choose')}
              className="min-h-[46px] px-5 rounded-full text-sm font-semibold cursor-pointer border"
              style={{
                borderColor: 'var(--home-border)',
                color: 'var(--home-ink)',
                backgroundColor: 'var(--home-surface-soft)',
              }}
            >
              Trocar de nível
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
