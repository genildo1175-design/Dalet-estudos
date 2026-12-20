import { useState } from 'react';
import type { TabernacleHostBridge } from './contracts';
import IMG_COMPLEXO from '../../assets/images/tabernaculo/herodes-complexo-aereo.webp';
import IMG_OLIVEIRAS from '../../assets/images/tabernaculo/herodes-monte-oliveiras.webp';
import IMG_JESUS from '../../assets/images/tabernaculo/jesus-no-templo.webp';

/**
 * DALET | SANTUÁRIO, lote 5 (19 dez 2026): publicação Templo
 * de Herodes, a de maior profundidade visual. Imagens próprias
 * no padrão escuro/dourado seguindo a disposição das
 * referências enviadas por Genildo — átrios, portas, câmaras,
 * pórticos e vista aérea — sem copiar arte nem textos; os
 * textos em inglês das referências viraram conteúdo em
 * português reescrito nas etiquetas clicáveis. Texto bíblico
 * primário, Josefo em domínio público e arqueologia com grau
 * de certeza, selo curto separando as fontes, referência
 * clicável na janela flutuante já existente. Planta, fichas,
 * comparação e histórico já existem e não se duplicam. Sem
 * tocar no core.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

type Selo = 'Texto bíblico' | 'Fonte histórica' | 'Arqueologia' | 'Tradição' | 'Interpretação' | 'Texto + fonte histórica';

function Ref({ hostBridge, referencia, contexto }: {
  hostBridge: TabernacleHostBridge;
  referencia: Referencia;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() => hostBridge.openVerseInReader({
        bookId: referencia.bookId, bookName: referencia.bookName,
        chapter: referencia.chapter, verse: referencia.verse, elementName: contexto,
      })}
      className="rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

function SeloFonte({ selo }: { selo: Selo }) {
  return (
    <span className="rounded-full bg-[#FFF3D6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]">
      {selo}
    </span>
  );
}

function Figura({ src, alt, legenda }: { src: string; alt: string; legenda: string }) {
  return (
    <figure className="min-w-0">
      <img src={src} alt={alt} width={960} height={540} loading="lazy" decoding="async"
        className="aspect-video w-full rounded-2xl object-cover" />
      <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">{legenda}</figcaption>
    </figure>
  );
}

interface Parte {
  id: string;
  nome: string;
  x: number;
  y: number;
  explicacao: string;
  selo: Selo;
  referencia?: Referencia;
}

const PARTES: Parte[] = [
  {
    id: 'santuario', nome: 'Santuário', x: 13, y: 64, selo: 'Fonte histórica',
    explicacao: 'O edifício sagrado ficava no ponto mais alto e mais a oeste da esplanada, porque a santidade crescia na direção do pôr do sol. Josefo descreve a fachada com cerca de 45 metros de altura e largura, coberta de ouro que ofuscava quem olhava de longe. Dentro, três espaços em sequência: o pórtico de entrada, o Lugar Santo — com candelabro, mesa dos pães e altar do incenso — e o Santo dos Santos, vazio desde a perda da arca, onde só o sumo sacerdote entrava uma vez por ano.',
    referencia: { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 9, rotulo: 'Lucas 1:9' },
  },
  {
    id: 'altar', nome: 'Átrio dos sacerdotes e altar', x: 43, y: 56, selo: 'Fonte histórica',
    explicacao: 'Diante do santuário ficava o átrio dos sacerdotes, fechado a leigos. Ali estava o grande altar dos holocaustos, de pedra não lavrada, com cerca de 14 metros de lado, anéis e mesas para preparar os animais e a grande bacia de água para as abluções. Era o coração do culto diário: cordeiro da manhã e da tarde, ofertas do povo e o sangue aspergido na base do altar.',
    referencia: { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 11, rotulo: 'Lucas 1:11' },
  },
  {
    id: 'nicanor', nome: 'Porta de Nicanor', x: 57, y: 36, selo: 'Fonte histórica',
    explicacao: 'Quinze degraus semicirculares subiam do átrio das mulheres até a porta de Nicanor, de bronze de Corinto que brilhava mais que ouro, segundo Josefo. Por ela passavam os homens de Israel ao átrio interior; as mulheres não passavam daqui, salvo para apresentar oferta. É provavelmente esta, ou a porta oriental do átrio das mulheres, a “Porta Formosa” de Atos 3 — a identificação é debatida e se declara como tal.',
    referencia: { bookId: 'ato', bookName: 'Atos', chapter: 3, verse: 2, rotulo: 'Atos 3:2' },
  },
  {
    id: 'mulheres', nome: 'Átrio das mulheres', x: 71, y: 47, selo: 'Fonte histórica',
    explicacao: 'O átrio das mulheres era o espaço interior mais amplo acessível a todo o povo de Israel, homens e mulheres juntos; daqui em diante, só homens. Tinha galerias reservadas às mulheres e treze cofres em forma de trombeta para as ofertas — foi diante de um deles que Jesus viu a viúva lançar suas duas moedas. A entrada principal vinha do leste, pela porta chamada Formosa.',
    referencia: { bookId: 'mar', bookName: 'Marcos', chapter: 12, verse: 41, rotulo: 'Marcos 12:41' },
  },
  {
    id: 'camaras', nome: 'Câmaras dos cantos', x: 63, y: 66, selo: 'Fonte histórica',
    explicacao: 'Nos quatro cantos do átrio das mulheres havia câmaras sem cobertura, cada uma com função própria: a dos leprosos curados, para o exame de purificação; a da lenha, onde se separava a madeira sadia para o altar; a dos óleos, para azeite e vinho das ofertas; e a dos nazireus, onde cortavam o cabelo ao fim do voto e cozinhavam a oferta pacífica.',
    referencia: { bookId: 'ato', bookName: 'Atos', chapter: 21, verse: 26, rotulo: 'Atos 21:26' },
  },
  {
    id: 'gentios', nome: 'Átrio dos gentios', x: 85, y: 72, selo: 'Texto + fonte histórica',
    explicacao: 'O átrio mais externo e menos santo cercava todo o complexo: qualquer pessoa podia entrar, inclusive estrangeiros — daí o nome. Era também o lugar do comércio que servia ao culto: cambistas trocavam moeda e vendedores ofereciam animais e pombas para os sacrifícios. Jesus chamou esse mercado de “covil de ladrões” ao purificar o templo, citando Isaías e Jeremias.',
    referencia: { bookId: 'mat', bookName: 'Mateus', chapter: 21, verse: 13, rotulo: 'Mateus 21:13' },
  },
  {
    id: 'portico-salomao', nome: 'Pórtico de Salomão', x: 87, y: 42, selo: 'Texto bíblico',
    explicacao: 'Ao redor da esplanada corriam pórticos de colunas cobertos de madeira de cedro, lugares de ensino e reunião. O do lado oriental guardava o nome de Salomão e era o ponto de encontro dos primeiros discípulos depois da ressurreição: ali Pedro pregou após a cura do coxo, e ali a comunidade se reunia.',
    referencia: { bookId: 'joa', bookName: 'João', chapter: 10, verse: 23, rotulo: 'João 10:23' },
  },
  {
    id: 'portico-real', nome: 'Pórtico Real', x: 68, y: 86, selo: 'Fonte histórica',
    explicacao: 'O pórtico do lado sul, chamado Real, era o mais imponente: quatro fileiras de colunas coríntias de pedra branca, altura de edifício de vários andares, obra de Herodes comparada por Josefo às maravilhas do mundo. Sob ele funcionavam o comércio e as discussões públicas; foi talvez do seu pináculo, sobre o vale do Cedrom, que o tentador mostrou a Jesus os reinos do mundo.',
    referencia: { bookId: 'mat', bookName: 'Mateus', chapter: 4, verse: 5, rotulo: 'Mateus 4:5' },
  },
];

interface Secao {
  id: string;
  titulo: string;
  selo: Selo;
  paragrafos: string[];
  referencias: Referencia[];
}

const SECOES: Secao[] = [
  {
    id: 'santuario-herodes-arquitetura',
    titulo: 'Arquitetura geral: a montanha aplanada',
    selo: 'Texto + fonte histórica',
    paragrafos: [
      'Herodes, o Grande, começou a ampliação cerca de 20 a.C. com uma promessa calculada: o povo temia que ele demolisse o templo de Zorobabel e não reconstruísse; ele preparou antes todo o material e jurou não tocar no santuário até ter tudo pronto. O resultado não foi um templo novo no sentido religioso — era a mesma casa, imensamente ampliada — mas uma obra de engenharia: para criar a esplanada, Herodes dobrou a área do monte, levantando muros de contenção gigantescos e enchendo o espaço entre eles. A plataforma final media cerca de 480 metros de norte a sul e até 300 de leste a oeste, uma das maiores praças sagradas do mundo antigo, capaz de reunir multidões nas festas.',
      'Ao redor corriam pórticos de colunas; no centro elevado, os átrios internos subiam em degraus na direção oeste até o santuário de mármore branco e ouro. Escadarias monumentais ligavam a esplanada às ruas da cidade pelo sul e pelo oeste, e pontes e viadutos cruzavam o vale do Tiropeão. A obra do santuário em si levou cerca de um ano e meio, segundo Josefo; pátios e pórticos, oito anos; mas os acabamentos continuaram por décadas — no tempo de Jesus, os judeus diziam: “Em quarenta e seis anos foi edificado este templo”. A construção só terminou de vez por volta de 62–64 d.C., poucos anos antes da destruição.',
    ],
    referencias: [
      { bookId: 'joa', bookName: 'João', chapter: 2, verse: 20, rotulo: 'João 2:20' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 24, verse: 1, rotulo: 'Mateus 24:1' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 21, verse: 5, rotulo: 'Lucas 21:5' },
    ],
  },
  {
    id: 'santuario-herodes-acessos',
    titulo: 'Divisões e acessos: quem podia entrar onde',
    selo: 'Texto + fonte histórica',
    paragrafos: [
      'O complexo era uma geografia da santidade: quanto mais a oeste e mais alto, mais restrito. No átrio dos gentios entrava qualquer pessoa. Um parapeito de pedra, o soreg, marcava o limite: inscrições em grego e latim avisavam que o estrangeiro que passasse dali seria responsável pela própria morte — uma dessas pedras foi encontrada pela arqueologia e hoje está em museu, confirmação material do relato. Foi a acusação de ter levado um gentio além desse limite que quase custou a vida de Paulo em Jerusalém.',
      'Passado o soreg, o átrio das mulheres recebia homens e mulheres de Israel; os quinze degraus levavam os homens ao átrio de Israel; daí, só sacerdotes no átrio deles, ao redor do altar; no Lugar Santo, sacerdotes em serviço; no Santo dos Santos, apenas o sumo sacerdote, uma vez por ano, no Dia da Expiação. Impureza ritual também barrava o caminho em cada nível. O quadro abaixo resume os acessos; as descrições vêm de Josefo e da tradição rabínica posterior, lidas com o cuidado de quem sabe que nem tudo se aplica igualmente a cada década.',
    ],
    referencias: [
      { bookId: 'ato', bookName: 'Atos', chapter: 21, verse: 28, rotulo: 'Atos 21:28' },
      { bookId: 'efe', bookName: 'Efésios', chapter: 2, verse: 14, rotulo: 'Efésios 2:14' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 18, verse: 10, rotulo: 'Lucas 18:10' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 7, rotulo: 'Hebreus 9:7' },
    ],
  },
  {
    id: 'santuario-herodes-portas',
    titulo: 'Portas históricas',
    selo: 'Texto + fonte histórica',
    paragrafos: [
      'Josefo conta dez portas nos átrios internos: quatro ao norte, quatro ao sul, uma a leste e a grande porta do santuário. Do complexo externo, portas monumentais abriam pelo sul — as portas de Hulda, duplas e triplas, por onde a multidão subia das ruas — e pelo oeste, ligadas à cidade alta por pontes. A “Porta Formosa” de Atos 3, onde o coxo pedia esmola e foi curado, é identificada por uns com a porta de Nicanor, de bronze coríntio, e por outros com a porta oriental do átrio das mulheres; o texto não resolve, e a discussão se declara.',
      'A porta oriental da esplanada, hoje chamada Porta Dourada ou Porta da Misericórdia, é construção posterior, de época bizantina ou do início do período islâmico, sobre o traçado de uma porta antiga. Está murada há séculos — o fechamento é atribuído às autoridades otomanas no século XVI, por razões de defesa e de política da cidade. Tradições judaicas, cristãs e islâmicas ligam a porta ao Messias e ao juízo, a partir de Ezequiel 44 e Zacarias 14; são tradições religiosas respeitáveis, mas não fato arqueológico comprovado, e afirmar que foi fechada para impedir a entrada do Messias vai além do que as fontes permitem.',
    ],
    referencias: [
      { bookId: 'ato', bookName: 'Atos', chapter: 3, verse: 2, rotulo: 'Atos 3:2' },
      { bookId: 'eze', bookName: 'Ezequiel', chapter: 44, verse: 2, rotulo: 'Ezequiel 44:2' },
      { bookId: 'zac', bookName: 'Zacarias', chapter: 14, verse: 4, rotulo: 'Zacarias 14:4' },
      { bookId: 'joa', bookName: 'João', chapter: 5, verse: 2, rotulo: 'João 5:2' },
    ],
  },
  {
    id: 'santuario-herodes-pedras',
    titulo: 'Pedras e construção: as pedras magníficas',
    selo: 'Arqueologia',
    paragrafos: [
      '“Mestre, olha que pedras e que edifícios!” — a admiração do discípulo em Lucas 21 tinha fundamento material. Os muros de contenção foram levantados com blocos de calcário lavrado, muitos com vários metros de comprimento e dezenas de toneladas; o maior bloco conhecido no muro ocidental passa de 13 metros e é estimado em centenas de toneladas, movido sem guindastes modernos, por rampas, rolos e alavancas. As faces externas tinham moldura rebaixada, a cantaria típica herodiana que a arqueologia reconhece em toda a região.',
      'Por cima da pedra, o revestimento era luxo: mármore branco que de longe parecia neve, ouro nas fachadas e nas portas, cedro nos tetos dos pórticos e o grande cacho de uvas de ouro sobre a entrada do santuário, oferta votiva descrita por Josefo. A resposta de Jesus à admiração dos discípulos foi uma profecia de demolição total — “não ficará pedra sobre pedra” — cumprida no cerco romano de 70 d.C., quando o templo ardeu e a esplanada foi desmantelada; os muros de contenção, por serem fundação e não edifício, são o que restou de pé.',
    ],
    referencias: [
      { bookId: 'luc', bookName: 'Lucas', chapter: 21, verse: 6, rotulo: 'Lucas 21:6' },
      { bookId: 'mar', bookName: 'Marcos', chapter: 13, verse: 2, rotulo: 'Marcos 13:2' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 24, verse: 2, rotulo: 'Mateus 24:2' },
    ],
  },
  {
    id: 'santuario-herodes-oliveiras',
    titulo: 'Vista do Monte das Oliveiras',
    selo: 'Texto bíblico',
    paragrafos: [
      'Do Monte das Oliveiras, a leste, via-se a fachada oriental inteira: o muro de contenção subindo do vale do Cedrom, o pórtico de Salomão ao longo da borda, os átrios em degraus e o santuário branco e dourado dominando a cidade. Era o cartão-postal de Jerusalém para quem chegava de Betânia e Jericó, e o cenário de vários momentos decisivos: a entrada de Jesus montado num jumentinho, com a cidade à vista; o choro sobre Jerusalém; e, sentado no monte defronte do templo, o discurso sobre a destruição, respondendo à pergunta dos discípulos sobre quando aquelas pedras cairiam.',
      'A geografia explica a cena: o monte fica a cerca de um quilômetro do templo, separado pelo Cedrom, e a vista é de frente para o lado sagrado, o oriental. A reconstrução panorâmica abaixo é ilustração própria a partir dessa disposição — fachada oriental, muros, portas e cidade — não fotografia nem cópia de obra alheia; detalhes de edifícios menores são estimativa declarada.',
    ],
    referencias: [
      { bookId: 'mar', bookName: 'Marcos', chapter: 13, verse: 3, rotulo: 'Marcos 13:3' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 19, verse: 41, rotulo: 'Lucas 19:41' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 24, verse: 3, rotulo: 'Mateus 24:3' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 21, verse: 37, rotulo: 'Lucas 21:37' },
    ],
  },
  {
    id: 'santuario-herodes-jesus',
    titulo: 'Jesus e o templo',
    selo: 'Texto bíblico',
    paragrafos: [
      'A vida de Jesus começa e termina, nos evangelhos, em relação com este templo: apresentado aos quarenta dias, com Simeão e Ana no pátio; aos doze anos, entre os mestres, “nos negócios de meu Pai”; no início do ministério, purificando o átrio dos gentios das mesas dos cambistas e dizendo “destruí este templo, e em três dias o levantarei” — palavra que os evangelistas leem sobre o corpo dele. Na última semana, o templo é o palco: a purificação repetida, o ensino diário nos pórticos, as discussões com sacerdotes, escribas e saduceus, a parábola dos lavradores, a moeda do tributo, a oferta da viúva diante do tesouro e a cura dos cegos e coxos que vieram a ele ali dentro.',
      'Ao sair pela última vez, anuncia a destruição; no monte, diante dele, detalha os sinais. Em 70 d.C., durante o cerco de Tito, o santuário ardeu — Josefo, testemunha do lado romano, descreve o incêndio e o saque dos utensílios, esculpidos depois no arco de Tito em Roma. Para a fé cristã, Hebreus lê o fim do culto como sombra cumprida; para o judaísmo, a destruição inaugura séculos de luto e memória diante do muro que restou. As duas leituras se apresentam como interpretação de fé, sem apagar o fato histórico comum: o complexo de Herodes, a maior obra do seu tempo na região, durou menos de um século.',
    ],
    referencias: [
      { bookId: 'luc', bookName: 'Lucas', chapter: 2, verse: 22, rotulo: 'Lucas 2:22' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 2, verse: 46, rotulo: 'Lucas 2:46' },
      { bookId: 'joa', bookName: 'João', chapter: 2, verse: 15, rotulo: 'João 2:15' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 21, verse: 12, rotulo: 'Mateus 21:12' },
      { bookId: 'mar', bookName: 'Marcos', chapter: 12, verse: 42, rotulo: 'Marcos 12:42' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 19, verse: 45, rotulo: 'Lucas 19:45' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 10, verse: 1, rotulo: 'Hebreus 10:1' },
    ],
  },
];

const ACESSOS: { area: string; quem: string; limite: string }[] = [
  { area: 'Átrio dos gentios', quem: 'Qualquer pessoa, inclusive estrangeiros', limite: 'Comércio do culto e ensino público' },
  { area: 'Parapeito (soreg)', quem: 'Limite dos gentios', limite: 'Inscrição de aviso com pena de morte' },
  { area: 'Átrio das mulheres', quem: 'Homens e mulheres de Israel', limite: 'Galerias das mulheres; cofres das ofertas' },
  { area: 'Átrio de Israel', quem: 'Homens de Israel em estado de pureza', limite: 'Quinze degraus e porta de Nicanor' },
  { area: 'Átrio dos sacerdotes', quem: 'Sacerdotes e levitas em serviço', limite: 'Altar, abluções e preparação das ofertas' },
  { area: 'Lugar Santo', quem: 'Sacerdotes em serviço', limite: 'Candelabro, pães e incenso' },
  { area: 'Santo dos Santos', quem: 'Só o sumo sacerdote', limite: 'Uma vez por ano, no Dia da Expiação' },
];

export function TemploHerodes({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  const [parteId, setParteId] = useState<string>(PARTES[0].id);
  const parte = PARTES.find((p) => p.id === parteId) ?? PARTES[0];

  return (
    <section aria-labelledby="santuario-herodes-heading" className="space-y-8">
      <div className="border-t-2 border-[#1E241C] pt-6 dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Publicação IV · Jerusalém, 20 a.C.–70 d.C.
        </p>
        <h3 id="santuario-herodes-heading" className="mt-1 font-serif text-[28px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[36px]">
          Templo de Herodes
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          O complexo monumental do tempo de Jesus, com a maior profundidade visual da revista:
          arquitetura, átrios e acessos, portas, pedras, a vista do Monte das Oliveiras e Jesus
          no templo — texto bíblico, Josefo e arqueologia separados por selo.
        </p>
      </div>

      <div id="santuario-herodes-complexo" className="scroll-mt-20 space-y-3">
        <figure className="min-w-0">
          <div className="relative overflow-hidden rounded-2xl">
            <img src={IMG_COMPLEXO}
              alt="Vista aérea ilustrada do complexo de Herodes: santuário a oeste, altar e átrio dos sacerdotes, átrio das mulheres com câmaras nos cantos, vasto átrio dos gentios e pórticos ao redor"
              width={960} height={540} loading="lazy" decoding="async"
              className="aspect-video w-full object-cover" />
            {PARTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setParteId(p.id)}
                aria-pressed={p.id === parte.id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-bold shadow cursor-pointer sm:px-2.5 sm:text-[11px] ${
                  p.id === parte.id
                    ? 'bg-[#DFB85C] text-[#14100A]'
                    : 'bg-[#14100A]/85 text-[#F5EBD0] hover:bg-[#14100A]'
                }`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                {p.nome}
              </button>
            ))}
          </div>
          <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
            O complexo de oeste (esquerda) para leste (direita): santuário, altar, átrios e
            pórticos. Reconstrução ilustrada própria a partir da disposição descrita por Josefo;
            toque no nome de cada parte para a explicação.
          </figcaption>
        </figure>

        <div role="dialog" aria-label={parte.nome} className="rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-serif text-[20px] font-semibold text-[#F5EBD0]">{parte.nome}</h4>
            <SeloFonte selo={parte.selo} />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#E8DFC8]">{parte.explicacao}</p>
          {parte.referencia && (
            <div className="mt-3">
              <Ref hostBridge={hostBridge} referencia={parte.referencia} contexto={parte.nome} />
            </div>
          )}
        </div>
      </div>

      {SECOES.map((secao) => (
        <article key={secao.id} id={secao.id} className="scroll-mt-20 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-serif text-[22px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]">
              {secao.titulo}
            </h4>
            <SeloFonte selo={secao.selo} />
          </div>
          {secao.paragrafos.map((paragrafo) => (
            <p key={paragrafo.slice(0, 32)} className="max-w-3xl text-[15px] leading-relaxed text-[#33382F] dark:text-[#D8DCD4]">
              {paragrafo}
            </p>
          ))}
          {secao.id === 'santuario-herodes-acessos' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E5E3DC] dark:border-[#323B36]">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="bg-[#F7F3E8] dark:bg-[#242B27]">
                    <th className="px-4 py-2.5 font-bold text-[#1E241C] dark:text-[#F0EDE4]">Área, de fora para dentro</th>
                    <th className="px-4 py-2.5 font-bold text-[#1E241C] dark:text-[#F0EDE4]">Quem podia entrar</th>
                    <th className="px-4 py-2.5 font-bold text-[#1E241C] dark:text-[#F0EDE4]">Limite e função</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3DC] dark:divide-[#323B36]">
                  {ACESSOS.map((linha) => (
                    <tr key={linha.area}>
                      <td className="px-4 py-2.5 font-semibold text-[#1E241C] dark:text-[#F0EDE4]">{linha.area}</td>
                      <td className="px-4 py-2.5 text-[#52564E] dark:text-[#C2C7C0]">{linha.quem}</td>
                      <td className="px-4 py-2.5 text-[#52564E] dark:text-[#C2C7C0]">{linha.limite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {secao.id === 'santuario-herodes-oliveiras' && (
            <Figura src={IMG_OLIVEIRAS}
              alt="Jerusalém e o templo de Herodes vistos do Monte das Oliveiras ao entardecer, com oliveiras em primeiro plano e a fachada oriental do complexo"
              legenda="A fachada oriental do complexo vista do Monte das Oliveiras — reconstrução panorâmica ilustrada; edifícios menores são estimativa declarada." />
          )}
          {secao.id === 'santuario-herodes-jesus' && (
            <Figura src={IMG_JESUS}
              alt="Jesus ensinando no átrio do templo entre colunas de pedra, com ouvintes ao redor, mesas de cambistas viradas e pombas voando"
              legenda="Jesus ensinando no átrio, com as mesas dos cambistas viradas — ilustração a partir de Mateus 21 e João 2." />
          )}
          <div className="flex flex-wrap gap-2">
            {secao.referencias.map((referencia) => (
              <Ref key={referencia.rotulo} hostBridge={hostBridge} referencia={referencia} contexto={secao.titulo} />
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}
