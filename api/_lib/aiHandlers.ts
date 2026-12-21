/**
 * Rotas de IA do Dalet (Fase 7) — núcleo compartilhado entre as
 * Vercel Functions (produção) e o Express local (desenvolvimento).
 *
 * Desenho combinado com Genildo:
 * - a IA só responde o que é perguntado (sem notificação, feed,
 *   rolagem infinita nem propaganda);
 * - fundamentação primeiro nas bases reais (grounding.ts);
 * - chave só no servidor; sem chave ou com o limite gratuito
 *   acabado, erro limpo e o resto do app continua;
 * - trava contra uso abusivo: limite por IP/minuto e por dia
 *   (em memória por instância — em serverless cada instância tem
 *   o seu contador; o teto real é o limite do provedor, tratado
 *   com parada honesta).
 */
import {
  AiProviderError,
  createAiProvider,
  Type,
} from './aiProvider.ts';
import { buildGroundedContext } from './grounding.ts';
import {
  intentToContext,
  isMeasuredKind,
  understandQuestion,
} from './questionBrain.ts';
import { BIBLICAL_BOOKS } from '../../src/dalet/core/biblicalBooks.ts';

export interface ApiRequestLike {
  method: string;
  /** Cabeçalhos com nomes em minúsculas. */
  headers: Record<string, string | undefined>;
  body: unknown;
  ip: string;
}

export interface ApiResponseLike {
  status: number;
  body: Record<string, unknown>;
  headers: Record<string, string>;
}

function json(
  status: number,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
): ApiResponseLike {
  return { status, body, headers };
}

// ----------------------------------------------------------------
// Trava contra uso abusivo (por IP, em memória por instância)
// ----------------------------------------------------------------

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const MAX_BUCKETS = 5_000;

function envInt(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

interface Bucket {
  minuteCount: number;
  minuteResetAt: number;
  dayCount: number;
  dayResetAt: number;
}

const buckets = new Map<string, Bucket>();

function checkRateLimit(ip: string): ApiResponseLike | null {
  const perMinute = envInt('AI_RATE_LIMIT_PER_MINUTE', 8);
  const perDay = envInt('AI_RATE_LIMIT_PER_DAY', 80);
  const now = Date.now();

  let bucket = buckets.get(ip);
  if (!bucket) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [key, value] of buckets) {
        if (value.dayResetAt <= now) buckets.delete(key);
      }
      if (buckets.size >= MAX_BUCKETS) {
        const oldest = buckets.keys().next().value;
        if (oldest) buckets.delete(oldest);
      }
    }
    bucket = {
      minuteCount: 0,
      minuteResetAt: now + MINUTE_MS,
      dayCount: 0,
      dayResetAt: now + DAY_MS,
    };
  }
  if (bucket.minuteResetAt <= now) {
    bucket.minuteCount = 0;
    bucket.minuteResetAt = now + MINUTE_MS;
  }
  if (bucket.dayResetAt <= now) {
    bucket.dayCount = 0;
    bucket.dayResetAt = now + DAY_MS;
  }

  const limited = (resetAt: number, message: string): ApiResponseLike => {
    const retryAfter = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return json(
      429,
      { error: message, code: 'rate_limited' },
      { 'Retry-After': String(retryAfter) },
    );
  };

  if (bucket.minuteCount >= perMinute) {
    buckets.set(ip, bucket);
    return limited(
      bucket.minuteResetAt,
      'Muitas perguntas em pouco tempo. Aguarde um instante e tente de novo — o estudo continua no texto.',
    );
  }
  if (bucket.dayCount >= perDay) {
    buckets.set(ip, bucket);
    return limited(
      bucket.dayResetAt,
      'O limite diário de perguntas à IA deste aparelho foi atingido. Amanhã ela volta; o restante do Dalet continua funcionando.',
    );
  }

  bucket.minuteCount += 1;
  bucket.dayCount += 1;
  buckets.delete(ip);
  buckets.set(ip, bucket);
  return null;
}

// ----------------------------------------------------------------
// Origem: só o próprio app chama a IA (sem CORS aberto)
// ----------------------------------------------------------------

function checkOrigin(req: ApiRequestLike): ApiResponseLike | null {
  const origin = req.headers.origin;
  if (!origin) return null;
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return json(403, { error: 'Origem não autorizada para acessar esta API.' });
  }
  const hostname = parsed.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
    return null;
  }
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (host && parsed.host.toLowerCase() === host) return null;
  return json(403, { error: 'Origem não autorizada para acessar esta API.' });
}

// ----------------------------------------------------------------
// Validação dos corpos (mesmos contratos das telas atuais)
// ----------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

type FieldResult =
  | { ok: true; data: string }
  | { ok: false; response: ApiResponseLike };

function readField(
  body: Record<string, unknown>,
  field: string,
  maxLength: number,
  required = false,
): FieldResult {
  const raw = body[field];
  if (raw === undefined) {
    if (required) {
      return {
        ok: false,
        response: json(400, { error: `O campo "${field}" é obrigatório.` }),
      };
    }
    return { ok: true, data: '' };
  }
  if (typeof raw !== 'string') {
    return {
      ok: false,
      response: json(400, {
        error: `Tipo inválido para o campo "${field}": esperado texto.`,
      }),
    };
  }
  if (raw.length > maxLength) {
    return {
      ok: false,
      response: json(413, {
        error: `O campo "${field}" excede o tamanho máximo permitido (${maxLength} caracteres).`,
      }),
    };
  }
  const trimmed = raw.trim();
  if (required && !trimmed) {
    return {
      ok: false,
      response: json(400, { error: `O campo "${field}" não pode estar vazio.` }),
    };
  }
  return { ok: true, data: trimmed };
}

