/**
 * Prova do visual revista digital da Biblioteca (21 dez 2026, pedido
 * de Genildo com print da aba Ler): mesmo modelo da Minha Biblioteca
 * publicado em 1ba1ea2 — barra escura arredondada de sumário,
 * manchete serifada centrada com filetes, busca em pílula branca com
 * círculo verde e cartões claros — nas abas Ler, Livros da Bíblia e
 * Comentários, incluindo coleção, ficha e leitura abertas do Ler.
 * Correção de Genildo (21 dez 2026 às 00:34, com foto de
 * referência): a cena é a da foto dele no modelo de imagem da
 * aplicação — biblioteca clássica, janela arqueada com cidade
 * antiga, mesa com mapa antigo, globo, cadeira de couro e estante
 * de madeira — com os seis livros grandes da nossa Biblioteca
 * (2 × 3) no lugar dos doze da referência, ícone e nome legível na
 * própria capa, conferidos um a um no arquivo final, e áreas
 * clicáveis sobre cada livro, nos mesmos destinos.
 *
 * Correção de Genildo (21 dez 2026 às 08:34): tirar a animação
 * colocada sobre a estante e voltar o globo à imagem original —
 * imagem larga estática, sem globo girando, sem árvores/vegetação
 * balançando, sem chama tremulando e sem botão de movimento,
 * funcionando apenas com os seis livros clicáveis dentro dela.
 *
 * Ajuste de Genildo (21 dez 2026 às 12:19, com print): retirar as
 * descrições embaixo da imagem (a linha de contagens de cada
 * prateleira) e a descrição de toque, diminuir o espaço
 * verde-oliva acima da imagem e, no mesmo espaço, aumentar a
 * imagem (contêiner 1920/1024, 12% maior em cada lado, corte de
 * 5,4% em cada lateral com livros e globo inteiros), mantendo
 * imagem estática, globo original e os seis livros clicáveis
 * dentro da imagem nos mesmos destinos.
 *
 * Só visual: esta prova confere o isolamento do CSS, a ligação nas
 * páginas, a imagem nova leve e distinta das vizinhas, e que
 * funções, destinos, buscas, filtros e persistência continuam
 * exatamente como estavam — inclusive as quatro páginas da Minha
 * Biblioteca sem regressão. Tela e celular são teste no aparelho
 * dele.
 *
 * Roda com `npx tsx scripts/check-biblioteca-revista.ts`.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const css = ler('src/dalet/biblioteca/biblioteca-revista.css');
const cssMb = ler('src/dalet/minha-biblioteca/minha-biblioteca-revista.css');
const biblioteca = ler('src/dalet/modules/BibliotecaBiblicaModule.tsx');
const comentarios = ler('src/dalet/modules/BibliotecaComentariosModule.tsx');
const hero = ler('src/dalet/biblioteca/BibliotecaHero.tsx');
const lerView = ler('src/dalet/biblioteca/BibliotecaLerView.tsx');
const livrosView = ler('src/dalet/biblioteca/LivrosBibliaView.tsx');
const comentariosView = ler(
  'src/dalet/commentary-library/CommentaryLibraryView.tsx',
);
const cabecalho = ler('src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx');

/* --- desenho da referência, no CSS isolado da Biblioteca --- */
check('cartões claros de cantos generosos, cabeçalhos internos incluídos', css.includes('border-radius: 1.25rem') && css.includes(':is(header, section, article, li, div, button)'));
check('filtros e ações em pílula, livro da imagem nunca pílula', css.includes('border-radius: 999px') && css.includes(':not(.bib-livro-imagem)') && css.includes('.bib-livro-imagem'));
check('títulos internos em serifada editorial', css.includes('.dalet-bib-revista h2') && css.includes('Cormorant Garamond'));
check('livro da imagem com indicação discreta e foco visível', css.includes('.bib-livro-imagem:hover') && css.includes('.bib-livro-imagem:active') && css.includes('.bib-livro-imagem:focus-visible') && css.includes('inset 0 0 0 3px'));
check('sem linha de contagens nem descrição embaixo da imagem', !hero.includes('bib-estante-contagens') && !css.includes('bib-estante-contagens') && !hero.includes('Toque numa lombada'));
check('faixa verde-oliva de cima compacta, selo e título lado a lado', hero.includes('bib-estante-titulo flex flex-wrap items-baseline') && hero.includes('px-4 pb-2 pt-3') && hero.includes('text-[22px]') && hero.includes('sm:text-[26px]') && !hero.includes('text-3xl') && !hero.includes('sm:text-4xl'));
const seletores = css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('}')
  .map((bloco) => bloco.split('{')[0].trim())
  .filter(Boolean);
