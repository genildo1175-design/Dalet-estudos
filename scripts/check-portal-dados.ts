/**
 * Prova do portal de dados (Lote 3 do isolamento do core): casos
 * controlados com fetch falso, sem rede real. Roda com
 * `npx tsx scripts/check-portal-dados.ts`.
 *
 * O ponto central: falha de consulta NUNCA vira ausência, e ausência
 * (404/406) nunca vira falha — a separação que o Lote 4 usa no Strong.
 */
import {
  createDataPortal,
  DataPortalError,
} from '../src/dalet/core/dataPortal';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const config = { url: 'https://exemplo.supabase.co/', anonKey: 'anon-teste' };

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function main() {
  // 1. ok com dado
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async (input, init) => {
        check(
          'URL montada pelo portal com /rest/v1',
          input === 'https://exemplo.supabase.co/rest/v1/strong_entries?select=strong_number',
        );
        const headers = init?.headers as Record<string, string>;
        check(
          'cabeçalhos apikey/Authorization montados pelo portal',
          headers.apikey === 'anon-teste' &&
            headers.Authorization === 'Bearer anon-teste',
        );
        return jsonResponse(200, [{ strong_number: 'H7225' }]);
      },
    });
    const result = await portal.table('strong_entries', {
      select: 'strong_number',
    });
    check('200 vira ok com dado', result.status === 'ok');
  }

  // 2. lista vazia é resposta da base (ok), não ausência fabricada
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => jsonResponse(200, []),
    });
    const result = await portal.table('strong_entries', {});
    check(
      '200 com lista vazia continua ok (quem chama decide)',
      result.status === 'ok' &&
        Array.isArray(result.data) &&
        result.data.length === 0,
    );
  }

  // 3. ausência de verdade: 404/406
  for (const status of [404, 406]) {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => jsonResponse(status, { message: 'não existe' }),
    });
    const result = await portal.table('strong_entries', {});
    check(
      `HTTP ${status} vira absent`,
      result.status === 'absent' && result.httpStatus === status,
    );
  }

  // 4. falha HTTP não vira ausência
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => jsonResponse(500, { message: 'erro interno' }),
    });
    const result = await portal.rpc('dalet_qualquer', {});
    check(
      'HTTP 500 vira error/http, nunca absent',
      result.status === 'error' &&
        result.error.kind === 'http' &&
        result.error.status === 500,
    );
  }

  // 4b. mensagem da base preservada no erro HTTP (como error.message)
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () =>
        jsonResponse(400, { message: 'column verses.x does not exist' }),
    });
    const result = await portal.table('verses', {});
    check(
      'mensagem do PostgREST preservada no erro tipado',
      result.status === 'error' &&
        result.error.kind === 'http' &&
        result.error.status === 400 &&
        result.error.message === 'column verses.x does not exist',
    );
  }

  // 5. falha de rede não vira ausência
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    const result = await portal.table('verses', {});
    check(
      'falha de rede vira error/network, nunca absent',
      result.status === 'error' && result.error.kind === 'network',
    );
  }

  // 6. sem configuração
  {
    const portal = createDataPortal({
      readConfig: () => null,
      fetchFn: async () => {
        throw new Error('não devia chamar a rede');
      },
    });
    const result = await portal.table('verses', {});
    check(
      'sem configuração vira not_configured sem chamar a rede',
      result.status === 'not_configured' && !portal.isConfigured(),
    );
  }

  // 7. cancelamento
  {
    const controller = new AbortController();
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async (_input, init) => {
        controller.abort();
        if (init?.signal?.aborted) {
          throw new DOMException('The operation was aborted.', 'AbortError');
        }
        return jsonResponse(200, []);
      },
    });
    const result = await portal.table(
      'verses',
      {},
      { signal: controller.signal },
    );
    check(
      'cancelamento vira error/aborted com nome AbortError',
      result.status === 'error' &&
        result.error.kind === 'aborted' &&
        result.error.name === 'AbortError',
    );
  }

  // 8. resposta inválida
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () =>
        new Response('isto não é json', { status: 200 }),
    });
    const result = await portal.table('verses', {});
    check(
      'JSON inválido vira error/invalid_response',
      result.status === 'error' && result.error.kind === 'invalid_response',
    );
  }

  // 9. requestOrThrow preserva mensagens atuais
  {
    const portal = createDataPortal({
      readConfig: () => null,
      fetchFn: async () => jsonResponse(200, []),
    });
    let message = '';
    try {
      await portal.tableOrThrow(
        'verses',
        {},
        { notConfiguredMessage: 'Base bíblica não configurada neste ambiente.' },
      );
    } catch (error) {
      message = error instanceof Error ? error.message : '';
      check(
        'not_configured lançado é DataPortalError tipado',
        error instanceof DataPortalError && error.kind === 'not_configured',
      );
    }
    check(
      'mensagem de não configurado preservada',
      message === 'Base bíblica não configurada neste ambiente.',
    );
  }
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => jsonResponse(503, {}),
    });
    let message = '';
    try {
      await portal.rpcOrThrow(
        'dalet_x',
        {},
        { httpMessage: (s) => `RPC dalet_x retornou HTTP ${s}.` },
      );
    } catch (error) {
      message = error instanceof Error ? error.message : '';
    }
    check(
      'mensagem HTTP preservada',
      message === 'RPC dalet_x retornou HTTP 503.',
    );
  }

  // 10. cache opt-in: sem chave não guarda; com chave guarda e expira
  {
    let calls = 0;
    let clock = 1_000;
    const portal = createDataPortal({
      readConfig: () => config,
      now: () => clock,
      fetchFn: async () => {
        calls += 1;
        return jsonResponse(200, [{ n: calls }]);
      },
    });
    await portal.table('verses', {});
    await portal.table('verses', {});
    check('sem cacheKey, cada pedido chama a rede', calls === 2);
    await portal.table('verses', {}, { cacheKey: 'v1', cacheTtlMs: 5_000 });
    await portal.table('verses', {}, { cacheKey: 'v1', cacheTtlMs: 5_000 });
    check('com cacheKey, segundo pedido vem do cache', calls === 3);
    clock += 6_000;
    await portal.table('verses', {}, { cacheKey: 'v1', cacheTtlMs: 5_000 });
    check('cache expirado chama a rede de novo', calls === 4);
  }

  // 11. erro não entra no cache
  {
    let calls = 0;
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => {
        calls += 1;
        return calls === 1
          ? jsonResponse(500, {})
          : jsonResponse(200, [{ ok: true }]);
      },
    });
    const first = await portal.table('verses', {}, { cacheKey: 'v2' });
    const second = await portal.table('verses', {}, { cacheKey: 'v2' });
    check(
      'falha não fica no cache; tentativa seguinte consulta de novo',
      first.status === 'error' && second.status === 'ok' && calls === 2,
    );
  }

  // 12. texto (CSV) com cabeçalhos extras preservados
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async (_input, init) => {
        const headers = init?.headers as Record<string, string>;
        check(
          'cabeçalhos extras do chamador são mantidos',
          headers.Accept === 'text/csv' && headers.Prefer === 'count=exact',
        );
        return new Response('book,chapter,verse\ngen,1,1\n', {
          status: 200,
          headers: { 'content-range': '0-0/1' },
        });
      },
    });
    const { data, headers } = await portal.tableOrThrow<string>(
      'verses_cvc',
      {},
      {
        responseType: 'text',
        headers: { Accept: 'text/csv', Prefer: 'count=exact' },
      },
    );
    check(
      'resposta em texto e content-range chegam ao chamador',
      data.includes('gen,1,1') && headers.get('content-range') === '0-0/1',
    );
  }

  console.log(`\nPortal de dados: ${passed} verificações aprovadas.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
