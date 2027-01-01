import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadReaderPosition } from '../services/readerPersistenceService';
import { radioLigada } from '../player/radioDalet';
import { DaletIcon } from '../ui';
import { TextoComReferencias } from '../components/TextoComReferencias';
import type { BibliotecaReferencia } from './bibliotecaTipos';
import { carregarDadosServidor } from '../core/dadosServidor';
import { EmptyState, LoadingState } from '../ui';
import capaEnoque from '../../assets/images/textos-antigos-enoque-v1.webp';
import capaJasar from '../../assets/images/textos-antigos-jasar-v1.webp';
import capaJosefo from '../../assets/images/textos-antigos-josefo-v1.webp';
import capaGuerra from '../../assets/images/textos-antigos-guerra-judaica-v1.svg';
import capaPember from '../../assets/images/textos-antigos-pember-v3.svg';
import {
  JOSEFO_ARQUIVO_EN,
  JOSEFO_ARQUIVO_PT,
  JOSEFO_LIVROS,
  consumirPedidoJosefo,
} from '../core/josefoDados';

/**
 * Textos antigos (29 dez 2026): Enoque e Jasar na Biblioteca, só
 * no Modo Estudo (a aba e a vista são filtradas no módulo da
 * Biblioteca), fora do Leitor de 66 livros. O texto integral
 * mora no servidor (public/dados, JSON versionado) e só baixa ao
 * abrir o livro; a cópia fica no aparelho para ler sem internet
 * depois. Selos curtos declaram: fora do cânon e, no Jasar, obra
 * medieval de 1625 — não o livro perdido citado na Bíblia.
 *
 * Cabeçalho no padrão da Biblioteca / Clássicos da fé (print
 * de Genildo, 29 dez 2026): o módulo hospedeiro mostra as abas
 * da Biblioteca e a manchete DALET | BIBLIOTECA; esta vista não
 * repete barra de sumário nem manchete própria. Na leitura, a
 * barra voltar/Ouvir/favorito/PDF com a linha meio transparente
 * de progresso vem logo abaixo da manchete, como no Wesley.
 *
 * Josefo (30 dez 2026) entra na mesma vista, sem vista nova.
 * São duas obras e dois cartões separados (pedido de Genildo,
 * 31 dez 2026: "é outro livro, tem que ficar separado"):
 * História dos Hebreus (Antiguidades completas, Livros I a XX,
 * 256 capítulos) e Guerra Judaica completa (Livros I a VII,
 * 110 capítulos), em public/dados/josefo/, em português e
 * inglês, ligados de Gênesis a Ester, Daniel e aos paralelos
 * do Novo Testamento. O seletor Livros de cada cartão
 * lista só os livros daquela obra — uma entrada por função,
 * sem a Guerra escondida dentro da História. Capas próprias: Antiguidades
 * (textos-antigos-josefo-v1.webp), Josefo escrevendo, e Guerra
 * Judaica (textos-antigos-guerra-judaica-v1.svg), Josefo diante
 * de Jerusalém e do acampamento romano — imagem de outro livro
 * não se empresta. O Leitor chega aqui pelo botão "Ler em Josefo"
 * do painel Comentários, já na seção exata.
 *
 * Português genérico para os livros: cada um tem o seu
 * arquivo PT no servidor (enoque-pt-v1.json, jasar-pt-v1.json),
 * tradução nossa a partir da fonte em domínio público, com selo
 * de IA não revisada. Capítulo ainda sem tradução — ou arquivo
 * PT ainda ausente — cai no inglês integral, declarado na tela;
 * nunca se promete português onde ele não está. A escolha
 * Português/English vale para a lista e para as duas leituras
 * e fica guardada neste aparelho.
 */

/**
 * Nome visível dos livros de Josefo (pedido de Genildo,
 * 31 dez 2026): no índice Livros da História dos Hebreus os
 * livros se chamam História dos Hebreus I a XX, não
 * Antiguidades. O nome acadêmico da obra segue só na
 * descrição/crédito da fonte e nas citações dos Comentários.
 */
const rotuloLivroVisivel = (livro?: { obra: string; rotulo: string }) =>
  !livro ? '' : livro.obra === 'antiguidades'
    ? livro.rotulo.replace('Antiguidades', 'História dos Hebreus')
    : livro.rotulo.replace('Guerra ', 'Guerra Judaica ');
const rotuloObraVisivel = (livro?: { obra: string; rotuloObra: string }) =>
  !livro ? 'História dos Hebreus' : livro.obra === 'antiguidades'
    ? 'História dos Hebreus'
    : livro.rotuloObra;

/**
 * Capa do Pember no mesmo tamanho/modelo 16/9 dos demais cards
 * (pedido de Genildo, 1 jan 2027, pelos prints): uma só imagem
 * larga, com a paisagem ocupando toda a área do card, sem
 * divisão, sem imagem repetida e sem borrão; título e autor
 * dourados integrados à paisagem, do jeito da capa.
 */
