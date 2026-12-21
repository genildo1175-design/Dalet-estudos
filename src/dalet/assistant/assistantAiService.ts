import {
  INVESTIGATION_MODES,
  retrieveVerifiableSources,
} from './verifiableSourcesRetriever';
import type {
  AssistantInvestigationRequest,
  AssistantInvestigationResult,
  GroundedSourceSnippet,
} from './contracts';

const aiResponseCache = new Map<string, AssistantInvestigationResult>();
const MAX_AI_CACHE_ENTRIES = 30;

function normalizeKeyPart(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildRequestCacheKey(req: AssistantInvestigationRequest): string {
  return [
    req.mode,
    normalizeKeyPart(req.reference),
    normalizeKeyPart(req.strongCode),
    normalizeKeyPart(req.query),
    normalizeKeyPart(req.researcherNotes),
    normalizeKeyPart(req.previousQuery ?? ''),
    req.previousContext ? JSON.stringify(req.previousContext) : '',
  ].join('::');
}

export interface AssistantAiService {
  runInvestigation: (
    request: AssistantInvestigationRequest,
  ) => Promise<AssistantInvestigationResult>;
  previewVerifiableSources: (
    request: Omit<AssistantInvestigationRequest, 'researcherNotes' | 'forceRefresh'>,
  ) => Promise<GroundedSourceSnippet[]>;
  clearCache: () => void;
}

/**
 * Serviço isolado de integração com a IA para o Assistente de Investigação Bíblica.
 * Consulta primeiro fontes verificáveis sob demanda e aplica cache em memória.
 */
export function createAssistantAiService(): AssistantAiService {
  return {
    async previewVerifiableSources(request) {
      const bundle = await retrieveVerifiableSources({
        mode: request.mode,
        query: request.query,
        reference: request.reference,
        strongCode: request.strongCode,
      });
      return bundle.snippets;
    },

    async runInvestigation(
      request: AssistantInvestigationRequest,
    ): Promise<AssistantInvestigationResult> {
      const cacheKey = buildRequestCacheKey(request);
      if (!request.forceRefresh) {
        const cached = aiResponseCache.get(cacheKey);
        if (cached) {
          return { ...cached, fromCache: true };
        }
      }

      const modeMeta =
        INVESTIGATION_MODES.find((m) => m.id === request.mode) ??
        INVESTIGATION_MODES[0];

      const sourcesBundle = await retrieveVerifiableSources({
        mode: request.mode,
        query: request.query,
        reference: request.reference,
        strongCode: request.strongCode,
      });

      const response = await fetch('/api/assistant/investigate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mode: request.mode,
          modeLabel: modeMeta.label,
          query: request.query,
          reference: request.reference,
          strongCode: request.strongCode,
          verifiedContext: sourcesBundle.serializedContext,
          researcherNotes: request.researcherNotes,
          previousQuery: request.previousQuery ?? '',
          previousContext: request.previousContext
            ? JSON.stringify(request.previousContext)
            : '',
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | (Partial<AssistantInvestigationResult> & { error?: string })
        | null;

      if (!response.ok || !payload) {
        // Nunca mostrar "Erro HTTP N" cru: o servidor manda a
        // mensagem honesta; se nem isso vier (falha da plataforma),
        // a tela explica em linguagem simples.
        const errorMsg =
          payload?.error ||
          (response.status === 429
            ? 'O limite de perguntas à IA foi atingido por agora. Tente de novo mais tarde — o estudo continua no texto.'
            : response.status === 503
              ? 'O assistente de IA está indisponível no momento. O restante do Dalet continua funcionando.'
              : 'A IA não respondeu agora. Tente de novo em instantes. O restante do Dalet continua funcionando.');
        throw new Error(errorMsg);
      }

      const result: AssistantInvestigationResult = {
        model: payload.model ?? 'IA',
        provenance: payload.provenance ?? 'ai_assisted',
        seal:
          payload.seal ??
          'Resposta gerada por IA a partir do acervo do Dalet · não revisada',
        fromCache: false,
        summaryTitle: payload.summaryTitle ?? 'Investigação Bíblica',
        directSynthesis: payload.directSynthesis ?? '',
        measuredCriterion: payload.measuredCriterion ?? '',
        measuredTiming: payload.measuredTiming ?? '',
        understoodAs: payload.understoodAs ?? '',
        questionContext: payload.questionContext ?? null,
        hasSufficientData: Boolean(payload.hasSufficientData ?? true),
        insufficientDataNotice: payload.insufficientDataNotice ?? '',
        nonAuthoritativeNotice:
          payload.nonAuthoritativeNotice ||
          'Esta resposta é um instrumento auxiliar de pesquisa e não possui autoridade doutrinária nem substitui o texto bíblico.',
        biblicalReferences: Array.isArray(payload.biblicalReferences)
          ? payload.biblicalReferences
          : [],
        consultedSources: Array.isArray(payload.consultedSources)
          ? payload.consultedSources
          : [],
        textualAndHistoricalFacts: Array.isArray(
          payload.textualAndHistoricalFacts,
        )
          ? payload.textualAndHistoricalFacts
          : [],
        hypotheses: Array.isArray(payload.hypotheses) ? payload.hypotheses : [],
        interpretations: Array.isArray(payload.interpretations)
          ? payload.interpretations
          : [],
        studyOutline: Array.isArray(payload.studyOutline)
          ? payload.studyOutline
          : [],
        investigationQuestions: Array.isArray(payload.investigationQuestions)
          ? payload.investigationQuestions
          : [],
        groundedSnippets: sourcesBundle.snippets,
        classicCommentaries: Array.isArray(payload.classicCommentaries)
          ? payload.classicCommentaries
          : [],
        originalWords: Array.isArray(payload.originalWords)
          ? payload.originalWords
          : [],
        media: Array.isArray(payload.media) ? payload.media : [],
      };

      if (aiResponseCache.size >= MAX_AI_CACHE_ENTRIES) {
        const firstKey = aiResponseCache.keys().next().value;
        if (firstKey) aiResponseCache.delete(firstKey);
      }
      aiResponseCache.set(cacheKey, result);

      return result;
    },

    clearCache() {
      aiResponseCache.clear();
    },
  };
}
