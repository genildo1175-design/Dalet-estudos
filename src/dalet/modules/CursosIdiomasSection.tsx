import { lazy, Suspense, useEffect, useMemo, useState } from 'react';

const AulasProfessorSection = lazy(() =>
  import('./AulasProfessorSection').then((m) => ({ default: m.AulasProfessorSection })),
);
import { falarPronuncia, falarTexto, pararVoz } from '../components/pronuncia';
import { usePersistedState } from '../core/usePersistedState';

/**
 * Cursos interativos de hebraico e grego bíblico, do básico ao nível
 * professor: 48 aulas de cada idioma em telas de apresentação, com áudio
 * de ensino pela voz do aparelho, Momento Conversação e exercício em
 * cada aula. Os dados de cada curso só carregam ao abrir a aba do idioma;
 * o progresso fica neste aparelho.
 */

type Idioma = 'hebraico' | 'grego';

interface Questao {
  pergunta: string;
  opcoes: string[];
  certa: number;
  explicacao: string;
}

interface Aula {
  n: number;
  titulo: string;
  nivel: string;
  objetivo: string;
  destaque: string;
  translit: string;
  conceitos: [string, string][];
  exemplos: [string, string, string][];
  leitura: [string, string, string, string, string];
  dialogo: [string, string, string, string][];
  resposta: Questao;
  exercicio: Questao;
  revisao: string;
}

const PARTES: Record<Idioma, string[]> = {
  hebraico: ['hebraico-1-24-v1', 'hebraico-25-48-v1'],
  grego: ['grego-1-24-v1', 'grego-25-48-v1'],
};

const cache = new Map<Idioma, Aula[]>();

async function carregarCurso(idioma: Idioma): Promise<Aula[]> {
  const pronto = cache.get(idioma);
  if (pronto) return pronto;
  const partes = await Promise.all(
    PARTES[idioma].map(async (parte) => {
      const resp = await fetch(`/dados/cursos/${parte}.json`);
      if (!resp.ok) throw new Error(parte);
      return (await resp.json()) as Aula[];
    }),
  );
  const aulas = partes.flat().sort((a, b) => a.n - b.n);
  cache.set(idioma, aulas);
  return aulas;
}

const TELAS = [
  'Abertura',
  'Conceito',
  'Conceito',
  'Exemplos',
  'Leitura bíblica',
  'Momento Conversação',
  'Sua vez de responder',
  'Exercício',
  'Revisão',
] as const;

