/**
 * Minha Biblioteca profissional — Favoritos completos (lote 2,
 * 20 dez 2026): escrita da tela de Favoritos sobre as bases que
 * já existem neste aparelho. Nenhuma base nova:
 *
 * - Remover tira o favorito da FONTE real dele (chave do Leitor,
 *   progresso da Biblioteca mantendo o progresso lido, lista de
 *   comentários, lista de ferramentas da casca) e manda a entrada
 *   do Caderno para a lixeira — pasta, etiquetas, observação e
 *   coleções ficam preservadas e voltam se o item for favoritado
 *   de novo. Nenhuma chave é apagada.
 * - Organizar (pasta, etiquetas, observação, coleções) grava na
 *   entrada `favorito` do Caderno (`dalet_caderno_v1`), criando-a
 *   com o mesmo id determinístico da migração quando ainda não
 *   existe. É a base única do Caderno, sem duplicar.
 * - Coleção temática é o registro `colecoes` do Caderno com
 *   `tipo: 'favorito'` e etiqueta `colecao/<slug>`; o favorito
 *   entra na coleção ganhando essa etiqueta. Excluir a coleção
 *   tira o registro e a etiqueta, sem apagar favorito nenhum.
 *
 * O armazenamento entra por parâmetro (prova fora do navegador em
 * `scripts/check-favoritos.ts`). Tudo só neste aparelho, sem
 * conta, sem sincronização e sem promessa de nuvem.
 */

import {
  atualizarEntrada,
  CADERNO_STORAGE_KEY,
  criarEntrada,
  gravarEntradaNaBase,
  sanearBase,
  type CadernoBase,
  type CadernoColecao,
  type CadernoEntrada,
} from '../core/cadernoBase';
import { slugColecao } from './favoritosOrganizacao';
import { PREFIXO_ETIQUETA_COLECAO } from './minhaBibliotecaAdaptadores';
import type { MinhaBibliotecaItem } from './minhaBibliotecaTipos';

export interface FavoritosArmazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  keys(): string[];
}

export function armazenamentoFavoritosDoAparelho():
  | FavoritosArmazenamento
  | null {
  if (typeof window === 'undefined') return null;
  try {
    const ls = window.localStorage;
    return {
      getItem: (chave) => ls.getItem(chave),
      setItem: (chave, valor) => ls.setItem(chave, valor),
      keys: () =>
        Array.from({ length: ls.length }, (_, i) => ls.key(i) ?? '').filter(
          Boolean,
        ),
    };
  } catch {
    return null;
  }
}

type Objeto = Record<string, unknown>;

