import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePersistedState } from '../core/usePersistedState';
import { NavegacaoEditorialRevista } from '../components/NavegacaoEditorialRevista';
import {
  consumirRetornoRevista,
  guardarEstadoRevista,
  rolarParaPontoExatoRevista,
} from '../components/retornoRevista';
import {
  LETRAS_NOMES,
  NOMES_AMOSTRA,
  ROTULO_TIPO_NOME,
  buscarNomes,
  letraDoVerbete,
  type ReferenciaNome,
  type TipoNome,
  type VerbeteNome,
  type VinculoNome,
} from './nomesData';

/**
 * DALET | NOMES — Dicionário de Nomes Bíblicos (lote 1, 21 dez 2026).
 * Revista no padrão das Genealogias: capa editorial, sumário,
 * índice A–Z, busca com ou sem acento, filtro por tipo e verbete
 * com significado traduzido (selo de IA não revisada), original e
 * Strong quando confirmados, referências clicáveis na mesma janela
 * flutuante das outras revistas e vínculo para Personagens, Povos,
 * Genealogias ou Atlas sem duplicar o conteúdo deles.
 *
 * Cobertura honesta na própria tela: amostra de verbetes da fonte
 * de Hitchcock (1869/1874, domínio público, mais de 2.500 nomes),
 * não o dicionário inteiro.
 */

export interface NomesHostBridge {
  openVerse: (referencia: ReferenciaNome, nome: string) => void;
  openStrong: (code: string) => void;
  openVinculo: (vinculo: VinculoNome) => void;
}

const CHAVE_ESTADO = 'dalet-nomes-estado-v1';
type FiltroTipo = TipoNome | 'todos';

function textoSalvo(
  estado: Record<string, unknown> | undefined,
  chave: string,
): string | null {
  const valor = estado?.[chave];
  return typeof valor === 'string' ? valor : null;
}

