import { useEffect, useState } from 'react';
import { carregarDadosServidor } from '../core/dadosServidor';
import { EmptyState, LoadingState } from '../ui';
import capaEnoque from '../../assets/images/textos-antigos-enoque-v1.webp';
import capaJasar from '../../assets/images/textos-antigos-jasar-v1.webp';

/**
 * Textos antigos (29 dez 2026): Enoque e Jasar na Biblioteca, só
 * no Modo Estudo, fora do Leitor de 66 livros. O texto integral
 * mora no servidor (public/dados, JSON versionado) e só baixa ao
 * abrir o livro; a cópia fica no aparelho para ler sem internet
 * depois. Selos curtos declaram: fora do cânon e, no Jasar, obra
 * medieval de 1625 — não o livro perdido citado na Bíblia.
 * Enoque tem alternância Português/English (29 dez 2026): a
 * tradução nossa a partir de Charles 1917 mora em
 * enoque-pt-v1.json no servidor, com selo de IA não revisada;
 * capítulo ainda sem tradução cai no inglês integral, declarado
 * na tela. A escolha de idioma fica guardada neste aparelho.
 */

interface VersiculoAntigo { n: number; t: string }
interface CapituloAntigo { capitulo: number; versiculos: VersiculoAntigo[] }
interface LivroAntigo { livro: string; capitulos: CapituloAntigo[] }

const LIVROS = [
  {
    id: 'enoque',
    titulo: 'Livro de Enoque',
    arquivo: 'enoque-v1.json',
    capa: capaEnoque,
    capitulos: 108,
    resumo:
      'Visões, juízo e os Vigilantes. Citado em Judas 14–15; não faz parte do cânon.',
    selo: 'Fora do cânon · português e inglês · R. H. Charles, 1917, domínio público',
  },
  {
    id: 'jasar',
    titulo: 'Livro de Jasar',
    arquivo: 'jasar-v1.json',
    capa: capaJasar,
    capitulos: 91,
    resumo:
      'Da criação aos juízes, recontando as histórias antigas. Não é o Jasar perdido citado em Josué 10:13 e 2 Samuel 1:18.',
    selo: 'Fora do cânon · obra medieval, Veneza 1625 · texto em inglês · Moses Samuel, 1840, domínio público',
  },
] as const;

type LivroId = (typeof LIVROS)[number]['id'];
const CHAVE = 'dalet-textos-antigos-v1';
const CHAVE_IDIOMA = 'dalet-textos-antigos-idioma-v1';
type Idioma = 'pt' | 'en';
/** Capítulos do Enoque já traduzidos (enoque-pt-v1.json). */
const CAPITULOS_PT_ENOQUE = 30;

function validarLivro(dados: unknown): dados is LivroAntigo {
  if (!dados || typeof dados !== 'object') return false;
  const d = dados as LivroAntigo;
  return typeof d.livro === 'string' && Array.isArray(d.capitulos) &&
    d.capitulos.every((c) => typeof c?.capitulo === 'number' && Array.isArray(c.versiculos));
}

function BotoesIdioma({ idioma, trocarIdioma }: { idioma: Idioma; trocarIdioma: (novo: Idioma) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Idioma do texto">
      {([['pt', 'Português'], ['en', 'English']] as const).map(([valor, rotulo]) => (
        <button key={valor} type="button" onClick={() => trocarIdioma(valor)} aria-pressed={idioma === valor}
          className={`min-h-[48px] cursor-pointer rounded-full px-6 text-sm font-semibold ${idioma === valor ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'}`}>
          {rotulo}
        </button>
      ))}
    </div>
  );
}

