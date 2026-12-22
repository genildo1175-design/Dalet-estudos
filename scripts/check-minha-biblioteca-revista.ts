/**
 * Prova do visual revista digital da Minha Biblioteca (20 dez 2026):
 * barra escura arredondada de sumário, cabeçalho editorial serifado
 * com filetes, busca em pílula branca com círculo verde e cartões
 * claros nas quatro páginas (Favoritos, Anotações, Minha leitura e
 * Histórico), no modelo da imagem de referência de Genildo.
 *
 * Só visual: esta prova confere o isolamento do CSS, a ligação nas
 * quatro páginas (e só nelas), as imagens já existentes da casa sem
 * motivo duplicado, e que funções, destinos, nível, cópia de
 * segurança e persistência continuam exatamente como estavam.
 * Tela e celular são teste no aparelho dele.
 *
 * Roda com `npx tsx scripts/check-minha-biblioteca-revista.ts`.
 */
import { existsSync, readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const css = ler('src/dalet/minha-biblioteca/minha-biblioteca-revista.css');
const cabecalho = ler('src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx');
const biblioteca = ler('src/dalet/modules/BibliotecaBiblicaModule.tsx');
const notas = ler('src/dalet/modules/NotasEstudoModule.tsx');
const favoritos = ler('src/dalet/minha-biblioteca/FavoritosView.tsx');
const historico = ler('src/dalet/minha-biblioteca/HistoricoView.tsx');
const minhaLeitura = ler('src/dalet/minha-biblioteca/MinhaLeituraView.tsx');
const inicio = ler('src/dalet/modules/InicioModule.tsx');

/* --- desenho da referência, no CSS isolado --- */
check('barra de sumário escura e arredondada', css.includes('.mb-sumario') && css.includes('--mb-barra: #1c2a17') && css.includes('border-radius: 999px'));
check('aba ativa do sumário em dourado claro', css.includes("button[aria-current='page']") && css.includes('--mb-dourado-claro: #e8c476'));
check('filete editorial', css.includes('.mb-filete') && css.includes('linear-gradient'));
check('selo em caixa-alta espaçada', css.includes('.mb-kicker') && css.includes('letter-spacing: 0.32em'));
check('manchete serifada responsiva (celular incluído)', css.includes('.mb-manchete') && css.includes('clamp(2.35rem, 6vw, 3.9rem)'));
check('busca em pílula branca com círculo verde', css.includes("input[type='search']") && css.includes('background-color: #ffffff') && css.includes('%232c4a24'));
check('botão real de limpar cai sobre o círculo verde', css.includes("input[type='search'] + button"));
check('cartões claros de cantos generosos', css.includes("bg-[var(--dalet-surface)]") && css.includes('border-radius: 1.25rem'));
check('cartões e manchete usam variáveis do tema (escuro legível)', css.includes('var(--dalet-olive-950)') && css.includes('var(--dalet-gold-700)'));
const seletores = css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('}')
  .map((bloco) => bloco.split('{')[0].trim())
  .filter(Boolean);
check(
  'todo seletor isolado sob .dalet-mb-revista (nada vaza)',
  seletores.length > 0 && seletores.every((s) => s.startsWith('.dalet-mb-revista')),
);

/* --- ligação nas quatro páginas (e, desde 21 dez 2026, em toda a Biblioteca) --- */
check('selo Minha Biblioteca só em Favoritos, Minha leitura e Histórico', biblioteca.includes("aba === 'favoritos' || aba === 'minha-leitura' || aba === 'historico'") && biblioteca.includes("'Minha Biblioteca'") && biblioteca.includes('Revista eletrônica de estudos bíblicos'));
check('Ler/Livros no mesmo modelo, títulos preservados (21 dez 2026)', biblioteca.includes('DALET | BIBLIOTECA') && biblioteca.includes('dalet-mb-revista') && biblioteca.includes('dalet-bib-revista'));
check('sumário da Biblioteca são as abas reais, com aria-current', biblioteca.includes('mb-sumario order-first') && biblioteca.includes("aria-current={ativa ? 'page' : undefined}") && biblioteca.includes('onClick={() => trocarAba(itemAba.id)}'));
check('Anotações com barra de sumário e selo que já existia', notas.includes('mb-sumario flex') && notas.includes('MINHA BIBLIOTECA ·') && notas.includes('Caderno de Anotações'));
check('quatro páginas dentro do escopo da revista', [favoritos, historico, minhaLeitura, notas].every((t) => t.includes('dalet-mb-revista')));
check('CSS importado pelos dois módulos das quatro páginas', biblioteca.includes("minha-biblioteca-revista.css") && notas.includes("minha-biblioteca-revista.css"));

/* --- imagens já existentes, uma por página, sem duplicar motivo --- */
const imagens = [
  'inicio-retome-favoritos-v4.webp',
  'inicio-retome-anotacoes-v4.webp',
  'inicio-retome-biblia-v4.webp',
  'inicio-retome-marcacoes-v4.webp',
];
check('quatro imagens distintas da casa, já usadas na tela inicial', new Set(imagens).size === 4 && imagens.every((img) => inicio.includes(img) && existsSync(`src/assets/images/${img}`)));
check('imagem decorativa com queda honesta se falhar', cabecalho.includes('alt=""') && cabecalho.includes('onError'));

/* --- nenhuma função, destino, dado ou persistência mudou --- */
check('peças novas sem armazenamento, rede ou navegação', !/localStorage|sessionStorage|fetch\(|onNavigate|setItem/.test(cabecalho + css));
check('buscas seguem ao digitar, mesmos campos', favoritos.includes('placeholder="Ex.: Romanos 8, fé, promessas"') && historico.includes('placeholder="Referência, leitura, termo buscado…"') && notas.includes('placeholder="Buscar no caderno..."'));
check('nível unificado e cópia de segurança nas quatro páginas', [favoritos, historico, minhaLeitura, notas].every((t) => t.includes('SeletorNivelMinhaBiblioteca') && t.includes('CopiaSegurancaMinhaBiblioteca')));
check('destinos preservados (Leitor e abas)', favoritos.includes("onNavigateModule('leitura-biblica')") && minhaLeitura.includes("onNavigateModule('leitura-biblica')") && biblioteca.includes("onNavigateModule('biblioteca-comentarios')"));
check('título dos cartões serifado nas três listas', favoritos.includes('font-dalet-display text-lg') && historico.includes('font-dalet-display text-lg') && notas.includes('font-dalet-display text-lg'));
for (const core of [
  'src/App.tsx',
  'src/main.tsx',
  'src/dalet/components/DaletShell.tsx',
  'src/dalet/components/CentralWorkspace.tsx',
  'src/styles/dalet-casca.css',
]) {
  check(`core/casca sem a revista: ${core}`, !ler(core).includes('dalet-mb-revista'));
}

console.log(`\n${passed} verificações do visual revista da Minha Biblioteca passaram.`);
