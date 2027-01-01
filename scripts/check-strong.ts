/**
 * Prova do Strong com dono único (Lote 4 do isolamento do core):
 * casos controlados com portal falso, sem rede real. Roda com
 * `npx tsx scripts/check-strong.ts` (incluído no `npm run check`).
 *
 * O ponto central é o defeito H7225: falha de consulta NUNCA vira
 * "ficha não encontrada" — ausência real e falha são resultados
 * diferentes, e falha não fica guardada no cache.
 */
import { readFileSync } from 'node:fs';
import { createDataPortal } from '../src/dalet/core/dataPortal';
import {
  createStrongService,
  parseStrongCode,
} from '../src/dalet/core/strongService';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const config = { url: 'https://exemplo.supabase.co', anonKey: 'anon-teste' };

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const H7225_ITEM = {
  id: 'H7225',
  hebrewWord: 'רֵאשִׁית',
  transliteration: 'rēʾšîṯ',
  pronunciation: 're-shit',
  root: { consonants: 'ראש', transliteration: 'rʾš' },
  lexicalDefinitions: ['princípio, começo'],
  definitionPtStatus: 'ia',
  partOfSpeech: 'Substantivo feminino',
  otOccurrencesCount: 51,
  derivedWords: [],
  strongNumbers: ['H7225'],
};

