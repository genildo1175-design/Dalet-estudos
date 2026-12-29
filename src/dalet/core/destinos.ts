/**
 * Destinos tipados do Dalet (Lote 5 do isolamento do core, 15 dez 2026).
 *
 * Antes, a seção interna de destino era texto livre ("ref:gen:1:1:ARC",
 * "nota:123", "ler:classicos") montado por quem navegava e interpretado
 * por quem recebia: renomear um prefixo quebrava o destino em silêncio.
 * Agora produtor e consumidor falam esta intenção tipada, e o compilador
 * pega destino quebrado.
 *
 * Compatibilidade: `decodeDestinoLegado` lê o texto antigo onde ele ainda
 * possa estar salvo (histórico/ambientes/favoritos de versões anteriores)
 * sem apagar dado; `encodeDestino` volta ao texto antigo só para
 * comparação/registro. Destino inválido é recusado (null), nunca vira
 * navegação inventada.
 *
 * Leve de propósito: só tipos e funções puras, sem dependência, para não
 * pesar o pacote inicial.
 */

import {
  abaCentralOracaoValida,
  codificarRefDevocional,
  decodificarRefDevocional,
  type AbaCentralOracao,
  type RefDevocional,
} from './integracaoDevocionalOracao';

export type { AbaCentralOracao, RefDevocional };

export type DaletDestino =
  | { tipo: 'versiculo'; bookId: string; chapter: number; verse?: number; edition?: 'ARC' | 'CVC' }
  | { tipo: 'comentario'; authorId: string; bookId: string; chapter: number; verse?: number }
  | { tipo: 'ferramenta-estudo'; ferramentaId: string; bookId: string; chapter: number; verse?: number; edition?: 'ARC' | 'CVC' }
  | { tipo: 'strong'; code: string }
  | { tipo: 'busca'; termo: string }
  | { tipo: 'nota'; id: string }
  | { tipo: 'estudo'; id: string }
  | { tipo: 'item-biblioteca'; id: string }
  | { tipo: 'leitura'; colecao?: string }
  | { tipo: 'livros' }
  | { tipo: 'comentarios'; authorId?: string; bookId?: string; chapter?: number; verse?: number }
  | { tipo: 'minha-leitura' }
  | { tipo: 'favoritos' }
  | { tipo: 'historico' }
  | { tipo: 'anotacoes' }
  | { tipo: 'quiz' }
  | { tipo: 'personagem'; id: string }
  | { tipo: 'povo'; id: string }
  | { tipo: 'lugar'; id: string }
  | { tipo: 'cidade'; nome: string }
  | { tipo: 'autor'; nome: string }
  | { tipo: 'evento'; id: string }
  | { tipo: 'artefato'; id: string }
  | { tipo: 'entidade-arqueologica'; id: string }
  | { tipo: 'festa'; id: string }
  | { tipo: 'mes'; valor: string }
  | { tipo: 'simbolo'; id: string }
  | { tipo: 'elemento'; id: string }
  | { tipo: 'pessoa'; id: string }
  | { tipo: 'comparacao'; id: string }
  | { tipo: 'nome'; id: string }
  | { tipo: 'devocional'; ref?: RefDevocional }
  | { tipo: 'central-oracao'; aba?: AbaCentralOracao; entradaId?: string; refDevocional?: RefDevocional }
  | { tipo: 'centro-palavra'; departamento: string; code?: string; original?: string; transliteration?: string; meaning?: string; bookId: string; bookName?: string; chapter: number; verse?: number };


/**
 * Códigos de livro fora do catálogo dos 66 (OSIS/inglês gravados em
 * bases antigas, ex.: `jdg` por Juízes, `luk` por Lucas) traduzidos
 * para o código canônico. Fonte única: destino bíblico nenhum sai
 * daqui com código que o Leitor não reconhece — sem isto o Leitor
 * recusava o destino e a pessoa caía em Gênesis (22 dez 2026).
 */
