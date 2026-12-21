/**
 * Prova do lote 6 da Minha Biblioteca profissional — níveis
 * Básico/Estudante/Professor unificados (20 dez 2026):
 * preferência única valendo para Favoritos, Anotações, Minha
 * leitura e Histórico, migração dos níveis por tela dos lotes
 * 2 a 5 sem perda e reversível, padrão derivado do modo
 * (Simples → Básico, Estudo → Estudante), persistência ao
 * fechar e reabrir e ausência de toque no core/modo global.
 *
 * Roda com `npx tsx scripts/check-nivel-minha-biblioteca.ts`,
 * sobre armazenamento falso. Tela e celular são teste no
 * aparelho dele — aqui é prova de lógica, escrita e fiação das
 * quatro telas no seletor único.
 */
import { readFileSync } from 'node:fs';

let passed = 0;
function check(name: string, condition: boolean) {
  if (!condition) throw new Error(`FALHOU: ${name}`);
  passed += 1;
  console.log(`ok - ${name}`);
}

function armazenamentoFalso(entradas: Array<[string, string]>) {
  const mapa = new Map(entradas);
  return {
    mapa,
    getItem: (chave: string) => mapa.get(chave) ?? null,
    setItem: (chave: string, valor: string) => {
      mapa.set(chave, valor);
    },
  };
}

const nivel = await import(
  '../src/dalet/minha-biblioteca/nivelMinhaBiblioteca.ts'
);
const favoritosOrg = await import(
  '../src/dalet/minha-biblioteca/favoritosOrganizacao.ts'
);
const anotacoesOrg = await import(
  '../src/dalet/minha-biblioteca/anotacoesOrganizacao.ts'
);
const leituraPlanos = await import(
  '../src/dalet/minha-biblioteca/minhaLeituraPlanos.ts'
);
const historico = await import(
  '../src/dalet/minha-biblioteca/historicoUnificado.ts'
);

const {
  CHAVES_PREFS_POR_TELA,
  lerNivelMinhaBiblioteca,
  mesclarPreferenciaSalva,
  nivelPadraoDoModo,
  NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY,
  resolverNivelMinhaBiblioteca,
  salvarNivelMinhaBiblioteca,
} = nivel;

/* ---------- chaves: unificada nova, antigas preservadas ---------- */

check(
  'chave unificada própria, sem tocar a do modo global',
  NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY ===
    'dalet-minha-biblioteca-nivel-v1' &&
    (NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY as string) !== 'dalet-modo-app-v1',
);
check(
  'chaves por tela conferem com as constantes dos lotes 2 a 5',
  CHAVES_PREFS_POR_TELA.length === 4 &&
    CHAVES_PREFS_POR_TELA.find((c) => c.tela === 'favoritos')?.chave ===
      favoritosOrg.FAVORITOS_PREFS_STORAGE_KEY &&
    CHAVES_PREFS_POR_TELA.find((c) => c.tela === 'anotacoes')?.chave ===
      anotacoesOrg.ANOTACOES_PREFS_STORAGE_KEY &&
    CHAVES_PREFS_POR_TELA.find((c) => c.tela === 'minha-leitura')
      ?.chave === leituraPlanos.MINHA_LEITURA_PREFS_STORAGE_KEY &&
    CHAVES_PREFS_POR_TELA.find((c) => c.tela === 'historico')?.chave ===
      historico.HISTORICO_PREFS_STORAGE_KEY,
);

/* ---------- padrão derivado do modo, sem gravar ---------- */

check(
  'padrão: Simples tende a Básico, Estudo tende a Estudante',
  nivelPadraoDoModo('simples') === 'basico' &&
    nivelPadraoDoModo('estudo') === 'estudante',
);
{
  const aparelho = armazenamentoFalso([]);
  const simples = lerNivelMinhaBiblioteca(aparelho, 'simples');
  const estudo = lerNivelMinhaBiblioteca(aparelho, 'estudo');
  check(
    'sem escolha salva, o nível segue o modo e nada é gravado',
    simples.nivel === 'basico' &&
      simples.fonte === 'padrao-modo' &&
      estudo.nivel === 'estudante' &&
      estudo.fonte === 'padrao-modo' &&
      aparelho.mapa.size === 0,
  );
}

/* ---------- migração: iguais, divergentes, parcial, corrompida ---------- */

