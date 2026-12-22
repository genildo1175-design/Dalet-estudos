/**
 * Tipos da Biblioteca ilustrada (fase 1, 14 dez 2026).
 *
 * A Biblioteca é vitrine e leitura sobre o acervo que já existe:
 * o catálogo guarda só metadados e aponta para os dados originais,
 * sem duplicar texto. A leitura de cada item é montada pelos
 * adaptadores (bibliotecaAdaptadores.ts) a partir da fonte real.
 */

export type BibliotecaColecaoId =
  | 'classicos'
  | 'sermoes'
  | 'mackintosh'
  | 'personagens'
  | 'povos'
  | 'livros';

export interface BibliotecaColecao {
  id: BibliotecaColecaoId;
  titulo: string;
  /** Descrição curta nossa, para destaque e página da coleção. */
  descricao: string;
  /** Chave da arte de coleção (resolvida em bibliotecaCapas.ts). */
  arteId: string;
}

/** Referência bíblica clicável dentro de uma leitura. */
export interface BibliotecaReferencia {
  rotulo: string;
  bookId: string;
  chapter: number;
  verse: number;
}

/** Uma parte numerada da leitura em página. */
export interface BibliotecaParte {
  titulo: string;
  paragrafos: string[];
  /** Citação destacada opcional (texto real do acervo). */
  citacao?: string;
  referencias?: BibliotecaReferencia[];
}

/** Caixa "No original" — só quando o dado real existe. */
export interface BibliotecaCaixaOriginal {
  titulo: string;
  linhas: Array<{ rotulo: string; valor: string }>;
}

/** Leitura adaptada de um item, pronta para a página de leitura. */
export interface BibliotecaLeitura {
  /** Cartão de abertura: pergunta/tema central e origem. */
  abertura: string;
  partes: BibliotecaParte[];
  caixaOriginal?: BibliotecaCaixaOriginal;
  /** Fecho opcional (conclusão do clássico, por exemplo). */
  conclusao?: string;
  referencias: BibliotecaReferencia[];
  /**
   * Texto completo traduzido ao lado do Resumo (Clássicos da fé,
   * lote Murray 1–8). Ausente = só o Resumo, sem aba.
   */
  textoCompleto?: {
    cobertura: string;
    selo: string;
    credito: string;
    abertura: string;
    partes: BibliotecaParte[];
    conclusao: string;
  };
}

/** Item de prateleira: metadados + ponteiro para a fonte. */
export interface BibliotecaItem {
  /** Id único no catálogo: "<colecao>:<id da fonte>". */
  id: string;
  colecaoId: BibliotecaColecaoId;
  titulo: string;
  /** Autor, categoria ou etiqueta curta da capa. */
  etiqueta: string;
  /** Resumo curto para página do item e prévia. */
  resumo: string;
  /** Selo de origem honesto. */
  selo: string;
  /** Tempo de leitura em minutos, calculado das palavras reais. */
  minutos: number;
  /** Chave da arte da capa (resolvida em bibliotecaCapas.ts). */
  arteId: string;
  /** Variação de corte/véu da capa composta (0..5). */
  variacao: number;
  /** Termos de busca (título, autor, tema, coleção). */
  busca: string;
  /** Filtro da coleção (autor, categoria, região, testamento). */
  filtro: string;
  /** Id na fonte original, para o adaptador. */
  fonteId: string;
  /**
   * Texto completo traduzido disponível além do Resumo (piloto
   * Povos: só Persas). Ausente = ainda não há; a tela mostra
   * estado honesto, sem promessa.
   */
  textoCompleto?: boolean;
  /** Minutos do texto completo, das palavras reais dele. */
  minutosTextoCompleto?: number;
}

export const BIBLIOTECA_COLECOES: BibliotecaColecao[] = [
  {
    id: 'classicos',
    titulo: 'Clássicos da fé',
    descricao:
      'Esboços e estudos de pregadores clássicos, em resumo traduzido do original em domínio público — e texto completo chegando autor a autor, começando por Andrew Murray.',
    arteId: 'colecao:classicos',
  },
  {
    id: 'sermoes',
    titulo: 'Sermões de Spurgeon',
    descricao:
      'Sermões de C. H. Spurgeon em resumo traduzido do original em domínio público, com as divisões do próprio pregador.',
    arteId: 'colecao:sermoes',
  },
  {
    id: 'mackintosh',
    titulo: 'Notas de Mackintosh',
    descricao:
      'C. H. Mackintosh comentando Gênesis capítulo a capítulo, em tradução do original em domínio público. Gênesis inteiro, 1–50, em texto completo; Êxodo a Deuteronômio chegam em breve.',
    arteId: 'colecao:mackintosh',
  },
  {
    id: 'personagens',
    titulo: 'Personagens da Bíblia',
    descricao:
      'Quem foram, onde viveram e por que importam: leituras curtas sobre as pessoas das Escrituras.',
    arteId: 'colecao:personagens',
  },
  {
    id: 'povos',
    titulo: 'Povos e mundos',
    descricao:
      'Os povos e civilizações ao redor de Israel: origem, costumes, fé e o que a arqueologia mostra.',
    arteId: 'colecao:povos',
  },
  {
    id: 'livros',
    titulo: 'Conheça cada livro',
    descricao:
      'Uma introdução para cada um dos 66 livros: autor, época, tema e contexto — e Resumo completo de Gênesis, João e Romanos.',
    arteId: 'colecao:livros',
  },
];

export function colecaoPorId(id: BibliotecaColecaoId): BibliotecaColecao {
  return BIBLIOTECA_COLECOES.find((c) => c.id === id) ?? BIBLIOTECA_COLECOES[0];
}

/** Minutos de leitura a partir das palavras reais (≈180 palavras/min). */
export function minutosDeLeitura(textos: string[]): number {
  const palavras = textos
    .join(' ')
    .split(/\s+/)
    .filter((p) => p.length > 0).length;
  return Math.max(1, Math.round(palavras / 180));
}

export function rotuloMinutos(minutos: number): string {
  return minutos === 1 ? '1 min de leitura' : `${minutos} min de leitura`;
}

/** Normaliza para busca sem acento. */
export function normalizarBusca(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/**
 * Títulos do índice "Nesta leitura" da ficha: as partes e, quando
 * a leitura tem fecho, a Conclusão — que a página de leitura
 * mostra, mas o índice omitia.
 */
export function titulosIndiceLeitura(
  leitura: Pick<BibliotecaLeitura, 'partes' | 'conclusao'>,
): string[] {
  const titulos = leitura.partes.map((parte) => parte.titulo);
  if (leitura.conclusao) titulos.push('Conclusão');
  return titulos;
}

/**
 * A capitular (::first-letter flutuante) só entra quando a
 * primeira palavra tem 2+ letras. Com palavra de uma letra
 * ("“E Deus disse...", "O livro...", "A abertura..."), a letra
 * flutuante encosta na palavra seguinte e a tela lê colado
 * ("EDeus") mesmo com o espaço certo no dado.
 */
export function usaCapitularLeitura(paragrafo: string): boolean {
  const primeiraPalavra = /^[\s\u201c\u201d"'\u2018\u2019\u00ab]*([\p{L}]+)/u.exec(
    paragrafo,
  );
  return (primeiraPalavra?.[1].length ?? 0) >= 2;
}
