import IMG_PEREGRINOS from '../../assets/images/tempos-de-deus/ministerio-peregrinos.webp';
import IMG_AMANHECER from '../../assets/images/tempos-de-deus/ministerio-ressurreicao-amanhecer.webp';
import { usePersistedState } from '../core/usePersistedState';
import { SeloEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';
import {
  ROTULOS_NATUREZA,
  type ConexaoJesus,
  type EventoMinisterio,
  type ReferenciaJesus,
} from './jesusTipos';
import { EVENTOS_MINISTERIO } from './jesusDadosMinisterio';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação VII (lote 8,
 * 19 dez 2026): o calendário no ministério de Jesus.
 * Cronologia das festas evento por evento e comparador
 * Mateus × Marcos × Lucas × João, com presença e ausência
 * declaradas. As diferenças da última Páscoa aparecem com
 * hipóteses e limites, sem consenso fingido.
 */

const BIBLIOGRAFIA: { fonte: string; tipo: string; nota: string }[] = [
  {
    fonte:
      'Texto bíblico — Mateus 26–28; Marcos 14–16; Lucas 2; 22–24; João 1–2; 5–8; 10; 12–20; Atos 1–2; Êxodo 12; Levítico 23; 1 Coríntios 5; 15',
    tipo: 'Fonte primária',
    nota: 'Cronologia, presença e ausência de cada evangelista saem destes textos, clicáveis na janela flutuante.',
  },
  {
    fonte:
      'Flávio Josefo, Antiguidades Judaicas e Guerra dos Judeus, na tradução inglesa de William Whiston',
    tipo: 'Fonte antiga em domínio público',
    nota: 'Peregrinações, libação de água, iluminação festiva e a Dedicação no Segundo Templo, declarados como tradição quando não estão nos Evangelhos.',
  },
  {
    fonte: '1 Macabeus 4, na tradução antiga em domínio público',
    tipo: 'Fonte antiga deuterocanônica',
    nota: 'Origem da Festa da Dedicação; declarada como livro deuterocanônico, fora do cânon protestante e fora de Levítico 23.',
  },
  {
    fonte: 'Sacha Stern, Calendars in Antiquity (Oxford University Press, 2012)',
    tipo: 'Obra de referência',
    nota: 'Datação das festas e divergências de calendário no período; referência bibliográfica com síntese em palavras próprias.',
  },
  {
    fonte:
      'James C. VanderKam, Calendars in the Dead Sea Scrolls (Eerdmans, 1998)',
    tipo: 'Obra de referência',
    nota: 'Calendário de 364 dias e a hipótese de calendários diferentes na última Páscoa, declarada como hipótese.',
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

function ComparadorEvento({
  hostBridge,
  evento,
}: {
  hostBridge: CalendarHostBridge;
  evento: EventoMinisterio;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {evento.presencas.map((presenca) => (
        <div
          key={presenca.evangelho}
          className={`min-w-0 rounded-2xl border p-4 ${
            presenca.referencia
              ? 'border-[#C69B3A]/50 bg-[#FFF8E8] dark:bg-[#2A2110]'
              : 'border-[#E5E3DC] dark:border-[#323B36]'
          }`}
        >
          <h5 className="font-serif text-[17px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
            {presenca.evangelho}
          </h5>
          <p className="mt-1.5 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
            {presenca.nota}
          </p>
          {presenca.referencia ? (
            <div className="mt-2.5">
              <Ref
                hostBridge={hostBridge}
                referencia={presenca.referencia}
                contexto={`Ministério de Jesus — ${evento.titulo}`}
              />
            </div>
          ) : (
            <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A7A55]">
              Sem registro desta festa
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export function CalendarioMinisterio({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const [eventoId, setEventoId] = usePersistedState<string>(
    'dalet-tempos-ministerio-evento-v1',
    'ultima-ceia',
    (valor) =>
      typeof valor === 'string' &&
      EVENTOS_MINISTERIO.some((item) => item.id === valor)
        ? valor
        : 'ultima-ceia',
  );
  const evento =
    EVENTOS_MINISTERIO.find((item) => item.id === eventoId) ??
    EVENTOS_MINISTERIO[0];

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação VII · cronologia dos Evangelhos
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
          O calendário no ministério de Jesus
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          João nomeia três Páscoas durante o ministério (2:13; 6:4; 11:55),
          além de Tabernáculos e da Dedicação; a estimativa de cerca de
          três anos e meio é cálculo a partir de João, não declaração do
          texto. Os sinóticos concentram as festas no fim. Cada evento
          abaixo mostra quem registra, quem não registra e onde as
          cronologias divergem — com hipóteses e limites declarados.
        </p>
        <figure className="mt-4 min-w-0">
          <img
            src={IMG_PEREGRINOS}
            alt="Peregrinos do primeiro século com ramos de palmeira subindo caminho de pedra para Jerusalém, com o templo de pedra ao longe"
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-2xl object-cover"
          />
          <figcaption className="mt-2 text-xs leading-relaxed text-[#C9B98F]">
            Peregrinos subindo a Jerusalém para a festa — ilustração a
            partir dos Evangelhos.
          </figcaption>
        </figure>
      </section>

      {/* Comparador festas × Evangelhos */}
      <section
        id="tempos-ministerio-comparador"
        aria-labelledby="tempos-ministerio-comparador-titulo"
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
      >
        <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação VII · comparador
          </p>
          <h3
            id="tempos-ministerio-comparador-titulo"
            className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
          >
            Mateus × Marcos × Lucas × João, festa por festa
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#C9B98F]">
            Toque num evento para comparar os quatro Evangelhos lado a
            lado. Ausência também é informação: onde um evangelista não
            registra a festa, o quadro diz. A escolha fica guardada como
            você deixou.
          </p>
          <div
            className="mt-4 flex flex-wrap gap-1.5"
            role="group"
            aria-label="Escolher evento do ministério"
          >
            {EVENTOS_MINISTERIO.map((item) => {
              const ativo = item.id === evento.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setEventoId(item.id)}
                  aria-pressed={ativo}
                  className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    ativo
                      ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                      : 'border-white/20 text-[#E8DFC8] hover:border-[#C69B3A]/70 hover:text-[#DFB85C]'
                  }`}
                >
                  {item.titulo}
                </button>
              );
            })}
          </div>
        </header>

        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <h4 className="font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]">
              {evento.titulo}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              <span className="font-bold text-[#8A6D2F] dark:text-[#DFB85C]">
                {evento.festa}
              </span>{' '}
              — {evento.quando}
            </p>
            <p className="mt-2 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]">
              {evento.resumo}
            </p>
          </div>
          <ComparadorEvento hostBridge={hostBridge} evento={evento} />
          <div className="border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
            <Conexoes
              hostBridge={hostBridge}
              conexoes={evento.conexoes}
              contexto={`Ministério de Jesus — ${evento.titulo}`}
            />
          </div>
        </div>
      </section>

      {/* Cronologia completa */}
      <section
        id="tempos-ministerio-cronologia"
        aria-labelledby="tempos-ministerio-cronologia-titulo"
        className="scroll-mt-20 space-y-5"
      >
        <header className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação VII · linha do ministério
          </p>
          <h3
            id="tempos-ministerio-cronologia-titulo"
            className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
          >
            Da Páscoa da infância ao Pentecostes
          </h3>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
            Os doze eventos em ordem, da subida anual da família a
            Jerusalém até os cinquenta dias de Atos 2 — passando pela
            última ceia, pela crucificação no dia da preparação e pela
            ressurreição no primeiro dia da semana.
          </p>
          <figure className="mt-4 min-w-0">
            <img
              src={IMG_AMANHECER}
              alt="Jardim ao amanhecer dourado com túmulo de pedra aberto, pedra removida, linho dobrado e feixe de cevada madura em primeiro plano"
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full rounded-2xl object-cover"
            />
            <figcaption className="mt-2 text-xs leading-relaxed text-[#C9B98F]">
              O túmulo aberto ao amanhecer e a cevada das primícias —
              ilustração a partir de Lucas 24 e Levítico 23:10–14.
            </figcaption>
          </figure>
        </header>

        <ol className="space-y-4">
          {EVENTOS_MINISTERIO.map((item, indice) => (
            <li key={item.id}>
              <article
                id={`tempos-ministerio-${item.id}`}
                aria-labelledby={`tempos-ministerio-${item.id}-titulo`}
                className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
              >
                <header className="border-b border-[#E5E3DC] p-5 dark:border-[#323B36] sm:p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
                    {String(indice + 1).padStart(2, '0')} · {item.festa}
                  </p>
                  <h4
                    id={`tempos-ministerio-${item.id}-titulo`}
                    className="mt-1 font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[26px]"
                  >
                    {item.titulo}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                    {item.quando}
                  </p>
                </header>
                <div className="space-y-4 p-5 sm:p-6">
                  <p className="text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]">
                    {item.resumo}
                  </p>
                  <ComparadorEvento hostBridge={hostBridge} evento={item} />
                  <div className="border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
                    <Conexoes
                      hostBridge={hostBridge}
                      conexoes={item.conexoes}
                      contexto={`Ministério de Jesus — ${item.titulo}`}
                    />
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="tempos-ministerio-bibliografia"
        aria-labelledby="tempos-ministerio-bibliografia-titulo"
        className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação VII · fontes
        </p>
        <h3
          id="tempos-ministerio-bibliografia-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[28px]"
        >
          Bibliografia do calendário no ministério
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Só fonte verificável, com o tipo declarado. A sequência das
          festas no ano está na Publicação IV e os símbolos na Publicação
          V, ligados sem repetir o conteúdo deles; os eventos do ministério
          também aparecem na Linha do Tempo Bíblica, com imagem própria lá.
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
