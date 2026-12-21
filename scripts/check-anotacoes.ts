/**
 * Prova do lote 3 da Minha Biblioteca profissional — Anotações
 * nos três níveis (20 dez 2026): Básico/Estudante/Professor sobre
 * o Caderno existente (`dalet_caderno_v1`), sem duplicar base nem
 * editor; Professor com projetos, relações, referências
 * vinculadas, fontes registradas pelo usuário, modelos do usuário
 * e exportações reais; nível persistido; histórico só o real da
 * base (`versoes`). Tela e celular são teste no aparelho dele —
 * aqui é prova de lógica, escrita na base única e presença na tela.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const base = await import('../src/dalet/core/cadernoBase');
const org = await import(
  '../src/dalet/minha-biblioteca/anotacoesOrganizacao'
);

/* ---------- níveis e persistência ---------- */

check(
  'três níveis progressivos nomeados',
  org.NIVEIS_ANOTACOES.map((n) => n.id).join(',') ===
    'basico,estudante,professor',
);
check(
  'Básico só tipos do essencial; Estudante/Professor todos os 16',
  org.tiposDoNivel('basico').length === 8 &&
    org.tiposDoNivel('estudante').length === 16 &&
    org.tiposDoNivel('professor').length === 16 &&
    !org.tiposDoNivel('basico').includes('projeto'),
);
const prefs = org.parseAnotacoesPrefs(
  JSON.stringify({ nivel: 'professor', ordenacao: 'titulo' }),
  { nivel: 'basico', ordenacao: 'recentes' },
);
check(
  'nível e ordenação persistem (reler devolve o que o usuário deixou)',
  prefs.nivel === 'professor' && prefs.ordenacao === 'titulo',
);
check(
  'preferência inválida volta ao padrão sem inventar nível',
  org.parseAnotacoesPrefs('{"nivel":"x"}', {
    nivel: 'estudante',
    ordenacao: 'antigos',
  }).nivel === 'estudante' &&
    org.parseAnotacoesPrefs(null, {
      nivel: 'basico',
      ordenacao: 'recentes',
    }).nivel === 'basico',
);

/* ---------- base de prova (mesma base única) ---------- */

let caderno = base.baseVazia();
const anotacao = base.criarEntrada({
  tipo: 'anotacao',
  titulo: 'Fé em Romanos',
  corpo: 'Texto do estudo',
  referencia: 'Romanos 8:28',
  bookId: 'rom',
  chapter: 8,
  verse: 28,
});
const esboco = base.criarEntrada({
  tipo: 'esboco',
  titulo: 'Esboço de Romanos 8',
  corpo: 'Estrutura',
  referencia: 'Romanos 8',
  bookId: 'rom',
  chapter: 8,
});
caderno = base.gravarEntradaNaBase(caderno, anotacao);
caderno = base.gravarEntradaNaBase(caderno, esboco);

/* ---------- Estudante: seleção e organização em lote ---------- */

let selecionados = org.alternarSelecaoAnotacoes(new Set(), anotacao.id);
selecionados = org.alternarSelecaoVisiveisAnotacoes(selecionados, [
  anotacao,
  esboco,
]);
check('seleção múltipla marca visíveis', selecionados.size === 2);
selecionados = org.alternarSelecaoVisiveisAnotacoes(selecionados, [
  anotacao,
  esboco,
]);
check('selecionar visíveis de novo limpa', selecionados.size === 0);

const lote = org.organizarAnotacoesEmLote(
  caderno,
  new Set([anotacao.id, esboco.id]),
  { pasta: 'Romanos', etiqueta: 'fé', fixado: true },
);
check(
  'organização em lote grava pasta, etiqueta e fixar na base única',
  lote.entradas.every(
    (e) => e.pasta === 'Romanos' && e.tags.includes('fé') && e.fixado,
  ) &&
    lote.pastas.includes('Romanos') &&
    lote.etiquetas.includes('fé'),
);
const loteLixeira = org.organizarAnotacoesEmLote(
  lote,
  new Set([esboco.id]),
  { lixeira: true },
);
check(
  'lote para a lixeira é restaurável, não apaga de vez',
  loteLixeira.entradas.length === lote.entradas.length &&
    Boolean(
      loteLixeira.entradas.find((e) => e.id === esboco.id)?.excluidoEm,
    ),
);

