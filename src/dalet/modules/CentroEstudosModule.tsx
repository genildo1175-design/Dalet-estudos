import { Suspense, lazy, useEffect } from 'react';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import { abrirBusca, abrirStrong, abrirVersiculo } from '../core/destinos';
import { usePersistedState } from '../core/usePersistedState';
import { DaletButton, DaletIcon, SumarioRevista, type DaletIconName } from '../ui';

// Biblioteca acadêmica: idem, só baixa ao abrir o catálogo.
const BibliotecaAcademica = lazy(() => import('../centro/BibliotecaAcademica'));
// Revista Dalet — Línguas Bíblicas: idem, só baixa ao abrir a edição.
const RevistaLinguas = lazy(() => import('../centro/RevistaLinguas'));

/**
 * Centro de Estudos — primeira etapa (25 dez 2026, aprovado por Genildo).
 * Porta única dos idiomas originais dentro de "Estudos": quatro
 * departamentos ligando somente ao que já existe no aplicativo.
 * Nenhum conteúdo novo, nenhuma função duplicada; cada ferramenta
 * continua no módulo dela e só carrega ao ser acionada.
 */

interface FerramentaCentro {
  rotulo: string;
  descricao: string;
  icone: DaletIconName;
  modulo: DaletModuleId;
}

interface DepartamentoCentro {
  id: string;
  numero: string;
  titulo: string;
  descricao: string;
  ferramentas: FerramentaCentro[];
}

const DEPARTAMENTOS: DepartamentoCentro[] = [
  {
    id: 'centro-texto-leitura',
    numero: '01',
    titulo: 'Texto, Gramática e Análise',
    descricao:
      'O texto original diante dos olhos: interlinear palavra por palavra, com morfologia e sintaxe como camadas da mesma bancada.',
    ferramentas: [
      {
        rotulo: 'Bíblia Interlinear',
        descricao: 'Hebraico e grego palavra por palavra, com as camadas de morfologia e sintaxe dentro da mesma bancada.',
        icone: 'columns',
        modulo: 'biblia-interlinear',
      },
      {
        rotulo: 'Leitor Bíblico',
        descricao: 'Leitura contínua com o botão א/α do texto original em cada versículo.',
        icone: 'book',
        modulo: 'leitura-biblica',
      },
      {
        rotulo: 'Comparador de Traduções',
        descricao: 'Versões lado a lado, com as diferenças destacadas.',
        icone: 'columns',
        modulo: 'comparador-traducoes',
      },
    ],
  },
  {
    id: 'centro-lexico',
    numero: '02',
    titulo: 'Léxico e Vocabulário',
    descricao:
      'O sentido das palavras: Strong numerado, léxicos de cada língua e onde cada termo aparece.',
    ferramentas: [
      {
        rotulo: 'Dicionário Strong',
        descricao: '14.197 verbetes hebraicos e gregos, com raiz e ocorrências.',
        icone: 'book-marked',
        modulo: 'dicionario-strong',
      },
      {
        rotulo: 'Concordância Bíblica',
        descricao: 'Todas as ocorrências de uma palavra, com referência clicável.',
        icone: 'book-marked',
        modulo: 'concordancia-biblica',
      },
      {
        rotulo: 'Dicionário de Nomes',
        descricao: 'O significado dos nomes próprios da Bíblia.',
        icone: 'book',
        modulo: 'dicionario-nomes',
      },
    ],
  },
  {
    id: 'centro-pesquisa',
    numero: '03',
    titulo: 'Laboratório de Pesquisa',
    descricao:
      'Investigar a fundo: busca avançada, conexões entre textos e o método exegético passo a passo.',
    ferramentas: [
      {
        rotulo: 'Laboratório de Exegese',
        descricao: 'Investigação de uma passagem em etapas, do texto à síntese.',
        icone: 'compass',
        modulo: 'laboratorio-exegese',
      },
      {
        rotulo: 'Pesquisa Avançada',
        descricao: 'Busca bíblica com filtros combinados.',
        icone: 'search',
        modulo: 'pesquisa-avancada',
      },
      {
        rotulo: 'Referências Cruzadas',
        descricao: 'Citações, alusões e paralelos entre passagens.',
        icone: 'link',
        modulo: 'referencias-cruzadas',
      },
      {
        rotulo: 'Laboratório de Hermenêutica',
        descricao: 'Gêneros, linguagem figurada e princípios de interpretação.',
        icone: 'scale',
        modulo: 'laboratorio-hermeneutica',
      },
      {
        rotulo: 'Exegese',
        descricao: 'O roteiro do método: delimitação, contexto, gramática e síntese.',
        icone: 'compass',
        modulo: 'exegese',
      },
    ],
  },
  {
    id: 'centro-aprendizagem',
    numero: '04',
    titulo: 'Aprendizagem e Formação',
    descricao:
      'Para aprender as línguas: cursos com professor e referência rápida de alfabetos, escrita, aramaico e latim.',
    ferramentas: [
      {
        rotulo: 'Laboratório de Idiomas',
        descricao: 'Cursos interativos com professor, alfabetos, história da escrita, aramaico e latim.',
        icone: 'lexicon',
        modulo: 'laboratorio-idiomas',
      },
    ],
  },
];

