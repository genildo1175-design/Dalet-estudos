import { abrirAnotacoes, abrirFavoritos, abrirLeitura, abrirVersiculo } from '../core/destinos';
import { parseBibleReference } from '../core/bibleReference';
import {
  Component, lazy, Suspense, useEffect, useMemo, useRef, useState,
  type FormEvent, type ReactNode,
} from 'react';
import {
  ArrowRight, BookMarked, BookOpen, Compass, Flame, Headphones,
  ChevronLeft, ChevronRight, History, Languages, NotebookPen, Radio, Search, Sparkles, Star, X,
} from 'lucide-react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { loadStudyNotes } from '../notes/studyNotesStore';
import { getBiblicalTextService } from '../services/biblicalTextService';
import { fetchFeaturedDiscoverWords, type DiscoverWord } from '../services/discoverService';
import { useDaletHomeTheme } from '../services/homeTheme';
import {
  loadReaderFavorites, loadReaderHighlights, loadReaderHistory, loadReaderPosition,
} from '../services/readerPersistenceService';
import { ModoAppButton } from '../components/ModoAppButton';
import { DaletSymbol } from '../ui/DaletSymbol';
import { SumarioRevista } from '../ui/SumarioRevista';
import { moduloVisivelNoModo, useModoApp } from '../core/modoApp';
import { DALET_MODULES } from '../core/modulesRegistry';
import { dailyWordFor } from '../data/dailyWord';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import { decidirRolagemCarrossel } from '../core/carrosselInicio';
import './inicio-home.css';
import heroAmanhecer from '../../assets/images/inicio-hero-cruz-amanhecer-v2.webp';
import imgContinuar from '../../assets/images/inicio-continuar-caminho-verde-v3.webp';
import imgDescobrir from '../../assets/images/inicio-descobrir-pergaminhos-azul-v2.webp';
import imgStrong from '../../assets/images/inicio-strong-chave-vinho-v3.webp';
import imgInterlinear from '../../assets/images/inicio-interlinear-colunas-roxo-v3.webp';
import imgBiblioteca from '../../assets/images/inicio-biblioteca-prateleiras-v3.webp';
import imgHojeBiblia from '../../assets/images/inicio-hoje-biblia-v4.webp';
import imgHojeDescobrir from '../../assets/images/inicio-hoje-descobrir-v4.webp';
import imgHojePesquisa from '../../assets/images/inicio-hoje-pesquisa-v4.webp';
import imgHojeCaderno from '../../assets/images/inicio-hoje-caderno-v4.webp';
import imgHojeOuvir from '../../assets/images/inicio-hoje-ouvir-v4.webp';
import imgHojeMorfologia from '../../assets/images/inicio-hoje-morfologia-v4.webp';
import imgHojeBiblioteca from '../../assets/images/inicio-hoje-biblioteca-v4.webp';
import imgHojeAssistente from '../../assets/images/inicio-hoje-assistente-v4.webp';
import imgOriginal01 from '../../assets/images/inicio-original-01-v4.webp';
import imgOriginal02 from '../../assets/images/inicio-original-02-v4.webp';
import imgOriginal03 from '../../assets/images/inicio-original-03-v4.webp';
import imgOriginal04 from '../../assets/images/inicio-original-04-v4.webp';
import imgOriginal05 from '../../assets/images/inicio-original-05-v4.webp';
import imgOriginal06 from '../../assets/images/inicio-original-06-v4.webp';
import imgOriginal07 from '../../assets/images/inicio-original-07-v4.webp';
import imgOriginal08 from '../../assets/images/inicio-original-08-v4.webp';
import imgOriginal09 from '../../assets/images/inicio-original-09-v4.webp';
import imgOriginal10 from '../../assets/images/inicio-original-10-v4.webp';
import imgOriginal11 from '../../assets/images/inicio-original-11-v4.webp';
import imgOriginal12 from '../../assets/images/inicio-original-12-v4.webp';
import imgOriginal13 from '../../assets/images/inicio-original-13-v4.webp';
import imgOriginal14 from '../../assets/images/inicio-original-14-v4.webp';
import imgSemana from '../../assets/images/inicio-semana-v4.webp';
import imgDescCriacao from '../../assets/images/inicio-descobrir-criacao-v4.webp';
import imgDescProdigo from '../../assets/images/inicio-descobrir-prodigo-v4.webp';
import imgDescSinai from '../../assets/images/inicio-descobrir-sinai-v4.webp';
import imgDescMateus from '../../assets/images/inicio-descobrir-mateus-v4.webp';
import imgDescTempestade from '../../assets/images/inicio-descobrir-tempestade-v4.webp';
import imgDescDavi from '../../assets/images/inicio-descobrir-davi-v4.webp';
import imgDescSermao from '../../assets/images/inicio-descobrir-sermao-v4.webp';
import imgRetomeBiblia from '../../assets/images/inicio-retome-biblia-v4.webp';
import imgRetomeAnotacoes from '../../assets/images/inicio-retome-anotacoes-v4.webp';
import imgRetomeMarcacoes from '../../assets/images/inicio-retome-marcacoes-v4.webp';
import imgRetomeFavoritos from '../../assets/images/inicio-retome-favoritos-v4.webp';
import imgOuvir from '../../assets/images/inicio-ouvir-radio-pregacao-podcast-v1.webp';
import imgDevocional from '../../assets/images/devocional/dev-capa-amanhecer-v1.webp';
import imgCentralOracao from '../../assets/images/central-oracao-banner.webp';

// Quiz sob demanda: não baixa na abertura da inicial. Baixa em tempo
// ocioso logo depois dela (ver efeito no componente), ou antes se o
// cartão se aproximar da tela / chegar pelo destino `quiz` da busca.
// Fábrica (não um lazy único) para "Tentar novamente" baixar de novo
// após uma falha, em vez de repetir o erro guardado do lazy.
const criarQuizBiblico = () => lazy(() => import('../components/QuizBiblico'));
import { ligarRadio } from '../player/radioDalet';
import { propsPrecarga } from '../ui/precargaModulo';
import { booleanValue, usePersistedState } from '../core/usePersistedState';

// História da Palavra de hoje sob demanda: só baixa ao tocar para
// abrir (20 dez 2026); a inicial não paga o pedaço na abertura.
const DailyWordStory = lazy(() => import('../components/DailyWordStory'));

// Cache curto da Inicial (corte lote 3, 29 dez 2026): versículo do
// dia guardado por data+referência e vitrine Descobrir por 30 min,
// para reabrir sem competir com a abertura. Dado velho nunca é
// servido: fora da validade, busca de novo como antes.
const CHAVE_VITRINE = 'dalet-inicio-vitrine-descobrir-v1';
const VALIDADE_VITRINE_MS = 30 * 60_000;
function lerVitrineGuardada(): DiscoverWord[] | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE_VITRINE);
    if (!bruto) return null;
    const dados = JSON.parse(bruto) as { em?: number; palavras?: unknown };
    if (!dados.em || Date.now() - dados.em > VALIDADE_VITRINE_MS) return null;
    if (!Array.isArray(dados.palavras)) return null;
    const palavras = dados.palavras.filter(
      (w): w is DiscoverWord =>
        !!w && typeof w === 'object'
        && typeof (w as DiscoverWord).code === 'string'
        && typeof (w as DiscoverWord).originalWord === 'string',
    );
    return palavras.length ? palavras : null;
  } catch { return null; }
}
function guardarVitrine(palavras: DiscoverWord[]): void {
  try {
    window.localStorage.setItem(CHAVE_VITRINE, JSON.stringify({ em: Date.now(), palavras }));
  } catch { /* sem espaço: segue sem cache */ }
}
function chavePalavraHoje(ref: string): string {
  const hoje = new Date();
  const data = `${hoje.getFullYear()}-${hoje.getMonth() + 1}-${hoje.getDate()}`;
  return `dalet-palavra-hoje-v1:${data}:${ref}`;
}
function lerPalavraGuardada(ref: string): string | null {
  try { return window.localStorage.getItem(chavePalavraHoje(ref)); } catch { return null; }
}
function guardarPalavra(ref: string, texto: string): void {
  try { window.localStorage.setItem(chavePalavraHoje(ref), texto); } catch { /* segue sem cache */ }
}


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
          ? 'Toque para carregar o quiz.'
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
 * Imagens no padrão da aplicação, cada cartão com a sua; se a
 * imagem não carregar, o gradiente sustenta o cartão.
 */

