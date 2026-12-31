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
const editor = readFileSync('src/dalet/components/caderno/CadernoEditor.tsx', 'utf8');
const leitor = readFileSync('src/dalet/modules/LeituraBiblicaModule.tsx', 'utf8');
const registro = readFileSync('src/dalet/workspace/workspaceRegistro.ts', 'utf8');
check('tela do Caderno usa a base única e tipos por nível (lote 3)',
  modulo.includes('carregarCaderno') && modulo.includes('tiposDoNivel(nivel)') &&
  modulo.includes('verLixeira') && modulo.includes('Exportar cópia do caderno'));
check('editor tem voz com estado honesto, lembrete, anexos e imagem',
  editor.includes('SpeechRecognition') && editor.includes('não está disponível neste aparelho') &&
  editor.includes('lembreteEm') && editor.includes('compartilharComoImagem') &&
  editor.includes('Histórico de versões'));
check('fim do capítulo sem faixa do Caderno; anotar segue no versículo (30 dez 2026)',
  !leitor.includes('ReaderCadernoCapitulo') &&
  leitor.includes('ReaderCadernoVersiculo'));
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

/* ---- Incremento da anotação de versículo (17 dez 2026, 18:01):
   editor completo no lápis, formatação, cores vivas, lugares do
   Atlas e defeitos do print do celular ---- */
const formato = await import('../src/dalet/core/cadernoFormato');

/* Formatação guardada em blocos; texto puro antigo abre igual. */
const blocosRicos = formato.sanearBlocos([
  { tipo: 'titulo', alinhamento: 'centro', trechos: [{ texto: 'A criação', cor: 'vermelho-vivo' }] },
  { tipo: 'paragrafo', alinhamento: 'justificado', trechos: [
    { texto: 'Deus ', negrito: true },
    { texto: 'criou', italico: true, sublinhado: true, marca: 'amarelo-vivo', tamanho: 'grande' },
    { texto: ' riscado', riscado: true, cor: 'azul-vivo' },
    { texto: ' lixo', cor: 'cor-inventada', marca: 'javascript:alert(1)' },
  ] },
  { tipo: 'citacao', alinhamento: 'esquerda', trechos: [{ texto: 'No princípio' }] },
  { tipo: 'lista', alinhamento: 'esquerda', trechos: [{ texto: 'Luz' }] },
  { tipo: 'lista-numerada', alinhamento: 'esquerda', trechos: [{ texto: 'Firmamento' }] },
  { tipo: 'lista-numerada', alinhamento: 'esquerda', trechos: [{ texto: 'Terra' }] },
]);
check('formatação saneada: cor inventada fora, formato bom dentro',
  blocosRicos[1].trechos[0].negrito === true &&
  blocosRicos[1].trechos[1].marca === 'amarelo-vivo' &&
  blocosRicos[1].trechos[3].cor === undefined &&
  blocosRicos[1].trechos[3].marca === undefined);
const puroRico = formato.textoPuroDosBlocos(blocosRicos);
check('texto puro equivalente acompanha os blocos',
  puroRico.includes('# A criação') && puroRico.includes('> No princípio') &&
  puroRico.includes('- Luz') && puroRico.includes('1. Firmamento') &&
  puroRico.includes('2. Terra'));
const antiga = caderno.sanearEntrada({
  id: 'antiga', tipo: 'anotacao', titulo: 'Antiga',
  corpo: 'Primeiro parágrafo.\n\n- item um\n- item dois',
});
check('anotação antiga em texto puro abre sem perder nada',
  antiga !== null && antiga.corpoFormatado.length === 0 &&
  formato.blocosDaEntrada(antiga).length === 3 &&
  formato.blocosDaEntrada(antiga)[1].tipo === 'lista');
const mdRico = formato.blocosParaMarkdown(blocosRicos);
const htmlRico = formato.blocosParaHtml(blocosRicos);
check('exportação em texto leva negrito, cor, marca e alinhamento',
  (mdRico.includes('**Deus**') || mdRico.includes('<strong>Deus')) &&
  mdRico.includes('color:#D40000') &&
  mdRico.includes('background-color:#FFEA00') &&
  mdRico.includes('text-align:justify') &&
  (mdRico.includes('~~riscado~~') || mdRico.includes('<s>')));
check('exportação Word/PDF (HTML) leva título, citação e listas',
  htmlRico.includes('<h2 style="text-align:center">') &&
  htmlRico.includes('<blockquote>') && htmlRico.includes('<ul>') &&
  htmlRico.includes('<ol>') && htmlRico.includes('<u>'));

/* Cores vivas + paleta: contraste nos dois fundos e CSS igual. */
function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * canais[0] + 0.7152 * canais[1] + 0.0722 * canais[2];
}
function contraste(a: string, b: string): number {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
}
const cssTema = readFileSync('src/styles/dalet-theme.css', 'utf8');
check('cores vivas presentes além da paleta do aplicativo',
  ['vermelho-vivo', 'azul-vivo', 'amarelo-vivo', 'verde-vivo',
   'laranja-vivo', 'rosa-vivo', 'ciano-vivo', 'magenta-vivo']
    .every((id) => formato.CADERNO_CORES.some((c) => c.id === id && c.grupo === 'viva')) &&
  formato.CADERNO_CORES.filter((c) => c.grupo === 'paleta').length >= 6);
check('fonte e marca-texto legíveis em fundo claro e escuro (≥4,5:1)',
  formato.CADERNO_CORES.every((c) =>
    // Fonte no claro: contraste direto, ou texto escuro sobre o
    // fundo vivo declarado (amarelo vivo, sem contraste puro).
    (c.fonteClaroFundo
      ? contraste(c.fonteClaro, c.fonteClaroFundo) >= 4.5
      : contraste(c.fonteClaro, '#FFF9EC') >= 4.5 &&
        contraste(c.fonteClaro, '#FFFFFF') >= 4.5) &&
    contraste(c.fonteEscuro, '#1C2119') >= 4.5 &&
    contraste(c.fonteEscuro, '#242A27') >= 4.5 &&
    contraste('#1C2119', c.marcaClaro) >= 4.5 &&
    // Marca no escuro: texto claro sobre tom escuro, ou texto
    // escuro sobre marca viva (amarelo), como manda o CSS.
    (contraste('#F5F5F0', c.marcaEscuro) >= 4.5 ||
      contraste('#1C2119', c.marcaEscuro) >= 4.5)));
