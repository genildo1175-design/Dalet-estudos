import { useEffect, useMemo, useRef, useState } from 'react';
import type { TabernacleHostBridge } from './contracts';

/**
 * DALET | SANTUÁRIO, lote 6 (19 dez 2026): fechamento editorial
 * da revista — glossário hebraico, bibliografia verificável por
 * publicação, marcadores de leitura persistidos, continuar de
 * onde parou, notas de pesquisa ligadas ao Caderno já existente
 * (base única, pela ponte do módulo) e exportação em PDF pela
 * impressão do navegador, sem biblioteca pesada. Só na pasta da
 * página, sem tocar no core e sem duplicar Caderno, janela
 * flutuante ou sumário.
 */

interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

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
      className="rounded-full border border-[#A6843E]/70 px-3 py-1 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 cursor-pointer dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

/* ---------------- Glossário hebraico ---------------- */

interface Termo {
  portugues: string;
  hebraico: string;
  transliteracao: string;
  pronuncia: string;
  significado: string;
  referencia: Referencia;
}

const r = (bookId: string, bookName: string, chapter: number, verse: number): Referencia => ({
  bookId, bookName, chapter, verse, rotulo: `${bookName} ${chapter}:${verse}`,
});

const GLOSSARIO: Termo[] = [
  { portugues: 'Arca da aliança', hebraico: 'אֲרוֹן הַבְּרִית', transliteracao: 'aron haberit', pronuncia: 'a-RON ha-be-RIT', significado: 'Caixa de acácia revestida de ouro que guardava as tábuas da lei, no Santo dos Santos.', referencia: r('exo', 'Êxodo', 25, 10) },
  { portugues: 'Altar', hebraico: 'מִזְבֵּחַ', transliteracao: 'mizbeach', pronuncia: 'miz-BE-ach', significado: '“Lugar de sacrifício”: o altar de bronze do pátio e o altar de ouro do incenso.', referencia: r('exo', 'Êxodo', 27, 1) },
  { portugues: 'Azazel', hebraico: 'עֲזָאזֵל', transliteracao: 'azazel', pronuncia: 'a-za-ZEL', significado: 'Destino do bode emissário no Dia da Expiação; sentido exato debatido.', referencia: r('lev', 'Levítico', 16, 8) },
  { portugues: 'Candelabro', hebraico: 'מְנוֹרָה', transliteracao: 'menorah', pronuncia: 'me-no-RA', significado: 'Candelabro de ouro de sete lâmpadas do Lugar Santo, aceso ao entardecer.', referencia: r('exo', 'Êxodo', 25, 31) },
  { portugues: 'Côvado', hebraico: 'אַמָּה', transliteracao: 'amah', pronuncia: 'a-MA', significado: 'Medida do cotovelo à ponta dos dedos, cerca de 45 cm; base das medidas do santuário.', referencia: r('exo', 'Êxodo', 25, 10) },
  { portugues: 'Cortina, véu', hebraico: 'פָּרֹכֶת', transliteracao: 'parokhet', pronuncia: 'pa-RO-khet', significado: 'Véu bordado que separava o Lugar Santo do Santo dos Santos.', referencia: r('exo', 'Êxodo', 26, 31) },
  { portugues: 'Dia da Expiação', hebraico: 'יוֹם הַכִּפֻּרִים', transliteracao: 'yom hakippurim', pronuncia: 'IOM ha-ki-pu-RIM', significado: 'O dia mais solene do ano: o sumo sacerdote entrava no Santo dos Santos com sangue.', referencia: r('lev', 'Levítico', 16, 29) },
  { portugues: 'Éfode', hebraico: 'אֵפוֹד', transliteracao: 'efod', pronuncia: 'e-FOD', significado: 'Veste do sumo sacerdote sobre os ombros, com duas pedras de ônix com os nomes das tribos.', referencia: r('exo', 'Êxodo', 28, 6) },
  { portugues: 'Holocausto', hebraico: 'עֹלָה', transliteracao: 'olah', pronuncia: 'o-LA', significado: '“O que sobe”: oferta totalmente queimada no altar, voluntária.', referencia: r('lev', 'Levítico', 1, 3) },
  { portugues: 'Incenso', hebraico: 'קְטֹרֶת', transliteracao: 'qetoret', pronuncia: 'ke-TO-ret', significado: 'Mistura aromática sagrada queimada de manhã e à tarde no altar de ouro.', referencia: r('exo', 'Êxodo', 30, 34) },
  { portugues: 'Jubileu', hebraico: 'יוֹבֵל', transliteracao: 'yovel', pronuncia: 'io-VEL', significado: 'Ano 50: liberdade proclamada, terras devolvidas e dívidas perdoadas.', referencia: r('lev', 'Levítico', 25, 10) },
  { portugues: 'Levita', hebraico: 'לֵוִי', transliteracao: 'levi', pronuncia: 'le-VI', significado: 'Descendente de Levi a serviço do santuário; os sacerdotes eram da família de Arão.', referencia: r('num', 'Números', 3, 6) },
  { portugues: 'Lugar Santo', hebraico: 'הַקֹּדֶשׁ', transliteracao: 'haqodesh', pronuncia: 'ha-KO-desh', significado: 'Primeira sala do santuário: candelabro, mesa dos pães e altar do incenso.', referencia: r('exo', 'Êxodo', 26, 33) },
  { portugues: 'Mar de fundição', hebraico: 'הַיָּם הַמּוּצָק', transliteracao: 'hayam hamutsaq', pronuncia: 'ha-IAM ha-mu-TSAK', significado: 'Grande bacia de bronze sobre doze bois no templo de Salomão, para as abluções.', referencia: r('1re', '1 Reis', 7, 23) },
  { portugues: 'Mesa dos pães', hebraico: 'שֻׁלְחָן', transliteracao: 'shulchan', pronuncia: 'shul-CHAN', significado: 'Mesa de ouro com os doze pães da proposição, trocados a cada sábado.', referencia: r('exo', 'Êxodo', 25, 23) },
  { portugues: 'Oferta de manjares', hebraico: 'מִנְחָה', transliteracao: 'minchah', pronuncia: 'min-CHA', significado: 'Oferta de farinha, azeite e incenso, sem fermento nem mel.', referencia: r('lev', 'Levítico', 2, 1) },
  { portugues: 'Oferta pela culpa', hebraico: 'אָשָׁם', transliteracao: 'asham', pronuncia: 'a-SHAM', significado: 'Oferta obrigatória com restituição acrescida, por dano ao próximo ou às coisas sagradas.', referencia: r('lev', 'Levítico', 5, 15) },
  { portugues: 'Oferta pelo pecado', hebraico: 'חַטָּאת', transliteracao: 'chatat', pronuncia: 'cha-TAT', significado: 'Oferta obrigatória pela purificação do pecado involuntário.', referencia: r('lev', 'Levítico', 4, 3) },
  { portugues: 'Pães da proposição', hebraico: 'לֶחֶם הַפָּנִים', transliteracao: 'lechem hapanim', pronuncia: 'LE-khem ha-pa-NIM', significado: '“Pão da Presença”: doze pães diante de Deus, um por tribo.', referencia: r('lev', 'Levítico', 24, 5) },
  { portugues: 'Pátio', hebraico: 'חָצֵר', transliteracao: 'chatser', pronuncia: 'cha-TSER', significado: 'Área cercada ao redor da tenda, onde ficavam altar de bronze e pia.', referencia: r('exo', 'Êxodo', 27, 9) },
  { portugues: 'Peitoral', hebraico: 'חֹשֶׁן', transliteracao: 'choshen', pronuncia: 'CHO-shen', significado: 'Peça sobre o peito do sumo sacerdote com doze pedras e o Urim e Tumim.', referencia: r('exo', 'Êxodo', 28, 15) },
  { portugues: 'Pia de bronze', hebraico: 'כִּיּוֹר', transliteracao: 'kiyor', pronuncia: 'ki-IOR', significado: 'Bacia entre o altar e a tenda onde os sacerdotes lavavam mãos e pés.', referencia: r('exo', 'Êxodo', 30, 18) },
  { portugues: 'Querubins', hebraico: 'כְּרוּבִים', transliteracao: 'keruvim', pronuncia: 'ke-ru-VIM', significado: 'Seres celestiais guardiões; dois de ouro cobriam o propiciatório com as asas.', referencia: r('exo', 'Êxodo', 25, 18) },
  { portugues: 'Sacerdote', hebraico: 'כֹּהֵן', transliteracao: 'kohen', pronuncia: 'ko-HEN', significado: 'Descendente de Arão autorizado a oferecer sacrifícios e entrar no Lugar Santo.', referencia: r('exo', 'Êxodo', 28, 1) },
  { portugues: 'Sacrifício pacífico', hebraico: 'שְׁלָמִים', transliteracao: 'shelamim', pronuncia: 'she-la-MIM', significado: 'Oferta de comunhão: parte para Deus, parte para o sacerdote, parte para a família.', referencia: r('lev', 'Levítico', 3, 1) },
  { portugues: 'Santo dos Santos', hebraico: 'קֹדֶשׁ הַקֳּדָשִׁים', transliteracao: 'qodesh haqodashim', pronuncia: 'KO-desh ha-ko-da-SHIM', significado: 'Sala mais interna, onde ficava a arca; acesso uma vez por ano.', referencia: r('exo', 'Êxodo', 26, 34) },
  { portugues: 'Santuário', hebraico: 'מִקְדָּשׁ', transliteracao: 'miqdash', pronuncia: 'mik-DASH', significado: '“Lugar santo”: o Tabernáculo e, depois, cada templo em Jerusalém.', referencia: r('exo', 'Êxodo', 25, 8) },
  { portugues: 'Shekinah, glória', hebraico: 'שְׁכִינָה', transliteracao: 'shekhinah', pronuncia: 'she-khi-NA', significado: 'Termo posterior para a presença habitante de Deus; a palavra não está no texto bíblico.', referencia: r('exo', 'Êxodo', 40, 34) },
  { portugues: 'Soreg, separação', hebraico: 'סוֹרֵג', transliteracao: 'soreg', pronuncia: 'so-REG', significado: 'Grade de pedra do templo de Herodes que separava o átrio dos gentios, com pedra de aviso.', referencia: r('ato', 'Atos', 21, 28) },
  { portugues: 'Sumo sacerdote', hebraico: 'כֹּהֵן גָּדוֹל', transliteracao: 'kohen gadol', pronuncia: 'ko-HEN ga-DOL', significado: '“Grande sacerdote”: chefe do sacerdócio, único a entrar no Santo dos Santos.', referencia: r('lev', 'Levítico', 21, 10) },
  { portugues: 'Tabernáculo', hebraico: 'מִשְׁכָּן', transliteracao: 'mishkan', pronuncia: 'mish-KAN', significado: '“Morada”: a tenda portátil do deserto onde Deus habitava no meio do povo.', referencia: r('exo', 'Êxodo', 25, 9) },
  { portugues: 'Tenda da congregação', hebraico: 'אֹהֶל מוֹעֵד', transliteracao: 'ohel moed', pronuncia: 'O-hel mo-ED', significado: '“Tenda do encontro”: nome do Tabernáculo como lugar de encontro com Deus.', referencia: r('exo', 'Êxodo', 27, 21) },
  { portugues: 'Templo, casa', hebraico: 'בַּיִת', transliteracao: 'bayit', pronuncia: 'BA-it', significado: '“Casa”: a casa de Deus em Jerusalém, de Salomão a Herodes.', referencia: r('1re', '1 Reis', 6, 1) },
  { portugues: 'Urim e Tumim', hebraico: 'אוּרִים וְתֻמִּים', transliteracao: 'urim vetumim', pronuncia: 'u-RIM ve-tu-MIM', significado: 'Objetos no peitoral usados para consultar a vontade de Deus; forma não descrita.', referencia: r('exo', 'Êxodo', 28, 30) },
];

