import { useEffect, useRef, useState } from 'react';
import { DaletIcon } from '../ui/DaletIcons';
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
  sumarioId,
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
  const [progresso, setProgresso] = useState(0);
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
      <div className="dalet-linen-texture sticky top-0 z-30 -mx-4 -mt-2 bg-[var(--dalet-ivory)] px-4 pt-2 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6 print:hidden">
        <nav
          aria-label={`Navegação da revista ${rotulo}`}
          className="overflow-hidden rounded-full border border-[#3A2E18] bg-[#14100A] shadow-lg"
        >
          <div className="flex items-center gap-1 px-2 py-1.5">
            <button
              type="button"
              onClick={() => irParaSecao(sumarioId)}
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
      </div>

      {pontosGuardados > 0 || mostrarTopo ? (
        <div className="fixed bottom-24 right-4 z-40 flex items-center gap-2 lg:bottom-8 print:hidden">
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
  const [mostrarTopo, setMostrarTopo] = useState(false);
  useEffect(() => {
    const area = areaDeRolagem();
    if (!area) return;
    const atualizar = () => setMostrarTopo(area.scrollTop > 600);
    atualizar();
    area.addEventListener('scroll', atualizar, { passive: true });
    return () => area.removeEventListener('scroll', atualizar);
  }, []);
  if (!onUltimoPasso && !mostrarTopo) return null;
  const classe =
    'flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#C69B3A] bg-[#14100A] text-[#DFB85C] shadow-xl hover:bg-[#241B0C] cursor-pointer';
  return (
    <div className="fixed bottom-24 right-4 z-40 flex items-center gap-2 lg:bottom-8 print:hidden">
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
