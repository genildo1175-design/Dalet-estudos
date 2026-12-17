/**
 * Prova do Caderno de Anotações reformulado (17 dez 2026): base
 * única `dalet_caderno_v1`, migração idempotente sem apagar dado
 * antigo, ligação com o texto bíblico e os itens entregues dos
 * dois modos. Roda com `npx tsx scripts/check-caderno.ts`.
 * Tela, voz, lembrete e celular são teste no aparelho dele.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const caderno = await import('../src/dalet/core/cadernoBase');

/* Armazenamento falso com as bases antigas de um usuário real. */
const store = new Map<string, string>([
  ['dalet_study_notes_v1', JSON.stringify([{
    id: 'note-1', title: 'A criação', reference: 'Gênesis 1:1',
    bookId: 'gen', chapter: 1, verse: 1, body: 'No princípio Deus.',
    tags: ['criação'], createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  }])],
  ['dalet_reader_notes_v1', JSON.stringify({
    version: 1, updatedAt: '2026-12-02T10:00:00.000Z',
    data: { 'rom:8:28': { key: 'rom:8:28', reference: 'Romanos 8:28', text: 'Todas as coisas cooperam.', updatedAt: '2026-12-02T10:00:00.000Z' } },
  })],
  ['dalet_reader_highlights_v1', JSON.stringify({
    version: 1, data: { 'sal:23:1': 'gold' },
  })],
  ['dalet_reader_favorites_v1', JSON.stringify({
    version: 1, data: { 'joa:3:16': { bookId: 'joa', chapter: 3, verse: 16, reference: 'João 3:16', createdAt: '2026-12-03T10:00:00.000Z' } },
  })],
  ['dalet_commentary_favorites_v1', JSON.stringify(['henry-gen-1'])],
  ['dalet_commentary_notes:henry-gen-1', JSON.stringify({
    entryId: 'henry-gen-1', noteText: 'Nota sobre Henry.', customPageRef: 'p. 12',
    updatedAt: '2026-12-04T10:00:00.000Z',
  })],
  ['dalet_exegesis_notes:gen:1:1', JSON.stringify({ contexto: 'Criação.' })],
  ['dalet_assistant_saved_studies_v1', JSON.stringify([{
    id: 'study-1', title: 'Estudo de Romanos 8', reference: 'Romanos 8',
    strongCode: '', query: 'Romanos 8', researcherNotes: 'Minha nota.',
    createdAt: '2026-12-05T10:00:00.000Z', updatedAt: '2026-12-05T10:00:00.000Z',
    result: { directSynthesis: 'Síntese.' },
  }])],
  ['dalet_biblioteca_leitura_v1', JSON.stringify({
    'mackintosh-genesis-1': { progresso: 0.5, favorito: true, atualizadoEm: 1 },
    'outro': { progresso: 0.1, favorito: false, atualizadoEm: 1 },
  })],
]);
const storage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  keys: () => [...store.keys()],
};
const legadoAntes = new Map(store);

const base = caderno.carregarCaderno(storage);
check('migração traz nota do caderno antigo', base.entradas.some((e) => e.id === 'legado:nota:note-1'));
check('migração traz anotação de versículo ligada ao texto',
  base.entradas.some((e) => e.id === 'legado:versiculo:rom:8:28' && e.bookId === 'rom' && e.chapter === 8 && e.verse === 28));
check('migração traz destaque e favorito do Leitor',
  base.entradas.some((e) => e.tipo === 'destaque' && e.bookId === 'sal') &&
  base.entradas.some((e) => e.tipo === 'favorito' && e.bookId === 'joa'));
