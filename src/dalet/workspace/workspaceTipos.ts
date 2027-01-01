/**
 * Reexportação temporária (arquitetura lote 5, 1 jan 2027): os
 * contratos do Workspace moram no core (core/workspaceContrato.ts),
 * porque o cabeçalho do Leitor (núcleo) também os lê. Importador novo
 * importa do core direto.
 */
export * from '../core/workspaceContrato';
