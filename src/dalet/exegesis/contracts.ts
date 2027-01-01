/**
 * Reexportação temporária (arquitetura lote 7, 1 jan 2027): os
 * contratos da consulta de exegese moram no núcleo antigo
 * (services/exegesisContratos.ts), porque a ficha do versículo do
 * Leitor também os lê. Importador novo importa de lá direto.
 */
export * from '../services/exegesisContratos';
