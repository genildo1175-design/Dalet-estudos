import { SumarioRevista } from '../ui/SumarioRevista';
import { abrirVersiculo } from '../core/destinos';
import { COASTLINE_LAND_POLYGONS } from '../atlas/atlasData';
import { MAPAS_TEMATICOS, type MapaTematico } from '../atlas/mapasTematicos';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Mapas Bíblicos do Dalet (23 dez 2026): coleção de doze mapas
 * próprios (índice + onze temas clássicos), desenhados na casa
 * das coordenadas abertas já usadas no Atlas. Entrada única na
 * categoria História, ao lado do Atlas — o Atlas continua sendo
 * o mapa interativo; aqui é a coleção temática para ler e
 * imprimir. Nesta etapa só no Modo Estudo, como o Atlas.
 */

const LARGURA = 800;
const ALTURA = 520;

function projetar(mapa: MapaTematico, lat: number, lon: number): [number, number] {
  const [lonMin, latMin, lonMax, latMax] = mapa.quadro;
  return [
    ((lon - lonMin) / (lonMax - lonMin)) * LARGURA,
    ((latMax - lat) / (latMax - latMin)) * ALTURA,
  ];
}

function DesenhoMapa({ mapa }: { mapa: MapaTematico }) {
  const [lonMin, latMin, lonMax, latMax] = mapa.quadro;
  const escala = (lonMax - lonMin) / LARGURA;
  const raio = Math.max(3.5, Math.min(7, escala * 900));
  const fonte = Math.max(11, Math.min(17, escala * 2600));
  const costa = COASTLINE_LAND_POLYGONS.filter((poligono) =>
    poligono.some(
      ([lat, lon]) => lon >= lonMin - 4 && lon <= lonMax + 4 && lat >= latMin - 4 && lat <= latMax + 4,
    ),
  );
  const rotaPontos = (mapa.rota ?? [])
    .map((indice) => mapa.lugares[indice])
    .filter(Boolean)
    .map((l) => projetar(mapa, l.lat, l.lon).join(','))
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      role="img"
      aria-label={`Mapa esquemático: ${mapa.titulo}`}
      className="h-auto w-full rounded-2xl border border-black/15 shadow-sm"
    >
      <rect width={LARGURA} height={ALTURA} fill="#cfe0e4" />
      {costa.map((poligono, i) => (
        <polygon
          key={i}
          points={poligono.map(([lat, lon]) => projetar(mapa, lat, lon).join(',')).join(' ')}
          fill="#efe3c2"
          stroke="#b39b5e"
          strokeWidth={1.4}
        />
      ))}
      {rotaPontos ? (
        <polyline
          points={rotaPontos}
          fill="none"
          stroke="#8b3a2a"
          strokeWidth={2.6}
          strokeDasharray="8 6"
          strokeLinejoin="round"
        />
      ) : null}
      {mapa.lugares.map((l) => {
        const [x, y] = projetar(mapa, l.lat, l.lon);
        const esquerda = l.rotulo === 'esquerda' || x > LARGURA - 170;
        return (
          <g key={l.nome}>
            <circle cx={x} cy={y} r={raio} fill="#1d3a24" stroke="#f3e9c8" strokeWidth={1.6} />
            <text
              x={esquerda ? x - raio - 5 : x + raio + 5}
              y={y + fonte * 0.36}
              textAnchor={esquerda ? 'end' : 'start'}
              fontSize={fonte}
              fontWeight={600}
              fill="#241a08"
              stroke="#f7efda"
              strokeWidth={3}
              paintOrder="stroke"
            >
              {l.nome}
            </text>
          </g>
        );
      })}
      <text x={LARGURA - 14} y={30} textAnchor="end" fontSize={15} fontWeight={700} fill="#241a08">
        N ↑
      </text>
    </svg>
  );
}

