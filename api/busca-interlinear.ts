import { handleBuscaInterlinear } from './_lib/buscaInterlinear.ts';
import { sendApiResponse } from './_lib/vercelAdapter.ts';

export default async function handler(
  req: { query?: Record<string, string | string[] | undefined> },
  res: Parameters<typeof sendApiResponse>[0],
): Promise<void> {
  const query: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(req.query ?? {})) {
    query[key] = Array.isArray(value) ? value[0] : value;
  }
  sendApiResponse(res, await handleBuscaInterlinear(query));
}
