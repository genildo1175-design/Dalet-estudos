import {
  Suspense, lazy, useEffect, useMemo, useRef, useState,
} from 'react';
import {
  BookOpen, Check, Flame, Heart, NotebookPen, Pause, Play,
  Sparkles, Sprout, Sun,
} from 'lucide-react';
import type { DaletModuleProps } from '../types/navigation';
import {
  abrirDevocional, abrirVersiculo,
} from '../core/destinos';
import {
  EXTRA_INTERCESSAO_POR,
  rotuloRefDevocional,
  type AbaCentralOracao,
  type RefDevocional,
} from '../core/integracaoDevocionalOracao';
import {
  carregarCaderno, gravarEntradaNaBase, salvarCaderno,
  type CadernoBase, type CadernoEntrada,
} from '../core/cadernoBase';
import { useModoApp } from '../core/modoApp';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  diarioDeOracao, gratidaoDeHoje, gratidoes, intercessoesAbertas,
  marcarPedidoRespondido, naturezaDaEntrada, novaEntradaOracao,
  origemDevocionalDaEntrada, pedidosAbertos, pedidosRespondidos,
  resumoOracao, testemunhoDePedido, testemunhos,
  type NaturezaOracao,
} from '../oracao/consultasOracao';
import { guardarRetornoRevista } from '../components/retornoRevista';
import { FundoMusical } from '../player/FundoMusical';
import { getBiblicalTextService } from '../services/biblicalTextService';
import { propsPrecarga } from '../ui/precargaModulo';

// Editor do Caderno sob demanda: a Central abre leve e só baixa
// o editor quando a pessoa vai escrever — sem editor paralelo.
const CadernoEditor = lazy(() => import('../components/caderno/CadernoEditor'));

/**
 * DALET | CENTRAL DE ORAÇÃO — preparado localmente em
 * 28 dez 2026, decisão de Genildo. Módulo isolado e preguiçoso,
 * nos dois modos, categoria própria no menu. É uma visão sobre
 * o Caderno existente: pedidos, intercessão, diário, testemunhos
 * e gratidão moram na base única do Caderno, neste aparelho —
 * sem banco, editor, favoritos ou histórico paralelos. Liga ao
 * Devocional e ao Leitor só por referência (id), sem copiar
 * conteúdo. Texto privado de pedido e diário nunca vai para IA,
 * busca ou servidor. Experiência sem culpa, competição ou
 * pressão: continuidade, memória e gratidão.
 */

const ABAS: { id: AbaCentralOracao; rotulo: string }[] = [
  { id: 'orar-agora', rotulo: 'Orar agora' },
  { id: 'pedidos', rotulo: 'Meus pedidos' },
  { id: 'intercessao', rotulo: 'Intercessão' },
  { id: 'diario', rotulo: 'Diário' },
  { id: 'testemunhos', rotulo: 'Testemunhos' },
  { id: 'gratidao', rotulo: 'Gratidão' },
];

/** Versículos para orar, um por dia da semana — só a referência;
 *  o texto vem do serviço bíblico existente (ARC), sem cópia. */
const VERSICULOS_ORAR = [
  { bookId: 'sal', bookName: 'Salmos', chapter: 5, verse: 3, rotulo: 'Salmos 5:3' },
  { bookId: 'fil', bookName: 'Filipenses', chapter: 4, verse: 6, rotulo: 'Filipenses 4:6' },
  { bookId: '1te', bookName: '1 Tessalonicenses', chapter: 5, verse: 17, rotulo: '1 Tessalonicenses 5:17' },
  { bookId: 'sal', bookName: 'Salmos', chapter: 141, verse: 2, rotulo: 'Salmos 141:2' },
  { bookId: 'rom', bookName: 'Romanos', chapter: 8, verse: 26, rotulo: 'Romanos 8:26' },
  { bookId: 'tia', bookName: 'Tiago', chapter: 5, verse: 16, rotulo: 'Tiago 5:16' },
  { bookId: 'sal', bookName: 'Salmos', chapter: 19, verse: 14, rotulo: 'Salmos 19:14' },
] as const;

const PASSOS_GUIADOS = [
  'Respire com calma. Você está diante de Deus, que ouve.',
  'Leia o versículo devagar, em voz baixa se puder.',
  'Agradeça por algo concreto de hoje.',
  'Conte a Deus o que está no seu coração, sem pressa.',
  'Ore por alguém pelo nome.',
  'Descanse um momento em silêncio diante dele.',
] as const;