function readFields(
  body: unknown,
  spec: { field: string; maxLength: number; required?: boolean }[],
): { ok: true; data: Record<string, string> } | { ok: false; response: ApiResponseLike } {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      response: json(400, {
        error: 'Corpo da requisição inválido: esperado um objeto JSON.',
      }),
    };
  }
  if (Object.keys(body).length > 16) {
    return {
      ok: false,
      response: json(400, {
        error: 'Quantidade excessiva de campos na requisição.',
      }),
    };
  }
  const data: Record<string, string> = {};
  for (const item of spec) {
    const result = readField(body, item.field, item.maxLength, item.required);
    if (!result.ok) return result;
    data[item.field] = result.data;
  }
  return { ok: true, data };
}

// ----------------------------------------------------------------
// Instrução comum: honestidade e limites do desenho
// ----------------------------------------------------------------

const COMMON_RULES =
  'REGRAS INVIOLÁVEIS: ' +
  '1) Responda em português brasileiro, de forma direta e comedida, só ao que foi perguntado — sem convidar para conversa infinita, sem propaganda, sem vender nada. ' +
  '2) Fundamente-se PRIMEIRO nas BASES DO DALET fornecidas no prompt (texto ARC/CVC, interlinear, Strong, referências cruzadas, comentários clássicos). Cite as referências bíblicas para a pessoa conferir no Leitor. ' +
  '3) Nunca invente versículos, códigos Strong, citações de autores ou dados históricos. Código Strong só se estiver nas bases fornecidas ou tiver sido informado pela pessoa. ' +
  '4) Se as bases não alcançarem a pergunta, declare isso com honestidade e não preencha a lacuna com invenção. ' +
  '5) Separe fato documentado, hipótese e interpretação; nenhuma leitura teológica é apresentada como verdade absoluta nem com autoridade doutrinária. ' +
  '6) Definições Strong em português e resumos de comentários clássicos são tradução/resumo por IA não revisados — quando usá-los, não os apresente como texto original dos autores. ' +
  '7) A base é o que já existe no aplicativo (texto, comentários clássicos internos, dicionário Strong, referências cruzadas); a sua síntese é complemento e posição sobre essa base, não substituto dela. Quando usar o que um comentarista clássico diz, mencione-o pelo nome (ex.: "Matthew Henry observa que…"), sem inventar citação nem atribuir a ele o que não está nas bases fornecidas. Quando houver verbete no original ligado à pergunta, traga a palavra em hebraico/grego com transliteração e código Strong. ' +
  '8) Pergunta de número ou lista (quantos, quais) só se responde com a RESPOSTA MEDIDA NA BASE quando ela vier nas bases; nunca estime contagem. Se não houver resposta medida, declare que a contagem não foi feita nesta consulta. ' +
  '9) Quando houver RESPOSTA MEDIDA NA BASE com lista numerada, não reordene, não resuma a lista nem troque itens: explique a partir dela. Pergunta de seguimento herda a anterior conforme o entendimento declarado no prompt. ' +
  '10) Responda estritamente no JSON especificado.';

async function runAi(
  systemInstruction: string,
  prompt: string,
  responseSchema: Record<string, unknown>,
  opcoes: { timeoutMs?: number; totalTimeoutMs?: number; maxOutputTokens?: number } = {},
): Promise<
  | { ok: true; model: string; data: Record<string, unknown> }
  | { ok: false; response: ApiResponseLike; code: string }
> {
  let provider;
  try {
    provider = createAiProvider();
  } catch (err) {
    console.error(
      '[ai:provider] falha ao criar provedor',
      err instanceof Error ? err.name : 'UnknownError',
    );
    return {
      ok: false,
      code: 'ai_not_configured',
      response: json(503, {
        error:
          'A IA não conseguiu iniciar neste ambiente. O restante do Dalet continua funcionando normalmente.',
        code: 'ai_not_configured',
      }),
    };
  }
  if (!provider) {
    return {
      ok: false,
      code: 'ai_not_configured',
      response: json(503, {
        error:
          'A IA ainda não está ligada neste ambiente. O restante do Dalet continua funcionando normalmente.',
        code: 'ai_not_configured',
      }),
    };
  }
  try {
    const result = await provider.generateStructured({
      systemInstruction,
      prompt,
      responseSchema,
      timeoutMs: opcoes.timeoutMs,
      totalTimeoutMs: opcoes.totalTimeoutMs,
      maxOutputTokens: opcoes.maxOutputTokens,
    });
    return { ok: true, model: result.model, data: result.data };
  } catch (err) {
    if (err instanceof AiProviderError) {
      const status =
        err.code === 'quota_exceeded'
          ? 429
          : err.code === 'invalid_api_key' ||
              err.code === 'not_configured' ||
              err.code === 'model_unavailable'
            ? 503
            : 502;
      return {
        ok: false,
        code: err.code,
        response: json(
          status,
          { error: err.message, code: err.code },
          err.retryAfterSeconds
            ? { 'Retry-After': String(err.retryAfterSeconds) }
            : {},
        ),
      };
    }
    return {
      ok: false,
      code: 'provider_error',
      response: json(502, {
        error: 'Falha temporária ao processar a solicitação à IA.',
        code: 'provider_error',
      }),
    };
  }
}

