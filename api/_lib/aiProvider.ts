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
}

export interface AiProvider {
  readonly providerName: string;
  readonly model: string;
  generateStructured(
    request: AiStructuredRequest,
  ): Promise<Record<string, unknown>>;
}

/**
 * Modelo padrão do plano gratuito. O modelo antigo
 * ('gemini-4-hydrogen', do AI Studio) não é um modelo público da
 * API — fora de lá ele falharia. GEMINI_MODEL no servidor troca
 * sem precisar de novo deploy de código.
 */
export const DEFAULT_AI_MODEL = 'gemini-2.5-flash';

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

class GeminiProvider implements AiProvider {
  readonly providerName = 'gemini';
  readonly model: string;
  private readonly client: GoogleGenAI;

  constructor(apiKey: string) {
    this.model = readModel();
    this.client = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 45_000,
        headers: { 'User-Agent': 'dalet-estudos' },
      },
    });
  }

  async generateStructured(
    request: AiStructuredRequest,
  ): Promise<Record<string, unknown>> {
    let response;
    try {
      response = await this.client.models.generateContent({
        model: this.model,
        contents: request.prompt,
        config: {
          systemInstruction: request.systemInstruction,
          responseMimeType: 'application/json',
          // O SDK tipa o schema de forma estrita; o nosso é montado
          // com os mesmos Type.* e validado em tempo de execução.
          responseSchema: request.responseSchema as never,
          // Resposta de estudo, não conversa infinita: teto de saída
          // protege o limite gratuito e mantém a resposta direta.
          maxOutputTokens: 4096,
          temperature: 0.4,
        },
      });
    } catch (err) {
      if (isInvalidKeyError(err)) {
        console.error(
          '[ai:provider] chave recusada pelo provedor, status',
          providerStatus(err) ?? '',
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
        throw new AiProviderError(
          'quota_exceeded',
          'O limite gratuito da IA foi atingido por agora. ' +
            'O restante do Dalet continua funcionando — tente de novo mais tarde.',
        );
      }
      // Nunca logar a mensagem bruta: ela pode ecoar trechos da
      // requisição. Só nome do erro e status.
      console.error(
        '[ai:provider]',
        err instanceof Error ? err.name : 'UnknownError',
        providerStatus(err) ?? '',
      );
      throw new AiProviderError(
        'provider_error',
        'A IA não respondeu agora. Tente de novo em instantes; ' +
          'o restante do Dalet continua funcionando.',
      );
    }

    const rawJson = (response.text ?? '').trim();
    if (!rawJson) {
      throw new AiProviderError(
        'empty_response',
        'A IA retornou uma resposta vazia. Tente reformular a pergunta.',
      );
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
      return parsed as Record<string, unknown>;
    } catch {
      throw new AiProviderError(
        'invalid_response',
        'Não foi possível interpretar a resposta da IA. Tente de novo.',
      );
    }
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
