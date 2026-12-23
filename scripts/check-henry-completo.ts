/**
 * Prova do painel do Henry completo (16 dez 2026, LOCAL).
 * Roda com `npx tsx scripts/check-henry-completo.ts`, sem rede real:
 * portal de dados com fetch falso, como em check-portal-dados.ts.
 *
 * Garante o desenho aprovado para a etapa:
 * - consulta preguiçosa e só do capítulo aberto, pela RPC
 *   `dalet_full_commentary_chapter` através do portal existente
 *   (sem biblioteca Supabase nova, sem chave nova, sem fetch direto);
 * - três estados separados: ok × capítulo sem tradução × erro —
 *   falha de rede nunca vira ausência;
 * - cache de sessão só para capítulo com texto; ausência e erro
 *   podem ser reconsultados ("tentar de novo" de verdade);
 * - anti-vazamento: seção de outro livro/capítulo é descartada e a
 *   chave React de cada seção é única e carrega livro e capítulo
 *   (o defeito de troca de capítulo de check-comentarios.ts não
 *   pode voltar pela aba nova);
 * - selo de tradução por IA, autoria honesta (Henry ×
 *   continuadores), "Continuar lendo" e referências clicáveis pelo
 *   componente existente estão no painel;
 * - tela limpa (Genildo, 16 dez 2026): sem "lote a lote", sem nome
 *   do autor repetido nem contagem de palavras por seção, sem
 *   "Introdução do capítulo" duplicado e sem selo no estado vazio;
 * - o popup de prévia das referências abre também com o painel em
 *   tamanho normal: as animações de entrada da casca não retêm
 *   `transform` (fill "both" + `will-change` prendiam o popup
 *   `fixed` ao painel, deslocado e cortado fora da tela cheia).
 */
import { readFileSync } from 'node:fs';
import { createDataPortal } from '../src/dalet/core/dataPortal';
import {
  HENRY_COMPLETO_SEAL,
  authorshipLabel,
  createHenryCompletoProvider,
  fullSectionKey,
  splitParagraphs,
  type FullCommentarySection,
} from '../src/dalet/components/reader/henryCompletoProvider';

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

const WORK = {
  id: 'henry-completo',
  author_id: 'matthew-henry',
  author_name: 'Matthew Henry e continuadores',
  title: 'Comentário completo da Bíblia',
  coverage_declared: 'Gênesis 1–2 traduzidos; o restante lote a lote',
  source_edition: 'Original em inglês em domínio público (CCEL)',
  source_url: '',
  license: 'Domínio público',
  translation_label: 'Tradução por IA · não revisada',
};

function rawSection(overrides: Record<string, unknown> = {}) {
  return {
    id: 'henry-completo:gen:1:1-2:1',
    book_id: 'gen',
    book_order: 1,
    chapter: 1,
    verse_start: 1,
    verse_end: 2,
    section_order: 1,
    kind: 'section',
    title: 'A criação do céu e da terra',
    quote_text: null,
    body: 'Primeiro parágrafo.\n\nSegundo parágrafo.\n\nTerceiro.',
    paragraph_count: 3,
    word_count: 6,
    authorship: 'henry',
    attributed_author: '',
    translation_status: 'ia_nao_revisada',
    translation_version: 1,
    translation_notes: null,
    source_locator: 'mhc1 gen 1',
    ...overrides,
  };
}

const INTRO = rawSection({
  id: 'henry-completo:gen:1:intro:0',
  kind: 'chapter_intro',
  verse_start: null,
  verse_end: null,
  section_order: 0,
  title: '',
});