{
  const aparelho = armazenamentoFalso([
    ['dalet-favoritos-prefs-v1', JSON.stringify({ nivel: 'estudante', ordenacao: 'categoria' })],
    ['dalet-anotacoes-prefs-v1', JSON.stringify({ nivel: 'estudante', ordenacao: 'titulo' })],
    ['dalet-minha-leitura-prefs-v1', JSON.stringify({ nivel: 'estudante' })],
    ['dalet-historico-prefs-v1', JSON.stringify({ nivel: 'estudante', retencaoDias: 90 })],
  ]);
  const antes = new Map(aparelho.mapa);
  const estado = lerNivelMinhaBiblioteca(aparelho, 'simples');
  check(
    'migração com níveis iguais mantém o nível das telas',
    estado.nivel === 'estudante' &&
      estado.fonte === 'migracao' &&
      estado.divergentes === false,
  );
  check(
    'migração grava só a chave unificada e não toca nas antigas',
    [...antes].every(([chave, valor]) => aparelho.mapa.get(chave) === valor) &&
      aparelho.mapa.size === antes.size + 1 &&
      JSON.parse(aparelho.mapa.get(NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY)!)
        .origem === 'migracao',
  );
  // Reversível: apagar a chave unificada volta ao estado anterior.
  aparelho.mapa.delete(NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY);
  check(
    'migração reversível: sem a chave unificada, volta o anterior exato',
    aparelho.mapa.size === antes.size &&
      [...antes].every(([chave, valor]) => aparelho.mapa.get(chave) === valor),
  );
}

{
  const aparelho = armazenamentoFalso([
    ['dalet-favoritos-prefs-v1', JSON.stringify({ nivel: 'basico', ordenacao: 'recentes' })],
    ['dalet-anotacoes-prefs-v1', JSON.stringify({ nivel: 'professor', ordenacao: 'titulo' })],
    ['dalet-minha-leitura-prefs-v1', JSON.stringify({ nivel: 'estudante' })],
    // Histórico nunca aberto: sem chave.
  ]);
  const estado = lerNivelMinhaBiblioteca(aparelho, 'simples');
  const registro = JSON.parse(
    aparelho.mapa.get(NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY)!,
  );
  check(
    'divergentes: vale o mais alto, sem rebaixar nem esconder função',
    estado.nivel === 'professor' &&
      estado.fonte === 'migracao' &&
      estado.divergentes === true,
  );
  check(
    'registro da migração guarda o nível de cada tela (reversível)',
    registro.migradoDe.favoritos === 'basico' &&
      registro.migradoDe.anotacoes === 'professor' &&
      registro.migradoDe['minha-leitura'] === 'estudante' &&
      registro.divergentes === true &&
      aparelho.mapa.get('dalet-favoritos-prefs-v1')!.includes('basico'),
  );
  check(
    'ordenação e retenção das telas sobrevivem à migração',
    JSON.parse(aparelho.mapa.get('dalet-anotacoes-prefs-v1')!).ordenacao ===
      'titulo',
  );
}

{
  const estado = resolverNivelMinhaBiblioteca({
    unificadoBruto: '{"nivel":"inventado"}',
    legadosBrutos: {
      favoritos: 'não é json',
      anotacoes: JSON.stringify({ nivel: 'mestre' }),
      historico: JSON.stringify({ nivel: 'estudante', retencaoDias: 30 }),
    },
    modo: 'simples',
  });
  check(
    'valor corrompido/inventado é ignorado, o válido migra',
    estado.nivel === 'estudante' && estado.fonte === 'migracao',
  );
  const semNada = resolverNivelMinhaBiblioteca({
    unificadoBruto: 'quebrado',
    legadosBrutos: { favoritos: 'quebrado' },
    modo: 'estudo',
  });
  check(
    'tudo corrompido cai no padrão do modo, sem inventar escolha',
    semNada.nivel === 'estudante' && semNada.fonte === 'padrao-modo',
  );
}

/* ---------- escolha única: persiste e espelha sem perda ---------- */

{
  const aparelho = armazenamentoFalso([
    ['dalet-favoritos-prefs-v1', JSON.stringify({ nivel: 'basico', ordenacao: 'categoria' })],
    ['dalet-anotacoes-prefs-v1', JSON.stringify({ nivel: 'professor', ordenacao: 'titulo' })],
    ['dalet-historico-prefs-v1', JSON.stringify({ nivel: 'basico', retencaoDias: 90 })],
    ['dalet-minha-leitura-prefs-v1', 'corrompido'],
  ]);
  lerNivelMinhaBiblioteca(aparelho, 'simples'); // migra (professor)
  const escolhido = salvarNivelMinhaBiblioteca(aparelho, 'estudante');
  check(
    'troca no seletor unificado vira escolha da pessoa',
    escolhido.nivel === 'estudante' && escolhido.fonte === 'escolha',
  );
  // Fechar e reabrir: nova leitura do mesmo aparelho, outro modo.
  const reaberto = lerNivelMinhaBiblioteca(aparelho, 'simples');
  check(
    'persiste ao fechar e reabrir, mesmo trocando o modo global',
    reaberto.nivel === 'estudante' && reaberto.fonte === 'escolha',
  );
  check(
    'espelho nas chaves antigas preserva ordenação e retenção',
    JSON.parse(aparelho.mapa.get('dalet-favoritos-prefs-v1')!).nivel ===
      'estudante' &&
      JSON.parse(aparelho.mapa.get('dalet-favoritos-prefs-v1')!).ordenacao ===
        'categoria' &&
      JSON.parse(aparelho.mapa.get('dalet-anotacoes-prefs-v1')!).ordenacao ===
        'titulo' &&
      JSON.parse(aparelho.mapa.get('dalet-historico-prefs-v1')!)
        .retencaoDias === 90,
  );
  check(
    'chave antiga corrompida nunca é sobrescrita pelo espelho',
    aparelho.mapa.get('dalet-minha-leitura-prefs-v1') === 'corrompido',
  );
  const registro = JSON.parse(
    aparelho.mapa.get(NIVEL_MINHA_BIBLIOTECA_STORAGE_KEY)!,
  );
  check(
    'registro da migração continua guardado depois da escolha',
    registro.origem === 'escolha' &&
      registro.migradoDe.anotacoes === 'professor' &&
      registro.divergentes === true,
  );
}

