import { useState } from 'react';
import type { TabernacleHostBridge } from './contracts';
import IMG_VESTES from '../../assets/images/tabernaculo/vestes-sumo-sacerdote.webp';

/**
 * “Tabernáculo: uma figura do verdadeiro” (19 dez 2026): bloco
 * editorial que substitui os cards duplicados sem repetir a
 * imagem frontal 3D — ela permanece só na planta interativa e
 * na aba do templo. Aqui entram curiosidades “Você sabia?”,
 * vestes, tipologia, escala humana, sacrifícios e festas no
 * lugar onde aconteciam e evidência arqueológica com grau de
 * certeza. Visual de revista eletrônica, sem joguinho e sem
 * comparação com imagens repetidas.
 */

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

interface ReferenciaCuriosidade {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

type SeloCuriosidade = 'Texto bíblico' | 'Tradição judaica' | 'Texto + tradição' | 'Interpretação';

interface Curiosidade {
  tema: string;
  pergunta: string;
  texto: string;
  selo: SeloCuriosidade;
  referencias: ReferenciaCuriosidade[];
}

const CURIOSIDADES: Curiosidade[] = [
  {
    tema: 'O sacerdote',
    pergunta: 'O sumo sacerdote ficava resguardado antes do Dia da Expiação?',
    texto: 'A Torá não manda um retiro anual de sete dias. Essa preparação aparece na tradição judaica posterior: o sumo sacerdote era separado por sete dias, com outro sacerdote pronto para substituí-lo se algo o impedisse. Já na consagração de Arão e seus filhos, o texto manda sete dias junto à entrada da tenda. Durante o serviço, vinho e bebida forte eram proibidos para discernir entre o santo e o comum.',
    selo: 'Texto + tradição',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 8, verse: 33, rotulo: 'Levítico 8:33' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 10, verse: 9, rotulo: 'Levítico 10:9' },
    ],
  },
  {
    tema: 'O sacrifício',
    pergunta: 'O animal ficava dias sendo observado pela família?',
    texto: 'Não havia um período geral de observação em casa para todo sacrifício. A exigência era que o animal fosse sem defeito. Um recém-nascido ficava sete dias com a mãe e, do oitavo dia em diante, podia ser aceito como oferta. A observação de quatro dias era específica do cordeiro da Páscoa, separado no dia 10 e sacrificado no dia 14.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 22, verse: 27, rotulo: 'Levítico 22:27' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 3, rotulo: 'Êxodo 12:3' },
    ],
  },
  {
    tema: 'Dia da Expiação',
    pergunta: 'Por que havia dois bodes: um sacrificado e outro para Azazel?',
    texto: 'Os dois bodes eram apresentados juntos e a sorte decidia o destino de cada um. Um era sacrificado como oferta pelo pecado; sobre o outro, vivo, o sumo sacerdote confessava os pecados de Israel e o enviava ao deserto. O sentido exato de “Azazel” é debatido — lugar, nome ligado ao deserto ou ideia de remoção — e o texto não o explica.',
    selo: 'Texto + tradição',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 8, rotulo: 'Levítico 16:8' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 21, rotulo: 'Levítico 16:21' },
    ],
  },
  {
    tema: 'Santidade',
    pergunta: 'O que acontecia se o sacerdote entrasse sem estar em santidade?',
    texto: 'O texto traz advertências severas: entrar no Santo dos Santos fora do tempo e do modo ordenados podia custar a vida; ministrar sem se lavar também. O sacerdote impuro que se aproximasse das ofertas sagradas seria “cortado” da presença do Senhor. Não era uma encenação: o santuário exigia preparo, sangue, lavagem e obediência.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 2, rotulo: 'Levítico 16:2' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 22, verse: 3, rotulo: 'Levítico 22:3' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 20, rotulo: 'Êxodo 30:20' },
    ],
  },
  {
    tema: 'As roupas',
    pergunta: 'A roupa do Dia da Expiação era diferente da roupa normal?',
    texto: 'Era. Nos dias comuns, o sumo sacerdote usava as vestes de glória: éfode, peitoral com doze pedras, manto azul, mitra e lâmina de ouro. No Dia da Expiação, depois de se banhar, vestia somente linho simples — túnica, calções, cinto e mitra de linho. O dia mais solene do ano era também o de roupa mais humilde.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 2, rotulo: 'Êxodo 28:2' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 4, rotulo: 'Levítico 16:4' },
    ],
  },
  {
    tema: 'O manto azul',
    pergunta: 'Para que serviam os sinos na barra da roupa?',
    texto: 'Sinos de ouro e romãs se alternavam na orla do manto azul. O som seria ouvido quando o sumo sacerdote entrasse e saísse do lugar santo, “para que não morra”. O texto liga o som à reverência e ao perigo do serviço, não a um enfeite sem função.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 28, verse: 35, rotulo: 'Êxodo 28:35' },
    ],
  },
  {
    tema: 'Tradição popular',
    pergunta: 'Amarravam uma corda no tornozelo do sumo sacerdote?',
    texto: 'Essa história é muito repetida, mas não aparece em Êxodo nem em Levítico. O texto fala dos sinos do manto, do banho, das vestes de linho, do incenso e do sangue — nenhuma corda para arrastar o corpo se ele morresse atrás do véu. É tradição posterior sem base no relato bíblico.',
    selo: 'Tradição judaica',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 16, verse: 13, rotulo: 'Levítico 16:13' },
    ],
  },
  {
    tema: 'Fogo estranho',
    pergunta: 'O que foi o “fogo estranho” de Nadabe e Abiú?',
    texto: 'Os filhos de Arão ofereceram incenso com fogo que o Senhor “não lhes ordenara” e morreram diante do altar. O texto não detalha se o erro foi a origem das brasas, o incenso, o momento ou a atitude. O que ele deixa claro é que proximidade com o santo não autorizava inventar o culto.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 10, verse: 1, rotulo: 'Levítico 10:1' },
    ],
  },
  {
    tema: 'Os levitas',
    pergunta: 'Com que idade o levita começava e parava de servir?',
    texto: 'Números apresenta faixas conforme a tarefa: dos 30 aos 50 anos para o serviço pesado e o transporte do santuário; em outra contagem, dos 25 aos 50, e depois dos 50 o levita ajudava os irmãos sem carregar as cargas. O texto não fixa a mesma idade para os sacerdotes filhos de Arão.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'num', bookName: 'Números', chapter: 4, verse: 3, rotulo: 'Números 4:3' },
      { bookId: 'num', bookName: 'Números', chapter: 8, verse: 24, rotulo: 'Números 8:24' },
    ],
  },
  {
    tema: 'Páscoa',
    pergunta: 'Por que o cordeiro era escolhido no dia 10?',
    texto: 'Cada família separava um cordeiro ou cabrito sem defeito, macho de um ano, no décimo dia do mês e o guardava até o entardecer do dia 14. Eram quatro dias com o animal em casa antes do sacrifício e da refeição — um detalhe que tornava a Páscoa também uma experiência familiar.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 5, rotulo: 'Êxodo 12:5' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 12, verse: 6, rotulo: 'Êxodo 12:6' },
    ],
  },
  {
    tema: 'A oferta',
    pergunta: 'Toda oferta levava sal?',
    texto: 'Nas ofertas de cereais, sim: o sal não podia faltar, chamado de “sal da aliança”. Fermento e mel, porém, não eram queimados sobre o altar. Pequenos ingredientes carregavam regras próprias e separavam o culto de Israel das práticas ao redor.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 2, verse: 11, rotulo: 'Levítico 2:11' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 2, verse: 13, rotulo: 'Levítico 2:13' },
    ],
  },
  {
    tema: 'As cinzas',
    pergunta: 'Quem tirava as cinzas do altar — e com que roupa?',
    texto: 'Pela manhã, o sacerdote vestia roupas de linho, recolhia as cinzas junto ao altar e depois trocava de roupa para levá-las a um lugar limpo fora do acampamento. Até a limpeza do santuário tinha ordem, lugar e vestimenta próprios.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 10, rotulo: 'Levítico 6:10' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 11, rotulo: 'Levítico 6:11' },
    ],
  },
  {
    tema: 'O fogo contínuo',
    pergunta: 'O fogo do altar podia apagar durante a noite?',
    texto: 'Não. O fogo devia arder continuamente; a cada manhã o sacerdote colocava lenha, arrumava o holocausto e queimava a gordura das ofertas pacíficas. Mais tarde, famílias sorteadas ficaram responsáveis por trazer a lenha em tempos determinados.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 6, verse: 12, rotulo: 'Levítico 6:12' },
      { bookId: 'nee', bookName: 'Neemias', chapter: 10, verse: 34, rotulo: 'Neemias 10:34' },
    ],
  },
  {
    tema: 'Os turnos',
    pergunta: 'Todos os sacerdotes serviam ao mesmo tempo?',
    texto: 'Não. As famílias sacerdotais foram organizadas em 24 turnos, que serviam em rodízio no templo. Zacarias, pai de João Batista, pertencia ao turno de Abias e foi sorteado para queimar o incenso — foi nesse serviço que recebeu o anúncio do nascimento do filho.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: '1cr', bookName: '1 Crônicas', chapter: 24, verse: 7, rotulo: '1 Crônicas 24:7' },
      { bookId: 'luc', bookName: 'Lucas', chapter: 1, verse: 8, rotulo: 'Lucas 1:8' },
    ],
  },
  {
    tema: 'A pia de bronze',
    pergunta: 'De onde veio o bronze da pia?',
    texto: 'A pia e a sua base foram feitas dos espelhos de bronze das mulheres que serviam à entrada da tenda. Objetos pessoais de vaidade viraram instrumento de purificação dos sacerdotes, que lavavam mãos e pés antes de ministrar.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'exo', bookName: 'Êxodo', chapter: 38, verse: 8, rotulo: 'Êxodo 38:8' },
      { bookId: 'exo', bookName: 'Êxodo', chapter: 30, verse: 19, rotulo: 'Êxodo 30:19' },
    ],
  },
  {
    tema: 'Os pães',
    pergunta: 'Quando os doze pães eram trocados?',
    texto: 'A cada sábado, pães novos eram postos diante do Senhor e os antigos eram comidos pelos sacerdotes em lugar santo. Doze pães, um por tribo, ficavam continuamente sobre a mesa — Israel representado diante de Deus semana após semana.',
    selo: 'Texto bíblico',
    referencias: [
      { bookId: 'lev', bookName: 'Levítico', chapter: 24, verse: 8, rotulo: 'Levítico 24:8' },
      { bookId: 'lev', bookName: 'Levítico', chapter: 24, verse: 9, rotulo: 'Levítico 24:9' },
    ],
  },
];

