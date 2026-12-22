/**
 * Minha Biblioteca profissional — Histórico unificado e
 * privacidade (lote 5, 20 dez 2026). Tela da aba Histórico
 * dentro da Workspace: passagens consultadas, leituras
 * realizadas, buscas recentes e módulos recentes numa lista só,
 * cronológica, lidos pelos adaptadores do lote 1 das bases que
 * já existem neste aparelho — sem base nova e sem duplicar.
 *
 * Privacidade real neste aparelho, sem conta e sem
 * sincronização: remover registro, limpar por fonte e limpar
 * tudo sempre com confirmação; retenção configurável no nível
 * Estudante; os recentes de exemplo semeados da casca saem sem
 * tocar em histórico real. Remover leitura do histórico não
 * apaga progresso nem favorito (ver `historicoUnificado.ts`).
 * Lateral verde e barra superior da casca ficam intactas: a
 * transformação é só aqui dentro.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import type { DaletModuleId } from '../core/navigation';
import { EmptyState, SumarioInterno } from '../ui';
import {
  AGRUPAMENTOS_HISTORICO,
  aplicarRetencaoHistorico,
  agruparHistorico,
  armazenamentoHistoricoDoAparelho,
  dataDoItem,
  exportarHistoricoJSON,
  exportarHistoricoMarkdown,
  filtrarHistorico,
  FONTES_HISTORICO,
  fonteDoItem,
  HISTORICO_PREFS_STORAGE_KEY,
  limparFonteHistorico,
  limparHistoricoTodo,
  livrosDoHistorico,
  livrosMaisConsultados,
  NIVEIS_HISTORICO,
  OPCOES_RETENCAO,
  parseHistoricoPrefs,
  PERIODOS_HISTORICO,
  relatorioAtividade,
  removerExemplosSemeados,
  removerRegistroHistorico,
  rotuloFonte,
  rotuloFonteSingular,
  type AgrupamentoHistorico,
  type FonteHistorico,
  type PeriodoHistorico,
  type RetencaoDias,
} from './historicoUnificado';
import { mesclarPreferenciaSalva } from './nivelMinhaBiblioteca';
import {
  SeletorNivelMinhaBiblioteca,
  useNivelMinhaBiblioteca,
} from './NivelMinhaBiblioteca';
import { CopiaSegurancaMinhaBiblioteca } from './CopiaSegurancaMinhaBiblioteca';
import { EVENTO_COPIA_IMPORTADA } from './copiaSeguranca';
import {
  armazenamentoMinhaBibliotecaDoAparelho,
  lerHistoricoMinhaBiblioteca,
} from './minhaBibliotecaAdaptadores';
import type { MinhaBibliotecaItem } from './minhaBibliotecaTipos';
import capaPassagem from '../../assets/images/inicio-biblia-amanhecer-v3-leve.webp';
import capaLeitura from '../../assets/images/inicio-biblioteca-prateleiras-v3.webp';
import capaBusca from '../../assets/images/inicio-descobrir-pergaminhos-azul-v2.webp';
import capaModulo from '../../assets/images/inicio-continuar-caminho-verde-v3.webp';

/** Miniatura editorial por fonte (Lote 3 das seis páginas,
 * 22 dez 2026): arte existente da casa, reaproveitada. */
const CAPA_FONTE: Record<FonteHistorico, string> = {
  passagem: capaPassagem,
  leitura: capaLeitura,
  busca: capaBusca,
  modulo: capaModulo,
};

export interface HistoricoViewProps {
  /** Título bonito das leituras, do catálogo da Biblioteca. */
  titulosLeitura: Record<string, string>;
  onAbrirLeitura: (itemId: string) => void;
  onNavigateModule: (moduleId: DaletModuleId, destino?: DaletDestino) => void;
}


const classeBotao =
  'min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeBotaoPerigo =
  'min-h-[48px] cursor-pointer rounded-full border border-red-300 bg-red-50 px-4 text-sm font-semibold text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400';
const classeCampo =
  'min-h-[48px] w-full min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-base text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeRotulo =
  'block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--dalet-ink-muted)]';

function formatarData(valor: string | null): string {
  if (!valor) return 'sem data registrada';
  const data = new Date(valor);
  return Number.isNaN(data.getTime())
    ? 'sem data registrada'
    : data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
}

function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

