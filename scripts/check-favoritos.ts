/**
 * Prova do lote 2 da Minha Biblioteca profissional — Favoritos
 * completos (20 dez 2026): fontes reais reunidas (versículos,
 * leituras, comentários, ferramentas da casca e Caderno), busca
 * por referência/conteúdo, ordenação por data/referência/
 * categoria, pastas/etiquetas/observação e coleções temáticas no
 * Caderno sem duplicar base, seleção múltipla, remoção da fonte
 * real preservando a organização, exportação e espelho do
 * Leitor no Caderno sem apagar chave nem perder dado.
 *
 * Roda com `npx tsx scripts/check-favoritos.ts`, sobre
 * armazenamento falso. Tela e celular são teste no aparelho
 * dele — aqui é prova de lógica e escrita nas bases existentes.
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
    removeItem: (chave: string) => {
      mapa.delete(chave);
    },
    keys: () => [...mapa.keys()],
    key: (i: number) => [...mapa.keys()][i] ?? null,
    get length() {
      return mapa.size;
    },
  };
}

const storage = armazenamentoFalso([
  [
    'dalet_reader_favorites_v1',
    JSON.stringify({
      version: 1,
      updatedAt: '2026-12-20T10:00:00.000Z',
      data: {
        'rom:8:28': {
          bookId: 'rom', chapter: 8, verse: 28,
          reference: 'Romanos 8:28', createdAt: '2026-12-18T10:00:00.000Z',
        },
        'joa:3:16': {
          bookId: 'joa', chapter: 3, verse: 16,
          reference: 'João 3:16', createdAt: '2026-12-20T10:00:00.000Z',
        },
      },
    }),
  ],
  [
    'dalet_biblioteca_leitura_v1',
    JSON.stringify({
      'classicos:mackintosh-genesis': {
        progresso: 0.4, favorito: true, atualizadoEm: 1766000000000,
      },
      'povos:assirios': { progresso: 0.9, favorito: false, atualizadoEm: 1 },
    }),
  ],
  ['dalet_commentary_favorites_v1', JSON.stringify(['henry-genesis-1'])],
  ['dalet-shell-favoritos-v1', JSON.stringify(['inst-dicionario-strong'])],
  [
    'dalet_caderno_v1',
    JSON.stringify({
      versao: 1,
      entradas: [
        {
          id: 'legado:favorito:rom:8:28', tipo: 'favorito',
          titulo: 'Romanos 8:28', corpo: 'Para a aula de fé',
          referencia: 'Romanos 8:28', bookId: 'rom', chapter: 8, verse: 28,
          tags: ['fé'], pasta: 'Aulas', fixado: false,
          criadoEm: '2026-12-18T10:00:00.000Z',
          atualizadoEm: '2026-12-19T10:00:00.000Z',
          origem: 'dalet_reader_favorites_v1',
          extra: { legadoAtualizadoEm: '2026-12-18T10:00:00.000Z' },
        },
        {
          id: 'caderno-fav-1', tipo: 'favorito', titulo: 'Salmo do pastor',
          corpo: '', referencia: 'Salmos 23:1', bookId: 'sal', chapter: 23,
          verse: 1, tags: [], pasta: '', fixado: true,
          criadoEm: '2026-12-17T10:00:00.000Z',
          atualizadoEm: '2026-12-17T10:00:00.000Z',
          origem: 'caderno', extra: {},
        },
      ],
      pastas: ['Aulas'], etiquetas: ['fé'], colecoes: [],
      tumulosLegado: [], migradoEm: '2026-12-19T10:00:00.000Z',
    }),
  ],
]);

// O espelho do Leitor usa window.localStorage: aponta para o falso.
(globalThis as Record<string, unknown>).window = { localStorage: storage };

const adaptadores = await import(
  '../src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores'
);
const organizacao = await import(
  '../src/dalet/minha-biblioteca/favoritosOrganizacao'
);
const escrita = await import('../src/dalet/minha-biblioteca/favoritosEscrita');
const leitor = await import('../src/dalet/services/readerPersistenceService');

/* ---------- fontes reais reunidas, sem duplicar ---------- */

let itens = adaptadores.lerFavoritosMinhaBiblioteca(storage);
check('reúne 6 favoritos das 5 fontes reais', itens.length === 6);
check(
  'versículo, leitura, comentário, ferramenta e Caderno presentes',
  ['versiculo', 'leitura', 'comentario', 'ferramenta', 'entrada-caderno'].every(
    (tipo) => itens.some((item) => item.tipo === tipo),
  ),
);
const romanos = itens.find((item) => item.id === 'favoritos:versiculo:rom:8:28')!;
check(
  'organização do Caderno entra no item da fonte, sem duplicar',
  romanos.pasta === 'Aulas' &&
    romanos.etiquetas.includes('fé') &&
    romanos.observacao === 'Para a aula de fé' &&
    itens.filter((item) => item.referencia === 'Romanos 8:28').length === 1,
);
check(
  'comentário e ferramenta, que não apareciam, agora aparecem',
  itens.some((item) => item.tipo === 'comentario') &&
    itens.some((item) => item.tipo === 'ferramenta'),
);

