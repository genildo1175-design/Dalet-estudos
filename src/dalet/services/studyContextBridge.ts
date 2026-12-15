/**
 * Reexportação temporária (Lote 2 do isolamento do core, 15 dez 2026).
 * A implementação mora agora em `src/dalet/core/studyContextBridge.ts`;
 * este arquivo só mantém os importadores antigos funcionando sem mudar
 * comportamento. Importadores novos devem importar de `core/` direto, e
 * este atalho sai quando nenhum importador antigo restar (lotes seguintes).
 */
export * from '../core/studyContextBridge';
