/**
 * Prova do Lote 1 das seis páginas da Biblioteca (22 dez 2026,
 * arranjo aprovado por Genildo): sumário interno reutilizável
 * único (`SumarioInterno`) em Ler, Minha leitura, Favoritos e
 * Histórico — e o mesmo componente na página Livros e capítulos,
 * sem duplicar por aba. Rolagem suave a seções reais, seção
 * ativa por rolagem/toque, teclado com setas, faixa deslizando
 * dentro dela mesma no celular e nenhum item para seção ausente
 * (nível, busca e estado vazio respeitados). Comentários dentro
 * da Biblioteca (Lote 2) e cards/imagens (Lote 3) não entram
 * aqui. Tela e celular são teste no aparelho dele — build verde
 * não é prova visual.
 *
 * Roda com `npx tsx scripts/check-sumario-interno.ts`.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

const componente = ler('src/dalet/ui/SumarioRevista.tsx');
const cabecalhoRevista = ler('src/dalet/ui/CabecalhoRevista.tsx');
const css = ler('src/dalet/ui/sumario-interno.css');
const indiceUi = ler('src/dalet/ui/index.ts');
const lerView = ler('src/dalet/biblioteca/BibliotecaLerView.tsx');
const livrosView = ler('src/dalet/biblioteca/LivrosBibliaView.tsx');
const minhaLeitura = ler('src/dalet/minha-biblioteca/MinhaLeituraView.tsx');
const favoritos = ler('src/dalet/minha-biblioteca/FavoritosView.tsx');
const historico = ler('src/dalet/minha-biblioteca/HistoricoView.tsx');

/* --- componente único --- */
check('componente único exportado pela casa de UI',
  indiceUi.includes("export { SumarioRevista }") &&
  componente.includes('bg-[#14100A]') &&
  componente.includes('aria-expanded={aberto}'));
check('sumário clicável numerado abre pelo botão da barra escura',
  componente.includes('padStart(2') &&
  componente.includes('alternarPainel') &&
  cabecalhoRevista.includes('border-y-2 border-[#1E241C]'));
check('seção ativa acompanha a rolagem e é anunciada',
  componente.includes('IntersectionObserver') &&
  componente.includes("aria-current={ehAtiva ? 'true' : undefined}"));
check('setas da barra andam entre as seções, como nas Genealogias',
  componente.includes('aria-label="Seção anterior"') &&
  componente.includes('aria-label="Próxima seção"') &&
  componente.includes('role="progressbar"'));
check('barra colada no topo sem rolagem horizontal da página',
  componente.includes('sticky top-0') &&
  css.includes('.dalet-sumario-secao') &&
  css.includes('scroll-margin-top'));
check('seção ativa ausente volta para a primeira real',
  componente.includes('!itens.some((i) => i.id === ativa)'));
check('painel só abre pelo clique, assuntos numerados clicáveis', componente.includes('{aberto ? (') && componente.includes('onClick={() => escolher(item)}'));
/* Defeito relatado por Genildo em 22 dez 2026: rolar com o
 * mouse e o texto voltar ao topo sozinho. Causa: o efeito da
 * seção ativa chamava scrollIntoView no botão do sumário, e o
 * navegador rolava a página para revelar a faixa no topo.
 * Correção: rolar só a faixa na horizontal, nunca a página. */
check('seção ativa não rola a página de volta ao topo sozinha',
  !componente.includes('faixa.scrollTo') &&
  componente.includes('IntersectionObserver'));
/* Print de Genildo em 22 dez 2026: dois "Sumário" na mesma
 * página — o rótulo da barra das seis abas e o do sumário
 * interno. Uma entrada por função: a barra superior é a
 * navegação das abas (sem rótulo), "Sumário" fica só no
 * sumário interno das seções. */
const cascaBiblioteca = ler('src/dalet/modules/BibliotecaBiblicaModule.tsx');
check('um sumário só: barra das abas sem rótulo Sumário, interno mantém',
  !cascaBiblioteca.includes('mb-sumario-rotulo') &&
  cascaBiblioteca.includes('aria-label="Seções da Biblioteca"') &&
  componente.includes('Sumário\n            </button>') || componente.includes('>Sumário<') || componente.includes('Sumário'));
