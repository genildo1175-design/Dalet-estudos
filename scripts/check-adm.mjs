// Provas da base do ADM: recusa de não-dono e resumo, sem rede real.
// Rodar: node scripts/check-adm.mjs
import handler, { resumoAcessos } from '../api/adm/dashboard.ts';

let falhas = 0;
function conferir(nome, condicao) {
  console.log(`${condicao ? 'ok' : 'FALHOU'} - ${nome}`);
  if (!condicao) falhas += 1;
}

function respostaFalsa() {
  return {
    codigo: 0,
    corpo: null,
    status(codigo) { this.codigo = codigo; return this; },
    setHeader() {},
    json(corpo) { this.corpo = corpo; },
    end() {},
  };
}

process.env.SUPABASE_URL = 'https://exemplo.supabase.co';
process.env.SUPABASE_ANON_KEY = 'anon-de-prova';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'secreta-de-prova';

// Sem token: 401, nem pergunta ao Supabase.
{
  const res = respostaFalsa();
  await handler({ method: 'GET', headers: {} }, res);
  conferir('sem token recebe 401', res.codigo === 401);
}

// Token inválido: Auth recusa -> 401.
globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
{
  const res = respostaFalsa();
  await handler({ method: 'GET', headers: { authorization: 'Bearer invalido' } }, res);
  conferir('token inválido recebe 401', res.codigo === 401);
}

// Conta comum logada, fora de dalet_adm_donos: 403, sem dados.
globalThis.fetch = async (endereco) => {
  if (String(endereco).includes('/auth/v1/user')) {
    return { ok: true, json: async () => ({ id: 'usuario-comum', email: 'comum@exemplo.com' }) };
  }
  return { ok: true, json: async () => [] };
};
{
  const res = respostaFalsa();
  await handler({ method: 'GET', headers: { authorization: 'Bearer comum' } }, res);
  conferir('não-dono recebe 403', res.codigo === 403);
  conferir('não-dono não recebe acessos nem módulos', !res.corpo?.acessos && !res.corpo?.modulos);
}

// Dono: conferir rápido e dashboard completo, sem campo privado.
globalThis.fetch = async (endereco) => {
  const url = String(endereco);
  if (url.includes('/auth/v1/user')) {
    return { ok: true, json: async () => ({ id: 'dono-1', email: 'genildo1175@gmail.com' }) };
  }
  if (url.includes('dalet_adm_donos')) return { ok: true, json: async () => [{ user_id: 'dono-1' }] };
  if (url.includes('dalet_adm_acessos')) {
    return { ok: true, json: async () => [{
      nome: 'Genildo', email: 'genildo1175@gmail.com', papel: 'dono', ativo: true,
      estudo_ate: null, valido_ate: null, convite_estado: 'aceito', criado_em: '2027-01-01',
    }] };
  }
  if (url.includes('dalet_adm_modulos')) {
    return { ok: true, json: async () => [{
      modulo_id: 'adm', nome: 'ADM', estado: 'no ar', acesso: 'dono', atualizado_em: '2027-01-01',
    }] };
  }
  return { ok: true, json: async () => [] };
};
{
  const res = respostaFalsa();
  await handler({ method: 'GET', query: { so: 'conferir' }, headers: { authorization: 'Bearer dono' } }, res);
  conferir('dono passa no conferir', res.codigo === 200 && res.corpo?.dono === true);
}
{
  const res = respostaFalsa();
  await handler({ method: 'GET', headers: { authorization: 'Bearer dono' } }, res);
  const texto = JSON.stringify(res.corpo ?? {});
  conferir('dono recebe dashboard', res.codigo === 200 && res.corpo?.resumo?.total === 1);
  conferir('dashboard sem anotação/oracão', !/anotac|oracao|favorito|caderno/i.test(texto));
}

// Sem configuração no servidor: 503 honesto, sem vazar dado.
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
{
  const res = respostaFalsa();
  await handler({ method: 'GET', headers: { authorization: 'Bearer dono' } }, res);
  conferir('sem chave secreta recebe 503', res.codigo === 503);
}

// Resumo: vencendo, pendente e estudo contam certo.
{
  const hoje = new Date('2027-01-01T12:00:00Z');
  const resumo = resumoAcessos([
    { nome: 'A', email: 'a@x', papel: 'testador', ativo: true, estudo_ate: '2027-01-20', valido_ate: '2027-01-05', convite_estado: 'aceito', criado_em: '' },
    { nome: 'B', email: 'b@x', papel: 'testador', ativo: true, estudo_ate: '2026-12-01', valido_ate: '2026-12-31', convite_estado: 'pendente', criado_em: '' },
  ], hoje);
  conferir('resumo conta ativos/estudo/pendente/vencendo/vencido',
    resumo.ativos === 2 && resumo.comEstudo === 1 && resumo.convitesPendentes === 1 &&
    resumo.vencendo7Dias === 1 && resumo.vencidos === 1);
}

if (falhas > 0) process.exit(1);
console.log('ADM: todas as provas passaram.');
