/**
 * Prova do lote 5 da Minha Biblioteca profissional — Histórico
 * unificado e privacidade (20 dez 2026): passagens consultadas,
 * leituras realizadas, buscas recentes e módulos recentes numa
 * lista só pelos adaptadores do lote 1, busca e filtros por
 * tipo/livro/período, remoção individual, limpeza por fonte e
 * de tudo, fim dos recentes de exemplo sem apagar histórico
 * real, retenção configurável real nas fontes com data,
 * agrupamento/frequentes/relatório/exportação do Professor e
 * persistência do nível — sem apagar chave nem progresso/
 * favorito de leitura.
 *
 * Roda com `npx tsx scripts/check-historico.ts`, sobre
 * armazenamento falso. Tela e celular são teste no aparelho
 * dele — aqui é prova de lógica e escrita nas fontes reais.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

function armazenamentoFalso(entradas: Array<[string, string]>) {
  const mapa = new Map(entradas);
  return {
    mapa,
    getItem: (chave: string) => mapa.get(chave) ?? null,
    setItem: (chave: string, valor: string) => {
      mapa.set(chave, valor);
    },
    keys: () => [...mapa.keys()],
  };
}

const {
  aplicarRetencaoHistorico,
  agruparHistorico,
  dataDoItem,
  exportarHistoricoJSON,
  exportarHistoricoMarkdown,
  filtrarHistorico,
  fonteDoItem,
  HISTORICO_PREFS_STORAGE_KEY,
  limparFonteHistorico,
  limparHistoricoTodo,
  livrosDoHistorico,
  livrosMaisConsultados,
  parseHistoricoPrefs,
  relatorioAtividade,
  removerExemplosSemeados,
  removerRegistroHistorico,
} = await import('../src/dalet/minha-biblioteca/historicoUnificado.ts');
const { lerHistoricoMinhaBiblioteca } = await import(
  '../src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts'
);

const AGORA = new Date('2026-12-20T12:00:00.000Z');
const diasAtras = (dias: number) =>
  new Date(AGORA.getTime() - dias * 24 * 60 * 60 * 1000).toISOString();
const msAtras = (dias: number) => AGORA.getTime() - dias * 24 * 60 * 60 * 1000;

function aparelhoCompleto() {
  return armazenamentoFalso([
    [
      'dalet_reader_history_v1',
      JSON.stringify({
        version: 1,
        updatedAt: diasAtras(0),
        data: [
          {
            id: 'joa:3',
            bookId: 'joa',
            chapter: 3,
            verse: 16,
            translationId: 'ARC',
            reference: 'João 3:16',
            visitedAt: diasAtras(0),
          },
          {
            id: 'joa:1',
            bookId: 'joa',
            chapter: 1,
            verse: null,
            translationId: 'ARC',
            reference: 'João 1',
            visitedAt: diasAtras(2),
          },
          {
            id: 'gen:1',
            bookId: 'gen',
            chapter: 1,
            verse: null,
            translationId: 'CVC',
            reference: 'Gênesis 1',
            visitedAt: diasAtras(40),
          },
          {
            id: 'gen:1',
            bookId: 'gen',
            chapter: 1,
            verse: null,
            translationId: 'CVC',
            reference: 'Gênesis 1 repetido',
            visitedAt: diasAtras(41),
          },
        ],
      }),
    ],
    [
      'dalet_biblioteca_leitura_v1',
      JSON.stringify({
        'classicos:mackintosh-genesis': {
          progresso: 0.4,
          favorito: true,
          atualizadoEm: msAtras(1),
        },
        'comentarios:henry-genesis': {
          progresso: 1,
          favorito: false,
          atualizadoEm: msAtras(100),
        },
        'classicos:sem-data': {
          progresso: 0.2,
          favorito: false,
          atualizadoEm: 0,
        },
      }),
    ],
    [
      'dalet_busca_recentes_v1',
      JSON.stringify(['graça', 'João 3:16', 'GRAÇA', 'fé']),
    ],
    [
      'dalet-shell-recentes-v1',
      JSON.stringify([
        {
          id: 'rec-1',
          title: 'Análise lexical de דָּבָר / Λόγος',
          reference: 'Dicionário Strong · Exemplo',
          discipline: 'Léxico',
          moduleId: 'dicionario-strong',
          timeLabel: 'Recente',
        },
        {
          id: 'session-leitura-biblica-Leitor Bíblico',
          title: 'Leitor Bíblico',
          reference: 'Leitura · Acesso na sessão',
          discipline: 'Leitura',
          moduleId: 'leitura-biblica',
          timeLabel: 'Agora',
        },
      ]),
    ],
  ]);
}

/* ---------- unificação das quatro fontes ---------- */

