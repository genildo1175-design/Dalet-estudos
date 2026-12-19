import IMG_LUMINARES from '../../assets/images/tempos-de-deus/quarto-dia-luminares.webp';
import IMG_CALENDARIO from '../../assets/images/tempos-de-deus/quarto-dia-calendario.webp';
import IMG_CONSUMACAO from '../../assets/images/tempos-de-deus/quarto-dia-consumacao.webp';
import { SeloEvidencia, type NivelEvidencia } from './SeloEvidencia';
import type { CalendarHostBridge } from './contracts';

/**
 * DALET | OS TEMPOS DE DEUS — Publicação I: O quarto dia
 * (19 dez 2026). Artigo completo de Gênesis 1:14–19:
 * exegese palavra por palavra, o porquê do quarto dia, os
 * luminares e o calendário bíblico, o quarto dia no restante
 * da Bíblia e Sol e Lua na consumação. Toda referência abre
 * a janela flutuante do versículo; toda conexão entre textos
 * declara a natureza e recebe o selo de evidência da revista.
 * Nem todos os textos citados tratam diretamente de
 * Gênesis 1:14 — a natureza de cada conexão diz isso.
 */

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
          Publicação I · capítulo {numero}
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

/** Conexão declarada entre textos: natureza + selo + leitura. */
function Conexao({
  natureza,
  nivel,
  children,
}: {
  natureza: string;
  nivel: NivelEvidencia;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#FFF3D6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]">
          {natureza}
        </span>
        <SeloEvidencia nivel={nivel} />
      </div>
      <P>{children}</P>
    </div>
  );
}

interface Palavra {
  hebraico: string;
  formaNoTexto: string;
  transliteracao: string;
  pronuncia: string;
  strong: string;
  significado: string;
  raiz: string;
  ocorrencias: string;
  traducoes: string;
  contexto: string;
  referencias: Referencia[];
}