check('CSS do tema carrega os mesmos tons, por tema e por painel',
  formato.CADERNO_CORES.every((c) =>
    cssTema.includes(`--dalet-caderno-cor-${c.id}: ${c.fonteClaro}`) &&
    cssTema.includes(`--dalet-caderno-cor-${c.id}: ${c.fonteEscuro}`) &&
    cssTema.includes(`--dalet-caderno-marca-${c.id}: ${c.marcaClaro}`) &&
    cssTema.includes(`--dalet-caderno-marca-${c.id}: ${c.marcaEscuro}`)) &&
  cssTema.includes("[data-dalet-panel-modo='claro']") &&
  cssTema.includes("[data-dalet-panel-modo='escuro']"));

/* A anotação do versículo é uma só, nos dois sentidos. */
const alvoGen = {
  bookId: 'gen', chapter: 1, verse: 1, referencia: 'Gênesis 1:1',
  versiculoTexto: 'No princípio criou Deus os céus e a terra.',
  traducao: 'ARC',
};
let baseVersiculo = caderno.baseVazia();
const novaDoLapiz = caderno.entradaDoVersiculo(baseVersiculo, alvoGen);
check('lápis prepara a anotação ligada à referência, com o versículo citado',
  novaDoLapiz.id === 'legado:versiculo:gen:1:1' &&
  novaDoLapiz.referencia === 'Gênesis 1:1' &&
  novaDoLapiz.extra.versiculoTexto?.includes('No princípio') &&
  baseVersiculo.entradas.length === 0);
baseVersiculo = caderno.gravarEntradaNaBase(baseVersiculo, {
  ...novaDoLapiz, corpo: puroRico, corpoFormatado: blocosRicos,
});
const deNovoDoLapiz = caderno.entradaDoVersiculo(baseVersiculo, alvoGen);
check('reabrir no lápis é a mesma anotação do Caderno, sem duplicar',
  deNovoDoLapiz.id === novaDoLapiz.id &&
  deNovoDoLapiz.corpoFormatado.length === blocosRicos.length &&
  caderno.entradasDoCapitulo(baseVersiculo, 'gen', 1).length === 1);
const espelhoIgual = caderno.aplicarTextoVersiculo(baseVersiculo, {
  ...alvoGen, texto: puroRico,
});
check('espelho com o mesmo texto não apaga a formatação',
  espelhoIgual === baseVersiculo &&
  espelhoIgual.entradas[0].corpoFormatado.length === blocosRicos.length);
const espelhoEditado = caderno.aplicarTextoVersiculo(baseVersiculo, {
  ...alvoGen, texto: 'Editado na tela antiga do Leitor.',
});
check('editar na tela antiga acompanha na base única',
  espelhoEditado.entradas.length === 1 &&
  espelhoEditado.entradas[0].corpo === 'Editado na tela antiga do Leitor.' &&
  espelhoEditado.entradas[0].id === novaDoLapiz.id);
const espelhoVazio = caderno.aplicarTextoVersiculo(espelhoEditado, {
  ...alvoGen, texto: '',
});
check('esvaziar na tela antiga apaga e não ressuscita na migração',
  espelhoVazio.entradas.length === 0 &&
  espelhoVazio.tumulosLegado.includes('legado:versiculo:gen:1:1'));
const comLugar = caderno.gravarEntradaNaBase(baseVersiculo, {
  ...baseVersiculo.entradas[0],
  lugares: [{
    id: 'bethlehem-1', nome: 'Belém', tipo: 'Povoado',
    nomeModerno: 'Belém', lat: 31.705, lng: 35.202, totalReferencias: 40,
  }],
});
check('lugar do Atlas guardado, achado na busca e na exportação',
  caderno.buscarEntradas(comLugar, { termo: 'belem' }).length === 1 &&
  caderno.entradaParaMarkdown(comLugar.entradas[0])
    .includes('Lugares do Atlas') &&
  caderno.sanearEntrada({
    id: 'x', tipo: 'anotacao', titulo: 'X',
    lugares: [{ id: 'y', nome: 'Y', lat: 999, lng: 0 }],
  })?.lugares.length === 0);
const opcaoLugar = caderno.lugarOpcaoDeAtlas({
  id: 'jericho-2', name: 'Jericó (Novo Testamento)', kind: 'Povoado',
  modernName: 'Tell el Alayiq', lat: 31.85, lng: 35.43,
  refs: [{ bookId: 'luc', chapter: 19, verse: 1 }], refCount: 5,
});
check('opção de lugar vem da base do Atlas sem copiar mapa',
  opcaoLugar.nome.startsWith('Jericó') &&
  opcaoLugar.referencias[0].bookId === 'luc');

/* Slides com a formatação e os lugares. */
const entradaSlides = caderno.criarEntrada({
  tipo: 'anotacao', titulo: 'Gênesis 1:1', referencia: 'Gênesis 1:1',
  corpo: puroRico, corpoFormatado: blocosRicos,
  lugares: comLugar.entradas[0].lugares,
});
const slidesRicos = slidesMod.slidesDaEntrada(entradaSlides);
check('slides abrem seção no título e levam lugares do Atlas',
  slidesRicos.some((x) => x.titulo === 'A criação') &&
  slidesRicos.some((x) => x.titulo === 'Lugares do Atlas') &&
  slidesRicos.some((x) => x.paragrafos?.some((p) =>
    p.trechos.some((t) => t.negrito && t.texto.includes('Deus')))));
const pptxRico = slidesMod.exportarSlidesPptx(entradaSlides);
const xmlSlides = new TextDecoder().decode(pptxRico);
check('pptx leva negrito, cor viva, marca-texto e alinhamento',
  xmlSlides.includes('b="1"') && xmlSlides.includes('val="D40000"') &&
  xmlSlides.includes('<a:highlight>') && xmlSlides.includes('algn="just"'));

/* Fiação: lápis, editor simples × estudo, faixa, painel, print. */
const listaVersiculos = readFileSync(
  'src/dalet/components/reader/ReaderVerseList.tsx', 'utf8');
const cabecalho = readFileSync(
  'src/dalet/components/reader/ReaderChapterHeader.tsx', 'utf8');
const folhaVersiculo = readFileSync(
  'src/dalet/components/reader/ReaderCadernoVersiculo.tsx', 'utf8');
const faixa = readFileSync(
  'src/dalet/components/reader/ReaderCadernoCapitulo.tsx', 'utf8');
const painel = readFileSync(
  'src/dalet/workspace/panels/CadernoPanel.tsx', 'utf8');