function objeto(v: unknown): v is Objeto {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function lerJSON(storage: FavoritosArmazenamento, chave: string): unknown {
  try {
    const bruto = storage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as unknown) : null;
  } catch {
    return null;
  }
}
function gravarJSON(
  storage: FavoritosArmazenamento,
  chave: string,
  valor: unknown,
): boolean {
  try {
    storage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

/* ---------- identidade do favorito nas bases existentes ---------- */

/** De onde o favorito vem e qual é a chave dele na fonte. */
export type FonteFavorito =
  | { fonte: 'versiculo'; chave: string }
  | { fonte: 'leitura'; itemId: string }
  | { fonte: 'comentario'; verbeteId: string }
  | { fonte: 'ferramenta'; instrumentoId: string }
  | { fonte: 'caderno'; entradaId: string };

export function fonteDoFavorito(item: MinhaBibliotecaItem): FonteFavorito {
  if (item.id.startsWith('favoritos:versiculo:')) {
    return { fonte: 'versiculo', chave: item.id.slice('favoritos:versiculo:'.length) };
  }
  if (item.id.startsWith('favoritos:leitura:')) {
    return { fonte: 'leitura', itemId: item.id.slice('favoritos:leitura:'.length) };
  }
  if (item.id.startsWith('favoritos:comentario:')) {
    return {
      fonte: 'comentario',
      verbeteId: item.id.slice('favoritos:comentario:'.length),
    };
  }
  if (item.id.startsWith('favoritos:ferramenta:')) {
    return {
      fonte: 'ferramenta',
      instrumentoId: item.id.slice('favoritos:ferramenta:'.length),
    };
  }
  return {
    fonte: 'caderno',
    entradaId: item.id.replace(/^favoritos:caderno:/, ''),
  };
}

/** Id da entrada do Caderno que guarda a organização deste favorito. */
export function idEntradaDoFavorito(item: MinhaBibliotecaItem): string {
  const fonte = fonteDoFavorito(item);
  switch (fonte.fonte) {
    case 'versiculo':
      return `legado:favorito:${fonte.chave}`;
    case 'leitura':
      return `legado:biblioteca-favorito:${fonte.itemId}`;
    case 'comentario':
      return `legado:comentario-favorito:${fonte.verbeteId}`;
    case 'ferramenta':
      return `legado:ferramenta:${fonte.instrumentoId}`;
    case 'caderno':
      return fonte.entradaId;
  }
}

function carregarBase(storage: FavoritosArmazenamento): CadernoBase {
  return sanearBase(lerJSON(storage, CADERNO_STORAGE_KEY));
}
function salvarBase(
  storage: FavoritosArmazenamento,
  base: CadernoBase,
): boolean {
  return gravarJSON(storage, CADERNO_STORAGE_KEY, sanearBase(base));
}

/**
 * Entrada do Caderno deste favorito, criando com o id da migração
 * quando ainda não existe (sem tocar na fonte). Preserva o que já
 * estiver organizado e tira da lixeira ao organizar de novo.
 */
function garantirEntrada(
  base: CadernoBase,
  item: MinhaBibliotecaItem,
): { base: CadernoBase; entrada: CadernoEntrada } {
  const id = idEntradaDoFavorito(item);
  const existente = base.entradas.find((e) => e.id === id);
  if (existente) {
    return { base, entrada: { ...existente, excluidoEm: null } };
  }
  const fonte = fonteDoFavorito(item);
  const alvo =
    item.destino.destino?.tipo === 'versiculo' ? item.destino.destino : null;
  const entrada = criarEntrada({
    id,
    tipo: 'favorito',
    origem: item.origem,
    titulo: item.titulo,
    referencia: item.referencia ?? '',
    bookId: alvo?.bookId ?? null,
    chapter: alvo?.chapter ?? null,
    verse: alvo?.verse ?? null,
    criadoEm: item.criadoEm ?? new Date().toISOString(),
    atualizadoEm: item.atualizadoEm ?? item.criadoEm ?? new Date().toISOString(),
    extra: {
      legadoAtualizadoEm: item.criadoEm ?? '',
      ...(fonte.fonte === 'leitura' ? { itemBiblioteca: fonte.itemId } : {}),
      ...(fonte.fonte === 'comentario' ? { fonte: fonte.verbeteId } : {}),
      ...(fonte.fonte === 'ferramenta'
        ? { ferramenta: fonte.instrumentoId }
        : {}),
    },
  });
  return { base, entrada };
}

/* ---------- organizar: pasta, etiquetas, observação, coleções ---------- */

export interface OrganizacaoFavorito {
  pasta: string;
  etiquetas: string[];
  observacao: string;
  /** Etiquetas `colecao/<slug>` das coleções temáticas ligadas. */
  colecoesEtiquetas: string[];
}

function tagsDaOrganizacao(org: OrganizacaoFavorito): string[] {
  return [
    ...new Set([
      ...org.etiquetas.map((t) => t.trim()).filter(Boolean),
      ...org.colecoesEtiquetas.filter((t) =>
        t.startsWith(PREFIXO_ETIQUETA_COLECAO),
      ),
    ]),
  ];
}

/** Grava a organização de um favorito na entrada do Caderno. */
export function organizarFavorito(
  storage: FavoritosArmazenamento,
  item: MinhaBibliotecaItem,
  org: OrganizacaoFavorito,
): boolean {
  const { base, entrada } = garantirEntrada(carregarBase(storage), item);
  const atualizada = atualizarEntrada(entrada, {
    pasta: org.pasta.trim(),
    tags: tagsDaOrganizacao(org),
    corpo: org.observacao.trim(),
    excluidoEm: null,
  });
  return salvarBase(storage, gravarEntradaNaBase(base, atualizada));
}

/**
 * Organização em lote (seleção múltipla): aplica só o que foi
 * pedido — pasta nova, etiqueta a acrescentar e/ou coleção a
 * acrescentar — sem apagar o resto da organização de cada item.
 */
export function organizarFavoritosEmLote(
  storage: FavoritosArmazenamento,
  itens: MinhaBibliotecaItem[],
  mudanca: { pasta?: string; etiqueta?: string; colecaoEtiqueta?: string },
): boolean {
  let base = carregarBase(storage);
  for (const item of itens) {
    const garantida = garantirEntrada(base, item);
    base = garantida.base;
    const entrada = garantida.entrada;
    const tags = new Set(entrada.tags);
    if (mudanca.etiqueta?.trim()) tags.add(mudanca.etiqueta.trim());
    if (mudanca.colecaoEtiqueta) tags.add(mudanca.colecaoEtiqueta);
    const atualizada = atualizarEntrada(entrada, {
      pasta: mudanca.pasta !== undefined ? mudanca.pasta.trim() : entrada.pasta,
      tags: [...tags],
      excluidoEm: null,
    });
    base = gravarEntradaNaBase(base, atualizada);
  }
  return salvarBase(storage, base);
}

/* ---------- coleções temáticas (registros do Caderno) ---------- */

/** Cria (ou devolve a existente) coleção temática de favoritos. */
export function criarColecaoTematica(
  storage: FavoritosArmazenamento,
  nome: string,
): CadernoColecao | null {
  const nomeLimpo = nome.trim();
  const slug = slugColecao(nomeLimpo);
  if (!nomeLimpo || !slug) return null;
  const base = carregarBase(storage);
  const etiqueta = `${PREFIXO_ETIQUETA_COLECAO}${slug}`;
  const existente = base.colecoes.find(
    (c) => c.tipo === 'favorito' && c.etiqueta === etiqueta,
  );
  if (existente) return existente;
  const colecao: CadernoColecao = {
    id: `colecao-favoritos-${slug}`,
    nome: nomeLimpo,
    tipo: 'favorito',
    etiqueta,
    termo: '',
  };
  const ok = salvarBase(storage, {
    ...base,
    colecoes: [...base.colecoes, colecao],
  });
  return ok ? colecao : null;
}

/**
 * Exclui a coleção temática: sai o registro e a etiqueta dos
 * favoritos ligados. Nenhum favorito é apagado.
 */
export function excluirColecaoTematica(
  storage: FavoritosArmazenamento,
  colecao: CadernoColecao,
): boolean {
  const base = carregarBase(storage);
  return salvarBase(storage, {
    ...base,
    colecoes: base.colecoes.filter((c) => c.id !== colecao.id),
    entradas: base.entradas.map((entrada) =>
      entrada.tags.includes(colecao.etiqueta)
        ? {
            ...entrada,
            tags: entrada.tags.filter((t) => t !== colecao.etiqueta),
          }
        : entrada,
    ),
  });
}

/* ---------- remover da fonte real, preservando a organização ---------- */

function removerDaFonte(
  storage: FavoritosArmazenamento,
  item: MinhaBibliotecaItem,
): void {
  const fonte = fonteDoFavorito(item);
  if (fonte.fonte === 'versiculo') {
    const bruto = lerJSON(storage, 'dalet_reader_favorites_v1');
    const envelopado = objeto(bruto) && 'version' in bruto && 'data' in bruto;
    const dados = envelopado ? (bruto as Objeto).data : bruto;
    if (objeto(dados) && fonte.chave in dados) {
      const proximo = { ...dados };
      delete proximo[fonte.chave];
      gravarJSON(
        storage,
        'dalet_reader_favorites_v1',
        envelopado
          ? {
              ...(bruto as Objeto),
              updatedAt: new Date().toISOString(),
              data: proximo,
            }
          : proximo,
      );
    }
  } else if (fonte.fonte === 'leitura') {
    const bruto = lerJSON(storage, 'dalet_biblioteca_leitura_v1');
    if (objeto(bruto) && objeto(bruto[fonte.itemId])) {
      // Só o favorito sai: o progresso de leitura fica guardado.
      gravarJSON(storage, 'dalet_biblioteca_leitura_v1', {
        ...bruto,
        [fonte.itemId]: {
          ...(bruto[fonte.itemId] as Objeto),
          favorito: false,
          atualizadoEm: Date.now(),
        },
      });
    }
  } else if (fonte.fonte === 'comentario') {
    const bruto = lerJSON(storage, 'dalet_commentary_favorites_v1');
    if (Array.isArray(bruto)) {
      gravarJSON(
        storage,
        'dalet_commentary_favorites_v1',
        bruto.filter((id) => id !== fonte.verbeteId),
      );
    }
  } else if (fonte.fonte === 'ferramenta') {
    const bruto = lerJSON(storage, 'dalet-shell-favoritos-v1');
    if (Array.isArray(bruto)) {
      gravarJSON(
        storage,
        'dalet-shell-favoritos-v1',
        bruto.filter((id) => id !== fonte.instrumentoId),
      );
    }
  }
}

/**
 * Remove favoritos (um ou vários da seleção): tira da fonte real
 * e manda a entrada do Caderno para a lixeira, preservando pasta,
 * etiquetas, observação e coleções. Nenhuma chave é apagada e
 * favoritar de novo traz a organização de volta.
 */
export function removerFavoritos(
  storage: FavoritosArmazenamento,
  itens: MinhaBibliotecaItem[],
): boolean {
  for (const item of itens) removerDaFonte(storage, item);
  const ids = new Set(itens.map(idEntradaDoFavorito));
  const base = carregarBase(storage);
  if (!base.entradas.some((e) => ids.has(e.id) && !e.excluidoEm)) {
    return true;
  }
  const agora = new Date().toISOString();
  return salvarBase(storage, {
    ...base,
    entradas: base.entradas.map((entrada) =>
      ids.has(entrada.id) && !entrada.excluidoEm
        ? { ...entrada, excluidoEm: agora }
        : entrada,
    ),
  });
}
