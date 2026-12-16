import { abrirAnotacoes, abrirFavoritos, abrirLeitura } from '../core/destinos';
import {
  Component, lazy, Suspense, useEffect, useMemo, useRef, useState,
  type FormEvent, type ReactNode,
} from 'react';
import {
  ArrowRight, BookMarked, BookOpen, Compass, Flame, Headphones,
  History, Languages, Layers, NotebookPen, Search, Sparkles, Star,
} from 'lucide-react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { loadStudyNotes } from '../notes/studyNotesStore';
import { getBiblicalTextService } from '../services/biblicalTextService';
import { fetchFeaturedDiscoverWords, type DiscoverWord } from '../services/discoverService';
import { useDaletHomeTheme } from '../services/homeTheme';
import {
  loadReaderFavorites, loadReaderHighlights, loadReaderHistory, loadReaderPosition,
} from '../services/readerPersistenceService';
import DailyWordStory from '../components/DailyWordStory';
import { ModoAppButton } from '../components/ModoAppButton';
import { moduloVisivelNoModo, useModoApp } from '../core/modoApp';
import { DALET_MODULES } from '../core/modulesRegistry';
import { dailyWordFor } from '../data/dailyWord';
import { wikimediaSrcSet, wikimediaThumb } from '../data/wikimediaThumb';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import './inicio-home.css';

// Quiz sob demanda: não baixa na abertura da inicial. Baixa em tempo
// ocioso logo depois dela (ver efeito no componente), ou antes se o
// cartão se aproximar da tela / chegar pelo destino `quiz` da busca.
// Fábrica (não um lazy único) para "Tentar novamente" baixar de novo
// após uma falha, em vez de repetir o erro guardado do lazy.
const criarQuizBiblico = () => lazy(() => import('../components/QuizBiblico'));

/** Espaço do quiz antes/durante a baixa: mesma altura aproximada da
 *  tela de escolha de nível, para a página não pular (rem acompanha
 *  o Aa). `aguardando` é o estado honesto de quem ainda não começou
 *  a baixar (ex.: economia de dados): diz isso e oferece o toque,
 *  em vez de fingir um carregamento que não está acontecendo. */
function QuizCarregando({ aguardando = false, onCarregar }: {
  aguardando?: boolean; onCarregar?: () => void;
}) {
  return (
    <div
      role="status"
      aria-busy={!aguardando}
      className="dalet-home-card min-h-[42.5rem] p-5 sm:min-h-[21.25rem] sm:p-6"
    >
      <p className="text-[13px] font-semibold uppercase tracking-wider text-[#6B4C9A]">
        Quiz bíblico
      </p>
      <p className="mt-4 text-[15px] text-[var(--home-ink-muted)]">
        {aguardando
          ? 'O quiz é carregado quando você chega aqui — ou toque para carregar agora.'
          : 'Carregando quiz…'}
      </p>
      {aguardando && onCarregar && (
        <button
          type="button"
          onClick={onCarregar}
          className="mt-4 min-h-[44px] rounded-full px-5 text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: '#6B4C9A' }}
        >
          Carregar o quiz
        </button>
      )}
    </div>
  );
}

/** Falha ao baixar o pedaço do quiz não derruba a inicial: mostra o
 *  erro no próprio cartão, com nova tentativa (lazy novo no pai). */
class QuizErroLimite extends Component<
  { onTentarDeNovo: () => void; children: ReactNode },
  { falhou: boolean }
> {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    if (!this.state.falhou) return this.props.children;
    return (
      <div className="dalet-home-card min-h-[42.5rem] p-5 sm:min-h-[21.25rem] sm:p-6">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-[#6B4C9A]">
          Quiz bíblico
        </p>
        <p className="mt-4 text-[15px] text-[var(--home-ink-muted)]">
          Não foi possível carregar o quiz agora. Confira a conexão e tente de novo.
        </p>
        <button
          type="button"
          onClick={() => {
            this.setState({ falhou: false });
            this.props.onTentarDeNovo();
          }}
          className="mt-4 min-h-[44px] rounded-full px-5 text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: '#6B4C9A' }}
        >
          Tentar novamente
        </button>
      </div>
    );
  }
}

/**
 * Tela inicial do Dalet Estudos — colorida, com imagens e seções que o
 * scroll revela, no espírito pedido por Genildo a partir dos prints do
 * Strong, mas só com dados reais do Dalet:
 * - busca abre o Descobrir com o termo;
 * - "Continue lendo" usa a posição real salva no aparelho;
 * - Palavra de hoje é um versículo real (ARC, Supabase), escolhido de
 *   forma determinística pelo dia do ano;
 * - cartões do original vêm da vitrine real do Descobrir (Strong PT);
 * - quiz bíblico em português, em 3 níveis (baixo/médio/avançado),
 *   com perguntas sorteadas das bases reais a cada rodada;
 * - "Sua semana" usa o histórico real de leitura do aparelho;
 * - marcações/notas são as reais do aparelho.
 * O que ainda não existe (comunidade, cursos) aparece como
 * "em preparação", sem fingir conteúdo nem contagens.
 * Imagens: arte clássica em domínio público via Wikimedia Commons,
 * com crédito visível; se a imagem não carregar, o gradiente sustenta
 * o cartão.
 */

