import { handleAiRoute } from '../_lib/aiHandlers.ts';
import { aiFunctionHandler } from '../_lib/vercelAdapter.ts';

// Rota interna (nome antigo mantido para não quebrar as telas);
// na tela o nome visível é só "IA".
export default aiFunctionHandler((req) => handleAiRoute('hermeneutics', req));
