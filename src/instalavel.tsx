import { useEffect, useRef, useState } from 'react';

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
const EVENTO_CONFERIR_VERSAO = 'dalet-conferir-versao';
const SITE_OFICIAL = 'https://dalet-estudos.vercel.app';
// "Depois" adia o aviso por 30 minutos, não pela sessão inteira:
// passado o prazo, a próxima conferência pergunta de novo. A
// atualização continua perguntando antes — nunca forçada, nunca
// calada para sempre (defeito de 1 jan 2027: celular preso em
// versão antiga sem aviso nenhum).
export const ADIAMENTO_MS = 30 * 60 * 1000;
const PRAZO_CONFERENCIA_MS = 8000;

/** Versão desta cópia (meta gravada na publicação), ou null. */
export function versaoDestaCopia(): string | null {
  return (
    document.querySelector<HTMLMetaElement>('meta[name=dalet-versao]')
      ?.content || null
  );
}

/**
 * O adiamento guardado ("versao:horario") ainda vale para a
 * versão do site? Vale só para a mesma versão e dentro do prazo.
 */
export function adiamentoAtivo(
  guardado: string | null,
  versaoDoSite: string,
  agora: number,
): boolean {
  if (!guardado) return false;
  const separador = guardado.lastIndexOf(':');
  if (separador < 0) return false;
  const versaoGuardada = guardado.slice(0, separador);
  // 'pronta' é o aviso vindo do trabalhador de cache, sem código.
  if (
    versaoGuardada !== versaoDoSite &&
    versaoGuardada !== 'pronta' &&
    versaoDoSite !== 'pronta'
  ) {
    return false;
  }
  const quando = Number(guardado.slice(separador + 1));
  return Number.isFinite(quando) && agora - quando < ADIAMENTO_MS;
}

