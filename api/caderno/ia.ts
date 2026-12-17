import { handleAiRoute } from '../_lib/aiHandlers.ts';
import { aiFunctionHandler } from '../_lib/vercelAdapter.ts';

// IA do Caderno de Anotações (resumir/organizar): mesmo provedor e
// mesma chave do servidor das outras rotas de IA.
export default aiFunctionHandler((req) => handleAiRoute('caderno', req));
