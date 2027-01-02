import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { SumarioRevista } from '../ui/SumarioRevista';
import {
  adotarSessaoDoLink, adotarSessaoRecebida, apagarOracaoDaNuvem, aparelhoId,
  definirSenha, entrar, listarAparelhos, nomeDesteAparelho, oracaoSyncLigada,
  removerAparelho, sair, sessaoAtual, sincronizarAgora,
  SYNC_ORACAO_KEY, type AparelhoSync, type SessaoSync,
} from '../sincronizacao/sincronizacao';
import {
  cancelarQrGerado, codigoQrDoEndereco, confirmarQr, estadoQrGerado,
  gerarQrOutroAparelho, listarEntradasQr, preverQr, relogioCurto,
  segundosRestantes, type EntradaQr, type PreviaQr, type QrGerado,
} from '../sincronizacao/loginQr';
import { QrCode } from '../ui/QrCode';
import { conferirDono, tokenValidoDaSessao, type EstadoDono } from '../adm/donoGate';

/** Versão curta desta cópia, para conferir no aparelho. */
function versaoCurta(): string {
  const versao = document.querySelector<HTMLMetaElement>(
    'meta[name=dalet-versao]',
  )?.content;
  return versao ? versao.slice(0, 8) : 'não informada nesta cópia';
}

/**
 * Campo de senha com olhinho de mostrar/esconder (pedido de Genildo,
 * 2 jan 2027, para conferir a senha no celular ao entrar e sincronizar).
 * Nasce escondido, a escolha não é guardada e a senha nunca sai do campo.
 */