async function main() {
  // parseStrongCode preservado
  check('H7225 normaliza', parseStrongCode('h7225')?.code === 'H7225');
  check('código fora da faixa é inválido', parseStrongCode('H9999') === null);
  check('texto sem código é inválido', parseStrongCode('princípio') === null);

  // 1. H7225 encontrado (caso de prova do defeito)
  {
    let calls = 0;
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async (input) => {
        calls += 1;
        check(
          'consulta sai pela RPC de léxico do dono',
          input.includes('/rest/v1/rpc/dalet_hebrew_lexicon_search'),
        );
        return jsonResponse(200, { items: [H7225_ITEM], total_count: 1 });
      },
    });
    const strong = createStrongService(portal);
    const result = await strong.getEntry('H7225');
    check(
      'H7225 volta ok com verbete e 51 ocorrências',
      result.status === 'ok' &&
        result.entry.code === 'H7225' &&
        result.entry.occurrencesCount === 51,
    );
    const again = await strong.getEntry('h7225');
    check(
      'segunda abertura vem do cache, sem nova consulta',
      again.status === 'ok' && calls === 1,
    );
  }

  // 2. Ausência real: base responde sem o verbete
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => jsonResponse(200, { items: [], total_count: 0 }),
    });
    const strong = createStrongService(portal);
    const result = await strong.getEntry('G2717');
    check(
      'código válido ausente vira absent, não erro',
      result.status === 'absent' && result.code === 'G2717',
    );
    check(
      'getEntryOrThrow devolve null só na ausência',
      (await strong.getEntryOrThrow('G2717')) === null,
    );
  }

  // 3. Falha de rede NÃO vira ausência (defeito H7225)
  {
    let fail = true;
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => {
        if (fail) throw new TypeError('Failed to fetch');
        return jsonResponse(200, { items: [H7225_ITEM], total_count: 1 });
      },
    });
    const strong = createStrongService(portal);
    const result = await strong.getEntry('H7225');
    check(
      'falha de rede vira error/network, nunca absent',
      result.status === 'error' && result.error.kind === 'network',
    );
    let threw = false;
    try {
      await strong.getEntryOrThrow('H7225');
    } catch {
      threw = true;
    }
    check('getEntryOrThrow lança o erro, não devolve null', threw);
    fail = false;
    const retry = await strong.getEntry('H7225');
    check(
      'falha não fica no cache: tentar de novo consulta e acha',
      retry.status === 'ok',
    );
  }

  // 4. Falha HTTP e falta de configuração também não viram ausência
  {
    const portal500 = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => jsonResponse(500, { message: 'erro' }),
    });
    const result = await createStrongService(portal500).getEntry('H7225');
    check(
      'HTTP 500 vira error/http com status',
      result.status === 'error' && result.error.status === 500,
    );

    const portalSemConfig = createDataPortal({
      readConfig: () => null,
      fetchFn: async () => {
        throw new Error('não devia chamar a rede');
      },
    });
    const semConfig = await createStrongService(portalSemConfig).getEntry(
      'H7225',
    );
    check(
      'sem configuração vira not_configured, nunca absent',
      semConfig.status === 'not_configured',
    );
  }

  // 5. Código inválido não consulta a base
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => {
        throw new Error('não devia chamar a rede');
      },
    });
    const result = await createStrongService(portal).getEntry('XYZ');
    check('código inválido vira invalid sem consulta', result.status === 'invalid');
  }

  // 6. Busca e linhas da tabela pelo dono
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async (input) => {
        if (input.includes('/rpc/')) {
          return jsonResponse(200, { items: [H7225_ITEM], total_count: 1 });
        }
        check(
          'linhas saem da tabela do dono',
          input.includes('/rest/v1/strong_entries?'),
        );
        return jsonResponse(200, [
          { strong_number: 'H7225', occurrences_count: 51 },
        ]);
      },
    });
    const strong = createStrongService(portal);
    const search = await strong.searchEntries('hebraico', 'H7225', 'code');
    check(
      'busca por código devolve o verbete mapeado',
      search.entries[0]?.code === 'H7225' && search.totalCount === 1,
    );
    const counts = await strong.fetchOccurrenceCounts(['H7225']);
    check(
      'contagem de ocorrências vem do dono',
      counts.status === 'ok' && counts.data.H7225 === 51,
    );
  }

  // Página única do Dicionário Strong (27 dez 2026): índice,
  // busca, verbete e outros verbetes na mesma página do mesmo
  // módulo; card da inicial e Estudos são duas portas da mesma
  // página, com volta certa por porta.
  {
    const modulo = readFileSync('src/dalet/modules/DicionarioStrongModule.tsx', 'utf8');
    const pagina = readFileSync('src/dalet/components/StrongEntryDetailView.tsx', 'utf8');
    const registro = readFileSync('src/dalet/core/modulesRegistry.ts', 'utf8');
    const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');
    check('verbete sem folha/painel sobre a lista', !modulo.includes('DaletBottomSheet'));
    check('sem tela separada do verbete: nada de retorno antecipado', !/if \(selectedCode\) \{\s*return/.test(modulo));
    check('verbete é seção da página única', modulo.includes('id="strong-verbete"') && modulo.includes('<StrongEntryDetailView'));
    check('busca e verbete na mesma página', modulo.includes('id="strong-busca"') && modulo.indexOf('id="strong-busca"') < modulo.indexOf('id="strong-verbete"'));
    check('página enciclopédia com seções do sumário', pagina.includes('SECOES_VERBETE_STRONG') && pagina.includes('strong-verbete-ocorrencias'));
    check('seções do verbete no sumário único do módulo', modulo.includes('SECOES_VERBETE_STRONG'));
    check('um sumário só: verbete sem barra nem manchete próprias', !pagina.includes('SumarioRevista') && !pagina.includes('NavegacaoEditorialRevista') && !pagina.includes('CabecalhoRevista'));
    check('uma navegação editorial só no módulo', (modulo.match(/<NavegacaoEditorialRevista/g) ?? []).length === 1);
    check('ocorrências reais do interlinear por código', pagina.includes('ocorrenciasInterlinear(entry.code)'));
    check('anterior e próximo do verbete', pagina.includes('prevCode') && pagina.includes('nextCode'));
    check('três artes distintas sem repetir na página', pagina.includes('[0, 2, 4]'));
    check('índice com banner e manchete do padrão enciclopédia', modulo.includes('imgBannerStrong') && modulo.includes('CabecalhoRevista'));
    check('cartões do índice com imagem própria em rotação', modulo.includes('ARTES_VERBETE[entry.numericId'));
    check('verbete aberto não se repete como cartão na lista', modulo.includes('outrosVerbetes') && modulo.includes('entry.code !== selectedCode'));
    check('origem do verbete guardada por porta', modulo.includes("origemVerbete") && modulo.includes("setOrigemVerbete('externa')"));
    check('volta externa retorna ao ponto anterior', modulo.includes('voltarDoVerbete') && modulo.includes('onGoBack()'));
    check('volta do índice fecha o verbete sem perder a busca', modulo.includes('setSelectedCode(null)') && modulo.includes('strong-busca'));
    check('card da inicial cai no mesmo módulo com código', inicio.includes("onNavigateModule('dicionario-strong')") && inicio.includes("targetModuleId: 'dicionario-strong'"));
    check('um módulo Strong só no registro', (registro.match(/id: 'dicionario-strong'/g) ?? []).length === 1);
    check('Strong classificado só no Modo Estudo', /id: 'dicionario-strong',[\s\S]*?modos: \['estudo'\]/.test(registro));
  }

  console.log(`\nStrong com dono único: ${passed} verificações aprovadas.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
