import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { carregarDadosServidor } from '../../core/dadosServidor';
import { getBiblicalTextService } from '../../services/biblicalTextService';
import { readerFontFamilyStyle, readerStrongAboveLineHeight, type ReaderFontFamily, type ReaderOriginalTranslation, type ReaderTextColorId } from '../../services/readerDisplayPrefs';
import { buildStrongPreview, strongPreviewPosition, type StrongPreviewContent } from '../../services/strongPreview';
import { StrongPreviewBalloon } from './StrongPreviewBalloon';
import { falarTexto, pararVoz } from '../pronuncia';
import { VERSE_HIGHLIGHT_OPTIONS, type VerseHighlightTone } from '../../core/biblicalBooks';
import { DaletIcon } from '../../ui';
import {
  casarTokensOriginal,
  type TokenOriginalStrong,
} from './strongOriginal';

export type LadoDividido = 'outra' | 'hebraico' | 'grego' | 'aramaico';
interface DadosOriginal { livros: Record<string, Record<string, string[]>> }
const ARQUIVOS: Record<string, { arquivo: string; credito: string; rtl: boolean }> = {
  hebraico: { arquivo: 'original-hebraico-1-v1.json', credito: 'Westminster Leningrad Codex (domínio público) · Open Scriptures Hebrew Bible, CC BY 4.0', rtl: true },
  grego: { arquivo: 'original-grego-v1.json', credito: 'SBL Greek New Testament, CC BY 4.0 · Society of Biblical Literature e Logos Bible Software', rtl: false },
  aramaico: { arquivo: 'original-aramaico-v1.json', credito: 'Peshitta, British and Foreign Bible Society 1905 (domínio público) · edição digital CC BY 4.0', rtl: true },
};
const validar = (d: unknown): d is DadosOriginal =>
  !!d && typeof d === 'object' && 'livros' in (d as object);
interface DadosTemposHebraico { livros: Record<string, Record<string, number[]>> }
const validarTempos = (d: unknown): d is DadosTemposHebraico =>
  !!d && typeof d === 'object' && 'livros' in (d as object);

