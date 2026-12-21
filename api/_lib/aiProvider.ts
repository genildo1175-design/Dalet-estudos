/**
 * Provedor de IA do Dalet Estudos (Fase 7) — SOMENTE servidor.
 *
 * A IA roda na nuvem do provedor, nunca no aparelho do usuário.
 * A chave fica só na variável de ambiente do servidor
 * (GEMINI_API_KEY na Vercel / .env.local em desenvolvimento):
 * nunca no app, nunca no chat, nunca em arquivo do repositório.
 *
 * Arquitetura trocável: as rotas falam com a interface AiProvider;
 * trocar Gemini por Groq/OpenRouter/Cloudflare depois é escrever
 * outro provedor aqui, sem mexer nas telas nem nas rotas.
 */
import { GoogleGenAI, Type } from '@google/genai';

export { Type };

export type AiErrorCode =
  | 'not_configured'
  | 'invalid_api_key'
  | 'model_unavailable'
  | 'quota_exceeded'
  | 'provider_error'
  | 'empty_response'
  | 'invalid_response';

export class AiProviderError extends Error {
  readonly code: AiErrorCode;
  /** Segundos sugeridos para tentar de novo, quando o provedor informa. */
  readonly retryAfterSeconds?: number;

  constructor(code: AiErrorCode, message: string, retryAfterSeconds?: number) {
    super(message);
    this.name = 'AiProviderError';
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface AiStructuredRequest {
  systemInstruction: string;
  prompt: string;
  /** Schema no formato do SDK (Type.OBJECT etc.). */
  responseSchema: Record<string, unknown>;
  /** Teto de espera por tentativa/modelo (ms); padrão 25s. */
  timeoutMs?: number;
  /**
   * Orçamento total (ms) de todas as tentativas somadas; padrão
   * 50s, abaixo dos 60s da função publicada. Sem ele, três modelos
   * esperando 45s um depois do outro estouravam a função e a tela
   * só via o erro genérico (diagnóstico de 21 dez 2026: provedor
   * devolvendo 503/504 em todos os modelos, respostas boas só no
   * reserva e depois de 50s ou mais).
   */
  totalTimeoutMs?: number;
  /** Teto de saída; padrão 4096. */
  maxOutputTokens?: number;
}

export interface AiStructuredResult {
  data: Record<string, unknown>;
  /** Modelo que realmente respondeu (pode ser um reserva). */
  model: string;
}

export interface AiProvider {
  readonly providerName: string;
  readonly model: string;
  generateStructured(
    request: AiStructuredRequest,
  ): Promise<AiStructuredResult>;
}

/** Forma mínima do cliente, para teste local com stub (sem chave). */
export interface AiGenerateClient {
  models: {
    generateContent(params: Record<string, unknown>): Promise<{
      text?: string;
      candidates?: { finishReason?: string }[];
      promptFeedback?: { blockReason?: string };
    }>;
  };
}

/**
 * Modelo padrão do plano gratuito (conferido em 13 dez 2026 na
 * documentação oficial de modelos/preços da Gemini API).
 *
 * ATENÇÃO — causa do "A IA não respondeu agora" em 13 dez 2026:
 * o padrão anterior, 'gemini-2.5-flash', foi aposentado para
 * usuários/projetos novos (acesso limitado a usuários antigos
 * desde set/2026 e descontinuado em nov/2026). Com a chave nova
 * de Genildo, o provedor devolveu ApiError 404 (log de runtime
 * da Vercel, POST /api/assistant/investigate) e a tela caiu na
 * mensagem genérica. Não era a chave.
 *
 * GEMINI_MODEL no servidor troca sem precisar de novo deploy de
 * código (só republicar para a variável valer). Se o modelo
 * configurado responder 404/modelo indisponível, tentamos os
 * reservas gratuitos abaixo, na ordem, antes de desistir — assim
 * uma aposentadoria futura não derruba a IA de novo em silêncio.
 */
export const DEFAULT_AI_MODEL = 'gemini-3.8-flash';

export const FALLBACK_AI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
] as const;

function readModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_AI_MODEL;
}

