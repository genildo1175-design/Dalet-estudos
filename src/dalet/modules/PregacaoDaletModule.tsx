import { useEffect, useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { PlayerDalet, type FaixaPlayer } from '../player/PlayerDalet';
import { FundoMusical } from '../player/FundoMusical';
import { abrirVersiculo } from '../core/destinos';
import { loadReaderPosition } from '../services/readerPersistenceService';
import type { DaletModuleProps } from '../types/navigation';
import type { PartePregacao } from '../data/pregacao/edwardsPecadores';
import capaEdwards from '../../assets/images/autores-biblioteca/autor-jonathan-edwards.webp';
import capaSpurgeon from '../../assets/images/autores-biblioteca/autor-charles-spurgeon.webp';
import capaCoroa from '../../assets/images/sermoes/coroa-espinhos-v1.webp';

/**
 * Pregação do Dalet (24 dez 2026). Pregações clássicas em
 * texto completo, tradução nossa por IA selada não revisada
 * do original em domínio público, com narração por IA no
 * player modular da casa, só com voz masculina brasileira adulta e ritmo de pregação: Jonathan Edwards, "Pecadores nas
 * mãos de um Deus irado" (1741), e Charles H. Spurgeon,
 * "Luz — natural e espiritual" (sermão nº 660, 1865), cujo
 * mesmo texto está nos Sermões de Spurgeon da Biblioteca.
 * Página no padrão Genealogias; entrada única no menu
 * Ouvir e na escolha do banner da inicial. O texto de cada
 * pregação só baixa ao escolhê-la.
 */

interface ReferenciaPregacao {
  rotulo: string;
  bookId: string;
  chapter: number;
  verse: number;
}

interface Pregacao {
  id: string;
  titulo: string;
  artista: string;
  audioSrc: string;
  duracaoSegundos: number;
  capa: string;
  capaAlt: string;
  chaveProgresso: string;
  chamada: string;
  credito: string;
  referencias: ReferenciaPregacao[];
  carregarTexto: () => Promise<PartePregacao[]>;
}

const PREGACOES: Pregacao[] = [
  {
    id: 'edwards-pecadores',
    titulo: 'Pecadores nas mãos de um Deus irado',
    artista: 'Jonathan Edwards · Enfield, 8 de julho de 1741',
    audioSrc: '/api/audio?f=pregacao/edwards-pecadores-maos-deus-irado-v2.mp3',
    duracaoSegundos: 3166,
    capa: capaEdwards,
    capaAlt:
      'Ilustração: pregador do século XVIII falando a uma multidão ao ar livre, pintura clássica verde e dourada',
    chaveProgresso: 'dalet-pregacao-progresso-edwards-v1',
    chamada:
      '“O seu pé escorregará no tempo devido” (Deuteronômio 32:35). Edwards mostra que nada mantém os homens ímpios fora do inferno, em momento algum, senão o mero prazer de Deus — e chama cada ouvinte fora de Cristo a despertar e fugir da ira vindoura, enquanto a porta da misericórdia está aberta.',
    credito:
      'Texto de Jonathan Edwards (1703–1758), pregado em Enfield, Connecticut, em 8 de julho de 1741, em domínio público. A tradução para o português e a narração foram geradas por inteligência artificial e ainda não foram revisadas.',
    referencias: [
      { rotulo: 'Deuteronômio 32:35', bookId: 'deu', chapter: 32, verse: 35 },
      { rotulo: 'Salmo 73:18', bookId: 'sal', chapter: 73, verse: 18 },
      { rotulo: 'Lucas 13:7', bookId: 'luc', chapter: 13, verse: 7 },
      { rotulo: 'João 3:18', bookId: 'joa', chapter: 3, verse: 18 },
      { rotulo: 'João 8:23', bookId: 'joa', chapter: 8, verse: 23 },
      { rotulo: 'Lucas 11:21', bookId: 'luc', chapter: 11, verse: 21 },
      { rotulo: 'Isaías 57:20', bookId: 'isa', chapter: 57, verse: 20 },
      { rotulo: 'Eclesiastes 2:16', bookId: 'ecl', chapter: 2, verse: 16 },
      { rotulo: 'Provérbios 20:2', bookId: 'pro', chapter: 20, verse: 2 },
      { rotulo: 'Lucas 12:4', bookId: 'luc', chapter: 12, verse: 4 },
      { rotulo: 'Isaías 59:18', bookId: 'isa', chapter: 59, verse: 18 },
      { rotulo: 'Isaías 66:15', bookId: 'isa', chapter: 66, verse: 15 },
      { rotulo: 'Apocalipse 19:15', bookId: 'apo', chapter: 19, verse: 15 },
      { rotulo: 'Ezequiel 8:18', bookId: 'eze', chapter: 8, verse: 18 },
      { rotulo: 'Provérbios 1:26', bookId: 'pro', chapter: 1, verse: 26 },
      { rotulo: 'Isaías 63:3', bookId: 'isa', chapter: 63, verse: 3 },
      { rotulo: 'Romanos 9:22', bookId: 'rom', chapter: 9, verse: 22 },
      { rotulo: 'Isaías 33:14', bookId: 'isa', chapter: 33, verse: 14 },
      { rotulo: 'Isaías 66:24', bookId: 'isa', chapter: 66, verse: 24 },
    ],
    carregarTexto: () =>
      import('../data/pregacao/edwardsPecadores').then(
        (m) => m.EDWARDS_PECADORES_PARTES,
      ),
  },
  {
    id: 'spurgeon-luz',
    titulo: 'Luz — natural e espiritual',
    artista: 'Charles H. Spurgeon · sermão nº 660, 12 de novembro de 1865',
    audioSrc: '/api/audio?f=pregacao/spurgeon-luz-natural-espiritual-v2.mp3',
    duracaoSegundos: 3396,
    capa: capaSpurgeon,
    capaAlt:
      'Ilustração: Charles H. Spurgeon em seu púlpito, pintura clássica verde e dourada',
    chaveProgresso: 'dalet-pregacao-progresso-spurgeon-luz-v1',
    chamada:
      '“E disse Deus: Haja luz. E houve luz” (Gênesis 1:3). Spurgeon lê a primeira criação como figura da segunda: o coração sem o Espírito é caos e trevas, até Deus dizer “Haja luz” — e fecha com a sentença que não admite exceção: “É necessário nascer de novo.”',
    credito:
      'Texto de Charles H. Spurgeon (1834–1892), sermão nº 660, pregado em Bayswater, Londres, em 12 de novembro de 1865, em domínio público. A tradução para o português e a narração foram geradas por inteligência artificial e ainda não foram revisadas. O mesmo texto está nos Sermões de Spurgeon, na Biblioteca.',
    referencias: [
      { rotulo: 'Gênesis 1:1', bookId: 'gen', chapter: 1, verse: 1 },
      { rotulo: 'Gênesis 1:3', bookId: 'gen', chapter: 1, verse: 3 },
      { rotulo: 'Gênesis 1:4', bookId: 'gen', chapter: 1, verse: 4 },
      { rotulo: 'Gênesis 1:5', bookId: 'gen', chapter: 1, verse: 5 },
      { rotulo: 'João 1:9', bookId: 'joa', chapter: 1, verse: 9 },
      { rotulo: 'João 3:7', bookId: 'joa', chapter: 3, verse: 7 },
      { rotulo: '2 Coríntios 4:6', bookId: '2co', chapter: 4, verse: 6 },
      { rotulo: 'Romanos 7:24', bookId: 'rom', chapter: 7, verse: 24 },
      { rotulo: 'Romanos 8:1', bookId: 'rom', chapter: 8, verse: 1 },
      { rotulo: 'Isaías 60:20', bookId: 'isa', chapter: 60, verse: 20 },
      { rotulo: 'João 11:26', bookId: 'joa', chapter: 11, verse: 26 },
    ],
    carregarTexto: () =>
      import('../data/pregacao/spurgeonLuz').then((m) => m.SPURGEON_LUZ_PARTES),
  },
  {
    id: 'spurgeon-coroa',
    titulo: 'A Coroa de Espinhos',
    artista: 'Charles H. Spurgeon · sermão nº 1168, 12 de abril de 1874',
    audioSrc: '/api/audio?f=pregacao/spurgeon-coroa-de-espinhos-v1.mp3',
    duracaoSegundos: 3077,
    capa: capaCoroa,
    capaAlt: 'Ilustração: coroa de espinhos sobre pano escuro, luz dourada',
    chaveProgresso: 'dalet-pregacao-progresso-spurgeon-coroa-v1',
    chamada:
      '“E, tecendo uma coroa de espinhos, puseram-na sobre a Sua cabeça” (Mateus 27:29). Spurgeon contempla o Rei escarnecido em seis olhares: espetáculo doloroso, advertência solene, resistência triunfante, remédio sagrado, coroação mística e poderoso estímulo ao amor.',
    credito:
      'Texto de Charles H. Spurgeon (1834–1892), sermão nº 1168, pregado no Tabernáculo Metropolitano, Londres, em 12 de abril de 1874, em domínio público. A tradução para o português e a narração foram geradas por inteligência artificial e ainda não foram revisadas. O mesmo texto está nos Sermões de Spurgeon, na Biblioteca.',
    referencias: [
      { rotulo: 'Mateus 27:29', bookId: 'mat', chapter: 27, verse: 29 },
      { rotulo: 'Isaías 53:3', bookId: 'isa', chapter: 53, verse: 3 },
      { rotulo: 'Gênesis 3:18', bookId: 'gen', chapter: 3, verse: 18 },
      { rotulo: 'João 19:5', bookId: 'joa', chapter: 19, verse: 5 },
    ],
    carregarTexto: () =>
      import('../data/pregacao/spurgeonCoroa').then((m) => m.SPURGEON_COROA_PARTES),
  },
];

function formatarTempo(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  return `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, '0')} s`;
}

function posicaoSalva(pregacao: Pregacao): number {
  try {
    const v = Number(localStorage.getItem(pregacao.chaveProgresso));
    return Number.isFinite(v) && v > 5 && v < pregacao.duracaoSegundos - 10
      ? v
      : 0;
  } catch {
    return 0;
  }
}

export default function PregacaoDaletModule({ onNavigateModule }: DaletModuleProps) {
  // Fonte do texto igual à de As Eras Mais Primitivas da Terra
  // (TextosAntigosView, pedido de Genildo 1 jan 2027): tamanho do
  // Aa do Leitor, entrelinha 1,75, justificado, coluna de 760px.
  const fontSizePx = loadReaderPosition().fontSizePx;
  const [indice, setIndice] = useState(0);
  const [partes, setPartes] = useState<PartePregacao[] | null>(null);
  const [erroTexto, setErroTexto] = useState(false);
  const [tocando, setTocando] = useState(false);
  const pregacao = PREGACOES[indice];

  useEffect(() => {
    let vivo = true;
    setPartes(null);
    setErroTexto(false);
    pregacao
      .carregarTexto()
      .then((texto) => {
        if (vivo) setPartes(texto);
      })
      .catch(() => {
        if (vivo) setErroTexto(true);
      });
    return () => {
      vivo = false;
    };
  }, [pregacao]);

  const faixas: FaixaPlayer[] = PREGACOES.map((p) => ({
    id: p.id,
    titulo: p.titulo,
    artista: p.artista,
    audioSrc: p.audioSrc,
    duracaoSegundos: p.duracaoSegundos,
    capa: p.capa,
    capaAlt: p.capaAlt,
  }));

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista
        rotulo="DALET | PREGAÇÃO"
        titulo="DALET | PREGAÇÃO"
        chamada="Pregações clássicas em texto completo, para ouvir e ler com a Bíblia aberta."
        itens={[
          { id: 'pregacao-ouvir', rotulo: 'Ouvir a pregação' },
          { id: 'pregacao-texto', rotulo: 'Texto completo' },
          { id: 'pregacao-referencias', rotulo: 'Referências bíblicas' },
        ]}
      />

      <section id="pregacao-ouvir" className="mx-auto max-w-2xl py-6">
        <h2 className="dalet-serif text-3xl font-semibold">Ouvir a pregação</h2>
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Escolher a pregação">
          {PREGACOES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={indice === i}
              onClick={() => setIndice(i)}
              className={
                indice === i
                  ? 'min-h-[44px] rounded-full bg-[#2f3a1f] px-5 text-sm font-semibold text-[#f5eeda]'
                  : 'min-h-[44px] rounded-full border border-[#8a6d2f]/50 px-5 text-sm font-semibold transition hover:bg-[#f3e9c8]/60'
              }
            >
              {p.titulo}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <PlayerDalet
            key={pregacao.id}
            faixas={faixas}
            indice={indice}
            aoTrocar={setIndice}
            velocidadeControlavel
            aoTocar={setTocando}
            aoVoltar={() => onNavigateModule('inicio')}
            rotuloVoltar="Voltar ao início"
            posicaoInicial={posicaoSalva(pregacao)}
            aoProgresso={(s) => {
              try {
                localStorage.setItem(
                  pregacao.chaveProgresso,
                  String(Math.floor(s)),
                );
              } catch {
                // progresso é conforto
              }
            }}
          />
        </div>
        <FundoMusical tocando={tocando} />
        <p className="mt-3 text-sm">
          Duração {formatarTempo(pregacao.duracaoSegundos)} · Narração por IA ·
          Tradução por IA · não revisada
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">{pregacao.chamada}</p>
        <p className="mt-3 text-[15px] leading-relaxed">{pregacao.credito}</p>
      </section>

      <section id="pregacao-texto" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Texto completo</h2>
        <p className="mt-2 text-sm">Tradução por IA · não revisada</p>
        <div className="mx-auto mt-6 w-full min-w-0 max-w-[760px] text-[var(--dalet-ink)]" style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.75 }}>
          {erroTexto ? (
            <p className="text-[15px] leading-relaxed">
              Não consegui carregar o texto agora. A narração continua disponível
              acima.
            </p>
          ) : partes === null ? (
            <p className="text-[15px] leading-relaxed">Carregando o texto…</p>
          ) : (
            partes.map((parte) => (
              <div key={parte.titulo} className="mt-8 first:mt-0">
                <h3 className="dalet-serif text-2xl font-semibold">{parte.titulo}</h3>
                {parte.paragrafos.map((paragrafo, i) => (
                  <p key={i} className="mt-4 break-words text-justify">
                    {paragrafo}
                  </p>
                ))}
              </div>
            ))
          )}
        </div>
      </section>

      <section id="pregacao-referencias" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Referências bíblicas</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">
          Toque numa referência para abrir o Leitor no livro, capítulo e versículo exatos.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {pregacao.referencias.map((ref) => (
            <button
              key={ref.rotulo}
              type="button"
              onClick={() =>
                onNavigateModule(
                  'leitura-biblica',
                  abrirVersiculo(ref.bookId, ref.chapter, ref.verse),
                )
              }
              className="rounded-full border border-[#8a6d2f]/50 px-4 py-2 text-sm font-medium transition hover:bg-[#f3e9c8]/60"
            >
              {ref.rotulo}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
