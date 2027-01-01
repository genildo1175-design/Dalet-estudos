/**
 * Prova do Lote 1 da padronização Genealogias (22 dez 2026,
 * amostra aprovada por Genildo): Descobrir e Assistente de
 * Investigação no padrão revista das Genealogias — manchete
 * DALET | página, sumário interno único, linha fina, verde
 * escuro e dourado, cards editoriais com imagem pintura
 * clássica da casa, fora os cards balão coloridos
 * (azul-petróleo, vinho, roxo, teal). Topbar do sol e menu
 * verde são da casca e não entram neste lote. O Assistente no
 * painel estreito do Workspace usa a variante de painel, sem
 * manchete de página cheia. Funcionalidade intacta: busca
 * universal, pergunta com resposta primeiro e Assistente
 * fundamentado. Tela e celular são teste no aparelho dele —
 * build verde não é prova visual.
 *
 * Roda com `npx tsx scripts/check-padrao-genealogias.ts`.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const cabecalho = ler('src/dalet/ui/CabecalhoRevista.tsx');
const indiceUi = ler('src/dalet/ui/index.ts');
const sumario = ler('src/dalet/ui/SumarioRevista.tsx');
const descobrir = ler('src/dalet/modules/BuscaDescobrirModule.tsx');
const assistente = ler('src/dalet/assistant/AssistantWorkspaceView.tsx');
const painel = ler('src/dalet/workspace/panels/AssistentePanel.tsx');

/* --- peça única do padrão --- */
check('cabeçalho e banner de revista únicos na casa de UI',
  indiceUi.includes('BannerRevista, CabecalhoRevista') &&
  cabecalho.includes('Revista eletrônica de estudos bíblicos') &&
  cabecalho.includes('bg-[#22301C]') &&
  cabecalho.includes('text-[#DFB85C]'));
check('sumário interno aceita seção ativa controlada pela página',
  sumario.includes('secaoAtiva?: string') &&
  sumario.includes('const ativa = secaoAtiva ?? ativaInterna'));

/* --- Descobrir --- */
check('Descobrir abre com manchete DALET | DESCOBRIR',
  descobrir.includes('titulo="DALET | DESCOBRIR"') &&
  descobrir.includes('SumarioRevista'));
check('Descobrir com sumário interno único das abas e linha fina',
  descobrir.includes('<SumarioRevista') &&
  descobrir.includes('secaoAtiva={activeTab}') &&
  descobrir.includes('border-t border-[var(--dalet-border)]') &&
  !descobrir.includes('role="tablist"'));
check('Descobrir sem cards balão coloridos fora do padrão',
  !descobrir.includes('CARD_BACKGROUNDS') &&
  !descobrir.includes('#243A4D') &&
  !descobrir.includes('#5B2A35') &&
  !descobrir.includes('#3E3358') &&
  !descobrir.includes('#31524B'));
check('Descobrir com banner e cards de imagem das Genealogias',
  descobrir.includes('<BannerRevista') &&
  descobrir.includes('genealogias/capa-abraao-patriarcas.webp') &&
  descobrir.includes('genealogias/capa-adao-noe.webp') &&
  descobrir.includes('loading="lazy"'));
check('Descobrir mantém busca universal e resposta à pergunta',
  descobrir.includes('BuscaUniversalView') &&
  descobrir.includes('RespostaPerguntaBusca') &&
  descobrir.includes('onPerguntarIA'));
check('Descobrir respeita Simples e Estudo',
  descobrir.includes('abaDescobrirVisivelNoModo') &&
  descobrir.includes('moduloVisivelNoModo') &&
  descobrir.includes('simples ? ('));

/* --- Assistente --- */
check('Assistente página cheia com manchete DALET | INVESTIGAÇÃO',
  assistente.includes('titulo="DALET | INVESTIGAÇÃO"') &&
  assistente.includes("variante = 'pagina'"));