const CODIGOS_LIVRO_ALTERNATIVOS: Record<string, string> = {
  rth: 'rut', jdg: 'jui', '1ki': '1re', '2ki': '2re', '1ch': '1cr',
  '2ch': '2cr', ezr: 'esd', neh: 'nee', job: 'jo', psa: 'sal',
  ecc: 'ecl', eccl: 'ecl', sng: 'can', son: 'can', ezk: 'eze',
  hos: 'ose', jol: 'joe', obad: 'oba', mic: 'miq', nam: 'nau',
  nah: 'nau', zep: 'sof', hag: 'age', zec: 'zac', matt: 'mat',
  mrk: 'mar', luk: 'luc', jhn: 'joa', joh: 'joa', act: 'ato',
  '1cor': '1co', '2cor': '2co', eph: 'efe', php: 'fil',
  '1th': '1te', '2th': '2te', '1tim': '1ti', '2tim': '2ti',
  phm: 'flm', jas: 'tia', '1pet': '1pe', '2pet': '2pe',
  '1jn': '1jo', '2jn': '2jo', '3jn': '3jo', jude: 'jud', rev: 'apo',
};

/** Código canônico do livro no catálogo dos 66. */
export function normalizarBookIdCanonico(bookId: string): string {
  const limpo = bookId.trim().toLowerCase();
  return CODIGOS_LIVRO_ALTERNATIVOS[limpo] ?? limpo;
}

/** Intenções de navegação: quem chama diz o que quer abrir, não o texto. */
export const abrirVersiculo = (
  bookId: string,
  chapter: number,
  verse?: number,
  // Sem edição, o Leitor preserva a tradução que a pessoa está lendo.
  edition?: 'ARC' | 'CVC',
): DaletDestino => ({
  tipo: 'versiculo',
  bookId: normalizarBookIdCanonico(bookId),
  chapter,
  verse: verse || undefined,
  edition,
});
export const abrirComentario = (
  authorId: string,
  bookId: string,
  chapter: number,
  verse?: number,
): DaletDestino => ({
  tipo: 'comentario',
  authorId,
  bookId: normalizarBookIdCanonico(bookId),
  chapter,
  verse: verse || undefined,
});
/** Ferramenta do ambiente de estudo aberta a partir de um capítulo
 *  (Livros e capítulos, Lote 4): o id é o do registro de painéis
 *  (`ferramenta:…`/`catalogo:…`/`leitor`); quem recebe valida no
 *  registro antes de abrir — id fora dele só abre o capítulo. */
export const abrirFerramentaEstudo = (
  ferramentaId: string,
  bookId: string,
  chapter: number,
  verse?: number,
  edition?: 'ARC' | 'CVC',
): DaletDestino => ({
  tipo: 'ferramenta-estudo',
  ferramentaId,
  bookId: normalizarBookIdCanonico(bookId),
  chapter,
  verse: verse || undefined,
  edition,
});
export const abrirCentroPalavra = (d: { departamento: string; code?: string; original?: string; transliteration?: string; meaning?: string; bookId: string; bookName?: string; chapter: number; verse?: number }): DaletDestino => ({ tipo: 'centro-palavra', ...d, bookId: normalizarBookIdCanonico(d.bookId) });
export const abrirStrong = (code: string): DaletDestino => ({ tipo: 'strong', code });
export const abrirBusca = (termo: string): DaletDestino => ({ tipo: 'busca', termo });
export const abrirNota = (id: string): DaletDestino => ({ tipo: 'nota', id });
export const abrirEstudoSalvo = (id: string): DaletDestino => ({ tipo: 'estudo', id });
export const abrirItemBiblioteca = (id: string): DaletDestino => ({ tipo: 'item-biblioteca', id });
export const abrirLeitura = (colecao?: string): DaletDestino => ({ tipo: 'leitura', colecao });
export const abrirLivros = (): DaletDestino => ({ tipo: 'livros' });
/** Aba Comentários da Biblioteca (Lote 2 das seis páginas): autor e
 *  referência opcionais para busca/menu abrirem no ponto certo. */
