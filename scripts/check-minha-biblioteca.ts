/**
 * Prova do lote 1 da Minha Biblioteca profissional (20 dez 2026):
 * contrato e adaptadores somente leitura dos quatro submódulos
 * (Favoritos, Anotações, Minha leitura, Histórico) sobre as bases
 * que já existem, sem chave nova, sem apagar e sem migrar; e a
 * correção real da busca universal passar a achar anotações do
 * Caderno novo (`dalet_caderno_v1`), sem duplicar legado e sem
 * gravar nada ao buscar.
 *
 * Roda com `npx tsx scripts/check-minha-biblioteca.ts`.
 * Tela e celular são teste no aparelho dele — aqui é prova de
 * leitura sobre armazenamento falso.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

const adaptadores = await import(
  '../src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores'
);
const tipos = await import('../src/dalet/minha-biblioteca/minhaBibliotecaTipos');

/* Armazenamento falso de um usuário real, com as bases atuais e
   legadas convivendo. setItem/removeItem contam como escrita: os
   adaptadores e a busca não podem chamar nenhum dos dois. */
function armazenamentoFalso(entradas: Array<[string, string]>) {
  const mapa = new Map(entradas);
  let escritas = 0;
  return {
    mapa,
    escritas: () => escritas,
    getItem: (chave: string) => mapa.get(chave) ?? null,
    setItem: (chave: string, valor: string) => {
      escritas += 1;
      mapa.set(chave, valor);
    },
    removeItem: (chave: string) => {
      escritas += 1;
      mapa.delete(chave);
    },
    keys: () => [...mapa.keys()],
    key: (i: number) => [...mapa.keys()][i] ?? null,
    get length() {
      return mapa.size;
    },
  };
}

const cadernoBase = {
  versao: 1,
  entradas: [
    {
      id: 'caderno-1', tipo: 'anotacao', titulo: 'Graça sobre graça',
      corpo: 'Texto único com a palavra zumbido para a busca achar.',
      referencia: 'João 1:16', bookId: 'joa', chapter: 1, verse: 16,
      tags: ['fé/promessas'], pasta: 'Estudos', fixado: true,
      criadoEm: '2026-12-20T10:00:00.000Z',
      atualizadoEm: '2026-12-20T11:00:00.000Z', origem: 'caderno', extra: {},
    },
    {
      id: 'caderno-2', tipo: 'devocional', titulo: 'Manhã de oração',
      corpo: 'Devocional criado no Caderno novo.', referencia: '',
      bookId: null, chapter: null, verse: null, tags: [], pasta: '',
      fixado: false, criadoEm: '2026-12-19T08:00:00.000Z',
      atualizadoEm: '2026-12-19T08:00:00.000Z', origem: 'caderno', extra: {},
    },
    {
      id: 'caderno-3', tipo: 'favorito', titulo: 'Versículo guardado',
      corpo: '', referencia: 'Salmos 23:1', bookId: 'sal', chapter: 23,
      verse: 1, tags: [], pasta: '', fixado: false,
      criadoEm: '2026-12-18T08:00:00.000Z',
      atualizadoEm: '2026-12-18T08:00:00.000Z', origem: 'caderno', extra: {},
    },
    {
      // Migrada e NÃO editada: o legado representa, sem duplicar.
      id: 'legado:nota:note-1', tipo: 'anotacao', titulo: 'Nota antiga um',
      corpo: 'Corpo da nota antiga um.', referencia: 'Gênesis 1:1',
      bookId: 'gen', chapter: 1, verse: 1, tags: [], pasta: '',
      fixado: false, criadoEm: '2026-12-01T10:00:00.000Z',
      atualizadoEm: '2026-12-01T10:00:00.000Z',
      origem: 'dalet_study_notes_v1',
      extra: { legadoAtualizadoEm: '2026-12-01T10:00:00.000Z' },
    },
    {
      // Migrada e EDITADA no Caderno: a versão nova substitui o legado.
      id: 'legado:nota:note-2', tipo: 'anotacao',
      titulo: 'Título editado no Caderno',
      corpo: 'Corpo editado no Caderno novo.', referencia: '',
      bookId: null, chapter: null, verse: null, tags: [], pasta: '',
      fixado: false, criadoEm: '2026-12-02T10:00:00.000Z',
      atualizadoEm: '2026-12-20T12:00:00.000Z',
      origem: 'dalet_study_notes_v1',
      extra: { legadoAtualizadoEm: '2026-12-02T10:00:00.000Z' },
    },
    {
      id: 'legado:favorito:joa:3:16', tipo: 'favorito', titulo: 'João 3:16',
      corpo: '', referencia: 'João 3:16', bookId: 'joa', chapter: 3,
      verse: 16, tags: [], pasta: '', fixado: false,
      criadoEm: '2026-12-03T10:00:00.000Z',
      atualizadoEm: '2026-12-03T10:00:00.000Z',
      origem: 'dalet_reader_favorites_v1',
      extra: { legadoAtualizadoEm: '2026-12-03T10:00:00.000Z' },
    },
    {
      id: 'caderno-lixo', tipo: 'anotacao', titulo: 'Nota na lixeira',
      corpo: 'Não pode aparecer.', referencia: '', bookId: null,
      chapter: null, verse: null, tags: [], pasta: '', fixado: false,
      criadoEm: '2026-12-10T10:00:00.000Z',
      atualizadoEm: '2026-12-10T10:00:00.000Z',
      excluidoEm: '2026-12-11T10:00:00.000Z', origem: 'caderno', extra: {},
    },
  ],
  pastas: ['Estudos'], etiquetas: [], colecoes: [],
  tumulosLegado: [], migradoEm: '2026-12-17T10:00:00.000Z',
};