export function NomesWorkspaceView({
  hostBridge,
  initialNomeId,
  destinoRequestNonce,
}: {
  hostBridge: NomesHostBridge;
  /** Pedido da busca universal: abrir o verbete exato. */
  initialNomeId?: string | null;
  destinoRequestNonce?: number;
}) {
  const [letra, setLetra] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState<FiltroTipo>('todos');
  const [abertoId, setAbertoId] = useState<string | null>(null);
  // Opção do usuário: mostrar também o significado como está na
  // fonte (inglês). Fica salva neste aparelho (regra de 17 dez 2026).
  const [mostrarFonte, setMostrarFonte] = usePersistedState<boolean>(
    'dalet-nomes-mostrar-fonte-v1',
    false,
    (raw) => (typeof raw === 'boolean' ? raw : undefined),
  );
  const retornoTratadoRef = useRef(false);

  useEffect(() => {
    guardarEstadoRevista(CHAVE_ESTADO, { letra, busca, tipo, abertoId });
  }, [letra, busca, tipo, abertoId]);

  // Retorno do Leitor: restaura letra, busca, filtro, verbete e rolagem.
  useEffect(() => {
    if (retornoTratadoRef.current) return;
    retornoTratadoRef.current = true;
    const retorno = consumirRetornoRevista('dicionario-nomes');
    if (!retorno) return;
    const estado = retorno.estado;
    setLetra(textoSalvo(estado, 'letra'));
    setBusca(textoSalvo(estado, 'busca') ?? '');
    const tipoSalvo = textoSalvo(estado, 'tipo');
    if (
      tipoSalvo === 'todos' ||
      tipoSalvo === 'pessoa' ||
      tipoSalvo === 'lugar' ||
      tipoSalvo === 'povo' ||
      tipoSalvo === 'outro'
    ) {
      setTipo(tipoSalvo);
    }
    setAbertoId(textoSalvo(estado, 'abertoId'));
    rolarParaPontoExatoRevista(retorno.scrollTop);
    // Só na abertura da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Busca universal: abre o verbete pedido, na letra dele.
  useEffect(() => {
    if (!initialNomeId) return;
    const verbete = NOMES_AMOSTRA.find((item) => item.id === initialNomeId);
    if (!verbete) return;
    setLetra(letraDoVerbete(verbete));
    setBusca('');
    setTipo('todos');
    setAbertoId(verbete.id);
  }, [initialNomeId, destinoRequestNonce]);

  const contagemPorLetra = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const verbete of NOMES_AMOSTRA) {
      const l = letraDoVerbete(verbete);
      mapa.set(l, (mapa.get(l) ?? 0) + 1);
    }
    return mapa;
  }, []);

  const resultados = useMemo(() => {
    let lista = buscarNomes(busca);
    if (letra) lista = lista.filter((verbete) => letraDoVerbete(verbete) === letra);
    if (tipo !== 'todos') lista = lista.filter((verbete) => verbete.tipo === tipo);
    return [...lista].sort((a, b) => a.nomePt.localeCompare(b.nomePt, 'pt-BR'));
  }, [busca, letra, tipo]);

  const secoes = useMemo(
    () => [
      { id: 'nomes-capa', titulo: 'Capa e fonte' },
      { id: 'nomes-indice', titulo: 'Índice A–Z e busca' },
      { id: 'nomes-verbetes', titulo: 'Verbetes' },
      { id: 'nomes-fonte', titulo: 'Fonte, cobertura e limites' },
    ],
    [],
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <NavegacaoEditorialRevista
        rotulo="DALET | NOMES"
        sumarioId="nomes-sumario"
        secoes={secoes}
        moduleId="dicionario-nomes"
        capturarEstado={() => ({ letra, busca, tipo, abertoId })}
        restaurarEstado={(estado) => {
          setLetra(textoSalvo(estado, 'letra'));
          setBusca(textoSalvo(estado, 'busca') ?? '');
          setAbertoId(textoSalvo(estado, 'abertoId'));
        }}
      />

      <header
        id="nomes-capa"
        className="overflow-hidden rounded-3xl border border-[#A6843E]/40 bg-gradient-to-br from-[#2E3B2A] via-[#3E4F35] to-[#5B6B45] px-5 py-8 text-[#F5EFE0] sm:px-10 sm:py-12"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#DFB85C]">
          DALET | NOMES
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
          Dicionário de Nomes Bíblicos
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E8E0C8] sm:text-base">
          O significado dos nomes de pessoas, lugares e povos da Bíblia, a
          partir do dicionário de Roswell D. Hitchcock (1869/1874), em
          domínio público. Cada nome que a Escritura registra carrega uma
          palavra — aqui você lê o que ela quer dizer e volta ao texto.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-white/10 px-3 py-1.5">
            {NOMES_AMOSTRA.length} verbetes nesta edição
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">
            {contagemPorLetra.size} letras com verbete
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">
            Fonte com mais de 2.500 nomes
          </span>
          <span className="rounded-full bg-[#FFF3D6] px-3 py-1.5 text-[#8A6D2F]">
            Tradução por IA, não revisada
          </span>
        </div>
      </header>

      <section
        id="nomes-indice"
        className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6"
      >
        <h2 className="text-lg font-bold text-[var(--dalet-ink)]">
          Índice A–Z e busca
        </h2>
        <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
          Busque com ou sem acento — “joao”, “João” e o nome na fonte
          encontram o mesmo verbete.
        </p>

        <div className="relative mt-4">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dalet-ink-muted)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar nome ou significado…"
            aria-label="Buscar nome ou significado"
            className="w-full rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-bg)] py-3 pl-11 pr-11 text-base text-[var(--dalet-ink)] outline-none focus:border-[#A6843E]"
          />
          {busca ? (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--dalet-ink-muted)]"
            >
              <X size={18} />
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Letras de A a Z">
          <button
            type="button"
            onClick={() => setLetra(null)}
            aria-pressed={letra === null}
            className={`rounded-full px-3 py-1.5 text-sm font-bold ${
              letra === null
                ? 'bg-[#3E4F35] text-[#F5EFE0]'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink)]'
            }`}
          >
            Todas
          </button>
          {LETRAS_NOMES.map((l) => {
            const total = contagemPorLetra.get(l) ?? 0;
            return (
              <button
                key={l}
                type="button"
                onClick={() => setLetra(letra === l ? null : l)}
                aria-pressed={letra === l}
                aria-label={`Letra ${l}, ${total} verbete${total === 1 ? '' : 's'} nesta edição`}
                className={`rounded-full px-2.5 py-1.5 text-sm font-bold ${
                  letra === l
                    ? 'bg-[#3E4F35] text-[#F5EFE0]'
                    : total === 0
                      ? 'border border-dashed border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] opacity-60'
                      : 'border border-[var(--dalet-border)] text-[var(--dalet-ink)]'
                }`}
              >
                {l}
                {total > 0 ? <span className="ml-1 text-[10px]">{total}</span> : null}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Tipo de nome">
          {(['todos', 'pessoa', 'lugar', 'povo', 'outro'] as FiltroTipo[]).map(
            (opcao) => (
              <button
                key={opcao}
                type="button"
                onClick={() => setTipo(opcao)}
                aria-pressed={tipo === opcao}
                className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                  tipo === opcao
                    ? 'bg-[#A6843E] text-white'
                    : 'border border-[var(--dalet-border)] text-[var(--dalet-ink)]'
                }`}
              >
                {opcao === 'todos' ? 'Todos os tipos' : ROTULO_TIPO_NOME[opcao]}
              </button>
            ),
          )}
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--dalet-ink)]">
            <input
              type="checkbox"
              checked={mostrarFonte}
              onChange={(evento) => setMostrarFonte(evento.target.checked)}
              className="h-4 w-4 accent-[#3E4F35]"
            />
            Mostrar significado na fonte (inglês)
          </label>
        </div>
      </section>

      <section id="nomes-verbetes" aria-live="polite">
        <p className="mb-3 text-sm font-semibold text-[var(--dalet-ink-muted)]">
          {resultados.length} verbete{resultados.length === 1 ? '' : 's'}
          {letra ? ` na letra ${letra}` : ''}
          {busca ? ` para “${busca}”` : ''}
        </p>
        {resultados.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 text-center text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Nenhum verbete nesta edição para esse recorte. O dicionário
            completo da fonte tem mais de 2.500 nomes; esta edição traz{' '}
            {NOMES_AMOSTRA.length} deles, e os demais entram em edições
            seguintes, letra a letra.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {resultados.map((verbete) => (
              <CartaoVerbete
                key={verbete.id}
                verbete={verbete}
                aberto={abertoId === verbete.id}
                mostrarFonte={mostrarFonte}
                onAlternar={() =>
                  setAbertoId(abertoId === verbete.id ? null : verbete.id)
                }
                hostBridge={hostBridge}
              />
            ))}
          </div>
        )}
      </section>

      <section
        id="nomes-fonte"
        className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-sm leading-relaxed text-[var(--dalet-ink-muted)] sm:p-6"
      >
        <h2 className="text-lg font-bold text-[var(--dalet-ink)]">
          Fonte, cobertura e limites
        </h2>
        <p className="mt-2">
          Fonte: Roswell D. Hitchcock, “An Interpreting Dictionary of
          Scripture Proper Names”, em{' '}
          <em>Hitchcock&apos;s New and Complete Analysis of the Holy Bible</em>{' '}
          (Nova York: A. J. Johnson, 1874, c.1869, pp. 1104–1113). Texto
          eletrônico da Christian Classics Ethereal Library, declarado em
          domínio público na própria fonte. A fonte reúne mais de 2.500
          nomes e avisa que alguns nomes hebraicos de significado incerto
          ficaram de fora dela.
        </p>
        <p className="mt-2">
          Esta edição traz {NOMES_AMOSTRA.length} verbetes verificados em{' '}
          {contagemPorLetra.size} letras, de A a Z — K, W, X e Y ainda não
          têm verbete em português nesta edição — ainda não é o dicionário inteiro. O significado em português
          é tradução por IA, não revisada; o original hebraico ou grego e o
          número Strong só aparecem onde a correspondência é segura, e a
          contagem de ocorrências fica no verbete Strong, medido na base do
          aplicativo. Onde a etimologia é debatida, o cartão declara.
        </p>
        <p className="mt-2">
          Para ir além do significado: a ficha da pessoa está em
          Personagens, a linhagem em Genealogias, o povo em Povos e o lugar
          no Atlas — cada cartão aponta para lá quando o destino já existe,
          sem repetir o conteúdo.
        </p>
      </section>
    </div>
  );
}

function CartaoVerbete({
  verbete,
  aberto,
  mostrarFonte,
  onAlternar,
  hostBridge,
}: {
  verbete: VerbeteNome;
  aberto: boolean;
  mostrarFonte: boolean;
  onAlternar: () => void;
  hostBridge: NomesHostBridge;
}) {
  return (
    <article className="flex flex-col rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-bold text-[var(--dalet-ink)]">
          {verbete.nomePt}
        </h3>
        <span className="shrink-0 rounded-full bg-[#EEF2E6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#3E4F35] dark:bg-[#22301E] dark:text-[#B9CBA6]">
          {ROTULO_TIPO_NOME[verbete.tipo]}
        </span>
      </div>
      {verbete.original ? (
        <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
          <span dir="auto" className="text-base font-semibold text-[var(--dalet-ink)]">
            {verbete.original}
          </span>
          {verbete.transliteracao ? ` · ${verbete.transliteracao}` : ''}
          {verbete.strong ? ` · Strong ${verbete.strong}` : ''}
        </p>
      ) : null}
      <p className="mt-2 text-[15px] font-semibold leading-relaxed text-[var(--dalet-ink)]">
        “{verbete.significadoPt}”
      </p>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A6D2F] dark:text-[#DFB85C]">
        Tradução por IA, não revisada
      </p>
      {mostrarFonte ? (
        <p className="mt-2 text-sm italic leading-relaxed text-[var(--dalet-ink-muted)]">
          {verbete.nomeFonte}: “{verbete.significadoFonte}” — Hitchcock,
          1869/1874.
        </p>
      ) : null}
      {verbete.incerteza ? (
        <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          {verbete.incerteza}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onAlternar}
        aria-expanded={aberto}
        className="mt-3 self-start rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
      >
        {aberto ? 'Fechar referências' : 'Ver no texto'}
      </button>

      {aberto ? (
        <div className="mt-3 space-y-3 border-t border-[var(--dalet-border)] pt-3">
          <div className="flex flex-wrap gap-1.5">
            {verbete.referencias.map((referencia) => (
              <button
                key={referencia.rotulo}
                type="button"
                onClick={() => hostBridge.openVerse(referencia, verbete.nomePt)}
                className="rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
              >
                {referencia.rotulo}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {verbete.strong ? (
              <button
                type="button"
                onClick={() => hostBridge.openStrong(verbete.strong as string)}
                className="rounded-full bg-[#3E4F35] px-3.5 py-1.5 text-xs font-bold text-[#F5EFE0]"
              >
                Verbete Strong {verbete.strong} e ocorrências
              </button>
            ) : null}
            {verbete.vinculo ? (
              <button
                type="button"
                onClick={() => hostBridge.openVinculo(verbete.vinculo as VinculoNome)}
                className="rounded-full border border-[var(--dalet-border)] px-3.5 py-1.5 text-xs font-bold text-[var(--dalet-ink)]"
              >
                {verbete.vinculo.rotulo}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}
