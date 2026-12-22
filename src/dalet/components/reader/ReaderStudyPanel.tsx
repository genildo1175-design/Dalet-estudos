/**
 * Painéis das ferramentas da tela de leitura (barra direita + cartões
 * acima do texto): Resumo do livro, Palavra, Chave Exegética,
 * Original, Comparar, Quando foi isso, Comentários, Versículo Vivo,
 * Decorar e Raio-X do livro. ("Até onde o texto vai" abre o painel
 * piloto que já existia.)
 *
 * A casca é a comum (`DaletBottomSheet`) nas duas larguras: no
 * celular, cada painel sobe de baixo para cima, como sempre; na web,
 * abre como gaveta à direita (460px), não modal e sem escurecer nem
 * bloquear o texto — pode virar janela flutuante ou tela cheia, e o
 * conteúdo acompanha o livro/capítulo/versículo atuais enquanto a
 * janela está aberta. Tudo com as bases reais do Dalet; cobertura
 * que não existe vira estado honesto.
 */
import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BiblicalBook, ReaderVerse } from '../../data/biblicalBooks';
import { BOOK_INTRODUCTIONS } from '../../data/bookIntroductions';
import {
  CLASSIC_COMMENTARY_AUTHORS,
  CLASSIC_COMMENTARY_SEAL,
  classicCommentariesFor,
  classicCommentariesForChapter,
} from '../../data/classicCommentary';
import { HenryAbas } from './HenryCompletoPanel';
import { HENRY_AUTHOR_ID } from './henryCompletoProvider';
import {
  CLASSIC_CONTENT_SEAL,
  CLASSIC_SERMON_OUTLINES,
  CLASSIC_STUDIES,
  type ClassicContentItem,
} from '../../data/classicSermonsStudies';
import { createInterlinearProvider } from '../../interlinear/interlinearProvider';
import type { InterlinearWordToken } from '../../data/interlinearData';
import { getBiblicalTextService } from '../../services/biblicalTextService';
import {
  fetchPassageDiscovery,
  type PassageDiscovery,
} from '../../services/passageDiscoverService';
import { CROSS_REFERENCES_ATTRIBUTION } from '../../services/crossReferencesService';
import { splitDefinitionIntoSenses } from '../../services/wordStudyService';
import {
  strongService,
  type StrongLexicalEntry,
} from '../../core/strongService';
import type { SectionHeading } from '../../services/sectionHeadingsService';
import { DaletBottomSheet } from '../../ui/DaletBottomSheet';
import {
  loadReaderDisplayPrefs,
  persistReaderDisplayPrefs,
} from '../../services/readerDisplayPrefs';
import { TextoComReferencias } from '../TextoComReferencias';
import type { ReaderStudyToolRequest } from './readerShared';
import { ReaderBookSummary } from './ReaderBookSummary';
import { ReaderExegeticalKey } from './ReaderExegeticalKey';

// "Até onde o texto vai" no painel (21 dez 2026): mesmo
// conteúdo da folha que já existia, sob demanda — antes o
// painel caía em "chega em breve" e ficava desligado do texto.
const VerseScopeSheet = lazy(() =>
  import('../VerseScopeSheet').then((m) => ({
    default: m.VerseScopeSheet,
  })),
);

export interface ReaderStudyPanelProps {
  request: ReaderStudyToolRequest | null;
  currentBook: BiblicalBook;
  currentChapter: number;
  /** Versículo em foco/selecionado (ou o primeiro do capítulo). */
  contextVerse: ReaderVerse | null;
  chapterVerseCount: number;
  chapterHeadings: Map<number, string>;
  onClose: () => void;
  onSelectChapter: (chapter: number) => void;
  onOpenWord: (code: string, verse: ReaderVerse) => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onOpenAtlas?: () => void;
  /** Laboratório de Exegese completo, a partir do Até onde. */
  onOpenLab?: () => void;
}

type PanelProps = Omit<ReaderStudyPanelProps, 'request'> & {
  request: ReaderStudyToolRequest;
};

const TITLES: Record<ReaderStudyToolRequest['id'], string> = {
  palavra: 'Palavra no original',
  'chave-exegetica': 'Chave exegética',
  original: 'Original · interlinear',
  comparar: 'Comparar versões',
  quando: 'Quando foi isso',
  comentarios: 'Comentários',
  'versiculo-vivo': 'Versículo vivo',
  'ate-onde-vai': 'Até onde o texto vai',
  decorar: 'Decorar',
  'raio-x': 'Raio-X do livro',
  'resumo-livro': 'Resumo do livro',
};

/** Marcos cronológicos amplamente aceitos, sempre aproximados. */
const TIMELINE: { label: string; when: string }[] = [
  { label: 'Abraão e os patriarcas', when: 'cerca de 2000–1700 a.C.' },
  { label: 'Êxodo e Sinai (datação tradicional; debatida)', when: 'cerca de 1446 a.C.' },
  { label: 'Davi e Salomão; primeiro templo', when: 'cerca de 1010–930 a.C.' },
  { label: 'Queda de Samaria (reino do norte)', when: '722 a.C.' },
  { label: 'Queda de Jerusalém e exílio', when: '586 a.C.' },
  { label: 'Retorno do exílio e segundo templo', when: '538–516 a.C.' },
  { label: 'Nascimento de Jesus', when: 'cerca de 6–4 a.C.' },
  { label: 'Morte e ressurreição de Jesus', when: 'cerca de 30–33 d.C.' },
  { label: 'Viagens missionárias de Paulo', when: 'cerca de 46–57 d.C.' },
  { label: 'Destruição do templo de Jerusalém', when: '70 d.C.' },
  { label: 'Últimos escritos do Novo Testamento', when: 'cerca de 90–100 d.C.' },
];

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
      {children}
    </h3>
  );
}

function HonestEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
      {children}
    </div>
  );
}

