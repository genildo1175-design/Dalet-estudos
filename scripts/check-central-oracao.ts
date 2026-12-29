/**
 * Prova da Central de Oração, lote 1 (28 dez 2026): contratos de
 * referência, destinos, tipo testemunho no Caderno, consultas
 * puras sobre a base única e registro/menu/card sem duplicação.
 * Roda com `npx tsx scripts/check-central-oracao.ts`.
 */
import { readFileSync } from 'node:fs';
import {
  codificarRefDevocional,
  decodificarRefDevocional,
} from '../src/dalet/core/integracaoDevocionalOracao';
import {
  abrirCentralOracao,
  abrirDevocional,
  decodeDestinoLegado,
  encodeDestino,
  lerDestinoSalvo,
} from '../src/dalet/core/destinos';
import {
  CADERNO_TIPOS,
  CADERNO_TIPOS_SIMPLES,
  CADERNO_TIPO_LABELS,
  baseVazia,
  gravarEntradaNaBase,
  sanearBase,
  sanearEntrada,
} from '../src/dalet/core/cadernoBase';
import {
  diarioDeOracao,
  entradasLigadasAoDevocional,
  gratidaoDeHoje,
  intercessoesAbertas,
  marcarPedidoRespondido,
  naturezaDaEntrada,
  novaEntradaOracao,
  pedidosAbertos,
  pedidosRespondidos,
  resumoOracao,
  testemunhoDePedido,
  testemunhos,
} from '../src/dalet/oracao/consultasOracao';

let n = 0;
const check = (nome: string, ok: boolean) => {
  n++;
  if (!ok) { console.error('FALHOU:', nome); process.exit(1); }
};
const igual = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

// --- Referências ao Devocional: ida e volta, inválido = null ---
for (const ref of [
  { tipo: 'dia', id: 'dev-dia-3' } as const,
  { tipo: 'guiada', id: 'dev-oracao-ana' } as const,
  { tipo: 'plano', id: 'dev-plano-oracao', passo: 12 } as const,
  { tipo: 'plano', id: 'dev-plano-oracao' } as const,
]) {
  check(
    `ref ida e volta ${codificarRefDevocional(ref)}`,
    igual(decodificarRefDevocional(codificarRefDevocional(ref)), ref),
  );
}
check('ref inválida recusada', decodificarRefDevocional('dia:xyz') === null);
check('ref tipo desconhecido recusado', decodificarRefDevocional('foo:dev-dia-1') === null);
check('ref passo inválido recusado', decodificarRefDevocional('plano:dev-plano-oracao:0') === null);
check('ref vazia recusada', decodificarRefDevocional('') === null && decodificarRefDevocional(null) === null);

// --- Destinos tipados ---
check('destino devocional ida e volta',
  igual(decodeDestinoLegado(encodeDestino(abrirDevocional({ tipo: 'dia', id: 'dev-dia-3' }))),
    abrirDevocional({ tipo: 'dia', id: 'dev-dia-3' })));
check('destino central ida e volta',
  igual(decodeDestinoLegado(encodeDestino(abrirCentralOracao('pedidos', 'abc', { tipo: 'guiada', id: 'dev-oracao-ana' }))),
    abrirCentralOracao('pedidos', 'abc', { tipo: 'guiada', id: 'dev-oracao-ana' })));
check('destino central plano com passo ida e volta',
  igual(lerDestinoSalvo(abrirCentralOracao('diario', undefined, { tipo: 'plano', id: 'dev-plano-oracao', passo: 12 })),
    abrirCentralOracao('diario', undefined, { tipo: 'plano', id: 'dev-plano-oracao', passo: 12 })));
check('aba inválida recusada', decodeDestinoLegado('central-oracao:xyz::') === null);
check('devocional solto abre a capa', decodeDestinoLegado('devocional')?.tipo === 'devocional');

// --- Tipo testemunho no Caderno ---
check('tipo testemunho existe', CADERNO_TIPOS.includes('testemunho'));
check('testemunho no Simples', CADERNO_TIPOS_SIMPLES.includes('testemunho'));
check('rótulo do testemunho',
  CADERNO_TIPO_LABELS.testemunho === 'Testemunho de oração respondida');
const saneada = sanearEntrada({ id: 't1', tipo: 'testemunho', titulo: 'Deus respondeu' });
check('testemunho sobrevive ao saneamento', saneada?.tipo === 'testemunho');
// Migração idempotente sem ressuscitar excluído: base com túmulo e
// testemunho excluído continua excluído depois de sanear de novo.
const baseComTumulo = sanearBase({
  versao: 1,
  entradas: [{ id: 't2', tipo: 'testemunho', titulo: 'Apagado', excluidoEm: '2026-12-28T00:00:00.000Z' }],
  pastas: [], etiquetas: [], colecoes: [],
  tumulosLegado: ['t2'], migradoEm: '2026-12-28T00:00:00.000Z',
});
check('excluído não ressuscita',
  baseComTumulo.entradas[0].excluidoEm !== null &&
  baseComTumulo.tumulosLegado.includes('t2') &&
  testemunhos(baseComTumulo).length === 0);