// Imagens da faixa Para hoje até o fim recriadas no padrão da
// aplicação (20 dez 2026): pintura clássica sóbria, cada cartão com
// imagem própria do seu assunto, nenhuma duplicada.
const ORIGINAL_ART = [imgOriginal01,imgOriginal02,imgOriginal03,imgOriginal04,imgOriginal05,imgOriginal06,imgOriginal07,imgOriginal08,imgOriginal09,imgOriginal10,imgOriginal11,imgOriginal12,imgOriginal13,imgOriginal14].map((src) => ({ src }));

/** Imagem de fundo do cartão com véu de legibilidade e crédito discreto.
 *  Se a imagem falhar, some e o gradiente/cor do cartão sustenta.
 *  `creditoNoFluxo`: o chamador mostra o crédito no fluxo do cartão
 *  (abaixo do subtítulo) em vez de absoluto no canto — nos cartões
 *  estreitos o crédito absoluto quebra em 2–3 linhas e sobe por cima
 *  do subtítulo; no fluxo, o cartão cresce e nunca sobrepõe. */
function CardArt({ art, veil, opacity = 0.5, sizes = '(max-width: 767px) 100vw, 50vw', creditoNoFluxo = false, posicao = 'center', espelhar = false, prioridade = false }: {
  art: { src: string; srcSet?: string; credit?: string }; veil: string; opacity?: number; sizes?: string; creditoNoFluxo?: boolean; posicao?: string; espelhar?: boolean;
  /** Só a matéria de capa (primeira tela): baixa já, sem esperar a
   *  rolagem — era lazy e a capa pintava atrasada (20 dez 2026). */
  prioridade?: boolean;
}) {
  return (
    <>
      <img src={art.src} srcSet={art.srcSet} sizes={sizes} alt="" aria-hidden="true" loading={prioridade ? 'eager' : 'lazy'} fetchPriority={prioridade ? 'high' : undefined} decoding="async" referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity, objectPosition: posicao, transform: espelhar ? 'scaleX(-1)' : undefined, filter: 'saturate(1.02) contrast(1.00) brightness(0.98)' }}
        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: veil }} />
      {!creditoNoFluxo && art.credit && (
        <span className="absolute bottom-1.5 right-2.5 text-[10px] leading-tight text-white/70 pointer-events-none">{art.credit}</span>
      )}
    </>
  );
}


/** Carrossel horizontal da inicial (Para hoje, No original e
 *  Descobrir — 20 dez 2026): rodinha do mouse sobre ele move na
 *  horizontal e libera a página no fim/início (decisão pura em
 *  carrosselInicio.ts); arraste/toque rolam nativamente e as setas
 *  andam uma tela. Conteúdo e destinos são os mesmos de antes. */
function CarrosselInicio({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  const trilhoRef = useRef<HTMLDivElement | null>(null);
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [podeAvancar, setPodeAvancar] = useState(false);

  useEffect(() => {
    const trilho = trilhoRef.current;
    if (!trilho) return;
    const atualizarSetas = () => {
      const maximo = trilho.scrollWidth - trilho.clientWidth;
      setPodeVoltar(trilho.scrollLeft > 1);
      setPodeAvancar(trilho.scrollLeft < maximo - 1);
    };
    // Alvo acumulado + aproximação suave por quadro (23 dez 2026,
    // relato de Genildo: alguns carrosséis não giravam). O encaixe
    // (scroll-snap) puxava giros curtos de volta, como já corrigido
    // na aba Ler: desliga durante o giro e religa ao parar. O passo
    // é curto e amortecido, sem movimento extravagante; nas pontas
    // a rodinha volta para a página.
    let alvo: number | null = null;
    let quadro = 0;
    let restaurarSnap: number | undefined;
    const movimentoReduzido = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const aproximar = () => {
      quadro = 0;
      if (alvo === null) return;
      const distancia = alvo - trilho.scrollLeft;
      if (Math.abs(distancia) < 0.5) {
        trilho.scrollLeft = alvo;
        alvo = null;
        return;
      }
      trilho.scrollLeft += distancia * 0.18;
      quadro = window.requestAnimationFrame(aproximar);
    };
    const aoRodarRodinha = (evento: WheelEvent) => {
      const delta = decidirRolagemCarrossel({
        deltaX: evento.deltaX,
        deltaY: evento.deltaY,
        deltaMode: evento.deltaMode,
        ctrlKey: evento.ctrlKey,
        scrollLeft: alvo ?? trilho.scrollLeft,
        scrollWidth: trilho.scrollWidth,
        clientWidth: trilho.clientWidth,
      });
      if (delta === null) return;
      evento.preventDefault();
      trilho.style.scrollSnapType = 'none';
      window.clearTimeout(restaurarSnap);
      restaurarSnap = window.setTimeout(() => {
        trilho.style.scrollSnapType = '';
      }, 220);
      const maximo = trilho.scrollWidth - trilho.clientWidth;
      alvo = Math.min(maximo, Math.max(0, (alvo ?? trilho.scrollLeft) + delta));
      if (movimentoReduzido()) {
        trilho.scrollLeft = alvo;
        alvo = null;
        return;
      }
      if (!quadro) quadro = window.requestAnimationFrame(aproximar);
    };
    const cancelarSuavidade = () => {
      alvo = null;
      if (quadro) window.cancelAnimationFrame(quadro);
      quadro = 0;
    };
    atualizarSetas();
    trilho.addEventListener('wheel', aoRodarRodinha, { passive: false });
    trilho.addEventListener('scroll', atualizarSetas, { passive: true });
    trilho.addEventListener('pointerdown', cancelarSuavidade);
    trilho.addEventListener('touchstart', cancelarSuavidade, { passive: true });
    window.addEventListener('resize', atualizarSetas);
    return () => {
      trilho.removeEventListener('wheel', aoRodarRodinha);
      trilho.removeEventListener('scroll', atualizarSetas);
      trilho.removeEventListener('pointerdown', cancelarSuavidade);
      trilho.removeEventListener('touchstart', cancelarSuavidade);
      window.removeEventListener('resize', atualizarSetas);
      cancelarSuavidade();
      window.clearTimeout(restaurarSnap);
    };
  }, [children]);

  const andar = (direcao: 1 | -1) => {
    const trilho = trilhoRef.current;
    if (!trilho) return;
    trilho.scrollBy({ left: direcao * trilho.clientWidth * 0.8, behavior: 'smooth' });
  };
  const classeSeta = 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--home-border)] bg-[var(--home-surface)] text-[var(--home-ink)] shadow-sm transition-opacity cursor-pointer disabled:opacity-35 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69B3A]';

  return (
    <div>
      <div className="mb-2 flex justify-end gap-2">
        <button type="button" onClick={() => andar(-1)} disabled={!podeVoltar} aria-label={`Voltar no carrossel ${rotulo}`} className={classeSeta}>
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => andar(1)} disabled={!podeAvancar} aria-label={`Avançar no carrossel ${rotulo}`} className={classeSeta}>
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <div ref={trilhoRef} role="region" aria-label={`Carrossel ${rotulo}`} tabIndex={0}
        onKeyDown={(evento) => {
          if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
            evento.preventDefault();
            andar(evento.key === 'ArrowRight' ? 1 : -1);
          }
        }}
        className="dalet-home-carrossel flex gap-3.5 overflow-x-auto pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C69B3A]">
        {children}
      </div>
    </div>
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
  icon: typeof BookOpen; bg: string; ink: string; art: { src: string };
  /** Atalho que só faz sentido no simples (no estudo já está no menu). */
  soSimples?: boolean;
}> = [
  { label: 'Bíblia', subtitle: 'Leitor com áudio', moduleId: 'leitura-biblica', icon: BookOpen, bg: '#176B3A', ink: '#fff', art: { src: imgHojeBiblia } },
  { label: 'Descobrir', subtitle: 'Buscar e explorar', moduleId: 'descobrir', icon: Compass, bg: '#0B4F9E', ink: '#fff', art: { src: imgHojeDescobrir } },
  { label: 'Pesquisa', subtitle: 'Busca avançada', moduleId: 'pesquisa-avancada', icon: Search, bg: '#9A6206', ink: '#fff', art: { src: imgHojePesquisa } },
  { label: 'Caderno', subtitle: 'Suas anotações', moduleId: 'notas-estudo', icon: NotebookPen, bg: '#2F7A32', ink: '#fff', art: { src: imgHojeCaderno } },
  { label: 'Ouvir', subtitle: 'Áudio do capítulo', moduleId: 'leitura-biblica', icon: Headphones, bg: '#8E2455', ink: '#fff', art: { src: imgHojeOuvir } },
  { label: 'Morfologia', subtitle: 'Forma das palavras', moduleId: 'analise-morfologica', icon: Languages, bg: '#08707E', ink: '#fff', art: { src: imgHojeMorfologia } },
  { label: 'Biblioteca', subtitle: 'Prateleiras para ler', moduleId: 'biblioteca-biblica', icon: BookMarked, bg: '#3E4A2A', ink: '#fff', art: { src: imgHojeBiblioteca }, soSimples: true },
  { label: 'Assistente', subtitle: 'Pergunte sobre a Bíblia', moduleId: 'assistente-investigacao', icon: Sparkles, bg: '#0B4F9E', ink: '#fff', art: { src: imgHojeAssistente }, soSimples: true },
];