function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1.5"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            active === tab.id
              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
              : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-500)]'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function ReaderStudyPanel(props: ReaderStudyPanelProps) {
  const { request, currentBook, currentChapter, contextVerse, onClose } =
    props;

  if (!request) return null;

  const scopeLabel =
    request.scope === 'chapter'
      ? `${currentBook.name} ${currentChapter} · capítulo`
      : contextVerse
        ? `${currentBook.name} ${currentChapter}:${contextVerse.number}`
        : `${currentBook.name} ${currentChapter}`;
  const title = TITLES[request.id];

  // Uma casca só, nas duas larguras. Celular: a folha de baixo para cima
  // de sempre (mesmo `size`, sem `defaultExpanded`, rolagem interna do
  // corpo). Web: gaveta à direita de 460px, não modal, sem fundo
  // escurecido nem bloqueio do texto — dá para soltar como janela
  // flutuante (768px, o `lg`) ou abrir em tela cheia; a casca cuida de
  // Esc (só com o foco dentro, na web), foco e empilhamento. Camada
  // 'study' (z-70): acima das janelas comuns e abaixo do 'top' (estudo
  // da palavra) e do seletor de livros. Sem `headerExtra` nem `footer`:
  // o cabeçalho é o âmbito + título, e tudo o mais rola no corpo.
  //
  // O conteúdo não é remontado por chave de propósito: cada ferramenta
  // já relê livro/capítulo/versículo das props (efeitos com essas
  // dependências, estados limpos ao trocar a passagem), então acompanhar
  // o texto com a janela aberta não perde aba aberta nem ajuste escolhido.
  return (
    <DaletBottomSheet
      isOpen
      onClose={onClose}
      size="lg"
      layer="study"
      webInitialMode="drawer"
      webDrawerWidth={460}
      subtitle={scopeLabel.toUpperCase()}
      title={title}
      ariaLabel={title}
      panelColorId={`estudo-${request.id}`}
      contentClassName="p-4 sm:p-5"
    >
      <ReaderStudyPanelContent {...props} request={request} />
    </DaletBottomSheet>
  );
}

/**
 * Conteúdo da ferramenta sem a casca de janela: o Workspace do Modo
 * Estudo (Lote 0) encaixa este mesmo componente no painel secundário,
 * sem duplicar ferramenta. Fora do Workspace, `ReaderStudyPanel`
 * continua abrindo na casca comum, como sempre.
 */
export function ReaderStudyPanelContent(
  props: PanelProps,
) {
  const { request } = props;
  switch (request.id) {
    case 'resumo-livro':
      return (
        <ReaderBookSummary
          currentBook={props.currentBook}
          currentChapter={props.currentChapter}
          contextVerse={props.contextVerse}
          onSelectChapter={props.onSelectChapter}
          onOpenWord={props.onOpenWord}
          onJumpToReference={props.onJumpToReference}
          onOpenAtlas={props.onOpenAtlas}
        />
      );
    case 'palavra':
      return <WordPicker {...props} />;
    case 'chave-exegetica':
      return (
        <ReaderExegeticalKey
          currentBook={props.currentBook}
          currentChapter={props.currentChapter}
          contextVerse={props.contextVerse}
          onOpenWord={props.onOpenWord}
          onJumpToReference={props.onJumpToReference}
          fallback={<ExegeticalKey {...props} />}
        />
      );
    case 'original':
      return <OriginalInterlinear {...props} />;
    case 'comparar':
      return <CompareVersions {...props} />;
    case 'quando':
      return <WhenWasThis {...props} />;
    case 'comentarios':
      return <Commentaries {...props} />;
    case 'versiculo-vivo':
      return <LivingVerse {...props} />;
    case 'ate-onde-vai':
      return props.contextVerse ? (
        <Suspense
          fallback={
            <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
              Carregando estudo do versículo…
            </p>
          }
        >
          <VerseScopeSheet
            book={props.currentBook}
            chapter={props.currentChapter}
            verseNumber={props.contextVerse.number}
            verseText={props.contextVerse.text}
            translationId={
              props.contextVerse.translationCode === 'CVC'
                ? 'CVC'
                : 'ARC'
            }
            onOpenStrongStudy={(code) =>
              props.contextVerse &&
              props.onOpenWord(code, props.contextVerse)
            }
            onJumpToReference={props.onJumpToReference}
            onOpenFullLab={() => props.onOpenLab?.()}
          />
        </Suspense>
      ) : (
        <HonestEmpty>
          Clique num versículo do texto para ver até onde ele vai.
        </HonestEmpty>
      );
    case 'decorar':
      return <Memorize {...props} />;
    case 'raio-x':
      return <BookXRay {...props} />;
    default:
      return (
        <HonestEmpty>
          Esta ferramenta chega em breve.
        </HonestEmpty>
      );
  }
}

/** Tokens do interlinear do versículo em foco. */
function useVerseTokens(props: ReaderStudyPanelProps) {
  const { currentBook, currentChapter, contextVerse } = props;
  const [tokens, setTokens] = useState<InterlinearWordToken[] | null>(null);
  const [notice, setNotice] = useState<string>('');
  useEffect(() => {
    let alive = true;
    setTokens(null);
    // Janela aberta e o texto mudou: aviso do versículo anterior não fica.
    setNotice('');
    if (!contextVerse) {
      setTokens([]);
      return;
    }
    createInterlinearProvider()
      .getVerse({
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: contextVerse.number,
      })
      .then((result) => {
        if (!alive) return;
        setTokens(result.tokens);
        setNotice(result.notice);
      })
      .catch(() => {
        if (alive) {
          setTokens([]);
          setNotice('Não consegui consultar o interlinear agora.');
        }
      });
    return () => {
      alive = false;
    };
  }, [currentBook.id, currentChapter, contextVerse]);
  return { tokens, notice };
}

/** Descoberta da passagem (palavras-chave e referências cruzadas reais). */
function useDiscovery(props: ReaderStudyPanelProps) {
  const { currentBook, currentChapter, contextVerse } = props;
  const [data, setData] = useState<PassageDiscovery | null>(null);
  useEffect(() => {
    let alive = true;
    setData(null);
    fetchPassageDiscovery(
      currentBook.id,
      currentChapter,
      contextVerse?.number ?? 1,
    )
      .then((result) => {
        if (alive) setData(result);
      })
      .catch(() => {
        if (alive) {
          setData({
            verseText: null,
            chapterVerseCount: null,
            keywords: [],
            crossReferences: [],
            crossReferencesTotal: 0,
          });
        }
      });
    return () => {
      alive = false;
    };
  }, [currentBook.id, currentChapter, contextVerse]);
  return data;
}

function VerseQuote({ props }: { props: PanelProps }) {
  const { currentBook, currentChapter, contextVerse } = props;
  if (!contextVerse) return null;
  return (
    <blockquote className="rounded-xl border-l-4 border-[var(--dalet-wine)] bg-[var(--dalet-surface)] p-4">
      <p className="font-serif text-[17px] leading-relaxed text-[var(--dalet-ink)]">
        {contextVerse.text}
      </p>
      <cite className="mt-1 block text-xs font-semibold not-italic text-[var(--dalet-wine)]">
        {currentBook.name} {currentChapter}:{contextVerse.number}
      </cite>
    </blockquote>
  );
}