const PALAVRAS: Palavra[] = [
  {
    hebraico: 'מָאוֹר',
    formaNoTexto: 'מְאֹרֹת (me’orot, plural) em Gênesis 1:14–16',
    transliteracao: 'ma’or',
    pronuncia: 'ma-OR',
    strong: 'H3974',
    significado:
      'Corpo luminoso, luminar, portador de luz; também a luz que ele emite e, no culto, a lâmpada do candelabro.',
    raiz: 'Do verbo ’or (אוֹר, H215), “brilhar, dar luz”, com o prefixo ma- que forma o nome do instrumento ou do lugar da ação: aquilo que porta a luz.',
    ocorrencias: '19 vezes em 16 versículos',
    traducoes:
      'ARC: “luminares” (Gn 1:14–16). King James e American Standard (domínio público): “lights”. Septuaginta: phōstēres, “corpos luminosos”. Vulgata: luminaria.',
    contexto:
      'É a palavra central do quarto dia — e a escolha dela é o ponto. O texto não chama os astros pelo nome comum (Sol e Lua), mas pela função: são luminares colocados por Deus, com tarefas marcadas. Fora de Gênesis 1, ma’or reaparece sobretudo no óleo e nas lâmpadas do tabernáculo (Êx 25:6; 27:20; Lv 24:2) e em poesia (Sl 74:16; Ez 32:8).',
    referencias: [
      r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
      r('gen', 'Gênesis', 1, 16, 'Gn 1:16'),
      r('exo', 'Êxodo', 27, 20, 'Êx 27:20'),
      r('sal', 'Salmos', 74, 16, 'Sl 74:16'),
    ],
  },
  {
    hebraico: 'שֶׁמֶשׁ',
    formaNoTexto: 'Não aparece em Gênesis 1:14–19',
    transliteracao: 'shemesh',
    pronuncia: 'SHE-mesh',
    strong: 'H8121',
    significado:
      'O Sol; por extensão, o nascer do sol (oriente), o pôr do sol (ocidente) e a luz do dia.',
    raiz: 'Raiz não usada no hebraico bíblico com o sentido de “brilhar” (Strong); cognatos nas línguas vizinhas nomeiam o Sol e, em alguns povos, uma divindade solar.',
    ocorrencias: '134 vezes em 127 versículos',
    traducoes:
      'ARC: “sol” — mas em Gênesis 1 a ARC traduz o que o hebraico diz: “luminar maior” (Gn 1:16), sem a palavra “sol”.',
    contexto:
      'A ausência é eloquente e muito comentada: no relato da criação, o astro que os vizinhos de Israel adoravam como deus não recebe nem o nome próprio — é “o luminar maior”, uma criatura com função. Shemesh aparece pela primeira vez em Gênesis 15:12, já na história de Abraão, marcando o pôr do sol. Que a omissão seja polêmica deliberada contra o culto solar é leitura acadêmica bem fundamentada, mas continua sendo interpretação do silêncio do texto.',
    referencias: [
      r('gen', 'Gênesis', 1, 16, 'Gn 1:16'),
      r('gen', 'Gênesis', 15, 12, 'Gn 15:12'),
      r('deu', 'Deuteronômio', 4, 19, 'Dt 4:19'),
      r('sal', 'Salmos', 19, 4, 'Sl 19:4–6'),
    ],
  },
  {
    hebraico: 'יָרֵחַ',
    formaNoTexto: 'Não aparece em Gênesis 1:14–19',
    transliteracao: 'yareach',
    pronuncia: 'ya-RE-ach',
    strong: 'H3394',
    significado: 'A Lua, sobretudo em linguagem poética, quase sempre ao lado do Sol.',
    raiz: 'Da mesma base de yereach (יֶרַח, H3391), “mês”: a Lua e o mês nascem da mesma palavra, porque o ciclo dela marcava o mês.',
    ocorrencias: '26 vezes em 26 versículos',
    traducoes:
      'ARC: “lua” — mas em Gênesis 1:16 a ARC diz “luminar menor”, seguindo o hebraico, que também não usa yareach.',
    contexto:
      'Como o Sol, a Lua entra no relato sem nome próprio: “luminar menor para governar a noite”. O par shemesh/yareach aparece depois, em sonho, poesia e profecia (Gn 37:9; Sl 72:5; Is 60:20), sempre como criaturas sob o governo de Deus. Para o mês como unidade de calendário, o hebraico usa mais chodesh (חֹדֶשׁ, “lua nova; mês”).',
    referencias: [
      r('gen', 'Gênesis', 1, 16, 'Gn 1:16'),
      r('gen', 'Gênesis', 37, 9, 'Gn 37:9'),
      r('sal', 'Salmos', 104, 19, 'Sl 104:19'),
      r('isa', 'Isaías', 60, 20, 'Is 60:20'),
    ],
  },
  {
    hebraico: 'כּוֹכָבִים',
    formaNoTexto: 'כּוֹכָבִים (kochavim, plural) em Gênesis 1:16',
    transliteracao: 'kochav (singular), kochavim (plural)',
    pronuncia: 'ko-KHAV; ko-cha-VIM',
    strong: 'H3556',
    significado: 'Estrela; figuradamente, príncipe ou governante (Nm 24:17).',
    raiz: 'Origem incerta: Strong sugere relação com “rolar” (H3522) ou com “arder, queimar” (H3554). A incerteza é declarada, não escondida.',
    ocorrencias: '37 vezes em 37 versículos',
    traducoes: 'ARC: “estrelas” (Gn 1:16). Septuaginta: astera. Vulgata: stellas.',
    contexto:
      'As estrelas entram quase de passagem — “e fez as estrelas” (Gn 1:16) — depois dos dois grandes luminares. No restante do Antigo Testamento viram imagem da descendência incontável prometida a Abraão (Gn 15:5; 22:17), do governo no sonho de José (Gn 37:9) e do juízo quando escurecem (Is 13:10).',
    referencias: [
      r('gen', 'Gênesis', 1, 16, 'Gn 1:16'),
      r('gen', 'Gênesis', 15, 5, 'Gn 15:5'),
      r('num', 'Números', 24, 17, 'Nm 24:17'),
      r('isa', 'Isaías', 13, 10, 'Is 13:10'),
    ],
  },
  {
    hebraico: 'אֹתוֹת',
    formaNoTexto: 'לְאֹתֹת (le’otot, “para sinais”) em Gênesis 1:14',
    transliteracao: '’ot (singular), ’otot (plural)',
    pronuncia: 'OT; o-TOT',
    strong: 'H226',
    significado:
      'Sinal, marca, penhor, memorial visível que confirma uma palavra ou aliança; também sinal prodigioso.',
    raiz: 'Provavelmente de ’ut (H225), “aparecer, vir” (Strong): o sinal é aquilo que aparece e aponta para algo.',
    ocorrencias: '79 vezes em 77 versículos',
    traducoes:
      'ARC: “sinais” (Gn 1:14). King James: “signs”. Septuaginta: sēmeia — a mesma palavra grega dos “sinais” nos Evangelhos.',
    contexto:
      '’Ot é a palavra do arco-íris como sinal da aliança (Gn 9:12–13), do sangue da Páscoa nas portas (Êx 12:13), do sábado como sinal entre Deus e Israel (Êx 31:13) e dos sinais e prodígios do Êxodo. Em Gênesis 1:14, os luminares são sinais no céu: marcos visíveis e regulares, não presságios para adivinhação — Jeremias 10:2 manda não temer os “sinais dos céus” como as nações.',
    referencias: [
      r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
      r('gen', 'Gênesis', 9, 12, 'Gn 9:12–13'),
      r('exo', 'Êxodo', 12, 13, 'Êx 12:13'),
      r('jer', 'Jeremias', 10, 2, 'Jr 10:2'),
    ],
  },
  {
    hebraico: 'מוֹעֲדִים',
    formaNoTexto: 'וּלְמוֹעֲדִים (ulemo’adim, “e para tempos determinados”) em Gênesis 1:14',
    transliteracao: 'mo’ed (singular), mo’adim (plural)',
    pronuncia: 'mo-ED; mo-a-DIM',
    strong: 'H4150',
    significado:
      'Tempo determinado, época marcada, encontro marcado; por extensão, a festa celebrada nesse tempo, a assembleia reunida e o lugar do encontro (a tenda da congregação, ’ohel mo’ed).',
    raiz: 'Do verbo ya’ad (יָעַד, H3259), “designar, marcar encontro, fixar”: mo’ed é o tempo ou lugar que foi marcado de antemão.',
    ocorrencias: '223 vezes em 213 versículos',
    traducoes:
      'ARC: “tempos determinados” (Gn 1:14) e “solenidades” em Levítico 23. King James: “seasons” em Gênesis 1:14 e “feasts” em Levítico 23. Septuaginta: kairoi em Gênesis 1:14 — tempos oportunos, não simples estações do ano.',
    contexto:
      'É a palavra-ponte desta publicação e ganha estudo próprio logo abaixo. Em Gênesis 1:14 os luminares servem “para sinais e para mo’adim, e para dias e anos”: o céu marca tempos determinados antes de existir qualquer festa no relato. A mesma palavra nomeia depois as solenidades do Senhor em Levítico 23.',
    referencias: [
      r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
      r('lev', 'Levítico', 23, 2, 'Lv 23:2'),
      r('lev', 'Levítico', 23, 4, 'Lv 23:4'),
      r('sal', 'Salmos', 104, 19, 'Sl 104:19'),
    ],
  },
  {
    hebraico: 'יָמִים',
    formaNoTexto: 'וּלְיָמִים (uleyamim, “e para dias”) em Gênesis 1:14',
    transliteracao: 'yom (singular), yamim (plural)',
    pronuncia: 'YOM; ya-MIM',
    strong: 'H3117',
    significado:
      'Dia: as horas claras, o ciclo de um dia inteiro e, em expressões como “nos dias de”, um período de tempo.',
    raiz: 'Raiz não usada no hebraico bíblico, associada ao calor do dia (Strong).',
    ocorrencias: '2.304 vezes em 1.930 versículos',
    traducoes: 'ARC: “dias” (Gn 1:14). Septuaginta: hēmeras. Vulgata: dies.',
    contexto:
      'Yom já apareceu antes dos luminares: Deus chama à luz “dia” no primeiro dia (Gn 1:5). No quarto dia, os luminares passam a marcar os dias de forma visível e regular — o governo do luminar maior sobre o dia (Gn 1:16,18). O debate sobre a duração dos dias de Gênesis 1 não se resolve só com esta palavra, que o próprio capítulo usa também para o ciclo completo de tarde e manhã.',
    referencias: [
      r('gen', 'Gênesis', 1, 5, 'Gn 1:5'),
      r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
      r('gen', 'Gênesis', 1, 18, 'Gn 1:18'),
    ],
  },
  {
    hebraico: 'שָׁנִים',
    formaNoTexto: 'וְשָׁנִים (veshanim, “e anos”) em Gênesis 1:14',
    transliteracao: 'shanah (singular), shanim (plural)',
    pronuncia: 'sha-NA; sha-NIM',
    strong: 'H8141',
    significado: 'Ano: a volta completa do ciclo das estações; também idade e tempo de vida.',
    raiz: 'De shanah (שָׁנָה, H8138), “repetir, fazer de novo; mudar”: o ano é o ciclo que se repete.',
    ocorrencias: '880 vezes em 647 versículos',
    traducoes: 'ARC: “anos” (Gn 1:14). Septuaginta: eniautous. Vulgata: annos.',
    contexto:
      'Sinais, mo’adim, dias e anos formam uma escala crescente em Gênesis 1:14: do marco visível ao ano inteiro. O ano bíblico se mede pela volta das estações e das colheitas, não só pela contagem de meses — é por isso que o calendário de Israel precisou reconciliar Lua e Sol, como mostra o capítulo 3 desta publicação.',
    referencias: [
      r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
      r('gen', 'Gênesis', 8, 22, 'Gn 8:22'),
      r('exo', 'Êxodo', 12, 2, 'Êx 12:2'),
    ],
  },
];

