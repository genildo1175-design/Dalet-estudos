import { useEffect, useState } from 'react';
import type { TabernacleHostBridge } from './contracts';
import IMG_FRONTAL from '../../assets/images/tabernaculo/tabernaculo-3d-frontal.webp';
import IMG_SALOMAO from '../../assets/images/tabernaculo/templo-salomao-3d-frontal-v2.webp';
import IMG_POS_EXILICO from '../../assets/images/tabernaculo/assunto-templo-pos-exilico.webp';
import IMG_HERODES from '../../assets/images/tabernaculo/assunto-templo-herodes.webp';
import IMG_VESTES from '../../assets/images/tabernaculo/vestes-sumo-sacerdote.webp';
import IMG_PORTA from '../../assets/images/tabernaculo/porta-atrio.webp';
import IMG_ALTAR from '../../assets/images/tabernaculo/altar-holocausto.webp';
import IMG_BACIA from '../../assets/images/tabernaculo/bacia-bronze.webp';
import IMG_ENTRADA from '../../assets/images/tabernaculo/entrada-tenda.webp';
import IMG_CANDELABRO from '../../assets/images/tabernaculo/candelabro.webp';
import IMG_MESA from '../../assets/images/tabernaculo/mesa-paes.webp';
import IMG_INCENSO from '../../assets/images/tabernaculo/altar-incenso-veu.webp';
import IMG_SANTO from '../../assets/images/tabernaculo/santo-dos-santos.webp';
import IMG_ARCA from '../../assets/images/tabernaculo/arca-alianca.webp';

/**
 * “Viva o Tabernáculo” (19 dez 2026): o bloco que substitui os
 * cards do índice, que duplicavam a explicação já alcançável
 * pela animação e pela planta interativa. Aqui entra experiência,
 * não repetição: jornada jogável do sacerdote sobre a imagem 3D
 * frontal, comparação viva dos quatro santuários, vestes do sumo
 * sacerdote, tipologia, escala humana, sacrifícios e festas no
 * lugar onde aconteciam e evidência arqueológica com grau de
 * certeza. Visual de revista eletrônica; leve por camadas — só a
 * cena do passo atual e a próxima carregam.
 */

interface RefPasso {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

interface PassoJornada {
  titulo: string;
  acao: string;
  texto: string;
  imagem: string;
  /** Posição do sacerdote sobre a imagem frontal 3D (%). */
  x: number;
  y: number;
  elementoId: string;
  referencia: RefPasso;
}

const JORNADA_DIA: PassoJornada[] = [
  {
    titulo: 'Vestir-se para o serviço',
    acao: 'Comece pela porta do cercado',
    texto: 'Ao amanhecer, o sacerdote veste as roupas de linho e entra pelo único caminho: a porta bordada do lado leste. Ninguém chega ao altar por atalho.',
    imagem: IMG_PORTA, x: 50, y: 93, elementoId: 'patio-externo',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 43, rotulo: 'Êxodo 28:43' },
  },
  {
    titulo: 'O sacrifício da manhã',
    acao: 'Avance até o altar de bronze',
    texto: 'Primeira peça do pátio: o cordeiro da manhã é oferecido no altar de bronze, onde o fogo nunca se apaga. O sangue é aspergido ao redor do altar.',
    imagem: IMG_ALTAR, x: 43, y: 84, elementoId: 'altar-bronze',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 29, verse: 38, rotulo: 'Êxodo 29:38' },
  },
  {
    titulo: 'Lavar as mãos e os pés',
    acao: 'Siga em frente até a pia de bronze',
    texto: 'Entre o altar e a tenda fica a pia. Antes de entrar, o sacerdote se lava — quem ministrar sem lavar, diz o texto, morreria.',
    imagem: IMG_BACIA, x: 44, y: 68, elementoId: 'pia-bronze',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 20, rotulo: 'Êxodo 30:20' },
  },
  {
    titulo: 'Entrar no Lugar Santo',
    acao: 'Passe a cortina da entrada da tenda',
    texto: 'Dentro, a luz muda: tábuas cobertas de ouro, o candelabro à esquerda de quem entra, a mesa dos pães à direita e o altar do incenso ao fundo, de frente para o véu.',
    imagem: IMG_ENTRADA, x: 50, y: 60, elementoId: 'lugar-santo',
    referencia: { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 2, rotulo: 'Hebreus 9:2' },
  },
  {
    titulo: 'Preparar as lâmpadas',
    acao: 'Vire à esquerda, para o candelabro',
    texto: 'Ao sul, à esquerda de quem entra, a menorá de ouro maciço. O sacerdote apara os pavios e renova o azeite puro das sete lâmpadas.',
    imagem: IMG_CANDELABRO, x: 38, y: 52, elementoId: 'candelabro',
    referencia: { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 7, rotulo: 'Êxodo 30:7' },
  },
  {
    titulo: 'Os pães diante do Senhor',
    acao: 'Atravesse para a direita, à mesa dos pães',
    texto: 'Ao norte, à direita de quem entra, doze pães ficam continuamente sobre a mesa de ouro — um por tribo — renovados a cada sábado.',
    imagem: IMG_MESA, x: 62, y: 53, elementoId: 'mesa-paes',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 24, verse: 8, rotulo: 'Levítico 24:8' },
  },
  {
    titulo: 'O incenso da manhã',
    acao: 'Avance ao centro, diante do véu',
    texto: 'Mais à frente, de frente para o véu, o incenso sobe no altar de ouro enquanto o povo ora do lado de fora. É o ponto mais fundo do serviço diário.',
    imagem: IMG_INCENSO, x: 50, y: 50, elementoId: 'altar-incenso',
    referencia: { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 10, rotulo: 'Lucas 1:10' },
  },
  {
    titulo: 'Diante do véu, o caminho para',
    acao: 'Pare diante do véu bordado',
    texto: 'Atrás do véu fica o Santo dos Santos. No dia comum, ninguém passa: só o sumo sacerdote, uma vez por ano. O sacerdote abençoa o povo e o serviço da tarde repete o da manhã.',
    imagem: IMG_INCENSO, x: 50, y: 42, elementoId: 'veu',
    referencia: { bookId: 'num', bookName: 'Números', chapter: 6, verse: 24, rotulo: 'Números 6:24' },
  },
];