/* ---------- Professor: projetos ---------- */

const comProjeto = org.criarProjetoAnotacoes(caderno, 'Série Romanos');
check('projeto criado como entrada da base única', Boolean(comProjeto));
caderno = org.organizarAnotacoesEmLote(
  comProjeto!.base,
  new Set([anotacao.id, esboco.id]),
  { projetoId: comProjeto!.projeto.id },
);
const resumos = org.projetosResumo(caderno);
check(
  'resumo do projeto reúne membros e referências vinculadas',
  resumos.length === 1 &&
    resumos[0].membros.length === 2 &&
    resumos[0].referencias.includes('Romanos 8:28'),
);
check(
  'exportação do projeto é Markdown real com membros e referências',
  org
    .exportarProjetoMarkdown(resumos[0])
    .includes('# Projeto: Série Romanos') &&
    org.exportarProjetoMarkdown(resumos[0]).includes('Fé em Romanos') &&
    org
      .exportarProjetoMarkdown(resumos[0])
      .includes('## Referências vinculadas'),
);

/* ---------- Professor: relações ida e volta ---------- */

caderno = org.alternarRelacaoAnotacoes(caderno, esboco.id, anotacao.id);
let relacoes = org.relacoesAnotacoes(caderno);
check(
  'relação aparece na ida e na volta calculada',
  relacoes.some(
    (r) =>
      r.entrada.id === esboco.id &&
      r.ligadas.some((l) => l.id === anotacao.id),
  ) &&
    relacoes.some(
      (r) =>
        r.entrada.id === anotacao.id &&
        r.ligadasDeVolta.some((l) => l.id === esboco.id),
    ),
);
caderno = org.alternarRelacaoAnotacoes(caderno, esboco.id, anotacao.id);
check(
  'desligar relação não apaga anotação nenhuma',
  org.relacoesAnotacoes(caderno).length === 0 &&
    caderno.entradas.length === 3,
);
check(
  'relação para si mesma é recusada',
  org.alternarRelacaoAnotacoes(caderno, anotacao.id, anotacao.id) === caderno,
);

/* ---------- Professor: referências vinculadas ---------- */

const referencias = org.referenciasVinculadas(caderno);
check(
  'referências agrupadas com destino de versículo real',
  referencias.length === 2 &&
    referencias.some(
      (r) =>
        r.referencia === 'Romanos 8:28' &&
        r.bookId === 'rom' &&
        r.chapter === 8 &&
        r.verse === 28 &&
        r.entradas.length === 1,
    ),
);

/* ---------- Professor: fontes do usuário ---------- */

const comFonte = org.registrarFonteBibliografica(caderno, {
  autor: 'Autor Exemplo',
  obra: 'Obra Exemplo',
  pagina: '42',
});
check(
  'fonte registrada pelo usuário vira entrada bibliografia',
  Boolean(comFonte) &&
    comFonte!.entrada.tipo === 'bibliografia' &&
    comFonte!.entrada.extra.fonte === 'Autor Exemplo, Obra Exemplo, p. 42',
);
check(
  'fonte vazia não é inventada',
  org.registrarFonteBibliografica(caderno, { autor: ' ', obra: '' }) ===
    null,
);
caderno = comFonte!.base;
let fontes = org.fontesBibliograficas(caderno);
check('fonte registrada aparece na bibliografia', fontes.length === 1);
caderno = org.vincularFonteAnotacao(caderno, anotacao.id, fontes[0]);
fontes = org.fontesBibliograficas(caderno);
check(
  'vincular fonte grava extra.fonte e ligação, citante aparece',
  fontes[0].citantes.some((c) => c.id === anotacao.id) &&
    caderno.entradas
      .find((e) => e.id === anotacao.id)!
      .ligacoes.includes(comFonte!.entrada.id),
);
check(
  'bibliografia exportada cita a fonte e quem cita',
  org
    .exportarBibliografiaMarkdown(fontes)
    .includes('Autor Exemplo, Obra Exemplo, p. 42') &&
    org.exportarBibliografiaMarkdown(fontes).includes('Fé em Romanos'),
);

