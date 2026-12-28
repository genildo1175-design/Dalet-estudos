import { useMemo, useState } from 'react';
import { LanguageItemDetailView } from '../components/LanguageItemDetailView';
import { falarPronuncia } from '../components/pronuncia';
import { HistoriaEscritaSection } from './HistoriaEscritaSection';
import { HebraicoAcademicoSection } from './HebraicoAcademicoSection';
import { GregoAcademicoSection } from './GregoAcademicoSection';
import { AramaicoBiblicoSection } from './AramaicoBiblicoSection';
import { LatimCruzSection } from './LatimCruzSection';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  GREEK_ALPHABET,
  GREEK_DIACRITICS,
  GREEK_GRAMMAR_STRUCTURES,
  HEBREW_ALPHABET,
  HEBREW_FINAL_LETTERS,
  HEBREW_MASORETIC_SIGNS,
  HEBREW_ROOTS_DEMO,
  HEBREW_VOWELS_NIQQUD,
  LAB_SAMPLE_WORDS,
  buildAllLabDetailItems,
  type LanguageLabArea,
} from '../data/originalLanguagesData';
import type { DaletModuleProps } from '../types/navigation';
import {
  DaletBottomSheet,
  DaletIcon,
  DaletSearchInput,
  EmptyState,
  SumarioRevista,
} from '../ui';

type GreekGrammarFilter = 'Todos' | 'Substantivo' | 'Verbo' | 'Flexão';

