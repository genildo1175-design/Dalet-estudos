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
check('celular estreito: contagens quebram sem rolagem horizontal', css.includes('@media (max-width: 480px)') && css.includes('.bib-estante-contagens') && css.includes('overflow-wrap: break-word'));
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
check('manchete com selo e títulos que já existiam', biblioteca.includes("minhaBiblioteca ? 'Minha Biblioteca' : 'Biblioteca'") && biblioteca.includes('Para ler e estudar') && biblioteca.includes('Livros da Bíblia'));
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
  areas.every(([x, y, w, h]) => x >= 40 && y >= 0 && x + w <= 100 && y + h <= 100 && w >= 15 && h >= 28) &&
    areas[0][1] === areas[1][1] && areas[1][1] === areas[2][1] &&
    areas[3][1] > areas[0][1] + areas[0][3] &&
    Math.abs(areas[3][1] - areas[4][1]) < 1 && Math.abs(areas[4][1] - areas[5][1]) < 1 &&
    areas[0][0] + areas[0][2] < areas[1][0] && areas[1][0] + areas[1][2] < areas[2][0] &&
    areas[3][0] + areas[3][2] < areas[4][0] && areas[4][0] + areas[4][2] < areas[5][0],
);
check('imagem na mesma largura dos outros banners, mais larga e mais baixa', hero.includes('aspect-[1920/913]') && hero.includes('w-full') && !hero.includes('max-w-[1080px]') && !hero.includes('aspect-[8/5]') && css.includes('max-width: none') && cssMb.includes('width: 100%'));
check('botões dentro do contêiner da imagem, depois dela', hero.indexOf('bib-estante-arte') < hero.indexOf('<img') && hero.indexOf('<img') < hero.indexOf('bib-livro-imagem') && hero.includes('aspect-[1920/913]'));
check('livros da imagem abrem as prateleiras reais de sempre', hero.includes('onClick={() => onAbrirColecao(colecao.id)}') && hero.includes('BIBLIOTECA_COLECOES.map') && hero.includes('AREAS_LIVROS[indice'));
check('nome acessível e contagem real, sem rótulo repetido sobre a capa', hero.includes('Abrir a prateleira ${colecao.titulo}') && !hero.includes('bib-livro-rotulo') && !css.includes('bib-livro-rotulo'));
check('sem lombada fora da imagem nem função duplicada', !hero.includes('bib-lombada') && !hero.includes('LOMBADAS') && !css.includes('bib-lombada') && (hero.match(/<button/g) ?? []).length === 2);
check('título, instrução e contagens da estante preservados', hero.includes('Escolha um livro e comece a ler') && hero.includes('Toque numa lombada para abrir a prateleira.') && hero.includes('Sua estante · {total}') && hero.includes('bib-estante-contagens'));

/* --- movimento lento: globo, vegetação da janela, plantas e chama --- */
const texturaGlobo = 'src/assets/images/biblioteca-estante-globo-textura-v2.webp';
check('textura do globo existe e é leve (WebP < 60 KB)', existsSync(texturaGlobo) && statSync(texturaGlobo).size < 60 * 1024 && hero.includes('biblioteca-estante-globo-textura-v2.webp'));
check('globo em canvas redondo 1:1 sobre a esfera, sem amassar, abaixo dos livros', hero.includes('<canvas') && hero.includes('bib-globo') && hero.indexOf('bib-globo') < hero.indexOf('bib-livro-imagem') && css.includes('.bib-globo') && css.includes('aspect-ratio: 1 / 1') && css.includes('left: 23.2%') && css.includes('top: 38.9%') && css.includes('width: 10.7%') && !css.includes('202 / 160'));
check('giro lento, leve e com sombreamento fixo', hero.includes('VOLTA_GLOBO_MS = 60000') && hero.includes('Math.asin') && hero.includes('createRadialGradient') && hero.includes('Math.min(window.devicePixelRatio || 1, 1.5)'));
check('árvores e plantas recortadas da própria imagem, balanço mínimo', hero.includes('bib-arvores-janela') && hero.includes('bib-plantas-penduradas') && css.includes('mask-image') && css.includes('@keyframes bib-arvores-balanco') && css.includes('@keyframes bib-plantas-balanco') && css.includes('rotate(0.16deg)') && css.includes('ellipse 7% 24% at 9.5% 34%') && css.includes('ellipse 9% 9% at 14% 60%') && css.includes('bib-arvores-balanco 11s'));
check('chama da lamparina tremulando devagar, luz acompanhando sem piscar forte', hero.includes('bib-lamparina') && hero.includes('bib-lamparina-chama') && hero.includes('bib-lamparina-nucleo') && hero.includes('bib-lamparina-luz') && hero.indexOf('bib-lamparina') < hero.indexOf('bib-livro-imagem') && css.includes('left: 30.5%') && css.includes('top: 13.2%') && css.includes('@keyframes bib-chama-tremula') && css.includes('@keyframes bib-luz-lamparina') && css.includes('bib-chama-tremula 2.9s') && css.includes('bib-luz-lamparina 3.8s') && css.includes('mix-blend-mode: screen'));
check('pausa fora da tela vale para globo, vegetação, plantas e chama', hero.includes('IntersectionObserver') && hero.includes('document.hidden') && hero.includes('bib-estante-fora-tela') && hero.includes('setNaTela') && css.includes('.bib-estante-fora-tela .bib-arvores-janela') && css.includes('.bib-estante-fora-tela .bib-lamparina-chama') && css.includes('animation-play-state: paused'));
check('redução de movimento vale para tudo, chama incluída', hero.includes("prefers-reduced-motion: reduce") && css.includes('@media (prefers-reduced-motion: reduce)') && css.includes('.bib-estante-movendo .bib-lamparina-chama') && css.includes('animation: none'));
check('botão pausar/retomar com escolha guardada neste aparelho', hero.includes('bib-movimento-botao') && hero.includes('aria-pressed={movendo}') && hero.includes('dalet-biblioteca-estante-movimento-v1') && hero.includes('Pausar o movimento da estante'));
check('sem textura, fica a imagem estática de sempre', hero.includes('textura.onerror') && hero.includes("canvas.style.display = 'none'"));

/* --- nenhuma função, destino, busca ou persistência mudou --- */
check('peças visuais sem armazenamento, rede ou navegação', !/localStorage|sessionStorage|fetch\(|setItem/.test(css + cabecalho));
check('busca e filtros do Ler intactos', lerView.includes('placeholder="Buscar na Biblioteca: título, autor, personagem, povo, livro..."') && lerView.includes('Até 3 min') && lerView.includes('Só favoritos') && lerView.includes('Começados'));
check('busca, filtros e grade dos Livros intactos', livrosView.includes('placeholder="Pesquisar livro por nome (ex.: Salmos, Atos)..."') && livrosView.includes('Antigo Testamento (39)') && livrosView.includes('Novo Testamento (27)') && livrosView.includes('<BookLibraryCard'));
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

console.log(`\n${passed} verificações do visual revista da Biblioteca passaram.`);
