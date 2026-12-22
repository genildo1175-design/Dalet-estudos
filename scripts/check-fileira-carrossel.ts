/**
 * Prova do carrossel horizontal da aba Ler da Biblioteca (22 dez
 * 2026, relato de Genildo: carrossel travado para a rodinha do
 * mouse). A lógica pura decide consumir ou não cada giro:
 * vertical vira horizontal no meio, nas pontas devolve a rolagem
 * à página, trackpad de lado e zoom nunca são sequestrados.
 * As duas fileiras reais (prateleiras e Continuar lendo) usam o
 * componente único; nenhuma outra fileira overflow-x-auto restou
 * na Biblioteca fora dele. Toque, arraste e rodinha no aparelho
 * são teste no dispositivo dele — build verde não é prova visual.
 *
 * Roda com `npx tsx scripts/check-fileira-carrossel.ts`.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { decisaoRodaFileira } from '../src/dalet/biblioteca/fileiraCarrosselLogica.ts';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

/* --- lógica pura: meio, pontas e sem excedente --- */
// Fileira de 1600px numa janela de 800px: máximo rolável = 800.
const meio = { scrollLeft: 400, scrollWidth: 1600, clientWidth: 800 };
const inicio = { ...meio, scrollLeft: 0 };
const fim = { ...meio, scrollLeft: 800 };
const semExcedente = { scrollLeft: 0, scrollWidth: 700, clientWidth: 800 };
const roda = (deltaY: number, extra: object = {}) => ({
  deltaX: 0,
  deltaY,
  deltaMode: 0,
  ...extra,
});

let d = decisaoRodaFileira(meio, roda(100));
check('meio: roda para baixo rola a fileira para a direita',
  d.consumir && d.deslocamento === 100 && d.motivo === 'rolar');
d = decisaoRodaFileira(meio, roda(-100));
check('meio: roda para cima rola a fileira para a esquerda',
  d.consumir && d.deslocamento === -100);
d = decisaoRodaFileira(fim, roda(100));
check('ponta final: não consome, página volta a rolar',
  !d.consumir && d.deslocamento === 0 && d.motivo === 'ponta');
d = decisaoRodaFileira(inicio, roda(-100));
check('ponta inicial: não consome, página volta a rolar',
  !d.consumir && d.motivo === 'ponta');
d = decisaoRodaFileira(inicio, roda(100));
check('ponta inicial: roda para baixo entra na fileira',
  d.consumir && d.deslocamento === 100);
d = decisaoRodaFileira(fim, roda(-100));
check('ponta final: roda para cima volta na fileira',
  d.consumir && d.deslocamento === -100);
d = decisaoRodaFileira({ ...meio, scrollLeft: 750 }, roda(100));
check('perto da ponta: anda só o que falta neste giro',
  d.consumir && d.deslocamento === 50);
d = decisaoRodaFileira({ ...meio, scrollLeft: 30 }, roda(-100));
check('perto do início: volta só o que falta neste giro',
  d.consumir && d.deslocamento === -30);
d = decisaoRodaFileira({ ...meio, scrollLeft: 799.5 }, roda(100));
check('subpixel da ponta já conta como ponta (sem prender)',
  !d.consumir && d.motivo === 'ponta');
d = decisaoRodaFileira(semExcedente, roda(100));
check('fileira sem excedente nunca consome a roda',
  !d.consumir && d.motivo === 'sem-excedente');

/* --- deltaMode, trackpad, shift e zoom --- */
d = decisaoRodaFileira(meio, roda(3, { deltaMode: 1 }));
check('deltaMode linhas (Firefox): 3 linhas viram pixels',
  d.consumir && d.deslocamento === 48);
d = decisaoRodaFileira(meio, roda(1, { deltaMode: 2 }));
check('deltaMode página: uma página é a largura visível (limitada ao que falta)',
  d.consumir && d.deslocamento === 400);
d = decisaoRodaFileira(meio, { deltaX: 60, deltaY: 5, deltaMode: 0 });
check('trackpad de lado: eixo horizontal dominante fica nativo',
  !d.consumir && d.motivo === 'horizontal-nativo');
d = decisaoRodaFileira(meio, { deltaX: 5, deltaY: 60, deltaMode: 0 });
check('trackpad quase vertical: converte pelo eixo dominante',
  d.consumir && d.deslocamento === 60);
