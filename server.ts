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
import { GoogleGenAI, Type } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { BIBLICAL_BOOKS } from './src/dalet/data/biblicalBooks.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carrega variáveis locais de desenvolvimento: .env.local tem prioridade
// sobre .env, e as variáveis já presentes no ambiente (produção / Vercel /
// Render) nunca são sobrescritas — dotenv não substitui o que já existe.
// Antes, só 'dotenv/config' era carregado (apenas .env), então rodar com
// .env.local devolvia 503 "Credenciais do Supabase não configuradas".
// Arquivo inexistente é ignorado silenciosamente pelo dotenv.
dotenv.config({ path: path.resolve(__dirname, '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Rate limiting em memória por IP para as rotas Gemini.
// LIMITAÇÃO CONHECIDA: este controle protege cada instância individual do servidor
// em memória e não é compartilhado/global entre múltiplas instâncias horizontais.
const GEMINI_RATE_LIMIT_WINDOW_MS = 60_000;
const GEMINI_RATE_LIMIT_MAX_REQUESTS = 15;
const GEMINI_RATE_LIMIT_MAX_BUCKETS = 5_000;
const GEMINI_JSON_BODY_LIMIT = '32kb';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const geminiRateLimitBuckets = new Map<string, RateLimitBucket>();

function pruneExpiredRateLimits(now: number): void {
  for (const [ip, bucket] of geminiRateLimitBuckets) {
    if (bucket.resetAt <= now) {
      geminiRateLimitBuckets.delete(ip);
    }
  }
}

const rateLimitCleanupTimer = setInterval(() => {
  pruneExpiredRateLimits(Date.now());
}, GEMINI_RATE_LIMIT_WINDOW_MS);
rateLimitCleanupTimer.unref();

function extractClientIp(req: Request): string {
  const rawIp = req.ip || req.socket.remoteAddress || 'unknown';
  return rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
}

function geminiRateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const now = Date.now();
  const clientIp = extractClientIp(req);

  let bucket = geminiRateLimitBuckets.get(clientIp);
  if (!bucket || bucket.resetAt <= now) {
    if (!bucket && geminiRateLimitBuckets.size >= GEMINI_RATE_LIMIT_MAX_BUCKETS) {
      pruneExpiredRateLimits(now);
      if (geminiRateLimitBuckets.size >= GEMINI_RATE_LIMIT_MAX_BUCKETS) {
        const oldestKey = geminiRateLimitBuckets.keys().next().value;
        if (oldestKey) geminiRateLimitBuckets.delete(oldestKey);
      }
    }
    bucket = { count: 0, resetAt: now + GEMINI_RATE_LIMIT_WINDOW_MS };
  }

  if (bucket.count >= GEMINI_RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.resetAt - now) / 1000),
    );
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.setHeader('X-RateLimit-Limit', String(GEMINI_RATE_LIMIT_MAX_REQUESTS));
    res.setHeader('X-RateLimit-Remaining', '0');
    res.setHeader(
      'X-RateLimit-Reset',
      String(Math.ceil(bucket.resetAt / 1000)),
    );
    res.status(429).json({
      error:
        'Limite de requisições de assistência atingido temporariamente. Aguarde alguns segundos antes de tentar novamente.',
    });
    return;
  }

  bucket.count += 1;
  // Renova inserção para manter ordem aproximada de uso caso o teto de buckets seja atingido
  geminiRateLimitBuckets.delete(clientIp);
  geminiRateLimitBuckets.set(clientIp, bucket);

  const remaining = Math.max(0, GEMINI_RATE_LIMIT_MAX_REQUESTS - bucket.count);
  res.setHeader('X-RateLimit-Limit', String(GEMINI_RATE_LIMIT_MAX_REQUESTS));
  res.setHeader('X-RateLimit-Remaining', String(remaining));
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
  next();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

interface ValidationErrorResult {
  ok: false;
  status: 400 | 413;
  error: string;
}

interface ValidationSuccessResult<T> {
  ok: true;
  data: T;
}

type ValidationResult<T> = ValidationErrorResult | ValidationSuccessResult<T>;

