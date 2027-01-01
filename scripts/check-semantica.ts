/**
 * Prova das camadas 1–3 do sistema semântico isolado: casos controlados
 * com portal falso, sem rede real. Roda com `npm run semantica`
 * (incluído no `npm run check`).
 *
 * Palavras de prova do desenho (coração, espírito, palavra, senhor)
 * com verbetes no formato real da RPC: o sentido só entra se a
 * definição em português traz a palavra inteira, a contagem é a da
 * base, a amostra vem dos arquivos de ocorrências do interlinear
 * (lidos do disco, sem rede) e falha de consulta nunca vira ausência.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createDataPortal } from '../src/dalet/core/dataPortal';
import { createStrongService } from '../src/dalet/core/strongService';
import {
  createSemanticaService,
  definicaoTrazPalavra,
} from '../src/dalet/semantica/semanticaService';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const config = { url: 'https://exemplo.supabase.co', anonKey: 'anon-teste' };

// Amostra de ocorrências: arquivos reais do interlinear, do disco.
// O texto ARC (verses) não está configurado aqui, então a amostra
// traz livro/capítulo/versículo reais com texto vazio.
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (async (input: string | URL | Request) => {
  const url = String(input);
  const dados = url.match(/\/dados\/(interlinear\/ocorrencias-[^?]+)$/);
  if (dados) {
    const bruto = readFileSync(
      path.join(process.cwd(), 'public', 'dados', dados[1]),
      'utf8',
    );
    return new Response(bruto, {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return fetchOriginal(input as never);
}) as typeof fetch;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function item(
  id: string,
  palavra: string,
  definicao: string,
  ocorrencias: number,
) {
  const grego = id.startsWith('G');
  return {
    id,
    ...(grego ? { greekWord: palavra } : { hebrewWord: palavra }),
    transliteration: 'translit',
    pronunciation: 'pro-nun',
    lexicalDefinitions: [definicao],
    definitionPtStatus: 'ia',
    partOfSpeech: 'Substantivo',
    ...(grego
      ? { ntOccurrencesCount: ocorrencias }
      : { otOccurrencesCount: ocorrencias }),
    derivedWords: [],
    strongNumbers: [id],
  };
}

const LEXICO: Record<string, unknown[]> = {
  'dalet_hebrew_lexicon_search': [
    item('H3820', 'לֵב', 'coração; centro da pessoa, mente e vontade', 593),
    item('H3824', 'לֵבָב', 'coração, interior, consciência', 252),
    item('H7307', 'רוּחַ', 'espírito, vento, fôlego', 378),
    item('H1697', 'דָּבָר', 'palavra, assunto, coisa', 1441),
    item('H3068', 'יְהוָה', 'Senhor, o nome próprio de Deus', 6519),
    // Não traz a palavra inteira: não pode virar sentido de "coração".
    item('H9990', 'x', 'encorajamento, ânimo', 10),
  ],
  'dalet_greek_lexicon_search': [
    item('G2588', 'καρδία', 'coração; centro da vida interior', 156),
    item('G4151', 'πνεῦμα', 'espírito, vento', 379),
    item('G3056', 'λόγος', 'palavra, razão, discurso', 330),
    item('G2962', 'κύριος', 'senhor, dono, mestre', 717),
  ],
};

/** Linhas de strong_entries no formato real (raiz/categoria da base). */
function linha(
  strong_number: string,
  original_word: string,
  transliteration: string,
  root_code: string | null,
  pos_category: string | null,
  definition_pt: string,
  occurrences_count: number,
) {
  return {
    strong_number,
    original_word,
    transliteration,
    language: strong_number.startsWith('G') ? 'greek' : 'hebrew',
    root_code,
    pos_category,
    definition_pt,
    definition_pt_status: 'ia',
    occurrences_count,
  };
}

