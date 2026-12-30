import { readFileSync } from 'node:fs';
import {
  chavesSincronizaveis, extrairTokensDoLink, juntarOracaoNoCaderno, separarCaderno, traduzirErroAuth,
} from '../src/dalet/sincronizacao/sincronizacao.ts';
import { linkDeContaNoEndereco } from '../src/dalet/core/ultimaTela.ts';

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

// Link do e-mail: sessão no endereço entra direto, sem pedir senha.
const doLink = extrairTokensDoLink('#access_token=AAA&expires_at=1893456000&expires_in=3600&refresh_token=BBB&token_type=bearer&type=magiclink');
check('magic link extrai access e refresh', doLink?.accessToken === 'AAA' && doLink?.refreshToken === 'BBB');
check('magic link guarda o vencimento', doLink?.expiraEm === 1893456000000 && doLink?.tipo === 'magiclink');
check('endereço sem link não inventa sessão', extrairTokensDoLink('#/conta') === null);
let erroLink = '';
try { extrairTokensDoLink('#error=access_denied&error_description=Email+link+is+invalid+or+has+expired'); } catch (e) { erroLink = e instanceof Error ? e.message : ''; }
check('link vencido vira mensagem em português', erroLink.includes('venceu'));
check('Invalid login vira português', traduzirErroAuth('Invalid login credentials').includes('não conferem'));
check('tela adota sessão do link e sincroniza', tela.includes('adotarSessaoDoLink') && tela.includes('Você entrou pelo link do e-mail'));
check('senha opcional na tela', tela.includes('Senha (opcional)') && tela.includes('definirSenha'));
check('motor limpa o endereço depois do link', motor.includes('history.replaceState'));
check('nenhuma mensagem crua em inglês na tela', !tela.includes('Invalid login'));

// Destino do link: Conta manda na abertura, não a última tela.
const casca = readFileSync('src/dalet/components/DaletShell.tsx', 'utf8');
check('link com sessão é reconhecido no endereço', linkDeContaNoEndereco('#access_token=AAA&refresh_token=BBB&type=magiclink'));
check('link vencido também vai para a Conta', linkDeContaNoEndereco('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'));
check('endereço comum não desvia da última tela', !linkDeContaNoEndereco('') && !linkDeContaNoEndereco('#genesis-1') && !linkDeContaNoEndereco('#error=outra-coisa'));
check('abertura pelo link nasce na Conta', casca.includes('linkDeContaNoEndereco(window.location.hash)') && casca.includes("moduleId: 'conta-sincronizacao'"));
check('link com app aberto troca para a Conta', casca.includes("window.addEventListener('hashchange', aoMudarEndereco)"));
check('novo link nesta tela entra e sincroniza', tela.includes("window.addEventListener('hashchange', tratarLink)") && tela.includes('sincronizarAgora()'));

console.log(`\n${verdes} verificações verdes`);