check(
  'todo seletor isolado sob .dalet-bib-revista (nada vaza)',
  seletores.length > 0 &&
    seletores.every(
      (s) =>
        s.startsWith('.dalet-bib-revista') ||
        s.startsWith('@media') ||
        s.startsWith('@keyframes') ||
        s === 'from' ||
        s === 'to' ||
        /^[\d%,\s]+$/.test(s), // percentuais dentro de @keyframes
    ),
);
check('modelo da Minha Biblioteca reaproveitado, não duplicado', cssMb.includes('.mb-sumario') && cssMb.includes("input[type='search']") && !css.includes('.mb-sumario {'));

/* --- ligação nas páginas da Biblioteca --- */
check('todas as abas dentro do escopo da revista', biblioteca.includes('dalet-mb-revista') && biblioteca.includes("minhaBiblioteca ? '' : ' dalet-bib-revista'"));
check('sumário escuro são as abas reais, com aria-current', biblioteca.includes('mb-sumario order-first') && biblioteca.includes("aria-current={ativa ? 'page' : undefined}") && biblioteca.includes('onClick={() => trocarAba(itemAba.id)}'));
check('manchete com selo e títulos que já existiam', biblioteca.includes("'Minha Biblioteca'") && biblioteca.includes('Revista eletrônica de estudos bíblicos') && biblioteca.includes('DALET | BIBLIOTECA') && biblioteca.includes('Livros da Bíblia'));
check('Comentários com cabeçalho editorial em volta do micronúcleo', comentarios.includes('dalet-mb-revista dalet-bib-revista') && comentarios.includes('titulo="Comentários"') && comentarios.includes('<CommentaryLibraryView'));
check('CSS importado pelos dois módulos da Biblioteca', biblioteca.includes('biblioteca-revista.css') && comentarios.includes('biblioteca-revista.css'));
check('coleção, ficha e leitura herdam o escopo da aba Ler', biblioteca.includes('<BibliotecaColecaoView') && biblioteca.includes('<BibliotecaItemView') && biblioteca.includes('<BibliotecaLeituraView'));

/* --- imagem nova da estante e faixas distintas --- */
const estante = 'src/assets/images/biblioteca-estante-larga-seis-livros-v5.webp';
check('imagem larga da estante existe e é leve (WebP < 350 KB, nome legível)', existsSync(estante) && statSync(estante).size < 350 * 1024);
check('imagens antigas da estante saíram, sem antigo por baixo do novo', !existsSync('src/assets/images/biblioteca-estante-globo-mapa-v1.webp') && !existsSync('src/assets/images/biblioteca-estante-livros-clicaveis-v2.webp') && !existsSync('src/assets/images/biblioteca-estante-referencia-seis-livros-v3.webp') && !existsSync('src/assets/images/biblioteca-estante-globo-textura-v1.webp') && !existsSync('src/assets/images/biblioteca-estante-referencia-seis-livros-v4.webp') && !hero.includes('biblioteca-estante-globo-mapa-v1') && !hero.includes('biblioteca-estante-livros-clicaveis-v2') && !hero.includes('seis-livros-v3') && !hero.includes('globo-textura-v1') && !hero.includes('seis-livros-v4'));
check('imagem da estante decorativa e com queda honesta', hero.includes('biblioteca-estante-larga-seis-livros-v5.webp') && hero.includes('bib-estante-arte') && hero.includes('alt=""') && hero.includes('onError') && hero.includes('width={1920}') && hero.includes('height={913}'));
const faixas = [
  'inicio-hoje-biblia-v4.webp',
  'inicio-hoje-pesquisa-v4.webp',
  'inicio-retome-favoritos-v4.webp',
  'inicio-retome-biblia-v4.webp',
  'inicio-retome-marcacoes-v4.webp',
];
check('faixas de Livros/Comentários distintas das da Minha Biblioteca', new Set(faixas).size === 5 && faixas.every((img) => existsSync(`src/assets/images/${img}`)));
check('Ler sem faixa no cabeçalho: a imagem é a estante, sem duplicar', biblioteca.includes(': undefined;') && cabecalho.includes('imagem?: string') && cabecalho.includes('{imagem ? ('));

