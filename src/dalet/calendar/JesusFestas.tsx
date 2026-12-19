import IMG_CEIA from '../../assets/images/tempos-de-deus/jesus-cordeiro-ceia.webp';
import IMG_VEU from '../../assets/images/tempos-de-deus/jesus-veu-rasgado.webp';
import { usePersistedState } from '../core/usePersistedState';
import { SeloEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';
import {
  ROTULOS_NATUREZA,
  type ConexaoJesus,
  type NaturezaRelacao,
  type ReferenciaJesus,
} from './jesusTipos';
import { ARTIGOS_JESUS, LINHAS_SOMBRA_REALIDADE } from './jesusDadosSombras';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação VI (lote 8,
 * 19 dez 2026): Jesus Cristo, a realidade para a qual as
 * sombras apontavam. Tabela comparativa sombra × realidade
 * com a natureza de cada relação declarada e selo de
 * evidência em cada conexão. Nem toda festa é apresentada
 * como cumprimento individual e cronológico declarado no
 * Novo Testamento: onde o texto não declara, a linha diz.
 */

const NATUREZAS: NaturezaRelacao[] = [
  'cumprimento-explicito',
  'correspondencia-tipologica',
  'alusao-literaria',
  'interpretacao-teologica',
  'hipotese-escatologica',
];

const BIBLIOGRAFIA: { fonte: string; tipo: string; nota: string }[] = [
  {
    fonte:
      'Texto bíblico — Levítico 16; 23; 25; Mateus 5; 11–12; 26–28; Lucas 4; 22–24; João 1–2; 6–10; 12–19; Atos 2; Romanos 5; 1 Coríntios 5; 15; Gálatas 4; Efésios 1; Colossenses 2; Hebreus 4; 7–10; 1 Pedro 1; Apocalipse 5',
    tipo: 'Fonte primária',
    nota: 'Toda afirmação sobre sombra, realidade e limite sai destes textos, clicáveis na janela flutuante.',
  },
  {
    fonte:
      'Flávio Josefo, Antiguidades Judaicas e Guerra dos Judeus, na tradução inglesa de William Whiston',
    tipo: 'Fonte antiga em domínio público',
    nota: 'Testemunho do Segundo Templo sobre o serviço das festas e do santuário, declarado como tradição quando não está em Levítico.',
  },
  {
    fonte:
      'The Jewish Encyclopedia (1901–1906) e International Standard Bible Encyclopedia (1915), verbetes das festas',
    tipo: 'Obras de referência em domínio público',
    nota: 'Desenvolvimento posterior das festas, conferido como referência e sintetizado em palavras próprias, nunca copiado.',
  },
  {
    fonte: 'Sacha Stern, Calendars in Antiquity (Oxford University Press, 2012)',
    tipo: 'Obra de referência',
    nota: 'Datação das festas no período do Segundo Templo; citada como referência bibliográfica, com síntese em palavras próprias.',
  },
  {
    fonte:
      'James C. VanderKam, Calendars in the Dead Sea Scrolls (Eerdmans, 1998)',
    tipo: 'Obra de referência',
    nota: 'Calendários divergentes do período, para não presumir uma data única onde havia debate.',
  },
];

function Ref({
  hostBridge,
  referencia,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  referencia: ReferenciaJesus;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        hostBridge.openVerseInReader({
          bookId: referencia.bookId,
          bookName: referencia.bookName,
          chapter: referencia.chapter,
          verse: referencia.verse,
          feastName: contexto,
        })
      }
      className="min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

function Conexoes({
  hostBridge,
  conexoes,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  conexoes: ConexaoJesus[];
  contexto: string;
}) {
  return (
    <div className="space-y-3">
      {conexoes.map((conexao) => (
        <div
          key={`${conexao.natureza}-${conexao.texto.slice(0, 40)}`}
          className="space-y-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <SeloEvidencia nivel={conexao.nivel} />
            <span className="inline-flex items-center rounded-full border border-[#E5E3DC] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#52564E] dark:border-[#323B36] dark:text-[#C2C7C0]">
              {ROTULOS_NATUREZA[conexao.natureza]}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
            {conexao.texto}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {conexao.referencias.map((referencia) => (
              <Ref
                key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
                hostBridge={hostBridge}
                referencia={referencia}
                contexto={contexto}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function JesusFestas({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const [naturezaId, setNaturezaId] = usePersistedState<string>(
    'dalet-tempos-jesus-natureza-v1',
    'todas',
    (valor) =>
      typeof valor === 'string' &&
      (valor === 'todas' || NATUREZAS.includes(valor as NaturezaRelacao))
        ? valor
        : 'todas',
  );
  const linhas =
    naturezaId === 'todas'
      ? LINHAS_SOMBRA_REALIDADE
      : LINHAS_SOMBRA_REALIDADE.filter((linha) =>
          linha.conexoes.some((conexao) => conexao.natureza === naturezaId),
        );
  const totalConexoes = LINHAS_SOMBRA_REALIDADE.reduce(
    (soma, linha) => soma + linha.conexoes.length,
    0,
  );

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação VI · sombra e realidade
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
          Jesus Cristo: a realidade para a qual as sombras apontavam
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          “Essas coisas são sombra das que haviam de vir, mas o corpo é de
          Cristo” (Colossenses 2:17). Esta publicação compara festa por
          festa o que o Novo Testamento declara, o que corresponde por
          tipologia, o que é alusão e o que é interpretação posterior — sem
          apresentar todas as festas como cumprimento individual e
          cronológico declarado no texto. Onde o Novo Testamento não
          declara cumprimento, a linha diz isso com todas as letras.
        </p>
        <figure className="mt-4 min-w-0">
          <img
            src={IMG_CEIA}
            alt="Mesa de pedra ao entardecer com pão ázimo partido, cálice de vinho, ervas amargas e cordeiro ao fundo, Jerusalém antiga ao longe"
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-2xl object-cover"
          />
          <figcaption className="mt-2 text-xs leading-relaxed text-[#C9B98F]">
            Ázimos, cálice e cordeiro — ilustração a partir de Êxodo 12 e
            Lucas 22.
          </figcaption>
        </figure>
      </section>

      {/* Tabela comparativa sombra × realidade */}
      <section
        id="tempos-jesus-tabela"
        aria-labelledby="tempos-jesus-tabela-titulo"
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
      >
        <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação VI · tabela comparativa
          </p>
          <h3
            id="tempos-jesus-tabela-titulo"
            className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
          >
            {LINHAS_SOMBRA_REALIDADE.length} festas e ritos, {totalConexoes}{' '}
            conexões com selo
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#C9B98F]">
            Filtre pela natureza da relação para ver só o cumprimento
            explícito, só a tipologia ou só o que é interpretação e
            hipótese. A escolha fica guardada como você deixou.
          </p>
          <div
            className="mt-4 flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filtrar pela natureza da relação"
          >
            {['todas', ...NATUREZAS].map((natureza) => {
              const ativo = naturezaId === natureza;
              return (
                <button
                  key={natureza}
                  type="button"
                  onClick={() => setNaturezaId(natureza)}
                  aria-pressed={ativo}
                  className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    ativo
                      ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                      : 'border-white/20 text-[#E8DFC8] hover:border-[#C69B3A]/70 hover:text-[#DFB85C]'
                  }`}
                >
                  {natureza === 'todas'
                    ? 'Todas'
                    : ROTULOS_NATUREZA[natureza as NaturezaRelacao]}
                </button>
              );
            })}
          </div>
        </header>

        <div className="divide-y divide-[#E5E3DC] dark:divide-[#323B36]">
          {linhas.map((linha) => (
            <article
              key={linha.id}
              id={`tempos-jesus-${linha.id}`}
              aria-labelledby={`tempos-jesus-${linha.id}-titulo`}
              className="scroll-mt-20 space-y-4 p-5 sm:p-6"
            >
              <h4
                id={`tempos-jesus-${linha.id}-titulo`}
                className="font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[26px]"
              >
                {linha.festa}
              </h4>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="min-w-0 rounded-2xl border border-[#E5E3DC] p-4 dark:border-[#323B36]">
                  <h5 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
                    A sombra — no Antigo Testamento
                  </h5>
                  <p className="mt-2 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]">
                    {linha.sombra}
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-[#C69B3A]/50 bg-[#FFF8E8] p-4 dark:bg-[#2A2110]">
                  <h5 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
                    A realidade — o que o Novo Testamento diz
                  </h5>
                  <p className="mt-2 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]">
                    {linha.realidade}
                  </p>
                </div>
              </div>
              <p className="border-l-2 border-[#A6843E]/60 pl-3 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                <span className="font-bold text-[#8A6D2F] dark:text-[#DFB85C]">
                  Limite honesto:{' '}
                </span>
                {linha.limite}
              </p>
              <Conexoes
                hostBridge={hostBridge}
                conexoes={linha.conexoes}
                contexto={`Jesus e as festas — ${linha.festa}`}
              />
            </article>
          ))}
        </div>
      </section>

      {/* Artigos de aprofundamento */}
      <section
        id="tempos-jesus-artigos"
        aria-labelledby="tempos-jesus-artigos-titulo"
        className="scroll-mt-20 space-y-5"
      >
        <header className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação VI · textos-chave
          </p>
          <h3
            id="tempos-jesus-artigos-titulo"
            className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
          >
            Colossenses 2, Hebreus 8–10 e a plenitude dos tempos
          </h3>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
            Os textos que mais falam de sombra e realidade, lidos com o que
            afirmam e com o que não afirmam.
          </p>
          <figure className="mt-4 min-w-0">
            <img
              src={IMG_VEU}
              alt="Véu pesado de templo antigo rasgado de cima a baixo com luz dourada atravessando a abertura e incenso subindo"
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full rounded-2xl object-cover"
            />
            <figcaption className="mt-2 text-xs leading-relaxed text-[#C9B98F]">
              O véu rasgado — ilustração a partir de Mateus 27:51 e Hebreus
              10:19–20.
            </figcaption>
          </figure>
        </header>

        {ARTIGOS_JESUS.map((artigo) => (
          <article
            key={artigo.id}
            id={`tempos-jesus-${artigo.id}`}
            aria-labelledby={`tempos-jesus-${artigo.id}-titulo`}
            className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
          >
            <header className="border-b border-[#E5E3DC] p-5 dark:border-[#323B36] sm:p-6">
              <h4
                id={`tempos-jesus-${artigo.id}-titulo`}
                className="font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[26px]"
              >
                {artigo.titulo}
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                {artigo.chamada}
              </p>
            </header>
            <div className="space-y-4 p-5 sm:p-6">
              {artigo.paragrafos.map((paragrafo) => (
                <p
                  key={paragrafo.slice(0, 48)}
                  className="text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]"
                >
                  {paragrafo}
                </p>
              ))}
              <div className="border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
                <Conexoes
                  hostBridge={hostBridge}
                  conexoes={artigo.conexoes}
                  contexto={`Jesus e as festas — ${artigo.titulo}`}
                />
              </div>
            </div>
          </article>
        ))}
      </section>

      <section
        id="tempos-jesus-bibliografia"
        aria-labelledby="tempos-jesus-bibliografia-titulo"
        className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação VI · fontes
        </p>
        <h3
          id="tempos-jesus-bibliografia-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[28px]"
        >
          Bibliografia de Jesus e as festas
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Só fonte verificável, com o tipo declarado. Obra moderna entra
          como referência bibliográfica e síntese em palavras próprias,
          nunca como texto copiado. Os símbolos de cada festa estão na
          Publicação V e o serviço do santuário no DALET | SANTUÁRIO,
          ligados sem repetir o conteúdo deles.
        </p>
        <ul className="mt-4 space-y-3">
          {BIBLIOGRAFIA.map((item) => (
            <li
              key={item.fonte.slice(0, 48)}
              className="border-t border-white/10 pt-3"
            >
              <p className="text-sm font-semibold leading-relaxed text-[#F5EBD0]">
                {item.fonte}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#C9B98F]">
                <span className="font-bold uppercase tracking-[0.1em] text-[#DFB85C]">
                  {item.tipo}
                </span>{' '}
                — {item.nota}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