check('migração traz comentários, exegese, estudo salvo e Biblioteca',
  base.entradas.some((e) => e.id === 'legado:comentario-nota:henry-gen-1') &&
  base.entradas.some((e) => e.tipo === 'esboco' && e.bookId === 'gen') &&
  base.entradas.some((e) => e.tipo === 'projeto' && e.titulo === 'Estudo de Romanos 8') &&
  base.entradas.some((e) => e.id === 'legado:biblioteca-favorito:mackintosh-genesis-1') &&
  !base.entradas.some((e) => e.id === 'legado:biblioteca-favorito:outro'));
check('dado antigo preservado: nenhuma chave antiga foi alterada',
  [...legadoAntes].every(([k, v]) => store.get(k) === v));

const totalAntes = base.entradas.length;
const deNovo = caderno.carregarCaderno(storage);
check('migração idempotente: rodar de novo não duplica',
  deNovo.entradas.length === totalAntes &&
  new Set(deNovo.entradas.map((e) => e.id)).size === totalAntes);

/* Edição na tela antiga acompanha; edição no Caderno não é apagada. */
store.set('dalet_reader_notes_v1', JSON.stringify({
  version: 1,
  data: { 'rom:8:28': { key: 'rom:8:28', reference: 'Romanos 8:28', text: 'Texto editado no Leitor.', updatedAt: '2026-12-06T10:00:00.000Z' } },
}));
const acompanhou = caderno.carregarCaderno(storage);
check('anotação editada no Leitor acompanha na base única',
  acompanhou.entradas.find((e) => e.id === 'legado:versiculo:rom:8:28')?.corpo === 'Texto editado no Leitor.');

/* Núcleo dos dois modos sobre a mesma base. */
let trabalho = acompanhou;
const devocional = caderno.criarEntrada({
  tipo: 'devocional', titulo: caderno.CADERNO_MODELOS.devocional.titulo,
  corpo: caderno.CADERNO_MODELOS.devocional.corpo, referencia: 'Salmo 23',
  bookId: 'sal', chapter: 23, tags: ['fé/promessas'], pasta: 'Manhãs', fixado: true,
});
const oracao = caderno.criarEntrada({
  tipo: 'oracao', titulo: 'Pela família', corpo: 'Guardar a casa.',
  extra: { respondidoEm: new Date().toISOString() },
});
const memoria = caderno.criarEntrada({
  tipo: 'memorizacao', titulo: 'Romanos 8:28', referencia: 'Romanos 8:28',
  bookId: 'rom', chapter: 8, verse: 28,
  extra: { frente: 'Romanos 8:28', verso: 'Sabemos que todas as coisas cooperam…' },
});
const projeto = caderno.criarEntrada({ tipo: 'projeto', titulo: 'Série Romanos' });
const esboco = caderno.criarEntrada({
  tipo: 'esboco', titulo: 'Esboço Romanos 8', corpo: caderno.CADERNO_MODELOS.esboco.corpo,
  bookId: 'rom', chapter: 8, projetoId: projeto.id, ligacoes: [memoria.id],
  tarefas: [{ texto: 'Conferir o grego', feita: false }],
});
trabalho = { ...trabalho, entradas: [devocional, oracao, memoria, projeto, esboco, ...trabalho.entradas] };

check('busca simples acha por texto sem acento',
  caderno.buscarEntradas(trabalho, { termo: 'familia' }).some((e) => e.id === oracao.id));
check('busca avançada filtra tipo, pasta, etiqueta em árvore e fixado',
  caderno.buscarEntradas(trabalho, { tipo: 'devocional', pasta: 'Manhãs', etiqueta: 'fé', somenteFixados: true })
    .some((e) => e.id === devocional.id));
check('ligação com o capítulo: Romanos 8 mostra anotação, memorização e esboço',
  caderno.entradasDoCapitulo(trabalho, 'rom', 8).length >= 3);
check('ligação ida e volta entre entradas',
  caderno.retroLigacoes(trabalho, memoria.id).some((e) => e.id === esboco.id));
check('estatísticas contam tipos, palavras e orações respondidas',
  caderno.estatisticasCaderno(trabalho).oracoesRespondidas === 1 &&
  caderno.estatisticasCaderno(trabalho).projetos >= 2);