/** Pede uma conferência de versão agora (ex.: ao abrir o menu). */
export function pedirConferenciaVersao() {
  registroAtual?.update().catch(() => {});
  window.dispatchEvent(new Event(EVENTO_CONFERIR_VERSAO));
}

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
        // sem esperar o navegador lembrar sozinho. E de novo a
        // cada volta ao aplicativo: no celular ele costuma só
        // voltar da memória, sem abrir de verdade.
        registro.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            registro.update().catch(() => {});
          }
        });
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
  const conferindo = useRef(false);
  const relogioDepois = useRef<number | null>(null);

  // Compara a versão desta cópia (meta dalet-versao, gravada na
  // publicação) com a versão do site. Vale no PC instalado e no
  // pacote do pendrive: fora do site oficial, a conferência vai
  // ao endereço oficial. Sem internet, nada é perguntado e o
  // Dalet abre como está. Conferência tem prazo e uma nova
  // tentativa: rede travada não cala o aviso para sempre.
  // Cópia publicada sem a meta é versão antiga e recebe a
  // oferta de atualizar; em desenvolvimento a meta não existe
  // (só entra no build) e nada é oferecido.
  const conferirVersao = () => {
    if (!navigator.onLine || conferindo.current) return;
    const minha = versaoDestaCopia();
    if (!minha && !import.meta.env.PROD) return;
    conferindo.current = true;
    const tentar = async (tentativa: number): Promise<void> => {
      const controle = new AbortController();
      const prazo = window.setTimeout(
        () => controle.abort(),
        PRAZO_CONFERENCIA_MS,
      );
      try {
        const resposta = await fetch(
          window.location.origin === SITE_OFICIAL
            ? '/versao.json'
            : `${SITE_OFICIAL}/versao.json`,
          { cache: 'no-store', signal: controle.signal },
        );
        const dados = resposta.ok
          ? ((await resposta.json()) as { versao?: string } | null)
          : null;
        const doSite = dados?.versao;
        if (!doSite) throw new Error('versão do site não veio');
        if (doSite === minha) {
          try {
            localStorage.removeItem(CHAVE_DEPOIS);
          } catch {
            // Sem armazenamento, nada a limpar.
          }
          setNovaVersao(null);
          return;
        }
        let guardado: string | null = null;
        try {
          guardado = localStorage.getItem(CHAVE_DEPOIS);
        } catch {
          // Sem armazenamento, pergunta agora.
        }
        if (adiamentoAtivo(guardado, doSite, Date.now())) {
          // Agenda a volta do aviso quando o adiamento vencer,
          // mesmo com o aplicativo aberto o tempo todo.
          const quando = Number(guardado!.slice(guardado!.lastIndexOf(':') + 1));
          const falta = quando + ADIAMENTO_MS - Date.now();
          if (relogioDepois.current) window.clearTimeout(relogioDepois.current);
          relogioDepois.current = window.setTimeout(
            () => conferirVersao(),
            Math.max(falta, 1000),
          );
          return;
        }
        setNovaVersao(doSite);
      } catch {
        if (tentativa < 2) {
          await new Promise((espera) => window.setTimeout(espera, 1500));
          return tentar(tentativa + 1);
        }
        // Falhou duas vezes: cala agora, mas a próxima volta ao
        // aplicativo, abertura do menu ou volta da internet
        // confere de novo — nunca fica preso.
      } finally {
        window.clearTimeout(prazo);
      }
    };
    void tentar(1).finally(() => {
      conferindo.current = false;
    });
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
    const versaoPronta = () => {
      // Respeita o adiamento de 30 minutos também neste caminho.
      try {
        if (
          adiamentoAtivo(
            localStorage.getItem(CHAVE_DEPOIS),
            'pronta',
            Date.now(),
          )
        ) {
          return;
        }
      } catch {
        // Sem armazenamento, oferece agora.
      }
      setNovaVersao((atual) => atual ?? 'pronta');
    };
    // Voltar ao aplicativo no celular nem sempre remonta a tela:
    // conferir também quando ele volta a ficar visível e quando
    // o menu verde pede (abertura do menu).
    const voltouAoAplicativo = () => {
      if (document.visibilityState === 'visible') conferirVersao();
    };
    const pedidoDeConferencia = () => conferirVersao();

    window.addEventListener('offline', caiu);
    window.addEventListener('online', voltou);
    window.addEventListener('beforeinstallprompt', oferecerInstalar);
    window.addEventListener(EVENTO_NOVA_VERSAO, versaoPronta);
    window.addEventListener(EVENTO_CONFERIR_VERSAO, pedidoDeConferencia);
    document.addEventListener('visibilitychange', voltouAoAplicativo);
    conferirVersao();
    return () => {
      window.removeEventListener('offline', caiu);
      window.removeEventListener('online', voltou);
      window.removeEventListener('beforeinstallprompt', oferecerInstalar);
      window.removeEventListener(EVENTO_NOVA_VERSAO, versaoPronta);
      window.removeEventListener(EVENTO_CONFERIR_VERSAO, pedidoDeConferencia);
      document.removeEventListener('visibilitychange', voltouAoAplicativo);
      if (relogioDepois.current) window.clearTimeout(relogioDepois.current);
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
    // Adia por 30 minutos (horário guardado), não pela sessão:
    // vencido o prazo, o aviso volta sozinho.
    try {
      localStorage.setItem(CHAVE_DEPOIS, `${novaVersao}:${Date.now()}`);
      sessionStorage.removeItem(CHAVE_DEPOIS);
    } catch {
      // Sem armazenamento, o aviso pode voltar na próxima abertura.
    }
    if (relogioDepois.current) window.clearTimeout(relogioDepois.current);
    relogioDepois.current = window.setTimeout(
      () => conferirVersao(),
      ADIAMENTO_MS + 1000,
    );
    setNovaVersao(null);
  };

  const mostrarSemInternet = semInternet && !avisoSemInternetFechado;
  const mostrarNovaVersao = novaVersao !== null && !semInternet;
  const mostrarInstalar = pedidoInstalar !== null && !semInternet;
  if (!mostrarSemInternet && !mostrarNovaVersao && !mostrarInstalar) return null;

  const caixa =
    'pointer-events-auto grid grid-cols-2 gap-2 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-sm text-[var(--dalet-ink)] [&>p]:col-span-2 [&_strong]:block [&_strong]:whitespace-nowrap';
  const botaoPrincipal =
    'min-h-11 whitespace-nowrap rounded-full bg-[var(--dalet-olive-900)] px-3 font-semibold text-[var(--dalet-on-dark)]';
  const botaoDiscreto =
    'min-h-11 whitespace-nowrap rounded-full px-3 text-[var(--dalet-ink-muted)]';

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-24 z-[60] mx-auto flex max-w-sm flex-col gap-2 lg:bottom-8">
      {mostrarSemInternet && (
        <div className={caixa}>
          <p>
            <strong>Sem internet agora</strong>O já aberto continua. Texto
            novo, busca e IA precisam de internet.
          </p>
          <button
            className={`${botaoDiscreto} col-span-2`}
            onClick={() => setAvisoSemInternetFechado(true)}
          >
            Fechar
          </button>
        </div>
      )}
      {mostrarNovaVersao && (
        <div className={caixa} role="status" aria-live="polite">
          <p>
            <strong>Atualização disponível</strong>Quer atualizar agora? Suas anotações ficam.
          </p>
          <button className={botaoDiscreto} onClick={depois}>
            Depois
          </button>
          <button className={botaoPrincipal} onClick={atualizar}>
            Atualizar
          </button>
        </div>
      )}
      {mostrarInstalar && (
        <div className={caixa}>
          <p>
            <strong>Instalar o Dalet?</strong>Abre pelo ícone e funciona sem internet.
          </p>
          <button className={botaoDiscreto} onClick={naoInstalar}>
            Agora não
          </button>
          <button className={botaoPrincipal} onClick={instalar}>
            Instalar
          </button>
        </div>
      )}
    </div>
  );
}