// Miniatura direta de 500px nos cartões (srcSet até 960 para telas
// densas/grandes), sem os redirecionamentos do Special:FilePath.
const arte = (file: string, credit: string, width = 500) => ({
  src: wikimediaThumb(file, width),
  srcSet: wikimediaSrcSet(file, [330, 500, 960]),
  credit,
});

const ART = {
  criacao: {
    ...arte('Creation_of_Adam.jpg', 'Michelangelo, A Criação de Adão · domínio público'),
  },
  prodigo: {
    ...arte('Rembrandt_-_The_Return_of_the_Prodigal_Son_-_WGA19133.jpg', 'Rembrandt, O Filho Pródigo · domínio público'),
  },
  sinai: {
    ...arte('038.The_Giving_of_the_Law_on_Mount_Sinai.jpg', 'Gustave Doré, A Lei no Sinai (1866) · domínio público'),
  },
  mateus: {
    ...arte('The_Calling_of_Saint_Matthew-Caravaggo_(1599-1600).jpg', 'Caravaggio, A Vocação de Mateus · domínio público'),
  },
  tempestade: {
    ...arte('Rembrandt_Christ_in_the_Storm_on_the_Lake_of_Galilee.jpg', 'Rembrandt, Cristo na Tempestade · domínio público'),
  },
  davi: {
    ...arte('David_with_the_Head_of_Goliath-Caravaggio_(1610).jpg', 'Caravaggio, Davi e Golias · domínio público'),
  },
  sermao: {
    ...arte('Bloch-SermonOnTheMount.jpg', 'Carl Bloch, O Sermão do Monte · domínio público'),
  },
  caminante: {
    ...arte('Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg', 'Caspar David Friedrich, O Caminhante · domínio público', 960),
  },
  amanhecer: {
    ...arte('Monet_-_Impression,_Sunrise.jpg', 'Claude Monet, Impressão, Nascer do Sol · domínio público'),
  },
  babel: {
    ...arte('The_Tower_of_Babel_(Bruegel).jpg', 'Pieter Bruegel, A Torre de Babel (1563) · domínio público'),
  },
  codex: {
    ...arte('Codex_Sinaiticus.jpg', 'Códice Sinaítico, British Library · domínio público'),
  },
  jeronimo: {
    ...arte('Saint_Jerome_Writing-Caravaggio_(1605-6).jpg', 'Caravaggio, São Jerônimo Escrevendo · domínio público'),
  },
};

/** Imagem de fundo do cartão com véu de legibilidade e crédito discreto.
 *  Se a imagem falhar, some e o gradiente/cor do cartão sustenta.
 *  `creditoNoFluxo`: o chamador mostra o crédito no fluxo do cartão
 *  (abaixo do subtítulo) em vez de absoluto no canto — nos cartões
 *  estreitos o crédito absoluto quebra em 2–3 linhas e sobe por cima
 *  do subtítulo; no fluxo, o cartão cresce e nunca sobrepõe. */
function CardArt({ art, veil, opacity = 0.5, sizes = '(max-width: 767px) 100vw, 50vw', creditoNoFluxo = false }: {
  art: { src: string; srcSet: string; credit: string }; veil: string; opacity?: number; sizes?: string; creditoNoFluxo?: boolean;
}) {
  return (
    <>
      <img src={art.src} srcSet={art.srcSet} sizes={sizes} alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity }}
        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: veil }} />
      {!creditoNoFluxo && (
        <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-white/70 pointer-events-none">{art.credit}</span>
      )}
    </>
  );
}

