import { useEffect, useState } from 'react';
import { carregarDadosServidor } from '../core/dadosServidor';
import { EmptyState, LoadingState, SumarioRevista } from '../ui';
import capaEnoque from '../../assets/images/textos-antigos-enoque-v1.webp';
import capaJasar from '../../assets/images/textos-antigos-jasar-v1.webp';

/**
 * Textos antigos (29 dez 2026): Enoque e Jasar na Biblioteca, só
 * no Modo Estudo (a aba e a vista são filtradas no módulo da
 * Biblioteca), fora do Leitor de 66 livros. O texto integral
 * mora no servidor (public/dados, JSON versionado) e só baixa ao
 * abrir o livro; a cópia fica no aparelho para ler sem internet
 * depois. Selos curtos declaram: fora do cânon e, no Jasar, obra
 * medieval de 1625 — não o livro perdido citado na Bíblia.
 *
 * Cabeçalho no padrão revista das Genealogias / Os Tempos de
 * Deus, reutilizando a peça única da casa: SumarioRevista traz
 * a barra de sumário escura fixa e, com `titulo`/`chamada`, o
 * CabecalhoRevista (kicker, manchete serifada entre filetes).
 * A margem e o contêiner padrão das revistas já vêm do módulo
 * da Biblioteca que hospeda esta vista — como Livros e
 * Comentários, ela não repete o
 * contêiner nem a topbar do sol / barra verde da casca.
 *
 * Português genérico para os dois livros: cada um tem o seu
 * arquivo PT no servidor (enoque-pt-v1.json, jasar-pt-v1.json),
 * tradução nossa a partir da fonte em domínio público, com selo
 * de IA não revisada. Capítulo ainda sem tradução — ou arquivo
 * PT ainda ausente — cai no inglês integral, declarado na tela;
 * nunca se promete português onde ele não está. A escolha
 * Português/English vale para a lista e para as duas leituras
 * e fica guardada neste aparelho.
 */

interface VersiculoAntigo { n: number; t: string }
interface CapituloAntigo { capitulo: number; subtitulo?: string; versiculos: VersiculoAntigo[] }
interface LivroAntigo {
  livro: string;
  /** Só no arquivo PT: 'pt' e os capítulos já traduzidos. */
  idioma?: string;
  capitulosTraduzidos?: number[];
  capitulos: CapituloAntigo[];
}

const LIVROS = [
  {
    id: 'enoque',
    titulo: 'Livro de Enoque',
    arquivo: 'enoque-v1.json',
    arquivoPt: 'enoque-pt-v1.json',
    capa: capaEnoque,
    capitulos: 108,
    fonteEn: 'R. H. Charles, 1917',
    resumo:
      'Visões, juízo e os Vigilantes. Citado em Judas 14–15; não faz parte do cânon.',
    selo: 'Fora do cânon · R. H. Charles, 1917, domínio público',
    chamada:
      'Visões, juízo e os Vigilantes — fora do cânon, citado em Judas 14–15. Fonte: R. H. Charles, 1917, domínio público.',
  },
  {
    id: 'jasar',
    titulo: 'Livro de Jasar',
    arquivo: 'jasar-v1.json',
    arquivoPt: 'jasar-pt-v1.json',
    capa: capaJasar,
    capitulos: 91,
    fonteEn: 'Moses Samuel, 1840',
    resumo:
      'Da criação aos juízes, recontando as histórias antigas. Não é o Jasar perdido citado em Josué 10:13 e 2 Samuel 1:18.',
    selo: 'Fora do cânon · obra medieval, Veneza 1625 · Moses Samuel, 1840, domínio público',
    chamada:
      'Da criação aos juízes — fora do cânon e obra medieval, Veneza 1625; não é o Jasar perdido citado em Josué 10:13 e 2 Samuel 1:18. Fonte: Moses Samuel, 1840, domínio público.',
  },
] as const;

type LivroId = (typeof LIVROS)[number]['id'];
const CHAVE = 'dalet-textos-antigos-v1';
const CHAVE_IDIOMA = 'dalet-textos-antigos-idioma-v1';
type Idioma = 'pt' | 'en';