// --- Consultas puras sobre a base única ---
let base = baseVazia();
const pedido = novaEntradaOracao('pedido', {
  origemDevocional: { tipo: 'dia', id: 'dev-dia-3' },
  titulo: 'Paz para a família',
});
const intercessao = novaEntradaOracao('intercessao', {
  intercessaoPor: 'Maria',
  titulo: 'Saúde da Maria',
});
const diario = novaEntradaOracao('diario', { titulo: 'Hoje Deus falou' });
const gratidao = novaEntradaOracao('gratidao', { titulo: 'Gratidão de hoje' });
for (const e of [pedido, intercessao, diario, gratidao]) {
  base = gravarEntradaNaBase(base, e);
}
check('naturezas certas',
  naturezaDaEntrada(pedido) === 'pedido' &&
  naturezaDaEntrada(intercessao) === 'intercessao' &&
  naturezaDaEntrada(diario) === 'diario' &&
  naturezaDaEntrada(gratidao) === 'gratidao');
check('sem base nova: tudo na base do Caderno', base.entradas.length === 4);
check('pedidos abertos', pedidosAbertos(base).length === 1);
check('intercessões abertas', intercessoesAbertas(base).length === 1);
check('diário', diarioDeOracao(base).length === 1);
check('ligado ao devocional por referência',
  entradasLigadasAoDevocional(base, { tipo: 'dia', id: 'dev-dia-3' }).length === 1);
const hoje = new Date();
const hojeLocal = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
check('gratidão de hoje', gratidaoDeHoje(base, hojeLocal)?.id === gratidao.id);

const respondido = marcarPedidoRespondido(pedido, '2026-12-28T12:00:00.000Z');
base = gravarEntradaNaBase(base, respondido);
check('respondido sai dos abertos e entra nos respondidos',
  pedidosAbertos(base).length === 0 && pedidosRespondidos(base).length === 1);

const testemunho = testemunhoDePedido(respondido);
check('testemunho ligado ao pedido sem copiar o texto',
  testemunho.tipo === 'testemunho' &&
  testemunho.ligacoes.includes(pedido.id) &&
  testemunho.corpo === '');
base = gravarEntradaNaBase(base, testemunho);
check('testemunhos listados', testemunhos(base).length === 1);
const resumo = resumoOracao(base);
check('resumo coerente',
  resumo.respondidos === 1 && resumo.testemunhos === 1 &&
  resumo.intercessoesAbertas === 1 && resumo.diario === 1);

// --- Registro, menu, card e fronteiras de desenho ---
const registro = readFileSync('src/dalet/core/modulesRegistry.ts', 'utf8');
const menu = readFileSync('src/dalet/core/navigationMenuData.ts', 'utf8');
const navegacao = readFileSync('src/dalet/core/navigation.ts', 'utf8');
const inicio = readFileSync('src/dalet/modules/InicioModule.tsx', 'utf8');
const modulo = readFileSync('src/dalet/modules/CentralOracaoModule.tsx', 'utf8');
const devocional = readFileSync('src/dalet/modules/DevocionalModule.tsx', 'utf8');
const consultas = readFileSync('src/dalet/oracao/consultasOracao.ts', 'utf8');

check('id de módulo declarado', navegacao.includes("| 'central-oracao'"));
check('registro preguiçoso nos dois modos',
  registro.includes("id: 'central-oracao'") &&
  registro.includes("import('../modules/CentralOracaoModule')"));
check('menu categoria própria um toque',
  menu.includes("id: 'cat-central-oracao'") &&
  (menu.match(/nav-central-oracao/g) || []).length === 1);
check('card dispensável na inicial com persistência',
  inicio.includes('id="inicio-central-oracao"') &&
  inicio.includes('dalet-inicio-card-oracao-dispensado-v1') &&
  inicio.includes("onNavigateModule('central-oracao')"));
check('editor do Caderno reaproveitado, preguiçoso',
  modulo.includes("import('../components/caderno/CadernoEditor')"));
check('sem base paralela na Central',
  !modulo.includes('dalet_central_oracao') &&
  !consultas.includes('localStorage') &&
  consultas.includes("from '../core/cadernoBase'"));
check('texto privado não vai para IA/busca/servidor',
  !modulo.includes('gemini') && !modulo.includes('/api/') &&
  modulo.includes('só neste aparelho'));
check('Orar sobre isto no Devocional',
  (devocional.match(/Orar sobre isto/g) || []).length >= 2 &&
  devocional.includes('abrirCentralOracao'));
check('cabeçalho no padrão revista (sumário escuro + manchete)',
  modulo.includes('SumarioRevista') &&
  modulo.includes('titulo="DALET | CENTRAL DE ORAÇÃO"') &&
  modulo.includes('max-w-[1440px]') &&
  !modulo.includes('linear-gradient(110deg,#12291B'));
check('sem bastidores na tela',
  !modulo.includes('em breve') && !modulo.includes('lote 1') &&
  !modulo.includes('piloto'));

console.log(`check-central-oracao: ${n} verificações verdes`);
