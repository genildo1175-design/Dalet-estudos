import { useEffect, useState } from 'react';

/**
 * Dalet instalável e sem internet (etapa 1 das plataformas, 21 dez
 * 2026). Três avisos pequenos, só quando fazem sentido, sem cobrir
 * a leitura e sem repetir função que já está na tela:
 * - instalar neste aparelho (quando o navegador oferece);
 * - sem internet agora, dizendo com honestidade o que continua e
 *   o que precisa de internet;
 * - versão nova pronta, para a pessoa atualizar quando quiser —
 *   nunca troca a versão debaixo da leitura sem ela tocar.
 * A escolha de não instalar fica guardada neste aparelho.
 */

const CHAVE_NAO_INSTALAR = 'dalet-nao-instalar-v1';
const CHAVE_DEPOIS = 'dalet-depois-v1';
const EVENTO_NOVA_VERSAO = 'dalet-nova-versao';
const SITE_OFICIAL = 'https://dalet-estudos.vercel.app';

interface PedidoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let registroAtual: ServiceWorkerRegistration | null = null;

export function registrarInstalavel() {
  if (!import.meta.env.PROD) return;
  if (!('serviceWorker' in navigator)) return;

  const registrar = () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registro) => {
        registroAtual = registro;
        // Ao abrir, pergunta ao servidor se há trabalhador novo,
        // sem esperar o navegador lembrar sozinho.
        registro.update().catch(() => {});
        const avisar = () => window.dispatchEvent(new Event(EVENTO_NOVA_VERSAO));
        if (registro.waiting && navigator.serviceWorker.controller) avisar();
        registro.addEventListener('updatefound', () => {
          const novo = registro.installing;
          if (!novo) return;
          novo.addEventListener('statechange', () => {
            if (novo.state === 'installed' && navigator.serviceWorker.controller) {
              avisar();
            }
          });
        });
      })
      .catch(() => {
        // Sem trabalhador de cache o Dalet segue como site normal.
      });
  };

  if (document.readyState === 'complete') registrar();
  else window.addEventListener('load', registrar, { once: true });
}

function jaInstalado(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches;
}