const ART_CARDS: Array<{
  kicker: string; title: string; reference: string;
  art: { src: string }; gradient: string;
}> = [
  { kicker: 'GÊNESIS', title: 'No princípio, Deus', reference: 'Gênesis 1:1', art: { src: imgDescCriacao }, gradient: 'linear-gradient(135deg,#3B2A5D,#7A2E4D)' },
  { kicker: 'PARÁBOLA', title: 'O pai que corre ao encontro', reference: 'Lucas 15:20', art: { src: imgDescProdigo }, gradient: 'linear-gradient(135deg,#5D3A1A,#9B4436)' },
  { kicker: 'ÊXODO', title: 'A Lei dada no Sinai', reference: 'Êxodo 20:1', art: { src: imgDescSinai }, gradient: 'linear-gradient(135deg,#1A3A4F,#224B79)' },
  { kicker: 'EVANGELHO', title: 'Segue-me', reference: 'Mateus 9:9', art: { src: imgDescMateus }, gradient: 'linear-gradient(135deg,#2A2A2A,#5D4A1A)' },
  { kicker: 'FÉ NA TEMPESTADE', title: 'Quem é este?', reference: 'Marcos 4:41', art: { src: imgDescTempestade }, gradient: 'linear-gradient(135deg,#0F3B4C,#1A524F)' },
  { kicker: 'HISTÓRIA', title: 'Davi diante de Golias', reference: '1 Samuel 17:45', art: { src: imgDescDavi }, gradient: 'linear-gradient(135deg,#4A1F1F,#7A2E2E)' },
  { kicker: 'SERMÃO DO MONTE', title: 'Bem-aventurados', reference: 'Mateus 5:3', art: { src: imgDescSermao }, gradient: 'linear-gradient(135deg,#3E6B35,#1A524F)' },
];

