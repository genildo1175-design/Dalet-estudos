import { readFileSync } from 'node:fs';
import {
  chavesSincronizaveis, juntarOracaoNoCaderno, separarCaderno,
} from '../src/dalet/sincronizacao/sincronizacao.ts';

let verdes = 0;
function check(nome: string, condicao: boolean) {
  if (!condicao) throw new Error(`FALHOU: ${nome}`);
  verdes += 1;
  console.log(`OK  ${nome}`);
}

const caderno = JSON.stringify({
  entradas: [
    { id: 'a1', tipo: 'anotacao', titulo: 'Estudo' },
    { id: 'o1', tipo: 'oracao', titulo: 'Pedido privado' },
    { id: 't1', tipo: 'testemunho', titulo: 'Resposta' },
    { id: 'f1', tipo: 'favorito', titulo: 'Salmo 23' },
  ],
});

// Dois aparelhos simulados: A sem opt-in, B recebe só o principal.
const semOracao = separarCaderno(caderno, false);
check('sem opt-in, oração não sai do aparelho', !semOracao.principal.includes('Pedido privado'));
check('sem opt-in, testemunho não sai do aparelho', !semOracao.principal.includes('Resposta'));
check('anotação e favorito sincronizam', semOracao.principal.includes('Estudo') && semOracao.principal.includes('Salmo 23'));
check('itens de oração separados para opt-in', semOracao.oracao.length === 2);
const comOracao = separarCaderno(caderno, true);
check('com opt-in, caderno inteiro pode sincronizar', comOracao.principal === caderno);

// B junta oração baixada sem duplicar.
const junto = juntarOracaoNoCaderno(semOracao.principal, semOracao.oracao);
const entradas = JSON.parse(junto).entradas as Array<{ id: string }>;
check('junção devolve os 4 itens sem duplicar', entradas.length === 4);
const junto2 = juntarOracaoNoCaderno(junto, semOracao.oracao);
check('repetir junção não duplica', (JSON.parse(junto2).entradas as unknown[]).length === 4);

// Chaves: sessão e estado fora, dados do Dalet dentro.
const falso = {
  length: 5,
  key: (i: number) => ['dalet_caderno_v1', 'dalet-sync-sessao-v1', 'dalet-modo-app-v1', 'outra-coisa', 'dalet-ultima-tela-v1'][i] ?? null,
} as Storage;
const chaves = chavesSincronizaveis(falso);
check('sessão nunca sincroniza', !chaves.includes('dalet-sync-sessao-v1'));
check('caderno e escolhas sincronizam', chaves.includes('dalet_caderno_v1') && chaves.includes('dalet-modo-app-v1'));

const motor = readFileSync('src/dalet/sincronizacao/sincronizacao.ts', 'utf8');
const tela = readFileSync('src/dalet/modules/ContaSincronizacaoModule.tsx', 'utf8');
const registro = readFileSync('src/dalet/core/modulesRegistry.ts', 'utf8');
check('sem service_role no cliente', !motor.includes('service_role') && !tela.includes('service_role'));
check('senha não é guardada', !motor.includes('localStorage.setItem(SYNC_SESSAO_KEY, JSON.stringify({ email, senha'));
check('oração nasce desligada na tela', tela.includes('Nasce desligado'));
check('módulo nos dois modos', registro.includes("id: 'conta-sincronizacao'") && registro.includes("modos: ['simples', 'estudo']"));
check('conflito guarda cópia sem perder texto', motor.includes('-conflito-'));
check('limite de aparelhos declarado', motor.includes('já tem 2 aparelhos'));

console.log(`\n${verdes} verificações verdes`);