const entradasAparelho: Array<[string, string]> = [
  ['dalet_caderno_v1', JSON.stringify(cadernoBase)],
  ['dalet_study_notes_v1', JSON.stringify([
    {
      id: 'note-1', title: 'Nota antiga um', reference: 'Gênesis 1:1',
      bookId: 'gen', chapter: 1, verse: 1, body: 'Corpo da nota antiga um.',
      tags: [], createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'note-2', title: 'Título antigo dois', reference: '',
      bookId: null, chapter: null, verse: null, body: 'Corpo antigo dois.',
      tags: [], createdAt: '2026-12-02T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
    },
  ])],
  ['dalet_reader_favorites_v1', JSON.stringify({
    version: 1, updatedAt: '2026-12-03T10:00:00.000Z',
    data: {
      'joa:3:16': { bookId: 'joa', chapter: 3, verse: 16, reference: 'João 3:16', createdAt: '2026-12-03T10:00:00.000Z' },
      'rom:8:28': { bookId: 'rom', chapter: 8, verse: 28, reference: 'Romanos 8:28', createdAt: '2026-12-04T10:00:00.000Z' },
    },
  })],
  ['dalet_reader_notes_v1', JSON.stringify({
    version: 1, updatedAt: '2026-12-05T10:00:00.000Z',
    data: {
      'rom:8:28': { key: 'rom:8:28', reference: 'Romanos 8:28', text: 'Todas as coisas cooperam.', updatedAt: '2026-12-05T10:00:00.000Z' },
    },
  })],
  ['dalet_reader_highlights_v1', JSON.stringify({
    version: 1, data: { 'sal:23:1': 'gold' },
  })],
  ['dalet_reader_history_v1', JSON.stringify({
    version: 1, updatedAt: '2026-12-06T10:00:00.000Z',
    data: [
      { id: 'joa:3', bookId: 'joa', bookName: 'João', bookAbbr: 'Jo', chapter: 3, verse: 16, translationId: 'ARC', reference: 'João 3:16', visitedAt: '2026-12-06T10:00:00.000Z' },
      { id: 'joa:3', bookId: 'joa', bookName: 'João', bookAbbr: 'Jo', chapter: 3, verse: 5, translationId: 'ARC', reference: 'João 3:5', visitedAt: '2026-12-06T09:00:00.000Z' },
      { id: 'gen:1', bookId: 'gen', bookName: 'Gênesis', bookAbbr: 'Gn', chapter: 1, verse: 1, translationId: 'ARC', reference: 'Gênesis 1:1', visitedAt: '2026-12-05T10:00:00.000Z' },
    ],
  })],
  ['dalet_reader_position_v1', JSON.stringify({
    version: 1, updatedAt: '2026-12-20T09:00:00.000Z',
    data: { bookId: 'rom', chapter: 8, translationId: 'ARC', selectedVerseNumber: 28, fontSizePx: 18 },
  })],
  ['dalet_biblioteca_leitura_v1', JSON.stringify({
    'classicos:leitura-a': { progresso: 0.5, favorito: true, atualizadoEm: 1766300000000 },
    'classicos:leitura-b': { progresso: 1, favorito: false, atualizadoEm: 1766200000000 },
    'classicos:leitura-c': { progresso: 0, favorito: true, atualizadoEm: 1766100000000 },
  })],
  ['dalet_commentary_favorites_v1', JSON.stringify(['henry-gen-1', 'henry-gen-1'])],
  ['dalet-shell-favoritos-v1', JSON.stringify(['inst-leitor-biblico', 'id-invalido'])],
  ['dalet-shell-recentes-v1', JSON.stringify([
    {
      id: 'rec-1', title: 'Análise lexical de דָּבָר / Λόγος',
      reference: 'Dicionário Strong · Exemplo', discipline: 'Léxico',
      moduleId: 'dicionario-strong', timeLabel: 'Recente',
    },
    {
      id: 'session-leitura-biblica-Leitor Bíblico', title: 'Leitor Bíblico',
      reference: 'Texto Sagrado · Acesso na sessão', discipline: 'Texto Sagrado',
      moduleId: 'leitura-biblica', timeLabel: 'Agora',
    },
  ])],
  ['dalet_commentary_notes:henry-gen-1', JSON.stringify({
    entryId: 'henry-gen-1', noteText: 'Nota sobre Henry.',
    customPageRef: 'p. 12', updatedAt: '2026-12-07T10:00:00.000Z',
  })],
  ['dalet_exegesis_notes:gen:1:1', JSON.stringify({ contexto: 'Criação.' })],
  ['dalet_assistant_saved_studies_v1', JSON.stringify([
    {
      id: 'study-1', title: 'Estudo de Romanos 8', reference: 'Romanos 8',
      strongCode: '', query: 'Romanos 8', researcherNotes: 'Minha nota.',
      createdAt: '2026-12-08T10:00:00.000Z',
      updatedAt: '2026-12-08T10:00:00.000Z',
      result: { directSynthesis: 'Síntese.' },
    },
  ])],
];