/**
 * Fundamentação que nunca derruba a rota: se a consulta às bases
 * falhar por qualquer motivo, a IA responde declarando o limite,
 * em vez de a pergunta morrer num erro interno.
 */
async function safeGroundedContext(input: {
  query: string;
  reference: string;
  strongCode: string;
  previousContext?: unknown;
  previousQuery?: string;
}) {
  try {
    return await buildGroundedContext(input);
  } catch (err) {
    console.error(
      '[ai:grounding]',
      err instanceof Error ? err.name : 'UnknownError',
    );
    return {
      text:
        'BASES DO DALET: a consulta às bases reais falhou neste momento. ' +
        'Declare na resposta que não foi possível consultar as bases e ' +
        'não invente versículos, códigos Strong nem citações.',
      sources: [
        {
          sourceName: 'Bases do Dalet',
          scopeOrEntry: 'Consulta indisponível no momento',
          status: 'dados_insuficientes',
        },
      ],
      references: [],
      hasGrounding: false,
      commentaries: [],
      originalWords: [],
      media: [],
      intent: understandQuestion(
        input.query,
        input.reference,
        input.previousQuery
          ? intentToContext(
              understandQuestion(input.previousQuery),
              input.previousQuery,
            )
          : null,
      ),
      measured: null,
    };
  }
}

// ----------------------------------------------------------------
// Assistente de Investigação (/api/assistant/investigate)
// ----------------------------------------------------------------

const ASSISTANT_SCHEMA: Record<string, unknown> = {
  type: Type.OBJECT,
  properties: {
    summaryTitle: { type: Type.STRING, description: 'Título objetivo da investigação.' },
    directSynthesis: {
      type: Type.STRING,
      description: 'Síntese clara e comedida, fundamentada nas bases fornecidas, indicando limites.',
    },
    hasSufficientData: {
      type: Type.BOOLEAN,
      description: 'true se as bases fornecidas sustentam a resposta; false se faltar base.',
    },
    insufficientDataNotice: {
      type: Type.STRING,
      description: 'Onde faltam dados verificáveis (vazio apenas se completo).',
    },
    nonAuthoritativeNotice: {
      type: Type.STRING,
      description: 'Lembrete de que a resposta gerada por IA não tem autoridade doutrinária e não substitui o texto bíblico.',
    },
    biblicalReferences: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          bookName: { type: Type.STRING, description: 'Nome do livro em português.' },
          chapter: { type: Type.INTEGER },
          verse: { type: Type.INTEGER },
          relevanceNote: { type: Type.STRING, description: 'Por que esta passagem é relevante.' },
        },
        required: ['bookName', 'chapter', 'verse', 'relevanceNote'],
      },
    },
    consultedSources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sourceName: { type: Type.STRING },
          scopeOrEntry: { type: Type.STRING },
          status: {
            type: Type.STRING,
            description: 'verificada_no_contexto, referencia_canonica ou dados_insuficientes.',
          },
        },
        required: ['sourceName', 'scopeOrEntry', 'status'],
      },
    },
    textualAndHistoricalFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
    hypotheses: { type: Type.ARRAY, items: { type: Type.STRING } },
    interpretations: { type: Type.ARRAY, items: { type: Type.STRING } },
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
    },
    investigationQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'summaryTitle', 'directSynthesis', 'hasSufficientData',
    'insufficientDataNotice', 'nonAuthoritativeNotice',
    'biblicalReferences', 'consultedSources',
    'textualAndHistoricalFacts', 'hypotheses', 'interpretations',
    'studyOutline', 'investigationQuestions',
  ],
};

