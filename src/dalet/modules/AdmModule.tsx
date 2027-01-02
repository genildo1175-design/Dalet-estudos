import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { tokenValidoDaSessao } from '../adm/donoGate';
import {
  contagemAcessoModulos,
  guardarTema,
  invalidarModulosGate,
  lerTemaGuardado,
  moduloProtegido,
  percentual,
  saudacaoPorHora,
  serieCriadosPorDia,
  temaInicial,
  temaValido,
  type TemaAdm,
} from '../adm/modulosGate';
import { DaletIcon, type DaletIconName } from '../ui/DaletIcons';
import { QrCode } from '../ui/QrCode';

/**
 * DALET | ADM — painel do dono com escrita (preparado 2 jan
 * 2027 a partir da amostra "ADM em 3 temas" aprovada por
 * Genildo; aguardando aprovação antes de publicar).
 *
 * Os 3 temas mudam só fundo, cards e gráfico do painel — a
 * topbar e a barra verde do Dalet são da casca e ficam intactas.
 * Números só reais, do dashboard: o gráfico conta contas e
 * convites criados por dia (acessos.criado_em), porque o
 * servidor não conta "entradas" e número inventado não entra.
 * Campos novos do servidor podem faltar antes do SQL: ligado e
 * estudo_ligado ausentes valem true, tema ausente mantém o
 * guardado neste aparelho, aviso ausente é nenhum.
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
  estudo_ligado?: boolean;
}
interface ModuloAdm {
  modulo_id: string;
  nome: string;
  estado: string;
  acesso: string;
  atualizado_em: string;
  ligado?: boolean;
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
  tema?: string;
  aviso?: { texto: string } | null;
  geradoEm?: string;
}

interface QrConvite {
  id: string;
  url: string;
  expiraEm: string;
  email: string;
  nome: string | null;
  comEstudo: boolean;
  validoAte: string | null;
}

type EstadoTela =
  | { tipo: 'carregando' }
  | { tipo: 'sem-sessao' }
  | { tipo: 'negado' }
  | { tipo: 'erro'; mensagem: string }
  | { tipo: 'pronto'; dados: DadosAdm };

type Mensagem = { tipo: 'sucesso' | 'erro'; texto: string } | null;

/* Variáveis de cor copiadas da amostra original
   (.palco[data-theme=...] em ADM_em_3_temas.html). */
const VARIAVEIS_TEMA: Record<TemaAdm, CSSProperties> = {
  atual: {
    '--adm-bg': '#f3efe0', '--adm-card': '#fffdf6', '--adm-card-border': '#e3dcc2',
    '--adm-text': '#22301f', '--adm-muted': '#6d7763', '--adm-accent': '#2e6b34',
    '--adm-accent2': '#b98a2f', '--adm-icon-bg': '#e8efdb', '--adm-icon': '#2e6b34',
    '--adm-first-bg': 'linear-gradient(150deg, #1e5631, #123d1e)',
    '--adm-first-text': '#ffffff', '--adm-first-muted': '#bcd3ae',
    '--adm-first-icon-bg': 'rgba(255,255,255,.16)', '--adm-first-icon': '#f2d492',
    '--adm-input-bg': '#ffffff', '--adm-pill-bg': '#e8efdb', '--adm-pill-text': '#2e6b34',
    '--adm-chart1': '#2e6b34', '--adm-chart2': '#c9a24b', '--adm-grid': '#e7e0c8',
    '--adm-ring1': '#2e6b34', '--adm-ring2': '#c9a24b', '--adm-ring3': '#8a6d1f',
    '--adm-switch-on': '#2e6b34', '--adm-shadow': '0 10px 26px rgba(60,70,35,.10)',
    '--adm-divider': '#eae3cb',
  } as CSSProperties,
  azul: {
    '--adm-bg': 'linear-gradient(165deg, #0d2142, #081426 70%)',
    '--adm-card': '#122842', '--adm-card-border': '#23466d',
    '--adm-text': '#eef4ff', '--adm-muted': '#9db4d2', '--adm-accent': '#6db3f2',
    '--adm-accent2': '#d4af5a', '--adm-icon-bg': 'rgba(109,179,242,.16)',
    '--adm-icon': '#8fc4f7',
    '--adm-first-bg': 'linear-gradient(150deg, #14509c, #0a2c5c)',
    '--adm-first-text': '#ffffff', '--adm-first-muted': '#a9c8ec',
    '--adm-first-icon-bg': 'rgba(255,255,255,.14)', '--adm-first-icon': '#f2d492',
    '--adm-input-bg': '#0d2142', '--adm-pill-bg': 'rgba(109,179,242,.16)',
    '--adm-pill-text': '#a9d2fa',
    '--adm-chart1': '#6db3f2', '--adm-chart2': '#d4af5a', '--adm-grid': '#1e3c5f',
    '--adm-ring1': '#6db3f2', '--adm-ring2': '#d4af5a', '--adm-ring3': '#ffffff',
    '--adm-switch-on': '#2f7fd6', '--adm-shadow': '0 14px 30px rgba(0,0,0,.38)',
    '--adm-divider': '#1e3c5f',
  } as CSSProperties,
  branco: {
    '--adm-bg': '#f1f1f2', '--adm-card': '#ffffff', '--adm-card-border': '#e7e7e8',
    '--adm-text': '#17181a', '--adm-muted': '#7c7f84', '--adm-accent': '#17181a',
    '--adm-accent2': '#9a9da2', '--adm-icon-bg': '#eeeeef', '--adm-icon': '#17181a',
    '--adm-first-bg': '#17181a', '--adm-first-text': '#ffffff',
    '--adm-first-muted': '#a8abb0', '--adm-first-icon-bg': 'rgba(255,255,255,.14)',
    '--adm-first-icon': '#ffffff',
    '--adm-input-bg': '#ffffff', '--adm-pill-bg': '#eeeeef', '--adm-pill-text': '#3c3e42',
    '--adm-chart1': '#17181a', '--adm-chart2': '#b9bbbf', '--adm-grid': '#ececee',
    '--adm-ring1': '#17181a', '--adm-ring2': '#b9bbbf', '--adm-ring3': '#6d7076',
    '--adm-switch-on': '#17181a', '--adm-shadow': '0 12px 28px rgba(20,20,25,.07)',
    '--adm-divider': '#eeeef0',
  } as CSSProperties,
};

