import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  Compass,
  FileText,
  GraduationCap,
  HelpCircle,
  History,
  Home,
  Landmark,
  Languages,
  Layers,
  Library,
  NotebookPen,
  PlayCircle,
  Search,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { DALET_HOME_INSTRUMENTS } from '../data/structuralCatalog';
import { useDaletHomeTheme } from '../services/homeTheme';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import './inicio-home.css';

const IMG_EDITORIAL_BANNER = '/src/assets/images/home_editorial_banner_1796657051635.jpg';
const IMG_PRAYER_REFLECTION = '/src/assets/images/home_prayer_reflection_1796657051512.jpg';
const IMG_WORD_TODAY = '/src/assets/images/home_word_today_1796657052308.jpg';
const IMG_DISCOVER_HISTORY = '/src/assets/images/home_discover_history_1796657052900.jpg';
const IMG_TUTORIAL_LANGUAGES = '/src/assets/images/home_tutorial_languages_1796657052552.jpg';
const IMG_DISCOVER_STUDY = '/src/assets/images/home_discover_study_1796657053411.jpg';

type TodayFilterId = 'tudo' | 'palavra' | 'jornada' | 'artigos';

interface TodayItem {
  id: string;
  filter: Exclude<TodayFilterId, 'tudo'>;
  kicker: string;
  title: string;
  subtitle: string;
  meta: string;
  moduleId: DaletModuleId;
}

const TODAY_ITEMS: TodayItem[] = [
  {
    id: 'today-word',
    filter: 'palavra',
    kicker: 'Leitura Bíblica',
    title: 'Meditação no texto sagrado',
    subtitle: 'Retome o capítulo em andamento com texto limpo e notas contextuais.',
    meta: '5 min · Leitor Bíblico',
    moduleId: 'leitura-biblica',
  },
  {
    id: 'today-journey',
    filter: 'jornada',
    kicker: 'Jornada Exegética',
    title: 'Roteiro de observação e contexto',
    subtitle: 'Investigue contexto histórico, termos originais e estrutura da perícope.',
    meta: '10 min · Lab. de Exegese',
    moduleId: 'laboratorio-exegese',
  },
  {
    id: 'today-article',
    filter: 'artigos',
    kicker: 'Biblioteca de Comentários',
    title: 'Leituras comparadas e obras clássicas',
    subtitle: 'Consulte comentários históricos e exegéticos por passagem bíblica.',
    meta: '7 min · Comentários',
    moduleId: 'biblioteca-comentarios',
  },
  {
    id: 'today-herm',
    filter: 'jornada',
    kicker: 'Hermenêutica',
    title: 'Gêneros literários e linguagem figurada',
    subtitle: 'Distinga evidência textual, inferência e leitura teológica.',
    meta: '8 min · Hermenêutica',
    moduleId: 'laboratorio-hermeneutica',
  },
];

interface QuickAccessCard {
  id: string;
  label: string;
  subtitle: string;
  moduleId: DaletModuleId;
  accent: 'teal' | 'blue' | 'gold' | 'neutral';
  icon: typeof BookOpen;
}

const QUICK_ACCESS_ITEMS: QuickAccessCard[] = [
  {
    id: 'qa-biblia',
    label: 'Bíblia',
    subtitle: 'Leitura contínua',
    moduleId: 'leitura-biblica',
    accent: 'teal',
    icon: BookOpen,
  },
  {
    id: 'qa-livros',
    label: 'Livros',
    subtitle: '66 livros canônicos',
    moduleId: 'biblioteca-biblica',
    accent: 'blue',
    icon: Library,
  },
  {
    id: 'qa-artigos',
    label: 'Artigos',
    subtitle: 'Comentários e obras',
    moduleId: 'biblioteca-comentarios',
    accent: 'neutral',
    icon: FileText,
  },
  {
    id: 'qa-estudos',
    label: 'Estudos',
    subtitle: 'Lab. de Exegese',
    moduleId: 'laboratorio-exegese',
    accent: 'gold',
    icon: Compass,
  },
  {
    id: 'qa-hebraico',
    label: 'Hebraico',
    subtitle: 'Léxico e raízes AT',
    moduleId: 'lexico-hebraico',
    accent: 'neutral',
    icon: Languages,
  },
  {
    id: 'qa-grego',
    label: 'Grego',
    subtitle: 'Léxico koiné NT',
    moduleId: 'lexico-grego',
    accent: 'neutral',
    icon: BookText,
  },
  {
    id: 'qa-strong',
    label: 'Dicionário Strong',
    subtitle: 'Verbetes H e G',
    moduleId: 'dicionario-strong',
    accent: 'blue',
    icon: Sparkles,
  },
  {
    id: 'qa-interlinear',
    label: 'Bíblia Interlinear',
    subtitle: 'Original alinhado',
    moduleId: 'biblia-interlinear',
    accent: 'teal',
    icon: Layers,
  },
];