/** Extrai status HTTP de erros do SDK sem vazar a mensagem bruta. */
function providerStatus(err: unknown): number | null {
  if (typeof err !== 'object' || err === null) return null;
  const record = err as Record<string, unknown>;
  for (const field of ['status', 'code', 'statusCode']) {
    const value = record[field];
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && /^\d{3}$/.test(value)) {
      return Number(value);
    }
  }
  const message = typeof record.message === 'string' ? record.message : '';
  const match = message.match(/\b(400|401|403|404|429|500|502|503)\b/);
  return match ? Number(match[1]) : null;
}

/**
 * Chave recusada pelo provedor (apagada, errada, de outro projeto
 * ou sem permissão). O Gemini responde 400 API_KEY_INVALID
 * ("API key not valid") ou 401/403. A mensagem bruta nunca sai
 * daqui — só o código, para a tela dizer o que conferir.
 */
function isInvalidKeyError(err: unknown): boolean {
  const status = providerStatus(err);
  const message =
    err instanceof Error ? err.message.toLowerCase() : '';
  if (
    message.includes('api_key_invalid') ||
    message.includes('api key not valid') ||
    message.includes('api key expired') ||
    message.includes('invalid api key')
  ) {
    return true;
  }
  return status === 401 || status === 403;
}

function isQuotaError(err: unknown): boolean {
  if (providerStatus(err) === 429) return true;
  const message =
    err instanceof Error ? err.message.toLowerCase() : '';
  return (
    message.includes('resource_exhausted') ||
    message.includes('quota') ||
    message.includes('rate limit')
  );
}

/**
 * Modelo indisponível para esta chave/projeto (aposentado, nome
 * errado ou fora do plano): o provedor responde 404 NOT_FOUND.
 */
function isModelUnavailableError(err: unknown): boolean {
  if (providerStatus(err) === 404) return true;
  const message =
    err instanceof Error ? err.message.toLowerCase() : '';
  return (
    message.includes('not_found') ||
    (message.includes('model') &&
      (message.includes('not found') ||
        message.includes('not supported') ||
        message.includes('no longer available')))
  );
}

/**
 * Falha transitória do provedor (indisponível, erro interno, tempo
 * esgotado, rede): vale tentar o próximo modelo reserva em vez de
 * derrubar a resposta. Causa provável do erro ao vivo de 18 dez
 * 2026 na pesquisa da Linha do Tempo: a rota nova somava consulta
 * às fontes + prompt maior e só tentava reserva em modelo
 * indisponível (404); um 503/tempo esgotado no modelo principal
 * virava direto o erro genérico na tela.
 */
function isTransientProviderError(err: unknown): boolean {
  const status = providerStatus(err);
  if (status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const name = err instanceof Error ? err.name.toLowerCase() : '';
  const message = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    name.includes('abort') ||
    name.includes('timeout') ||
    message.includes('unavailable') ||
    message.includes('timed out') ||
    message.includes('timeout') ||
    message.includes('fetch failed') ||
    message.includes('econnreset') ||
    message.includes('socket')
  );
}

/** Código de status textual conhecido, seguro para log (sem segredo). */
function providerErrorTag(err: unknown): string {
  const message = err instanceof Error ? err.message : '';
  const match = message.match(
    /\b(API_KEY_INVALID|NOT_FOUND|PERMISSION_DENIED|RESOURCE_EXHAUSTED|FAILED_PRECONDITION|INVALID_ARGUMENT|UNAVAILABLE|INTERNAL)\b/,
  );
  return match ? match[1] : '';
}

export class GeminiProvider implements AiProvider {
  readonly providerName = 'gemini';
  readonly model: string;
  private readonly client: AiGenerateClient;