const JORNADA_EXPIACAO: PassoJornada[] = [
  {
    titulo: 'Uma vez por ano',
    acao: 'O sumo sacerdote entra pelo portão',
    texto: 'No décimo dia do sétimo mês, Israel jejua e o sumo sacerdote se prepara sozinho. Vestes de linho simples, sem o esplendor dos outros dias.',
    imagem: IMG_PORTA, x: 50, y: 93, elementoId: 'patio-externo',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 4, rotulo: 'Levítico 16:4' },
  },
  {
    titulo: 'O novilho pelos sacerdotes',
    acao: 'Avance ao altar de bronze',
    texto: 'Primeiro, um novilho pelos pecados dele e da casa dele. Ninguém entra no Santo dos Santos sem sangue — nem o sumo sacerdote.',
    imagem: IMG_ALTAR, x: 43, y: 84, elementoId: 'altar-bronze',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 11, rotulo: 'Levítico 16:11' },
  },
  {
    titulo: 'Lavar-se na pia',
    acao: 'Siga até a pia de bronze',
    texto: 'Banho completo antes de vestir o linho sagrado. O caminho é o mesmo de todos os dias — altar, pia, tenda — mas hoje ele vai mais fundo.',
    imagem: IMG_BACIA, x: 44, y: 68, elementoId: 'pia-bronze',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 4, rotulo: 'Levítico 16:4' },
  },
  {
    titulo: 'A nuvem do incenso',
    acao: 'Entre e avance ao altar do incenso',
    texto: 'Com o incensário cheio de brasas e incenso, ele entra para que a nuvem cubra o propiciatório — para não morrer diante da presença.',
    imagem: IMG_INCENSO, x: 50, y: 50, elementoId: 'altar-incenso',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 13, rotulo: 'Levítico 16:13' },
  },
  {
    titulo: 'Atrás do véu',
    acao: 'Passe o véu bordado com querubins',
    texto: 'O véu se abre para um só homem, uma vez no ano. Atrás dele, silêncio, escuridão e a arca da aliança sob as asas dos querubins.',
    imagem: IMG_SANTO, x: 50, y: 34, elementoId: 'santo-dos-santos',
    referencia: { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 7, rotulo: 'Hebreus 9:7' },
  },
  {
    titulo: 'O sangue sobre o propiciatório',
    acao: 'Ajoelhe-se diante da arca',
    texto: 'Com o dedo, ele asperge o sangue sobre o propiciatório e diante dele, sete vezes — primeiro o do novilho, depois o do bode pelo povo.',
    imagem: IMG_ARCA, x: 50, y: 27, elementoId: 'arca-alianca',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 15, rotulo: 'Levítico 16:15' },
  },
  {
    titulo: 'O bode emissário',
    acao: 'Volte ao pátio, junto ao altar',
    texto: 'De volta ao átrio, ele impõe as mãos sobre o bode vivo, confessando sobre ele os pecados de Israel. O bode é levado ao deserto, carregando as culpas para longe.',
    imagem: IMG_ALTAR, x: 57, y: 84, elementoId: 'altar-bronze',
    referencia: { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 21, rotulo: 'Levítico 16:21' },
  },
];

const QUIZ = [
  {
    pergunta: 'Qual é a primeira peça depois da porta do cercado?',
    opcoes: ['A pia de bronze', 'O altar de bronze', 'O altar do incenso'],
    certa: 1,
  },
  {
    pergunta: 'Entrando no Lugar Santo, o candelabro fica…',
    opcoes: ['À esquerda, ao sul', 'À direita, ao norte', 'No centro, diante do véu'],
    certa: 0,
  },
  {
    pergunta: 'Quem entrava no Santo dos Santos, e quando?',
    opcoes: ['Qualquer sacerdote, todo dia', 'O sumo sacerdote, uma vez por ano', 'O rei, nas festas'],
    certa: 1,
  },
];

const CHAVE_JORNADA = 'dalet-viva-tabernaculo-jornada-v1';

function CabecalhoRevista({
  chamada,
  titulo,
  texto,
}: {
  chamada: string;
  titulo: string;
  texto: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A6843E] dark:text-[#DFB85C]">
        {chamada}
      </p>
      <h3 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[32px]">
        {titulo}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">{texto}</p>
    </div>
  );
}

