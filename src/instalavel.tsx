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
const EVENTO_NOVA_VERSAO = 'dalet-nova-versao';

interface PedidoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let registroAtual: ServiceWorkerRegistration | null = null;
let atualizacaoPedida = false;

export function registrarInstalavel() {
  if (!import.meta.env.PROD) return;
  if (!('serviceWorker' in navigator)) return;

  // Só recarrega depois que a pessoa tocou em "Atualizar agora".
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (atualizacaoPedida) window.location.reload();
  });

  const registrar = () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registro) => {
        registroAtual = registro;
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
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

export function AvisosInstalavel() {
  const [semInternet, setSemInternet] = useState(() => !navigator.onLine);
  const [avisoSemInternetFechado, setAvisoSemInternetFechado] = useState(false);
  const [pedidoInstalar, setPedidoInstalar] = useState<PedidoInstalar | null>(null);
  const [novaVersao, setNovaVersao] = useState(false);
  const [novaVersaoDepois, setNovaVersaoDepois] = useState(false);

  useEffect(() => {
    const caiu = () => {
      setSemInternet(true);
      setAvisoSemInternetFechado(false);
    };
    const voltou = () => setSemInternet(false);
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
    const versaoPronta = () => setNovaVersao(true);

    window.addEventListener('offline', caiu);
    window.addEventListener('online', voltou);
    window.addEventListener('beforeinstallprompt', oferecerInstalar);
    window.addEventListener(EVENTO_NOVA_VERSAO, versaoPronta);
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
    await pedidoInstalar.userChoice.catch(() => undefined);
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
    atualizacaoPedida = true;
    registroAtual?.waiting?.postMessage({ tipo: 'dalet-atualizar' });
    // Se por algum motivo não houver trabalhador esperando, recarrega
    // direto: a página nova vem da rede (rede primeiro).
    if (!registroAtual?.waiting) window.location.reload();
  };

  const mostrarSemInternet = semInternet && !avisoSemInternetFechado;
  const mostrarNovaVersao = novaVersao && !novaVersaoDepois && !semInternet;
  const mostrarInstalar = pedidoInstalar !== null && !semInternet;
  if (!mostrarSemInternet && !mostrarNovaVersao && !mostrarInstalar) return null;

  const caixa =
    'pointer-events-auto flex max-w-[calc(100vw-16px)] items-center gap-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-left text-sm text-[var(--dalet-ink)] shadow-lg';
  const botaoPrincipal =
    'shrink-0 rounded-full bg-[var(--dalet-olive-900)] px-4 py-2 font-semibold text-[var(--dalet-on-dark)]';
  const botaoDiscreto = 'shrink-0 rounded-full px-2 py-2 text-[var(--dalet-ink-muted)]';

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-[60] flex w-max max-w-full -translate-x-1/2 flex-col items-center gap-2 lg:bottom-8">
      {mostrarSemInternet && (
        <div className={caixa} role="status">
          <p className="m-0 leading-snug">
            <strong>Sem internet agora.</strong> O que você já abriu neste
            aparelho continua disponível. Texto novo, busca e IA precisam de
            internet.
          </p>
          <button
            type="button"
            className={botaoDiscreto}
            aria-label="Fechar aviso de sem internet"
            onClick={() => setAvisoSemInternetFechado(true)}
          >
            Fechar
          </button>
        </div>
      )}
      {mostrarNovaVersao && (
        <div className={caixa} role="status">
          <p className="m-0 leading-snug">
            <strong>Versão nova do Dalet pronta.</strong> Suas anotações e
            escolhas ficam como estão.
          </p>
          <button type="button" className={botaoPrincipal} onClick={atualizar}>
            Atualizar agora
          </button>
          <button
            type="button"
            className={botaoDiscreto}
            onClick={() => setNovaVersaoDepois(true)}
          >
            Depois
          </button>
        </div>
      )}
      {mostrarInstalar && (
        <div className={caixa} role="status">
          <p className="m-0 leading-snug">
            <strong>Instalar o Dalet neste aparelho?</strong> Abre pelo ícone,
            em tela cheia, e o que você abrir funciona sem internet.
          </p>
          <button type="button" className={botaoPrincipal} onClick={instalar}>
            Instalar
          </button>
          <button type="button" className={botaoDiscreto} onClick={naoInstalar}>
            Agora não
          </button>
        </div>
      )}
    </div>
  );
}