interface ConexaoBiblica {
  referencia: Referencia;
  natureza: string;
  nivel: NivelEvidencia;
  texto: string;
}

const CONEXOES_AT: ConexaoBiblica[] = [
  { referencia: r('gen', 'Gênesis', 8, 22, 'Gn 8:22'), natureza: 'Tema', nivel: 4, texto: 'Depois do Dilúvio, Deus promete que “sementeira e ceifa, frio e calor, verão e inverno, dia e noite não cessarão”. Não cita Gênesis 1:14, mas confirma a ordem dos ciclos que os luminares marcam.' },
  { referencia: r('gen', 'Gênesis', 15, 5, 'Gn 15:5'), natureza: 'Mesmo vocabulário', nivel: 2, texto: 'Deus manda Abraão contar as estrelas (kochavim): a criatura do quarto dia vira imagem da descendência prometida. O mesmo capítulo marca o pôr do sol (shemesh) na aliança, Gn 15:17.' },
  { referencia: r('exo', 'Êxodo', 12, 2, 'Êx 12:2'), natureza: 'Tema', nivel: 4, texto: '“Este mês vos será o princípio dos meses”: o calendário de Israel recomeça no Êxodo. O texto não menciona Gênesis 1:14; a ligação é o calendário que os luminares tornam possível.' },
  { referencia: r('exo', 'Êxodo', 23, 14, 'Êx 23:14–17'), natureza: 'Tema', nivel: 4, texto: 'Três festas anuais ligadas às colheitas — Pães Asmos, Ceifa e Colheita — “no tempo determinado” (mo’ed, Êx 23:15). Mesmo vocabulário de tempo marcado, sem citação de Gênesis 1.' },
  { referencia: r('lev', 'Levítico', 23, 2, 'Lv 23:2'), natureza: 'Mesmo vocabulário', nivel: 2, texto: '“As solenidades (mo’adei) do Senhor”: a palavra de Gênesis 1:14 nomeia agora as festas. É o mesmo vocabulário, não uma citação do relato da criação.' },
  { referencia: r('num', 'Números', 10, 10, 'Nm 10:10'), natureza: 'Tema', nivel: 4, texto: 'Trombetas nas luas novas e nas solenidades (mo’adim): o som marcava o tempo sagrado para a congregação. O texto trata do culto, não do quarto dia.' },
  { referencia: r('num', 'Números', 28, 11, 'Nm 28:11'), natureza: 'Tema', nivel: 4, texto: 'Ofertas no princípio de cada mês (lua nova) e o calendário de sacrifícios de Números 28–29 mostram o ano inteiro organizado pelos ciclos do céu.' },
  { referencia: r('num', 'Números', 29, 1, 'Nm 29:1'), natureza: 'Tema', nivel: 4, texto: 'O primeiro dia do sétimo mês abre as solenidades do outono: o mês marcado pela Lua estrutura o ano sagrado.' },
  { referencia: r('deu', 'Deuteronômio', 4, 19, 'Dt 4:19'), natureza: 'Contraste', nivel: 2, texto: 'Sol, Lua, estrelas e todo o exército do céu não devem ser adorados: foram repartidos por Deus a todos os povos. Mesmo trio de Gênesis 1:16, agora com nome próprio e proibição explícita.' },
  { referencia: r('jos', 'Josué', 10, 12, 'Js 10:12–13'), natureza: 'Tema', nivel: 4, texto: 'Josué fala ao Sol e à Lua, e o texto diz que pararam. É narrativa de guerra com citação do Livro de Jasar; não comenta Gênesis 1, mas pressupõe que os luminares obedecem a Deus, não o contrário.' },
  { referencia: r('1sa', '1 Samuel', 20, 5, '1Sm 20:5'), natureza: 'Tema', nivel: 4, texto: '“Amanhã é a lua nova”: a refeição do rei Saul se marca pelo ciclo lunar. O calendário vivido aparece na narrativa, sem referência ao quarto dia.' },
  { referencia: r('sal', 'Salmos', 19, 1, 'Sl 19:1–6'), natureza: 'Alusão', nivel: 2, texto: 'Os céus declaram a glória de Deus e o Sol sai como noivo e corre o seu caminho: poesia que retoma o céu ordenado da criação, com o Sol como servo, não deus.' },
  { referencia: r('sal', 'Salmos', 74, 16, 'Sl 74:16'), natureza: 'Mesmo vocabulário', nivel: 2, texto: '“Teu é o dia, tua é a noite; tu preparaste o luminar (ma’or) e o sol.” A palavra rara de Gênesis 1 reaparece ligando criação e culto.' },
  { referencia: r('sal', 'Salmos', 89, 36, 'Sl 89:36–37'), natureza: 'Tema', nivel: 4, texto: 'A descendência de Davi durará como o Sol e será firme como a Lua: os luminares viram medida de permanência da aliança.' },
  { referencia: r('sal', 'Salmos', 104, 19, 'Sl 104:19'), natureza: 'Alusão', nivel: 2, texto: '“Fez a lua para os tempos determinados (mo’adim); o sol conhece o seu ocaso.” É a leitura poética mais direta de Gênesis 1:14 dentro do Antigo Testamento.' },
  { referencia: r('sal', 'Salmos', 136, 7, 'Sl 136:7–9'), natureza: 'Alusão', nivel: 2, texto: '“Aquele que fez os grandes luminares… o luminar maior para governar o dia… e a lua e as estrelas para governarem a noite”: quase as palavras de Gênesis 1:16–18 em forma de louvor.' },
  { referencia: r('ecl', 'Eclesiastes', 3, 1, 'Ec 3:1'), natureza: 'Tema', nivel: 4, texto: '“Tudo tem o seu tempo determinado” — mas a palavra aqui é ’et, não mo’ed. A ligação com Gênesis 1:14 é temática (tempos sob o céu), não de vocabulário; declarar a diferença evita forçar o texto.' },
  { referencia: r('isa', 'Isaías', 13, 10, 'Is 13:10'), natureza: 'Contraste', nivel: 2, texto: 'No juízo contra Babilônia, estrelas não dão luz, o Sol escurece e a Lua não brilha: o sinal do quarto dia é retirado em linguagem profética de juízo.' },
  { referencia: r('isa', 'Isaías', 24, 23, 'Is 24:23'), natureza: 'Contraste', nivel: 2, texto: '“A lua se envergonhará e o sol se confundirá, quando o Senhor dos Exércitos reinar”: diante da glória de Deus, os luminares perdem o brilho — imagem, não astronomia.' },
  { referencia: r('isa', 'Isaías', 30, 26, 'Is 30:26'), natureza: 'Contraste', nivel: 2, texto: 'No dia da restauração, a luz da Lua será como a do Sol e a do Sol sete vezes maior: intensificação poética da luz, no sentido oposto ao escurecimento do juízo.' },
  { referencia: r('isa', 'Isaías', 38, 8, 'Is 38:8'), natureza: 'Tema', nivel: 4, texto: 'A sombra do Sol recua dez graus no relógio de Acaz como sinal (’ot) para Ezequias: o luminar serve de sinal, como em Gênesis 1:14, sem que o texto cite a criação.' },
  { referencia: r('isa', 'Isaías', 60, 19, 'Is 60:19–20'), natureza: 'Contraste', nivel: 2, texto: '“Nunca mais te servirá o sol para luz do dia… porque o Senhor será a tua luz perpétua”: tratado em detalhe no capítulo 5 desta publicação.' },
  { referencia: r('jer', 'Jeremias', 31, 35, 'Jr 31:35–36'), natureza: 'Alusão', nivel: 2, texto: 'O Deus que dá o Sol para luz do dia e as ordenanças da Lua e das estrelas para luz da noite garante a permanência de Israel: a ordem do quarto dia vira penhor da aliança.' },
  { referencia: r('eze', 'Ezequiel', 32, 7, 'Ez 32:7–8'), natureza: 'Mesmo vocabulário', nivel: 2, texto: 'Contra o Egito: “todos os luminares brilhantes (me’orei ’or) dos céus escurecerei sobre ti”. Ma’or reaparece em juízo, como em Gênesis 1 em criação.' },
  { referencia: r('joe', 'Joel', 2, 10, 'Jl 2:10'), natureza: 'Contraste', nivel: 2, texto: 'Diante do exército do dia do Senhor, Sol e Lua escurecem e as estrelas retiram o resplendor: linguagem de juízo sobre a ordem criada.' },
  { referencia: r('joe', 'Joel', 2, 31, 'Jl 2:31'), natureza: 'Contraste', nivel: 2, texto: '“O sol se converterá em trevas e a lua em sangue, antes que venha o grande e terrível dia do Senhor” — texto citado em Atos 2:20 (ver Novo Testamento abaixo).' },
  { referencia: r('joe', 'Joel', 3, 15, 'Jl 3:15'), natureza: 'Contraste', nivel: 2, texto: 'Sol e Lua escurecem no vale da decisão: repetição do motivo do juízo cósmico dentro do próprio livro de Joel.' },
  { referencia: r('amo', 'Amós', 5, 8, 'Am 5:8'), natureza: 'Tema', nivel: 4, texto: 'Deus “fez as Plêiades e o Órion” e torna a sombra da morte em manhã: o Criador dos astros é chamado pelo nome, sem tratar de Gênesis 1:14 diretamente.' },
  { referencia: r('zac', 'Zacarias', 14, 6, 'Zc 14:6–7'), natureza: 'Contraste', nivel: 2, texto: '“Naquele dia não haverá luz… mas haverá um dia conhecido do Senhor; nem dia nem noite, e à tarde haverá luz”: o ciclo dia/noite do quarto dia é superado em imagem profética.' },
];

