/**
 * Contrato do sistema semântico isolado (camada 1 piloto, 15 dez 2026).
 *
 * Mora no core para quem hospeda a aba "Sentidos" (a folha
 * "Palavra na Bíblia", na busca) e quem a implementa
 * (`src/dalet/semantica/`) falarem só por estes tipos, sem import
 * cruzado entre ferramentas. A composição é do módulo do Leitor,
 * que carrega o painel preguiçosamente e o entrega à folha.
 *
 * Sentido aqui é agrupamento mecânico pelo original: cada sentido é
 * um verbete Strong cuja definição em português traz a palavra
 * procurada. Não é dicionário revisado — o selo na tela diz isso.
 */

export interface OcorrenciaSentido {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  /** Texto ARC do versículo (amostra; a lista completa é a concordância). */
  text: string;
}

export interface SentidoDaPalavra {
  /** Código Strong do original que sustenta este sentido. */
  code: string;
  originalWord: string;
  transliteration: string;
  pronunciation: string;
  language: 'hebraico' | 'grego';
  partOfSpeech: string;
  /** Definição em português já presente na base Strong. */
  definitionPt: string;
  /** 'ia' = português por IA, não revisado. */
  definitionPtStatus: 'ia' | 'revisada' | null;
  /**
   * Total real de ocorrências deste código no interlinear
   * (`occurrences_count` da base). Não é o total da palavra em
   * português: o mesmo original pode ser traduzido de outros jeitos.
   */
  totalOcorrencias: number | null;
  /** Primeiras ocorrências em ordem bíblica, para conferir no texto. */
  amostra: OcorrenciaSentido[];
}

/**
 * Palavra ligada a um sentido (camada 2, 15 dez 2026): só relação que
 * a base sustenta — família da raiz (`root_code` de `strong_entries`):
 * a raiz do sentido, outra palavra da mesma raiz ou derivada dele.
 * A categoria da base é gramatical (`pos_category`: Substantivo,
 * Verbo, Adjetivo, Partícula) e vai indicada em cada palavra; mesma
 * categoria sozinha NÃO cria ligação, porque milhares de verbetes a
 * compartilham. Campo semântico (coração × espírito × alma) a base
 * não sustenta e não é inventado.
 */
export interface PalavraLigada {
  code: string;
  originalWord: string;
  transliteration: string;
  language: 'hebraico' | 'grego';
  /** Categoria gramatical da base (`pos_category`), se houver. */
  category: string | null;
  /** Primeiro sentido da definição em português, curto, da base. */
  definitionPtCurta: string;
  definitionPtStatus: 'ia' | 'revisada' | null;
  totalOcorrencias: number | null;
  relacao: 'raiz' | 'mesma-raiz' | 'derivada';
  /** Motivo rotulado para a tela, ex.: "mesma raiz de H3820 · Substantivo". */
  relacaoRotulo: string;
  /** Código do sentido ao qual esta palavra está ligada. */
  deCodigo: string;
}

/**
 * Passagem relacionada (camada 3, 15 dez 2026): destino de referência
 * cruzada real a partir de uma ocorrência de amostra de um sentido
 * principal. É relação da base de referências cruzadas, não ocorrência
 * da palavra nem afirmação temática revisada; por isso nunca entra na
 * contagem da palavra e o motivo vai rotulado na tela.
 */
export interface PassagemRelacionada {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseEnd: number;
  /** Rótulo da base, ex.: "Pv 4:23". */
  reference: string;
  /** Texto ARC do primeiro versículo de destino, quando a base traz. */
  text: string;
  /** Soma dos votos de relevância das ligações encontradas. */
  votes: number;
  /** Quantas ocorrências de origem apontam para esta passagem. */
  ligacoes: number;
  /** Motivo rotulado, ex.: "referência cruzada de Gênesis 6:5 · 42 voto(s)". */
  motivoRotulo: string;
}

export interface PaginaSentidos {
  termo: string;
  sentidos: SentidoDaPalavra[];
  /** Palavras ligadas pela raiz/categoria da base (camada 2). */
  palavrasLigadas: PalavraLigada[];
  /** true quando a consulta das ligadas falhou (sentidos seguem válidos). */
  ligadasIndisponiveis?: boolean;
  /** Passagens relacionadas por referência cruzada real (camada 3). */
  passagensRelacionadas: PassagemRelacionada[];
  /** true quando alguma consulta de relacionadas falhou. */
  relacionadasIndisponiveis?: boolean;
  /** Crédito exigido pela licença da base de referências cruzadas. */
  relacionadasAtribuicao: string;
  /** Selo honesto de origem, exibido na tela. */
  selo: string;
}

export type ResultadoSentidos =
  | { status: 'ok'; pagina: PaginaSentidos }
  | { status: 'ausente'; termo: string }
  | { status: 'erro'; mensagem: string };

/** O que a folha entrega ao painel de sentidos e recebe de volta. */
export interface SentidosPainelProps {
  termo: string;
  /** Abre as ocorrências deste código na concordância que já existe. */
  onVerOcorrencias: (code: string) => void;
  onAbrirFichaStrong: (code: string) => void;
  /** Leva o Leitor à referência da amostra. */
  onIrParaReferencia: (ref: {
    bookId: string;
    chapter: number;
    verse: number;
  }) => void;
}