const LINHAS = [
  linha('H3820', 'לֵב', 'lêb', 'H3824', 'Substantivo', 'o coração', 595),
  linha('H3824', 'לֵבָב', 'lêbâb', 'H3823', 'Substantivo', 'o coração', 252),
  linha('H3823', 'לָבַב', 'lâbab', 'H3824', 'Verbo', 'arrebatar de amor', 5),
  linha('H3825', 'לְבַב', 'lᵉbab', 'H3824', 'Adjetivo', 'o coração', 7),
  linha('H3826', 'לִבָּה', 'libbâh', 'H3820', 'Substantivo', 'o coração', 7),
  linha('H3834', 'לְבִיבָה', 'lâbîybâh', 'H3823', 'Substantivo', 'um bolo', 1),
  linha('G2588', 'καρδία', 'kardía', null, 'Substantivo', 'o coração', 156),
  linha('G2589', 'καρδιογνώστης', 'kardiognṓstēs', 'G2588', 'Substantivo', 'um conhecedor de corações', 2),
  linha('H7307', 'רוּחַ', 'rûwach', 'H7306', 'Substantivo', 'espírito', 378),
  linha('H7306', 'רוּחַ', 'rûwach', null, 'Verbo', 'soprar', 11),
  linha('H7308', 'רוּחַ', 'rûwach', 'H7307', 'Adjetivo', 'vento', 11),
  linha('G4151', 'πνεῦμα', 'pneûma', 'G4154', 'Substantivo', 'espírito', 379),
  linha('G4154', 'πνέω', 'pnéō', null, 'Verbo', 'soprar como brisa', 7),
  linha('G4152', 'πνευματικός', 'pneumatikós', 'G4151', 'Adjetivo', 'espiritual', 26),
  linha('H1697', 'דָּבָר', 'dâbâr', 'H1696', 'Substantivo', 'uma palavra', 1442),
  linha('H1696', 'דָּבַר', 'dâbar', null, 'Verbo', 'falar', 1142),
  linha('H4057', 'מִדְבָּר', 'midbâr', 'H1696', 'Substantivo', 'uma pastagem', 271),
  linha('G3056', 'λόγος', 'lógos', 'G3004', 'Substantivo', 'palavra', 330),
  linha('G3004', 'λέγω', 'légō', null, 'Verbo', 'dizer', 2345),
  linha('G3049', 'λογίζομαι', 'logízomai', 'G3056', 'Verbo', 'estimar', 40),
  linha('H3068', 'יְהוָה', 'Yᵉhôvâh', null, 'Substantivo', 'Senhor', 6519),
  linha('G2962', 'κύριος', 'kýrios', null, 'Substantivo', 'senhor', 717),
];

function portalFalso(
  opcoes: {
    falharLexico?: boolean;
    falharLigadas?: boolean;
    falharRelacionadas?: boolean;
  } = {},
) {
  return createDataPortal({
    readConfig: () => config,
    fetchFn: async (input, init) => {
      if (input.includes('/rest/v1/strong_entries')) {
        if (opcoes.falharLigadas) {
          return jsonResponse(500, { message: 'boom ligadas' });
        }
        const url = new URL(input);
        const filtro = (nome: string) => {
          const valor = url.searchParams.get(nome);
          if (!valor) return null;
          const dentro = valor.match(/^in\.\(([^)]*)\)$/);
          return dentro ? dentro[1].split(',') : [valor.replace(/^eq\./, '')];
        };
        const porCodigo = filtro('strong_number');
        const porRaiz = filtro('root_code');
        const linhas = LINHAS.filter(
          (row) =>
            (!porCodigo || porCodigo.includes(row.strong_number)) &&
            (!porRaiz || (row.root_code !== null && porRaiz.includes(row.root_code))),
        );
        return jsonResponse(200, linhas);
      }
      const corpo = JSON.parse(String(init?.body ?? '{}')) as Record<
        string,
        unknown
      >;
      if (input.includes('/rpc/dalet_cross_references_for_verse')) {
        if (opcoes.falharRelacionadas) {
          return jsonResponse(500, { message: 'boom relacionadas' });
        }
        const item = (
          bookId: string,
          bookName: string,
          chapter: number,
          verseStart: number,
          reference: string,
          votes: number,
          text: string,
        ) => ({
          bookId,
          bookName,
          bookAbbr: reference.split(' ')[0],
          testament: 'AT',
          chapter,
          verseStart,
          verseEnd: verseStart,
          chapterEnd: chapter,
          bookEndId: bookId,
          reference,
          votes,
          text,
        });
        return jsonResponse(200, {
          items: [
            item('pro', 'Provérbios', 4, 23, 'Pv 4:23', 42, 'Guarda o teu coração.'),
            item('jer', 'Jeremias', 17, 9, 'Jr 17:9', 35, 'Enganoso é o coração.'),
            // A própria origem não pode voltar como relacionada.
            item('gen', 'Gênesis', 6, 5, 'Gn 6:5', 99, 'O coração do homem.'),
            item('eze', 'Ezequiel', 36, 26, 'Ez 36:26', 28, 'Dar-vos-ei um coração novo.'),
          ],
          total_count: 4,
        });
      }
      const rpc = Object.keys(LEXICO).find((nome) =>
        input.includes(`/rpc/${nome}`),
      );
      if (rpc) {
        if (opcoes.falharLexico) return jsonResponse(500, { message: 'boom' });
        const termo = String(corpo.p_term ?? '');
        const itens = (LEXICO[rpc] as Array<{ id: string }>).filter(
          (linha) =>
            corpo.p_mode === 'strong'
              ? linha.id === termo
              : true,
        );
        return jsonResponse(200, { items: itens, total_count: itens.length });
      }
      return jsonResponse(404, { message: 'rota desconhecida' });
    },
  });
}