/** Valida o envelope já desembrulhado e confere o livro certo. */
function validarLivroDe(id: LivroId) {
  return (dados: unknown): dados is LivroAntigo => {
    if (!dados || typeof dados !== 'object') return false;
    const d = dados as LivroAntigo;
    return d.livro === id && Array.isArray(d.capitulos) &&
      d.capitulos.every((c) => typeof c?.capitulo === 'number' && Array.isArray(c.versiculos));
  };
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
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [erro, setErro] = useState(false);
  const [idioma, setIdioma] = useState<Idioma>(() => {
    try { return localStorage.getItem(CHAVE_IDIOMA) === 'en' ? 'en' : 'pt'; }
    catch { return 'pt'; }
  });
  // Tradução PT por livro, baixada só ao abrir o livro em
  // português; `ptAusente` marca arquivo ainda não publicado ou
  // falha de rede, para a tela declarar o inglês em vez de
  // ficar "carregando" para sempre. Trocar o idioma tenta de novo.
  const [ptPorLivro, setPtPorLivro] = useState<Partial<Record<LivroId, LivroAntigo>>>({});
  const [ptAusente, setPtAusente] = useState<Partial<Record<LivroId, boolean>>>({});

  const trocarIdioma = (novo: Idioma) => {
    setIdioma(novo);
    try { localStorage.setItem(CHAVE_IDIOMA, novo); } catch { /* segue sem guardar */ }
  };

  const meta = LIVROS.find((l) => l.id === aberto);
  const livroPt = meta ? ptPorLivro[meta.id] : undefined;
  const temPt = Boolean(livroPt);

  useEffect(() => {
    if (!meta) return;
    let vivo = true;
    setLivro(null); setErro(false); setSeletorAberto(false);
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
      setCapitulo(Math.min(Math.max(1, salvo[meta.id] ?? 1), meta.capitulos));
    } catch { setCapitulo(1); }
    carregarDadosServidor(meta.arquivo, validarLivroDe(meta.id))
      .then((d) => { if (vivo) setLivro(d); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, [meta]);

  useEffect(() => {
    if (!meta || idioma !== 'pt' || temPt) return;
    let vivo = true;
    setPtAusente((antes) => ({ ...antes, [meta.id]: false }));
    carregarDadosServidor(meta.arquivoPt, validarLivroDe(meta.id))
      .then((d) => { if (vivo) setPtPorLivro((antes) => ({ ...antes, [meta.id]: d })); })
      .catch(() => { if (vivo) setPtAusente((antes) => ({ ...antes, [meta.id]: true })); });
    return () => { vivo = false; };
  }, [meta, idioma, temPt]);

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
      <section aria-label="Textos antigos" className="min-w-0 max-w-full space-y-5 overflow-x-clip">
        <SumarioRevista
          rotulo="DALET | TEXTOS ANTIGOS"
          titulo="DALET | TEXTOS ANTIGOS"
          chamada="Escritos antigos fora do cânon, para estudo e comparação — nunca no lugar das Escrituras."
          itens={[
            { id: 'textos-antigos-idioma', rotulo: 'Idioma do texto' },
            { id: 'textos-antigos-livros', rotulo: 'Livros' },
          ]}
        />
        <section id="textos-antigos-idioma" className="dalet-sumario-secao min-w-0 space-y-3">
          <h2 className="text-center font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Idioma do texto</h2>
          <BotoesIdioma idioma={idioma} trocarIdioma={trocarIdioma} />
          <p className="mx-auto max-w-2xl break-words text-center text-xs font-semibold leading-5 text-[var(--dalet-ink-muted)]">
            Português: tradução gerada por IA · não revisada, capítulo a capítulo.
            Onde ainda não há tradução, o capítulo abre em inglês, declarado na tela.
          </p>
        </section>
        <section id="textos-antigos-livros" className="dalet-sumario-secao min-w-0 space-y-4">
          <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Livros</h2>
          <div className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2">
            {LIVROS.map((l) => (
              <button key={l.id} type="button" onClick={() => setAberto(l.id)}
                className="min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
                <img src={l.capa} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                <span className="block space-y-2 p-5">
                  <span className="block break-words font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">{l.titulo}</span>
                  <span className="block break-words text-sm leading-6 text-[var(--dalet-ink)]">{l.resumo}</span>
                  <span className="block break-words text-xs font-semibold text-[var(--dalet-ink-muted)]">{l.capitulos} capítulos · {l.selo}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </section>
    );
  }

  const capEn = livro?.capitulos.find((c) => c.capitulo === capitulo);
  const capPt = idioma === 'pt'
    ? livroPt?.capitulos.find((c) => c.capitulo === capitulo)
    : undefined;
  const cap = capPt ?? capEn;
  const emPortugues = Boolean(capPt);
  const carregandoPt = idioma === 'pt' && !temPt && !ptAusente[meta.id];
  return (
    <section aria-label={meta.titulo} className="min-w-0 max-w-full space-y-5 overflow-x-clip">
      <SumarioRevista
        rotulo="DALET | TEXTOS ANTIGOS"
        titulo={meta.titulo}
        chamada={meta.chamada}
        itens={[
          { id: 'textos-antigos-leitura-idioma', rotulo: 'Idioma do texto' },
          { id: 'textos-antigos-capitulos', rotulo: `Capítulo ${capitulo}` },
          { id: 'textos-antigos-texto', rotulo: `Capítulo ${capitulo}` },
        ]}
      />
      <img src={meta.capa} alt="" className="aspect-[16/9] w-full min-w-0 rounded-2xl object-cover" />
      <div className="text-center">
        <button type="button" onClick={() => setAberto(null)}
          className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 text-sm font-semibold text-[var(--dalet-ink)]">
          ← Textos antigos
        </button>
      </div>

      <section id="textos-antigos-leitura-idioma" className="dalet-sumario-secao min-w-0 space-y-3">
        <h2 className="text-center font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Idioma do texto</h2>
        <BotoesIdioma idioma={idioma} trocarIdioma={trocarIdioma} />
      </section>

      {/* Seletor de capítulos como no texto bíblico: os números
          não ficam todos à vista; o botão Capítulo abre a grade
          embutida sobre a leitura, tocar num número vai direto
          àquele capítulo e fecha; fechar sem escolher volta à
          leitura no mesmo ponto. */}
      <section id="textos-antigos-capitulos" className="dalet-sumario-secao relative min-w-0 text-center">
        <button type="button" onClick={() => setSeletorAberto((v) => !v)}
          aria-expanded={seletorAberto} aria-controls="textos-antigos-grade-capitulos"
          className="min-h-[48px] cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-6 text-sm font-semibold text-[var(--dalet-ivory)]">
          Capítulo {capitulo} {seletorAberto ? '▴' : '▾'}
        </button>
        {seletorAberto && (
          <div id="textos-antigos-grade-capitulos" role="dialog" aria-label={`Capítulos de ${meta.titulo}`}
            className="mx-auto mt-3 w-full min-w-0 max-w-2xl rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left shadow-lg sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">{meta.titulo}</h2>
              <button type="button" onClick={() => setSeletorAberto(false)} aria-label="Fechar capítulos"
                className="min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] text-base font-semibold text-[var(--dalet-ink)]">✕</button>
            </div>
            <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">Toque no capítulo (1–{meta.capitulos}) para abrir</p>
            <nav aria-label="Capítulos" className="mt-3 grid max-h-[50vh] grid-cols-5 gap-1.5 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-6">
              {Array.from({ length: meta.capitulos }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" aria-label={`Capítulo ${n}`}
                  onClick={() => { setSeletorAberto(false); irCapitulo(n); }}
                  aria-current={n === capitulo ? 'page' : undefined}
                  className={`h-12 cursor-pointer rounded-md font-dalet-mono text-base font-medium ${n === capitulo ? 'border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'}`}>
                  {n}
                </button>
              ))}
            </nav>
          </div>
        )}
      </section>

      <section id="textos-antigos-texto" className="dalet-sumario-secao min-w-0">
        {/* O título do capítulo fica sempre montado, também
            carregando/erro: é o título que o sumário anuncia,
            sem duplicar quando o texto chega. */}
        <article className="mx-auto w-full min-w-0 max-w-3xl space-y-4 rounded-2xl bg-[var(--dalet-surface)] p-5 sm:p-8">
          <h2 className="text-center font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Capítulo {capitulo}</h2>
          {cap?.subtitulo && (
            <h3 className="break-words text-center font-dalet-display text-lg font-semibold text-[var(--dalet-olive-900)]">{cap.subtitulo}</h3>
          )}
          {erro ? (
            <EmptyState title="Não foi possível abrir o texto" description="Confira a internet e tente de novo. Depois da primeira abertura, ele fica guardado neste aparelho." actionLabel="Tentar de novo" onAction={() => { setErro(false); setAberto(null); setTimeout(() => setAberto(meta.id), 0); }} />
          ) : !livro ? (
            <LoadingState title={`Abrindo ${meta.titulo}`} description="Carregando…" />
          ) : (
            <>
            <p className="break-words text-center text-xs font-semibold text-[var(--dalet-ink-muted)]">
              {emPortugues
                ? `Tradução gerada por IA · não revisada · a partir de ${meta.fonteEn} · fora do cânon${meta.id === 'jasar' ? ' · obra medieval, Veneza 1625' : ''}`
                : carregandoPt
                  ? 'Carregando a tradução…'
                  : idioma === 'pt'
                    ? `Este capítulo ainda está em inglês · ${meta.fonteEn}, domínio público`
                    : `Texto em inglês · ${meta.fonteEn}, domínio público`}
            </p>
            {cap?.versiculos.map((v) => (
              <p key={v.n} className="break-words text-justify text-base leading-8 text-[var(--dalet-ink)]">
                <sup className="mr-1 text-xs font-bold text-[var(--dalet-gold-600)]">{v.n}</sup>{v.t}
              </p>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" disabled={capitulo <= 1} onClick={() => irCapitulo(capitulo - 1)}
                className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] disabled:opacity-40">← Anterior</button>
              <button type="button" disabled={capitulo >= meta.capitulos} onClick={() => irCapitulo(capitulo + 1)}
                className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] disabled:opacity-40">Próximo →</button>
            </div>
            </>
          )}
        </article>
      </section>
    </section>
  );
}