const CapaPemberCard = ({ arredondada = false }: { arredondada?: boolean }) => (
  <span className={`relative block aspect-[16/9] w-full min-w-0 overflow-hidden bg-[#171208] ${arredondada ? 'rounded-2xl' : ''}`}>
    <img src={capaPember} alt="" loading="lazy"
      className="absolute inset-0 h-full w-full object-cover" />
  </span>
);

interface ReferenciaAntiga { bookId: string; chapter: number; verseStart: number; verseEnd: number; rotulo: string }
interface VersiculoAntigo { n: number; t: string; referencias?: ReferenciaAntiga[] }
interface CapituloAntigo { capitulo: number; subtitulo?: string; versiculos: VersiculoAntigo[] }
interface LivroAntigo {
  livro: string;
  /** Só no arquivo PT: 'pt' e os capítulos já traduzidos. */
  idioma?: string;
  capitulosTraduzidos?: number[];
  capitulos: CapituloAntigo[];
}

const LIVROS = [
  {
    id: 'enoque',
    obra: null,
    titulo: 'Livro de Enoque',
    arquivo: 'enoque-v1.json',
    arquivoPt: 'enoque-pt-v1.json',
    capa: capaEnoque,
    capitulos: 108,
    fonteEn: 'R. H. Charles, 1917',
    resumo:
      'Visões, juízo e os Vigilantes. Citado em Judas 14–15; não faz parte do cânon.',
    selo: 'Fora do cânon · R. H. Charles, 1917, domínio público',
    seloLeitura: 'fora do cânon',
    capitulosDisponiveis: null as readonly number[] | null,
    marcadorSecao: false,
    chamada:
      'Visões, juízo e os Vigilantes — fora do cânon, citado em Judas 14–15. Fonte: R. H. Charles, 1917, domínio público.',
  },
  {
    id: 'jasar',
    obra: null,
    titulo: 'Livro de Jasar',
    arquivo: 'jasar-v1.json',
    arquivoPt: 'jasar-pt-v1.json',
    capa: capaJasar,
    capitulos: 91,
    fonteEn: 'Moses Samuel, 1840',
    resumo:
      'Da criação aos juízes, recontando as histórias antigas. Não é o Jasar perdido citado em Josué 10:13 e 2 Samuel 1:18.',
    selo: 'Fora do cânon · obra medieval, Veneza 1625 · Moses Samuel, 1840, domínio público',
    seloLeitura: 'fora do cânon · obra medieval, Veneza 1625',
    capitulosDisponiveis: null as readonly number[] | null,
    marcadorSecao: false,
    chamada:
      'Da criação aos juízes — fora do cânon e obra medieval, Veneza 1625; não é o Jasar perdido citado em Josué 10:13 e 2 Samuel 1:18. Fonte: Moses Samuel, 1840, domínio público.',
  },
  {
    id: 'josefo',
    obra: 'antiguidades',
    titulo: 'História dos Hebreus',
    arquivo: JOSEFO_ARQUIVO_EN,
    arquivoPt: JOSEFO_ARQUIVO_PT,
    capa: capaJosefo,
    capitulos: 22,
    fonteEn: 'William Whiston, 1737',
    resumo:
      'Flávio Josefo conta a história do povo hebreu. Antiguidades Judaicas completas, Livros I a XX, em português e inglês, da criação a Floro, na véspera da guerra com Roma.',
    selo: 'Fonte histórica · não faz parte do cânon · Whiston, 1737, domínio público',
    seloLeitura: 'fonte histórica · não faz parte do cânon',
    capitulosDisponiveis: null as readonly number[] | null,
    marcadorSecao: true,
    chamada:
      'Flávio Josefo — fonte histórica, não faz parte do cânon. Antiguidades Judaicas completas, Livros I a XX, em português e inglês. Fonte: William Whiston, 1737, domínio público.',
  },
  {
    id: 'guerra',
    obra: 'guerra',
    titulo: 'Guerra Judaica',
    arquivo: JOSEFO_LIVROS.find((l) => l.obra === 'guerra')!.arquivoEn,
    arquivoPt: JOSEFO_LIVROS.find((l) => l.obra === 'guerra')!.arquivoPt,
    capa: capaGuerra,
    capitulos: 33,
    fonteEn: 'William Whiston, 1737',
    resumo:
      'Flávio Josefo conta a guerra dos judeus contra Roma. Guerra Judaica completa, Livros I a VII, em português e inglês, de Antíoco e os macabeus à queda de Masada e ao fim da história.',
    selo: 'Fonte histórica · não faz parte do cânon · Whiston, 1737, domínio público',
    seloLeitura: 'fonte histórica · não faz parte do cânon',
    capitulosDisponiveis: null as readonly number[] | null,
    marcadorSecao: true,
    chamada:
      'Flávio Josefo — fonte histórica, não faz parte do cânon. Guerra Judaica completa, Livros I a VII, em português e inglês. Fonte: William Whiston, 1737, domínio público.',
  },
  {
    // Pember (pedido de Genildo, 1 jan 2027): estudo clássico
    // de Gênesis 1–6, tradução nossa do original em domínio
    // público; a tradução brasileira publicada é protegida e
    // não foi consultada. Lotes 1–9: capítulos 1 a 16 e
    // apêndices A–C (guardados como 17–19 nos dados, mas
    // mostrados como A, B e C no seletor).
    id: 'pember',
    obra: null,
    titulo: 'As Eras Mais Primitivas da Terra',
    arquivo: 'pember-v1.json',
    arquivoPt: 'pember-pt-v1.json',
    capa: capaPember,
    capitulos: 19,
    fonteEn: 'G. H. Pember, 1889',
    resumo:
      'G. H. Pember estuda Gênesis 1–6: a criação, o intervalo, a queda e os dias de Noé, e a ligação com o espiritualismo e a teosofia do seu tempo.',
    selo: 'Estudo clássico · interpretação do autor · G. H. Pember, 1889, domínio público',
    seloLeitura: 'estudo clássico · interpretação do autor',
    capitulosDisponiveis: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] as readonly number[] | null,
    marcadorSecao: true,
    chamada:
      'G. H. Pember — estudo clássico de Gênesis 1–6, interpretação do autor, em português e inglês. Capítulos 1 a 16 e apêndices A–C aqui. Fonte: Earth’s Earliest Ages, 5ª edição, 1889, domínio público.',
  },
] as const;

