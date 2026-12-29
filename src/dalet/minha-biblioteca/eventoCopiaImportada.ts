/**
 * Aviso interno da cópia de segurança importada: as telas relêem
 * sem recarregar na mão. Constante isolada (corte de peso, lote 2,
 * 29 dez 2026) para a casca da Biblioteca poder escutar o aviso
 * sem carregar a cópia de segurança inteira antes da hora; o valor
 * é o mesmo de sempre e copiaSeguranca.ts reexporta daqui.
 */
export const EVENTO_COPIA_IMPORTADA =
  'dalet-minha-biblioteca-copia-importada';