/* Histórico de versões, lixeira e túmulo de migrado. */
const editado = caderno.atualizarEntrada(devocional, { corpo: 'Corpo novo.' });
check('histórico guarda a versão anterior',
  editado.versoes.length === 1 && editado.versoes[0].corpo.includes('Texto lido'));
const naLixeira = { ...trabalho, entradas: trabalho.entradas.map((e) =>
  e.id === oracao.id ? { ...e, excluidoEm: new Date().toISOString() } : e) };
check('lixeira esconde da lista e aparece na lixeira',
  !caderno.buscarEntradas(naLixeira).some((e) => e.id === oracao.id) &&
  caderno.buscarEntradas(naLixeira, { somenteLixeira: true }).some((e) => e.id === oracao.id));
const semMigrado = {
  ...trabalho,
  entradas: trabalho.entradas.filter((e) => e.id !== 'legado:destaque:sal:23:1'),
  tumulosLegado: ['legado:destaque:sal:23:1'],
};
check('apagar migrado de vez não ressuscita na migração',
  !caderno.migrarLegado(semMigrado, storage).base.entradas
    .some((e) => e.id === 'legado:destaque:sal:23:1'));

/* Exportar/importar sem perder. */
const exportado = caderno.exportarCadernoJSON(trabalho);
const importado = caderno.importarCadernoJSON(caderno.baseVazia(), exportado);
check('exportar e importar JSON traz tudo de volta',
  importado !== null && importado.base.entradas.length === trabalho.entradas.length);
check('importar arquivo estranho é recusado sem alterar',
  caderno.importarCadernoJSON(trabalho, '{"outra":"coisa"}') === null);
check('markdown de memorização traz frente e verso',
  caderno.entradaParaMarkdown(memoria).includes('Frente:') &&
  caderno.entradaParaMarkdown(memoria).includes('Verso:'));

/* Persistência da base e fiação nas telas. */
check('salvar e recarregar mantém a base',
  caderno.salvarCaderno(trabalho, storage) &&
  caderno.carregarCaderno(storage).entradas.length >= trabalho.entradas.length);

const modulo = readFileSync('src/dalet/modules/NotasEstudoModule.tsx', 'utf8');
const editor = readFileSync('src/dalet/notes/CadernoEditor.tsx', 'utf8');
const leitor = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const registro = readFileSync('src/dalet/workspace/workspaceRegistro.ts', 'utf8');
check('tela do Caderno usa a base única e separa Simples de Estudo',
  modulo.includes('carregarCaderno') && modulo.includes('CADERNO_TIPOS_SIMPLES') &&
  modulo.includes('verLixeira') && modulo.includes('Exportar cópia do caderno'));
check('editor tem voz com estado honesto, lembrete, anexos e imagem',
  editor.includes('SpeechRecognition') && editor.includes('não está disponível neste aparelho') &&
  editor.includes('lembreteEm') && editor.includes('compartilharComoImagem') &&
  editor.includes('Histórico de versões'));
check('capítulo do Leitor mostra o caderno ligado e anota sem sair',
  leitor.includes('ReaderCadernoCapitulo'));
check('painel do Workspace registrado no catálogo',
  registro.includes("catalogo:caderno"));


/* ---- Lote seguinte (17 dez 2026): pastas/etiquetas no Simples,
   tabelas, desenho, slides e IA ---- */
const slidesMod = await import('../src/dalet/core/cadernoSlides');

/* Base antiga (sem etiquetas/tabelas/desenhos) continua abrindo. */
const baseAntiga = caderno.sanearBase({
  versao: 1, pastas: ['Cultos'], colecoes: [], tumulosLegado: [], migradoEm: null,
  entradas: [{ id: 'x1', tipo: 'anotacao', titulo: 'Antiga', corpo: 'Texto.' }],
});
check('base antiga sem os campos novos abre sem perder nada',
  baseAntiga.etiquetas.length === 0 && baseAntiga.pastas[0] === 'Cultos' &&
  baseAntiga.entradas[0].tabelas.length === 0 &&
  baseAntiga.entradas[0].desenhos.length === 0);