interface QuizQuestion {
  id: string;
  question: string;
  reference: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'quiz-1',
    question:
      'Qual termo hebraico de Gênesis 1:1 corresponde ao código Strong H1254 para a ação criadora exclusiva de Deus?',
    reference: 'Gênesis 1:1',
    options: ['בָּרָא (Bara)', 'עָשָׂה (Asah)', 'יָצַר (Yatsar)', 'דָּבָר (Davar)'],
    correctIndex: 0,
    explanation:
      'O verbo בָּרָא (bara, H1254) é usado no Antigo Testamento tendo exclusivamente Deus como sujeito da ação criadora.',
  },
  {
    id: 'quiz-2',
    question:
      'Qual inscrição arqueológica do século I d.C. permite datar o ministério de Paulo em Corinto (Atos 18:12)?',
    reference: 'Atos 18:12',
    options: [
      'Estela de Tel Dã',
      'Inscrição de Gálio em Delfos',
      'Cilindro de Ciro',
      'Prisma de Senaqueribe',
    ],
    correctIndex: 1,
    explanation:
      'A carta imperial de Cláudio encontrada em Delfos menciona Lúcio Júnio Gálio como procônsul da Acaia em 51–52 d.C.',
  },
  {
    id: 'quiz-3',
    question:
      'Na abertura do Evangelho de João (1:1), qual vocábulo grego traduzido por "Verbo" ou "Palavra" aparece no texto original?',
    reference: 'João 1:1',
    options: ['Ῥῆμα (Rhema)', 'Γραφή (Graphe)', 'Λόγος (Logos)', 'Νόμος (Nomos)'],
    correctIndex: 2,
    explanation:
      'João 1:1 inicia com "Ἐν ἀρχῇ ἦν ὁ λόγος" (No princípio era o Logos), conceito-chave do prólogo joanino.',
  },
];

interface TutorialCardItem {
  id: string;
  title: string;
  duration: string;
  moduleId: DaletModuleId;
  imageUrl?: string;
}

const TUTORIAL_ITEMS: TutorialCardItem[] = [
  {
    id: 'tut-strong',
    title: 'Consultar verbetes hebraicos e gregos no Strong',
    duration: '3 min',
    moduleId: 'dicionario-strong',
    imageUrl: IMG_TUTORIAL_LANGUAGES,
  },
  {
    id: 'tut-interlinear',
    title: 'Ler o texto original na Bíblia Interlinear',
    duration: '4 min',
    moduleId: 'biblia-interlinear',
  },
  {
    id: 'tut-exegese',
    title: 'Estruturar uma perícope no Lab. de Exegese',
    duration: '6 min',
    moduleId: 'laboratorio-exegese',
  },
  {
    id: 'tut-comparador',
    title: 'Comparar traduções e diferenças vocabulares',
    duration: '4 min',
    moduleId: 'comparador-traducoes',
  },
  {
    id: 'tut-atlas',
    title: 'Explorar rotas, cidades e achados no Atlas',
    duration: '5 min',
    moduleId: 'atlas-biblico',
  },
];

interface DiscoverItem {
  id: string;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  moduleId: DaletModuleId;
  imageUrl: string;
}