function readValidatedString(
  obj: Record<string, unknown>,
  field: string,
  options: { required?: boolean; maxLength: number; fieldLabel: string },
): ValidationResult<string> {
  const raw = obj[field];
  if (raw === undefined) {
    if (options.required) {
      return {
        ok: false,
        status: 400,
        error: `O campo "${options.fieldLabel}" é obrigatório.`,
      };
    }
    return { ok: true, data: '' };
  }

  if (typeof raw !== 'string') {
    return {
      ok: false,
      status: 400,
      error: `Tipo inválido para o campo "${options.fieldLabel}": esperado texto.`,
    };
  }

  if (raw.length > options.maxLength) {
    return {
      ok: false,
      status: 413,
      error: `O campo "${options.fieldLabel}" excede o tamanho máximo permitido (${options.maxLength} caracteres).`,
    };
  }

  const trimmed = raw.trim();
  if (options.required && !trimmed) {
    return {
      ok: false,
      status: 400,
      error: `O campo "${options.fieldLabel}" não pode estar vazio.`,
    };
  }

  return { ok: true, data: trimmed };
}

function readOptionalPositiveInt(
  obj: Record<string, unknown>,
  field: string,
  maxValue: number,
  fieldLabel: string,
): ValidationResult<number | undefined> {
  const raw = obj[field];
  if (raw === undefined) {
    return { ok: true, data: undefined };
  }
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1 || raw > maxValue) {
    return {
      ok: false,
      status: 400,
      error: `Valor inválido para "${fieldLabel}".`,
    };
  }
  return { ok: true, data: raw };
}

interface ValidatedExegesisBody {
  reference: string;
  bookName: string;
  chapter?: number;
  verse?: number;
  literaryGenre: string;
  documentedContextSummary: string;
  researcherNotesSummary: string;
  researcherFocus: string;
}

function validateExegesisBody(body: unknown): ValidationResult<ValidatedExegesisBody> {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      status: 400,
      error: 'Corpo da requisição inválido: esperado um objeto JSON.',
    };
  }

  if (Object.keys(body).length > 16) {
    return {
      ok: false,
      status: 400,
      error: 'Quantidade excessiva de campos na requisição.',
    };
  }

  const reference = readValidatedString(body, 'reference', {
    required: true,
    maxLength: 120,
    fieldLabel: 'reference',
  });
  if (!reference.ok) return reference;

  const bookName = readValidatedString(body, 'bookName', {
    maxLength: 80,
    fieldLabel: 'bookName',
  });
  if (!bookName.ok) return bookName;

  const chapter = readOptionalPositiveInt(body, 'chapter', 150, 'chapter');
  if (!chapter.ok) return chapter;

  const verse = readOptionalPositiveInt(body, 'verse', 200, 'verse');
  if (!verse.ok) return verse;

  const literaryGenre = readValidatedString(body, 'literaryGenre', {
    maxLength: 200,
    fieldLabel: 'literaryGenre',
  });
  if (!literaryGenre.ok) return literaryGenre;

  const documentedContextSummary = readValidatedString(body, 'documentedContextSummary', {
    maxLength: 4500,
    fieldLabel: 'documentedContextSummary',
  });
  if (!documentedContextSummary.ok) return documentedContextSummary;

  const researcherNotesSummary = readValidatedString(body, 'researcherNotesSummary', {
    maxLength: 3500,
    fieldLabel: 'researcherNotesSummary',
  });
  if (!researcherNotesSummary.ok) return researcherNotesSummary;

  const researcherFocus = readValidatedString(body, 'researcherFocus', {
    maxLength: 800,
    fieldLabel: 'researcherFocus',
  });
  if (!researcherFocus.ok) return researcherFocus;

  return {
    ok: true,
    data: {
      reference: reference.data,
      bookName: bookName.data,
      chapter: chapter.data,
      verse: verse.data,
      literaryGenre: literaryGenre.data,
      documentedContextSummary: documentedContextSummary.data,
      researcherNotesSummary: researcherNotesSummary.data,
      researcherFocus: researcherFocus.data,
    },
  };
}

interface ValidatedHermeneuticsBody {
  reference: string;
  literaryGenre: string;
  contextSummary: string;
  possibilitiesSummary: string;
  researcherSummary: string;
  researcherFocus: string;
}