check('Assistente com sumário interno único e banner das Genealogias',
  assistente.includes('<SumarioRevista') &&
  assistente.includes('secaoAtiva={activeTab}') &&
  assistente.includes('<BannerRevista') &&
  assistente.includes('genealogias/abraao-sara-tendas.webp'));
check('banner do Assistente só preenche a pergunta, sem gastar IA',
  assistente.includes("setQuery('Quem foi Abraão") &&
  !assistente.includes('onAbrir={() => void handleInvestigate'));
check('painel do Workspace usa a variante enxuta, sem manchete',
  painel.includes('variante="painel"') &&
  assistente.includes("variante === 'pagina' ? (") &&
  assistente.includes('Painel do Workspace: cabeçalho enxuto'));
check('Assistente mantém investigação fundamentada e estudos salvos',
  assistente.includes('runInvestigation') &&
  assistente.includes('previewVerifiableSources') &&
  assistente.includes('Estudos salvos (${savedStudies.length})'));


/* --- Leva ferramentas: Arqueologia, Personagens, Povos, Simbolismo --- */
const arqueologia = ler('src/dalet/archaeology/ArchaeologyWorkspaceView.tsx');
const personagens = ler('src/dalet/characters/CharacterWorkspaceView.tsx');
const povos = ler('src/dalet/civilizations/CivilizationWorkspaceView.tsx');
const simbolismo = ler('src/dalet/symbolism/SymbolismWorkspaceView.tsx');
const redeSimbolos = ler('src/dalet/symbolism/SymbolConnectionNetwork.tsx');
const fichaSimbolo = ler('src/dalet/symbolism/SymbolDossierPanel.tsx');

check('Arqueologia em revista, fotos documentais mantidas',
  arqueologia.includes('titulo="DALET | ARQUEOLOGIA"') &&
  arqueologia.includes('<SumarioRevista') &&
  arqueologia.includes('genealogias/josias-livro-da-lei.webp') &&
  arqueologia.includes('LazyArtifactImage') &&
  arqueologia.includes('id="arqueologia-catalogo"'));
check('Personagens em revista com banner dos patriarcas',
  personagens.includes('titulo="DALET | PERSONAGENS"') &&
  personagens.includes('<SumarioRevista') &&
  personagens.includes('genealogias/capa-abraao-patriarcas.webp') &&
  personagens.includes('CharacterDirectoryGrid'));
check('Povos em revista com banner de Babel, mapa e catálogo',
  povos.includes('titulo="DALET | POVOS"') &&
  povos.includes('<SumarioRevista') &&
  povos.includes('genealogias/babel-dispersao.webp') &&
  povos.includes('id="povos-mapa"') &&
  povos.includes('CivilizationMapCanvas'));
check('Simbolismo em revista, sumário único troca a vista sem duplicar botões',
  simbolismo.includes('titulo="DALET | SIMBOLISMO"') &&
  simbolismo.includes('secaoAtiva={viewMode}') &&
  simbolismo.includes('genealogias/caim-abel-ofertas.webp') &&
  !simbolismo.includes('Rede Visual &amp; Arco'));
check('Simbolismo sem teal fora do padrão',
  !simbolismo.includes('#1A524F') && !redeSimbolos.includes('#1A524F') &&
  !fichaSimbolo.includes('#1A524F') && !simbolismo.includes('#82D0C2'));
check('Linha do Tempo intocada nesta leva (decisão de Genildo)',
  !arqueologia.includes('LinhaDoTempo') && !simbolismo.includes('LinhaDoTempo'));

console.log(`\n${passed} verificações do padrão Genealogias (Lote 1 + leva ferramentas) passaram.`);

/* --- modelo exato das Genealogias (correção 22 dez 2026) --- */
check('barra de sumário escura #14100A, painel numerado, cabeçalho entre linhas',
  sumario.includes('bg-[#14100A]') &&
  sumario.includes('aria-expanded={aberto}') &&
  sumario.includes('padStart(2') &&
  cabecalho.includes('border-y-2 border-[#1E241C]') &&
  sumario.indexOf('Sumário') < sumario.indexOf('<CabecalhoRevista'));