  constructor(apiKey: string, client?: AiGenerateClient) {
    this.model = readModel();
    this.client =
      client ??
      (new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout: 45_000,
          headers: { 'User-Agent': 'dalet-estudos' },
        },
      }) as unknown as AiGenerateClient);
  }

  /** Modelo configurado primeiro, depois os reservas gratuitos. */
  private candidateModels(): string[] {
    return [...new Set([this.model, ...FALLBACK_AI_MODELS])];
  }

  async generateStructured(
    request: AiStructuredRequest,
  ): Promise<AiStructuredResult> {
    const candidates = this.candidateModels();
    const totalMs = request.totalTimeoutMs ?? 50_000;
    const attemptCapMs = request.timeoutMs ?? 25_000;
    const minAttemptMs = Math.min(6_000, Math.max(250, totalMs / 4));
    const deadline = Date.now() + totalMs;
    const unavailable = new Set<string>();
    let houveFalhaTransitoria = false;
    let ultimoErroVazio: AiProviderError | null = null;

    // Duas rodadas no máximo, dentro do orçamento total: quando o
    // provedor está sobrecarregado, todos os modelos podem falhar
    // rápido (503 em ~1s cada) e uma segunda rodada curta, após
    // pausa breve, costuma pegar a janela em que ele volta. Modelo
    // indisponível (404) não entra na segunda rodada.
    for (let round = 0; round < 2; round += 1) {
      if (round > 0) {
        const remaining = deadline - Date.now();
        const pauseMs = Math.min(1_500, totalMs * 0.1);
        if (!houveFalhaTransitoria || remaining < pauseMs + minAttemptMs) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, pauseMs));
      }
      for (const model of candidates) {
        if (unavailable.has(model)) continue;
        const remaining = deadline - Date.now();
        if (remaining < minAttemptMs) break;
        const attemptStartedAt = Date.now();
        let response;
        try {
          response = await this.client.models.generateContent({
            model,
            contents: request.prompt,
            config: {
              systemInstruction: request.systemInstruction,
              responseMimeType: 'application/json',
              // O SDK tipa o schema de forma estrita; o nosso é montado
              // com os mesmos Type.* e validado em tempo de execução.
              responseSchema: request.responseSchema as never,
              // Resposta de estudo, não conversa infinita: teto de saída
              // protege o limite gratuito e mantém a resposta direta.
              // Sem temperature/top_p/top_k: parâmetros de amostragem
              // foram descontinuados nas gerações atuais do modelo.
              maxOutputTokens: request.maxOutputTokens ?? 4096,
              abortSignal: AbortSignal.timeout(
                Math.min(attemptCapMs, remaining),
              ),
            },
          });
        } catch (err) {
          if (isInvalidKeyError(err)) {
            console.error(
              '[ai:provider] chave recusada pelo provedor, status',
              providerStatus(err) ?? '',
              providerErrorTag(err),
            );
            throw new AiProviderError(
              'invalid_api_key',
              'A chave da IA guardada no servidor foi recusada pelo provedor. ' +
                'Quem cuida do app precisa conferir a chave no servidor ' +
                '(nome GEMINI_API_KEY, ambiente Production, chave ativa do AI Studio). ' +
                'O restante do Dalet continua funcionando.',
            );
          }
          if (isQuotaError(err)) {
            console.error(
              '[ai:provider] limite do provedor, status',
              providerStatus(err) ?? '',
              providerErrorTag(err),
            );
            throw new AiProviderError(
              'quota_exceeded',
              'O limite gratuito da IA foi atingido por agora. ' +
                'O restante do Dalet continua funcionando — tente de novo mais tarde.',
            );
          }
          if (isModelUnavailableError(err)) {
            // Modelo aposentado/indisponível para esta chave: tenta o
            // próximo reserva gratuito antes de desistir. Nome do
            // modelo não é segredo e ajuda no diagnóstico.
            unavailable.add(model);
            console.error(
              '[ai:provider] modelo indisponível:',
              model,
              'status',
              providerStatus(err) ?? '',
              providerErrorTag(err),
            );
            continue;
          }
          if (isTransientProviderError(err)) {
            houveFalhaTransitoria = true;
            console.error(
              '[ai:provider] falha transitória, tentando reserva:',
              model,
              'status',
              providerStatus(err) ?? '',
              providerErrorTag(err),
              err instanceof Error ? err.name : 'UnknownError',
              `tentativa ${Date.now() - attemptStartedAt}ms rodada ${round + 1}`,
            );
            continue;
          }
          // Nunca logar a mensagem bruta: ela pode ecoar trechos da
          // requisição. Só nome do erro, status e código conhecido.
          console.error(
            '[ai:provider]',
            err instanceof Error ? err.name : 'UnknownError',
            providerStatus(err) ?? '',
            providerErrorTag(err),
          );
          throw new AiProviderError(
            'provider_error',
            'A IA não respondeu agora. Tente de novo em instantes; ' +
              'o restante do Dalet continua funcionando.',
          );
        }

        const rawJson = (response.text ?? '').trim();
        if (!rawJson) {
          const blocked =
            response.promptFeedback?.blockReason ||
            response.candidates?.[0]?.finishReason;
          const emptyError = new AiProviderError(
            'empty_response',
            blocked && blocked !== 'STOP'
              ? 'A IA não conseguiu responder a esta pergunta (resposta vazia ou bloqueada pelo provedor). Tente reformular a pergunta.'
              : 'A IA retornou uma resposta vazia. Tente reformular a pergunta.',
          );
          // Bloqueio declarado não muda trocando de modelo; vazio
          // sem bloqueio pode ser tropeço do modelo — tenta o próximo.
          if (blocked && blocked !== 'STOP') throw emptyError;
          ultimoErroVazio = emptyError;
          houveFalhaTransitoria = true;
          continue;
        }
        try {
          const parsed: unknown = JSON.parse(rawJson);
          if (
            typeof parsed !== 'object' ||
            parsed === null ||
            Array.isArray(parsed)
          ) {
            throw new Error('not-an-object');
          }
          if (model !== this.model) {
            console.error(
              '[ai:provider] respondeu o modelo reserva:',
              model,
              '(configurado:',
              this.model + ')',
            );
          }
          return { data: parsed as Record<string, unknown>, model };
        } catch {
          ultimoErroVazio = new AiProviderError(
            'invalid_response',
            'Não foi possível interpretar a resposta da IA. Tente de novo.',
          );
          houveFalhaTransitoria = true;
          continue;
        }
      }
    }

    if (houveFalhaTransitoria) {
      // Limite externo declarado com honestidade: não é a chave,
      // não é a pergunta — o provedor está sobrecarregado agora.
      throw new AiProviderError(
        ultimoErroVazio && unavailable.size === 0 && deadline - Date.now() > minAttemptMs
          ? ultimoErroVazio.code
          : 'provider_error',
        ultimoErroVazio && unavailable.size === 0 && deadline - Date.now() > minAttemptMs
          ? ultimoErroVazio.message
          : 'O provedor da IA está sobrecarregado agora e não respondeu ' +
              'dentro do tempo, mesmo tentando os modelos reserva. ' +
              'Não é a sua pergunta: tente de novo em instantes. ' +
              'O restante do Dalet continua funcionando.',
        30,
      );
    }
    // Todos os candidatos responderam modelo indisponível.
    throw new AiProviderError(
      'model_unavailable',
      'O modelo de IA configurado no servidor não está disponível para ' +
        'esta chave (pode ter sido aposentado pelo provedor). Quem cuida ' +
        'do app precisa trocar a variável GEMINI_MODEL no servidor por ' +
        'um modelo gratuito atual e republicar. O restante do Dalet ' +
        'continua funcionando.',
    );
  }
}

/**
 * Cria o provedor configurado ou null quando a chave não está no
 * servidor — nesse caso as rotas respondem erro limpo (503) e o
 * app continua funcionando sem IA, como hoje no deploy estático.
 */
export function createAiProvider(): AiProvider | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GeminiProvider(apiKey);
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}