export default function TelaDivididaOriginal({ bookId, bookName, chapter, testament, modoSimples, traducaoAtual, fontSizePx, selectedVerseNumber, versosPortugues = [], onPalavra, strongOriginal = false, strongSizePercent = 100, traducaoOriginal = 'atual', previewTransliteration = false, previewPronunciation = false, transliterationFontFamily = 'classica', transliterationColor = 'padrao', transliterationSizePercent = 100, pronunciationFontFamily = 'classica', pronunciationColor = 'padrao', pronunciationSizePercent = 100, onAnotarVersiculo, onEstudoVersiculo, ladoForcado, principal = false }: {
  bookId: string; bookName?: string; chapter: number; testament: 'AT' | 'NT'; modoSimples: boolean;
  /** Tradução em português por versículo (índice 0 = v.1), para a
   *  tela inteira do original mostrar a tradução embaixo de cada
   *  linha. Sem ela, a tela inteira mostra só o original. */
  versosPortugues?: string[];
  traducaoAtual: 'ARC' | 'CVC'; fontSizePx: number;
  /** Originais como Bíblia principal (30 dez 2026): palavra abre o
   *  Strong e o número abre a barrinha do versículo, como no texto
   *  em português. */
  selectedVerseNumber?: number | null;
  onPalavra?: (palavra: string, versiculo: number, textoVersiculo: string, indicePalavra: number, codigoConfirmado?: string) => void;
  onNumeroVersiculo?: (versiculo: number) => void;
  /** Aa → número Strong também nos originais (30 dez 2026): só
   *  hebraico e grego, onde o interlinear confirma a palavra.
   *  Aramaico fica sem número. Cor/tamanho: os mesmos do Aa. */
  strongOriginal?: boolean;
  strongSizePercent?: number;
  /** Aa → tradução embaixo do original na tela inteira (30 dez
   *  2026): 'atual' acompanha a leitura, ARC/CVC fixa, 'nenhuma'
   *  mostra só o original. */
  traducaoOriginal?: ReaderOriginalTranslation;
  /** Aa: transliteração/pronúncia EMBAIXO de cada linha do
   *  original (correção de Genildo, 30 dez 2026) — não no balão. */
  previewTransliteration?: boolean;
  previewPronunciation?: boolean;
  /** Aa: fonte, cor e tamanho próprios de cada linha embaixo. */
  transliterationFontFamily?: ReaderFontFamily;
  transliterationColor?: ReaderTextColorId;
  transliterationSizePercent?: number;
  pronunciationFontFamily?: ReaderFontFamily;
  pronunciationColor?: ReaderTextColorId;
  pronunciationSizePercent?: number;
  /** Mesma barrinha de propriedades do português (print de
   *  Genildo, 30 dez 2026): Anotar e Estudo & Exegese do
   *  versículo, vindos do Leitor. */
  onAnotarVersiculo?: (versiculo: number) => void;
  onEstudoVersiculo?: (versiculo: number) => void;
  /** Bíblia principal escolhida na barra do Leitor (30 dez 2026):
   *  hebraico/grego/aramaico como leitura, sem duplicar a tela.
   *  Forçado, some o seletor interno deste lado. */
  ladoForcado?: LadoDividido;
  principal?: boolean;
}) {
  const opcoes: { id: LadoDividido; rotulo: string }[] = [
    { id: 'outra', rotulo: traducaoAtual === 'ARC' ? 'CVC' : 'ARC' },
    ...(!modoSimples && testament === 'AT' ? [{ id: 'hebraico' as const, rotulo: 'Hebraico' }] : []),
    ...(!modoSimples && testament === 'NT' ? [{ id: 'grego' as const, rotulo: 'Grego' }, { id: 'aramaico' as const, rotulo: 'Aramaico' }] : []),
  ];
  const [lado, setLado] = useState<LadoDividido>(() => {
    try { const s = localStorage.getItem('dalet-tela-dividida-lado-v1'); if (s) return s as LadoDividido; } catch { /* aparelho sem armazenamento */ }
    return modoSimples ? 'outra' : testament === 'AT' ? 'hebraico' : 'grego';
  });
  const ladoEfetivo = ladoForcado ?? (opcoes.some((o) => o.id === lado) ? lado : opcoes[0].id);
  const [versos, setVersos] = useState<string[] | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let ativo = true; setVersos(null); setErro(false);
    const carregar = async (): Promise<string[]> => {
      if (ladoEfetivo === 'outra') {
        const outra = traducaoAtual === 'ARC' ? 'CVC' : 'ARC';
        const r = await getBiblicalTextService().getChapterVerses(bookId, chapter, outra);
        const arr: string[] = [];
        for (const v of r.verses) arr[v.verseNumber - 1] = v.text;
        return arr;
      }
      if (ladoEfetivo === 'hebraico') {
        const partes = await Promise.all([1, 2, 3].map((n) =>
          carregarDadosServidor<DadosOriginal>(`original-hebraico-${n}-v1.json`, validar)));
        for (const parte of partes) {
          const achado = parte.livros[bookId]?.[String(chapter)];
          if (achado) return achado;
        }
        return [];
      }
      const dados = await carregarDadosServidor<DadosOriginal>(ARQUIVOS[ladoEfetivo].arquivo, validar);
      return dados.livros[bookId]?.[String(chapter)] ?? [];
    };
    carregar().then((v) => { if (ativo) setVersos(v); }).catch(() => { if (ativo) setErro(true); });
    return () => { ativo = false; };
  }, [bookId, chapter, ladoEfetivo, traducaoAtual]);
  // Número Strong nos originais: busca os tokens do capítulo só
  // com a opção ligada e lado hebraico/grego; desligado, nada é
  // buscado e o texto fica como sempre.
  const mostrarStrong =
    strongOriginal && (ladoEfetivo === 'hebraico' || ladoEfetivo === 'grego');
  // Tokens também sem o número ligado: o balão da prévia da
  // ficha ao passar o mouse precisa do código confirmado. Só busca
  // com o lado original aberto — nada em segundo plano.
  const buscarTokens = ladoEfetivo === 'hebraico' || ladoEfetivo === 'grego';
  const [tokensCarregados, setTokensCarregados] = useState(false);
  const [tokensCapitulo, setTokensCapitulo] = useState<
    Map<number, TokenOriginalStrong[]>
  >(new Map());
  useEffect(() => {
    if (!buscarTokens) { setTokensCapitulo(new Map()); setTokensCarregados(false); return; }
    let ativo = true; setTokensCarregados(false);
    import('../../services/wordStudyService')
      .then(({ fetchChapterOriginalStrongTokens }) =>
        fetchChapterOriginalStrongTokens(bookId, chapter),
      )
      .then((mapa) => { if (ativo) { setTokensCapitulo(mapa); setTokensCarregados(true); } })
      .catch(() => { if (ativo) { setTokensCapitulo(new Map()); setTokensCarregados(true); } });
    return () => { ativo = false; };
  }, [buscarTokens, bookId, chapter]);
  const tokensPorVerso = useMemo(() => {
    const out = new Map<number, (TokenOriginalStrong | null)[]>();
    if (!buscarTokens || !versos) return out;
    versos.forEach((texto, i) => {
      if (!texto) return;
      const palavras = texto.split(/\s+/).filter(Boolean);
      out.set(i + 1, casarTokensOriginal(palavras, tokensCapitulo.get(i + 1) ?? []));
    });
    return out;
  }, [buscarTokens, versos, tokensCapitulo]);
  // Balão da palavra (mouse/foco): MESMO cartão da prévia da
  // ficha Strong do texto em português (print de Genildo, 30 dez
  // 2026) — código, original, transliteração, pronúncia,
  // definição, ocorrências e selo; clique abre a ficha completa.
  const [balao, setBalao] = useState<{ code: string; left: number; top: number; side: 'acima' | 'abaixo'; content: StrongPreviewContent | null } | null>(null);
  const balaoTimerRef = useRef<number | null>(null);
  const balaoTokenRef = useRef(0);
  const esconderBalao = useCallback(() => {
    balaoTokenRef.current += 1;
    if (balaoTimerRef.current !== null) {
      window.clearTimeout(balaoTimerRef.current);
      balaoTimerRef.current = null;
    }
    setBalao(null);
  }, []);
  const mostrarBalao = (e: { currentTarget: HTMLElement }, _palavra: string, token: TokenOriginalStrong | null) => {
    if (!token?.code) return;
    const r = e.currentTarget.getBoundingClientRect();
    const anchor = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    if (balaoTimerRef.current !== null) window.clearTimeout(balaoTimerRef.current);
    const meuToken = balaoTokenRef.current + 1;
    balaoTokenRef.current = meuToken;
    balaoTimerRef.current = window.setTimeout(() => {
      balaoTimerRef.current = null;
      const position = strongPreviewPosition(anchor, { width: window.innerWidth, height: window.innerHeight });
      setBalao({ code: token.code, ...position, content: null });
      void import('../../services/wordStudyService')
        .then(({ fetchStrongEntryResult }) => fetchStrongEntryResult(token.code))
        .then((result) => {
          if (balaoTokenRef.current !== meuToken) return;
          setBalao((antes) => antes && antes.code === token.code
            ? { ...antes, content: buildStrongPreview(token.code, result) } : antes);
        })
        .catch(() => {
          if (balaoTokenRef.current !== meuToken) return;
          setBalao((antes) => antes && antes.code === token.code
            ? { ...antes, content: buildStrongPreview(token.code, { status: 'error', error: undefined as never }) } : antes);
        });
    }, 220);
  };
  useEffect(() => { esconderBalao(); }, [bookId, chapter, ladoEfetivo, esconderBalao]);
  useEffect(() => {
    if (!balao) return;
    const fechar = () => esconderBalao();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') esconderBalao(); };
    window.addEventListener('scroll', fechar, { capture: true, passive: true });
    window.addEventListener('resize', fechar);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('scroll', fechar, { capture: true });
      window.removeEventListener('resize', fechar);
      window.removeEventListener('keydown', esc);
    };
  }, [balao, esconderBalao]);
  const rtl = ladoEfetivo !== 'outra' && ARQUIVOS[ladoEfetivo].rtl;
  // Áudio do original: hebraico com voz própria do Dalet (929
  // capítulos gravados, 1 jan 2027, servidos do Backblaze pelo
  // /api/audio, com tempos por versículo para ouvir um versículo
  // ou daqui até o fim); grego pela voz do aparelho. Aramaico
  // (escrita siríaca) não tem voz nos aparelhos comuns: sem
  // botão, com aviso honesto. Sem voz do idioma, aviso na tela
  // em vez de leitura errada com voz portuguesa.
  const idiomaVoz = ladoEfetivo === 'hebraico' ? 'he-IL' as const
    : ladoEfetivo === 'grego' ? 'el-GR' as const : null;
  const [ouvindo, setOuvindo] = useState<number | 'capitulo' | null>(null);
  const [semVoz, setSemVoz] = useState(false);
  const [erroAudioHebraico, setErroAudioHebraico] = useState(false);
  const [versoTocando, setVersoTocando] = useState<number | null>(null);
  // Velocidade do áudio gravado em hebraico (pedido de Genildo,
  // 1 jan 2027): lento/rápido sem mudar o tom da voz, como nas
  // aulas com professor, e a escolha continua como ele deixou
  // ao fechar e reabrir (regra de persistência do Dalet).
  const [velocidadeHebraico, setVelocidadeHebraico] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('dalet-audio-hebraico-velocidade-v1'));
      if (Number.isFinite(v) && v >= 0.6 && v <= 1.6) return Math.round(v * 10) / 10;
    } catch { /* aparelho sem armazenamento */ }
    return 1;
  });
  const audioHebraicoRef = useRef<HTMLAudioElement | null>(null);
  // Rolagem acompanhando a marcação do áudio hebraico (defeito
  // apontado por Genildo, 1 jan 2027): a cor andava pelo texto,
  // mas a tela ficava parada e a marcação sumia. Guardamos o
  // elemento de cada versículo (painel e tela inteira) e os
  // recipientes que rolam, para trazer o versículo tocando de
  // volta à vista com rolagem suave.
  const painelRef = useRef<HTMLElement | null>(null);
  const telaInteiraRef = useRef<HTMLDivElement | null>(null);
  const versosPainelRef = useRef(new Map<number, HTMLElement>());
  const versosTelaInteiraRef = useRef(new Map<number, HTMLElement>());
  // Se ele rolar a tela na mão durante a audição, a tela para
  // de seguir sozinha (não puxa de volta); tocar em ouvir de
  // novo religa o acompanhamento.
  const seguirMarcacaoRef = useRef(true);
  const pararEmRef = useRef<number | null>(null);
  const temposRef = useRef<Promise<number[] | null> | null>(null);
  const temposAtuaisRef = useRef<number[] | null>(null);
  const pararAudioHebraico = useCallback(() => {
    audioHebraicoRef.current?.pause();
    pararEmRef.current = null;
    setOuvindo(null);
    setVersoTocando(null);
  }, []);
  useEffect(() => {
    pararVoz(); pararAudioHebraico();
    setSemVoz(false); setErroAudioHebraico(false);
    temposRef.current = null; temposAtuaisRef.current = null;
  }, [bookId, chapter, ladoEfetivo, pararAudioHebraico]);
  useEffect(() => () => { audioHebraicoRef.current?.pause(); }, []);
  // Mudou a velocidade: guarda no aparelho e aplica na hora no
  // áudio que já está tocando, sem reiniciar nem mudar o tom.
  useEffect(() => {
    try { localStorage.setItem('dalet-audio-hebraico-velocidade-v1', String(velocidadeHebraico)); } catch { /* segue sem guardar */ }
    const a = audioHebraicoRef.current;
    if (a) { a.playbackRate = velocidadeHebraico; a.preservesPitch = true; }
  }, [velocidadeHebraico]);
  const carregarTemposHebraico = (): Promise<number[] | null> => {
    if (!temposRef.current) {
      temposRef.current = carregarDadosServidor<DadosTemposHebraico>(
        'hebraico-tempos-v1.json', validarTempos,
      )
        .then((d) => d.livros[bookId]?.[String(chapter)] ?? null)
        .catch(() => null);
    }
    return temposRef.current;
  };
  const ouvirHebraico = async (
    alvo: number | 'capitulo',
    modo: 'capitulo' | 'verso' | 'daqui',
  ) => {
    if (ouvindo === alvo && modo !== 'daqui') { pararAudioHebraico(); return; }
    seguirMarcacaoRef.current = true;
    pararVoz();
    setErroAudioHebraico(false);
    const tempos = await carregarTemposHebraico();
    temposAtuaisRef.current = tempos;
    let audio = audioHebraicoRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audioHebraicoRef.current = audio;
      audio.addEventListener('ended', () => {
        pararEmRef.current = null; setOuvindo(null); setVersoTocando(null);
      });
      audio.addEventListener('error', () => {
        pararEmRef.current = null; setOuvindo(null); setVersoTocando(null);
        setErroAudioHebraico(true);
      });
      audio.addEventListener('timeupdate', () => {
        const a = audioHebraicoRef.current;
        if (!a) return;
        if (pararEmRef.current !== null && a.currentTime >= pararEmRef.current) {
          a.pause(); pararEmRef.current = null;
          setOuvindo(null); setVersoTocando(null);
          return;
        }
        const t = temposAtuaisRef.current;
        if (t) {
          let v = 1;
          for (let i = 0; i < t.length; i += 1) {
            if (a.currentTime >= t[i]) v = i + 1;
          }
          setVersoTocando(v);
        }
      });
    }
    const arquivo = `${bookId}-${String(chapter).padStart(3, '0')}.mp3`;
    const src = `${import.meta.env.BASE_URL}api/audio?f=hebraico/${arquivo}`;
    if (!audio.src.endsWith(src)) audio.src = src;
    const inicio = alvo === 'capitulo' ? 0 : tempos?.[alvo - 1] ?? 0;
    pararEmRef.current =
      modo === 'verso' && alvo !== 'capitulo'
        ? tempos?.[alvo] ?? null
        : null;
    setOuvindo(alvo);
    setVersoTocando(alvo === 'capitulo' ? 1 : alvo);
    const tocar = () => {
      try { audio.currentTime = inicio; } catch { /* segue do começo */ }
      audio.playbackRate = velocidadeHebraico;
      audio.preservesPitch = true;
      audio.play().catch(() => {
        setOuvindo(null); setVersoTocando(null); setErroAudioHebraico(true);
      });
    };
    if (audio.readyState >= 1) tocar();
    else audio.addEventListener('loadedmetadata', tocar, { once: true });
  };
  const ouvir = async (
    alvo: number | 'capitulo',
    texto: string,
    modo: 'capitulo' | 'verso' | 'daqui' = alvo === 'capitulo' ? 'capitulo' : 'verso',
  ) => {
    if (!idiomaVoz) return;
    if (ladoEfetivo === 'hebraico') { await ouvirHebraico(alvo, modo); return; }
    if (ouvindo === alvo) { pararVoz(); setOuvindo(null); return; }
    setSemVoz(false); setOuvindo(alvo);
    const r = await falarTexto(texto, idiomaVoz, {
      rate: 0.8, onFim: () => setOuvindo(null),
    });
    if (r !== 'falando') { setOuvindo(null); setSemVoz(true); }
  };

  // Original independente do português (pedido de Genildo, 30 dez
  // 2026): seleção, marcação, copiar e compartilhar próprios deste
  // lado, sem mexer na seleção/marca do texto em português.
  const [versoSel, setVersoSel] = useState<number | null>(null);
  const [telaInteira, setTelaInteira] = useState(false);
  const [traducaoEmbaixo, setTraducaoEmbaixo] = useState(true);
  // Tradução escolhida no Aa: busca a outra só quando fixada e
  // diferente da leitura; 'atual'/igual usa os versos já em tela,
  // 'nenhuma' não mostra nem busca nada.
  const traducaoEscolhida = traducaoOriginal === 'atual' ? traducaoAtual : traducaoOriginal;
  const [versosOutraTraducao, setVersosOutraTraducao] = useState<string[] | null>(null);
  useEffect(() => {
    if (traducaoEscolhida === 'nenhuma' || traducaoEscolhida === traducaoAtual) {
      setVersosOutraTraducao(null); return;
    }
    let ativo = true;
    getBiblicalTextService().getChapterVerses(bookId, chapter, traducaoEscolhida)
      .then((r) => {
        if (!ativo) return;
        const arr: string[] = [];
        for (const v of r.verses) arr[v.verseNumber - 1] = v.text;
        setVersosOutraTraducao(arr);
      })
      .catch(() => { if (ativo) setVersosOutraTraducao([]); });
    return () => { ativo = false; };
  }, [bookId, chapter, traducaoEscolhida, traducaoAtual]);
  const versosTraducao = traducaoEscolhida === 'nenhuma' ? []
    : traducaoEscolhida === traducaoAtual ? versosPortugues
    : versosOutraTraducao ?? [];
  const [aviso, setAviso] = useState('');
  const chaveMarcas = `dalet-original-marcas-v1:${ladoEfetivo}:${bookId}:${chapter}`;
  // Marca guarda o tom (mesmas bolinhas do português); marcas
  // antigas em hexadecimal são convertidas para o tom mais perto.
  const lerMarcas = (): Record<number, VerseHighlightTone> => {
    try {
      const bruto = JSON.parse(localStorage.getItem(chaveMarcas) ?? '{}') as Record<number, string>;
      const legado: Record<string, VerseHighlightTone> = {
        '#F7E08B': 'amarelo-vivo', '#BFE3B4': 'verde-vivo',
        '#F5C6D6': 'rosa-vivo', '#BDD7F2': 'azul-vivo',
      };
      const out: Record<number, VerseHighlightTone> = {};
      for (const [v, valor] of Object.entries(bruto)) {
        const tom = legado[valor] ?? (valor as VerseHighlightTone);
        if (VERSE_HIGHLIGHT_OPTIONS.some((o) => o.id === tom && o.id !== 'none')) out[Number(v)] = tom;
      }
      return out;
    } catch { return {}; }
  };
  const [marcas, setMarcas] = useState<Record<number, VerseHighlightTone>>(lerMarcas);
  const chaveFavoritos = `dalet-original-favoritos-v1:${ladoEfetivo}:${bookId}:${chapter}`;
  const [favoritos, setFavoritos] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(chaveFavoritos) ?? '[]') as number[]; } catch { return []; }
  });
  useEffect(() => {
    setMarcas(lerMarcas());
    try { setFavoritos(JSON.parse(localStorage.getItem(chaveFavoritos) ?? '[]') as number[]); } catch { setFavoritos([]); }
    setVersoSel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveMarcas, chaveFavoritos]);
  useEffect(() => {
    if (!telaInteira) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setTelaInteira(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [telaInteira]);
  // A marcação do versículo tocando fica sempre visível: quando
  // ela sai da faixa confortável da tela, a rolagem sobe suave
  // e a traz para cerca de um terço da altura. Vale no painel
  // (que rola dentro de si no celular e com a página no
  // computador) e na tela inteira do original.
  useEffect(() => {
    if (!versoTocando || !seguirMarcacaoRef.current) return;
    const el = telaInteira
      ? versosTelaInteiraRef.current.get(versoTocando)
      : versosPainelRef.current.get(versoTocando);
    if (!el) return;
    const comportamento: ScrollBehavior =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const recipiente = telaInteira ? telaInteiraRef.current : painelRef.current;
    if (recipiente && recipiente.scrollHeight > recipiente.clientHeight + 4) {
      const caixa = recipiente.getBoundingClientRect();
      const verso = el.getBoundingClientRect();
      const topo = verso.top - caixa.top;
      if (topo < caixa.height * 0.15 || verso.bottom - caixa.top > caixa.height * 0.85) {
        recipiente.scrollTo({
          top: recipiente.scrollTop + topo - caixa.height * 0.35,
          behavior: comportamento,
        });
      }
    } else {
      const verso = el.getBoundingClientRect();
      if (verso.top < window.innerHeight * 0.15 || verso.bottom > window.innerHeight * 0.85) {
        window.scrollTo({
          top: window.scrollY + verso.top - window.innerHeight * 0.35,
          behavior: comportamento,
        });
      }
    }
  }, [versoTocando, telaInteira]);
  // Bolinha tocada marca naquela cor; tocar na mesma cor ou na
  // bolinha vazia (sem marcação) apaga — igual ao português.
  const marcar = (verso: number, tom: VerseHighlightTone) => {
    setMarcas((antes) => {
      const proxima = { ...antes };
      if (tom === 'none' || proxima[verso] === tom) delete proxima[verso];
      else proxima[verso] = tom;
      try { localStorage.setItem(chaveMarcas, JSON.stringify(proxima)); } catch { /* segue sem guardar */ }
      return proxima;
    });
  };
  const classeMarca = (verso: number) =>
    VERSE_HIGHLIGHT_OPTIONS.find((o) => o.id === marcas[verso])?.surfaceClass ?? '';
  const alternarFavorito = (verso: number) => {
    setFavoritos((antes) => {
      const proxima = antes.includes(verso) ? antes.filter((v) => v !== verso) : [...antes, verso];
      try { localStorage.setItem(chaveFavoritos, JSON.stringify(proxima)); } catch { /* segue sem guardar */ }
      return proxima;
    });
  };
  const referencia = (verso: number) => `${bookName ?? bookId} ${chapter}:${verso}`;
  const textoParaLevar = (verso: number) => {
    const original = versos?.[verso - 1] ?? '';
    const pt = versosTraducao[verso - 1];
    return `${original}\n${referencia(verso)} (${ladoEfetivo})${pt ? `\n${pt} (${traducaoEscolhida})` : ''}`;
  };
  const copiar = async (verso: number) => {
    try { await navigator.clipboard.writeText(textoParaLevar(verso)); setAviso(`Versículo ${verso} copiado.`); }
    catch { setAviso('Não foi possível copiar neste aparelho.'); }
  };
  const compartilhar = async (verso: number) => {
    const texto = textoParaLevar(verso);
    try {
      if (navigator.share) await navigator.share({ title: 'DALET ESTUDOS', text: texto });
      else { await navigator.clipboard.writeText(texto); setAviso(`Versículo ${verso} copiado para compartilhar.`); }
    } catch { /* pessoa cancelou o compartilhamento */ }
  };
  // Barrinha de propriedades do versículo IGUAL à do português
  // (print de Genildo, 30 dez 2026): bolinhas coloridas,
  // compartilhar, copiar, favorito, Anotar, Ouvir daqui e, no
  // Estudo, Estudo & Exegese — tudo deste lado, sem mexer no
  // português. Quebra em linhas no celular, sem rolar de lado.
  const barraVerso = (verso: number) => (
    <span dir="ltr" data-dalet-verse-bar="original"
      className="mt-1.5 flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-1.5 py-1 text-left shadow-sm sm:rounded-full">
      {VERSE_HIGHLIGHT_OPTIONS.map((opt) => {
        const ativa = (marcas[verso] ?? 'none') === opt.id;
        return (
          <button key={opt.id} type="button"
            onClick={() => marcar(verso, opt.id)}
            aria-pressed={ativa} aria-label={opt.label} title={opt.label}
            className={`h-6 w-6 shrink-0 rounded-full border transition-transform cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${opt.swatchClass} ${ativa ? 'ring-2 ring-[var(--dalet-olive-900)] scale-110' : 'hover:scale-110'}`} />
        );
      })}
      <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-[var(--dalet-border)]" />
      <button type="button" onClick={() => void compartilhar(verso)}
        aria-label="Compartilhar versículo" title="Compartilhar versículo"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
        <DaletIcon name="share" size={15} />
      </button>
      <button type="button" onClick={() => void copiar(verso)}
        aria-label="Copiar versículo" title="Copiar versículo"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
        <DaletIcon name="copy" size={15} />
      </button>
      <button type="button" onClick={() => alternarFavorito(verso)}
        aria-label={favoritos.includes(verso) ? 'Remover favorito' : 'Favoritar versículo'}
        aria-pressed={favoritos.includes(verso)}
        title={favoritos.includes(verso) ? 'Remover favorito' : 'Favoritar'}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
        <DaletIcon name="star" size={15}
          className={favoritos.includes(verso) ? 'fill-[var(--dalet-gold-500)] text-[var(--dalet-gold-600)]' : ''} />
      </button>
      {onAnotarVersiculo && (
        <button type="button" onClick={() => onAnotarVersiculo(verso)}
          aria-label="Anotar este versículo no Caderno" title="Anotar no Caderno"
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
          <DaletIcon name="pencil" size={15} /><span>Anotar</span>
        </button>
      )}
      {idiomaVoz && (
        <button type="button"
          onClick={() => void ouvir(verso, (versos ?? []).slice(verso - 1).filter(Boolean).join(' '), 'daqui')}
          aria-label={`Ouvir a partir do versículo ${verso} em ${ladoEfetivo}`}
          title="Ouvir daqui"
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
          <DaletIcon name="volume" size={15} />
          <span>{ouvindo === verso ? 'Parar' : 'Ouvir daqui'}</span>
        </button>
      )}
      {!modoSimples && onEstudoVersiculo && (
        <>
          <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-[var(--dalet-border)]" />
          <button type="button" onClick={() => onEstudoVersiculo(verso)}
            aria-label="Abrir Estudo e Exegese deste versículo" title="Estudo & Exegese"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]">
            <DaletIcon name="compass" size={15} /><span>Estudo &amp; Exegese</span>
          </button>
        </>
      )}
    </span>
  );
  // Palavras clicáveis do original — MESMA renderização na
  // divisão e na tela inteira (antes a tela inteira era texto
  // puro e o Strong do Aa sumia lá). Mouse/foco abre o balão
  // com a prévia da ficha Strong; clique abre a ficha completa.
  const palavrasDoVerso = (texto: string, verso: number) => {
    let indice = -1;
    return texto.split(/(\s+)/).map((parte, j) => {
      if (!parte.trim()) return parte;
      indice += 1;
      const meuIndice = indice;
      const token = tokensPorVerso.get(verso)?.[meuIndice] ?? null;
      const codigo = mostrarStrong ? token?.code ?? null : null;
      const botao = (
        <button key={j} type="button"
          aria-label={codigo ? `${parte}: abrir o Strong ${codigo}` : `${parte}: abrir no Strong`}
          onMouseEnter={(e) => mostrarBalao(e, parte, token)}
          onMouseLeave={esconderBalao}
          onFocus={(e) => mostrarBalao(e, parte, token)}
          onBlur={esconderBalao}
          onClick={() => onPalavra?.(parte, verso, texto, meuIndice, codigo ?? token?.code)}
          className="cursor-pointer rounded px-0.5 touch-manipulation hover:bg-[#F3E9C8] focus:bg-[#F3E9C8]">
          {parte}
        </button>
      );
      return codigo ? (
        <ruby key={j} className="dalet-strong-ruby dalet-strong-interativo">
          {botao}
          <rt aria-hidden="true"
            onClick={() => onPalavra?.(parte, verso, texto, meuIndice, codigo)}>
            {codigo}
          </rt>
        </ruby>
      ) : botao;
    });
  };


  // Transliteração/pronúncia embaixo de cada linha do original
  // (Aa ligado): linha própria por versículo, na ordem das
  // palavras, antes da tradução em português na tela inteira.
  // Palavra sem correspondência confirmada entra como '—', sem
  // inventar. Aramaico não tem essa base: sem linha, com aviso.
  const linhasEmbaixo = (verso: number) => {
    if (!previewTransliteration && !previewPronunciation) return null;
    const tokens = tokensPorVerso.get(verso);
    if (!tokens?.some(Boolean)) return null;
    const linha = (campo: 'transliteration' | 'pronunciation') =>
      tokens.map((tk) => tk?.[campo]?.trim() || '—').join(' ');
    const estiloLinha = (fonte: ReaderFontFamily, tamanho: number) => ({
      ...readerFontFamilyStyle(fonte),
      fontSize: `${(0.72 * tamanho) / 100}em`,
    });
    return (
      <span dir="ltr" lang="pt-BR" className="mt-1 block text-left">
        {previewTransliteration && (
          <span data-dalet-linha="transliteracao" data-dalet-linha-cor={transliterationColor}
            aria-label={`Transliteração: ${linha('transliteration')}`}
            className="dalet-linha-original block italic leading-snug"
            style={estiloLinha(transliterationFontFamily, transliterationSizePercent)}>
            {linha('transliteration')}
          </span>
        )}
        {previewPronunciation && (
          <span data-dalet-linha="pronuncia" data-dalet-linha-cor={pronunciationColor}
            aria-label={`Pronúncia: ${linha('pronunciation')}`}
            className="dalet-linha-original block italic leading-snug"
            style={estiloLinha(pronunciationFontFamily, pronunciationSizePercent)}>
            {linha('pronunciation')}
          </span>
        )}
      </span>
    );
  };

  // Controle de velocidade do hebraico na MESMA barra do botão
  // de ouvir (nada de faixa nova comendo o texto); o mesmo
  // controle aparece na tela inteira do original.
  const controleVelocidadeHebraico = ladoEfetivo === 'hebraico' && versos?.some(Boolean) ? (
    <span dir="ltr" className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--dalet-border)] px-2 text-sm font-semibold">
      <span className="px-1 text-xs opacity-75">Velocidade</span>
      <button type="button" aria-label="Diminuir a velocidade do áudio em hebraico" title="Mais lento"
        disabled={velocidadeHebraico <= 0.6}
        onClick={() => setVelocidadeHebraico((v) => Math.max(0.6, Math.round((v - 0.1) * 10) / 10))}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-base cursor-pointer touch-manipulation disabled:opacity-40">
        −
      </button>
      <span aria-live="polite" className="min-w-[3.2em] text-center tabular-nums">
        {velocidadeHebraico.toFixed(2).replace('.', ',')}×
      </span>
      <button type="button" aria-label="Aumentar a velocidade do áudio em hebraico" title="Mais rápido"
        disabled={velocidadeHebraico >= 1.6}
        onClick={() => setVelocidadeHebraico((v) => Math.min(1.6, Math.round((v + 0.1) * 10) / 10))}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-base cursor-pointer touch-manipulation disabled:opacity-40">
        ＋
      </button>
    </span>
  ) : null;

  return (
    <section ref={painelRef}
      onWheel={() => { seguirMarcacaoRef.current = false; }}
      onTouchMove={() => { seguirMarcacaoRef.current = false; }}
      aria-label={principal ? `Bíblia em ${ladoEfetivo}` : "Texto ao lado"} className="h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 lg:h-auto lg:overflow-visible">
      <div className="mb-3 flex flex-wrap gap-2">
        {!ladoForcado && opcoes.map((o) => (
          <button key={o.id} type="button" aria-pressed={ladoEfetivo === o.id}
            onClick={() => { setLado(o.id); try { localStorage.setItem('dalet-tela-dividida-lado-v1', o.id); } catch { /* segue sem guardar */ } }}
            className={`min-h-[44px] rounded-full px-4 text-sm font-semibold cursor-pointer touch-manipulation ${ladoEfetivo === o.id ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]' : 'border border-[var(--dalet-border)] text-[var(--dalet-ink)]'}`}>
            {o.rotulo}
          </button>
        ))}
        {idiomaVoz && versos && versos.some(Boolean) && (
          <button type="button" aria-pressed={ouvindo === 'capitulo'}
            onClick={() => void ouvir('capitulo', versos.filter(Boolean).join(' '))}
            className="min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer touch-manipulation">
            {ouvindo === 'capitulo' ? '■ Parar' : `🔊 Ouvir capítulo em ${ladoEfetivo}`}
          </button>
        )}
        {controleVelocidadeHebraico}
      </div>
      {!principal && (
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setTelaInteira(true)} disabled={!versos?.some(Boolean)}
          className="min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer touch-manipulation disabled:opacity-50">
          ⛶ Tela inteira do {ladoEfetivo === 'outra' ? 'texto ao lado' : ladoEfetivo}
        </button>
        <span className="self-center text-xs opacity-75">Toque no número do versículo para ouvir, marcar, copiar e compartilhar só neste lado.</span>
      </div>
      )}
      {principal && (
        <p className="mb-3 text-xs opacity-75">Toque no número do versículo para ouvir, marcar, copiar e compartilhar. A tradução embaixo de cada linha segue a escolha do Aa.</p>
      )}
      {aviso && <p role="status" className="mb-3 text-sm">{aviso}</p>}
      {semVoz && idiomaVoz && (
        <p className="mb-3 text-sm">Este aparelho não tem voz em {ladoEfetivo} instalada, então o áudio do original não sai aqui. No celular, a voz se instala nas configurações de texto para voz do Android; no PC, nas vozes do sistema/navegador.</p>
      )}
      {erroAudioHebraico && ladoEfetivo === 'hebraico' && (
        <p className="mb-3 text-sm">Não foi possível tocar o áudio em hebraico agora. Confira a internet e tente de novo.</p>
      )}
      {erro && <p className="text-sm">Não foi possível carregar este texto agora. Confira a internet e tente de novo.</p>}
      {!erro && versos === null && <p className="text-sm">Carregando…</p>}
      {!erro && versos !== null && versos.length === 0 && <p className="text-sm">Este capítulo não está nesta base.</p>}
      <div dir={rtl ? 'rtl' : 'ltr'} lang={ladoEfetivo === 'hebraico' ? 'he' : ladoEfetivo === 'grego' ? 'el' : ladoEfetivo === 'aramaico' ? 'syc' : 'pt-BR'}
        className={rtl ? 'text-right' : 'text-left'} style={{ fontSize: fontSizePx, lineHeight: mostrarStrong ? readerStrongAboveLineHeight(1.75, strongSizePercent) : 1.75 }}>
        {versos?.map((texto, i) => texto ? (
          <p key={i} ref={(el) => { if (el) versosPainelRef.current.set(i + 1, el); else versosPainelRef.current.delete(i + 1); }}
            className={`mb-2 rounded-lg px-1 ${classeMarca(i + 1)} ${versoTocando === i + 1 ? 'bg-[#F3E9C8]' : ''} ${versoSel === i + 1 ? 'outline outline-2 outline-[#C9A227]' : selectedVerseNumber === i + 1 ? 'bg-[#F3E9C8] outline outline-1 outline-[#C9A227]' : ''}`}>
            <button type="button" aria-label={`Versículo ${i + 1}: opções deste lado (ouvir, marcar, copiar, compartilhar)`} aria-expanded={versoSel === i + 1}
              onClick={() => setVersoSel((a) => (a === i + 1 ? null : i + 1))}
              className="mx-1 min-h-[32px] min-w-[32px] align-super text-[0.65em] font-bold text-[#9A7B2D] cursor-pointer touch-manipulation">
              {i + 1}
            </button>
            {idiomaVoz && (
              <button type="button"
                aria-label={ouvindo === i + 1 ? `Parar o versículo ${i + 1}` : `Ouvir o versículo ${i + 1} em ${ladoEfetivo}`}
                aria-pressed={ouvindo === i + 1}
                onClick={() => void ouvir(i + 1, texto)}
                className="mx-1 min-h-[32px] min-w-[32px] align-super text-[0.7em] cursor-pointer touch-manipulation">
                {ouvindo === i + 1 ? '■' : '🔊'}
              </button>
            )}
            {palavrasDoVerso(texto, i + 1)}
            {linhasEmbaixo(i + 1)}
            {principal && versosTraducao[i] && (
              <span dir="ltr" lang="pt-BR" className="mt-1 block text-left opacity-90" style={{ fontSize: fontSizePx }}>
                {versosTraducao[i]}
              </span>
            )}
            {versoSel === i + 1 && barraVerso(i + 1)}
          </p>
        ) : null)}
      </div>
      {mostrarStrong && tokensCarregados && versos?.some(Boolean) &&
        ![...tokensPorVerso.values()].some((lista) => lista.some(Boolean)) && (
        <p className="mt-3 text-xs opacity-75">Número Strong nos originais está ligado no Aa, mas a base do interlinear não respondeu para este capítulo agora; confira a internet e reabra a divisão.</p>
      )}
      {strongOriginal && ladoEfetivo === 'aramaico' && (
        <p className="mt-3 text-xs opacity-75">Número Strong nos originais: hebraico e grego. O aramaico ainda não tem correspondência confirmada e fica sem número.</p>
      )}
      {(previewTransliteration || previewPronunciation) && ladoEfetivo === 'aramaico' && (
        <p className="mt-3 text-xs opacity-75">Transliteração/pronúncia embaixo da linha: hebraico e grego. O aramaico ainda não tem essa base confirmada.</p>
      )}
      {ladoEfetivo === 'aramaico' && (
        <p className="mt-3 text-xs opacity-75">Áudio: a escrita siríaca do aramaico não tem voz nos aparelhos comuns, por isso este lado fica sem botão de ouvir.</p>
      )}
      {ladoEfetivo === 'hebraico' && (
        <p className="mt-3 text-xs opacity-75">Áudio em hebraico: voz sintética (tiny-voca-he, CC BY 4.0; ivrit.ai), pronúncia moderna; tocar numa palavra abre a ficha, onde também dá para ouvir a palavra.</p>
      )}
      {ladoEfetivo === 'grego' && (
        <p className="mt-3 text-xs opacity-75">Áudio pela voz do aparelho, na pronúncia moderna do grego; tocar numa palavra abre a ficha, onde também dá para ouvir a palavra.</p>
      )}
      {ladoEfetivo !== 'outra' && <p className="mt-3 text-xs opacity-75">{ARQUIVOS[ladoEfetivo].credito}</p>}

      {/* Portal para a raiz da página: dentro do painel, a barra
          superior da casca cobria o cabeçalho e o botão de fechar
          (print de Genildo, 30 dez 2026). */}
      {telaInteira && versos && createPortal(
        <div ref={telaInteiraRef} role="dialog" aria-modal="true" aria-label={`Tela inteira: ${ladoEfetivo}, ${bookName ?? bookId} ${chapter}`}
          onWheel={() => { seguirMarcacaoRef.current = false; }}
          onTouchMove={() => { seguirMarcacaoRef.current = false; }}
          className="fixed inset-0 z-[200] overflow-y-auto overscroll-contain bg-[var(--dalet-surface)] px-4 pb-4 sm:px-8 sm:pb-8">
          <div className="mx-auto max-w-3xl">
            <div className="sticky top-0 z-10 -mx-1 mb-4 flex flex-wrap items-center gap-2 bg-[var(--dalet-surface)] px-1 py-3 shadow-[0_1px_0_var(--dalet-border)]">
              <h2 className="mr-auto text-lg font-bold">{bookName ?? bookId} {chapter} · {ladoEfetivo === 'outra' ? 'Texto ao lado' : ladoEfetivo}</h2>
              {idiomaVoz && (
                <button type="button" onClick={() => void ouvir('capitulo', versos.filter(Boolean).join(' '))}
                  className="min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer touch-manipulation">
                  {ouvindo === 'capitulo' ? '■ Parar' : `🔊 Ouvir capítulo em ${ladoEfetivo}`}
                </button>
              )}
              {controleVelocidadeHebraico}
              <button type="button" aria-pressed={traducaoEmbaixo}
                onClick={() => setTraducaoEmbaixo((a) => !a)}
                className="min-h-[44px] rounded-full border border-[var(--dalet-border)] px-4 text-sm font-semibold cursor-pointer touch-manipulation">
                {traducaoEscolhida === 'nenhuma' ? 'Sem tradução (escolha no Aa)' : `Tradução ${traducaoEscolhida} embaixo: ${traducaoEmbaixo ? 'ligada' : 'desligada'}`}
              </button>
              <button type="button" onClick={() => setTelaInteira(false)}
                className="min-h-[44px] rounded-full bg-[var(--dalet-olive-900)] px-4 text-sm font-semibold text-[var(--dalet-ivory)] cursor-pointer touch-manipulation">
                ✕ Fechar
              </button>
            </div>
            {aviso && <p role="status" className="mb-3 text-sm">{aviso}</p>}
            {versos.map((texto, i) => texto ? (
              <div key={i} ref={(el) => { if (el) versosTelaInteiraRef.current.set(i + 1, el); else versosTelaInteiraRef.current.delete(i + 1); }}
                className={`mb-4 rounded-lg px-2 py-1 ${classeMarca(i + 1)} ${versoTocando === i + 1 ? 'bg-[#F3E9C8]' : ''} ${versoSel === i + 1 ? 'outline outline-2 outline-[#C9A227]' : ''}`}>
                <p dir={rtl ? 'rtl' : 'ltr'} lang={ladoEfetivo === 'hebraico' ? 'he' : ladoEfetivo === 'grego' ? 'el' : ladoEfetivo === 'aramaico' ? 'syc' : 'pt-BR'}
                  className={rtl ? 'text-right' : 'text-left'} style={{ fontSize: fontSizePx + 4, lineHeight: 1.8 }}>
                  <button type="button" aria-label={`Versículo ${i + 1}: opções deste lado`}
                    aria-expanded={versoSel === i + 1}
                    onClick={() => setVersoSel((a) => (a === i + 1 ? null : i + 1))}
                    className="mx-1 min-h-[32px] min-w-[32px] align-super text-[0.65em] font-bold text-[#9A7B2D] cursor-pointer touch-manipulation">
                    {i + 1}
                  </button>
                  {palavrasDoVerso(texto, i + 1)}
                </p>
                {linhasEmbaixo(i + 1)}
                {traducaoEmbaixo && versosTraducao[i] && (
                  <p dir="ltr" lang="pt-BR" className="mt-1 text-left text-[0.95em] opacity-90" style={{ fontSize: fontSizePx }}>
                    {versosTraducao[i]}
                  </p>
                )}
                {versoSel === i + 1 && <p className="mt-1">{barraVerso(i + 1)}</p>}
              </div>
            ) : null)}
            {ladoEfetivo !== 'outra' && <p className="mt-4 text-xs opacity-75">{ARQUIVOS[ladoEfetivo].credito}</p>}
          </div>
        </div>, document.body)}
      {balao && createPortal(
        <StrongPreviewBalloon code={balao.code} content={balao.content}
          left={balao.left} top={balao.top} side={balao.side} zClass="z-[210]" />, document.body)}
    </section>
  );
}