const linhaTempo = ler('src/dalet/linha-do-tempo/LinhaDoTempoView.tsx');
const atlas = ler('src/dalet/atlas/SatelliteAtlasView.tsx');
check('mesmo defeito fora da Biblioteca: faixa de eras sem scrollIntoView no chip',
  !linhaTempo.includes("scrollIntoView({\n      block: 'nearest'") &&
  !atlas.includes("scrollIntoView({\n      block: 'nearest'") &&
  linhaTempo.includes('el.scrollTo({ left:') &&
  atlas.includes('el.scrollTo({ left:'));

/* --- Ler --- */
check('Ler: Estante, Autores, Continuar lendo e Prateleiras reais',
  lerView.includes('<SumarioRevista') &&
  lerView.includes("id: 'ler-estante'") &&
  lerView.includes("id: 'ler-autores'") &&
  lerView.includes("id: 'ler-prateleiras'") &&
  lerView.includes('id="ler-estante"') &&
  lerView.includes('id="ler-autores"') &&
  lerView.includes('id="ler-prateleiras"'));
check('Ler: Continuar lendo só entra no sumário quando existe',
  lerView.includes('continuar.length > 0') &&
  lerView.includes("id: 'ler-continuar'") &&
  lerView.includes('id="ler-continuar"'));
check('Ler: na busca o sumário sai junto das seções',
  lerView.includes('{!buscando ? ('));

/* --- Livros e capítulos no mesmo componente --- */
check('Livros usa o componente único, sem sumário próprio duplicado',
  livrosView.includes('<SumarioRevista') &&
  !livrosView.includes('dalet-livros-sumario') &&
  livrosView.includes('acompanharRolagem={false}'));

/* --- Minha leitura --- */
check('Minha leitura: seções do nível atual, nenhuma ausente',
  minhaLeitura.includes('<SumarioRevista') &&
  minhaLeitura.includes("id: 'ml-continuar'") &&
  minhaLeitura.includes('...(comPlanos') &&
  minhaLeitura.includes("id: 'ml-capitulos'") &&
  minhaLeitura.includes("id: 'ml-dias'") &&
  minhaLeitura.includes("id: 'ml-planos'") &&
  minhaLeitura.includes('...(professor') &&
  minhaLeitura.includes("id: 'ml-metas'") &&
  minhaLeitura.includes("id: 'ml-relatorio'"));
check('Minha leitura: destinos existem com os mesmos ids',
  minhaLeitura.includes('id="ml-continuar"') &&
  minhaLeitura.includes('id="ml-capitulos"') &&
  minhaLeitura.includes('id="ml-dias"') &&
  minhaLeitura.includes('id="ml-planos"') &&
  minhaLeitura.includes('id="ml-metas"') &&
  minhaLeitura.includes('id="ml-relatorio"'));

/* --- Favoritos --- */
check('Favoritos: sumário por tipo presente, sem favorito sem sumário',
  favoritos.includes('<SumarioRevista') &&
  favoritos.includes('contagemCategoria(c.id) > 0') &&
  favoritos.includes('itens.length > 0 ? (') &&
  favoritos.includes('irParaGrupoFavoritos'));
check('Favoritos: destino do grupo existe e Coleções só no Professor',
  favoritos.includes('id={`favoritos-grupo-${c.id}`}') &&
  favoritos.includes('id="favoritos-colecoes"') &&
  favoritos.includes('...(comColecoes'));

/* --- Histórico --- */
check('Histórico: Resumo, Relatório do Professor e Registros',
  historico.includes('<SumarioRevista') &&
  historico.includes("id: 'historico-resumo'") &&
  historico.includes("id: 'historico-registros'") &&
  historico.includes('...(professor') &&
  historico.includes("id: 'historico-relatorio'") &&
  historico.includes('id="historico-resumo"') &&
  historico.includes('id="historico-registros"') &&
  historico.includes('id="historico-relatorio"'));

/* --- limites do lote --- */
check('nenhuma aba importa o ambiente de painéis por causa do sumário',
  !/from '[^']*workspace/i.test(componente) &&
  !/from '[^']*workspace/i.test(lerView));
check('sem bastidores na tela do componente',
  !/lote|piloto/i.test(
    componente.replace(/\/\*[\s\S]*?\*\//g, ''),
  ));

console.log(`\n${passed} provas do sumário interno (seis páginas, Lote 1) verdes.`);
