import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  ExegesisGeminiAssistResult,
  ExegesisPassageDossier,
} from './contracts';

export interface ExegesisGeminiPanelProps {
  dossier: ExegesisPassageDossier;
  assistResult: ExegesisGeminiAssistResult | null;
  isLoading: boolean;
  errorMessage: string | null;
  onRequestAssist: (focus: string) => void;
  onAppendQuestionToNotes: (text: string) => void;
}

const FOCUS_PRESETS = [
  'Organizar perguntas de observação e contexto histórico-cultural',
  'Sugerir hipóteses sobre termos originais e estrutura sintática',
  'Verificar relações bíblicas e limites interpretativos da perícope',
];

export function ExegesisGeminiPanel({
  dossier,
  assistResult,
  isLoading,
  errorMessage,
  onRequestAssist,
  onAppendQuestionToNotes,
}: ExegesisGeminiPanelProps) {
  const [focusInput, setFocusInput] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;
    onRequestAssist(
      focusInput.trim() ||
        'Organizar perguntas exegéticas e hipóteses preliminares separando dados de interpretações.',
    );
  };

  return (
    <aside
      aria-label="Assistência metodológica de IA"
      className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-4"
    >
      <div className="border-b border-[var(--dalet-border)] pb-3">
        <div className="flex items-center gap-2">
          <Sparkles
            className="h-4 w-4 text-[var(--dalet-gold)]"
            strokeWidth={1.75}
          />
          <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
            Assistência de IA · Método
          </h3>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
          Auxilia a organizar perguntas e hipóteses para{' '}
          <strong className="text-[var(--dalet-text)]">
            {dossier.reference}
          </strong>
          , separando explicitamente dados documentados de hipóteses
          interpretativas.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="exegesis-gemini-focus"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
          >
            Foco da investigação
          </label>
          <textarea
            id="exegesis-gemini-focus"
            rows={3}
            value={focusInput}
            onChange={(e) => setFocusInput(e.target.value)}
            placeholder="Ex.: Que perguntas devo testar sobre o gênero literário e a sintaxe de abertura desta passagem?"
            className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-3 text-xs leading-relaxed text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FOCUS_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setFocusInput(preset)}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-1 text-left text-[11px] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-text)]"
            >
              {preset}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-4 py-2 text-xs font-medium text-[var(--dalet-on-olive)] transition-colors hover:bg-[var(--dalet-olive-deep)] disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span>
            {isLoading
              ? 'Organizando perguntas e hipóteses...'
              : 'Organizar Perguntas e Hipóteses'}
          </span>
        </button>
      </form>

      {errorMessage && (
        <div className="rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-3.5 text-xs text-[var(--dalet-danger)]">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <p className="leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      {assistResult && (
        <div className="space-y-4 border-t border-[var(--dalet-border)] pt-4">
          <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 text-[11px]">
            <p className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold)]">
              {assistResult.seal ??
                'Resposta gerada por IA a partir do acervo do Dalet · não revisada'}
            </p>
            <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
              {assistResult.documentedBoundaryNote}
            </p>
          </div>

          {/* Perguntas investigativas */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
              Perguntas para Investigação
            </h4>
            <ul className="divide-y divide-[var(--dalet-border)]">
              {assistResult.guidingQuestions.map((q, idx) => (
                <li key={`${q.question}-${idx}`} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--dalet-gold)]">
                      {q.category}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAppendQuestionToNotes(
                          `[${q.category}] ${q.question} — Finalidade: ${q.methodologicalPurpose}`,
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--dalet-olive)] hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Copiar p/ notas</span>
                    </button>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[var(--dalet-text)]">
                    {q.question}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--dalet-text-muted)]">
                    {q.methodologicalPurpose}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Hipóteses interpretativas */}
          <div className="space-y-2.5 border-t border-[var(--dalet-border)] pt-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
              Hipóteses Interpretativas (IA — Requer Verificação)
            </h4>
            <ul className="divide-y divide-[var(--dalet-border)]">
              {assistResult.interpretiveHypotheses.map((h, idx) => (
                <li
                  key={`${h.hypothesisTitle}-${idx}`}
                  className="py-2.5 first:pt-0 last:pb-0 text-xs"
                >
                  <p className="font-semibold text-[var(--dalet-text)]">
                    {h.hypothesisTitle}
                  </p>
                  <p className="mt-1 text-[var(--dalet-text-muted)]">
                    <strong className="text-[var(--dalet-text)]">Indícios:</strong>{' '}
                    {h.supportingClues}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--dalet-text-subtle)]">
                    <strong>Cautela:</strong> {h.limitsAndCautions}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </aside>
  );
}