function greeting(date: Date): string {
  const h = date.getHours();
  if (h < 6) return 'Boa madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

const SHORTCUTS: Array<{
  label: string; subtitle: string; moduleId: DaletModuleId;
  icon: typeof BookOpen; bg: string; ink: string; art: typeof ART.criacao;
  /** Atalho que só faz sentido no simples (no estudo já está no menu). */
  soSimples?: boolean;
}> = [
  { label: 'Bíblia', subtitle: 'Leitor com áudio', moduleId: 'leitura-biblica', icon: BookOpen, bg: '#1A524F', ink: '#fff', art: ART.criacao },
  { label: 'Interlinear', subtitle: 'Original alinhado', moduleId: 'biblia-interlinear', icon: Layers, bg: '#6B4C9A', ink: '#fff', art: ART.codex },
  { label: 'Strong', subtitle: 'Dicionário em PT', moduleId: 'dicionario-strong', icon: BookMarked, bg: '#9B4436', ink: '#fff', art: ART.babel },
  { label: 'Descobrir', subtitle: 'Buscar e explorar', moduleId: 'descobrir', icon: Compass, bg: '#224B79', ink: '#fff', art: ART.caminante },
  { label: 'Pesquisa', subtitle: 'Busca avançada', moduleId: 'pesquisa-avancada', icon: Search, bg: '#8A6A1F', ink: '#fff', art: ART.mateus },
  { label: 'Caderno', subtitle: 'Suas anotações', moduleId: 'notas-estudo', icon: NotebookPen, bg: '#3E6B35', ink: '#fff', art: ART.jeronimo },
  { label: 'Ouvir', subtitle: 'Áudio do capítulo', moduleId: 'leitura-biblica', icon: Headphones, bg: '#7A2E4D', ink: '#fff', art: ART.sermao },
  { label: 'Morfologia', subtitle: 'Forma das palavras', moduleId: 'analise-morfologica', icon: Languages, bg: '#0F5E6B', ink: '#fff', art: ART.sinai },
  { label: 'Biblioteca', subtitle: 'Prateleiras para ler', moduleId: 'biblioteca-biblica', icon: BookMarked, bg: '#3E4A2A', ink: '#fff', art: ART.jeronimo, soSimples: true },
  { label: 'Assistente', subtitle: 'Pergunte sobre a Bíblia', moduleId: 'assistente-investigacao', icon: Sparkles, bg: '#224B79', ink: '#fff', art: ART.sermao, soSimples: true },
];

const ART_CARDS: Array<{
  kicker: string; title: string; reference: string;
  art: typeof ART.criacao; gradient: string;
}> = [
  { kicker: 'GÊNESIS', title: 'No princípio, Deus', reference: 'Gênesis 1:1', art: ART.criacao, gradient: 'linear-gradient(135deg,#3B2A5D,#7A2E4D)' },
  { kicker: 'PARÁBOLA', title: 'O pai que corre ao encontro', reference: 'Lucas 15:20', art: ART.prodigo, gradient: 'linear-gradient(135deg,#5D3A1A,#9B4436)' },
  { kicker: 'ÊXODO', title: 'A Lei dada no Sinai', reference: 'Êxodo 20:1', art: ART.sinai, gradient: 'linear-gradient(135deg,#1A3A4F,#224B79)' },
  { kicker: 'EVANGELHO', title: 'Segue-me', reference: 'Mateus 9:9', art: ART.mateus, gradient: 'linear-gradient(135deg,#2A2A2A,#5D4A1A)' },
  { kicker: 'FÉ NA TEMPESTADE', title: 'Quem é este?', reference: 'Marcos 4:41', art: ART.tempestade, gradient: 'linear-gradient(135deg,#0F3B4C,#1A524F)' },
  { kicker: 'HISTÓRIA', title: 'Davi diante de Golias', reference: '1 Samuel 17:45', art: ART.davi, gradient: 'linear-gradient(135deg,#4A1F1F,#7A2E2E)' },
  { kicker: 'SERMÃO DO MONTE', title: 'Bem-aventurados', reference: 'Mateus 5:3', art: ART.sermao, gradient: 'linear-gradient(135deg,#3E6B35,#1A524F)' },
];

export default function InicioModule({
  onNavigateModule,
  onSelectTool,
  favoriteInstrumentIds,
  recentStudies,
  readingContinuity,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  // Duas caras (lote 2 do Modo Simples): simples curto — continuar
  // lendo, Biblioteca, atalhos de leitura, Palavra de hoje, quiz e
  // anotações, com o botão "Modo Estudo" bem visível; estudo é a
  // inicial completa de sempre, com a volta ao simples.
  const { modo } = useModoApp();
  const simples = modo === 'simples';
  const [homeTheme] = useDaletHomeTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [words, setWords] = useState<DiscoverWord[]>([]);
  const [wordsError, setWordsError] = useState(false);
  const [dailyText, setDailyText] = useState<string | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const quizRef = useRef<HTMLDivElement | null>(null);
  const [quizDestaque, setQuizDestaque] = useState(false);
  // Monta (e baixa) o quiz em tempo ocioso após a abertura, ou antes
  // se o cartão se aproximar da tela / pelo destino `quiz` / toque.
  const [quizPerto, setQuizPerto] = useState(false);
  const [QuizBiblico, setQuizBiblico] = useState(criarQuizBiblico);

  const now = useMemo(() => new Date(), []);
  const daily = dailyWordFor(now);
  const dailyBook = BIBLICAL_BOOKS.find((b) => b.id === daily.bookId);
  const dailyReference = `${dailyBook?.name ?? ''} ${daily.chapter}:${daily.verse}`;

  const position = useMemo(() => loadReaderPosition(), []);
  const positionBook = BIBLICAL_BOOKS.find((b) => b.id === position.bookId);
  const continueLabel = positionBook
    ? `${positionBook.name} ${position.chapter}`
    : readingContinuity.bookAndChapter;

  const highlights = useMemo(() => loadReaderHighlights(), []);
  const favorites = useMemo(() => loadReaderFavorites(), []);
  const notes = useMemo(() => loadStudyNotes(), []);
  const history = useMemo(() => loadReaderHistory(), []);

  const week = useMemo(() => {
    const days: Array<{ label: string; active: boolean; today: boolean }> = [];
    const labels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const readDays = new Set(
      history.map((h) => new Date(h.visitedAt).toDateString()),
    );
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      days.push({
        label: labels[i],
        active: readDays.has(d.toDateString()),
        today: d.toDateString() === now.toDateString(),
      });
    }
    return days;
  }, [history, now]);
  const weekActiveCount = week.filter((d) => d.active).length;

  useEffect(() => {
    let alive = true;
    if (!simples) {
      fetchFeaturedDiscoverWords()
        .then((w) => { if (alive) setWords(w); })
        .catch(() => { if (alive) setWordsError(true); });
    }
    getBiblicalTextService()
      .getVerse(daily.bookId, daily.chapter, daily.verse, 'ARC')
      .then((v) => { if (alive && v) setDailyText(v.text); })
      .catch(() => undefined);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simples]);

  // Tempo ocioso: o quiz fica bem abaixo na inicial, então esperar a
  // aproximação fazia o cartão parecer travado em "Carregando quiz…"
  // sem nada baixando. Baixar no ocioso (com teto de espera) deixa o
  // quiz pronto quando a pessoa rolar até ele, sem pesar a abertura.
  // Com economia de dados ligada, não baixa sozinho: vale só a
  // aproximação da tela ou o toque em "Carregar o quiz".
  useEffect(() => {
    if (quizPerto) return;
    const conexao = (navigator as Navigator & {
      connection?: { saveData?: boolean };
    }).connection;
    if (conexao?.saveData) return;
    // Nem todo navegador tem requestIdleCallback (Safari antigo):
    // tipado como opcional para o fallback abaixo valer de verdade.
    const janela = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        opcoes?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (janela.requestIdleCallback) {
      const id = janela.requestIdleCallback(
        () => setQuizPerto(true),
        { timeout: 3000 },
      );
      return () => janela.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setQuizPerto(true), 1500);
    return () => window.clearTimeout(id);
  }, [quizPerto]);

  // Aproximação do cartão do quiz: começa a baixar antes de ele
  // entrar na tela, sem pagar o pedaço na abertura da home.
  useEffect(() => {
    if (quizPerto) return;
    const alvo = quizRef.current;
    if (!alvo) return;
    if (!('IntersectionObserver' in window)) {
      setQuizPerto(true);
      return;
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setQuizPerto(true);
          observador.disconnect();
        }
      },
      { rootMargin: '800px 0px' },
    );
    observador.observe(alvo);
    return () => observador.disconnect();
  }, [quizPerto]);

  // Busca universal: `quiz` rola até o quiz bíblico e o destaca por
  // alguns segundos (a tela não tem quiz recolhido para "abrir").
  // Força o carregamento já na chegada, sem esperar a rolagem.
  useEffect(() => {
    if (initialDestino?.tipo !== 'quiz') return;
    setQuizPerto(true);
    setQuizDestaque(true);
    const rolar = window.setTimeout(() => {
      quizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    const apagar = window.setTimeout(() => setQuizDestaque(false), 4000);
    return () => {
      window.clearTimeout(rolar);
      window.clearTimeout(apagar);
    };
  }, [initialDestino, destinoRequestNonce]);

  const openDiscoverSearch = (raw: string) => {
    const term = raw.trim();
    onNavigateModule('descobrir');
    if (term) {
      onSelectTool({
        id: `inicio-descobrir-${Date.now()}`, code: term,
        title: `Buscar “${term}”`, category: 'Descobrir',
        summary: 'Busca na Bíblia e no acervo a partir da página inicial.',
        availabilityLabel: 'Descobrir', iconName: 'search',
        targetModuleId: 'descobrir', contextNotes: [`Termo buscado: ${term}`],
      });
    }
  };

  const openVerse = (reference: string) => {
    onNavigateModule('leitura-biblica');
    onSelectTool({
      id: `inicio-verse-${Date.now()}`, code: reference, title: reference,
      category: 'Página inicial', summary: `Passagem ${reference} aberta a partir da página inicial.`,
      availabilityLabel: 'ARC', iconName: 'book', targetModuleId: 'leitura-biblica',
      contextNotes: [`Referência: ${reference}`],
    });
  };

  const openDiscover = (reference: string) => {
    onSelectTool({
      id: `inicio-descobrir-${Date.now()}`, code: reference, title: reference,
      category: 'Descobrir', summary: `Descobrir ${reference}`,
      availabilityLabel: 'ARC', iconName: 'compass',
      targetModuleId: 'leitura-biblica',
      contextNotes: [`Referência: ${reference}`],
      discoverReference: reference,
    });
  };

  const openWord = (word: DiscoverWord) => {
    onNavigateModule('dicionario-strong');
    onSelectTool({
      id: `inicio-strong-${word.code}-${Date.now()}`, code: word.code,
      title: `${word.code} · ${word.originalWord}`, category: 'No original',
      summary: `Verbete ${word.code} (${word.transliteration}) aberto a partir da página inicial.`,
      availabilityLabel: 'Base Strong · Supabase', iconName: 'book-marked',
      targetModuleId: 'dicionario-strong',
      contextNotes: [`Código Strong: ${word.code}`, `Palavra original: ${word.originalWord}`],
    });
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    openDiscoverSearch(searchQuery);
  };


  const sectionTitle = 'dalet-home-serif text-[1.65rem] sm:text-[1.95rem] font-semibold text-[var(--home-ink)]';

  return (
    <div data-home-theme={homeTheme} className="dalet-home-scope -m-4 sm:-m-6 lg:-m-8 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 min-h-full overflow-x-clip">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Saudação + busca */}
        <section aria-labelledby="home-search-heading" className="rounded-3xl p-6 sm:p-8 pb-9 text-white shadow-md relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0F4C4A 0%,#1A524F 45%,#3B2A5D 100%)' }}>
          <CardArt art={ART.caminante} sizes="(max-width: 1152px) 100vw, 1152px" opacity={0.45} veil="linear-gradient(100deg,rgba(10,40,38,0.88) 30%,rgba(40,25,70,0.55) 100%)" />
          <div className="relative space-y-5 max-w-3xl">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E4C77B]">Biblioteca Dalet</p>
              <h2 id="home-search-heading" className="dalet-home-serif text-3xl sm:text-[2.35rem] font-semibold leading-tight" style={{ textWrap: 'balance' }}>
                {greeting(now)}. {simples ? 'O que você quer ler hoje?' : 'O que você quer estudar hoje?'}
              </h2>
              <p className="text-[15px] text-white/90">{simples
                ? 'Leia e escute a Bíblia, busque uma passagem e guarde suas anotações — pergunte com as suas palavras.'
                : 'Estudos, palavras no original, dicionário Strong em português e a Bíblia completa — pergunte com as suas palavras.'}</p>
            </div>
            <form onSubmit={handleSearchSubmit} role="search" aria-label="Pesquisa na Biblioteca Dalet" className="flex gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#505953] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={simples ? 'Ex.: Romanos 8:1 · graça · quem foi Davi?' : 'Ex.: quem foram os filisteus? · graça · Romanos 8:1'} aria-label="Campo principal de pesquisa" className="w-full min-h-[52px] pl-11 pr-4 py-3 rounded-full bg-white text-[#141A16] placeholder:text-[#505953] text-[15px] focus:outline-none focus:ring-2 focus:ring-[#E4C77B]" />
              </div>
              <button type="submit" aria-label="Pesquisar" className="min-h-[52px] min-w-[52px] rounded-full font-semibold text-[#141A16] inline-flex items-center justify-center shrink-0 cursor-pointer" style={{ backgroundColor: 'var(--home-gold)' }}>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </section>

        {/* Troca de modo: destaque no simples, volta discreta no estudo */}
        <section aria-label={simples ? 'Modo Estudo' : 'Modo simples'}>
          <ModoAppButton variante={simples ? 'destaque' : 'discreto'} />
        </section>

        {/* Continue lendo + próximo passo */}
        <section aria-label="Continue lendo" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button type="button" onClick={() => onNavigateModule('leitura-biblica')} className="relative overflow-hidden rounded-3xl p-5 sm:p-6 pb-8 text-left text-white cursor-pointer shadow-sm" style={{ background: 'linear-gradient(135deg,#7A2E4D,#9B4436)' }}>
            <CardArt art={ART.prodigo} opacity={0.5} veil="linear-gradient(100deg,rgba(60,18,35,0.88) 35%,rgba(90,30,25,0.5) 100%)" />
            <span className="relative block">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-white/80">Seu próximo passo</p>
            <h3 className="dalet-home-serif text-2xl font-semibold mt-1">Continue em {continueLabel}</h3>
            <p className="text-[14px] text-white/90 mt-1">Retome exatamente de onde parou, com áudio e anotações.</p>
            <span className="inline-flex mt-4 min-h-[42px] items-center rounded-full bg-white px-5 text-sm font-semibold text-[#7A2E4D]">Continuar</span>
            </span>
          </button>
          <button type="button" onClick={() => onNavigateModule('descobrir')} className="relative overflow-hidden rounded-3xl p-5 sm:p-6 pb-8 text-left text-white cursor-pointer shadow-sm" style={{ background: 'linear-gradient(135deg,#224B79,#0F5E6B)' }}>
            <CardArt art={ART.babel} opacity={0.5} veil="linear-gradient(100deg,rgba(12,35,60,0.88) 35%,rgba(10,60,70,0.5) 100%)" />
            <span className="relative block">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-white/80">Descobrir</p>
            <h3 className="dalet-home-serif text-2xl font-semibold mt-1">{simples ? 'Buscar na Bíblia' : 'Palavras no original, em português'}</h3>
            <p className="text-[14px] text-white/90 mt-1">{simples
              ? 'Encontre uma passagem, uma palavra ou um personagem.'
              : 'Hebraico e grego com Strong, ocorrências e referências cruzadas reais.'}</p>
            <span className="inline-flex mt-4 min-h-[42px] items-center rounded-full bg-[#E4C77B] px-5 text-sm font-semibold text-[#141A16]">Explorar</span>
            </span>
          </button>
        </section>

        {/* Biblioteca ilustrada: prateleiras para ler */}
        <section aria-label="Biblioteca">
          <button type="button" onClick={() => onNavigateModule('biblioteca-biblica', abrirLeitura())} className="relative w-full overflow-hidden rounded-3xl p-5 sm:p-6 pb-8 text-left text-white cursor-pointer shadow-sm" style={{ background: 'linear-gradient(135deg,#3E4A2A,#6B4C1E)' }}>
            <span className="relative block">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-white/80">Biblioteca</p>
              <h3 className="dalet-home-serif text-2xl font-semibold mt-1">Prateleiras para ler</h3>
              <p className="text-[14px] text-white/90 mt-1 max-w-xl">Clássicos da fé, personagens, povos e mundos e a introdução de cada livro — com capas ilustradas e leitura em página.</p>
              <span className="inline-flex mt-4 min-h-[42px] items-center rounded-full bg-white px-5 text-sm font-semibold text-[#3E4A2A]">Abrir a Biblioteca</span>
            </span>
          </button>
        </section>

        {/* Palavra de hoje — cartão que abre o story compartilhável */}
        <section aria-labelledby="palavra-hoje-heading" className="space-y-4">
          <h2 id="palavra-hoje-heading" className={sectionTitle}>Palavra de hoje</h2>
          <div className="rounded-3xl overflow-hidden relative text-white shadow-md" style={{ background: daily.gradient }}>
            <img src={daily.art.src} srcSet={daily.art.srcSet} sizes="(max-width: 767px) 100vw, 50vw" alt={daily.art.credit} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover opacity-50" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(10,8,20,0.55),rgba(10,8,20,0.72))' }} />
            <button type="button" onClick={() => setStoryOpen(true)} aria-label={`Abrir Palavra de hoje: ${daily.phrase} ${dailyReference}`} className="relative block w-full text-left p-6 sm:p-8 cursor-pointer">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E4C77B]">Story do dia · {daily.theme}</p>
              <p className="dalet-home-serif text-[1.9rem] sm:text-4xl font-bold leading-tight max-w-3xl mt-2" style={{ textWrap: 'balance' }}>{daily.phrase}</p>
              <p className="text-[15px] text-white/90 mt-2">{dailyReference} · ARC — toque para ver e compartilhar</p>
            </button>
            <div className="relative px-6 sm:px-8 pb-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => openVerse(dailyReference)} className="min-h-[44px] rounded-full bg-white px-5 text-sm font-semibold text-[#241A3D] cursor-pointer">Abrir no Leitor</button>
              <span className="text-xs text-white/75">{daily.art.credit}</span>
            </div>
          </div>
        </section>

        {/* Atalhos */}
        <section aria-labelledby="atalhos-heading" className="space-y-4">
          <h2 id="atalhos-heading" className={sectionTitle}>Para hoje</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {SHORTCUTS.filter((item) => {
              const definicao = DALET_MODULES.find((m) => m.id === item.moduleId);
              if (!definicao || !moduloVisivelNoModo(definicao, modo)) return false;
              return simples || !item.soSimples;
            }).map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.label} type="button" onClick={() => onNavigateModule(item.moduleId)} className="relative overflow-hidden rounded-3xl p-4 sm:p-5 text-left cursor-pointer shadow-sm min-h-[132px] flex flex-col justify-between gap-3" style={{ backgroundColor: item.bg, color: item.ink }}>
                  <CardArt art={item.art} sizes="(max-width: 639px) 50vw, 25vw" opacity={0.42} veil="linear-gradient(160deg,rgba(0,0,0,0.42),rgba(0,0,0,0.62))" creditoNoFluxo />
                  <Icon className="relative w-7 h-7" />
                  <span className="relative">
                    <span className="block text-[17px] font-semibold leading-snug">{item.label}</span>
                    <span className="block text-[13px] opacity-90">{item.subtitle}</span>
                    {/* Crédito no fluxo, abaixo do subtítulo: visível e
                        sem sobrepor em nenhuma largura (o cartão cresce
                        quando o crédito quebra de linha). */}
                    <span className="mt-1.5 block text-right text-[11px] leading-tight text-white/80 break-words">{item.art.credit}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* No original — só no Estudo */}
        {!simples && (
        <section aria-labelledby="original-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="original-heading" className={sectionTitle}>No original</h2>
              <p className="text-[15px] text-[var(--home-ink-muted)]">Toque numa palavra para abrir a ficha Strong em português.</p>
            </div>
            <button type="button" onClick={() => onNavigateModule('descobrir')} className="text-sm font-semibold text-[var(--home-teal)] shrink-0 cursor-pointer">Ver todas →</button>
          </div>
          {wordsError ? (
            <p className="dalet-home-card p-5 text-[15px] text-[var(--home-ink-muted)]">Não foi possível carregar as palavras agora. Confira a conexão e tente de novo.</p>
          ) : words.length === 0 ? (
            <p className="dalet-home-card p-5 text-[15px] text-[var(--home-ink-muted)]">Carregando palavras do original…</p>
          ) : (
            <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="flex gap-3.5 min-w-max">
                {words.slice(0, 14).map((word, i) => (
                  <button key={word.code} type="button" onClick={() => openWord(word)} className="relative overflow-hidden w-52 shrink-0 rounded-3xl p-5 pb-8 text-left text-white cursor-pointer shadow-sm" style={{ background: ['linear-gradient(150deg,#1A524F,#0F3B4C)','linear-gradient(150deg,#6B4C9A,#3B2A5D)','linear-gradient(150deg,#9B4436,#7A2E4D)','linear-gradient(150deg,#224B79,#0F5E6B)'][i % 4] }}>
                    <CardArt art={word.language === 'hebrew' ? ART.sinai : ART.sermao} sizes="208px" opacity={0.32} veil="linear-gradient(165deg,rgba(0,0,0,0.55),rgba(0,0,0,0.72))" />
                    <span className="relative block">
                    <span className="text-xs font-semibold tracking-wider text-white/80">{word.code} · {word.language === 'hebrew' ? 'Hebraico' : 'Grego'} · PT · IA</span>
                    <span className="block text-[2.6rem] leading-tight font-semibold mt-2" dir={word.language === 'hebrew' ? 'rtl' : 'ltr'}>{word.originalWord}</span>
                    <span className="block italic text-[15px] text-white/90">{word.transliteration}</span>
                    <span className="block text-[15px] font-medium mt-1">{word.shortDefinitionPt}</span>
                    {word.occurrencesCount !== null && (
                      <span className="block text-[13px] text-white/80 mt-2">{word.occurrencesCount.toLocaleString('pt-BR')} ocorrências</span>
                    )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        )}

        {/* Quiz bíblico em português (3 níveis) + Sua semana */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          <div
            ref={quizRef}
            className="lg:col-span-2 scroll-mt-24 rounded-3xl transition-shadow duration-500"
            style={
              quizDestaque
                ? { boxShadow: '0 0 0 3px #C2512C, 0 0 0 7px rgba(194,81,44,0.25)' }
                : undefined
            }
          >
            {quizPerto ? (
              <QuizErroLimite
                onTentarDeNovo={() => setQuizBiblico(() => criarQuizBiblico())}
              >
                <Suspense fallback={<QuizCarregando />}>
                  <QuizBiblico onOpenVerse={openVerse} />
                </Suspense>
              </QuizErroLimite>
            ) : (
              <QuizCarregando aguardando onCarregar={() => setQuizPerto(true)} />
            )}
          </div>

          <div className="dalet-home-card relative overflow-hidden p-5 sm:p-6 pb-8 space-y-4">
            <img src={ART.amanhecer.src} srcSet={ART.amanhecer.srcSet} sizes="(max-width: 767px) 100vw, 50vw" alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.16 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-[var(--home-ink-subtle)] pointer-events-none">{ART.amanhecer.credit}</span>
            <div className="relative flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--home-ink-muted)]">Sua semana</h3>
              <span className="text-sm font-semibold text-[#C2512C]">
                {weekActiveCount > 0 ? `${weekActiveCount} ${weekActiveCount === 1 ? 'dia' : 'dias'} de leitura` : 'Comece hoje'}
              </span>
            </div>
            <div className="relative grid grid-cols-7 gap-1.5 text-center">
              {week.map((day) => (
                <div key={day.label} className="space-y-1.5">
                  <p className={`text-[13px] ${day.today ? 'font-bold text-[#C2512C]' : 'text-[var(--home-ink-muted)]'}`}>{day.label}</p>
                  <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center" style={{
                    backgroundColor: day.active ? '#FDEBD7' : 'var(--home-surface-soft)',
                    outline: day.today ? '2px solid #E06A2C' : 'none',
                  }}>
                    {day.active
                      ? <Flame className="w-5 h-5 text-[#E06A2C]" />
                      : <span className="w-2 h-2 rounded-full bg-[var(--home-border)]" />}
                  </div>
                </div>
              ))}
            </div>
            <p className="relative text-[14px] text-[var(--home-ink-muted)]">
              {history.length > 0
                ? 'Dias marcados a partir do seu histórico real de leitura neste aparelho.'
                : 'Ainda não há leitura registrada neste aparelho. Abra o Leitor e o dia de hoje acende aqui.'}
            </p>
            <button type="button" onClick={() => onNavigateModule('leitura-biblica')} className="relative min-h-[42px] px-4 rounded-full text-sm font-semibold text-white cursor-pointer" style={{ backgroundColor: '#C2512C' }}>
              Ler agora
            </button>
          </div>
        </section>

        {/* Descobrir com arte clássica — só no Estudo neste lote */}
        {!simples && (
        <section aria-labelledby="arte-heading" className="space-y-4">
          <div>
            <h2 id="arte-heading" className={sectionTitle}>Descobrir</h2>
            <p className="text-[15px] text-[var(--home-ink-muted)]">Passagens que marcaram a arte clássica — toque para ler no Leitor.</p>
          </div>
          <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-4 min-w-max">
              {ART_CARDS.map((card) => (
                <button key={card.reference} type="button" onClick={() => openDiscover(card.reference)} className="w-72 sm:w-80 shrink-0 rounded-3xl overflow-hidden relative text-left text-white cursor-pointer shadow-md aspect-[4/3]" style={{ background: card.gradient }}>
                  <img src={card.art.src} srcSet={card.art.srcSet} sizes="(max-width: 639px) 80vw, 320px" alt={card.art.credit} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <span className="relative flex h-full flex-col justify-end p-5 space-y-1">
                    <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E4C77B]">{card.kicker}</span>
                    <span className="dalet-home-serif text-2xl font-semibold leading-snug">{card.title}</span>
                    <span className="text-sm text-white/90">{card.reference} · Abrir no Leitor →</span>
                    <span className="text-[11px] text-white/70">{card.art.credit}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        )}

        {/* Retome de onde parou: marcações, notas, favoritos */}
        <section aria-labelledby="retome-heading" className="space-y-4">
          <h2 id="retome-heading" className={sectionTitle}>Retome de onde parou</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button type="button" onClick={() => onNavigateModule('leitura-biblica')} className="dalet-home-card relative overflow-hidden p-5 pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={ART.amanhecer.src} srcSet={ART.amanhecer.srcSet} sizes="(max-width: 767px) 100vw, 50vw" alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.2 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-[var(--home-ink-subtle)] pointer-events-none">{ART.amanhecer.credit}</span>
              <BookOpen className="relative w-6 h-6 text-[#1A524F]" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Na Bíblia</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{continueLabel}</p>
            </button>
            <button type="button" onClick={() => onNavigateModule('notas-estudo')} className="dalet-home-card relative overflow-hidden p-5 pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={ART.jeronimo.src} srcSet={ART.jeronimo.srcSet} sizes="(max-width: 767px) 100vw, 50vw" alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.18 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-[var(--home-ink-subtle)] pointer-events-none">{ART.jeronimo.credit}</span>
              <NotebookPen className="relative w-6 h-6 text-[#6B4C9A]" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Anotações</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{notes.length === 0 ? 'Nenhuma nota ainda' : `${notes.length} ${notes.length === 1 ? 'nota' : 'notas'} neste aparelho`}</p>
            </button>
            <button type="button" onClick={() => onNavigateModule('notas-estudo', abrirAnotacoes())} className="dalet-home-card relative overflow-hidden p-5 pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={ART.sermao.src} srcSet={ART.sermao.srcSet} sizes="(max-width: 767px) 100vw, 50vw" alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.18 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-[var(--home-ink-subtle)] pointer-events-none">{ART.sermao.credit}</span>
              <Sparkles className="relative w-6 h-6 text-[#C69B3A]" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Marcações</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{Object.keys(highlights).length === 0 ? 'Nenhuma marcação ainda' : `${Object.keys(highlights).length} versículos marcados`}</p>
            </button>
            <button type="button" onClick={() => onNavigateModule('biblioteca-biblica', abrirFavoritos())} className="dalet-home-card relative overflow-hidden p-5 pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={ART.davi.src} srcSet={ART.davi.srcSet} sizes="(max-width: 767px) 100vw, 50vw" alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.18 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-[var(--home-ink-subtle)] pointer-events-none">{ART.davi.credit}</span>
              <Star className="relative w-6 h-6 text-[#9B4436]" fill="currentColor" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Favoritos</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{Object.keys(favorites).length === 0 ? 'Nenhum favorito ainda' : `${Object.keys(favorites).length} versículos favoritos`}</p>
            </button>
          </div>
          {notes.length > 0 && (
            <div className="dalet-home-card divide-y divide-[var(--home-border)] overflow-hidden">
              {notes.slice(0, 3).map((note) => (
                <button key={note.id} type="button" onClick={() => onNavigateModule('notas-estudo')} className="w-full px-5 py-3.5 text-left cursor-pointer hover:bg-[var(--home-surface-soft)]">
                  <p className="text-[15px] font-medium text-[var(--home-ink)]">{note.title || 'Nota sem título'}</p>
                  <p className="text-[13px] text-[var(--home-ink-muted)]">{note.reference || 'Sem referência'}</p>
                </button>
              ))}
            </div>
          )}
          {recentStudies.filter((study) => {
            const definicao = DALET_MODULES.find((m) => m.id === study.moduleId);
            return definicao ? moduloVisivelNoModo(definicao, modo) : false;
          }).length > 0 && (
            <div className="dalet-home-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[var(--home-border)] flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--home-teal)]" />
                <h3 className="font-semibold text-[var(--home-ink)]">Estudos recentes</h3>
              </div>
              <div className="divide-y divide-[var(--home-border)]">
                {recentStudies
                .filter((study) => {
                  const definicao = DALET_MODULES.find((m) => m.id === study.moduleId);
                  return definicao ? moduloVisivelNoModo(definicao, modo) : false;
                })
                .slice(0, 4)
                .map((study) => (
                  <button key={study.id} type="button" onClick={() => onNavigateModule(study.moduleId)} className="w-full px-5 py-3.5 text-left cursor-pointer hover:bg-[var(--home-surface-soft)] flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium text-[var(--home-ink)] truncate">{study.title}</span>
                      <span className="block text-[13px] text-[var(--home-ink-muted)] truncate">{study.reference}</span>
                    </span>
                    <span className="text-[13px] text-[var(--home-ink-subtle)] shrink-0">{study.timeLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Em preparação — honesto, só no Estudo */}
        {!simples && (
        <section aria-labelledby="preparacao-heading" className="space-y-4">
          <div>
            <h2 id="preparacao-heading" className={sectionTitle}>Em preparação</h2>
            <p className="text-[15px] text-[var(--home-ink-muted)]">O que vem a seguir no Dalet — ainda sem conteúdo, sem fingir que já existe.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Comunidade', text: 'Estudos e esboços compartilhados pela comunidade Dalet.', bg: 'linear-gradient(135deg,#3B2A5D,#6B4C9A)', art: ART.sermao },
              { title: 'Cursos', text: 'Aulas de hebraico, grego e exegese, passo a passo.', bg: 'linear-gradient(135deg,#7A2E4D,#C2512C)', art: ART.mateus },
            ].map((item) => (
              <div key={item.title} className="relative overflow-hidden rounded-3xl p-5 pb-8 text-white shadow-sm" style={{ background: item.bg }}>
                <CardArt art={item.art} sizes="(max-width: 767px) 100vw, 50vw" opacity={0.45} veil="linear-gradient(160deg,rgba(0,0,0,0.45),rgba(0,0,0,0.68))" />
                <span className="relative inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">Em preparação</span>
                <h3 className="relative dalet-home-serif text-2xl font-semibold mt-3">{item.title}</h3>
                <p className="relative text-[14px] text-white/90 mt-1">{item.text}</p>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-[var(--home-ink-subtle)]">
            Favoritos de ferramentas: {favoriteInstrumentIds.length}. Imagens de arte clássica em domínio público via Wikimedia Commons, com crédito em cada cartão.
          </p>
        </section>
        )}
      </div>
      {storyOpen && (
        <DailyWordStory
          entry={daily}
          reference={dailyReference}
          verseText={dailyText}
          onClose={() => setStoryOpen(false)}
          onOpenReader={() => { setStoryOpen(false); openVerse(dailyReference); }}
        />
      )}
    </div>
  );
}