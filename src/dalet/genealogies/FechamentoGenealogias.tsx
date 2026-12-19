import { useEffect, useMemo, useRef, useState } from 'react';
import type { GenealogyHostBridge } from './contracts';

/**
 * DALET | GENEALOGIAS, lote 9 (19 dez 2026): fechamento da
 * revista — glossário hebraico e grego, bibliografia
 * verificável por publicação, marcadores de leitura
 * persistidos, continuar de onde parou, notas de pesquisa no
 * Caderno já existente (base única, pela ponte do módulo) e
 * PDF pela impressão do aparelho, sem biblioteca pesada. Uma
 * rolagem só, nada antigo por baixo, sem duplicar busca,
 * árvore, janela flutuante ou navegação editorial.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

const r = (bookId: string, bookName: string, chapter: number, verse: number): Referencia => ({
  bookId, bookName, chapter, verse, rotulo: `${bookName} ${chapter}:${verse}`,
});

function Ref({ hostBridge, referencia, contexto }: {
  hostBridge: GenealogyHostBridge;
  referencia: Referencia;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() => hostBridge.openVerseInReader({
        bookId: referencia.bookId, bookName: referencia.bookName,
        chapter: referencia.chapter, verse: referencia.verse, personName: contexto,
      })}
      className="rounded-full border border-[#A6843E]/70 px-3 py-1 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

/* ---------------- Glossário hebraico e grego ---------------- */

interface Termo {
  portugues: string;
  original: string;
  lingua: 'hebraico' | 'grego';
  transliteracao: string;
  pronuncia: string;
  significado: string;
  referencia: Referencia;
}

