/**
 * Prova da Tela limpa do Leitor (30 dez 2026): botão no cabeçalho
 * (computador, celular e faixa recolhida), faixa fina só com o
 * necessário, barra inferior e menu móvel escondidos na casca,
 * lateral web/cartões/ferramentas escondidos no módulo, divisão e
 * painéis intactos, escolha salva e saída sempre visível.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = process.cwd();
const ler = (caminho: string) => readFileSync(join(raiz, caminho), 'utf8');

let verificacoes = 0;
function ok(condicao: boolean, rotulo: string) {
  verificacoes += 1;
  if (!condicao) throw new Error(`FALHOU: ${rotulo}`);
  console.log(`ok ${verificacoes} - ${rotulo}`);
}

const servico = ler('src/dalet/services/telaLimpaLeitor.ts');
const casca = ler('src/dalet/components/DaletShell.tsx');
const central = ler('src/dalet/components/CentralWorkspace.tsx');
const cabecalho = ler('src/dalet/components/reader/ReaderChapterHeader.tsx');
const modulo = ler('src/dalet/modules/LeituraBiblicaModule.tsx');

ok(servico.includes("dalet-tela-limpa-leitor-v1"), 'escolha salva neste aparelho');
ok(servico.includes('useSyncExternalStore'), 'casca e Leitor leem o mesmo estado');
ok(casca.includes('leitorTelaLimpa') && casca.includes('{!leitorTelaLimpa && ('),
  'barra inferior some só no Leitor em tela limpa');
ok(casca.includes('mobileOpen={mobileMenuOpen && !leitorTelaLimpa}'),
  'menu móvel não abre por cima da tela limpa');
ok(central.includes('min-h-full pb-0') && !central.includes('flex min-h-full flex-col'),
  'sem tarja e sem cadeia flexível: fluxo natural, texto rola');
ok(modulo.includes("telaLimpa ? 'h-[calc(100dvh-190px)] min-h-[420px]'"),
  'tela dividida em tela limpa com altura explícita até o fim da tela');
ok(!modulo.includes('flex min-h-0 flex-1 flex-col') && modulo.includes("telaLimpa ? 'mt-1' : 'mt-3'"),
  'sem cadeia flexível de altura: texto rola na página, sem travar');
ok(modulo.includes('flex-1 overflow-y-auto overscroll-contain'),
  'lado do original na divisão rola por dentro');
ok((cabecalho.match(/Tela limpa — esconder os menus/g) ?? []).length >= 2,
  'botão Tela limpa no computador e no celular');
ok(modulo.includes('Tela limpa — esconder os menus'),
  'botão Tela limpa também na faixa recolhida');
ok(cabecalho.includes('Sair da tela limpa — mostrar os menus'),
  'saída sempre visível na faixa fina');
for (const necessario of [
  'Selecionar livro e capítulo',
  'Capítulo anterior',
  'Próximo capítulo',
  'Palavra na Bíblia',
  'Leitura — tamanho da letra e aparência',
]) {
  ok(cabecalho.includes(necessario), `faixa fina mantém: ${necessario}`);
}
ok(modulo.includes('{!telaLimpa &&\n        recursos.cartoesTecnicos'),
  'cartões do capítulo somem na tela limpa');
ok(modulo.includes('{!telaLimpa &&\n        recursos.ferramentasAvancadas'),
  'fileira de ferramentas some na tela limpa');
ok(modulo.includes('{!telaLimpa && (\n      <Suspense'),
  'lateral web some na tela limpa');
ok(modulo.includes('controlesBibliaLeitura(telaLimpa)'),
  'Bíblia de leitura e Dividir continuam, compactos');
ok(modulo.includes('primaryHeaderExtra={controlesBibliaLeitura(true)}'),
  'barra do Painel do Workspace intacta');
ok(modulo.includes("event.key === 'Escape'"), 'Esc sai da tela limpa');
ok(!modulo.includes('headerCollapsed: true') || modulo.includes('toggleReaderHeaderCollapsed'),
  'tela limpa não apaga o cabeçalho recolhido/expandido deixado');

console.log(`\ncheck-tela-limpa: ${verificacoes} verificações verdes`);