export function AvisosInstalavel() {
  const [semInternet, setSemInternet] = useState(() => !navigator.onLine);
  const [avisoSemInternetFechado, setAvisoSemInternetFechado] = useState(false);
  const [pedidoInstalar, setPedidoInstalar] = useState<PedidoInstalar | null>(null);
  const [novaVersao, setNovaVersao] = useState<string | null>(null);


  // Compara a versão desta cópia (meta dalet-versao, gravada na
  // publicação) com a versão do site. Vale no PC instalado e no
  // pacote do pendrive: fora do site oficial, a conferência vai
  // ao endereço oficial. Sem internet, nada é perguntado e o
  // Dalet abre como está. "Depois" fica guardado neste aparelho
  // e vale só para esta abertura: na próxima abertura com
  // internet, pergunta de novo, sem forçar nunca.
  const conferirVersao = () => {
    const minha = document.querySelector<HTMLMetaElement>('meta[name=dalet-versao]')?.content;
    if (!navigator.onLine || !minha) return;
    fetch(
      window.location.origin === SITE_OFICIAL
        ? '/versao.json'
        : `${SITE_OFICIAL}/versao.json`,
      {
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((dados: { versao?: string } | null) => {
        const doSite = dados?.versao;
        if (!doSite || doSite === minha) {
          localStorage.removeItem(CHAVE_DEPOIS);
          return;
        }
        if (sessionStorage.getItem(CHAVE_DEPOIS) !== doSite) {
          setNovaVersao(doSite);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    const caiu = () => {
      setSemInternet(true);
      setAvisoSemInternetFechado(false);
    };
    const voltou = () => {
      setSemInternet(false);
      conferirVersao();
    };
    const oferecerInstalar = (evento: Event) => {
      evento.preventDefault();
      if (jaInstalado()) return;
      try {
        if (localStorage.getItem(CHAVE_NAO_INSTALAR) === '1') return;
      } catch {
        // Sem armazenamento, oferece mesmo assim.
      }
      setPedidoInstalar(evento as PedidoInstalar);
    };
    const versaoPronta = () => setNovaVersao((atual) => atual ?? 'pronta');

    window.addEventListener('offline', caiu);
    window.addEventListener('online', voltou);
    window.addEventListener('beforeinstallprompt', oferecerInstalar);
    window.addEventListener(EVENTO_NOVA_VERSAO, versaoPronta);
    conferirVersao();
    return () => {
      window.removeEventListener('offline', caiu);
      window.removeEventListener('online', voltou);
      window.removeEventListener('beforeinstallprompt', oferecerInstalar);
      window.removeEventListener(EVENTO_NOVA_VERSAO, versaoPronta);
    };
  }, []);

  const instalar = async () => {
    if (!pedidoInstalar) return;
    setPedidoInstalar(null);
    await pedidoInstalar.prompt();
  };

  const naoInstalar = () => {
    setPedidoInstalar(null);
    try {
      localStorage.setItem(CHAVE_NAO_INSTALAR, '1');
    } catch {
      // Se não guardar, o aviso pode voltar numa próxima abertura.
    }
  };

  const atualizar = () => {
    // Cópia fora do site (pacote do pendrive): o navegador não
    // pode reescrever os arquivos do pendrive, então abre a
    // versão atualizada no site oficial. A cópia do pendrive
    // continua como está, para usar sem internet.
    if (window.location.origin !== SITE_OFICIAL) {
      window.open(SITE_OFICIAL, '_blank');
      setNovaVersao(null);
      return;
    }
    (registroAtual?.waiting ?? navigator.serviceWorker?.controller)?.postMessage(
      { tipo: 'dalet-atualizar' },
    );
    window.setTimeout(() => window.location.reload(), 1200);
  };

  const depois = () => {
    localStorage.setItem(CHAVE_DEPOIS, `${novaVersao}:${Date.now()}`);
    sessionStorage.setItem(CHAVE_DEPOIS, novaVersao ?? '');
    setNovaVersao(null);
  };

  const mostrarSemInternet = semInternet && !avisoSemInternetFechado;
  const mostrarNovaVersao = novaVersao !== null && !semInternet;
  const mostrarInstalar = pedidoInstalar !== null && !semInternet;
  if (!mostrarSemInternet && !mostrarNovaVersao && !mostrarInstalar) return null;

  const caixa =
    'pointer-events-auto flex max-w-[calc(100vw-16px)] items-center gap-3 rounded-2xl border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-sm text-[var(--dalet-ink)]';
  const botaoPrincipal =
    'rounded-full bg-[var(--dalet-olive-900)] px-3 py-2 font-semibold text-[var(--dalet-on-dark)]';
  const botaoDiscreto = 'rounded-full px-2 py-2 text-[var(--dalet-ink-muted)]';

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-[60] flex w-max -translate-x-1/2 flex-col items-center gap-2 lg:bottom-8">
      {mostrarSemInternet && (
        <div className={caixa}>
          <p>
            <strong>Sem internet agora.</strong> O que você já abriu neste
            aparelho continua. Texto novo, busca e IA precisam de internet.
          </p>
          <button
           
            className={botaoDiscreto}
           
            onClick={() => setAvisoSemInternetFechado(true)}
          >
            Fechar
          </button>
        </div>
      )}
      {mostrarNovaVersao && (
        <div className={caixa}>
          <p>
            <strong>Tem atualização do Dalet.</strong> Quer atualizar agora?
            Suas anotações e escolhas ficam como estão.
          </p>
          <button className={botaoPrincipal} onClick={atualizar}>
            Atualizar agora
          </button>
          <button
           
            className={botaoDiscreto}
            onClick={depois}
          >
            Depois
          </button>
        </div>
      )}
      {mostrarInstalar && (
        <div className={caixa}>
          <p>
            <strong>Instalar o Dalet neste aparelho?</strong> Abre pelo ícone,
            em tela cheia, e o já aberto funciona sem internet.
          </p>
          <button className={botaoPrincipal} onClick={instalar}>
            Instalar
          </button>
          <button className={botaoDiscreto} onClick={naoInstalar}>
            Agora não
          </button>
        </div>
      )}
    </div>
  );
}
