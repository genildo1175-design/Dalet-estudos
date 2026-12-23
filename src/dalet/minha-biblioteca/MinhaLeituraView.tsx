/**
 * Minha Biblioteca profissional — Minha leitura completa
 * (lote 4, 20 dez 2026). Tela da aba Minha leitura dentro da
 * Workspace:
 *
 * - Continuar a Bíblia da posição REAL salva no Leitor (lida
 *   pelos adaptadores do lote 1; sem posição salva, estado
 *   honesto — nenhum "onde você parou" inventado).
 * - Leituras da Biblioteca com progresso real de rolagem: as
 *   capas vêm prontas do módulo da Biblioteca (`leiturasBiblioteca`),
 *   porque feature não importa feature e o progresso continua
 *   morando na base dele, sem duplicar.
 * - Capítulos lidos só por marcação do usuário, planos criados
 *   pelo usuário, calendário/sequências/metas calculados das
 *   marcações reais (ver `minhaLeituraPlanos.ts`).
 *
 * Níveis Básico/Estudante/Professor progressivos e persistidos,
 * só com função real. Tudo guardado só neste aparelho, sem
 * conta, sem sincronização e sem promessa de nuvem. Lateral
 * verde e barra superior da casca intactas.
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import { abrirVersiculo, type DaletDestino } from '../core/destinos';
import type { DaletModuleId } from '../core/navigation';
import { DaletIcon, SumarioRevista } from '../ui';
import capaContinuar from '../../assets/images/inicio-continuar-caminho-verde-v3.webp';
import {
  armazenamentoMinhaBibliotecaDoAparelho,
  lerMinhaLeituraMinhaBiblioteca,
} from './minhaBibliotecaAdaptadores';
import {
  alternarCapituloLido,
  armazenamentoMinhaLeituraDoAparelho,
  atualizarEstadoPlano,
  calendarioDoMes,
  capituloEstaLido,
  carregarMinhaLeitura,
  criarMetaPeriodo,
  criarPlano,
  cronogramaDoPlano,
  dataDoCapituloLido,
  dataLocalDe,
  definirMetaDiaria,
  estatisticasDeLeitura,
  excluirMetaPeriodo,
  excluirPlano,
  exportarRelatorioJSON,
  exportarRelatorioMarkdown,
  formatarDataCurta,
  livroPorId,
  NIVEIS_MINHA_LEITURA,
  progressoDaBiblia,
  progressoDoLivro,
  progressoDoPlano,
  progressoMetaDiaria,
  progressoMetaPeriodo,
  rotuloCapitulo,
  rotuloTrechosPlano,
  salvarMinhaLeitura,
  sequenciasDeLeitura,
  type EstadoPlano,
  type MinhaLeituraEstado,
  type PeriodoMeta,
  type PlanoLeitura,
  type SegmentoPlano,
} from './minhaLeituraPlanos';
import {
  SeletorNivelMinhaBiblioteca,
  useNivelMinhaBiblioteca,
} from './NivelMinhaBiblioteca';
import { CopiaSegurancaMinhaBiblioteca } from './CopiaSegurancaMinhaBiblioteca';
import { EVENTO_COPIA_IMPORTADA } from './copiaSeguranca';

export interface MinhaLeituraViewProps {
  /**
   * Continuar lendo + Concluídas da Biblioteca, montados pelo
   * módulo dono das capas e do progresso real de rolagem.
   */
  leiturasBiblioteca: ReactNode;
  onNavigateModule: (moduleId: DaletModuleId, destino?: DaletDestino) => void;
}

const classeBotao =
  'min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeBotaoPrincipal =
  'min-h-[48px] cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-5 text-sm font-bold text-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeCampo =
  'min-h-[48px] w-full min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-base text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeCartao =
  'min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4';
const classeTituloSecao =
  'font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]';

const DIAS_SEMANA = [
  { valor: 0, rotulo: 'Domingo', curto: 'Dom' },
  { valor: 1, rotulo: 'Segunda', curto: 'Seg' },
  { valor: 2, rotulo: 'Terça', curto: 'Ter' },
  { valor: 3, rotulo: 'Quarta', curto: 'Qua' },
  { valor: 4, rotulo: 'Quinta', curto: 'Qui' },
  { valor: 5, rotulo: 'Sexta', curto: 'Sex' },
  { valor: 6, rotulo: 'Sábado', curto: 'Sáb' },
];

function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