export function CursosIdiomasSection() {
  const [idioma, setIdioma] = usePersistedState<Idioma>('dalet-cursos-idioma-v1', 'hebraico');
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando');
  const [aulaN, setAulaN] = useState<number | null>(null);
  const [tela, setTela] = useState(0);
  const [resposta, setResposta] = useState<number | null>(null);
  const [semVoz, setSemVoz] = useState(false);
  const [falando, setFalando] = useState(false);
  const [concluidas, setConcluidas] = usePersistedState<string[]>('dalet-cursos-concluidas-v1', []);

  useEffect(() => {
    let vivo = true;
    setEstado('carregando');
    setAulaN(null);
    carregarCurso(idioma)
      .then((lista) => {
        if (!vivo) return;
        setAulas(lista);
        setEstado('pronto');
      })
      .catch(() => {
        if (vivo) setEstado('erro');
      });
    return () => {
      vivo = false;
    };
  }, [idioma]);

  const aula = useMemo(() => aulas.find((a) => a.n === aulaN) ?? null, [aulas, aulaN]);
  const voz = idioma === 'hebraico' ? 'he-IL' : 'el-GR';
  const dir = idioma === 'hebraico' ? 'rtl' : 'ltr';
  const nomeIdioma = idioma === 'hebraico' ? 'Hebraico' : 'Grego';
  const idAula = (a: Aula) => `${idioma}-${a.n}`;
  const feitas = aulas.filter((a) => concluidas.includes(idAula(a))).length;

  const abrir = (n: number) => {
    setAulaN(n);
    setTela(0);
    setResposta(null);
  };
  const fechar = () => {
    setAulaN(null);
    setTela(0);
    setResposta(null);
  };
  const irPara = (t: number) => {
    pararVoz(); setFalando(false);
    setTela(Math.max(0, Math.min(TELAS.length - 1, t)));
    setResposta(null);
  };

  // Áudio do original no curso: sem voz do idioma no aparelho,
  // lê a pronúncia escrita como aproximação declarada e avisa.
  const ouvirOriginal = (texto: string, reservaPt?: string) => {
    setSemVoz(false); setFalando(true);
    void falarTexto(texto, voz, {
      rate: 0.8, reservaPt, onFim: () => setFalando(false),
    }).then((r) => { if (r !== 'falando') setSemVoz(true); });
  };

  const questao = (q: Questao, original: boolean) => (
    <div className="mx-auto mt-6 max-w-2xl space-y-3">
      <p className="text-center text-lg font-semibold">{q.pergunta}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {q.opcoes.map((op, i) => (
          <button
            key={op + i}
            type="button"
            dir={original ? dir : 'ltr'}
            onClick={() => setResposta(i)}
            className={`cursor-pointer rounded-lg border px-6 py-3 text-xl ${
              resposta === null
                ? 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)]'
                : i === q.certa
                  ? 'border-green-700 bg-green-100 text-green-900'
                  : resposta === i
                    ? 'border-red-700 bg-red-100 text-red-900'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] opacity-60'
            }`}
          >
            {op}
          </button>
        ))}
      </div>
      {resposta !== null && (
        <p className="text-center text-sm">
          {resposta === q.certa ? 'Certo. ' : 'Não foi dessa vez. '}
          {q.explicacao}
        </p>
      )}
    </div>
  );

  if (aula) {
    const ultima = tela === TELAS.length - 1;
    const conceito = aula.conceitos[Math.min(tela - 1, aula.conceitos.length - 1)];
    const textoExplicacao =
      tela === 0
        ? `${aula.titulo}. ${aula.objetivo}`
        : tela === 1 || tela === 2
          ? `${conceito[0]}. ${conceito[1]}`
          : tela === 3
            ? aula.exemplos.map((e) => `${e[1]}: ${e[2]}`).join('. ')
            : tela === 4
              ? `${aula.leitura[0]}. ${aula.leitura[3]} ${aula.leitura[4]}`
              : tela === 5
                ? 'Momento Conversação. Ouça cada fala, repita em voz alta e acompanhe a tradução.'
                : tela === TELAS.length - 1
                  ? aula.revisao
                  : TELAS[tela];
    return (
      <section id="laboratorio-cursos" className="scroll-mt-24 space-y-4">
        <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
              {nomeIdioma} · Aula {aula.n} de {aulas.length} · {aula.nivel}
            </p>
            <button
              type="button"
              onClick={fechar}
              className="cursor-pointer rounded border border-[var(--dalet-border)] px-3 py-1 text-xs font-semibold"
            >
              Voltar às aulas
            </button>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dalet-ivory)]"
            aria-label={`Tela ${tela + 1} de ${TELAS.length}`}
          >
            <div
              className="h-full bg-[var(--dalet-olive-900)] transition-all"
              style={{ width: `${((tela + 1) / TELAS.length) * 100}%` }}
            />
          </div>
          <p className="mt-4 text-center text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
            {TELAS[tela]}
          </p>

          {tela === 0 && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">{aula.titulo}</h3>
              <p dir={dir} className="mt-6 text-center text-4xl leading-snug sm:text-6xl">
                {aula.destaque}
              </p>
              <p className="mt-2 text-center text-sm text-[var(--dalet-ink-muted)]">{aula.translit}</p>
              <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed sm:text-lg">
                {aula.objetivo}
              </p>
            </>
          )}

          {(tela === 1 || tela === 2) && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">{conceito[0]}</h3>
              <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed sm:text-lg">
                {conceito[1]}
              </p>
            </>
          )}

          {tela === 3 && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Exemplos para tocar e ouvir</h3>
              <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {aula.exemplos.map((e) => (
                  <button
                    key={e[0] + e[1]}
                    type="button"
                    onClick={() => ouvirOriginal(e[0], e[1])}
                    className="cursor-pointer rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4 text-center"
                  >
                    <span dir={dir} className="block text-3xl leading-snug">
                      {e[0]}
                    </span>
                    <span className="mt-1 block text-sm font-semibold">{e[1]}</span>
                    <span className="block text-sm text-[var(--dalet-ink-muted)]">{e[2]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {tela === 4 && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">{aula.leitura[0]}</h3>
              <p dir={dir} className="mx-auto mt-6 max-w-3xl text-center text-3xl leading-relaxed sm:text-4xl">
                {aula.leitura[1]}
              </p>
              <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-[var(--dalet-ink-muted)]">
                {aula.leitura[2]}
              </p>
              <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed sm:text-lg">
                {aula.leitura[3]}
              </p>
              <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                {aula.leitura[4]}
              </p>
            </>
          )}

          {tela === 5 && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Momento Conversação</h3>
              <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-[var(--dalet-ink-muted)]">
                Ouça cada fala, repita em voz alta e depois faça o papel do aluno sem olhar a tradução.
              </p>
              <div className="mx-auto mt-6 max-w-2xl space-y-3">
                {aula.dialogo.map((fala, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => ouvirOriginal(fala[1], fala[2])}
                    className={`block w-full cursor-pointer rounded-lg border border-[var(--dalet-border)] p-4 text-left ${
                      i % 2 === 0 ? 'bg-[var(--dalet-ivory)]' : 'bg-[var(--dalet-surface)]'
                    }`}
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
                      {fala[0]} · toque para ouvir
                    </span>
                    <span dir={dir} className="mt-1 block text-2xl leading-snug">
                      {fala[1]}
                    </span>
                    <span className="mt-1 block text-sm font-semibold">{fala[2]}</span>
                    <span className="block text-sm text-[var(--dalet-ink-muted)]">{fala[3]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {tela === 6 && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Sua vez de responder</h3>
              {questao(aula.resposta, true)}
            </>
          )}

          {tela === 7 && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Exercício</h3>
              {questao(aula.exercicio, false)}
            </>
          )}

          {ultima && (
            <>
              <h3 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Revisão</h3>
              <p dir={dir} className="mt-6 text-center text-4xl leading-snug sm:text-5xl">
                {aula.destaque}
              </p>
              <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed sm:text-lg">
                {aula.revisao}
              </p>
            </>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => falarPronuncia(textoExplicacao, 'pt-BR')}
              className="cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 py-2 text-sm font-semibold"
            >
              Ouvir explicação
            </button>
            {(tela === 0 || tela === 4 || ultima) && (
              <button
                type="button"
                onClick={() => ouvirOriginal(tela === 4 ? aula.leitura[1] : aula.destaque, tela === 4 ? aula.leitura[2] : aula.translit)}
                className="cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 py-2 text-sm font-semibold"
              >
                Ouvir no original
              </button>
            )}
          </div>
          {falando && (
            <div className="mt-3 text-center">
              <button type="button" onClick={() => { pararVoz(); setFalando(false); }}
                className="min-h-[44px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold touch-manipulation">
                ■ Parar áudio
              </button>
            </div>
          )}
          <p className="mt-3 text-center text-xs text-[var(--dalet-ink-muted)]">
            {semVoz
              ? `Este aparelho não tem voz em ${idioma} instalada: o que você ouviu foi a pronúncia escrita, como aproximação. No celular, a voz se instala nas configurações de texto para voz do Android.`
              : `Áudio pela voz do aparelho${idioma === 'grego' ? ', na pronúncia moderna do grego' : ''}; se ele não tiver voz em ${idioma}, vale a pronúncia escrita.`}
          </p>
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              disabled={tela === 0}
              onClick={() => irPara(tela - 1)}
              className="cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="text-xs text-[var(--dalet-ink-muted)]">
              {tela + 1} de {TELAS.length}
            </span>
            {ultima ? (
              <button
                type="button"
                onClick={() => {
                  if (!concluidas.includes(idAula(aula))) setConcluidas([...concluidas, idAula(aula)]);
                  fechar();
                }}
                className="cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-5 py-2 text-sm font-semibold text-[var(--dalet-ivory)]"
              >
                Concluir aula
              </button>
            ) : (
              <button
                type="button"
                onClick={() => irPara(tela + 1)}
                className="cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-5 py-2 text-sm font-semibold text-[var(--dalet-ivory)]"
              >
                Próxima
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="laboratorio-cursos" className="scroll-mt-24 space-y-5">
      <div>
        <h3 className="mb-2 text-xl font-bold">Aulas com professor: hebraico e grego bíblico</h3>
        <Suspense fallback={<p className="text-sm">Carregando as aulas com professor…</p>}>
          <AulasProfessorSection />
        </Suspense>
      </div>
      <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6">
        <h3 className="text-xl font-bold">Cursos interativos: do básico ao professor</h3>
        <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
          48 aulas de hebraico e 48 de grego, em telas de apresentação com áudio de ensino, Momento
          Conversação e exercício em cada aula. O progresso fica guardado neste aparelho.
        </p>
        <div
          className="mt-4 inline-flex flex-wrap gap-1 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-1"
          role="tablist"
          aria-label="Idioma do curso"
        >
          {(['hebraico', 'grego'] as Idioma[]).map((i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={idioma === i}
              onClick={() => setIdioma(i)}
              className={`cursor-pointer whitespace-nowrap rounded px-4 py-2 text-xs font-semibold ${
                idioma === i
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)]'
              }`}
            >
              {i === 'hebraico' ? 'Curso de Hebraico' : 'Curso de Grego'}
            </button>
          ))}
        </div>
        {estado === 'carregando' && (
          <p className="mt-5 text-sm text-[var(--dalet-ink-muted)]">Carregando as aulas de {idioma}…</p>
        )}
        {estado === 'erro' && (
          <p className="mt-5 text-sm">
            Não foi possível carregar as aulas agora. Confira a internet e toque de novo no idioma.
          </p>
        )}
        {estado === 'pronto' && (
          <>
            <p className="mt-4 text-sm font-semibold">
              {nomeIdioma}: {aulas.length} aulas · {feitas} concluída{feitas === 1 ? '' : 's'} neste aparelho
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {aulas.map((a) => (
                <button
                  key={a.n}
                  type="button"
                  onClick={() => abrir(a.n)}
                  className="cursor-pointer rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-4 text-left"
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--dalet-ink-muted)]">
                    Aula {a.n} · {a.nivel}
                    {concluidas.includes(idAula(a)) ? ' · concluída ✓' : ''}
                  </span>
                  <span className="mt-1 block text-base font-bold">{a.titulo}</span>
                  <span className="mt-1 block text-sm text-[var(--dalet-ink-muted)]">{a.objetivo}</span>
                  <span dir={dir} className="mt-2 block text-xl leading-snug">
                    {a.destaque}
                  </span>
                  <span className="mt-2 block text-xs font-semibold">
                    {TELAS.length} telas · áudio · Momento Conversação · exercício
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