function servico(
  opcoes: {
    falharLexico?: boolean;
    falharLigadas?: boolean;
    falharRelacionadas?: boolean;
  } = {},
) {
  const portal = portalFalso(opcoes);
  return createSemanticaService({
    portal,
    strong: createStrongService(portal),
  });
}

async function main() {
  check(
    'palavra inteira casa sem acento/caixa',
    definicaoTrazPalavra('Coração; centro da pessoa', 'coracao'),
  );
  check(
    'trecho dentro de outra palavra não casa',
    !definicaoTrazPalavra('encorajamento', 'coração'),
  );

  // Coração: dois originais hebraicos + um grego, sem o falso positivo.
  {
    const resultado = await servico().buscarSentidos('coração');
    check(
      'coração agrupa H3820, H3824 e G2588',
      resultado.status === 'ok' &&
        resultado.pagina.sentidos.map((s) => s.code).join(',') ===
          'H3820,H3824,G2588',
    );
    if (resultado.status === 'ok') {
      const [primeiro] = resultado.pagina.sentidos;
      check(
        'contagem é a da base e amostra vem dos arquivos do código',
        primeiro.totalOcorrencias === 593 &&
          primeiro.amostra[0]?.bookName === 'Gênesis' &&
          primeiro.amostra[0]?.chapter === 6 &&
          primeiro.amostra[0]?.verse === 5,
      );
      check(
        'selo honesto de agrupamento sem revisão',
        resultado.pagina.selo.includes('sem revisão editorial'),
      );
      const bytes = new TextEncoder().encode(
        JSON.stringify(resultado.pagina),
      ).length;
      console.log(`   resposta de "coração" (sentidos + ligadas + relacionadas): ${bytes} B`);
      check('resposta da palavra fica em poucos KB', bytes < 16384);
      // Camada 2: família da raiz, sem repetir sentido, com motivo.
      const ligadas = resultado.pagina.palavrasLigadas;
      const codigosLigadas = ligadas.map((l) => l.code);
      console.log(
        `   ligadas de "coração": ${ligadas.map((l) => `${l.code} (${l.relacaoRotulo})`).join('; ')}`,
      );
      check(
        'coração liga raiz, mesma raiz e derivadas da base',
        codigosLigadas.includes('H3823') &&
          codigosLigadas.includes('H3826') &&
          codigosLigadas.includes('G2589') &&
          !codigosLigadas.includes('H3820') &&
          !codigosLigadas.includes('H3824') &&
          !codigosLigadas.includes('G2588'),
      );
      check(
        'motivo rotulado com raiz e categoria, contagem da base',
        ligadas.every((l) => /raiz|derivada/.test(l.relacaoRotulo)) &&
          ligadas.some((l) => l.relacaoRotulo.includes('mesma categoria')) &&
          ligadas.find((l) => l.code === 'G2589')?.totalOcorrencias === 2,
      );
      check(
        'sem ligação inventada de campo semântico',
        !codigosLigadas.includes('H7307') &&
          !codigosLigadas.includes('G4151'),
      );
      // Camada 3: destinos reais agregados, origem fora, motivo rotulado.
      const relacionadas = resultado.pagina.passagensRelacionadas;
      console.log(
        `   relacionadas de "coração": ${relacionadas.map((r) => `${r.reference} (${r.motivoRotulo})`).join('; ')}`,
      );
      check(
        'relacionadas ordenadas por votos, sem a própria origem',
        relacionadas.map((r) => r.reference).join(',') ===
          'Pv 4:23,Jr 17:9,Ez 36:26' &&
          relacionadas.every((r) => r.motivoRotulo.includes('referência cruzada de Gênesis 6:5')),
      );
      check(
        'relacionada não entra na contagem da palavra e traz crédito CC BY',
        primeiro.totalOcorrencias === 593 &&
          resultado.pagina.relacionadasAtribuicao.includes('CC BY 4.0'),
      );
    }
  }

  // Espírito, palavra e senhor: um sentido por idioma, contagem real.
  for (const [termo, codigos] of [
    ['espírito', 'H7307,G4151'],
    ['palavra', 'H1697,G3056'],
    ['senhor', 'H3068,G2962'],
  ] as const) {
    const resultado = await servico().buscarSentidos(termo);
    check(
      `${termo} agrupa ${codigos}`,
      resultado.status === 'ok' &&
        resultado.pagina.sentidos.map((s) => s.code).join(',') === codigos,
    );
  }

  // Código Strong: sentido único, o próprio verbete.
  {
    const resultado = await servico().buscarSentidos('H3820');
    check(
      'código H3820 devolve o próprio verbete',
      resultado.status === 'ok' &&
        resultado.pagina.sentidos.length === 1 &&
        resultado.pagina.sentidos[0].code === 'H3820',
    );
  }

  // Espírito e palavra: raiz verbal e derivadas reais da base.
  {
    const espirito = await servico().buscarSentidos('espírito');
    const codigos =
      espirito.status === 'ok'
        ? espirito.pagina.palavrasLigadas.map((l) => l.code)
        : [];
    console.log(`   ligadas de "espírito": ${codigos.join(', ')}`);
    check(
      'espírito liga H7306/G4154 (raiz) e G4152 (derivada)',
      codigos.includes('H7306') &&
        codigos.includes('G4154') &&
        codigos.includes('G4152'),
    );
    const palavra = await servico().buscarSentidos('palavra');
    const codigosPalavra =
      palavra.status === 'ok'
        ? palavra.pagina.palavrasLigadas.map((l) => l.code)
        : [];
    console.log(`   ligadas de "palavra": ${codigosPalavra.join(', ')}`);
    check(
      'palavra liga H1696/G3004 (raiz) e H4057/G3049',
      codigosPalavra.includes('H1696') &&
        codigosPalavra.includes('G3004') &&
        codigosPalavra.includes('H4057') &&
        codigosPalavra.includes('G3049'),
    );
  }

  // Medida das relacionadas nas palavras de prova.
  for (const termo of ['espírito', 'palavra']) {
    const resultado = await servico().buscarSentidos(termo);
    if (resultado.status === 'ok') {
      const bytes = new TextEncoder().encode(
        JSON.stringify(resultado.pagina),
      ).length;
      console.log(
        `   "${termo}": ${resultado.pagina.passagensRelacionadas.length} relacionada(s), resposta ${bytes} B`,
      );
      check(
        `${termo} traz relacionadas sem pesar a resposta`,
        resultado.pagina.passagensRelacionadas.length > 0 && bytes < 16384,
      );
    } else {
      check(`${termo} responde para medir relacionadas`, false);
    }
  }

  // Falha só nas relacionadas não derruba sentidos nem ligadas.
  {
    const resultado = await servico({
      falharRelacionadas: true,
    }).buscarSentidos('coração');
    check(
      'falha nas relacionadas sinaliza e mantém sentidos/ligadas',
      resultado.status === 'ok' &&
        resultado.pagina.sentidos.length === 3 &&
        resultado.pagina.palavrasLigadas.length > 0 &&
        resultado.pagina.passagensRelacionadas.length === 0 &&
        resultado.pagina.relacionadasIndisponiveis === true,
    );
  }

  // Falha só nas ligadas não derruba os sentidos.
  {
    const resultado = await servico({ falharLigadas: true }).buscarSentidos(
      'coração',
    );
    check(
      'falha nas ligadas sinaliza e mantém sentidos',
      resultado.status === 'ok' &&
        resultado.pagina.sentidos.length === 3 &&
        resultado.pagina.palavrasLigadas.length === 0 &&
        resultado.pagina.ligadasIndisponiveis === true,
    );
  }

  // Ausência real ≠ falha.
  {
    const ausente = await servico().buscarSentidos('xilofone');
    check('palavra sem verbete é ausência', ausente.status === 'ausente');
    const falha = await servico({ falharLexico: true }).buscarSentidos(
      'coração',
    );
    check(
      'falha de consulta é erro, nunca ausência',
      falha.status === 'erro',
    );
  }

  console.log(`\nSemântica: ${passed} verificações aprovadas.`);
}

await main();