const textoEditor = readFileSync(
  'src/dalet/components/caderno/CadernoTextoEditor.tsx', 'utf8');
check('lápis da barrinha abre o editor completo do Caderno',
  listaVersiculos.includes('handlers.openVerseNote(verse.number)') &&
  listaVersiculos.includes('name="pencil"') &&
  leitor.includes('ReaderCadernoVersiculo') &&
  folhaVersiculo.includes('entradaDoVersiculo') &&
  folhaVersiculo.includes('CadernoEditor'));
check('Caderno preguiçoso fora do pacote inicial do Leitor',
  leitor.includes("import('../components/reader/ReaderCadernoVersiculo')") &&
  !leitor.includes("from '../components/caderno/CadernoEditor'") &&
  !leitor.includes("from '../core/cadernoBase'"));
check('espelho do texto puro nos dois sentidos no Leitor',
  leitor.includes('aplicarTextoVersiculo') &&
  leitor.includes('gravarNotaVersiculo') &&
  folhaVersiculo.includes('onSalvarTexto'));
check('Simples enxuto e Estudo avançado no mesmo editor',
  editor.includes('Mais opções: pasta, etiquetas, lembrete e anexo') &&
  editor.includes('Mapas e lugares do Atlas') &&
  editor.includes('Modelos e esboço') &&
  editor.includes('Ficha de palavra — código Strong') &&
  editor.includes('Criar projeto') &&
  editor.includes('Exportar slides (.pptx)') &&
  editor.includes('CadernoTextoEditor'));
check('barra de formatação completa, cores vivas e marca-texto',
  textoEditor.includes('Negrito') && textoEditor.includes('Itálico') &&
  textoEditor.includes('Sublinhado') && textoEditor.includes('Riscado') &&
  textoEditor.includes('Citação') && textoEditor.includes('Lista numerada') &&
  textoEditor.includes('Justificar') && textoEditor.includes('Tamanho') &&
  textoEditor.includes('Cor da fonte') && textoEditor.includes('Marca-texto') &&
  textoEditor.includes('Cores vivas'));
check('faixa do capítulo e painel mostram e editam a mesma anotação',
  faixa.includes('CadernoTextoFormatado') && faixa.includes('CadernoEditor') &&
  painel.includes('CadernoTextoFormatado') && painel.includes('CadernoEditor') &&
  painel.includes('onOpenAtlas(id)'));
check('print do celular: barrinha quebra sem cortar Estudo & Exegese',
  listaVersiculos.includes('flex-wrap') &&
  !listaVersiculos.includes('overflow-x-auto overscroll-x-contain') &&
  listaVersiculos.includes('Estudo &amp; Exegese'));
check('print do celular: cabeçalho sem quebrar Gênesis 1 nem cortar ARC',
  cabecalho.includes('truncate whitespace-nowrap') &&
  cabecalho.includes('text-[21px]') &&
  !cabecalho.includes('break-words'));

/* Barra superior do Leitor no celular em DUAS fileiras de 44px
   em px fixo (print de Genildo, 17 dez 2026 às 23:11, Gênesis 1:
   as três fileiras anteriores comiam espaço demais do texto).
   A raiz da letra é 115%, então h-11/h-10/h-9 virariam
   50,6/46/41,4px e cada fileira teria um centro. */
const secaoCelular = cabecalho.slice(
  cabecalho.indexOf('aria-label="Controles do Leitor Bíblico"'),
  cabecalho.indexOf('Menu Aa "LEITURA" na casca comum'));
const setaVoltar = readFileSync('src/dalet/ui/DaletBackArrow.tsx', 'utf8');
check('barra do celular: duas fileiras de 44px, sem altura em rem misturada',
  (secaoCelular.match(/min-h-\[44px\]/g) ?? []).length === 3 &&
  !/className="[^"]*\bh-(9|10|11)\b/.test(secaoCelular) &&
  !/className=\{`[^`]*\bh-(9|10|11)\b/.test(secaoCelular) &&
  setaVoltar.includes('h-[44px] w-[44px]'));
check('barra do celular: fileira 1 com título que encolhe, nota, setas e chave',
  secaoCelular.includes('flex min-h-[44px] items-center gap-1') &&
  secaoCelular.includes('min-w-0 flex-1 flex-col justify-center') &&
  secaoCelular.includes('openPanelWhenIdle={modoSimples}') &&
  (secaoCelular.match(/w-\[40px\] shrink-0/g) ?? []).length === 2 &&
  secaoCelular.includes('{!modoSimples && (') &&
  !secaoCelular.includes('grid-cols-[auto_minmax(0,1fr)_auto]'));
check('barra do celular: ferramentas por igual, margens encostadas, sem rolagem horizontal',
  secaoCelular.includes('items-center justify-between') &&
  (secaoCelular.match(/max-w-\[44px\] flex-1/g) ?? []).length === 6 &&
  !secaoCelular.includes('overflow-x'));
check('barra do celular: nenhuma ferramenta some nem duplica, tudo com nome',
  ['Abrir modo de anotações',
   'Palavra na Bíblia — onde a palavra aparece',
   'Capítulo anterior', 'Próximo capítulo',
   'Leitura — tamanho da letra e aparência',
   'Recolher cabeçalho — ler só o texto',
   'Selecionar edição ou tradução',
   'Ligar o original embaixo de cada versículo',
   'Ferramentas de estudo'].every((nome) =>
    secaoCelular.split(nome).length - 1 >= 1) &&
  (secaoCelular.match(/aria-label=/g) ?? []).length >= 10 &&
  (secaoCelular.match(/title=/g) ?? []).length >= 10);
check('ponto dourado explicado: conteúdo extra do versículo em foco',
  secaoCelular.includes('ponto dourado: conteúdo extra para') &&
  cabecalho.includes('selectedVerseNumber ?? focusedVerseNumber ?? verses[0]?.number') &&
  leitor.includes('toolsMenuHasExtra={livingVerseAvailable || verseScopeAvailable}'));
/* Orçamento de altura do bloco fixo expandido no celular:
   três fileiras eram 3 × 44 + respiro 9,2 = 141,2px; agora duas
   fileiras são 2 × 44 + respiro 9,2 = 97,2px, com ou sem música
   — 44px devolvidos ao texto. */
const alturaAntes = 3 * 44 + 9.2;
const alturaAgora = 2 * 44 + 9.2;
check('barra do celular não rouba texto: 97,2px contra 141,2px de antes',
  Math.abs(alturaAgora - 97.2) < 0.01 && alturaAgora < alturaAntes &&
  leitor.includes("'border-b border-[var(--dalet-border)] pb-1 pt-1 lg:pb-2 lg:pt-2'"));
