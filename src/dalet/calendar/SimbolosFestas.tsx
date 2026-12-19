import { useMemo } from 'react';
import IMG_CORDEIRO from '../../assets/images/tempos-de-deus/simbolos-cordeiro-azimos.webp';
import IMG_COLHEITA from '../../assets/images/tempos-de-deus/simbolos-colheita.webp';
import IMG_SANTUARIO from '../../assets/images/tempos-de-deus/simbolos-santuario.webp';
import IMG_CABANAS from '../../assets/images/tempos-de-deus/simbolos-cabanas-luz.webp';
import { usePersistedState } from '../core/usePersistedState';
import { SeloEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';
import type { ReferenciaSimbolo, SimboloFesta } from './simbolosTipos';
import { SIMBOLOS_CORDEIRO } from './simbolosDadosCordeiro';
import { SIMBOLOS_COLHEITA } from './simbolosDadosColheita';
import { SIMBOLOS_SANTUARIO } from './simbolosDadosSantuario';
import { SIMBOLOS_CABANAS } from './simbolosDadosCabanas';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação V (lote 7,
 * 19 dez 2026): o significado dos símbolos nas festas do
 * Senhor. Cada símbolo nas oito dimensões combinadas e uma
 * rede de conexões interativa com selo de evidência em cada
 * ligação. O módulo Simbolismo e o Santuário são ligados em
 * nota, sem repetir as fichas deles. Semelhança de símbolo
 * nunca é apresentada como prova de cumprimento.
 */

interface GrupoSimbolos {
  id: string;
  titulo: string;
  chamada: string;
  imagem: { src: string; alt: string; legenda: string };
  simbolos: SimboloFesta[];
}

const GRUPOS: GrupoSimbolos[] = [
  {
    id: 'tempos-simbolos-cordeiro',
    titulo: 'Cordeiro, sangue e pães sem fermento',
    chamada:
      'Os símbolos da noite do Êxodo: o animal, o sangue nos umbrais, o pão da pressa e o fermento removido.',
    imagem: {
      src: IMG_CORDEIRO,
      alt: 'Cordeiro vivo em pé sobre mesa de pedra, pães ázimos em prato de barro, ervas amargas e lamparina acesa ao entardecer',
      legenda:
        'Cordeiro vivo, ázimos e ervas amargas — ilustração a partir de Êxodo 12.',
    },
    simbolos: SIMBOLOS_CORDEIRO,
  },
  {
    id: 'tempos-simbolos-colheita',
    titulo: 'Água, vinho, trigo, cevada e primeira colheita',
    chamada:
      'O que a terra dava e o que Israel devolvia em oferta: água, vinho, grãos, frutos e a contagem dos dias.',
    imagem: {
      src: IMG_COLHEITA,
      alt: 'Cântaro derramando água, feixe de trigo, cálice de vinho, uvas, figos e romãs diante de campo dourado ao pôr do sol',
      legenda:
        'Água, trigo, vinho e frutos da colheita — ilustração a partir de Levítico 23 e Deuteronômio 26.',
    },
    simbolos: SIMBOLOS_COLHEITA,
  },
  {
    id: 'tempos-simbolos-santuario',
    titulo: 'Trombetas, fogo, incenso, véu e bode emissário',
    chamada:
      'Som, presença e expiação: os símbolos do santuário que atravessam as festas do sétimo mês.',
    imagem: {
      src: IMG_SANTUARIO,
      alt: 'Altar dourado com incenso subindo, véu bordado com querubins, candelabro aceso e shofar sobre pedra',
      legenda:
        'Incenso, véu, candelabro e shofar — ilustração a partir de Levítico 16 e 23.',
    },
    simbolos: SIMBOLOS_SANTUARIO,
  },
  {
    id: 'tempos-simbolos-cabanas',
    titulo: 'Cabanas, ramos, luz, descanso e alegria',
    chamada:
      'Peregrinação e presença divina: morar em cabanas, agitar ramos, acender luzes e descansar diante do Senhor.',
    imagem: {
      src: IMG_CABANAS,
      alt: 'Cabana de ramos iluminada por lamparinas à noite, com ramos de palmeira, frutos e Jerusalém ao longe sob a Lua crescente',
      legenda:
        'A cabana iluminada na noite da festa — ilustração a partir de Levítico 23:39–43.',
    },
    simbolos: SIMBOLOS_CABANAS,
  },
];

const TODOS: SimboloFesta[] = GRUPOS.flatMap((grupo) => grupo.simbolos);

const BIBLIOGRAFIA: { fonte: string; tipo: string; nota: string }[] = [
  {
    fonte:
      'Texto bíblico — Êxodo 12; Levítico 16; 23; 25; Números 28–29; Deuteronômio 16; 26; Isaías 53; 55; 61; Joel 2; Zacarias 14; Mateus 26; João 1; 6; 7–8; 19; Atos 2; 1 Coríntios 5; 10–11; 15; Hebreus 7–10; Apocalipse 5; 7; 8–11; 21–22',
    tipo: 'Fonte primária',
    nota: 'Toda afirmação sobre função original, ocorrência e relação cristológica sai destes textos, clicáveis na janela flutuante.',
  },
  {
    fonte:
      'Flávio Josefo, Antiguidades Judaicas e Guerra dos Judeus, na tradução inglesa de William Whiston',
    tipo: 'Fonte antiga em domínio público',
    nota: 'Testemunho do Segundo Templo sobre libação de água, iluminação festiva e o serviço das festas, declarado como tradição quando não está em Levítico.',
  },
  {
    fonte:
      'The Jewish Encyclopedia (1901–1906) e International Standard Bible Encyclopedia (1915), verbetes das festas e dos símbolos',
    tipo: 'Obras de referência em domínio público',
    nota: 'Desenvolvimento rabínico e vocabulário dos símbolos, conferidos como referência e sintetizados em palavras próprias, nunca copiados.',
  },
  {
    fonte: 'Sacha Stern, Calendars in Antiquity (Oxford University Press, 2012)',
    tipo: 'Obra de referência',
    nota: 'Contagem do tempo e datação das festas; citada como referência bibliográfica, com síntese em palavras próprias.',
  },
  {
    fonte:
      'James C. VanderKam, Calendars in the Dead Sea Scrolls (Eerdmans, 1998)',
    tipo: 'Obra de referência',
    nota: 'Calendário de 364 dias e as datas das festas em Qumran, para não presumir um calendário único.',
  },
];

function Ref({
  hostBridge,
  referencia,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  referencia: ReferenciaSimbolo;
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

function irPara(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function SimbolosFestas({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const [selecionadoId, setSelecionadoId] = usePersistedState<string>(
    'dalet-tempos-simbolo-v1',
    'cordeiro',
    (valor) =>
      typeof valor === 'string' && TODOS.some((item) => item.id === valor)
        ? valor
        : 'cordeiro',
  );
  const selecionado =
    TODOS.find((item) => item.id === selecionadoId) ?? TODOS[0];
  const nomePorId = useMemo(
    () => new Map(TODOS.map((item) => [item.id, item.nome])),
    [],
  );
  const totalConexoes = TODOS.reduce(
    (soma, item) => soma + item.conexoes.length,
    0,
  );

  const escolher = (id: string, rolar = false) => {
    setSelecionadoId(id);
    if (rolar) irPara('tempos-simbolos-rede');
  };

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação V · símbolos e conexões
        </p>
        <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#F5EBD0] sm:text-[32px]">
          O significado dos símbolos nas festas do Senhor
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Cada símbolo é investigado na sua função original, no Antigo
          Testamento, nos profetas, nos Evangelhos, nas cartas e em
          Apocalipse — e a última dimensão separa o que o texto declara do
          que é interpretação posterior. Na rede abaixo, toque num símbolo
          para ver as suas conexões, cada uma com o selo de evidência.
          Semelhança de símbolo não é prova de cumprimento.
        </p>
        <ol
          className="mt-4 grid grid-cols-2 gap-1.5 lg:grid-cols-4"
          aria-label="Os quatro grupos de símbolos"
        >
          {GRUPOS.map((grupo, indice) => (
            <li key={grupo.id} className="min-w-0">
              <button
                type="button"
                onClick={() => irPara(grupo.id)}
                className="flex min-h-[44px] w-full cursor-pointer items-baseline gap-2 rounded-xl border border-white/15 px-2.5 py-2 text-left transition-colors hover:border-[#C69B3A]/70"
              >
                <span className="font-serif text-[15px] font-semibold tabular-nums text-[#DFB85C]">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 text-xs font-semibold leading-snug text-[#E8DFC8]">
                  {grupo.titulo}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Rede de conexões interativa */}
      <section
        id="tempos-simbolos-rede"
        aria-labelledby="tempos-simbolos-rede-titulo"
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
      >
        <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação V · rede de conexões
          </p>
          <h3
            id="tempos-simbolos-rede-titulo"
            className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
          >
            {TODOS.length} símbolos, {totalConexoes} conexões com selo
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#C9B98F]">
            Toque num símbolo para abrir as ligações dele. Toque no símbolo
            ligado para seguir a rede; o selo diz o nível da evidência de
            cada ligação.
          </p>
          <div
            className="mt-4 flex flex-wrap gap-1.5"
            role="group"
            aria-label="Escolher símbolo da rede"
          >
            {TODOS.map((simbolo) => {
              const ativo = simbolo.id === selecionado.id;
              return (
                <button
                  key={simbolo.id}
                  type="button"
                  onClick={() => escolher(simbolo.id)}
                  aria-pressed={ativo}
                  className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    ativo
                      ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                      : 'border-white/20 text-[#E8DFC8] hover:border-[#C69B3A]/70 hover:text-[#DFB85C]'
                  }`}
                >
                  {simbolo.nome}
                </button>
              );
            })}
          </div>
        </header>

        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <h4 className="font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]">
              {selecionado.nome}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              <span className="font-serif text-[16px]">{selecionado.original}</span>{' '}
              · {selecionado.transliteracao} — nas festas: {selecionado.festas}
            </p>
            <button
              type="button"
              onClick={() => irPara(`tempos-simbolo-${selecionado.id}`)}
              className="mt-2 min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
            >
              Ler as oito dimensões de {selecionado.nome} ↓
            </button>
          </div>

          <div className="space-y-3 border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
            {selecionado.conexoes.map((conexao) => (
              <div key={`${conexao.para}-${conexao.texto.slice(0, 40)}`} className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <SeloEvidencia nivel={conexao.nivel} />
                  <button
                    type="button"
                    onClick={() => escolher(conexao.para)}
                    className="min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
                  >
                    {selecionado.nome} → {nomePorId.get(conexao.para) ?? conexao.para}
                  </button>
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
                      contexto={`Símbolos das festas — ${selecionado.nome}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {GRUPOS.map((grupo) => (
        <section
          key={grupo.id}
          id={grupo.id}
          aria-labelledby={`${grupo.id}-titulo`}
          className="scroll-mt-20 space-y-5"
        >
          <header className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
              Publicação V · grupo de símbolos
            </p>
            <h3
              id={`${grupo.id}-titulo`}
              className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
            >
              {grupo.titulo}
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
              {grupo.chamada}
            </p>
            <figure className="mt-4 min-w-0">
              <img
                src={grupo.imagem.src}
                alt={grupo.imagem.alt}
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
                className="aspect-video w-full rounded-2xl object-cover"
              />
              <figcaption className="mt-2 text-xs leading-relaxed text-[#C9B98F]">
                {grupo.imagem.legenda}
              </figcaption>
            </figure>
          </header>

          {grupo.simbolos.map((simbolo) => (
            <article
              key={simbolo.id}
              id={`tempos-simbolo-${simbolo.id}`}
              aria-labelledby={`tempos-simbolo-${simbolo.id}-titulo`}
              className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
            >
              <header className="border-b border-[#E5E3DC] p-5 dark:border-[#323B36] sm:p-6">
                <h4
                  id={`tempos-simbolo-${simbolo.id}-titulo`}
                  className="font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[26px]"
                >
                  {simbolo.nome}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                  <span className="font-serif text-[16px]">{simbolo.original}</span>{' '}
                  · {simbolo.transliteracao} — nas festas: {simbolo.festas}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => escolher(simbolo.id, true)}
                    className="min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
                  >
                    Ver na rede de conexões
                  </button>
                  {simbolo.simbolismo ? (
                    <span className="inline-flex min-h-[44px] items-center rounded-full border border-[#E5E3DC] px-3.5 py-1.5 text-xs font-semibold text-[#52564E] dark:border-[#323B36] dark:text-[#C2C7C0]">
                      No módulo Simbolismo: ficha “{simbolo.simbolismo}” — ligada,
                      sem repetir aqui
                    </span>
                  ) : null}
                </div>
              </header>

              <div className="space-y-5 p-5 sm:p-6">
                {simbolo.dimensoes.map((dimensao, indice) => (
                  <div key={dimensao.titulo}>
                    <h5 className="font-serif text-[18px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
                      <span className="mr-2 tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                        {indice + 1}.
                      </span>
                      {dimensao.titulo}
                    </h5>
                    <p className="mt-2 text-[15px] leading-[1.75] text-[#33382F] dark:text-[#D8DCD4]">
                      {dimensao.texto}
                    </p>
                  </div>
                ))}

                <div className="space-y-3 border-t border-[#E5E3DC] pt-4 dark:border-[#323B36]">
                  <h5 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6D2F] dark:text-[#DFB85C]">
                    Conexões com o selo de evidência
                  </h5>
                  {simbolo.conexoes.map((conexao) => (
                    <div
                      key={`${conexao.para}-${conexao.texto.slice(0, 40)}`}
                      className="space-y-2"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <SeloEvidencia nivel={conexao.nivel} />
                        <button
                          type="button"
                          onClick={() => escolher(conexao.para, true)}
                          className="min-h-[44px] cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
                        >
                          {simbolo.nome} → {nomePorId.get(conexao.para) ?? conexao.para}
                        </button>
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
                            contexto={`Símbolos das festas — ${simbolo.nome}`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </section>
      ))}

      <section
        id="tempos-simbolos-bibliografia"
        aria-labelledby="tempos-simbolos-bibliografia-titulo"
        className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação V · fontes
        </p>
        <h3
          id="tempos-simbolos-bibliografia-titulo"
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[28px]"
        >
          Bibliografia dos símbolos das festas
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
          Só fonte verificável, com o tipo declarado. Obra moderna entra
          como referência bibliográfica e síntese em palavras próprias,
          nunca como texto copiado.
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