const CONEXOES_NT: ConexaoBiblica[] = [
  { referencia: r('mat', 'Mateus', 2, 2, 'Mt 2:2'), natureza: 'Tema', nivel: 4, texto: 'Os magos viram “a sua estrela no oriente”: um sinal no céu anuncia o nascimento do Rei. Mateus não cita Gênesis 1:14; a ligação é o céu como sinal.' },
  { referencia: r('mat', 'Mateus', 24, 29, 'Mt 24:29'), natureza: 'Alusão', nivel: 2, texto: 'Sol escurecido, Lua sem luz e estrelas caindo retomam a linguagem de Isaías 13:10 e Joel: juízo cósmico em palavras dos profetas.' },
  { referencia: r('mat', 'Mateus', 27, 45, 'Mt 27:45'), natureza: 'Tema', nivel: 4, texto: 'Trevas sobre a terra da hora sexta à nona na crucificação: o luminar do dia é velado na morte de Jesus. O texto não explica o fenômeno nem cita o quarto dia.' },
  { referencia: r('mar', 'Marcos', 13, 24, 'Mc 13:24–25'), natureza: 'Alusão', nivel: 2, texto: 'O mesmo discurso de Jesus em Marcos: Sol, Lua e estrelas abalados, na linguagem profética do Antigo Testamento.' },
  { referencia: r('luc', 'Lucas', 21, 25, 'Lc 21:25'), natureza: 'Alusão', nivel: 2, texto: '“Haverá sinais (sēmeia) no sol, na lua e nas estrelas”: Lucas usa a palavra grega que a Septuaginta usou para ’otot em Gênesis 1:14.' },
  { referencia: r('ato', 'Atos', 2, 20, 'At 2:20'), natureza: 'Citação', nivel: 1, texto: 'Pedro cita Joel 2:31 no Pentecostes: Sol em trevas e Lua em sangue. É citação explícita de Joel, não de Gênesis 1 — a natureza declarada evita confundir as duas coisas.' },
  { referencia: r('ato', 'Atos', 14, 17, 'At 14:17'), natureza: 'Tema', nivel: 4, texto: 'Deus dá chuvas e “tempos frutíferos” (kairous): as estações como testemunho do Criador diante dos povos. Tema comum, sem citação da criação.' },
  { referencia: r('rom', 'Romanos', 8, 19, 'Rm 8:19–22'), natureza: 'Tema', nivel: 4, texto: 'A criação inteira geme esperando a libertação: o destino dos luminares se lê dentro do destino de toda a criação, sem menção direta ao quarto dia.' },
  { referencia: r('col', 'Colossenses', 2, 16, 'Cl 2:16–17'), natureza: 'Declaração explícita', nivel: 1, texto: '“Ninguém vos julgue… por causa dos dias de festa, ou da lua nova, ou dos sábados, que são sombras das coisas futuras”: Paulo declara a relação das festas e luas novas com Cristo — declaração sobre o calendário, não sobre Gênesis 1:14 em si.' },
  { referencia: r('tia', 'Tiago', 1, 17, 'Tg 1:17'), natureza: 'Alusão possível', nivel: 4, texto: 'O “Pai das luzes, em quem não há mudança nem sombra de variação”: a imagem pode ecoar os luminares criados, mas Tiago não cita Gênesis 1; fica como alusão possível, declarada.' },
  { referencia: r('apo', 'Apocalipse', 6, 12, 'Ap 6:12–13'), natureza: 'Alusão', nivel: 2, texto: 'Sol negro, Lua como sangue e estrelas caindo: Joel e Isaías relidos na abertura do sexto selo.' },
  { referencia: r('apo', 'Apocalipse', 8, 12, 'Ap 8:12'), natureza: 'Alusão', nivel: 2, texto: 'A terça parte do Sol, da Lua e das estrelas é ferida na quarta trombeta: juízo parcial sobre os luminares do quarto dia.' },
  { referencia: r('apo', 'Apocalipse', 12, 1, 'Ap 12:1'), natureza: 'Tema', nivel: 4, texto: 'A mulher vestida do Sol, com a Lua debaixo dos pés e coroa de doze estrelas: os luminares viram vestimenta simbólica, sem tratar do relato da criação.' },
  { referencia: r('apo', 'Apocalipse', 16, 8, 'Ap 16:8'), natureza: 'Contraste', nivel: 2, texto: 'Ao quarto anjo é dado poder ao Sol para abrasar os homens: o luminar que governava o dia para o bem se torna instrumento de juízo.' },
  { referencia: r('apo', 'Apocalipse', 21, 23, 'Ap 21:23'), natureza: 'Alusão', nivel: 2, texto: 'A cidade não precisa de Sol nem de Lua: alusão a Isaías 60:19, tratada no capítulo 5.' },
  { referencia: r('apo', 'Apocalipse', 22, 5, 'Ap 22:5'), natureza: 'Alusão', nivel: 2, texto: '“Ali não haverá mais noite… porque o Senhor Deus os alumia”: o fim do ciclo noite/dia, tratado no capítulo 5.' },
];