const aparelho = aparelhoCompleto();
const itens = lerHistoricoMinhaBiblioteca(aparelho);
check(
  'histórico unificado reúne 3 passagens + 2 leituras + 3 buscas + 1 módulo real',
  itens.length === 9,
);
check(
  'passagem repetida livro:capítulo não duplica',
  itens.filter((i) => i.id === 'historico:passagem:gen:1').length === 1,
);
check(
  'exemplo semeado não entra e módulo real entra',
  !itens.some((i) => i.id === 'historico:modulo:rec-1') &&
    itens.some(
      (i) => i.id === 'historico:modulo:session-leitura-biblica-Leitor Bíblico',
    ),
);
check(
  'busca repetida sem caixa não duplica e busca abre a pesquisa com o termo',
  itens.filter((i) => fonteDoItem(i) === 'busca').length === 3 &&
    itens.find((i) => i.id === 'historico:busca:graça')?.destino.destino
      ?.tipo === 'busca',
);
check(
  'cronológico: com data primeiro, do mais recente ao mais antigo; sem data depois',
  itens[0].id === 'historico:passagem:joa:3' &&
    itens[1].id === 'historico:leitura:classicos:mackintosh-genesis' &&
    dataDoItem(itens[itens.length - 1]) === null,
);
check(
  'passagem consultada e leitura realizada são fontes separadas',
  fonteDoItem(itens[0]) === 'passagem' && fonteDoItem(itens[1]) === 'leitura',
);
check(
  'busca e módulo sem data registrada, sem data inventada',
  itens
    .filter((i) => fonteDoItem(i) === 'busca' || fonteDoItem(i) === 'modulo')
    .every((i) => dataDoItem(i) === null),
);

/* ---------- busca e filtros ---------- */

check(
  'busca por texto sem acento acha a passagem',
  filtrarHistorico(itens, { termo: 'joao 3' }, AGORA).some(
    (i) => i.id === 'historico:passagem:joa:3',
  ),
);
check(
  'filtro por tipo separa leituras realizadas',
  filtrarHistorico(itens, { fonte: 'leitura' }, AGORA).length === 2,
);
check(
  'filtro por livro só traz passagens daquele livro',
  filtrarHistorico(itens, { livroId: 'joa' }, AGORA).length === 2 &&
    livrosDoHistorico(itens).map((l) => l.nome).join(',') === 'Gênesis,João',
);
check(
  'filtro de período deixa fora quem não tem data',
  filtrarHistorico(itens, { periodo: '7dias' }, AGORA).length === 3 &&
    filtrarHistorico(itens, { periodo: 'hoje' }, AGORA).length === 1,
);

/* ---------- remoção individual ---------- */

{
  const storage = aparelhoCompleto();
  const antes = lerHistoricoMinhaBiblioteca(storage);
  const passagem = antes.find((i) => i.id === 'historico:passagem:joa:1')!;
  check('remover passagem tira só ela da fonte', removerRegistroHistorico(storage, passagem));
  const depois = lerHistoricoMinhaBiblioteca(storage);
  check(
    'passagem removida some e o resto fica',
    depois.length === antes.length - 1 &&
      !depois.some((i) => i.id === 'historico:passagem:joa:1'),
  );

  const leitura = depois.find(
    (i) => i.id === 'historico:leitura:classicos:mackintosh-genesis',
  )!;
  check('remover leitura tira ela do histórico', removerRegistroHistorico(storage, leitura));
  const mapa = JSON.parse(storage.mapa.get('dalet_biblioteca_leitura_v1')!);
  check(
    'remover leitura preserva progresso e favorito, só zera a data',
    mapa['classicos:mackintosh-genesis'].progresso === 0.4 &&
      mapa['classicos:mackintosh-genesis'].favorito === true &&
      mapa['classicos:mackintosh-genesis'].atualizadoEm === 0,
  );

  const busca = lerHistoricoMinhaBiblioteca(storage).find(
    (i) => i.id === 'historico:busca:fé',
  )!;
  check('remover busca tira só o termo', removerRegistroHistorico(storage, busca));
  check(
    'buscas restantes ficam e a chave continua existindo',
    storage.mapa.has('dalet_busca_recentes_v1') &&
      JSON.parse(storage.mapa.get('dalet_busca_recentes_v1')!).length === 3,
  );

  const modulo = lerHistoricoMinhaBiblioteca(storage).find(
    (i) => fonteDoItem(i) === 'modulo',
  )!;
  check('remover módulo tira o recente real', removerRegistroHistorico(storage, modulo));
  check(
    'remover módulo também encerra o exemplo semeado gravado junto',
    JSON.parse(storage.mapa.get('dalet-shell-recentes-v1')!).length === 0,
  );
}

