/**
 * Servidor local do Dalet Estudos (desenvolvimento).
 *
 * Em produção quem roda são as Vercel Functions em api/ — o núcleo
 * das rotas (/api/assistant, /api/exegesis, /api/hermeneutics,
 * /api/bible) é o mesmo código (api/_lib/), então local e nuvem se
 * comportam igual. A IA roda na nuvem do provedor; a chave fica só
 * na variável de ambiente do servidor (GEMINI_API_KEY), nunca no
 * app. Sem chave, as rotas de IA respondem erro limpo (503).
 */
import dotenv from 'dotenv';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
  handleAiRoute,
  type ApiRequestLike,
  type ApiResponseLike,
  type AiRoute,
} from './api/_lib/aiHandlers.ts';
import {
  handleBibleChapter,
  handleBibleSearch,
} from './api/_lib/bibleHandlers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// .env.local tem prioridade sobre .env; variáveis já presentes no
// ambiente (produção) nunca são sobrescritas pelo dotenv.
dotenv.config({ path: path.resolve(__dirname, '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function toApiRequest(req: Request): ApiRequestLike {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return {
    method: req.method.toUpperCase(),
    headers: {
      origin: req.get('origin'),
      host: req.get('host'),
      'x-forwarded-host': req.get('x-forwarded-host'),
      'x-forwarded-for': req.get('x-forwarded-for'),
    },
    body: req.body as unknown,
    ip: ip.startsWith('::ffff:') ? ip.slice(7) : ip,
  };
}

function send(res: Response, response: ApiResponseLike): void {
  for (const [name, value] of Object.entries(response.headers)) {
    res.setHeader(name, value);
  }
  res.setHeader('Cache-Control', 'no-store');
  res.status(response.status).json(response.body);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()',
    );
    next();
  });

  const jsonParser = express.json({ limit: '32kb' });
  const aiRoute =
    (route: AiRoute) =>
    async (req: Request, res: Response): Promise<void> => {
      send(res, await handleAiRoute(route, toApiRequest(req)));
    };

  app.post('/api/assistant/investigate', jsonParser, aiRoute('assistant'));
  app.post('/api/exegesis/gemini-assist', jsonParser, aiRoute('exegesis'));
  app.post('/api/caderno/ia', jsonParser, aiRoute('caderno'));
  app.post('/api/linha-tempo/pesquisa-ia', jsonParser, aiRoute('linha-tempo'));
  app.post(
    '/api/hermeneutics/gemini-assist',
    jsonParser,
    aiRoute('hermeneutics'),
  );

  app.get('/api/bible/chapter', async (req: Request, res: Response) => {
    const query: Record<string, string | undefined> = {};
    for (const [key, value] of Object.entries(req.query)) {
      query[key] = typeof value === 'string' ? value : undefined;
    }
    send(res, await handleBibleChapter(query));
  });

  app.get('/api/bible/search', async (req: Request, res: Response) => {
    const query: Record<string, string | undefined> = {};
    for (const [key, value] of Object.entries(req.query)) {
      query[key] = typeof value === 'string' ? value : undefined;
    }
    send(res, await handleBibleSearch(query));
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const errObj = err as { type?: string; status?: number; statusCode?: number };
    if (
      errObj?.type === 'entity.too.large' ||
      errObj?.status === 413 ||
      errObj?.statusCode === 413
    ) {
      res.status(413).json({
        error: 'Payload excede o tamanho máximo permitido pelo servidor (32 KB).',
      });
      return;
    }
    if (
      err instanceof SyntaxError ||
      errObj?.type === 'entity.parse.failed' ||
      errObj?.status === 400
    ) {
      res.status(400).json({ error: 'Corpo JSON malformado ou inválido.' });
      return;
    }
    console.error(
      '[server:error]',
      err instanceof Error ? err.name : 'UnknownError',
    );
    res.status(500).json({ error: 'Erro interno ao processar a requisição.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DALET ESTUDOS server listening on port ${PORT}`);
  });
}

void startServer();
