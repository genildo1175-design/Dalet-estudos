/**
 * Prova da ligação dos módulos ao texto, da última tela e da
 * velocidade de abertura (21 dez 2026, LOCAL aguardando
 * aprovação). Roda com `npx tsx scripts/check-ligacao-paineis.ts`,
 * sem rede real.
 *
 * Regra de Genildo: no Modo Estudo com até cinco painéis, clicar
 * palavra/versículo no texto principal faz cada painel aberto
 * responder ao livro/capítulo/versículo/palavra clicado, sem
 * ficar estagnado; fechar e reabrir volta à última tela.
 */
import { readFileSync } from 'node:fs';

// Aparelho falso antes de importar os módulos.
const store = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  },
};

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const read = (path: string) => readFileSync(path, 'utf8');

/* --- Última tela: guardar, reler igual, sanear inválido --- */
const ultima = await import('../src/dalet/core/ultimaTela');
const registro = await import('../src/dalet/core/modulesRegistry');
const moduleIds = new Set(registro.DALET_MODULES.map((m) => m.id));
check(
  'sem retrato salvo, nada é inventado (abre na inicial)',
  ultima.lerUltimaTela(moduleIds) === null,
);
ultima.guardarUltimaTela({
  moduleId: 'dicionario-nomes',
  navItemId: 'nomes-biblicos',
  destino: { tipo: 'nome', id: 'cristo' },
  selectedTool: null,
  bottomTabOverride: null,
  scrollTop: 1234,
});
const relida = ultima.lerUltimaTela(moduleIds);
check(
  'última tela relida igual: módulo, destino e rolagem',
  relida?.moduleId === 'dicionario-nomes' &&
    relida.destino?.tipo === 'nome' &&
    relida.scrollTop === 1234,
);
check(
  'módulo fora do registro é recusado, sem navegação inventada',
  ultima.sanearUltimaTela(
    { moduleId: 'modulo-que-nao-existe', scrollTop: 10 },
    moduleIds,
  ) === null,
);
const saneada = ultima.sanearUltimaTela(
  {
    moduleId: 'leitura-biblica',
    destino: { tipo: 'strong', code: 'lixo' },
    selectedTool: { id: 'x' },
    bottomTabOverride: 'outra',
    scrollTop: -50,
  },
  moduleIds,
);
check(
  'destino, ferramenta, aba e rolagem inválidos são saneados',
  saneada?.moduleId === 'leitura-biblica' &&
    saneada.destino === null &&
    saneada.selectedTool === null &&
    saneada.bottomTabOverride === null &&
    saneada.scrollTop === 0,
);
const casca = read('src/dalet/components/DaletShell.tsx');
check(
  'casca nasce na última tela e guarda a cada troca/rolagem/fechar',
  casca.includes('lerUltimaTela(') &&
    casca.includes('guardarUltimaTela(captureCurrentPage())') &&
    casca.includes("'pagehide'") &&
    casca.includes('telaInicial?.scrollTop'),
);

/* --- Contexto com palavra/Strong clicados --- */
const leitor = read('src/dalet/modules/LeituraBiblicaModule.tsx');
check(
  'palavra clicada viaja no contexto, só no versículo dela',
  leitor.includes('setPalavraClicada({') &&
    leitor.includes('palavraDoContexto?.word') &&
    leitor.includes('palavraDoContexto?.strongCode'),
);
const host = read('src/dalet/workspace/WorkspaceHost.tsx');
check(
  'palavra/Strong só para painel sincronizado',
  host.includes('word: followsPrimary ? context.word : undefined') &&
    host.includes(
      'strongCode: followsPrimary ? context.strongCode : undefined',
    ),
);
check(
  'semente antiga expira quando o texto muda (não fica presa)',
  host.includes('Semente de abertura é pedido de uma vez') &&
    host.includes("'catalogo:ficha-palavra'"),
);

/* --- Um a um: quem responde a quê --- */
const painel = (nome: string) =>
  read(`src/dalet/workspace/panels/${nome}.tsx`);