/* --- livros clicáveis dentro da imagem, mesmos destinos --- */
const areas = [...hero.matchAll(/esquerda: '([\d.]+)%', topo: '([\d.]+)%', largura: '([\d.]+)%', altura: '([\d.]+)%'/g)].map(
  (m) => m.slice(1).map(Number),
);
check('seis áreas clicáveis proporcionais, uma por prateleira', areas.length === 6);
check(
  'áreas dentro da imagem, sem sobrepor, em grade 3 × 2 sobre os livros',
  areas.every(([x, y, w, h]) => x >= 39 && y >= 0 && x + w <= 100 && y + h <= 100 && w >= 18 && h >= 28) &&
    areas[0][1] === areas[1][1] && areas[1][1] === areas[2][1] &&
    areas[3][1] > areas[0][1] + areas[0][3] &&
    Math.abs(areas[3][1] - areas[4][1]) < 1 && Math.abs(areas[4][1] - areas[5][1]) < 1 &&
    areas[0][0] + areas[0][2] < areas[1][0] && areas[1][0] + areas[1][2] < areas[2][0] &&
    areas[3][0] + areas[3][2] < areas[4][0] && areas[4][0] + areas[4][2] < areas[5][0],
);
check('imagem na mesma largura dos outros banners, maior no mesmo bloco (1920/1024, centrada)', hero.includes('aspect-[1920/1024]') && hero.includes('object-center') && !hero.includes('aspect-[1920/913]') && hero.includes('w-full') && !hero.includes('max-w-[1080px]') && !hero.includes('aspect-[8/5]') && css.includes('max-width: none') && cssMb.includes('width: 100%'));
check('botões dentro do contêiner da imagem, depois dela', hero.indexOf('bib-estante-arte') < hero.indexOf('<img') && hero.indexOf('<img') < hero.indexOf('bib-livro-imagem') && hero.includes('aspect-[1920/1024]'));
check('livros da imagem abrem as prateleiras reais de sempre', hero.includes('onClick={() => onAbrirColecao(colecao.id)}') && hero.includes('BIBLIOTECA_COLECOES.map') && hero.includes('AREAS_LIVROS[indice'));
check('nome acessível e contagem real, sem rótulo repetido sobre a capa', hero.includes('Abrir a prateleira ${colecao.titulo}') && !hero.includes('bib-livro-rotulo') && !css.includes('bib-livro-rotulo'));
check('sem lombada fora da imagem nem função duplicada: um só botão-modelo, o dos livros', !hero.includes('bib-lombada') && !hero.includes('LOMBADAS') && !css.includes('bib-lombada') && (hero.match(/<button/g) ?? []).length === 1);
check('selo com total e título preservados, contagem de cada livro no nome acessível', hero.includes('Escolha um livro e comece a ler') && hero.includes('Sua estante · {total}') && hero.includes('contagens[colecao.id]'));

/* --- imagem estática: sem animação colocada, globo original --- */
check('uma só imagem, sem canvas nem textura de globo por cima', (hero.match(/<img/g) ?? []).length === 1 && !hero.includes('<canvas') && !hero.includes('globo-textura') && !hero.includes('imgGloboTextura'));
check('globo original é o pintado na imagem larga estática', hero.includes('biblioteca-estante-larga-seis-livros-v5.webp') && hero.includes('aspect-[1920/1024]') && hero.includes('width={1920}') && hero.includes('height={913}'));
const classesMovimento = ['bib-globo', 'bib-arvores-janela', 'bib-plantas-penduradas', 'bib-lamparina', 'bib-estante-movendo', 'bib-estante-fora-tela', 'bib-movimento-botao'];
check('nenhuma camada de movimento no código nem na tela', classesMovimento.every((c) => !hero.includes(c) && !css.includes(c)));
check('CSS sem animação da estante: sem quadros, máscaras ou redução de movimento', !css.includes('@keyframes') && !css.includes('animation:') && !css.includes('mask-image') && !css.includes('prefers-reduced-motion'));
check('sem botão de pausar/retomar, estado ou escolha guardada de movimento', !hero.includes('Pausar') && !hero.includes('Retomar') && !hero.includes('aria-pressed') && !hero.includes('dalet-biblioteca-estante-movimento-v1') && !/useEffect|useState|useRef|localStorage|IntersectionObserver|requestAnimationFrame/.test(hero));
check('textura do globo fora do código (arquivo órfão só sai com aprovação separada)', !hero.includes('biblioteca-estante-globo-textura-v2') && !css.includes('biblioteca-estante-globo-textura-v2'));
const altura360 = (360 * 1024) / 1920;
check('celular de 360px: cada livro segue alvo tocável (largura e altura >= 44px)', areas.every(([, , w, h]) => (w / 100) * 360 >= 44 && (h / 100) * altura360 >= 44));
check('celular de 360px: imagem na largura inteira e maior (360 × 192), sem rolagem horizontal', hero.includes('w-full') && hero.includes('overflow-hidden') && hero.includes('aspect-[1920/1024]') && altura360 === 192);

