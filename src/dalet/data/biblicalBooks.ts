/**
 * Reexportação temporária (Lote 3 do isolamento do core): o catálogo dos
 * 66 livros mora agora em `core/biblicalBooks.ts`, resolvendo a ponte
 * core -> data. Importador novo importa de `core/` direto; este atalho
 * sai quando os importadores antigos migrarem.
 */
export * from '../core/biblicalBooks.ts';
