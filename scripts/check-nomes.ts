/**
 * Prova do DALET | NOMES lote 1 + bloco 2 + bloco 3 (21 dez 2026): estrutura completa da
 * revista (capa, índice A–Z, busca com/sem acento, filtro por tipo,
 * verbete com selo de tradução por IA, original/Strong, referências
 * clicáveis, vínculos sem duplicar Personagens/Genealogias/Povos/
 * Atlas/Strong/busca) e amostra verificável de Hitchcock
 * (1869/1874, domínio público). Cobertura declarada: amostra, não
 * os mais de 2.500 nomes da fonte.
 *
 * Roda com `npx tsx scripts/check-nomes.ts`.
 */
import { readFileSync } from 'node:fs';
import {
  LETRAS_NOMES,
  NOMES_AMOSTRA,
  buscarNomes,
  letraDoVerbete,
} from '../src/dalet/nomes/nomesData';
import { BIBLICAL_BOOKS } from '../src/dalet/core/biblicalBooks';

let falhas = 0;
function check(rotulo: string, ok: boolean) {
  if (!ok) {
    falhas += 1;
    console.error(`FALHA: ${rotulo}`);
  }
}
const ler = (caminho: string) => readFileSync(caminho, 'utf8');

// Amostra: tamanho, ids únicos, campos obrigatórios.
check('149 verbetes (61 do lote 1 + 44 do bloco 2 + 44 do bloco 3)', NOMES_AMOSTRA.length === 149);
const idsBloco2 = ['abel','ana','babilonia','boaz','caifas','ciro','dalila','damasco','eliseu','esdras','febe','filemom','gamaliel','getsemani','habacuque','hulda','ismael','isabel','jeremias','joao','josue','lazaro','lia','marta','mateus','neemias','nicodemos','obede','onesimo','priscila','pergamo','quis','quetura','rebeca','ruben','sansao','saul','tiago','tome','urim','uz','vasni','zedequias','zipora'];
check('bloco 2 com 44 verbetes', idsBloco2.length === 44);
for (const id of idsBloco2) {
  check(`bloco 2 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
const idsBloco3 = ['abigail','absalao','betsaida','betel','cafarnaum','calebe','dina','dario','enoque','ezequiel','filadelfia','festo','galacia','golgota','hermom','hazael','isbosete','icabode','juda','jezabel','judas','lameque','lo','miria','mefibosete','naama','ninive','ofir','onri','patmos','penuel','quedorlaomer','quebar','raabe','roma','samaria','siao','tabor','tessalonica','ur','uri','vofsi','zebedeu','zilpa'];
check('bloco 3 com 44 verbetes', idsBloco3.length === 44);
for (const id of idsBloco3) {
  check(`bloco 3 tem ${id}`, NOMES_AMOSTRA.some((v) => v.id === id));
}
check(
  'ids únicos',
  new Set(NOMES_AMOSTRA.map((v) => v.id)).size === NOMES_AMOSTRA.length,
);
const livros = new Map(BIBLICAL_BOOKS.map((livro) => [livro.id, livro]));
for (const verbete of NOMES_AMOSTRA) {
  check(`${verbete.id}: nome pt e fonte`, Boolean(verbete.nomePt && verbete.nomeFonte));
  check(
    `${verbete.id}: significado fonte e tradução`,
    Boolean(verbete.significadoFonte && verbete.significadoPt),
  );
  check(`${verbete.id}: pelo menos uma referência`, verbete.referencias.length >= 1);
  for (const ref of verbete.referencias) {
    const livro = livros.get(ref.bookId);
    check(`${verbete.id}: livro ${ref.bookId} existe`, Boolean(livro));
    check(
      `${verbete.id}: capítulo ${ref.chapter} dentro de ${ref.bookName}`,
      Boolean(livro && ref.chapter >= 1 && ref.chapter <= livro.chapters),
    );
    check(`${verbete.id}: versículo válido`, ref.verse >= 1);
  }
  if (verbete.strong) {
    check(
      `${verbete.id}: Strong H/G válido`,
      /^[HG]\d+$/.test(verbete.strong),
    );
    check(`${verbete.id}: Strong com original`, Boolean(verbete.original));
  }
}

// Índice A–Z: 26 letras, amostra espalhada, vazias declaradas.
check('26 letras', LETRAS_NOMES.length === 26);
const letrasComVerbete = new Set(NOMES_AMOSTRA.map(letraDoVerbete));
check('amostra cobre 22 letras', letrasComVerbete.size === 22);
for (const letra of ['K', 'W', 'X', 'Y']) {
  check(`letra ${letra} sem verbete neste lote (declarado)`, !letrasComVerbete.has(letra));
}

// Busca com e sem acento, nome da fonte e significado.
check('busca sem acento acha Adão', buscarNomes('adao').some((v) => v.id === 'adao'));
check('busca com acento acha Adão', buscarNomes('Adão').some((v) => v.id === 'adao'));
check('busca pelo nome da fonte', buscarNomes('beth-lehem').some((v) => v.id === 'belem'));
check('busca pelo significado', buscarNomes('casa do pão').some((v) => v.id === 'belem'));
check('busca vazia devolve a amostra', buscarNomes('').length === NOMES_AMOSTRA.length);
check('busca sem resultado é vazia, sem inventar', buscarNomes('zzzz').length === 0);
check('busca sem acento acha João (bloco 2)', buscarNomes('joao').some((v) => v.id === 'joao'));
check('busca com acento acha Zípora (bloco 2)', buscarNomes('Zípora').some((v) => v.id === 'zipora'));
check('busca pelo nome da fonte acha Quetura', buscarNomes('keturah').some((v) => v.id === 'quetura'));
check('busca pelo nome da fonte acha Febe', buscarNomes('phebe').some((v) => v.id === 'febe'));
check('busca pelo significado acha Quetura', buscarNomes('incenso').some((v) => v.id === 'quetura'));
check('busca pelo significado acha Onésimo', buscarNomes('proveitoso').some((v) => v.id === 'onesimo'));
check('busca sem acento acha Gólgota (bloco 3)', buscarNomes('golgota').some((v) => v.id === 'golgota'));
check('busca com acento acha Sião (bloco 3)', buscarNomes('Sião').some((v) => v.id === 'siao'));
check('busca pelo nome da fonte acha Quedorlaomer', buscarNomes('chedorlaomer').some((v) => v.id === 'quedorlaomer'));
check('busca pelo nome da fonte acha Vofsi', buscarNomes('vophsi').some((v) => v.id === 'vofsi'));
check('busca pelo significado acha Betel', buscarNomes('casa de Deus').some((v) => v.id === 'betel'));
check('busca pelo significado acha Icabode', buscarNomes('onde está a glória').some((v) => v.id === 'icabode'));

// Tipos presentes sem inventar povo onde não há.
const tipos = new Set(NOMES_AMOSTRA.map((v) => v.tipo));
check('tem pessoa, lugar e outro', tipos.has('pessoa') && tipos.has('lugar') && tipos.has('outro'));

// Ligação no aplicativo: registro, menu, retorno, busca, fronteira.
const registro = ler('src/dalet/core/modulesRegistry.ts');
check('módulo registrado', registro.includes("id: 'dicionario-nomes'"));
check('módulo preguiçoso', registro.includes("import('../modules/DicionarioNomesModule')"));
check('menu aponta para o módulo', ler('src/dalet/core/navigationMenuData.ts').includes("targetModuleId: 'dicionario-nomes'"));
check('retorno de revista aceita nomes', ler('src/dalet/components/retornoRevista.ts').includes("'dicionario-nomes'"));
check('margem de revista no workspace', ler('src/dalet/components/CentralWorkspace.tsx').includes("activeModule.id === 'dicionario-nomes'"));
const busca = ler('src/dalet/busca/buscaIndiceEstatico.ts');
check('busca universal indexa verbetes', busca.includes("'nomesBiblicos'") && busca.includes("abrirPorId('nome', verbete.id)"));
check('destino nome tipado', ler('src/dalet/core/destinos.ts').includes("{ tipo: 'nome'; id: string }"));
check('fronteira conhece a zona nomes', ler('scripts/check-fronteiras.mjs').includes("'nomes'"));
// Painéis do Workspace (21 dez 2026): mesmo módulo, grupo lexical.
const registroPaineis = ler('src/dalet/workspace/workspaceRegistro.ts');
check('nomes na relação dos painéis', registroPaineis.includes("id: 'catalogo:nomes-biblicos', label: 'Nomes bíblicos', category: 'Análise lexical'"));
check('painel preguiçoso ligado', ler('src/dalet/workspace/WorkspaceCatalogPanel.tsx').includes("'catalogo:nomes-biblicos': lazy(() => import('./panels/NomesPanel'))"));
check('adaptador monta o mesmo módulo', ler('src/dalet/workspace/panels/NomesPanel.tsx').includes("from '../../modules/DicionarioNomesModule'"));

// Tela: selo, cobertura honesta, persistência da opção, sem SQL.
const vista = ler('src/dalet/nomes/NomesWorkspaceView.tsx');
check('selo de tradução por IA na tela', vista.includes('Tradução por IA, não revisada'));
check('cobertura honesta na tela', vista.includes('ainda não é o dicionário inteiro'));
check('letras com verbete contadas na tela', vista.includes('letras com verbete') && vista.includes('contagemPorLetra.size'));
check('K W X Y declaradas sem verbete', vista.includes('K, W, X e Y ainda não'));
check('opção da fonte persiste', vista.includes('dalet-nomes-mostrar-fonte-v1'));
check('busca com/sem acento declarada', vista.includes('com ou sem acento'));
const dados = ler('src/dalet/nomes/nomesData.ts');
check('fonte e licença registradas', dados.includes('domínio público') && dados.includes('ccel.org'));
check('sem SQL nem tabela nova', !dados.includes('/rest/v1') && !vista.includes('/rest/v1'));

if (falhas > 0) {
  console.error(`check-nomes: ${falhas} falha(s)`);
  process.exit(1);
}
console.log(
  `check-nomes: ok — ${NOMES_AMOSTRA.length} verbetes, ${letrasComVerbete.size} letras com verbete, busca e ligações conferidas`,
);