export default function LaboratorioIdiomasModule({
  onNavigateModule,
}: DaletModuleProps) {
  const [activeArea, setActiveArea] = usePersistedState<
    LanguageLabArea | 'escrita' | 'hebraico-academico' | 'grego-academico' | 'aramaico' | 'latim'
  >('dalet-idiomas-area-v1', 'hebraico', oneOf(['hebraico', 'grego', 'escrita', 'hebraico-academico', 'grego-academico', 'aramaico', 'latim']));
  const [searchQuery, setSearchQuery] = useState('');
  const [greekGrammarFilter, setGreekGrammarFilter] =
    usePersistedState<GreekGrammarFilter>(
      'dalet-idiomas-gramatica-grega-v1',
      'Todos',
      oneOf(['Todos', 'Substantivo', 'Verbo', 'Flexão']),
    );
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  const allDetailItems = useMemo(() => buildAllLabDetailItems(), []);
  const areaDetailItems = useMemo(
    () => allDetailItems.filter((item) => item.area === activeArea),
    [allDetailItems, activeArea],
  );

  const selectedDetailIndex = areaDetailItems.findIndex(
    (item) => item.id === selectedDetailId,
  );
  const selectedDetailItem =
    selectedDetailIndex >= 0 ? areaDetailItems[selectedDetailIndex] : null;

  const q = searchQuery.trim().toLowerCase();

  // Filtros Hebraico
  const filteredHebrewLetters = useMemo(() => {
    if (!q) return HEBREW_ALPHABET;
    return HEBREW_ALPHABET.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.glyph.includes(searchQuery.trim()) ||
        (l.finalGlyph && l.finalGlyph.includes(searchQuery.trim())) ||
        l.transliteration.toLowerCase().includes(q) ||
        l.pronunciation.toLowerCase().includes(q),
    );
  }, [q, searchQuery]);

  const filteredVowels = useMemo(() => {
    if (!q) return HEBREW_VOWELS_NIQQUD;
    return HEBREW_VOWELS_NIQQUD.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.classType.toLowerCase().includes(q) ||
        v.transliteration.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredMasoretic = useMemo(() => {
    if (!q) return HEBREW_MASORETIC_SIGNS;
    return HEBREW_MASORETIC_SIGNS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.functionSummary.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredHebrewRoots = useMemo(() => {
    if (!q) return HEBREW_ROOTS_DEMO;
    return HEBREW_ROOTS_DEMO.filter(
      (r) =>
        r.root.includes(searchQuery.trim()) ||
        r.transliteration.toLowerCase().includes(q) ||
        r.demoGloss.toLowerCase().includes(q),
    );
  }, [q, searchQuery]);

  // Filtros Grego
  const filteredGreekLetters = useMemo(() => {
    if (!q) return GREEK_ALPHABET;
    return GREEK_ALPHABET.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.uppercase.toLowerCase().includes(q) ||
        g.lowercase.toLowerCase().includes(q) ||
        g.transliteration.toLowerCase().includes(q) ||
        g.pronunciation.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredDiacritics = useMemo(() => {
    if (!q) return GREEK_DIACRITICS;
    return GREEK_DIACRITICS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.functionSummary.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredGreekGrammar = useMemo(() => {
    return GREEK_GRAMMAR_STRUCTURES.filter((row) => {
      const catMatch =
        greekGrammarFilter === 'Todos' || row.category === greekGrammarFilter;
      const textMatch =
        !q ||
        row.topic.toLowerCase().includes(q) ||
        row.paradigmElements.toLowerCase().includes(q) ||
        row.structuralNotes.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [greekGrammarFilter, q]);

  const filteredWords = useMemo(() => {
    return LAB_SAMPLE_WORDS.filter((w) => {
      if (w.area !== activeArea) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.transliteration.toLowerCase().includes(q) ||
        w.demoGloss.toLowerCase().includes(q) ||
        w.grammarHint.toLowerCase().includes(q)
      );
    });
  }, [activeArea, q]);

  const hasAnyHebrewMatches =
    filteredHebrewLetters.length > 0 ||
    filteredVowels.length > 0 ||
    filteredMasoretic.length > 0 ||
    filteredHebrewRoots.length > 0 ||
    filteredWords.length > 0;

  const hasAnyGreekMatches =
    filteredGreekLetters.length > 0 ||
    filteredDiacritics.length > 0 ||
    filteredGreekGrammar.length > 0 ||
    filteredWords.length > 0;

  // Sumário só com as seções reais da área ativa, já respeitando
  // a pesquisa: seção filtrada fora não entra no sumário.
  const itensSumario = [
    { id: 'laboratorio-busca', rotulo: 'Área e busca' },
    ...(activeArea === 'latim'
      ? [
          { id: 'laboratorio-lat-essencial', rotulo: 'Latim essencial' },
          { id: 'laboratorio-lat-cruz', rotulo: 'O título da cruz' },
          { id: 'laboratorio-lat-vulgata', rotulo: 'Vulgata e latim da igreja' },
          { id: 'laboratorio-lat-leitura', rotulo: 'Leitura guiada: João 1.1' },
          { id: 'laboratorio-lat-exercicios', rotulo: 'Exercícios' },
          { id: 'laboratorio-lat-bibliografia', rotulo: 'Fontes e método' },
        ]
      : activeArea === 'aramaico'
      ? [
          { id: 'laboratorio-ara-historia', rotulo: 'História e dialetos' },
          { id: 'laboratorio-ara-escrita', rotulo: 'Escrita e fonologia' },
          { id: 'laboratorio-ara-nome', rotulo: 'Substantivo e estado enfático' },
          { id: 'laboratorio-ara-verbo', rotulo: 'Sistema verbal' },
          { id: 'laboratorio-ara-sintaxe', rotulo: 'Sintaxe e passagens' },
          { id: 'laboratorio-ara-jesus', rotulo: 'Palavras de Jesus' },
          { id: 'laboratorio-ara-leitura', rotulo: 'Leitura guiada: Daniel 7' },
          { id: 'laboratorio-ara-exercicios', rotulo: 'Exercícios' },
          { id: 'laboratorio-ara-bibliografia', rotulo: 'Fontes e método' },
        ]
      : activeArea === 'grego-academico'
      ? [
          { id: 'laboratorio-greac-fonologia', rotulo: 'Fonologia e pronúncia' },
          { id: 'laboratorio-greac-nome', rotulo: 'Artigo, declinações e pronomes' },
          { id: 'laboratorio-greac-verbo', rotulo: 'Sistema verbal' },
          { id: 'laboratorio-greac-sintaxe', rotulo: 'Sintaxe' },
          { id: 'laboratorio-greac-leitura', rotulo: 'Leitura guiada: João 1.1' },
          { id: 'laboratorio-greac-exercicios', rotulo: 'Exercícios' },
          { id: 'laboratorio-greac-bibliografia', rotulo: 'Fontes e método' },
        ]
      : activeArea === 'hebraico-academico'
      ? [
          { id: 'laboratorio-hebac-fonologia', rotulo: 'Fonologia' },
          { id: 'laboratorio-hebac-substantivo', rotulo: 'Substantivo, artigo e pronomes' },
          { id: 'laboratorio-hebac-verbo', rotulo: 'Sistema verbal: os sete troncos' },
          { id: 'laboratorio-hebac-sintaxe', rotulo: 'Sintaxe' },
          { id: 'laboratorio-hebac-leitura', rotulo: 'Leitura guiada: Gênesis 1' },
          { id: 'laboratorio-hebac-exercicios', rotulo: 'Exercícios' },
          { id: 'laboratorio-hebac-bibliografia', rotulo: 'Fontes e método' },
        ]
      : activeArea === 'escrita'
      ? [
          { id: 'laboratorio-escrita-historia', rotulo: 'História da escrita' },
          { id: 'laboratorio-escrita-pictografico', rotulo: 'Pictográfico: as 22 letras' },
          { id: 'laboratorio-escrita-bibliografia', rotulo: 'Fontes e método' },
        ]
      : activeArea === 'hebraico'
        ? [
          ...(filteredHebrewLetters.length > 0
            ? [{ id: 'laboratorio-heb-alfabeto', rotulo: 'Alfabeto hebraico (22 letras)' }]
            : []),
          ...(!q
            ? [{ id: 'laboratorio-heb-sofit', rotulo: 'Formas finais das letras (Sofit)' }]
            : []),
          ...(filteredVowels.length > 0
            ? [{ id: 'laboratorio-heb-vogais', rotulo: 'Vogais e pontuação (Niqqud)' }]
            : []),
          ...(filteredMasoretic.length > 0
            ? [{ id: 'laboratorio-heb-massoreticos', rotulo: 'Sinais massoréticos' }]
            : []),
          ...(filteredHebrewRoots.length > 0
            ? [{ id: 'laboratorio-heb-raizes', rotulo: 'Raízes hebraicas' }]
            : []),
          ...(filteredWords.length > 0
            ? [{ id: 'laboratorio-heb-exemplos', rotulo: 'Exemplos de palavras bíblicas' }]
            : []),
        ]
      : [
          ...(filteredGreekLetters.length > 0
            ? [{ id: 'laboratorio-gre-alfabeto', rotulo: 'Alfabeto grego (24 letras)' }]
            : []),
          ...(filteredDiacritics.length > 0
            ? [{ id: 'laboratorio-gre-diacriticos', rotulo: 'Acentos e espíritos' }]
            : []),
          ...(filteredGreekGrammar.length > 0
            ? [
                {
                  id: 'laboratorio-gre-gramatica',
                  rotulo: 'Substantivos, verbos e flexões gramaticais',
                },
              ]
            : []),
            ...(filteredWords.length > 0
              ? [{ id: 'laboratorio-gre-exemplos', rotulo: 'Exemplos de palavras bíblicas' }]
              : []),
          ]),
  ];

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] overflow-x-clip space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e então o assunto. */}
      <SumarioRevista
        rotulo="DALET | LABORATÓRIO DE IDIOMAS"
        titulo="DALET | LABORATÓRIO DE IDIOMAS"
        chamada="História da escrita, hebraico, grego, aramaico e latim: letras, morfologia, sintaxe e leitura guiada."
        itens={itensSumario}
      />
      {/* Alternância entre Hebraico Bíblico e Grego Bíblico e busca
          (a abertura é a manchete, sem cabeçalho duplicado) */}
      <header
        id="laboratorio-busca"
        className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="Áreas do Laboratório de Idiomas"
            className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'hebraico'}
              onClick={() => {
                setActiveArea('hebraico');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'hebraico'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Hebraico Bíblico (22 letras)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'grego'}
              onClick={() => {
                setActiveArea('grego');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'grego'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Grego Bíblico (24 letras)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'escrita'}
              onClick={() => {
                setActiveArea('escrita');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'escrita'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              História da Escrita
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'hebraico-academico'}
              onClick={() => {
                setActiveArea('hebraico-academico');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'hebraico-academico'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Hebraico Acadêmico
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'grego-academico'}
              onClick={() => {
                setActiveArea('grego-academico');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'grego-academico'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Grego Acadêmico
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'aramaico'}
              onClick={() => {
                setActiveArea('aramaico');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'aramaico'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Aramaico Bíblico
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeArea === 'latim'}
              onClick={() => {
                setActiveArea('latim');
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeArea === 'latim'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Latim e a Cruz
            </button>
          </div>
        </div>

        <DaletSearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={
            activeArea === 'hebraico'
              ? 'Pesquisar letra (ex.: Dalet, Kaf), vogal, sinal massorético ou raiz...'
              : activeArea === 'grego'
                ? 'Pesquisar letra (ex.: Alfa, Sigma), acento, espírito, declinação ou verbo...'
                : activeArea === 'hebraico-academico'
                  ? 'Hebraico acadêmico — role para estudar'
                  : activeArea === 'grego-academico'
                    ? 'Grego acadêmico — role para estudar'
                    : activeArea === 'aramaico'
                      ? 'Aramaico bíblico — role para estudar'
                      : activeArea === 'latim'
                        ? 'Latim e a inscrição da cruz — role para estudar'
                  : 'História da escrita e pictográfico — role para ler'
          }
          containerClassName="max-w-xl"
        />
      </header>

      {/* ÁREA 1: HEBRAICO BÍBLICO */}
      {activeArea === 'hebraico' && (
        <div className="min-w-0 max-w-full space-y-8 overflow-x-clip">
          {!hasAnyHebrewMatches && (
            <EmptyState
              title="Nenhum elemento hebraico encontrado"
              description="Limpe a pesquisa para visualizar as 22 letras, formas finais, niqqud, sinais massoréticos e amostras."
              actionLabel="Mostrar tudo"
              onAction={() => setSearchQuery('')}
            />
          )}

          {/* 1, 2, 4, 5, 6. Cartões das 22 letras do alfabeto hebraico */}
          {filteredHebrewLetters.length > 0 && (
            <section id="laboratorio-heb-alfabeto" aria-labelledby="heb-alphabet-heading" className="scroll-mt-24 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2 pb-2 border-b border-[var(--dalet-border)]">
                <div>
                  <h3
                    id="heb-alphabet-heading"
                    className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                  >
                    Alfabeto hebraico (22 letras)
                  </h3>
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    Clique em qualquer cartão de letra para abrir sua página individual completa.
                  </p>
                </div>
                <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                  {filteredHebrewLetters.length} letras
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {filteredHebrewLetters.map((letter) => {
                  const isDalet = letter.name === 'Dalet';
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => setSelectedDetailId(letter.id)}
                      className={`group rounded-lg border p-4 text-left transition-all duration-150 flex flex-col justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        isDalet
                          ? 'bg-[var(--dalet-surface-subtle)] border-[var(--dalet-gold-600)]'
                          : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)] hover:-translate-y-[1px]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                          {String(letter.order).padStart(2, '0')}
                        </span>
                        {letter.finalGlyph && (
                          <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                            Sofit: {letter.finalGlyph}
                          </span>
                        )}
                      </div>

                      <div className="py-1 text-center">
                        <span
                          dir="rtl"
                          lang="he"
                          className="text-4xl font-semibold text-[var(--dalet-olive-950)] group-hover:text-[var(--dalet-olive-800)]"
                        >
                          {letter.glyph}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-[var(--dalet-border)] space-y-0.5">
                        <p className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                          {letter.name}
                        </p>
                        <p className="text-xs italic text-[var(--dalet-ink-muted)] truncate">
                          {letter.transliteration}
                        </p>
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={`Ouvir a pronúncia da letra ${letter.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            falarPronuncia(letter.glyph, 'he-IL');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.stopPropagation();
                              falarPronuncia(letter.glyph, 'he-IL');
                            }
                          }}
                          className="inline-block mt-1 rounded-md border border-[var(--dalet-border)] px-2 py-0.5 text-xs"
                        >
                          🔊 Ouvir
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. Formas finais (Sofit) */}
          {!q && (
            <section id="laboratorio-heb-sofit" aria-labelledby="heb-sofit-heading" className="scroll-mt-24 space-y-3">
              <div>
                <h3
                  id="heb-sofit-heading"
                  className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                >
                  Formas finais das letras (Sofit)
                </h3>
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Cinco consoantes hebraicas assumem grafia distinta ao final da palavra.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {HEBREW_FINAL_LETTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedDetailId(item.id)}
                    className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 text-left hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--dalet-gold-700)]">
                        {item.name} final
                      </span>
                      <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                        {item.transliteration}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-3 text-2xl font-semibold text-[var(--dalet-olive-950)]">
                      <span>{item.glyph}</span>
                      <span className="text-xs text-[var(--dalet-ink-subtle)]">→</span>
                      <span className="text-[var(--dalet-olive-800)]">{item.finalGlyph}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 8. Tabela interativa de vogais e pontuação (Niqqud) */}
          {filteredVowels.length > 0 && (
            <section id="laboratorio-heb-vogais" aria-labelledby="heb-vowels-heading" className="scroll-mt-24 space-y-3">
              <div>
                <h3
                  id="heb-vowels-heading"
                  className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                >
                  Vogais e pontuação (Niqqud)
                </h3>
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Tabela interativa — clique em qualquer linha para abrir a ficha detalhada.
                </p>
              </div>

              <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere]">
                  <thead>
                    <tr className="border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 text-xs text-[var(--dalet-ink-muted)]">
                      <th className="py-3 px-4 font-semibold">Símbolo</th>
                      <th className="py-3 px-4 font-semibold">Nome</th>
                      <th className="py-3 px-4 font-semibold">Classe</th>
                      <th className="py-3 px-4 font-semibold">Transliteração</th>
                      <th className="py-3 px-4 font-semibold">Pronúncia</th>
                      <th className="py-3 px-4 font-semibold text-right">Ficha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dalet-border)]">
                    {filteredVowels.map((vowel) => (
                      <tr
                        key={vowel.id}
                        onClick={() => setSelectedDetailId(vowel.id)}
                        className="hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 text-xl font-semibold text-[var(--dalet-olive-950)]">
                          {vowel.symbol}
                        </td>
                        <td className="py-3 px-4 font-medium text-[var(--dalet-olive-950)]">
                          {vowel.name}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-ink-muted)]">
                          {vowel.classType}
                        </td>
                        <td className="py-3 px-4 italic text-[var(--dalet-ink)]">
                          {vowel.transliteration}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-ink-muted)]">
                          {vowel.pronunciation}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--dalet-gold-700)]">
                            Abrir
                            <DaletIcon name="chevron-right" size={14} />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 7. Sinais massoréticos */}
          {filteredMasoretic.length > 0 && (
            <section id="laboratorio-heb-massoreticos" aria-labelledby="heb-masoretic-heading" className="scroll-mt-24 space-y-3">
              <div>
                <h3
                  id="heb-masoretic-heading"
                  className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                >
                  Sinais massoréticos
                </h3>
              </div>

              <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere]">
                  <thead>
                    <tr className="border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 text-xs text-[var(--dalet-ink-muted)]">
                      <th className="py-3 px-4 font-semibold">Sinal</th>
                      <th className="py-3 px-4 font-semibold">Nome</th>
                      <th className="py-3 px-4 font-semibold">Categoria</th>
                      <th className="py-3 px-4 font-semibold">Função</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dalet-border)]">
                    {filteredMasoretic.map((sign) => (
                      <tr
                        key={sign.id}
                        onClick={() => setSelectedDetailId(sign.id)}
                        className="hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 text-xl font-semibold text-[var(--dalet-olive-950)]">
                          {sign.symbol}
                        </td>
                        <td className="py-3 px-4 font-medium text-[var(--dalet-olive-950)] whitespace-nowrap">
                          {sign.name}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-gold-700)] whitespace-nowrap">
                          {sign.category}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-ink-muted)] leading-relaxed">
                          {sign.functionSummary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 9 & 10. Raízes hebraicas e Exemplos de palavras bíblicas */}
          {(filteredHebrewRoots.length > 0 || filteredWords.length > 0) && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredHebrewRoots.length > 0 && (
                <div
                  id="laboratorio-heb-raizes"
                  className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-[var(--dalet-border)]">
                    <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                      Raízes hebraicas
                    </h3>
                    <p className="text-xs text-[var(--dalet-ink-muted)]">
                      Raízes trilíteras do hebraico.
                    </p>
                  </div>
                  <div className="divide-y divide-[var(--dalet-border)]">
                    {filteredHebrewRoots.map((root) => (
                      <button
                        key={root.id}
                        type="button"
                        onClick={() => setSelectedDetailId(root.id)}
                        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="flex items-baseline gap-2.5">
                            <span dir="rtl" lang="he" className="text-lg font-semibold text-[var(--dalet-olive-950)]">
                              {root.root}
                            </span>
                            <span className="text-xs italic text-[var(--dalet-ink-muted)]">
                              {root.transliteration}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--dalet-ink-muted)] mt-0.5">
                            {root.demoGloss}
                          </p>
                        </div>
                        <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredWords.length > 0 && (
                <div
                  id="laboratorio-heb-exemplos"
                  className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-[var(--dalet-border)]">
                    <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                      Exemplos de palavras bíblicas
                    </h3>
                    <p className="text-xs text-[var(--dalet-ink-muted)]">
                      Exemplos de raízes e palavras.
                    </p>
                  </div>
                  <div className="divide-y divide-[var(--dalet-border)]">
                    {filteredWords.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedDetailId(w.id)}
                        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="flex items-baseline gap-2.5">
                            <span dir="rtl" lang="he" className="text-lg font-semibold text-[var(--dalet-olive-950)]">
                              {w.word}
                            </span>
                            <span className="text-xs italic text-[var(--dalet-ink-muted)]">
                              {w.transliteration}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--dalet-ink-muted)] mt-0.5">
                            {w.demoGloss} · {w.demoReference}
                          </p>
                        </div>
                        <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* ÁREA 2: GREGO BÍBLICO */}
      {activeArea === 'grego' && (
        <div className="space-y-8">
          {!hasAnyGreekMatches && (
            <EmptyState
              title="Nenhum elemento grego encontrado"
              description="Limpe a pesquisa para visualizar as 24 letras, acentos, espíritos e estruturas gramaticais."
              actionLabel="Mostrar tudo"
              onAction={() => setSearchQuery('')}
            />
          )}

          {/* 1, 2, 3, 4. Cartões das 24 letras gregas (maiúsculas e minúsculas) */}
          {filteredGreekLetters.length > 0 && (
            <section id="laboratorio-gre-alfabeto" aria-labelledby="gre-alphabet-heading" className="scroll-mt-24 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2 pb-2 border-b border-[var(--dalet-border)]">
                <div>
                  <h3
                    id="gre-alphabet-heading"
                    className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                  >
                    Alfabeto grego (maiúsculas e minúsculas)
                  </h3>
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    Clique em qualquer cartão de letra para abrir sua página individual completa.
                  </p>
                </div>
                <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
                  {filteredGreekLetters.length} letras
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {filteredGreekLetters.map((letter) => (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => setSelectedDetailId(letter.id)}
                    className="group rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 text-left transition-all duration-150 flex flex-col justify-between gap-3 hover:border-[var(--dalet-olive-700)] hover:-translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                        {String(letter.order).padStart(2, '0')}
                      </span>
                      {letter.finalForm && (
                        <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                          Final: {letter.finalForm}
                        </span>
                      )}
                    </div>

                    <div className="py-1 text-center">
                      <span
                        lang="el"
                        className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)] group-hover:text-[var(--dalet-olive-800)]"
                      >
                        {letter.uppercase} {letter.lowercase}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[var(--dalet-border)] space-y-0.5">
                      <p className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                        {letter.name}
                      </p>
                      <p className="text-xs italic text-[var(--dalet-ink-muted)] truncate">
                        {letter.transliteration}
                      </p>
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Ouvir a pronúncia da letra ${letter.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          falarPronuncia(letter.lowercase, 'el-GR');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.stopPropagation();
                            falarPronuncia(letter.lowercase, 'el-GR');
                          }
                        }}
                        className="inline-block mt-1 rounded-md border border-[var(--dalet-border)] px-2 py-0.5 text-xs"
                      >
                        🔊 Ouvir
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 5 & 6. Acentos e Espíritos */}
          {filteredDiacritics.length > 0 && (
            <section id="laboratorio-gre-diacriticos" aria-labelledby="gre-diacritics-heading" className="scroll-mt-24 space-y-3">
              <div>
                <h3
                  id="gre-diacritics-heading"
                  className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                >
                  Acentos e espíritos
                </h3>
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Tabela interativa de diacríticos politônicos — clique em uma linha para detalhamento.
                </p>
              </div>

              <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere]">
                  <thead>
                    <tr className="border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 text-xs text-[var(--dalet-ink-muted)]">
                      <th className="py-3 px-4 font-semibold">Exemplo</th>
                      <th className="py-3 px-4 font-semibold">Nome</th>
                      <th className="py-3 px-4 font-semibold">Tipo</th>
                      <th className="py-3 px-4 font-semibold">Função</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dalet-border)]">
                    {filteredDiacritics.map((dia) => (
                      <tr
                        key={dia.id}
                        onClick={() => setSelectedDetailId(dia.id)}
                        className="hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                      >
                        <td lang="el" className="py-3 px-4 text-lg font-semibold text-[var(--dalet-olive-950)]">
                          {dia.symbol}
                        </td>
                        <td className="py-3 px-4 font-medium text-[var(--dalet-olive-950)] whitespace-nowrap">
                          {dia.name}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-gold-700)] whitespace-nowrap">
                          {dia.category}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-ink-muted)] leading-relaxed">
                          {dia.functionSummary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 7, 8, 9. Substantivos, Verbos e Flexões gramaticais */}
          {filteredGreekGrammar.length > 0 && (
            <section id="laboratorio-gre-gramatica" aria-labelledby="gre-grammar-heading" className="scroll-mt-24 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3
                    id="gre-grammar-heading"
                    className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                  >
                    Substantivos, verbos e flexões gramaticais
                  </h3>
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    Morfologia e sintaxe do grego koiné.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filtrar gramática grega"
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-1 self-start"
                >
                  {(['Todos', 'Substantivo', 'Verbo', 'Flexão'] as const).map((cat) => {
                    const active = greekGrammarFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setGreekGrammarFilter(cat)}
                        aria-pressed={active}
                        className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                            : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere]">
                  <thead>
                    <tr className="border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 text-xs text-[var(--dalet-ink-muted)]">
                      <th className="py-3 px-4 font-semibold">Categoria</th>
                      <th className="py-3 px-4 font-semibold">Tópico</th>
                      <th className="py-3 px-4 font-semibold">Elementos</th>
                      <th className="py-3 px-4 font-semibold">Notas estruturais</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dalet-border)]">
                    {filteredGreekGrammar.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedDetailId(row.id)}
                        className="hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 text-xs font-semibold text-[var(--dalet-gold-700)] whitespace-nowrap">
                          {row.category}
                        </td>
                        <td className="py-3 px-4 font-medium text-[var(--dalet-olive-950)] whitespace-nowrap">
                          {row.topic}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-ink)] leading-relaxed">
                          {row.paradigmElements}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--dalet-ink-muted)] leading-relaxed">
                          {row.structuralNotes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 10. Exemplos de palavras bíblicas gregas (Demonstração) */}
          {filteredWords.length > 0 && (
            <section
              id="laboratorio-gre-exemplos"
              className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[var(--dalet-border)]">
                <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                  Exemplos de palavras bíblicas
                </h3>
                <p className="text-xs text-[var(--dalet-ink-muted)]">
                  Exemplos de palavras do Novo Testamento.
                </p>
              </div>
              <div className="divide-y divide-[var(--dalet-border)]">
                {filteredWords.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedDetailId(w.id)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--dalet-ivory)]/65 transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <span lang="el" className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                          {w.word}
                        </span>
                        <span className="text-xs italic text-[var(--dalet-ink-muted)]">
                          {w.transliteration}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--dalet-ink-muted)] mt-0.5">
                        {w.demoGloss} · {w.demoReference}
                      </p>
                    </div>
                    <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {activeArea === 'hebraico-academico' && (
        <HebraicoAcademicoSection
          onAbrirStrong={() => onNavigateModule('dicionario-strong')}
        />
      )}

      {activeArea === 'grego-academico' && (
        <GregoAcademicoSection
          onAbrirStrong={() => onNavigateModule('dicionario-strong')}
        />
      )}

      {activeArea === 'aramaico' && (
        <AramaicoBiblicoSection
          onAbrirStrong={() => onNavigateModule('dicionario-strong')}
        />
      )}

      {activeArea === 'latim' && (
        <LatimCruzSection
          onAbrirStrong={() => onNavigateModule('dicionario-strong')}
        />
      )}

      {activeArea === 'escrita' && (
        <HistoriaEscritaSection
          onAbrirStrong={() => onNavigateModule('dicionario-strong')}
        />
      )}

      <DaletBottomSheet
        isOpen={Boolean(selectedDetailItem)}
        onClose={() => setSelectedDetailId(null)}
        size="lg"
        subtitle={
          selectedDetailItem
            ? `${selectedDetailItem.area === 'hebraico' ? 'Hebraico Bíblico' : 'Grego Bíblico'} · ${selectedDetailItem.classification}`
            : undefined
        }
        title={selectedDetailItem?.title}
        ariaLabel="Ficha detalhada de idioma original"
        contentClassName="p-4 sm:p-6"
      >
        {selectedDetailItem && (
          <LanguageItemDetailView
            item={selectedDetailItem}
            hasPrev={selectedDetailIndex > 0}
            hasNext={selectedDetailIndex < areaDetailItems.length - 1}
            onPrev={() => setSelectedDetailId(areaDetailItems[selectedDetailIndex - 1].id)}
            onNext={() => setSelectedDetailId(areaDetailItems[selectedDetailIndex + 1].id)}
            onBack={() => setSelectedDetailId(null)}
            onOpenStrongModule={() => {
              setSelectedDetailId(null);
              onNavigateModule('dicionario-strong');
            }}
          />
        )}
      </DaletBottomSheet>
    </div>
  );
}