function BarraProgresso({ percentual, rotulo }: { percentual: number; rotulo: string }) {
  const largura = Math.round(Math.min(1, Math.max(0, percentual)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuenow={largura}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full overflow-hidden rounded-full bg-[var(--dalet-border)]"
    >
      <div
        className="h-full rounded-full bg-[var(--dalet-olive-700)]"
        style={{ width: `${largura}%` }}
      />
    </div>
  );
}

export function MinhaLeituraView({
  leiturasBiblioteca,
  onNavigateModule,
}: MinhaLeituraViewProps) {
  const hoje = useMemo(() => dataLocalDe(new Date()), []);
  // Nível unificado da Minha Biblioteca (lote 6): vale para as
  // quatro telas, guardado neste aparelho.
  const { nivel, fonte, divergentes, mudarNivel } =
    useNivelMinhaBiblioteca();
  const [estado, setEstado] = useState<MinhaLeituraEstado>(() => {
    const storage = armazenamentoMinhaLeituraDoAparelho();
    return storage
      ? carregarMinhaLeitura(storage)
      : {
          versao: 1,
          capitulosLidos: {},
          planos: [],
          metaDiaria: null,
          metasPeriodo: [],
        };
  });
  const [aviso, setAviso] = useState('');
  const [versaoCopia, setVersaoCopia] = useState(0);

  // Posição real salva no Leitor (adaptadores do lote 1: sem chave
  // salva, sem posição — nada inventado).
  const posicao = useMemo(() => {
    const leitura = armazenamentoMinhaBibliotecaDoAparelho();
    if (!leitura) return null;
    const item = lerMinhaLeituraMinhaBiblioteca(leitura).find(
      (i) => i.id === 'minha-leitura:posicao-leitor',
    );
    const destino = item?.destino.destino;
    if (!item || !destino || destino.tipo !== 'versiculo') return null;
    return {
      rotulo: item.titulo,
      bookId: destino.bookId,
      chapter: destino.chapter,
      verse: destino.verse ?? null,
      edition: destino.edition ?? 'ARC',
    };
    // versaoCopia: posição relida depois de importar cópia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versaoCopia]);

  const [livroSelecionado, setLivroSelecionado] = useState(
    () => posicao?.bookId ?? 'gen',
  );
  const [mesCalendario, setMesCalendario] = useState(() => {
    const [ano, mes] = hoje.split('-').map(Number);
    return { ano, mes };
  });

  // Formulário de plano novo.
  const [nomePlano, setNomePlano] = useState('');
  const [temaPlano, setTemaPlano] = useState('');
  const [trechosPlano, setTrechosPlano] = useState<SegmentoPlano[]>([]);
  const [trechoLivro, setTrechoLivro] = useState(posicao?.bookId ?? 'gen');
  const [trechoDe, setTrechoDe] = useState('1');
  const [trechoAte, setTrechoAte] = useState('1');
  const [capitulosPorDia, setCapitulosPorDia] = useState('1');
  const [dataInicioPlano, setDataInicioPlano] = useState('');
  const [diasSemanaPlano, setDiasSemanaPlano] = useState<number[]>([
    0, 1, 2, 3, 4, 5, 6,
  ]);
  const [confirmandoExcluirPlano, setConfirmandoExcluirPlano] = useState<
    string | null
  >(null);
  const [cronogramaAberto, setCronogramaAberto] = useState<string | null>(null);

  // Metas.
  const [metaDiariaTexto, setMetaDiariaTexto] = useState(
    () => (estado.metaDiaria === null ? '' : String(estado.metaDiaria)),
  );
  const [rotuloMeta, setRotuloMeta] = useState('');
  const [periodoMeta, setPeriodoMeta] = useState<PeriodoMeta>('semana');
  const [alvoMeta, setAlvoMeta] = useState('');

  const comPlanos = nivel !== 'basico';
  const professor = nivel === 'professor';

  const biblia = progressoDaBiblia(estado);
  const sequencias = sequenciasDeLeitura(estado, hoje);
  const metaHoje = progressoMetaDiaria(estado, hoje);
  const calendario = calendarioDoMes(estado, mesCalendario.ano, mesCalendario.mes);
  const livroAtual = livroPorId(livroSelecionado);
  const progressoLivroAtual = progressoDoLivro(estado, livroSelecionado);
  const stats = professor ? estatisticasDeLeitura(estado, hoje) : null;

  // Cópia de segurança importada (lote 7): relê capítulos, planos,
  // metas e posição na hora, sem recarregar a tela na mão.
  useEffect(() => {
    const aoImportar = () => {
      const storage = armazenamentoMinhaLeituraDoAparelho();
      if (storage) {
        const relido = carregarMinhaLeitura(storage);
        setEstado(relido);
        setMetaDiariaTexto(
          relido.metaDiaria === null ? '' : String(relido.metaDiaria),
        );
      }
      setVersaoCopia((v) => v + 1);
    };
    window.addEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
    return () =>
      window.removeEventListener(EVENTO_COPIA_IMPORTADA, aoImportar);
  }, []);

  const atualizarEstado = (proximo: MinhaLeituraEstado, mensagem: string) => {
    setEstado(proximo);
    const storage = armazenamentoMinhaLeituraDoAparelho();
    const gravou = storage ? salvarMinhaLeitura(storage, proximo) : false;
    setAviso(
      gravou
        ? mensagem
        : 'Não foi possível guardar neste aparelho agora; a mudança vale só nesta tela.',
    );
  };

  const alternarCapitulo = (bookId: string, chapter: number) => {
    const ref = { bookId, chapter };
    const estavaLido = capituloEstaLido(estado, ref);
    atualizarEstado(
      alternarCapituloLido(estado, ref, hoje),
      estavaLido
        ? `${rotuloCapitulo(ref)} desmarcado.`
        : `${rotuloCapitulo(ref)} marcado como lido hoje.`,
    );
  };

  const abrirCapitulo = (bookId: string, chapter: number, verse?: number) => {
    onNavigateModule(
      'leitura-biblica',
      abrirVersiculo(bookId, chapter, verse, posicao?.edition ?? 'ARC'),
    );
  };

  const mudarMes = (delta: number) => {
    setMesCalendario((atual) => {
      const data = new Date(atual.ano, atual.mes - 1 + delta, 1);
      return { ano: data.getFullYear(), mes: data.getMonth() + 1 };
    });
  };

  const adicionarTrecho = () => {
    const livro = livroPorId(trechoLivro);
    const de = Number(trechoDe);
    const ate = Number(trechoAte);
    if (
      !livro ||
      !Number.isInteger(de) ||
      !Number.isInteger(ate) ||
      de < 1 ||
      ate < 1 ||
      de > livro.chapters ||
      ate > livro.chapters
    ) {
      setAviso(
        livro
          ? `Trecho inválido: ${livro.name} tem ${livro.chapters} capítulos.`
          : 'Trecho inválido.',
      );
      return;
    }
    setTrechosPlano((atuais) => [
      ...atuais,
      { bookId: livro.id, de: Math.min(de, ate), ate: Math.max(de, ate) },
    ]);
    setAviso('Trecho adicionado ao plano.');
  };

  const criarPlanoDaTela = () => {
    if (!nomePlano.trim()) {
      setAviso('Dê um nome ao plano antes de criar.');
      return;
    }
    if (trechosPlano.length === 0) {
      setAviso('Adicione ao menos um trecho (livro e capítulos) ao plano.');
      return;
    }
    if (professor && diasSemanaPlano.length === 0) {
      setAviso('Escolha ao menos um dia da semana para o cronograma.');
      return;
    }
    const proximo = criarPlano(estado, {
      nome: nomePlano,
      tema: professor ? temaPlano : '',
      segmentos: trechosPlano,
      capitulosPorDia: Number(capitulosPorDia) || 1,
      dataInicio: dataInicioPlano || null,
      diasSemana:
        professor && diasSemanaPlano.length < 7 ? diasSemanaPlano : null,
    });
    if (proximo === estado) {
      setAviso('Não foi possível criar o plano com esses dados.');
      return;
    }
    atualizarEstado(proximo, `Plano "${nomePlano.trim()}" criado neste aparelho.`);
    setNomePlano('');
    setTemaPlano('');
    setTrechosPlano([]);
    setDataInicioPlano('');
  };

  const salvarMetaDiaria = () => {
    const valor = Number(metaDiariaTexto);
    if (!Number.isInteger(valor) || valor < 1 || valor > 50) {
      setAviso('Meta diária inválida: informe de 1 a 50 capítulos por dia.');
      return;
    }
    atualizarEstado(
      definirMetaDiaria(estado, valor),
      `Meta diária de ${valor} ${valor === 1 ? 'capítulo' : 'capítulos'} guardada neste aparelho.`,
    );
  };

  const criarMetaDaTela = () => {
    const alvo = Number(alvoMeta);
    if (!rotuloMeta.trim() || !Number.isInteger(alvo) || alvo < 1) {
      setAviso('Meta por período inválida: informe nome e alvo em capítulos.');
      return;
    }
    const proximo = criarMetaPeriodo(estado, {
      rotulo: rotuloMeta,
      periodo: periodoMeta,
      alvo,
    });
    if (proximo === estado) {
      setAviso('Não foi possível criar a meta com esses dados.');
      return;
    }
    atualizarEstado(proximo, `Meta "${rotuloMeta.trim()}" criada neste aparelho.`);
    setRotuloMeta('');
    setAlvoMeta('');
  };

  const copiarRelatorio = async () => {
    try {
      await navigator.clipboard.writeText(
        exportarRelatorioMarkdown(estado, hoje),
      );
      setAviso('Relatório copiado.');
    } catch {
      setAviso('Não foi possível copiar aqui; baixe o relatório em .md.');
    }
  };

  const planosComProgresso = estado.planos.map((plano) => ({
    plano,
    progresso: progressoDoPlano(estado, plano),
  }));
  const planosEmAndamento = planosComProgresso.filter(
    ({ plano, progresso }) => !progresso.concluido && plano.estado !== 'arquivado',
  );
  const planosConcluidos = planosComProgresso.filter(
    ({ progresso }) => progresso.concluido,
  );
  const planosArquivados = planosComProgresso.filter(
    ({ plano, progresso }) => plano.estado === 'arquivado' && !progresso.concluido,
  );

  const cartaoPlano = (plano: PlanoLeitura) => {
    const progresso = progressoDoPlano(estado, plano);
    const cronograma =
      professor && cronogramaAberto === plano.id
        ? cronogramaDoPlano(plano, hoje)
        : null;
    const rotuloEstado = progresso.concluido
      ? 'Concluído'
      : plano.estado === 'pausado'
        ? 'Pausado'
        : plano.estado === 'arquivado'
          ? 'Arquivado'
          : 'Em andamento';
    const mudarEstado = (novo: EstadoPlano, mensagem: string) =>
      atualizarEstado(atualizarEstadoPlano(estado, plano.id, novo), mensagem);
    return (
      <li key={plano.id} className={classeCartao}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="min-w-0 text-lg font-bold text-[var(--dalet-ink)]">
            {plano.nome}
          </h4>
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--dalet-gold-700)]">
            {rotuloEstado}
          </span>
        </div>
        {plano.tema ? (
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Tema: {plano.tema}
          </p>
        ) : null}
        <p className="mt-1 break-words text-sm text-[var(--dalet-ink-muted)]">
          {rotuloTrechosPlano(plano)} · {plano.capitulosPorDia}{' '}
          {plano.capitulosPorDia === 1 ? 'capítulo' : 'capítulos'} por dia
          {plano.dataInicio
            ? ` · a partir de ${formatarDataCurta(plano.dataInicio)}`
            : ''}
          {plano.diasSemana
            ? ` · ${plano.diasSemana
                .map((d) => DIAS_SEMANA[d]?.curto ?? '')
                .join(', ')}`
            : ''}
        </p>
        <div className="mt-3 space-y-1">
          <BarraProgresso
            percentual={progresso.percentual}
            rotulo={`Progresso do plano ${plano.nome}`}
          />
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {progresso.lidos} de {progresso.total} capítulos marcados (
            {Math.round(progresso.percentual * 100)}%)
            {progresso.concluido
              ? ' — plano concluído.'
              : progresso.proximo
                ? ` · próximo: ${rotuloCapitulo(progresso.proximo)}`
                : ''}
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {!progresso.concluido && progresso.proximo ? (
            <button
              type="button"
              className={classeBotaoPrincipal}
              onClick={() =>
                abrirCapitulo(progresso.proximo!.bookId, progresso.proximo!.chapter)
              }
            >
              Retomar em {rotuloCapitulo(progresso.proximo)}
            </button>
          ) : null}
          {plano.estado === 'ativo' && !progresso.concluido ? (
            <button
              type="button"
              className={classeBotao}
              onClick={() => mudarEstado('pausado', `Plano "${plano.nome}" pausado.`)}
            >
              Pausar plano
            </button>
          ) : null}
          {plano.estado === 'pausado' ? (
            <button
              type="button"
              className={classeBotao}
              onClick={() => mudarEstado('ativo', `Plano "${plano.nome}" retomado.`)}
            >
              Retomar plano
            </button>
          ) : null}
          {plano.estado !== 'arquivado' ? (
            <button
              type="button"
              className={classeBotao}
              onClick={() =>
                mudarEstado('arquivado', `Plano "${plano.nome}" arquivado.`)
              }
            >
              Arquivar
            </button>
          ) : (
            <button
              type="button"
              className={classeBotao}
              onClick={() =>
                mudarEstado('ativo', `Plano "${plano.nome}" desarquivado.`)
              }
            >
              Desarquivar
            </button>
          )}
          {professor ? (
            <button
              type="button"
              className={classeBotao}
              aria-expanded={cronogramaAberto === plano.id}
              onClick={() =>
                setCronogramaAberto(
                  cronogramaAberto === plano.id ? null : plano.id,
                )
              }
            >
              {cronogramaAberto === plano.id ? 'Fechar cronograma' : 'Ver cronograma'}
            </button>
          ) : null}
          {confirmandoExcluirPlano === plano.id ? (
            <button
              type="button"
              className={classeBotao}
              onClick={() => {
                atualizarEstado(
                  excluirPlano(estado, plano.id),
                  `Plano "${plano.nome}" excluído. Os capítulos marcados continuam.`,
                );
                setConfirmandoExcluirPlano(null);
              }}
            >
              Confirmar excluir plano?
            </button>
          ) : (
            <button
              type="button"
              className={classeBotao}
              onClick={() => setConfirmandoExcluirPlano(plano.id)}
            >
              Excluir plano
            </button>
          )}
        </div>
        {cronograma ? (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Cronograma previsto{' '}
              {plano.dataInicio
                ? `a partir de ${formatarDataCurta(plano.dataInicio)}`
                : 'a partir de hoje (sem data de início guardada)'}
              {cronograma.length > 0
                ? `, terminando em ${formatarDataCurta(cronograma[cronograma.length - 1].data)}`
                : ''}
              . Previsão de leitura — capítulo só conta como lido quando
              você marca.
            </p>
            <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)]">
              {cronograma.slice(0, 14).map((dia) => (
                <li
                  key={dia.data}
                  className="flex flex-wrap items-baseline gap-x-3 px-3 py-2 text-sm"
                >
                  <span className="font-semibold text-[var(--dalet-ink)]">
                    {formatarDataCurta(dia.data)}
                  </span>
                  <span className="min-w-0 break-words text-[var(--dalet-ink-muted)]">
                    {dia.capitulos.map(rotuloCapitulo).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
            {cronograma.length > 14 ? (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                E mais {cronograma.length - 14} dias de leitura no cronograma.
              </p>
            ) : null}
          </div>
        ) : null}
      </li>
    );
  };

  const nomeMes = new Date(mesCalendario.ano, mesCalendario.mes - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div className="dalet-mb-revista min-w-0 space-y-8">
      <div className="space-y-4">
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          {biblia.lidos === 0
            ? 'Nenhum capítulo marcado como lido ainda neste aparelho.'
            : `${biblia.lidos} ${biblia.lidos === 1 ? 'capítulo marcado' : 'capítulos marcados'} como lidos de ${biblia.total} (${Math.round(biblia.percentual * 100)}% da Bíblia).`}{' '}
          Capítulo só conta quando você marca. Guardado só neste aparelho,
          sem conta e sem sincronização.
        </p>
        <SeletorNivelMinhaBiblioteca
          opcoes={NIVEIS_MINHA_LEITURA}
          nivel={nivel}
          fonte={fonte}
          divergentes={divergentes}
          onMudarNivel={mudarNivel}
        />
        <CopiaSegurancaMinhaBiblioteca nivel={nivel} />
        <p aria-live="polite" className="min-h-[20px] text-sm font-semibold text-[var(--dalet-olive-900)]">
          {aviso}
        </p>
      </div>

      {/* Sumário interno da página (componente único da casa):
          só seções reais do nível atual, sem repetir as abas. */}
      <SumarioRevista
rotulo="Minha leitura"
        itens={[
          { id: 'ml-continuar', rotulo: 'Continuar' },
          ...(comPlanos
            ? [
                { id: 'ml-capitulos', rotulo: 'Capítulos por livro' },
                { id: 'ml-dias', rotulo: 'Dias' },
                { id: 'ml-planos', rotulo: 'Planos' },
              ]
            : []),
          ...(professor
            ? [
                { id: 'ml-metas', rotulo: 'Metas' },
                ...(stats
                  ? [{ id: 'ml-relatorio', rotulo: 'Relatório' }]
                  : []),
              ]
            : []),
        ]}
      />

      <section id="ml-continuar" aria-label="Continuar a leitura da Bíblia" className="dalet-sumario-secao space-y-3">
        <h3 className={classeTituloSecao}>Continuar a Bíblia</h3>
        {posicao ? (
          <div className={`${classeCartao} overflow-hidden !p-0`}>
            <img
              src={capaContinuar}
              alt=""
              loading="lazy"
              className="aspect-[16/6] w-full object-cover"
              style={{ objectPosition: '50% 35%' }}
            />
            <div className="p-4">
            <p className="flex items-center gap-2 font-dalet-display text-2xl font-bold leading-snug text-[var(--dalet-ink)]">
              <DaletIcon name="book" size={20} className="text-[var(--dalet-gold-700)]" />
              {posicao.rotulo}
            </p>
            <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
              Onde você parou no Leitor ({posicao.edition}), guardado neste
              aparelho.
              {capituloEstaLido(estado, posicao)
                ? ` ${rotuloCapitulo(posicao)} já está marcado como lido${
                    dataDoCapituloLido(estado, posicao)
                      ? ` em ${formatarDataCurta(dataDoCapituloLido(estado, posicao)!)}`
                      : ''
                  }.`
                : ''}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={classeBotaoPrincipal}
                onClick={() =>
                  abrirCapitulo(posicao.bookId, posicao.chapter, posicao.verse ?? undefined)
                }
              >
                Continuar no Leitor
              </button>
              <button
                type="button"
                className={classeBotao}
                aria-pressed={capituloEstaLido(estado, posicao)}
                onClick={() => alternarCapitulo(posicao.bookId, posicao.chapter)}
              >
                {capituloEstaLido(estado, posicao)
                  ? `Desmarcar ${rotuloCapitulo(posicao)}`
                  : `Marcar ${rotuloCapitulo(posicao)} como lido`}
              </button>
            </div>
            </div>
          </div>
        ) : (
          <div className={classeCartao}>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Nenhuma posição do Leitor guardada ainda neste aparelho. Abra o
              Leitor e leia um capítulo: a posição fica guardada aqui para
              continuar de onde parou.
            </p>
            <button
              type="button"
              className={`${classeBotaoPrincipal} mt-3`}
              onClick={() => onNavigateModule('leitura-biblica')}
            >
              Abrir o Leitor
            </button>
          </div>
        )}
        <div className="space-y-1">
          <BarraProgresso
            percentual={biblia.percentual}
            rotulo="Capítulos da Bíblia marcados como lidos"
          />
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {biblia.lidos} de {biblia.total} capítulos marcados ·{' '}
            {biblia.livrosCompletos}{' '}
            {biblia.livrosCompletos === 1 ? 'livro completo' : 'livros completos'} ·{' '}
            {biblia.livrosComecados}{' '}
            {biblia.livrosComecados === 1 ? 'livro começado' : 'livros começados'}
          </p>
        </div>
      </section>

      {leiturasBiblioteca}

      {comPlanos ? (
        <section id="ml-capitulos" aria-label="Capítulos lidos por livro" className="dalet-sumario-secao space-y-3">
          <h3 className={classeTituloSecao}>Capítulos por livro</h3>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Toque num capítulo para marcar como lido hoje; toque de novo para
            desmarcar. Só a sua marcação conta.
          </p>
          <div className="max-w-sm">
            <label
              htmlFor="ml-livro"
              className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
            >
              Livro
            </label>
            <select
              id="ml-livro"
              value={livroSelecionado}
              onChange={(e) => setLivroSelecionado(e.target.value)}
              className={classeCampo}
            >
              {BIBLICAL_BOOKS.map((livro) => (
                <option key={livro.id} value={livro.id}>
                  {livro.name} ({livro.chapters} capítulos)
                </option>
              ))}
            </select>
          </div>
          {livroAtual && progressoLivroAtual ? (
            <>
              <div className="space-y-1">
                <BarraProgresso
                  percentual={progressoLivroAtual.percentual}
                  rotulo={`Progresso de ${livroAtual.name}`}
                />
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  {livroAtual.name}: {progressoLivroAtual.lidos} de{' '}
                  {progressoLivroAtual.total} capítulos marcados (
                  {Math.round(progressoLivroAtual.percentual * 100)}%)
                  {progressoLivroAtual.completo ? ' — livro completo.' : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: livroAtual.chapters }, (_, i) => i + 1).map(
                  (chapter) => {
                    const ref = { bookId: livroAtual.id, chapter };
                    const lido = capituloEstaLido(estado, ref);
                    const data = dataDoCapituloLido(estado, ref);
                    return (
                      <button
                        key={chapter}
                        type="button"
                        aria-pressed={lido}
                        aria-label={`${rotuloCapitulo(ref)}${lido ? `, marcado como lido${data ? ` em ${formatarDataCurta(data)}` : ''}` : ', não marcado'}`}
                        title={
                          lido && data
                            ? `Marcado em ${formatarDataCurta(data)}`
                            : undefined
                        }
                        onClick={() => alternarCapitulo(livroAtual.id, chapter)}
                        className={`min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border px-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                          lido
                            ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                            : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
                        }`}
                      >
                        {chapter}
                      </button>
                    );
                  },
                )}
              </div>
            </>
          ) : null}
        </section>
      ) : null}

      {comPlanos ? (
        <section id="ml-dias" aria-label="Calendário e meta diária" className="dalet-sumario-secao space-y-4">
          <h3 className={classeTituloSecao}>Dias de leitura</h3>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {sequencias.diasComLeitura === 0
              ? 'Nenhum dia com leitura marcada ainda.'
              : `Sequência atual: ${sequencias.atual} ${sequencias.atual === 1 ? 'dia' : 'dias'} · maior sequência: ${sequencias.maior} ${sequencias.maior === 1 ? 'dia' : 'dias'} · ${sequencias.diasComLeitura} ${sequencias.diasComLeitura === 1 ? 'dia' : 'dias'} com leitura marcada.`}
          </p>
          <div className={classeCartao}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                className={classeBotao}
                onClick={() => mudarMes(-1)}
                aria-label="Mês anterior"
              >
                <DaletIcon name="chevron-left" size={18} /> Anterior
              </button>
              <p className="text-base font-bold capitalize text-[var(--dalet-ink)]">
                {nomeMes}
              </p>
              <button
                type="button"
                className={classeBotao}
                onClick={() => mudarMes(1)}
                aria-label="Próximo mês"
              >
                Próximo <DaletIcon name="chevron-right" size={18} />
              </button>
            </div>
            <p className="mt-2 text-sm text-[var(--dalet-ink-muted)]">
              {calendario.totalCapitulos}{' '}
              {calendario.totalCapitulos === 1 ? 'capítulo marcado' : 'capítulos marcados'}{' '}
              em {calendario.diasComLeitura}{' '}
              {calendario.diasComLeitura === 1 ? 'dia' : 'dias'} deste mês.
            </p>
            <div className="mt-3 grid grid-cols-7 gap-1 text-center" aria-label={`Calendário de ${nomeMes}`}>
              {DIAS_SEMANA.map((dia) => (
                <span
                  key={dia.valor}
                  className="py-1 text-xs font-bold text-[var(--dalet-ink-subtle)]"
                >
                  {dia.curto}
                </span>
              ))}
              {Array.from({ length: calendario.primeiroDiaSemana }, (_, i) => (
                <span key={`vazio-${i}`} aria-hidden="true" />
              ))}
              {calendario.dias.map((dia) => (
                <span
                  key={dia.data}
                  aria-label={`${formatarDataCurta(dia.data)}: ${dia.capitulos} ${dia.capitulos === 1 ? 'capítulo marcado' : 'capítulos marcados'}`}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg text-sm ${
                    dia.capitulos > 0
                      ? 'bg-[var(--dalet-olive-900)] font-bold text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)]'
                  } ${dia.data === hoje ? 'ring-2 ring-[var(--dalet-gold-600)]' : ''}`}
                >
                  <span>{dia.dia}</span>
                  {dia.capitulos > 0 ? (
                    <span className="text-[11px] leading-tight">
                      {dia.capitulos} cap.
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
          <div className={classeCartao}>
            <h4 className="text-base font-bold text-[var(--dalet-ink)]">
              Meta diária
            </h4>
            {metaHoje ? (
              <div className="mt-2 space-y-1">
                <BarraProgresso
                  percentual={metaHoje.percentual}
                  rotulo="Meta diária de capítulos"
                />
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  Hoje: {metaHoje.feitos} de {metaHoje.alvo} capítulos marcados
                  {metaHoje.cumprida ? ' — meta cumprida.' : '.'}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                Sem meta diária. Se quiser, escolha quantos capítulos por dia.
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <div className="w-40">
                <label
                  htmlFor="ml-meta-diaria"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Capítulos por dia
                </label>
                <input
                  id="ml-meta-diaria"
                  type="number"
                  min={1}
                  max={50}
                  inputMode="numeric"
                  value={metaDiariaTexto}
                  onChange={(e) => setMetaDiariaTexto(e.target.value)}
                  className={classeCampo}
                />
              </div>
              <button type="button" className={classeBotao} onClick={salvarMetaDiaria}>
                Salvar meta
              </button>
              {estado.metaDiaria !== null ? (
                <button
                  type="button"
                  className={classeBotao}
                  onClick={() => {
                    atualizarEstado(definirMetaDiaria(estado, null), 'Meta diária retirada.');
                    setMetaDiariaTexto('');
                  }}
                >
                  Tirar meta
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {comPlanos ? (
        <section id="ml-planos" aria-label="Planos de leitura" className="dalet-sumario-secao space-y-4">
          <h3 className={classeTituloSecao}>Planos de leitura</h3>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            Planos criados por você, guardados neste aparelho.
            {professor
              ? ' No Professor você mantém vários planos ao mesmo tempo, com tema, dias da semana e cronograma.'
              : ''}{' '}
            Capítulo marcado conta no plano; capítulo sem marcação, não.
          </p>
          {estado.planos.length === 0 ? (
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Nenhum plano ainda. Crie o primeiro abaixo, com os trechos que
              você escolher.
            </p>
          ) : null}
          {planosEmAndamento.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[var(--dalet-ink)]">
                Em andamento ({planosEmAndamento.length})
              </h4>
              <ul className="space-y-3">
                {planosEmAndamento.map(({ plano }) => cartaoPlano(plano))}
              </ul>
            </div>
          ) : null}
          {planosConcluidos.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[var(--dalet-ink)]">
                Concluídos ({planosConcluidos.length})
              </h4>
              <ul className="space-y-3">
                {planosConcluidos.map(({ plano }) => cartaoPlano(plano))}
              </ul>
            </div>
          ) : null}
          {planosArquivados.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[var(--dalet-ink)]">
                Arquivados ({planosArquivados.length})
              </h4>
              <ul className="space-y-3">
                {planosArquivados.map(({ plano }) => cartaoPlano(plano))}
              </ul>
            </div>
          ) : null}

          <div className={classeCartao}>
            <h4 className="text-base font-bold text-[var(--dalet-ink)]">
              Criar plano
            </h4>
            <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ml-plano-nome"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Nome do plano
                </label>
                <input
                  id="ml-plano-nome"
                  type="text"
                  value={nomePlano}
                  onChange={(e) => setNomePlano(e.target.value)}
                  placeholder="Ex.: Evangelhos em um mês"
                  className={classeCampo}
                />
              </div>
              {professor ? (
                <div>
                  <label
                    htmlFor="ml-plano-tema"
                    className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                  >
                    Tema do plano
                  </label>
                  <input
                    id="ml-plano-tema"
                    type="text"
                    value={temaPlano}
                    onChange={(e) => setTemaPlano(e.target.value)}
                    placeholder="Ex.: Fé, oração, vida de Jesus"
                    className={classeCampo}
                  />
                </div>
              ) : null}
              <div>
                <label
                  htmlFor="ml-plano-livro"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Livro do trecho
                </label>
                <select
                  id="ml-plano-livro"
                  value={trechoLivro}
                  onChange={(e) => setTrechoLivro(e.target.value)}
                  className={classeCampo}
                >
                  {BIBLICAL_BOOKS.map((livro) => (
                    <option key={livro.id} value={livro.id}>
                      {livro.name} ({livro.chapters} capítulos)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="ml-plano-de"
                    className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                  >
                    Capítulo inicial
                  </label>
                  <input
                    id="ml-plano-de"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={trechoDe}
                    onChange={(e) => setTrechoDe(e.target.value)}
                    className={classeCampo}
                  />
                </div>
                <div>
                  <label
                    htmlFor="ml-plano-ate"
                    className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                  >
                    Capítulo final
                  </label>
                  <input
                    id="ml-plano-ate"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={trechoAte}
                    onChange={(e) => setTrechoAte(e.target.value)}
                    className={classeCampo}
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              className={`${classeBotao} mt-3`}
              onClick={adicionarTrecho}
            >
              Adicionar trecho
            </button>
            {trechosPlano.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {trechosPlano.map((trecho, indice) => (
                  <li
                    key={`${trecho.bookId}-${trecho.de}-${trecho.ate}-${indice}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--dalet-border)] px-3 py-2 text-sm"
                  >
                    <span className="font-semibold text-[var(--dalet-ink)]">
                      {rotuloTrechosPlano({
                        id: '',
                        nome: '',
                        tema: '',
                        segmentos: [trecho],
                        capitulosPorDia: 1,
                        dataInicio: null,
                        diasSemana: null,
                        estado: 'ativo',
                        criadoEm: '',
                      })}
                    </span>
                    <button
                      type="button"
                      className={classeBotao}
                      onClick={() =>
                        setTrechosPlano((atuais) =>
                          atuais.filter((_, i) => i !== indice),
                        )
                      }
                    >
                      Tirar trecho
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[var(--dalet-ink-muted)]">
                Nenhum trecho adicionado ainda.
              </p>
            )}
            <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ml-plano-ritmo"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Capítulos por dia
                </label>
                <input
                  id="ml-plano-ritmo"
                  type="number"
                  min={1}
                  max={50}
                  inputMode="numeric"
                  value={capitulosPorDia}
                  onChange={(e) => setCapitulosPorDia(e.target.value)}
                  className={classeCampo}
                />
              </div>
              <div>
                <label
                  htmlFor="ml-plano-inicio"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Data de início (se quiser)
                </label>
                <input
                  id="ml-plano-inicio"
                  type="date"
                  value={dataInicioPlano}
                  onChange={(e) => setDataInicioPlano(e.target.value)}
                  className={classeCampo}
                />
              </div>
            </div>
            {professor ? (
              <fieldset className="mt-3">
                <legend className="mb-1 text-sm font-semibold text-[var(--dalet-ink)]">
                  Dias da semana do cronograma
                </legend>
                <div className="flex flex-wrap gap-2">
                  {DIAS_SEMANA.map((dia) => {
                    const marcado = diasSemanaPlano.includes(dia.valor);
                    return (
                      <button
                        key={dia.valor}
                        type="button"
                        aria-pressed={marcado}
                        aria-label={dia.rotulo}
                        onClick={() =>
                          setDiasSemanaPlano((atuais) =>
                            marcado
                              ? atuais.filter((d) => d !== dia.valor)
                              : [...atuais, dia.valor].sort((a, b) => a - b),
                          )
                        }
                        className={`min-h-[48px] min-w-[56px] cursor-pointer rounded-full border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                          marcado
                            ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                            : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'
                        }`}
                      >
                        {dia.curto}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}
            <button
              type="button"
              className={`${classeBotaoPrincipal} mt-4`}
              onClick={criarPlanoDaTela}
            >
              Criar plano
            </button>
          </div>
        </section>
      ) : null}

      {professor ? (
        <section id="ml-metas" aria-label="Metas por período" className="dalet-sumario-secao space-y-4">
          <h3 className={classeTituloSecao}>Metas por período</h3>
          {estado.metasPeriodo.length === 0 ? (
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              Nenhuma meta por período ainda. Crie uma meta para a semana ou
              para o mês; o progresso vem só das suas marcações.
            </p>
          ) : (
            <ul className="space-y-3">
              {estado.metasPeriodo.map((meta) => {
                const progresso = progressoMetaPeriodo(estado, meta, hoje);
                return (
                  <li key={meta.id} className={classeCartao}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="min-w-0 text-base font-bold text-[var(--dalet-ink)]">
                        {meta.rotulo}
                      </h4>
                      <span className="text-xs font-bold uppercase tracking-wide text-[var(--dalet-gold-700)]">
                        {meta.periodo === 'semana' ? 'Semana' : 'Mês'}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1">
                      <BarraProgresso
                        percentual={progresso.percentual}
                        rotulo={`Progresso da meta ${meta.rotulo}`}
                      />
                      <p className="text-sm text-[var(--dalet-ink-muted)]">
                        {formatarDataCurta(progresso.de)} a{' '}
                        {formatarDataCurta(progresso.ate)}: {progresso.feitos} de{' '}
                        {progresso.alvo} capítulos marcados
                        {progresso.cumprida ? ' — meta cumprida.' : '.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`${classeBotao} mt-3`}
                      onClick={() =>
                        atualizarEstado(
                          excluirMetaPeriodo(estado, meta.id),
                          `Meta "${meta.rotulo}" excluída.`,
                        )
                      }
                    >
                      Excluir meta
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className={classeCartao}>
            <h4 className="text-base font-bold text-[var(--dalet-ink)]">
              Criar meta por período
            </h4>
            <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="ml-meta-rotulo"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Nome da meta
                </label>
                <input
                  id="ml-meta-rotulo"
                  type="text"
                  value={rotuloMeta}
                  onChange={(e) => setRotuloMeta(e.target.value)}
                  placeholder="Ex.: Ritmo da turma"
                  className={classeCampo}
                />
              </div>
              <div>
                <label
                  htmlFor="ml-meta-periodo"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Período
                </label>
                <select
                  id="ml-meta-periodo"
                  value={periodoMeta}
                  onChange={(e) => setPeriodoMeta(e.target.value as PeriodoMeta)}
                  className={classeCampo}
                >
                  <option value="semana">Semana (segunda a domingo)</option>
                  <option value="mes">Mês</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="ml-meta-alvo"
                  className="mb-1 block text-sm font-semibold text-[var(--dalet-ink)]"
                >
                  Alvo em capítulos
                </label>
                <input
                  id="ml-meta-alvo"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={alvoMeta}
                  onChange={(e) => setAlvoMeta(e.target.value)}
                  className={classeCampo}
                />
              </div>
            </div>
            <button
              type="button"
              className={`${classeBotaoPrincipal} mt-3`}
              onClick={criarMetaDaTela}
            >
              Criar meta
            </button>
          </div>
        </section>
      ) : null}

      {professor && stats ? (
        <section id="ml-relatorio" aria-label="Relatório e estatísticas" className="dalet-sumario-secao space-y-4">
          <h3 className={classeTituloSecao}>Relatório e estatísticas</h3>
          <div className={classeCartao}>
            <ul className="space-y-1 text-sm text-[var(--dalet-ink-muted)]">
              <li>
                Capítulos marcados: {stats.capitulosLidos} de{' '}
                {stats.totalCapitulosBiblia} (
                {Math.round(stats.percentualBiblia * 100)}% da Bíblia)
              </li>
              <li>
                Livros completos: {stats.livrosCompletos} · começados:{' '}
                {stats.livrosComecados}
              </li>
              <li>
                Dias com leitura marcada: {stats.diasComLeitura} · sequência
                atual: {stats.sequenciaAtual}{' '}
                {stats.sequenciaAtual === 1 ? 'dia' : 'dias'} · maior:{' '}
                {stats.maiorSequencia}{' '}
                {stats.maiorSequencia === 1 ? 'dia' : 'dias'}
              </li>
              <li>
                Marcados hoje: {stats.capitulosHoje} · nesta semana:{' '}
                {stats.capitulosSemana} · neste mês: {stats.capitulosMes}
              </li>
              <li>
                Planos: {stats.planosAtivos} em andamento,{' '}
                {stats.planosPausados} pausados, {stats.planosArquivados}{' '}
                arquivados, {stats.planosConcluidos} concluídos
              </li>
              {stats.ultimoDiaLido ? (
                <li>
                  Último dia com marcação: {formatarDataCurta(stats.ultimoDiaLido)}
                </li>
              ) : null}
            </ul>
            {stats.porLivro.length > 0 ? (
              <div className="mt-3">
                <h4 className="text-sm font-bold text-[var(--dalet-ink)]">
                  Progresso por livro
                </h4>
                <ul className="mt-1 space-y-1 text-sm text-[var(--dalet-ink-muted)]">
                  {stats.porLivro.map((livro) => (
                    <li key={livro.bookId}>
                      {livro.nome}: {livro.lidos} de {livro.total} capítulos (
                      {Math.round(livro.percentual * 100)}%)
                      {livro.completo ? ' — completo' : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--dalet-ink-muted)]">
                Nenhum capítulo marcado ainda: o relatório nasce vazio, sem
                número inventado.
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className={classeBotao}
                onClick={() => {
                  baixarArquivo(
                    'minha-leitura-dalet.md',
                    exportarRelatorioMarkdown(estado, hoje),
                    'text/markdown',
                  );
                  setAviso('Relatório baixado em .md.');
                }}
              >
                Baixar relatório .md
              </button>
              <button
                type="button"
                className={classeBotao}
                onClick={() => {
                  baixarArquivo(
                    'minha-leitura-dalet.json',
                    exportarRelatorioJSON(estado, hoje),
                    'application/json',
                  );
                  setAviso('Relatório baixado em .json.');
                }}
              >
                Baixar dados .json
              </button>
              <button type="button" className={classeBotao} onClick={copiarRelatorio}>
                Copiar relatório
              </button>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
