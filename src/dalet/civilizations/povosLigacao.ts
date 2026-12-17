/**
 * Ligação dos Povos ao texto bíblico principal (17 dez 2026).
 *
 * Regra, só com dado que já existe na base dos 15 povos
 * (`biblicalReferences` de cada ficha): um povo está ligado ao
 * contexto do painel quando uma referência registrada dele é do
 * mesmo livro aberto no texto principal — ligação forte quando é
 * também do mesmo capítulo, ligação de livro quando é de outro
 * capítulo do mesmo livro. Sem referência registrada naquele
 * livro, nenhuma ligação é afirmada: a tela mostra o estado
 * honesto e a lista completa dos 15, sem associação inventada.
 *
 * A base antiga gravou alguns livros com código diferente do
 * catálogo dos 66 livros (ex.: `luk` em vez de `luc`); a
 * normalização abaixo traduz só esses códigos conhecidos, para a
 * ligação e para o salto ao versículo caírem no livro certo. A
 * base em si não é alterada aqui.
 */
import type {
  BiblicalCivilizationEntry,
  CivilizationBiblicalRef,
} from './contracts';

/** Códigos antigos da base -> código do catálogo dos 66 livros. */
const CODIGOS_ANTIGOS: Record<string, string> = {
  '1ki': '1re',
  '2ki': '2re',
  jdg: 'jui',
  luk: 'luc',
  act: 'ato',
  psa: 'sal',
  hos: 'ose',
  nah: 'nau',
  ezr: 'esd',
  neh: 'nee',
};

/** Código do livro no catálogo atual, traduzindo código antigo. */
export function normalizarCodigoLivro(bookId: string): string {
  return CODIGOS_ANTIGOS[bookId] ?? bookId;
}

export type LigacaoPovo = 'capitulo' | 'livro';

export interface PovoLigado {
  povo: BiblicalCivilizationEntry;
  ligacao: LigacaoPovo;
  /** Referências registradas que sustentam a ligação. */
  referencias: CivilizationBiblicalRef[];
}

/**
 * Povos ligados ao livro/capítulo do contexto, os de capítulo
 * primeiro. Cada povo aparece uma vez só, com as referências do
 * mesmo capítulo quando houver, senão as do mesmo livro.
 */
export function povosLigadosAoContexto(
  povos: BiblicalCivilizationEntry[],
  bookId: string,
  chapter: number,
): PovoLigado[] {
  const ligados: PovoLigado[] = [];
  for (const povo of povos) {
    const doLivro = povo.biblicalReferences.filter(
      (ref) => normalizarCodigoLivro(ref.bookId) === bookId,
    );
    if (doLivro.length === 0) continue;
    const doCapitulo = doLivro.filter(
      (ref) => ref.chapter === chapter,
    );
    ligados.push(
      doCapitulo.length > 0
        ? { povo, ligacao: 'capitulo', referencias: doCapitulo }
        : { povo, ligacao: 'livro', referencias: doLivro },
    );
  }
  return ligados.sort((a, b) =>
    a.ligacao === b.ligacao
      ? 0
      : a.ligacao === 'capitulo'
        ? -1
        : 1,
  );
}