const SOMBRA_TEXTO = { textShadow: '0 1px 12px rgba(0,0,0,0.55)' };
const CLASSE_CARTAO = 'dalet-home-vivid-card relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6 text-left text-white cursor-pointer min-h-[11.5rem] lg:min-h-[12.5rem]';
const CLASSE_ETIQUETA = 'text-[13px] font-bold tracking-[0.18em] uppercase text-[#F2C94C]';
const CLASSE_CTA = 'inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#F2C94C] px-6 text-[15px] font-bold shadow-lg';
const CLASSE_TITULO_CARTAO = 'dalet-home-serif text-[1.5rem] sm:text-[1.65rem] lg:text-[1.8rem] leading-tight font-semibold mt-2';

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
  // Card da Central de Oração (28 dez 2026): discreto e
  // dispensável; dispensar persiste neste aparelho.
  const [cardOracaoDispensado, setCardOracaoDispensado] = usePersistedState(
    'dalet-inicio-card-oracao-dispensado-v1', false, booleanValue,
  );
  // Celular estreito (21 dez 2026, print de Genildo): o exemplo
  // longo da busca cortava na tela; abaixo de 640px o exemplo é
  // curto e cabe inteiro. Na web o exemplo de sempre não muda.
  const [telaEstreita, setTelaEstreita] = useState(
    () => typeof window !== 'undefined'
      && window.matchMedia('(max-width: 639px)').matches,
  );
  useEffect(() => {
    const consulta = window.matchMedia('(max-width: 639px)');
    const aoMudar = () => setTelaEstreita(consulta.matches);
    aoMudar();
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
  }, []);
  const [words, setWords] = useState<DiscoverWord[]>(() => lerVitrineGuardada() ?? []);
  const [wordsError, setWordsError] = useState(false);
  const [dailyText, setDailyText] = useState<string | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [escolhaOuvirAberta, setEscolhaOuvirAberta] = useState(false);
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
    if (!simples && !lerVitrineGuardada()) {
      fetchFeaturedDiscoverWords()
        .then((w) => { guardarVitrine(w); if (alive) setWords(w); })
        .catch(() => { if (alive) setWordsError(true); });
    }
    const palavraGuardada = lerPalavraGuardada(dailyReference);
    if (palavraGuardada) {
      setDailyText(palavraGuardada);
    } else {
      getBiblicalTextService()
        .getVerse(daily.bookId, daily.chapter, daily.verse, 'ARC')
        .then((v) => {
          if (v) guardarPalavra(dailyReference, v.text);
          if (alive && v) setDailyText(v.text);
        })
        .catch(() => undefined);
    }
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simples]);

  // Quiz só baixa quando o cartão se aproxima da tela ou no
  // toque — nada em tempo ocioso competindo com o clique em
  // "Retome a leitura" (desempenho, 24 dez 2026).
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
        summary: 'Busca na Bíblia a partir da página inicial.',
        availabilityLabel: 'Descobrir', iconName: 'search',
        targetModuleId: 'descobrir', contextNotes: [`Termo buscado: ${term}`],
      });
    }
  };

  const openVerse = (reference: string) => {
    const ref = parseBibleReference(reference);
    onNavigateModule(
      'leitura-biblica',
      ref?.chapter
        ? abrirVersiculo(ref.bookId, ref.chapter, ref.verse ?? undefined)
        : undefined,
    );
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
      availabilityLabel: 'Dicionário Strong', iconName: 'book-marked',
      targetModuleId: 'dicionario-strong',
      contextNotes: [`Código Strong: ${word.code}`, `Palavra original: ${word.originalWord}`],
    });
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    openDiscoverSearch(searchQuery);
  };

  // Sumário da barra escura (padrão revista Genealogias, 22 dez
  // 2026): só aponta para seções reais desta tela. No Simples,
  // Strong/Interlinear não estão na tela, então o sumário lista
  // as seções reais do Simples.
  const sumario: Array<{ rotulo: string; alvo: string }> = simples
    ? [
        { rotulo: `Continue em ${continueLabel}`, alvo: 'inicio-continuar' },
        { rotulo: 'Buscar na Bíblia', alvo: 'inicio-descobrir' },
        { rotulo: 'Devocional de hoje', alvo: 'inicio-devocional' },
        { rotulo: 'Biblioteca', alvo: 'inicio-biblioteca' },
        { rotulo: 'Palavra de hoje', alvo: 'inicio-palavra-hoje' },
      ]
    : [
        { rotulo: `Continue em ${continueLabel}`, alvo: 'inicio-continuar' },
        { rotulo: 'Palavras no original', alvo: 'inicio-descobrir' },
        { rotulo: 'Devocional de hoje', alvo: 'inicio-devocional' },
        { rotulo: 'Dicionário Strong', alvo: 'inicio-strong' },
        { rotulo: 'Bíblia Interlinear', alvo: 'inicio-interlinear' },
        { rotulo: 'Ouvir', alvo: 'inicio-ouvir' },
      ];


  const sectionTitle = 'dalet-home-serif text-[1.45rem] sm:text-[1.95rem] font-semibold text-[var(--home-ink)]';

  return (
    <div data-home-theme={homeTheme} className="dalet-home-scope min-h-full overflow-x-clip">
      {/* Margem ampla única do padrão revista Genealogias
          (22 dez 2026), a mesma de Arqueologia/Descobrir. */}
      <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 pb-8">
        {/* Padrão revista Genealogias: barra de sumário escura,
            manchete DALET | INÍCIO e o assunto (saudação, busca,
            matéria de capa e balões de destino, como estavam). */}
        <SumarioRevista
          rotulo="DALET | INÍCIO"
          titulo="DALET | INÍCIO"
          chamada={simples
            ? 'Leia e escute a Bíblia, busque uma passagem e guarde suas anotações — pergunte com as suas palavras.'
            : 'Estudos, palavras no original, dicionário Strong em português e a Bíblia completa — pergunte com as suas palavras.'}
          itens={sumario.map((item) => ({ id: item.alvo, rotulo: item.rotulo }))}
        />

        {/* Saudação real + busca */}
        <section aria-labelledby="home-search-heading">
          <div className="min-w-0">
            <h2 id="home-search-heading" className="dalet-home-serif dalet-revista-manchete text-[1.92rem] sm:text-[3rem] lg:text-[3.35rem] xl:text-[3.65rem] font-semibold leading-[1.12] sm:leading-[1.05]" style={{ textWrap: 'balance' }}>
              {greeting(now)}. {simples ? 'O que você quer ler hoje?' : 'O que você quer estudar hoje?'}
            </h2>
            <form onSubmit={handleSearchSubmit} role="search" aria-label="Pesquisa na Biblioteca Dalet" className="dalet-revista-busca mt-5 sm:mt-6 flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 sm:pl-5 shadow-[0_10px_28px_rgba(60,45,10,0.14)] focus-within:ring-2 focus-within:ring-[#C69B3A] lg:max-w-[62rem]">
              <Search className="w-5 h-5 shrink-0 text-[#374151] pointer-events-none" />
              <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={telaEstreita ? (simples ? 'Ex.: Romanos 8:1 · graça' : 'Ex.: graça · Romanos 8:1') : (simples ? 'Ex.: Romanos 8:1 · graça · quem foi Davi?' : 'Ex.: quem foram os filisteus? · graça · Romanos 8:1')} aria-label="Campo principal de pesquisa" className="min-w-0 flex-1 bg-transparent py-2.5 sm:py-3 text-[14px] sm:text-[15px] text-[#141A16] placeholder:italic placeholder:text-[#505953] focus:outline-none" />
              <button type="submit" aria-label="Pesquisar" className="inline-flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full text-white shadow-[0_6px_18px_rgba(60,90,20,0.30)] cursor-pointer" style={{ backgroundColor: '#57A639' }}>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </section>

        {/* Matéria de capa: foto da cruz/amanhecer já publicada.
            Destino real e declarado: continuar a leitura na
            posição salva — o mesmo destino do balão verde abaixo.
            Nada de artigo inventado. */}
        <section aria-label="Matéria de capa">
          <button type="button" {...propsPrecarga('leitura-biblica')} onClick={() => onNavigateModule('leitura-biblica')} aria-label={`Matéria de capa: retome a leitura de hoje em ${continueLabel}`} className="dalet-home-hero rounded-[1.75rem] dalet-revista-capa relative block w-full overflow-hidden text-left text-white cursor-pointer" style={{ background: 'linear-gradient(100deg,#07271F 0%,#0B3D2E 42%,#7A4A16 100%)' }}>
            <CardArt art={{ src: heroAmanhecer }} sizes="(max-width: 1400px) 100vw, 1400px" opacity={1} posicao="center" prioridade veil="linear-gradient(90deg,rgba(3,31,27,0.84) 0%,rgba(3,31,27,0.72) 30%,rgba(4,38,32,0.42) 54%,rgba(4,38,32,0) 72%)" />
            {/* Véu localizado só atrás do texto: corrige o branco
                sobre o céu claro sem escurecer a foto inteira. */}
            <span aria-hidden="true" className="dalet-revista-capa-veu absolute inset-y-0 left-0 w-[86%] sm:w-[72%] lg:w-[58%] pointer-events-none" />
            <span className="relative flex min-h-[13.5rem] lg:min-h-[15.5rem] flex-col justify-center p-5 sm:p-7 lg:px-10 lg:py-8" style={{ textShadow: '0 1px 16px rgba(0,0,0,0.65), 0 0 42px rgba(3,31,27,0.55)' }}>
              <span className="flex items-center gap-2.5 sm:gap-3 text-[11.5px] sm:text-sm font-bold tracking-[0.18em] sm:tracking-[0.24em] uppercase text-[#F2C94C]">
                Matéria de capa
                <span aria-hidden="true" className="inline-block h-px w-8 sm:w-12 shrink-0 bg-[#F2C94C]/80" />
              </span>
              <span className="dalet-home-serif mt-2 block max-w-[36rem] text-[1.75rem] sm:text-[2.5rem] lg:text-[2.7rem] font-semibold leading-[1.08] sm:leading-[1.05]" style={{ textWrap: 'balance' }}>Retome a leitura de hoje</span>
              <span className="mt-2.5 sm:mt-3 block max-w-[30rem] text-[15px] sm:text-[16.5px] leading-relaxed text-white/95">Sua leitura está em {continueLabel} — retome exatamente de onde parou, com áudio e anotações.</span>
              <span className="mt-4 inline-flex min-h-[48px] w-fit max-w-full flex-wrap items-center gap-2.5 rounded-full bg-[#F2C94C] px-5 sm:px-6 py-2 text-[15px] sm:text-base leading-snug font-bold text-[#173F1B] shadow-lg">Continuar em {continueLabel} <ArrowRight aria-hidden="true" className="w-[18px] h-[18px]" /></span>
            </span>
          </button>
        </section>

        {/* Troca de modo: mesmo banner verde de destaque nos dois
            modos (26 dez 2026); muda só ícone e texto. */}
        <section aria-label={simples ? 'Modo Estudo' : 'Modo simples'}>
          <ModoAppButton variante="destaque" />
        </section>

        {/* Continue lendo + próximo passo */}
        <section id="inicio-continuar" aria-label="Continue lendo" className="grid grid-cols-1 md:grid-cols-2 gap-4 scroll-mt-28">
          <button type="button" {...propsPrecarga('leitura-biblica')} onClick={() => onNavigateModule('leitura-biblica')} className={CLASSE_CARTAO} style={{ background: 'linear-gradient(100deg,#173011,#2E5A1B 55%,#58862A)' }}>
            <CardArt art={{ src: imgContinuar }} opacity={1} posicao="center 55%" veil="linear-gradient(90deg,rgba(16,38,8,0.68) 0%,rgba(24,52,12,0.34) 32%,rgba(24,52,12,0.02) 52%,rgba(24,52,12,0) 64%)" />
            <span className="relative block" style={SOMBRA_TEXTO}>
            <p className={CLASSE_ETIQUETA}>Seu próximo passo</p>
            <h3 className={CLASSE_TITULO_CARTAO}>Continue em {continueLabel}</h3>
            <p className="text-[15px] leading-relaxed text-white/92 mt-2 max-w-[25rem]">Retome exatamente de onde parou, com áudio e anotações.</p>
            <span className={`${CLASSE_CTA} mt-4 px-7 text-base text-[#173F1B]`}><span aria-hidden="true">▶</span> Continuar</span>
            </span>
          </button>
          <button id="inicio-descobrir" type="button" {...propsPrecarga('descobrir')} onClick={() => onNavigateModule('descobrir')} className={`${CLASSE_CARTAO} scroll-mt-28`} style={{ background: 'linear-gradient(100deg,#071F4D,#0B4F9E 55%,#1B7FB8)' }}>
            <CardArt art={{ src: imgDescobrir }} opacity={1} posicao="center" veil="linear-gradient(90deg,rgba(4,25,64,0.66) 0%,rgba(7,43,92,0.32) 32%,rgba(7,43,92,0.02) 52%,rgba(7,43,92,0) 64%)" />
            <span className="relative block" style={SOMBRA_TEXTO}>
            <p className={CLASSE_ETIQUETA}>Descobrir</p>
            <h3 className={CLASSE_TITULO_CARTAO}>{simples ? 'Buscar na Bíblia' : 'Palavras no original, em português'}</h3>
            <p className="text-[14px] text-white/90 mt-1">{simples
              ? 'Encontre uma passagem, uma palavra ou um personagem.'
              : 'Hebraico e grego com Strong, ocorrências e referências cruzadas.'}</p>
            <span className={`${CLASSE_CTA} mt-4 px-7 text-base text-[#173F1B]`}><Compass className="w-[18px] h-[18px]" /> Explorar</span>
            </span>
          </button>
        </section>

        {/* Devocional na inicial (26 dez 2026): banner nos dois
            modos, imagem da capa do módulo, um toque abre. */}
        <section id="inicio-devocional" aria-label="Devocional" className="scroll-mt-28">
          <button type="button" {...propsPrecarga('devocional')} onClick={() => onNavigateModule('devocional')} className="dalet-home-vivid-card relative w-full overflow-hidden rounded-[1.75rem] p-5 sm:p-8 text-left text-white cursor-pointer min-h-[13rem] sm:min-h-[15rem] flex items-center" style={{ background: 'linear-gradient(100deg,#2A1608,#5A3410 55%,#9A6206)' }}>
            <CardArt art={{ src: imgDevocional }} sizes="100vw" opacity={1} posicao="72% center" veil="linear-gradient(90deg,rgba(34,18,4,.92),transparent 82%)" />
            <span className="relative block" style={SOMBRA_TEXTO}>
              <span className="flex items-center gap-2 text-[12px] font-bold tracking-[0.18em] uppercase text-[#F2C94C]"><Flame className="w-[18px] h-[18px]" /> Devocional de hoje</span>
              <span className="dalet-home-serif block text-[1.65rem] sm:text-3xl font-semibold mt-2 leading-tight">Encontro com Deus na Palavra</span>
              <span className="block text-[14px] text-white/90 mt-2 max-w-xl">{simples ? 'Leitura, reflexão, oração e aplicação para o seu dia.' : 'Reflexão e oração — com original, contexto e perguntas.'}</span>
              <span className={`${CLASSE_CTA} mt-5 text-[#3A2205]`}><Flame className="w-[18px] h-[18px]" /> Abrir o Devocional</span>
            </span>
          </button>
        </section>

        {/* Central de Oração na inicial (28 dez 2026): card
            discreto e dispensável, nos dois modos, um toque abre.
            Dispensar persiste; o menu continua sendo a porta. */}
        {!cardOracaoDispensado && (
          <section id="inicio-central-oracao" aria-label="Central de Oração" className="scroll-mt-28">
            <div className="dalet-home-vivid-card relative flex min-h-[13rem] items-center overflow-hidden rounded-[1.75rem] p-5 text-white sm:min-h-[15rem] sm:p-8" style={{ background: 'linear-gradient(110deg,#12291B,#1E5B3A 60%,#8A5A12)' }}>
              <CardArt art={{ src: imgCentralOracao }} sizes="100vw" opacity={1} posicao="72% center" veil="linear-gradient(90deg,rgba(8,24,14,.94),rgba(8,24,14,.55) 55%,transparent 88%)" />
              <button type="button" aria-label="Dispensar o card da Central de Oração" onClick={() => setCardOracaoDispensado(true)} className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/35 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
              <div className="relative block" style={SOMBRA_TEXTO}>
                <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#F2C94C]"><Flame className="h-[18px] w-[18px]" /> Central de Oração</p>
                <p className="dalet-home-serif mt-2 text-[1.65rem] font-semibold leading-tight sm:text-3xl">Um momento com Deus, agora</p>
                <p className="mt-2 max-w-xl text-[14px] text-white/90">Ore guiado pela Palavra, guarde seus pedidos e veja Deus responder — só neste aparelho.</p>
                <button type="button" {...propsPrecarga('central-oracao')} onClick={() => onNavigateModule('central-oracao')} className={`${CLASSE_CTA} mt-5 text-[#173F1B]`}>
                  <Flame className="h-[18px] w-[18px]" /> Orar agora
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Estudos avançados + ferramentas: os balões vinho e roxo
            da imagem aprovada, logo depois de continuar/descobrir.
            Saíram dos atalhos para não duplicar. Só no Estudo,
            como os próprios módulos. */}
        {!simples && (
        <section aria-label="Dicionário Strong e Bíblia Interlinear" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button id="inicio-strong" type="button" {...propsPrecarga('dicionario-strong')} onClick={() => onNavigateModule('dicionario-strong')} className={`${CLASSE_CARTAO} scroll-mt-28`} style={{ background: 'linear-gradient(100deg,#4A1020,#7A1730 55%,#A83246)' }}>
            <CardArt art={{ src: imgStrong }} opacity={1} posicao="center 68%" veil="linear-gradient(90deg,rgba(58,8,24,0.62) 0%,rgba(90,16,38,0.28) 34%,rgba(90,16,38,0.02) 54%,rgba(90,16,38,0) 66%)" />
            <span className="relative block" style={SOMBRA_TEXTO}>
            <p className={CLASSE_ETIQUETA}>Estudos avançados</p>
            <h3 className={CLASSE_TITULO_CARTAO}>Dicionário Strong</h3>
            <p className="text-[15px] leading-relaxed text-white/92 mt-2 max-w-[25rem]">Verbetes hebraicos e gregos em português, com raízes e ocorrências.</p>
            <span className={`${CLASSE_CTA} mt-4 text-[#3D0A18]`}>Abrir o dicionário</span>
            </span>
          </button>
          <button id="inicio-interlinear" type="button" {...propsPrecarga('biblia-interlinear')} onClick={() => onNavigateModule('biblia-interlinear')} className={`${CLASSE_CARTAO} scroll-mt-28`} style={{ background: 'linear-gradient(100deg,#2E1454,#4B2380 55%,#6B3FA8)' }}>
            <CardArt art={{ src: imgInterlinear }} opacity={1} posicao="center 55%" veil="linear-gradient(90deg,rgba(38,14,74,0.62) 0%,rgba(64,28,112,0.28) 34%,rgba(64,28,112,0.02) 54%,rgba(64,28,112,0) 66%)" />
            <span className="relative block" style={SOMBRA_TEXTO}>
            <p className={CLASSE_ETIQUETA}>Ferramentas</p>
            <h3 className={CLASSE_TITULO_CARTAO}>Bíblia Interlinear</h3>
            <p className="text-[15px] leading-relaxed text-white/92 mt-2 max-w-[25rem]">O texto original alinhado palavra por palavra com a tradução.</p>
            <span className={`${CLASSE_CTA} mt-4 text-[#2E1454]`}>Abrir a interlinear</span>
            </span>
          </button>
        </section>
        )}

        {/* Biblioteca ilustrada: prateleiras para ler — imagem de
            biblioteca no padrão pintura clássica sóbria (20 dez 2026
            às 02:13), no lugar do códice aberto, para não repetir o
            livro dos balões vizinhos. */}
        <section id="inicio-biblioteca" aria-label="Biblioteca" className="dalet-inicio-abaixo-dobra scroll-mt-28">
          <button type="button" {...propsPrecarga('biblioteca-biblica')} onClick={() => onNavigateModule('biblioteca-biblica', abrirLeitura())} className="dalet-home-vivid-card relative w-full overflow-hidden rounded-[1.75rem] p-5 sm:p-8 text-left text-white cursor-pointer" style={{ background: 'linear-gradient(100deg,#0B3A3A,#12524C 55%,#1B7A6B)' }}>
            <CardArt art={{ src: imgBiblioteca }} opacity={1} posicao="center 48%" veil="linear-gradient(90deg,rgba(6,42,40,0.70) 0%,rgba(10,66,60,0.34) 34%,rgba(10,66,60,0.02) 54%,rgba(10,66,60,0) 66%)" />
            <span className="relative block" style={SOMBRA_TEXTO}>
              <p className={CLASSE_ETIQUETA}>Biblioteca</p>
              <h3 className="dalet-home-serif text-[1.4rem] sm:text-2xl font-semibold mt-1">Prateleiras para ler</h3>
              <p className="text-[14px] text-white/90 mt-1 max-w-xl">Clássicos da fé, personagens, povos e mundos e a introdução de cada livro — com capas ilustradas e leitura em página.</p>
              <span className={`${CLASSE_CTA} mt-5 text-[#3D0A18]`}>Abrir a Biblioteca</span>
            </span>
          </button>
        </section>

        {/* Ouvir (24 dez 2026): uma entrada só na inicial para
            Rádio, Pregação e Podcast, com imagem própria no
            padrão pintura clássica verde/dourado — rádio antigo,
            Bíblia no púlpito, microfone e fone. Os dois cartões
            de podcast que ficavam logo abaixo saíram por
            duplicidade; os episódios continuam dentro de Podcast.
            Só no Modo Estudo, como os módulos. */}
        {!simples && (
        <section id="inicio-ouvir" aria-label="Ouvir" className="dalet-inicio-abaixo-dobra scroll-mt-28 space-y-4">
          <h2 className={sectionTitle}>Ouvir</h2>
          <button type="button" onClick={() => setEscolhaOuvirAberta(true)} aria-haspopup="dialog" aria-label="Ouvir: escolher Rádio, Pregação ou Podcast" className="dalet-home-vivid-card relative w-full overflow-hidden rounded-[1.75rem] p-5 sm:p-8 text-left text-white cursor-pointer min-h-[17rem] sm:min-h-[19rem] flex items-center" style={{ background: 'linear-gradient(100deg,#10281A,#1D3A24 55%,#3A2E10)' }}>
            <CardArt art={{ src: imgOuvir }} sizes="(max-width: 1400px) 100vw, 1400px" opacity={1} posicao="72% center" veil="linear-gradient(90deg,rgba(8,28,18,0.90) 0%,rgba(8,28,18,0.62) 38%,rgba(8,28,18,0.08) 68%,rgba(8,28,18,0) 82%)" />
            <span className="relative block" style={{ textShadow: '0 1px 12px rgba(0,0,0,0.6)' }}>
              <span className="flex items-center gap-2 text-[12px] font-bold tracking-[0.18em] uppercase text-[#F2C94C]"><Radio className="w-[18px] h-[18px]" /> Ouvir</span>
              <span className="dalet-home-serif block text-[1.65rem] sm:text-3xl font-semibold mt-2 leading-tight max-w-[22rem]">Rádio, Pregação e Podcast</span>
              <span className="block text-[14px] text-white/90 mt-2 max-w-xl">Toque para escolher o que ouvir.</span>
              <span className="flex flex-wrap gap-2 mt-4" aria-hidden="true">
                <span className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#F2C94C]/70 bg-black/45 px-4 text-[13px] font-bold"><Radio className="w-4 h-4 text-[#F2C94C]" /> Rádio</span>
                <span className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#F2C94C]/70 bg-black/45 px-4 text-[13px] font-bold"><BookOpen className="w-4 h-4 text-[#F2C94C]" /> Pregação</span>
                <span className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#F2C94C]/70 bg-black/45 px-4 text-[13px] font-bold"><Headphones className="w-4 h-4 text-[#F2C94C]" /> Podcast</span>
              </span>
              <span className={`${CLASSE_CTA} mt-5 text-[#173F1B]`}><Headphones className="w-[18px] h-[18px]" /> Escolher</span>
            </span>
          </button>
          {escolhaOuvirAberta && (
            <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Escolher o que ouvir">
              <div className="w-full max-w-lg rounded-t-[1.75rem] bg-[#14100a] p-5 text-[#f7f0d8] shadow-2xl sm:rounded-[1.75rem] sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-bold tracking-[0.18em] uppercase text-[#F2C94C]">Rádio Dalet</p>
                    <h3 className="dalet-home-serif text-2xl font-semibold mt-1">O que você quer ouvir?</h3>
                  </div>
                  <button type="button" onClick={() => setEscolhaOuvirAberta(false)} aria-label="Fechar escolha" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-xl">×</button>
                </div>
                <div className="mt-5 grid gap-3">
                  <button type="button" onClick={() => { ligarRadio(); setEscolhaOuvirAberta(false); }} className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-white/20 px-4 text-left font-semibold hover:bg-white/10"><Radio className="w-5 h-5 text-[#F2C94C]" /> Rádio</button>
                  <button type="button" {...propsPrecarga('pregacao-dalet')} onClick={() => onNavigateModule('pregacao-dalet')} className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-white/20 px-4 text-left font-semibold hover:bg-white/10"><BookOpen className="w-5 h-5 text-[#F2C94C]" /> Pregação</button>
                  <button type="button" {...propsPrecarga('podcast-dalet')} onClick={() => onNavigateModule('podcast-dalet')} className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-white/20 px-4 text-left font-semibold hover:bg-white/10"><Headphones className="w-5 h-5 text-[#F2C94C]" /> Podcast</button>
                </div>
              </div>
            </div>
          )}
        </section>
        )}

        {/* Palavra de hoje — cartão que abre o story compartilhável */}
        <section id="inicio-palavra-hoje" aria-labelledby="palavra-hoje-heading" className="dalet-inicio-abaixo-dobra space-y-4 scroll-mt-28">
          <h2 id="palavra-hoje-heading" className={sectionTitle}>Palavra de hoje</h2>
          <div className="rounded-3xl overflow-hidden relative text-white shadow-md" style={{ background: daily.gradient }}>
            {/* Arte à direita no padrão dos cartões da casa (23 dez
                2026, print de Genildo): o recorte largo de ponta a
                ponta cortava os rostos e clareava a pintura. Cena
                inteira à direita, véu escuro à esquerda. */}
            {daily.art && <img src={daily.art.src} alt={daily.art.credit} loading="lazy" decoding="async" className="absolute inset-y-0 right-0 w-[72%] sm:w-[52%] h-full object-cover opacity-[0.96]" style={{ objectPosition: 'center 55%', filter: 'saturate(1.02) contrast(1.00) brightness(0.98)' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg,rgba(12,26,18,0.94) 0%,rgba(14,34,20,0.82) 38%,rgba(14,34,20,0.28) 62%,rgba(14,34,20,0) 80%)' }} />
            <button type="button" onClick={() => setStoryOpen(true)} aria-label={`Abrir Palavra de hoje: ${daily.phrase} ${dailyReference}`} className="relative block w-full text-left p-5 sm:p-8 cursor-pointer">
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.14em] sm:tracking-[0.18em] uppercase text-[#E4C77B]">Story do dia · {daily.theme}</p>
              <p className="dalet-home-serif text-[1.65rem] sm:text-4xl font-bold leading-tight max-w-xl mt-2" style={{ textWrap: 'balance' }}>{daily.phrase}</p>
              <p className="text-[15px] text-white/90 mt-2">{dailyReference} · ARC — toque para ver e compartilhar</p>
            </button>
            <div className="relative px-5 sm:px-8 pb-5 sm:pb-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => openVerse(dailyReference)} className="min-h-[44px] rounded-full bg-white px-5 text-sm font-semibold text-[#241A3D] cursor-pointer">Abrir no Leitor</button>
              {daily.art && <span className="text-xs text-white/75">{daily.art.credit}</span>}
            </div>
          </div>
        </section>

        {/* Atalhos */}
        <section aria-labelledby="atalhos-heading" className="dalet-inicio-abaixo-dobra space-y-4">
          <h2 id="atalhos-heading" className={sectionTitle}>Para hoje</h2>
          <CarrosselInicio rotulo="Para hoje">
            {SHORTCUTS.filter((item) => {
              const definicao = DALET_MODULES.find((m) => m.id === item.moduleId);
              if (!definicao || !moduloVisivelNoModo(definicao, modo)) return false;
              return simples || !item.soSimples;
            }).map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.label} type="button" onClick={() => onNavigateModule(item.moduleId)} className="dalet-home-vivid-card relative w-[11.5rem] sm:w-[15rem] shrink-0 snap-start overflow-hidden rounded-[1.75rem] p-4 sm:p-5 text-left cursor-pointer min-h-[150px] flex flex-col justify-between gap-3" style={{ backgroundColor: item.bg, color: item.ink }}>
                  <CardArt art={item.art} sizes="(max-width: 639px) 50vw, 25vw" opacity={1} posicao="72% center" veil="linear-gradient(180deg,rgba(0,0,0,0) 34%,rgba(0,0,0,0.36) 100%)" creditoNoFluxo />
                  <Icon className="relative w-7 h-7" />
                  <span className="relative">
                    <span className="block text-[17px] font-semibold leading-snug">{item.label}</span>
                    <span className="block text-[13px] opacity-90">{item.subtitle}</span>
                  </span>
                </button>
              );
            })}
          </CarrosselInicio>
        </section>

        {/* No original — só no Estudo */}
        {!simples && (
        <section aria-labelledby="original-heading" className="dalet-inicio-abaixo-dobra space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="original-heading" className={sectionTitle}>No original</h2>
              <p className="text-[15px] text-[var(--home-ink-muted)]">Toque numa palavra para abrir a ficha Strong em português.</p>
            </div>
            <button type="button" {...propsPrecarga('descobrir')} onClick={() => onNavigateModule('descobrir')} className="text-sm font-semibold text-[var(--home-teal)] shrink-0 cursor-pointer">Ver todas →</button>
          </div>
          {wordsError ? (
            <p className="dalet-home-card p-5 text-[15px] text-[var(--home-ink-muted)]">Não foi possível carregar as palavras agora. Confira a conexão e tente de novo.</p>
          ) : words.length === 0 ? (
            <p className="dalet-home-card p-5 text-[15px] text-[var(--home-ink-muted)]">Carregando palavras do original…</p>
          ) : (
            <CarrosselInicio rotulo="No original">
                {words.slice(0, 14).map((word, i) => (
                  <button key={word.code} type="button" onClick={() => openWord(word)} className="relative overflow-hidden w-52 shrink-0 snap-start rounded-3xl p-5 pb-8 text-left text-white cursor-pointer shadow-sm" style={{ background: ['linear-gradient(150deg,#1A524F,#0F3B4C)','linear-gradient(150deg,#6B4C9A,#3B2A5D)','linear-gradient(150deg,#9B4436,#7A2E4D)','linear-gradient(150deg,#224B79,#0F5E6B)'][i % 4] }}>
                    <CardArt art={ORIGINAL_ART[i % ORIGINAL_ART.length]} sizes="208px" opacity={0.74} veil="linear-gradient(165deg,rgba(0,0,0,0.20),rgba(0,0,0,0.40))" />
                    <span className="relative block" style={SOMBRA_TEXTO}>
                    <span className="text-xs font-semibold tracking-wider text-white/80">{word.code} · {word.language === 'hebrew' ? 'Hebraico' : 'Grego'} · PT · IA</span>
                    <span className="block max-w-full text-[2.3rem] sm:text-[2.6rem] leading-tight font-semibold mt-2 [overflow-wrap:anywhere]" dir={word.language === 'hebrew' ? 'rtl' : 'ltr'}>{word.originalWord}</span>
                    <span className="block italic text-[15px] text-white/90">{word.transliteration}</span>
                    <span className="block text-[15px] font-medium mt-1">{word.shortDefinitionPt}</span>
                    {word.occurrencesCount !== null && (
                      <span className="block text-[13px] text-white/80 mt-2">{word.occurrencesCount.toLocaleString('pt-BR')} ocorrências</span>
                    )}
                    </span>
                  </button>
                ))}
            </CarrosselInicio>
          )}
        </section>

        )}

        {/* Quiz bíblico em português (3 níveis) + Sua semana */}
        <section className="dalet-inicio-abaixo-dobra grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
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

          {/* Âncora da aba "Eu" da barra inferior (26 dez 2026): o
              bonequinho rola até aqui — sua semana, retome e estudos
              recentes logo abaixo. Quando o login existir, este é o
              lugar da conta; por enquanto, nada de "em breve". */}
          <div id="minha-atividade-dalet" className="dalet-home-card relative overflow-hidden p-5 sm:p-6 pb-8 space-y-4 scroll-mt-28">
            <img src={imgSemana} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.16 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <div className="relative flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--home-ink-muted)]">Sua semana</h3>
              <span className="text-sm font-semibold text-[#C2512C]">
                {weekActiveCount > 0 ? `${weekActiveCount} ${weekActiveCount === 1 ? 'dia' : 'dias'} de leitura` : 'Comece hoje'}
              </span>
            </div>
            <div className="relative grid grid-cols-7 gap-1.5 text-center">
              {week.map((day) => (
                <div key={day.label} className="space-y-1.5">
                  <p className={`text-[13px] ${day.today ? 'font-bold text-[#C2512C]' : 'text-[var(--home-ink-muted)]'}`}>{day.label}</p>
                  <div className="mx-auto aspect-square w-full max-w-10 sm:max-w-12 rounded-full flex items-center justify-center" style={{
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
                ? 'Sua leitura da semana.'
                : 'Abra o Leitor para começar.'}
            </p>
            <button type="button" {...propsPrecarga('leitura-biblica')} onClick={() => onNavigateModule('leitura-biblica')} className="relative min-h-[42px] px-4 rounded-full text-sm font-semibold text-white cursor-pointer" style={{ backgroundColor: '#C2512C' }}>
              Ler agora
            </button>
          </div>
        </section>

        {/* Descobrir — só no Estudo neste lote */}
        {!simples && (
        <section aria-labelledby="arte-heading" className="dalet-inicio-abaixo-dobra space-y-4">
          <div>
            <h2 id="arte-heading" className={sectionTitle}>Descobrir</h2>
            <p className="text-[15px] text-[var(--home-ink-muted)]">Passagens para descobrir — toque para ler no Leitor.</p>
          </div>
          <CarrosselInicio rotulo="Descobrir">
              {ART_CARDS.map((card) => (
                <button key={card.reference} type="button" onClick={() => openDiscover(card.reference)} className="w-[16.5rem] sm:w-80 shrink-0 snap-start rounded-3xl overflow-hidden relative text-left text-white cursor-pointer shadow-md aspect-[4/3]" style={{ background: card.gradient }}>
                  <img src={card.art.src} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'saturate(1.02) contrast(1.00) brightness(0.98)' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                  <span className="relative flex h-full flex-col justify-end p-5 space-y-1">
                    <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E4C77B]">{card.kicker}</span>
                    <span className="dalet-home-serif text-[1.35rem] sm:text-2xl font-semibold leading-snug">{card.title}</span>
                    <span className="text-sm text-white/90">{card.reference} · Abrir no Leitor →</span>
                  </span>
                </button>
              ))}
          </CarrosselInicio>
        </section>

        )}

        {/* Retome de onde parou: marcações, notas, favoritos */}
        <section aria-labelledby="retome-heading" className="dalet-inicio-abaixo-dobra space-y-4">
          <h2 id="retome-heading" className={sectionTitle}>Retome de onde parou</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button type="button" {...propsPrecarga('leitura-biblica')} onClick={() => onNavigateModule('leitura-biblica')} className="dalet-home-card relative overflow-hidden p-4 sm:p-5 pb-6 sm:pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={imgRetomeBiblia} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.2 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <BookOpen className="relative w-6 h-6 text-[#1A524F]" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Na Bíblia</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)] break-words">{continueLabel}</p>
            </button>
            <button type="button" {...propsPrecarga('notas-estudo')} onClick={() => onNavigateModule('notas-estudo')} className="dalet-home-card relative overflow-hidden p-4 sm:p-5 pb-6 sm:pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={imgRetomeAnotacoes} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.18 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <NotebookPen className="relative w-6 h-6 text-[#6B4C9A]" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Anotações</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{notes.length === 0 ? 'Nenhuma nota ainda' : `${notes.length} ${notes.length === 1 ? 'nota' : 'notas'}`}</p>
            </button>
            <button type="button" {...propsPrecarga('notas-estudo')} onClick={() => onNavigateModule('notas-estudo', abrirAnotacoes())} className="dalet-home-card relative overflow-hidden p-4 sm:p-5 pb-6 sm:pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={imgRetomeMarcacoes} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.18 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <Sparkles className="relative w-6 h-6 text-[#C69B3A]" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Marcações</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{Object.keys(highlights).length === 0 ? 'Nenhuma marcação ainda' : `${Object.keys(highlights).length} versículos marcados`}</p>
            </button>
            <button type="button" {...propsPrecarga('biblioteca-biblica')} onClick={() => onNavigateModule('biblioteca-biblica', abrirFavoritos())} className="dalet-home-card relative overflow-hidden p-4 sm:p-5 pb-6 sm:pb-7 text-left cursor-pointer min-h-[132px]">
              <img src={imgRetomeFavoritos} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.18 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <Star className="relative w-6 h-6 text-[#9B4436]" fill="currentColor" />
              <p className="relative font-semibold text-[var(--home-ink)] mt-3">Favoritos</p>
              <p className="relative text-[13px] text-[var(--home-ink-muted)]">{Object.keys(favorites).length === 0 ? 'Nenhum favorito ainda' : `${Object.keys(favorites).length} versículos favoritos`}</p>
            </button>
          </div>
          {notes.length > 0 && (
            <div className="dalet-home-card divide-y divide-[var(--home-border)] overflow-hidden">
              {notes.slice(0, 3).map((note) => (
                <button key={note.id} type="button" {...propsPrecarga('notas-estudo')} onClick={() => onNavigateModule('notas-estudo')} className="w-full px-5 py-3.5 text-left cursor-pointer hover:bg-[var(--home-surface-soft)]">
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

        {/* Rodapé editorial da revista: sem número de edição nem
            de página inventado. */}
        <footer className="dalet-revista-rodape" aria-label="Dalet Estudos, revista digital de pesquisa bíblica">
          <span aria-hidden="true" className="dalet-revista-filete flex-1 min-w-6" />
          <p className="dalet-revista-rodape-texto">DALET ESTUDOS — REVISTA DIGITAL DE PESQUISA BÍBLICA</p>
          <DaletSymbol size="sm" tone="gold" framed={false} aria-hidden="true" />
          <span aria-hidden="true" className="dalet-revista-filete flex-1 min-w-6" />
        </footer>
      </div>
      {storyOpen && (
        <Suspense fallback={null}>
        <DailyWordStory
          entry={daily}
          reference={dailyReference}
          verseText={dailyText}
          onClose={() => setStoryOpen(false)}
          onOpenReader={() => { setStoryOpen(false); openVerse(dailyReference); }}
        />
        </Suspense>
      )}
    </div>
  );
}