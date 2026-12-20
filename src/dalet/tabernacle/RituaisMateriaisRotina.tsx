import { useState } from 'react';
import type { TabernacleHostBridge } from './contracts';
import IMG_BODE from '../../assets/images/tabernaculo/bode-emissario.webp';
import IMG_MATERIAIS from '../../assets/images/tabernaculo/materiais-sagrados.webp';
import IMG_AMANHECER from '../../assets/images/tabernaculo/sacerdote-amanhecer.webp';
import IMG_BACIA from '../../assets/images/tabernaculo/bacia-bronze.webp';
import IMG_CANDELABRO from '../../assets/images/tabernaculo/candelabro.webp';
import IMG_MESA from '../../assets/images/tabernaculo/mesa-paes.webp';
import IMG_INCENSO from '../../assets/images/tabernaculo/altar-incenso-veu.webp';

/**
 * DALET | SANTUÁRIO, lote 3 (19 dez 2026): Rituais e
 * cerimônias, Atlas dos materiais e Um dia de serviço do
 * sacerdote, dentro da publicação Tabernáculo de Moisés.
 * Artigo de revista, texto bíblico como fonte primária, selo
 * curto separando texto, tradição, arqueologia e
 * interpretação, referência clicável na janela flutuante já
 * existente. Curiosidades, sacerdócio, enciclopédia, vestes,
 * tipologia e sacrifícios/festas curtos já existem e são
 * referenciados, não recriados. Sem tocar no core.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

type Selo = 'Texto bíblico' | 'Tradição judaica' | 'Texto + tradição' | 'Interpretação';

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

function CabecalhoArtigo({ chamada, titulo, texto }: {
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

interface Ritual {
  titulo: string;
  selo: Selo;
  como: string;
  quem: string;
  finalidade: string;
  paragrafos: string[];
  referencias: Referencia[];
}

const RITUAIS: Ritual[] = [
  {
    titulo: 'O Dia da Expiação e o bode emissário',
    selo: 'Texto + tradição',
    como: 'Uma vez por ano, no décimo dia do sétimo mês, o sumo sacerdote se lavava, vestia linho simples e entrava sozinho atrás do véu com incenso e sangue — primeiro por si e por sua casa, depois pelo povo. O sangue era aspergido sobre o propiciatório e diante dele, e depois sobre o altar, purificando o santuário das impurezas de Israel. Em seguida, punha as duas mãos sobre a cabeça do bode vivo, confessava sobre ele todas as iniquidades do povo e o enviava ao deserto pela mão de um homem designado.',
    quem: 'O sumo sacerdote, sozinho; ninguém mais podia estar na tenda enquanto ele fazia expiação. O povo jejuava e afligia a alma, sem trabalho algum — era sábado de descanso solene.',
    finalidade: 'Purificar o santuário, o altar, os sacerdotes e todo o povo dos pecados do ano, para que Deus continuasse habitando no meio de Israel.',
    paragrafos: [
      'Dois bodes eram apresentados e sorteados: um “para o Senhor”, sacrificado como oferta pelo pecado do povo; outro “para Azazel”, o bode emissário, que carregava simbolicamente os pecados confessados para uma terra solitária, sem volta. O sentido exato de Azazel é debatido — nome próprio, lugar ou “bode que se vai” — e o texto não o explica; a tradição judaica posterior acrescentou detalhes, como o cordão escarlate e o precipício, que não estão em Levítico 16 e aqui são declarados tradição.',
      'Ao sair, o sumo sacerdote tirava as vestes de linho, lavava-se, vestia as vestes de glória e oferecia os holocaustos. Quem conduzia o bode ao deserto e quem queimava os corpos fora do acampamento também se lavavam antes de voltar. Hebreus lê o dia como sombra: o sumo sacerdote entrava todo ano com sangue alheio; Cristo entrou uma vez, com o próprio sangue.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 8, rotulo: 'Levítico 16:8' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 21, rotulo: 'Levítico 16:21' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 30, rotulo: 'Levítico 16:30' },
      { bookId: 'heb', bookName: 'Hebreus', chapter: 9, verse: 12, rotulo: 'Hebreus 9:12' },
    ],
  },
  {
    titulo: 'A consagração do altar',
    selo: 'Texto bíblico',
    como: 'Durante sete dias, um novilho era oferecido cada dia como oferta pelo pecado sobre o altar de bronze, com o sangue posto nos chifres e derramado na base; o altar era ungido com óleo e aspergido com o óleo e o sangue, e assim se tornava “santíssimo: tudo o que tocar o altar será santo”.',
    quem: 'Moisés conduziu a consagração; Arão e seus filhos participaram como sacerdotes consagrados na mesma semana.',
    finalidade: 'Separar o altar para o uso sagrado antes do culto regular começar: nem o lugar do sacrifício era comum.',
    paragrafos: [
      'A consagração do altar andou junto com a dos sacerdotes, em Levítico 8–9. No oitavo dia, Arão ofereceu pela primeira vez por si e pelo povo, e fogo saiu de diante do Senhor e consumiu o holocausto sobre o altar — sinal de aceitação que o povo viu e respondeu caindo com o rosto em terra. O fogo desse dia devia ser mantido aceso continuamente; fogo de outra origem, o “fogo estranho” de Nadabe e Abiú, foi rejeitado.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 29, verse: 37, rotulo: 'Êxodo 29:37' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 9, verse: 24, rotulo: 'Levítico 9:24' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 13, rotulo: 'Levítico 6:13' },
    ],
  },
  {
    titulo: 'As ofertas contínuas da manhã e da tarde',
    selo: 'Texto bíblico',
    como: 'Todos os dias, sem interrupção, um cordeiro de um ano era oferecido em holocausto pela manhã e outro ao entardecer, cada um com oferta de manjares e libação de vinho. No sábado, dobrava-se a oferta; nas festas e luas novas, somavam-se animais.',
    quem: 'Os sacerdotes do turno, em nome de toda a comunidade: era o sacrifício público de Israel, custeado em comum.',
    finalidade: 'Marcar o dia inteiro diante de Deus: o culto não dependia do humor de ninguém, acontecia manhã e tarde, “de geração em geração”.',
    paragrafos: [
      'O tamid, “o contínuo”, era o relógio do santuário: incenso e lâmpadas se ligavam a ele, e as horas de oração do povo se organizavam ao redor — foi à hora da oferta da tarde que Elias orou no Carmelo e que Pedro e João subiam ao templo. Quando Antíoco Epifânio proibiu o sacrifício contínuo, o livro de Daniel e a memória judaica trataram a interrupção como profanação central do santuário.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 29, verse: 39, rotulo: 'Êxodo 29:39' },
      { bookId: 'num', bookName: 'Números', chapter: 28, verse: 3, rotulo: 'Números 28:3' },
      { bookId: 'ato', bookName: 'Atos', chapter: 3, verse: 1, rotulo: 'Atos 3:1' },
    ],
  },
  {
    titulo: 'O incenso da manhã e da tarde',
    selo: 'Texto bíblico',
    como: 'Ao preparar as lâmpadas pela manhã e ao acendê-las ao entardecer, o sacerdote queimava incenso aromático sobre o altar de ouro, diante do véu. A receita — estoraque, ônix, gálbano e incenso puro em partes iguais, com sal — era sagrada: quem a copiasse para uso comum seria eliminado do povo.',
    quem: 'Um sacerdote sorteado para a função; no tempo de Zacarias, foi a sorte do incenso que o levou sozinho ao Lugar Santo.',
    finalidade: 'A fumaça perfumada subia diante do véu como imagem da oração do povo, que orava do lado de fora à mesma hora.',
    paragrafos: [
      'Nenhum outro incenso, holocausto ou libação podia ser posto sobre o altar de ouro: ele existia só para isso, e uma vez por ano recebia sangue nos chifres, no Dia da Expiação. Salmos e Apocalipse retomam a imagem: “suba a minha oração como incenso diante de ti”, e as taças de ouro cheias de incenso são “as orações dos santos”.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 7, rotulo: 'Êxodo 30:7' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 35, rotulo: 'Êxodo 30:35' },
      { bookId: 'sal', bookName: 'Salmos', chapter: 141, verse: 2, rotulo: 'Salmos 141:2' },
      { bookId: 'apo', bookName: 'Apocalipse', chapter: 5, verse: 8, rotulo: 'Apocalipse 5:8' },
    ],
  },
  {
    titulo: 'Purificação de pessoas e de objetos',
    selo: 'Texto bíblico',
    como: 'Quem tocava um cadáver, tinha fluxo corporal ou se recuperava de doença de pele passava por lavagens, espera de dias, raspagem, exame do sacerdote e ofertas antes de voltar ao acampamento e ao culto. Objetos que tocavam o impuro eram lavados, passados pelo fogo ou quebrados, conforme o material; a água da novilha vermelha, misturada às cinzas do animal queimado fora do acampamento, era aspergida sobre pessoas e tendas contaminadas pela morte.',
    quem: 'O sacerdote examinava e declarava limpo ou impuro; a pessoa cumpria as lavagens e trazia as ofertas, com provisão menor para o pobre.',
    finalidade: 'Ensinar, no corpo e na casa, que a morte e a impureza não combinam com a presença do Deus vivo no meio do acampamento.',
    paragrafos: [
      'Purificação não era punição nem diagnóstico médico: era linguagem ritual. O leproso curado, por exemplo, só voltava à comunidade depois do exame sacerdotal e das ofertas com dois pássaros, cedro, escarlate e hissopo. Jesus, ao curar leprosos, mandava-os mostrar-se ao sacerdote e oferecer o que Moisés ordenou — o rito continuava sendo a porta de volta à comunidade.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 14, verse: 2, rotulo: 'Levítico 14:2' },
      { bookId: 'num', bookName: 'Números', chapter: 19, verse: 9, rotulo: 'Números 19:9' },
      { bookId: 'mat', bookName: 'Mateus', chapter: 8, verse: 4, rotulo: 'Mateus 8:4' },
    ],
  },
  {
    titulo: 'Pureza ritual: limpo e impuro',
    selo: 'Texto bíblico',
    como: 'Levítico 11–15 distingue animais limpos e impuros para a mesa, impureza do parto, doenças de pele e fluxos corporais. Quem ficava impuro se afastava do santuário por um tempo, lavava-se e esperava até o entardecer ou mais dias, conforme o caso; comer carne de sacrifício em estado de impureza era falta grave.',
    quem: 'Todo israelita, no dia a dia; os sacerdotes guardavam a distinção e ensinavam o povo a discernir.',
    finalidade: 'Treinar um povo inteiro a distinguir santo e comum, limpo e impuro, em todas as áreas da vida — a santidade de Deus alcançava a mesa e o corpo.',
    paragrafos: [
      'A ordem dada aos sacerdotes resume o programa: “para fazer diferença entre o santo e o profano, e entre o impuro e o limpo”, e ensinar isso a Israel. No Novo Testamento, a discussão sobre pureza muda de centro: Jesus declara que o que contamina o homem vem do coração, e a visão de Pedro em Jope abre a mesa aos gentios — mudança declarada pelo próprio texto, não apagamento silencioso da lei antiga.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 10, verse: 10, rotulo: 'Levítico 10:10' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 11, verse: 47, rotulo: 'Levítico 11:47' },
      { bookId: 'mar', bookName: 'Marcos', chapter: 7, verse: 15, rotulo: 'Marcos 7:15' },
      { bookId: 'ato', bookName: 'Atos', chapter: 10, verse: 15, rotulo: 'Atos 10:15' },
    ],
  },
  {
    titulo: 'Votos e ofertas especiais',
    selo: 'Texto bíblico',
    como: 'Quem fazia um voto — dedicar uma pessoa, um animal, uma casa ou um campo — cumpria pagando o valor avaliado pelo sacerdote, com acréscimo se quisesse resgatar o bem. O voto de nazireu separava a pessoa por um tempo: nada de vinho, cabelo sem cortar, nenhum contato com cadáver; ao fim, ofertas e o cabelo queimado no fogo do sacrifício pacífico.',
    quem: 'O votante, voluntariamente; o sacerdote avaliava, recebia e oferecia. Voto feito não se anulava por arrependimento.',
    finalidade: 'Dar forma séria à devoção voluntária: a palavra dada a Deus tinha peso e custo, não era impulso do momento.',
    paragrafos: [
      'Ana votou o filho Samuel antes de ele nascer e cumpriu; Jefté mostra o voto precipitado e seu custo; Paulo, em Cencreia e depois em Jerusalém, aparece ligado a práticas de voto e purificação, mostrando que o costume seguia vivo no tempo dos apóstolos. A lei protegia também o pobre: avaliação conforme as posses, sem transformar devoção em dívida impossível.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 27, verse: 2, rotulo: 'Levítico 27:2' },
      { bookId: 'num', bookName: 'Números', chapter: 6, verse: 5, rotulo: 'Números 6:5' },
      { bookId: '1sa', bookName: '1 Samuel', chapter: 1, verse: 11, rotulo: '1 Samuel 1:11' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 23, verse: 21, rotulo: 'Deuteronômio 23:21' },
    ],
  },
  {
    titulo: 'Páscoa, Pentecostes e Tabernáculos no santuário',
    selo: 'Texto bíblico',
    como: 'Três vezes ao ano todo homem comparecia diante do Senhor no lugar escolhido. Na Páscoa, o cordeiro era imolado ao entardecer e comido em família com pães ázimos e ervas amargas, lembrando a saída do Egito. Em Pentecostes, sete semanas depois, traziam-se os primeiros frutos do trigo com dois pães levedados movidos diante do altar. Na festa dos Tabernáculos, o povo morava sete dias em cabanas de ramos, com ofertas diárias numerosas e alegria diante de Deus.',
    quem: 'As famílias em peregrinação, com levitas, estrangeiros, órfãos e viúvas incluídos na alegria e na mesa.',
    finalidade: 'Gravar a história da redenção no calendário: libertação, provisão da colheita e cuidado no deserto, celebrados no santuário, não só em casa.',
    paragrafos: [
      'As festas ligavam o santuário à vida do povo inteiro: ninguém aparecia de mãos vazias, e a oferta era conforme a bênção recebida. O Novo Testamento situa momentos decisivos nessas datas — a morte de Jesus na Páscoa, o Espírito derramado em Pentecostes, Jesus ensinando na festa dos Tabernáculos e falando da água viva no último dia. O calendário detalhado está na seção de sacrifícios e festas e no módulo do Calendário, sem duplicar aqui.',
    ],
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 23, verse: 14, rotulo: 'Êxodo 23:14' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 5, rotulo: 'Levítico 23:5' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 23, verse: 42, rotulo: 'Levítico 23:42' },
      { bookId: 'joa', bookName: 'João', chapter: 7, verse: 37, rotulo: 'João 7:37' },
    ],
  },
  {
    titulo: 'Ano sabático e Jubileu',
    selo: 'Texto bíblico',
    como: 'A cada sete anos, a terra descansava: sem semear nem podar, o que nascesse por si era para os pobres, servos, estrangeiros e animais. Contados sete anos sabáticos, no quinquagésimo ano tocava-se a trombeta no Dia da Expiação e proclamava-se liberdade: cada um voltava à sua propriedade e à sua família, e a terra vendida retornava ao dono original.',
    quem: 'Toda a sociedade: donos de terra, credores, servos e pobres; o santuário marcava o tempo com a trombeta.',
    finalidade: 'Impedir que pobreza e dívida virassem condição permanente e lembrar que a terra é de Deus e Israel é estrangeiro e peregrino com ele.',
    paragrafos: [
      'O Jubileu amarrava economia e culto: o ano da liberdade começava no dia em que os pecados eram expiados. Isaías anuncia “o ano aceitável do Senhor” com essa linguagem, e Jesus lê a passagem em Nazaré e declara seu cumprimento. O texto registra também a desobediência: o exílio é explicado como o descanso que a terra não teve nos anos sabáticos ignorados.',
    ],
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 25, verse: 10, rotulo: 'Levítico 25:10' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 25, verse: 23, rotulo: 'Levítico 25:23' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 61, verse: 2, rotulo: 'Isaías 61:2' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 4, verse: 19, rotulo: 'Lucas 4:19' },
    ],
  },
];

interface Material {
  nome: string;
  cor: string;
  origem: string;
  caracteristicas: string;
  uso: string;
  posicao: string;
  simbolismo: string;
  referencias: Referencia[];
}

const MATERIAIS: Material[] = [
  {
    nome: 'Azul',
    cor: '#2456A6',
    origem: 'Tinta extraída, segundo a tradição e a arqueologia têxtil, de moluscos marinhos do Mediterrâneo — o mesmo mundo dos corantes fenícios de Tiro.',
    caracteristicas: 'Cor profunda e cara, que não desbotava fácil; cada israelita usava um cordão azul na orla da roupa para lembrar os mandamentos.',
    uso: 'Cortinas internas, véu, porta do pátio e da tenda, manto do sumo sacerdote e panos que cobriam os móveis no transporte.',
    posicao: 'Do véu ao manto: o azul aparece onde o olhar se volta para o céu e para o santuário.',
    simbolismo: 'O texto não explica a cor; leituras posteriores associam azul ao céu e à presença de Deus — interpretação, declarada como tal.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 1, rotulo: 'Êxodo 26:1' },
      { bookId: 'num', bookName: 'Números', chapter: 15, verse: 38, rotulo: 'Números 15:38' },
    ],
  },
  {
    nome: 'Púrpura',
    cor: '#6B2D7B',
    origem: 'Corante de moluscos murex, trabalho especializado da costa fenícia; produzir pouco tecido púrpura exigia milhares de conchas.',
    caracteristicas: 'Cor de reis e ricos no mundo antigo; Lídia, vendedora de púrpura em Filipos, negociava justamente esse artigo de luxo.',
    uso: 'Cortinas, véu, portas bordadas, éfode e peitoral do sumo sacerdote.',
    posicao: 'Nas peças mais internas e nas vestes de glória, junto do azul e do carmesim.',
    simbolismo: 'Realeza é associação cultural antiga e leitura posterior; o texto apresenta a púrpura como oferta do povo, sem explicar símbolo.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 4, rotulo: 'Êxodo 25:4' },
      { bookId: 'ato', bookName: 'Atos', chapter: 16, verse: 14, rotulo: 'Atos 16:14' },
    ],
  },
  {
    nome: 'Carmesim',
    cor: '#B02A30',
    origem: 'Tinta vermelha de insetos cochonilha que vivem em carvalhos da região — “verme escarlate” é o nome que o hebraico sugere.',
    caracteristicas: 'Vermelho vivo e resistente; usado também no rito de purificação do leproso e nas cinzas da novilha vermelha.',
    uso: 'Cortinas, véu, portas, éfode, peitoral e cinto bordado; cordão escarlate em ritos de purificação.',
    posicao: 'Sempre ao lado do azul e da púrpura, nas fronteiras do santo.',
    simbolismo: 'Isaías usa o carmesim como imagem do pecado que Deus torna branco como neve; ligar a cor ao sangue é leitura teológica posterior, não explicação do texto de Êxodo.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 31, rotulo: 'Êxodo 26:31' },
      { bookId: 'isa', bookName: 'Isaías', chapter: 1, verse: 18, rotulo: 'Isaías 1:18' },
    ],
  },
  {
    nome: 'Linho fino',
    cor: '#EDE6D6',
    origem: 'Fibra do linho cultivado no Egito e no Levante, fiada e tecida com trabalho refinado; as mulheres fiavam e traziam o fio como oferta.',
    caracteristicas: 'Branco, fresco e resistente; tecido retorcido, “linho fino torcido”, era o material nobre do santuário portátil.',
    uso: 'Cortinas do pátio, base das cortinas internas bordadas, túnicas e calções dos sacerdotes, vestes de linho do Dia da Expiação.',
    posicao: 'Do cercado externo ao corpo do sacerdote: o branco marca pureza de acesso.',
    simbolismo: 'Apocalipse chama o linho fino de “atos de justiça dos santos” — interpretação declarada pelo próprio texto bíblico posterior.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 35, verse: 25, rotulo: 'Êxodo 35:25' },
      { bookId: 'apo', bookName: 'Apocalipse', chapter: 19, verse: 8, rotulo: 'Apocalipse 19:8' },
    ],
  },
  {
    nome: 'Ouro',
    cor: '#C69B3A',
    origem: 'Oferta voluntária do povo, em parte do despojo da saída do Egito; o inventário registra cerca de uma tonelada de ouro empregada na obra.',
    caracteristicas: 'Metal que não enferruja, trabalhado em lâminas, fios e fundição; batido a martelo formou o candelabro de uma só peça.',
    uso: 'Arca e propiciatório com querubins, mesa, candelabro, altar do incenso, argolas, colchetes, lâmina da mitra e fios nas vestes.',
    posicao: 'Quanto mais perto do Santo dos Santos, mais ouro: o interior é dourado, o pátio é bronze.',
    simbolismo: 'Glória e valor supremo são associações naturais e leituras posteriores; o texto ordena o ouro sem explicar símbolo.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 11, rotulo: 'Êxodo 25:11' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 38, verse: 24, rotulo: 'Êxodo 38:24' },
    ],
  },
  {
    nome: 'Prata',
    cor: '#B9BDC2',
    origem: 'Do resgate contado no censo: meio siclo por homem, recolhido de mais de seiscentos mil israelitas.',
    caracteristicas: 'Metal de troca e de resgate; cada base pesava um talento, fundida do dinheiro da expiação.',
    uso: 'Bases das tábuas do santuário e das colunas do véu, ganchos e filetes das colunas do pátio.',
    posicao: 'Debaixo da estrutura: a prata sustenta, escondida, o que o ouro reveste.',
    simbolismo: 'Ligar prata a redenção vem do uso no resgate do censo — fato do texto; transformar em sistema simbólico é interpretação posterior.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 13, rotulo: 'Êxodo 30:13' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 38, verse: 27, rotulo: 'Êxodo 38:27' },
    ],
  },
  {
    nome: 'Bronze',
    cor: '#9A6B32',
    origem: 'Liga de cobre e estanho, ofertada pelo povo e fundida por Bezalel e sua equipe no deserto.',
    caracteristicas: 'Duro, resistente ao fogo e ao uso diário; material do trabalho pesado do culto.',
    uso: 'Altar do holocausto e seus utensílios, pia de bronze, bases das colunas do pátio, estacas e espelhos das mulheres fundidos na pia.',
    posicao: 'No pátio, onde o sacrifício e a lavagem aconteciam: bronze fora, ouro dentro.',
    simbolismo: 'Juízo e resistência são leituras posteriores comuns; o texto mostra o bronze como material do altar onde o pecado era tratado.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 2, rotulo: 'Êxodo 27:2' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 38, verse: 8, rotulo: 'Êxodo 38:8' },
    ],
  },
  {
    nome: 'Madeira de acácia',
    cor: '#7A4A26',
    origem: 'Árvore do deserto do Sinai e do Neguebe, de madeira dura, densa e resistente a insetos — a madeira disponível na região.',
    caracteristicas: 'Tábuas de quase cinco metros de altura para a estrutura, varais e móveis; sempre revestida de ouro ou bronze, nunca exposta por dentro.',
    uso: 'Tábuas e travessas do santuário, arca, mesa, altares, colunas e varais de transporte.',
    posicao: 'A estrutura de tudo: a madeira sustenta, o metal reveste.',
    simbolismo: 'Humanidade de Cristo é leitura tipológica posterior; o texto escolhe a acácia como material real do deserto.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 15, rotulo: 'Êxodo 26:15' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 25, verse: 10, rotulo: 'Êxodo 25:10' },
    ],
  },
  {
    nome: 'Peles de carneiro tingidas de vermelho',
    cor: '#8E3B2F',
    origem: 'Peles de carneiros dos rebanhos de Israel, tingidas de vermelho por curtimento conhecido no mundo antigo.',
    caracteristicas: 'Cobertura resistente à chuva e ao sol do deserto, sobre as cortinas de pelo de cabra.',
    uso: 'Terceira camada da cobertura do Tabernáculo, sobre o tecido de pelo de cabra e sob as peles externas.',
    posicao: 'Por fora da tenda, protegendo o santuário sem aparecer por dentro.',
    simbolismo: 'Sangue e sacrifício são associações de pregadores posteriores; o texto lista a pele como material de cobertura.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 14, rotulo: 'Êxodo 26:14' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 35, verse: 7, rotulo: 'Êxodo 35:7' },
    ],
  },
  {
    nome: 'Peles da cobertura externa',
    cor: '#6E6259',
    origem: 'O hebraico tahash é debatido: traduções antigas e modernas propõem pele de golfinho ou foca do mar Vermelho, couro fino, pele de texugo ou animal marinho; Ezequiel usa a mesma palavra para calçado de luxo. Não há certeza, e a revista declara o debate em vez de fingir uma espécie.',
    caracteristicas: 'Material impermeável e durável, próprio para a camada mais externa contra chuva, poeira e sol.',
    uso: 'Cobertura final do Tabernáculo e panos de transporte dos móveis sagrados nas marchas.',
    posicao: 'A pele mais externa: quem olhava de fora via cobertura simples, não o ouro de dentro.',
    simbolismo: 'A aparência simples por fora e a glória por dentro viraram imagem clássica de pregação — interpretação posterior, não afirmação do texto.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 26, verse: 14, rotulo: 'Êxodo 26:14' },
      { bookId: 'num', bookName: 'Números', chapter: 4, verse: 6, rotulo: 'Números 4:6' },
      { bookId: 'eze', bookName: 'Ezequiel', chapter: 16, verse: 10, rotulo: 'Ezequiel 16:10' },
    ],
  },
  {
    nome: 'Pedras preciosas',
    cor: '#3E7C6B',
    origem: 'Ofertas dos príncipes das tribos; pedras de engaste trabalhadas por lapidários, com nomes gravados como selo.',
    caracteristicas: 'Doze pedras no peitoral, em quatro fileiras, e duas pedras de ônix nos ombros do éfode com seis nomes em cada uma. A identificação exata de algumas pedras antigas é debatida entre tradutores.',
    uso: 'Peitoral do juízo sobre o coração do sumo sacerdote e ombreiras do éfode.',
    posicao: 'Sobre o coração e sobre os ombros: Israel carregado diante de Deus.',
    simbolismo: 'O texto declara a função — memorial diante do Senhor; atribuir virtudes a cada pedra é tradição posterior.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 17, rotulo: 'Êxodo 28:17' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 35, verse: 27, rotulo: 'Êxodo 35:27' },
    ],
  },
  {
    nome: 'Óleos e especiarias',
    cor: '#A67C2E',
    origem: 'Azeite de olivas batidas para as lâmpadas e para a unção; mirra, canela, cálamo e cássia compunham o óleo sagrado, receita proibida para uso comum.',
    caracteristicas: 'Azeite puro mantinha as lâmpadas acesas do entardecer à manhã; o óleo de unção perfumava pessoas e móveis consagrados.',
    uso: 'Candelabro, unção de sacerdotes, tenda e utensílios, ofertas de manjares e pães.',
    posicao: 'Da lâmpada ao corpo do sacerdote: luz e consagração usam o mesmo azeite.',
    simbolismo: 'O Novo Testamento liga unção ao Espírito; no Tabernáculo, o óleo é primeiro material real de luz e separação.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 27, verse: 20, rotulo: 'Êxodo 27:20' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 23, rotulo: 'Êxodo 30:23' },
    ],
  },
  {
    nome: 'Incenso aromático',
    cor: '#C9A86A',
    origem: 'Resinas e especiarias de comércio distante — estoraque, ônix aromático, gálbano e incenso puro de olíbano — moídas e salgadas.',
    caracteristicas: 'Perfume sagrado e exclusivo: a mesma receita para cheirar em casa custava a eliminação do povo.',
    uso: 'Altar de ouro de manhã e tarde, memorial das ofertas de manjares e nuvem diante do propiciatório no Dia da Expiação.',
    posicao: 'Diante do véu, o ponto mais próximo do Santo dos Santos no serviço diário.',
    simbolismo: 'Oração que sobe é imagem declarada em Salmos e Apocalipse, não invenção posterior.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 34, rotulo: 'Êxodo 30:34' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 13, rotulo: 'Levítico 16:13' },
    ],
  },
];

interface PassoRotina {
  hora: string;
  titulo: string;
  texto: string;
  imagem?: string;
  imagemAlt?: string;
  referencias: Referencia[];
}

const ROTINA: PassoRotina[] = [
  {
    hora: 'Antes do amanhecer',
    titulo: 'Preparação e sorteio das tarefas',
    texto: 'Os sacerdotes do turno dormiam em dependências do santuário e eram acordados para o serviço. A tradição judaica descreve sorteios para repartir as tarefas do dia — cinzas, altar, incenso, lâmpadas — para que ninguém disputasse as funções honrosas. O texto bíblico mostra os turnos organizados; o detalhe do sorteio diário é tradição posterior, declarada.',
    referencias: [
      { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 9, rotulo: 'Lucas 1:9' },
      { bookId: '1cr', bookName: '1 Crônicas', chapter: 24, verse: 19, rotulo: '1 Crônicas 24:19' },
    ],
  },
  {
    hora: 'Primeira luz',
    titulo: 'Retirada das cinzas e fogo reacendido',
    texto: 'Em vestes de linho, o sacerdote recolhia as cinzas do holocausto da noite junto ao altar e as punha ao lado; depois, trocava de roupa e levava as cinzas para fora do acampamento, a lugar limpo. Lenha nova era arrumada e o fogo, que nunca devia apagar, recebia o sacrifício do dia.',
    imagem: IMG_AMANHECER,
    imagemAlt: 'Sacerdote em vestes de linho ao amanhecer carregando as cinzas em bacia de bronze diante do altar aceso e da pia',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 10, rotulo: 'Levítico 6:10' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 13, rotulo: 'Levítico 6:13' },
    ],
  },
  {
    hora: 'Manhã',
    titulo: 'Lavagem e vestimenta',
    texto: 'Antes de ministrar, mãos e pés eram lavados na pia de bronze entre o altar e a tenda. O sacerdote comum vestia túnica, calções, cinto e mitra de linho; o sumo sacerdote, nos dias comuns, as vestes de glória com éfode e peitoral. Ministrar sem lavar ou sem as vestes era falta mortal.',
    imagem: IMG_BACIA,
    imagemAlt: 'Sacerdote lavando as mãos na pia de bronze entre o altar e a entrada da tenda',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 20, rotulo: 'Êxodo 30:20' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 43, rotulo: 'Êxodo 28:43' },
    ],
  },
  {
    hora: 'Manhã',
    titulo: 'O cordeiro da manhã',
    texto: 'O holocausto contínuo abria o culto público: um cordeiro de um ano, com oferta de manjares e libação de vinho. Ao redor dele se encaixavam as ofertas particulares trazidas pelo povo durante o dia — sacrifícios de gratidão, votos, ofertas pelo pecado e pela culpa.',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 29, verse: 39, rotulo: 'Êxodo 29:39' },
      { bookId: 'num', bookName: 'Números', chapter: 28, verse: 4, rotulo: 'Números 28:4' },
    ],
  },
  {
    hora: 'Manhã, dentro da tenda',
    titulo: 'Lâmpadas preparadas e incenso queimado',
    texto: 'No Lugar Santo, o sacerdote aparava os pavios e preparava as sete lâmpadas do candelabro, e queimava incenso no altar de ouro diante do véu. Do lado de fora, o povo orava à hora do incenso — foi assim que a multidão esperava Zacarias, espantada com a demora.',
    imagem: IMG_CANDELABRO,
    imagemAlt: 'Sacerdote acendendo as lâmpadas do candelabro de ouro no Lugar Santo',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 7, rotulo: 'Êxodo 30:7' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 10, rotulo: 'Lucas 1:10' },
    ],
  },
  {
    hora: 'Durante o dia',
    titulo: 'Ofertas do povo e ensino',
    texto: 'Famílias traziam ofertas ao pátio; sacerdotes examinavam animais, aspergiam sangue, queimavam porções e separavam as partes sacerdotais. Entre um serviço e outro, o sacerdote ensinava a lei e julgava questões de pureza e de direito — os lábios do sacerdote guardavam o conhecimento.',
    referencias: [
      { bookId: 'mal', bookName: 'Malaquias', chapter: 2, verse: 7, rotulo: 'Malaquias 2:7' },
      { bookId: 'deu', bookName: 'Deuteronômio', chapter: 17, verse: 9, rotulo: 'Deuteronômio 17:9' },
    ],
  },
  {
    hora: 'Sábado',
    titulo: 'Os pães trocados',
    texto: 'A cada sábado, os doze pães da proposição eram retirados e pães novos, com incenso puro, eram postos na mesa de ouro, em duas fileiras diante do Senhor. Os pães retirados eram comidos pelos sacerdotes em lugar santo — foi desses pães que Davi comeu em fuga, episódio citado por Jesus.',
    imagem: IMG_MESA,
    imagemAlt: 'Sacerdote diante da mesa de ouro com os pães da proposição em duas fileiras no Lugar Santo',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 24, verse: 8, rotulo: 'Levítico 24:8' },
      { bookId: '1sa', bookName: '1 Samuel', chapter: 21, verse: 6, rotulo: '1 Samuel 21:6' },
    ],
  },
  {
    hora: 'Entardecer',
    titulo: 'O cordeiro da tarde e o incenso',
    texto: 'Ao cair da tarde repetia-se o contínuo: segundo cordeiro, manjares e libação. Dentro da tenda, as lâmpadas eram acesas para a noite e o incenso queimava outra vez diante do véu. A hora da oferta da tarde virou hora de oração para Israel inteiro, mesmo longe do santuário.',
    imagem: IMG_INCENSO,
    imagemAlt: 'Sacerdote queimando incenso no altar de ouro diante do véu bordado com querubins',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 8, rotulo: 'Êxodo 30:8' },
      { bookId: 'sal', bookName: 'Salmos', chapter: 141, verse: 2, rotulo: 'Salmos 141:2' },
    ],
  },
  {
    hora: 'Noite',
    titulo: 'Guarda do santuário',
    texto: 'Levitas guardavam as portas e os arredores durante a noite, em postos ao redor do Tabernáculo e, depois, do templo; sacerdotes faziam rondas. Ninguém estranho podia se aproximar: a guarda protegia o santo e o povo ao mesmo tempo.',
    referencias: [
      { bookId: 'num', bookName: 'Números', chapter: 3, verse: 38, rotulo: 'Números 3:38' },
      { bookId: '1cr', bookName: '1 Crônicas', chapter: 9, verse: 27, rotulo: '1 Crônicas 9:27' },
    ],
  },
  {
    hora: 'Fim do turno',
    titulo: 'Encerramento e volta para casa',
    texto: 'Terminado o serviço da semana, o turno entregava as tarefas ao seguinte e os sacerdotes voltavam às suas cidades, onde viviam das porções e dízimos e ensinavam o povo. O fogo do altar, porém, não tinha turno: ficava aceso dia e noite, à espera da manhã seguinte.',
    referencias: [
      { bookId: '2cr', bookName: '2 Crônicas', chapter: 31, verse: 2, rotulo: '2 Crônicas 31:2' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 23, rotulo: 'Lucas 1:23' },
    ],
  },
];

function Campo({ rotulo, texto }: { rotulo: string; texto: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
        {rotulo}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[#3F443C] dark:text-[#C2C7C0]">{texto}</p>
    </div>
  );
}

function RituaisCerimonias({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <section id="santuario-rituais" aria-labelledby="rituais-heading" className="scroll-mt-20 space-y-6">
      <CabecalhoArtigo
        chamada="Publicação I · Tabernáculo de Moisés"
        titulo="Rituais e cerimônias"
        texto="Como cada cerimônia acontecia, quem participava e para que servia: do Dia da Expiação ao Jubileu. O selo separa texto bíblico, tradição e interpretação, e cada artigo traz as referências clicáveis."
      />
      <Figura
        src={IMG_BODE}
        alt="Homem conduzindo o bode emissário com cordão escarlate pelo deserto ao amanhecer, com o acampamento e a fumaça do altar ao longe"
        legenda="O bode emissário levado à terra solitária no Dia da Expiação — reconstrução ilustrada a partir de Levítico 16. O cordão escarlate é detalhe da tradição judaica posterior, declarado no artigo."
      />
      <div className="space-y-6">
        {RITUAIS.map((ritual, indice) => (
          <article key={ritual.titulo} className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-serif text-[19px] font-semibold tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                {String(indice + 1).padStart(2, '0')}
              </span>
              <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
                {ritual.titulo}
              </h4>
              <SeloFonte selo={ritual.selo} />
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <Campo rotulo="Como acontecia" texto={ritual.como} />
              <Campo rotulo="Quem participava" texto={ritual.quem} />
              <Campo rotulo="Finalidade" texto={ritual.finalidade} />
            </div>
            {ritual.paragrafos.map((paragrafo) => (
              <p key={paragrafo.slice(0, 32)} className="mt-3 text-[15px] leading-[1.75] text-[#3F443C] dark:text-[#C2C7C0]">
                {paragrafo}
              </p>
            ))}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ritual.referencias.map((referencia) => (
                <Ref key={referencia.rotulo} hostBridge={hostBridge} referencia={referencia} contexto={ritual.titulo} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AtlasMateriais({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  const [material, setMaterial] = useState<Material>(MATERIAIS[0]);
  return (
    <section id="santuario-materiais" aria-labelledby="materiais-heading" className="scroll-mt-20 space-y-5">
      <CabecalhoArtigo
        chamada="Publicação I · Êxodo 25–28 e 35–39"
        titulo="Atlas dos materiais"
        texto="Os materiais sagrados um a um: origem, características, uso e posição na construção. O simbolismo vem separado — o que o texto declara e o que é interpretação posterior não se misturam."
      />
      <Figura
        src={IMG_MATERIAIS}
        alt="Materiais do Tabernáculo sobre mesa de madeira escura: tecidos azul, púrpura, carmesim e linho branco, ouro, prata, bronze, madeira, peles, pedras preciosas, óleos e especiarias à luz de velas"
        legenda="Tecidos, metais, madeira, peles, pedras, óleos e especiarias das ofertas do povo — reconstrução ilustrada a partir de Êxodo 25 e 35."
      />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Materiais do Tabernáculo">
        {MATERIAIS.map((m) => (
          <button
            key={m.nome}
            type="button"
            onClick={() => setMaterial(m)}
            aria-pressed={material.nome === m.nome}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              material.nome === m.nome
                ? 'border-[#1A524F] bg-[#1A524F] text-white dark:border-[#6BC2B2] dark:bg-[#6BC2B2] dark:text-[#131715]'
                : 'border-[#DCD8CD] bg-white text-[#2C3B24] hover:border-[#A6843E] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#C2C7C0]'
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 shrink-0 rounded-full border border-black/20"
              style={{ backgroundColor: m.cor }}
            />
            {m.nome}
          </button>
        ))}
      </div>
      <article className="rounded-2xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320] sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-8 w-8 shrink-0 rounded-full border border-black/20"
            style={{ backgroundColor: material.cor }}
          />
          <h4 className="font-serif text-[26px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4]">
            {material.nome}
          </h4>
          <SeloFonte selo="Texto + tradição" />
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Origem" texto={material.origem} />
          <Campo rotulo="Características" texto={material.caracteristicas} />
          <Campo rotulo="Utilização" texto={material.uso} />
          <Campo rotulo="Posição na construção" texto={material.posicao} />
        </div>
        <div className="mt-5 max-w-3xl">
          <Campo rotulo="Simbolismo — explícito × interpretação" texto={material.simbolismo} />
        </div>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {material.referencias.map((referencia) => (
            <Ref key={referencia.rotulo} hostBridge={hostBridge} referencia={referencia} contexto={material.nome} />
          ))}
        </div>
      </article>
    </section>
  );
}

function RotinaSacerdote({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <section id="santuario-rotina" aria-labelledby="rotina-heading" className="scroll-mt-20 space-y-5">
      <CabecalhoArtigo
        chamada="Publicação I · o serviço diário"
        titulo="Um dia de serviço do sacerdote"
        texto="A sequência visual do dia sagrado, da retirada das cinzas antes do amanhecer à guarda da noite: preparação, lavagem, vestes, sacrifício, lâmpadas, pães, incenso e encerramento."
      />
      <ol className="space-y-5">
        {ROTINA.map((passo, indice) => (
          <li
            key={passo.titulo}
            className="grid gap-4 rounded-2xl border border-[#E5E3DC] bg-white p-5 dark:border-[#323B36] dark:bg-[#1D2320] sm:grid-cols-[1fr_320px] sm:p-6"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-serif text-[19px] font-semibold tabular-nums text-[#A6843E] dark:text-[#DFB85C]">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
                  {passo.hora}
                </span>
              </div>
              <h4 className="mt-1 font-serif text-[21px] font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]">
                {passo.titulo}
              </h4>
              <p className="mt-2 text-[15px] leading-[1.75] text-[#3F443C] dark:text-[#C2C7C0]">
                {passo.texto}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {passo.referencias.map((referencia) => (
                  <Ref key={referencia.rotulo} hostBridge={hostBridge} referencia={referencia} contexto={passo.titulo} />
                ))}
              </div>
            </div>
            {passo.imagem && (
              <img
                src={passo.imagem}
                alt={passo.imagemAlt ?? ''}
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
                className="aspect-video w-full self-start rounded-xl object-cover"
              />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RituaisMateriaisRotina({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <div className="space-y-10 sm:space-y-14">
      <RituaisCerimonias hostBridge={hostBridge} />
      <AtlasMateriais hostBridge={hostBridge} />
      <RotinaSacerdote hostBridge={hostBridge} />
    </div>
  );
}
