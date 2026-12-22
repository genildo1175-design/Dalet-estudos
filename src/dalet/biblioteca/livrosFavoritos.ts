/**
 * Favoritar livro ou capítulo na base única do Caderno
 * (`dalet_caderno_v1`), a mesma que alimenta os Favoritos que já
 * existem — nenhum sistema novo de favoritos. Id determinístico:
 * favoritar de novo encontra a mesma entrada. Desfavoritar manda
 * para a lixeira (`excluidoEm`), preservando pasta, etiquetas e a
 * organização que o usuário tiver feito; refavoritar tira da
 * lixeira. Tudo só neste aparelho.
 */
import {
  atualizarEntrada,
  carregarCaderno,
  criarEntrada,
  gravarEntradaNaBase,
  salvarCaderno,
} from '../core/cadernoBase';
import type { BibliotecaBookEntry } from '../data/bibliotecaBiblicaData';
import {
  entradaFavoritoCapitulo,
  entradaFavoritoLivro,
  idFavoritoCapitulo,
  idFavoritoLivro,
  type EntradaFavoritoLivro,
} from './livrosBibliaPagina';

/** Ids de livro/capítulo favoritados agora (fora da lixeira). */
export function favoritosDeLivrosAtivos(): Set<string> {
  const base = carregarCaderno();
  return new Set(
    base.entradas
      .filter(
        (entrada) =>
          !entrada.excluidoEm &&
          entrada.tipo === 'favorito' &&
          entrada.id.startsWith('livros:favorito:'),
      )
      .map((entrada) => entrada.id),
  );
}

export function livroEstaFavoritado(livro: BibliotecaBookEntry): boolean {
  return favoritosDeLivrosAtivos().has(idFavoritoLivro(livro.id));
}

export function capituloEstaFavoritado(
  livro: BibliotecaBookEntry,
  capitulo: number,
): boolean {
  return favoritosDeLivrosAtivos().has(
    idFavoritoCapitulo(livro.id, capitulo),
  );
}

/**
 * Liga ou desliga o favorito e devolve o estado que ficou
 * gravado. Se a gravação falhar (armazenamento indisponível),
 * devolve o estado anterior — a tela nunca mostra favorito que
 * não foi salvo.
 */
function alternarFavorito(entrada: EntradaFavoritoLivro): boolean {
  const base = carregarCaderno();
  const existente = base.entradas.find((item) => item.id === entrada.id);
  const estavaFavoritado = Boolean(existente && !existente.excluidoEm);
  const agora = new Date().toISOString();
  const gravada = existente
    ? atualizarEntrada(existente, {
        tipo: entrada.tipo,
        origem: entrada.origem,
        titulo: entrada.titulo,
        referencia: entrada.referencia,
        bookId: entrada.bookId,
        chapter: entrada.chapter,
        verse: entrada.verse,
        extra: { ...existente.extra, ...entrada.extra },
        excluidoEm: estavaFavoritado ? agora : null,
      })
    : criarEntrada({ ...entrada, extra: { ...entrada.extra } });
  const salvou = salvarCaderno(gravarEntradaNaBase(base, gravada));
  return salvou ? !estavaFavoritado : estavaFavoritado;
}

export function alternarFavoritoLivro(
  livro: BibliotecaBookEntry,
): boolean {
  return alternarFavorito(entradaFavoritoLivro(livro));
}

export function alternarFavoritoCapitulo(
  livro: BibliotecaBookEntry,
  capitulo: number,
): boolean {
  return alternarFavorito(entradaFavoritoCapitulo(livro, capitulo));
}