function dataCurta(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function trecho(corpo: string, max = 180): string {
  const limpo = corpo.replace(/\s+/g, ' ').trim();
  return limpo.length > max ? `${limpo.slice(0, max)}…` : limpo;
}

function hojeLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function CentralOracaoModule({
  onNavigateModule, initialDestino, destinoRequestNonce,
}: DaletModuleProps) {
  const { modo } = useModoApp();
  const modoEstudo = modo === 'estudo';
  const [base, setBase] = useState<CadernoBase>(() => carregarCaderno());
  const [aba, setAba] = usePersistedState<AbaCentralOracao>(
    'dalet-central-oracao-aba-v1',
    'orar-agora',
    oneOf(ABAS.map((a) => a.id)),
  );
  const [editando, setEditando] = useState<CadernoEntrada | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [origemDevocional, setOrigemDevocional] =
    useState<RefDevocional | null>(null);
  const [porQuem, setPorQuem] = useState('');

  // Destino tipado: aba, registro exato e origem do Devocional.
  useEffect(() => {
    if (initialDestino?.tipo !== 'central-oracao') return;
    if (initialDestino.aba) setAba(initialDestino.aba);
    if (initialDestino.refDevocional) {
      setOrigemDevocional(initialDestino.refDevocional);
    }
    if (initialDestino.entradaId) {
      const alvo = carregarCaderno().entradas.find(
        (e) => e.id === initialDestino.entradaId && !e.excluidoEm,
      );
      if (alvo) setEditando(alvo);
    }
    // destinoRequestNonce reaplica o pedido mesmo já estando aqui.
  }, [initialDestino, destinoRequestNonce, setAba]);

  const resumo = useMemo(() => resumoOracao(base), [base]);

  function gravar(nova: CadernoBase, mensagem: string): boolean {
    if (!salvarCaderno(nova)) {
      setAviso('Não foi possível guardar neste aparelho agora. Confira o espaço livre e tente de novo.');
      return false;
    }
    setBase(nova);
    setAviso(mensagem);
    return true;
  }

  function salvarEntrada(entrada: CadernoEntrada) {
    if (gravar(gravarEntradaNaBase(base, entrada), 'Guardado só neste aparelho.')) {
      setEditando(null);
    }
  }

  function nova(natureza: NaturezaOracao) {
    setEditando(novaEntradaOracao(natureza, {
      intercessaoPor: natureza === 'intercessao' ? porQuem : undefined,
      origemDevocional: origemDevocional ?? undefined,
      titulo: natureza === 'gratidao'
        ? `Gratidão · ${new Date().toLocaleDateString('pt-BR')}`
        : undefined,
    }));
  }

  function responder(pedido: CadernoEntrada) {
    gravar(
      gravarEntradaNaBase(
        base,
        marcarPedidoRespondido(pedido, new Date().toISOString()),
      ),
      'Pedido marcado como respondido. Glória a Deus!',
    );
  }

  function registrarTestemunho(pedido: CadernoEntrada) {
    setEditando(testemunhoDePedido(pedido));
  }

  function abrirReferencia(entrada: CadernoEntrada) {
    if (!entrada.bookId || !entrada.chapter) return;
    guardarRetornoRevista('central-oracao', 'Central de Oração');
    onNavigateModule(
      'leitura-biblica',
      abrirVersiculo(entrada.bookId, entrada.chapter, entrada.verse ?? undefined),
    );
  }

  function cartao(entrada: CadernoEntrada) {
    const natureza = naturezaDaEntrada(entrada);
    const origem = origemDevocionalDaEntrada(entrada);
    return (
      <article
        key={entrada.id}
        className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-semibold text-[var(--dalet-ink)]">
            {entrada.titulo || 'Sem título'}
          </h3>
          <span className="text-xs text-[var(--dalet-ink-muted)]">
            {dataCurta(entrada.criadoEm)}
          </span>
        </div>
        {natureza === 'intercessao' && entrada.extra[EXTRA_INTERCESSAO_POR] && (
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Orando por {entrada.extra[EXTRA_INTERCESSAO_POR]}
          </p>
        )}
        {entrada.corpo.trim() && (
          <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink)]">
            {trecho(entrada.corpo)}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {entrada.bookId && entrada.chapter && (
            <button
              type="button"
              onClick={() => abrirReferencia(entrada)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--dalet-border)] px-3.5 text-sm font-semibold cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              {entrada.referencia || 'Abrir no Leitor'}
            </button>
          )}
          {origem && (
            <button
              type="button"
              {...propsPrecarga('devocional')}
              onClick={() => onNavigateModule('devocional', abrirDevocional(origem))}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--dalet-border)] px-3.5 text-sm font-semibold cursor-pointer"
            >
              <Sun className="h-4 w-4" />
              {rotuloRefDevocional(origem)}
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditando(entrada)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--dalet-border)] px-3.5 text-sm font-semibold cursor-pointer"
          >
            <NotebookPen className="h-4 w-4" /> Abrir e editar
          </button>
          {(natureza === 'pedido' || natureza === 'intercessao') &&
            !entrada.extra.respondidoEm && (
              <button
                type="button"
                onClick={() => responder(entrada)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1E5B3A] px-3.5 text-sm font-semibold text-white cursor-pointer"
              >
                <Check className="h-4 w-4" /> Deus respondeu
              </button>
            )}
          {entrada.tipo === 'oracao' && entrada.extra.respondidoEm && (
            <button
              type="button"
              onClick={() => registrarTestemunho(entrada)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#8A5A12] px-3.5 text-sm font-semibold text-white cursor-pointer"
            >
              <Sparkles className="h-4 w-4" /> Registrar testemunho
            </button>
          )}
        </div>
        {entrada.extra.respondidoEm && (
          <p className="mt-2 text-xs font-semibold text-[#1E5B3A]">
            Respondido em {dataCurta(entrada.extra.respondidoEm)}
          </p>
        )}
      </article>
    );
  }

  function lista(
    entradas: CadernoEntrada[],
    vazio: string,
    natureza: NaturezaOracao,
    rotuloNovo: string,
  ) {
    return (
      <section className="space-y-3">
        <button
          type="button"
          onClick={() => nova(natureza)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1E5B3A] px-5 text-sm font-semibold text-white cursor-pointer"
        >
          <Flame className="h-4 w-4" /> {rotuloNovo}
        </button>
        {entradas.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--dalet-border)] p-5 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            {vazio}
          </p>
        ) : (
          entradas.map(cartao)
        )}
      </section>
    );
  }

  if (editando) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        <Suspense fallback={<p role="status" className="text-sm">Abrindo o editor…</p>}>
          <CadernoEditor
            entrada={editando}
            projetos={base.entradas.filter((e) => !e.excluidoEm && e.tipo === 'projeto')}
            outras={base.entradas.filter((e) => !e.excluidoEm && e.id !== editando.id)}
            pastas={base.pastas}
            etiquetas={base.etiquetas}
            onSalvar={salvarEntrada}
            onCancelar={() => setEditando(null)}
            onAbrirEntrada={(id) => {
              const alvo = base.entradas.find((e) => e.id === id);
              if (alvo) setEditando(alvo);
            }}
          />
        </Suspense>
      </div>
    );
  }

  const respondidos = pedidosRespondidos(base);
  const gratidaoHoje = gratidaoDeHoje(base, hojeLocal());

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <header
        className="overflow-hidden rounded-[1.75rem] p-6 text-white sm:p-8"
        style={{ background: 'linear-gradient(110deg,#12291B,#1E5B3A 55%,#8A5A12)' }}
      >
        <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#F2C94C]">
          <Flame className="h-[18px] w-[18px]" /> Dalet | Central de Oração
        </p>
        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
          Um lugar para estar com Deus
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90">
          Ore, interceda, registre e veja Deus responder ao longo do
          tempo. Seus pedidos e seu diário ficam só neste aparelho.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white/15 px-3 py-1.5">
            {resumo.pedidosAbertos + resumo.intercessoesAbertas} em oração
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1.5">
            {resumo.respondidos} respondidos
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1.5">
            {resumo.testemunhos} testemunhos
          </span>
        </div>
      </header>

      {origemDevocional && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E4C878] bg-[#FFF7E0] p-4 text-sm text-[#5A3D08]">
          <span className="flex items-center gap-2 font-semibold">
            <Sun className="h-4 w-4" />
            Orar sobre isto — {rotuloRefDevocional(origemDevocional)}
          </span>
          <button
            type="button"
            onClick={() => nova('pedido')}
            className="min-h-[40px] rounded-full bg-[#8A5A12] px-4 font-semibold text-white cursor-pointer"
          >
            Novo pedido ligado
          </button>
          <button
            type="button"
            onClick={() => nova('diario')}
            className="min-h-[40px] rounded-full border border-[#8A5A12] px-4 font-semibold cursor-pointer"
          >
            Guardar no diário
          </button>
          <button
            type="button"
            onClick={() => setOrigemDevocional(null)}
            className="min-h-[40px] px-2 font-semibold underline cursor-pointer"
          >
            Dispensar
          </button>
        </div>
      )}

      <nav aria-label="Central de Oração" className="mt-5 flex flex-wrap gap-2">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={aba === a.id}
            onClick={() => setAba(a.id)}
            className={`min-h-[44px] rounded-full px-4 text-sm font-semibold cursor-pointer ${
              aba === a.id
                ? 'bg-[#1E5B3A] text-white'
                : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)]'
            }`}
          >
            {a.rotulo}
          </button>
        ))}
      </nav>

      {aviso && (
        <p role="status" className="mt-4 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-sm">
          {aviso}
        </p>
      )}

      <div className="mt-5">
        {aba === 'orar-agora' && (
          <OrarAgora
            onAbrirVersiculo={(v) => {
              guardarRetornoRevista('central-oracao', 'Central de Oração');
              onNavigateModule('leitura-biblica', abrirVersiculo(v.bookId, v.chapter, v.verse));
            }}
            onDevocional={() => onNavigateModule('devocional')}
            onRegistrar={() => setAba('diario')}
          />
        )}
        {aba === 'pedidos' && (
          <div className="space-y-6">
            {lista(
              pedidosAbertos(base),
              'Nenhum pedido em aberto. Quando algo pesar no coração, traga para cá e ore sobre isto.',
              'pedido',
              'Novo pedido',
            )}
            {respondidos.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-semibold">Deus já respondeu</h2>
                {respondidos.map(cartao)}
              </section>
            )}
          </div>
        )}
        {aba === 'intercessao' && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold">
              Orar por quem?
              <input
                value={porQuem}
                onChange={(e) => setPorQuem(e.target.value)}
                placeholder="Nome da pessoa ou causa"
                className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 text-base font-normal"
              />
            </label>
            {lista(
              intercessoesAbertas(base),
              'Nenhuma intercessão em aberto. Escreva um nome acima e comece a orar por essa pessoa.',
              'intercessao',
              'Nova intercessão',
            )}
          </div>
        )}
        {aba === 'diario' &&
          lista(
            diarioDeOracao(base),
            'Seu diário com Deus ainda está em branco. Registre o que ele falou ao seu coração — só você lê, neste aparelho.',
            'diario',
            'Nova página do diário',
          )}
        {aba === 'testemunhos' &&
          lista(
            testemunhos(base),
            'Nenhum testemunho registrado ainda. Quando Deus responder, conte aqui — para você reler nos dias difíceis.',
            'testemunho',
            'Registrar testemunho',
          )}
        {aba === 'gratidao' && (
          <div className="space-y-4">
            {gratidaoHoje ? (
              <p className="flex items-center gap-2 rounded-2xl border border-[#BFD8C4] bg-[#EFF7F0] p-4 text-sm font-semibold text-[#1E5B3A]">
                <Heart className="h-4 w-4" />
                Gratidão de hoje registrada. Amanhã tem mais.
              </p>
            ) : (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Uma linha basta: hoje, pelo que você agradece?
              </p>
            )}
            {lista(
              gratidoes(base),
              'Nenhuma gratidão registrada ainda. Comece com uma linha sobre hoje.',
              'gratidao',
              'Gratidão de hoje',
            )}
          </div>
        )}
      </div>

      {modoEstudo && (
        <section className="mt-8 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Sprout className="h-5 w-5" /> Orações da Bíblia
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
            Ana, Daniel, Neemias, Jesus e Paulo — leituras guiadas no
            Devocional, com a palavra no original. Aqui é só a porta;
            o conteúdo mora lá, sem duplicar.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ['dev-oracao-ana', 'Ana'],
              ['dev-oracao-daniel', 'Daniel'],
              ['dev-oracao-neemias', 'Neemias'],
              ['dev-oracao-jesus', 'Jesus'],
              ['dev-oracao-paulo', 'Paulo'],
            ].map(([id, rotulo]) => (
              <button
                key={id}
                type="button"
                {...propsPrecarga('devocional')}
                onClick={() =>
                  onNavigateModule('devocional', abrirDevocional({ tipo: 'guiada', id }))
                }
                className="min-h-[40px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer"
              >
                {rotulo}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function OrarAgora({
  onAbrirVersiculo, onDevocional, onRegistrar,
}: {
  onAbrirVersiculo: (v: (typeof VERSICULOS_ORAR)[number]) => void;
  onDevocional: () => void;
  onRegistrar: () => void;
}) {
  const versiculo = VERSICULOS_ORAR[new Date().getDay()];
  const [texto, setTexto] = useState<string | null>(null);
  const [duracaoMin, setDuracaoMin] = usePersistedState<number>(
    'dalet-central-oracao-duracao-v1',
    5,
    (raw) => ([1, 3, 5, 10].includes(raw as number) ? (raw as number) : undefined),
  );
  const [restante, setRestante] = useState<number | null>(null);
  const [pausado, setPausado] = useState(false);
  const intervalo = useRef<number | null>(null);

  useEffect(() => {
    let vivo = true;
    getBiblicalTextService()
      .getPassage(versiculo.bookId, versiculo.chapter, versiculo.verse, versiculo.verse, 'ARC')
      .then((p) => {
        if (vivo) setTexto(p.verses[0]?.text.trim() || null);
      })
      .catch(() => undefined);
    return () => { vivo = false; };
  }, [versiculo]);

  useEffect(() => {
    if (restante === null || pausado) return;
    if (restante <= 0) return;
    intervalo.current = window.setTimeout(
      () => setRestante((r) => (r === null ? null : Math.max(0, r - 1))),
      1000,
    );
    return () => {
      if (intervalo.current) window.clearTimeout(intervalo.current);
    };
  }, [restante, pausado]);

  const total = duracaoMin * 60;
  const decorrido = restante === null ? 0 : total - restante;
  const passo = Math.min(
    PASSOS_GUIADOS.length - 1,
    Math.floor((decorrido / Math.max(1, total)) * PASSOS_GUIADOS.length),
  );
  const mm = String(Math.floor((restante ?? total) / 60)).padStart(2, '0');
  const ss = String((restante ?? total) % 60).padStart(2, '0');

  return (
    <section className="rounded-[1.75rem] border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
      <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#8A5A12]">
        Versículo para orar hoje
      </p>
      {texto && (
        <blockquote className="mt-3 text-lg leading-relaxed text-[var(--dalet-ink)]">
          “{texto}”
        </blockquote>
      )}
      <button
        type="button"
        {...propsPrecarga('leitura-biblica')}
        onClick={() => onAbrirVersiculo(versiculo)}
        className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1E5B3A] underline cursor-pointer"
      >
        <BookOpen className="h-4 w-4" /> {versiculo.rotulo} · abrir no Leitor
      </button>

      <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Tempo de oração">
        {[1, 3, 5, 10].map((min) => (
          <button
            key={min}
            type="button"
            aria-pressed={duracaoMin === min}
            onClick={() => { setDuracaoMin(min); setRestante(null); setPausado(false); }}
            className={`min-h-[44px] rounded-full px-4 text-sm font-semibold cursor-pointer ${
              duracaoMin === min
                ? 'bg-[#1E5B3A] text-white'
                : 'border border-[var(--dalet-border)]'
            }`}
          >
            {min} min
          </button>
        ))}
      </div>

      <p className="mt-6 text-center text-5xl font-semibold tabular-nums" aria-live="off">
        {mm}:{ss}
      </p>
      <p className="mx-auto mt-3 max-w-md text-center text-base leading-relaxed text-[var(--dalet-ink-muted)]" aria-live="polite">
        {restante === null
          ? 'Escolha um tempo e comece. Sem pressa, sem cobrança.'
          : restante === 0
            ? 'Amém. Que a paz de Deus guarde o seu coração.'
            : PASSOS_GUIADOS[passo]}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {restante === null || restante === 0 ? (
          <button
            type="button"
            onClick={() => { setRestante(total); setPausado(false); }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1E5B3A] px-6 font-semibold text-white cursor-pointer"
          >
            <Play className="h-5 w-5" /> Começar a orar
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setPausado((p) => !p)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1E5B3A] px-6 font-semibold text-white cursor-pointer"
            >
              {pausado ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              {pausado ? 'Continuar' : 'Pausar'}
            </button>
            <button
              type="button"
              onClick={() => { setRestante(null); setPausado(false); }}
              className="min-h-[48px] rounded-full border border-[var(--dalet-border)] px-6 font-semibold cursor-pointer"
            >
              Encerrar
            </button>
          </>
        )}
      </div>

      <FundoMusical tocando={restante !== null && restante > 0 && !pausado} />

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          {...propsPrecarga('devocional')}
          onClick={onDevocional}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer"
        >
          <Sun className="h-4 w-4" /> Devocional de hoje
        </button>
        <button
          type="button"
          onClick={onRegistrar}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer"
        >
          <NotebookPen className="h-4 w-4" /> Registrar no diário
        </button>
      </div>
    </section>
  );
}