/* Pastas e etiquetas guardadas mesmo vazias (Simples e Estudo). */
let organizada = {
  ...caderno.baseVazia(), pastas: ['Cultos'], etiquetas: ['fé/promessas'],
};
const guardada = caderno.exportarCadernoJSON(organizada);
const trazida = caderno.importarCadernoJSON(caderno.baseVazia(), guardada);
check('pasta e etiqueta vazias sobrevivem a exportar/importar',
  trazida !== null && trazida.base.pastas.includes('Cultos') &&
  trazida.base.etiquetas.includes('fé/promessas'));

/* Tabelas: inserir, editar, linha/coluna, limites, exportação, busca. */
let tabela = caderno.novaTabela();
tabela = { ...tabela, titulo: 'Comparando' };
tabela = caderno.tabelaDefinirCelula(tabela, 0, 0, 'Tema');
tabela = caderno.tabelaDefinirCelula(tabela, 0, 1, 'Texto');
tabela = caderno.tabelaAdicionarLinha(tabela);
tabela = caderno.tabelaDefinirCelula(tabela, 2, 0, 'Fé');
tabela = caderno.tabelaAdicionarColuna(tabela);
check('tabela cresce em linha e coluna e edita célula',
  tabela.linhas.length === 3 && tabela.linhas[0].length === 3 &&
  tabela.linhas[2][0] === 'Fé');
tabela = caderno.tabelaRemoverColuna(tabela, 2);
tabela = caderno.tabelaRemoverLinha(tabela, 1);
check('tabela remove linha e coluna sem quebrar',
  tabela.linhas.length === 2 && tabela.linhas[0].join('|') === 'Tema|Texto');
let cheia = caderno.novaTabela();
for (let i = 0; i < 40; i += 1) cheia = caderno.tabelaAdicionarLinha(cheia);
for (let i = 0; i < 20; i += 1) cheia = caderno.tabelaAdicionarColuna(cheia);
check('tabela respeita o teto declarado de linhas e colunas',
  cheia.linhas.length === caderno.CADERNO_TABELA_LINHAS_MAX &&
  cheia.linhas[0].length === caderno.CADERNO_TABELA_COLUNAS_MAX);
const comTabela = caderno.criarEntrada({
  tipo: 'esboco', titulo: 'Estudo com tabela', corpo: 'Corpo.',
  tabelas: [tabela],
});
check('tabela entra na exportação em texto (markdown)',
  caderno.entradaParaMarkdown(comTabela).includes('**Comparando**') &&
  caderno.entradaParaMarkdown(comTabela).includes('| Tema | Texto |'));
check('busca acha texto dentro da tabela',
  caderno.buscarEntradas(
    { ...organizada, entradas: [comTabela] }, { termo: 'comparando' },
  ).length === 1);
const tabelaSaneada = caderno.sanearEntrada({
  id: 't', tipo: 'anotacao', titulo: 'T',
  tabelas: [{ id: 'a', titulo: 'X', linhas: [['1'], ['2', '3', '4']] }],
});
check('tabela torta é saneada retangular, sem apagar célula',
  tabelaSaneada !== null && tabelaSaneada.tabelas[0].linhas[0].length === 3 &&
  tabelaSaneada.tabelas[0].linhas[1][2] === '4');

