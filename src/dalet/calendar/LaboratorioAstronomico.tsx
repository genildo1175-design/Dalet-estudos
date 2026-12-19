import { useEffect, useMemo, useRef, useState } from 'react';
import IMG_CRESCENTE from '../../assets/images/tempos-de-deus/laboratorio-primeiro-crescente.webp';
import IMG_AGRICOLA from '../../assets/images/tempos-de-deus/laboratorio-ano-agricola.webp';
import { usePersistedState } from '../core/usePersistedState';
import { SeloEvidencia, type NivelEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação II: Laboratório
 * Astronômico (19 dez 2026). Ciclo lunar, lua nova e início
 * dos meses, Sol e estações, ano agrícola e simulador
 * lunissolar, em SVG/CSS leve, sem biblioteca 3D e com todo
 * o cálculo feito no aparelho. Valores astronômicos são
 * médios e aproximados, declarados como tais; o simulador
 * usa o calendário hebraico calculado do navegador, que não
 * é o calendário observacional do Segundo Templo. Referência
 * bíblica abre a janela flutuante; conexão entre textos
 * recebe o selo de evidência da revista.
 */

const SINODICO = 29.530588853; // dias, duração média do ciclo lunar
const LUA_NOVA_REFERENCIA = Date.UTC(2000, 0, 6, 18, 14); // conjunção conhecida

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

const r = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): Referencia => ({ bookId, bookName, chapter, verse, rotulo });