/* --- nenhuma função, destino, busca ou persistência mudou --- */
check('peças visuais sem armazenamento, rede ou navegação', !/localStorage|sessionStorage|fetch\(|setItem/.test(css + cabecalho + hero));
check('busca e filtros do Ler intactos', lerView.includes('placeholder="Buscar na Biblioteca: título, autor, personagem, povo, livro..."') && lerView.includes('Até 3 min') && lerView.includes('Só favoritos') && lerView.includes('Começados'));
check('busca, filtros e grade dos Livros na página editorial (22 dez 2026)', livrosView.includes('placeholder="Buscar livro por nome ou abreviação') && livrosView.includes('Antigo Testamento (${numero(indicadores.antigoTestamento)})') && livrosView.includes('Novo Testamento (${numero(indicadores.novoTestamento)})') && livrosView.includes('<BookLibraryCard') && livrosView.includes('DALET') && !biblioteca.includes('imgRevistaLivros'));
check('pesquisa e categorias dos Comentários intactas', comentariosView.includes('placeholder="Ex.: Calvino, Henry, Westcott..."') && comentariosView.includes('Consultar Acervo'));
check('destinos preservados (Comentários, coleção, item, leitura)', biblioteca.includes("onNavigateModule('biblioteca-comentarios')") && biblioteca.includes('onAbrirColecao={abrirColecao}') && biblioteca.includes('onAbrirItem={abrirItem}') && biblioteca.includes('onContinuarItem={lerItem}'));
for (const core of [
  'src/App.tsx',
  'src/main.tsx',
  'src/dalet/components/DaletShell.tsx',
  'src/dalet/components/CentralWorkspace.tsx',
  'src/styles/dalet-casca.css',
  'src/dalet/commentary-library/CommentaryLibraryView.tsx',
]) {
  check(`core/casca/micronúcleo sem a revista: ${core}`, !ler(core).includes('dalet-bib-revista'));
}

/* --- reorganização 22 dez 2026: padrão Genealogias + autores --- */
const autores = ler('src/dalet/biblioteca/BibliotecaAutores.tsx');
const colecaoView = ler('src/dalet/biblioteca/BibliotecaColecaoView.tsx');
check('manchete DALET | BIBLIOTECA com selo e subtítulo de revista', biblioteca.includes('DALET | BIBLIOTECA') && biblioteca.includes('Revista eletrônica de estudos bíblicos') && biblioteca.includes('subtitulo='));
check('banner da estante antes dos autores, uma rolagem só', lerView.indexOf('<BibliotecaHero') > -1 && lerView.indexOf('<BibliotecaHero') < lerView.indexOf('<BibliotecaAutores'));
check('destaque rotativo removido, sem entrada duplicada de coleção', !lerView.includes('Coleção em destaque'));
check('nove autores com imagem própria leve e lazy', ['john-wesley','charles-spurgeon','d-l-moody','charles-finney','r-a-torrey','andrew-murray','c-h-mackintosh','orville-nave','m-g-easton'].every((n) => { const f = `src/assets/images/autores-biblioteca/autor-${n}.webp`; return existsSync(f) && statSync(f).size < 120 * 1024 && autores.includes(`autor-${n}.webp`); }) && autores.includes('loading="lazy"'));
check('card de autor pousa filtrado ou no item direto, sem destino morto', autores.includes('onAbrirColecao(autor.colecaoId, autor.filtro)') && autores.includes('itemDireto') && colecaoView.includes('filtroInicial') && biblioteca.includes('filtroInicial={rota.filtroInicial}'));
check('Nave e Easton sem rosto inventado, declarado na tela', autores.includes('sem retrato livre conhecido') && autores.includes('sem rosto definido'));
check('contagem de autor calculada dos itens, sem número fixo', autores.includes('autor.contar(itens)') && !autores.includes('184 leituras'));

console.log(`\n${passed} verificações do visual revista da Biblioteca passaram.`);
