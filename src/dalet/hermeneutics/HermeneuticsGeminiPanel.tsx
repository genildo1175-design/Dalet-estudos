import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  EpistemicTier,
  HermeneuticsGeminiAssistResult,
  HermeneuticsGeminiEpistemicSuggestion,
  HermeneuticsPassageDossier,
} from './contracts';

export interface HermeneuticsGeminiPanelProps {
  dossier: HermeneuticsPassageDossier;
  assistResult: HermeneuticsGeminiAssistResult | null;
  isLoading: boolean;
  errorMessage: string | null;
  onRequestAssist: (focus: string) => void;
  onAddSuggestionToBoard: (suggestion: HermeneuticsGeminiEpistemicSuggestion) => void;
}

const TIER_LABELS: Record<EpistemicTier, string> = {
  text_affirms: 'O que o texto afirma',
  can_be_inferred: 'O que pode ser inferido',
  theological_interpretation: 'Interpretação teológica',
  remains_controversial: 'O que permanece controverso',
};

const FOCUS_PRESETS = [
  'Distinguir o que o texto afirma do que é inferência ou tradição teológica',
  'Mapear metáforas, simbolismos, tipologia ou profecia sem alegorismo arbitrário',
  'Comparar interpretações históricas e escolas hermenêuticas divergentes',
];

export function HermeneuticsGeminiPanel({
  dossier,
  assistResult,
  isLoading,
  errorMessage,
  onRequestAssist,
  onAddSuggestionToBoard,
}: HermeneuticsGeminiPanelProps) {
  const [focusInput, setFocusInput] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;
    onRequestAssist(
      focusInput.trim() ||
        'Organizar possibilidades interpretativas nos 4 níveis epistêmicos e apontar divergências entre escolas.',
    );
  };

  return (
    <aside
      aria-label="Assistência metodológica de IA em Hermenêutica"
      className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-4"
    >
      <div className="border-b border-[var(--dalet-border)] pb-3">
        <div className="flex items-center gap-2">
          <Sparkles
            className="h-4 w-4 text-[var(--dalet-gold)]"
            strokeWidth={1.75}
          />
          <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
            Assistência de IA · Hermenêutica
          </h3>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
          Organiza possibilidades interpretativas e perguntas comparativas para{' '}
          <strong className="text-[var(--dalet-text)]">
            {dossier.reference}
          </strong>
          , sem apresentar opiniões como verdades textuais.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="hermeneutics-gemini-focus"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
          >
            Foco da investigação
          </label>
          <textarea
            id="hermeneutics-gemini-focus"
            rows={3}
            value={focusInput}
            onChange={(e) => setFocusInput(e.target.value)}
            placeholder="Ex.: Que pontos permanecem controversos entre a escola histórico-gramatical e a leitura tipológica nesta passagem?"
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
              ? 'Organizando investigação...'
              : 'Organizar Possibilidades com IA'}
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
              {assistResult.methodologicalCaution}
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
              Classificação Sugerida (Não é verdade textual automática)
            </h4>
            <ul className="divide-y divide-[var(--dalet-border)]">
              {assistResult.epistemicSuggestions.map((item, idx) => (
                <li
                  key={`${item.statement}-${idx}`}
                  className="py-2.5 first:pt-0 last:pb-0 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--dalet-gold)]">
                      {TIER_LABELS[item.tier] ?? item.tier}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddSuggestionToBoard(item)}
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[var(--dalet-olive)] hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Levar p/ matriz</span>
                    </button>
                  </div>
                  <p className="mt-1 font-medium text-[var(--dalet-text)]">
                    {item.statement}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--dalet-text-muted)]">
                    <strong>Base:</strong> {item.textualGrounding}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--dalet-text-subtle)]">
                    <strong>Critério:</strong> {item.whyThisTier}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 border-t border-[var(--dalet-border)] pt-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
              Questões Comparativas por Escola
            </h4>
            <ul className="divide-y divide-[var(--dalet-border)]">
              {assistResult.schoolComparisonPrompts.map((prompt, idx) => (
                <li
                  key={`${prompt.schoolOrMethod}-${idx}`}
                  className="py-2.5 first:pt-0 last:pb-0 text-xs"
                >
                  <p className="font-semibold text-[var(--dalet-text)]">
                    {prompt.schoolOrMethod}
                  </p>
                  <p className="mt-1 text-[var(--dalet-text-muted)]">
                    {prompt.guidingQuestion}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--dalet-text-subtle)]">
                    <strong>Risco a evitar:</strong> {prompt.interpretiveRisk}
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