const aparelho = armazenamentoFalso(entradasAparelho);
const antes = new Map(aparelho.mapa);
const leitura = adaptadores.lerMinhaBiblioteca(aparelho);

/* Contrato */
check(
  'quatro submódulos com destinos tipados existentes',
  tipos.MINHA_BIBLIOTECA_SUBMODULOS.map((s) => s.destino.tipo).join(',') ===
    'favoritos,anotacoes,minha-leitura,historico',
);
check(
  'leitura unificada é só neste aparelho, sem promessa de nuvem',
  leitura.armazenamento === 'neste-aparelho' &&
    [...leitura.favoritos, ...leitura.anotacoes, ...leitura.minhaLeitura, ...leitura.historico]
      .every((item) => item.armazenamento === 'neste-aparelho'),
);
check(
  'totais batem com as listas',
  leitura.totais.favoritos === leitura.favoritos.length &&
    leitura.totais.anotacoes === leitura.anotacoes.length &&
    leitura.totais['minha-leitura'] === leitura.minhaLeitura.length &&
    leitura.totais.historico === leitura.historico.length,
);
check(
  'adaptadores individuais leem o mesmo que a leitura unificada',
  adaptadores.lerFavoritosMinhaBiblioteca(aparelho).length === leitura.favoritos.length &&
    adaptadores.lerAnotacoesMinhaBiblioteca(aparelho).length === leitura.anotacoes.length &&
    adaptadores.lerMinhaLeituraMinhaBiblioteca(aparelho).length === leitura.minhaLeitura.length &&
    adaptadores.lerHistoricoMinhaBiblioteca(aparelho).length === leitura.historico.length,
);