/* Desenho: limite declarado, recusa e exportação como imagem. */
const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';
const comDesenho = caderno.criarEntrada({
  tipo: 'anotacao', titulo: 'Mapa desenhado', corpo: 'Veja o desenho.',
  desenhos: [{ id: 'd1', dados: png1x1, criadoEm: new Date().toISOString() }],
});
check('desenho dentro do limite cabe; acima do limite é recusado',
  caderno.desenhoCabe(caderno.criarEntrada({ tipo: 'anotacao' }), png1x1) &&
  !caderno.desenhoCabe(comDesenho, `data:image/png;base64,${'A'.repeat(caderno.CADERNO_DESENHO_MAX_CHARS)}`) &&
  !caderno.desenhoCabe(
    { ...comDesenho, desenhos: Array(caderno.CADERNO_DESENHOS_MAX).fill(comDesenho.desenhos[0]) },
    png1x1,
  ));
check('desenho entra na exportação como imagem',
  caderno.entradaParaMarkdown(comDesenho).includes(`![Desenho 1 da anotação](${png1x1})`));
const desenhoInvalido = caderno.sanearEntrada({
  id: 'd', tipo: 'anotacao', titulo: 'D',
  desenhos: [{ id: 'x', dados: 'https://exemplo.invalid/x.png', criadoEm: '' }],
});
check('desenho que não é imagem embutida não entra na base',
  desenhoInvalido !== null && desenhoInvalido.desenhos.length === 0);

/* Slides: .pptx de verdade (zip OOXML), capa/seções/tabela/desenho. */
const sermao = caderno.criarEntrada({
  tipo: 'modelo', titulo: 'Sermão da fé', referencia: 'Romanos 8:28',
  extra: { modelo: 'sermao' },
  corpo: 'Introdução:\nDeus trabalha em tudo.\n\n1. A promessa\nTodas as coisas cooperam.\n\nConclusão e apelo:\nEntregue hoje.',
  tabelas: [tabela],
  desenhos: comDesenho.desenhos,
});
const slides = slidesMod.slidesDaEntrada(sermao);
check('slides quebram em capa, seções, tabela e desenho',
  slides[0].titulo === 'Sermão da fé' &&
  slides.some((x) => x.titulo === '1. A promessa') &&
  slides.some((x) => x.titulo === 'Comparando') &&
  slides.some((x) => x.imagem === png1x1));
const pptx = slidesMod.exportarSlidesPptx(sermao);
check('arquivo de slides é um zip (assinatura PK)', pptx[0] === 0x50 && pptx[1] === 0x4b);
/* Lê o zip sem compressão e confere peças e CRC. */
const pecas = new Map<string, Uint8Array>();
{
  const vista = new DataView(pptx.buffer, pptx.byteOffset, pptx.byteLength);
  let pos = 0;
  while (vista.getUint32(pos, true) === 0x04034b50) {
    const crc = vista.getUint32(pos + 14, true);
    const tamanho = vista.getUint32(pos + 18, true);
    const nomeTam = vista.getUint16(pos + 26, true);
    const nome = new TextDecoder().decode(pptx.slice(pos + 30, pos + 30 + nomeTam));
    const dados = pptx.slice(pos + 30 + nomeTam, pos + 30 + nomeTam + tamanho);
    if (slidesMod.crc32(dados) !== crc) throw new Error(`CRC errado em ${nome}`);
    pecas.set(nome, dados);
    pos += 30 + nomeTam + tamanho;
  }
}
const textoPeca = (nome: string) => new TextDecoder().decode(pecas.get(nome));
check('pptx tem as peças OOXML, os slides e a imagem do desenho',
  pecas.has('[Content_Types].xml') && pecas.has('ppt/presentation.xml') &&
  pecas.has('ppt/slides/slide1.xml') && pecas.has('ppt/media/image1.png') &&
  textoPeca('ppt/slides/slide1.xml').includes('Sermão da fé') &&
  textoPeca('[Content_Types].xml').includes('presentationml.slide+xml'));