/* ---------- fim dos exemplos sem apagar real ---------- */

{
  const storage = aparelhoCompleto();
  check('exemplo semeado gravado junto sai', removerExemplosSemeados(storage) === 1);
  const restantes = JSON.parse(storage.mapa.get('dalet-shell-recentes-v1')!);
  check(
    'recente real preservado depois de tirar o exemplo',
    restantes.length === 1 &&
      restantes[0].id === 'session-leitura-biblica-Leitor Bíblico',
  );
  check('tirar de novo não remove nada', removerExemplosSemeados(storage) === 0);
  const casca = readFileSync('src/dalet/components/DaletShell.tsx', 'utf8');
  check(
    'casca nasce sem exemplo e lista vazia salva continua vazia',
    casca.includes("'dalet-shell-recentes-v1', [],") &&
      casca.includes('return items.slice(0, 4);') &&
      !casca.includes('items.length > 0 ? items.slice(0, 4) : undefined'),
  );
}

/* ---------- limpeza por fonte e de tudo ---------- */

{
  const storage = aparelhoCompleto();
  check('limpar buscas apaga só buscas', limparFonteHistorico(storage, 'busca') === 4);
  let restantes = lerHistoricoMinhaBiblioteca(storage);
  check(
    'depois de limpar buscas, outras fontes ficam',
    restantes.length === 6 && !restantes.some((i) => fonteDoItem(i) === 'busca'),
  );
  check(
    'limpar leituras tira as 2 com data do histórico',
    limparFonteHistorico(storage, 'leitura') === 2,
  );
  const mapa = JSON.parse(storage.mapa.get('dalet_biblioteca_leitura_v1')!);
  check(
    'limpar leituras preserva progresso/favorito de todas',
    mapa['classicos:mackintosh-genesis'].progresso === 0.4 &&
      mapa['classicos:mackintosh-genesis'].favorito === true &&
      mapa['comentarios:henry-genesis'].progresso === 1,
  );
  check('limpar passagens apaga as 4 gravadas', limparFonteHistorico(storage, 'passagem') === 4);
  check('limpar módulos apaga só o real', limparFonteHistorico(storage, 'modulo') === 1);
  restantes = lerHistoricoMinhaBiblioteca(storage);
  check('histórico vazio depois de limpar fonte a fonte', restantes.length === 0);
  check(
    'nenhuma chave foi apagada na limpeza',
    [
      'dalet_reader_history_v1',
      'dalet_biblioteca_leitura_v1',
      'dalet_busca_recentes_v1',
      'dalet-shell-recentes-v1',
    ].every((chave) => storage.mapa.has(chave)),
  );
}

{
  const storage = aparelhoCompleto();
  const total = limparHistoricoTodo(storage);
  check(
    'limpar tudo soma as quatro fontes (4+2+4+1)',
    total === 11 && lerHistoricoMinhaBiblioteca(storage).length === 0,
  );
}

/* ---------- retenção configurável ---------- */

{
  const storage = aparelhoCompleto();
  const semLimite = aplicarRetencaoHistorico(storage, null, AGORA);
  check(
    'sem limite, retenção não apaga nada',
    semLimite.passagensRemovidas === 0 && semLimite.leiturasRemovidas === 0,
  );
  const resultado = aplicarRetencaoHistorico(storage, 30, AGORA);
  check(
    'retenção de 30 dias tira passagem de 40 dias e leitura de 100 dias',
    resultado.passagensRemovidas === 2 && resultado.leiturasRemovidas === 1,
  );
  const restantes = lerHistoricoMinhaBiblioteca(storage);
  check(
    'dentro do limite fica; buscas e módulo sem data ficam',
    restantes.some((i) => i.id === 'historico:passagem:joa:3') &&
      restantes.filter((i) => fonteDoItem(i) === 'busca').length === 3 &&
      restantes.some((i) => fonteDoItem(i) === 'modulo'),
  );
  const mapa = JSON.parse(storage.mapa.get('dalet_biblioteca_leitura_v1')!);
  check(
    'retenção preserva progresso da leitura antiga',
    mapa['comentarios:henry-genesis'].progresso === 1 &&
      mapa['comentarios:henry-genesis'].atualizadoEm === 0,
  );
}

/* ---------- Professor: agrupamento, frequentes, relatório, exportação ---------- */

