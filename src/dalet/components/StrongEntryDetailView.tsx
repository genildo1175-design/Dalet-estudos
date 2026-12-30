import { useCallback, useEffect, useState } from 'react';
import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import { dataPortal } from '../core/dataPortal';
import {
  GREEK_MAX_ID,
  HEBREW_MAX_ID,
  type StrongLexicalEntry,
  type StrongOccurrenceItem,
} from '../core/strongService';
import { DaletButton } from '../ui/DaletButton';
import { falarTexto } from './pronuncia';
import { DaletIcon } from '../ui/DaletIcons';
import img01 from '../../assets/images/inicio-original-01-v4.webp';
import img03 from '../../assets/images/inicio-original-03-v4.webp';
import img05 from '../../assets/images/inicio-original-05-v4.webp';
import img07 from '../../assets/images/inicio-original-07-v4.webp';
import img09 from '../../assets/images/inicio-original-09-v4.webp';

const ARTES = [img01, img03, img05, img07, img09];
export const SECOES_VERBETE_STRONG = [
  { id: 'strong-verbete-identificacao', titulo: 'Identificação e escrita' },
  { id: 'strong-verbete-significado', titulo: 'Significado' },
  { id: 'strong-verbete-raiz', titulo: 'Raiz e família da palavra' },
  { id: 'strong-verbete-ocorrencias', titulo: 'Ocorrências bíblicas' },
  { id: 'strong-verbete-fonte', titulo: 'Fonte e método' },
];
const PAGINA_OCORRENCIAS = 60;

interface LinhaOcorrencia {
  book_id: string;
  chapter: number;
  verse: number;
  token_order: number;
  original_word: string;
  transliteration: string | null;
  morphology_code: string | null;
  morphology: string | null;
  lexical_meaning: string | null;
  part_of_speech: string | null;
}

const Arte = ({ src }: { src: string }) => (
  <figure className="overflow-hidden rounded-lg border border-[var(--dalet-border)]">
    <img src={src} alt="" loading="lazy" decoding="async" className="block h-44 w-full object-cover sm:h-64" />
    <figcaption className="bg-[var(--dalet-surface)] px-4 py-2 text-center text-xs text-[var(--dalet-ink-subtle)]">Arte Dalet Estudos</figcaption>
  </figure>
);

interface Props {
  entry: StrongLexicalEntry;
  /** Volta pela porta certa (ponto anterior ou índice). */
  onBack: () => void;
  rotuloVoltar: string;
  onSelectStrongCode: (code: string) => void;
  onOpenVerseInReader: (occurrence: StrongOccurrenceItem, entry: StrongLexicalEntry) => void;
}

