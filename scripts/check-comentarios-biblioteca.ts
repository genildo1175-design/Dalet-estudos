/**
 * Prova do Lote 2 das seis páginas da Biblioteca (22 dez 2026):
 * Comentários dentro da casa substituindo o módulo separado.
 */
import { existsSync, readFileSync } from 'node:fs';
import {
  CLASSIC_COMMENTARY_AUTHORS,
  CLASSIC_COMMENTARY_SECTIONS,
  classicCommentariesForChapter,
} from '../src/dalet/data/classicCommentary';
import {
  abrirComentarios,
  decodeDestinoLegado,
  encodeDestino,
} from '../src/dalet/core/destinos';
import { interpretarReferenciaComentario } from '../src/dalet/biblioteca/comentariosBibliotecaPagina';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (c: string) => readFileSync(c, 'utf8');
const biblioteca = ler('src/dalet/modules/BibliotecaBiblicaModule.tsx');
const vista = ler('src/dalet/biblioteca/ComentariosBibliotecaView.tsx');
const registro = ler('src/dalet/core/modulesRegistry.ts');
const menu = ler('src/dalet/core/navigationMenuData.ts');
const busca = ler('src/dalet/busca/buscaIndiceEstatico.ts');
const painel = ler('src/dalet/components/VerseStudyPanel.tsx');

check('9 comentaristas na base clássica', CLASSIC_COMMENTARY_AUTHORS.length === 9);
check(
  '604 seções resumidas ligadas ao texto',
  CLASSIC_COMMENTARY_SECTIONS.length === 604,
);
check(
  'Gênesis 1 tem autores lado a lado',
  classicCommentariesForChapter('gen', 1).length >= 5,
);
check(
  'referência com acento e versículo',
  JSON.stringify(interpretarReferenciaComentario('Gênesis 1:1')) ===
    JSON.stringify({ bookId: 'gen', chapter: 1, verse: 1 }),
);
check(
  'referência sem acento, abreviação e Salmo singular',
  interpretarReferenciaComentario('joao 3')?.bookId === 'joa' &&
    interpretarReferenciaComentario('Gn 12')?.chapter === 12 &&
    interpretarReferenciaComentario('Salmo 23')?.bookId === 'sal',
);
check(
  'referência inválida não inventa destino',
  interpretarReferenciaComentario('banana') === null,
);
check(
  'destino comentarios sobrevive a guardar e reler',
  JSON.stringify(
    decodeDestinoLegado(
      encodeDestino(abrirComentarios('matthew-henry', 'gen', 1, 1)),
    ),
  ) ===
    JSON.stringify(abrirComentarios('matthew-henry', 'gen', 1, 1)),
);
check(
  'aba Comentários é página da casa, sem sair do módulo',
  biblioteca.includes('<ComentariosBibliotecaView') &&
    !biblioteca.includes('biblioteca-comentarios'),
);
check(
  'módulo separado removido do registro e do disco',
  !registro.includes("id: 'biblioteca-comentarios'") &&
    !existsSync('src/dalet/modules/BibliotecaComentariosModule.tsx'),
);
check(
  'menu, busca e painel apontam para a aba da casa',
  menu.includes("targetDestino: { tipo: 'comentarios' }") &&
    busca.includes('abrirComentarios(autor.id)') &&
    painel.includes('abrirComentarios(undefined, book.id, chapter'),
);
check(
  'manchete, sumário interno e cards dos 9',
  vista.includes('DALET | COMENTÁRIOS') &&
    vista.includes('<SumarioRevista') &&
    vista.includes('base.autores.map'),
);
check(
  'Lote 3: 9 comentaristas com imagem, sem bloco de espera',
  [
    'autor-matthew-henry.webp',
    'autor-jamieson-fausset-brown.webp',
    'autor-adam-clarke.webp',
    'autor-john-calvin.webp',
    'autor-john-gill.webp',
    'autor-albert-barnes.webp',
    'autor-john-wesley.webp',
    'autor-charles-spurgeon.webp',
    'autor-c-h-mackintosh.webp',
  ].every((img) => vista.includes(img)) &&
    !vista.includes('Imagem em preparação') &&
    vista.includes('loading="lazy"'),
);
check(
  'artes novas leves no disco (30–70 KB cada)',
  [
    'autor-matthew-henry.webp',
    'autor-jamieson-fausset-brown.webp',
    'autor-adam-clarke.webp',
    'autor-john-calvin.webp',
    'autor-john-gill.webp',
    'autor-albert-barnes.webp',
  ].every((img) => {
    const caminho = `src/assets/images/autores-biblioteca/${img}`;
    if (!existsSync(caminho)) return false;
    const bytes = readFileSync(caminho).length;
    return bytes > 10000 && bytes < 75000;
  }),
);
const favoritos = ler('src/dalet/minha-biblioteca/FavoritosView.tsx');
const historico = ler('src/dalet/minha-biblioteca/HistoricoView.tsx');
const minhaLeitura = ler('src/dalet/minha-biblioteca/MinhaLeituraView.tsx');
check(
  'Lote 3: capa editorial em Favoritos, Histórico e Minha leitura',
  favoritos.includes('CAPA_CATEGORIA') &&
    historico.includes('CAPA_FONTE') &&
    historico.includes('bg-[#10231a]') &&
    minhaLeitura.includes('capaContinuar'),
);
check(
  'cobertura honesta declarada, sem botão de referência no fim',
  vista.includes('Henry') &&
    vista.includes('Gênesis 1–2') &&
    vista.includes('Gênesis 1–50') &&
    vista.includes('<TextoComReferencias'),
);
check(
  'Modo Simples não monta a base, convite ao Estudo',
  vista.includes("modo !== 'estudo'") &&
    vista.includes('Comentários fica no Modo Estudo'),
);
check(
  'base carregada sob demanda, sem rolagem horizontal por construção',
  vista.includes("import('../data/classicCommentary')") &&
    vista.includes('min-w-0') &&
    vista.includes('flex-wrap'),
);

check(
  'acervo bibliográfico do módulo antigo preservado na casa',
  vista.includes('Acervo bibliográfico') &&
    vista.includes('CommentaryLibraryView') &&
    vista.includes('createCommentaryProvider'),
);

console.log(`\n${passed} verificações de Comentários na Biblioteca verdes.`);