/* Favoritos: versículos + leituras + comentário + ferramenta + Caderno */
const favIds = leitura.favoritos.map((i) => i.id);
check('favoritos unificados somam 7 sem duplicar', leitura.favoritos.length === 7);
check(
  'favorito de versículo migrado não duplica',
  favIds.filter((id) => id === 'favoritos:versiculo:joa:3:16').length === 1 &&
    !favIds.includes('favoritos:caderno:legado:favorito:joa:3:16'),
);
check(
  'favoritos de comentários e da casca aparecem na leitura unificada',
  favIds.includes('favoritos:comentario:henry-gen-1') &&
    leitura.favoritos.some(
      (i) => i.id === 'favoritos:ferramenta:inst-leitor-biblico' &&
        i.titulo === 'Leitor Bíblico' && i.destino.moduleId === 'leitura-biblica',
    ),
);
check(
  'favorito criado no Caderno abre o versículo exato',
  leitura.favoritos.some(
    (i) => i.id === 'favoritos:caderno:caderno-3' &&
      i.destino.moduleId === 'leitura-biblica' &&
      i.destino.destino?.tipo === 'versiculo' &&
      i.destino.destino.bookId === 'sal' &&
      i.destino.destino.chapter === 23 &&
      i.destino.destino.verse === 1,
  ),
);
check(
  'leituras favoritas da Biblioteca entram com destino do item',
  leitura.favoritos.some(
    (i) => i.id === 'favoritos:leitura:classicos:leitura-a' &&
      i.destino.destino?.tipo === 'item-biblioteca' &&
      i.progresso === 0.5,
  ) &&
    favIds.includes('favoritos:leitura:classicos:leitura-c'),
);

/* Anotações: Caderno novo + legados, sem duplicar, sem lixeira */
const anotIds = leitura.anotacoes.map((i) => i.id);
check('anotações unificadas somam 9 sem duplicar', leitura.anotacoes.length === 9);
check(
  'anotação do Caderno novo aparece, fixada primeiro',
  leitura.anotacoes[0]?.id === 'anotacoes:caderno:caderno-1' &&
    leitura.anotacoes[0]?.fixado === true &&
    anotIds.includes('anotacoes:caderno:caderno-2'),
);
check(
  'nota migrada não editada aparece uma vez, pelo legado',
  anotIds.includes('anotacoes:nota-antiga:note-1') &&
    !anotIds.includes('anotacoes:caderno:legado:nota:note-1'),
);
check(
  'nota migrada editada no Caderno substitui o legado',
  leitura.anotacoes.some(
    (i) => i.id === 'anotacoes:caderno:legado:nota:note-2' &&
      i.titulo === 'Título editado no Caderno',
  ) && !anotIds.includes('anotacoes:nota-antiga:note-2'),
);
check(
  'legados do Leitor, comentários, exegese e IA aparecem com origem',
  anotIds.includes('anotacoes:versiculo:rom:8:28') &&
    anotIds.includes('anotacoes:destaque:sal:23:1') &&
    anotIds.includes('anotacoes:legado:legado:comentario-nota:henry-gen-1') &&
    anotIds.includes('anotacoes:legado:legado:dalet_exegesis_notes:gen:1:1') &&
    leitura.anotacoes.some(
      (i) => i.id === 'anotacoes:estudo-salvo:study-1' &&
        i.subtitulo.includes('não revisada'),
    ),
);
check(
  'lixeira e favorito do Caderno não vazam para Anotações',
  !leitura.anotacoes.some((i) => i.titulo === 'Nota na lixeira') &&
    !anotIds.includes('anotacoes:caderno:caderno-3'),
);