/* ---------------- Bibliografia ---------------- */

type TipoFonte = 'Texto bíblico' | 'Fonte antiga' | 'Arqueologia' | 'Obra de referência';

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
    publicacao: 'Publicação I · Tabernáculo de Moisés',
    obras: [
      { titulo: 'Êxodo 25–40; Levítico 1–16; Números 3–4', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária de arquitetura, sacerdócio, sacrifícios e rituais; cada afirmação principal cita a passagem.' },
      { titulo: 'Antiguidades Judaicas, livros III–IV', autor: 'Flávio Josefo (século I)', tipo: 'Fonte antiga', nota: 'Descrição antiga do Tabernáculo e das vestes, em domínio público; usada como tradição histórica, não como medida do texto.' },
      { titulo: 'Tratado Yoma e Tamid (Mishná)', autor: 'Tradição judaica compilada cerca de 200 d.C.', tipo: 'Fonte antiga', nota: 'Base das tradições declaradas como posteriores — resguardo, sorteio e rotina — sempre com selo de tradição.' },
    ],
  },
  {
    publicacao: 'Publicação II · Templo de Salomão',
    obras: [
      { titulo: '1 Reis 5–8; 2 Crônicas 2–7', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária da construção, dos utensílios e da dedicação; divergências entre Reis e Crônicas declaradas.' },
      { titulo: 'Antiguidades Judaicas, livro VIII', autor: 'Flávio Josefo (século I)', tipo: 'Fonte antiga', nota: 'Relato antigo do primeiro templo em domínio público, conferido contra o texto bíblico.' },
      { titulo: 'Escavações do monte do templo e arredores', autor: 'Relatórios arqueológicos públicos', tipo: 'Arqueologia', nota: 'Sem escavação no interior da esplanada; o que se afirma vem de áreas vizinhas e é declarado com grau de certeza.' },
    ],
  },
  {
    publicacao: 'Publicação III · Templo Pós-Exílico',
    obras: [
      { titulo: 'Esdras 1–6; Ageu 1–2; Zacarias 3–4', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária do retorno, da oposição e da conclusão da obra.' },
      { titulo: 'Antiguidades Judaicas, livro XI', autor: 'Flávio Josefo (século I)', tipo: 'Fonte antiga', nota: 'Versão antiga do retorno e da reconstrução em domínio público, com divergências declaradas quando existem.' },
      { titulo: 'Cilindro de Ciro (Museu Britânico)', autor: 'Inscrição persa do século VI a.C.', tipo: 'Arqueologia', nota: 'Política de Ciro de restaurar cultos; não menciona Jerusalém pelo nome, limite declarado no artigo.' },
    ],
  },
  {
    publicacao: 'Publicação IV · Templo de Herodes',
    obras: [
      { titulo: 'Mateus 21–24; Marcos 11–13; Lucas 2, 19–21; João 2; Atos 3 e 21', autor: 'Texto bíblico', tipo: 'Texto bíblico', nota: 'Fonte primária de Jesus no templo, da Porta Formosa e da separação dos átrios.' },
      { titulo: 'Guerra Judaica V e Antiguidades XV', autor: 'Flávio Josefo (século I)', tipo: 'Fonte antiga', nota: 'Descrição mais completa do complexo herodiano, em domínio público; medidas dele tratadas como relato antigo.' },
      { titulo: 'Pedra de aviso do soreg e muros da esplanada', autor: 'Achados arqueológicos publicados', tipo: 'Arqueologia', nota: 'Inscrição grega de aviso e cantaria herodiana ainda visível; grau de certeza declarado por item.' },
      { titulo: 'Tratado Midot (Mishná)', autor: 'Tradição judaica compilada cerca de 200 d.C.', tipo: 'Fonte antiga', nota: 'Medidas e portas lembradas pela tradição; usada com selo de tradição, conferida com Josefo.' },
    ],
  },
];

/* ---------------- Marcadores e continuar lendo ---------------- */

interface Secao {
  ancora: string;
  titulo: string;
  publicacao: string;
}

const SECOES: Secao[] = [
  { ancora: 'santuario-planta', titulo: 'A planta interativa', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-curiosidades', titulo: 'Você sabia?', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-vestes', titulo: 'As vestes do sumo sacerdote', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-tipologia', titulo: 'Uma figura do verdadeiro', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-sacerdocio', titulo: 'O sacerdócio', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-enciclopedia-sacrificios', titulo: 'Enciclopédia dos Sacrifícios', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-rituais', titulo: 'Rituais e cerimônias', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-materiais', titulo: 'Atlas dos materiais', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-rotina', titulo: 'Um dia de serviço do sacerdote', publicacao: 'Tabernáculo' },
  { ancora: 'santuario-salomo-davi', titulo: 'Davi e a preparação', publicacao: 'Salomão' },
  { ancora: 'santuario-salomo-dedicacao', titulo: 'Dedicação e oração de Salomão', publicacao: 'Salomão' },
  { ancora: 'santuario-posexilico-retorno', titulo: 'Decreto de Ciro e o retorno', publicacao: 'Pós-Exílico' },
  { ancora: 'santuario-posexilico-cronologia', titulo: 'Cronologia dos marcos', publicacao: 'Pós-Exílico' },
  { ancora: 'santuario-herodes-arquitetura', titulo: 'Complexo com etiquetas', publicacao: 'Herodes' },
  { ancora: 'santuario-herodes-acessos', titulo: 'Átrios e quem podia entrar', publicacao: 'Herodes' },
  { ancora: 'santuario-herodes-portas', titulo: 'Portas históricas', publicacao: 'Herodes' },
  { ancora: 'santuario-herodes-oliveiras', titulo: 'Vista do Monte das Oliveiras', publicacao: 'Herodes' },
  { ancora: 'santuario-herodes-jesus', titulo: 'Jesus e o templo', publicacao: 'Herodes' },
  { ancora: 'santuario-glossario', titulo: 'Glossário hebraico', publicacao: 'Fechamento' },
  { ancora: 'santuario-bibliografia', titulo: 'Bibliografia', publicacao: 'Fechamento' },
];

const CHAVE_MARCADORES = 'dalet-santuario-marcadores-v1';
const CHAVE_ULTIMA = 'dalet-santuario-ultima-leitura-v1';

function lerLista(chave: string): string[] {
  try {
    const bruto = window.localStorage.getItem(chave);
    const lista = bruto ? (JSON.parse(bruto) as unknown) : [];
    return Array.isArray(lista) ? lista.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function irPara(ancora: string) {
  document.getElementById(ancora)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const estiloImpressao = `
@media print {
  html, body { overflow: visible !important; }
  body * { visibility: hidden !important; }
  #santuario-pagina, #santuario-pagina * { visibility: visible !important; }
  #santuario-pagina {
    position: absolute !important; inset: 0 auto auto 0 !important;
    width: 100% !important; max-width: none !important;
    background: #fff !important; color: #111 !important;
  }
  #santuario-pagina button, #santuario-pagina input, #santuario-pagina textarea { display: none !important; }
  #santuario-pagina section, #santuario-pagina figure { break-inside: avoid; }
  #santuario-pagina img { max-width: 100% !important; }
}
`;

export function FechamentoEditorial({ hostBridge }: { hostBridge: TabernacleHostBridge }) {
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

  // Continuar de onde parou: a seção visível mais alta da revista
  // fica guardada como ele deixou, sem apagar a escolha dele.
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
  }, []);

  const termos = useMemo(() => {
    const termo = busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const ordenados = [...GLOSSARIO].sort((a, b) => a.portugues.localeCompare(b.portugues, 'pt-BR'));
    if (!termo) return ordenados;
    return ordenados.filter((t) =>
      [t.portugues, t.transliteracao, t.significado]
        .join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        .includes(termo),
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
      titulo: 'Nota de pesquisa — DALET | SANTUÁRIO',
      corpo: texto,
      etiqueta: 'dalet-santuario',
    });
    setAvisoNota(ok
      ? 'Nota guardada no seu Caderno, na base única de anotações.'
      : 'Não consegui guardar no Caderno agora; a nota continua escrita aqui.');
    if (ok) setNota('');
  };

  return (
    <section aria-labelledby="santuario-fechamento-heading" className="space-y-5">
      <style>{estiloImpressao}</style>
      <div className="border-y-2 border-[#1E241C] py-4 text-center dark:border-[#F0EDE4]">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A6843E] dark:text-[#DFB85C]">
          Fechamento editorial
        </p>
        <h2 id="santuario-fechamento-heading" className="mt-1 font-serif text-[28px] font-semibold leading-tight text-[#1E241C] dark:text-[#F0EDE4] sm:text-[36px]">
          Glossário, fontes e a sua leitura
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Os termos hebraicos das quatro publicações, as fontes de cada artigo,
          marcadores para voltar ao ponto e a revista inteira para guardar em PDF.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {secaoUltima ? (
            <button type="button" onClick={() => irPara(secaoUltima.ancora)}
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
          no destino. Capas, artigos e referências vão legíveis, sem botões.
        </p>
      </div>

      {/* Marcadores de leitura */}
      <div id="santuario-marcadores" className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6">
        <h3 className="font-serif text-[24px] font-semibold text-[#F5EBD0]">Marcadores de leitura</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#C9B98F]">
          Marque os capítulos que quer revisitar; eles ficam guardados neste aparelho,
          do jeito que você deixar, e levam de volta ao ponto.
        </p>
        {marcadas.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {marcadas.map((s) => (
              <li key={s.ancora}>
                <button type="button" onClick={() => irPara(s.ancora)}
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
                <button type="button" onClick={() => irPara(s.ancora)}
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

      {/* Glossário hebraico */}
      <div id="santuario-glossario" className="scroll-mt-20 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <h3 className="font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">Glossário hebraico</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          {GLOSSARIO.length} termos das quatro publicações, em ordem alfabética,
          com hebraico, pronúncia e referência clicável.
        </p>
        <label className="mt-4 block">
          <span className="sr-only">Buscar no glossário</span>
          <input
            type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar termo, ex.: menorah, véu, sacrifício"
            className="w-full rounded-xl border border-[#DCD8CD] bg-[#FAF9F5] px-4 py-2.5 text-sm text-[#1E241C] dark:border-[#3A453F] dark:bg-[#242B27] dark:text-[#F0EDE4]"
          />
        </label>
        {termos.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B6F66] dark:text-[#9AA39C]">Nenhum termo com essa busca.</p>
        ) : (
          <dl className="mt-4 divide-y divide-[#E5E3DC] dark:divide-[#323B36]">
            {termos.map((t) => (
              <div key={t.transliteracao} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:gap-4">
                <div className="min-w-0">
                  <dt className="font-serif text-[17px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                    {t.portugues}{' '}
                    <span lang="he" dir="rtl" className="text-[#8A6D2F] dark:text-[#DFB85C]">{t.hebraico}</span>{' '}
                    <span className="text-sm font-normal italic text-[#6B6F66] dark:text-[#9AA39C]">
                      {t.transliteracao} · {t.pronuncia}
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
      <div id="santuario-bibliografia" className="scroll-mt-20 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <h3 className="font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">Bibliografia</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          As fontes de cada publicação: texto bíblico como fonte primária, fontes
          antigas em domínio público e arqueologia com grau de certeza. Nenhuma
          obra protegida foi copiada nem citada como consultada sem ter sido base do artigo.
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
      <div id="santuario-notas" className="scroll-mt-20 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:p-6 dark:border-[#323B36] dark:bg-[#1D2320]">
        <h3 className="font-serif text-[24px] font-semibold text-[#1E241C] dark:text-[#F0EDE4]">Notas de pesquisa</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Escreva o que você quer guardar do estudo e mande para o seu Caderno de
          Anotações — a mesma base única de sempre, sem segunda lista escondida.
        </p>
        <label className="mt-4 block">
          <span className="sr-only">Sua nota de pesquisa</span>
          <textarea
            value={nota} onChange={(e) => setNota(e.target.value)} rows={4}
            placeholder="Ex.: conferir a divergência da capacidade do mar de fundição entre Reis e Crônicas…"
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
