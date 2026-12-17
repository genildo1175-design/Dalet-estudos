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

console.log(`\nCaderno: ${passed} verificações verdes.`);