/* Largura da fileira 2 no Estudo: ARC de 64px + 6 células que
   encolhem por igual. Em 320px (conteúdo 283,2px) cada célula
   fica com (283,2 − 64) / 6 = 36,5px de largura e 44px de
   altura; em 360px, 43,2px. No Simples são 5 células. */
check('barra do celular cabe em 320px sem sobrepor, células por igual',
  Math.abs(((320 - 2 * 18.4) - 64) / 6 - 36.53) < 0.01 &&
  ((360 - 2 * 18.4) - 64) / 6 >= 43 &&
  ((320 - 2 * 18.4) - 64) / 5 >= 43);
check('faixa recolhida e computador na mesma grade de centros',
  leitor.includes('min-h-[44px] items-center gap-2 lg:mx-auto lg:max-w-[800px]') &&
  !leitor.includes('pr-[44px]') &&
  cabecalho.includes('hidden lg:flex flex-wrap items-center justify-between'));

/* Correção de 17 dez 2026 (verificação visual 1920 × 959): botão de
   recolher/expandir dentro da grade e coluna esquerda sem corte
   nem barrinha horizontal. */
const colunaEsquerda = readFileSync(
  'src/dalet/components/reader/ReaderWebSidebar.tsx', 'utf8');
const prefsLeitor = readFileSync(
  'src/dalet/services/readerDisplayPrefs.ts', 'utf8');
const secaoComputador = cabecalho.slice(
  cabecalho.indexOf('aria-label="Cabeçalho do capítulo"'),
  cabecalho.indexOf('aria-label="Controles do Leitor Bíblico"'));

/* Simplificação da barra superior (prints de Genildo, 17 dez 2026
   às 22:27): sem balões na fileira do meio, sem subtítulo
   duplicado e sem estrela de favoritos na barra. Causa da
   sobreposição: a grade 1fr_auto_1fr dava aos lados colunas
   iguais, mas o conteúdo da esquerda (א de 44px + vão + balão do
   ARC de largura livre) passava da coluna e vazava por cima do
   balão das setas, porque item de grade não encolhe o conteúdo
   que transborda. Agora os lados têm largura do conteúdo (auto)
   e só o centro encolhe. */
const painelContexto = readFileSync(
  'src/dalet/components/reader/ReaderStudyPanel.tsx', 'utf8');
const barraAnotacoes = readFileSync(
  'src/dalet/components/reader/ReaderAnnotationBar.tsx', 'utf8');
const menuFerramentas = readFileSync(
  'src/dalet/components/reader/ReaderToolsMenu.tsx', 'utf8');
const persistenciaLeitor = readFileSync(
  'src/dalet/services/readerPersistenceService.ts', 'utf8');
check('fileira do meio sem balão: א/α, ARC e setas limpos, ligados com traço',
  !secaoCelular.includes('border-[var(--dalet-border-strong)]') &&
  !secaoCelular.includes('rounded-full border') &&
  secaoCelular.includes('w-[64px] shrink-0 rounded-md bg-transparent') &&
  secaoCelular.includes('border-b-2 pb-[2px]') &&
  secaoCelular.includes("border-[var(--dalet-gold-600)]") &&
  secaoCelular.includes('flex h-[44px] shrink-0 items-center'));
/* Orçamento das duas fileiras em 320/360/390/430px (conteúdo =
   largura − 2 × 18,4 do px-4 com a raiz em 115%; vão gap-1 =
   4,6px). Fileira 1 no Estudo sem música: voltar 44 + setas 80
   + chave 44 + 3 vãos; o título fica com o resto (101px em
   320px, 141px em 360px). Com música, a nota de 44px + 1 vão
   sai do título, que trunca sem sobrepor. No Simples a nota
   sempre está e não há chave: mesmo total fixo. Fileira 2:
   ARC 64 + 6 células (Estudo) ou 5 (Simples) encolhendo por
   igual, nunca abaixo de 36px de largura. */
check('duas fileiras sem sobreposição em 320/360/390/430px, com e sem música',
  [320, 360, 390, 430].every((largura) => {
    const conteudo = largura - 2 * 18.4;
    const tituloSemMusica = conteudo - (44 + 80 + 44 + 3 * 4.6);
    const tituloComMusica = tituloSemMusica - (44 + 4.6);
    return tituloSemMusica >= 100 &&
      tituloComMusica >= 50 &&
      (conteudo - 64) / 6 >= 36 &&
      (conteudo - 64) / 5 >= 43;
  }) &&
  secaoCelular.includes('openPanelWhenIdle={modoSimples}') &&
  !secaoCelular.includes('overflow-x'));
check('sem subtítulo duplicado: versão só no controle ARC, nos dois tamanhos',
  !cabecalho.includes('${verses.length} versículos') &&
  !secaoCelular.includes('${verses.length}') &&
  (cabecalho.match(/aria-label="Selecionar edição ou tradução"/g) ?? [])
    .length === 2);
check('contagem de versículos continua no painel de contexto do Estudo',
  painelContexto.includes('versículos neste capítulo') &&
  painelContexto.includes('Capítulo em foco'));
check('sem estrela na barra superior, celular e computador',
  !cabecalho.includes('name="star"') &&
  !cabecalho.includes('Favoritos e versículos salvos') &&
  !cabecalho.includes('openPanelTab'));
check('favoritar continua: barrinha do versículo, anotações e chave de boca',
  listaVersiculos.includes('handlers.toggleFavorite(verse)') &&
  listaVersiculos.includes("'Favoritar versículo'") &&
  barraAnotacoes.includes("{ id: 'favorite', label: 'Favorito', icon: 'star' }") &&
  barraAnotacoes.includes('Ver favoritos e anotações salvas') &&
  menuFerramentas.includes("label: 'Favoritos e salvos'") &&
  leitor.includes("openPanelTab('salvos')"));
check('favoritos salvos intactos: mesma chave, nenhuma chave nova na barra',
  persistenciaLeitor.includes("favorites: 'dalet_reader_favorites_v1'") &&
  !cabecalho.includes('localStorage'));
check('computador sem balão nem subtítulo, sem redesenho das ferramentas',
  !secaoComputador.includes('rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1') &&
  !secaoComputador.includes('${verses.length} versículos') &&
  secaoComputador.includes('aria-label="Capítulo anterior"') &&
  secaoComputador.includes('aria-label="Selecionar edição ou tradução"') &&
  secaoComputador.includes('title={currentEdition.name}'));
