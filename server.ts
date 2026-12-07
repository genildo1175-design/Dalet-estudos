import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { BIBLICAL_BOOKS } from './src/dalet/data/biblicalBooks';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface ExegesisAssistRequestBody {
  reference?: string;
  bookName?: string;
  chapter?: number;
  verse?: number;
  literaryGenre?: string;
  documentedContextSummary?: string;
  researcherNotesSummary?: string;
  researcherFocus?: string;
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
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/exegesis/gemini-assist', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Serviço Gemini não configurado neste ambiente. Verifique a chave GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as ExegesisAssistRequestBody;
    const reference = String(body.reference ?? '').trim();
    if (!reference) {
      res.status(400).json({
        error: 'Informe a referência bíblica (livro, capítulo e versículo) para organizar a assistência exegética.',
      });
      return;
    }

    const promptText = [
      `Passagem bíblica selecionada: ${reference}`,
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
          error: 'O modelo Gemini retornou uma resposta vazia.',
        });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({
        model: 'gemini-4-hydrogen',
        provenance: 'ai_assisted',
        ...parsed,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro desconhecido na API Gemini.';
      res.status(502).json({
        error: `Falha ao consultar assistência Gemini: ${message}`,
      });
    }
  });

  app.post('/api/hermeneutics/gemini-assist', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Serviço Gemini não configurado neste ambiente. Verifique a chave GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      reference?: string;
      literaryGenre?: string;
      contextSummary?: string;
      possibilitiesSummary?: string;
      researcherSummary?: string;
      researcherFocus?: string;
    };

    const reference = String(body.reference ?? '').trim();
    if (!reference) {
      res.status(400).json({
        error:
          'Informe a referência bíblica para organizar a investigação hermenêutica.',
      });
      return;
    }

    const promptText = [
      `Passagem bíblica em análise: ${reference}`,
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
          error: 'O modelo Gemini retornou uma resposta vazia.',
        });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({
        model: 'gemini-4-hydrogen',
        provenance: 'ai_assisted',
        ...parsed,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro desconhecido na API Gemini.';
      res.status(502).json({
        error: `Falha ao consultar assistência Gemini: ${message}`,
      });
    }
  });

  app.post('/api/assistant/investigate', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Serviço Gemini não configurado neste ambiente. Verifique a chave GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const rawBody = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const mode = typeof rawBody.mode === 'string' ? rawBody.mode.trim().slice(0, 60) : 'passagens';
    const modeLabel = typeof rawBody.modeLabel === 'string' ? rawBody.modeLabel.trim().slice(0, 100) : mode;
    const query = typeof rawBody.query === 'string' ? rawBody.query.trim().slice(0, 800) : '';
    const reference = typeof rawBody.reference === 'string' ? rawBody.reference.trim().slice(0, 120) : '';
    const strongCode = typeof rawBody.strongCode === 'string' ? rawBody.strongCode.trim().slice(0, 24) : '';
    const verifiedContext =
      typeof rawBody.verifiedContext === 'string' ? rawBody.verifiedContext.trim().slice(0, 4200) : '';
    const researcherNotes =
      typeof rawBody.researcherNotes === 'string' ? rawBody.researcherNotes.trim().slice(0, 1200) : '';

    if (!query && !reference && !strongCode) {
      res.status(400).json({
        error: 'Informe uma pergunta, referência bíblica ou código Strong para iniciar a investigação.',
      });
      return;
    }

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
          error: 'O modelo Gemini retornou uma resposta vazia.',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawJson) as Record<string, unknown>;
      } catch {
        res.status(502).json({
          error: 'Não foi possível interpretar o retorno estruturado da API Gemini.',
        });
        return;
      }

      res.json({
        model: 'gemini-4-hydrogen',
        provenance: 'ai_assisted',
        ...parsed,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro desconhecido na API Gemini.';
      res.status(502).json({
        error: `Falha ao consultar o Assistente Gemini: ${message}`,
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
        res.status(502).json({ error: error.message });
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
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Erro ao consultar Supabase.',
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

    const targetBook = bookId ? BIBLICAL_BOOKS.find((b) => b.id === bookId) ?? null : null;

    try {
      const builder =
        version === 'CVC'
          ? (() => {
              let qb = supabase
                .from('verses_cvc')
                .select('book,chapter,verse,text', { count: 'exact' })
                .ilike('text', `%${q}%`);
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
                .ilike('text', `%${q}%`);
              if (targetBook) {
                qb = qb.eq('book', targetBook.name);
              }
              return qb.order('id', { ascending: true }).range(offset, offset + pageSize - 1);
            })();

      const { data, count, error } = await builder;
      if (error) {
        res.status(502).json({ error: error.message });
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
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Erro ao pesquisar no Supabase.',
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DALET ESTUDOS server listening on port ${PORT}`);
  });
}

void startServer();
