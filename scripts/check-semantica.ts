/**
 * Prova da camada 1 do sistema semântico isolado: casos controlados
 * com portal falso, sem rede real. Roda com `npm run semantica`
 * (incluído no `npm run check`).
 *
 * Palavras de prova do desenho (coração, espírito, palavra, senhor)
 * com verbetes no formato real da RPC: o sentido só entra se a
 * definição em português traz a palavra inteira, a contagem é a da
 * base, a amostra vem da concordância do código e falha de consulta
 * nunca vira ausência.
 */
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

function portalFalso(opcoes: { falharLexico?: boolean } = {}) {
  return createDataPortal({
    readConfig: () => config,
    fetchFn: async (input, init) => {
      const corpo = JSON.parse(String(init?.body ?? '{}')) as Record<
        string,
        unknown
      >;
      if (input.includes('/rpc/dalet_concordance_search')) {
        const codigo = String(corpo.p_strong_filter ?? '');
        return jsonResponse(200, [
          {
            book_id: 'gen',
            book_name: 'Gênesis',
            chapter: 1,
            verse: 1,
            verse_text: `Versículo de amostra de ${codigo}.`,
            total_count: 51,
          },
        ]);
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

function servico(opcoes: { falharLexico?: boolean } = {}) {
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
        'contagem é a da base e amostra vem da concordância do código',
        primeiro.totalOcorrencias === 593 &&
          primeiro.amostra[0]?.bookName === 'Gênesis' &&
          primeiro.amostra[0]?.text.includes('H3820'),
      );
      check(
        'selo honesto de agrupamento sem revisão',
        resultado.pagina.selo.includes('sem revisão editorial'),
      );
      const bytes = new TextEncoder().encode(
        JSON.stringify(resultado.pagina),
      ).length;
      console.log(`   resposta de "coração": ${bytes} B`);
      check('resposta da palavra fica em poucos KB', bytes < 8192);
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
