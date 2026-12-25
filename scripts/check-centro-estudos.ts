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
  menuDados.includes("id: 'nav-centro-estudos'") &&
    menuDados.includes("targetModuleId: 'centro-estudos'"),
  'Idiomas Originais aponta para a mesma porta',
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

if (falhas > 0) {
  console.error(`check-centro-estudos: ${falhas} falha(s)`);
  process.exit(1);
}
console.log('check-centro-estudos: verde (porta, 5 departamentos, destinos existentes, honestidade)');