const TEMAS: { id: TemaAdm; nome: string; descricao: string }[] = [
  { id: 'atual', nome: '1 · Atual', descricao: 'Verde e dourado, como o ADM está hoje.' },
  {
    id: 'azul',
    nome: '2 · Azul escuro premium',
    descricao: 'Fundo azul-marinho, cards azuis escuros, detalhes azuis claros e dourados.',
  },
  {
    id: 'branco',
    nome: '3 · Branco premium',
    descricao: 'Fundo cinza bem claro, cards brancos grandes, primeiro card quase preto.',
  },
];

const classePainel =
  'min-w-0 rounded-[26px] border border-[var(--adm-card-border)] [background:var(--adm-card)] p-5 [box-shadow:var(--adm-shadow)] sm:p-6';
const classeBotao =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--adm-card-border)] [background:var(--adm-input-bg)] px-5 text-sm font-semibold [color:var(--adm-text)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50';
const classeBotaoForte =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-transparent [background:var(--adm-switch-on)] px-6 text-sm font-bold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50';
const classeCampo =
  'min-h-[48px] w-full min-w-0 rounded-2xl border border-[var(--adm-card-border)] [background:var(--adm-input-bg)] px-4 text-[15px] [color:var(--adm-text)] placeholder:text-[color:var(--adm-muted)]';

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

function iconeDoModulo(moduloId: string): DaletIconName {
  if (moduloId.includes('leitura')) return 'book';
  if (moduloId.includes('interlinear')) return 'columns';
  if (moduloId.includes('download')) return 'download';
  if (moduloId.includes('adm') || moduloId.includes('conta')) return 'users';
  if (moduloId.includes('telao')) return 'monitor';
  if (moduloId.includes('devocional')) return 'star';
  if (moduloId.includes('oracao')) return 'flame';
  if (moduloId.includes('biblioteca')) return 'library';
  if (moduloId.includes('inicio')) return 'home';
  if (moduloId.includes('descobrir') || moduloId.includes('pesquisa')) return 'search';
  if (moduloId.includes('centro')) return 'compass';
  return 'layers';
}

/** Interruptor da amostra, com alvo de toque de 48px. */
function Interruptor({
  ligado,
  rotulo,
  desabilitado = false,
  aoTrocar,
}: {
  ligado: boolean;
  rotulo: string;
  desabilitado?: boolean;
  aoTrocar: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      disabled={desabilitado}
      onClick={aoTrocar}
      className="inline-flex min-h-[48px] min-w-[54px] shrink-0 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-70"
    >
      <span
        aria-hidden="true"
        className={`relative block h-8 w-[54px] rounded-full transition-colors ${
          ligado ? '[background:var(--adm-switch-on)]' : 'bg-[#c9cdc4]'
        }`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
            ligado ? 'left-[26px]' : 'left-1'
          }`}
        />
      </span>
    </button>
  );
}

export default function AdmModule() {
  const [estado, setEstado] = useState<EstadoTela>({ tipo: 'carregando' });
  const [tema, setTema] = useState<TemaAdm>(() =>
    temaInicial(
      null,
      typeof window !== 'undefined' ? lerTemaGuardado(window.localStorage) : null,
    ),
  );
  const [busca, setBusca] = useState('');
  const [periodo, setPeriodo] = useState<7 | 14>(14);
  const [mensagem, setMensagem] = useState<Mensagem>(null);
  const [acaoEmAndamento, setAcaoEmAndamento] = useState<string | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  // Formulário de convite.
  const [conviteNome, setConviteNome] = useState('');
  const [conviteEmail, setConviteEmail] = useState('');
  const [conviteDias, setConviteDias] = useState(90);
  const [conviteEstudo, setConviteEstudo] = useState(true);
  // Formulário de aviso.
  const [avisoTexto, setAvisoTexto] = useState('');
  // Confirmação de remoção: e-mail aberto + texto digitado.
  const [removendoEmail, setRemovendoEmail] = useState<string | null>(null);
  const [confirmacaoRemocao, setConfirmacaoRemocao] = useState('');
  const [qrConvite, setQrConvite] = useState<QrConvite | null>(null);

  const aplicarTema = useCallback((novo: TemaAdm) => {
    setTema(novo);
    if (typeof window !== 'undefined') {
      guardarTema(window.localStorage, novo);
    }
  }, []);

  const carregar = useCallback(
    async (opcoes?: { silencioso?: boolean; temaDoServidor?: boolean }) => {
      // Token válido: renova a sessão vencida antes de chamar,
      // igual ao portão do menu (defeito mobile de 1 jan 2027).
      const token = await tokenValidoDaSessao();
      if (!token) {
        setEstado({ tipo: 'sem-sessao' });
        return;
      }
      if (opcoes?.silencioso) setAtualizando(true);
      else setEstado({ tipo: 'carregando' });
      try {
        const resposta = await fetch('/api/adm/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resposta.status === 401) return setEstado({ tipo: 'sem-sessao' });
        if (resposta.status === 403) return setEstado({ tipo: 'negado' });
        if (!resposta.ok) {
          const corpo = (await resposta.json().catch(() => null)) as {
            erro?: string;
          } | null;
          return setEstado({
            tipo: 'erro',
            mensagem: corpo?.erro ?? 'Não foi possível carregar agora.',
          });
        }
        const dados = (await resposta.json()) as DadosAdm;
        // Ao abrir, o tema do servidor manda quando ele vem;
        // recarregar depois de uma ação não desfaz a escolha
        // que acabou de ser aplicada na tela.
        if (opcoes?.temaDoServidor !== false) {
          const doServidor = temaValido(dados.tema);
          if (doServidor) aplicarTema(doServidor);
        }
        setEstado({ tipo: 'pronto', dados });
      } catch {
        setEstado({
          tipo: 'erro',
          mensagem: 'Sem conexão com o servidor agora. Tente de novo.',
        });
      } finally {
        setAtualizando(false);
      }
    },
    [aplicarTema],
  );

  useEffect(() => {
    void carregar();
  }, [carregar]);

  /**
   * Toda escrita passa por aqui: POST /api/adm/dashboard
   * (função única do ADM), mensagem
   * do servidor na tela e recarregamento dos dados em seguida.
   */
  const executarAcao = useCallback(
    async (
      chave: string,
      corpo: Record<string, unknown>,
      sucessoPadrao: string,
      opcoes?: { relerPublico?: boolean },
    ): Promise<Record<string, unknown> | null> => {
      const token = await tokenValidoDaSessao();
      if (!token) {
        setEstado({ tipo: 'sem-sessao' });
        return null;
      }
      setAcaoEmAndamento(chave);
      setMensagem(null);
      try {
        const resposta = await fetch('/api/adm/dashboard', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(corpo),
        });
        const resultado = (await resposta.json().catch(() => null)) as
          | (Record<string, unknown> & {
              ok?: boolean;
              mensagem?: string;
              erro?: string;
            })
          | null;
        if (!resposta.ok || resultado?.ok !== true) {
          setMensagem({
            tipo: 'erro',
            texto: resultado?.erro ?? 'Não foi possível fazer isso agora.',
          });
          return null;
        }
        setMensagem({
          tipo: 'sucesso',
          texto: resultado.mensagem ?? sucessoPadrao,
        });
        if (opcoes?.relerPublico) invalidarModulosGate();
        await carregar({ silencioso: true, temaDoServidor: false });
        return resultado;
      } catch {
        setMensagem({
          tipo: 'erro',
          texto: 'Sem conexão com o servidor agora. Tente de novo.',
        });
        return null;
      } finally {
        setAcaoEmAndamento(null);
      }
    },
    [carregar],
  );

  const escolherTema = useCallback(
    (novo: TemaAdm) => {
      // Aplica na hora e guarda neste aparelho; o servidor
      // guarda para os outros aparelhos.
      aplicarTema(novo);
      void executarAcao(
        'tema',
        { acao: 'tema', tema: novo },
        'Tema guardado.',
      ).then((ok) => {
        if (!ok) {
          setMensagem({
            tipo: 'erro',
            texto:
              'Tema aplicado neste aparelho, mas não salvou no servidor agora.',
          });
        }
      });
    },
    [aplicarTema, executarAcao],
  );

  const dados = estado.tipo === 'pronto' ? estado.dados : null;
  const termo = busca.trim().toLowerCase();
  const acessosFiltrados = useMemo(() => {
    if (!dados) return [];
    if (!termo) return dados.acessos;
    return dados.acessos.filter(
      (a) =>
        a.email.toLowerCase().includes(termo) ||
        (a.nome ?? '').toLowerCase().includes(termo),
    );
  }, [dados, termo]);
  const modulosFiltrados = useMemo(() => {
    if (!dados) return [];
    if (!termo) return dados.modulos;
    return dados.modulos.filter(
      (m) =>
        m.nome.toLowerCase().includes(termo) ||
        m.modulo_id.toLowerCase().includes(termo),
    );
  }, [dados, termo]);
  const serie = useMemo(
    () => (dados ? serieCriadosPorDia(dados.acessos, periodo) : []),
    [dados, periodo],
  );
  const anel = useMemo(
    () =>
      dados
        ? contagemAcessoModulos(dados.modulos)
        : { estudo: 0, simplesEstudo: 0, dono: 0, outros: 0 },
    [dados],
  );
  const modulosNoAr = dados
    ? dados.modulos.filter((m) => m.ligado !== false).length
    : 0;
  const ocupado = acaoEmAndamento !== null;

  const mostrarQrDaResposta = (
    resultado: Record<string, unknown> | null,
    nome: string | null,
    comEstudo: boolean,
  ) => {
    const qr = resultado?.qr as
      | { id?: string; url?: string; expiraEm?: string }
      | undefined;
    if (!resultado || !qr?.id || !qr.url || !qr.expiraEm) return false;
    setQrConvite({
      id: qr.id,
      url: qr.url,
      expiraEm: qr.expiraEm,
      email: String(resultado.email ?? ''),
      nome,
      comEstudo,
      validoAte:
        typeof resultado.validoAte === 'string' ? resultado.validoAte : null,
    });
    return true;
  };

  // Mesmo convite, duas entregas: QR na tela ou link por e-mail.
  const enviarConvite = (evento: FormEvent, porQr = false) => {
    evento.preventDefault();
    const nome = conviteNome.trim();
    const email = conviteEmail.trim();
    if (!nome || !email.includes('@')) {
      setMensagem({
        tipo: 'erro',
        texto: 'Preencha o nome e um e-mail válido para convidar.',
      });
      return;
    }
    void executarAcao(
      porQr ? 'convite-qr' : 'convidar',
      {
        acao: porQr ? 'convite-qr' : 'convidar',
        nome,
        email,
        dias: conviteDias,
        comEstudo: conviteEstudo,
      },
      porQr
        ? `QR code do convite pronto para ${email}.`
        : `Convite enviado para ${email}.`,
    ).then((resultado) => {
      if (resultado) {
        if (porQr) mostrarQrDaResposta(resultado, nome, conviteEstudo);
        else setQrConvite(null);
        setConviteNome('');
        setConviteEmail('');
      }
    });
  };

  const mostrarQrExistente = (acesso: AcessoAdm) => {
    void executarAcao(
      `convite-qr-${acesso.email}`,
      { acao: 'convite-qr-existente', email: acesso.email },
      `QR code do convite pronto para ${acesso.email}.`,
    ).then((resultado) => {
      mostrarQrDaResposta(
        resultado,
        acesso.nome,
        acesso.estudo_ligado !== false && Boolean(acesso.estudo_ate),
      );
    });
  };

  const cancelarQrConvite = () => {
    if (!qrConvite) return;
    const email = qrConvite.email;
    void executarAcao(
      'convite-qr-cancelar',
      { acao: 'convite-qr-cancelar', email },
      'QR code do convite cancelado. Ele não vale mais.',
    ).then((resultado) => {
      if (resultado) setQrConvite(null);
    });
  };

  const publicarAviso = (evento: FormEvent) => {
    evento.preventDefault();
    const texto = avisoTexto.trim();
    if (!texto) {
      setMensagem({ tipo: 'erro', texto: 'Escreva o aviso antes de publicar.' });
      return;
    }
    void executarAcao(
      'aviso',
      { acao: 'aviso', texto, ativo: true },
      'Aviso publicado para todos.',
      { relerPublico: true },
    ).then((ok) => {
      if (ok) setAvisoTexto('');
    });
  };

  const cards = dados
    ? [
        {
          icone: 'users' as DaletIconName,
          titulo: 'Testadores ativos',
          sub: 'contas com acesso',
          numero: dados.resumo.ativos,
          pe: (
            <>
              <b style={{ color: 'var(--adm-accent2)' }}>{dados.resumo.total}</b> contas no total
            </>
          ),
          primeiro: true,
        },
        {
          icone: 'book' as DaletIconName,
          titulo: 'Com Modo Estudo',
          sub: 'testadores liberados',
          numero: dados.resumo.comEstudo,
          pe: (
            <>
              <b style={{ color: 'var(--adm-accent)' }}>{percentual(dados.resumo.comEstudo, dados.resumo.ativos)}%</b>{' '}
              dos ativos
            </>
          ),
          primeiro: false,
        },
        {
          icone: 'notes' as DaletIconName,
          titulo: 'Convites pendentes',
          sub: 'aguardando aceite',
          numero: dados.resumo.convitesPendentes,
          pe: (
            <>
              <b style={{ color: 'var(--adm-accent)' }}>{dados.resumo.vencendo7Dias}</b> vencendo em 7 dias
            </>
          ),
          primeiro: false,
        },
        {
          icone: 'layers' as DaletIconName,
          titulo: 'Módulos no ar',
          sub: 'no registro do ADM',
          numero: modulosNoAr,
          pe: (
            <>
              <b style={{ color: 'var(--adm-accent)' }}>{dados.modulos.length}</b> módulos no total
            </>
          ),
          primeiro: false,
        },
      ]
    : [];

  const totalSerie = serie.reduce((soma, dia) => soma + dia.total, 0);
  const maximoSerie = Math.max(1, ...serie.map((dia) => dia.total));
  const partesAnel = dados
    ? [
        { rotulo: 'Só Estudo', valor: anel.estudo, cor: 'var(--adm-ring1)' },
        {
          rotulo: 'Simples + Estudo',
          valor: anel.simplesEstudo,
          cor: 'var(--adm-ring2)',
        },
        { rotulo: 'Só você', valor: anel.dono, cor: 'var(--adm-ring3)' },
        ...(anel.outros > 0
          ? [{ rotulo: 'Sem acesso', valor: anel.outros, cor: 'var(--adm-muted)' }]
          : []),
      ]
    : [];

  return (
    <div
      data-theme={tema}
      style={VARIAVEIS_TEMA[tema]}
      className="mx-auto w-full min-w-0 max-w-[1240px] overflow-x-clip rounded-[26px] [background:var(--adm-bg)] px-4 py-5 [color:var(--adm-text)] sm:px-6 sm:py-6"
    >
      <header className="flex flex-wrap items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-[clamp(24px,3.4vw,34px)] font-extrabold leading-tight">
            {saudacaoPorHora(new Date().getHours())}, Genildo
          </h1>
          <p className="mt-1 text-[15px] [color:var(--adm-muted)]">
            Testadores, convites e módulos do Dalet num olhar só.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {dados && (
            <label className="relative min-w-0">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 [color:var(--adm-muted)]">
                <DaletIcon name="search" size={18} />
              </span>
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar módulo ou testador"
                aria-label="Buscar módulo ou testador"
                className="h-12 w-[250px] max-w-[62vw] rounded-full border border-[var(--adm-card-border)] [background:var(--adm-input-bg)] pl-11 pr-4 text-[15px] [color:var(--adm-text)] placeholder:text-[color:var(--adm-muted)]"
              />
            </label>
          )}
          <button
            type="button"
            onClick={() => void carregar({ silencioso: Boolean(dados) })}
            disabled={atualizando}
            className={classeBotao}
          >
            {atualizando ? 'Atualizando…' : 'Atualizar'}
          </button>
          <span className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#c9a24b] bg-[linear-gradient(145deg,#2e6b34,#123d1e)] font-serif text-[21px] font-bold text-[#f2d492]"
            >
              G
            </span>
            <span className="hidden sm:block">
              <b className="block text-[15px] leading-tight">Genildo</b>
              <span className="text-[13px] [color:var(--adm-muted)]">Dono</span>
            </span>
          </span>
        </div>
      </header>

      <div
        role="group"
        aria-label="Tema do ADM"
        className="mt-5 flex flex-wrap gap-2"
      >
        {TEMAS.map((opcao) => {
          const ativo = tema === opcao.id;
          return (
            <button
              key={opcao.id}
              type="button"
              aria-pressed={ativo}
              title={opcao.descricao}
              onClick={() => escolherTema(opcao.id)}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border px-4 text-sm font-bold cursor-pointer ${
                ativo
                  ? 'border-transparent [background:var(--adm-pill-bg)] [color:var(--adm-pill-text)]'
                  : 'border-[var(--adm-card-border)] [background:var(--adm-card)] [color:var(--adm-muted)]'
              }`}
            >
              {ativo && <DaletIcon name="check" size={16} />}
              {opcao.nome}
            </button>
          );
        })}
      </div>

      {mensagem && (
        <p
          role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
          className="mt-4 min-w-0 rounded-[26px] border border-[var(--adm-card-border)] [background:var(--adm-card)] p-4 text-[15px] font-semibold [box-shadow:var(--adm-shadow)]"
        >
          {mensagem.texto}
        </p>
      )}

      {estado.tipo === 'carregando' && (
        <p role="status" className={`${classePainel} mt-5 text-[15px]`}>
          Carregando…
        </p>
      )}
      {estado.tipo === 'sem-sessao' && (
        <section className={`${classePainel} mt-5`}>
          <h2 className="text-xl font-bold">Entre na sua conta</h2>
          <p className="mt-1 text-[15px] [color:var(--adm-muted)]">
            O ADM abre depois de entrar em Conta e sincronização com o seu
            e-mail de dono.
          </p>
        </section>
      )}
      {estado.tipo === 'negado' && (
        <section className={`${classePainel} mt-5`}>
          <h2 className="text-xl font-bold">Área só do dono</h2>
          <p className="mt-1 text-[15px] [color:var(--adm-muted)]">
            Esta conta não é a do dono do Dalet, então o painel não abre.
          </p>
        </section>
      )}
      {estado.tipo === 'erro' && (
        <p role="alert" className={`${classePainel} mt-5 text-[15px]`}>
          {estado.mensagem}
        </p>
      )}

      {dados && (
        <>
          <section
            aria-label="Visão geral"
            className="mt-5 grid grid-cols-2 gap-3 sm:gap-[18px] xl:grid-cols-4"
          >
            {cards.map((card) => (
              <article
                key={card.titulo}
                className={`flex min-h-[188px] min-w-0 flex-col rounded-[22px] border p-4 [box-shadow:var(--adm-shadow)] sm:min-h-[196px] sm:rounded-[26px] sm:p-[22px] ${
                  card.primeiro
                    ? 'border-transparent [background:var(--adm-first-bg)] [color:var(--adm-first-text)]'
                    : 'border-[var(--adm-card-border)] [background:var(--adm-card)]'
                }`}
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:gap-3">
                  <span
                    className={`inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] sm:h-[46px] sm:w-[46px] sm:rounded-[14px] ${
                      card.primeiro
                        ? '[background:var(--adm-first-icon-bg)] [color:var(--adm-first-icon)]'
                        : '[background:var(--adm-icon-bg)] [color:var(--adm-icon)]'
                    }`}
                  >
                    <DaletIcon name={card.icone} size={24} />
                  </span>
                  <span className="min-w-0">
                    <h2 className="text-[15px] font-bold leading-snug sm:text-[16px]">
                      {card.titulo}
                    </h2>
                    <span
                      className={`text-xs sm:text-[13px] ${
                        card.primeiro
                          ? '[color:var(--adm-first-muted)]'
                          : '[color:var(--adm-muted)]'
                      }`}
                    >
                      {card.sub}
                    </span>
                  </span>
                </div>
                <p className="mt-auto pt-4 text-[34px] font-extrabold leading-none sm:text-[44px]">
                  {card.numero}
                </p>
                <p
                  className={`mt-2.5 text-xs sm:text-[13px] ${
                    card.primeiro
                      ? '[color:var(--adm-first-muted)]'
                      : '[color:var(--adm-muted)]'
                  }`}
                >
                  {card.pe}
                </p>
              </article>
            ))}
          </section>

          <div className="mt-[18px] grid gap-[18px] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <section aria-label="Contas e convites criados" className={classePainel}>
              <div className="flex flex-wrap items-start gap-3">
                <div>
                  <h2 className="text-[19px] font-bold">
                    Contas e convites criados
                  </h2>
                  <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
                    Por dia, pela data de criação de cada conta ou convite
                  </p>
                </div>
                <div
                  role="group"
                  aria-label="Período do gráfico"
                  className="ml-auto flex gap-1.5"
                >
                  {([7, 14] as const).map((dias) => (
                    <button
                      key={dias}
                      type="button"
                      aria-pressed={periodo === dias}
                      onClick={() => setPeriodo(dias)}
                      className={`min-h-[48px] rounded-full border px-4 text-[13px] font-bold cursor-pointer ${
                        periodo === dias
                          ? 'border-transparent [background:var(--adm-pill-bg)] [color:var(--adm-pill-text)]'
                          : 'border-[var(--adm-card-border)] [color:var(--adm-muted)]'
                      }`}
                    >
                      {dias} dias
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-[13px] [color:var(--adm-muted)]">
                <i
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded-full [background:var(--adm-chart1)]"
                />
                Contas e convites criados
              </p>
              {totalSerie === 0 ? (
                <p className="py-10 text-center text-[15px] [color:var(--adm-muted)]">
                  Nenhuma conta ou convite criado nos últimos {periodo} dias.
                </p>
              ) : (
                <svg
                  viewBox="0 0 640 250"
                  role="img"
                  aria-label={`Gráfico: ${totalSerie} contas e convites criados nos últimos ${periodo} dias`}
                  className="mt-1 block h-auto w-full"
                >
                  {[0, Math.ceil(maximoSerie / 2), maximoSerie]
                    .filter((valor, indice, lista) => lista.indexOf(valor) === indice)
                    .map((valor) => {
                      const y = 14 + (250 - 14 - 30) * (1 - valor / maximoSerie);
                      return (
                        <g key={valor}>
                          <line
                            x1="34"
                            x2="626"
                            y1={y}
                            y2={y}
                            stroke="var(--adm-grid)"
                            strokeWidth="1"
                          />
                          <text
                            x="26"
                            y={y + 4}
                            textAnchor="end"
                            fontSize="12"
                            fill="var(--adm-muted)"
                          >
                            {valor}
                          </text>
                        </g>
                      );
                    })}
                  <path
                    d={`${serie
                      .map((dia, indice) => {
                        const x = 34 + (640 - 34 - 14) * (indice / (serie.length - 1));
                        const y =
                          14 + (250 - 14 - 30) * (1 - dia.total / maximoSerie);
                        return `${indice === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')} L626,220 L34,220 Z`}
                    fill="var(--adm-chart1)"
                    opacity="0.10"
                  />
                  <polyline
                    points={serie
                      .map((dia, indice) => {
                        const x = 34 + (640 - 34 - 14) * (indice / (serie.length - 1));
                        const y =
                          14 + (250 - 14 - 30) * (1 - dia.total / maximoSerie);
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="var(--adm-chart1)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {serie.map((dia, indice) => {
                    const x = 34 + (640 - 34 - 14) * (indice / (serie.length - 1));
                    const y =
                      14 + (250 - 14 - 30) * (1 - dia.total / maximoSerie);
                    return (
                      <circle
                        key={dia.dia}
                        cx={x}
                        cy={y}
                        r="4"
                        fill="var(--adm-card)"
                        stroke="var(--adm-chart1)"
                        strokeWidth="2.4"
                      />
                    );
                  })}
                  <text x="34" y="242" fontSize="12" fill="var(--adm-muted)">
                    {dataCurta(serie[0]?.dia ?? null)}
                  </text>
                  <text
                    x="626"
                    y="242"
                    textAnchor="end"
                    fontSize="12"
                    fill="var(--adm-muted)"
                  >
                    hoje
                  </text>
                </svg>
              )}
            </section>

            <section aria-label="Módulos por acesso" className={classePainel}>
              <h2 className="text-[19px] font-bold">Módulos por acesso</h2>
              <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
                Quem enxerga cada módulo
              </p>
              <div className="mt-3 flex flex-col items-center">
                <div className="relative h-[196px] w-[196px] max-w-full">
                  <svg
                    viewBox="0 0 200 200"
                    role="img"
                    aria-label={`Anel: ${dados.modulos.length} módulos no total`}
                    className="h-full w-full -rotate-90"
                  >
                    {(() => {
                      const raio = 78;
                      const volta = 2 * Math.PI * raio;
                      let acumulado = 0;
                      return partesAnel
                        .filter((parte) => parte.valor > 0)
                        .map((parte) => {
                          const fracao =
                            dados.modulos.length > 0
                              ? parte.valor / dados.modulos.length
                              : 0;
                          const visivel = Math.max(fracao * volta - 4, 2);
                          const deslocamento = -acumulado * volta;
                          acumulado += fracao;
                          return (
                            <circle
                              key={parte.rotulo}
                              cx="100"
                              cy="100"
                              r={raio}
                              fill="none"
                              stroke={parte.cor}
                              strokeWidth="26"
                              strokeDasharray={`${visivel.toFixed(1)} ${(volta - visivel).toFixed(1)}`}
                              strokeDashoffset={deslocamento.toFixed(1)}
                            />
                          );
                        });
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <b className="text-[40px] leading-none">
                      {dados.modulos.length}
                    </b>
                    <span className="mt-1 text-[13px] [color:var(--adm-muted)]">
                      módulos
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex w-full flex-col gap-2.5 text-[15px]">
                  {partesAnel.map((parte) => (
                    <div key={parte.rotulo} className="flex items-center gap-2.5">
                      <i
                        aria-hidden="true"
                        className="h-[13px] w-[13px] shrink-0 rounded"
                        style={{ background: parte.cor }}
                      />
                      {parte.rotulo}
                      <b className="ml-auto">{parte.valor}</b>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <div className="mt-[18px] grid gap-[18px] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <section aria-label="Módulos" className={classePainel}>
              <h2 className="text-[19px] font-bold">Módulos</h2>
              <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
                Acesso, estado e interruptor de cada um
              </p>
              {modulosFiltrados.length === 0 ? (
                <p className="py-4 text-[15px] [color:var(--adm-muted)]">
                  Nenhum módulo com esse nome.
                </p>
              ) : (
                <ul className="mt-2">
                  {modulosFiltrados.map((modulo) => {
                    const ligado = modulo.ligado !== false;
                    const protegido = moduloProtegido(modulo.modulo_id);
                    return (
                      <li
                        key={modulo.modulo_id}
                        className="flex flex-wrap items-center gap-3 border-t border-[var(--adm-divider)] py-3 first:border-t-0"
                      >
                        <span className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[14px] [background:var(--adm-icon-bg)] [color:var(--adm-icon)]">
                          <DaletIcon name={iconeDoModulo(modulo.modulo_id)} size={23} />
                        </span>
                        <span className="min-w-0 flex-1 basis-40">
                          <b className="block truncate text-[16px]">{modulo.nome}</b>
                          <span className="text-[13px] [color:var(--adm-muted)]">
                            {protegido
                              ? 'sempre ligado'
                              : ligado
                                ? 'Visível para quem tem acesso'
                                : 'Escondido para os testadores'}
                          </span>
                        </span>
                        <span className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
                          <span className="whitespace-nowrap rounded-full [background:var(--adm-pill-bg)] px-3 py-1 text-xs font-extrabold [color:var(--adm-pill-text)]">
                            {rotuloAcesso(modulo.acesso)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] [color:var(--adm-muted)]">
                            <i
                              aria-hidden="true"
                              className={`h-[9px] w-[9px] rounded-full ${
                                ligado ? 'bg-[#3d9a4e]' : 'bg-[#b9bbbf]'
                              }`}
                            />
                            {ligado ? 'No ar' : 'Desligado'}
                          </span>
                          <Interruptor
                            ligado={ligado}
                            rotulo={`${modulo.nome}${protegido ? ', sempre ligado' : ligado ? ' no ar' : ' desligado'}`}
                            desabilitado={protegido || ocupado}
                            aoTrocar={() =>
                              void executarAcao(
                                `modulo-${modulo.modulo_id}`,
                                {
                                  acao: 'modulo',
                                  moduloId: modulo.modulo_id,
                                  ligado: !ligado,
                                },
                                ligado
                                  ? `${modulo.nome} desligado para os testadores.`
                                  : `${modulo.nome} ligado de novo.`,
                                { relerPublico: true },
                              )
                            }
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-3 text-[13px] leading-relaxed [color:var(--adm-muted)]">
                Desligar aqui esconde o módulo para os testadores na hora, sem
                nova publicação. Para você, ele continua aparecendo. Início,
                Leitor, Conta e ADM ficam sempre ligados.
              </p>
            </section>

            <section aria-label="Estado do Dalet" className={classePainel}>
              <h2 className="text-[19px] font-bold">Estado do Dalet</h2>
              <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
                Como está hoje
              </p>
              <dl className="mt-2">
                {[
                  ['Acesso ao ADM', 'Só você'],
                  ['Entrada de testadores', 'Somente por convite'],
                  ['Cadastro público', 'Desligado'],
                  ['Módulos no registro', String(dados.modulos.length)],
                  [
                    'Módulos desligados',
                    String(dados.modulos.length - modulosNoAr),
                  ],
                  ['Aviso para todos', dados.aviso ? 'Ativo' : 'Nenhum'],
                  ['Anotações e orações', 'Nunca lidas no ADM'],
                ].map(([rotulo, valor]) => (
                  <div
                    key={rotulo}
                    className="flex justify-between gap-4 border-t border-[var(--adm-divider)] py-3 text-[15px] first:border-t-0"
                  >
                    <dt className="[color:var(--adm-muted)]">{rotulo}</dt>
                    <dd className="text-right font-bold">{valor}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <div className="mt-[18px] grid gap-[18px] lg:grid-cols-2">
            <section aria-label="Convidar testador" className={classePainel}>
              <h2 className="text-[19px] font-bold">Convidar pessoa</h2>
              <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
                Mesmo convite, duas entregas: QR code na tela ou link por e-mail.
              </p>
              <form
                onSubmit={(evento) => enviarConvite(evento, false)}
                className="mt-4 flex flex-col gap-3"
              >
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Nome
                  <input
                    type="text"
                    value={conviteNome}
                    onChange={(e) => setConviteNome(e.target.value)}
                    placeholder="Nome do testador"
                    autoComplete="off"
                    className={classeCampo}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  E-mail
                  <input
                    type="email"
                    value={conviteEmail}
                    onChange={(e) => setConviteEmail(e.target.value)}
                    placeholder="email@exemplo.com"
                    autoComplete="off"
                    className={classeCampo}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Validade do acesso
                  <select
                    value={conviteDias}
                    onChange={(e) => setConviteDias(Number(e.target.value))}
                    className={classeCampo}
                  >
                    <option value={30}>30 dias</option>
                    <option value={90}>90 dias</option>
                    <option value={180}>180 dias</option>
                    <option value={365}>365 dias</option>
                  </select>
                </label>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">Com Modo Estudo</span>
                  <Interruptor
                    ligado={conviteEstudo}
                    rotulo="Com Modo Estudo"
                    desabilitado={ocupado}
                    aoTrocar={() => setConviteEstudo((valor) => !valor)}
                  />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={(evento) => enviarConvite(evento, true)}
                    className={classeBotaoForte}
                  >
                    {acaoEmAndamento === 'convite-qr'
                      ? 'Gerando…'
                      : 'Mostrar QR code do convite'}
                  </button>
                  <button
                    type="submit"
                    disabled={ocupado}
                    className={classeBotao}
                  >
                    {acaoEmAndamento === 'convidar'
                      ? 'Enviando…'
                      : 'Enviar convite por e-mail'}
                  </button>
                </div>
              </form>
              {qrConvite && (
                <div className="mt-5 rounded-2xl border border-[var(--adm-card-border)] [background:var(--adm-input-bg)] p-4">
                  <div className="flex flex-wrap items-center gap-5">
                    <QrCode
                      texto={qrConvite.url}
                      rotulo="QR code do convite"
                      classe="h-48 w-48 max-w-[72vw]"
                    />
                    <div className="min-w-0 flex-1 basis-52">
                      <h3 className="text-[17px] font-bold">
                        Convite de {qrConvite.nome ?? qrConvite.email}
                      </h3>
                      <p className="mt-1 break-all text-sm [color:var(--adm-muted)]">
                        {qrConvite.email}
                      </p>
                      <dl className="mt-3 space-y-1.5 text-sm">
                        <div className="flex justify-between gap-4">
                          <dt className="[color:var(--adm-muted)]">Modo Estudo</dt>
                          <dd className="font-bold">
                            {qrConvite.comEstudo ? 'Incluído' : 'Sem Modo Estudo'}
                          </dd>
                        </div>
                        {qrConvite.validoAte && (
                          <div className="flex justify-between gap-4">
                            <dt className="[color:var(--adm-muted)]">Acesso válido até</dt>
                            <dd className="font-bold">
                              {new Date(`${qrConvite.validoAte.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR')}
                            </dd>
                          </div>
                        )}
                        <div className="flex justify-between gap-4">
                          <dt className="[color:var(--adm-muted)]">Este QR vale até</dt>
                          <dd className="font-bold">
                            {new Date(qrConvite.expiraEm).toLocaleString('pt-BR')}
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-3 text-sm [color:var(--adm-muted)]">
                        A pessoa aponta a câmera, confere o nome e toca em
                        Entrar. Uso único; reenviar o convite ou remover a
                        pessoa cancela este QR.
                      </p>
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={cancelarQrConvite}
                        className={`${classeBotao} mt-4`}
                      >
                        Cancelar QR
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section aria-label="Aviso para todos" className={classePainel}>
              <h2 className="text-[19px] font-bold">Aviso para todos</h2>
              <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
                Aparece numa faixa curta no alto do Dalet, para todo mundo.
              </p>
              {dados.aviso ? (
                <p className="mt-4 rounded-2xl border border-[var(--adm-card-border)] [background:var(--adm-input-bg)] px-4 py-3 text-[15px]">
                  <b className="block text-xs uppercase tracking-wide [color:var(--adm-muted)]">
                    Aviso ativo
                  </b>
                  {dados.aviso.texto}
                </p>
              ) : (
                <p className="mt-4 text-[15px] [color:var(--adm-muted)]">
                  Nenhum aviso ativo agora.
                </p>
              )}
              <form onSubmit={publicarAviso} className="mt-4 flex flex-col gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Texto do aviso
                  <textarea
                    value={avisoTexto}
                    onChange={(e) => setAvisoTexto(e.target.value)}
                    maxLength={280}
                    rows={3}
                    placeholder="Escreva o aviso curto"
                    className={`${classeCampo} py-3`}
                  />
                </label>
                <p className="text-right text-xs [color:var(--adm-muted)]">
                  {avisoTexto.length}/280
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    disabled={ocupado || !avisoTexto.trim()}
                    className={classeBotaoForte}
                  >
                    {acaoEmAndamento === 'aviso'
                      ? 'Publicando…'
                      : 'Publicar aviso'}
                  </button>
                  <button
                    type="button"
                    disabled={ocupado || !dados.aviso}
                    onClick={() =>
                      void executarAcao(
                        'aviso-desativar',
                        {
                          acao: 'aviso',
                          texto: dados.aviso?.texto ?? '',
                          ativo: false,
                        },
                        'Aviso desativado.',
                        { relerPublico: true },
                      )
                    }
                    className={classeBotao}
                  >
                    Desativar aviso
                  </button>
                </div>
              </form>
            </section>
          </div>

          <section aria-label="Testadores" className={`${classePainel} mt-[18px]`}>
            <h2 className="text-[19px] font-bold">
              Testadores ({dados.acessos.length})
            </h2>
            <p className="mt-0.5 text-[13px] [color:var(--adm-muted)]">
              Reenviar link, renovar, ligar o Estudo ou remover.
            </p>
            {acessosFiltrados.length === 0 ? (
              <p className="py-4 text-[15px] [color:var(--adm-muted)]">
                Nenhum testador encontrado.
              </p>
            ) : (
              <ul className="mt-2">
                {acessosFiltrados.map((acesso) => {
                  const ehDono = acesso.papel === 'dono';
                  const estudoLigado = acesso.estudo_ligado !== false;
                  const confirmando = removendoEmail === acesso.email;
                  return (
                    <li
                      key={acesso.email}
                      className="border-t border-[var(--adm-divider)] py-4 first:border-t-0"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="min-w-0 flex-1 basis-52">
                          <b className="block truncate text-[16px]">
                            {acesso.nome ?? acesso.email}
                          </b>
                          <span className="block truncate text-[13px] [color:var(--adm-muted)]">
                            {acesso.email}
                          </span>
                          <span className="mt-0.5 block text-[13px] [color:var(--adm-muted)]">
                            {ehDono
                              ? 'Dono'
                              : acesso.ativo
                                ? 'Ativo'
                                : 'Desligado'}
                            {' · Estudo até '}
                            {dataCurta(acesso.estudo_ate)}
                            {' · válido até '}
                            {dataCurta(acesso.valido_ate)}
                            {acesso.convite_estado === 'pendente'
                              ? ' · convite pendente'
                              : ''}
                          </span>
                        </span>
                        {!ehDono && (
                          <span className="flex flex-wrap items-center gap-2">
                            {acesso.convite_estado === 'pendente' && (
                              <button
                                type="button"
                                disabled={ocupado}
                                onClick={() => mostrarQrExistente(acesso)}
                                className={classeBotao}
                              >
                                Mostrar QR code
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={ocupado}
                              onClick={() =>
                                void executarAcao(
                                  `reenviar-${acesso.email}`,
                                  { acao: 'reenviar', email: acesso.email },
                                  `Link reenviado para ${acesso.email}.`,
                                ).then((resultado) => {
                                  if (resultado) setQrConvite(null);
                                })
                              }
                              className={classeBotao}
                            >
                              Reenviar link
                            </button>
                            <button
                              type="button"
                              disabled={ocupado}
                              onClick={() =>
                                void executarAcao(
                                  `renovar-${acesso.email}`,
                                  { acao: 'renovar', email: acesso.email },
                                  `Acesso de ${acesso.email} renovado por mais 90 dias.`,
                                )
                              }
                              className={classeBotao}
                            >
                              Renovar +90 dias
                            </button>
                            <span className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold">
                                Modo Estudo
                              </span>
                              <Interruptor
                                ligado={estudoLigado}
                                rotulo={`Modo Estudo de ${acesso.email}`}
                                desabilitado={ocupado}
                                aoTrocar={() =>
                                  void executarAcao(
                                    `estudo-${acesso.email}`,
                                    {
                                      acao: 'estudo',
                                      email: acesso.email,
                                      ligado: !estudoLigado,
                                    },
                                    estudoLigado
                                      ? `Modo Estudo desligado para ${acesso.email}.`
                                      : `Modo Estudo ligado para ${acesso.email}.`,
                                  )
                                }
                              />
                            </span>
                            <button
                              type="button"
                              disabled={ocupado}
                              aria-expanded={confirmando}
                              onClick={() => {
                                setRemovendoEmail(
                                  confirmando ? null : acesso.email,
                                );
                                setConfirmacaoRemocao('');
                              }}
                              className={classeBotao}
                            >
                              Remover
                            </button>
                          </span>
                        )}
                      </div>
                      {confirmando && !ehDono && (
                        <div className="mt-3 rounded-2xl border border-[var(--adm-card-border)] [background:var(--adm-input-bg)] p-4">
                          <p className="text-[15px]">
                            Remover <b>{acesso.email}</b>? A pessoa perde o
                            acesso ao Dalet. Para confirmar, digite o e-mail
                            exato:
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2.5">
                            <input
                              type="email"
                              value={confirmacaoRemocao}
                              onChange={(e) =>
                                setConfirmacaoRemocao(e.target.value)
                              }
                              placeholder={acesso.email}
                              aria-label={`Digite ${acesso.email} para confirmar a remoção`}
                              autoComplete="off"
                              className={`${classeCampo} max-w-sm flex-1 basis-56`}
                            />
                            <button
                              type="button"
                              disabled={
                                ocupado ||
                                confirmacaoRemocao.trim().toLowerCase() !==
                                  acesso.email.toLowerCase()
                              }
                              onClick={() =>
                                void executarAcao(
                                  `remover-${acesso.email}`,
                                  {
                                    acao: 'remover',
                                    email: acesso.email,
                                    confirmacao: acesso.email,
                                  },
                                  `${acesso.email} removido.`,
                                ).then((ok) => {
                                  if (ok) {
                                    setRemovendoEmail(null);
                                    setConfirmacaoRemocao('');
                                    setQrConvite(null);
                                  }
                                })
                              }
                              className={classeBotaoForte}
                            >
                              Remover definitivamente
                            </button>
                            <button
                              type="button"
                              disabled={ocupado}
                              onClick={() => {
                                setRemovendoEmail(null);
                                setConfirmacaoRemocao('');
                              }}
                              className={classeBotao}
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {dados.acoes.length > 0 && (
            <section
              aria-label="Ações recentes"
              className={`${classePainel} mt-[18px]`}
            >
              <h2 className="text-[19px] font-bold">Ações recentes</h2>
              <ul className="mt-2">
                {dados.acoes.map((acao, indice) => (
                  <li
                    key={`${acao.criado_em}-${indice}`}
                    className="flex flex-wrap justify-between gap-2 border-t border-[var(--adm-divider)] py-2.5 text-[15px] first:border-t-0"
                  >
                    <span>
                      {acao.acao}
                      {acao.alvo ? ` — ${acao.alvo}` : ''}
                    </span>
                    <span className="[color:var(--adm-muted)]">
                      {dataCurta(acao.criado_em)}
                    </span>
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