async function main() {
  // --- Consulta certa: RPC, argumentos e só o capítulo pedido --------
  {
    const calls: { url: string; body: unknown }[] = [];
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async (input, init) => {
        calls.push({
          url: input,
          body: JSON.parse(String(init?.body ?? 'null')),
        });
        // Fora de ordem de propósito: provedor ordena por section_order.
        return jsonResponse(200, {
          work: WORK,
          sections: [rawSection(), INTRO],
        });
      },
    });
    const provider = createHenryCompletoProvider(portal);
    check('nenhuma consulta antes de pedir o capítulo', calls.length === 0);
    const result = await provider.fetchChapter('gen', 1);
    check(
      'RPC dalet_full_commentary_chapter pelo portal, com obra/livro/capítulo',
      calls.length === 1 &&
        calls[0].url ===
          'https://exemplo.supabase.co/rest/v1/rpc/dalet_full_commentary_chapter' &&
        JSON.stringify(calls[0].body) ===
          JSON.stringify({
            p_work_id: 'henry-completo',
            p_book_id: 'gen',
            p_chapter: 1,
          }),
    );
    check(
      'ok: introdução primeiro, seções ordenadas, obra e selo lidos da base',
      result.status === 'ok' &&
        result.chapter.sections.length === 2 &&
        result.chapter.sections[0].kind === 'chapter_intro' &&
        result.chapter.sections[1].verseStart === 1 &&
        (result.chapter.work?.coverageDeclared.includes('Gênesis 1–2') ??
          false) &&
        result.chapter.work?.translationLabel === HENRY_COMPLETO_SEAL,
    );

    // Cache de sessão: mesmo capítulo não volta à rede.
    const again = await provider.fetchChapter('gen', 1);
    check(
      'cache de sessão: capítulo com texto não reconsulta',
      again.status === 'ok' && calls.length === 1,
    );
    // Outro capítulo consulta de novo, só ele.
    await provider.fetchChapter('gen', 2);
    check(
      'outro capítulo faz consulta própria',
      calls.length === 2 &&
        (calls[1].body as { p_chapter: number }).p_chapter === 2,
    );
  }

  // --- Sem tradução ≠ erro ---------------------------------------------
  {
    let calls = 0;
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => {
        calls += 1;
        return jsonResponse(200, { work: WORK, sections: [] });
      },
    });
    const provider = createHenryCompletoProvider(portal);
    const result = await provider.fetchChapter('gen', 3);
    check(
      'base respondeu sem seções: sem-traducao, com a obra para o crédito',
      result.status === 'sem-traducao' && result.work?.id === 'henry-completo',
    );
    await provider.fetchChapter('gen', 3);
    check(
      'ausência não entra no cache: reconsulta depois de lote novo',
      calls === 2,
    );
  }

  // --- Falha nunca vira ausência; tentar de novo funciona --------------
  {
    let calls = 0;
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () => {
        calls += 1;
        if (calls === 1) throw new Error('rede caiu');
        return jsonResponse(200, { work: WORK, sections: [INTRO] });
      },
    });
    const provider = createHenryCompletoProvider(portal);
    const failed = await provider.fetchChapter('gen', 1);
    check(
      'falha de rede vira erro, nunca sem-traducao',
      failed.status === 'erro',
    );
    const retried = await provider.fetchChapter('gen', 1);
    check(
      'tentar de novo reconsulta e pode dar certo',
      retried.status === 'ok' && calls === 2,
    );
  }
  for (const [name, portal] of [
    [
      'HTTP 404 da RPC vira erro, não ausência',
      createDataPortal({
        readConfig: () => config,
        fetchFn: async () => jsonResponse(404, { message: 'não existe' }),
      }),
    ],
    [
      'base não configurada vira erro, não ausência',
      createDataPortal({ readConfig: () => null }),
    ],
    [
      'resposta inválida vira erro, não ausência',
      createDataPortal({
        readConfig: () => config,
        fetchFn: async () => jsonResponse(200, { sections: 'não é lista' }),
      }),
    ],
  ] as const) {
    const result = await createHenryCompletoProvider(portal).fetchChapter(
      'gen',
      1,
    );
    check(name, result.status === 'erro');
  }

  // --- Anti-vazamento de capítulo ---------------------------------------
  {
    const portal = createDataPortal({
      readConfig: () => config,
      fetchFn: async () =>
        jsonResponse(200, {
          work: WORK,
          sections: [
            rawSection(),
            // Seções de outro capítulo/livro numa resposta errada:
            rawSection({
              id: 'henry-completo:gen:2:1-3:1',
              chapter: 2,
              verse_start: 1,
              verse_end: 3,
            }),
            rawSection({ id: 'henry-completo:exo:1:1-2:1', book_id: 'exo' }),
            rawSection({ id: 'quebrada', body: '   ' }),
          ],
        }),
    });
    const result = await createHenryCompletoProvider(portal).fetchChapter(
      'gen',
      1,
    );
    check(
      'seção de outro livro/capítulo (ou vazia) é descartada antes da tela',
      result.status === 'ok' &&
        result.chapter.sections.length === 1 &&
        result.chapter.sections[0].chapter === 1,
    );
  }

  // --- Chave única, parágrafos e autoria --------------------------------
  const base: FullCommentarySection = {
    id: 'henry-completo:gen:1:1-2:1',
    bookId: 'gen',
    chapter: 1,
    kind: 'section',
    verseStart: 1,
    verseEnd: 2,
    sectionOrder: 1,
    title: '',
    quoteText: null,
    body: 'Um.\n\nDois.',
    paragraphCount: 2,
    wordCount: 2,
    authorship: 'henry',
    attributedAuthor: '',
    translationStatus: 'ia_nao_revisada',
    translationNotes: null,
  };
  const repetida = { ...base, id: 'henry-completo:gen:1:1-2:2', sectionOrder: 2 };
  const outroCapitulo = {
    ...base,
    id: 'henry-completo:gen:2:1-2:1',
    chapter: 2,
  };
  check(
    'chave única mesmo com faixa repetida, e disjunta entre capítulos',
    fullSectionKey(base, 0) !== fullSectionKey(repetida, 1) &&
      fullSectionKey(base, 0) !== fullSectionKey(outroCapitulo, 0) &&
      fullSectionKey(base, 0).includes(':gen:1:'),
  );
  check(
    'parágrafos separados por linha em branco',
    splitParagraphs(' Um. \n\n\nDois.\n \nTrês. ').join('|') === 'Um.|Dois.|Três.',
  );
  check(
    'autoria honesta: Henry × continuadores (com nome quando houver)',
    authorshipLabel(base) === 'Matthew Henry' &&
      authorshipLabel({ ...base, authorship: 'continuadores' }) ===
        'continuadores de Henry' &&
      authorshipLabel({
        ...base,
        authorship: 'continuadores',
        attributedAuthor: 'John Evans',
      }) === 'continuadores de Henry · John Evans',
  );

  // --- O painel usa o desenho (fonte) ------------------------------------
  const providerSource = readFileSync(
    new URL(
      '../src/dalet/components/reader/henryCompletoProvider.ts',
      import.meta.url,
    ),
    'utf8',
  );
  const panelSource = readFileSync(
    new URL(
      '../src/dalet/components/reader/HenryCompletoPanel.tsx',
      import.meta.url,
    ),
    'utf8',
  );
  const studyPanelSource = readFileSync(
    new URL(
      '../src/dalet/components/reader/ReaderStudyPanel.tsx',
      import.meta.url,
    ),
    'utf8',
  );

  check(
    'provedor só fala pelo portal: sem fetch direto nem biblioteca Supabase',
    providerSource.includes("from '../../core/dataPortal'") &&
      !providerSource.includes('fetch(') &&
      !providerSource.includes('@supabase/supabase-js') &&
      !panelSource.includes('@supabase/supabase-js'),
  );
  check(
    'consulta só com a aba Texto completo aberta (preguiçoso)',
    panelSource.includes("if (tab !== 'completo') return;"),
  );
  check(
    'resposta atrasada é descartada e o resultado é amarrado ao capítulo',
    panelSource.includes('generation !== generationRef.current') &&
      panelSource.includes('loaded?.key === chapterKey'),
  );
  check(
    'três estados honestos na tela, sem promessa falsa',
    panelSource.includes('Carregando o texto completo') &&
      panelSource.includes('Tentar de novo') &&
      panelSource.includes('Ainda não há texto completo do Henry traduzido') &&
      !panelSource.includes('Estamos traduzindo'),
  );
  check(
    'selo, cobertura honesta curta, Continuar lendo e referências clicáveis',
    panelSource.includes('HENRY_COMPLETO_SEAL') &&
      !panelSource.includes('tradução integral em andamento') &&
      panelSource.includes('continuadores dele') &&
      panelSource.includes('Continuar lendo') &&
      panelSource.includes('TextoComReferencias'),
  );
  check(
    'tela limpa: sem lote a lote, autor repetido, palavras nem intro duplicada',
    !panelSource.includes('lote a lote') &&
      !studyPanelSource.includes('Resumo e texto completo, lote a lote') &&
      !panelSource.includes('palavras`') &&
      !panelSource.includes('wordCount.toLocaleString') &&
      panelSource.includes("section.authorship === 'continuadores'") &&
      panelSource.includes('const showIntroLabel = isIntro && !section.title') &&
      !panelSource.includes('na ordem do original'),
  );
  check(
    'estado sem tradução sem selo nem crédito (nada para selar)',
    !panelSource.includes('<WorkCredit work={current.work}'),
  );

  // Popup de prévia fora da tela cheia: a casca não pode reter
  // transform depois da animação de entrada, senão ela vira o bloco
  // de referência do popup fixed e ele nasce deslocado/cortado.
  const themeSource = readFileSync(
    new URL('../src/styles/dalet-theme.css', import.meta.url),
    'utf8',
  );
  const referenciasSource = readFileSync(
    new URL(
      '../src/dalet/components/TextoComReferencias.tsx',
      import.meta.url,
    ),
    'utf8',
  );
  check(
    'popup fixed com coordenadas da janela, hover/toque/foco intactos',
    referenciasSource.includes('fixed z-50') &&
      referenciasSource.includes('getBoundingClientRect') &&
      referenciasSource.includes('onMouseEnter') &&
      referenciasSource.includes("ultimoPonteiro.current === 'touch'"),
  );
  check(
    'animações da casca sem fill retido nem will-change de transform',
    themeSource.includes('daletWindowDrawerIn 220ms') &&
      themeSource.includes('daletWindowPopupIn 180ms') &&
      themeSource.includes('daletBottomSheetSlideUp 240ms') &&
      !/dalet(WindowDrawerIn|WindowPopupIn|BottomSheetSlideUp)[^;]*\bboth\b/.test(
        themeSource,
      ) &&
      !themeSource.includes('will-change: transform'),
  );
  check(
    'cartão do Henry sempre presente, Resumo intacto, outros autores fora',
    studyPanelSource.includes('<HenryAbas') &&
      studyPanelSource.includes('resumo={resumo}') &&
      studyPanelSource.includes('primeiroComResumo'),
  );

  console.log(`\nhenry-completo: ${passed} verificações aprovadas`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