function CampoSenha({
  id, rotulo, autoComplete, valor, aoMudar, classeRotulo,
}: {
  id: string;
  rotulo: string;
  autoComplete: string;
  valor: string;
  aoMudar: (valor: string) => void;
  classeRotulo: string;
}) {
  const [mostrar, setMostrar] = useState(false);
  return (
    <>
      <label className={classeRotulo} htmlFor={id}>{rotulo}</label>
      <div className="relative mt-1">
        <input
          id={id} type={mostrar ? 'text' : 'password'} autoComplete={autoComplete} value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          className="min-h-[48px] w-full rounded-xl border border-[var(--dalet-border)] bg-transparent pl-3 pr-14"
        />
        <button
          type="button"
          aria-label={mostrar ? 'Esconder senha' : 'Mostrar senha'}
          aria-pressed={mostrar}
          title={mostrar ? 'Esconder senha' : 'Mostrar senha'}
          onClick={() => setMostrar((atual) => !atual)}
          className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[var(--dalet-ink-muted)]"
        >
          {mostrar
            ? <EyeOff size={22} aria-hidden="true" />
            : <Eye size={22} aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}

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
  const [novaSenha, setNovaSenha] = useState('');
  const [estadoDono, setEstadoDono] = useState<EstadoDono | null>(null);
  const linkTratado = useRef('');
  // Login por QR code: QR gerado neste aparelho logado, prévia
  // de confirmação neste aparelho novo e entradas recentes.
  const [qrGerado, setQrGerado] = useState<QrGerado | null>(null);
  const [qrSegundos, setQrSegundos] = useState(0);
  const [entradasQr, setEntradasQr] = useState<EntradaQr[]>([]);
  const [codigoQr, setCodigoQr] = useState<string | null>(() =>
    typeof window !== 'undefined' ? codigoQrDoEndereco(window.location.hash) : null,
  );
  const [previaQr, setPreviaQr] = useState<PreviaQr | null>(null);
  const [erroQr, setErroQr] = useState('');

  // Logado sem confirmação de dono não pode ser silêncio total
  // (defeito de 1 jan 2027: ADM sumiu no celular sem explicação).
  const conferirAcessoDono = useCallback(async () => {
    setEstadoDono(await conferirDono().catch(() => 'nao-confirmado'));
  }, []);

  useEffect(() => {
    if (sessao) void conferirAcessoDono();
    else setEstadoDono(null);
  }, [sessao, conferirAcessoDono]);

  const carregarAparelhos = useCallback(async () => {
    setAparelhos(await listarAparelhos().catch(() => []));
  }, []);

  useEffect(() => { if (sessao) void carregarAparelhos(); }, [sessao, carregarAparelhos]);

  const carregarEntradasQr = useCallback(async () => {
    const token = await tokenValidoDaSessao().catch(() => null);
    if (!token) return;
    setEntradasQr(await listarEntradasQr(token).catch(() => []));
  }, []);

  useEffect(() => { if (sessao) void carregarEntradasQr(); }, [sessao, carregarEntradasQr]);

  // QR aberto pela câmera com o aplicativo já aberto: o endereço
  // muda sem recarregar e a confirmação aparece nesta tela.
  useEffect(() => {
    const aoMudarEndereco = () => {
      const codigo = codigoQrDoEndereco(window.location.hash);
      if (codigo) setCodigoQr(codigo);
    };
    window.addEventListener('hashchange', aoMudarEndereco);
    return () => window.removeEventListener('hashchange', aoMudarEndereco);
  }, []);

  // Prévia da confirmação: quem é, sem expor e-mail inteiro e
  // sem consumir o código. Só o toque em Entrar consome.
  useEffect(() => {
    if (!codigoQr) { setPreviaQr(null); return; }
    let vivo = true;
    setErroQr('');
    void preverQr(codigoQr, aparelhoId())
      .then((previa) => { if (vivo) setPreviaQr(previa); })
      .catch((erro) => {
        if (vivo) {
          setPreviaQr(null);
          setErroQr(erro instanceof Error ? erro.message : 'Este QR code não vale mais.');
        }
      });
    return () => { vivo = false; };
  }, [codigoQr]);

  // Contagem e estado do QR gerado: o PC fica sabendo na hora
  // que o outro aparelho entrou, expirou ou foi cancelado.
  useEffect(() => {
    if (!qrGerado) return;
    let vivo = true;
    const conferir = async () => {
      const restantes = segundosRestantes(qrGerado.expiraEm);
      if (vivo) setQrSegundos(restantes);
      const token = await tokenValidoDaSessao().catch(() => null);
      if (!token || !vivo) return;
      const estadoAtual = await estadoQrGerado(token, qrGerado.id).catch(() => null);
      if (!vivo || !estadoAtual) return;
      if (estadoAtual.estado === 'usado') {
        setQrGerado(null);
        setEstado('Um aparelho entrou na sua Conta pelo QR code.');
        await carregarAparelhos();
        await carregarEntradasQr();
      } else if (estadoAtual.estado !== 'pendente' || restantes <= 0) {
        setQrGerado(null);
        setEstado(
          estadoAtual.estado === 'cancelado'
            ? 'QR code cancelado. Ele não vale mais.'
            : 'Este QR code expirou. Gere um novo se ainda precisar.',
        );
      }
    };
    void conferir();
    const timer = window.setInterval(() => void conferir(), 2000);
    return () => { vivo = false; window.clearInterval(timer); };
  }, [qrGerado, carregarAparelhos, carregarEntradasQr]);

  // Link do e-mail (convite/magic link): a sessão vem no endereço.
  // Entrar direto e sincronizar, sem pedir senha que ainda não existe.
  useEffect(() => {
    const tratarLink = () => {
    const endereco = window.location.hash;
    if (!endereco || linkTratado.current === endereco) return;
    linkTratado.current = endereco;
    void (async () => {
      try {
        const doLink = await adotarSessaoDoLink();
        if (!doLink) return;
        setSessao(doLink);
        setOcupado(true);
        try {
          const resultado = await sincronizarAgora();
          await carregarAparelhos();
          setEstado(`Você entrou pelo link do e-mail. ${resultado.mensagem} Se quiser, defina uma senha abaixo para entrar sem link da próxima vez.`);
        } catch (erro) {
          setEstado(`Você entrou pelo link do e-mail. ${erro instanceof Error ? erro.message : ''}`.trim());
        } finally { setOcupado(false); }
      } catch (erro) {
        setEstado(erro instanceof Error ? erro.message : 'Este link não funcionou. Peça um novo link ao dono do Dalet.');
      }
    })();
    };
    tratarLink();
    // Novo link com esta tela já aberta também entra e sincroniza.
    window.addEventListener('hashchange', tratarLink);
    return () => window.removeEventListener('hashchange', tratarLink);
  }, [carregarAparelhos]);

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

  const gerarQr = () => acao(async () => {
    const token = await tokenValidoDaSessao();
    if (!token) throw new Error('Sessão vencida. Entre de novo para gerar o QR code.');
    const qr = await gerarQrOutroAparelho(token, aparelhoId());
    setQrGerado(qr);
    setQrSegundos(segundosRestantes(qr.expiraEm));
    return 'Aponte a câmera do outro aparelho para este código.';
  });

  const cancelarQr = () => acao(async () => {
    if (!qrGerado) return '';
    const token = await tokenValidoDaSessao();
    if (!token) throw new Error('Sessão vencida. Entre de novo.');
    const mensagem = await cancelarQrGerado(token, qrGerado.id);
    setQrGerado(null);
    return mensagem;
  });

  const limparCodigoQrDoEndereco = () => {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setCodigoQr(null);
    setPreviaQr(null);
    setErroQr('');
  };

  const entrarPeloQr = () => acao(async () => {
    if (!codigoQr) return '';
    const nova = await confirmarQr(codigoQr, aparelhoId(), nomeDesteAparelho());
    adotarSessaoRecebida(nova);
    limparCodigoQrDoEndereco();
    setSessao(nova);
    const resultado = await sincronizarAgora();
    await carregarAparelhos();
    await carregarEntradasQr();
    return `Você entrou neste aparelho. ${resultado.mensagem}`;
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
        {codigoQr && (
          <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-center">
            {previaQr ? (
              <>
                <div
                  aria-hidden="true"
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#2F3B1F] font-serif text-2xl text-white"
                >
                  {(previaQr.nome.trim()[0] ?? 'D').toUpperCase()}
                </div>
                <h2 className="mt-3 text-xl font-semibold">
                  Entrar como {previaQr.nome} neste aparelho?
                </h2>
                <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                  {previaQr.emailMascarado}
                </p>
                <dl className="mx-auto mt-4 max-w-sm space-y-2 text-left text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--dalet-ink-muted)]">Conta</dt>
                    <dd className="font-semibold">
                      {previaQr.tipo === 'convite' ? 'Convite do dono' : 'A mesma do outro aparelho'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--dalet-ink-muted)]">Modo Estudo</dt>
                    <dd className="font-semibold">{previaQr.estudoIncluido ? 'Incluído' : 'Sem Modo Estudo'}</dd>
                  </div>
                  {previaQr.admIncluido && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--dalet-ink-muted)]">ADM</dt>
                      <dd className="font-semibold">Incluído</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--dalet-ink-muted)]">Senha</dt>
                    <dd className="font-semibold">Não é pedida</dd>
                  </div>
                </dl>
                {sessao && (
                  <p className="mx-auto mt-4 max-w-sm text-sm text-[var(--dalet-ink-muted)]">
                    Este aparelho já está na conta {sessao.email}. Entrar troca a conta neste aparelho.
                  </p>
                )}
                {!previaQr.aparelhoCabe && (
                  <p role="alert" className="mx-auto mt-4 max-w-sm text-sm">
                    Esta conta já tem 2 aparelhos. Remova um em Conta → Aparelhos
                    no aparelho que já está dentro e gere um novo QR code.
                  </p>
                )}
                <div className="mx-auto mt-5 grid max-w-sm gap-3">
                  <button
                    type="button"
                    disabled={ocupado || !previaQr.aparelhoCabe}
                    onClick={() => void entrarPeloQr()}
                    className="min-h-[52px] w-full rounded-full bg-[#2F3B1F] px-5 font-semibold text-white disabled:opacity-50 cursor-pointer"
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={limparCodigoQrDoEndereco}
                    className="min-h-[52px] w-full rounded-full border border-[var(--dalet-border)] px-5 font-semibold cursor-pointer"
                  >
                    Agora não
                  </button>
                </div>
                <p className="mt-4 text-xs text-[var(--dalet-ink-muted)]">
                  O código vale poucos minutos e só pode ser usado uma vez.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold">Entrar pelo QR code</h2>
                <p role={erroQr ? 'alert' : 'status'} className="mt-2 text-sm text-[var(--dalet-ink-muted)]">
                  {erroQr || 'Conferindo o código…'}
                </p>
                {erroQr && (
                  <button
                    type="button"
                    onClick={limparCodigoQrDoEndereco}
                    className="mt-4 min-h-[48px] rounded-full border border-[var(--dalet-border)] px-5 font-semibold cursor-pointer"
                  >
                    Fechar
                  </button>
                )}
              </>
            )}
          </section>
        )}
        {!sessao ? (
          <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <h2 className="text-lg font-semibold">Entrar</h2>
            <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
              Use o e-mail do convite e a senha que você definiu. Se recebeu um link por e-mail, toque nele: você entra direto, sem senha. Sem convite, o Dalet continua completo neste aparelho.
            </p>
            <label className="mt-4 block text-sm font-semibold" htmlFor="conta-email">E-mail</label>
            <input
              id="conta-email" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-[48px] w-full rounded-xl border border-[var(--dalet-border)] bg-transparent px-3"
            />
            <CampoSenha
              id="conta-senha" rotulo="Senha" autoComplete="current-password"
              valor={senha} aoMudar={setSenha}
              classeRotulo="mt-3 block text-sm font-semibold"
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
              <h2 className="text-lg font-semibold">Entrar em outro aparelho</h2>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                Aponte a câmera do celular para este código. O outro aparelho
                entra na sua Conta, sem digitar senha.
              </p>
              {qrGerado ? (
                <div className="mt-4 flex flex-wrap items-center gap-5">
                  <QrCode
                    texto={qrGerado.url}
                    rotulo="QR code para entrar em outro aparelho"
                  />
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="inline-flex rounded-full border border-[var(--dalet-border)] px-3 py-1 text-sm font-semibold">
                      Vale por {relogioCurto(qrSegundos)}
                    </p>
                    <p className="mt-3 text-sm text-[var(--dalet-ink-muted)]">
                      Uso único: depois que o outro aparelho entrar, este
                      código morre. Se ninguém usar, ele expira sozinho.
                    </p>
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() => void cancelarQr()}
                      className="mt-4 min-h-[48px] rounded-full border border-[var(--dalet-border)] px-5 font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => void gerarQr()}
                  className="mt-4 min-h-[48px] rounded-full bg-[#2F3B1F] px-5 font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  Gerar QR code
                </button>
              )}
              {entradasQr.length > 0 && (
                <div className="mt-5 border-t border-[var(--dalet-border)] pt-4">
                  <h3 className="text-sm font-semibold">Entradas por QR code</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[var(--dalet-ink-muted)]">
                    {entradasQr.map((entrada) => (
                      <li key={entrada.id}>
                        {entrada.aparelhoNome ?? 'Aparelho'} entrou
                        {entrada.usadoEm
                          ? ` em ${new Date(entrada.usadoEm).toLocaleString('pt-BR')}`
                          : ''}
                        .
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-[var(--dalet-ink-muted)]">
                    Para tirar um aparelho da sincronização, use Remover em
                    Aparelhos abaixo. Isso não encerra a sessão já aberta nele;
                    para isso, saia da Conta naquele aparelho.
                  </p>
                </div>
              )}
            </section>

            {estadoDono === 'nao-confirmado' && (
              <section
                role="status"
                className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5"
              >
                <p className="text-sm">
                  Não foi possível confirmar o acesso de administrador
                  neste aparelho agora. Confira a internet e tente de
                  novo; se continuar, feche e abra o Dalet.
                </p>
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => void conferirAcessoDono()}
                  className="mt-3 min-h-[48px] rounded-full border border-[var(--dalet-border)] px-5 font-semibold disabled:opacity-50 cursor-pointer"
                >
                  Tentar de novo
                </button>
              </section>
            )}

            <section className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
              <h2 className="text-lg font-semibold">Senha (opcional)</h2>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                Quem entrou pelo link do e-mail não precisa de senha. Defina uma só se quiser
                entrar digitando e-mail e senha da próxima vez.
              </p>
              <CampoSenha
                id="conta-nova-senha" rotulo="Nova senha" autoComplete="new-password"
                valor={novaSenha} aoMudar={setNovaSenha}
                classeRotulo="mt-4 block text-sm font-semibold"
              />
              <button
                type="button" disabled={ocupado || novaSenha.length < 6}
                onClick={() => void acao(async () => {
                  await definirSenha(novaSenha);
                  setNovaSenha('');
                  return 'Senha definida. Da próxima vez você pode entrar com e-mail e senha, ou pelo link.';
                })}
                className="mt-4 min-h-[48px] rounded-full border border-[var(--dalet-border)] px-5 font-semibold disabled:opacity-50 cursor-pointer"
              >
                Definir senha
              </button>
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
        <p className="pb-2 text-center text-xs text-[var(--dalet-ink-muted)]">
          Versão {versaoCurta()}
        </p>
      </div>
    </div>
  );
}