function validateHermeneuticsBody(
  body: unknown,
): ValidationResult<ValidatedHermeneuticsBody> {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      status: 400,
      error: 'Corpo da requisição inválido: esperado um objeto JSON.',
    };
  }

  if (Object.keys(body).length > 16) {
    return {
      ok: false,
      status: 400,
      error: 'Quantidade excessiva de campos na requisição.',
    };
  }

  const reference = readValidatedString(body, 'reference', {
    required: true,
    maxLength: 120,
    fieldLabel: 'reference',
  });
  if (!reference.ok) return reference;

  const literaryGenre = readValidatedString(body, 'literaryGenre', {
    maxLength: 200,
    fieldLabel: 'literaryGenre',
  });
  if (!literaryGenre.ok) return literaryGenre;

  const contextSummary = readValidatedString(body, 'contextSummary', {
    maxLength: 4500,
    fieldLabel: 'contextSummary',
  });
  if (!contextSummary.ok) return contextSummary;

  const possibilitiesSummary = readValidatedString(body, 'possibilitiesSummary', {
    maxLength: 4000,
    fieldLabel: 'possibilitiesSummary',
  });
  if (!possibilitiesSummary.ok) return possibilitiesSummary;

  const researcherSummary = readValidatedString(body, 'researcherSummary', {
    maxLength: 3500,
    fieldLabel: 'researcherSummary',
  });
  if (!researcherSummary.ok) return researcherSummary;

  const researcherFocus = readValidatedString(body, 'researcherFocus', {
    maxLength: 800,
    fieldLabel: 'researcherFocus',
  });
  if (!researcherFocus.ok) return researcherFocus;

  return {
    ok: true,
    data: {
      reference: reference.data,
      literaryGenre: literaryGenre.data,
      contextSummary: contextSummary.data,
      possibilitiesSummary: possibilitiesSummary.data,
      researcherSummary: researcherSummary.data,
      researcherFocus: researcherFocus.data,
    },
  };
}

interface ValidatedAssistantBody {
  mode: string;
  modeLabel: string;
  query: string;
  reference: string;
  strongCode: string;
  verifiedContext: string;
  researcherNotes: string;
}