const DISCOVER_ITEMS: DiscoverItem[] = [
  {
    id: 'disc-articles',
    category: 'Artigos bíblicos',
    title: 'Tradição exegética e comentários clássicos',
    summary: 'Consulte obras de referência e análises históricas organizadas por livro e versículo.',
    readTime: '6 min de leitura',
    moduleId: 'biblioteca-comentarios',
    imageUrl: IMG_DISCOVER_STUDY,
  },
  {
    id: 'disc-archaeology',
    category: 'História e arqueologia',
    title: 'Inscrições, manuscritos e testemunhos materiais',
    summary: 'Compare evidência arqueológica, hipóteses acadêmicas e contexto bíblico.',
    readTime: '7 min de leitura',
    moduleId: 'arqueologia-biblica',
    imageUrl: IMG_DISCOVER_HISTORY,
  },
  {
    id: 'disc-thoughts',
    category: 'Pensamentos bíblicos',
    title: 'Gêneros literários, metáforas e tipologia',
    summary: 'Princípios de hermenêutica para interpretar poesia, profecia e narrativas com equilíbrio.',
    readTime: '5 min de leitura',
    moduleId: 'laboratorio-hermeneutica',
    imageUrl: IMG_WORD_TODAY,
  },
  {
    id: 'disc-characters',
    category: 'Personagens bíblicos',
    title: 'Perfis biográficos, linhagens e história',
    summary: 'Investigue personagens do Antigo e Novo Testamento, famílias e contexto histórico.',
    readTime: '5 min de leitura',
    moduleId: 'enciclopedia-personagens',
    imageUrl: IMG_PRAYER_REFLECTION,
  },
];

