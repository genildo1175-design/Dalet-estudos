import { useCallback, useEffect, useMemo, useState } from 'react';
import { tokenValidoDaSessao } from '../adm/donoGate';

/**
 * DALET | ADM — dashboard do dono (base preparada em 1 jan 2027,
 * visão SaaS com cards maiores aprovada na amostra).
 * Módulo isolado e preguiçoso: só baixa quando o dono abre, e o item
 * no menu só aparece depois que o servidor confirma que é o dono.
 * Leitura nesta base: visão geral, testadores, todos os módulos com
 * estado/acesso e ações recentes. Convidar, renovar, remover e o
 * interruptor do Estudo entram na etapa de escrita, com confirmação.
 * Nenhum conteúdo privado de ninguém aparece aqui.
 */
interface AcessoAdm {
  nome: string | null;
  email: string;
  papel: string;
  ativo: boolean;
  estudo_ate: string | null;
  valido_ate: string | null;
  convite_estado: string;
  criado_em: string;
}
interface ModuloAdm {
  modulo_id: string;
  nome: string;
  estado: string;
  acesso: string;
  atualizado_em: string;
}
interface DadosAdm {
  resumo: {
    total: number;
    ativos: number;
    comEstudo: number;
    convitesPendentes: number;
    vencendo7Dias: number;
    vencidos: number;
  };
  acessos: AcessoAdm[];
  modulos: ModuloAdm[];
  acoes: { acao: string; alvo: string | null; criado_em: string }[];
  geradoEm: string;
}

type EstadoTela =
  | { tipo: 'carregando' }
  | { tipo: 'sem-sessao' }
  | { tipo: 'negado' }
  | { tipo: 'erro'; mensagem: string }
  | { tipo: 'pronto'; dados: DadosAdm };

function dataCurta(data: string | null): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.slice(0, 10).split('-');
  return dia && mes && ano ? `${dia}/${mes}/${ano}` : data;
}

function rotuloAcesso(acesso: string): string {
  if (acesso === 'simples+estudo') return 'Simples + Estudo';
  if (acesso === 'estudo') return 'Só Estudo';
  if (acesso === 'dono') return 'Só você';
  return 'Desligado';
}

