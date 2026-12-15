/**
 * Contrato do contexto bíblico compartilhado (Lote 2 do isolamento do
 * core, 15 dez 2026): identificadores que várias áreas usam sem precisar
 * conhecer o serviço de dados que busca o texto. O serviço
 * (services/biblicalTextService.ts) importa e reexporta daqui; o portal
 * de dados (lote seguinte) decide a casa definitiva das leituras.
 */

/** Traduções bíblicas do Dalet: ARC (Almeida Revista e Corrigida) e CVC. */
export type BibleTranslationId = 'ARC' | 'CVC';
