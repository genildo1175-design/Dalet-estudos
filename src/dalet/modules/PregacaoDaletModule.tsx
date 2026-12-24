import { useState } from 'react';
import { SumarioRevista } from '../ui/SumarioRevista';
import { PlayerDalet, type FaixaPlayer } from '../player/PlayerDalet';
import { abrirVersiculo } from '../core/destinos';
import type { DaletModuleProps } from '../types/navigation';
import { EDWARDS_PECADORES_PARTES } from '../pregacao/edwardsPecadores';
import capa from '../../assets/images/linha-do-tempo/evento-avivamentos.webp';

/**
 * Pregação do Dalet (24 dez 2026). Primeira pregação:
 * Jonathan Edwards, "Pecadores nas mãos de um Deus irado"
 * (Enfield, 8 jul. 1741), texto completo em tradução nossa
 * por IA selada não revisada, do original em domínio
 * público, com narração por IA no player modular da casa.
 * Página no padrão Genealogias; entrada única no menu
 * Ouvir e na escolha do banner da inicial.
 */

const DURACAO_SEGUNDOS = 3058;
const CHAVE_PROGRESSO = 'dalet-pregacao-progresso-edwards-v1';

const REFERENCIAS = [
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
];

function formatarTempo(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  return `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, '0')} s`;
}

export default function PregacaoDaletModule({ onNavigateModule }: DaletModuleProps) {
  const [indice, setIndice] = useState(0);
  const faixas: FaixaPlayer[] = [
    {
      id: 'edwards-pecadores',
      titulo: 'Pecadores nas mãos de um Deus irado',
      artista: 'Jonathan Edwards · Enfield, 8 de julho de 1741',
      audioSrc: '/pregacao/edwards-pecadores-maos-deus-irado.mp3',
      duracaoSegundos: DURACAO_SEGUNDOS,
      capa,
      capaAlt:
        'Ilustração: pregador do século XVIII falando a uma multidão ao ar livre, pintura clássica verde e dourada',
    },
  ];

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
        <div className="mt-4">
          <PlayerDalet
            faixas={faixas}
            indice={indice}
            aoTrocar={setIndice}
            velocidadeControlavel
            aoVoltar={() => onNavigateModule('inicio')}
            rotuloVoltar="Voltar ao início"
            posicaoInicial={(() => {
              try {
                const v = Number(localStorage.getItem(CHAVE_PROGRESSO));
                return Number.isFinite(v) && v > 5 && v < DURACAO_SEGUNDOS - 10 ? v : 0;
              } catch {
                return 0;
              }
            })()}
            aoProgresso={(s) => {
              try {
                localStorage.setItem(CHAVE_PROGRESSO, String(Math.floor(s)));
              } catch {
                // progresso é conforto
              }
            }}
          />
        </div>
        <p className="mt-3 text-sm">
          Duração {formatarTempo(DURACAO_SEGUNDOS)} · Narração por IA · Tradução por IA ·
          não revisada
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">
          “O seu pé escorregará no tempo devido” (Deuteronômio 32:35). Edwards mostra que
          nada mantém os homens ímpios fora do inferno, em momento algum, senão o mero
          prazer de Deus — e chama cada ouvinte fora de Cristo a despertar e fugir da ira
          vindoura, enquanto a porta da misericórdia está aberta.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed">
          Texto de Jonathan Edwards (1703–1758), pregado em Enfield, Connecticut, em 8 de
          julho de 1741, em domínio público. A tradução para o português e a narração
          foram geradas por inteligência artificial e ainda não foram revisadas.
        </p>
      </section>

      <section id="pregacao-texto" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Texto completo</h2>
        <p className="mt-2 text-sm">Tradução por IA · não revisada</p>
        <div className="mx-auto mt-6 max-w-3xl">
          {EDWARDS_PECADORES_PARTES.map((parte) => (
            <div key={parte.titulo} className="mt-8 first:mt-0">
              <h3 className="dalet-serif text-2xl font-semibold">{parte.titulo}</h3>
              {parte.paragrafos.map((paragrafo, i) => (
                <p key={i} className="mt-4 text-[17px] leading-[1.85]">
                  {paragrafo}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section id="pregacao-referencias" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Referências bíblicas</h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">
          Toque numa referência para abrir o Leitor no livro, capítulo e versículo exatos.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {REFERENCIAS.map((ref) => (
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