const GLOSSARIO: Termo[] = [
  { portugues: 'Aliança', original: 'בְּרִית', lingua: 'hebraico', transliteracao: 'berit', pronuncia: 'be-RIT', significado: 'Pacto solene de Deus com Noé, Abraão e Israel; a genealogia carrega a promessa de geração em geração.', referencia: r('gen', 'Gênesis', 17, 7) },
  { portugues: 'Casa paterna', original: 'בֵּית אָב', lingua: 'hebraico', transliteracao: 'beit av', pronuncia: 'beit AV', significado: '“Casa do pai”: a família extensa, unidade básica das listas do retorno.', referencia: r('esd', 'Esdras', 2, 59) },
  { portugues: 'Descendência, semente', original: 'זֶרַע', lingua: 'hebraico', transliteracao: 'zera', pronuncia: 'ZE-ra', significado: '“Semente”: descendente singular ou coletivo, do protoevangelho à promessa a Abraão.', referencia: r('gen', 'Gênesis', 3, 15) },
  { portugues: 'Filho', original: 'בֵּן', lingua: 'hebraico', transliteracao: 'ben', pronuncia: 'BEN', significado: 'Filho, mas também descendente, membro de um grupo ou “filho de” uma qualidade — nem sempre filho imediato.', referencia: r('gen', 'Gênesis', 5, 1) },
  { portugues: 'Filho (grego)', original: 'υἱός', lingua: 'grego', transliteracao: 'huios', pronuncia: 'hui-OS', significado: 'Filho; em Lucas, Jesus “como se cuidava, filho de José” e, no fim da lista, filho de Adão, filho de Deus.', referencia: r('luc', 'Lucas', 3, 23) },
  { portugues: 'Geração', original: 'דּוֹר', lingua: 'hebraico', transliteracao: 'dor', pronuncia: 'DOR', significado: 'Geração, época de uma vida; “estas são as gerações” abre as listas de Gênesis.', referencia: r('gen', 'Gênesis', 5, 1) },
  { portugues: 'Geração (grego)', original: 'γενεά', lingua: 'grego', transliteracao: 'genea', pronuncia: 'gue-ne-A', significado: 'Geração; Mateus conta três blocos de quatorze gerações.', referencia: r('mat', 'Mateus', 1, 17) },
  { portugues: 'Genealogia (grego)', original: 'γενεαλογία', lingua: 'grego', transliteracao: 'genealogia', pronuncia: 'gue-ne-a-lo-GUI-a', significado: '“Registro de gerações”: a palavra que dá nome a esta revista.', referencia: r('1ti', '1 Timóteo', 1, 4) },
  { portugues: 'Gerou', original: 'הוֹלִיד', lingua: 'hebraico', transliteracao: 'holid', pronuncia: 'ho-LID', significado: '“Gerou, fez nascer”: pode ligar pai a filho imediato ou ancestral a descendente, com gerações omitidas.', referencia: r('gen', 'Gênesis', 5, 3) },
  { portugues: 'Gerou (grego)', original: 'ἐγέννησεν', lingua: 'grego', transliteracao: 'egennesen', pronuncia: 'e-GUE-ne-sen', significado: '“Gerou”: o verbo que costura a lista de Mateus, nome por nome.', referencia: r('mat', 'Mateus', 1, 2) },
  { portugues: 'Hebreu', original: 'עִבְרִי', lingua: 'hebraico', transliteracao: 'ivri', pronuncia: 'iv-RI', significado: 'Ligado a Éber ou a “do outro lado” do rio; Abraão é chamado hebreu.', referencia: r('gen', 'Gênesis', 14, 13) },
  { portugues: 'Herança', original: 'נַחֲלָה', lingua: 'hebraico', transliteracao: 'nachalah', pronuncia: 'na-kha-LA', significado: 'Porção de terra da família; a genealogia provava o direito a ela.', referencia: r('num', 'Números', 27, 7) },
  { portugues: 'Israel', original: 'יִשְׂרָאֵל', lingua: 'hebraico', transliteracao: 'yisrael', pronuncia: 'is-ra-EL', significado: 'Nome dado a Jacó depois da luta (Gn 32:28) e, depois, ao povo e ao reino do Norte.', referencia: r('gen', 'Gênesis', 32, 28) },
  { portugues: 'Levirato', original: 'יִבּוּם', lingua: 'hebraico', transliteracao: 'yibbum', pronuncia: 'i-BUM', significado: 'Dever do cunhado de casar com a viúva sem filhos e levantar descendência ao irmão morto; pano de fundo de Tamar e Rute.', referencia: r('deu', 'Deuteronômio', 25, 5) },
  { portugues: 'Livro das gerações', original: 'סֵפֶר תּוֹלְדֹת', lingua: 'hebraico', transliteracao: 'sefer toledot', pronuncia: 'SE-fer tol-DOT', significado: '“Livro das gerações de Adão”: a fórmula que estrutura Gênesis.', referencia: r('gen', 'Gênesis', 5, 1) },
  { portugues: 'Messias, ungido', original: 'מָשִׁיחַ', lingua: 'hebraico', transliteracao: 'mashiach', pronuncia: 'ma-SHI-akh', significado: '“Ungido”: rei e sacerdote consagrados com óleo; em grego, Christos.', referencia: r('sal', 'Salmos', 2, 2) },
  { portugues: 'Cristo (grego)', original: 'Χριστός', lingua: 'grego', transliteracao: 'christos', pronuncia: 'khris-TOS', significado: 'Tradução grega de Messias, “ungido”; título de Jesus no fim das duas genealogias.', referencia: r('mat', 'Mateus', 1, 16) },
  { portugues: 'Nações', original: 'גּוֹיִם', lingua: 'hebraico', transliteracao: 'goyim', pronuncia: 'go-IM', significado: 'Povos, nações; Gênesis 10 lista as famílias da terra depois do Dilúvio.', referencia: r('gen', 'Gênesis', 10, 32) },
  { portugues: 'Primogênito', original: 'בְּכוֹר', lingua: 'hebraico', transliteracao: 'bekhor', pronuncia: 'be-KHOR', significado: 'Primeiro filho, com porção dobrada da herança — direito que várias histórias transferem.', referencia: r('deu', 'Deuteronômio', 21, 17) },
  { portugues: 'Primogênito (grego)', original: 'πρωτότοκος', lingua: 'grego', transliteracao: 'prototokos', pronuncia: 'pro-TO-to-kos', significado: 'Primogênito; título de Cristo sobre a criação e os mortos.', referencia: r('col', 'Colossenses', 1, 15) },
  { portugues: 'Raiz, rebento', original: 'שֹׁרֶשׁ / חֹטֶר', lingua: 'hebraico', transliteracao: 'shoresh / choter', pronuncia: 'SHO-resh / KHO-ter', significado: 'Raiz e broto novo do tronco cortado de Jessé (Is 11:1).', referencia: r('isa', 'Isaías', 11, 1) },
  { portugues: 'Registro, livro', original: 'סֵפֶר', lingua: 'hebraico', transliteracao: 'sefer', pronuncia: 'SE-fer', significado: 'Livro, registro escrito; os retornados procuraram o nome no registro das famílias.', referencia: r('esd', 'Esdras', 2, 62) },
  { portugues: 'Sacerdote', original: 'כֹּהֵן', lingua: 'hebraico', transliteracao: 'kohen', pronuncia: 'ko-HEN', significado: 'Descendente de Arão; no retorno, quem não provou a linhagem ficou fora do sacerdócio.', referencia: r('esd', 'Esdras', 2, 63) },
  { portugues: 'Septuaginta', original: 'Ἑβδομήκοντα', lingua: 'grego', transliteracao: 'hebdomékonta', pronuncia: 'eb-do-ME-kon-ta', significado: '“Setenta”: tradução grega antiga do Antigo Testamento, com números próprios em Gênesis 5 e 11.', referencia: r('luc', 'Lucas', 3, 36) },
  { portugues: 'Servo, escrava', original: 'שִׁפְחָה', lingua: 'hebraico', transliteracao: 'shifchah', pronuncia: 'shif-KHA', significado: 'Serva da casa; Agar, Bila e Zilpa geraram filhos reconhecidos na família.', referencia: r('gen', 'Gênesis', 30, 3) },
  { portugues: 'Tribo', original: 'שֵׁבֶט', lingua: 'hebraico', transliteracao: 'shevet', pronuncia: 'SHE-vet', significado: 'Tribo, também “cetro, vara”: os doze filhos viram doze tribos.', referencia: r('gen', 'Gênesis', 49, 28) },
  { portugues: 'Tribo (grego)', original: 'φυλή', lingua: 'grego', transliteracao: 'phyle', pronuncia: 'fi-LE', significado: 'Tribo; as doze tribos reaparecem no Novo Testamento.', referencia: r('apo', 'Apocalipse', 7, 4) },
  { portugues: 'Último Adão (grego)', original: 'ἔσχατος Ἀδάμ', lingua: 'grego', transliteracao: 'eschatos adam', pronuncia: 'ES-kha-tos a-DAM', significado: '“Último Adão”: Cristo como cabeça de uma nova humanidade.', referencia: r('1co', '1 Coríntios', 15, 45) },
  { portugues: 'Ungido do Senhor', original: 'מְשִׁיחַ יְהוָה', lingua: 'hebraico', transliteracao: 'meshiach yhwh', pronuncia: 'me-SHI-akh', significado: 'Título do rei consagrado, de Saul e Davi em diante.', referencia: r('1sa', '1 Samuel', 24, 6) },
  { portugues: 'Virgem, jovem', original: 'עַלְמָה / παρθένος', lingua: 'hebraico', transliteracao: 'almah / parthenos', pronuncia: 'al-MA / par-THE-nos', significado: 'Almah, jovem em idade de casar, em Isaías 7:14; a Septuaginta traduziu parthenos, virgem — debate declarado.', referencia: r('isa', 'Isaías', 7, 14) },
];