export function HistoricoView({
  titulosLeitura,
  onAbrirLeitura,
  onNavigateModule,
}: HistoricoViewProps) {
  const [versao, setVersao] = useState(0);
  // Nível unificado da Minha Biblioteca (lote 6): vale para as
  // quatro telas. Nesta chave da tela continua só a retenção.
  const { nivel, fonte, divergentes, mudarNivel } =
    useNivelMinhaBiblioteca();
  const [retencaoDias, setRetencaoDias] = useState<RetencaoDias>(
    () =>
      parseHistoricoPrefs(
        armazenamentoHistoricoDoAparelho()?.getItem(
          HISTORICO_PREFS_STORAGE_KEY,
        ) ?? null,
        { nivel: 'basico', retencaoDias: null },
      ).retencaoDias,
  );
  const [termo, setTermo] = useState('');
  const [fonteFiltro, setFonteFiltro] = useState<FonteHistorico | ''>('');
  const [livroFiltro, setLivroFiltro] = useState('');
  const [periodoFiltro, setPeriodoFiltro] = useState<PeriodoHistorico>('tudo');
  const [agrupamento, setAgrupamento] =
    useState<AgrupamentoHistorico>('nenhum');
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const limpezaInicialFeita = useRef(false);

  const comFiltros = nivel !== 'basico';
  const professor = nivel === 'professor';

  // Ao abrir: fim dos exemplos semeados (sem tocar no real) e a
  // retenção que o usuário configurou, aplicada de verdade.
  useEffect(() => {
    if (limpezaInicialFeita.current) return;
    limpezaInicialFeita.current = true;
    const storage = armazenamentoHistoricoDoAparelho();
    if (!storage) return;
    const exemplos = removerExemplosSemeados(storage);
    const retencao = aplicarRetencaoHistorico(storage, retencaoDias);
    if (exemplos > 0 || retencao.passagensRemovidas + retencao.leiturasRemovidas > 0) {
      setVersao((v) => v + 1);
    }
    // Só na abertura da tela; mudar a retenção aplica na hora abaixo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const itens = useMemo(() => {
    void versao;
    const leitura = armazenamentoMinhaBibliotecaDoAparelho();
    if (!leitura) return [] as MinhaBibliotecaItem[];
    return lerHistoricoMinhaBiblioteca(leitura).map((item) => {
      if (fonteDoItem(item) !== 'leitura') return item;
      const itemId = item.id.replace(/^historico:leitura:/, '');
      return titulosLeitura[itemId]
        ? { ...item, titulo: titulosLeitura[itemId] }
        : item;
    });
  }, [versao, titulosLeitura]);

  const visiveis = useMemo(
    () =>
      filtrarHistorico(itens, {
        termo,
        fonte: comFiltros ? fonteFiltro : '',
        livroId: comFiltros ? livroFiltro : '',
        periodo: comFiltros ? periodoFiltro : 'tudo',
      }),
    [itens, termo, fonteFiltro, livroFiltro, periodoFiltro, comFiltros],
  );

  const grupos = useMemo(
    () => agruparHistorico(visiveis, professor ? agrupamento : 'nenhum'),
    [visiveis, agrupamento, professor],
  );
  const livros = useMemo(() => livrosDoHistorico(itens), [itens]);
  const frequentes = useMemo(() => livrosMaisConsultados(itens), [itens]);
  const relatorio = useMemo(() => relatorioAtividade(itens), [itens]);
  const contagemFonte = (fonte: FonteHistorico) =>
    itens.filter((item) => fonteDoItem(item) === fonte).length;

  const gravarRetencao = (dias: RetencaoDias) => {
    setRetencaoDias(dias);
    try {
      const storage = armazenamentoHistoricoDoAparelho();
      if (!storage) return;
      const mesclado = mesclarPreferenciaSalva(
        storage.getItem(HISTORICO_PREFS_STORAGE_KEY),
        { retencaoDias: dias },
      );
      if (mesclado !== null) {
        storage.setItem(HISTORICO_PREFS_STORAGE_KEY, mesclado);
      }
    } catch {
      // Preferência não gravada não trava a tela.
    }
  };

  const recarregar = (mensagem: string) => {
    setVersao((v) => v + 1);
    setConfirmando(null);
    setAviso(mensagem);
  };

  // Cópia de segurança importada (lote 7): relê histórico e
  // retenção na hora, sem recarregar a tela na mão.
  useEffect(() => {
    const aoImportar = () => {
      setVersao((v) => v + 1);
      setRetencaoDias(
        parseHistoricoPrefs(
          armazenamentoHistoricoDoAparelho()?.getItem(
            HISTORICO_PREFS_STORAGE_KEY,
          ) ?? null,
          { nivel: 'basico', retencaoDias: null },
        ).retencaoDias,
      );
    };
    window.addEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
    return () =>
      window.removeEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
  }, []);

  const abrirItem = (item: MinhaBibliotecaItem) => {
    if (fonteDoItem(item) === 'leitura') {
      onAbrirLeitura(item.id.replace(/^historico:leitura:/, ''));
      return;
    }
    onNavigateModule(item.destino.moduleId, item.destino.destino);
  };

  const remover = (item: MinhaBibliotecaItem) => {
    const storage = armazenamentoHistoricoDoAparelho();
    if (!storage) return;
    const saiu = removerRegistroHistorico(storage, item);
    recarregar(
      saiu
        ? fonteDoItem(item) === 'leitura'
          ? 'Leitura fora do histórico. O progresso e o favorito continuam guardados.'
          : 'Registro removido do histórico deste aparelho.'
        : 'Esse registro já não estava no histórico.',
    );
  };

  const limparFonte = (fonte: FonteHistorico) => {
    const storage = armazenamentoHistoricoDoAparelho();
    if (!storage) return;
    const total = limparFonteHistorico(storage, fonte);
    recarregar(
      fonte === 'leitura'
        ? `${total} ${total === 1 ? 'leitura saiu' : 'leituras saíram'} do histórico. Progresso e favoritos continuam guardados.`
        : `${rotuloFonte(fonte)}: ${total} ${total === 1 ? 'registro apagado' : 'registros apagados'} deste aparelho.`,
    );
  };

  const limparTudo = () => {
    const storage = armazenamentoHistoricoDoAparelho();
    if (!storage) return;
    const total = limparHistoricoTodo(storage);
    recarregar(
      `Histórico limpo neste aparelho: ${total} ${total === 1 ? 'registro apagado' : 'registros apagados'}. Progresso e favoritos das leituras continuam guardados.`,
    );
  };

  const mudarRetencao = (dias: RetencaoDias) => {
    gravarRetencao(dias);
    const storage = armazenamentoHistoricoDoAparelho();
    if (!storage || dias === null) {
      setAviso('Retenção sem limite: nada sai do histórico por idade.');
      return;
    }
    const resultado = aplicarRetencaoHistorico(storage, dias);
    const total = resultado.passagensRemovidas + resultado.leiturasRemovidas;
    recarregar(
      total > 0
        ? `Retenção aplicada: ${total} ${total === 1 ? 'registro antigo saiu' : 'registros antigos saíram'} do histórico. Buscas e módulos não têm data e ficaram.`
        : 'Retenção guardada. Nenhum registro com data estava além do limite.',
    );
  };

  const botaoConfirmavel = (
    chave: string,
    rotulo: string,
    rotuloConfirmar: string,
    acao: () => void,
    perigo = false,
  ) => (
    <button
      key={chave}
      type="button"
      onClick={() => {
        if (confirmando !== chave) {
          setConfirmando(chave);
          return;
        }
        acao();
      }}
      className={confirmando === chave ? classeBotaoPerigo : perigo ? classeBotao : classeBotao}
    >
      {confirmando === chave ? rotuloConfirmar : rotulo}
    </button>
  );

  return (
    <div className="dalet-mb-revista min-w-0 space-y-6">
      <section id="historico-resumo" aria-label="Resumo do histórico" className="dalet-sumario-secao space-y-3">
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Passagens consultadas, leituras realizadas, buscas e módulos
          recentes numa lista só, do mais recente para o mais antigo —
          guardados só neste aparelho, sem conta e sem sincronização.
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Registros por tipo">
          {FONTES_HISTORICO.map((fonte) => (
            <li
              key={fonte.id}
              className="rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2 text-sm font-semibold text-[var(--dalet-ink)]"
            >
              {fonte.rotulo}: {contagemFonte(fonte.id)}
            </li>
          ))}
        </ul>
        {aviso ? (
          <p role="status" className="text-sm font-semibold text-[var(--dalet-olive-900)]">
            {aviso}
          </p>
        ) : null}
      </section>

      {/* Sumário interno da página (componente único da casa):
          só seções reais do nível atual, sem repetir as abas. */}
      <SumarioInterno
        className="-mt-3"
        itens={[
          { id: 'historico-resumo', rotulo: 'Resumo' },
          ...(professor
            ? [{ id: 'historico-relatorio', rotulo: 'Relatório' }]
            : []),
          { id: 'historico-registros', rotulo: 'Registros' },
        ]}
      />

      <SeletorNivelMinhaBiblioteca
        opcoes={NIVEIS_HISTORICO}
        nivel={nivel}
        fonte={fonte}
        divergentes={divergentes}
        onMudarNivel={mudarNivel}
      />

      <CopiaSegurancaMinhaBiblioteca nivel={nivel} />

      <section aria-label="Buscar no histórico" className="space-y-3">
        <label className="block space-y-1">
          <span className={classeRotulo}>Buscar no histórico</span>
          <input
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Referência, leitura, termo buscado…"
            className={classeCampo}
          />
        </label>
        {comFiltros ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className={classeRotulo}>Tipo</span>
              <select
                value={fonteFiltro}
                onChange={(e) =>
                  setFonteFiltro(e.target.value as FonteHistorico | '')
                }
                className={classeCampo}
              >
                <option value="">Todos os tipos</option>
                {FONTES_HISTORICO.map((fonte) => (
                  <option key={fonte.id} value={fonte.id}>
                    {fonte.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className={classeRotulo}>Livro</span>
              <select
                value={livroFiltro}
                onChange={(e) => setLivroFiltro(e.target.value)}
                className={classeCampo}
              >
                <option value="">Todos os livros</option>
                {livros.map((livro) => (
                  <option key={livro.id} value={livro.id}>
                    {livro.nome} ({livro.total})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className={classeRotulo}>Período</span>
              <select
                value={periodoFiltro}
                onChange={(e) =>
                  setPeriodoFiltro(e.target.value as PeriodoHistorico)
                }
                className={classeCampo}
              >
                {PERIODOS_HISTORICO.map((periodo) => (
                  <option key={periodo.id} value={periodo.id}>
                    {periodo.rotulo}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
        {comFiltros && periodoFiltro !== 'tudo' ? (
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Buscas e módulos não guardam data, então ficam fora do filtro de
            período.
          </p>
        ) : null}
      </section>

      {comFiltros ? (
        <section
          aria-label="Retenção do histórico"
          className="space-y-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4"
        >
          <label className="block space-y-1">
            <span className={classeRotulo}>Guardar no histórico</span>
            <select
              value={retencaoDias === null ? '' : String(retencaoDias)}
              onChange={(e) =>
                mudarRetencao(
                  e.target.value === ''
                    ? null
                    : (Number(e.target.value) as RetencaoDias),
                )
              }
              className={classeCampo}
            >
              {OPCOES_RETENCAO.map((opcao) => (
                <option
                  key={opcao.rotulo}
                  value={opcao.dias === null ? '' : String(opcao.dias)}
                >
                  {opcao.rotulo}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Com limite, passagens e leituras mais antigas que o limite saem
            do histórico ao abrir esta tela e ao mudar a escolha. Buscas e
            módulos não têm data registrada e só saem na limpeza abaixo.
            Progresso e favoritos das leituras nunca são apagados aqui.
          </p>
        </section>
      ) : null}

      {professor ? (
        <section id="historico-relatorio" aria-label="Relatório de atividade" className="dalet-sumario-secao space-y-3">
          <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
            Relatório de atividade
          </h3>
          <ul className="grid gap-2 text-sm text-[var(--dalet-ink)] sm:grid-cols-2">
            <li className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3">
              {relatorio.total} registros ({relatorio.comData} com data,{' '}
              {relatorio.semData} sem data registrada)
            </li>
            <li className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3">
              Com data: hoje {relatorio.hoje} · últimos 7 dias{' '}
              {relatorio.ultimos7Dias} · últimos 30 dias{' '}
              {relatorio.ultimos30Dias}
            </li>
            <li className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3">
              Livros consultados: {relatorio.livrosConsultados}
            </li>
            <li className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3">
              De {formatarData(relatorio.primeiraData)} a{' '}
              {formatarData(relatorio.ultimaData)}
            </li>
          </ul>
          {frequentes.length > 0 ? (
            <div className="space-y-2">
              <h4 className="font-semibold text-[var(--dalet-ink)]">
                Livros mais consultados
              </h4>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                O histórico não repete capítulo, então a conta é de capítulos
                distintos consultados por livro.
              </p>
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {frequentes.map((livro) => (
                  <li key={livro.id} className="px-4 py-3 text-sm">
                    <span className="font-semibold text-[var(--dalet-ink)]">
                      {livro.nome}
                    </span>{' '}
                    <span className="text-[var(--dalet-ink-muted)]">
                      · {livro.capitulos}{' '}
                      {livro.capitulos === 1
                        ? 'capítulo distinto'
                        : 'capítulos distintos'}{' '}
                      ({livro.referencias.join(', ')}) · última consulta{' '}
                      {formatarData(livro.ultimaConsulta)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="flex flex-wrap items-end gap-3">
            <label className="block min-w-[220px] flex-1 space-y-1">
              <span className={classeRotulo}>Agrupar a lista</span>
              <select
                value={agrupamento}
                onChange={(e) =>
                  setAgrupamento(e.target.value as AgrupamentoHistorico)
                }
                className={classeCampo}
              >
                {AGRUPAMENTOS_HISTORICO.map((opcao) => (
                  <option key={opcao.id} value={opcao.id}>
                    {opcao.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={classeBotao}
              onClick={() =>
                baixarArquivo(
                  'dalet-historico.md',
                  exportarHistoricoMarkdown(visiveis),
                  'text/markdown',
                )
              }
            >
              Exportar Markdown
            </button>
            <button
              type="button"
              className={classeBotao}
              onClick={() =>
                baixarArquivo(
                  'dalet-historico.json',
                  exportarHistoricoJSON(visiveis),
                  'application/json',
                )
              }
            >
              Exportar JSON
            </button>
          </div>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            A exportação leva os {visiveis.length} registros que estão na
            tela, com os filtros de agora.
          </p>
        </section>
      ) : null}

      <section id="historico-registros" aria-label="Registros do histórico" className="dalet-sumario-secao space-y-4">
        <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          {visiveis.length === itens.length
            ? `Registros (${itens.length})`
            : `Registros (${visiveis.length} de ${itens.length})`}
        </h3>
        {itens.length === 0 ? (
          <EmptyState
            title="Nada por aqui ainda"
            description="As passagens, leituras, buscas e módulos que você abrir aparecem neste histórico, guardados só neste aparelho."
            actionLabel="Abrir o Leitor"
            onAction={() => onNavigateModule('leitura-biblica')}
          />
        ) : visiveis.length === 0 ? (
          <EmptyState
            title="Nada com esses filtros"
            description="Nenhum registro do histórico combina com a busca e os filtros de agora. Limpe a busca ou troque o filtro para ver o restante."
          />
        ) : (
          grupos.map((grupo) => (
            <div key={grupo.rotulo || 'cronologico'} className="space-y-2">
              {grupo.rotulo ? (
                <h4 className="rounded-lg bg-[#10231a] px-4 py-2 font-dalet-display text-lg font-semibold text-[var(--dalet-ivory)]">
                  {grupo.rotulo}{' '}
                  <span className="text-sm text-[var(--dalet-gold-600)]">
                    · {grupo.itens.length}{' '}
                    {grupo.itens.length === 1 ? 'registro' : 'registros'}
                  </span>
                </h4>
              ) : null}
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {grupo.itens.map((item) => {
                  const fonte = fonteDoItem(item);
                  const chave = `remover:${item.id}`;
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center gap-3 px-4 py-2"
                    >
                      <img
                        src={CAPA_FONTE[fonte]}
                        alt=""
                        loading="lazy"
                        className="h-12 w-[4.5rem] shrink-0 rounded-md object-cover"
                        style={{ objectPosition: '50% 30%' }}
                      />
                      <button
                        type="button"
                        onClick={() => abrirItem(item)}
                        className="min-h-[48px] min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <span className="block truncate font-dalet-display text-lg font-semibold leading-snug text-[var(--dalet-ink)]">
                          {item.titulo}
                        </span>
                        <span className="block text-xs text-[var(--dalet-ink-subtle)]">
                          {rotuloFonteSingular(fonte)} ·{' '}
                          {formatarData(dataDoItem(item))}
                          {item.subtitulo ? ` · ${item.subtitulo}` : ''}
                        </span>
                      </button>
                      {botaoConfirmavel(
                        chave,
                        'Remover',
                        'Confirmar remover?',
                        () => remover(item),
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </section>

      {itens.length > 0 ? (
        <section
          aria-label="Limpar histórico"
          className="space-y-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4"
        >
          <h3 className="font-semibold text-[var(--dalet-ink)]">
            Limpar histórico neste aparelho
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Limpar leituras tira só o registro do histórico: progresso e
            favoritos continuam guardados. O resto apagado não volta.
          </p>
          <div className="flex flex-wrap gap-2">
            {FONTES_HISTORICO.filter(
              (fonte) => contagemFonte(fonte.id) > 0,
            ).map((fonte) =>
              botaoConfirmavel(
                `limpar:${fonte.id}`,
                `Limpar ${fonte.rotulo.toLowerCase()}`,
                `Confirmar limpar ${fonte.rotulo.toLowerCase()}?`,
                () => limparFonte(fonte.id),
              ),
            )}
            {botaoConfirmavel(
              'limpar:tudo',
              'Limpar tudo',
              'Confirmar limpar tudo?',
              limparTudo,
              true,
            )}
          </div>
          {confirmando ? (
            <button
              type="button"
              className={classeBotao}
              onClick={() => setConfirmando(null)}
            >
              Cancelar
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