function JornadaSacerdote({
  hostBridge,
  onSelectElementById,
}: {
  hostBridge: TabernacleHostBridge;
  onSelectElementById: (id: string) => void;
}) {
  const [percurso, setPercurso] = useState<'dia' | 'expiacao'>(() => {
    try {
      return window.localStorage.getItem(CHAVE_JORNADA) === 'expiacao' ? 'expiacao' : 'dia';
    } catch {
      return 'dia';
    }
  });
  const [passo, setPasso] = useState(0);
  const [andando, setAndando] = useState(false);
  const [respostas, setRespostas] = useState<(number | null)[]>([null, null, null]);
  const passos = percurso === 'dia' ? JORNADA_DIA : JORNADA_EXPIACAO;
  const atual = passos[Math.min(passo, passos.length - 1)];
  const fim = passo >= passos.length;
  const acertos = respostas.filter((r, i) => r === QUIZ[i].certa).length;

  useEffect(() => {
    const proximo = passos[passo + 1];
    if (proximo) {
      const img = new Image();
      img.src = proximo.imagem;
    }
  }, [passo, passos]);

  const trocarPercurso = (novo: 'dia' | 'expiacao') => {
    setPercurso(novo);
    setPasso(0);
    setRespostas([null, null, null]);
    try {
      window.localStorage.setItem(CHAVE_JORNADA, novo);
    } catch {
      /* sem armazenamento, segue só nesta visita */
    }
  };

  const avancar = () => {
    if (andando || fim) return;
    setAndando(true);
    window.setTimeout(() => {
      setPasso((p) => p + 1);
      setAndando(false);
    }, 650);
  };

  return (
    <section aria-labelledby="jornada-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <CabecalhoRevista
          chamada="Experiência guiada · jogável"
          titulo="A Jornada do Sacerdote"
          texto="Você conduz o sacerdote pelo caminho certo, peça por peça, sobre a imagem 3D. Toque no destino brilhante ou avance passo a passo — mesa à direita, candelabro à esquerda, incenso de frente para o véu."
        />
        <div className="flex shrink-0 gap-1.5" role="group" aria-label="Escolher o percurso">
          {(
            [
              ['dia', 'Um dia comum'],
              ['expiacao', 'Dia da Expiação'],
            ] as const
          ).map(([id, rotulo]) => (
            <button
              key={id}
              type="button"
              onClick={() => trocarPercurso(id)}
              aria-pressed={percurso === id}
              className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                percurso === id
                  ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                  : 'border-[#DCD8CD] bg-white text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] shadow-xl">
        <div className="relative">
          <img
            src={IMG_FRONTAL}
            alt="Tabernáculo frontal em 3D, palco da jornada do sacerdote"
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full object-contain"
          />
          {/* Destino do passo: anel dourado pulsante, tocável. */}
          {!fim && (
            <button
              type="button"
              onClick={avancar}
              aria-label={`Ir para: ${atual.titulo}`}
              style={{ left: `${atual.x}%`, top: `${atual.y}%` }}
              className="absolute flex h-[44px] w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
            >
              <span className="absolute inset-0 animate-ping rounded-full border-2 border-[#F0D488]/80" aria-hidden="true" />
              <span className="relative flex h-[26px] w-[26px] items-center justify-center rounded-full border border-[#F0D488] bg-black/70 text-[12px] font-bold text-[#F5EBD0]">
                {passo + 1}
              </span>
            </button>
          )}
          {/* O sacerdote se locomovendo até a peça. */}
          <div
            aria-hidden="true"
            style={{
              left: `${(fim ? passos[passos.length - 1] : atual).x}%`,
              top: `${(fim ? passos[passos.length - 1] : atual).y}%`,
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[110%] transition-all duration-[900ms] ease-in-out"
          >
            <svg width="26" height="38" viewBox="0 0 26 38" className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
              <circle cx="13" cy="6" r="5" fill="#F5EBD0" />
              <path d="M13 11 L20 36 L6 36 Z" fill="#F0EDE4" stroke="#C69B3A" strokeWidth="1.5" />
              <rect x="8" y="20" width="10" height="3" fill="#A6843E" />
            </svg>
          </div>
          <p className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5EBD0] backdrop-blur-[2px]">
            {percurso === 'dia' ? 'Um dia comum' : 'Dia da Expiação'} · passo {Math.min(passo + 1, passos.length)} de {passos.length}
          </p>
        </div>

        <div className="grid gap-0 md:grid-cols-[1fr_320px]">
          <div className="p-5 sm:p-6">
            {!fim ? (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DFB85C]">{atual.acao}</p>
                <h4 className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0]">{atual.titulo}</h4>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#E8DFC8]">{atual.texto}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={avancar}
                    disabled={andando}
                    className="rounded-full bg-[#C69B3A] px-5 py-2.5 text-sm font-bold text-[#14100A] transition-colors hover:bg-[#DFB85C] disabled:opacity-60 cursor-pointer"
                  >
                    {andando ? 'Caminhando…' : passo === passos.length - 1 ? 'Concluir o percurso' : 'Avançar →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => hostBridge.openVerseInReader({
                      bookId: atual.referencia.bookId,
                      bookName: atual.referencia.bookName,
                      chapter: atual.referencia.chapter,
                      verse: atual.referencia.verse,
                      elementName: atual.titulo,
                    })}
                    className="rounded-full border border-[#C69B3A]/70 px-4 py-2.5 text-sm font-semibold text-[#F5EBD0] transition-colors hover:bg-white/10 cursor-pointer"
                  >
                    {atual.referencia.rotulo}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectElementById(atual.elementoId)}
                    className="rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-[#E8DFC8] transition-colors hover:bg-white/10 cursor-pointer"
                  >
                    Ficha da peça
                  </button>
                  {passo > 0 && (
                    <button
                      type="button"
                      onClick={() => setPasso((p) => Math.max(0, p - 1))}
                      className="rounded-full px-3 py-2.5 text-sm font-semibold text-[#C9B98F] transition-colors hover:text-[#F5EBD0] cursor-pointer"
                    >
                      ← Voltar
                    </button>
                  )}
                </div>
                <div className="mt-5 flex gap-1.5" aria-hidden="true">
                  {passos.map((p, i) => (
                    <span
                      key={p.titulo}
                      className={`h-1.5 flex-1 rounded-full ${i <= passo ? 'bg-[#C69B3A]' : 'bg-white/15'}`}
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DFB85C]">Percurso concluído</p>
                <h4 className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0]">
                  Você caminhou o caminho inteiro
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#E8DFC8]">
                  Porta, altar, pia, candelabro à esquerda, mesa à direita, incenso diante do véu
                  {percurso === 'expiacao' ? ' — e, uma vez por ano, atrás do véu, até a arca.' : ' — e o véu que só se abria uma vez por ano.'}{' '}
                  Responda e confira o que ficou:
                </p>
                <div className="mt-4 space-y-4">
                  {QUIZ.map((q, qi) => (
                    <fieldset key={q.pergunta}>
                      <legend className="text-sm font-semibold text-[#F5EBD0]">{qi + 1}. {q.pergunta}</legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {q.opcoes.map((opcao, oi) => {
                          const escolhida = respostas[qi] === oi;
                          const certa = oi === q.certa;
                          return (
                            <button
                              key={opcao}
                              type="button"
                              onClick={() => setRespostas((r) => r.map((v, i) => (i === qi ? oi : v)))}
                              aria-pressed={escolhida}
                              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                escolhida
                                  ? certa
                                    ? 'border-emerald-300 bg-emerald-400/20 text-emerald-100'
                                    : 'border-red-300 bg-red-400/20 text-red-100'
                                  : 'border-white/25 text-[#E8DFC8] hover:bg-white/10'
                              }`}
                            >
                              {opcao}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                </div>
                {respostas.every((r) => r !== null) && (
                  <p className="mt-4 text-sm font-semibold text-[#DFB85C]">
                    {acertos} de {QUIZ.length} certas{acertos === QUIZ.length ? ' — caminho dominado.' : ' — toque no destino e caminhe de novo quando quiser.'}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => { setPasso(0); setRespostas([null, null, null]); }}
                  className="mt-4 rounded-full bg-[#C69B3A] px-5 py-2.5 text-sm font-bold text-[#14100A] transition-colors hover:bg-[#DFB85C] cursor-pointer"
                >
                  Caminhar de novo
                </button>
              </>
            )}
          </div>
          <div className="relative hidden md:block">
            <img
              src={(fim ? passos[passos.length - 1] : atual).imagem}
              alt={(fim ? passos[passos.length - 1] : atual).titulo}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const SANTUARIOS = [
  {
    id: 'tabernaculo', nome: 'Tabernáculo', epoca: 'Deserto · c. séc. XV–XIII a.C. (datação debatida)',
    imagem: IMG_FRONTAL, medida: 'Tenda 30 × 10 côvados · pátio 100 × 50',
    nota: 'Portátil: tábuas, cortinas e peles. A arca mora no Santo dos Santos e o acampamento se move com ela.',
    elementoId: 'patio-externo',
  },
  {
    id: 'salomao', nome: 'Templo de Salomão', epoca: 'Jerusalém · c. 966–586 a.C. (datas tradicionais)',
    imagem: IMG_SALOMAO, medida: 'Edifício 60 × 20 × 30 côvados',
    nota: 'Pedra e cedro revestidos de ouro, colunas Jaquim e Boaz, mar de fundição sobre doze bois. Mesmas peças, o dobro do tamanho.',
    elementoId: 'templo-salomao',
  },
  {
    id: 'pos-exilico', nome: 'Templo Pós-Exílico', epoca: 'Jerusalém · c. 516 a.C. – 20 a.C.',
    imagem: IMG_POS_EXILICO, medida: 'Decreto de Ciro: 60 × 60 côvados (Ed 6:3)',
    nota: 'Reconstruído pelos que voltaram do exílio. O altar subiu antes do edifício — e o Santo dos Santos ficou sem a arca.',
    elementoId: 'templo-pos-exilico',
  },
  {
    id: 'herodes', nome: 'Templo de Herodes', epoca: 'Jerusalém · 20 a.C. – 70 d.C.',
    imagem: IMG_HERODES, medida: 'Esplanada de ~480 × 300 m',
    nota: 'A maior plataforma sagrada do mundo antigo: átrios escalonados, pórticos e a barreira que separava judeus e gentios.',
    elementoId: 'templo-herodes',
  },
] as const;

function ComparacaoViva({ onSelectElementById }: { onSelectElementById: (id: string) => void }) {
  const [corte, setCorte] = useState(50);
  const [ativo, setAtivo] = useState<(typeof SANTUARIOS)[number]>(SANTUARIOS[0]);
  return (
    <section aria-labelledby="comparacao-viva-heading" className="space-y-4">
      <CabecalhoRevista
        chamada="Quatro santuários · um só caminho"
        titulo="Do deserto à esplanada"
        texto="Arraste o controle e sobreponha o Tabernáculo e o Templo de Salomão: as peças não mudam de lugar, muda a construção — tecido vira pedra. Depois, percorra os quatro santuários."
      />
      <div className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]">
        <div className="relative select-none">
          <img src={IMG_SALOMAO} alt="Templo de Salomão frontal em 3D, de pedra" width={1280} height={720} loading="lazy" decoding="async" className="block h-auto w-full object-contain" draggable={false} />
          <img
            src={IMG_FRONTAL}
            alt=""
            aria-hidden="true"
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{ clipPath: `inset(0 ${100 - corte}% 0 0)` }}
            className="absolute inset-0 h-full w-full object-contain"
          />
          <div aria-hidden="true" style={{ left: `${corte}%` }} className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-[#F0D488] shadow-[0_0_12px_rgba(0,0,0,0.7)]" />
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5EBD0]">Tabernáculo</span>
          <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5EBD0]">Salomão</span>
        </div>
        <div className="flex items-center gap-3 px-5 py-4">
          <span className="shrink-0 text-xs font-semibold text-[#C9B98F]">Tecido</span>
          <input
            type="range"
            min={0}
            max={100}
            value={corte}
            onChange={(e) => setCorte(Number(e.target.value))}
            aria-label="Sobrepor Tabernáculo e Templo de Salomão"
            className="w-full accent-[#C69B3A]"
          />
          <span className="shrink-0 text-xs font-semibold text-[#C9B98F]">Pedra</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="group" aria-label="Os quatro santuários">
        {SANTUARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setAtivo(s)}
            aria-pressed={ativo.id === s.id}
            className={`overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
              ativo.id === s.id
                ? 'border-[#C69B3A] bg-[#FFF8E8] dark:bg-[#2A2110]'
                : 'border-[#E5E3DC] bg-white hover:border-[#A6843E] dark:border-[#323B36] dark:bg-[#1D2320]'
            }`}
          >
            <img src={s.imagem} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
            <span className="block p-3.5">
              <span className="font-serif text-[17px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">{s.nome}</span>
              <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A6843E] dark:text-[#DFB85C]">{s.epoca}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320]">
        <p className="font-mono text-xs tabular-nums text-[#A6843E] dark:text-[#DFB85C]">{ativo.medida}</p>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#3F443C] dark:text-[#E8DFC8]">{ativo.nota}</p>
        <button
          type="button"
          onClick={() => onSelectElementById(ativo.elementoId)}
          className="mt-3 rounded-full border border-[#A6843E]/70 px-4 py-2 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
        >
          Abrir a ficha completa
        </button>
      </div>
    </section>
  );
}

const VESTES = [
  { nome: 'Peitoral do juízo', texto: 'Quadrado dobrado com doze pedras, uma por tribo, sobre o coração do sumo sacerdote quando entrava diante do Senhor. Dentro, o Urim e o Tumim.', ref: 'Êxodo 28:15' },
  { nome: 'Éfode e ombreiras', texto: 'Tecido de ouro, azul, púrpura, carmesim e linho. Nas ombreiras, duas pedras de ônix com os nomes das tribos gravados, seis em cada uma.', ref: 'Êxodo 28:6' },
  { nome: 'Manto azul', texto: 'Todo azul, com sinos de ouro e romãs alternados na barra: o som anunciava a entrada e a saída do sumo sacerdote no lugar santo.', ref: 'Êxodo 28:31' },
  { nome: 'Mitra e lâmina de ouro', texto: 'Na testa, a lâmina de ouro puro gravada “Santidade ao Senhor”, para que a oferta do povo fosse aceita.', ref: 'Êxodo 28:36' },
  { nome: 'Túnica e cinto', texto: 'Linho fino bordado por baixo de tudo, com cinto de obra de bordador. No Dia da Expiação, só linho simples — sem ouro, sem cores.', ref: 'Êxodo 28:39' },
] as const;

const TRIBOS = ['Rúben', 'Simeão', 'Levi', 'Judá', 'Dã', 'Naftali', 'Gade', 'Aser', 'Issacar', 'Zebulom', 'José', 'Benjamim'];

function VestesSacerdote({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  const [item, setItem] = useState<(typeof VESTES)[number]>(VESTES[0]);
  const [tribo, setTribo] = useState<string | null>(null);
  return (
    <section aria-labelledby="vestes-heading" className="space-y-4">
      <CabecalhoRevista
        chamada="Retrato · Êxodo 28"
        titulo="As vestes do sumo sacerdote"
        texto="“Para glória e ornamento.” Toque em cada peça da roupa e nas doze pedras do peitoral — cada uma carregava o nome de uma tribo sobre o coração."
      />
      <div className="grid overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A] lg:grid-cols-[1.25fr_1fr]">
        <img
          src={IMG_VESTES}
          alt="Sumo sacerdote de frente, rosto inteiro, com peitoral de doze pedras, éfode bordado, manto azul com sinos e romãs e mitra com lâmina de ouro"
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[50%_18%]"
        />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Peças das vestes">
            {VESTES.map((v) => (
              <button
                key={v.nome}
                type="button"
                onClick={() => setItem(v)}
                aria-pressed={item.nome === v.nome}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  item.nome === v.nome
                    ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                    : 'border-white/25 text-[#E8DFC8] hover:bg-white/10'
                }`}
              >
                {v.nome}
              </button>
            ))}
          </div>
          <h4 className="mt-4 font-serif text-[22px] font-semibold text-[#F5EBD0]">{item.nome}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-[#E8DFC8]">{item.texto}</p>
          <button
            type="button"
            onClick={() => hostBridge.openVerseInReader({
              bookId: 'exo', bookName: 'Êxodo',
              chapter: Number(item.ref.split(' ')[1].split(':')[0]),
              verse: Number(item.ref.split(':')[1]),
              elementName: item.nome,
            })}
            className="mt-3 rounded-full border border-[#C69B3A]/70 px-4 py-2 text-xs font-bold text-[#F5EBD0] transition-colors hover:bg-white/10 cursor-pointer"
          >
            {item.ref}
          </button>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-[#DFB85C]">As doze pedras, as doze tribos</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Tribos no peitoral">
            {TRIBOS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTribo(t)}
                aria-pressed={tribo === t}
                className={`rounded-lg border px-1 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                  tribo === t
                    ? 'border-[#F0D488] bg-[#C69B3A] text-[#14100A]'
                    : 'border-white/20 text-[#E8DFC8] hover:bg-white/10'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {tribo && (
            <p className="mt-3 text-sm leading-relaxed text-[#E8DFC8]">
              <strong className="text-[#F5EBD0]">{tribo}</strong> — o nome gravado na pedra era carregado
              sobre o coração do sumo sacerdote “para memória diante do Senhor continuamente” (Êx 28:29).
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

const TIPOLOGIA = [
  { sombra: 'O cordeiro do altar', cumprimento: '“Eis o Cordeiro de Deus, que tira o pecado do mundo”', ref: { bookId: 'joa', bookName: 'João', chapter: 1, verse: 29, rotulo: 'João 1:29' }, selo: 'Texto' },
  { sombra: 'O véu que separava', cumprimento: 'O véu do templo se rasgou de alto a baixo na cruz', ref: { bookId: 'mat', bookName: 'Mateus', chapter: 27, verse: 51, rotulo: 'Mateus 27:51' }, selo: 'Texto' },
  { sombra: 'Os pães da proposição', cumprimento: '“Eu sou o pão da vida”', ref: { bookId: 'joa', bookName: 'João', chapter: 6, verse: 35, rotulo: 'João 6:35' }, selo: 'Texto' },
  { sombra: 'O candelabro aceso', cumprimento: '“Eu sou a luz do mundo”', ref: { bookId: 'joa', bookName: 'João', chapter: 8, verse: 12, rotulo: 'João 8:12' }, selo: 'Texto' },
  { sombra: 'O incenso que sobe', cumprimento: 'As orações dos santos sobem como incenso', ref: { bookId: 'apo', bookName: 'Apocalipse', chapter: 8, verse: 3, rotulo: 'Apocalipse 8:3' }, selo: 'Texto' },
  { sombra: 'O sumo sacerdote que entra uma vez por ano', cumprimento: 'Cristo entrou uma vez por todas no Santo dos Santos', ref: { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 12, rotulo: 'Hebreus 9:12' }, selo: 'Texto' },
  { sombra: 'As cores do véu e das cortinas', cumprimento: 'Leituras devocionais ligam azul, púrpura e carmesim ao céu, à realeza e ao sacrifício', ref: { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 31, rotulo: 'Êxodo 26:31' }, selo: 'Interpretação' },
] as const;

function Tipologia({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <section aria-labelledby="tipologia-heading" className="space-y-4">
      <CabecalhoRevista
        chamada="Sombra e cumprimento"
        titulo="O que cada peça apontava"
        texto="Hebreus chama o tabernáculo de “figura e sombra das coisas celestiais”. Cada linha declara o que é texto bíblico e o que é interpretação — sem misturar os dois."
      />
      <div className="overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]">
        {TIPOLOGIA.map((linha, i) => (
          <div
            key={linha.sombra}
            className={`grid gap-1.5 p-4 sm:grid-cols-[1fr_auto_1.4fr_auto] sm:items-center sm:gap-4 sm:p-5 ${i > 0 ? 'border-t border-[#EFECE4] dark:border-[#323B36]' : ''}`}
          >
            <p className="font-serif text-[17px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">{linha.sombra}</p>
            <span aria-hidden="true" className="hidden text-[#A6843E] sm:block">→</span>
            <p className="text-sm leading-relaxed text-[#3F443C] dark:text-[#C2C7C0]">{linha.cumprimento}</p>
            <span className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                linha.selo === 'Texto'
                  ? 'bg-[#EEF6F5] text-[#1A524F] dark:bg-[#1D312D] dark:text-[#82D0C2]'
                  : 'bg-[#FFF3D6] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]'
              }`}>
                {linha.selo}
              </span>
              <button
                type="button"
                onClick={() => hostBridge.openVerseInReader({
                  bookId: linha.ref.bookId, bookName: linha.ref.bookName,
                  chapter: linha.ref.chapter, verse: linha.ref.verse,
                  elementName: linha.sombra,
                })}
                className="whitespace-nowrap rounded-full border border-[#DCD8CD] px-3 py-1.5 text-xs font-bold text-[#2C3B24] transition-colors hover:border-[#A6843E] cursor-pointer dark:border-[#3A453F] dark:text-[#C2C7C0]"
              >
                {linha.ref.rotulo}
              </button>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function EscalaHumana() {
  const [covados, setCovados] = useState(30);
  const metros = covados * 0.45;
  const pecas = [
    { nome: 'Arca da aliança', altura: 0.68, nota: '1,5 côvado — na altura da cintura' },
    { nome: 'Mesa dos pães', altura: 0.68, nota: '1,5 côvado de altura' },
    { nome: 'Altar do incenso', altura: 0.9, nota: '2 côvados' },
    { nome: 'Altar de bronze', altura: 1.35, nota: '3 côvados — peito de um adulto' },
    { nome: 'Candelabro (estimado)', altura: 1.5, nota: 'Sem medida no texto; tradição ~1,5 m' },
    { nome: 'Altura da tenda', altura: 4.5, nota: '10 côvados — um prédio de dois andares' },
  ];
  const max = 4.5;
  return (
    <section aria-labelledby="escala-heading" className="space-y-4">
      <CabecalhoRevista
        chamada="Medidas · côvado ≈ 45 cm"
        titulo="Qual era o tamanho disso?"
        texto="A arca cabia na altura da cintura; a tenda tinha altura de dois andares. Compare com uma pessoa de 1,70 m e converta qualquer medida do texto."
      />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320]">
          <div className="flex items-end gap-3 sm:gap-5" role="img" aria-label="Comparação de altura das peças com uma pessoa de 1,70 m">
            <div className="flex flex-col items-center gap-1.5">
              <svg width="22" height="120" viewBox="0 0 22 120" aria-hidden="true">
                <circle cx="11" cy="10" r="8" fill="#1A524F" />
                <path d="M11 20 L11 70 M11 34 L3 52 M11 34 L19 52 M11 70 L5 118 M11 70 L17 118" stroke="#1A524F" strokeWidth="5" strokeLinecap="round" fill="none" />
              </svg>
              <span className="text-center text-[10px] font-semibold leading-tight text-[#52564E] dark:text-[#C2C7C0]">Pessoa<br />1,70 m</span>
            </div>
            {pecas.map((p) => (
              <div key={p.nome} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[11px] font-bold tabular-nums text-[#8A6D2F] dark:text-[#DFB85C]">
                  {p.altura.toLocaleString('pt-BR')} m
                </span>
                <div
                  style={{ height: `${Math.max(14, (p.altura / max) * 190)}px` }}
                  className="w-full max-w-[54px] rounded-t-md bg-gradient-to-t from-[#8A6D2F] to-[#DFB85C]"
                />
                <span className="text-center text-[10px] font-semibold leading-tight text-[#52564E] dark:text-[#C2C7C0]">{p.nome}</span>
              </div>
            ))}
          </div>
          <ul className="mt-4 space-y-1 border-t border-[#EFECE4] pt-3 text-xs leading-relaxed text-[#52564E] dark:border-[#323B36] dark:text-[#C2C7C0]">
            {pecas.map((p) => (
              <li key={p.nome}><strong className="text-[#1E241C] dark:text-[#F0EDE4]">{p.nome}:</strong> {p.nota}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 text-[#F5EBD0]">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DFB85C]">Conversor de côvados</p>
          <p className="mt-3 font-serif text-[40px] font-semibold leading-none tabular-nums">
            {covados} <span className="text-[18px] text-[#C9B98F]">côvados</span>
          </p>
          <p className="mt-1 text-sm text-[#C9B98F]">
            ≈ {metros.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} metros
            {covados === 30 ? ' — o comprimento da tenda' : covados === 100 ? ' — o comprimento do pátio' : covados === 60 ? ' — o comprimento do templo de Salomão' : ''}
          </p>
          <input
            type="range"
            min={1}
            max={100}
            value={covados}
            onChange={(e) => setCovados(Number(e.target.value))}
            aria-label="Converter côvados para metros"
            className="mt-5 w-full accent-[#C69B3A]"
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[2.5, 10, 30, 60, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setCovados(Math.round(v))}
                className="rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold text-[#E8DFC8] transition-colors hover:bg-white/10 cursor-pointer"
              >
                {v.toLocaleString('pt-BR')} côv.
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#C9B98F]">
            O côvado comum media cerca de 45 cm; o côvado real, cerca de 52 cm. As conversões são aproximadas e declaradas como tal.
          </p>
        </div>
      </div>
    </section>
  );
}

const SACRIFICIOS = [
  { nome: 'Holocausto', onde: 'Altar de bronze, no pátio', texto: 'O animal inteiro sobe em fumaça: entrega total. Era o sacrifício de cada manhã e cada tarde.', ref: { bookId: 'lev', bookName: 'Levítico', chapter: 1, verse: 3, rotulo: 'Levítico 1:3' } },
  { nome: 'Oferta de cereais', onde: 'Altar de bronze, com porção aos sacerdotes', texto: 'Flor de farinha, azeite e incenso: gratidão pelo sustento, sem sangue.', ref: { bookId: 'lev', bookName: 'Levítico', chapter: 2, verse: 1, rotulo: 'Levítico 2:1' } },
  { nome: 'Oferta pacífica', onde: 'Altar de bronze e mesa da família', texto: 'Parte para Deus, parte para o sacerdote, parte para quem oferece: comunhão à mesa.', ref: { bookId: 'lev', bookName: 'Levítico', chapter: 3, verse: 1, rotulo: 'Levítico 3:1' } },
  { nome: 'Oferta pelo pecado', onde: 'Altar de bronze; sangue diante do véu nos casos graves', texto: 'Para pecados involuntários. O sangue era aplicado nos chifres do altar — e, pelo sacerdote ou pela congregação, diante do véu.', ref: { bookId: 'lev', bookName: 'Levítico', chapter: 4, verse: 3, rotulo: 'Levítico 4:3' } },
  { nome: 'Oferta pela culpa', onde: 'Altar de bronze, com restituição', texto: 'Quando havia dano a reparar: sacrifício mais restituição com acréscimo a quem foi prejudicado.', ref: { bookId: 'lev', bookName: 'Levítico', chapter: 5, verse: 15, rotulo: 'Levítico 5:15' } },
  { nome: 'Páscoa', onde: 'Pátio do templo e mesa em casa', texto: 'O cordeiro era sacrificado no templo ao entardecer e comido em família, lembrando a saída do Egito.', ref: { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 6, rotulo: 'Êxodo 12:6' } },
  { nome: 'Tabernáculos', onde: 'Pátio e ruas de Jerusalém', texto: 'Sete dias morando em cabanas, com ramos nas mãos e sacrifícios em número decrescente a cada dia.', ref: { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 42, rotulo: 'Levítico 23:42' } },
] as const;

function SacrificiosFestas({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  const [item, setItem] = useState<(typeof SACRIFICIOS)[number]>(SACRIFICIOS[0]);
  return (
    <section aria-labelledby="sacrificios-heading" className="space-y-4">
      <CabecalhoRevista
        chamada="O culto em movimento"
        titulo="Sacrifícios e festas, cada um no seu lugar"
        texto="Os cinco sacrifícios de Levítico e as grandes festas aconteciam em pontos certos do santuário. Toque e veja onde — o calendário completo está no módulo Calendário e festas."
      />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sacrifícios e festas">
        {SACRIFICIOS.map((s) => (
          <button
            key={s.nome}
            type="button"
            onClick={() => setItem(s)}
            aria-pressed={item.nome === s.nome}
            className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              item.nome === s.nome
                ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                : 'border-[#DCD8CD] bg-white text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
            }`}
          >
            {s.nome}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A6843E] dark:text-[#DFB85C]">{item.onde}</p>
        <h4 className="mt-1 font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">{item.nome}</h4>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#3F443C] dark:text-[#C2C7C0]">{item.texto}</p>
        <button
          type="button"
          onClick={() => hostBridge.openVerseInReader({
            bookId: item.ref.bookId, bookName: item.ref.bookName,
            chapter: item.ref.chapter, verse: item.ref.verse, elementName: item.nome,
          })}
          className="mt-3 rounded-full border border-[#A6843E]/70 px-4 py-2 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
        >
          {item.ref.rotulo}
        </button>
      </div>
    </section>
  );
}

const EVIDENCIAS = [
  {
    titulo: 'A pedra de aviso do templo de Herodes',
    texto: 'Inscrição grega encontrada em Jerusalém advertindo gentios de não passarem da barreira — a mesma barreira citada em Atos 21. Hoje está em museu.',
    certeza: 'Evidência direta',
  },
  {
    titulo: 'O monte do templo e os muros',
    texto: 'A esplanada de Herodes continua de pé: muros de contenção, arcos e túneis escavados confirmam a escala descrita por Josefo.',
    certeza: 'Evidência direta',
  },
  {
    titulo: 'O templo de Salomão',
    texto: 'Nenhuma pedra do edifício foi identificada com certeza; escavações no monte são restritas. O que sabemos vem do texto de Reis e Crônicas e de templos vizinhos da época.',
    certeza: 'Só o texto',
  },
  {
    titulo: 'O Tabernáculo do deserto',
    texto: 'Estrutura de tecido e madeira não deixa ruína. As reconstruções seguem as medidas de Êxodo 25–40; detalhes de forma são inferência declarada.',
    certeza: 'Reconstrução pelo texto',
  },
] as const;

function Arqueologia() {
  return (
    <section aria-labelledby="arqueologia-heading" className="space-y-4">
      <CabecalhoRevista
        chamada="Evidência · grau de certeza"
        titulo="O que se sabe de verdade"
        texto="Nem tudo tem a mesma prova. Cada item declara o grau de certeza, para o estudo não vender reconstrução como escavação."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {EVIDENCIAS.map((e) => (
          <article key={e.titulo} className="rounded-2xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320]">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
              e.certeza === 'Evidência direta'
                ? 'bg-[#EEF6F5] text-[#1A524F] dark:bg-[#1D312D] dark:text-[#82D0C2]'
                : 'bg-[#FFF3D6] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]'
            }`}>
              {e.certeza}
            </span>
            <h4 className="mt-2.5 font-serif text-[19px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">{e.titulo}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#3F443C] dark:text-[#C2C7C0]">{e.texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function VivaTabernaculo({
  hostBridge,
  onSelectElementById,
}: {
  hostBridge: TabernacleHostBridge;
  onSelectElementById: (id: string) => void;
}) {
  return (
    <div className="space-y-10 sm:space-y-14">
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Edição especial · o santuário por dentro
        </p>
        <h2 className="mt-1 font-serif text-[34px] font-semibold leading-none tracking-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[44px]">
          Viva o Tabernáculo
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Caminhe com o sacerdote, compare os quatro santuários, vista o sumo sacerdote e veja
          o que cada peça apontava. As fichas completas continuam na animação e na planta interativa.
        </p>
      </div>
      <JornadaSacerdote hostBridge={hostBridge} onSelectElementById={onSelectElementById} />
      <ComparacaoViva onSelectElementById={onSelectElementById} />
      <VestesSacerdote hostBridge={hostBridge} />
      <Tipologia hostBridge={hostBridge} />
      <EscalaHumana />
      <SacrificiosFestas hostBridge={hostBridge} />
      <Arqueologia />
    </div>
  );
}