/* ---------------- Bibliografia ---------------- */

type TipoFonte = 'Texto bíblico' | 'Tradição textual' | 'Fonte antiga' | 'Obra de referência';

interface Obra {
  titulo: string;
  autor: string;
  tipo: TipoFonte;
  nota: string;
}

interface BibliografiaPublicacao {
  publicacao: string;
  obras: Obra[];
}

const BIBLIOGRAFIA: BibliografiaPublicacao[] = [
  {
    publicacao: 'Publicação I · Adão até Noé',
    obras: [
      { titulo: 'Gênesis 1–5', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária dos dois ramos, das idades e da sobreposição de gerações; cada número cita o versículo.' },
      { titulo: 'Texto Massorético, Pentateuco Samaritano e Septuaginta em Gênesis 5', autor: 'Tradições textuais', tipo: 'Tradição textual', nota: 'Conjuntos separados, nunca misturados nem somados entre tradições; a tradição em uso é declarada na tela.' },
    ],
  },
  {
    publicacao: 'Publicação II · Noé até Abraão',
    obras: [
      { titulo: 'Gênesis 6–11', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária das nações, de Babel e da tabela de Gênesis 11.' },
      { titulo: 'Septuaginta em Gênesis 11 e Lucas 3:36', autor: 'Tradição textual', tipo: 'Tradição textual', nota: 'Cainã II consta só nela e em Lucas; nas outras tradições aparece como “não consta”.' },
    ],
  },
  {
    publicacao: 'Publicação III · Abraão, patriarcas e doze tribos',
    obras: [
      { titulo: 'Gênesis 12–50; Êxodo 1; Números 26; Deuteronômio 33', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária da família, das mães, das bênçãos e das listas das tribos.' },
      { titulo: '1 Crônicas 2–8', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Descendências das tribos conferidas contra Gênesis, divergências declaradas.' },
    ],
  },
  {
    publicacao: 'Publicação IV · Reis de Israel e de Judá',
    obras: [
      { titulo: '1 Samuel–2 Reis; 1–2 Crônicas', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária de parentesco, sucessão e duração; divergências Reis × Crônicas sem correção silenciosa.' },
      { titulo: 'Antiguidades Judaicas, livros VII–X', autor: 'Flávio Josefo (século I)', tipo: 'Fonte antiga', nota: 'Relato antigo dos reis em domínio público, conferido contra o texto bíblico.' },
    ],
  },
  {
    publicacao: 'Publicação V · Genealogias pós-exílicas',
    obras: [
      { titulo: '1 Crônicas 1–9; Esdras 2 e 8; Neemias 7 e 12', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária das famílias do retorno; Esdras 2 × Neemias 7 lado a lado, sem fechar a soma que não fecha.' },
      { titulo: 'Antiguidades Judaicas, livro XI', autor: 'Flávio Josefo (século I)', tipo: 'Fonte antiga', nota: 'Versão antiga do retorno em domínio público, com divergências declaradas quando existem.' },
    ],
  },
  {
    publicacao: 'Publicação VI · Genealogia de Jesus Cristo',
    obras: [
      { titulo: 'Mateus 1:1–17; Lucas 3:23–38', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária das duas listas, nome por nome, com omitidos e hipóteses declarados.' },
      { titulo: 'História Eclesiástica I.7', autor: 'Eusébio de Cesareia (século IV), citando Júlio Africano', tipo: 'Fonte antiga', nota: 'Base antiga da hipótese do levirato, em domínio público; apresentada como hipótese, não fato.' },
    ],
  },
  {
    publicacao: 'Publicação VII · Profecias messiânicas',
    obras: [
      { titulo: 'Gênesis 3, 12, 17, 22 e 49; Números 24; 2 Samuel 7; Salmo 89; Isaías 7, 9 e 11; Jeremias 23; Miqueias 5', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Cada afirmação com fundamento clicável e contexto; interpretação declarada, sem forçar.' },
      { titulo: 'Septuaginta em Isaías 7:14', autor: 'Tradição textual', tipo: 'Tradição textual', nota: 'Almah × parthenos e o horizonte de Acaz declarados como debate de tradução e leitura.' },
    ],
  },
  {
    publicacao: 'Publicação VIII · Curiosidades e fechamento',
    obras: [
      { titulo: 'Listas e tabelas das publicações I–VII desta revista', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Contagens e tempos sempre com lista, tradição, critério e modelo declarados; nenhuma data absoluta como certeza.' },
      { titulo: 'Concordância de Strong (números H/G)', autor: 'James Strong (1890), domínio público', tipo: 'Obra de referência', nota: 'Número de referência nas fichas quando registrado; a definição completa fica no estudo da palavra do aplicativo.' },
    ],
  },
];

/* ---------------- Marcadores e continuar lendo ---------------- */

interface Secao {
  ancora: string;
  titulo: string;
  publicacao: string;
  publicacaoId: string;
}

const SECOES: Secao[] = [
  { ancora: 'genealogias-adao-noe-artigo', titulo: 'Dez gerações até o Dilúvio', publicacao: 'Adão até Noé', publicacaoId: 'adao-noe' },
  { ancora: 'genealogias-adao-noe-tabela', titulo: 'Tabela de Gênesis 5', publicacao: 'Adão até Noé', publicacaoId: 'adao-noe' },
  { ancora: 'genealogias-adao-noe-calculadora', titulo: 'Calculadora de gerações', publicacao: 'Adão até Noé', publicacaoId: 'adao-noe' },
  { ancora: 'genealogias-noe-abraao-artigo', titulo: 'Das águas à chamada', publicacao: 'Noé até Abraão', publicacaoId: 'noe-abraao' },
  { ancora: 'genealogias-noe-abraao-lacunas', titulo: 'O que a genealogia não conta', publicacao: 'Noé até Abraão', publicacaoId: 'noe-abraao' },
  { ancora: 'genealogias-laboratorio-tradicoes', titulo: 'Laboratório das tradições', publicacao: 'Noé até Abraão', publicacaoId: 'noe-abraao' },
  { ancora: 'genealogias-abraao-patriarcas-artigo', titulo: 'A família de Abraão', publicacao: 'Patriarcas e tribos', publicacaoId: 'abraao-patriarcas' },
  { ancora: 'genealogias-abraao-patriarcas-tribos', titulo: 'Árvore das doze tribos', publicacao: 'Patriarcas e tribos', publicacaoId: 'abraao-patriarcas' },
  { ancora: 'genealogias-reis-artigo', titulo: 'De Davi ao exílio', publicacao: 'Reis', publicacaoId: 'reis-israel-juda' },
  { ancora: 'genealogias-reis-tabelas', titulo: 'Tabelas de reinado', publicacao: 'Reis', publicacaoId: 'reis-israel-juda' },
  { ancora: 'genealogias-pos-exilico-artigo', titulo: 'O retorno e as listas', publicacao: 'Pós-exílicas', publicacaoId: 'pos-exilico' },
  { ancora: 'genealogias-pos-exilico-listas', titulo: 'Esdras 2 × Neemias 7', publicacao: 'Pós-exílicas', publicacaoId: 'pos-exilico' },
  { ancora: 'genealogias-jesus-mateus', titulo: 'Mateus: filho de Davi e de Abraão', publicacao: 'Jesus', publicacaoId: 'genealogia-jesus' },
  { ancora: 'genealogias-jesus-lucas', titulo: 'Lucas: de Jesus a Adão', publicacao: 'Jesus', publicacaoId: 'genealogia-jesus' },
  { ancora: 'genealogias-jesus-comparador', titulo: 'Comparador Mateus × Lucas', publicacao: 'Jesus', publicacaoId: 'genealogia-jesus' },
  { ancora: 'genealogias-profecias-mulher-abraao', titulo: 'Descendência da mulher e de Abraão', publicacao: 'Profecias', publicacaoId: 'profecias-messianicas' },
  { ancora: 'genealogias-profecias-belem', titulo: 'Belém e o Filho de Davi', publicacao: 'Profecias', publicacaoId: 'profecias-messianicas' },
  { ancora: 'genealogias-curiosidades-geracoes-tempo', titulo: 'Quantas gerações, quanto tempo?', publicacao: 'Curiosidades', publicacaoId: 'curiosidades' },
  { ancora: 'genealogias-curiosidades-identidade', titulo: 'Primogênitos, herança e identidade', publicacao: 'Curiosidades', publicacaoId: 'curiosidades' },
  { ancora: 'genealogias-busca', titulo: 'Pesquisa acadêmica e linhagens', publicacao: 'Investigação', publicacaoId: '' },
  { ancora: 'genealogias-arvore', titulo: 'Árvore genealógica', publicacao: 'Investigação', publicacaoId: '' },
  { ancora: 'genealogias-glossario', titulo: 'Glossário hebraico e grego', publicacao: 'Fechamento', publicacaoId: '' },
  { ancora: 'genealogias-bibliografia', titulo: 'Bibliografia', publicacao: 'Fechamento', publicacaoId: '' },
];

const CHAVE_MARCADORES = 'dalet-genealogias-marcadores-v1';
const CHAVE_ULTIMA = 'dalet-genealogias-ultima-leitura-v1';

function lerLista(chave: string): string[] {
  try {
    const bruto = window.localStorage.getItem(chave);
    const lista = bruto ? (JSON.parse(bruto) as unknown) : [];
    return Array.isArray(lista) ? lista.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const estiloImpressao = `
@media print {
  html, body { overflow: visible !important; }
  body * { visibility: hidden !important; }
  #genealogias-pagina, #genealogias-pagina * { visibility: visible !important; }
  #genealogias-pagina {
    position: absolute !important; inset: 0 auto auto 0 !important;
    width: 100% !important; max-width: none !important;
    background: #fff !important; color: #111 !important;
  }
  #genealogias-pagina button, #genealogias-pagina input,
  #genealogias-pagina select, #genealogias-pagina textarea { display: none !important; }
  #genealogias-pagina section, #genealogias-pagina figure { break-inside: avoid; }
  #genealogias-pagina img { max-width: 100% !important; }
}
`;

interface FechamentoGenealogiasProps {
  hostBridge: GenealogyHostBridge;
  publicacaoId: string;
  onIrParaSecao: (secao: Secao) => void;
}

export function FechamentoGenealogias({ hostBridge, publicacaoId, onIrParaSecao }: FechamentoGenealogiasProps) {
  const [busca, setBusca] = useState('');
  const [marcadores, setMarcadores] = useState<string[]>(() => lerLista(CHAVE_MARCADORES));
  const [ultima, setUltima] = useState<string | null>(() => {
    try { return window.localStorage.getItem(CHAVE_ULTIMA); } catch { return null; }
  });
  const [nota, setNota] = useState('');
  const [avisoNota, setAvisoNota] = useState('');
  const ultimaGravada = useRef<string | null>(ultima);

  useEffect(() => {
    try { window.localStorage.setItem(CHAVE_MARCADORES, JSON.stringify(marcadores)); } catch { /* continua na tela */ }
  }, [marcadores]);

  // Continuar de onde parou: a seção visível mais alta fica
  // guardada como ele deixou, sem apagar a escolha dele.
  useEffect(() => {
    const alvos = SECOES
      .map((s) => document.getElementById(s.ancora))
      .filter((el): el is HTMLElement => Boolean(el));
    if (alvos.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting && entrada.target.id !== ultimaGravada.current) {
            ultimaGravada.current = entrada.target.id;
            setUltima(entrada.target.id);
            try { window.localStorage.setItem(CHAVE_ULTIMA, entrada.target.id); } catch { /* sem guardar */ }
          }
        }
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    alvos.forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, [publicacaoId]);

  const termos = useMemo(() => {
    const normalizar = (valor: string) =>
      valor.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const termo = normalizar(busca.trim());
    const ordenados = [...GLOSSARIO].sort((a, b) => a.portugues.localeCompare(b.portugues, 'pt-BR'));
    if (!termo) return ordenados;
    return ordenados.filter((t) =>
      normalizar([t.portugues, t.transliteracao, t.significado, t.lingua].join(' ')).includes(termo),
    );
  }, [busca]);

  const alternarMarcador = (ancora: string) =>
    setMarcadores((atual) =>
      atual.includes(ancora) ? atual.filter((a) => a !== ancora) : [...atual, ancora],
    );

  const secaoUltima = SECOES.find((s) => s.ancora === ultima);
  const marcadas = SECOES.filter((s) => marcadores.includes(s.ancora));

  const salvarNota = () => {
    const texto = nota.trim();
    if (!texto) { setAvisoNota('Escreva a nota antes de guardar no Caderno.'); return; }
    if (!hostBridge.anotarNoCaderno) {
      setAvisoNota('O Caderno não está disponível nesta tela agora; a nota continua escrita aqui.');
      return;
    }
    const ok = hostBridge.anotarNoCaderno({
      titulo: 'Nota de pesquisa — DALET | GENEALOGIAS',
      corpo: texto,
      etiqueta: 'dalet-genealogias',
    });
    setAvisoNota(ok
      ? 'Nota guardada no seu Caderno, na base única de anotações.'
      : 'Não consegui guardar no Caderno agora; a nota continua escrita aqui.');
    if (ok) setNota('');
  };

  return (
    <section aria-labelledby="genealogias-fechamento-heading" className="space-y-5">
      <style>{estiloImpressao}</style>
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Fechamento editorial
        </p>
        <h2 id="genealogias-fechamento-heading" className="mt-1 font-serif text-[28px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[36px]">
          Glossário, fontes e a sua leitura
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Os termos hebraicos e gregos das oito publicações, as fontes de cada
          artigo, marcadores para voltar ao ponto e a revista para guardar em PDF.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {secaoUltima ? (
            <button type="button" onClick={() => onIrParaSecao(secaoUltima)}
              className="rounded-full bg-[#2C3B24] px-4 py-2 text-xs font-bold text-white cursor-pointer dark:bg-[#6BC2B2] dark:text-[#131715]">
              Continuar de onde parei: {secaoUltima.titulo}
            </button>
          ) : null}
          <button type="button" onClick={() => window.print()}
            className="rounded-full border border-[#A6843E] px-4 py-2 text-xs font-bold text-[#8A6D2F] cursor-pointer dark:text-[#DFB85C]">
            Guardar a revista em PDF
          </button>
        </div>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
          O PDF sai pela tela de impressão do seu aparelho: escolha “Salvar como PDF”
          no destino. Sai a publicação aberta com a investigação e o fechamento,
          sem botões; para outra publicação, abra-a antes de imprimir.
        </p>
      </div>

      {/* Marcadores de leitura */}
      <div id="genealogias-marcadores" className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <h3 className="font-serif text-[24px] font-semibold text-[#F5EBD0]">Marcadores de leitura</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#C9B98F]">
          Marque os capítulos que quer revisitar; eles ficam guardados neste aparelho,
          do jeito que você deixar, e levam de volta ao ponto — inclusive trocando
          de publicação quando o capítulo é de outra.
        </p>
        {marcadas.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {marcadas.map((s) => (
              <li key={s.ancora}>
                <button type="button" onClick={() => onIrParaSecao(s)}
                  className="rounded-full bg-[#C69B3A] px-3.5 py-1.5 text-xs font-bold text-[#14100A] cursor-pointer">
                  🔖 {s.publicacao} · {s.titulo}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[#8A7A55]">Nenhum marcador ainda — toque em “Marcar” num capítulo abaixo.</p>
        )}
        <ul className="mt-4 divide-y divide-white/10">
          {SECOES.map((s) => {
            const marcada = marcadores.includes(s.ancora);
            return (
              <li key={s.ancora} className="flex items-center gap-3 py-2.5">
                <button type="button" onClick={() => onIrParaSecao(s)}
                  className="min-w-0 flex-1 text-left cursor-pointer">
                  <span className="block truncate font-serif text-[16px] font-semibold text-[#F5EBD0]">{s.titulo}</span>
                  <span className="block text-xs text-[#C9B98F]">{s.publicacao}</span>
                </button>
                <button type="button" onClick={() => alternarMarcador(s.ancora)} aria-pressed={marcada}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    marcada
                      ? 'border-[#C69B3A] bg-[#C69B3A] text-[#14100A]'
                      : 'border-[#C69B3A]/60 text-[#DFB85C]'
                  }`}>
                  {marcada ? '🔖 Marcado' : 'Marcar'}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Glossário hebraico e grego */}
      <div id="genealogias-glossario" className="scroll-mt-20 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <h3 className="font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">Glossário hebraico e grego</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          {GLOSSARIO.length} termos das oito publicações, em ordem alfabética,
          com original, pronúncia e referência clicável.
        </p>
        <label className="mt-4 block">
          <span className="sr-only">Buscar no glossário</span>
          <input
            type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar termo, ex.: toledot, primogênito, genea"
            className="w-full rounded-xl border border-[#DCD8CD] bg-[#FAF9F5] px-4 py-2.5 text-sm text-[#1E241C] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4]"
          />
        </label>
        {termos.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B6F66] dark:text-[#9AA39C]">Nenhum termo com essa busca.</p>
        ) : (
          <dl className="mt-4 divide-y divide-[#E5E3DC] dark:divide-[#323B36]">
            {termos.map((t) => (
              <div key={`${t.portugues}-${t.transliteracao}`} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:gap-4">
                <div className="min-w-0">
                  <dt className="font-serif text-[17px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                    {t.portugues}{' '}
                    <span lang={t.lingua === 'hebraico' ? 'he' : 'el'} dir={t.lingua === 'hebraico' ? 'rtl' : 'ltr'} className="text-[#8A6D2F] dark:text-[#DFB85C]">{t.original}</span>{' '}
                    <span className="text-sm font-normal italic text-[#6B6F66] dark:text-[#9AA39C]">
                      {t.transliteracao} · {t.pronuncia} · {t.lingua}
                    </span>
                  </dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">{t.significado}</dd>
                </div>
                <div className="shrink-0">
                  <Ref hostBridge={hostBridge} referencia={t.referencia} contexto={`Glossário: ${t.portugues}`} />
                </div>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Bibliografia */}
      <div id="genealogias-bibliografia" className="scroll-mt-20 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <h3 className="font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">Bibliografia</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          As fontes de cada publicação: texto bíblico como fonte primária, tradições
          textuais separadas e fontes antigas em domínio público. Nenhuma obra
          protegida foi copiada nem citada como consultada sem ter sido base do artigo.
        </p>
        <div className="mt-4 space-y-5">
          {BIBLIOGRAFIA.map((bloco) => (
            <div key={bloco.publicacao}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A6843E] dark:text-[#DFB85C]">
                {bloco.publicacao}
              </h4>
              <ul className="mt-2 space-y-2.5">
                {bloco.obras.map((obra) => (
                  <li key={obra.titulo} className="text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                    <span className="mr-2 rounded-full bg-[#FFF3D6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]">
                      {obra.tipo}
                    </span>
                    <strong className="font-serif text-[15px] text-[#1E241C] dark:text-[#F0EDE4]">{obra.titulo}</strong>
                    {' — '}{obra.autor}. {obra.nota}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Notas de pesquisa no Caderno */}
      <div id="genealogias-notas" className="scroll-mt-20 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <h3 className="font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">Notas de pesquisa</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Escreva o que você quer guardar do estudo e mande para o seu Caderno de
          Anotações — a mesma base única de sempre, sem segunda lista escondida.
        </p>
        <label className="mt-4 block">
          <span className="sr-only">Sua nota de pesquisa</span>
          <textarea
            value={nota} onChange={(e) => setNota(e.target.value)} rows={4}
            placeholder="Ex.: conferir por que Mateus omite Acazias, Joás e Amazias…"
            className="w-full rounded-xl border border-[#DCD8CD] bg-[#FAF9F5] px-4 py-3 text-sm leading-relaxed text-[#1E241C] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4]"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={salvarNota}
            className="rounded-full bg-[#2C3B24] px-4 py-2 text-xs font-bold text-white cursor-pointer dark:bg-[#6BC2B2] dark:text-[#131715]">
            Guardar no Caderno
          </button>
          {avisoNota ? (
            <p role="status" className="text-sm text-[#52564E] dark:text-[#C2C7C0]">{avisoNota}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