export function StrongEntryDetailView({ entry, onBack, rotuloVoltar, onSelectStrongCode, onOpenVerseInReader }: Props) {
  const [semVozStrong, setSemVozStrong] = useState(false);
  const isHebrew = entry.area === 'hebraico';
  const maxId = isHebrew ? HEBREW_MAX_ID : GREEK_MAX_ID;
  const prefix = isHebrew ? 'H' : 'G';
  const prevCode = entry.numericId > 1 ? `${prefix}${String(entry.numericId - 1).padStart(4, '0')}` : null;
  const nextCode = entry.numericId < maxId ? `${prefix}${String(entry.numericId + 1).padStart(4, '0')}` : null;
  const lingua = isHebrew ? 'Hebraico' : 'Grego';
  const total = entry.occurrencesCount ?? entry.occurrences.length;
  const artes = [0, 2, 4].map((d) => ARTES[(entry.numericId + d) % ARTES.length]);
  const sentidos = entry.definition.split(';').map((s) => s.trim()).filter(Boolean);

  const [ocorrencias, setOcorrencias] = useState<LinhaOcorrencia[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [esgotou, setEsgotou] = useState(false);

  const buscar = useCallback(async (offset: number) => {
    setCarregando(true);
    const params = new URLSearchParams({
      select: 'book_id,chapter,verse,token_order,original_word,transliteration,morphology_code,morphology,lexical_meaning,part_of_speech',
      strong_number: `eq.${entry.code}`,
      order: 'book_id.asc,chapter.asc,verse.asc,token_order.asc',
      limit: String(PAGINA_OCORRENCIAS),
      offset: String(offset),
    });
    const r = await dataPortal.table<LinhaOcorrencia[]>('interlinear_words', params);
    setCarregando(false);
    if (r.status !== 'ok') { setFalhou(true); return; }
    setFalhou(false);
    setOcorrencias((antes) => (offset === 0 ? r.data : [...antes, ...r.data]));
    if (r.data.length < PAGINA_OCORRENCIAS) setEsgotou(true);
  }, [entry.code]);

  useEffect(() => {
    setOcorrencias([]); setEsgotou(false); setFalhou(false);
    if (entry.occurrences.length === 0 && dataPortal.isConfigured()) void buscar(0);
    // Quem rola até a seção do verbete é o módulo (página única):
    // aqui nada de voltar ao topo, para não brigar com a rolagem.
  }, [entry.code, entry.occurrences.length, buscar]);

  const nomeLivro = (id: string) => BIBLICAL_BOOKS.find((b) => b.id === id)?.name ?? id;
  const tituloSecao = 'font-dalet-display text-2xl sm:text-3xl font-semibold text-center text-[var(--dalet-olive-950)]';
  const cartao = 'min-w-0 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-5 scroll-mt-24';
  const texto = 'text-[17px] leading-relaxed text-justify [hyphens:auto] text-[var(--dalet-ink)]';

  const navVerbete = (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
      <DaletButton variant="ghost" size="sm" leadingIcon={<DaletIcon name="arrow-left" size={15} />} onClick={onBack}>
        {rotuloVoltar}
      </DaletButton>
      <div className="flex items-center gap-2">
        <DaletButton variant="secondary" size="sm" disabled={!prevCode} leadingIcon={<DaletIcon name="chevron-left" size={14} />} onClick={() => prevCode && onSelectStrongCode(prevCode)}>
          {prevCode ?? 'Início'}
        </DaletButton>
        <span className="font-dalet-mono text-sm text-[var(--dalet-ink-subtle)] px-1">{entry.code}</span>
        <DaletButton variant="secondary" size="sm" disabled={!nextCode} trailingIcon={<DaletIcon name="chevron-right" size={14} />} onClick={() => nextCode && onSelectStrongCode(nextCode)}>
          {nextCode ?? 'Fim'}
        </DaletButton>
      </div>
    </div>
  );

  return (
    <div className="min-w-0 space-y-5">
      {/* Página única do Dicionário Strong (27 dez 2026): o
          sumário e a manchete são os do módulo, um só; aqui o
          verbete é uma seção da mesma página, com título próprio
          sem segunda barra nem segunda manchete. */}
      <div className="space-y-1 text-center">
        <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">
          VERBETE {entry.code}
        </p>
        <h2 className="font-dalet-display text-4xl font-semibold break-words text-[var(--dalet-olive-950)] sm:text-5xl">
          {entry.originalWord} ({entry.transliteration})
        </h2>
        <p className="text-[15px] text-[var(--dalet-ink-muted)]">
          {lingua} bíblico · {entry.partOfSpeech} · {total.toLocaleString('pt-BR')} ocorrências.
        </p>
      </div>
      {navVerbete}

      {/* Banner margem a margem, assunto embaixo em painel claro. */}
      <figure className="min-w-0 overflow-hidden rounded-lg border border-[var(--dalet-border)]">
        <img src={artes[0]} alt="" loading="eager" decoding="async" className="block h-52 w-full object-cover sm:h-80" />
        <figcaption className="bg-[var(--dalet-surface)] px-4 py-5 text-center sm:px-8">
          <span dir={isHebrew ? 'rtl' : 'ltr'} lang={isHebrew ? 'he' : 'el'} className="block font-dalet-display text-5xl font-semibold break-words text-[var(--dalet-olive-950)] sm:text-6xl">
            {entry.originalWord}
          </span>
          <span className="mt-1 block text-xl italic text-[var(--dalet-olive-900)]">{entry.transliteration} · {entry.pronunciation}</span>
          <button type="button"
            aria-label={`Ouvir ${entry.originalWord} em ${lingua}`}
            onClick={() => { setSemVozStrong(false); void falarTexto(entry.originalWord, isHebrew ? 'he-IL' : 'el-GR', { rate: 0.75, reservaPt: entry.pronunciation }).then((r) => { if (r !== 'falando') setSemVozStrong(true); }); }}
            className="mt-3 min-h-[44px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold touch-manipulation">
            🔊 Ouvir em {lingua}
          </button>
          {semVozStrong && (
            <span className="mt-2 block text-sm text-[var(--dalet-ink-muted)]">
              Este aparelho não tem voz em {lingua} instalada: o que você ouviu foi a pronúncia escrita, como aproximação.
            </span>
          )}
          <span className="mt-2 block text-[15px] text-[var(--dalet-ink-muted)]">{entry.definition}</span>
          <span className="mt-3 block text-xs text-[var(--dalet-ink-subtle)]">Arte Dalet Estudos</span>
        </figcaption>
      </figure>

      <section id="strong-verbete-identificacao" className={cartao}>
        <h3 className={tituloSecao}>Identificação e escrita</h3>
        <dl className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-5 text-[17px] leading-relaxed md:grid-cols-2">
          {[
            ['Código Strong', entry.code],
            ['Língua', isHebrew ? 'Hebraico bíblico (H0001–H8674)' : 'Grego bíblico (G0001–G5624)'],
            ['Palavra original', entry.originalWord],
            [isHebrew ? 'Escrita hebraica' : 'Escrita grega', entry.scriptText],
            ['Transliteração', entry.transliteration],
            ['Pronúncia', entry.pronunciation],
            ['Classe gramatical', entry.partOfSpeech],
            ['Ocorrências', total.toLocaleString('pt-BR')],
          ].map(([rotulo, valor]) => (
            <div key={rotulo} className="min-w-0 space-y-1 border-b border-[var(--dalet-border)] pb-4">
              <dt className="text-sm font-medium text-[var(--dalet-ink-subtle)]">{rotulo}</dt>
              <dd className="break-words font-medium text-[var(--dalet-ink)]">{valor}</dd>
            </div>
          ))}
        </dl>
        <p className={texto}>
          O número {entry.code} identifica esta palavra no dicionário de James Strong (1894), para encontrar o verbete mesmo sem conhecer o alfabeto original. Aqui ele está desenvolvido por inteiro, na mesma página do dicionário: a busca fica acima e os outros verbetes, abaixo.
        </p>
      </section>

      <section id="strong-verbete-significado" className={cartao}>
        <h3 className={tituloSecao}>Significado</h3>
        {entry.definitionPtStatus === 'ia' && (
          <p className="text-center text-sm font-semibold text-[var(--dalet-gold-700)]">Português · traduzida por IA — não revisada</p>
        )}
        <p className={texto}>{entry.definition}</p>
        {sentidos.length > 1 && (
          <>
            <ol className="list-decimal space-y-2 pl-6 text-[17px] leading-relaxed text-[var(--dalet-ink)]">
              {sentidos.map((s, i) => <li key={i} className="break-words">{s}</li>)}
            </ol>
          </>
        )}
        <p className={texto}>
          O sentido certo depende do contexto de cada passagem. As ocorrências abaixo mostram a forma exata em cada versículo: é no uso que o significado se confirma.
        </p>
        <Arte src={artes[1]} />
      </section>

      <section id="strong-verbete-raiz" className={cartao}>
        <h3 className={tituloSecao}>Raiz e família da palavra</h3>
        <p className={texto}>
          Raiz: {entry.rootInfo}
          {entry.rootCode && (
            <>
              {' '}— verbete da raiz:{' '}
              <button type="button" onClick={() => onSelectStrongCode(entry.rootCode!)} className="font-dalet-mono font-semibold text-[var(--dalet-gold-700)] hover:underline cursor-pointer">
                {entry.rootCode}
              </button>
              .
            </>
          )}
        </p>
        <p className={texto}>A raiz mostra a família da palavra, mas não resume o sentido: cada derivado ganha significado próprio no uso, e o contexto decide.</p>
        {entry.derivedWords.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {entry.derivedWords.map((rel) => (
              <button key={rel.code} type="button" onClick={() => onSelectStrongCode(rel.code)} className="min-w-0 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/80 p-4 text-left transition-colors hover:border-[var(--dalet-olive-700)] cursor-pointer">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-dalet-mono text-sm font-medium text-[var(--dalet-gold-700)]">{rel.code}</span>
                  <span className="text-xl font-semibold break-words text-[var(--dalet-olive-950)]">{rel.originalWord}</span>
                </span>
                <span className="mt-1 block text-sm italic break-words text-[var(--dalet-ink-muted)]">{rel.transliteration}</span>
                <span className="mt-1.5 block text-sm break-words text-[var(--dalet-ink)]">{rel.relationLabel}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className={texto}>Ainda sem dados de derivação para {entry.code} nesta base.</p>
        )}
      </section>

      <section id="strong-verbete-ocorrencias" className={`${cartao} !p-0 overflow-hidden`}>
        <div className="space-y-2 px-4 pt-5 sm:px-8">
          <h3 className={tituloSecao}>Ocorrências bíblicas</h3>
          <p className={`${texto} text-center`}>
            {total.toLocaleString('pt-BR')} {total === 1 ? 'ocorrência' : 'ocorrências'} de {entry.code} no texto
            original, contadas no interlinear completo. Cada linha abre o livro, o capítulo e o versículo exatos no Leitor.
          </p>
        </div>
        {(entry.occurrences.length > 0 || ocorrencias.length > 0) ? (
          <>
            <div className="divide-y divide-[var(--dalet-border)]">
              {(entry.occurrences.length > 0
                ? entry.occurrences
                : ocorrencias.map((o) => {
                    const forma = [o.original_word, o.transliteration, o.morphology_code ?? o.morphology, o.lexical_meaning].filter(Boolean).join(' · ');
                    return { id: `${o.book_id}-${o.chapter}-${o.verse}-${o.token_order}`, reference: `${nomeLivro(o.book_id)} ${o.chapter}:${o.verse}`, bookName: nomeLivro(o.book_id), chapter: o.chapter, verse: o.verse, snippetNote: forma };
                  })
              ).map((occ) => (
                <div key={occ.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                  <div className="min-w-0">
                    <p className="font-dalet-display text-lg font-semibold break-words text-[var(--dalet-olive-950)]">{occ.reference}</p>
                    <p className="text-sm break-words text-[var(--dalet-ink-muted)]">{occ.snippetNote}</p>
                  </div>
                  <DaletButton variant="subtle" size="sm" trailingIcon={<DaletIcon name="arrow-right" size={14} />} onClick={() => onOpenVerseInReader(occ, entry)}>
                    Acessar versículo
                  </DaletButton>
                </div>
              ))}
            </div>
            {entry.occurrences.length === 0 && !esgotou && (
              <div className="px-4 py-4 text-center sm:px-8">
                <DaletButton variant="secondary" size="sm" disabled={carregando} onClick={() => void buscar(ocorrencias.length)}>
                  {carregando ? 'Carregando…' : `Mostrar mais ocorrências (${ocorrencias.length.toLocaleString('pt-BR')} de ${total.toLocaleString('pt-BR')})`}
                </DaletButton>
              </div>
            )}
          </>
        ) : (
          <p className={`${texto} px-4 pb-6 text-center sm:px-8`} role="status">
            {carregando
              ? 'Buscando ocorrências…'
              : falhou
                ? 'Não consegui buscar as ocorrências agora. Confira a conexão e tente de novo.'
                : 'Sem ocorrências nesta base.'}
          </p>
        )}
      </section>

      <section id="strong-verbete-fonte" className={cartao}>
        <h3 className={tituloSecao}>Fonte e método</h3>
        <Arte src={artes[2]} />
        <p className={texto}>{entry.sourceNotice}</p>
        <p className={texto}>
          Método: os dados do verbete vêm da base Strong do Dalet; contagem e ocorrências, do interlinear completo. Campo ausente na base aparece declarado, nunca suposto. Bíblia Interlinear e Concordância já existem e não são repetidas aqui.
        </p>
      </section>

      {navVerbete}
    </div>
  );
}
