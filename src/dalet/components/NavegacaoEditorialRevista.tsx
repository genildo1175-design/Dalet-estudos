import { useEffect, useRef, useState } from 'react';
import { DaletIcon } from '../ui/DaletIcons';
import { classeAcimaDaRadio, useRadioLigada } from '../player/useRadioLigada';
import { garantirTitulosDoSumario } from '../ui/SumarioRevista';
import {
  comportamentoRolagemRevista,
  desempilharPontoLeitura,
  empilharPontoLeitura,
  lerPilhaPontos,
  limparRetornoRevista,
  lerRetornoRevista,
  rolarParaAncoraRevista,
  rolarParaPontoExatoRevista,
  type ModuloRevista,
} from './retornoRevista';

/**
 * Navegação editorial única das revistas (DALET | GENEALOGIAS,
 * lote 1, 19 dez 2026, aplicada também ao DALET | SANTUÁRIO sem
 * alterar conteúdo nem funcionalidades dele): índice de
 * capítulos, barra de progresso de leitura, voltar/avançar de
 * seção, acesso rápido ao sumário e botão flutuante discreto de
 * retorno ao topo na parte inferior, web e celular, aparecendo
 * depois de rolar. Uma rolagem só: quem rola é a área central
 * do aplicativo (#dalet-workspace); aqui só se lê a posição.
 */

export interface SecaoEditorial {
  id: string;
  titulo: string;
}

function areaDeRolagem(): HTMLElement | null {
  return document.getElementById('dalet-workspace');
}

function irParaSecao(id: string) {
  rolarParaAncoraRevista(id);
}