export const abrirComentarios = (
  authorId?: string,
  bookId?: string,
  chapter?: number,
  verse?: number,
): DaletDestino => ({
  tipo: 'comentarios',
  authorId,
  bookId: bookId ? normalizarBookIdCanonico(bookId) : undefined,
  chapter,
  verse,
});
export const abrirMinhaLeitura = (): DaletDestino => ({ tipo: 'minha-leitura' });
export const abrirFavoritos = (): DaletDestino => ({ tipo: 'favoritos' });
export const abrirHistorico = (): DaletDestino => ({ tipo: 'historico' });
export const abrirAnotacoes = (): DaletDestino => ({ tipo: 'anotacoes' });
export const abrirQuiz = (): DaletDestino => ({ tipo: 'quiz' });
/** Devocional na seção exata, por referência (sem copiar conteúdo). */
export const abrirDevocional = (ref?: RefDevocional): DaletDestino => ({
  tipo: 'devocional',
  ref,
});
/** Central de Oração na aba/registro exatos; `refDevocional` é a
 *  origem de "Orar sobre isto" vindo do Devocional. */
export const abrirCentralOracao = (
  aba?: AbaCentralOracao,
  entradaId?: string,
  refDevocional?: RefDevocional,
): DaletDestino => ({ tipo: 'central-oracao', aba, entradaId, refDevocional });

const ID_TIPOS = [
  'personagem', 'povo', 'lugar', 'evento', 'artefato', 'entidade-arqueologica', 'festa',
  'simbolo', 'elemento', 'pessoa', 'comparacao', 'nome',
] as const;
export type DaletDestinoIdTipo = (typeof ID_TIPOS)[number];
export const abrirPorId = (tipo: DaletDestinoIdTipo, id: string): DaletDestino =>
  ({ tipo, id }) as DaletDestino;
export const abrirCidade = (nome: string): DaletDestino => ({ tipo: 'cidade', nome });
export const abrirAutor = (nome: string): DaletDestino => ({ tipo: 'autor', nome });
export const abrirMes = (valor: string | number): DaletDestino => ({
  tipo: 'mes',
  valor: String(valor),
});

/** Texto antigo equivalente, só para comparação/registro. */
export function encodeDestino(destino: DaletDestino | null | undefined): string | null {
  if (!destino) return null;
  switch (destino.tipo) {
    case 'versiculo':
      return `ref:${normalizarBookIdCanonico(destino.bookId)}:${destino.chapter}:${destino.verse ?? 0}${destino.edition ? `:${destino.edition}` : ''}`;
    case 'comentario':
      return `comentario:${destino.authorId}:${normalizarBookIdCanonico(destino.bookId)}:${destino.chapter}:${destino.verse ?? 0}`;
    case 'ferramenta-estudo':
      return `ferramenta-estudo:${destino.ferramentaId.replace(':', '/')}:${normalizarBookIdCanonico(destino.bookId)}:${destino.chapter}:${destino.verse ?? 0}${destino.edition ? `:${destino.edition}` : ''}`;
    case 'strong': return `strong:${destino.code}`;
    case 'centro-palavra': return `centro:${destino.departamento}:${destino.code ?? ''}:${encodeURIComponent(destino.original ?? '')}:${encodeURIComponent(destino.transliteration ?? '')}:${encodeURIComponent(destino.meaning ?? '')}:${normalizarBookIdCanonico(destino.bookId)}:${encodeURIComponent(destino.bookName ?? '')}:${destino.chapter}:${destino.verse ?? 0}`;
    case 'busca': return `q:${encodeURIComponent(destino.termo)}`;
    case 'nota': return `nota:${destino.id}`;
    case 'estudo': return `estudo:${destino.id}`;
    case 'item-biblioteca': return `item:${destino.id}`;
    case 'leitura': return destino.colecao ? `ler:${destino.colecao}` : 'ler';
    case 'livros': return 'livros';
    case 'comentarios':
      return `comentarios:${destino.authorId ?? ''}:${destino.bookId ? normalizarBookIdCanonico(destino.bookId) : ''}:${destino.chapter ?? 0}:${destino.verse ?? 0}`;
    case 'minha-leitura': return 'minha-leitura';
    case 'favoritos': return 'favoritos';
    case 'historico': return 'historico';
    case 'anotacoes': return 'anotacoes';
    case 'quiz': return 'quiz';
    case 'devocional':
      return destino.ref
        ? `devocional:${codificarRefDevocional(destino.ref)}`
        : 'devocional';
    case 'central-oracao':
      return `central-oracao:${destino.aba ?? ''}:${encodeURIComponent(destino.entradaId ?? '')}:${destino.refDevocional ? codificarRefDevocional(destino.refDevocional) : ''}`;
    case 'cidade': return `cidade:${encodeURIComponent(destino.nome)}`;
    case 'autor': return `autor:${encodeURIComponent(destino.nome)}`;
    case 'mes': return `mes:${encodeURIComponent(destino.valor)}`;
    default: return `${destino.tipo}:${destino.id}`;
  }
}

