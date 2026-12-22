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
const sumario = ler('src/dalet/ui/SumarioInterno.tsx');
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
  descobrir.includes('CabecalhoRevista'));
check('Descobrir com sumário interno único das abas e linha fina',
  descobrir.includes('<SumarioInterno') &&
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
  assistente.includes('<SumarioInterno') &&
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

console.log(`\n${passed} verificações do padrão Genealogias (Lote 1) passaram.`);