/* ---------- busca e ordenação ---------- */

check(
  'busca por referência sem acento acha o versículo',
  organizacao.filtrarFavoritos(itens, { termo: 'joao 3' }).length === 1,
);
check(
  'busca por conteúdo da observação acha o favorito',
  organizacao.filtrarFavoritos(itens, { termo: 'aula de fe' }).length === 1,
);
check(
  'filtro por categoria e por pasta',
  organizacao.filtrarFavoritos(itens, { categoria: 'versiculos' }).length === 2 &&
    organizacao.filtrarFavoritos(itens, { pasta: 'Aulas' }).length === 1,
);
const recentes = organizacao.ordenarFavoritos(itens, 'recentes');
check(
  'ordenação por data: fixado primeiro, depois o mais recente com data',
  recentes[0].fixado && recentes[1].referencia === 'João 3:16',
);
const porReferencia = organizacao.ordenarFavoritos(
  itens.filter((item) => !item.fixado),
  'referencia',
);
check(
  'ordenação por referência é alfabética',
  porReferencia[0].titulo.localeCompare(porReferencia[1].titulo, 'pt-BR') <= 0,
);
const porCategoria = organizacao.ordenarFavoritos(itens, 'categoria');
check(
  'ordenação por categoria agrupa versículos antes de ferramentas',
  porCategoria.findIndex((item) => item.tipo === 'ferramenta') >
    porCategoria.findIndex((item) => item.tipo === 'versiculo'),
);

/* ---------- seleção múltipla ---------- */

let selecao = organizacao.alternarSelecao(new Set<string>(), itens[0].id);
check('seleção múltipla alterna um item', selecao.size === 1);
selecao = organizacao.alternarSelecaoVisiveis(selecao, itens);
check('selecionar visíveis marca todos', selecao.size === itens.length);
selecao = organizacao.alternarSelecaoVisiveis(selecao, itens);
check('selecionar visíveis de novo limpa', selecao.size === 0);

/* ---------- coleções temáticas e organização no Caderno ---------- */

const colecao = escrita.criarColecaoTematica(storage, 'Sermão da fé');
check(
  'coleção temática criada como registro do Caderno',
  colecao !== null && colecao.etiqueta === 'colecao/sermao-da-fe',
);
const joao = itens.find((item) => item.id === 'favoritos:versiculo:joa:3:16')!;
escrita.organizarFavoritosEmLote(storage, [joao, romanos], {
  colecaoEtiqueta: colecao!.etiqueta,
  etiqueta: 'sermão',
});
itens = adaptadores.lerFavoritosMinhaBiblioteca(storage);
check(
  'lote liga coleção e etiqueta sem apagar organização anterior',
  itens.filter((item) => item.colecoes.includes('Sermão da fé')).length === 2 &&
    itens.find((item) => item.id === romanos.id)!.pasta === 'Aulas',
);
check(
  'filtro por coleção acha os ligados',
  organizacao.filtrarFavoritos(itens, { colecao: 'Sermão da fé' }).length === 2,
);
const ferramenta = itens.find((item) => item.tipo === 'ferramenta')!;
escrita.organizarFavorito(storage, ferramenta, {
  pasta: 'Ferramentas do estudo',
  etiquetas: ['original'],
  observacao: 'Consultar toda semana',
  colecoesEtiquetas: [],
});
itens = adaptadores.lerFavoritosMinhaBiblioteca(storage);
check(
  'organizar ferramenta cria entrada do Caderno sem duplicar item',
  itens.length === 6 &&
    itens.find((item) => item.tipo === 'ferramenta')!.observacao ===
      'Consultar toda semana',
);

/* ---------- exportação real ---------- */

const markdown = organizacao.exportarFavoritosMarkdown(itens);
const json = JSON.parse(organizacao.exportarFavoritosJSON(itens)) as {
  favoritos: unknown[];
  armazenamento: string;
};
check(
  'exportação em lista e JSON com selo deste aparelho',
  markdown.includes('Romanos 8:28') &&
    markdown.includes('Coleções: Sermão da fé') &&
    json.favoritos.length === 6 &&
    json.armazenamento === 'neste-aparelho',
);

/* ---------- remoção da fonte preservando organização ---------- */

const leitura = itens.find((item) => item.tipo === 'leitura')!;
escrita.removerFavoritos(storage, [leitura, romanos]);
itens = adaptadores.lerFavoritosMinhaBiblioteca(storage);
const progresso = JSON.parse(
  storage.getItem('dalet_biblioteca_leitura_v1')!,
) as Record<string, { progresso: number; favorito: boolean }>;
check(
  'remover leitura tira o favorito e mantém o progresso',
  !itens.some((item) => item.tipo === 'leitura') &&
    progresso['classicos:mackintosh-genesis'].favorito === false &&
    progresso['classicos:mackintosh-genesis'].progresso === 0.4,
);
check(
  'remover versículo tira da lista sem apagar a chave do Leitor',
  !itens.some((item) => item.id === romanos.id) &&
    storage.getItem('dalet_reader_favorites_v1') !== null,
);