d = decisaoRodaFileira(meio, roda(100, { shiftKey: true }));
check('shift + roda só com deltaY rola de lado',
  d.consumir && d.deslocamento === 100);
d = decisaoRodaFileira(meio, roda(100, { ctrlKey: true }));
check('ctrl + roda é zoom: nunca sequestrar',
  !d.consumir && d.motivo === 'zoom');
d = decisaoRodaFileira(meio, roda(0));
check('giro zerado não consome', !d.consumir && d.motivo === 'sem-movimento');

/* --- componente e uso nas duas fileiras --- */
const componente = ler('src/dalet/biblioteca/FileiraCarrossel.tsx');
const capa = ler('src/dalet/biblioteca/BibliotecaCapa.tsx');
const lerView = ler('src/dalet/biblioteca/BibliotecaLerView.tsx');
const css = ler('src/dalet/biblioteca/biblioteca.css');

check('prateleiras usam o componente único',
  capa.includes("from './FileiraCarrossel'") &&
  capa.includes('<FileiraCarrossel rotulo={titulo}'));
check('Continuar lendo usa o mesmo componente',
  lerView.includes("from './FileiraCarrossel'") &&
  lerView.includes('<FileiraCarrossel rotulo="Continuar lendo"'));
check('listener de roda não-passivo, preventDefault só ao consumir',
  componente.includes("addEventListener('wheel'") &&
  componente.includes('{ passive: false }') &&
  componente.includes('if (!decisao.consumir) return;') &&
  componente.includes('evento.preventDefault();'));
check('rodinha anda 1:1, sem animação suave forçada',
  componente.includes('fileira.scrollLeft += decisao.deslocamento;'));
check('encaixe dos cartões desliga durante o giro (não puxa de volta)',
  componente.includes("fileira.style.scrollSnapType = 'none'") &&
  componente.includes("fileira.style.scrollSnapType = ''"));
check('teclado: foco visível, setas, Home e End',
  componente.includes('tabIndex={0}') &&
  componente.includes('focus-visible:ring-2') &&
  componente.includes("'ArrowRight'") &&
  componente.includes("'ArrowLeft'") &&
  componente.includes("'Home'") &&
  componente.includes("'End'"));
check('movimento reduzido respeitado em botões e teclado',
  componente.includes("'(prefers-reduced-motion: reduce)'") &&
  componente.includes("movimentoReduzido ? 'auto' : 'smooth'"));
check('botões anterior/próximo discretos, só com excedente na direção',
  componente.includes('podeVoltar ? (') &&
  componente.includes('podeAvancar ? (') &&
  componente.includes('group-hover/carrossel:opacity-100') &&
  componente.includes('group-focus-within/carrossel:opacity-100') &&
  componente.includes('aria-label={`Voltar em ${rotulo}`}') &&
  componente.includes('aria-label={`Avançar em ${rotulo}`}'));
check('toque/arraste nativos: overflow-x sem gesto próprio',
  componente.includes('overflow-x-auto') &&
  !/onTouch|onPointer|onMouseDown/.test(componente));
check('sem scrollIntoView: rolar a fileira nunca move a página',
  !componente.replace(/\/\*[\s\S]*?\*\//g, '').includes('scrollIntoView'));
check('CSS sem prender: encadeia para a página, sem largura da página',
  css.includes('overscroll-behavior: auto') &&
  !css.replace(/\/\*[\s\S]*?\*\//g, '').includes('overscroll-behavior: contain') &&
  css.includes('max-width: 100%'));

/* Nenhuma outra fileira overflow-x-auto na Biblioteca fora do
 * componente (o sumário interno é faixa de navegação em ui/,
 * padrão diferente: lá a roda deve seguir para a página). */
const arquivosBiblioteca = readdirSync('src/dalet/biblioteca')
  .filter((nome) => nome.endsWith('.tsx') && nome !== 'FileiraCarrossel.tsx');
const comOverflowX = arquivosBiblioteca.filter((nome) =>
  ler(`src/dalet/biblioteca/${nome}`).includes('overflow-x-auto'),
);
check('nenhuma fileira overflow-x-auto restou fora do componente',
  comOverflowX.length === 0);

console.log(`\n${passed} provas da fileira carrossel (rodinha, pontas, teclado) verdes.`);