function ChapterGrid({ props }: { props: PanelProps }) {
  const { currentBook, currentChapter, onSelectChapter, onClose } = props;
  return (
    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
      {Array.from({ length: currentBook.chapters }, (_, i) => i + 1).map(
        (chapter) => (
          <button
            key={chapter}
            type="button"
            aria-current={chapter === currentChapter ? 'true' : undefined}
            onClick={() => {
              onSelectChapter(chapter);
              onClose();
            }}
            className={`min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              chapter === currentChapter
                ? 'bg-[var(--dalet-gold-600)] text-white'
                : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-500)]'
            }`}
          >
            {chapter}
          </button>
        ),
      )}
    </div>
  );
}

function TimelineList() {
  return (
    <ol className="space-y-2">
      {TIMELINE.map((item) => (
        <li
          key={item.label}
          className="flex items-baseline justify-between gap-3 border-b border-[var(--dalet-border)] pb-2 last:border-0"
        >
          <span className="text-[15px] text-[var(--dalet-ink)]">{item.label}</span>
          <span className="shrink-0 text-sm font-semibold text-[var(--dalet-gold-700)]">
            {item.when}
          </span>
        </li>
      ))}
    </ol>
  );
}

function KeywordList({
  discovery,
  props,
}: {
  discovery: PassageDiscovery | null;
  props: PanelProps;
}) {
  if (!discovery) {
    return <p className="text-[var(--dalet-ink-muted)]">Consultando o interlinear…</p>;
  }
  if (discovery.keywords.length === 0) {
    return (
      <p className="text-[var(--dalet-ink-muted)]">
        Não consegui contar as palavras-chave deste capítulo agora.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {discovery.keywords.map((keyword) => (
        <li key={keyword.code}>
          <button
            type="button"
            disabled={!props.contextVerse}
            onClick={() =>
              props.contextVerse &&
              props.onOpenWord(keyword.code, props.contextVerse)
            }
            className="flex w-full items-baseline justify-between gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2.5 text-left cursor-pointer hover:border-[var(--dalet-gold-500)] disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <span className="min-w-0">
              <span className="font-serif text-lg text-[var(--dalet-olive-950)]">
                {keyword.originalWord}
              </span>{' '}
              <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                {keyword.transliteration}
              </span>
              <span className="block truncate text-sm text-[var(--dalet-ink-muted)]">
                {keyword.shortDefinitionPt}
                {keyword.definitionPtStatus === 'ia' ? ' · PT · IA' : ''}
              </span>
            </span>
            <span className="shrink-0 text-xs font-semibold text-[var(--dalet-gold-700)]">
              {keyword.code} · {keyword.chapterCount}× no capítulo
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function WordPicker(props: PanelProps) {
  const { tokens, notice } = useVerseTokens(props);
  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      <VerseQuote props={props} />
      <p className="text-[var(--dalet-ink-muted)]">
        Toque numa palavra do original para abrir a ficha Strong completa,
        com significados, ocorrências e referências cruzadas.
      </p>
      {tokens === null ? (
        <p className="text-[var(--dalet-ink-muted)]">Consultando o interlinear…</p>
      ) : tokens.length === 0 ? (
        <HonestEmpty>
          {notice || 'Este versículo ainda não tem palavras no interlinear.'}
        </HonestEmpty>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {tokens.map((token) => (
            <button
              key={token.id}
              type="button"
              disabled={!token.strongCode || !props.contextVerse}
              onClick={() =>
                props.contextVerse &&
                props.onOpenWord(token.strongCode, props.contextVerse)
              }
              className="min-h-[48px] rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-1.5 text-left cursor-pointer hover:border-[var(--dalet-gold-500)] disabled:opacity-60 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="block font-serif text-lg leading-tight text-[var(--dalet-olive-950)]">
                {token.originalWord}
              </span>
              <span className="block text-[11px] text-[var(--dalet-ink-subtle)]">
                {token.transliteration}
                {token.strongCode ? ` · ${token.strongCode}` : ' · sem Strong'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ExegeticalKey(props: PanelProps) {
  const { request, currentBook, currentChapter, contextVerse, chapterHeadings } =
    props;
  const [tab, setTab] = useState<
    'lexico' | 'hermeneutica' | 'exegese' | 'glossario'
  >('lexico');
  const { tokens, notice } = useVerseTokens(props);
  const discovery = useDiscovery(props);
  const intro = BOOK_INTRODUCTIONS[currentBook.id];
  const [entries, setEntries] = useState<Record<string, StrongLexicalEntry>>(
    {},
  );
  const [entriesError, setEntriesError] = useState<string | null>(null);

  const codes = useMemo(
    () =>
      [
        ...new Set(
          (tokens ?? [])
            .map((t) => t.strongCode.trim().toUpperCase())
            .filter(Boolean),
        ),
      ],
    [tokens],
  );

  useEffect(() => {
    let alive = true;
    if (codes.length === 0) return;
    Promise.all(codes.map((code) => strongService.getEntry(code))).then(
      (results) => {
        if (!alive) return;
        const next: Record<string, StrongLexicalEntry> = {};
        let falhou = false;
        results.forEach((result, i) => {
          if (result.status === 'ok') next[codes[i]] = result.entry;
          else if (result.status === 'error' || result.status === 'not_configured') {
            falhou = true;
          }
        });
        setEntries(next);
        setEntriesError(
          falhou
            ? 'Não foi possível consultar alguns verbetes Strong agora; os significados abaixo podem estar incompletos.'
            : null,
        );
      },
    );
    return () => {
      alive = false;
    };
  }, [codes]);

  const posCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const token of tokens ?? []) {
      const pos = token.partOfSpeech || 'Não classificado';
      counts.set(pos, (counts.get(pos) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [tokens]);
  const repeated = useMemo(() => {
    const counts = new Map<string, number>();
    for (const token of tokens ?? []) {
      if (token.strongCode) {
        counts.set(token.strongCode, (counts.get(token.strongCode) ?? 0) + 1);
      }
    }
    return [...counts.entries()].filter(([, n]) => n > 1);
  }, [tokens]);

  const heading =
    contextVerse !== null
      ? [...chapterHeadings.entries()]
          .filter(([verse]) => verse <= contextVerse.number)
          .at(-1)?.[1]
      : undefined;

  return (
    <div className="space-y-5 text-[15px] leading-relaxed">
      <VerseQuote props={props} />
      {request.scope === 'chapter' && (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Chave do capítulo {currentBook.name} {currentChapter}, ancorada no
          versículo em foco e nas palavras-chave contadas no capítulo inteiro.
        </p>
      )}
      <Tabs
        ariaLabel="Abas da chave exegética"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'lexico', label: 'Léxico' },
          { id: 'hermeneutica', label: 'Hermenêutica' },
          { id: 'exegese', label: 'Exegese' },
          { id: 'glossario', label: 'Glossário' },
        ]}
      />

      {tab === 'lexico' && (
        <div className="space-y-3">
          {entriesError && (
            <p className="text-sm text-[var(--dalet-ink-muted)]">{entriesError}</p>
          )}
          {tokens === null ? (
            <p className="text-[var(--dalet-ink-muted)]">Consultando o interlinear…</p>
          ) : tokens.length === 0 ? (
            <HonestEmpty>
              {notice || 'Este versículo ainda não tem palavras no interlinear.'}
            </HonestEmpty>
          ) : (
            <ul className="space-y-2">
              {tokens.map((token) => {
                const entry = entries[token.strongCode.toUpperCase()];
                const senses = entry
                  ? splitDefinitionIntoSenses(entry.definition)
                  : [];
                return (
                  <li
                    key={token.id}
                    className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-serif text-2xl text-[var(--dalet-wine)]">
                        {token.originalWord}
                      </span>
                      <span className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                        {token.transliteration}
                        {token.strongCode ? ` · ${token.strongCode}` : ''}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
                      {token.partOfSpeech}
                      {token.morphology ? ` · ${token.morphology}` : ''}
                    </p>
                    <p className="mt-1 text-[var(--dalet-ink)]">
                      {senses[0] ??
                        (token.lexicalMeaning
                          ? `${token.lexicalMeaning} (significado lexical em inglês da base interlinear)`
                          : 'Significado ainda não carregado.')}
                      {entry?.definitionPtStatus === 'ia'
                        ? ' · PT · IA, não revisada'
                        : ''}
                    </p>
                    {token.strongCode && contextVerse && (
                      <button
                        type="button"
                        onClick={() =>
                          props.onOpenWord(token.strongCode, contextVerse)
                        }
                        className="mt-2 text-sm font-semibold text-[var(--dalet-gold-700)] underline underline-offset-2 cursor-pointer"
                      >
                        Abrir ficha Strong
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {request.scope === 'chapter' && (
            <section className="space-y-2 pt-2">
              <SectionTitle>Palavras-chave do capítulo</SectionTitle>
              <KeywordList discovery={discovery} props={props} />
            </section>
          )}
        </div>
      )}

      {tab === 'hermeneutica' && (
        <div className="space-y-4">
          {heading && (
            <p className="text-[var(--dalet-ink-muted)]">
              Seção do capítulo:{' '}
              <strong className="text-[var(--dalet-wine)]">{heading}</strong>{' '}
              (subtítulo da Almeida de 1911, domínio público).
            </p>
          )}
          {intro && (
            <div className="space-y-2">
              <SectionTitle>Contexto do livro</SectionTitle>
              <p className="text-[var(--dalet-ink-muted)]">{intro.theme}</p>
              <p className="text-[var(--dalet-ink-muted)]">{intro.context}</p>
              <p className="text-sm text-[var(--dalet-ink-subtle)]">
                {intro.author} · {intro.era}
              </p>
            </div>
          )}
          <section className="space-y-2">
            <SectionTitle>Passagens relacionadas</SectionTitle>
            {!discovery ? (
              <p className="text-[var(--dalet-ink-muted)]">
                Consultando as referências cruzadas…
              </p>
            ) : discovery.crossReferences.length === 0 ? (
              <p className="text-[var(--dalet-ink-muted)]">
                Nenhuma referência cruzada carregada para este versículo agora.
              </p>
            ) : (
              <>
                <ul className="space-y-2">
                  {discovery.crossReferences.map((ref, refIndex) => (
                    // Índice na chave: a base pode trazer duas
                    // referências ao mesmo versículo inicial com
                    // faixas diferentes; chave repetida vaza nó
                    // antigo ao trocar de passagem (ver Comentários).
                    <li
                      key={`${ref.bookId}-${ref.chapter}-${ref.verseStart}-${ref.verseEnd}-${refIndex}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          props.onJumpToReference(
                            ref.bookId,
                            ref.chapter,
                            ref.verseStart,
                          )
                        }
                        className="w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2.5 text-left cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                      >
                        <span className="font-semibold text-[var(--dalet-wine)]">
                          {ref.reference}
                        </span>
                        {ref.text && (
                          <span className="mt-0.5 block text-sm text-[var(--dalet-ink-muted)]">
                            {ref.text}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[var(--dalet-ink-subtle)]">
                  {discovery.crossReferencesTotal} referências no total ·{' '}
                  {CROSS_REFERENCES_ATTRIBUTION}. O acervo não classifica se a
                  ligação é citação, alusão ou tema.
                </p>
              </>
            )}
          </section>
          <HonestEmpty>
            Aplicação e interpretação escrita deste trecho ainda não têm estudo
            editorial revisado no Dalet. Por enquanto, a hermenêutica aqui
            reúne contexto, seção e passagens relacionadas.
          </HonestEmpty>
        </div>
      )}

      {tab === 'exegese' && (
        <div className="space-y-4">
          {tokens === null ? (
            <p className="text-[var(--dalet-ink-muted)]">Consultando o interlinear…</p>
          ) : tokens.length === 0 ? (
            <HonestEmpty>
              {notice || 'Este versículo ainda não tem palavras no interlinear.'}
            </HonestEmpty>
          ) : (
            <>
              <section className="space-y-2">
                <SectionTitle>Sequência no original</SectionTitle>
                <p
                  dir={currentBook.testament === 'AT' ? 'rtl' : 'ltr'}
                  className="rounded-xl bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 font-serif text-2xl leading-relaxed text-[var(--dalet-olive-950)]"
                >
                  {tokens.map((t) => t.originalWord).join(' ')}
                </p>
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  {tokens.length} palavras no original, na ordem do texto{' '}
                  {currentBook.testament === 'AT' ? 'hebraico' : 'grego'}.
                </p>
              </section>
              <section className="space-y-2">
                <SectionTitle>Classes gramaticais no versículo</SectionTitle>
                <ul className="space-y-1.5">
                  {posCounts.map(([pos, count]) => (
                    <li
                      key={pos}
                      className="flex justify-between gap-3 text-[var(--dalet-ink-muted)]"
                    >
                      <span>{pos}</span>
                      <strong className="text-[var(--dalet-ink)]">{count}</strong>
                    </li>
                  ))}
                </ul>
              </section>
              {repeated.length > 0 && (
                <section className="space-y-2">
                  <SectionTitle>Repetições no versículo</SectionTitle>
                  <p className="text-[var(--dalet-ink-muted)]">
                    {repeated
                      .map(([code, count]) => `${code} aparece ${count}×`)
                      .join(' · ')}
                    . Repetição costuma marcar ênfase ou ligação entre as
                    cláusulas — confira na ficha de cada palavra.
                  </p>
                </section>
              )}
              <HonestEmpty>
                A análise sintática completa (árvore de cláusulas) chega
                em breve.
                Aqui você tem a sequência, a morfologia e as repetições,
              </HonestEmpty>
            </>
          )}
        </div>
      )}

      {tab === 'glossario' && (
        <div className="space-y-3">
          {codes.length === 0 ? (
            <HonestEmpty>
              {tokens === null
                ? 'Consultando o interlinear…'
                : 'Nenhum verbete Strong neste versículo para montar o glossário.'}
            </HonestEmpty>
          ) : (
            <dl className="space-y-3">
              {codes.map((code) => {
                const entry = entries[code];
                const token = tokens?.find(
                  (t) => t.strongCode.toUpperCase() === code,
                );
                const senses = entry
                  ? splitDefinitionIntoSenses(entry.definition)
                  : [];
                return (
                  <div
                    key={code}
                    className="border-b border-[var(--dalet-border)] pb-3 last:border-0"
                  >
                    <dt className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-serif text-xl text-[var(--dalet-wine)]">
                        {entry?.originalWord ?? token?.originalWord ?? code}
                      </span>
                      <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                        {entry?.transliteration ?? token?.transliteration}
                      </span>
                      <span className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                        {code}
                      </span>
                    </dt>
                    <dd className="mt-1 text-[var(--dalet-ink-muted)]">
                      {senses.length > 0
                        ? senses.join('; ')
                        : 'Significado ainda não carregado.'}
                      {entry?.definitionPtStatus === 'ia'
                        ? ' · tradução PT por IA, não revisada'
                        : ''}
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}

function OriginalInterlinear(props: PanelProps) {
  const { tokens, notice } = useVerseTokens(props);
  // Mesmas preferências da faixa interlinear do Leitor: a escolha
  // vale nos dois lugares e não reseta ao trocar de versículo.
  const [show, setShow] = useState(() => {
    const prefs = loadReaderDisplayPrefs();
    return {
      pronunciation: prefs.interlinearTransliteration,
      meaning: prefs.interlinearMeaning,
      grammar: prefs.interlinearMorphology,
      strong: prefs.interlinearStrong,
    };
  });
  const toggle = (key: keyof typeof show) =>
    setShow((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      persistReaderDisplayPrefs({
        ...loadReaderDisplayPrefs(),
        interlinearTransliteration: next.pronunciation,
        interlinearMeaning: next.meaning,
        interlinearMorphology: next.grammar,
        interlinearStrong: next.strong,
      });
      return next;
    });

  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      <VerseQuote props={props} />
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
          Escolher o que aparece
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['pronunciation', 'Pronúncia'],
              ['meaning', 'Significado'],
              ['grammar', 'Gramática'],
              ['strong', 'Strong'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={show[key]}
              onClick={() => toggle(key)}
              className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                show[key]
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      {tokens === null ? (
        <p className="text-[var(--dalet-ink-muted)]">Consultando o interlinear…</p>
      ) : tokens.length === 0 ? (
        <HonestEmpty>
          {notice || 'Este versículo ainda não tem palavras no interlinear.'}
        </HonestEmpty>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {tokens.map((token) => (
              <button
                key={token.id}
                type="button"
                disabled={!token.strongCode || !props.contextVerse}
                onClick={() =>
                  props.contextVerse &&
                  props.onOpenWord(token.strongCode, props.contextVerse)
                }
                className="min-h-[76px] rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 text-left cursor-pointer hover:border-[var(--dalet-gold-500)] disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="block font-serif text-2xl leading-tight text-[var(--dalet-wine)]">
                  {token.originalWord}
                </span>
                {show.pronunciation && (
                  <span className="block text-sm italic text-[var(--dalet-ink-muted)]">
                    {token.transliteration}
                    {token.pronunciation ? ` · ${token.pronunciation}` : ''}
                  </span>
                )}
                {show.meaning && token.lexicalMeaning && (
                  <span className="block text-sm text-[var(--dalet-ink)]">
                    {token.lexicalMeaning}
                  </span>
                )}
                {show.grammar && (
                  <span className="block text-xs text-[var(--dalet-ink-subtle)]">
                    {token.partOfSpeech}
                    {token.morphology ? ` · ${token.morphology}` : ''}
                  </span>
                )}
                {show.strong && token.strongCode && (
                  <span className="block text-xs font-semibold text-[var(--dalet-gold-700)]">
                    {token.strongCode}
                  </span>
                )}
              </button>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
            Ordem do texto original (
            {props.currentBook.testament === 'AT'
              ? 'MorphHB/WLC'
              : 'MorphGNT/SBLGNT'}
            ). A tradução e a ordem em português palavra por palavra ainda não
            estão disponíveis — por isso o significado lexical aparece
            como está na fonte, sem fingir alinhamento.
          </p>
        </>
      )}
    </div>
  );
}

function CompareVersions(props: PanelProps) {
  const { currentBook, currentChapter, contextVerse } = props;
  const [texts, setTexts] = useState<{ ARC: string | null; CVC: string | null }>(
    { ARC: null, CVC: null },
  );
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    // Sem isto, ficar sem versículo em foco mostraria as traduções do anterior.
    setTexts({ ARC: null, CVC: null });
    if (!contextVerse) {
      setLoading(false);
      return;
    }
    const service = getBiblicalTextService();
    Promise.allSettled([
      service.getVerse(currentBook.id, currentChapter, contextVerse.number, 'ARC'),
      service.getVerse(currentBook.id, currentChapter, contextVerse.number, 'CVC'),
    ]).then(([arc, cvc]) => {
      if (!alive) return;
      setTexts({
        ARC: arc.status === 'fulfilled' ? arc.value?.text ?? null : null,
        CVC: cvc.status === 'fulfilled' ? cvc.value?.text ?? null : null,
      });
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [currentBook.id, currentChapter, contextVerse]);

  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      <p className="text-[var(--dalet-ink-muted)]">
        O mesmo versículo nas traduções que o Dalet já tem base para exibir.
        Novas versões só entram com licença conferida.
      </p>
      {loading ? (
        <p className="text-[var(--dalet-ink-muted)]">Consultando as traduções…</p>
      ) : (
        (['ARC', 'CVC'] as const).map((code) => (
          <section
            key={code}
            className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4"
          >
            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
              {code === 'ARC'
                ? 'Almeida Revista e Corrigida (ARC)'
                : 'Versão CVC'}
            </h3>
            <p className="mt-2 font-serif text-[17px] leading-relaxed text-[var(--dalet-ink)]">
              {texts[code] ??
                'Não consegui carregar esta tradução para o versículo agora.'}
            </p>
            {contextVerse && (
              <p className="mt-1 text-xs font-semibold text-[var(--dalet-wine)]">
                {currentBook.name} {currentChapter}:{contextVerse.number} · {code}
              </p>
            )}
          </section>
        ))
      )}
    </div>
  );
}

function WhenWasThis(props: PanelProps) {
  const { currentBook } = props;
  const intro = BOOK_INTRODUCTIONS[currentBook.id];
  return (
    <div className="space-y-5 text-[15px] leading-relaxed">
      <VerseQuote props={props} />
      {intro ? (
        <section className="space-y-2">
          <SectionTitle>{currentBook.name} no tempo</SectionTitle>
          <p className="font-dalet-display text-xl text-[var(--dalet-olive-950)]">
            {intro.era}
          </p>
          <p className="text-[var(--dalet-ink-muted)]">{intro.author}.</p>
          <p className="text-[var(--dalet-ink-muted)]">{intro.context}</p>
        </section>
      ) : (
        <HonestEmpty>
          A ficha de época e autoria de {currentBook.name} ainda está em
          preparação.
        </HonestEmpty>
      )}
      <section className="space-y-2">
        <SectionTitle>Linha do tempo bíblica</SectionTitle>
        <TimelineList />
        <p className="text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
          Datas aproximadas e amplamente aceitas; onde a pesquisa debate
          (como a data do Êxodo), o marco é rotulado como tradicional/debatido,
          não como certeza.
        </p>
      </section>
    </div>
  );
}

function Commentaries(props: PanelProps) {
  const { request, currentBook, currentChapter, contextVerse } = props;
  const [openAuthor, setOpenAuthor] = useState<string | null>(null);

  // Resumos (condensados locais) que cobrem a passagem, como sempre.
  const summaryGroups = useMemo(() => {
    if (request.scope === 'chapter') {
      return classicCommentariesForChapter(currentBook.id, currentChapter);
    }
    if (!contextVerse) return [];
    return classicCommentariesFor(
      currentBook.id,
      currentChapter,
      contextVerse.number,
    ).map(({ author, section }) => ({ author, sections: [section] }));
  }, [request.scope, currentBook.id, currentChapter, contextVerse]);

  // O cartão do Henry existe sempre (primeiro, na ordem do catálogo):
  // além do Resumo, ele tem a aba Texto completo, consultada na base
  // só quando aberta. Sem o cartão permanente, capítulo com texto
  // completo na base mas sem resumo local (ex.: Gênesis 2) ficaria
  // inalcançável. Nenhuma consulta sai só por o cartão existir.
  const groups = useMemo(() => {
    if (summaryGroups.some((group) => group.author.id === HENRY_AUTHOR_ID)) {
      return summaryGroups;
    }
    const henry = CLASSIC_COMMENTARY_AUTHORS.find(
      (author) => author.id === HENRY_AUTHOR_ID,
    );
    return henry
      ? [{ author: henry, sections: [] }, ...summaryGroups]
      : summaryGroups;
  }, [summaryGroups]);

  useEffect(() => {
    // Busca universal pode pedir um autor exato já expandido.
    const focado = request.focusAuthorId
      ? groups.find((group) => group.author.id === request.focusAuthorId)
      : undefined;
    // Padrão de sempre: abre o primeiro autor COM resumo na passagem;
    // o cartão do Henry sem resumo não rouba a abertura de ninguém.
    const primeiroComResumo = groups.find(
      (group) => group.sections.length > 0,
    );
    setOpenAuthor(focado?.author.id ?? primeiroComResumo?.author.id ?? null);
    // Reinicia o acordeão quando a passagem muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentBook.id,
    currentChapter,
    contextVerse?.number,
    request.scope,
    request.focusAuthorId,
  ]);

  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      <VerseQuote props={props} />
      {summaryGroups.length === 0 ? (
        <HonestEmpty>
          Ainda não há comentário clássico traduzido para{' '}
          {request.scope === 'chapter'
            ? `este capítulo de ${currentBook.name}`
            : 'este versículo'}{' '}
          no Dalet. Nem todo autor clássico comenta cada trecho —
          onde nenhum cobre, nenhum comentário é inventado. O cartão do Matthew
          Henry abaixo permite consultar, na aba Texto completo, a
          tradução integral, se houver para este
          capítulo.
        </HonestEmpty>
      ) : (
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Comentaristas clássicos em domínio público —{' '}
          {summaryGroups.length}{' '}
          {summaryGroups.length === 1
            ? 'autor cobre'
            : 'autores cobrem'}{' '}
          {request.scope === 'chapter'
            ? `este capítulo de ${currentBook.name}`
            : 'este versículo'}{' '}
          com resumo. Toque num nome para abrir o comentário dele; um
          aberto por vez. No cartão do Matthew Henry há também a aba
          Texto completo, aberto ao tocar na aba.
        </p>
      )}
      <div className="overflow-hidden rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
        {groups.map(({ author, sections }, index) => {
          const isOpen = openAuthor === author.id;
          const isHenry = author.id === HENRY_AUTHOR_ID;
          // Resumo do autor (condensado local), como sempre foi. No
          // Henry, este mesmo conteúdo vira a aba Resumo, intacto;
          // sem resumo na passagem, a aba mostra o estado honesto.
          const resumo =
            sections.length === 0 ? (
              <p className="text-[var(--dalet-ink-muted)]">
                Ainda não há resumo do Henry para{' '}
                {request.scope === 'chapter'
                  ? `este capítulo de ${currentBook.name}`
                  : 'este versículo'}{' '}
                no Dalet. A aba Texto completo consulta a tradução
                integral do capítulo, se houver.
              </p>
            ) : (
              <>
                {sections.map((section, sectionIndex) => (
                  // Chave única por seção, com livro e capítulo:
                  // faixas iguais se repetem no mesmo capítulo
                  // (ex.: Mackintosh em Gn 37 tem duas seções
                  // 18–20 e em Gn 41 três 45–45). Com a chave só
                  // pela faixa, o React reaproveitava nós do
                  // capítulo anterior ao trocar de capítulo com o
                  // painel aberto — seções antigas ficavam no topo
                  // e as certas vinham abaixo.
                  <div
                    key={`${author.id}:${section.bookId}:${section.chapter}:${section.verseStart}-${section.verseEnd}:${sectionIndex}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        props.onJumpToReference(
                          currentBook.id,
                          section.chapter,
                          section.verseStart,
                        )
                      }
                      className="min-h-[32px] text-xs font-semibold text-[var(--dalet-wine)] underline-offset-2 cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                      aria-label={`Abrir ${currentBook.name} ${section.chapter}:${section.verseStart} no Leitor`}
                    >
                      {currentBook.name} {section.chapter}:
                      {section.verseStart}
                      {section.verseEnd > section.verseStart
                        ? `–${section.verseEnd}`
                        : ''}
                    </button>
                    <p className="mt-1 whitespace-pre-line text-[var(--dalet-ink-muted)]">
                      <TextoComReferencias
                        text={section.textPt}
                        onOpenReference={(ref) =>
                          props.onJumpToReference(
                            ref.bookId,
                            ref.chapter,
                            ref.verseStart,
                          )
                        }
                      />
                    </p>
                  </div>
                ))}
                <p className="text-xs text-[var(--dalet-ink-subtle)]">
                  {author.credit}. {author.seal ?? CLASSIC_COMMENTARY_SEAL}.
                </p>
              </>
            );
          return (
            <div
              key={author.id}
              className={
                index > 0 ? 'border-t border-[var(--dalet-border)]' : undefined
              }
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenAuthor(isOpen ? null : author.id)}
                className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="min-w-0">
                  <span className="block font-semibold text-[var(--dalet-gold-700)]">
                    {author.name}
                  </span>
                  <span className="block text-xs text-[var(--dalet-ink-subtle)]">
                    {/* Henry: só os anos. As abas já dizem Resumo ×
                        Texto completo; repetir isso (e o ritmo de
                        lotes) no subtítulo é bastidor na tela. */}
                    {author.years}
                    {isHenry ? '' : ` · ${author.work}`}
                  </span>
                </span>
                <span aria-hidden className="shrink-0 text-lg text-[var(--dalet-gold-700)]">
                  {isOpen ? '▾' : '▸'}
                </span>
              </button>
              {isOpen && (
                <div className="space-y-4 px-4 pb-4">
                  {isHenry ? (
                    <HenryAbas
                      bookId={currentBook.id}
                      bookName={currentBook.name}
                      chapter={currentChapter}
                      resumo={resumo}
                      onJumpToReference={props.onJumpToReference}
                    />
                  ) : (
                    resumo
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ClassicContentCard({ item }: { item: ClassicContentItem }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
        {item.kind === 'esboco' ? 'Esboço clássico' : 'Estudo clássico'} ·{' '}
        {item.theme}
      </p>
      <h3 className="mt-1 font-dalet-display text-xl leading-snug text-[var(--dalet-olive-950)]">
        {item.titlePt}
      </h3>
      <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
        {item.author} ({item.authorYears}) · {item.work} · texto-base{' '}
        {item.reference}
      </p>
      <p className="mt-2 text-[var(--dalet-ink-muted)]">{item.introPt}</p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="mt-3 min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        {open ? 'Fechar estrutura' : 'Ver estrutura'}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          <ol className="list-decimal space-y-2 pl-5 text-[var(--dalet-ink-muted)]">
            {item.pointsPt.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ol>
          <p className="text-[var(--dalet-ink-muted)]">{item.conclusionPt}</p>
          {item.supportRefs.length > 0 && (
            <p className="text-sm text-[var(--dalet-ink-subtle)]">
              Para conferir: {item.supportRefs.join(' · ')}
            </p>
          )}
        </div>
      )}
      <p className="mt-3 text-xs text-[var(--dalet-ink-subtle)]">
        {item.originalTitle}. {CLASSIC_CONTENT_SEAL}.
      </p>
    </article>
  );
}

function LivingVerse(props: PanelProps) {
  const { currentBook, currentChapter, contextVerse } = props;
  const items = [...CLASSIC_SERMON_OUTLINES, ...CLASSIC_STUDIES].filter(
    (item) =>
      contextVerse !== null &&
      item.bookId === currentBook.id &&
      item.chapter === currentChapter &&
      item.verse === contextVerse.number,
  );
  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      <VerseQuote props={props} />
      {items.length === 0 ? (
        <HonestEmpty>
          Ainda não há esboço ou estudo clássico cadastrado com este versículo
          como texto-base. Quando houver, ele aparece aqui — sem inventar
          estudo para preencher a tela.
        </HonestEmpty>
      ) : (
        items.map((item) => <ClassicContentCard key={item.id} item={item} />)
      )}
    </div>
  );
}

const MEMORIZE_LEVELS = [
  'Leitura completa',
  'Algumas lacunas',
  'Metade escondida',
  'Só as primeiras letras',
  'Digite de memória',
] as const;

function normalizeForMemorize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function Memorize(props: PanelProps) {
  const { currentBook, currentChapter, contextVerse } = props;
  const [level, setLevel] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);

  useEffect(() => {
    setLevel(0);
    setTyped('');
    setChecked(null);
    // O texto entra na dependência: trocar a tradução do mesmo versículo
    // com a janela aberta também recomeça o exercício.
  }, [currentBook.id, currentChapter, contextVerse?.number, contextVerse?.text]);

  if (!contextVerse) {
    return (
      <HonestEmpty>
        Selecione um versículo no texto para decorar.
      </HonestEmpty>
    );
  }

  const words = contextVerse.text.split(/\s+/).filter(Boolean);
  const renderWord = (word: string, index: number) => {
    if (level === 0) return word;
    if (level === 3) {
      const first = word.replace(/[^A-Za-zÀ-ÿ]/g, '').charAt(0);
      return first ? `${first}___` : '___';
    }
    const hide =
      level === 1 ? index % 4 === 3 : level === 2 ? index % 2 === 1 : false;
    return hide ? '_____' : word;
  };
  const expected = normalizeForMemorize(contextVerse.text);
  const typedNormalized = normalizeForMemorize(typed);
  const typedWords = typedNormalized ? typedNormalized.split(' ') : [];
  const expectedWords = expected.split(' ');
  const correctCount = typedWords.filter(
    (word, i) => expectedWords[i] === word,
  ).length;

  return (
    <div className="space-y-5 text-[15px] leading-relaxed">
      <p className="text-[var(--dalet-ink-muted)]">
        Decore {currentBook.name} {currentChapter}:{contextVerse.number} em
        níveis: leia, complete as lacunas e, no fim, digite de memória. Tudo
        acontece neste aparelho.
      </p>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Nível de memorização">
        {MEMORIZE_LEVELS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={level === i}
            onClick={() => {
              setLevel(i);
              setChecked(null);
            }}
            className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              level === i
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)]'
            }`}
          >
            {i + 1}. {label}
          </button>
        ))}
      </div>

      {level < 4 ? (
        <blockquote className="rounded-xl border-l-4 border-[var(--dalet-wine)] bg-[var(--dalet-surface)] p-4">
          <p className="font-serif text-[19px] leading-[1.9] text-[var(--dalet-ink)]">
            {words.map((word, i) => (
              <span key={`${word}-${i}`}>{renderWord(word, i)} </span>
            ))}
          </p>
          <cite className="mt-2 block text-xs font-semibold not-italic text-[var(--dalet-wine)]">
            {currentBook.name} {currentChapter}:{contextVerse.number}
          </cite>
        </blockquote>
      ) : (
        <div className="space-y-3">
          <label
            htmlFor="memorize-input"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]"
          >
            Digite o versículo de memória
          </label>
          <textarea
            id="memorize-input"
            rows={5}
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value);
              setChecked(null);
            }}
            placeholder="Comece a digitar…"
            className="w-full rounded-xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-3.5 text-base leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30"
          />
          <button
            type="button"
            disabled={!typedNormalized}
            onClick={() => setChecked(typedNormalized === expected)}
            className="min-h-[48px] rounded-full bg-[var(--dalet-olive-900)] px-5 font-semibold text-[var(--dalet-ivory)] cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            Conferir
          </button>
          {checked !== null && (
            <p
              role="status"
              className={`rounded-xl p-4 ${
                checked
                  ? 'bg-[#F1F5EE] text-[var(--dalet-olive-900)]'
                  : 'bg-[var(--dalet-surface-subtle)] text-[var(--dalet-ink-muted)]'
              }`}
            >
              {checked
                ? 'Perfeito — você digitou o versículo inteiro de memória.'
                : `Quase: ${correctCount} de ${expectedWords.length} palavras na posição certa. Volte um nível, leia de novo e tente outra vez.`}
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={level === 0}
          onClick={() => setLevel((prev) => Math.max(0, prev - 1))}
          className="min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-default"
        >
          Nível anterior
        </button>
        <button
          type="button"
          disabled={level === MEMORIZE_LEVELS.length - 1}
          onClick={() =>
            setLevel((prev) => Math.min(MEMORIZE_LEVELS.length - 1, prev + 1))
          }
          className="min-h-[44px] rounded-full bg-[var(--dalet-gold-600)] px-4 text-sm font-semibold text-white cursor-pointer disabled:opacity-50 disabled:cursor-default"
        >
          Próximo nível
        </button>
      </div>
    </div>
  );
}

function BookXRay(props: PanelProps) {
  const {
    currentBook,
    currentChapter,
    chapterVerseCount,
    chapterHeadings,
  } = props;
  const intro = BOOK_INTRODUCTIONS[currentBook.id];
  const discovery = useDiscovery(props);
  const chapterCommentaries = classicCommentariesForChapter(
    currentBook.id,
    currentChapter,
  );
  const bookClassicContent = [...CLASSIC_SERMON_OUTLINES, ...CLASSIC_STUDIES]
    .filter((item) => item.bookId === currentBook.id);

  return (
    <div className="space-y-5 text-[15px] leading-relaxed">
      <section className="space-y-2">
        <p className="font-dalet-display text-2xl leading-tight text-[var(--dalet-olive-950)]">
          {currentBook.name}
        </p>
        <p className="text-[var(--dalet-ink-muted)]">
          {currentBook.testament === 'AT'
            ? 'Antigo Testamento'
            : 'Novo Testamento'}{' '}
          · {currentBook.category} · livro {currentBook.order} de 66 ·{' '}
          {currentBook.chapters} capítulos
        </p>
        {intro && (
          <>
            <p className="text-[var(--dalet-ink)]">{intro.theme}</p>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {intro.author} · {intro.era}
            </p>
            <p className="text-[var(--dalet-ink-muted)]">{intro.context}</p>
          </>
        )}
      </section>

      <section className="space-y-2">
        <SectionTitle>
          Capítulo em foco: {currentBook.name} {currentChapter}
        </SectionTitle>
        <ul className="space-y-1.5 text-[var(--dalet-ink-muted)]">
          <li>
            {chapterVerseCount > 0
              ? `${chapterVerseCount} versículos neste capítulo.`
              : 'Contagem de versículos ainda carregando.'}
          </li>
          <li>
            {chapterHeadings.size > 0
              ? `${chapterHeadings.size} seção(ões) com subtítulo da Almeida de 1911.`
              : 'Sem subtítulo de seção neste capítulo na Almeida de 1911.'}
          </li>
          <li>
            {chapterCommentaries.length > 0
              ? `Comentário clássico já traduzido: ${chapterCommentaries
                  .map((c) => c.author.name)
                  .join(' · ')}.`
              : 'Ainda não há comentário clássico traduzido para este capítulo no Dalet.'}
          </li>
          <li>
            {bookClassicContent.length > 0
              ? `${bookClassicContent.length} esboço(s)/estudo(s) clássico(s) com texto-base neste livro.`
              : 'Nenhum esboço/estudo clássico cadastrado neste livro ainda.'}
          </li>
          {discovery && (
            <li>
              {discovery.crossReferencesTotal} referências cruzadas ligadas ao
              versículo em foco ({CROSS_REFERENCES_ATTRIBUTION}).
            </li>
          )}
        </ul>
      </section>

      <section className="space-y-2">
        <SectionTitle>Palavras-chave do capítulo no original</SectionTitle>
        <KeywordList discovery={discovery} props={props} />
      </section>

      <section className="space-y-2">
        <SectionTitle>Capítulos do livro</SectionTitle>
        <ChapterGrid props={props} />
      </section>

      <HonestEmpty>
        Este Raio-X reúne o que já está no Dalet. O panorama
        editorial completo de cada livro — estrutura detalhada, personagens e
        temas capítulo a capítulo — chega em breve.
      </HonestEmpty>
    </div>
  );
}