async function handleAssistant(body: unknown): Promise<ApiResponseLike> {
  const validation = readFields(body, [
    { field: 'mode', maxLength: 60 },
    { field: 'modeLabel', maxLength: 120 },
    { field: 'query', maxLength: 1200 },
    { field: 'reference', maxLength: 120 },
    { field: 'strongCode', maxLength: 24 },
    { field: 'verifiedContext', maxLength: 6000 },
    { field: 'researcherNotes', maxLength: 1500 },
    { field: 'previousQuery', maxLength: 600 },
    { field: 'previousContext', maxLength: 4000 },
  ]);
  if (!validation.ok) return validation.response;
  const data = validation.data;
  if (!data.query && !data.reference && !data.strongCode) {
    return json(400, {
      error:
        'Informe uma pergunta, referência bíblica ou código Strong para iniciar a investigação.',
    });
  }

  // Fundamentação no servidor, nas bases reais — o contexto que a
  // tela manda entra como complemento, nunca como única fonte.
  let previousContext: unknown = null;
  if (data.previousContext) {
    try {
      previousContext = JSON.parse(data.previousContext);
    } catch {
      previousContext = null;
    }
  }
  const grounded = await safeGroundedContext({
    query: data.query,
    reference: data.reference,
    strongCode: data.strongCode,
    previousContext,
    previousQuery: data.previousQuery,
  });
  const questionContext = intentToContext(grounded.intent, data.query);

  // Medição pedida e não feita, sem pedido de explicação: resposta
  // honesta direta, sem chamar a IA para chutar número/lista.
  if (
    !grounded.measured &&
    isMeasuredKind(grounded.intent.kind) &&
    !grounded.intent.wantsExplanation &&
    !grounded.intent.wantsCommentaries
  ) {
    return json(200, {
      model: 'base do Dalet',
      provenance: 'measured_unavailable',
      seal: 'Medição na base indisponível nesta consulta',
      summaryTitle: 'Não foi possível medir agora',
      directSynthesis:
        'Não consegui medir isso na base ARC nesta consulta (base indisponível ou leitura incompleta), então não vou estimar número nem lista. Tente de novo em instantes.',
      measuredCriterion: '',
      measuredTiming: '',
      understoodAs: grounded.intent.understoodAs,
      questionContext,
      hasSufficientData: false,
      insufficientDataNotice:
        'A medição na base real não foi concluída nesta consulta; nenhum número foi inventado.',
      nonAuthoritativeNotice:
        'Contagem e lista do Dalet são medidas sobre o texto ARC como está na base; outra tradução ou edição pode dividir os versículos de outro jeito.',
      biblicalReferences: [],
      consultedSources: grounded.sources,
      textualAndHistoricalFacts: [],
      hypotheses: [],
      interpretations: [],
      studyOutline: [],
      investigationQuestions: [],
      classicCommentaries: [],
      originalWords: [],
      media: [],
    });
  }

  // Pergunta só de número/lista: a resposta medida na base vai
  // direto para a tela, sem chamar a IA — número calculado, sem
  // custo novo e sem risco de estimativa inventada. O selo diz
  // exatamente isso; não finge que foi a IA.
  const measured = grounded.measured;
  if (
    measured &&
    !grounded.intent.wantsExplanation &&
    !grounded.intent.wantsCommentaries
  ) {
    return json(200, {
      model: 'base do Dalet',
      provenance: 'measured_in_base',
      seal: 'Contagem/lista feita na base do Dalet · confira nos versículos',
      summaryTitle: measured.title,
      directSynthesis: measured.synthesis,
      measuredCriterion: measured.criterion,
      measuredTiming: measured.timing,
      understoodAs: grounded.intent.understoodAs,
      questionContext,
      hasSufficientData: true,
      insufficientDataNotice: '',
      nonAuthoritativeNotice:
        'Contagem sobre o texto ARC como está no Dalet; outra tradução ou edição pode dividir os versículos de outro jeito.',
      biblicalReferences: measured.references.map((item) => ({
        bookName: item.bookName,
        chapter: item.chapter,
        verse: item.verse,
        relevanceNote: item.note,
      })),
      consultedSources: grounded.sources,
      textualAndHistoricalFacts: measured.facts,
      hypotheses: [],
      interpretations: [],
      studyOutline: [],
      investigationQuestions: [],
      classicCommentaries: [],
      originalWords: [],
      media: [],
    });
  }

  const prompt = [
    `Eixo de investigação: ${data.modeLabel || data.mode || 'passagens'}`,
    `Entendimento da pergunta: ${grounded.intent.understoodAs}`,
    data.reference ? `Referência em foco: ${data.reference}` : '',
    data.strongCode ? `Código Strong consultado: ${data.strongCode}` : '',
    data.previousQuery && grounded.intent.isFollowUp
      ? `Pergunta anterior da conversa:\n${data.previousQuery}`
      : '',
    data.query ? `Pergunta:\n${data.query}` : '',
    `BASES DO DALET CONSULTADAS NO SERVIDOR:\n${grounded.text}`,
    data.verifiedContext
      ? `Contexto complementar enviado pela tela (tratar com cautela; as bases acima mandam):\n${data.verifiedContext}`
      : '',
    data.researcherNotes ? `Notas da pessoa:\n${data.researcherNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const result = await runAi(
    'Você é a IA de estudo do DALET ESTUDOS. ' + COMMON_RULES,
    prompt,
    ASSISTANT_SCHEMA,
  );
  if (!result.ok) return result.response;

  // Referências clicáveis só as que existem: livro do catálogo,
  // capítulo dentro do livro, sem duplicar. Referência que a IA
  // inventou fora do catálogo é descartada aqui, não vai à tela.
  const normalizeName = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const seenRefs = new Set<string>();
  const validRefs: {
    bookName: string;
    chapter: number;
    verse: number;
    relevanceNote: string;
  }[] = [];
  const pushRef = (
    bookName: string,
    chapter: number,
    verse: number,
    relevanceNote: string,
  ) => {
    const book = BIBLICAL_BOOKS.find(
      (item) =>
        normalizeName(item.name) === normalizeName(bookName) ||
        normalizeName(item.abbr) === normalizeName(bookName),
    );
    if (!book) return;
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters)
      return;
    if (!Number.isInteger(verse) || verse < 1 || verse > 200) return;
    const key = `${book.id}:${chapter}:${verse}`;
    if (seenRefs.has(key)) return;
    seenRefs.add(key);
    validRefs.push({
      bookName: book.name,
      chapter,
      verse,
      relevanceNote: relevanceNote.slice(0, 300),
    });
  };
  for (const item of grounded.measured?.references ?? []) {
    pushRef(item.bookName, item.chapter, item.verse, item.note);
  }
  const aiRefs = Array.isArray(result.data.biblicalReferences)
    ? (result.data.biblicalReferences as Record<string, unknown>[])
    : [];
  for (const item of aiRefs) {
    pushRef(
      String(item.bookName ?? ''),
      Number(item.chapter),
      Number(item.verse),
      String(item.relevanceNote ?? ''),
    );
    if (validRefs.length >= Math.max(8, grounded.measured?.references.length ?? 0)) break;
  }
  if (validRefs.length === 0) {
    for (const item of grounded.references.slice(0, 6)) {
      pushRef(item.bookName, item.chapter, item.verse, 'Passagem consultada na base do Dalet.');
    }
  }

  // Fontes exibidas são as que o servidor realmente consultou —
  // não as que o modelo alega ter consultado.
  const aiSynthesis = String(result.data.directSynthesis ?? '');
  const aiFacts = Array.isArray(result.data.textualAndHistoricalFacts)
    ? (result.data.textualAndHistoricalFacts as string[])
    : [];
  return json(200, {
    model: result.model,
    provenance: 'ai_assisted',
    seal: grounded.measured
      ? 'Lista/número medidos na base do Dalet · explicação gerada por IA, não revisada'
      : 'Resposta gerada por IA a partir das bases do Dalet · não revisada',
    ...result.data,
    // A lista/número medidos vão na frente, intactos: a IA explica,
    // não reordena nem resume a medição.
    directSynthesis: grounded.measured
      ? `${grounded.measured.synthesis}\n\n${aiSynthesis}`
      : aiSynthesis,
    textualAndHistoricalFacts: grounded.measured
      ? [...grounded.measured.facts, ...aiFacts]
      : aiFacts,
    biblicalReferences: validRefs.slice(0, Math.max(8, grounded.measured?.references.length ?? 0)),
    measuredCriterion: grounded.measured?.criterion ?? '',
    measuredTiming: grounded.measured?.timing ?? '',
    understoodAs: grounded.intent.understoodAs,
    questionContext,
    consultedSources: grounded.sources,
    // Seções estruturadas do que o servidor realmente consultou:
    // comentários internos com autor citado, verbetes no original
    // e imagem/mapa curado. Vazias = seção não aparece na tela.
    classicCommentaries: grounded.commentaries,
    originalWords: grounded.originalWords,
    media: grounded.media,
    hasSufficientData:
      grounded.hasGrounding && Boolean(result.data.hasSufficientData),
  });
}

// ----------------------------------------------------------------
// Exegese (/api/exegesis/gemini-assist — rota interna, nome mantido)
// ----------------------------------------------------------------

const EXEGESIS_SCHEMA: Record<string, unknown> = {
  type: Type.OBJECT,
  properties: {
    documentedBoundaryNote: { type: Type.STRING },
    guidingQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          question: { type: Type.STRING },
          methodologicalPurpose: { type: Type.STRING },
        },
        required: ['category', 'question', 'methodologicalPurpose'],
      },
    },
    interpretiveHypotheses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          hypothesisTitle: { type: Type.STRING },
          supportingClues: { type: Type.STRING },
          limitsAndCautions: { type: Type.STRING },
        },
        required: ['hypothesisTitle', 'supportingClues', 'limitsAndCautions'],
      },
    },
  },
  required: ['documentedBoundaryNote', 'guidingQuestions', 'interpretiveHypotheses'],
};

async function handleExegesis(body: unknown): Promise<ApiResponseLike> {
  const validation = readFields(body, [
    { field: 'reference', maxLength: 120, required: true },
    { field: 'bookName', maxLength: 80 },
    { field: 'literaryGenre', maxLength: 200 },
    { field: 'documentedContextSummary', maxLength: 4500 },
    { field: 'researcherNotesSummary', maxLength: 3500 },
    { field: 'researcherFocus', maxLength: 800 },
  ]);
  if (!validation.ok) return validation.response;
  const data = validation.data;

  const grounded = await safeGroundedContext({
    query: data.researcherFocus,
    reference: data.reference,
    strongCode: '',
  });

  const prompt = [
    `Passagem em estudo: ${data.reference}`,
    data.literaryGenre ? `Gênero literário indicado: ${data.literaryGenre}` : '',
    `BASES DO DALET CONSULTADAS NO SERVIDOR:\n${grounded.text}`,
    data.documentedContextSummary
      ? `Contexto documentado enviado pela tela:\n${data.documentedContextSummary}`
      : '',
    data.researcherNotesSummary
      ? `Observações da pessoa:\n${data.researcherNotesSummary}`
      : '',
    data.researcherFocus
      ? `Foco solicitado:\n${data.researcherFocus}`
      : 'Foco: organizar perguntas metodológicas e hipóteses interpretativas preliminares.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const result = await runAi(
    'Você é um assistente metodológico de exegese bíblica. Ajude a organizar PERGUNTAS investigativas e HIPÓTESES testáveis, separando dado documentado de hipótese. ' +
      COMMON_RULES,
    prompt,
    EXEGESIS_SCHEMA,
  );
  if (!result.ok) return result.response;
  const aiSynthesis = String(result.data.directSynthesis ?? '');
  const aiFacts = Array.isArray(result.data.textualAndHistoricalFacts)
    ? (result.data.textualAndHistoricalFacts as string[])
    : [];
  return json(200, {
    model: result.model,
    provenance: 'ai_assisted',
    seal: grounded.measured
      ? 'Lista/número medidos na base do Dalet · explicação gerada por IA, não revisada'
      : 'Resposta gerada por IA a partir das bases do Dalet · não revisada',
    ...result.data,
    // A lista/número medidos vão na frente, intactos: a IA explica,
    // não reordena nem resume a medição.
    directSynthesis: grounded.measured
      ? `${grounded.measured.synthesis}\n\n${aiSynthesis}`
      : aiSynthesis,
    textualAndHistoricalFacts: grounded.measured
      ? [...grounded.measured.facts, ...aiFacts]
      : aiFacts,
  });
}

// ----------------------------------------------------------------
// Hermenêutica (/api/hermeneutics/gemini-assist — rota interna)
// ----------------------------------------------------------------

const HERMENEUTICS_SCHEMA: Record<string, unknown> = {
  type: Type.OBJECT,
  properties: {
    methodologicalCaution: { type: Type.STRING },
    epistemicSuggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          tier: {
            type: Type.STRING,
            description:
              'text_affirms, can_be_inferred, theological_interpretation ou remains_controversial.',
          },
          statement: { type: Type.STRING },
          textualGrounding: { type: Type.STRING },
          whyThisTier: { type: Type.STRING },
        },
        required: ['tier', 'statement', 'textualGrounding', 'whyThisTier'],
      },
    },
    schoolComparisonPrompts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          schoolOrMethod: { type: Type.STRING },
          guidingQuestion: { type: Type.STRING },
          interpretiveRisk: { type: Type.STRING },
        },
        required: ['schoolOrMethod', 'guidingQuestion', 'interpretiveRisk'],
      },
    },
  },
  required: ['methodologicalCaution', 'epistemicSuggestions', 'schoolComparisonPrompts'],
};

async function handleHermeneutics(body: unknown): Promise<ApiResponseLike> {
  const validation = readFields(body, [
    { field: 'reference', maxLength: 120, required: true },
    { field: 'literaryGenre', maxLength: 200 },
    { field: 'contextSummary', maxLength: 4500 },
    { field: 'possibilitiesSummary', maxLength: 4000 },
    { field: 'researcherSummary', maxLength: 3500 },
    { field: 'researcherFocus', maxLength: 800 },
  ]);
  if (!validation.ok) return validation.response;
  const data = validation.data;

  const grounded = await safeGroundedContext({
    query: data.researcherFocus,
    reference: data.reference,
    strongCode: '',
  });

  const prompt = [
    `Passagem em análise: ${data.reference}`,
    data.literaryGenre ? `Gênero literário indicado: ${data.literaryGenre}` : '',
    `BASES DO DALET CONSULTADAS NO SERVIDOR:\n${grounded.text}`,
    data.contextSummary
      ? `Contextos registrados enviados pela tela:\n${data.contextSummary}`
      : '',
    data.possibilitiesSummary
      ? `Possibilidades já mapeadas:\n${data.possibilitiesSummary}`
      : '',
    data.researcherSummary
      ? `Anotações da pessoa:\n${data.researcherSummary}`
      : '',
    data.researcherFocus
      ? `Foco solicitado:\n${data.researcherFocus}`
      : 'Foco: organizar hipóteses nos 4 níveis epistêmicos e perguntas comparativas entre escolas interpretativas.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const result = await runAi(
    'Você é um assistente metodológico de hermenêutica bíblica. Organize possibilidades interpretativas sem apresentar opinião ou tradição como verdade textual absoluta; classifique cada sugestão em text_affirms, can_be_inferred, theological_interpretation ou remains_controversial (na dúvida, o nível mais cauteloso). ' +
      COMMON_RULES,
    prompt,
    HERMENEUTICS_SCHEMA,
  );
  if (!result.ok) return result.response;
  const aiSynthesis = String(result.data.directSynthesis ?? '');
  const aiFacts = Array.isArray(result.data.textualAndHistoricalFacts)
    ? (result.data.textualAndHistoricalFacts as string[])
    : [];
  return json(200, {
    model: result.model,
    provenance: 'ai_assisted',
    seal: grounded.measured
      ? 'Lista/número medidos na base do Dalet · explicação gerada por IA, não revisada'
      : 'Resposta gerada por IA a partir das bases do Dalet · não revisada',
    ...result.data,
    // A lista/número medidos vão na frente, intactos: a IA explica,
    // não reordena nem resume a medição.
    directSynthesis: grounded.measured
      ? `${grounded.measured.synthesis}\n\n${aiSynthesis}`
      : aiSynthesis,
    textualAndHistoricalFacts: grounded.measured
      ? [...grounded.measured.facts, ...aiFacts]
      : aiFacts,
  });
}

// ----------------------------------------------------------------
// Entrada única das rotas de IA
// ----------------------------------------------------------------

// ----------------------------------------------------------------
// Caderno de Anotações (/api/caderno/ia — 17 dez 2026)
// Reaproveita o mesmo provedor e a mesma chave do servidor das
// outras rotas de IA (sem conta nova, sem chave nova); a mesma
// trava por IP vale. A IA só resume/organiza o texto que a pessoa
// escreveu e mandou ao tocar no botão — sugestão para ela aceitar
// ou recusar na tela, nunca aplicada sozinha.
// ----------------------------------------------------------------

const CADERNO_SCHEMA: Record<string, unknown> = {
  type: Type.OBJECT,
  properties: {
    sugestao: {
      type: Type.STRING,
      description: 'O texto resumido ou organizado, em português brasileiro, pronto para a pessoa conferir.',
    },
    observacao: {
      type: Type.STRING,
      description: 'Aviso curto do que foi cortado, juntado ou mantido (vazio se nada relevante).',
    },
  },
  required: ['sugestao', 'observacao'],
};

async function handleCaderno(body: unknown): Promise<ApiResponseLike> {
  const validation = readFields(body, [
    { field: 'acao', maxLength: 20, required: true },
    { field: 'titulo', maxLength: 300 },
    { field: 'referencia', maxLength: 200 },
    { field: 'texto', maxLength: 8000, required: true },
  ]);
  if (!validation.ok) return validation.response;
  const data = validation.data;
  if (data.acao !== 'resumir' && data.acao !== 'organizar') {
    return json(400, { error: 'Ação da IA do caderno não reconhecida.' });
  }
  const tarefa = data.acao === 'resumir'
    ? 'Resuma o texto da anotação mantendo as ideias, as referências bíblicas citadas e o tom da pessoa, bem mais curto que o original.'
    : 'Organize o texto da anotação em tópicos claros (títulos curtos seguidos de dois-pontos e linhas de tópico), sem perder nenhuma ideia nem acrescentar conteúdo novo.';
  const prompt = [
    data.titulo ? `Título da anotação: ${data.titulo}` : '',
    data.referencia ? `Referência bíblica ligada: ${data.referencia}` : '',
    `TEXTO DA ANOTAÇÃO (escrito pela pessoa):\n${data.texto}`,
  ].filter(Boolean).join('\n\n');
  const result = await runAi(
    'Você ajuda a pessoa a cuidar das próprias anotações no DALET ESTUDOS. ' +
      tarefa +
      ' REGRAS INVIOLÁVEIS: trabalhe SOMENTE sobre o texto fornecido; ' +
      'não invente versículos, códigos Strong, citações, autores nem fatos; ' +
      'não acrescente interpretação teológica nova; responda em português ' +
      'brasileiro, direto e comedido; responda estritamente no JSON especificado.',
    prompt,
    CADERNO_SCHEMA,
  );
  if (!result.ok) return result.response;
  return json(200, {
    model: result.model,
    provenance: 'ai_assisted',
    seal: 'Sugestão gerada por IA · não revisada — confira antes de usar',
    ...result.data,
  });
}


// ----------------------------------------------------------------
// Pesquisa por IA da Linha do Tempo
// (/api/linha-tempo/pesquisa-ia — pedido de Genildo, 18 dez 2026)
// Cada card aberto tem o botão; o servidor consulta fontes reais
// na internet (Wikipédia em português, API pública sem chave nem
// custo) e a IA já existente processa ficha + fontes. Fontes
// exibidas são só as realmente consultadas nesta resposta; se a
// consulta falhar, a resposta declara que veio só da ficha.
// A busca fundamentada do provedor de IA não é usada: nos modelos
// atuais ela não entra no plano gratuito, e gastar é decisão de
// Genildo, não desta etapa.
// ----------------------------------------------------------------

const PESQUISA_IA_SCHEMA: Record<string, unknown> = {
  type: Type.OBJECT,
  properties: {
    titulo: { type: Type.STRING, description: 'Título curto da resposta detalhada.' },
    resposta: {
      type: Type.STRING,
      description:
        'Resposta detalhada em português brasileiro, em parágrafos, separando fato documentado, tradição e interpretação; datas com "cerca de" quando aproximadas.',
    },
    pontos: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Pontos principais em frases curtas.',
    },
    limites: {
      type: Type.STRING,
      description: 'Limites e divergências das fontes, com honestidade (vazio só se não houver).',
    },
  },
  required: ['titulo', 'resposta', 'pontos', 'limites'],
};

interface FonteInternet {
  titulo: string;
  url: string;
  trecho: string;
}

async function consultarFontesInternet(
  consulta: string,
): Promise<FonteInternet[]> {
  const url =
    'https://pt.wikipedia.org/w/api.php?action=query&format=json' +
    '&generator=search&gsrlimit=3&prop=extracts&exintro=1' +
    '&explaintext=1&exchars=1200&gsrsearch=' +
    encodeURIComponent(consulta);
  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), 5000);
  try {
    const resposta = await fetch(url, {
      signal: controle.signal,
      headers: { 'User-Agent': 'dalet-estudos (pesquisa da linha do tempo)' },
    });
    if (!resposta.ok) return [];
    const dados = (await resposta.json().catch(() => null)) as {
      query?: {
        pages?: Record<
          string,
          { title?: string; extract?: string; index?: number }
        >;
      };
    } | null;
    const paginas = Object.values(dados?.query?.pages ?? {})
      .filter((pagina) => pagina.title && pagina.extract)
      .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
      .slice(0, 3);
    return paginas.map((pagina) => ({
      titulo: `Wikipédia: ${pagina.title}`,
      url:
        'https://pt.wikipedia.org/wiki/' +
        encodeURIComponent((pagina.title ?? '').replace(/ /g, '_')),
      trecho: (pagina.extract ?? '').slice(0, 1200),
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(relogio);
  }
}

async function handlePesquisaLinhaTempo(
  body: unknown,
): Promise<ApiResponseLike> {
  const validation = readFields(body, [
    { field: 'titulo', maxLength: 200, required: true },
    { field: 'era', maxLength: 120 },
    { field: 'data', maxLength: 120 },
    { field: 'resumo', maxLength: 600 },
    { field: 'detalhe', maxLength: 3000 },
    { field: 'pessoas', maxLength: 600 },
    { field: 'lugares', maxLength: 600 },
    { field: 'referencias', maxLength: 300 },
  ]);
  if (!validation.ok) return validation.response;
  const data = validation.data;

  const fontes = await consultarFontesInternet(
    [data.titulo, data.pessoas].filter(Boolean).join(' '),
  );
  const prompt = [
    `Assunto do card: ${data.titulo}`,
    data.era ? `Era: ${data.era}` : '',
    data.data ? `Data: ${data.data}` : '',
    data.pessoas ? `Pessoas: ${data.pessoas}` : '',
    data.lugares ? `Lugares: ${data.lugares}` : '',
    data.referencias ? `Referências bíblicas do card: ${data.referencias}` : '',
    `FICHA CURADA DO CARD (base do aplicativo):\n${data.resumo}\n${data.detalhe}`,
    fontes.length > 0
      ? 'FONTES CONSULTADAS NA INTERNET NESTA PESQUISA:\n' +
        fontes
          .map((fonte) => `[${fonte.titulo}] ${fonte.url}\n${fonte.trecho}`)
          .join('\n\n')
      : 'FONTES DA INTERNET: a consulta não retornou fontes agora. ' +
        'Declare isso nos limites e responda só a partir da ficha, sem inventar.',
    'Pedido: resposta mais detalhada sobre este assunto, aprofundando a ficha sem substituí-la.',
  ]
    .filter(Boolean)
    .join('\n\n');
  const instrucao =
    'Você é a IA de estudo do DALET ESTUDOS, aprofundando um card da Linha do Tempo Bíblica. ' +
    'REGRAS INVIOLÁVEIS: português brasileiro direto; fundamente-se na ficha e nas fontes ' +
    'fornecidas, sem inventar datas, nomes, números nem citações; separe fato documentado, ' +
    'tradição e interpretação, com neutralidade em história da igreja recente; datas ' +
    'aproximadas levam "cerca de"; divergência entre fontes é declarada nos limites; ' +
    'responda estritamente no JSON especificado.';
  // Orçamento de tempo da função publicada é 60s: fontes até 5s,
  // primeira tentativa até 25s e, se o provedor falhar de forma
  // transitória, segunda tentativa enxuta (sem os trechos) até
  // 20s — nunca somar 45s de provedor por cima da consulta e
  // estourar a função, como podia acontecer antes.
  let result = await runAi(instrucao, prompt, PESQUISA_IA_SCHEMA, {
    timeoutMs: 25_000,
    totalTimeoutMs: 25_000,
    maxOutputTokens: 3072,
  });
  const codigosConfiguracao = [
    'ai_not_configured',
    'invalid_api_key',
    'quota_exceeded',
    'model_unavailable',
  ];
  if (!result.ok && !codigosConfiguracao.includes(result.code)) {
    console.error(
      '[ai:linha-tempo] primeira tentativa falhou, repetindo enxuta:',
      result.code,
      'fontes',
      fontes.length,
    );
    const promptEnxuto = [
      `Assunto do card: ${data.titulo}`,
      data.data ? `Data: ${data.data}` : '',
      `FICHA CURADA DO CARD:\n${data.resumo}\n${data.detalhe.slice(0, 1200)}`,
      fontes.length > 0
        ? 'Fontes consultadas (só títulos): ' +
          fontes.map((fonte) => fonte.titulo).join('; ')
        : 'Sem fontes da internet nesta tentativa; declare nos limites.',
      'Pedido: resposta detalhada e direta sobre este assunto.',
    ]
      .filter(Boolean)
      .join('\n\n');
    result = await runAi(instrucao, promptEnxuto, PESQUISA_IA_SCHEMA, {
      timeoutMs: 20_000,
      totalTimeoutMs: 20_000,
      maxOutputTokens: 2048,
    });
  }
  if (!result.ok) {
    // Configuração (chave, cota, modelo) continua erro limpo para
    // quem cuida do app conferir no painel. Falha transitória do
    // provedor degrada com honestidade: ficha + fontes consultadas,
    // sem fingir resposta de IA que não aconteceu.
    if (codigosConfiguracao.includes(result.code)) return result.response;
    console.error(
      '[ai:linha-tempo] degradando para ficha e fontes:',
      result.code,
    );
    return json(200, {
      model: '',
      provenance: 'ficha_e_fontes',
      selo:
        'A IA não respondeu agora — abaixo, a ficha do card e as fontes consultadas',
      titulo: data.titulo,
      resposta: [data.resumo, data.detalhe].filter(Boolean).join('\n\n'),
      pontos: [],
      limites:
        'A resposta detalhada da IA falhou nesta tentativa. ' +
        'O texto acima é a ficha curada do card; confira as fontes ' +
        'consultadas e tente de novo em instantes.',
      fontes: fontes.map(({ titulo, url }) => ({ titulo, url })),
    });
  }
  return json(200, {
    model: result.model,
    provenance: 'ai_assisted',
    selo:
      fontes.length > 0
        ? 'Resposta gerada por IA a partir da ficha e das fontes consultadas · não revisada'
        : 'Resposta gerada por IA a partir da ficha do card · não revisada',
    ...result.data,
    fontes: fontes.map(({ titulo, url }) => ({ titulo, url })),
  });
}

export type AiRoute =
  | 'assistant'
  | 'exegesis'
  | 'hermeneutics'
  | 'caderno'
  | 'linha-tempo';


export async function handleAiRoute(
  route: AiRoute,
  req: ApiRequestLike,
): Promise<ApiResponseLike> {
  if (req.method !== 'POST') {
    return json(405, { error: 'Método não permitido.' }, { Allow: 'POST' });
  }
  const originError = checkOrigin(req);
  if (originError) return originError;
  const rateError = checkRateLimit(req.ip || 'unknown');
  if (rateError) return rateError;

  try {
    if (route === 'assistant') return await handleAssistant(req.body);
    if (route === 'exegesis') return await handleExegesis(req.body);
    if (route === 'caderno') return await handleCaderno(req.body);
    if (route === 'linha-tempo') return await handlePesquisaLinhaTempo(req.body);
    return await handleHermeneutics(req.body);
  } catch (err) {
    console.error(
      '[ai:route]',
      route,
      err instanceof Error ? err.name : 'UnknownError',
    );
    return json(500, {
      error:
        'Algo falhou no servidor do Dalet ao processar a pergunta. ' +
        'Tente de novo em instantes; se continuar, avise quem cuida do app. ' +
        'O restante do Dalet continua funcionando.',
      code: 'internal_error',
    });
  }
}