function validateAssistantBody(body: unknown): ValidationResult<ValidatedAssistantBody> {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      status: 400,
      error: 'Corpo da requisição inválido: esperado um objeto JSON.',
    };
  }

  if (Object.keys(body).length > 16) {
    return {
      ok: false,
      status: 400,
      error: 'Quantidade excessiva de campos na requisição.',
    };
  }

  const mode = readValidatedString(body, 'mode', {
    maxLength: 60,
    fieldLabel: 'mode',
  });
  if (!mode.ok) return mode;

  const modeLabel = readValidatedString(body, 'modeLabel', {
    maxLength: 120,
    fieldLabel: 'modeLabel',
  });
  if (!modeLabel.ok) return modeLabel;

  const query = readValidatedString(body, 'query', {
    maxLength: 1200,
    fieldLabel: 'query',
  });
  if (!query.ok) return query;

  const reference = readValidatedString(body, 'reference', {
    maxLength: 120,
    fieldLabel: 'reference',
  });
  if (!reference.ok) return reference;

  const strongCode = readValidatedString(body, 'strongCode', {
    maxLength: 24,
    fieldLabel: 'strongCode',
  });
  if (!strongCode.ok) return strongCode;

  const verifiedContext = readValidatedString(body, 'verifiedContext', {
    maxLength: 6000,
    fieldLabel: 'verifiedContext',
  });
  if (!verifiedContext.ok) return verifiedContext;

  const researcherNotes = readValidatedString(body, 'researcherNotes', {
    maxLength: 1500,
    fieldLabel: 'researcherNotes',
  });
  if (!researcherNotes.ok) return researcherNotes;

  if (!query.data && !reference.data && !strongCode.data) {
    return {
      ok: false,
      status: 400,
      error:
        'Informe uma pergunta, referência bíblica ou código Strong para iniciar a investigação.',
    };
  }

  const resolvedMode = mode.data || 'passagens';
  return {
    ok: true,
    data: {
      mode: resolvedMode,
      modeLabel: modeLabel.data || resolvedMode,
      query: query.data,
      reference: reference.data,
      strongCode: strongCode.data,
      verifiedContext: verifiedContext.data,
      researcherNotes: researcherNotes.data,
    },
  };
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function isAllowedApiOrigin(originHeader: string, req: Request): boolean {
  let parsed: URL;
  try {
    parsed = new URL(originHeader);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
    return true;
  }

  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const requestHost = (forwardedHost || req.get('host') || '').toLowerCase();
  const requestHostname = requestHost.split(':')[0];

  return Boolean(
    requestHost &&
      (parsed.host.toLowerCase() === requestHost || hostname === requestHostname),
  );
}

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let serverSupabaseClient: SupabaseClient | null = null;
function getServerSupabaseClient(): SupabaseClient | null {
  if (serverSupabaseClient) return serverSupabaseClient;
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim();
  const anonKey = (
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !anonKey) return null;
  serverSupabaseClient = createClient(url.replace(/\/+$/, ''), anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return serverSupabaseClient;
}

function getCvcBookName(bookId: string, bookName: string): string {
  if (bookId === 'can') return 'canticos';
  if (bookId === 'lam') return 'lamentacoes de jeremias';
  return bookName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Headers básicos de segurança compatíveis com iframe do preview e carregamento do Vite
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Verificação de Origin em rotas /api/* sem wildcard CORS
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.get('origin');
    if (origin) {
      if (!isAllowedApiOrigin(origin, req)) {
        res.status(403).json({
          error: 'Origem não autorizada para acessar esta API.',
        });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  const geminiJsonParser = express.json({ limit: GEMINI_JSON_BODY_LIMIT });

  app.post(
    '/api/exegesis/gemini-assist',
    geminiRateLimitMiddleware,
    geminiJsonParser,
    async (req: Request, res: Response) => {
      const validation = validateExegesisBody(req.body);
      if (!validation.ok) {
        res.status(validation.status).json({ error: validation.error });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Serviço de assistência Gemini não configurado neste ambiente.',
        });
        return;
      }

      const body = validation.data;
      const promptText = [
        `Passagem bíblica selecionada: ${body.reference}`,
        body.literaryGenre ? `Gênero literário indicado: ${body.literaryGenre}` : '',
        body.documentedContextSummary
          ? `Dados e contexto documentados fornecidos pelo módulo:\n${body.documentedContextSummary}`
          : '',
        body.researcherNotesSummary
          ? `Observações atuais do pesquisador:\n${body.researcherNotesSummary}`
          : '',
        body.researcherFocus
          ? `Foco específico solicitado pelo pesquisador:\n${body.researcherFocus}`
          : 'Foco: organizar perguntas metodológicas e hipóteses interpretativas preliminares.',
      ]
        .filter(Boolean)
        .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction:
            'Você é um assistente metodológico de exegese bíblica acadêmica em língua portuguesa. ' +
            'Sua função é ajudar o pesquisador a organizar PERGUNTAS investigativas e HIPÓTESES interpretativas testáveis. ' +
            'REGRAS ESTRITAS: ' +
            '1) Separe explicitamente o que são dados linguísticos/históricos documentados do que são hipóteses interpretativas. ' +
            '2) Nunca invente variantes textuais, números Strong ou etimologias especulativas. ' +
            '3) Indique limites e cautelas metodológicas para cada hipótese. ' +
            '4) Responda estritamente no formato JSON especificado.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              documentedBoundaryNote: {
                type: Type.STRING,
                description:
                  'Nota clara relembrando a fronteira entre os dados documentais fornecidos e as hipóteses geradas por IA.',
              },
              guidingQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: {
                      type: Type.STRING,
                      description: 'Eixo: Observação, Contexto, Linguística ou Relações Bíblicas.',
                    },
                    question: {
                      type: Type.STRING,
                      description: 'Pergunta exegética objetiva para orientar a pesquisa.',
                    },
                    methodologicalPurpose: {
                      type: Type.STRING,
                      description: 'O que essa pergunta ajuda a verificar no texto.',
                    },
                  },
                  required: ['category', 'question', 'methodologicalPurpose'],
                },
              },
              interpretiveHypotheses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hypothesisTitle: {
                      type: Type.STRING,
                      description: 'Título curto da hipótese interpretativa a ser testada.',
                    },
                    supportingClues: {
                      type: Type.STRING,
                      description: 'Indícios textuais/contextuais que motivam a hipótese.',
                    },
                    limitsAndCautions: {
                      type: Type.STRING,
                      description: 'Cautelas metodológicas e evidências adicionais necessárias.',
                    },
                  },
                  required: [
                    'hypothesisTitle',
                    'supportingClues',
                    'limitsAndCautions',
                  ],
                },
              },
            },
            required: [
              'documentedBoundaryNote',
              'guidingQuestions',
              'interpretiveHypotheses',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'A assistência retornou uma resposta vazia.',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        const candidate = JSON.parse(rawJson);
        if (!isPlainObject(candidate)) {
          res.status(502).json({
            error: 'Não foi possível interpretar o retorno estruturado da assistência.',
          });
          return;
        }
        parsed = candidate;
      } catch {
        res.status(502).json({
          error: 'Não foi possível interpretar o retorno estruturado da assistência.',
        });
        return;
      }

      res.json({
        model: 'gemini-4-hydrogen',
        provenance: 'ai_assisted',
        ...parsed,
      });
    } catch (err) {
      console.error(
        '[gemini-assist:exegesis]',
        err instanceof Error ? err.name : 'UnknownError',
      );
      res.status(502).json({
        error: 'Falha temporária ao processar a solicitação de assistência.',
      });
    }
  });

  app.post(
    '/api/hermeneutics/gemini-assist',
    geminiRateLimitMiddleware,
    geminiJsonParser,
    async (req: Request, res: Response) => {
      const validation = validateHermeneuticsBody(req.body);
      if (!validation.ok) {
        res.status(validation.status).json({ error: validation.error });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Serviço de assistência Gemini não configurado neste ambiente.',
        });
        return;
      }

      const body = validation.data;
      const promptText = [
        `Passagem bíblica em análise: ${body.reference}`,
        body.literaryGenre ? `Gênero literário indicado: ${body.literaryGenre}` : '',
        body.contextSummary ? `Contextos e recursos registrados:\n${body.contextSummary}` : '',
        body.possibilitiesSummary
          ? `Possibilidades interpretativas já mapeadas:\n${body.possibilitiesSummary}`
          : '',
        body.researcherSummary
          ? `Anotações atuais do pesquisador:\n${body.researcherSummary}`
          : '',
        body.researcherFocus
          ? `Foco solicitado pelo pesquisador:\n${body.researcherFocus}`
          : 'Foco: organizar hipóteses nos 4 níveis epistêmicos e perguntas comparativas entre escolas interpretativas.',
      ]
        .filter(Boolean)
        .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction:
            'Você é um assistente metodológico de hermenêutica bíblica acadêmica em língua portuguesa. ' +
            'Sua função é ajudar o pesquisador a ORGANIZAR possibilidades interpretativas sem NUNCA apresentar opiniões, tradições ou hipóteses como verdades textuais absolutas. ' +
            'REGRAS ESTRITAS: ' +
            '1) Classifique cada sugestão exatamente em um dos quatro níveis: "text_affirms" (o que o enunciado textual explícito afirma), "can_be_inferred" (o que pode ser inferido com base contextual/lógica), "theological_interpretation" (leitura teológica ou sistemática) ou "remains_controversial" (questão debatida entre escolas ou manuscritos). ' +
            '2) Se houver dúvida entre inferência e fato textual, opte por "can_be_inferred" ou "remains_controversial". ' +
            '3) Nunca imponha uma escola teológica como única legítima; apresente perguntas comparativas entre métodos. ' +
            '4) Responda estritamente no JSON especificado.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              methodologicalCaution: {
                type: Type.STRING,
                description:
                  'Aviso metodológico distinguindo a organização assistida por IA da verificação textual do pesquisador.',
              },
              epistemicSuggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tier: {
                      type: Type.STRING,
                      description:
                        'Exatamente um de: text_affirms, can_be_inferred, theological_interpretation, remains_controversial.',
                    },
                    statement: {
                      type: Type.STRING,
                      description: 'Formulação objetiva da proposição ou hipótese.',
                    },
                    textualGrounding: {
                      type: Type.STRING,
                      description: 'Indício textual, gênero ou figura envolvida.',
                    },
                    whyThisTier: {
                      type: Type.STRING,
                      description:
                        'Justificativa hermenêutica para classificar neste nível epistêmico.',
                    },
                  },
                  required: ['tier', 'statement', 'textualGrounding', 'whyThisTier'],
                },
              },
              schoolComparisonPrompts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    schoolOrMethod: {
                      type: Type.STRING,
                      description: 'Nome da escola ou critério hermenêutico.',
                    },
                    guidingQuestion: {
                      type: Type.STRING,
                      description: 'Pergunta de pesquisa para testar diante do texto.',
                    },
                    interpretiveRisk: {
                      type: Type.STRING,
                      description:
                        'Risco metodológico a evitar (ex.: alegorização excessiva, anacronismo, literalismo).',
                    },
                  },
                  required: [
                    'schoolOrMethod',
                    'guidingQuestion',
                    'interpretiveRisk',
                  ],
                },
              },
            },
            required: [
              'methodologicalCaution',
              'epistemicSuggestions',
              'schoolComparisonPrompts',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'A assistência retornou uma resposta vazia.',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        const candidate = JSON.parse(rawJson);
        if (!isPlainObject(candidate)) {
          res.status(502).json({
            error: 'Não foi possível interpretar o retorno estruturado da assistência.',
          });
          return;
        }
        parsed = candidate;
      } catch {
        res.status(502).json({
          error: 'Não foi possível interpretar o retorno estruturado da assistência.',
        });
        return;
      }

      res.json({
        model: 'gemini-4-hydrogen',
        provenance: 'ai_assisted',
        ...parsed,
      });
    } catch (err) {
      console.error(
        '[gemini-assist:hermeneutics]',
        err instanceof Error ? err.name : 'UnknownError',
      );
      res.status(502).json({
        error: 'Falha temporária ao processar a solicitação de assistência.',
      });
    }
  });

  app.post(
    '/api/assistant/investigate',
    geminiRateLimitMiddleware,
    geminiJsonParser,
    async (req: Request, res: Response) => {
      const validation = validateAssistantBody(req.body);
      if (!validation.ok) {
        res.status(validation.status).json({ error: validation.error });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Serviço de assistência Gemini não configurado neste ambiente.',
        });
        return;
      }

      const {
        mode,
        modeLabel,
        query,
        reference,
        strongCode,
        verifiedContext,
        researcherNotes,
      } = validation.data;

      const promptSections = [
        `Eixo de investigação selecionado: ${modeLabel} (${mode})`,
        reference ? `Referência bíblica em foco: ${reference}` : '',
        strongCode ? `Código Strong consultado: ${strongCode}` : '',
        query ? `Solicitação do pesquisador:\n${query}` : '',
        verifiedContext
          ? `FONTES VERIFICÁVEIS CONSULTADAS SOB DEMANDA (contexto limitado):\n${verifiedContext}`
          : 'FONTES VERIFICÁVEIS CONSULTADAS SOB DEMANDA: Nenhum registro correspondente foi localizado nas bases locais para este filtro.',
        researcherNotes ? `Notas prévias do pesquisador:\n${researcherNotes}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptSections,
        config: {
          systemInstruction:
            'Você é o Assistente de Investigação Bíblica do DALET ESTUDOS, atuando exclusivamente em língua portuguesa acadêmica. ' +
            'OBJETIVO: Ajudar o pesquisador a investigar as Escrituras com rigor metodológico, SEM substituir o texto bíblico nem assumir autoridade doutrinária. ' +
            'REGRAS INVIOLÁVEIS: ' +
            '1) Utilize prioritariamente os dados reais presentes nas FONTES VERIFICÁVEIS fornecidas no prompt. ' +
            '2) NUNCA invente citações de autores, títulos de livros, versículos inexistentes ou números Strong. Só cite números Strong que estejam explicitamente presentes nas fontes fornecidas ou que o próprio pesquisador informou com precisão verificável; caso contrário, declare em insufficientDataNotice que a base Strong conectada não possui o verbete completo. ' +
            '3) Se não houver dados suficientes nas fontes fornecidas para responder com segurança, informe isso explicitamente em insufficientDataNotice e hasSufficientData=false, sem preencher lacunas com invenções. ' +
            '4) Separe rigorosamente em listas distintas: FATOS (dados textuais, linguísticos ou históricos documentados), HIPÓTESES (propostas acadêmicas testáveis e lacunas) e INTERPRETAÇÕES (leituras teológicas/tradicionais comparadas, sem autoridade doutrinária). ' +
            '5) Sempre informe as referências bíblicas pertinentes e identifique as fontes consultadas. ' +
            '6) Quando o modo envolver esboços, organização ou estudos temáticos, estruture um estudo claro em studyOutline; quando envolver perguntas, preencha investigationQuestions. ' +
            '7) Responda estritamente no JSON especificado.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryTitle: {
                type: Type.STRING,
                description: 'Título objetivo e acadêmico da investigação.',
              },
              directSynthesis: {
                type: Type.STRING,
                description:
                  'Síntese clara e comedida da investigação, indicando limites documentais e sem tom dogmático.',
              },
              hasSufficientData: {
                type: Type.BOOLEAN,
                description:
                  'true se as fontes fornecidas ou o texto bíblico conhecido sustentam a resposta; false quando faltar base documental suficiente.',
              },
              insufficientDataNotice: {
                type: Type.STRING,
                description:
                  'Aviso transparente informando exatamente onde faltam dados verificáveis ou léxicos licenciados (vazio apenas se completo).',
              },
              nonAuthoritativeNotice: {
                type: Type.STRING,
                description:
                  'Lembrete claro de que a síntese assistida por IA não possui autoridade doutrinária e não substitui o texto bíblico.',
              },
              biblicalReferences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    bookName: { type: Type.STRING, description: 'Nome do livro bíblico em português.' },
                    chapter: { type: Type.INTEGER, description: 'Número do capítulo.' },
                    verse: { type: Type.INTEGER, description: 'Número do versículo inicial.' },
                    relevanceNote: {
                      type: Type.STRING,
                      description: 'Motivo exato pelo qual esta passagem é relevante para a consulta.',
                    },
                  },
                  required: ['bookName', 'chapter', 'verse', 'relevanceNote'],
                },
              },
              consultedSources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sourceName: { type: Type.STRING, description: 'Nome da fonte ou módulo consultado.' },
                    scopeOrEntry: { type: Type.STRING, description: 'Verbete, código Strong, obra ou registro específico.' },
                    status: {
                      type: Type.STRING,
                      description: 'Use: verificada_no_contexto, referencia_canonica ou dados_insuficientes.',
                    },
                  },
                  required: ['sourceName', 'scopeOrEntry', 'status'],
                },
              },
              textualAndHistoricalFacts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Fatos textuais, lexicais, históricos ou arqueológicos documentados.',
              },
              hypotheses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Hipóteses acadêmicas ou linguísticas sujeitas a verificação adicional.',
              },
              interpretations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Interpretações teológicas ou exegéticas atribuídas a tradições, sem caráter normativo.',
              },
              studyOutline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sectionTitle: { type: Type.STRING },
                    keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                    supportingRefs: { type: Type.STRING },
                  },
                  required: ['sectionTitle', 'keyPoints', 'supportingRefs'],
                },
                description: 'Estrutura de esboço ou estudo temático organizado para o pesquisador.',
              },
              investigationQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Perguntas abertas e metodológicas para aprofundamento do pesquisador nas Escrituras.',
              },
            },
            required: [
              'summaryTitle',
              'directSynthesis',
              'hasSufficientData',
              'insufficientDataNotice',
              'nonAuthoritativeNotice',
              'biblicalReferences',
              'consultedSources',
              'textualAndHistoricalFacts',
              'hypotheses',
              'interpretations',
              'studyOutline',
              'investigationQuestions',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'A assistência retornou uma resposta vazia.',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        const candidate = JSON.parse(rawJson);
        if (!isPlainObject(candidate)) {
          res.status(502).json({
            error: 'Não foi possível interpretar o retorno estruturado da assistência.',
          });
          return;
        }
        parsed = candidate;
      } catch {
        res.status(502).json({
          error: 'Não foi possível interpretar o retorno estruturado da assistência.',
        });
        return;
      }

      res.json({
        model: 'gemini-4-hydrogen',
        provenance: 'ai_assisted',
        ...parsed,
      });
    } catch (err) {
      console.error(
        '[gemini-assist:assistant]',
        err instanceof Error ? err.name : 'UnknownError',
      );
      res.status(502).json({
        error: 'Falha temporária ao processar a solicitação de investigação.',
      });
    }
  });

  app.get('/api/bible/chapter', async (req: Request, res: Response) => {
    const supabase = getServerSupabaseClient();
    if (!supabase) {
      res.status(503).json({
        error: 'Credenciais do Supabase não configuradas no ambiente do servidor.',
      });
      return;
    }

    const bookId = String(req.query.bookId ?? '').trim().toLowerCase();
    const version = String(req.query.version ?? 'ARC').trim().toUpperCase() === 'CVC' ? 'CVC' : 'ARC';
    const chapterNum = Math.max(1, Number.parseInt(String(req.query.chapter ?? '1'), 10) || 1);

    const book = BIBLICAL_BOOKS.find((b) => b.id === bookId);
    if (!book) {
      res.status(400).json({ error: `Livro bíblico inválido: ${bookId}` });
      return;
    }

    const validChapter = Math.min(chapterNum, book.chapters);

    try {
      const tableSource = version === 'CVC' ? 'verses_cvc' : 'verses';
      const query =
        version === 'CVC'
          ? supabase
              .from('verses_cvc')
              .select('id,book,chapter,verse,text')
              .eq('book', getCvcBookName(book.id, book.name))
              .eq('chapter', validChapter)
              .order('verse', { ascending: true })
          : supabase
              .from('verses')
              .select('id,book_id,book,book_abbrev,chapter,verse,text,language,version')
              .eq('book', book.name)
              .eq('chapter', validChapter)
              .eq('version', 'ARC')
              .order('verse', { ascending: true });

      const { data, error } = await query;
      if (error) {
        console.error('[bible:chapter]', error.code ?? 'supabase_error');
        res.status(502).json({
          error: 'Não foi possível consultar os versículos solicitados no momento.',
        });
        return;
      }

      const seen = new Set<number>();
      const verses = (data ?? [])
        .filter((row) => {
          const vNum = Number(row.verse);
          if (!Number.isInteger(vNum) || vNum <= 0 || seen.has(vNum)) return false;
          seen.add(vNum);
          return typeof row.text === 'string' && row.text.trim().length > 0;
        })
        .sort((a, b) => Number(a.verse) - Number(b.verse))
        .map((row) => ({
          bookId: book.id,
          bookName: book.name,
          bookAbbr: book.abbr,
          chapter: validChapter,
          verseNumber: Number(row.verse),
          text: String(row.text).trim(),
          translationId: version,
          sourceTable: tableSource,
        }));

      res.json({
        book,
        chapter: validChapter,
        translation: {
          id: version,
          code: version,
          name:
            version === 'CVC'
              ? 'Versão CVC (Texto Bíblico Integral)'
              : 'Almeida Revista e Corrigida (ARC)',
          shortLabel: version,
          tableSource,
          language: 'pt',
          description: '',
        },
        verses,
        verseCount: verses.length,
        fromCache: false,
        source: 'api_proxy',
      });
    } catch (err) {
      console.error(
        '[bible:chapter]',
        err instanceof Error ? err.name : 'UnknownError',
      );
      res.status(502).json({
        error: 'Erro temporário ao consultar o texto bíblico.',
      });
    }
  });

  app.get('/api/bible/search', async (req: Request, res: Response) => {
    const supabase = getServerSupabaseClient();
    if (!supabase) {
      res.status(503).json({
        error: 'Credenciais do Supabase não configuradas no ambiente do servidor.',
      });
      return;
    }

    const q = String(req.query.q ?? '').trim().slice(0, 120);
    const version = String(req.query.version ?? 'ARC').trim().toUpperCase() === 'CVC' ? 'CVC' : 'ARC';
    const bookId = String(req.query.bookId ?? '').trim().toLowerCase();
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const pageSize = Math.min(50, Math.max(5, Number.parseInt(String(req.query.pageSize ?? '20'), 10) || 20));
    const offset = (page - 1) * pageSize;

    if (!q) {
      res.json({ items: [], totalCount: 0, page, pageSize, totalPages: 0, translationId: version });
      return;
    }

    const escapedQuery = escapeIlikePattern(q);
    const targetBook = bookId ? BIBLICAL_BOOKS.find((b) => b.id === bookId) ?? null : null;

    try {
      const builder =
        version === 'CVC'
          ? (() => {
              let qb = supabase
                .from('verses_cvc')
                .select('book,chapter,verse,text', { count: 'exact' })
                .ilike('text', `%${escapedQuery}%`);
              if (targetBook) {
                qb = qb.eq('book', getCvcBookName(targetBook.id, targetBook.name));
              }
              return qb.order('id', { ascending: true }).range(offset, offset + pageSize - 1);
            })()
          : (() => {
              let qb = supabase
                .from('verses')
                .select('book,chapter,verse,text', { count: 'exact' })
                .eq('version', 'ARC')
                .ilike('text', `%${escapedQuery}%`);
              if (targetBook) {
                qb = qb.eq('book', targetBook.name);
              }
              return qb.order('id', { ascending: true }).range(offset, offset + pageSize - 1);
            })();

      const { data, count, error } = await builder;
      if (error) {
        console.error('[bible:search]', error.code ?? 'supabase_error');
        res.status(502).json({
          error: 'Não foi possível concluir a pesquisa bíblica no momento.',
        });
        return;
      }

      const items = (data ?? []).map((row) => {
        const rawBook = String(row.book ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const found =
          BIBLICAL_BOOKS.find(
            (b) =>
              b.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === rawBook ||
              getCvcBookName(b.id, b.name) === rawBook,
          ) ?? BIBLICAL_BOOKS[0];
        return {
          bookId: found.id,
          bookName: found.name,
          bookAbbr: found.abbr,
          chapter: Number(row.chapter),
          verseNumber: Number(row.verse),
          text: String(row.text ?? '').trim(),
          translationId: version,
          sourceTable: version === 'CVC' ? 'verses_cvc' : 'verses',
        };
      });

      const totalCount = count ?? items.length;
      res.json({
        items,
        totalCount,
        page,
        pageSize,
        totalPages: totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0,
        translationId: version,
      });
    } catch (err) {
      console.error(
        '[bible:search]',
        err instanceof Error ? err.name : 'UnknownError',
      );
      res.status(502).json({
        error: 'Erro temporário ao pesquisar no texto bíblico.',
      });
    }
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

  // Tratamento seguro de erros de parsing JSON, payloads grandes ou falhas inesperadas sem expor stack traces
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
      res.status(400).json({
        error: 'Corpo JSON malformado ou inválido.',
      });
      return;
    }

    console.error('[server:error]', err instanceof Error ? err.name : 'UnknownError');
    res.status(500).json({
      error: 'Erro interno ao processar a requisição.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DALET ESTUDOS server listening on port ${PORT}`);
  });
}

void startServer();