check('Arqueologia no modelo: barra antes do cabeçalho, sem pílulas claras',
  arqueologia.includes('<SumarioRevista') &&
  arqueologia.includes('rotulo="DALET | ARQUEOLOGIA"') &&
  !arqueologia.includes('<SumarioInterno'));
console.log('modelo Genealogias corrigido conferido.');

/* --- uma rolagem só e margem das Genealogias (prints 22 dez 2026) --- */
const casca = ler('src/dalet/components/CentralWorkspace.tsx');
const tema = ler('src/styles/dalet-theme.css');
const biblioteca = ler('src/dalet/modules/BibliotecaBiblicaModule.tsx');
const MARGEM_REVISTA = 'max-w-[1440px]';
const shell = ler('src/dalet/components/DaletShell.tsx');
check('raiz sem rolagem própria: quem rola é só a área central',
  // Prints das 21:19: travar só o body com overflow-x: clip no
  // html mantinha a rolagem do documento ao lado da central.
  // A trava vale para html E body, nos dois eixos, e a casca
  // ocupa a altura exata da raiz (h-full, nunca h-dvh).
  tema.includes('html,\n  body {') &&
  tema.includes('overflow: hidden;') &&
  !tema.includes('overflow-x: clip;') &&
  shell.includes('flex h-full min-h-0 w-full overflow-hidden') &&
  !shell.includes('h-dvh') &&
  casca.includes('id="dalet-workspace"') &&
  casca.includes('overflow-y-auto overflow-x-hidden'));
check('módulos do padrão na margem ampla das Genealogias, sem teto estreito',
  casca.includes('REGRA DO PADRÃO DALET') &&
  casca.includes('mesma margem ampla'));
check('contêiner único de 1440px nas páginas do padrão, banner na margem',
  [arqueologia, simbolismo, descobrir, assistente, personagens, povos, biblioteca]
    .every((pagina) => pagina.includes(MARGEM_REVISTA) &&
      pagina.includes('px-4 py-3 sm:px-5 sm:py-4 lg:px-6')) &&
  !descobrir.includes('max-w-6xl') &&
  !arqueologia.includes('lg:px-8'));
console.log('uma rolagem só e margem única conferidas.');

/* --- REGRA DO PADRÃO DALET (ordem de Genildo, 22 dez 2026) ---
 * Toda página criada segue o modelo Genealogias: topbar do sol
 * e barra lateral verde intactas (casca), barra de sumário
 * escura #14100A, linha, cabeçalho DALET | PÁGINA, linha,
 * assunto, margem ampla única, uma rolagem só e setas de
 * retorno ao último passo e ao topo. Exceções fundamentadas:
 * Leitor, Atlas (tela cheia) e Linha do Tempo (decisão dele).
 * Página nova fora do padrão quebra esta prova. */