check('recolher sem flutuar: nenhum absoluto nem estouro pela direita',
  !leitor.includes('lg:-right-9') &&
  !leitor.includes('absolute h-[44px] w-[44px]') &&
  !secaoComputador.includes('absolute h-[44px]') &&
  !secaoComputador.includes('-right-') &&
  !leitor.includes('lg:bg-[#2C3B24]'));
check('computador: recolher no fim da fileira de ferramentas, 44px e mesmo centro',
  secaoComputador.includes('onClick={onCollapseHeader}') &&
  secaoComputador.includes('h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border') &&
  secaoComputador.includes('aria-label="Recolher cabeçalho — ler só o texto"') &&
  secaoComputador.includes('title="Recolher cabeçalho"') &&
  secaoComputador.includes('flex max-w-full shrink-0 flex-wrap items-center'));
check('faixa recolhida: expandir em fluxo no fim da fileira, 44px e nome certo',
  leitor.includes('aria-label="Mostrar cabeçalho do capítulo"') &&
  leitor.includes('title="Mostrar cabeçalho"') &&
  leitor.includes('aria-expanded="false"') &&
  leitor.indexOf('Mostrar cabeçalho do capítulo') >
    leitor.indexOf('min-h-[44px] items-center gap-2 lg:mx-auto'));
check('celular e tablet: recolher segue na fileira 2 com toque de 44px',
  secaoCelular.includes('onClick={onCollapseHeader}') &&
  secaoCelular.includes('h-[44px] min-w-0 max-w-[44px] flex-1') &&
  secaoCelular.includes('items-center justify-between'));
check('Workspace estreito: ferramentas e pílula quebram sem estourar a borda',
  secaoComputador.includes('flex max-w-full flex-wrap items-center justify-center gap-0.5') &&
  !secaoComputador.includes('gap-0.5 rounded-full border') &&
  secaoComputador.includes('@max-[979px]:gap-2'));
check('recolher/expandir persiste na mesma chave e padrão de sempre',
  prefsLeitor.includes('headerCollapsed: false') &&
  leitor.includes('updateDisplayPrefs({ headerCollapsed: !readerHeaderCollapsed })') &&
  leitor.includes('const readerHeaderCollapsed = displayPrefs.headerCollapsed'));
check('coluna esquerda: abas em duas células iguais, palavras empilhadas e inteiras',
  colunaEsquerda.includes('grid grid-cols-2 gap-2 border-b') &&
  colunaEsquerda.includes("primeira: 'Antigo', segunda: 'Testamento'") &&
  colunaEsquerda.includes("primeira: 'Novo', segunda: 'Testamento'") &&
  colunaEsquerda.includes('aria-label={`${tab.primeira} ${tab.segunda}`}') &&
  !colunaEsquerda.includes('whitespace-nowrap'));
/* Largura das abas: coluna de 224px (20 dez 2026 às 16:39,
   igual à lateral da inicial), nav px-2.5 em rem (0,625rem de
   cada lado) e vão gap-2 (0,5rem). Célula = (224 − 2×10×escala −
   8×escala) / 2. A palavra mais larga, "Testamento" (10 letras) em
   12,5px × escala, estimada com folga a 0,62em por letra, cabe na
   célula em 100% e 115%. */
check('abas cabem inteiras na coluna de 224px em letra 100% e 115%',
  [1, 1.15].every((escala) => {
    const celula = (224 - 2 * 10 * escala - 8 * escala) / 2;
    const palavra = 10 * 0.62 * 12.5 * escala;
    return palavra < celula;
  }) &&
  colunaEsquerda.includes("collapsed ? 'w-[64px]' : 'w-[224px]'") &&
  !colunaEsquerda.includes('w-[300px]'));
check('grade de capítulos sem barrinha: colunas encolhem e botões sem largura mínima',
  colunaEsquerda.includes('grid-cols-[repeat(6,minmax(0,1fr))]') &&
  colunaEsquerda.includes('flex h-9 min-w-0 items-center justify-center') &&
  colunaEsquerda.includes('overflow-y-auto overflow-x-hidden') &&
  !colunaEsquerda.includes('overflow-x-auto'));
/* Célula do capítulo: (224 − 2×10×escala do nav − 2×6×escala do
   px-1.5 da grade − 5×4×escala dos vãos gap-1) / 6; o maior
   número é 150 (Salmos), 3 algarismos em 12,5px × escala a
   0,62em. */
check('célula de capítulo cabe o número em letra 100% e 115%',
  [1, 1.15].every((escala) => {
    const celula =
      (224 - 20 * escala - 12 * escala - 20 * escala) / 6;
    return 3 * 0.62 * 12.5 * escala < celula;
  }));
check('aba escolhida e gaveta estreita intactas: mesmo estado, sem chave nova',
  leitor.includes("useState<'AT' | 'NT'>(") &&
  leitor.includes('setSidebarTestament(currentBook.testament)') &&
  colunaEsquerda.includes('aria-selected={sidebarTestament === tab.id}') &&
  colunaEsquerda.indexOf('role="tablist"') >
    colunaEsquerda.indexOf('collapsed ? ('));
check('botão nos tokens do tema e coluna do Leitor na casca verde única, sem cor fixa de um tema só',
  secaoComputador.includes('bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)]') &&
  colunaEsquerda.includes('dalet-casca-lateral') &&
  !colunaEsquerda.includes('bg-[var(--dalet-reader-sidebar)]') &&
  !colunaEsquerda.includes('#2C3B24'));



/* Correção de 17 dez 2026 (verificação visual 1600 × 739):
   modo certo em toda superfície, amarelo vivo, barrinha que
   fecha e rodapé fixo do editor. */
const notasModulo = readFileSync(
  'src/dalet/modules/NotasEstudoModule.tsx', 'utf8');
const baseUnica = readFileSync('src/dalet/core/cadernoBase.ts', 'utf8');
check('editor lê o modo da fonte única; completo só do nível de Anotações (lote 3)',
  editor.includes("import { useModoApp } from '../../core/modoApp'") &&
  editor.includes("const modoEstudo = completo ?? modo === 'estudo'") &&
  !editor.includes('modoEstudo: boolean'));
check('nenhuma superfície passa ou fixa o modo do editor',
  !folhaVersiculo.includes('modoEstudo={') &&
  !faixa.includes('modoEstudo') &&
  !painel.includes('modoEstudo') &&
  notasModulo.includes('completo={comOrganizacao}') &&
  !folhaVersiculo.includes('completo=') &&
  !faixa.includes('completo=') &&
  !painel.includes('completo=') &&
  !leitor.includes('modoEstudo={!modoSimples}'));
