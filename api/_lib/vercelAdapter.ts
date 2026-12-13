/**
 * Adaptador mínimo para Vercel Functions (Node.js) sem depender de
 * @vercel/node: req/res são os objetos HTTP do Node com os helpers
 * que a Vercel injeta (status/json). O núcleo das rotas vive em
 * aiHandlers.ts / bibleHandlers.ts e é o mesmo do Express local.
 */
import type { ApiRequestLike, ApiResponseLike } from './aiHandlers.ts';

interface VercelLikeRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export const MAX_BODY_BYTES = 32 * 1024;

function firstHeader(
  headers: VercelLikeRequest['headers'],
  name: string,
): string | undefined {
  const value = headers[name];
  return Array.isArray(value) ? value[0] : value;
}

export function toApiRequest(req: VercelLikeRequest): ApiRequestLike {
  const headers: Record<string, string | undefined> = {};
  for (const name of ['origin', 'host', 'x-forwarded-host', 'x-forwarded-for']) {
    headers[name] = firstHeader(req.headers, name);
  }
  const forwardedFor = headers['x-forwarded-for']?.split(',')[0]?.trim();
  const ip = forwardedFor || req.socket?.remoteAddress || 'unknown';
  return {
    method: (req.method ?? 'GET').toUpperCase(),
    headers,
    body: req.body,
    ip: ip.startsWith('::ffff:') ? ip.slice(7) : ip,
  };
}

export function sendApiResponse(
  res: VercelLikeResponse,
  response: ApiResponseLike,
): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  for (const [name, value] of Object.entries(response.headers)) {
    res.setHeader(name, value);
  }
  res.status(response.status).json(response.body);
}

/** Handler padrão de rota de IA para uma Vercel Function. */
export function aiFunctionHandler(
  handle: (req: ApiRequestLike) => Promise<ApiResponseLike>,
) {
  return async (
    req: VercelLikeRequest,
    res: VercelLikeResponse,
  ): Promise<void> => {
    // A Vercel já entrega o JSON parseado; corpo grande demais ou
    // malformado chega como string/objeto inesperado e a validação
    // do núcleo responde erro limpo.
    if (
      typeof req.body === 'string' &&
      req.body.length > MAX_BODY_BYTES
    ) {
      sendApiResponse(res, {
        status: 413,
        body: { error: 'Payload excede o tamanho máximo permitido (32 KB).' },
        headers: {},
      });
      return;
    }
    let body: unknown = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body) as unknown;
      } catch {
        sendApiResponse(res, {
          status: 400,
          body: { error: 'Corpo JSON malformado ou inválido.' },
          headers: {},
        });
        return;
      }
    }
    try {
      const response = await handle({ ...toApiRequest(req), body });
      sendApiResponse(res, response);
    } catch (err) {
      // Última rede: nenhuma falha vira texto cru da plataforma
      // (FUNCTION_INVOCATION_FAILED) na tela da pessoa.
      console.error(
        '[api:function]',
        err instanceof Error ? err.name : 'UnknownError',
      );
      sendApiResponse(res, {
        status: 500,
        body: {
          error:
            'Algo falhou no servidor do Dalet ao processar a pergunta. ' +
            'Tente de novo em instantes; se continuar, avise quem cuida do app. ' +
            'O restante do Dalet continua funcionando.',
          code: 'internal_error',
        },
        headers: {},
      });
    }
  };
}
