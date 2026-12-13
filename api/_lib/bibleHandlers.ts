/**
 * Rotas /api/bible/* — núcleo compartilhado Vercel Functions +
 * Express local. Leitura real do Supabase (ARC em verses, CVC em
 * verses_cvc) com a chave anon pública de leitura. Sem Supabase
 * configurado, erro limpo (503) — nunca texto inventado.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { BIBLICAL_BOOKS } from '../../src/dalet/data/biblicalBooks.ts';
import type { ApiResponseLike } from './aiHandlers.ts';

let client: SupabaseClient | null = null;

function getSupabase(): SupabaseClient | null {
  if (client) return client;
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim();
  const anonKey = (
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !anonKey) return null;
  client = createClient(url.replace(/\/+$/, ''), anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function cvcBookName(bookId: string, bookName: string): string {
  if (bookId === 'can') return 'canticos';
  if (bookId === 'lam') return 'lamentacoes de jeremias';
  return normalize(bookName);
}

function notConfigured(): ApiResponseLike {
  return {
    status: 503,
    body: {
      error: 'Base bíblica não configurada neste ambiente do servidor.',
    },
    headers: {},
  };
}

export async function handleBibleChapter(
  query: Record<string, string | undefined>,
): Promise<ApiResponseLike> {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const bookId = (query.bookId ?? '').trim().toLowerCase();
  const version =
    (query.version ?? 'ARC').trim().toUpperCase() === 'CVC' ? 'CVC' : 'ARC';
  const chapterNum = Math.max(
    1,
    Number.parseInt(query.chapter ?? '1', 10) || 1,
  );
  const book = BIBLICAL_BOOKS.find((b) => b.id === bookId);
  if (!book) {
    return {
      status: 400,
      body: { error: `Livro bíblico inválido: ${bookId}` },
      headers: {},
    };
  }
  const chapter = Math.min(chapterNum, book.chapters);
  const tableSource = version === 'CVC' ? 'verses_cvc' : 'verses';

  try {
    const builder =
      version === 'CVC'
        ? supabase
            .from('verses_cvc')
            .select('id,book,chapter,verse,text')
            .eq('book', cvcBookName(book.id, book.name))
            .eq('chapter', chapter)
            .order('verse', { ascending: true })
        : supabase
            .from('verses')
            .select('id,book_id,book,book_abbrev,chapter,verse,text,language,version')
            .eq('book', book.name)
            .eq('chapter', chapter)
            .eq('version', 'ARC')
            .order('verse', { ascending: true });
    const { data, error } = await builder;
    if (error) {
      console.error('[bible:chapter]', error.code ?? 'supabase_error');
      return {
        status: 502,
        body: {
          error: 'Não foi possível consultar os versículos solicitados no momento.',
        },
        headers: {},
      };
    }
    const seen = new Set<number>();
    const verses = (data ?? [])
      .filter((row) => {
        const verseNumber = Number(row.verse);
        if (
          !Number.isInteger(verseNumber) ||
          verseNumber <= 0 ||
          seen.has(verseNumber)
        ) {
          return false;
        }
        seen.add(verseNumber);
        return typeof row.text === 'string' && row.text.trim().length > 0;
      })
      .sort((a, b) => Number(a.verse) - Number(b.verse))
      .map((row) => ({
        bookId: book.id,
        bookName: book.name,
        bookAbbr: book.abbr,
        chapter,
        verseNumber: Number(row.verse),
        text: String(row.text).trim(),
        translationId: version,
        sourceTable: tableSource,
      }));
    return {
      status: 200,
      body: {
        book,
        chapter,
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
      },
      headers: {},
    };
  } catch (err) {
    console.error(
      '[bible:chapter]',
      err instanceof Error ? err.name : 'UnknownError',
    );
    return {
      status: 502,
      body: { error: 'Erro temporário ao consultar o texto bíblico.' },
      headers: {},
    };
  }
}

export async function handleBibleSearch(
  query: Record<string, string | undefined>,
): Promise<ApiResponseLike> {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const q = (query.q ?? '').trim().slice(0, 120);
  const version =
    (query.version ?? 'ARC').trim().toUpperCase() === 'CVC' ? 'CVC' : 'ARC';
  const bookId = (query.bookId ?? '').trim().toLowerCase();
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
  const pageSize = Math.min(
    50,
    Math.max(5, Number.parseInt(query.pageSize ?? '20', 10) || 20),
  );
  const offset = (page - 1) * pageSize;

  if (!q) {
    return {
      status: 200,
      body: {
        items: [],
        totalCount: 0,
        page,
        pageSize,
        totalPages: 0,
        translationId: version,
      },
      headers: {},
    };
  }

  const escaped = q.replace(/[\\%_]/g, '\\$&');
  const targetBook = bookId
    ? (BIBLICAL_BOOKS.find((b) => b.id === bookId) ?? null)
    : null;

  try {
    const builder =
      version === 'CVC'
        ? (() => {
            let qb = supabase
              .from('verses_cvc')
              .select('book,chapter,verse,text', { count: 'exact' })
              .ilike('text', `%${escaped}%`);
            if (targetBook) {
              qb = qb.eq('book', cvcBookName(targetBook.id, targetBook.name));
            }
            return qb
              .order('id', { ascending: true })
              .range(offset, offset + pageSize - 1);
          })()
        : (() => {
            let qb = supabase
              .from('verses')
              .select('book,chapter,verse,text', { count: 'exact' })
              .eq('version', 'ARC')
              .ilike('text', `%${escaped}%`);
            if (targetBook) qb = qb.eq('book', targetBook.name);
            return qb
              .order('id', { ascending: true })
              .range(offset, offset + pageSize - 1);
          })();
    const { data, count, error } = await builder;
    if (error) {
      console.error('[bible:search]', error.code ?? 'supabase_error');
      return {
        status: 502,
        body: {
          error: 'Não foi possível concluir a pesquisa bíblica no momento.',
        },
        headers: {},
      };
    }
    const items = (data ?? []).map((row) => {
      const rawBook = normalize(String(row.book ?? ''));
      const found =
        BIBLICAL_BOOKS.find(
          (b) =>
            normalize(b.name) === rawBook ||
            cvcBookName(b.id, b.name) === rawBook,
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
    return {
      status: 200,
      body: {
        items,
        totalCount,
        page,
        pageSize,
        totalPages: totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0,
        translationId: version,
      },
      headers: {},
    };
  } catch (err) {
    console.error(
      '[bible:search]',
      err instanceof Error ? err.name : 'UnknownError',
    );
    return {
      status: 502,
      body: { error: 'Erro temporário ao pesquisar no texto bíblico.' },
      headers: {},
    };
  }
}