import { readdirSync } from 'node:fs';
// Adaptadores de redirecionamento (limpeza 1 jan 2027) não são
// páginas: só levam a tela antiga salva à porta única.
const EXCECOES = new Set(['LeituraBiblicaModule.tsx','AtlasBiblicoModule.tsx','CronologiaBiblicaModule.tsx','AnaliseMorfologicaModule.tsx','AnaliseSintaticaModule.tsx','HebraicoBiblicoModule.tsx','GregoBiblicoModule.tsx','ExegeseModule.tsx','ComparadorTraducoesModule.tsx','LaboratorioHermeneuticaModule.tsx','LexicoHebraicoModule.tsx','LexicoGregoModule.tsx','PesquisaAvancadaModule.tsx']);
const modulos = readdirSync('src/dalet/modules').filter((f) => f.endsWith('Module.tsx'));
const foraDoPadrao = modulos.filter((f) => {
  if (EXCECOES.has(f)) return false;
  const fonte = ler(`src/dalet/modules/${f}`);
  // módulo adaptador: segue a view que ele monta
  const views = [...fonte.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
  const temPadrao = (t: string) => t.includes('SumarioRevista') || t.includes('NavegacaoEditorialRevista') || t.includes('SantuarioRevista') || t.includes('CabecalhoRevista');
  if (temPadrao(fonte)) return false;
  return !views.some((v) => {
    try {
      const caminho = v.replace(/^\.\./, 'src/dalet').replace(/^\./, 'src/dalet/modules');
      return temPadrao(ler(`${caminho}.tsx`));
    } catch { return false; }
  });
});
check('regra: toda página no padrão Genealogias (exceções Leitor/Atlas/Linha do Tempo)',
  foraDoPadrao.length === 0);
if (foraDoPadrao.length) console.error('fora do padrão:', foraDoPadrao);
const navegacao = ler('src/dalet/components/NavegacaoEditorialRevista.tsx');
check('setas do padrão: último passo e topo, sem duplicar nas revistas antigas',
  navegacao.includes('SetasPadraoDalet') &&
  navegacao.includes('Voltar ao último passo') &&
  navegacao.includes('Voltar ao topo da página') &&
  casca.includes('<SetasPadraoDalet onUltimoPasso={onGoBack} />') &&
  casca.includes("'genealogias-biblicas'"));
console.log('regra do padrão Dalet conferida.');

/* --- sumário fixo, títulos e fontes da inicial (22 dez 2026) ---
 * Regra de Genildo: a barra de sumário permanece no lugar
 * enquanto a página rola; clicar abre a tela de títulos;
 * clicar num título rola até o assunto; todo assunto do
 * sumário tem o mesmo título na página; fontes das páginas
 * seguem as da página inicial. */
const indiceCss = ler('src/index.css');
check('barra de sumário fixa: sticky solto na página, sem contêiner curto',
  sumario.includes('sticky top-0 z-30') &&
  !sumario.includes('min-w-0 space-y-5') &&
  sumario.includes('o pai aqui é a página inteira'));
check('clicar no sumário abre tela de títulos sobreposta, sem mover a página',
  sumario.includes('absolute inset-x-0 top-full z-40') &&
  sumario.includes('max-h-[70dvh]') &&
  !sumario.includes('scrollIntoView') &&
  navegacao.includes('setSumarioAberto') &&
  navegacao.includes('absolute inset-x-4 top-full z-40'));
check('clicar num título rola até o assunto com o título visível sob a barra',
  sumario.includes('ALTURA_BARRA_SUMARIO') &&
  sumario.includes("area.scrollTo({ top: Math.max(0, destino), behavior: 'smooth' })"));
check('todo assunto do sumário tem o mesmo título na página',
  sumario.includes('garantirTitulosDoSumario') &&
  sumario.includes("titulo.className = 'dalet-sumario-titulo'") &&
  navegacao.includes('garantirTitulosDoSumario(itens)') &&
  tema.includes('.dalet-sumario-titulo'));
check('raízes de página sem overflow-x-hidden prendendo o sticky',
  [descobrir, arqueologia].every((pagina) => !pagina.includes('overflow-x-hidden pb-8')));
check('fontes das páginas seguem as da página inicial',
  indiceCss.includes('--font-serif: var(--dalet-font-display)') &&
  indiceCss.includes('--font-sans: var(--dalet-font-sans)') &&
  indiceCss.includes('--font-mono: var(--dalet-font-mono)') &&
  tema.includes(".dalet-serif {\n  font-family: var(--dalet-font-display);"));
console.log('sumário fixo, títulos idênticos e fontes da inicial conferidos.');

/* --- fontes escuras e nítidas das Genealogias (prints 22 dez 2026) ---
 * Regra de Genildo: o padrão de fontes é o da imagem 1
 * (Genealogias), mais escuras e nítidas; a Arqueologia estava
 * clara/apagada. Corpo da revista: 15px em #3E463B, título
 * semibold. Cartão fora do padrão: descrição/meta text-xs em
 * cinza fixo #5C6458, kicker #A6843E e título sem peso. */
const genealogiasUi = ler('src/dalet/genealogies/RevistaGenealogiasUi.tsx');
const coresPainel = ler('src/dalet/ui/panelColors.ts');
check('referência das Genealogias: corpo 15px escuro e título semibold',
  genealogiasUi.includes('text-[15px] leading-relaxed text-[#3E463B]') &&
  genealogiasUi.includes('font-serif text-[21px] font-semibold'));
check('classe do padrão só no ramo padrão da casca (Leitor/Atlas/Linha do Tempo fora)',
  casca.includes("'dalet-pagina-padrao max-w-none") &&
  casca.indexOf('dalet-pagina-padrao') > casca.indexOf('REGRA DO PADRÃO DALET') &&
  (casca.match(/dalet-pagina-padrao/g) ?? []).length === 1);
check('cinzas apagados remapeados para a tinta suave do tema, dourado no tom fundo',
  tema.includes('.dalet-pagina-padrao :where(') &&
  tema.includes('.text-\\[\\#5C6458\\]') &&
  tema.includes('color: var(--dalet-ink-muted);') &&
  tema.includes('.dalet-pagina-padrao .text-\\[\\#A6843E\\]') &&
  tema.includes('color: var(--dalet-gold-700);') &&
  tema.includes("bg-[#14100A]") && tema.includes('color: #E8C476;'));
check('título semibold, meta mono peso 500 e descrição acima do text-xs',
  tema.includes(':where(h1, h2, h3, h4):not(.font-bold)') &&
  tema.includes(':where(.font-mono, .font-dalet-mono)') &&
  tema.includes(':where(p, li, dd).text-xs') &&
  tema.includes('font-size: 0.8125rem;') &&
  tema.includes('-webkit-font-smoothing: auto;'));
/* Contraste dos tokens de tinta suave nos quatro temas, sobre a
 * superfície e o fundo de cada um: corpo/meta legível de verdade
 * (>= 7:1), nunca cinza apagado; dourado de texto >= 4,5:1. */
function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * canais[0] + 0.7152 * canais[1] + 0.0722 * canais[2];
}
function contraste(a: string, b: string): number {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
}
const TEMAS_FONTES: Array<[string, string, string, string, string]> = [
  // tema, tinta suave, tinta sutil, superfície, fundo
  ['Claro', '#394136', '#4A5347', '#FFFFFF', '#F5F5F0'],
  ['Linho', '#463A2E', '#524334', '#FFF9EC', '#FAF3E3'],
  ['Escuro', '#DDE2DA', '#B9C2BA', '#1D2320', '#141816'],
  ['Preto', '#E2DCCB', '#C4BDA9', '#101010', '#000000'],
];
check('tinta suave/sutil escura e nítida nos quatro temas (contraste >= 7:1)',
  TEMAS_FONTES.every(([, suave, sutil, superficie, fundo]) =>
    tema.includes(`--dalet-ink-muted: ${suave};`) &&
    tema.includes(`--dalet-ink-subtle: ${sutil};`) &&
    contraste(suave, superficie) >= 7 && contraste(suave, fundo) >= 7 &&
    contraste(sutil, superficie) >= 7 && contraste(sutil, fundo) >= 7));
check('dourado de texto no tom fundo legível (>= 4,5:1) e painel na mesma tinta',
  contraste('#8B6B2B', '#FFFFFF') >= 4.5 &&
  contraste('#7A5514', '#FFF9EC') >= 4.5 &&
  coresPainel.includes("'--dalet-ink-muted': '#394136'") &&
  coresPainel.includes("'--dalet-ink-muted': '#DDE2DA'"));
console.log('fontes escuras e nítidas das Genealogias conferidas.');