function decodificar(texto: string): string {
  try {
    return decodeURIComponent(texto);
  } catch {
    return texto;
  }
}

function inteiroPositivo(texto: string | undefined): number | null {
  const numero = Number(texto);
  return Number.isInteger(numero) && numero >= 1 ? numero : null;
}

/**
 * Lê o destino em texto das versões anteriores. Tolerante com
 * codificação ausente, rigoroso com forma: prefixo desconhecido,
 * capítulo inválido ou id vazio devolvem null.
 */
export function decodeDestinoLegado(
  texto: string | null | undefined,
): DaletDestino | null {
  if (!texto) return null;
  const valor = texto.trim();
  if (valor === 'ler') return abrirLeitura();
  if (valor === 'livros') return abrirLivros();
  if (valor === 'comentarios') return abrirComentarios();
  if (valor === 'minha-leitura') return abrirMinhaLeitura();
  if (valor === 'favoritos') return abrirFavoritos();
  if (valor === 'historico') return abrirHistorico();
  if (valor === 'anotacoes') return abrirAnotacoes();
  if (valor === 'quiz') return abrirQuiz();
  if (valor === 'devocional') return abrirDevocional();
  if (valor === 'central-oracao') return abrirCentralOracao();
  const corte = valor.indexOf(':');
  if (corte <= 0) return null;
  const prefixo = valor.slice(0, corte);
  const resto = valor.slice(corte + 1);
  if (!resto) return null;
  switch (prefixo) {
    case 'ref': {
      const [bookId, cap, vers, edicao] = resto.split(':');
      const chapter = inteiroPositivo(cap);
      if (!bookId || chapter === null) return null;
      const verse = Number(vers) || undefined;
      return abrirVersiculo(bookId, chapter, verse, edicao === 'CVC' ? 'CVC' : edicao === 'ARC' ? 'ARC' : undefined);
    }
    case 'comentario': {
      const [authorId, bookId, cap, vers] = resto.split(':');
      const chapter = inteiroPositivo(cap);
      if (!authorId || !bookId || chapter === null) return null;
      return abrirComentario(authorId, bookId, chapter, Number(vers) || undefined);
    }
    case 'ferramenta-estudo': {
      const [ferramentaBruta, bookId, cap, vers, edicao] = resto.split(':');
      const ferramentaId = (ferramentaBruta ?? '').replace('/', ':');
      const chapter = inteiroPositivo(cap);
      if (!bookId || chapter === null) return null;
      if (!/^(leitor|(ferramenta|catalogo):[a-z-]+)$/.test(ferramentaId ?? '')) return null;
      return abrirFerramentaEstudo(ferramentaId, bookId, chapter, Number(vers) || undefined, edicao === 'CVC' ? 'CVC' : edicao === 'ARC' ? 'ARC' : undefined);
    }
    case 'ferramenta-estudo': {
      const [ferramentaBruta, bookId, cap, vers, edicao] = resto.split(':');
      const ferramentaId = (ferramentaBruta ?? '').replace('/', ':');
      const chapter = inteiroPositivo(cap);
      if (!bookId || chapter === null) return null;
      if (!/^(leitor|(ferramenta|catalogo):[a-z-]+)$/.test(ferramentaId ?? '')) return null;
      return abrirFerramentaEstudo(ferramentaId, bookId, chapter, Number(vers) || undefined, edicao === 'CVC' ? 'CVC' : edicao === 'ARC' ? 'ARC' : undefined);
    }
    case 'comentarios': {
      const [authorId, bookId, cap, vers] = resto.split(':');
      return abrirComentarios(
        authorId || undefined,
        bookId || undefined,
        inteiroPositivo(cap) ?? undefined,
        Number(vers) || undefined,
      );
    }
    case 'centro': {
      const [departamento, code, original, transliteration, meaning, bookId, bookName, cap, vers] = resto.split(':');
      const chapter = inteiroPositivo(cap);
      if (!departamento || !bookId || chapter === null) return null;
      return abrirCentroPalavra({ departamento, code: code || undefined, original: decodificar(original ?? '') || undefined, transliteration: decodificar(transliteration ?? '') || undefined, meaning: decodificar(meaning ?? '') || undefined, bookId, bookName: decodificar(bookName ?? '') || undefined, chapter, verse: Number(vers) || undefined });
    }
    case 'strong':
      return /^[HG]\d+$/i.test(resto.trim()) ? abrirStrong(resto.trim()) : null;
    case 'q': {
      const termo = decodificar(resto).trim();
      return termo ? abrirBusca(termo) : null;
    }
    case 'devocional': {
      const ref = decodificarRefDevocional(resto);
      return ref ? abrirDevocional(ref) : null;
    }
    case 'central-oracao': {
      const [abaBruta, entradaBruta, ...refPartes] = resto.split(':');
      const aba = abaBruta ? abaCentralOracaoValida(abaBruta) : undefined;
      if (abaBruta && !aba) return null;
      const refTexto = refPartes.join(':');
      const refDevocional = refTexto
        ? decodificarRefDevocional(refTexto) ?? undefined
        : undefined;
      if (refTexto && !refDevocional) return null;
      return abrirCentralOracao(
        aba ?? undefined,
        decodificar(entradaBruta ?? '') || undefined,
        refDevocional,
      );
    }
    case 'nota': return abrirNota(resto);
    case 'estudo': return abrirEstudoSalvo(resto);
    case 'item': return abrirItemBiblioteca(resto);
    case 'ler': return abrirLeitura(resto);
    case 'cidade': {
      const nome = decodificar(resto).trim();
      return nome ? abrirCidade(nome) : null;
    }
    case 'autor': {
      const nome = decodificar(resto).trim();
      return nome ? abrirAutor(nome) : null;
    }
    case 'mes': {
      const mes = decodificar(resto).trim();
      return mes ? abrirMes(mes) : null;
    }
    default:
      return (ID_TIPOS as readonly string[]).includes(prefixo)
        ? abrirPorId(prefixo as DaletDestinoIdTipo, resto)
        : null;
  }
}

/** Destino salvo pode vir tipado (novo) ou em texto (antigo). */
export function lerDestinoSalvo(bruto: unknown): DaletDestino | null {
  if (typeof bruto === 'string') return decodeDestinoLegado(bruto);
  if (!bruto || typeof bruto !== 'object') return null;
  const candidato = bruto as { tipo?: unknown };
  if (typeof candidato.tipo !== 'string') return null;
  // Revalida pela forma antiga: objeto malformado não passa.
  return decodeDestinoLegado(encodeDestino(bruto as DaletDestino) ?? '');
}