export default function MapasBiblicosModule({ onNavigateModule }: DaletModuleProps) {
  const itens = [
    { id: 'mapas-indice', rotulo: 'Índice dos Mapas' },
    ...MAPAS_TEMATICOS.map((m) => ({ id: `mapa-${m.id}`, rotulo: m.titulo })),
    { id: 'mapas-fontes', rotulo: 'Fontes e limites' },
  ];

  const irParaMapa = (id: string) => {
    const alvo = document.getElementById(`mapa-${id}`);
    const area = document.getElementById('dalet-workspace');
    if (!alvo || !area) return;
    const destino =
      area.scrollTop + alvo.getBoundingClientRect().top - area.getBoundingClientRect().top - 76;
    area.scrollTo({ top: Math.max(0, destino), behavior: 'smooth' });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-6">
      <SumarioRevista
        rotulo="DALET | MAPAS"
        titulo="DALET | MAPAS"
        chamada="Doze mapas temáticos da história bíblica, desenhados das coordenadas abertas do Atlas."
        itens={itens}
      />

      <section id="mapas-indice" className="py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Índice dos Mapas</h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed">
          Toque num mapa para ir direto a ele. Cada mapa traz os lugares nomeados no
          relato, com referência que abre o Leitor no versículo exato, e o caminho
          para ver a mesma região no Atlas interativo.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MAPAS_TEMATICOS.map((mapa, i) => (
            <button
              key={mapa.id}
              type="button"
              onClick={() => irParaMapa(mapa.id)}
              className="rounded-2xl border border-black/10 bg-white/60 p-4 text-left shadow-sm transition hover:bg-[#f3e9c8]/60"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6d2f]">
                Mapa {i + 1} · {mapa.periodo}
              </span>
              <span className="dalet-serif mt-1 block text-xl font-semibold">{mapa.titulo}</span>
              <span className="mt-1 block text-sm leading-relaxed">{mapa.descricao}</span>
            </button>
          ))}
        </div>
      </section>

      {MAPAS_TEMATICOS.map((mapa) => (
        <section key={mapa.id} id={`mapa-${mapa.id}`} className="border-t border-black/10 py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6d2f]">
            {mapa.periodo}
          </p>
          <h2 className="dalet-serif mt-1 text-3xl font-semibold">{mapa.titulo}</h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed">{mapa.descricao}</p>

          <div className="mt-6">
            <DesenhoMapa mapa={mapa} />
            <p className="mt-2 text-sm">
              Desenho esquemático da casa
              {mapa.rotaNome ? ` · linha tracejada: ${mapa.rotaNome}` : ''}. Coordenadas
              OpenBible.info (CC BY 4.0) e Pleiades (CC BY 3.0).
            </p>
          </div>

          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {mapa.lugares.map((l) => (
              <li key={l.nome} className="rounded-2xl border border-black/10 bg-white/60 p-4 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="dalet-serif text-lg font-semibold">{l.nome}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateModule(
                        'leitura-biblica',
                        abrirVersiculo(l.bookId, l.chapter, l.verse),
                      )
                    }
                    className="rounded-full border border-[#8a6d2f]/50 px-3 py-1 text-sm font-medium transition hover:bg-[#f3e9c8]/60"
                  >
                    {l.refLabel}
                  </button>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{l.nota}</p>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onNavigateModule('atlas-biblico')}
            className="mt-6 rounded-full bg-[#1d3a24] px-6 py-3 text-sm font-semibold text-[#f3e9c8] shadow transition hover:bg-[#27492e]"
          >
            Ver no Atlas interativo
          </button>
        </section>
      ))}

      <section id="mapas-fontes" className="border-t border-black/10 py-8">
        <h2 className="dalet-serif text-3xl font-semibold">Fontes e limites</h2>
        <div className="mt-4 max-w-3xl space-y-3 text-[15px] leading-relaxed">
          <p>
            Os doze mapas são desenho próprio do Dalet, gerado das coordenadas de
            OpenBible.info (CC BY 4.0) e do Pleiades (CC BY 3.0), as mesmas fontes creditadas no Atlas, sobre o contorno de
            costa simplificado da casa. Nenhuma imagem de atlas de terceiros entra
            aqui.
          </p>
          <p>
            As linhas de rota ligam as paradas na ordem do relato, de forma
            esquemática: não são o traçado exato das estradas antigas. Fronteira de
            tribo, província ou império não é desenhada onde o texto não a fixa.
            Localização tradicional ou debatida vem declarada na nota do lugar, e
            data aproximada aparece sempre como “cerca de”.
          </p>
          <p>
            Cesareia de Filipe aparece no sítio de Banias, ao pé do Hermom. Dã, a
            cerca de 3,8 km a oeste, é outro lugar, o limite norte de Israel.
          </p>
        </div>
      </section>
    </div>
  );
}
