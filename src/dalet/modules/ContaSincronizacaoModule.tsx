import { useCallback, useEffect, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import {
  apagarOracaoDaNuvem, aparelhoId, entrar, listarAparelhos, oracaoSyncLigada,
  removerAparelho, sair, sessaoAtual, sincronizarAgora,
  SYNC_ORACAO_KEY, type AparelhoSync, type SessaoSync,
} from '../sincronizacao/sincronizacao';

/**
 * DALET | CONTA E SINCRONIZAÇÃO — 30 dez 2026, autorização de Genildo.
 * Conta somente por convite. Anotações, favoritos, progresso, planos e
 * escolhas sincronizam entre aparelhos; oração privada só com o
 * interruptor ligado (nasce desligado). Sem internet, tudo continua
 * neste aparelho e sobe na próxima sincronização.
 */
export default function ContaSincronizacaoModule() {
  const [sessao, setSessao] = useState<SessaoSync | null>(() => sessaoAtual());
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [estado, setEstado] = useState<string>('');
  const [ocupado, setOcupado] = useState(false);
  const [oracao, setOracao] = useState<boolean>(() => oracaoSyncLigada());
  const [aparelhos, setAparelhos] = useState<AparelhoSync[]>([]);

  const carregarAparelhos = useCallback(async () => {
    setAparelhos(await listarAparelhos().catch(() => []));
  }, []);

  useEffect(() => { if (sessao) void carregarAparelhos(); }, [sessao, carregarAparelhos]);

  async function acao(fn: () => Promise<string>) {
    setOcupado(true);
    setEstado('');
    try {
      setEstado(await fn());
    } catch (erro) {
      setEstado(erro instanceof Error ? erro.message : 'Não foi possível agora. Tente de novo.');
    } finally {
      setOcupado(false);
    }
  }

  const sincronizar = () => acao(async () => {
    const resultado = await sincronizarAgora();
    await carregarAparelhos();
    return resultado.mensagem;
  });

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 overflow-x-clip px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | CONTA"
        titulo="DALET | CONTA E SINCRONIZAÇÃO"
        chamada="Suas anotações, favoritos, progresso, planos e escolhas nos seus aparelhos. Entrada somente por convite."
        acompanharRolagem={false}
        itens={[{ id: 'conta-inicio', rotulo: 'Conta' }]}
      />
      <div id="conta-inicio" className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
        {!sessao ? (
          <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <h2 className="text-lg font-semibold">Entrar</h2>
            <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
              Use o e-mail do convite. Sem convite, o Dalet continua completo neste aparelho.
            </p>
            <label className="mt-4 block text-sm font-semibold" htmlFor="conta-email">E-mail</label>
            <input
              id="conta-email" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-[48px] w-full rounded-xl border border-[var(--dalet-border)] bg-transparent px-3"
            />
            <label className="mt-3 block text-sm font-semibold" htmlFor="conta-senha">Senha</label>
            <input
              id="conta-senha" type="password" autoComplete="current-password" value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="mt-1 min-h-[48px] w-full rounded-xl border border-[var(--dalet-border)] bg-transparent px-3"
            />
            <button
              type="button" disabled={ocupado || !email || !senha}
              onClick={() => void acao(async () => {
                const nova = await entrar(email, senha);
                setSenha('');
                setSessao(nova);
                const resultado = await sincronizarAgora();
                await carregarAparelhos();
                return resultado.mensagem;
              })}
              className="mt-4 min-h-[48px] w-full rounded-full bg-[#2F3B1F] px-5 font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              Entrar e sincronizar
            </button>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
              <h2 className="text-lg font-semibold">{sessao.email}</h2>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                Anotações, favoritos, progresso, planos e escolhas sincronizam entre os seus aparelhos.
                Sem internet, continuam neste aparelho e sobem depois.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button" disabled={ocupado} onClick={() => void sincronizar()}
                  className="min-h-[48px] rounded-full bg-[#2F3B1F] px-5 font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  Sincronizar agora
                </button>
                <button
                  type="button" disabled={ocupado}
                  onClick={() => void acao(async () => { await sair(); setSessao(null); return 'Você saiu neste aparelho. Seus dados locais continuam aqui.'; })}
                  className="min-h-[48px] rounded-full border border-[var(--dalet-border)] px-5 font-semibold cursor-pointer"
                >
                  Sair
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
              <h2 className="text-lg font-semibold">Oração privada</h2>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                Pedidos, testemunhos e gratidão só sincronizam se você ligar. Nasce desligado.
              </p>
              <button
                type="button" role="switch" aria-checked={oracao} disabled={ocupado}
                onClick={() => void acao(async () => {
                  const novo = !oracao;
                  setOracao(novo);
                  localStorage.setItem(SYNC_ORACAO_KEY, novo ? '1' : '0');
                  if (novo) {
                    const resultado = await sincronizarAgora();
                    return `Sincronização da oração ligada. ${resultado.mensagem}`;
                  }
                  await apagarOracaoDaNuvem();
                  return 'Sincronização da oração desligada e cópia da nuvem apagada.';
                })}
                className="mt-4 min-h-[48px] rounded-full border border-[var(--dalet-border)] px-5 font-semibold cursor-pointer"
              >
                Sincronizar minha oração: {oracao ? 'ligado' : 'desligado'}
              </button>
            </section>

            {aparelhos.length > 0 && (
              <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
                <h2 className="text-lg font-semibold">Aparelhos</h2>
                <ul className="mt-3 space-y-3">
                  {aparelhos.map((aparelho) => (
                    <li key={aparelho.aparelho_id} className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm">
                        {aparelho.nome}
                        {aparelho.aparelho_id === aparelhoId() ? ' (este aparelho)' : ''}
                      </span>
                      {aparelho.aparelho_id !== aparelhoId() && (
                        <button
                          type="button" disabled={ocupado}
                          onClick={() => void acao(async () => {
                            await removerAparelho(aparelho.aparelho_id);
                            await carregarAparelhos();
                            return 'Aparelho removido.';
                          })}
                          className="min-h-[40px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer"
                        >
                          Remover
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
        {estado && (
          <p role="status" className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-sm">
            {estado}
          </p>
        )}
      </div>
    </div>
  );
}