check(
  'mescla de preferência preserva campos e recusa corrompido',
  mesclarPreferenciaSalva(null, { ordenacao: 'titulo' }) ===
    '{"ordenacao":"titulo"}' &&
    JSON.parse(
      mesclarPreferenciaSalva('{"nivel":"professor","ordenacao":"recentes"}', {
        ordenacao: 'titulo',
      })!,
    ).nivel === 'professor' &&
    mesclarPreferenciaSalva('quebrado', { ordenacao: 'titulo' }) === null &&
    mesclarPreferenciaSalva('[1,2]', { ordenacao: 'titulo' }) === null,
);

/* ---------- fiação: um seletor só nas quatro telas ---------- */

const telas: Array<[string, string, string]> = [
  ['Favoritos', 'src/dalet/minha-biblioteca/FavoritosView.tsx', 'NIVEIS_FAVORITOS'],
  ['Anotações', 'src/dalet/modules/NotasEstudoModule.tsx', 'NIVEIS_ANOTACOES'],
  ['Minha leitura', 'src/dalet/minha-biblioteca/MinhaLeituraView.tsx', 'NIVEIS_MINHA_LEITURA'],
  ['Histórico', 'src/dalet/minha-biblioteca/HistoricoView.tsx', 'NIVEIS_HISTORICO'],
];
for (const [nome, caminho, lista] of telas) {
  const fonte = readFileSync(caminho, 'utf8');
  check(
    `${nome} usa o seletor e o nível unificados, sem seletor próprio`,
    fonte.includes('useNivelMinhaBiblioteca') &&
      fonte.includes('<SeletorNivelMinhaBiblioteca') &&
      fonte.includes(`opcoes={${lista}}`) &&
      !fonte.includes('Nível da tela') &&
      !fonte.includes(`${lista}.map`),
  );
}

const seletor = readFileSync(
  'src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx',
  'utf8',
);
check(
  'seletor único declara as quatro telas e o selo deste aparelho',
  seletor.includes('Nível da Minha Biblioteca') &&
    seletor.includes('Favoritos, Anotações, Minha leitura e') &&
    seletor.includes('sem conta e sem') &&
    seletor.includes('continua ao reabrir') &&
    seletor.includes('aria-pressed') &&
    seletor.includes('min-h-[48px]') &&
    !seletor.includes('overflow-x-auto'),
);
check(
  'aviso honesto quando a migração tinha níveis diferentes',
  seletor.includes('Você tinha um nível diferente em cada tela') &&
    seletor.includes('mantive o mais'),
);

/* ---------- core e modo global intocados ---------- */

const logica = readFileSync(
  'src/dalet/minha-biblioteca/nivelMinhaBiblioteca.ts',
  'utf8',
);
check(
  'lógica do nível não escreve no modo global nem no core',
  !logica.includes('setModoApp') &&
    !logica.includes('salvarModoApp') &&
    !logica.includes("'dalet-modo-app-v1'") &&
    logica.includes("import type { ModoApp }"),
);
check(
  'seletor lê o modo só para o padrão, sem trocar o modo global',
  seletor.includes('useModoApp') && !seletor.includes('setModo'),
);
for (const caminho of ['src/App.tsx', 'src/main.tsx']) {
  const fonte = readFileSync(caminho, 'utf8');
  check(
    `${caminho} sem referência ao nível da Minha Biblioteca`,
    !fonte.includes('nivelMinhaBiblioteca') &&
      !fonte.includes('NivelMinhaBiblioteca') &&
      !fonte.includes('dalet-minha-biblioteca-nivel'),
  );
}

console.log(`\nnível unificado: ${passed} verificações ok`);