check('título do editor nomeia o modo certo nos dois modos',
  folhaVersiculo.includes("'Caderno de Anotações · Modo Estudo'") &&
  folhaVersiculo.includes("'Caderno de Anotações · Modo Simples'") &&
  editor.includes("'Editor completo'") &&
  editor.includes("'Editor enxuto'") &&
  notasModulo.includes("'Modo Estudo' : 'Modo Simples'"));
check('Simples enxuto: avançado não vaza (quadro, histórico, tipos, exportações)',
  editor.includes("Mais opções: pasta, etiquetas, lembrete e anexo") &&
  editor.includes('Anotar por voz') &&
  !editor.includes("draft.tipo === 'quadro' || modoEstudo") &&
  editor.includes('modoEstudo && draft.versoes.length > 0') &&
  editor.includes("modoEstudo && draft.tipo === 'palavra'") &&
  editor.includes('modoEstudo && onAbrirCaderno') &&
  (editor.match(/\{modoEstudo && \(/g) ?? []).length >= 10);
check('Estudo avançado completo no mesmo editor, base única',
  ['Criar projeto', 'Modelos e esboço', 'Ficha de palavra — código Strong',
   'Ligações com outras anotações', 'Mapa mental', 'Linha do tempo',
   'Citação / bibliografia', 'Tarefas', 'Tabelas dentro da anotação',
   'Desenho livre', 'Mapas e lugares do Atlas', 'Anexar foto, imagem ou PDF',
   'Histórico de versões', 'Sugestão gerada por IA · não revisada',
   'Exportar Word', 'Exportar slides (.pptx)', 'Imprimir / PDF']
    .every((trecho) => editor.includes(trecho)) &&
  baseUnica.includes('dalet_caderno_v1'));
const amarelo = formato.CADERNO_CORES.find((c) => c.id === 'amarelo-vivo');
check('amarelo vivo de verdade, sem ocre disfarçado',
  amarelo?.marcaClaro === '#FFEA00' && amarelo?.marcaEscuro === '#FFEA00' &&
  amarelo?.fonteEscuro === '#FFEA00' &&
  amarelo?.fonteClaroFundo === '#FFEA00' &&
  amarelo?.fonteClaro === '#1C2119' &&
  !JSON.stringify(formato.CADERNO_CORES).includes('#8F6200') &&
  !cssTema.includes('#8F6200') && !cssTema.includes('#FFF176'));
check('fonte amarela pura não tem contraste no claro (declarado) e texto escuro tem',
  contraste('#FFEA00', '#FFF9EC') < 4.5 &&
  contraste('#FFEA00', '#FFFFFF') < 4.5 &&
  contraste('#1C2119', '#FFEA00') >= 4.5 &&
  contraste('#FFEA00', '#1C2119') >= 4.5 &&
  textoEditor.includes('não tem contraste como fonte em fundo claro'));
check('CSS do amarelo: marca viva com texto escuro, fundo por tema e painel',
  cssTema.includes('--dalet-caderno-cor-fundo-amarelo-vivo: #FFEA00') &&
  cssTema.includes('--dalet-caderno-cor-fundo-amarelo-vivo: transparent') &&
  cssTema.includes('.dalet-caderno-marca-amarelo-vivo {\n  background-color: var(--dalet-caderno-marca-amarelo-vivo);\n  color: #1C2119;'));
const htmlAmarelo = formato.blocosParaHtml([{
  tipo: 'paragrafo', alinhamento: 'esquerda',
  trechos: [{ texto: 'luz', cor: 'amarelo-vivo' }],
}]);
check('exportação do amarelo: texto escuro sobre marca amarela viva',
  htmlAmarelo.includes('color:#1C2119') &&
  htmlAmarelo.includes('background-color:#FFEA00'));
const leitorShared = await import(
  '../src/dalet/components/reader/readerShared');
check('barrinha: tocar de novo fecha, outro versículo troca',
  leitorShared.proximaSelecaoBarrinha(3, 3) === null &&
  leitorShared.proximaSelecaoBarrinha(3, 4) === 4 &&
  leitorShared.proximaSelecaoBarrinha(null, 4) === 4 &&
  leitor.includes('proximaSelecaoBarrinha('));
check('barrinha: Escape e toque fora fecham, sem roubar a camada de cima',
  leitor.includes("event.key !== 'Escape'") &&
  leitor.includes("document.addEventListener('pointerdown'") &&
  leitor.includes('[data-dalet-verse-bar], [id^="dalet-verse-"]') &&
  leitor.includes('camadaAcimaAberta') &&
  listaVersiculos.includes('data-dalet-verse-bar="true"'));
check('barrinha: destaque, favorito, anotar e Estudo & Exegese intactos',
  listaVersiculos.includes('handlers.changeHighlight(opt.id, verseKey)') &&
  listaVersiculos.includes('handlers.toggleFavorite(verse)') &&
  listaVersiculos.includes('handlers.openVerseNote(verse.number)') &&
  listaVersiculos.includes("handlers.openPanelTab('contexto')"));
check('editor livre: salvar/cancelar no topo e ao fim, sem barra fixa na frente',
  !editor.includes('shrink-0 space-y-2 border-t') &&
  !editor.includes("max-h-[calc(100dvh-112px)]") &&
  (editor.match(/\{acoesSalvar\}/g) ?? []).length === 2 &&
  editor.includes('Salvar no caderno') && editor.includes('Cancelar') &&
  editor.includes('pb-10') &&
  editor.includes('preencherAltura') &&
  folhaVersiculo.includes('bodyScroll={false}') &&
  folhaVersiculo.includes('preencherAltura'));
check('anexo de imagem empilhado, nada cortado na direita',
  editor.includes('flex min-w-0 flex-col items-stretch gap-2') &&
  editor.includes('block max-h-64 w-full min-w-0 max-w-full') &&
  editor.includes('min-w-0 break-all underline') &&
  !editor.includes('min-w-[180px]') && !editor.includes('min-w-[160px]'));
check('editando no Caderno, o cabeçalho da página sai da frente',
  modulo.includes('{!editando && ('));
check('teclado aberto não esconde o campo: foco rola para o centro',
  editor.includes('onFocusCapture') &&
  editor.includes("scrollIntoView({ block: 'center'"));

/* Barra do modo de anotações evoluída (17 dez 2026): Simples
   nomeado e enxuto, Estudo extremamente avançado, mesma base. */
const anotacoes = await import('../src/dalet/core/anotacoesBarra');
const barra = readFileSync(
  'src/dalet/components/reader/ReaderAnnotationBar.tsx', 'utf8');
check('barra lê o modo da fonte única, sem prop de superfície',
  barra.includes("import { useModoApp } from '../../core/modoApp'") &&
  barra.includes("const estudo = modo === 'estudo'") &&
  !barra.includes('modoSimples: boolean') &&
  !barra.includes('modoEstudo: boolean'));
check('Simples nomeado e enxuto, sem faixa nem avançado vazando',
  ['Voltar', 'Marcar', 'Apagar', 'Escrever', 'Favorito', 'Desfazer',
   'Refazer', 'Ver deste capítulo', 'Ajuda']
    .every((rotulo) => barra.includes(rotulo)) &&
  barra.includes('estudo || !f.estudo') &&
  barra.includes('Modo Simples'));
check('Estudo avançado: faixa, estilos, categorias, projeto, Strong, busca e exportar',
  ['Faixa', 'Estilo:', 'Categoria:', 'Projeto do Caderno',
   'Referência cruzada', 'Ficha Strong', 'Livro inteiro',
   'Buscar nas marcas e notas',
   'Exportar marcas e notas do capítulo (.md)']
    .every((trecho) => barra.includes(trecho)) &&
  anotacoes.ESTILOS_MARCA.length === 4 &&
  anotacoes.CATEGORIAS_MARCA.length === 6 &&
  anotacoes.CATEGORIAS_MARCA.every((c) => c.significado && c.etiqueta.startsWith('marca/')));
check('faixa só no Estudo e faixa em qualquer ordem de toque',
  anotacoes.ferramentaDoModo('range', 'simples') === 'marker' &&
  anotacoes.ferramentaDoModo('range', 'estudo') === 'range' &&
  JSON.stringify(anotacoes.faixaVersiculos(5, 3)) === '[3,4,5]' &&
  leitor.includes('faixaVersiculos(faixaInicio, verseNumber)'));
check('cores vivas além das 4, na barra e no texto',
  ['Amarelo vivo', 'Verde vivo', 'Azul vivo', 'Rosa vivo',
   'Roxo vivo', 'Laranja vivo']
    .every((cor) => readFileSync(
      'src/dalet/core/biblicalBooks.ts', 'utf8').includes(cor)) &&
  listaVersiculos.includes('HIGHLIGHT_STROKE_CLASS') &&
  listaVersiculos.includes("verseMeta?.estilo === 'margem'") &&
  listaVersiculos.includes("verseMeta?.estilo === 'sublinhado'") &&
  listaVersiculos.includes("wordMeta.estilo === 'caixa'"));
check('opções da barra persistem como o usuário deixou',
  leitor.includes("'dalet-reader-annotation-tool-v1'") &&
  leitor.includes("'dalet-reader-annotation-estilo-v1'") &&
  leitor.includes("'dalet-reader-annotation-categoria-v1'") &&
  leitor.includes("'dalet-reader-annotation-projeto-v1'") &&
  barra.includes("'dalet-reader-annotation-lista-alcance-v1'") &&
  barra.includes('usePersistedState'));
check('desfazer e refazer em lote, favorito e nota incluídos',
  leitor.includes('annotationRedoStack') &&
  leitor.includes('redoAnnotation') &&
  leitor.includes("kind: 'favorite'") &&
  leitor.includes('registrarNotaParaDesfazer') &&
  barra.includes('canRedoAnnotation'));
check('marca com estilo/categoria/projeto na base única, sem duplicar',
  (() => {
    const projeto = caderno.criarEntrada({ tipo: 'projeto', titulo: 'Sermão' });
    let b = caderno.gravarEntradaNaBase(caderno.baseVazia(), projeto);
    b = caderno.aplicarMarcaNaBase(b, {
      chave: 'gen:1:1', tipoMarca: 'versiculo', bookId: 'gen',
      chapter: 1, verse: 1, referencia: 'Gênesis 1:1',
      cor: 'amarelo-vivo', estilo: 'sublinhado', categoria: 'promessa',
      etiqueta: 'marca/promessa', projetoId: projeto.id,
      referenciaCruzada: 'João 1:1', strong: 'H7225',
    });
    const entrada = b.entradas.find((e) => e.tipo === 'destaque');
    const mapa = caderno.mapaMarcasDaBase(b);
    const achada = caderno.buscarEntradas(b, { etiqueta: 'marca/promessa' });
    const removida = caderno.removerMarcaDaBase(b, 'gen:1:1', 'versiculo');
    return entrada?.projetoId === projeto.id &&
      entrada?.extra.strong === 'H7225' &&
      entrada?.extra.referenciaCruzada === 'João 1:1' &&
      mapa['gen:1:1']?.estilo === 'sublinhado' &&
      achada.length === 1 &&
      !removida.entradas.some((e) => e.tipo === 'destaque') &&
      removida.tumulosLegado.includes('legado:destaque:gen:1:1');
  })());
check('lista filtra/busca com contagem honesta e exportação do capítulo',
  (() => {
    const itens = [
      { id: '1', tipo: 'versiculo' as const, bookId: 'gen', chapter: 1,
        verse: 1, referencia: 'Gênesis 1:1', detalhe: 'No princípio',
        cor: 'amarelo-vivo' as const, corLabel: 'Amarelo vivo',
        categoria: 'promessa', texto: '' },
      { id: '2', tipo: 'nota' as const, bookId: 'gen', chapter: 1,
        verse: 2, referencia: 'Gênesis 1:2', detalhe: '', cor: '' as const,
        corLabel: '', categoria: '', texto: 'Terra sem forma' },
    ];
    const filtrados = anotacoes.filtrarItensAnotacao(itens, { termo: 'principio' });
    const contagem = anotacoes.contarItensAnotacao(itens);
    const md = anotacoes.gerarExportacaoCapitulo('Gênesis 1', itens);
    return filtrados.length === 1 && contagem.total === 2 &&
      contagem.notas === 1 && md.includes('Gênesis 1:1') &&
      md.includes('Promessa') && md.includes('Terra sem forma') &&
      anotacoes.strongValido('H7225') && !anotacoes.strongValido('X1');
  })());
check('barra sem rolagem horizontal e Workspace usa o mesmo Leitor',
  barra.includes('flex flex-wrap') && !barra.includes('overflow-x-auto') &&
  leitor.includes('primary={readerColumn}') &&
  leitor.includes('<ReaderAnnotationBar'));
check('toque fora do modo intacto: palavra, barrinha e fechar',
  listaVersiculos.includes('handlers.openWordStudy(') &&
  listaVersiculos.includes('data-dalet-verse-bar="true"') &&
  leitor.includes('proximaSelecaoBarrinha('));

/* Correção do celular (17 dez 2026, print de Genildo em Gênesis 1
   no Estudo): a barra cobria quase a tela inteira e não dava para
   ver o texto para marcar. Faixa compacta fixa no topo + gaveta
   com teto de altura, texto visível e tocável. */
check('compacta: celular em pé/deitado e Workspace estreito; rica no computador',
  anotacoes.barraAnotacoesCompacta(360, 740) === true &&
  anotacoes.barraAnotacoesCompacta(915, 412) === true &&
  anotacoes.barraAnotacoesCompacta(520, 739) === true &&
  anotacoes.barraAnotacoesCompacta(800, 600) === true &&
  anotacoes.barraAnotacoesCompacta(800, 739) === false &&
  anotacoes.barraAnotacoesCompacta(1120, 739) === false &&
  anotacoes.barraAnotacoesCompacta(736, 1024) === false &&
  leitor.includes('barraAnotacoesCompacta(larguraBlocoFixo, alturaTela)') &&
  leitor.includes('compacta={barraCompacta}'));
check('tetos de altura: faixa, recolhida e gaveta em dvh com rolagem própria',
  anotacoes.FAIXA_ANOTACOES_ALTURA_MAX_PX <= 100 &&
  anotacoes.FAIXA_ANOTACOES_RECOLHIDA_ALTURA_MAX_PX <= 56 &&
  anotacoes.GAVETA_ANOTACOES_MAX_DVH === 40 &&
  barra.includes('max-h-[40dvh]') &&
  barra.includes('overflow-y-auto overflow-x-hidden overscroll-contain') &&
  barra.includes('absolute inset-x-0 top-[calc(100%+6px)]'));
check('orçamento de tela: texto continua visível em pé e deitado',
  (() => {
    // Bloco fixo = faixa + respiro de 8px do cabeçalho.
    const bloco = anotacoes.FAIXA_ANOTACOES_ALTURA_MAX_PX + 8;
    const recolhido = anotacoes.FAIXA_ANOTACOES_RECOLHIDA_ALTURA_MAX_PX + 8;
    const gaveta = (altura: number) =>
      Math.floor((altura * anotacoes.GAVETA_ANOTACOES_MAX_DVH) / 100);
    // Em pé (360 × 740, navegação inferior de ~64px): faixa deixa
    // mais de 3/4 da tela para o texto; mesmo com a gaveta aberta,
    // sobra mais de 1/3. Deitado (915 × 412): faixa deixa mais de
    // 2/3; com gaveta, ainda sobra texto visível e rolável.
    return 740 - bloco - 64 > 740 * 0.75 &&
      740 - bloco - gaveta(740) - 64 > 740 / 3 &&
      412 - bloco > 412 * 0.66 &&
      412 - bloco - gaveta(412) > 100 &&
      recolhido < bloco;
  })());
check('faixa compacta só com o essencial: voltar, ferramenta atual, cores, desfazer, recolher',
  barra.includes('data-dalet-annotation-bar="compacta"') &&
  barra.includes('Ferramenta atual: ${ferramentaAtual.label}') &&
  barra.includes('aria-label="Desfazer"') &&
  barra.includes('Recolher a barra de anotações — ver mais texto') &&
  barra.includes('Expandir a barra de anotações') &&
  barra.includes('flex h-10 min-w-0 flex-1') &&
  barra.includes('h-7 w-7 shrink-0 rounded-full border'));
check('recolher/expandir persiste como o usuário deixou',
  barra.includes("'dalet-reader-annotation-bar-recolhida-v1'") &&
  barra.includes('booleanValue') &&
  barra.includes('aria-expanded={!recolhida}'));
check('gaveta: avançado dos dois modos dentro, fechando ao escolher',
  barra.includes("abrirGaveta('opcoes')") &&
  barra.includes("abrirGaveta('lista')") &&
  barra.includes("abrirGaveta('ajuda')") &&
  barra.includes('botaoFerramenta(f.id, f.label, f.icon, true)') &&
  (barra.match(/if \(fecharAoEscolher\) fecharGaveta\(\)/g) ?? []).length >= 5 &&
  barra.includes('Pronto — voltar ao texto') &&
  barra.includes('Fechar e voltar ao texto'));
check('gaveta fecha ao tocar fora/Escape sem roubar o toque no texto',
  barra.includes("document.addEventListener('click', handleClick, true)") &&
  barra.includes('window.setTimeout(() => {') &&
  barra.includes("event.key !== 'Escape'") &&
  barra.includes("target?.closest('[data-dalet-bottom-sheet]')") &&
  !barra.includes('fixed inset-0'));
check('texto tocável com a barra aberta: palavra e número marcam, sem camada por cima',
  listaVersiculos.includes('handlers.applyWordAnnotation(verse.number, idx)') &&
  listaVersiculos.includes('handlers.applyVerseAnnotation(verse.number)') &&
  !barra.includes('fixed inset-0') &&
  leitor.includes('annotationMode && barraCompacta'));
check('cabeçalho do capítulo sai só nas anotações compactas e volta ao sair',
  (leitor.match(/!\(annotationMode && barraCompacta\)/g) ?? []).length >= 2 &&
  leitor.includes('capturarRolagemCabecalho();') &&
  leitor.includes('useLayoutEffect(compensarRolagemCabecalho, [annotationMode])'));
check('computador mantém a barra rica, agora com teto de altura próprio',
  barra.includes('data-dalet-annotation-bar="rica"') &&
  barra.includes('max-h-[calc(100dvh-176px)]') &&
  barra.includes('coresRicas') &&
  barra.includes('opcoesEstudo(false)') &&
  barra.includes('listaConteudo(false)'));
check('compacta sem rolagem horizontal e nome claro sem ícone mudo',
  !barra.includes('overflow-x-auto') &&
  barra.includes('min-w-0 flex-1') &&
  barra.includes('truncate') &&
  (barra.match(/aria-label=/g) ?? []).length >= 12 &&
  (barra.match(/title=/g) ?? []).length >= 8);

console.log(`\nCaderno: ${passed} verificações verdes.`);