export function NavegacaoEditorialRevista({
  rotulo,
  // sumarioId: seção do sumário na página, mantida como
  // conteúdo; o botão abre a tela de títulos sobreposta.
  sumarioId: _sumarioId,
  secoes,
  moduleId,
  capturarEstado,
  restaurarEstado,
}: {
  rotulo: string;
  sumarioId: string;
  secoes: SecaoEditorial[];
  moduleId: ModuloRevista;
  /** Estado vivo da revista (publicação, ficha, modo) no ponto. */
  capturarEstado?: () => Record<string, unknown>;
  restaurarEstado?: (estado?: Record<string, unknown>) => void;
}) {
  const radioLigada = useRadioLigada();
  const [progresso, setProgresso] = useState(0);
  const [sumarioAberto, setSumarioAberto] = useState(false);
  const barraRef = useRef<HTMLDivElement>(null);
  const [secaoAtual, setSecaoAtual] = useState(-1);
  const [mostrarTopo, setMostrarTopo] = useState(false);
  const [pontosGuardados, setPontosGuardados] = useState(
    () => lerPilhaPontos(moduleId).length,
  );
  const capturarRef = useRef(capturarEstado);
  capturarRef.current = capturarEstado;
  const restaurarRef = useRef(restaurarEstado);
  restaurarRef.current = restaurarEstado;

  // Ponto exato de leitura (pedido de Genildo, 19 dez 2026):
  // qualquer clique dentro da revista que faça a página saltar
  // para outro ponto — capítulo, sumário, nome, ficha, peça,
  // marcador, continuar lendo, seta de topo — guarda antes o
  // ponto onde ele estava, com o estado da revista naquele
  // momento. Clique que não move a página (abrir a janela do
  // versículo, por exemplo) não guarda nada, sem duplicar o
  // retorno exato que a janela já tem.
  useEffect(() => {
    const area = areaDeRolagem();
    if (!area) return;
    let vigia = 0;
    const aoClicar = (evento: Event) => {
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest('[data-sem-retorno], input, select, textarea')) {
        return;
      }
      const ponto = {
        scrollTop: area.scrollTop,
        estado: capturarRef.current?.(),
        criadoEm: Date.now(),
      };
      window.clearInterval(vigia);
      let tentativas = 0;
      vigia = window.setInterval(() => {
        tentativas += 1;
        if (Math.abs(area.scrollTop - ponto.scrollTop) > 180) {
          window.clearInterval(vigia);
          setPontosGuardados(empilharPontoLeitura(moduleId, ponto).length);
        } else if (tentativas >= 16) {
          window.clearInterval(vigia);
        }
      }, 100);
    };
    area.addEventListener('click', aoClicar, true);
    return () => {
      window.clearInterval(vigia);
      area.removeEventListener('click', aoClicar, true);
    };
  }, [moduleId]);

  const voltarAoPonto = () => {
    const { ponto, pilha } = desempilharPontoLeitura(moduleId);
    setPontosGuardados(pilha.length);
    if (!ponto) return;
    restaurarRef.current?.(ponto.estado);
    // Ponto exato mesmo com o artigo assentando depois da
    // restauração (ver rolarParaPontoExatoRevista).
    rolarParaPontoExatoRevista(ponto.scrollTop, { suave: true });
  };

  useEffect(() => {
    const area = areaDeRolagem();
    if (!area) return;
    let quadro = 0;
    const atualizar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const total = area.scrollHeight - area.clientHeight;
        // Progresso arredondado ao milésimo (20 dez 2026): a barra
        // não redesenha a cada quadro da rolagem por uma fração
        // invisível; o desenho final é o mesmo.
        const bruto = total > 0 ? Math.min(1, area.scrollTop / total) : 0;
        setProgresso(Math.round(bruto * 1000) / 1000);
        setMostrarTopo(area.scrollTop > 600);
        const limite = area.getBoundingClientRect().top + 160;
        let atual = -1;
        // Seções em ordem de leitura: a primeira que ainda não
        // passou do limite encerra a medição — sem medir o resto
        // da revista a cada quadro da rolagem.
        for (let indice = 0; indice < secoes.length; indice += 1) {
          const elemento = document.getElementById(secoes[indice].id);
          if (!elemento) continue;
          if (elemento.getBoundingClientRect().top <= limite) {
            atual = indice;
          } else {
            break;
          }
        }
        setSecaoAtual(atual);
      });
    };
    atualizar();
    area.addEventListener('scroll', atualizar, { passive: true });
    window.addEventListener('resize', atualizar);
    return () => {
      cancelAnimationFrame(quadro);
      area.removeEventListener('scroll', atualizar);
      window.removeEventListener('resize', atualizar);
    };
  }, [secoes]);

  // Mesmo título do sumário na página (regra de 22 dez 2026).
  useEffect(() => {
    const itens = secoes.map((s) => ({ id: s.id, rotulo: s.titulo }));
    garantirTitulosDoSumario(itens);
    const tempos = [300, 1000].map((ms) =>
      window.setTimeout(() => garantirTitulosDoSumario(itens), ms),
    );
    return () => tempos.forEach((t) => window.clearTimeout(t));
  }, [secoes]);

  useEffect(() => {
    if (!sumarioAberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setSumarioAberto(false);
    };
    const aoClicarFora = (evento: MouseEvent) => {
      if (!barraRef.current?.contains(evento.target as Node)) {
        setSumarioAberto(false);
      }
    };
    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('mousedown', aoClicarFora);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('mousedown', aoClicarFora);
    };
  }, [sumarioAberto]);

  const existentes = secoes.filter((secao) =>
    Boolean(document.getElementById(secao.id)),
  );
  const indiceAtual = Math.max(
    0,
    existentes.findIndex((secao) => secao.id === secoes[secaoAtual]?.id),
  );
  const anterior = existentes[indiceAtual - 1];
  const proxima =
    secaoAtual < 0 ? existentes[0] : existentes[indiceAtual + 1];

  return (
    <>
      {/* Marcador (correção 25 dez 2026): página com navegação
          editorial já tem o par flutuante próprio (↩ + topo);
          as SetasPadraoDalet da área central se recolhem ao
          ver este marcador, em qualquer módulo — sem lista de
          exceções para esquecer (foi o defeito da Revista do
          Centro de Estudos: dois pares sobrepostos). */}
      <span data-revista-editorial hidden />
      {/*
        Faixa opaca colada ao topo da área de rolagem (correção
        do lote 8): sem ela, a linha de texto que passa por
        baixo aparecia cortada na faixa fina entre o cabeçalho
        e a barra (o respiro de 8px do antigo top-2) e nos
        cantos arredondados da barra. A faixa tem a cor do
        fundo da área central, cobre esse vão inteiro e o
        -mt-2/pt-2 mantém a barra exatamente onde ela já
        nascia; as margens negativas cobrem o respiro lateral
        do contêiner da revista (px-4 sm:px-5 lg:px-6 nas três).
      */}
      <div ref={barraRef} className="dalet-linen-texture sticky top-0 z-30 -mx-4 -mt-2 bg-[var(--dalet-ivory)] px-4 pt-2 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6 print:hidden">
        <nav
          aria-label={`Navegação da revista ${rotulo}`}
          className="overflow-hidden rounded-full border border-[#3A2E18] bg-[#14100A] shadow-lg"
        >
          <div className="flex items-center gap-1 px-2 py-1.5">
            <button
              type="button"
              onClick={() => setSumarioAberto((valor) => !valor)}
              aria-expanded={sumarioAberto}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[#F5EBD0] hover:bg-white/10 cursor-pointer"
            >
              <DaletIcon name="list-tree" size={16} />
              Sumário
            </button>
            <span className="hidden min-w-0 flex-1 truncate px-1 text-xs text-[#C9B98F] sm:block">
              {secaoAtual >= 0 ? secoes[secaoAtual]?.titulo : rotulo}
            </span>
            <span className="flex-1 sm:hidden" />
            <button
              type="button"
              disabled={!anterior}
              onClick={() => anterior && irParaSecao(anterior.id)}
              aria-label="Seção anterior"
              title="Seção anterior"
              className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#F5EBD0] hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <DaletIcon name="chevron-left" size={19} />
            </button>
            <button
              type="button"
              disabled={!proxima}
              onClick={() => proxima && irParaSecao(proxima.id)}
              aria-label="Próxima seção"
              title="Próxima seção"
              className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#F5EBD0] hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default"
            >
              <DaletIcon name="chevron-right" size={19} />
            </button>
          </div>
          <div
            role="progressbar"
            aria-label="Progresso de leitura"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progresso * 100)}
            className="h-[3px] bg-white/10"
          >
            <div
              className="h-full bg-[#DFB85C] transition-[width] duration-150"
              style={{ width: `${Math.round(progresso * 100)}%` }}
            />
          </div>
        </nav>
        {/* Tela de títulos do sumário (regra de Genildo, 22 dez
            2026): clicar no sumário abre os títulos sobre a
            página, de qualquer ponto da rolagem; clicar num
            título rola até o assunto com o mesmo título. */}
        {sumarioAberto ? (
          <div className="absolute inset-x-4 top-full z-40 mt-1 max-h-[70dvh] overflow-y-auto overscroll-contain rounded-2xl border border-[#3A2E18] bg-[#14100A] shadow-2xl sm:inset-x-5 lg:inset-x-6">
            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
                {rotulo} · sumário
              </p>
              <ol className="mt-3 divide-y divide-white/10">
                {existentes.map((secao, indice) => (
                  <li key={secao.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSumarioAberto(false);
                        irParaSecao(secao.id);
                      }}
                      className="grid w-full grid-cols-[44px_1fr_auto] items-baseline gap-3 px-2 py-3 text-left cursor-pointer hover:bg-white/5"
                    >
                      <span className="font-serif text-[19px] font-semibold tabular-nums text-[#DFB85C]">
                        {String(indice + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 font-serif text-[17px] font-semibold leading-snug text-[#F5EBD0]">
                        {secao.titulo}
                      </span>
                      <span aria-hidden="true" className="text-[#DFB85C]">→</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : null}
      </div>

      {pontosGuardados > 0 || mostrarTopo ? (
        <div className={`fixed right-4 z-40 flex items-center gap-2 print:hidden ${classeAcimaDaRadio(radioLigada)}`}>
          {pontosGuardados > 0 ? (
            <button
              type="button"
              data-sem-retorno
              onClick={voltarAoPonto}
              aria-label="Voltar ao ponto onde eu estava lendo"
              title="Voltar ao ponto onde eu estava lendo"
              className="flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#C69B3A] bg-[#14100A] text-[#DFB85C] shadow-xl hover:bg-[#241B0C] cursor-pointer"
            >
              <DaletIcon name="undo" size={21} />
            </button>
          ) : null}
          {mostrarTopo ? (
            <button
              type="button"
              onClick={() =>
                areaDeRolagem()?.scrollTo({
                  top: 0,
                  behavior: comportamentoRolagemRevista(),
                })
              }
              aria-label="Voltar ao topo da revista"
              title="Voltar ao topo"
              className="flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#C69B3A] bg-[#14100A] text-[#DFB85C] shadow-xl hover:bg-[#241B0C] cursor-pointer"
            >
              <DaletIcon name="chevron-up" size={22} />
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

/**
 * Botão de retorno visível no Leitor depois de ir ao texto
 * completo a partir de uma revista. Fica na área central do
 * aplicativo; ao tocar, volta à publicação e a página restaura
 * capítulo, rolagem, árvore e personagem guardados.
 */
export function BotaoRetornoRevista({
  ativoNoLeitor,
  onVoltar,
}: {
  ativoNoLeitor: boolean;
  onVoltar: (moduleId: ModuloRevista) => void;
}) {
  const [retorno, setRetorno] = useState(() =>
    ativoNoLeitor ? lerRetornoRevista() : null,
  );

  useEffect(() => {
    setRetorno(ativoNoLeitor ? lerRetornoRevista() : null);
  }, [ativoNoLeitor]);

  if (!ativoNoLeitor || !retorno) return null;

  return (
    <div className="fixed bottom-24 left-4 z-[130] flex items-center gap-1 rounded-full border border-[#C69B3A] bg-[#14100A] p-1 shadow-xl lg:bottom-8 print:hidden">
      <button
        type="button"
        onClick={() => onVoltar(retorno.moduleId)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-bold text-[#F5EBD0] hover:bg-white/10 cursor-pointer"
      >
        <DaletIcon name="arrow-left" size={18} />
        Voltar a {retorno.rotulo}
      </button>
      <button
        type="button"
        aria-label="Descartar retorno à revista"
        title="Descartar retorno"
        onClick={() => {
          limparRetornoRevista();
          setRetorno(null);
        }}
        className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#C9B98F] hover:bg-white/10 cursor-pointer"
      >
        <DaletIcon name="close" size={17} />
      </button>
    </div>
  );
}

/**
 * Setas do padrão Dalet (ordem de Genildo, 22 dez 2026):
 * retorno ao último passo e retorno ao topo, em todas as
 * páginas do padrão revista. As revistas com
 * NavegacaoEditorialRevista já têm o par flutuante próprio
 * (ponto de leitura + topo) e não recebem este — uma entrada
 * por função. Último passo usa o voltar do app (mesmo
 * histórico do navegador/Android), sem duplicar navegação.
 */
export function SetasPadraoDalet({ onUltimoPasso }: { onUltimoPasso?: () => void }) {
  const radioLigada = useRadioLigada();
  const [mostrarTopo, setMostrarTopo] = useState(false);
  const [revistaEditorialAberta, setRevistaEditorialAberta] = useState(false);
  useEffect(() => {
    const area = areaDeRolagem();
    if (!area) return;
    const atualizar = () => setMostrarTopo(area.scrollTop > 600);
    atualizar();
    area.addEventListener('scroll', atualizar, { passive: true });
    return () => area.removeEventListener('scroll', atualizar);
  }, []);
  // Um par só (correção 25 dez 2026): se a página aberta tem
  // navegação editorial de revista, o par dela (↩ do ponto de
  // leitura + topo) é o único; estas setas se recolhem. Vale
  // para qualquer módulo que abra uma revista por dentro, sem
  // depender de lista de exceções na área central.
  useEffect(() => {
    const area = areaDeRolagem();
    if (!area) return;
    const conferir = () =>
      setRevistaEditorialAberta(
        Boolean(area.querySelector('[data-revista-editorial]')),
      );
    conferir();
    const observador = new MutationObserver(conferir);
    observador.observe(area, { childList: true, subtree: true });
    return () => observador.disconnect();
  }, []);
  if (revistaEditorialAberta) return null;
  if (!onUltimoPasso && !mostrarTopo) return null;
  const classe =
    'flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#C69B3A] bg-[#14100A] text-[#DFB85C] shadow-xl hover:bg-[#241B0C] cursor-pointer';
  return (
    <div className={`fixed right-4 z-40 flex items-center gap-2 print:hidden ${classeAcimaDaRadio(radioLigada)}`}>
      {onUltimoPasso ? (
        <button type="button" data-sem-retorno onClick={onUltimoPasso}
          aria-label="Voltar ao último passo" title="Voltar ao último passo" className={classe}>
          <DaletIcon name="undo" size={21} />
        </button>
      ) : null}
      {mostrarTopo ? (
        <button type="button" data-sem-retorno
          onClick={() => areaDeRolagem()?.scrollTo({ top: 0, behavior: comportamentoRolagemRevista() })}
          aria-label="Voltar ao topo da página" title="Voltar ao topo" className={classe}>
          <DaletIcon name="chevron-up" size={22} />
        </button>
      ) : null}
    </div>
  );
}
