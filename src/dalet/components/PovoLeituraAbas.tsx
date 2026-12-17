/**
 * Abas "Resumo" × "Texto completo" de um povo (piloto Persas,
 * 17 dez 2026, LOCAL), espelhando HenryAbas
 * (components/reader/HenryCompletoPanel.tsx).
 *
 * Mora em components/ (core) porque os dois lugares que o usam são
 * features distintas — a ficha do módulo Povos e Civilizações
 * (civilizations/CivilizationDossierPanel.tsx) e a leitura da
 * Biblioteca (biblioteca/BibliotecaLeituraView.tsx) — e feature não
 * importa feature. O registro leve e o texto preguiçoso moram em
 * data/povosTextoCompleto.ts + data/povos/*.ts.
 *
 * - Resumo: o conteúdo atual de quem chama, intacto, recebido
 *   pronto (`resumo`) — funciona sem rede, como sempre.
 * - Texto completo: só baixa o chunk do povo quando a aba abre E
 *   há metadado (hoje 15 de 15, Povos fechado). Selo e crédito uma vez
 *   só, no topo da aba. Referências bíblicas clicáveis no próprio
 *   lugar (TextoComReferencias), abrindo no Leitor pelo caminho de
 *   quem chama.
 * - Aba escolhida salva no aparelho numa chave só
 *   (dalet-povos-aba-v1, padrão resumo), valendo nos dois lugares:
 *   mudou num, o outro abre igual ao reiniciar (regra de Genildo,
 *   17 dez 2026).
 * - Estados honestos: carregando; falha de chunk com "Tentar de
 *   novo" (falha nunca vira ausência); povo ainda sem texto
 *   completo, com frase curta, sem selo, sem crédito e sem
 *   promessa de data. Trocar de povo com a aba aberta descarta a
 *   resposta atrasada: o resultado guarda o povoId que o pediu e
 *   só é mostrado se ele for o da tela.
 * - Celular: abas que quebram de linha, toque ≥44px, texto que
 *   quebra sem rolagem horizontal.
 * - Apresentação (correção de 17 dez 2026, print de Romanos):
 *   o sumário do autor não vai mais como linhas soltas no
 *   tamanho do corpo; vira índice organizado no início da
 *   leitura completa (hierarquia, recuo por nível, numeração
 *   alinhada em coluna, fonte menor que o corpo, toque largo e
 *   salto para a parte), pela regra única de
 *   data/povoApresentacao.ts. Títulos de parte/seção em três
 *   tamanhos proporcionais ao corpo; tabelas em linhas com "|"
 *   viram tabela de verdade, sem rolagem horizontal.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { TextoComReferencias } from './TextoComReferencias';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  aberturaTemVerbete,
  EXPLICACAO_VERBETE_POVO,
  indicePovo,
  niveisPartesPovo,
  separarAberturaPovo,
  tabelaPovo,
  type NivelTituloPovo,
} from '../data/povoApresentacao';
import {
  CHAVE_ABA_POVOS,
  carregarTextoCompletoPovo,
  metaTextoCompletoPovo,
  minutosAbaPovo,
  type PovoAba,
  type PovoTextoCompleto,
} from '../data/povosTextoCompleto';

/**
 * O que está aberto na tela, para quem chama (voz e cabeçalho da
 * Biblioteca, cabeçalho da ficha do módulo). `minutos` é o tempo
 * da aba aberta, calculado na fonte única (minutosAbaPovo): o
 * cabeçalho acompanha a aba em vez de ficar no tempo do Resumo.
 */
export interface PovoTextoVisivel {
  povoId: string;
  aba: PovoAba;
  estado: 'resumo' | 'completo' | 'carregando' | 'erro' | 'sem-texto';
  /** Minutos de leitura da aba aberta (sem texto: tempo do Resumo). */
  minutos: number;
  /** Texto completo já baixado, quando a aba completa o mostra. */
  textoCompleto: PovoTextoCompleto | null;
}

