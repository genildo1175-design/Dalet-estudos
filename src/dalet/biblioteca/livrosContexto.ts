/**
 * Contexto introdutório amplo de cada livro (Conheça cada livro).
 *
 * Gênesis, João e Romanos já têm o Resumo completo em três
 * módulos (bookSummaryService) e não se duplicam aqui. Os outros
 * 63 livros ganham, nesta base, o contexto amplo no mesmo
 * espírito: abertura, contexto histórico, estrutura por faixas de
 * capítulos, temas centrais, pessoas e lugares e a ligação com o
 * restante da Bíblia, com referências clicáveis.
 *
 * O texto mora no servidor (public/dados/livros-contexto-v1.json)
 * e só baixa ao abrir a leitura de um desses livros — o JS da
 * aplicação não carrega o conjunto inteiro.
 */

import { carregarDadosServidor } from '../core/dadosServidor';

export const SELO_CONTEXTO_LIVRO =
  'Estudo gerado por IA a partir das Escrituras · não revisado';

export interface ContextoLivroParte {
  titulo: string;
  faixa: string;
  texto: string;
}

export interface ContextoLivroTema {
  titulo: string;
  texto: string;
}

export interface ContextoLivro {
  id: string;
  abertura: string;
  contexto: string[];
  estrutura: ContextoLivroParte[];
  temas: ContextoLivroTema[];
  pessoasLugares: string;
  ligacao: string;
  referencias: string[];
}

function ehTexto(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function ehContexto(valor: unknown): valor is ContextoLivro {
  if (typeof valor !== 'object' || valor === null) return false;
  const c = valor as Record<string, unknown>;
  return (
    ehTexto(c.id) &&
    ehTexto(c.abertura) &&
    Array.isArray(c.contexto) &&
    c.contexto.length > 0 &&
    c.contexto.every(ehTexto) &&
    Array.isArray(c.estrutura) &&
    c.estrutura.length > 0 &&
    c.estrutura.every(
      (p) =>
        typeof p === 'object' &&
        p !== null &&
        ehTexto((p as Record<string, unknown>).titulo) &&
        ehTexto((p as Record<string, unknown>).faixa) &&
        ehTexto((p as Record<string, unknown>).texto),
    ) &&
    Array.isArray(c.temas) &&
    c.temas.length > 0 &&
    c.temas.every(
      (t) =>
        typeof t === 'object' &&
        t !== null &&
        ehTexto((t as Record<string, unknown>).titulo) &&
        ehTexto((t as Record<string, unknown>).texto),
    ) &&
    ehTexto(c.pessoasLugares) &&
    ehTexto(c.ligacao) &&
    Array.isArray(c.referencias) &&
    c.referencias.every(ehTexto)
  );
}

function ehBaseContexto(valor: unknown): valor is ContextoLivro[] {
  return Array.isArray(valor) && valor.length > 0 && valor.every(ehContexto);
}

/** Contexto amplo do livro, ou null se ele usa o Resumo completo. */
export async function carregarContextoLivro(
  livroId: string,
): Promise<ContextoLivro | null> {
  const base = await carregarDadosServidor(
    'livros-contexto-v1.json',
    ehBaseContexto,
  );
  return base.find((contexto) => contexto.id === livroId) ?? null;
}