function Ref({
  hostBridge,
  referencia,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  referencia: Referencia;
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

function Refs({
  hostBridge,
  referencias,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  referencias: Referencia[];
  contexto: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {referencias.map((referencia) => (
        <Ref
          key={`${referencia.bookId}-${referencia.chapter}-${referencia.verse}-${referencia.rotulo}`}
          hostBridge={hostBridge}
          referencia={referencia}
          contexto={contexto}
        />
      ))}
    </div>
  );
}

function Figura({
  src,
  alt,
  legenda,
}: {
  src: string;
  alt: string;
  legenda: string;
}) {
  return (
    <figure className="min-w-0">
      <img
        src={src}
        alt={alt}
        width={960}
        height={540}
        loading="lazy"
        decoding="async"
        className="aspect-video w-full rounded-2xl object-cover"
      />
      <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
        {legenda}
      </figcaption>
    </figure>
  );
}

function Secao({
  id,
  numero,
  titulo,
  children,
}: {
  id: string;
  numero: string;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <header className="border-b border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
          Publicação II · capítulo {numero}
        </p>
        <h3
          id={`${id}-titulo`}
          className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[30px]"
        >
          {titulo}
        </h3>
      </header>
      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-3xl text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
      {children}
    </p>
  );
}

function Subtitulo({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="font-serif text-[20px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
      {children}
    </h4>
  );
}

function CaixaMetodo({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#C69B3A]/50 bg-[#FFF8E8] p-4 dark:bg-[#211A0E]">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A6D2F] dark:text-[#DFB85C]">
        {titulo}
      </p>
      <div className="mt-1.5 space-y-2 text-sm leading-relaxed text-[#4A4230] dark:text-[#E4D9BC]">
        {children}
      </div>
    </div>
  );
}

function Conexao({
  nivel,
  children,
}: {
  nivel: NivelEvidencia;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <SeloEvidencia nivel={nivel} />
      <P>{children}</P>
    </div>
  );
}

/**
 * Animação leve com pausar e velocidade −/+ persistidos,
 * como ele deixou. Se o aparelho pede redução de movimento,
 * nada anda sozinho: só começa quando ele tocar em tocar.
 */
function useAnimacao(chave: string) {
  const [pausado, setPausado] = usePersistedState<boolean>(
    `dalet-tempos-lab-${chave}-pausado-v1`,
    false,
    (valor) => (typeof valor === 'boolean' ? valor : undefined),
  );
  const [velocidade, setVelocidade] = usePersistedState<number>(
    `dalet-tempos-lab-${chave}-velocidade-v1`,
    1,
    (valor) =>
      typeof valor === 'number' && valor >= 0.25 && valor <= 3
        ? valor
        : undefined,
  );
  const [forcou, setForcou] = useState(false);
  const reduzido =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tocando = !pausado && (!reduzido || forcou);
  return {
    tocando,
    velocidade,
    alternar: () => {
      if (tocando) {
        setPausado(true);
        setForcou(false);
      } else {
        setPausado(false);
        setForcou(true);
      }
    },
    mudarVelocidade: (delta: number) =>
      setVelocidade((atual) =>
        Math.min(3, Math.max(0.25, Math.round((atual + delta) * 4) / 4)),
      ),
  };
}

function ControlesAnimacao({
  rotulo,
  animacao,
}: {
  rotulo: string;
  animacao: ReturnType<typeof useAnimacao>;
}) {
  const botao =
    'flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#C69B3A]/70 text-base font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]';
  return (
    <div
      className="flex items-center justify-center gap-1.5"
      role="group"
      aria-label={rotulo}
    >
      <button
        type="button"
        onClick={animacao.alternar}
        aria-label={animacao.tocando ? 'Pausar a animação' : 'Tocar a animação'}
        title={animacao.tocando ? 'Pausar' : 'Tocar'}
        className={botao}
      >
        {animacao.tocando ? '❚❚' : '▶'}
      </button>
      <button
        type="button"
        onClick={() => animacao.mudarVelocidade(-0.25)}
        aria-label="Diminuir a velocidade"
        title="Mais devagar"
        className={botao}
      >
        −
      </button>
      <span className="min-w-[52px] text-center text-sm font-bold tabular-nums text-[#3E463B] dark:text-[#D5DAD2]">
        {animacao.velocidade.toLocaleString('pt-BR')}×
      </span>
      <button
        type="button"
        onClick={() => animacao.mudarVelocidade(0.25)}
        aria-label="Aumentar a velocidade"
        title="Mais rápido"
        className={botao}
      >
        +
      </button>
    </div>
  );
}

/** Avança um valor cíclico enquanto a animação toca. */
function useAvancoCiclico(
  tocando: boolean,
  velocidade: number,
  taxaPorSegundo: number,
  avancar: (delta: number) => void,
) {
  const avancarRef = useRef(avancar);
  avancarRef.current = avancar;
  useEffect(() => {
    if (!tocando) return;
    let ultimo = performance.now();
    const id = window.setInterval(() => {
      const agora = performance.now();
      const delta = ((agora - ultimo) / 1000) * taxaPorSegundo * velocidade;
      ultimo = agora;
      avancarRef.current(delta);
    }, 60);
    return () => window.clearInterval(id);
  }, [tocando, velocidade, taxaPorSegundo]);
}

/** Fração iluminada do disco lunar para uma idade em dias. */
function iluminacao(idadeDias: number): number {
  const fase = (idadeDias % SINODICO) / SINODICO;
  return (1 - Math.cos(2 * Math.PI * fase)) / 2;
}

/** Idade média da Lua numa data, em dias desde a conjunção. */
function idadeDaLua(data: Date): number {
  const dias = (data.getTime() - LUA_NOVA_REFERENCIA) / 86400000;
  return ((dias % SINODICO) + SINODICO) % SINODICO;
}

/**
 * Caminho da parte iluminada do disco lunar como se vê da
 * Terra (hemisfério norte: crescente ilumina à direita).
 */
function caminhoIluminado(idadeDias: number, raio: number): string {
  const fase = (idadeDias % SINODICO) / SINODICO;
  const rx = Math.max(0.01, raio * Math.abs(Math.cos(2 * Math.PI * fase)));
  if (fase < 0.5) {
    // Crescente até cheia: metade direita iluminada.
    const varredura = fase < 0.25 ? 0 : 1;
    return `M 0 ${-raio} A ${raio} ${raio} 0 0 1 0 ${raio} A ${rx} ${raio} 0 0 ${varredura} 0 ${-raio} Z`;
  }
  // Minguante: metade esquerda iluminada.
  const varredura = fase < 0.75 ? 0 : 1;
  return `M 0 ${-raio} A ${raio} ${raio} 0 0 0 0 ${raio} A ${rx} ${raio} 0 0 ${varredura} 0 ${-raio} Z`;
}

function DiscoLua({
  idadeDias,
  raio,
  hemisferioSul = false,
  rotulo,
}: {
  idadeDias: number;
  raio: number;
  hemisferioSul?: boolean;
  rotulo: string;
}) {
  return (
    <svg
      viewBox={`${-raio - 2} ${-raio - 2} ${2 * raio + 4} ${2 * raio + 4}`}
      role="img"
      aria-label={rotulo}
      className="h-full w-full"
    >
      <circle r={raio} fill="#2A2E3A" stroke="#8A7A55" strokeWidth="1" />
      <g transform={hemisferioSul ? 'scale(-1 1)' : undefined}>
        <path d={caminhoIluminado(idadeDias, raio)} fill="#F2D98C" />
      </g>
    </svg>
  );
}

const FASES = [
  { nome: 'Lua nova', dia: 0, ceu: 'Nasce e se põe junto com o Sol; fica perdida no brilho do dia.' },
  { nome: 'Lua crescente', dia: SINODICO / 8, ceu: 'Aparece no entardecer, a oeste, logo depois do pôr do sol.' },
  { nome: 'Quarto crescente', dia: SINODICO / 4, ceu: 'Nasce por volta do meio-dia e se põe por volta da meia-noite.' },
  { nome: 'Gibosa crescente', dia: (3 * SINODICO) / 8, ceu: 'Já alta no entardecer e visível quase a noite inteira.' },
  { nome: 'Lua cheia', dia: SINODICO / 2, ceu: 'Nasce ao pôr do sol, atravessa a noite e se põe ao amanhecer.' },
  { nome: 'Gibosa minguante', dia: (5 * SINODICO) / 8, ceu: 'Nasce depois do entardecer e domina a segunda metade da noite.' },
  { nome: 'Quarto minguante', dia: (3 * SINODICO) / 4, ceu: 'Nasce por volta da meia-noite e se põe por volta do meio-dia.' },
  { nome: 'Lua minguante', dia: (7 * SINODICO) / 8, ceu: 'Foice fina no amanhecer, a leste, antes do nascer do sol.' },
];

function nomeDaFase(idadeDias: number): string {
  const indice =
    Math.round((((idadeDias % SINODICO) + SINODICO) % SINODICO) / (SINODICO / 8)) % 8;
  return FASES[indice].nome;
}

function CicloLunar({ hostBridge }: { hostBridge: CalendarHostBridge }) {
  const [idade, setIdade] = usePersistedState<number>(
    'dalet-tempos-lab-idade-lua-v1',
    3.7,
    (valor) =>
      typeof valor === 'number' && valor >= 0 && valor < SINODICO
        ? valor
        : undefined,
  );
  const [hemisferioSul, setHemisferioSul] = usePersistedState<boolean>(
    'dalet-tempos-lab-hemisferio-sul-v1',
    true,
    (valor) => (typeof valor === 'boolean' ? valor : undefined),
  );
  const animacao = useAnimacao('ciclo-lunar');
  useAvancoCiclico(animacao.tocando, animacao.velocidade, 1.2, (delta) =>
    setIdade((atual) => (atual + delta) % SINODICO),
  );

  const fase = idade / SINODICO;
  // Sol à esquerda: na Lua nova ela está entre o Sol e a Terra;
  // vista de cima do polo norte, gira no sentido anti-horário.
  const angulo = Math.PI + 2 * Math.PI * fase;
  const orbita = 118;
  const luaX = orbita * Math.cos(angulo);
  const luaY = -orbita * Math.sin(angulo) * 0.62;
  const luz = Math.round(iluminacao(idade) * 100);
  const faseAtual = nomeDaFase(idade);
  const ceu =
    FASES.reduce((perto, item) =>
      Math.abs(item.dia - idade) < Math.abs(perto.dia - idade) ? item : perto,
    ).ceu;

  return (
    <Secao id="tempos-lab-ciclo-lunar" numero="01" titulo="O ciclo lunar, fase por fase">
      <P>
        A Lua não muda de forma: metade dela está sempre iluminada pelo Sol.
        O que muda, ao longo de cerca de <strong>29,53 dias</strong> — o mês
        sinódico médio, de uma conjunção à seguinte —, é quanto dessa metade
        iluminada nós vemos da Terra. É esse ritmo que marcava os meses de
        Israel: o mês começava com a Lua nova e a festa grande caía perto da
        Lua cheia, no meio do mês.
      </P>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-[#3A2E18] bg-[#0D1020] p-4">
          <svg
            viewBox="-230 -150 460 300"
            role="img"
            aria-label={`Sol à esquerda, Terra no centro e Lua em órbita: ${faseAtual}, com ${idade.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} dias de idade`}
            className="w-full"
          >
            {Array.from({ length: 40 }, (_, i) => (
              <circle
                key={i}
                cx={-220 + ((i * 137) % 440)}
                cy={-140 + ((i * 89) % 280)}
                r={i % 5 === 0 ? 1.6 : 0.9}
                fill="#E8DFC8"
                opacity={0.35 + (i % 4) * 0.15}
              />
            ))}
            {/* Raios do Sol */}
            {[-90, -45, 0, 45, 90].map((y) => (
              <line
                key={y}
                x1={-196}
                y1={y}
                x2={-150}
                y2={y}
                stroke="#DFB85C"
                strokeWidth="2"
                strokeDasharray="6 6"
                opacity="0.55"
              />
            ))}
            <circle cx={-208} cy={0} r={26} fill="#F2C14E" />
            <circle cx={-208} cy={0} r={34} fill="none" stroke="#DFB85C" strokeWidth="2" opacity="0.5" />
            <text x={-208} y={52} textAnchor="middle" fill="#F5EBD0" fontSize="14" fontWeight="bold">
              Sol
            </text>
            {/* Órbita e Terra */}
            <ellipse rx={orbita} ry={orbita * 0.62} fill="none" stroke="#8A7A55" strokeWidth="1.5" strokeDasharray="4 5" />
            <circle r={24} fill="#2E5E8C" stroke="#7FB2D9" strokeWidth="2" />
            <path d="M -14 -8 Q 0 -20 12 -6 Q 4 4 -8 2 Q -18 0 -14 -8 Z" fill="#5E8C4A" />
            <path d="M -6 10 Q 8 6 14 14 Q 2 22 -6 10 Z" fill="#5E8C4A" />
            <text y={46} textAnchor="middle" fill="#F5EBD0" fontSize="14" fontWeight="bold">
              Terra
            </text>
            {/* Lua: metade iluminada sempre voltada para o Sol */}
            <g transform={`translate(${luaX} ${luaY})`}>
              <circle r={13} fill="#2A2E3A" stroke="#C9B98F" strokeWidth="1.5" />
              <path
                d={`M 0 -13 A 13 13 0 0 0 0 13 Z`}
                fill="#F2D98C"
                transform={`rotate(${(Math.atan2(0 - luaY, -208 - luaX) * 180) / Math.PI + 90})`}
              />
            </g>
            <text
              x={luaX}
              y={luaY - 22}
              textAnchor="middle"
              fill="#F5EBD0"
              fontSize="14"
              fontWeight="bold"
            >
              Lua
            </text>
          </svg>
          <p className="mt-1 text-center text-xs leading-relaxed text-[#C9B98F]">
            Vista de cima, fora de escala: a metade da Lua voltada para o Sol
            está sempre iluminada. A fase é o ângulo entre Sol, Terra e Lua.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#E5E3DC] bg-[#FBFAF6] p-4 dark:border-[#323B36] dark:bg-[#171C19]">
          <div className="h-36 w-36">
            <DiscoLua
              idadeDias={idade}
              raio={48}
              hemisferioSul={hemisferioSul}
              rotulo={`${faseAtual} como se vê da Terra, ${luz}% do disco iluminado`}
            />
          </div>
          <p className="text-center">
            <span className="block font-serif text-[20px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
              {faseAtual}
            </span>
            <span className="mt-0.5 block text-sm tabular-nums text-[#52564E] dark:text-[#C2C7C0]">
              Idade média de {idade.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} dias ·{' '}
              {luz}% do disco iluminado
            </span>
          </p>
          <p className="text-center text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
            {ceu}
          </p>
          <div
            className="flex gap-1.5"
            role="group"
            aria-label="Hemisfério de observação"
          >
            {[
              { sul: true, rotulo: 'Hemisfério sul (Brasil)' },
              { sul: false, rotulo: 'Hemisfério norte' },
            ].map((opcao) => (
              <button
                key={opcao.rotulo}
                type="button"
                onClick={() => setHemisferioSul(opcao.sul)}
                aria-pressed={hemisferioSul === opcao.sul}
                className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  hemisferioSul === opcao.sul
                    ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                    : 'border-[#A6843E]/60 text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]'
                }`}
              >
                {opcao.rotulo}
              </button>
            ))}
          </div>
          <p className="text-center text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
            O desenho espelha conforme o hemisfério: no Brasil, a foice
            crescente se acende do lado contrário ao dos desenhos do hemisfério
            norte.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <ControlesAnimacao rotulo="Animação do ciclo lunar" animacao={animacao} />
        <label className="block">
          <span className="text-sm font-bold text-[#3E463B] dark:text-[#D5DAD2]">
            Avance ou recue no ciclo
          </span>
          <input
            type="range"
            min={0}
            max={SINODICO}
            step={0.1}
            value={idade}
            onChange={(e) => setIdade(Number(e.target.value) % SINODICO)}
            aria-label="Idade da Lua em dias"
            className="mt-1 w-full accent-[#C69B3A]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ir direto a uma fase">
          {FASES.map((item) => (
            <button
              key={item.nome}
              type="button"
              onClick={() => setIdade(item.dia)}
              aria-pressed={faseAtual === item.nome}
              className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                faseAtual === item.nome
                  ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                  : 'border-[#A6843E]/60 text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]'
              }`}
            >
              {item.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Subtitulo>Fase não é posição no céu</Subtitulo>
          <P>
            A fase diz quanto do disco está iluminado; a posição diz onde a Lua
            está no céu numa hora dada. A Lua avança cerca de 13° por dia para
            leste entre as estrelas, por isso nasce, em média, uns 50 minutos
            mais tarde a cada dia — média grosseira, que varia com a estação e
            a latitude. Uma Lua cheia pode estar alta à meia-noite e baixa no
            entardecer: a fase é a mesma, o lugar no céu é outro.
          </P>
        </div>
        <div className="space-y-2">
          <Subtitulo>Por que as festas caem na Lua cheia</Subtitulo>
          <P>
            Num mês que começa na Lua nova, o dia 14 ou 15 cai perto da Lua
            cheia. Por isso a Páscoa, no dia 14 do primeiro mês, e os
            Tabernáculos, do dia 15 do sétimo, acontecem sob a Lua quase cheia
            — a noite da saída do Egito e a noite das cabanas eram noites
            claras, boas para vigília e peregrinação.
          </P>
          <Refs
            hostBridge={hostBridge}
            contexto="Laboratório astronômico — ciclo lunar"
            referencias={[
              r('gen', 'Gênesis', 1, 14, 'Gênesis 1:14'),
              r('sal', 'Salmos', 104, 19, 'Salmo 104:19'),
              r('exo', 'Êxodo', 12, 6, 'Êxodo 12:6'),
              r('lev', 'Levítico', 23, 34, 'Levítico 23:34'),
            ]}
          />
        </div>
      </div>

      <Conexao nivel={1}>
        O Salmo 104:19 declara a função: Deus fez a Lua “para os tempos
        determinados” — o mesmo vocabulário de Gênesis 1:14 e Levítico 23,
        estudado na Publicação I. O laboratório mostra o mecanismo celeste; o
        texto declara o propósito.
      </Conexao>

      <CaixaMetodo titulo="Método e limite deste desenho">
        <p>
          Idade e iluminação são médias calculadas do ciclo sinódico de 29,53
          dias. A órbita real da Lua é elíptica e inclinada, por isso um mês
          concreto pode durar de cerca de 29,2 a 29,8 dias, e a fase exata de
          uma noite pede cálculo astronômico fino. Aqui o desenho ensina o
          mecanismo, sem fingir efeméride.
        </p>
      </CaixaMetodo>
    </Secao>
  );
}

const METODOS_MES = [
  {
    nome: 'Conjunção astronômica',
    oQue: 'O instante em que Sol e Lua ficam na mesma direção vistos da Terra. A face iluminada está toda voltada para longe de nós.',
    ve: 'Não se vê nada: a Lua está perdida no brilho do Sol. É um instante calculado, não observado a olho nu.',
    uso: 'Base dos cálculos modernos e do molad do calendário calculado.',
  },
  {
    nome: 'Primeiro crescente visível',
    oQue: 'A primeira foice fina que aparece no entardecer, a oeste, depois do pôr do sol — em geral de 15 a 48 horas depois da conjunção, conforme estação, latitude e atmosfera.',
    ve: 'Vê-se a olho nu, por pouco tempo, baixo no horizonte. É o sinal que um observador antigo podia confirmar.',
    uso: 'Método observacional atribuído ao período do Segundo Templo e aos primeiros séculos: testemunhas viam e o mês era declarado.',
  },
  {
    nome: 'Calendário calculado',
    oQue: 'Regras fixas de aritmética (molad médio e regras de adiamento) decidem o primeiro dia de cada mês com anos de antecedência.',
    ve: 'Não depende do céu daquela noite: o mês pode começar um dia antes ou depois do primeiro crescente visível.',
    uso: 'Calendário judaico rabínico atual e o simulador desta publicação.',
  },
];

function LuaNova({ hostBridge }: { hostBridge: CalendarHostBridge }) {
  const [horas, setHoras] = usePersistedState<number>(
    'dalet-tempos-lab-horas-conjuncao-v1',
    24,
    (valor) =>
      typeof valor === 'number' && valor >= 0 && valor <= 72
        ? valor
        : undefined,
  );
  const idade = horas / 24;
  const luz = iluminacao(idade) * 100;
  const afastamento = Math.round(horas * 0.5);
  const leitura =
    horas < 12
      ? 'Perto demais do Sol: na prática, invisível a olho nu.'
      : horas < 20
        ? 'Foice extremamente fina; só em condições ideais, com céu limpo e horizonte livre.'
        : horas < 36
          ? 'Primeiro crescente plausível no entardecer — é a faixa clássica da observação.'
          : 'Crescente já bem visível no entardecer; o mês observacional já teria começado.';

  return (
    <Secao id="tempos-lab-lua-nova" numero="02" titulo="Lua nova e o início dos meses">
      <P>
        Três coisas diferentes recebem o nome de “lua nova”, e confundi-las
        embaralha todo o calendário bíblico: a <strong>conjunção</strong>,
        invisível; o <strong>primeiro crescente visível</strong>, a foice do
        entardecer; e o <strong>primeiro dia do mês no calendário
        calculado</strong>, decidido por regra aritmética. O texto bíblico
        manda celebrar a lua nova com trombetas e ofertas, mas não descreve o
        procedimento de observação — esse detalhe vem de fontes posteriores e
        é declarado como tal.
      </P>

      <Figura
        src={IMG_CRESCENTE}
        alt="Observador antigo de costas num telhado de pedra, olhando o primeiro crescente fino da Lua sobre Jerusalém ao entardecer"
        legenda="O primeiro crescente sobre a cidade — ilustração de estudo, sem retrato histórico."
      />

      <div className="grid gap-3 lg:grid-cols-3">
        {METODOS_MES.map((metodo) => (
          <article
            key={metodo.nome}
            className="rounded-2xl border border-[#E5E3DC] bg-[#FBFAF6] p-4 dark:border-[#323B36] dark:bg-[#171C19]"
          >
            <h4 className="font-serif text-[18px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
              {metodo.nome}
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
              {metodo.oQue}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              <strong className="text-[#8A6D2F] dark:text-[#DFB85C]">O que se vê: </strong>
              {metodo.ve}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              <strong className="text-[#8A6D2F] dark:text-[#DFB85C]">Uso: </strong>
              {metodo.uso}
            </p>
          </article>
        ))}
      </div>

      <div className="grid items-center gap-5 rounded-2xl border border-[#3A2E18] bg-[#0D1020] p-5 md:grid-cols-[180px_1fr]">
        <div className="mx-auto h-40 w-40">
          <DiscoLua
            idadeDias={idade}
            raio={48}
            hemisferioSul
            rotulo={`Lua ${horas} horas depois da conjunção, ${luz.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% iluminada`}
          />
        </div>
        <div className="space-y-3">
          <p className="font-serif text-[20px] font-semibold text-[#F5EBD0]">
            {horas} horas depois da conjunção
          </p>
          <p className="text-sm leading-relaxed text-[#E8DFC8]">
            Cerca de {afastamento}° de afastamento do Sol e{' '}
            {luz.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do
            disco iluminado. {leitura}
          </p>
          <label className="block">
            <span className="text-sm font-bold text-[#F5EBD0]">
              Horas desde a conjunção
            </span>
            <input
              type="range"
              min={0}
              max={72}
              step={1}
              value={horas}
              onChange={(e) => setHoras(Number(e.target.value))}
              aria-label="Horas desde a conjunção"
              className="mt-1 w-full accent-[#C69B3A]"
            />
          </label>
          <p className="text-xs leading-relaxed text-[#C9B98F]">
            Faixas de visibilidade aproximadas e qualitativas: estação,
            latitude, altitude e poeira no ar mudam o resultado de uma noite
            para outra. Nenhum número aqui garante que o crescente seria visto.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Subtitulo>Como o mês começava em Israel</Subtitulo>
          <P>
            A reconstrução mais aceita para o Segundo Templo é a observação do
            primeiro crescente com testemunhas e declaração oficial do novo
            mês, com sinais e mensageiros avisando as comunidades distantes — é
            o quadro que a Mishná, compilada séculos depois, preserva. Quando
            o crescente não era visto no fim do dia 29, o mês completava 30
            dias. Por isso os meses observacionais têm sempre 29 ou 30 dias,
            nunca outro número.
          </P>
          <SeloEvidencia nivel={4} />
          <P>
            Reconstrução histórica a partir de fonte posterior ao templo, não
            descrição da Torá. A Torá fixa as datas dentro do mês; o
            procedimento de abertura do mês ela não detalha.
          </P>
        </div>
        <div className="space-y-2">
          <Subtitulo>O ano precisava de um mês a mais</Subtitulo>
          <P>
            Doze meses lunares somam cerca de 354 dias, uns 11 a menos que o
            ano das estações. Sem correção, a Páscoa sairia da primavera e
            andaria pelo ano inteiro. A correção é o mês intercalar: de tempos
            em tempos, um segundo Adar antes de Nisã. Na época observacional,
            a decisão olhava sinais da estação — a cevada madura (aviv), as
            chuvas, os cordeiros — segundo a tradição posterior; no calendário
            calculado, virou regra fixa de 7 anos intercalares em cada ciclo
            de 19.
          </P>
          <Refs
            hostBridge={hostBridge}
            contexto="Laboratório astronômico — lua nova e meses"
            referencias={[
              r('num', 'Números', 10, 10, 'Números 10:10'),
              r('num', 'Números', 28, 11, 'Números 28:11'),
              r('1sa', '1 Samuel', 20, 5, '1 Samuel 20:5'),
              r('exo', 'Êxodo', 12, 2, 'Êxodo 12:2'),
              r('exo', 'Êxodo', 13, 4, 'Êxodo 13:4'),
            ]}
          />
        </div>
      </div>

      <Conexao nivel={1}>
        Números 10:10 manda tocar as trombetas “no princípio dos vossos
        meses”, e Números 28:11 fixa a oferta da lua nova: a abertura do mês
        era solenidade declarada no texto. Já o modo de reconhecer esse
        princípio — olho no crescente ou conta no papel — é história do
        calendário, e esta revista não o apresenta como mandamento.
      </Conexao>
    </Secao>
  );
}

const MARCOS_ANO = [
  { nome: 'Equinócio de primavera', dia: 79, data: 'cerca de 20 de março' },
  { nome: 'Solstício de verão', dia: 172, data: 'cerca de 21 de junho' },
  { nome: 'Equinócio de outono', dia: 265, data: 'cerca de 22 de setembro' },
  { nome: 'Solstício de inverno', dia: 355, data: 'cerca de 21 de dezembro' },
];

function declinacaoSolar(diaDoAno: number): number {
  return -23.44 * Math.cos(((2 * Math.PI) / 365) * (diaDoAno + 10));
}

function duracaoDoDia(latitude: number, diaDoAno: number): number {
  const rad = Math.PI / 180;
  const cosH =
    -Math.tan(latitude * rad) * Math.tan(declinacaoSolar(diaDoAno) * rad);
  const H = Math.acos(Math.min(1, Math.max(-1, cosH))) / rad;
  return (2 * H) / 15;
}

function formatarHoras(horas: number): string {
  const h = Math.floor(horas);
  const m = Math.round((horas - h) * 60);
  return `${h}h${String(m).padStart(2, '0')}`;
}

function Estacoes({ hostBridge }: { hostBridge: CalendarHostBridge }) {
  const [dia, setDia] = usePersistedState<number>(
    'dalet-tempos-lab-dia-ano-v1',
    79,
    (valor) =>
      typeof valor === 'number' && valor >= 0 && valor < 365
        ? valor
        : undefined,
  );
  const animacao = useAnimacao('estacoes');
  useAvancoCiclico(animacao.tocando, animacao.velocidade, 12, (delta) =>
    setDia((atual) => (atual + delta) % 365),
  );

  // Equinócio de primavera (dia 79) com a Terra à direita do Sol;
  // vista de cima do polo norte, a translação é anti-horária.
  const angulo = ((dia - 79) / 365) * 2 * Math.PI;
  const raioX = 168;
  const raioY = 104;
  const terraX = raioX * Math.cos(angulo);
  const terraY = -raioY * Math.sin(angulo);
  const declinacao = declinacaoSolar(dia);
  const diaJerusalem = duracaoDoDia(31.78, dia);
  const marco = MARCOS_ANO.reduce((perto, item) =>
    Math.abs(item.dia - dia) < Math.abs(perto.dia - dia) ? item : perto,
  );
  const estacao =
    dia >= 79 && dia < 172
      ? 'Primavera no hemisfério norte'
      : dia >= 172 && dia < 265
        ? 'Verão no hemisfério norte'
        : dia >= 265 && dia < 355
          ? 'Outono no hemisfério norte'
          : 'Inverno no hemisfério norte';
  const dataAprox = new Date(Date.UTC(2025, 0, 1) + Math.floor(dia) * 86400000)
    .toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <Secao id="tempos-lab-estacoes" numero="03" titulo="Sol, estações e o ano agrícola">
      <P>
        As estações não vêm da distância ao Sol, e sim da inclinação do eixo
        da Terra, cerca de <strong>23,44°</strong>, que aponta sempre para a
        mesma direção enquanto a Terra gira em volta do Sol. Quando o polo
        norte se inclina para o Sol, o hemisfério norte — onde fica Israel —
        recebe dias longos e Sol alto: é o verão. Seis meses depois, o
        contrário. Nos equinócios, dia e noite têm duração quase igual em
        toda a Terra.
      </P>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-[#3A2E18] bg-[#0D1020] p-4">
          <svg
            viewBox="-240 -150 480 300"
            role="img"
            aria-label={`Terra em translação ao redor do Sol, ${estacao.toLowerCase()}, por volta de ${dataAprox}`}
            className="w-full"
          >
            {Array.from({ length: 36 }, (_, i) => (
              <circle
                key={i}
                cx={-230 + ((i * 151) % 460)}
                cy={-140 + ((i * 83) % 280)}
                r={i % 5 === 0 ? 1.6 : 0.9}
                fill="#E8DFC8"
                opacity={0.3 + (i % 4) * 0.15}
              />
            ))}
            <ellipse rx={raioX} ry={raioY} fill="none" stroke="#8A7A55" strokeWidth="1.5" strokeDasharray="4 5" />
            {MARCOS_ANO.map((item) => {
              const a = ((item.dia - 79) / 365) * 2 * Math.PI;
              return (
                <circle
                  key={item.nome}
                  cx={raioX * Math.cos(a)}
                  cy={-raioY * Math.sin(a)}
                  r={4}
                  fill="#DFB85C"
                />
              );
            })}
            <circle r={22} fill="#F2C14E" />
            <circle r={30} fill="none" stroke="#DFB85C" strokeWidth="2" opacity="0.5" />
            <text y={48} textAnchor="middle" fill="#F5EBD0" fontSize="14" fontWeight="bold">
              Sol
            </text>
            <line
              x1={0}
              y1={0}
              x2={terraX}
              y2={terraY}
              stroke="#DFB85C"
              strokeWidth="1.5"
              strokeDasharray="3 5"
              opacity="0.6"
            />
            {/* Terra com o eixo sempre inclinado para o mesmo lado */}
            <g transform={`translate(${terraX} ${terraY})`}>
              <circle r={17} fill="#2E5E8C" stroke="#7FB2D9" strokeWidth="2" />
              <path d="M -10 -5 Q 0 -13 9 -4 Q 2 3 -6 1 Q -13 0 -10 -5 Z" fill="#5E8C4A" />
              <line
                x1={-13}
                y1={26}
                x2={13}
                y2={-26}
                stroke="#F5EBD0"
                strokeWidth="2.5"
              />
              <text x={20} y={-24} fill="#F5EBD0" fontSize="12" fontWeight="bold">
                N
              </text>
            </g>
            <text
              x={terraX}
              y={terraY + 42}
              textAnchor="middle"
              fill="#F5EBD0"
              fontSize="14"
              fontWeight="bold"
            >
              Terra
            </text>
          </svg>
          <p className="mt-1 text-center text-xs leading-relaxed text-[#C9B98F]">
            Fora de escala. O eixo mantém a mesma inclinação o ano inteiro; é
            a posição na órbita que decide qual hemisfério recebe mais luz. Os
            pontos dourados são equinócios e solstícios.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-3 rounded-2xl border border-[#E5E3DC] bg-[#FBFAF6] p-4 dark:border-[#323B36] dark:bg-[#171C19]">
          <p className="text-center">
            <span className="block font-serif text-[20px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
              {estacao}
            </span>
            <span className="mt-0.5 block text-sm text-[#52564E] dark:text-[#C2C7C0]">
              Por volta de {dataAprox} · marco mais próximo: {marco.nome.toLowerCase()} (
              {marco.data})
            </span>
          </p>
          <dl className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-[#E5E3DC] p-3 dark:border-[#323B36]">
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8A6D2F] dark:text-[#DFB85C]">
                Dia em Jerusalém
              </dt>
              <dd className="mt-1 font-serif text-[22px] font-semibold tabular-nums text-[#1D2618] dark:text-[#F0EDE4]">
                {formatarHoras(diaJerusalem)}
              </dd>
            </div>
            <div className="rounded-xl border border-[#E5E3DC] p-3 dark:border-[#323B36]">
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8A6D2F] dark:text-[#DFB85C]">
                Declinação do Sol
              </dt>
              <dd className="mt-1 font-serif text-[22px] font-semibold tabular-nums text-[#1D2618] dark:text-[#F0EDE4]">
                {declinacao.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}°
              </dd>
            </div>
          </dl>
          <p className="text-center text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
            Em Jerusalém (latitude 31,78° norte), o dia varia de cerca de 10h
            no solstício de inverno a cerca de 14h no de verão — amplitude que
            o agricultor antigo sentia no corpo, sem precisar de relógio.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <ControlesAnimacao rotulo="Animação da translação da Terra" animacao={animacao} />
        <label className="block">
          <span className="text-sm font-bold text-[#3E463B] dark:text-[#D5DAD2]">
            Percorra o ano
          </span>
          <input
            type="range"
            min={0}
            max={364}
            step={1}
            value={Math.floor(dia)}
            onChange={(e) => setDia(Number(e.target.value))}
            aria-label="Dia do ano"
            className="mt-1 w-full accent-[#C69B3A]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ir direto a um marco do ano">
          {MARCOS_ANO.map((item) => (
            <button
              key={item.nome}
              type="button"
              onClick={() => setDia(item.dia)}
              aria-pressed={Math.abs(dia - item.dia) < 1}
              className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                Math.abs(dia - item.dia) < 1
                  ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                  : 'border-[#A6843E]/60 text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]'
              }`}
            >
              {item.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Subtitulo>O que o antigo Israel observava</Subtitulo>
          <P>
            A Torá não nomeia equinócio nem solstício. O ano dela é marcado
            pelo que se vê no campo: a cevada madura (aviv) abre o primeiro
            mês; as chuvas temporãs e serôdias regam a semeadura e o grão; a
            colheita do trigo, a vindima e a colheita das azeitonas fecham o
            ciclo. Gênesis 8:22 resume o ritmo em pares — semeadura e
            colheita, frio e calor, verão e inverno, dia e noite — sem parar
            enquanto a Terra durar.
          </P>
          <Refs
            hostBridge={hostBridge}
            contexto="Laboratório astronômico — estações"
            referencias={[
              r('gen', 'Gênesis', 8, 22, 'Gênesis 8:22'),
              r('deu', 'Deuteronômio', 11, 14, 'Deuteronômio 11:14'),
              r('joe', 'Joel', 2, 23, 'Joel 2:23'),
              r('sal', 'Salmos', 74, 17, 'Salmo 74:17'),
            ]}
          />
        </div>
        <div className="space-y-2">
          <Subtitulo>Calendário astronômico × observação antiga</Subtitulo>
          <P>
            Equinócio e solstício são marcos geométricos precisos do
            calendário astronômico moderno. Usá-los para explicar por que a
            Páscoa fica na primavera é uma reconstrução razoável — o mês
            intercalar mantinha as festas na estação certa —, mas não é uma
            regra escrita na Torá. Esta revista mostra os dois planos sem
            fundi-los: a geometria do céu e a leitura que Israel fazia do
            campo.
          </P>
          <SeloEvidencia nivel={4} />
          <P>
            Ligar a intercalação ao equinócio é interpretação acadêmica
            declarada; os sinais agrícolas são o que as fontes antigas
            mencionam.
          </P>
        </div>
      </div>

      <CaixaMetodo titulo="Método e limite destes números">
        <p>
          Declinação e duração do dia são calculadas por fórmula média
          (inclinação de 23,44°, órbita circular), sem refração atmosférica
          nem altitude do lugar: servem para comparar estações, com erro de
          poucos minutos. As datas de equinócios e solstícios variam de ano
          para ano dentro de cerca de um dia.
        </p>
      </CaixaMetodo>
    </Secao>
  );
}

const ANO_AGRICOLA = [
  { mes: '1 · Nisã (Abibe)', gregoriano: 'mar–abr', campo: 'Cevada madura (aviv); começa a colheita da cevada', chuva: 'Chuvas serôdias terminando', festa: 'Páscoa e Ázimos' },
  { mes: '2 · Iyar', gregoriano: 'abr–mai', campo: 'Colheita da cevada; trigo amadurecendo', chuva: 'Seca começando', festa: 'Contagem do Ômer' },
  { mes: '3 · Sivã', gregoriano: 'mai–jun', campo: 'Colheita do trigo', chuva: 'Estação seca', festa: 'Pentecostes (Semanas)' },
  { mes: '4 · Tamuz', gregoriano: 'jun–jul', campo: 'Frutos de verão; uvas amadurecendo', chuva: 'Seco e quente', festa: '—' },
  { mes: '5 · Abe (Av)', gregoriano: 'jul–ago', campo: 'Uvas, figos e romãs', chuva: 'Seco e quente', festa: '—' },
  { mes: '6 · Elul', gregoriano: 'ago–set', campo: 'Vindima; tâmaras e figos', chuva: 'Seco, refrescando', festa: 'Preparação do sétimo mês' },
  { mes: '7 · Tisri (Etanim)', gregoriano: 'set–out', campo: 'Colheita das azeitonas; fim da colheita', chuva: 'Primeiras chuvas (temporãs)', festa: 'Trombetas, Expiação e Tabernáculos' },
  { mes: '8 · Marchesvã', gregoriano: 'out–nov', campo: 'Aração e semeadura do grão', chuva: 'Chuvas de outono', festa: '—' },
  { mes: '9 · Quisleu', gregoriano: 'nov–dez', campo: 'Grão germinando; azeitonas tardias', chuva: 'Chuvas de inverno', festa: '—' },
  { mes: '10 · Tebete', gregoriano: 'dez–jan', campo: 'Crescimento lento no frio', chuva: 'Chuvas mais fortes', festa: '—' },
  { mes: '11 · Sebate', gregoriano: 'jan–fev', campo: 'Amendoeira floresce; grão verde', chuva: 'Chuvas de inverno', festa: '—' },
  { mes: '12 · Adar', gregoriano: 'fev–mar', campo: 'Cevada em espiga; pastos verdes', chuva: 'Últimas chuvas', festa: 'Avaliação do ano: intercalar ou não' },
];

function Agricultura({ hostBridge }: { hostBridge: CalendarHostBridge }) {
  return (
    <Secao id="tempos-lab-agricultura" numero="04" titulo="Ciclos celestes e o ano agrícola">
      <P>
        As três grandes festas de peregrinação são também festas de colheita:
        Ázimos na cevada, Semanas no trigo, Tabernáculos no fim da colheita
        das azeitonas e da vindima. O calendário lunar marcava o dia; o ciclo
        do Sol e das chuvas marcava a estação; e o mês intercalar costurava
        os dois para a festa não sair da sua colheita.
      </P>

      <Figura
        src={IMG_AGRICOLA}
        alt="Paisagem agrícola antiga com cevada dourada, vinhedo, oliveiras, chuva de inverno de um lado e céu seco de verão do outro"
        legenda="Chuva e seca, cevada, vinha e oliveira — ilustração do ano agrícola de Israel."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ANO_AGRICOLA.map((linha) => (
          <article
            key={linha.mes}
            className="rounded-2xl border border-[#E5E3DC] bg-[#FBFAF6] p-4 dark:border-[#323B36] dark:bg-[#171C19]"
          >
            <p className="flex items-baseline justify-between gap-2">
              <span className="font-serif text-[17px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                {linha.mes}
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-[#8A6D2F] dark:text-[#DFB85C]">
                {linha.gregoriano}
              </span>
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
              {linha.campo}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
              {linha.chuva}
            </p>
            <p className="mt-2 border-t border-[#E5E3DC] pt-2 text-sm font-bold text-[#8A6D2F] dark:border-[#323B36] dark:text-[#DFB85C]">
              {linha.festa}
            </p>
          </article>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
        Correspondência gregoriana aproximada e móvel: num calendário
        lunissolar, o mesmo mês hebraico anda algumas semanas de um ano para
        outro. Os trabalhos do campo variam com altitude e região — costa,
        montanhas e vale do Jordão não colhem no mesmo dia.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Subtitulo>O calendário de Gezer</Subtitulo>
          <P>
            Uma tabuinha de calcário achada em Gezer lista o ano agrícola mês a
            mês — colheita, semeadura, linho, cevada, vindima, frutos de verão
            — sem nomes de meses nem festas. É o retrato mais antigo que temos
            do ano do agricultor na terra, e a datação exata da peça é
            debatida. Ela confirma o ritmo do campo; não prova, sozinha, como
            o calendário das festas era calculado.
          </P>
          <SeloEvidencia nivel={4} />
        </div>
        <div className="space-y-2">
          <Subtitulo>A Lua manda na colheita?</Subtitulo>
          <P>
            Não há evidência científica de que a fase da Lua determine a
            produtividade das culturas. O que decide a colheita é chuva na hora
            certa, temperatura, solo, semente e trabalho. A Lua entrava no
            calendário como relógio dos meses e das festas — e a Lua cheia
            ajudava a enxergar à noite —, não como causa do crescimento da
            planta. Separar relógio de causa é parte do rigor desta revista.
          </P>
          <Refs
            hostBridge={hostBridge}
            contexto="Laboratório astronômico — ano agrícola"
            referencias={[
              r('exo', 'Êxodo', 23, 16, 'Êxodo 23:16'),
              r('deu', 'Deuteronômio', 16, 9, 'Deuteronômio 16:9'),
              r('lev', 'Levítico', 23, 39, 'Levítico 23:39'),
              r('rut', 'Rute', 1, 22, 'Rute 1:22'),
            ]}
          />
        </div>
      </div>

      <Conexao nivel={1}>
        Êxodo 23:16 chama Tabernáculos de “festa da colheita, no fim do ano,
        quando recolheres do campo o fruto do teu trabalho”: a ligação entre
        festa e agricultura está declarada no próprio texto, não é leitura
        posterior.
      </Conexao>
    </Secao>
  );
}

const MESES_SIMULADOR = [
  { ordem: 1, nome: 'Nisã (Abibe)', intl: ['Nisan'] },
  { ordem: 2, nome: 'Iyar', intl: ['Iyar'] },
  { ordem: 3, nome: 'Sivã', intl: ['Sivan'] },
  { ordem: 4, nome: 'Tamuz', intl: ['Tammuz'] },
  { ordem: 5, nome: 'Abe (Av)', intl: ['Av'] },
  { ordem: 6, nome: 'Elul', intl: ['Elul'] },
  { ordem: 7, nome: 'Tisri (Etanim)', intl: ['Tishri'] },
  { ordem: 8, nome: 'Marchesvã', intl: ['Heshvan'] },
  { ordem: 9, nome: 'Quisleu', intl: ['Kislev'] },
  { ordem: 10, nome: 'Tebete', intl: ['Tevet'] },
  { ordem: 11, nome: 'Sebate', intl: ['Shevat'] },
  { ordem: 12, nome: 'Adar', intl: ['Adar', 'Adar I'] },
  { ordem: 13, nome: 'Adar II (ano intercalar)', intl: ['Adar II'] },
];

const FESTAS_DO_MES: Record<number, Record<number, string>> = {
  1: {
    14: 'Páscoa',
    15: 'Ázimos · 1º dia',
    16: 'Primícias (data debatida)',
    21: 'Ázimos · 7º dia',
  },
  3: { 6: 'Pentecostes (Semanas)' },
  7: {
    1: 'Trombetas',
    10: 'Dia da Expiação',
    15: 'Tabernáculos · 1º dia',
    21: 'Tabernáculos · 7º dia',
    22: 'Oitavo dia solene',
  },
};

interface DiaSimulado {
  diaHebraico: number;
  data: Date;
  idadeLua: number;
  festa?: string;
}

function partesHebraicas(data: Date): { dia: number; mes: string; ano: number } | null {
  try {
    const partes = new Intl.DateTimeFormat('en-u-ca-hebrew', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).formatToParts(data);
    const pegar = (tipo: string) =>
      partes.find((parte) => parte.type === tipo)?.value ?? '';
    return {
      dia: Number(pegar('day')),
      mes: pegar('month'),
      ano: Number(pegar('year')),
    };
  } catch {
    return null;
  }
}

function simularMes(anoGregoriano: number, ordem: number): {
  dias: DiaSimulado[];
  anoHebraico: number;
  nomeIntl: string;
} | null {
  const mes = MESES_SIMULADOR.find((item) => item.ordem === ordem);
  if (!mes) return null;
  // Procura o dia 1 do mês hebraico dentro do ano gregoriano escolhido.
  let inicio: Date | null = null;
  let anoHebraico = 0;
  let nomeIntl = '';
  for (let i = 0; i < 366; i += 1) {
    const data = new Date(Date.UTC(anoGregoriano, 0, 1) + i * 86400000);
    if (data.getUTCFullYear() !== anoGregoriano) break;
    const partes = partesHebraicas(data);
    if (!partes) return null;
    if (partes.dia === 1 && mes.intl.includes(partes.mes)) {
      inicio = data;
      anoHebraico = partes.ano;
      nomeIntl = partes.mes;
      break;
    }
  }
  if (!inicio) return null;
  const dias: DiaSimulado[] = [];
  for (let i = 0; i < 31; i += 1) {
    const data = new Date(inicio.getTime() + i * 86400000);
    const partes = partesHebraicas(data);
    if (!partes || partes.mes !== nomeIntl || partes.ano !== anoHebraico) break;
    dias.push({
      diaHebraico: partes.dia,
      data,
      idadeLua: idadeDaLua(data),
      festa: FESTAS_DO_MES[ordem]?.[partes.dia],
    });
  }
  return { dias, anoHebraico, nomeIntl };
}

function Simulador({ hostBridge }: { hostBridge: CalendarHostBridge }) {
  const anoAtual = new Date().getFullYear();
  const [ano, setAno] = usePersistedState<number>(
    'dalet-tempos-lab-simulador-ano-v1',
    anoAtual,
    (valor) =>
      typeof valor === 'number' && valor >= 1900 && valor <= 2100
        ? valor
        : undefined,
  );
  const [ordem, setOrdem] = usePersistedState<number>(
    'dalet-tempos-lab-simulador-mes-v1',
    1,
    (valor) =>
      typeof valor === 'number' && valor >= 1 && valor <= 13
        ? valor
        : undefined,
  );
  const resultado = useMemo(() => simularMes(ano, ordem), [ano, ordem]);
  const mes = MESES_SIMULADOR.find((item) => item.ordem === ordem);
  const botaoAno =
    'flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#C69B3A]/70 text-base font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]';

  return (
    <Secao id="tempos-lab-simulador" numero="05" titulo="Simulador do calendário lunissolar">
      <P>
        Escolha um ano gregoriano e um mês hebraico e veja o mês inteiro:
        cada dia com a data gregoriana correspondente, a fase média da Lua e
        as festas assinaladas. Repare no desenho do calendário: o mês começa
        perto da Lua nova, a festa do meio do mês cai perto da Lua cheia, e
        os meses têm 29 ou 30 dias.
      </P>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <span className="text-sm font-bold text-[#3E463B] dark:text-[#D5DAD2]">
            Ano gregoriano
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAno((atual) => Math.max(1900, atual - 1))}
              aria-label="Ano anterior"
              className={botaoAno}
            >
              −
            </button>
            <input
              type="number"
              min={1900}
              max={2100}
              value={ano}
              onChange={(e) => {
                const valor = Number(e.target.value);
                if (valor >= 1900 && valor <= 2100) setAno(valor);
              }}
              aria-label="Ano gregoriano entre 1900 e 2100"
              className="min-h-[44px] w-24 rounded-full border border-[#C69B3A]/60 bg-transparent px-3 text-center text-base font-bold tabular-nums text-[#1D2618] focus:border-[#C69B3A] focus:outline-none dark:text-[#F0EDE4]"
            />
            <button
              type="button"
              onClick={() => setAno((atual) => Math.min(2100, atual + 1))}
              aria-label="Ano seguinte"
              className={botaoAno}
            >
              +
            </button>
          </div>
        </div>
        <label className="block">
          <span className="text-sm font-bold text-[#3E463B] dark:text-[#D5DAD2]">
            Mês hebraico
          </span>
          <select
            value={ordem}
            onChange={(e) => setOrdem(Number(e.target.value))}
            className="mt-1 min-h-[44px] cursor-pointer rounded-full border border-[#C69B3A]/60 bg-transparent px-3.5 text-sm font-bold text-[#1D2618] focus:border-[#C69B3A] focus:outline-none dark:bg-[#1D2320] dark:text-[#F0EDE4]"
          >
            {MESES_SIMULADOR.map((item) => (
              <option key={item.ordem} value={item.ordem}>
                {item.ordem} · {item.nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      {resultado && mes ? (
        <div className="space-y-3">
          <p className="font-serif text-[20px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
            {mes.nome} de {resultado.anoHebraico} — {resultado.dias.length} dias, de{' '}
            {resultado.dias[0].data.toLocaleDateString('pt-BR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            })}{' '}
            a{' '}
            {resultado.dias[resultado.dias.length - 1].data.toLocaleDateString(
              'pt-BR',
              { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' },
            )}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
            {resultado.dias.map((dia) => (
              <div
                key={dia.diaHebraico}
                className={`rounded-xl border p-2.5 text-center ${
                  dia.festa
                    ? 'border-[#C69B3A] bg-[#FFF3D6] dark:bg-[#2A2110]'
                    : 'border-[#E5E3DC] bg-[#FBFAF6] dark:border-[#323B36] dark:bg-[#171C19]'
                }`}
              >
                <div className="mx-auto h-9 w-9">
                  <DiscoLua
                    idadeDias={dia.idadeLua}
                    raio={16}
                    hemisferioSul
                    rotulo={`${nomeDaFase(dia.idadeLua)}, ${Math.round(iluminacao(dia.idadeLua) * 100)}% iluminada`}
                  />
                </div>
                <p className="mt-1 font-serif text-[17px] font-semibold tabular-nums text-[#1D2618] dark:text-[#F0EDE4]">
                  {dia.diaHebraico}
                </p>
                <p className="text-[11px] tabular-nums text-[#52564E] dark:text-[#C2C7C0]">
                  {dia.data.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    timeZone: 'UTC',
                  })}
                </p>
                {dia.festa ? (
                  <p className="mt-1 text-[11px] font-bold leading-tight text-[#8A6D2F] dark:text-[#DFB85C]">
                    {dia.festa}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <CaixaMetodo titulo="Este mês não ocorre neste ano">
          <p>
            {ordem === 13
              ? `Em ${ano} não há Adar II: o ano hebraico correspondente não é intercalar, e Adar aparece uma vez só. Experimente outro ano — são 7 anos intercalares em cada ciclo de 19.`
              : 'O navegador não conseguiu calcular este mês. Experimente outro ano ou outro mês.'}
          </p>
        </CaixaMetodo>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <CaixaMetodo titulo="Método declarado">
          <p>
            As datas hebraicas vêm do calendário calculado rabínico embutido
            no navegador (regras fixas de molad e adiamentos), convertido dia
            a dia no aparelho, sem baixar nada. A fase de cada dia é a idade
            média da Lua pelo ciclo sinódico de 29,53 dias, contada de uma
            conjunção conhecida — aproximação de horas, não efeméride.
          </p>
        </CaixaMetodo>
        <CaixaMetodo titulo="Limites honestos">
          <p>
            Este é o calendário calculado moderno, não o observacional do
            Segundo Templo: projetá-lo para a época de Jesus dá uma
            aproximação, não a data provada de uma Páscoa antiga. O dia
            hebraico começa ao pôr do sol da véspera; aqui cada dia é casado
            com o dia civil gregoriano correspondente. Primícias e Pentecostes
            seguem a contagem rabínica (16 de Nisã e 6 de Sivã); a contagem
            saduceia, a partir do sábado semanal, é debatida e será tratada na
            publicação das festas.
          </p>
        </CaixaMetodo>
      </div>

      <Refs
        hostBridge={hostBridge}
        contexto="Laboratório astronômico — simulador lunissolar"
        referencias={[
          r('lev', 'Levítico', 23, 5, 'Levítico 23:5'),
          r('lev', 'Levítico', 23, 24, 'Levítico 23:24'),
          r('sal', 'Salmos', 81, 3, 'Salmo 81:3'),
        ]}
      />
      <Conexao nivel={2}>
        O Salmo 81:3 junta os dois relógios num verso só — “tocai a trombeta
        na lua nova, na lua cheia, no dia da nossa festa” —, alusão
        identificável ao ritmo que o simulador desenha: mês aberto na Lua
        nova, festa grande na Lua cheia.
      </Conexao>
    </Secao>
  );
}

export function LaboratorioAstronomico({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  return (
    <div className="space-y-5">
      <CicloLunar hostBridge={hostBridge} />
      <LuaNova hostBridge={hostBridge} />
      <Estacoes hostBridge={hostBridge} />
      <Agricultura hostBridge={hostBridge} />
      <Simulador hostBridge={hostBridge} />
    </div>
  );
}