{
  const porAssunto = agruparHistorico(itens, 'livro-assunto', AGORA);
  check(
    'agrupamento por livro/assunto reúne João com 2 e Buscas com 3',
    porAssunto.find((g) => g.rotulo === 'João')?.itens.length === 2 &&
      porAssunto.find((g) => g.rotulo === 'Buscas')?.itens.length === 3,
  );
  const porPeriodo = agruparHistorico(itens, 'periodo', AGORA);
  check(
    'agrupamento por período separa hoje e sem data registrada',
    porPeriodo[0].rotulo === 'Hoje' &&
      porPeriodo[porPeriodo.length - 1].rotulo === 'Sem data registrada' &&
      porPeriodo[porPeriodo.length - 1].itens.length === 4,
  );
  const frequentes = livrosMaisConsultados(itens);
  check(
    'livro mais consultado é João, 2 capítulos distintos reais',
    frequentes[0].nome === 'João' &&
      frequentes[0].capitulos === 2 &&
      frequentes[0].referencias.join(',') === 'João 3:16,João 1',
  );
  const relatorio = relatorioAtividade(itens, AGORA);
  check(
    'relatório conta fontes, datas e atividade real',
    relatorio.total === 9 &&
      relatorio.porFonte.passagem === 3 &&
      relatorio.porFonte.leitura === 2 &&
      relatorio.comData === 5 &&
      relatorio.semData === 4 &&
      relatorio.hoje === 1 &&
      relatorio.ultimos30Dias === 3 &&
      relatorio.livrosConsultados === 2,
  );
  const markdown = exportarHistoricoMarkdown(itens, AGORA);
  check(
    'exportação Markdown traz resumo, frequentes e registros',
    markdown.includes('# Histórico — Dalet Estudos') &&
      markdown.includes('neste aparelho') &&
      markdown.includes('João: 2 capítulos distintos') &&
      markdown.includes('[Passagem consultada] João 3:16') &&
      markdown.includes('[Busca recente] graça — sem data registrada'),
  );
  const json = JSON.parse(exportarHistoricoJSON(itens, AGORA));
  check(
    'exportação JSON traz resumo e registros com fonte e data honesta',
    json.armazenamento === 'neste-aparelho' &&
      json.resumo.total === 9 &&
      json.registros.length === 9 &&
      json.registros.find((r: { fonte: string }) => r.fonte === 'busca')
        .data === null,
  );
}

/* ---------- persistência do nível e da retenção ---------- */

{
  const padrao = { nivel: 'basico' as const, retencaoDias: null };
  check(
    'sem preferência salva vale o padrão do modo',
    parseHistoricoPrefs(null, padrao).nivel === 'basico' &&
      parseHistoricoPrefs(null, { nivel: 'estudante', retencaoDias: null })
        .nivel === 'estudante',
  );
  const salvo = JSON.stringify({ nivel: 'professor', retencaoDias: 90 });
  const lido = parseHistoricoPrefs(salvo, padrao);
  check(
    'nível e retenção salvos voltam como o usuário deixou',
    lido.nivel === 'professor' && lido.retencaoDias === 90,
  );
  const corrompido = parseHistoricoPrefs(
    JSON.stringify({ nivel: 'mestre', retencaoDias: 3 }),
    padrao,
  );
  check(
    'preferência inválida volta ao padrão, sem inventar nível',
    corrompido.nivel === 'basico' && corrompido.retencaoDias === null,
  );
  check(
    'chave de preferência é própria e sem dado do usuário',
    HISTORICO_PREFS_STORAGE_KEY === 'dalet-historico-prefs-v1',
  );
}

/* ---------- tela ligada, sem duplicar nem tocar no core ---------- */

{
  const modulo = readFileSync(
    'src/dalet/modules/BibliotecaBiblicaModule.tsx',
    'utf8',
  );
  check(
    'aba Histórico usa a tela nova dentro da Workspace',
    modulo.includes('<HistoricoView') &&
      !modulo.includes('persistClearHistory'),
  );
  const tela = readFileSync(
    'src/dalet/minha-biblioteca/HistoricoView.tsx',
    'utf8',
  );
  check(
    'tela confirma remover, limpar por fonte e limpar tudo',
    tela.includes('Confirmar remover?') &&
      tela.includes('Confirmar limpar') &&
      tela.includes('Confirmar limpar tudo?'),
  );
  check(
    'tela declara neste aparelho, sem conta nem sincronização',
    tela.includes('sem conta e sem sincronização'),
  );
}

console.log(`\nHistórico unificado: ${passed} verificações verdes.`);