export default function CentroEstudosModule({ onNavigateModule, onSelectTool, initialDestino, destinoRequestNonce }: DaletModuleProps) {
  const [bibliotecaAberta, setBibliotecaAberta] = usePersistedState<boolean>(
    'dalet-centro-biblioteca-aberta-v1',
    false,
    (raw) => (typeof raw === 'boolean' ? raw : undefined),
  );
  const [revistaAberta, setRevistaAberta] = usePersistedState<boolean>(
    'dalet-centro-revista-aberta-v1',
    false,
    (raw) => (typeof raw === 'boolean' ? raw : undefined),
  );
  const contexto = initialDestino?.tipo === 'centro-palavra' ? initialDestino : null;
  useEffect(() => {
    if (!contexto) return;
    document.getElementById(contexto.departamento)?.scrollIntoView({ block: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinoRequestNonce]);
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | CENTRO DE ESTUDOS"
        titulo="DALET | CENTRO DE ESTUDOS"
        chamada="Hebraico e grego bíblicos em quatro departamentos: texto e análise, léxico, pesquisa e aprendizagem — cada assunto numa porta só."
        itens={DEPARTAMENTOS.map((d) => ({ id: d.id, rotulo: d.titulo }))}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton
          variant="ghost"
          size="sm"
          leadingIcon={<DaletIcon name="arrow-left" size={15} />}
          onClick={() => onNavigateModule('inicio')}
        >
          Voltar ao início
        </DaletButton>
        <span className="text-xs font-medium text-[var(--dalet-gold-700)]">
          Idiomas originais · א α
        </span>
      </div>

      {contexto && (
        <section aria-label="Palavra em estudo" className="space-y-2 rounded-lg border border-[var(--dalet-gold-500)] bg-[var(--dalet-gold-100)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">PALAVRA EM ESTUDO</p>
              <p className="mt-1 text-[15px] leading-relaxed">
                {contexto.original && <span className="font-serif text-xl text-[var(--dalet-olive-950)]">{contexto.original} </span>}
                {contexto.transliteration && <span className="font-semibold">({contexto.transliteration}{contexto.meaning ? ` — “${contexto.meaning}”` : ''}) </span>}
                {contexto.code && <span className="text-sm text-[var(--dalet-ink-muted)]">Strong {contexto.code} · </span>}
                <span className="text-sm text-[var(--dalet-ink-muted)]">{contexto.bookName ?? contexto.bookId} {contexto.chapter}{contexto.verse ? `:${contexto.verse}` : ''}</span>
              </p>
            </div>
            <button type="button" aria-label={`Voltar a ${contexto.bookName ?? contexto.bookId} ${contexto.chapter}${contexto.verse ? `:${contexto.verse}` : ''}`} title="Voltar ao ponto de leitura"
              onClick={() => onNavigateModule('leitura-biblica', abrirVersiculo(contexto.bookId, contexto.chapter, contexto.verse))}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-gold-600)] text-lg text-[var(--dalet-gold-700)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
              ↩
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {contexto.code && (
              <DaletButton variant="ghost" size="sm" onClick={() => onNavigateModule('dicionario-strong', abrirStrong(contexto.code!))}>Ficha Strong</DaletButton>
            )}
            {contexto.original && (
              <DaletButton variant="ghost" size="sm" onClick={() => onNavigateModule('concordancia-biblica', abrirBusca(contexto.original!))}>Concordância</DaletButton>
            )}
            <DaletButton variant="ghost" size="sm" onClick={() => onNavigateModule('biblia-interlinear', abrirVersiculo(contexto.bookId, contexto.chapter, contexto.verse))}>Interlinear do versículo</DaletButton>
          </div>
        </section>
      )}

      {DEPARTAMENTOS.map((departamento) => (
        <section
          key={departamento.id}
          id={departamento.id}
          aria-label={departamento.titulo}
          className="scroll-mt-24 space-y-3"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--dalet-gold-700)]">
              DEPARTAMENTO {departamento.numero}
            </p>
            <h2 className="font-dalet-display text-xl leading-snug text-[var(--dalet-olive-950)] sm:text-2xl">
              {departamento.titulo}
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              {departamento.descricao}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {departamento.ferramentas.map((ferramenta) => (
              <button
                key={`${departamento.id}-${ferramenta.modulo}-${ferramenta.rotulo}`}
                type="button"
                onClick={() => onNavigateModule(ferramenta.modulo)}
                className="flex min-h-[96px] w-full cursor-pointer items-start gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left transition-colors hover:border-[var(--dalet-gold-600)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-olive-100)] text-[var(--dalet-olive-800)]">
                  <DaletIcon name={ferramenta.icone} size={17} />
                </span>
                <span className="min-w-0 space-y-1">
                  <span className="block text-sm font-semibold leading-snug text-[var(--dalet-olive-950)]">
                    {ferramenta.rotulo}
                  </span>
                  <span className="block text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                    {ferramenta.descricao}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {departamento.id === 'centro-pesquisa' && (
            <div className="space-y-3">
              <button
                type="button"
                aria-expanded={bibliotecaAberta}
                onClick={() => setBibliotecaAberta((aberta) => !aberta)}
                className="flex min-h-[96px] w-full cursor-pointer items-start gap-3 rounded-lg border border-[var(--dalet-gold-600)] bg-[var(--dalet-gold-100)] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-olive-100)] text-[var(--dalet-olive-800)]">
                  <DaletIcon name="book-marked" size={17} />
                </span>
                <span className="min-w-0 space-y-1">
                  <span className="block text-sm font-semibold leading-snug text-[var(--dalet-olive-950)]">
                    Biblioteca acadêmica {bibliotecaAberta ? '▾' : '▸'}
                  </span>
                  <span className="block text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                    Gramáticas, léxicos e edições clássicas das línguas bíblicas em domínio público, com a fonte de cada obra.
                  </span>
                </span>
              </button>
              {bibliotecaAberta && (
                <Suspense fallback={<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando o catálogo…</p>}>
                  <BibliotecaAcademica />
                </Suspense>
              )}
            </div>
          )}
          {departamento.id === 'centro-aprendizagem' && (
            <div className="space-y-3">
              <button
                type="button"
                aria-expanded={revistaAberta}
                onClick={() => setRevistaAberta((aberta) => !aberta)}
                className="flex min-h-[96px] w-full cursor-pointer items-start gap-3 rounded-lg border border-[var(--dalet-gold-600)] bg-[var(--dalet-gold-100)] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-olive-100)] text-[var(--dalet-olive-800)]">
                  <DaletIcon name="scroll" size={17} />
                </span>
                <span className="min-w-0 space-y-1">
                  <span className="block text-sm font-semibold leading-snug text-[var(--dalet-olive-950)]">
                    Revista Dalet — Línguas Bíblicas e Pesquisa {revistaAberta ? '▾' : '▸'}
                  </span>
                  <span className="block text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                    Edição nº 1: artigo, palavra em destaque, gramática na prática, texto em análise, pesquisa e caderno do estudante.
                  </span>
                </span>
              </button>
              {revistaAberta && (
                <Suspense fallback={<p className="text-sm text-[var(--dalet-ink-muted)]">Carregando a revista…</p>}>
                  <RevistaLinguas onNavigateModule={onNavigateModule} onSelectTool={onSelectTool} />
                </Suspense>
              )}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