// Favoritar de novo pelo Leitor: espelho traz a organização de volta.
leitor.persistFavoriteToggle(
  'rom:8:28',
  { bookId: 'rom', chapter: 8, verse: 28, reference: 'Romanos 8:28' },
  {},
);
itens = adaptadores.lerFavoritosMinhaBiblioteca(storage);
const romanosDeVolta = itens.find((item) => item.id === romanos.id);
check(
  'espelho do Leitor restaura favorito com pasta, observação e coleção',
  romanosDeVolta !== undefined &&
    romanosDeVolta.pasta === 'Aulas' &&
    romanosDeVolta.observacao === 'Para a aula de fé' &&
    romanosDeVolta.colecoes.includes('Sermão da fé'),
);

// Favoritar versículo novo pelo Leitor espelha na hora no Caderno.
leitor.persistFavoriteToggle(
  'sal:23:1',
  { bookId: 'sal', chapter: 23, verse: 1, reference: 'Salmos 23:1' },
  {},
);
const base = JSON.parse(storage.getItem('dalet_caderno_v1')!) as {
  entradas: Array<{ id: string; excluidoEm: string | null; pasta: string }>;
};
check(
  'favoritar pelo Leitor cria entrada no Caderno na hora',
  base.entradas.some(
    (e) => e.id === 'legado:favorito:sal:23:1' && !e.excluidoEm,
  ),
);

// Desfavoritar pelo Leitor manda para a lixeira, sem perder dado.
leitor.persistFavoriteToggle(
  'rom:8:28',
  { bookId: 'rom', chapter: 8, verse: 28, reference: 'Romanos 8:28' },
  {},
);
const base2 = JSON.parse(storage.getItem('dalet_caderno_v1')!) as {
  entradas: Array<{ id: string; excluidoEm: string | null; pasta: string }>;
};
const entradaRomanos = base2.entradas.find(
  (e) => e.id === 'legado:favorito:rom:8:28',
);
check(
  'desfavoritar pelo Leitor preserva organização na lixeira',
  entradaRomanos !== undefined &&
    entradaRomanos.excluidoEm !== null &&
    entradaRomanos.pasta === 'Aulas' &&
    storage.getItem('dalet_reader_favorites_v1') !== null,
);

/* ---------- excluir coleção não apaga favorito ---------- */

const antes = adaptadores.lerFavoritosMinhaBiblioteca(storage).length;
escrita.excluirColecaoTematica(storage, colecao!);
itens = adaptadores.lerFavoritosMinhaBiblioteca(storage);
check(
  'excluir coleção mantém os favoritos e tira a ligação',
  itens.length === antes &&
    itens.every((item) => !item.colecoes.includes('Sermão da fé')),
);

/* ---------- preferências persistem ---------- */

const prefs = organizacao.parseFavoritosPrefs(
  JSON.stringify({ nivel: 'professor', ordenacao: 'categoria' }),
  { nivel: 'basico', ordenacao: 'recentes' },
);
check(
  'preferência de nível e ordenação é lida de volta',
  prefs.nivel === 'professor' && prefs.ordenacao === 'categoria',
);
check(
  'preferência inválida volta ao padrão sem quebrar',
  organizacao.parseFavoritosPrefs('lixo', {
    nivel: 'basico',
    ordenacao: 'recentes',
  }).nivel === 'basico',
);

/* ---------- tela: níveis, confirmação, selo e sem rolagem lateral ---------- */

const tela = readFileSync(
  new URL('../src/dalet/minha-biblioteca/FavoritosView.tsx', import.meta.url),
  'utf8',
);
check(
  'tela declara guardado só neste aparelho, sem sincronização',
  tela.includes('Guardados só neste aparelho, sem conta e sem sincronização'),
);
check(
  'tela tem níveis Básico, Estudante e Professor com função real',
  tela.includes('NIVEIS_FAVORITOS') &&
    tela.includes('Coleções temáticas') &&
    tela.includes('Baixar lista (.md)'),
);
check(
  'remoção pede confirmação antes de apagar da lista',
  tela.includes('Confirmar remoção') && tela.includes('Manter favorito'),
);
check(
  'tela sem rolagem horizontal forçada e com alvos de 48px',
  !tela.includes('overflow-x-auto') && tela.includes('min-h-[48px]'),
);
check(
  'busca, ordenação e seleção múltipla na tela',
  tela.includes('Buscar por referência ou conteúdo') &&
    tela.includes('Ordenar por') &&
    tela.includes('Selecionar visíveis'),
);

console.log(`\ncheck-favoritos: ${passed} verificações ok`);
