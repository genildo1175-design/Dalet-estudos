import { handleAiRoute } from '../_lib/aiHandlers.ts';
import { aiFunctionHandler } from '../_lib/vercelAdapter.ts';

export default aiFunctionHandler((req) => handleAiRoute('linha-tempo', req));