/* Minha leitura: progresso real da Biblioteca + posição do Leitor */
check('minha leitura soma 3', leitura.minhaLeitura.length === 3);
check(
  'leitura começada e concluída com progresso medido',
  leitura.minhaLeitura.some(
    (i) => i.id === 'minha-leitura:leitura:classicos:leitura-a' && i.progresso === 0.5,
  ) &&
    leitura.minhaLeitura.some(
      (i) => i.id === 'minha-leitura:leitura:classicos:leitura-b' &&
        i.progresso === 1 && i.subtitulo.includes('concluída'),
    ),
);
check(
  'posição do Leitor sem progresso de Bíblia inventado',
  leitura.minhaLeitura.some(
    (i) => i.id === 'minha-leitura:posicao-leitor' &&
      i.titulo === 'Romanos 8:28' && i.progresso === null &&
      i.destino.destino?.tipo === 'versiculo',
  ),
);

/* Histórico: passagens sem repetir capítulo + leituras + módulo real */
check('histórico unificado soma 6', leitura.historico.length === 6);
check(
  'passagem recente não repete livro:capítulo',
  leitura.historico.filter((i) => i.id === 'historico:passagem:joa:3').length === 1 &&
    leitura.historico.some((i) => i.id === 'historico:passagem:gen:1'),
);
check(
  'recente de exemplo semeado não vira histórico do usuário',
  !leitura.historico.some((i) => i.id === 'historico:modulo:rec-1') &&
    leitura.historico.some(
      (i) => i.id === 'historico:modulo:session-leitura-biblica-Leitor Bíblico',
    ),
);

/* Somente leitura de verdade */
check(
  'adaptadores não gravaram nem apagaram chave nenhuma',
  aparelho.escritas() === 0 &&
    aparelho.mapa.size === antes.size &&
    [...antes].every(([chave, valor]) => aparelho.mapa.get(chave) === valor),
);

/* Aparelho vazio e dado corrompido: estado honesto, sem inventar */
const vazio = adaptadores.lerMinhaBiblioteca(armazenamentoFalso([]));
check(
  'aparelho vazio devolve quatro listas vazias (sem exemplo semeado)',
  vazio.favoritos.length === 0 && vazio.anotacoes.length === 0 &&
    vazio.minhaLeitura.length === 0 && vazio.historico.length === 0,
);
const corrompido = adaptadores.lerMinhaBiblioteca(
  armazenamentoFalso([
    ['dalet_caderno_v1', '{quebrado'],
    ['dalet_reader_favorites_v1', 'não é json'],
    ['dalet_biblioteca_leitura_v1', '[1,2,3]'],
    ['dalet-shell-recentes-v1', '{"x":1}'],
  ]),
);
check(
  'dado corrompido não quebra nem inventa item',
  corrompido.favoritos.length === 0 && corrompido.anotacoes.length === 0 &&
    corrompido.minhaLeitura.length === 0 && corrompido.historico.length === 0,
);

/* Busca universal: passa a achar o Caderno novo, sem gravar */
const aparelhoBusca = armazenamentoFalso(entradasAparelho);
const antesBusca = new Map(aparelhoBusca.mapa);
(globalThis as Record<string, unknown>).window = { localStorage: aparelhoBusca };
const buscaLocal = await import('../src/dalet/busca/buscaLocal');
const indice = buscaLocal.carregarIndiceLocal();
const porTitulo = (titulo: string) =>
  indice.filter((item) => item.resultado.titulo === titulo);

