/**
 * Prova do Centro de Estudos, primeira etapa (25 dez 2026).
 * Porta em "Estudos", cinco departamentos ligando só ao existente,
 * sem duplicar função e sem prometer o que ainda não existe.
 */
import { readFileSync } from 'node:fs';

let falhas = 0;
function ok(condicao: boolean, rotulo: string) {
  if (!condicao) {
    falhas += 1;
    console.error(`FALHA: ${rotulo}`);
  }
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const modulo = ler('src/dalet/modules/CentroEstudosModule.tsx');
const registro = ler('src/dalet/core/modulesRegistry.ts');
const navegacao = ler('src/dalet/core/navigation.ts');
const menuDados = ler('src/dalet/core/navigationMenuData.ts');
const lateralLeitor = ler('src/dalet/components/reader/ReaderWebSidebar.tsx');
const casca = ler('src/dalet/components/DaletShell.tsx');
const barraInferior = ler('src/dalet/components/DaletBottomNav.tsx');

ok(navegacao.includes("'centro-estudos'"), 'id centro-estudos no tipo de navegação');
ok(
  registro.includes("id: 'centro-estudos'") &&
    registro.includes("lazy(() => import('../modules/CentroEstudosModule'))") &&
    registro.includes("modos: ['estudo']"),
  'módulo preguiçoso registrado, só no Modo Estudo',
);
ok(
  lateralLeitor.includes("label: 'Estudos'") &&
    lateralLeitor.includes("onNavigateModule('centro-estudos')"),
  'Estudos do menu verde do Leitor abre o Centro',
);
ok(casca.includes("handleNavigateModule('centro-estudos')"), 'aba Estudos da barra inferior abre o Centro');
ok(barraInferior.includes("activeModuleId === 'centro-estudos'"), 'barra inferior marca Estudos ativo no Centro');
ok(
  menuDados.includes("id: 'cat-centro-estudos'") &&
    menuDados.includes("title: 'Centro de Estudos'") &&
    menuDados.includes("id: 'nav-centro-estudos'") &&
    menuDados.includes("targetModuleId: 'centro-estudos'"),
  'Centro de Estudos é o menu principal no lugar de Idiomas Originais',
);
// Correção de Genildo (25 dez 2026, print): o que já mora nos
// departamentos do Centro não aparece de novo como submenu fora.
for (const fora of [
  "title: 'Idiomas Originais'",
  "id: 'cat-idiomas'",
  "id: 'nav-hebraico'",
  "id: 'nav-grego'",
  "id: 'nav-dicionario-strong'",
  "id: 'nav-lexico-hebraico'",
  "id: 'nav-lexico-grego'",
  "id: 'nav-morfologia'",
  "id: 'nav-sintaxe'",
  "id: 'nav-laboratorio-idiomas'",
]) {
  ok(!menuDados.includes(fora), `sem duplicação fora do Centro: ${fora}`);
}
const menuLateral = ler('src/dalet/components/DaletNavigationMenu.tsx');
ok(
  menuLateral.includes('itemDireto') &&
    menuLateral.includes('handleToolClick(direto)'),
  'menu principal do Centro abre direto, sem submenu repetido',
);

const departamentos = [
  'Texto e Leitura',
  'Léxico e Vocabulário',
  'Gramática e Análise Linguística',
  'Laboratório de Pesquisa',
  'Aprendizagem e Formação',
];
for (const titulo of departamentos) {
  ok(modulo.includes(titulo), `departamento presente: ${titulo}`);
}
ok((modulo.match(/numero: '0[1-5]'/g) ?? []).length === 5, 'cinco departamentos numerados');

const destinos = [
  'biblia-interlinear',
  'leitura-biblica',
  'comparador-traducoes',
  'dicionario-strong',
  'lexico-hebraico',
  'lexico-grego',
  'concordancia-biblica',
  'dicionario-nomes',
  'analise-morfologica',
  'analise-sintatica',
  'hebraico-biblico',
  'grego-biblico',
  'laboratorio-exegese',
  'pesquisa-avancada',
  'referencias-cruzadas',
  'laboratorio-hermeneutica',
  'exegese',
  'laboratorio-idiomas',
];
for (const destino of destinos) {
  ok(modulo.includes(`modulo: '${destino}'`), `ferramenta existente ligada: ${destino}`);
  ok(registro.includes(`id: '${destino}'`), `destino registrado: ${destino}`);
}

// Honestidade: nada de promessa do que não existe nem bastidor na tela.
for (const proibido of ['aramaico', 'em breve', 'piloto', 'lote', 'login', 'curso completo', 'flashcard']) {
  ok(!modulo.toLowerCase().includes(proibido), `sem promessa/bastidor: ${proibido}`);
}
ok(modulo.includes('SumarioRevista'), 'padrão Genealogias (sumário de revista)');
ok(modulo.includes('max-w-[1440px]'), 'contêiner único de 1440px');
// Esboços e Chave Exegética intactos nesta leva.
ok(lateralLeitor.includes("onNavigateModule('descobrir')"), 'Esboços do menu verde intacto');

// Lote 2: Chave Exegética ligada aos departamentos, retorno exato.
const chave = ler('src/dalet/components/reader/ReaderExegeticalKey.tsx');
const painel = ler('src/dalet/components/reader/ReaderStudyPanel.tsx');
const leitor = ler('src/dalet/modules/LeituraBiblicaModule.tsx');
const destinosFonte = ler('src/dalet/core/destinos.ts');
for (const dep of ['centro-texto-leitura', 'centro-lexico', 'centro-gramatica', 'centro-pesquisa']) {
  ok(chave.includes(`departamento: '${dep}'`), `atalho da Chave para ${dep}`);
  ok(modulo.includes(`id: '${dep}'`), `departamento existe no Centro: ${dep}`);
}
ok(chave.includes('aria-label={item.rotulo}') && chave.includes('title={item.rotulo}'), 'atalhos só com símbolo, nome no rótulo acessível');
ok(chave.includes('Estudar este capítulo no Centro de Estudos'), 'capítulo sem Chave completa também liga ao Centro');
ok(painel.includes('onOpenCentro={props.onOpenCentro}'), 'painel repassa o atalho');
ok(leitor.includes("onNavigateModule('centro-estudos', abrirCentroPalavra({"), 'Leitor navega ao Centro com a palavra');
ok(destinosFonte.includes("'centro-palavra'") && destinosFonte.includes("case 'centro':"), 'destino tipado centro-palavra com leitura do salvo');
ok(modulo.includes('PALAVRA EM ESTUDO') && modulo.includes('↩'), 'Centro mostra a palavra e o retorno só com símbolo');
ok(modulo.includes('abrirVersiculo(contexto.bookId, contexto.chapter, contexto.verse)'), 'retorno exato ao livro, capítulo e versículo');
ok(modulo.includes('abrirStrong(contexto.code!)') && modulo.includes('abrirBusca(contexto.original!)'), 'ações diretas Strong e Concordância da palavra');

// Lote 3: hebraico introdutório no departamento 05, com exercícios e
// progresso somente neste aparelho, carregando só ao abrir.
const hebraico = ler('src/dalet/centro/HebraicoIntrodutorio.tsx');
ok(modulo.includes("lazy(() => import('../centro/HebraicoIntrodutorio'))"), 'aulas preguiçosas, só ao abrir');
ok(modulo.includes("departamento.id === 'centro-aprendizagem'"), 'formação dentro do departamento 05');
ok(modulo.includes('Hebraico introdutório'), 'cartão da formação no Centro');
ok((hebraico.match(/id: '(direcao-alfabeto|vogais-niqqud|genesis-1-1|artigo-preposicoes|substantivo|raiz-verbo)'/g) ?? []).length === 6, 'seis aulas introdutórias');
ok((hebraico.match(/pergunta: '/g) ?? []).length === 18, 'dezoito exercícios, três por aula');
ok((hebraico.match(/certa: [0-2],/g) ?? []).length === 18, 'cada exercício com resposta certa');
ok(hebraico.includes('Estudo gerado por IA · não revisado'), 'selo honesto do conteúdo gerado');
ok(hebraico.includes('Gesenius') && hebraico.includes('1910') && hebraico.includes('domínio público'), 'fonte clássica livre citada');
ok(hebraico.includes("'dalet-centro-hebraico-progresso-v1'"), 'progresso persistido neste aparelho');
ok(hebraico.includes('neste aparelho'), 'progresso local declarado na tela');
ok(hebraico.includes("onNavigateModule('laboratorio-idiomas')"), 'alfabeto reaproveita o Laboratório, sem duplicar');
ok(hebraico.includes('abrirVersiculo('), 'passagens ligadas ao versículo exato');
for (const proibido of ['em breve', 'piloto', 'login', 'sincroniz']) {
  ok(!hebraico.toLowerCase().includes(proibido), `sem promessa/bastidor nas aulas: ${proibido}`);
}

// Lote 4: grego introdutório no departamento 05, mesmo padrão do
// hebraico, exercícios e progresso somente neste aparelho.
const grego = ler('src/dalet/centro/GregoIntrodutorio.tsx');
ok(modulo.includes("lazy(() => import('../centro/GregoIntrodutorio'))"), 'aulas de grego preguiçosas, só ao abrir');
ok(modulo.includes('Grego introdutório'), 'cartão da formação de grego no Centro');
ok(modulo.includes("'dalet-centro-grego-aberto-v1'"), 'abrir/fechar grego persiste');
ok((grego.match(/id: '(alfabeto-koine|espiritos-acentos|joao-1-1|artigo-casos|substantivo-declinacoes|verbo-aspecto)'/g) ?? []).length === 6, 'seis aulas introdutórias de grego');
ok((grego.match(/pergunta: '/g) ?? []).length === 18, 'dezoito exercícios de grego, três por aula');
ok((grego.match(/certa: [0-2],/g) ?? []).length === 18, 'cada exercício de grego com resposta certa');
ok(grego.includes('Estudo gerado por IA · não revisado'), 'selo honesto do conteúdo gerado de grego');
ok(grego.includes('Robertson') && grego.includes('1914') && grego.includes('domínio público'), 'fonte clássica livre de grego citada');
ok(grego.includes("'dalet-centro-grego-progresso-v1'"), 'progresso de grego persistido neste aparelho');
ok(grego.includes('neste aparelho'), 'progresso local de grego declarado na tela');
ok(grego.includes("onNavigateModule('laboratorio-idiomas')"), 'alfabeto grego reaproveita o Laboratório, sem duplicar');
ok(grego.includes("livro: 'joa'"), 'passagens de grego ligadas ao versículo exato');
for (const proibido of ['em breve', 'piloto', 'login', 'sincroniz']) {
  ok(!grego.toLowerCase().includes(proibido), `sem promessa/bastidor nas aulas de grego: ${proibido}`);
}

// Lote 5: biblioteca acadêmica no departamento 04, catálogo pequeno
// conferido obra a obra, só domínio público, link para a fonte.
const biblioteca = ler('src/dalet/centro/BibliotecaAcademica.tsx');
ok(modulo.includes("lazy(() => import('../centro/BibliotecaAcademica'))"), 'catálogo preguiçoso, só ao abrir');
ok(modulo.includes("departamento.id === 'centro-pesquisa'"), 'biblioteca dentro do departamento 04');
ok(modulo.includes('Biblioteca acadêmica'), 'cartão da biblioteca no Centro');
ok(modulo.includes("'dalet-centro-biblioteca-aberta-v1'"), 'abrir/fechar biblioteca persiste');
ok((biblioteca.match(/id: '(gesenius-gramatica|bdb-lexico|driver-tempos|strack-aramaico|wright-semitico|robertson-gramatica|thayer-lexico|moulton-prolegomena|burton-sintaxe|westcott-hort)'/g) ?? []).length === 10, 'dez obras catalogadas');
ok((biblioteca.match(/Domínio público no Brasil:/g) ?? []).length === 10, 'situação jurídica registrada obra a obra');
ok((biblioteca.match(/url: 'https?:\/\//g) ?? []).length === 10, 'link real da fonte em cada obra');
ok(biblioteca.includes('sem tradução para o português verificada'), 'limite de idioma declarado na tela');
ok(biblioteca.includes('target="_blank"'), 'fonte externa abre fora, sem hospedar arquivo');
ok(biblioteca.includes("'dalet-centro-biblioteca-categoria-v1'"), 'filtro de categoria persiste');
for (const proibido of ['em breve', 'piloto', 'login', 'Strong SBB', 'Enhanced BDB']) {
  ok(!biblioteca.includes(proibido), `sem promessa/obra protegida na biblioteca: ${proibido}`);
}

// Lote 6: Revista Dalet — Línguas Bíblicas, edição nº 1 curta no
// departamento 05, padrão editorial das revistas, sem duplicar.
const revista = ler('src/dalet/centro/RevistaLinguas.tsx');
ok(modulo.includes("lazy(() => import('../centro/RevistaLinguas'))"), 'revista preguiçosa, só ao abrir');
ok(modulo.includes('Revista Dalet — Línguas Bíblicas e Pesquisa'), 'cartão da revista no Centro');
ok(modulo.includes("'dalet-centro-revista-aberta-v1'"), 'abrir/fechar revista persiste');
for (const secao of ['revista-linguas-artigo','revista-linguas-palavra','revista-linguas-gramatica','revista-linguas-texto','revista-linguas-pesquisa','revista-linguas-caderno']) {
  ok(revista.includes(`id: '${secao}'`) && revista.includes(`id="${secao}"`), `seção da revista com título correspondente: ${secao}`);
}
ok(revista.includes('NavegacaoEditorialRevista'), 'navegação editorial padrão com retorno ↩');
ok(revista.includes('JanelaVersiculoFlutuante'), 'referência abre a janela flutuante completa');
ok(revista.includes("guardarRetornoRevista('centro-estudos'"), 'retorno exato ao ponto de leitura da revista');
ok(revista.includes('Estudo gerado por IA · não revisado'), 'selo honesto da revista');
ok(revista.includes('Gesenius') && revista.includes('Robertson') && revista.includes('domínio público'), 'fontes da edição citadas');
ok(revista.includes("'dalet-revista-linguas-exercicio-v1'"), 'resposta do exercício persiste neste aparelho');
for (const proibido of ['em breve', 'piloto', 'login', 'Strong SBB']) {
  ok(!revista.includes(proibido), `sem promessa/obra protegida na revista: ${proibido}`);
}

// Correção 25 dez 2026 (print de Genildo): botão ↩ e voltar
// ao topo duplicados na Revista do Centro — o par editorial
// da revista e as setas do padrão da área central ao mesmo
// tempo. Trava: navegação editorial marca a página e as
// setas do padrão se recolhem ao ver a marca, em qualquer
// módulo, sem lista de exceções para esquecer.
const navegacaoEditorial = ler('src/dalet/components/NavegacaoEditorialRevista.tsx');
ok(navegacaoEditorial.includes('data-revista-editorial'), 'revista editorial marca a página');
ok(
  navegacaoEditorial.includes("querySelector('[data-revista-editorial]')") &&
    navegacaoEditorial.includes('if (revistaEditorialAberta) return null;'),
  'setas do padrão se recolhem com revista editorial aberta — um par só',
);

if (falhas > 0) {
  console.error(`check-centro-estudos: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-centro-estudos: verde (porta, 5 departamentos, destinos existentes, honestidade)');
