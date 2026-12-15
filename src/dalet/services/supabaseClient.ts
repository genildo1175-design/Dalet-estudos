/**
 * Reexportação temporária (Lote 3 do isolamento do core): configuração,
 * cliente e chamadas da base pública moram agora no portal de dados do
 * core (`core/dataPortal.ts`). Importador novo importa de `core/` direto.
 */
export {
  dataPortal,
  getPublicSupabaseConfig,
  getSupabaseClient,
  isSupabaseClientConfigured,
  type PublicSupabaseConfig,
} from '../core/dataPortal';