export interface PovoLeituraAbasProps {
  povoId: string;
  /** Nome do povo como a tela o chama (ex.: "Persas (Aquemênidas)"). */
  nome: string;
  /** Conteúdo da aba Resumo (ficha/leitura atual, montado por quem chama). */
  resumo: ReactNode;
  /**
   * Minutos do Resumo, das palavras reais da ficha nossa
   * (minutosResumoPovo/catálogo). O tempo do Texto completo vem
   * do metadado, na fonte única.
   */
  minutosResumo: number;
  onJumpToReference: (
    bookId: string,
    chapter: number,
    verse: number,
    rotulo: string,
  ) => void;
  /** Avisa a aba/estado visível (voz lê a aba aberta na Biblioteca). */
  onTextoVisivelChange?: (visivel: PovoTextoVisivel) => void;
}

export function PovoLeituraAbas(props: PovoLeituraAbasProps) {
  const {
    povoId,
    nome,
    resumo,
    minutosResumo,
    onJumpToReference,
    onTextoVisivelChange,
  } = props;
  const [aba, setAba] = usePersistedState<PovoAba>(
    CHAVE_ABA_POVOS,
    'resumo',
    oneOf(['resumo', 'completo']),
  );
  const [tentativa, setTentativa] = useState(0);
  // Resultado sempre amarrado ao povoId que o pediu: resposta de
  // povo anterior nunca é mostrada no povo novo.
  const [carregado, setCarregado] = useState<{
    povoId: string;
    texto: PovoTextoCompleto | null;
    erro: boolean;
  } | null>(null);
  const geracaoRef = useRef(0);
  const meta = metaTextoCompletoPovo(povoId);

  useEffect(() => {
    // Preguiçoso de verdade: sem abrir a aba, ou sem metadado,
    // nenhum chunk baixa.
    if (aba !== 'completo' || !meta) return;
    const geracao = ++geracaoRef.current;
    let cancelado = false;
    carregarTextoCompletoPovo(povoId)
      .then((texto) => {
        if (cancelado || geracao !== geracaoRef.current) return;
        setCarregado({ povoId, texto, erro: false });
      })
      .catch(() => {
        if (cancelado || geracao !== geracaoRef.current) return;
        setCarregado({ povoId, texto: null, erro: true });
      });
    return () => {
      cancelado = true;
    };
  }, [aba, povoId, meta, tentativa]);

  const atual = carregado?.povoId === povoId ? carregado : null;
  const estado: PovoTextoVisivel['estado'] =
    aba === 'resumo'
      ? 'resumo'
      : !meta
        ? 'sem-texto'
        : atual === null
          ? 'carregando'
          : atual.erro
            ? 'erro'
            : atual.texto
              ? 'completo'
              : 'sem-texto';

  const minutos = minutosAbaPovo(povoId, aba, minutosResumo);

  useEffect(() => {
    onTextoVisivelChange?.({
      povoId,
      aba,
      estado,
      minutos,
      textoCompleto: estado === 'completo' ? (atual?.texto ?? null) : null,
    });
    // atual entra pelo estado/texto; o aviso é por aba/povo/estado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [povoId, aba, estado, minutos, atual?.texto, onTextoVisivelChange]);

  const abrirReferencia = (ref: {
    bookId: string;
    chapter: number;
    verseStart: number;
    canonical: string;
  }) => onJumpToReference(ref.bookId, ref.chapter, ref.verseStart, ref.canonical);

  // Apresentação do texto completo (regra em povoApresentacao):
  // verbete, índice organizado e corpo da abertura; nível de
  // cada título; salto do índice para a parte, dentro da
  // rolagem que já existe (página ou painel), sem prender nada.
  const textoCompleto = estado === 'completo' ? (atual?.texto ?? null) : null;
  const abertura = useMemo(
    () =>
      textoCompleto
        ? separarAberturaPovo(textoCompleto.abertura)
        : { verbete: '', sumario: [], corpo: [] },
    [textoCompleto],
  );
  const indice = useMemo(
    () => (textoCompleto ? indicePovo(textoCompleto) : []),
    [textoCompleto],
  );
  const niveis = useMemo(
    () => (textoCompleto ? niveisPartesPovo(textoCompleto.partes) : []),
    [textoCompleto],
  );
  const secoesRef = useRef(new Map<number, HTMLElement>());
  const saltarParaParte = (parteIndice: number) => {
    secoesRef.current
      .get(parteIndice)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const classeTitulo = (nivel: NivelTituloPovo) =>
    nivel === 1
      ? 'font-dalet-display text-[1.28em] font-semibold leading-snug text-[var(--dalet-gold-700)]'
      : nivel === 2
        ? 'text-[1.1em] font-semibold leading-snug text-[var(--dalet-ink)]'
        : 'text-[1em] font-semibold italic leading-snug text-[var(--dalet-ink-muted)]';

  const paragrafo = (texto: string, chave: string) => {
    const tabela = tabelaPovo(texto);
    if (tabela) {
      // Tabela do autor (linhas com "|"): tabela de verdade,
      // células que quebram de linha, sem rolagem horizontal.
      // Linha de uma célula só é título/faixa da tabela; a
      // primeira linha de várias células depois do título é o
      // cabeçalho das colunas.
      const colunas = Math.max(...tabela.map((linha) => linha.length));
      const temTitulo = tabela[0].length === 1 && tabela.length > 1;
      return (
        <div
          key={chave}
          className="min-w-0 overflow-hidden rounded-xl border border-[var(--dalet-border)]"
        >
          <table className="w-full border-collapse text-[max(0.85em,12px)] leading-snug">
            <tbody>
              {tabela.map((linha, linhaIndice) => {
                if (linha.length === 1) {
                  return (
                    <tr key={linhaIndice}>
                      <th
                        colSpan={colunas}
                        className="bg-[var(--dalet-surface-subtle)] px-3 py-2 text-left font-semibold text-[var(--dalet-ink)]"
                      >
                        {linha[0]}
                      </th>
                    </tr>
                  );
                }
                const cabecalho = temTitulo && linhaIndice === 1;
                return (
                  <tr
                    key={linhaIndice}
                    className="border-t border-[var(--dalet-border)]"
                  >
                    {Array.from({ length: colunas }, (_, celulaIndice) => {
                      const celula = linha[celulaIndice] ?? '';
                      const classe =
                        'min-w-0 break-words px-3 py-1.5 align-top';
                      return cabecalho ? (
                        <th
                          key={celulaIndice}
                          className={`${classe} text-left font-semibold text-[var(--dalet-ink)]`}
                        >
                          {celula}
                        </th>
                      ) : (
                        <td key={celulaIndice} className={classe}>
                          {celula}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }
    return (
      <p key={chave} className="min-w-0 whitespace-pre-line break-words">
        <TextoComReferencias text={texto} onOpenReference={abrirReferencia} />
      </p>
    );
  };

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label={`${nome}: resumo ou texto completo`}
        className="dalet-biblioteca-nao-imprimir flex flex-wrap gap-1.5"
      >
        {(
          [
            { id: 'resumo', label: 'Resumo' },
            { id: 'completo', label: 'Texto completo' },
          ] as { id: PovoAba; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={aba === item.id}
            onClick={() => setAba(item.id)}
            className={`min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              aba === item.id
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-500)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {aba === 'resumo' ? (
        <div className="mt-4 min-w-0">{resumo}</div>
      ) : (
        <div className="mt-4 min-w-0 space-y-5 leading-relaxed text-[var(--dalet-ink)]">
          {estado === 'sem-texto' ? (
            // Sem selo nem crédito aqui: não há tradução nesta tela
            // para selar. Só o estado honesto, curto e sem promessa.
            <p className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[var(--dalet-ink-muted)]">
              Ainda não há texto completo traduzido para {nome}.
            </p>
          ) : estado === 'carregando' ? (
            <p
              role="status"
              className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[var(--dalet-ink-muted)]"
            >
              Carregando o texto completo de {nome}…
            </p>
          ) : estado === 'erro' ? (
            <div className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[var(--dalet-ink-muted)]">
              <p>
                Não consegui carregar o texto completo agora. Isso é falha
                de carregamento — não quer dizer que {nome} esteja sem
                texto completo. O Resumo continua disponível sem rede.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCarregado(null);
                  setTentativa((valor) => valor + 1);
                }}
                className="mt-3 min-h-[44px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                Tentar de novo
              </button>
            </div>
          ) : atual?.texto && meta ? (
            <>
              <div className="space-y-1.5">
                <p>
                  <span className="inline-block rounded-full border border-[var(--dalet-gold-600)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dalet-gold-700)]">
                    {meta.selo}
                  </span>
                </p>
                <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
                  {meta.credito}
                </p>
              </div>

              {/* Verbete explicado (17 dez 2026, "ROMA, rom:"):
                  nome, pronúncia da obra e formas no original
                  nomeados numa frase curta, sem tocar no texto
                  traduzido — vale também para quem abre o corpo
                  já pelo verbete, sem sumário. */}
              {aberturaTemVerbete(abertura) ? (
                <div className="min-w-0 space-y-1">
                  <p className="text-[max(0.78em,11px)] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-gold-700)]">
                    Verbete original
                  </p>
                  <p className="text-[max(0.85em,12px)] leading-snug text-[var(--dalet-ink-muted)]">
                    {EXPLICACAO_VERBETE_POVO}
                  </p>
                  {abertura.verbete ? (
                    <p className="min-w-0 break-words font-semibold leading-snug">
                      {abertura.verbete}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {indice.length > 0 ? (
                <nav
                  aria-label={`Índice de ${nome}`}
                  className="dalet-biblioteca-nao-imprimir min-w-0 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-2 sm:px-4"
                >
                  <p className="px-1 pb-1 pt-2 text-[max(0.78em,11px)] font-semibold uppercase tracking-[0.14em] text-[var(--dalet-gold-700)]">
                    Índice
                  </p>
                  <ol className="min-w-0">
                    {indice.map((item, itemIndice) => {
                      const recuo =
                        item.nivel === 1
                          ? 'pl-1'
                          : item.nivel === 2
                            ? 'pl-5'
                            : 'pl-10';
                      const conteudo = (
                        <>
                          <span className="w-10 shrink-0 text-right font-semibold tabular-nums text-[var(--dalet-gold-700)]">
                            {item.numero}
                          </span>
                          <span className="min-w-0 break-words">
                            {item.texto}
                          </span>
                        </>
                      );
                      const classeItem = `flex min-h-[44px] w-full items-center gap-2.5 rounded-lg py-1.5 pr-2 text-left text-[max(0.88em,13px)] leading-snug ${recuo} ${
                        item.nivel === 1
                          ? 'font-semibold text-[var(--dalet-ink)]'
                          : 'text-[var(--dalet-ink-muted)]'
                      }`;
                      return (
                        <li key={`${item.rotulo}-${itemIndice}`} className="min-w-0">
                          {item.parteIndice !== null ? (
                            <button
                              type="button"
                              onClick={() =>
                                saltarParaParte(item.parteIndice as number)
                              }
                              className={`${classeItem} cursor-pointer hover:bg-[var(--dalet-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]`}
                            >
                              {conteudo}
                            </button>
                          ) : (
                            <span className={classeItem}>{conteudo}</span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              ) : null}

              {abertura.corpo.length > 0 ? (
                <div className="space-y-4">
                  {abertura.corpo.map((bloco, blocoIndice) =>
                    paragrafo(bloco, `abertura-${blocoIndice}`),
                  )}
                </div>
              ) : null}

              {atual.texto.partes.map((parte, indice) => (
                <section
                  key={`${povoId}-${parte.titulo}-${indice}`}
                  ref={(elemento) => {
                    if (elemento) secoesRef.current.set(indice, elemento);
                    else secoesRef.current.delete(indice);
                  }}
                  aria-label={parte.titulo || undefined}
                  className="min-w-0 scroll-mt-20 space-y-3"
                >
                  {parte.titulo.trim() ? (
                    <h4 className={classeTitulo(niveis[indice] ?? 2)}>
                      {parte.titulo}
                    </h4>
                  ) : null}
                  {parte.paragrafos.map((texto, pIndice) =>
                    paragrafo(texto, `${indice}-${pIndice}`),
                  )}
                  {parte.citacao ? (
                    <blockquote className="border-l-4 border-[var(--dalet-gold-600)] bg-[var(--dalet-surface)] px-5 py-4 italic">
                      <TextoComReferencias
                        text={parte.citacao}
                        onOpenReference={abrirReferencia}
                      />
                    </blockquote>
                  ) : null}
                </section>
              ))}

              {atual.texto.conclusao ? (
                <p className="font-semibold">{atual.texto.conclusao}</p>
              ) : null}

              {atual.texto.fontes.length > 0 ? (
                <section aria-label="Fontes e ilustrações" className="space-y-2">
                  <h4 className={classeTitulo(1)}>Fontes e ilustrações</h4>
                  <ul className="list-disc space-y-1.5 pl-5 text-[0.92em] text-[var(--dalet-ink-muted)]">
                    {atual.texto.fontes.map((fonte, indice) => (
                      <li key={indice} className="min-w-0 break-words">
                        {fonte}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