/* ---------- Professor: modelos do usuário ---------- */

const comModelo = org.salvarComoModelo(caderno, esboco.id);
check(
  'salvar como modelo cria entrada modelo sem mudar a original',
  Boolean(comModelo) &&
    comModelo!.modelo.tipo === 'modelo' &&
    comModelo!.modelo.extra.modeloUsuario === '1' &&
    comModelo!.base.entradas.find((e) => e.id === esboco.id)?.titulo ===
      'Esboço de Romanos 8',
);
caderno = comModelo!.base;
check(
  'modelo do usuário listado; modelo do sistema não se mistura',
  org.modelosDoUsuario(caderno).length === 1,
);
const novaDeModelo = org.criarDeModelo(comModelo!.modelo);
check(
  'nova anotação do modelo é cópia editável com corpo do modelo',
  novaDeModelo.tipo === 'anotacao' &&
    novaDeModelo.id !== comModelo!.modelo.id &&
    novaDeModelo.corpo === 'Estrutura',
);

/* ---------- exportações reais e histórico honesto ---------- */

const vivas = caderno.entradas.filter((e) => !e.excluidoEm);
check(
  'exportação Markdown do conjunto traz títulos e fonte',
  org.exportarAnotacoesMarkdown(vivas).includes('# Fé em Romanos') &&
    org
      .exportarAnotacoesMarkdown(vivas)
      .includes('Autor Exemplo, Obra Exemplo, p. 42'),
);
const json = JSON.parse(org.exportarAnotacoesJSON(vivas)) as {
  armazenamento: string;
  anotacoes: unknown[];
};
check(
  'exportação JSON declara neste aparelho, sem nuvem fingida',
  json.armazenamento === 'neste-aparelho' &&
    json.anotacoes.length === vivas.length,
);
const editada = base.atualizarEntrada(anotacao, { corpo: 'Texto revisto' });
check(
  'histórico é o real da base: editar guarda a versão anterior',
  editada.versoes.length === 1 && editada.versoes[0].corpo === 'Texto do estudo',
);

/* ---------- tela: níveis, painel e editor único ---------- */

const modulo = readFileSync('src/dalet/modules/NotasEstudoModule.tsx', 'utf8');
const painel = readFileSync(
  'src/dalet/minha-biblioteca/AnotacoesProfessor.tsx',
  'utf8',
);
const editor = readFileSync(
  'src/dalet/components/caderno/CadernoEditor.tsx',
  'utf8',
);
check(
  'tela tem o seletor unificado dos três níveis (lote 6) e selo deste aparelho',
  modulo.includes('<SeletorNivelMinhaBiblioteca') &&
    modulo.includes('opcoes={NIVEIS_ANOTACOES}') &&
    modulo.includes('ANOTACOES_PREFS_STORAGE_KEY') &&
    modulo.includes('sem conta e sem sincronização'),
);
check(
  'Básico sem organização; Estudante com seleção; Professor com painel',
  modulo.includes('{comOrganizacao && (') &&
    modulo.includes('Seleção múltipla') &&
    modulo.includes('{professor && (') &&
    modulo.includes('<AnotacoesProfessor'),
);
check(
  'painel Professor cobre projetos, relações, referências, fontes, modelos e exportações',
  [
    'Projetos',
    'Relações entre anotações',
    'Referências vinculadas',
    'Fontes bibliográficas',
    'Modelos de anotação',
    'Exportações do conjunto',
  ].every((t) => painel.includes(t)),
);
check(
  'editor é o mesmo: completo só pelo nível de Anotações, padrão é o modo do aplicativo',
  modulo.includes('completo={comOrganizacao}') &&
    editor.includes("const modoEstudo = completo ?? modo === 'estudo'"),
);
check(
  'nenhuma base nova: lógica grava só em dalet_caderno_v1 via cadernoBase',
  !readFileSync(
    'src/dalet/minha-biblioteca/anotacoesOrganizacao.ts',
    'utf8',
  ).includes('localStorage') &&
    org.ANOTACOES_PREFS_STORAGE_KEY === 'dalet-anotacoes-prefs-v1',
);

console.log(`\nanotações: ${passed} verificações ok`);