type LivroId = (typeof LIVROS)[number]['id'];
const CHAVE = 'dalet-textos-antigos-v1';
const CHAVE_IDIOMA = 'dalet-textos-antigos-idioma-v1';
type Idioma = 'pt' | 'en';

/** Valida o envelope já desembrulhado e confere o livro certo. */
function validarLivroDe(id: LivroId) {
  return (dados: unknown): dados is LivroAntigo => {
    if (!dados || typeof dados !== 'object') return false;
    const d = dados as LivroAntigo;
    return d.livro === id && Array.isArray(d.capitulos) &&
      d.capitulos.every((c) => typeof c?.capitulo === 'number' && Array.isArray(c.versiculos));
  };
}

/** Ícone de tradução (tipo Chrome): sem rótulo visível; passar
 * o mouse mostra "Tradutor", clicar abre Português/English,
 * clicar de novo fecha. A escolha segue guardada no aparelho. */
function Tradutor({ idioma, trocarIdioma }: { idioma: Idioma; trocarIdioma: (novo: Idioma) => void }) {
  const [aberto, setAberto] = useState(false);
  return (
    <span className="relative inline-flex">
      <button type="button" title="Tradutor" aria-label="Tradutor" aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
        className="flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h9M8.5 3v2c0 3.5-2.2 6.8-5 8.5M6 8.5c1.2 2.3 3.4 4.4 6 5.5" />
          <path d="M12.5 21l4.5-10 4.5 10M14.2 17h5.6" />
        </svg>
      </button>
      {aberto && (
        <span className="absolute right-0 top-full z-20 mt-2 flex flex-col gap-1 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-2 shadow-lg" role="group" aria-label="Tradutor">
          {([['pt', 'Português'], ['en', 'English']] as const).map(([valor, rotulo]) => (
            <button key={valor} type="button" aria-pressed={idioma === valor}
              onClick={() => { trocarIdioma(valor); setAberto(false); }}
              className={`min-h-[48px] cursor-pointer whitespace-nowrap rounded-full px-6 text-left text-sm font-semibold ${idioma === valor ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'text-[var(--dalet-ink)]'}`}>
              {rotulo}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

export function TextosAntigosView({ onAbrirReferencia }: { onAbrirReferencia?: (referencia: BibliotecaReferencia) => void } = {}) {
  const fontSizePx = loadReaderPosition().fontSizePx;
  const [voz, setVoz] = useState<'parada'|'falando'|'pausada'>('parada');
  const [favoritos, setFavoritos] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('dalet-textos-antigos-favoritos-v1') ?? '[]'); } catch { return []; } });
  // "Ler em Josefo" (painel Comentários do Leitor): abre direto
  // no Josefo, no capítulo/seção pedidos, uma vez só.
  const [pedidoJosefo] = useState(consumirPedidoJosefo);
  // "Ler em Josefo" cai no cartão da obra pedida: ligação da
  // Guerra abre Guerra Judaica, não a História dos Hebreus.
  const obraPedido = pedidoJosefo
    ? JOSEFO_LIVROS.find((l) => l.numero === pedidoJosefo.livroNumero)?.obra
    : undefined;
  const [aberto, setAberto] = useState<LivroId | null>(
    pedidoJosefo ? (obraPedido === 'guerra' ? 'guerra' : 'josefo') : null,
  );
  // Cada obra de Josefo tem o seu cartão; o seletor Livros de
  // cada um troca o arquivo só dentro da obra (Antiguidades
  // I-XX num cartão, Guerra I-IV no outro), sem vista nova.
  const [livroJosefo, setLivroJosefo] = useState(pedidoJosefo?.livroNumero ?? 1);
  // Último livro aberto de cada obra nesta sessão: voltar ao
  // cartão retoma onde estava, sem cair no livro da outra obra.
  const [ultimoLivroPorObra, setUltimoLivroPorObra] = useState({
    antiguidades: obraPedido === 'antiguidades' ? pedidoJosefo!.livroNumero : 1,
    guerra: obraPedido === 'guerra' ? pedidoJosefo!.livroNumero : 21,
  });
  const abrirLivroJosefo = (numero: number) => {
    const obra = JOSEFO_LIVROS.find((l) => l.numero === numero)?.obra;
    setLivroJosefo(numero);
    if (obra) setUltimoLivroPorObra((antes) => ({ ...antes, [obra]: numero }));
  };
  const [livro, setLivro] = useState<LivroAntigo | null>(null);
  const [capitulo, setCapitulo] = useState(pedidoJosefo?.capitulo ?? 1);
  const [seletorAberto, setSeletorAberto] = useState<'livros' | 'capitulos' | null>(null);
  const [erro, setErro] = useState(false);
  const [idioma, setIdioma] = useState<Idioma>(() => {
    try { return localStorage.getItem(CHAVE_IDIOMA) === 'en' ? 'en' : 'pt'; }
    catch { return 'pt'; }
  });
  // Tradução PT por livro, baixada só ao abrir o livro em
  // português; `ptAusente` marca arquivo ainda não publicado ou
  // falha de rede, para a tela declarar o inglês em vez de
  // ficar "carregando" para sempre. Trocar o idioma tenta de novo.
  const [ptPorLivro, setPtPorLivro] = useState<Partial<Record<string, LivroAntigo>>>({});
  const [ptAusente, setPtAusente] = useState<Partial<Record<string, boolean>>>({});

  const trocarIdioma = (novo: Idioma) => {
    setIdioma(novo);
    try { localStorage.setItem(CHAVE_IDIOMA, novo); } catch { /* segue sem guardar */ }
  };

  const pararVoz = useCallback(() => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); setVoz('parada'); }, []);
  useEffect(() => pararVoz, [pararVoz, aberto, capitulo, idioma]);
  const alternarFavorito = (id: LivroId) => setFavoritos((antes) => { const novo = antes.includes(id) ? antes.filter((x) => x !== id) : [...antes, id]; try { localStorage.setItem('dalet-textos-antigos-favoritos-v1', JSON.stringify(novo)); } catch {} return novo; });
  const metaBase = LIVROS.find((l) => l.id === aberto);
  const meta = useMemo(() => {
    if (!metaBase) return undefined;
    if (!metaBase.obra) return metaBase;
    const livro = JOSEFO_LIVROS.find((l) => l.numero === livroJosefo && l.obra === metaBase.obra)
      ?? JOSEFO_LIVROS.find((l) => l.obra === metaBase.obra)!;
    return {
      ...metaBase,
      arquivo: livro.arquivoEn,
      arquivoPt: livro.arquivoPt,
      capa: livro.obra === 'guerra' ? capaGuerra : metaBase.capa,
      capitulos: livro.capitulos,
      chamada: livro.obra === 'guerra'
        ? `Flávio Josefo, Guerra Judaica, ${livro.rotulo.replace('Guerra ', 'Livro ')} — fonte histórica, não faz parte do cânon. Em português e inglês. Fonte: William Whiston, 1737, domínio público.`
        : `Flávio Josefo — fonte histórica, não faz parte do cânon. Antiguidades Judaicas, ${livro.rotulo.replace('Antiguidades ', 'Livro ')}, em português e inglês. Fonte: William Whiston, 1737, domínio público.`,
    };
  }, [metaBase, livroJosefo]);
  // Chave de posição/cache: Josefo guarda por livro (I e II
  // têm capítulos próprios); os demais, pelo id como sempre.
  const chaveLivro = meta
    ? meta.obra
      ? `josefo-livro${livroJosefo}`
      : meta.id
    : '';
  // Os arquivos das duas obras de Josefo trazem livro: 'josefo'
  // no envelope; o cartão Guerra valida contra o mesmo id.
  const dadosId: LivroId = meta?.id === 'guerra' ? 'josefo' : (meta?.id ?? 'enoque');
  const livroPt = meta ? ptPorLivro[chaveLivro] : undefined;
  const temPt = Boolean(livroPt);

  useEffect(() => {
    if (!meta) return;
    let vivo = true;
    setLivro(null); setErro(false); setSeletorAberto(null);
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
      const guardado = salvo[chaveLivro] ?? (chaveLivro === 'josefo-livro1' ? salvo.josefo : undefined);
      setCapitulo(Math.min(Math.max(1, guardado ?? 1), meta.capitulos));
    } catch { setCapitulo(1); }
    carregarDadosServidor(meta.arquivo, validarLivroDe(dadosId))
      .then((d) => { if (vivo) setLivro(d); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  useEffect(() => {
    if (!meta || idioma !== 'pt' || temPt) return;
    let vivo = true;
    setPtAusente((antes) => ({ ...antes, [chaveLivro]: false }));
    carregarDadosServidor(meta.arquivoPt, validarLivroDe(dadosId))
      .then((d) => { if (vivo) setPtPorLivro((antes) => ({ ...antes, [chaveLivro]: d })); })
      .catch(() => { if (vivo) setPtAusente((antes) => ({ ...antes, [chaveLivro]: true })); });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta, idioma, temPt]);

  // Clicar num capítulo vai ao começo do texto daquele capítulo,
  // não ao topo da tela (relato de Genildo, 29 dez 2026, Jasar
  // 1 → 2 caindo na barra de menus/sumário). A rolagem espera a
  // grade fechar e o capítulo novo renderizar (altura muda), e
  // desconta a barra fixa da leitura para o primeiro versículo
  // não ficar escondido atrás dela.
  const inicioCapituloRef = useRef<HTMLElement | null>(null);
  const barraLeituraRef = useRef<HTMLElement | null>(null);
  const rolarPendenteRef = useRef(false);
  const rolarAoInicioDoCapitulo = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const area = document.getElementById('dalet-workspace');
      const alvo = inicioCapituloRef.current;
      if (!area || !alvo) return;
      const alturaBarraLeitura = (barraLeituraRef.current?.getBoundingClientRect().height ?? 0) + 8;
      const destino = area.scrollTop + alvo.getBoundingClientRect().top
        - area.getBoundingClientRect().top - alturaBarraLeitura;
      area.scrollTo({ top: Math.max(0, destino) });
      alvo.focus({ preventScroll: true });
    }));
  };
  useEffect(() => {
    if (!rolarPendenteRef.current) return;
    rolarPendenteRef.current = false;
    rolarAoInicioDoCapitulo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capitulo]);

  // Seção pedida pelo Leitor: quando o texto carrega, pousa nela.
  const secaoPedidaRef = useRef<number | null>(pedidoJosefo?.secao ?? null);
  useEffect(() => {
    if (!livro || secaoPedidaRef.current === null) return;
    const alvo = document.getElementById(`textos-antigos-secao-${secaoPedidaRef.current}`);
    if (!alvo) return;
    secaoPedidaRef.current = null;
    requestAnimationFrame(() => alvo.scrollIntoView({ block: 'start' }));
  }, [livro, capitulo]);

  const irCapitulo = (n: number) => {
    if (!meta) return;
    const alvo = Math.min(Math.max(1, n), meta.capitulos);
    // Capítulo ainda não disponível não abre
    // página em branco: o seletor já o mostra desativado.
    if (meta.capitulosDisponiveis && !meta.capitulosDisponiveis.includes(alvo)) return;
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
      localStorage.setItem(CHAVE, JSON.stringify({ ...salvo, [chaveLivro]: alvo }));
    } catch { /* leitura segue sem guardar */ }
    if (alvo === capitulo) {
      // Mesmo capítulo: sem troca de estado, rola direto.
      rolarAoInicioDoCapitulo();
    } else {
      rolarPendenteRef.current = true;
      setCapitulo(alvo);
    }
  };

  const ouvirCapitulo = () => {
    const capAtual = (idioma === 'pt' ? ptPorLivro[chaveLivro] : undefined)?.capitulos.find((c) => c.capitulo === capitulo) ?? livro?.capitulos.find((c) => c.capitulo === capitulo);
    if (!meta || !capAtual || !('speechSynthesis' in window) || radioLigada()) return;
    if (voz === 'falando') { window.speechSynthesis.pause(); setVoz('pausada'); return; }
    if (voz === 'pausada') { window.speechSynthesis.resume(); setVoz('falando'); return; }
    window.speechSynthesis.cancel();
    for (const v of capAtual.versiculos) { const fala = new SpeechSynthesisUtterance(v.t); fala.lang = idioma === 'pt' ? 'pt-BR' : 'en-US'; fala.onend = () => { if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) setVoz('parada'); }; window.speechSynthesis.speak(fala); }
    setVoz('falando');
  };
  if (!meta) {
    return (
      <section aria-label="Textos antigos" className="min-w-0 max-w-full space-y-5 overflow-x-clip">
        <p className="text-center text-base leading-relaxed text-[var(--dalet-ink-muted)]">Escritos antigos e estudos clássicos fora do cânon, para estudo e comparação — nunca no lugar das Escrituras.</p>
        <section id="textos-antigos-livros" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">Livros</h2>
            <Tradutor idioma={idioma} trocarIdioma={trocarIdioma} />
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2">
            {LIVROS.map((l) => (
              <button key={l.id} type="button" onClick={() => { if (l.obra) setLivroJosefo(ultimoLivroPorObra[l.obra]); setAberto(l.id); }}
                className="min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
                {l.id === 'pember' ? (
                  <CapaPemberCard />
                ) : l.capa ? (
                  <img src={l.capa} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                ) : (
                  <span className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-1 bg-[var(--dalet-olive-900)] px-6 text-center">
                    <span className="font-dalet-display text-3xl font-semibold text-[var(--dalet-ivory)]">{l.titulo}</span>
                    <span className="text-sm font-semibold text-[var(--dalet-gold-500)]">Flávio Josefo · História dos Hebreus e Guerra Judaica</span>
                  </span>
                )}
                <span className="block space-y-2 p-5">
                  <span className="block break-words font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">{l.titulo}</span>
                  <span className="block break-words text-sm leading-6 text-[var(--dalet-ink)]">{l.resumo}</span>
                  <span className="block break-words text-xs font-semibold text-[var(--dalet-ink-muted)]">{l.id === 'josefo' ? 'História dos Hebreus I a XX · 256 capítulos' : l.id === 'guerra' ? 'Guerra Judaica I a VII · 110 capítulos' : l.id === 'pember' ? '16 capítulos e apêndices A–C' : `${l.capitulos} capítulos`} · {l.selo}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </section>
    );
  }

  const capEn = livro?.capitulos.find((c) => c.capitulo === capitulo);
  const capPt = idioma === 'pt'
    ? livroPt?.capitulos.find((c) => c.capitulo === capitulo)
    : undefined;
  const cap = capPt ?? capEn;
  const emPortugues = Boolean(capPt);
  const carregandoPt = idioma === 'pt' && !temPt && !ptAusente[chaveLivro];
  return (
    <section aria-label={meta.titulo} className="min-w-0 max-w-full space-y-5 overflow-x-clip">
      {/* Barra da leitura no mesmo padrão dos Clássicos da fé
          (print de Genildo, Wesley): voltar com o título, Ouvir,
          favorito e Imprimir/PDF; abaixo, o botão Capítulo com a
          grade e o tradutor por ícone, sem duplicar função. */}
      <section id="textos-antigos-capitulos" ref={barraLeituraRef} className="dalet-biblioteca-nao-imprimir sticky top-0 z-10 -mx-1 space-y-2 bg-[var(--dalet-ivory)] px-1 pb-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => { pararVoz(); setAberto(null); }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]">
            <DaletIcon name="arrow-left" size={15} /> {meta.titulo}
          </button>
          <span className="flex-1" />
          <button type="button" onClick={ouvirCapitulo} aria-label={voz === 'falando' ? 'Pausar a leitura em voz alta' : 'Ouvir este capítulo'}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]">
            <DaletIcon name={voz === 'falando' ? 'pause' : 'headphones'} size={15} />
            {voz === 'falando' ? 'Pausar' : voz === 'pausada' ? 'Continuar ouvindo' : 'Ouvir'}
          </button>
          {voz !== 'parada' && (
            <button type="button" onClick={pararVoz} aria-label="Parar a leitura em voz alta"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]">
              <DaletIcon name="stop" size={15} /> Parar
            </button>
          )}
          <button type="button" onClick={() => alternarFavorito(meta.id)} aria-pressed={favoritos.includes(meta.id)}
            aria-label={favoritos.includes(meta.id) ? 'Remover dos favoritos' : 'Favoritar este livro'}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]">
            <DaletIcon name="star" size={16} />
          </button>
          <button type="button" onClick={() => window.print()}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-ink)]">
            Imprimir / salvar em PDF
          </button>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-[var(--dalet-border)]/60" role="progressbar" aria-label="Progresso no livro" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((capitulo / meta.capitulos) * 100)}>
          <div className="h-full rounded-full bg-[var(--dalet-gold-600)]/70 transition-[width] duration-150" style={{ width: `${(capitulo / meta.capitulos) * 100}%` }} />
        </div>
        <div className="relative flex flex-wrap items-center gap-2">
          {/* Josefo (pedido de Genildo, 30 dez 2026): onde ficava
              o botão verde Capítulo entra o botão Livros, que abre
              todos os livros (I, II, …); onde ficavam Livro I/II
              entra o botão Capítulos, que abre os capítulos do
              livro aberto. Nos demais textos antigos, só Capítulos. */}
          {meta.obra && (
            <button type="button" onClick={() => setSeletorAberto((v) => (v === 'livros' ? null : 'livros'))}
              aria-expanded={seletorAberto === 'livros'} aria-controls="textos-antigos-grade-livros"
              className="min-h-[48px] cursor-pointer rounded-full bg-[var(--dalet-olive-900)] px-6 text-sm font-semibold text-[var(--dalet-ivory)]">
              Livros {seletorAberto === 'livros' ? '▴' : '▾'}
            </button>
          )}
          <button type="button" onClick={() => setSeletorAberto((v) => (v === 'capitulos' ? null : 'capitulos'))}
            aria-expanded={seletorAberto === 'capitulos'} aria-controls="textos-antigos-grade-capitulos"
            className={`min-h-[48px] cursor-pointer rounded-full px-6 text-sm font-semibold ${meta.obra ? 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]' : 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'}`}>
            Capítulos {seletorAberto === 'capitulos' ? '▴' : '▾'}
          </button>
          <Tradutor idioma={idioma} trocarIdioma={trocarIdioma} />
          {seletorAberto === 'livros' && meta.obra && (
            <div id="textos-antigos-grade-livros" role="dialog" aria-label={`Livros de ${meta.titulo}`}
              className="absolute left-0 top-full z-20 mt-2 flex max-h-[calc(100dvh-10rem)] w-full min-w-0 max-w-2xl flex-col rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left shadow-lg sm:max-h-[70dvh] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">{meta.titulo}</h2>
                <button type="button" onClick={() => setSeletorAberto(null)} aria-label="Fechar livros"
                  className="min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] text-base font-semibold text-[var(--dalet-ink)]">✕</button>
              </div>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">Toque no livro para abrir os capítulos dele</p>
              <nav aria-label="Livros" className="mt-3 grid max-h-[42dvh] min-h-0 grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain pr-1 sm:max-h-[50dvh] sm:grid-cols-3">
                {JOSEFO_LIVROS.filter((l) => l.obra === meta.obra).map((l) => (
                  <button key={l.numero} type="button" aria-pressed={livroJosefo === l.numero}
                    aria-current={livroJosefo === l.numero ? 'page' : undefined}
                    onClick={() => { pararVoz(); setSeletorAberto(null); abrirLivroJosefo(l.numero); }}
                    className={`min-h-[56px] cursor-pointer rounded-md px-3 text-sm font-semibold ${livroJosefo === l.numero ? 'border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'}`}>
                    {rotuloLivroVisivel(l)}
                    <span className="block text-xs font-medium opacity-80">{l.capitulos} capítulos</span>
                  </button>
                ))}
              </nav>
            </div>
          )}
          {seletorAberto === 'capitulos' && (
            <div id="textos-antigos-grade-capitulos" role="dialog" aria-label={`Capítulos de ${meta.titulo}`}
              className="absolute left-0 top-full z-20 mt-2 flex max-h-[calc(100dvh-10rem)] w-full min-w-0 max-w-2xl flex-col rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left shadow-lg sm:max-h-[70dvh] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">{meta.titulo}</h2>
                <button type="button" onClick={() => setSeletorAberto(null)} aria-label="Fechar capítulos"
                  className="min-h-[48px] min-w-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] text-base font-semibold text-[var(--dalet-ink)]">✕</button>
              </div>
              <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">{meta.obra ? `${rotuloLivroVisivel(JOSEFO_LIVROS.find((l) => l.numero === livroJosefo))} · ` : ''}{meta.id === 'pember' ? 'Toque no capítulo (1–16) ou no apêndice (A–C) para abrir' : `Toque no capítulo (1–${meta.capitulos}) para abrir${meta.capitulosDisponiveis ? ` · disponível agora: capítulo ${meta.capitulosDisponiveis.join(', ')}` : ''}`}</p>
              <nav aria-label="Capítulos" className="mt-3 grid max-h-[42dvh] min-h-0 grid-cols-5 gap-1.5 overflow-y-auto overscroll-contain pr-1 sm:max-h-[50dvh] sm:grid-cols-6">
                {Array.from({ length: meta.capitulos }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" aria-label={meta.id === 'pember' && n > 16 ? `Apêndice ${String.fromCharCode(64 + n - 16)}` : meta.capitulosDisponiveis && !meta.capitulosDisponiveis.includes(n) ? `Capítulo ${n}, ainda não disponível` : `Capítulo ${n}`}
                    disabled={Boolean(meta.capitulosDisponiveis && !meta.capitulosDisponiveis.includes(n))}
                    onClick={() => { setSeletorAberto(null); irCapitulo(n); }}
                    aria-current={n === capitulo ? 'page' : undefined}
                    className={`h-12 cursor-pointer rounded-md font-dalet-mono text-base font-medium disabled:cursor-default disabled:opacity-35 ${n === capitulo ? 'border border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)]'}`}>
                    {meta.id === 'pember' && n > 16 ? String.fromCharCode(64 + n - 16) : n}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </div>
      </section>

      <header className="mx-auto w-full min-w-0 max-w-[760px] space-y-3">
        {meta.id === 'pember' ? (
          <CapaPemberCard arredondada />
        ) : meta.capa ? (
          <img src={meta.capa} alt="" className="aspect-[16/9] w-full min-w-0 rounded-2xl object-cover" />
        ) : (
          <div className="flex aspect-[16/9] w-full min-w-0 flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--dalet-olive-900)] px-6 text-center">
            <span className="font-dalet-display text-4xl font-semibold text-[var(--dalet-ivory)]">{meta.titulo}</span>
            <span className="text-sm font-semibold text-[var(--dalet-gold-500)]">Flávio Josefo · {rotuloObraVisivel(JOSEFO_LIVROS.find((l) => l.numero === livroJosefo))}, {rotuloLivroVisivel(JOSEFO_LIVROS.find((l) => l.numero === livroJosefo)) || 'História dos Hebreus I'}</span>
          </div>
        )}
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">Textos antigos · {meta.obra ? `${rotuloLivroVisivel(JOSEFO_LIVROS.find((l) => l.numero === livroJosefo))} · ` : ''}{meta.id === 'pember' ? '16 capítulos e apêndices A–C' : `${meta.capitulos} capítulos`}</p>
        <h2 className="font-dalet-display break-words text-4xl font-semibold leading-tight text-[var(--dalet-olive-950)]">{meta.titulo}</h2>
        <p className="break-words text-base leading-relaxed text-[var(--dalet-ink-muted)]">{meta.chamada}</p>
      </header>
      <section id="textos-antigos-texto" className="min-w-0">
        {/* Sem título de capítulo repetido no texto: o capítulo
            aparece só no botão Capítulo, como Genildo pediu. */}
        <article ref={inicioCapituloRef} id="textos-antigos-inicio-capitulo" tabIndex={-1}
          aria-label={`${meta.titulo}, ${meta.id === 'pember' && capitulo > 16 ? `apêndice ${String.fromCharCode(64 + capitulo - 16)}` : `capítulo ${capitulo}`}`}
          className="dalet-biblioteca-imprimivel mx-auto w-full min-w-0 max-w-[760px] space-y-4 bg-[var(--dalet-ivory)] px-1 py-2 text-[var(--dalet-ink)] outline-none sm:px-2"
          style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.75 }}>
          {cap?.subtitulo && (
            <h3 className="break-words text-center font-dalet-display text-lg font-semibold text-[var(--dalet-olive-900)]">{cap.subtitulo}</h3>
          )}
          {erro ? (
            <EmptyState title="Não foi possível abrir o texto" description="Confira a internet e tente de novo. Depois da primeira abertura, ele fica guardado neste aparelho." actionLabel="Tentar de novo" onAction={() => { setErro(false); setAberto(null); setTimeout(() => setAberto(meta.id), 0); }} />
          ) : !livro ? (
            <LoadingState title={`Abrindo ${meta.titulo}`} description="Carregando…" />
          ) : (
            <>
            <p className="break-words text-center text-xs font-semibold text-[var(--dalet-ink-muted)]">
              {emPortugues
                ? `Tradução gerada por IA · não revisada · a partir de ${meta.fonteEn} · ${meta.seloLeitura}`
                : carregandoPt
                  ? 'Carregando a tradução…'
                  : idioma === 'pt'
                    ? `Este capítulo ainda está em inglês · ${meta.fonteEn}, domínio público · ${meta.seloLeitura}`
                    : `Texto em inglês · ${meta.fonteEn}, domínio público · ${meta.seloLeitura}`}
            </p>
            {cap?.versiculos.map((v) => (
              <div key={v.n} id={`textos-antigos-secao-${v.n}`} className="scroll-mt-40 space-y-1">
                <p className="break-words text-justify">
                  <sup className="mr-1 text-[0.65em] font-bold text-[var(--dalet-gold-700)]">{meta.marcadorSecao ? `§${v.n}` : v.n}</sup>
                  <TextoComReferencias text={v.t} onOpenReference={(ref) => onAbrirReferencia?.({ bookId: ref.bookId, chapter: ref.chapter, verse: ref.verseStart, rotulo: ref.canonical })} />
                </p>
                {v.referencias && v.referencias.length > 0 && (
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--dalet-ink-muted)]" style={{ fontSize: '13px', lineHeight: 1.5 }}>
                    <span>Texto bíblico:</span>
                    {v.referencias.map((ref) => (
                      <button key={ref.rotulo} type="button"
                        onClick={() => onAbrirReferencia?.({ bookId: ref.bookId, chapter: ref.chapter, verse: ref.verseStart, rotulo: ref.rotulo })}
                        className="min-h-[36px] cursor-pointer font-semibold text-[var(--dalet-wine)] underline-offset-2 hover:underline">
                        {ref.rotulo}
                      </button>
                    ))}
                  </p>
                )}
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" disabled={capitulo <= 1} onClick={() => irCapitulo(capitulo - 1)}
                className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] disabled:opacity-40">← Anterior</button>
              <button type="button" disabled={capitulo >= meta.capitulos || Boolean(meta.capitulosDisponiveis && !meta.capitulosDisponiveis.includes(capitulo + 1))} onClick={() => irCapitulo(capitulo + 1)}
                className="min-h-[48px] cursor-pointer rounded-full border border-[var(--dalet-border)] px-5 text-sm font-semibold text-[var(--dalet-ink)] disabled:opacity-40">Próximo →</button>
            </div>
            </>
          )}
        </article>
      </section>
    </section>
  );
}