export default function InicioModule({
  onNavigateModule,
  onSelectTool,
  favoriteInstrumentIds,
  onToggleFavoriteInstrument,
  recentStudies,
  readingContinuity,
}: DaletModuleProps) {
  const [homeTheme] = useDaletHomeTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [todayFilter, setTodayFilter] = useState<TodayFilterId>('tudo');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [activeBottomTab, setActiveBottomTab] = useState<string>('inicio');

  // Mantém o mecanismo de pesquisa existente sobre os instrumentos de estudo
  const filteredInstruments = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return [];

    return DALET_HOME_INSTRUMENTS.filter((item) => {
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.discipline.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        item.code.toLowerCase().includes(normalized) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(normalized))
      );
    });
  }, [searchQuery]);

  const favoriteInstruments = useMemo(
    () =>
      DALET_HOME_INSTRUMENTS.filter((item) => favoriteInstrumentIds.includes(item.id)),
    [favoriteInstrumentIds],
  );

  const visibleTodayItems = useMemo(() => {
    if (todayFilter === 'tudo') return TODAY_ITEMS;
    return TODAY_ITEMS.filter((item) => item.filter === todayFilter);
  }, [todayFilter]);

  const currentQuiz = QUIZ_QUESTIONS[quizIndex];

  const openDiscoverSearch = (rawQuery: string) => {
    const term = rawQuery.trim();
    onNavigateModule('descobrir');
    if (term) {
      onSelectTool({
        id: `inicio-descobrir-${Date.now()}`,
        code: term,
        title: `Buscar “${term}”`,
        category: 'Descobrir',
        summary: 'Busca na Bíblia e no acervo a partir da página inicial.',
        availabilityLabel: 'Descobrir',
        iconName: 'search',
        targetModuleId: 'descobrir',
        contextNotes: [`Termo buscado: ${term}`],
      });
    }
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    openDiscoverSearch(searchQuery);
  };

  const handleNextQuiz = () => {
    setSelectedQuizOption(null);
    setQuizIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  return (
    <div
      data-home-theme={homeTheme}
      className="dalet-home-scope -m-4 sm:-m-6 lg:-m-8 p-4 sm:p-6 lg:p-8 pb-24 md:pb-10 min-h-full"
    >
      <div className="max-w-6xl mx-auto space-y-7">
        {/* ÁREA 2 — PESQUISA EM DESTAQUE (Cartão verde-petróleo) */}
        <section
          aria-labelledby="home-library-heading"
          className="rounded-3xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, var(--home-teal) 0%, var(--home-teal-deep) 100%)',
          }}
        >
          <div className="relative space-y-5 max-w-3xl">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E4C77B]">
                BIBLIOTECA DALET
              </p>
              <h2
                id="home-library-heading"
                className="dalet-home-serif text-3xl sm:text-[2.35rem] font-semibold leading-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                O que você quer estudar hoje?
              </h2>
              <p className="text-[15px] text-white/90 leading-relaxed">
                Pesquise as Escrituras, palavras originais, estudos e conhecimentos bíblicos.
              </p>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Pesquisa na Biblioteca Dalet"
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--home-input-placeholder)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar na Bíblia e no acervo"
                  aria-label="Campo principal de pesquisa da Biblioteca Dalet"
                  className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-xl bg-[var(--home-input-bg)] text-[var(--home-input-ink)] placeholder:text-[var(--home-input-placeholder)] text-[15px] border border-[var(--home-input-border)] focus:outline-none focus:ring-2 focus:ring-[#E4C77B]"
                />
              </div>

              <button
                type="submit"
                className="min-h-[48px] px-6 py-3 rounded-xl font-semibold text-[15px] text-[#141A16] transition-transform active:scale-[0.99] cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
                style={{ backgroundColor: 'var(--home-gold)' }}
              >
                <Search className="w-4 h-4" />
                <span>Pesquisar</span>
              </button>
            </form>

            {/* Resultados instantâneos ao digitar preservando o filtro existente */}
            {searchQuery.trim().length > 0 && (
              <div className="rounded-2xl bg-black/25 border border-white/15 p-3 space-y-2">
                {filteredInstruments.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredInstruments.map((item) => (
                      <button
                        key={`sr-${item.id}`}
                        type="button"
                        onClick={() => onNavigateModule(item.moduleId)}
                        className="text-left px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-[13px] text-white/80 truncate">
                            {item.discipline}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#E4C77B] shrink-0" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-1 text-[13px] text-white/90">
                    <span>
                      Nenhum módulo rápido corresponde a &ldquo;{searchQuery}&rdquo;.
                    </span>
                    <button
                      type="button"
                      onClick={() => openDiscoverSearch(searchQuery)}
                      className="font-semibold text-[#E4C77B] underline underline-offset-4 cursor-pointer"
                    >
                      Buscar na Bíblia e no acervo →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ÁREA 3 — DESTAQUE EDITORIAL */}
        <section aria-label="Destaque editorial">
          <div className="rounded-3xl overflow-hidden border border-[var(--home-border)] bg-[var(--home-surface)] relative">
            <div className="relative aspect-[16/9] sm:aspect-[21/9] max-h-[340px] w-full bg-[#243028]">
              <img
                src={IMG_EDITORIAL_BANNER}
                alt="Bíblia aberta em hebraico e grego sobre mesa de estudos"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#E4C77B]">
                    Destaque Editorial · Estudos · Cursos · Publicações
                  </p>
                  <h3 className="dalet-home-serif text-2xl sm:text-3xl font-semibold text-white leading-snug">
                    Investigação bíblica com profundidade acadêmica e leitura serena
                  </h3>
                  <p className="text-[13px] sm:text-[15px] text-white/90">
                    Estudos bíblicos · Artigos · Temas teológicos · Cursos de línguas · Publicações especiais
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigateModule('laboratorio-exegese')}
                    className="min-h-[42px] px-4 py-2 rounded-xl text-[13px] font-semibold text-[#141A16] cursor-pointer transition-opacity hover:opacity-95"
                    style={{ backgroundColor: 'var(--home-gold)' }}
                  >
                    Abrir Estudos
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateModule('biblioteca-comentarios')}
                    className="min-h-[42px] px-4 py-2 rounded-xl text-[13px] font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 cursor-pointer transition-colors"
                  >
                    Artigos e Obras
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ÁREA 4 — PARA HOJE */}
        <section aria-labelledby="para-hoje-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2
                id="para-hoje-heading"
                className="dalet-home-serif text-[1.65rem] sm:text-[1.95rem] font-semibold text-[var(--home-ink)]"
              >
                Para hoje
              </h2>
              <p className="text-[15px] text-[var(--home-ink-muted)]">
                Sua casa para caminhar na Palavra.
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--home-surface-soft)] border border-[var(--home-border)] self-start">
              {(
                [
                  { id: 'tudo', label: 'Tudo' },
                  { id: 'palavra', label: 'Palavra' },
                  { id: 'jornada', label: 'Jornada' },
                  { id: 'artigos', label: 'Artigos' },
                ] as const
              ).map((tab) => {
                const active = todayFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTodayFilter(tab.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--home-surface)] text-[var(--home-ink)] shadow-sm'
                        : 'text-[var(--home-ink-muted)] hover:text-[var(--home-ink)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleTodayItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateModule(item.moduleId)}
                className="dalet-home-card p-5 text-left hover:border-[var(--home-gold)] transition-colors cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <p className="text-[13px] text-[var(--home-gold-ink)] font-semibold">
                    {item.kicker}
                  </p>
                  <h3 className="dalet-home-serif text-[1.35rem] font-semibold text-[var(--home-ink)] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-[var(--home-ink-muted)] leading-relaxed">
                    {item.subtitle}
                  </p>
                  <p className="text-xs text-[var(--home-ink-subtle)] pt-1">
                    {item.meta}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--home-teal)] shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* ÁREA 5 — CARTÃO DE DESTAQUE (Banner azul ilustrado para oração, reflexão e estudo diário) */}
        <section aria-label="Reflexão e oração diária">
          <div
            className="rounded-3xl overflow-hidden text-white grid grid-cols-1 lg:grid-cols-12 items-stretch"
            style={{ backgroundColor: 'var(--home-blue)' }}
          >
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.16em] text-[#D7E6F7] font-medium">
                  Oração, Reflexão e Estudo Diário
                </p>
                <h3 className="dalet-home-serif text-2xl sm:text-3xl font-semibold leading-snug text-white">
                  Separe um momento tranquilo para contemplar o texto e anotar suas percepções
                </h3>
                <p className="text-[15px] text-white/90 leading-relaxed">
                  Retome sua leitura contínua em {readingContinuity.bookAndChapter} ou
                  registre reflexões no seu Caderno de Estudos.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateModule(readingContinuity.moduleId)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-[13px] font-semibold text-[#141A16] cursor-pointer"
                  style={{ backgroundColor: 'var(--home-gold)' }}
                >
                  Continuar em {readingContinuity.bookAndChapter}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateModule('notas-estudo')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-[13px] font-medium text-white bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  Abrir Caderno de Estudos
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 aspect-[16/9] lg:aspect-auto min-h-[190px] bg-[#193657]">
              <img
                src={IMG_PRAYER_REFLECTION}
                alt="Oliveiras nas colinas da Judeia ao amanhecer"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* ÁREA 6 — ACESSOS RÁPIDOS */}
        <section aria-labelledby="acessos-rapidos-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2
                id="acessos-rapidos-heading"
                className="dalet-home-serif text-[1.65rem] sm:text-[1.95rem] font-semibold text-[var(--home-ink)]"
              >
                Acessos rápidos
              </h2>
              <p className="text-[15px] text-[var(--home-ink-muted)]">
                Entre diretamente nas ferramentas principais de estudo.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {QUICK_ACCESS_ITEMS.map((item) => {
              const Icon = item.icon;
              const isBlue = item.accent === 'blue';
              const isTeal = item.accent === 'teal';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateModule(item.moduleId)}
                  className="dalet-home-card p-4 sm:p-5 text-left hover:border-[var(--home-gold)] transition-colors cursor-pointer flex flex-col justify-between gap-3.5 min-h-[120px]"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isBlue
                        ? 'var(--home-blue-soft)'
                        : isTeal
                          ? 'rgba(26, 82, 79, 0.14)'
                          : 'var(--home-surface-soft)',
                      color: isBlue
                        ? 'var(--home-blue)'
                        : isTeal
                          ? 'var(--home-teal)'
                          : 'var(--home-gold-ink)',
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[var(--home-ink)] leading-snug">
                      {item.label}
                    </p>
                    <p className="text-[13px] text-[var(--home-ink-muted)] mt-0.5 leading-snug">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ÁREA 7 & ÁREA 9 — QUIZ BÍBLICO + PALAVRA DE HOJE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* ÁREA 7 — QUIZ BÍBLICO */}
          <div className="lg:col-span-6 dalet-home-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--home-blue)]">
                  <HelpCircle className="w-4 h-4" />
                  <span>Quiz Bíblico</span>
                </div>
                <span className="text-[13px] font-dalet-mono text-[var(--home-ink-subtle)] tabular-nums">
                  {quizIndex + 1} / {QUIZ_QUESTIONS.length}
                </span>
              </div>

              <h3 className="dalet-home-serif text-[1.35rem] sm:text-2xl font-semibold text-[var(--home-ink)] leading-snug">
                {currentQuiz.question}
              </h3>

              <div className="space-y-2 pt-1">
                {currentQuiz.options.map((opt, idx) => {
                  const isAnswered = selectedQuizOption !== null;
                  const isPicked = selectedQuizOption === idx;
                  const isCorrect = idx === currentQuiz.correctIndex;

                  let optionStyle: CSSProperties = {
                    backgroundColor: 'var(--home-surface-soft)',
                    borderColor: 'var(--home-border)',
                    color: 'var(--home-ink)',
                  };

                  if (isAnswered && isCorrect) {
                    optionStyle = {
                      backgroundColor: 'var(--home-quiz-correct-bg)',
                      borderColor: 'var(--home-quiz-correct-border)',
                      color: 'var(--home-quiz-correct-ink)',
                      fontWeight: 600,
                    };
                  } else if (isAnswered && isPicked && !isCorrect) {
                    optionStyle = {
                      backgroundColor: 'var(--home-quiz-wrong-bg)',
                      borderColor: 'var(--home-quiz-wrong-border)',
                      color: 'var(--home-quiz-wrong-ink)',
                    };
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedQuizOption(idx)}
                      style={optionStyle}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-[13px] sm:text-[15px] transition-colors cursor-pointer hover:border-[var(--home-gold)]"
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedQuizOption !== null && (
                <div className="p-3 rounded-xl bg-[var(--home-surface-soft)] border border-[var(--home-border)] text-[13px] text-[var(--home-ink-muted)] leading-relaxed">
                  {currentQuiz.explanation}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--home-border)]">
              <button
                type="button"
                onClick={() => onNavigateModule('leitura-biblica')}
                className="text-[13px] font-semibold text-[var(--home-teal)] hover:underline cursor-pointer"
              >
                Conferir em {currentQuiz.reference} →
              </button>
              <button
                type="button"
                onClick={handleNextQuiz}
                className="min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-semibold text-[#141A16] cursor-pointer"
                style={{ backgroundColor: 'var(--home-gold)' }}
              >
                Próxima pergunta
              </button>
            </div>
          </div>

          {/* ÁREA 9 — PALAVRA DE HOJE */}
          <div className="lg:col-span-6 dalet-home-card overflow-hidden flex flex-col justify-between">
            <div className="aspect-[16/9] max-h-[210px] w-full bg-[var(--home-surface-soft)] relative">
              <img
                src={IMG_WORD_TODAY}
                alt="Escrituras abertas em pedra clara sob luz suave"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[13px] text-[var(--home-gold-ink)] font-semibold">
                  <span>Palavra de hoje</span>
                  <span aria-hidden="true">·</span>
                  <span>Salmos 119:105</span>
                </div>
                <blockquote className="dalet-home-serif text-[1.4rem] sm:text-2xl italic text-[var(--home-ink)] leading-snug">
                  &ldquo;Lâmpada para os meus pés é a tua palavra e luz, para os meus caminhos.&rdquo;
                </blockquote>
                <p className="text-[13px] sm:text-[15px] text-[var(--home-ink-muted)] leading-relaxed">
                  Em continuidade com sua leitura em {readingContinuity.bookAndChapter}: o
                  estudo atento ilumina decisões cotidianas quando lido no contexto histórico
                  e literário.
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--home-border)]">
                <span className="text-[13px] text-[var(--home-ink-subtle)] truncate">
                  {readingContinuity.sectionTitle}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateModule('leitura-biblica')}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-[13px] font-semibold text-white shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--home-teal)' }}
                >
                  Abrir Leitor
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ÁREA 8 — TUTORIAIS (Faixa horizontal ilustrada) */}
        <section aria-labelledby="tutoriais-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2
                id="tutoriais-heading"
                className="dalet-home-serif text-[1.65rem] sm:text-[1.95rem] font-semibold text-[var(--home-ink)]"
              >
                Tutoriais e guias rápidos
              </h2>
              <p className="text-[15px] text-[var(--home-ink-muted)]">
                Aprenda a extrair o máximo de cada instrumento do DALET ESTUDOS.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="flex items-stretch gap-3.5 min-w-max">
              {TUTORIAL_ITEMS.map((tut, idx) => (
                <button
                  key={tut.id}
                  type="button"
                  onClick={() => onNavigateModule(tut.moduleId)}
                  className="dalet-home-card w-64 shrink-0 overflow-hidden text-left hover:border-[var(--home-gold)] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/9] w-full bg-[var(--home-surface-soft)] relative overflow-hidden">
                    {tut.imageUrl ? (
                      <img
                        src={tut.imageUrl}
                        alt={tut.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-between px-4"
                        style={{
                          background:
                            idx % 2 === 0
                              ? 'linear-gradient(135deg, var(--home-teal), var(--home-teal-deep))'
                              : 'linear-gradient(135deg, var(--home-blue), #163354)',
                        }}
                      >
                        <span className="dalet-home-serif text-3xl text-white/35 font-bold">
                          0{idx + 1}
                        </span>
                        <PlayCircle className="w-8 h-8 text-[#E4C77B]" />
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[var(--home-ink)] leading-snug">
                      {tut.title}
                    </h3>
                    <p className="text-[13px] text-[var(--home-ink-subtle)]">
                      Guia prático · {tut.duration}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ÁREA 10 — DESCOBRIR */}
        <section aria-labelledby="descobrir-heading" className="space-y-4">
          <div>
            <h2
              id="descobrir-heading"
              className="dalet-home-serif text-[1.65rem] sm:text-[1.95rem] font-semibold text-[var(--home-ink)]"
            >
              Descobrir
            </h2>
            <p className="text-[15px] text-[var(--home-ink-muted)]">
              Artigos bíblicos, pensamentos, história, arqueologia e personagens.
            </p>
            <button
              type="button"
              onClick={() => onNavigateModule('descobrir')}
              className="mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--home-ink)] px-4 text-sm font-semibold text-[var(--home-bg)] cursor-pointer"
            >
              Abrir Descobrir
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DISCOVER_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateModule(item.moduleId)}
                className="dalet-home-card overflow-hidden text-left hover:border-[var(--home-gold)] transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[var(--home-surface-soft)]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-1">
                    <p className="text-[13px] font-semibold text-[var(--home-gold-ink)]">
                      {item.category}
                    </p>
                    <h3 className="dalet-home-serif text-[1.3rem] font-semibold text-[var(--home-ink)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-[var(--home-ink-muted)] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <p className="text-xs text-[var(--home-ink-subtle)] pt-1.5 border-t border-[var(--home-border)]">
                    {item.readTime}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ÁREA PRESERVADA: ESTUDOS RECENTES & FAVORITOS (Minha Atividade) */}
        <section
          id="minha-atividade-dalet"
          aria-label="Estudos recentes e favoritos"
          className="grid grid-cols-1 lg:grid-cols-2 gap-5"
        >
          <div className="dalet-home-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--home-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--home-teal)]" />
                <h3
                  id="recentes-heading"
                  className="dalet-home-serif text-[1.3rem] font-semibold text-[var(--home-ink)]"
                >
                  Estudos recentes
                </h3>
              </div>
              <span className="text-[13px] font-dalet-mono text-[var(--home-ink-subtle)] tabular-nums">
                {recentStudies.length}
              </span>
            </div>

            <div className="divide-y divide-[var(--home-border)]">
              {recentStudies.map((study) => (
                <button
                  key={study.id}
                  type="button"
                  onClick={() => onNavigateModule(study.moduleId)}
                  className="w-full px-5 py-3.5 text-left hover:bg-[var(--home-surface-soft)] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[var(--home-ink)] truncate">
                      {study.title}
                    </p>
                    <p className="text-[13px] text-[var(--home-ink-muted)] truncate">
                      {study.reference}
                    </p>
                  </div>
                  <span className="text-[13px] text-[var(--home-ink-subtle)] shrink-0">
                    {study.timeLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="dalet-home-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--home-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[var(--home-gold)]" />
                <h3
                  id="favoritos-heading"
                  className="dalet-home-serif text-[1.3rem] font-semibold text-[var(--home-ink)]"
                >
                  Favoritos
                </h3>
              </div>
              <span className="text-[13px] font-dalet-mono text-[var(--home-ink-subtle)] tabular-nums">
                {favoriteInstruments.length}
              </span>
            </div>

            {favoriteInstruments.length > 0 ? (
              <div className="divide-y divide-[var(--home-border)]">
                {favoriteInstruments.map((fav) => (
                  <div
                    key={fav.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--home-surface-soft)] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigateModule(fav.moduleId)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-[15px] font-medium text-[var(--home-ink)] truncate">
                        {fav.title}
                      </p>
                      <p className="text-[13px] text-[var(--home-ink-muted)] truncate">
                        {fav.discipline}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavoriteInstrument(fav.id)}
                      aria-label={`Remover ${fav.title} dos favoritos`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[var(--home-gold)] hover:bg-black/5 cursor-pointer"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-6 text-[13px] text-[var(--home-ink-muted)]">
                Nenhum instrumento favoritado no momento.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* ÁREA 11 — NAVEGAÇÃO INFERIOR FIXA NO CELULAR (com indicador roxo discreto) */}
      <nav
        aria-label="Navegação inferior da página inicial"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--home-border)] backdrop-blur-md"
        style={{ backgroundColor: 'var(--home-nav-bg)' }}
      >
        <div className="grid grid-cols-6 h-14 items-center">
          {(
            [
              {
                id: 'inicio',
                label: 'Início',
                icon: Home,
                onClick: () => {
                  setActiveBottomTab('inicio');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                },
              },
              {
                id: 'biblia',
                label: 'Bíblia',
                icon: BookOpen,
                onClick: () => {
                  setActiveBottomTab('biblia');
                  onNavigateModule('leitura-biblica');
                },
              },
              {
                id: 'curso',
                label: 'Curso',
                icon: GraduationCap,
                onClick: () => {
                  setActiveBottomTab('curso');
                  onNavigateModule('laboratorio-idiomas');
                },
              },
              {
                id: 'esbocos',
                label: 'Esboços',
                icon: NotebookPen,
                onClick: () => {
                  setActiveBottomTab('esbocos');
                  onNavigateModule('notas-estudo');
                },
              },
              {
                id: 'estudos',
                label: 'Estudos',
                icon: Landmark,
                onClick: () => {
                  setActiveBottomTab('estudos');
                  onNavigateModule('laboratorio-exegese');
                },
              },
              {
                id: 'eu',
                label: 'Eu',
                icon: User,
                onClick: () => {
                  setActiveBottomTab('eu');
                  document
                    .getElementById('minha-atividade-dalet')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                },
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeBottomTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                className="relative h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer"
                style={{
                  color: isActive ? 'var(--home-purple)' : 'var(--home-ink-muted)',
                }}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-2 h-0.5 rounded-b"
                    style={{ backgroundColor: 'var(--home-purple)' }}
                  />
                )}
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