export function TextosAntigosView() {
  const [aberto, setAberto] = useState<LivroId | null>(null);
  const [livro, setLivro] = useState<LivroAntigo | null>(null);
  const [capitulo, setCapitulo] = useState(1);
  const [erro, setErro] = useState(false);
  const [idioma, setIdioma] = useState<Idioma>(() => {
    try { return localStorage.getItem(CHAVE_IDIOMA) === 'en' ? 'en' : 'pt'; }
    catch { return 'pt'; }
  });
  const [livroPt, setLivroPt] = useState<LivroAntigo | null>(null);

  const trocarIdioma = (novo: Idioma) => {
    setIdioma(novo);
    try { localStorage.setItem(CHAVE_IDIOMA, novo); } catch { /* segue sem guardar */ }
  };

  const meta = LIVROS.find((l) => l.id === aberto);

  useEffect(() => {
    if (!meta) return;
    let vivo = true;
    setLivro(null); setErro(false);
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
      setCapitulo(Math.min(Math.max(1, salvo[meta.id] ?? 1), meta.capitulos));
    } catch { setCapitulo(1); }
    carregarDadosServidor(meta.arquivo, validarLivro)
      .then((d) => { if (vivo) setLivro(d); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, [meta]);

  useEffect(() => {
    if (!meta || meta.id !== 'enoque' || idioma !== 'pt' || livroPt) return;
    let vivo = true;
    carregarDadosServidor('enoque-pt-v1.json', validarLivro)
      .then((d) => { if (vivo) setLivroPt(d); })
      .catch(() => { /* sem a tradução, o capítulo cai no inglês declarado */ });
    return () => { vivo = false; };
  }, [meta, idioma, livroPt]);

  const irCapitulo = (n: number) => {
    if (!meta) return;
    const alvo = Math.min(Math.max(1, n), meta.capitulos);
    setCapitulo(alvo);
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
      localStorage.setItem(CHAVE, JSON.stringify({ ...salvo, [meta.id]: alvo }));
    } catch { /* leitura segue sem guardar */ }
    document.getElementById('dalet-workspace')?.scrollTo({ top: 0 });
  };

  if (!meta) {
    return (
      <section aria-label="Textos antigos" className="min-w-0 space-y-5">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--dalet-ink-muted)]">Biblioteca · Modo Estudo</p>
          <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">DALET | TEXTOS ANTIGOS</h2>
          <p className="mx-auto max-w-2xl text-sm leading-6 text-[var(--dalet-ink)]">
            Escritos antigos fora do cânon, para estudo e comparação — nunca no lugar das Escrituras.
          </p>
        </div>
        <BotoesIdioma idioma={idioma} trocarIdioma={trocarIdioma} />
        <div className="grid gap-6 sm:grid-cols-2">
          {LIVROS.map((l) => (
            <button key={l.id} type="button" onClick={() => setAberto(l.id)}
              className="min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
              <img src={l.capa} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <span className="block space-y-2 p-5">
                <span className="block font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">{l.titulo}</span>
                <span className="block text-sm leading-6 text-[var(--dalet-ink)]">{l.resumo}</span>
                <span className="block text-xs font-semibold text-[var(--dalet-ink-muted)]">{l.capitulos} capítulos · {l.selo}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const capEn = livro?.capitulos.find((c) => c.capitulo === capitulo);
  const capPt = meta.id === 'enoque' && idioma === 'pt'
    ? livroPt?.capitulos.find((c) => c.capitulo === capitulo)
    : undefined;
  const cap = capPt ?? capEn;
  const emPortugues = Boolean(capPt);
  return (
    <section aria-label={meta.titulo} className="min-w-0 space-y-5">
      <img src={meta.capa} alt="" className="aspect-[16/9] w-full rounded-2xl object-cover" />
      <div className="text-center space-y-2">
        <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">{meta.titulo}</h2>
        <p className="text-xs font-semibold text-[var(--dalet-ink-muted)]">{meta.selo}</p>
        <button type="button" onClick={() => setAberto(null)}
          className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 text-sm font-semibold text-[var(--dalet-ink)]">
          ← Textos antigos
        </button>
      </div>

      <BotoesIdioma idioma={idioma} trocarIdioma={trocarIdioma} />

      <nav aria-label="Capítulos" className="flex flex-wrap justify-center gap-1.5">
        {Array.from({ length: meta.capitulos }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" onClick={() => irCapitulo(n)} aria-current={n === capitulo ? 'page' : undefined}
            className={`min-h-[44px] min-w-[44px] cursor-pointer rounded-full px-2 text-sm font-semibold ${n === capitulo ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'}`}>
            {n}
          </button>
        ))}
      </nav>

      {erro ? (
        <EmptyState title="Não foi possível abrir o texto" description="Confira a internet e tente de novo. Depois da primeira abertura, ele fica guardado neste aparelho." actionLabel="Tentar de novo" onAction={() => { setErro(false); setAberto(null); setTimeout(() => setAberto(meta.id), 0); }} />
      ) : !livro ? (
        <LoadingState title={`Abrindo ${meta.titulo}`} description="Carregando…" />
      ) : (
        <article className="mx-auto max-w-3xl space-y-4 rounded-2xl bg-[var(--dalet-surface)] p-5 sm:p-8">
          <h3 className="text-center font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Capítulo {capitulo}</h3>
          {meta.id === 'jasar' && (
            <p className="text-center text-xs font-semibold text-[var(--dalet-ink-muted)]">
              {idioma === 'pt' ? 'Este livro ainda está em inglês · Moses Samuel, 1840' : 'Texto em inglês · Moses Samuel, 1840, domínio público'}
            </p>
          )}
          {meta.id === 'enoque' && (
            <p className="text-center text-xs font-semibold text-[var(--dalet-ink-muted)]">
              {emPortugues
                ? 'Tradução gerada por IA · não revisada · a partir de R. H. Charles, 1917'
                : idioma === 'pt' && capitulo <= CAPITULOS_PT_ENOQUE
                  ? 'Carregando a tradução…'
                  : idioma === 'pt'
                    ? 'Este capítulo ainda está em inglês · R. H. Charles, 1917'
                  : 'Texto em inglês · R. H. Charles, 1917, domínio público'}
            </p>
          )}
          {cap?.versiculos.map((v) => (
            <p key={v.n} className="text-justify text-base leading-8 text-[var(--dalet-ink)]">
              <sup className="mr-1 text-xs font-bold text-[var(--dalet-gold-600)]">{v.n}</sup>{v.t}
            </p>
          ))}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" disabled={capitulo <= 1} onClick={() => irCapitulo(capitulo - 1)}
              className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] disabled:opacity-40">← Anterior</button>
            <button type="button" disabled={capitulo >= meta.capitulos} onClick={() => irCapitulo(capitulo + 1)}
              className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] disabled:opacity-40">Próximo →</button>
          </div>
        </article>
      )}
    </section>
  );
}