function ListaConexoes({
  hostBridge,
  conexoes,
  contexto,
}: {
  hostBridge: CalendarHostBridge;
  conexoes: ConexaoBiblica[];
  contexto: string;
}) {
  return (
    <div className="space-y-3">
      {conexoes.map((conexao) => (
        <article
          key={`${conexao.referencia.bookId}-${conexao.referencia.chapter}-${conexao.referencia.verse}`}
          className="rounded-xl border border-[#E5E3DC] bg-[#FAF8F2] p-4 dark:border-[#323B36] dark:bg-[#242B27]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Ref
              hostBridge={hostBridge}
              referencia={conexao.referencia}
              contexto={contexto}
            />
            <span className="rounded-full bg-[#FFF3D6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]">
              {conexao.natureza}
            </span>
            <SeloEvidencia nivel={conexao.nivel} />
          </div>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
            {conexao.texto}
          </p>
        </article>
      ))}
    </div>
  );
}

function DiagramaLunissolar() {
  const meses = [
    'Abibe/Nisã', 'Zive/Iar', 'Sivã', 'Tamuz', 'Ave', 'Elul',
    'Etanim/Tisri', 'Bul/Marquesvã', 'Quisleu', 'Tebete', 'Sebate', 'Adar',
  ];
  return (
    <figure className="min-w-0">
      <div className="rounded-2xl border border-[#3A2E18] bg-[#14100A] p-4 sm:p-5">
        <svg
          viewBox="0 0 720 300"
          role="img"
          aria-label="Diagrama do calendário lunissolar: o Sol marca o dia e as estações, a Lua marca o mês, e um mês intercalar reconcilia os dois ciclos"
          className="h-auto w-full"
        >
          <circle cx="90" cy="70" r="34" fill="#DFB85C" />
          <g stroke="#DFB85C" strokeWidth="3" strokeLinecap="round">
            <line x1="90" y1="14" x2="90" y2="26" />
            <line x1="90" y1="114" x2="90" y2="126" />
            <line x1="34" y1="70" x2="46" y2="70" />
            <line x1="134" y1="70" x2="146" y2="70" />
            <line x1="50" y1="30" x2="59" y2="39" />
            <line x1="121" y1="101" x2="130" y2="110" />
            <line x1="130" y1="30" x2="121" y2="39" />
            <line x1="59" y1="101" x2="50" y2="110" />
          </g>
          <text x="90" y="152" textAnchor="middle" fill="#F5EBD0" fontSize="17" fontWeight="bold">Sol</text>
          <text x="90" y="174" textAnchor="middle" fill="#C9B98F" fontSize="13">marca o dia</text>
          <text x="90" y="192" textAnchor="middle" fill="#C9B98F" fontSize="13">e as estações do ano</text>

          <path d="M 250 38 A 36 36 0 1 0 250 102 A 28 28 0 1 1 250 38 Z" fill="#E8DFC8" />
          <text x="238" y="152" textAnchor="middle" fill="#F5EBD0" fontSize="17" fontWeight="bold">Lua</text>
          <text x="238" y="174" textAnchor="middle" fill="#C9B98F" fontSize="13">marca o mês</text>
          <text x="238" y="192" textAnchor="middle" fill="#C9B98F" fontSize="13">lua nova a lua nova, ±29–30 dias</text>

          <g fill="#F5EBD0">
            <circle cx="372" cy="48" r="3" />
            <circle cx="398" cy="78" r="2.5" />
            <circle cx="362" cy="96" r="2.5" />
            <circle cx="416" cy="42" r="2" />
            <circle cx="430" cy="92" r="3" />
          </g>
          <text x="396" y="152" textAnchor="middle" fill="#F5EBD0" fontSize="17" fontWeight="bold">Estrelas</text>
          <text x="396" y="174" textAnchor="middle" fill="#C9B98F" fontSize="13">sinais no céu</text>
          <text x="396" y="192" textAnchor="middle" fill="#C9B98F" fontSize="13">e marcos das estações</text>

          <rect x="492" y="34" width="196" height="92" rx="14" fill="none" stroke="#C69B3A" strokeWidth="2" />
          <text x="590" y="66" textAnchor="middle" fill="#DFB85C" fontSize="16" fontWeight="bold">12 meses lunares</text>
          <text x="590" y="90" textAnchor="middle" fill="#E8DFC8" fontSize="14">≈ 354 dias</text>
          <text x="590" y="112" textAnchor="middle" fill="#C9B98F" fontSize="13">ano solar ≈ 365 dias</text>
          <text x="590" y="152" textAnchor="middle" fill="#F5EBD0" fontSize="17" fontWeight="bold">Mês intercalar</text>
          <text x="590" y="174" textAnchor="middle" fill="#C9B98F" fontSize="13">de tempos em tempos, um 13.º mês</text>
          <text x="590" y="192" textAnchor="middle" fill="#C9B98F" fontSize="13">reconcilia Lua e estações</text>

          <line x1="40" y1="228" x2="680" y2="228" stroke="#C69B3A" strokeWidth="1.5" />
          {meses.map((mes, indice) => {
            const x = 52 + indice * 56;
            return (
              <g key={mes}>
                <circle cx={x} cy="228" r="5" fill={indice === 0 || indice === 6 ? '#DFB85C' : '#8A7A55'} />
                <text
                  x={x}
                  y="252"
                  textAnchor="end"
                  fill="#C9B98F"
                  fontSize="11"
                  transform={`rotate(-38 ${x} 252)`}
                >
                  {mes}
                </text>
              </g>
            );
          })}
          <text x="52" y="216" fill="#DFB85C" fontSize="12" fontWeight="bold">primavera · Páscoa</text>
          <text x="330" y="216" fill="#DFB85C" fontSize="12" fontWeight="bold">outono · Tabernáculos</text>
        </svg>
      </div>
      <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
        O calendário lunissolar em esquema: o Sol marca o dia e as estações,
        a Lua marca o mês, e o mês intercalar — prática de reconciliação
        atestada depois do período bíblico — mantinha as festas nas suas
        estações. O laboratório interativo do céu é a Publicação II desta
        revista.
      </figcaption>
    </figure>
  );
}

