/**
 * Forma do texto de uma leitura das Notas de C. H. Mackintosh.
 * Mora no acervo compartilhado (data/mackintosh/) porque o mesmo
 * texto alimenta a prateleira da Biblioteca e o bloco de
 * comentaristas, sem uma ferramenta importar a outra
 * (lote 2 da arquitetura, 1 jan 2027).
 */
export interface NotaMackintoshTexto {
  abertura: string;
  partes: Array<{
    titulo: string;
    paragrafos: string[];
    citacao?: string;
    referencias?: string[];
  }>;
  conclusao: string;
}