export default function AdmModule() {
  const [estado, setEstado] = useState<EstadoTela>({ tipo: 'carregando' });
  const [busca, setBusca] = useState('');
  const [filtroModulo, setFiltroModulo] = useState('todos');

  const carregar = useCallback(async () => {
    // Token válido: renova a sessão vencida antes de chamar,
    // igual ao portão do menu (defeito mobile de 1 jan 2027).
    const token = await tokenValidoDaSessao();
    if (!token) {
      setEstado({ tipo: 'sem-sessao' });
      return;
    }
    setEstado({ tipo: 'carregando' });
    try {
      const resposta = await fetch('/api/adm/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resposta.status === 401) return setEstado({ tipo: 'sem-sessao' });
      if (resposta.status === 403) return setEstado({ tipo: 'negado' });
      if (!resposta.ok) {
        const corpo = (await resposta.json().catch(() => null)) as { erro?: string } | null;
        return setEstado({ tipo: 'erro', mensagem: corpo?.erro ?? 'Não foi possível carregar agora.' });
      }
      setEstado({ tipo: 'pronto', dados: (await resposta.json()) as DadosAdm });
    } catch {
      setEstado({ tipo: 'erro', mensagem: 'Sem conexão com o servidor agora. Tente de novo.' });
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const dados = estado.tipo === 'pronto' ? estado.dados : null;
  const acessosFiltrados = useMemo(() => {
    if (!dados) return [];
    const termo = busca.trim().toLowerCase();
    if (!termo) return dados.acessos;
    return dados.acessos.filter(
      (a) => a.email.toLowerCase().includes(termo) || (a.nome ?? '').toLowerCase().includes(termo),
    );
  }, [dados, busca]);
  const modulosFiltrados = useMemo(() => {
    if (!dados) return [];
    return filtroModulo === 'todos'
      ? dados.modulos
      : dados.modulos.filter((m) => m.acesso === filtroModulo);
  }, [dados, filtroModulo]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-6 overflow-x-clip px-4 py-4 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#8a6d1f]">DALET | ADM</p>
          <h1 className="text-3xl font-bold sm:text-4xl">Painel do dono</h1>
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Testadores, acesso ao Estudo e todos os módulos da plataforma, num lugar só.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void carregar()}
          className="min-h-[48px] rounded-full bg-[#2F3B1F] px-6 font-semibold text-white cursor-pointer"
        >
          Atualizar
        </button>
      </header>

      {estado.tipo === 'carregando' && <p role="status" className="text-sm">Carregando…</p>}
      {estado.tipo === 'sem-sessao' && (
        <section className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
          <h2 className="text-xl font-bold">Entre na sua conta</h2>
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            O ADM abre depois de entrar em Conta e sincronização com o seu e-mail de dono.
          </p>
        </section>
      )}
      {estado.tipo === 'negado' && (
        <section className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
          <h2 className="text-xl font-bold">Área só do dono</h2>
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Esta conta não é a do dono do Dalet, então o painel não abre.
          </p>
        </section>
      )}
      {estado.tipo === 'erro' && (
        <p role="alert" className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 py-4 text-sm">
          {estado.mensagem}
        </p>
      )}

      {dados && (
        <>
          <section aria-label="Visão geral" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              { rotulo: 'Testadores ativos', valor: dados.resumo.ativos, detalhe: `${dados.resumo.total} no total` },
              { rotulo: 'Com Estudo liberado', valor: dados.resumo.comEstudo, detalhe: 'acesso dentro da validade' },
              { rotulo: 'Convites pendentes', valor: dados.resumo.convitesPendentes, detalhe: 'aguardando a pessoa entrar' },
              { rotulo: 'Vencendo em 7 dias', valor: dados.resumo.vencendo7Dias, detalhe: `${dados.resumo.vencidos} já vencidos` },
            ].map((card) => (
              <article
                key={card.rotulo}
                className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 shadow-sm"
              >
                <p className="text-sm font-semibold text-[var(--dalet-ink-muted)]">{card.rotulo}</p>
                <p className="mt-2 text-5xl font-bold leading-none">{card.valor}</p>
                <p className="mt-2 text-sm text-[var(--dalet-ink-muted)]">{card.detalhe}</p>
              </article>
            ))}
          </section>

          <section aria-label="Testadores" className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold">Testadores</h2>
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar nome ou e-mail"
                aria-label="Buscar testador"
                className="min-h-[48px] w-full rounded-full border border-[var(--dalet-border)] bg-transparent px-4 sm:w-72"
              />
            </div>
            {acessosFiltrados.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--dalet-ink-muted)]">Nenhum testador encontrado.</p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--dalet-border)]">
                {acessosFiltrados.map((acesso) => (
                  <li key={acesso.email} className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{acesso.nome ?? acesso.email}</p>
                      <p className="truncate text-sm text-[var(--dalet-ink-muted)]">{acesso.email}</p>
                    </div>
                    <p className="text-sm">
                      {acesso.papel === 'dono' ? 'Dono' : acesso.ativo ? 'Ativo' : 'Desligado'}
                      {' · Estudo até '}
                      {dataCurta(acesso.estudo_ate)}
                      {' · válido até '}
                      {dataCurta(acesso.valido_ate)}
                      {acesso.convite_estado === 'pendente' ? ' · convite pendente' : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Módulos da plataforma" className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold">Todos os módulos ({dados.modulos.length})</h2>
              <select
                value={filtroModulo}
                onChange={(e) => setFiltroModulo(e.target.value)}
                aria-label="Filtrar módulos por acesso"
                className="min-h-[48px] rounded-full border border-[var(--dalet-border)] bg-transparent px-4"
              >
                <option value="todos">Todos os acessos</option>
                <option value="simples+estudo">Simples + Estudo</option>
                <option value="estudo">Só Estudo</option>
                <option value="dono">Só você</option>
                <option value="desligado">Desligados</option>
              </select>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {modulosFiltrados.map((modulo) => (
                <article key={modulo.modulo_id} className="rounded-2xl border border-[var(--dalet-border)] p-4">
                  <p className="font-semibold">{modulo.nome}</p>
                  <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                    {modulo.estado} · {rotuloAcesso(modulo.acesso)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {dados.acoes.length > 0 && (
            <section aria-label="Ações recentes" className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 sm:p-6">
              <h2 className="text-2xl font-bold">Ações recentes</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {dados.acoes.map((acao, indice) => (
                  <li key={`${acao.criado_em}-${indice}`}>
                    {acao.acao}
                    {acao.alvo ? ` — ${acao.alvo}` : ''} · {dataCurta(acao.criado_em)}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