const projetoSlides = slidesMod.slidesDaEntrada(
  caderno.criarEntrada({ tipo: 'projeto', titulo: 'Série Romanos' }),
  [sermao],
);
check('projeto vira apresentação com as anotações dele',
  projetoSlides[0].titulo === 'Série Romanos' &&
  projetoSlides.some((x) => x.titulo === 'Sermão da fé'));

/* IA do caderno: validação sem chamar provedor nem gastar cota. */
const { handleAiRoute } = await import('../api/_lib/aiHandlers.ts');
const reqIa = (body: unknown) => ({
  method: 'POST', headers: {}, body, ip: 'prova-caderno',
});
const acaoRuim = await handleAiRoute('caderno', reqIa({ acao: 'inventar', texto: 'Oi' }));
const semTexto = await handleAiRoute('caderno', reqIa({ acao: 'resumir', texto: '  ' }));
check('IA do caderno recusa ação desconhecida e texto vazio',
  acaoRuim.status === 400 && semTexto.status === 400);

/* Fiação nas telas do lote. */
check('pastas e etiquetas sempre visíveis, com criar, nos dois modos',
  modulo.includes('Pastas e etiquetas') && modulo.includes('Criar pasta') &&
  modulo.includes('Criar etiqueta') && modulo.includes('mesmo vazia') &&
  modulo.includes('base.etiquetas'));
check('editor do Estudo tem tabela, desenho, IA com selo e slides',
  editor.includes('Inserir tabela') && editor.includes('Desenho livre') &&
  editor.includes('Borracha') && editor.includes('Desfazer') &&
  editor.includes('IA: resumir meu texto') &&
  editor.includes('Aceitar e usar este texto') && editor.includes('Recusar') &&
  editor.includes('Exportar slides (.pptx)') &&
  editor.includes('nunca muda seu texto sozinha'));
const rotaIa = readFileSync('api/caderno/ia.ts', 'utf8');
check('rota da IA do caderno reaproveita o servidor atual',
  rotaIa.includes("handleAiRoute('caderno'"));

/* Correção local de 17 dez 2026 (selo da IA, deslizes, desenho). */
const seloIa = 'Sugestão gerada por IA · não revisada — confira antes de usar.';
check('selo da IA visível antes dos botões, com envio só ao tocar',
  editor.includes(seloIa) &&
  editor.indexOf(seloIa) < editor.indexOf('IA: resumir meu texto') &&
  editor.indexOf(seloIa) < editor.indexOf('IA: organizar em tópicos') &&
  editor.includes('Só quando você toca no botão, o texto desta anotação é enviado'));
check('rótulo do modelo com acento (sermão, célula, esboço)',
  caderno.rotuloModelo('sermao') === 'sermão' &&
  caderno.rotuloModelo('celula') === 'célula' &&
  caderno.rotuloModelo('esboco') === 'esboço exegético' &&
  caderno.rotuloModelo('aula') === 'aula');
const slidesFonte = readFileSync('src/dalet/core/cadernoSlides.ts', 'utf8');
check('nenhuma tela mostra a chave crua do modelo',
  !editor.includes('· ${draft.extra.modelo}') &&
  !modulo.includes('· ${e.extra.modelo}') &&
  !slidesFonte.includes('Modelo: ${entrada.extra.modelo}') &&
  editor.includes('rotuloModelo(draft.extra.modelo)') &&
  modulo.includes('`Modelo: ${rotuloModelo(m)}`'));
check('limite do desenho com espaços garantidos no texto',
  editor.includes('até ${CADERNO_DESENHOS_MAX} desenhos por anotação') &&
  !editor.includes('até {CADERNO_DESENHOS_MAX} desenhos'));
check('desenho proporcional à altura da tela, sem distorcer',
  editor.includes("style={{ width: 'min(100%, 75dvh)' }}") &&
  editor.includes('width={900} height={540}') &&
  editor.includes('max-w-full h-auto touch-none'));

console.log(`\nCaderno: ${passed} verificações verdes.`);