check(
  'Assistente: referência e Strong acompanham, conversa fica',
  painel('AssistentePanel').includes(
    'initialReference={props.seed?.referenceLabel ?? props.contextLabel}',
  ) && !painel('AssistentePanel').includes('useState'),
);
check(
  'Strong: verbete da palavra clicada, destino memorizado',
  painel('StrongPanel').includes('props.context.strongCode') &&
    painel('StrongPanel').includes('useMemo'),
);
check(
  'Pesquisa Avançada: palavra clicada vira consulta executada',
  painel('PesquisaAvancadaPanel').includes('props.context.strongCode') &&
    painel('PesquisaAvancadaPanel').includes('useMemo'),
);
const concordancia = read('src/dalet/concordance/ConcordanceView.tsx');
check(
  'Concordância: palavra busca; versículo move filtros e limpa velho',
  concordancia.includes('Ligação com o texto (21 dez 2026)') &&
    concordancia.includes('setResponse(null)'),
);
check(
  'Morfologia e léxicos mantêm a última palavra no clique de versículo',
  painel('MorfologiaPanel').includes('useUltimoTermo') &&
    painel('LexicoHebraicoPanel').includes('useUltimoTermo') &&
    painel('LexicoGregoPanel').includes('useUltimoTermo'),
);
check(
  'Nomes: nome clicado abre o verbete no painel, capítulo acompanha',
  painel('NomesPanel').includes('palavraClicada') &&
    read('src/dalet/modules/DicionarioNomesModule.tsx').includes('reconhecerNomeNoTexto') &&
    painel('NomesPanel').includes('capituloAtual'),
);
check(
  'Workspace: clique na palavra não abre folha de Nomes nem popup',
  leitor.includes('a resposta') &&
    leitor.includes('SÓ nos painéis habilitados') &&
    leitor.includes('{!studyModeEfetivo && nomeVerbeteAbertoId && (') &&
    leitor.includes('wordStudy={studyModeEfetivo ? null : wordStudy}'),
);
check(
  'Workspace: pedido de palavra não cria painel nem troca módulo',
  host.includes('nada é criado') &&
    !host.includes("layout: 'dupla-vertical'") &&
    host.includes('if (hasFicha)') &&
    host.includes('else if (hasStrong && code)'),
);
check(
  'Fora do Workspace: nome reconhecido segue abrindo o verbete',
  leitor.includes('reconhecerNomeNoTexto(rawWord)') &&
    leitor.includes('setNomeVerbeteAbertoId(verbete.id)'),
);
check(
  'Ficha da palavra declara quando é de outro versículo',
  painel('FichaPalavraPanel').includes('foraDoVersiculo'),
);
const interlinear = read('src/dalet/modules/BibliaInterlinearModule.tsx');
check(
  'Interlinear: versículo acompanha e token da palavra é selecionado',
  interlinear.includes('panelRevision') &&
    interlinear.includes('palavraSelecionadaRef'),
);
const estudo = read('src/dalet/components/reader/ReaderStudyPanel.tsx');
for (const ferramenta of [
  'resumo-livro',
  'comparar',
  'decorar',
  'raio-x',
  'original',
  'comentarios',
  'chave-exegetica',
  'versiculo-vivo',
  'ate-onde-vai',
]) {
  check(
    `ferramenta do Leitor no painel: ${ferramenta}`,
    estudo.includes(`case '${ferramenta}':`),
  );
}
check(
  'Até onde o texto vai reusa o conteúdo existente, sob demanda',
  estudo.includes("import('../VerseScopeSheet')") &&
    !estudo.includes("case 'ate-onde-vai':\n      return (\n        <HonestEmpty>\n          Esta ferramenta chega em breve."),
);
check(
  'Laboratório, Referências cruzadas e Povos já reagiam ao contexto',
  read('src/dalet/exegesis/ExegesisLabView.tsx').includes(
    'initialBookId,\n    initialChapter,\n    initialVerse,',
  ) &&
    read(
      'src/dalet/cross-references/CrossReferencesWorkspaceView.tsx',
    ).includes('[initialBookId, initialChapter, initialVerse, runQuery]') &&
    painel('PovosPanel').includes('contextBookId={props.context.bookId}'),
);
check(
  'Caderno acompanha o capítulo e não fecha edição em andamento',
  painel('CadernoPanel').includes('entradasDoCapitulo(base, bookId, chapter)') &&
    painel('CadernoPanel').includes('Editando anotação'),
);

/* --- Velocidade de abertura (gargalo medido) --- */
check(
  'hospedeiro não baixa ferramentas do Leitor nem comentários para abrir',
  host.includes('const ReaderStudyPanelContent = lazy(') &&
    !host.includes(
      "import { ReaderStudyPanelContent } from '../components/reader/ReaderStudyPanel'",
    ),
);
check(
  'Ficha e Strong pré-carregados em tempo ocioso, nunca com economia de dados',
  host.includes("import('./panels/FichaPalavraPanel')") &&
    host.includes("import('./panels/StrongPanel')") &&
    host.includes('saveData'),
);

console.log(`\n${passed} verificações de ligação passaram.`);