check(
  'busca acha anotação do Caderno novo pelo corpo',
  indice.some(
    (item) => item.resultado.id === 'notas:caderno-novo:caderno-1' &&
      item.corpoNorm.includes('zumbido') &&
      item.resultado.caminho.join(' › ') ===
        'Minha Biblioteca › Anotações › Graça sobre graça' &&
      item.resultado.destino.moduleId === 'notas-estudo' &&
      item.resultado.destino.destino?.tipo === 'nota' &&
      item.resultado.destino.destino.id === 'caderno-1',
  ),
);
check(
  'busca acha devocional e favorito criados no Caderno novo',
  indice.some((item) => item.resultado.id === 'notas:caderno-novo:caderno-2') &&
    indice.some(
      (item) => item.resultado.id === 'notas:caderno-novo:caderno-3' &&
        item.resultado.caminho[1] === 'Favoritos',
    ),
);
check(
  'busca não duplica nota migrada não editada',
  porTitulo('Nota antiga um').length === 1,
);
check(
  'busca mostra título editado no Caderno e esconde o antigo',
  porTitulo('Título editado no Caderno').length === 1 &&
    porTitulo('Título antigo dois').length === 0,
);
check(
  'busca não acha nota na lixeira do Caderno',
  porTitulo('Nota na lixeira').length === 0,
);
check(
  'busca continua achando anotação legada do Leitor',
  indice.some((item) => item.resultado.id === 'notas:anotacao:rom:8:28'),
);
check(
  'buscar não gravou nem apagou chave nenhuma',
  aparelhoBusca.escritas() === 0 &&
    aparelhoBusca.mapa.size === antesBusca.size &&
    [...antesBusca].every(
      ([chave, valor]) => aparelhoBusca.mapa.get(chave) === valor,
    ),
);

/* Sem Caderno ainda: legado continua coberto */
const semCaderno = armazenamentoFalso(
  entradasAparelho.filter(([chave]) => chave !== 'dalet_caderno_v1'),
);
(globalThis as Record<string, unknown>).window = { localStorage: semCaderno };
const indiceSemCaderno = buscaLocal.carregarIndiceLocal();
check(
  'sem Caderno aberto, busca continua achando a nota legada',
  indiceSemCaderno.some(
    (item) => item.resultado.id === 'notas:caderno:note-1',
  ) &&
    adaptadores
      .lerAnotacoesMinhaBiblioteca(semCaderno)
      .some((item) => item.id === 'anotacoes:nota-antiga:note-1'),
);

/* Guardas de fonte: somente leitura e zona na cerca de fronteiras */
const fonteAdaptadores = readFileSync(
  new URL('../src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts', import.meta.url),
  'utf8',
);
const fonteBusca = readFileSync(
  new URL('../src/dalet/busca/buscaLocal.ts', import.meta.url),
  'utf8',
);
const fonteFronteiras = readFileSync(
  new URL('./check-fronteiras.mjs', import.meta.url),
  'utf8',
);
check(
  'adaptadores sem escrita e sem migração embutida',
  !/\.setItem\(|\.removeItem\(|salvarCaderno|migrarLegado/.test(fonteAdaptadores),
);
check(
  'busca lê o Caderno cru saneado, sem carregar gravando',
  fonteBusca.includes('CADERNO_STORAGE_KEY') &&
    fonteBusca.includes('sanearBase') &&
    !/salvarCaderno|migrarLegado/.test(fonteBusca),
);
check(
  'pasta própria registrada como feature na cerca de fronteiras',
  fonteFronteiras.includes("'minha-biblioteca'"),
);
check(
  'chaves lidas são só as existentes declaradas',
  adaptadores.MINHA_BIBLIOTECA_CHAVES_LIDAS.includes('dalet_caderno_v1') &&
    adaptadores.MINHA_BIBLIOTECA_CHAVES_LIDAS.includes(
      'dalet_busca_recentes_v1',
    ) &&
    adaptadores.MINHA_BIBLIOTECA_CHAVES_LIDAS.length === 13,
);

console.log(`\nMinha Biblioteca lote 1: ${passed} verificações OK.`);