function Curiosidades({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
  return (
    <section id="santuario-curiosidades" aria-labelledby="curiosidades-heading" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <CabecalhoRevista
          chamada="Você sabia? · sacerdote, santuário e sacrifício"
          titulo="Curiosidades do serviço sagrado"
          texto="Detalhes da cultura judaica em volta do santuário: preparo, roupas, animais, cinzas, lenha e turnos. Cada curiosidade declara se vem do texto bíblico, da tradição ou da interpretação — e a referência abre na janela flutuante, sem sair da página."
        />
        <p className="shrink-0 border-y border-[#A6843E]/60 px-3 py-2 font-serif text-sm italic text-[#8A6D2F] dark:text-[#DFB85C]">
          {CURIOSIDADES.length} perguntas de revista
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {CURIOSIDADES.map((curiosidade, indice) => (
          <article
            key={curiosidade.pergunta}
            className={`flex min-w-0 flex-col rounded-2xl border p-5 ${
              indice === 0
                ? 'border-[#3A2E18] bg-[#14100A] text-[#F5EBD0] md:col-span-2 xl:col-span-1'
                : 'border-[#E5E3DC] bg-white dark:border-[#323B36] dark:bg-[#1D2320]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-serif text-[28px] font-semibold leading-none ${indice === 0 ? 'text-[#DFB85C]' : 'text-[#A6843E] dark:text-[#DFB85C]'}`}>
                {String(indice + 1).padStart(2, '0')}
              </span>
              <span className={`text-[10px] font-bold uppercase tracking-[0.16em] ${indice === 0 ? 'text-[#C9B98F]' : 'text-[#A6843E] dark:text-[#DFB85C]'}`}>
                {curiosidade.tema}
              </span>
              <span className={`ml-auto rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
                curiosidade.selo === 'Texto bíblico'
                  ? 'bg-[#EEF6F5] text-[#1A524F] dark:bg-[#1D312D] dark:text-[#82D0C2]'
                  : 'bg-[#FFF3D6] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]'
              }`}>
                {curiosidade.selo}
              </span>
            </div>
            <h4 className={`mt-3 font-serif text-[21px] font-semibold leading-snug ${indice === 0 ? 'text-[#F5EBD0]' : 'text-[#1E241C] dark:text-[#F0EDE4]'}`}>
              Você sabia? {curiosidade.pergunta}
            </h4>
            <p className={`mt-2 flex-1 text-sm leading-relaxed ${indice === 0 ? 'text-[#E8DFC8]' : 'text-[#3F443C] dark:text-[#C2C7C0]'}`}>
              {curiosidade.texto}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {curiosidade.referencias.map((referencia) => (
                <button
                  key={referencia.rotulo}
                  type="button"
                  onClick={() => hostBridge.openVerseInReader({
                    bookId: referencia.bookId,
                    bookName: referencia.bookName,
                    chapter: referencia.chapter,
                    verse: referencia.verse,
                    elementName: curiosidade.pergunta,
                  })}
                  className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    indice === 0
                      ? 'border-[#C69B3A]/70 text-[#F5EBD0] hover:bg-white/10'
                      : 'border-[#A6843E]/70 text-[#8A6D2F] hover:bg-[#A6843E]/10 dark:text-[#DFB85C]'
                  }`}
                >
                  {referencia.rotulo}
                </button>
              ))}
            </div>
          </article>
        ))}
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
    <section id="santuario-vestes" aria-labelledby="vestes-heading" className="scroll-mt-20 space-y-4">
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
    <section id="santuario-tipologia" aria-labelledby="tipologia-heading" className="scroll-mt-20 space-y-4">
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
    <section id="santuario-escala" aria-labelledby="escala-heading" className="scroll-mt-20 space-y-4">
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
    <section id="santuario-sacrificios" aria-labelledby="sacrificios-heading" className="scroll-mt-20 space-y-4">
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
    <section id="santuario-arqueologia" aria-labelledby="arqueologia-heading" className="scroll-mt-20 space-y-4">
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

export function FiguraDoVerdadeiro({
  hostBridge,
}: {
  hostBridge: TabernacleHostBridge;
}) {
  return (
    <div className="space-y-10 sm:space-y-14">
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Edição especial · o santuário por dentro
        </p>
        <h2 className="mt-1 font-serif text-[32px] font-semibold leading-tight tracking-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[44px]">
          Tabernáculo: uma figura do verdadeiro
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          “Figura e sombra das coisas celestiais” (Hebreus 8:5): curiosidades do serviço,
          vestes do sumo sacerdote, tipologia, medidas e evidências — apontando para Cristo,
          sem repetir a imagem da planta interativa.
        </p>
      </div>
      <Curiosidades hostBridge={hostBridge} />
      <VestesSacerdote hostBridge={hostBridge} />
      <Tipologia hostBridge={hostBridge} />
      <EscalaHumana />
      <SacrificiosFestas hostBridge={hostBridge} />
      <Arqueologia />
    </div>
  );
}