export function QuartoDia({
  hostBridge,
}: {
  hostBridge: CalendarHostBridge;
}) {
  const contexto = 'O quarto dia — Gênesis 1:14–19';
  return (
    <div className="space-y-5">
      <header className="overflow-hidden rounded-2xl border border-[#3A2E18] bg-[#14100A]">
        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
            Publicação I · Gênesis 1:14–19
          </p>
          <h3 className="font-serif text-[28px] font-semibold leading-tight text-[#F5EBD0] sm:text-[36px]">
            O quarto dia: Sol, Lua, estrelas e os tempos determinados
          </h3>
          <p className="max-w-3xl text-[15px] leading-relaxed text-[#E8DFC8]">
            “E disse Deus: Haja luminares na expansão dos céus, para haver
            separação entre o dia e a noite; e sejam eles para sinais e para
            tempos determinados e para dias e anos” (ARC). Em seis versículos,
            o relato da criação entrega o relógio e o calendário da Bíblia
            inteira: o dia, o mês, as estações, as festas e, no fim, a luz
            que dispensa os próprios luminares. Toque numa referência para
            abrir o versículo sem sair da página.
          </p>
          <Refs
            hostBridge={hostBridge}
            contexto={contexto}
            referencias={[
              r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
              r('gen', 'Gênesis', 1, 15, 'Gn 1:15'),
              r('gen', 'Gênesis', 1, 16, 'Gn 1:16'),
              r('gen', 'Gênesis', 1, 17, 'Gn 1:17'),
              r('gen', 'Gênesis', 1, 18, 'Gn 1:18'),
              r('gen', 'Gênesis', 1, 19, 'Gn 1:19'),
            ]}
          />
          <Figura
            src={IMG_LUMINARES}
            alt="Sol dourado, Lua crescente e estrelas sobre paisagem antiga escura"
            legenda="Os luminares no quarto dia — ilustração a partir de Gênesis 1:14–19, sem retrato de acontecimento histórico."
          />
        </div>
      </header>

      <Secao
        id="tempos-quarto-exegese"
        numero="01"
        titulo="Exegese de Gênesis 1:14–19, palavra por palavra"
      >
        <P>
          O quarto dia segue o padrão dos outros dias — palavra de Deus,
          cumprimento, avaliação e fecho com tarde e manhã — mas com uma
          diferença: é o dia em que o texto mais explica a função do que foi
          criado. Os luminares recebem quatro tarefas em Gênesis 1:14
          (separar dia e noite; servir de sinais; marcar tempos
          determinados; marcar dias e anos) e o governo do dia e da noite em
          Gênesis 1:16–18. Nenhuma tarefa é ser adorado.
        </P>
        <P>
          Versículo a versículo: no versículo 14, Deus fala e define as
          funções; no 15, os luminares são postos “para alumiar a terra”; no
          16, Deus faz os dois grandes luminares e as estrelas; no 17,
          coloca-os na expansão dos céus; no 18, eles governam e separam luz
          e trevas; no 19, o fecho: “e foi a tarde e a manhã, o dia
          quarto”. A repetição de “governar” e “separar” liga o quarto dia
          ao primeiro, quando Deus separou luz e trevas (Gn 1:4).
        </P>
        <div className="rounded-xl border border-[#DFD8C5] bg-[#F8F6EF] p-4 text-sm leading-relaxed text-[#4E4A3E] dark:border-[#594722] dark:bg-[#282215] dark:text-[#EFE4CA]">
          <strong className="font-semibold">Como contar as ocorrências:</strong>{' '}
          os números abaixo são do texto hebraico (Códice de Leningrado, WLC)
          etiquetado pelos números de Strong, conferidos nos verbetes
          públicos da Blue Letter Bible — contam cada vez que a palavra
          aparece, incluindo formas com prefixos e sufixos. Outras
          concordâncias podem variar um pouco conforme o critério; por isso
          a fonte e o critério ficam declarados aqui. Na edição CVC do
          aplicativo, confira a tradução tocando nas referências.
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {PALAVRAS.map((palavra) => (
            <article
              key={palavra.strong}
              className="min-w-0 rounded-xl border border-[#E5E3DC] bg-[#FAF8F2] p-4 dark:border-[#323B36] dark:bg-[#242B27]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-serif text-[20px] font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                  {palavra.transliteracao}{' '}
                  <span className="text-sm font-bold text-[#A6843E] dark:text-[#DFB85C]">
                    {palavra.strong}
                  </span>
                </h4>
                <span
                  dir="rtl"
                  lang="he"
                  className="font-serif text-[26px] leading-none text-[#1A524F] dark:text-[#6BC2B2]"
                >
                  {palavra.hebraico}
                </span>
              </div>
              <dl className="mt-3 space-y-2 text-sm leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]">
                <div>
                  <dt className="inline font-bold">Forma no texto: </dt>
                  <dd className="inline">{palavra.formaNoTexto}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Pronúncia: </dt>
                  <dd className="inline">{palavra.pronuncia}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Significado: </dt>
                  <dd className="inline">{palavra.significado}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Raiz: </dt>
                  <dd className="inline">{palavra.raiz}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Ocorrências: </dt>
                  <dd className="inline">
                    {palavra.ocorrencias} no Antigo Testamento hebraico.
                  </dd>
                </div>
                <div>
                  <dt className="inline font-bold">Traduções: </dt>
                  <dd className="inline">{palavra.traducoes}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Contexto: </dt>
                  <dd className="inline">{palavra.contexto}</dd>
                </div>
              </dl>
              <div className="mt-3">
                <Refs
                  hostBridge={hostBridge}
                  contexto={contexto}
                  referencias={palavra.referencias}
                />
              </div>
            </article>
          ))}
        </div>

        <Subtitulo>Mo’adim em profundidade: de Gênesis 1:14 a Levítico 23</Subtitulo>
        <P>
          Mo’ed nasce do verbo ya’ad, marcar encontro. Por isso a palavra
          carrega três sentidos que se tocam: o tempo marcado, o encontro
          marcado para esse tempo e o lugar do encontro. A tenda da
          congregação é ’ohel mo’ed, a tenda do encontro marcado (Êx 27:21);
          a Páscoa deve ser guardada “no seu tempo determinado”, bemo’ado
          (Nm 9:2); e as festas de Levítico 23 são mo’adei YHWH, os tempos
          determinados do Senhor. Quem lê só “estações” em Gênesis 1:14 perde
          a metade da palavra: não são apenas as quatro estações do ano, são
          tempos marcados — a Septuaginta traduziu kairoi, tempos oportunos,
          e a ARC, “tempos determinados”.
        </P>
        <Conexao natureza="Mesmo vocabulário" nivel={2}>
          Gênesis 1:14 diz que os luminares servem “para mo’adim”; Levítico
          23:2, 4, 37 e 44 chama as solenidades de mo’adei YHWH e manda
          proclamá-las “nos seus tempos determinados” (bemo’adam, Lv 23:4).
          O que os textos permitem afirmar é o vocabulário comum e a lógica
          comum: tempos marcados por Deus e lidos no céu. O que eles não
          dizem é que Gênesis 1:14 já liste as festas de Levítico 23 — o
          relato da criação não nomeia Páscoa, Pentecostes ou Tabernáculos.
          Ligar os dois textos como promessa e cumprimento é leitura
          teológica fundamentada no vocabulário, e o selo declara exatamente
          esse nível.
        </Conexao>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('lev', 'Levítico', 23, 2, 'Lv 23:2'),
            r('lev', 'Levítico', 23, 4, 'Lv 23:4'),
            r('lev', 'Levítico', 23, 37, 'Lv 23:37'),
            r('lev', 'Levítico', 23, 44, 'Lv 23:44'),
            r('num', 'Números', 9, 2, 'Nm 9:2'),
            r('exo', 'Êxodo', 27, 21, 'Êx 27:21'),
          ]}
        />
        <Conexao natureza="Alusão" nivel={2}>
          Salmos 104:19 relê Gênesis 1:14 em poesia: “Fez a lua para os
          tempos determinados (mo’adim)”. É a ponte mais curta entre o quarto
          dia e o calendário das festas dentro do próprio Antigo Testamento —
          a Lua, e não só o Sol, marca os tempos de Deus.
        </Conexao>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[r('sal', 'Salmos', 104, 19, 'Sl 104:19')]}
        />
      </Secao>

      <Secao
        id="tempos-quarto-porque"
        numero="02"
        titulo="Por que os luminares aparecem no quarto dia?"
      >
        <P>
          A pergunta nasce do próprio texto: já havia luz, dia, noite, tarde
          e manhã desde o primeiro dia (Gn 1:3–5), e plantas desde o
          terceiro (Gn 1:11–13), antes de existir Sol. O relato não explica a
          física disso; ele organiza o mundo em ordem literária e teológica.
          Nos três primeiros dias, Deus forma os espaços — luz e trevas,
          águas e céu, terra e plantas; nos três seguintes, enche cada
          espaço — luminares no céu, aves e peixes, animais e o homem. O
          quarto dia responde ao primeiro: a luz criada recebe portadores
          visíveis, com governo e medida.
        </P>
        <Conexao natureza="Interpretação literária" nivel={4}>
          Essa correspondência entre os dias 1–3 e 4–6 é a leitura chamada de
          estrutura ou arcabouço literário de Gênesis 1. Ela explica bem a
          sequência do texto, mas é uma proposta de leitura do relato, não
          uma declaração do próprio texto — por isso recebe o selo de
          interpretação acadêmica, declarada como tal.
        </Conexao>
        <P>
          O governo dos luminares também tem limite marcado: o luminar maior
          governa o dia, o menor governa a noite (Gn 1:16,18) — governo
          recebido, dentro de uma tarefa. No mundo ao redor de Israel, Sol e
          Lua eram deuses com nome, templo e culto. Gênesis 1 os rebaixa sem
          discurso: não têm nome próprio, foram feitos, foram colocados e
          servem. A Bíblia depois proíbe explicitamente o que o relato já
          tinha desmontado em silêncio.
        </P>
        <Conexao natureza="Contraste" nivel={2}>
          Deuteronômio 4:19 manda não levantar os olhos ao céu e adorar Sol,
          Lua, estrelas e todo o exército do céu, “os quais o Senhor teu
          Deus repartiu a todos os povos”. O trio é o de Gênesis 1:16; a
          proibição é explícita, mas Deuteronômio não cita o relato da
          criação — a conexão é de vocabulário e contraste, não de citação.
        </Conexao>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('deu', 'Deuteronômio', 4, 19, 'Dt 4:19'),
            r('gen', 'Gênesis', 1, 3, 'Gn 1:3–5'),
            r('gen', 'Gênesis', 1, 16, 'Gn 1:16'),
          ]}
        />
        <Conexao natureza="Alusão" nivel={2}>
          Salmos 19 apresenta o Sol saindo “como um noivo” e correndo o seu
          caminho com alegria — servo pontual, não deus. Salmos 104:19–23
          mostra Sol e Lua regulando o trabalho humano e o descanso dos
          animais: o governo dos luminares a serviço da vida criada.
        </Conexao>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('sal', 'Salmos', 19, 4, 'Sl 19:4–6'),
            r('sal', 'Salmos', 104, 19, 'Sl 104:19–23'),
          ]}
        />
        <Conexao natureza="Alusão" nivel={2}>
          Jeremias 31:35–36 transforma a ordem do quarto dia em garantia: se
          as ordenanças da Lua e das estrelas se apartarem, então a
          descendência de Israel deixará de ser nação. A regularidade dos
          luminares, criada no quarto dia, vira medida da fidelidade de
          Deus — alusão reconhecível, sem citação formal de Gênesis 1.
        </Conexao>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[r('jer', 'Jeremias', 31, 35, 'Jr 31:35–36')]}
        />
        <P>
          Resumindo sem forçar o texto: os luminares vêm no quarto dia porque
          o relato primeiro estabelece luz, tempo e espaços, e só depois
          entrega o governo visível do dia e da noite a criaturas nomeadas
          pela função. Marcação sem adoração — é esse o fio que atravessa a
          Bíblia inteira.
        </P>
      </Secao>

      <Secao
        id="tempos-quarto-calendario"
        numero="03"
        titulo="Os luminares e o calendário bíblico"
      >
        <Figura
          src={IMG_CALENDARIO}
          alt="Céu com Sol, fases da Lua e campos de colheita em estações diferentes"
          legenda="Sol, Lua e colheitas marcando o ano — ilustração de estudo a partir de Êxodo 12, Levítico 23 e Deuteronômio 16."
        />
        <P>
          O calendário bíblico é lunissolar: o mês segue a Lua, o ano segue
          as estações do Sol, e as festas precisam cair nas duas coisas ao
          mesmo tempo — no dia certo do mês e na estação certa da colheita.
          A Páscoa é no dia 14 do primeiro mês (Lv 23:5) e também na
          primavera, no mês de Abibe, quando a cevada amadurece (Êx 13:4;
          Dt 16:1). Se o ano fosse só lunar, com cerca de 354 dias, a Páscoa
          andaria pelas estações; por isso os calendários lunissolares
          acrescentam de tempos em tempos um mês intercalar.
        </P>
        <DiagramaLunissolar />
        <Conexao natureza="Interpretação histórica" nivel={4}>
          A Bíblia não descreve a regra do mês intercalar nem usa a palavra
          “equinócio”. O que ela manda é guardar a Páscoa no mês de Abibe, na
          primavera da cevada (Êx 23:15; Dt 16:1), e celebrar Tabernáculos
          “na colheita, no fim do ano” (Êx 23:16). A intercalação como
          prática organizada é atestada no judaísmo posterior; projetá-la em
          detalhe sobre o período bíblico é reconstrução histórica declarada,
          não texto bíblico.
        </Conexao>
        <Subtitulo>Sol e dia, Lua e mês</Subtitulo>
        <P>
          O dia se marca pelo Sol: nascer, meio-dia, pôr do sol — a Páscoa se
          come à tarde, “ao pôr do sol” (Dt 16:6), e o sábado se guarda de
          tarde a tarde (Lv 23:32). O mês se marca pela Lua: chodesh é ao
          mesmo tempo “lua nova” e “mês”, e o primeiro dia de cada mês tinha
          ofertas próprias e toque de trombetas (Nm 10:10; 28:11–15). A lua
          nova também marcava a vida comum, como a refeição mensal na corte
          de Saul (1Sm 20:5, 24).
        </P>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('deu', 'Deuteronômio', 16, 6, 'Dt 16:6'),
            r('lev', 'Levítico', 23, 32, 'Lv 23:32'),
            r('num', 'Números', 28, 11, 'Nm 28:11–15'),
            r('num', 'Números', 10, 10, 'Nm 10:10'),
            r('1sa', '1 Samuel', 20, 24, '1Sm 20:24'),
          ]}
        />
        <Subtitulo>Estações, colheitas e tempos determinados</Subtitulo>
        <P>
          Êxodo 12:2 reorganiza o ano a partir da libertação: o mês da
          Páscoa vira o primeiro mês. Êxodo 23:14–17 e Deuteronômio 16 ligam
          as três festas de peregrinação ao ciclo agrícola — Pães Asmos na
          cevada, Semanas na colheita do trigo, Tabernáculos na colheita dos
          frutos e do vinho. Levítico 23 ordena todas as solenidades
          (mo’adim) mês a mês, e Números 28–29 detalha as ofertas de cada
          tempo: diárias, do sábado, da lua nova e de cada festa. O céu do
          quarto dia virou, assim, a agenda do culto de Israel.
        </P>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('exo', 'Êxodo', 12, 2, 'Êx 12:2'),
            r('exo', 'Êxodo', 23, 14, 'Êx 23:14–17'),
            r('lev', 'Levítico', 23, 4, 'Lv 23:4'),
            r('num', 'Números', 28, 2, 'Nm 28:2'),
            r('num', 'Números', 29, 1, 'Nm 29:1'),
            r('deu', 'Deuteronômio', 16, 1, 'Dt 16:1'),
            r('deu', 'Deuteronômio', 16, 16, 'Dt 16:16'),
          ]}
        />
        <Conexao natureza="Mesmo vocabulário" nivel={2}>
          A ligação entre Gênesis 1:14 e esse calendário é o vocabulário
          mo’adim e a função dos luminares como marcadores. Nenhum texto do
          calendário cita o quarto dia diretamente; afirmar mais do que isso
          seria passar do texto. O recurso do calendário anual, abaixo nesta
          página, mostra os doze meses e as solenidades em detalhe.
        </Conexao>
      </Secao>

      <Secao
        id="tempos-quarto-restante"
        numero="04"
        titulo="O quarto dia no restante da Bíblia"
      >
        <P>
          Sol, Lua, estrelas, sinais e tempos determinados atravessam a
          Bíblia inteira — mas nem todos os textos tratam diretamente de
          Gênesis 1:14. Cada conexão abaixo declara a sua natureza: citação,
          alusão, mesmo vocabulário, tema ou contraste, com o selo de
          evidência correspondente. Onde a ligação é só temática, o selo diz
          isso; onde há citação formal, o selo também diz.
        </P>
        <Subtitulo>Antigo Testamento</Subtitulo>
        <ListaConexoes
          hostBridge={hostBridge}
          conexoes={CONEXOES_AT}
          contexto={contexto}
        />
        <Subtitulo>Novo Testamento</Subtitulo>
        <ListaConexoes
          hostBridge={hostBridge}
          conexoes={CONEXOES_NT}
          contexto={contexto}
        />
      </Secao>

      <Secao
        id="tempos-quarto-consumacao"
        numero="05"
        titulo="Sol e Lua na consumação"
      >
        <Figura
          src={IMG_CONSUMACAO}
          alt="Cidade celestial luminosa sob glória dourada, sem noite"
          legenda="A nova Jerusalém e a luz de Deus — ilustração a partir de Isaías 60:19–20 e Apocalipse 21:23; 22:5."
        />
        <P>
          A Bíblia termina onde começou: com a luz. Em Gênesis 1, Deus cria a
          luz antes dos luminares e depois entrega o governo do dia e da
          noite a criaturas. Em Isaías 60:19–20, a promessa a Sião restaurada
          diz que o Sol não servirá mais para luz do dia nem a Lua para
          resplendor, “porque o Senhor será a tua luz perpétua, e o teu Deus
          a tua glória”, e os dias de luto terão fim. Em Apocalipse 21:23, a
          nova Jerusalém “não necessita de sol nem de lua, para que nela
          resplandeçam, porque a glória de Deus a tem alumiado, e o Cordeiro
          é a sua lâmpada”; e em Apocalipse 22:5, “ali não haverá mais
          noite, e não necessitarão de lâmpada nem de luz do sol, porque o
          Senhor Deus os alumia”.
        </P>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('gen', 'Gênesis', 1, 14, 'Gn 1:14'),
            r('isa', 'Isaías', 60, 19, 'Is 60:19'),
            r('isa', 'Isaías', 60, 20, 'Is 60:20'),
            r('apo', 'Apocalipse', 21, 23, 'Ap 21:23'),
            r('apo', 'Apocalipse', 22, 5, 'Ap 22:5'),
          ]}
        />
        <Conexao natureza="Alusão" nivel={2}>
          Apocalipse 21:23 retoma Isaías 60:19 de modo reconhecível — cidade
          sem necessidade de Sol e Lua porque Deus é a sua luz — e acrescenta
          o Cordeiro como lâmpada. É alusão identificável entre os dois
          textos proféticos, não citação formal.
        </Conexao>
        <Conexao natureza="Correspondência tipológica" nivel={3}>
          Entre Gênesis 1 e Apocalipse 21–22 há correspondência de arco: a
          luz que precedia os luminares no princípio é, no fim, a luz
          imediata de Deus e do Cordeiro, sem noite e sem mediação do Sol e
          da Lua. Essa leitura do conjunto é teológica e fundamentada nos
          textos, e o selo declara esse nível — nenhum dos dois textos cita
          o outro palavra por palavra.
        </Conexao>
        <P>
          Um cuidado final, porque a imagem é forte: “não necessita de sol
          nem de lua” fala de necessidade de iluminação, não de extinção dos
          astros. Isaías diz que o Sol não servirá mais “para luz do dia” e
          que “o teu sol nunca mais se porá, e a tua lua não minguará” (Is
          60:20) — linguagem de permanência, não de desaparecimento.
          Transformar imagem profética em afirmação astronômica sobre o
          destino físico do Sol e da Lua passa do que os textos dizem; o que
          eles afirmam é que, na consumação, a luz de Deus e do Cordeiro
          torna desnecessária a luz emprestada dos luminares do quarto dia.
        </P>
        <Refs
          hostBridge={hostBridge}
          contexto={contexto}
          referencias={[
            r('isa', 'Isaías', 60, 20, 'Is 60:20'),
            r('apo', 'Apocalipse', 21, 23, 'Ap 21:23'),
            r('apo', 'Apocalipse', 22, 5, 'Ap 22:5'),
            r('gen', 'Gênesis', 1, 3, 'Gn 1:3'),
          ]}
        />
      </Secao>
    </div>
  );
}
