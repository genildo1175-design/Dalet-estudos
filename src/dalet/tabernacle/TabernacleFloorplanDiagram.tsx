import { useState } from 'react';
import type { SanctuaryComplexId } from './contracts';

interface TabernacleFloorplanDiagramProps {
  selectedElementId: string;
  onSelectElementById: (id: string) => void;
}

const COMPLEX_TABS: { id: SanctuaryComplexId; label: string; scaleNote: string }[] = [
  {
    id: 'tabernaculo',
    label: 'Tabernáculo (Sinai)',
    scaleNote: '100 × 50 côvados (pátio) · Tenda 30 × 10 côvados (Êx 26–27)',
  },
  {
    id: 'salomao',
    label: 'Templo de Salomão',
    scaleNote: 'Edifício 60 × 20 × 30 côvados + pórtico e câmaras (1 Rs 6)',
  },
  {
    id: 'pos_exilico',
    label: 'Templo Pós-Exílico',
    scaleNote: 'Esboço hipotético sobre Ed 6:3–4 · Sem Arca no Santo dos Santos',
  },
  {
    id: 'herodes',
    label: 'Templo de Herodes',
    scaleNote: 'Esplanada ~480 × 300 m · Átrios escalonados (Josefo / Arqueologia)',
  },
];

export function TabernacleFloorplanDiagram({
  selectedElementId,
  onSelectElementById,
}: TabernacleFloorplanDiagramProps) {
  const [complex, setComplex] = useState<SanctuaryComplexId>('tabernaculo');

  const activeTab =
    COMPLEX_TABS.find((t) => t.id === complex) ?? COMPLEX_TABS[0];

  const isSelected = (id: string) => selectedElementId === id;

  return (
    <section
      aria-labelledby="planta-interativa-heading"
      className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#8B6B2B]">
            Planta Interativa &amp; Diagrama Didático
          </p>
          <h2
            id="planta-interativa-heading"
            className="mt-1 font-serif text-2xl font-semibold text-[#1E241C]"
          >
            Ambientes, Mobiliário e Escala em Côvados
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Selecionar planta arquitetônica"
          className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E5E3DC] bg-[#F8F6EF] p-1"
        >
          {COMPLEX_TABS.map((tab) => {
            const active = tab.id === complex;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setComplex(tab.id);
                  if (tab.id === 'salomao') onSelectElementById('templo-salomao');
                  else if (tab.id === 'pos_exilico') onSelectElementById('templo-pos-exilico');
                  else if (tab.id === 'herodes') onSelectElementById('templo-herodes');
                  else onSelectElementById('patio-externo');
                }}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2C3B24] text-white'
                    : 'text-[#4A4E46] hover:bg-white hover:text-[#1E241C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Linha de escala & legenda epistêmica */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#EFECE4] py-2.5 text-xs text-[#52564E]">
        <span className="font-mono tabular-nums text-[#2C3B24]">
          {activeTab.scaleNote}
        </span>
        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-[#2C3B24]" />
            <span>Medida textual bíblica</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t border-dashed border-[#8B6B2B]" />
            <span>Reconstrução esquemática hipotética</span>
          </span>
        </div>
      </div>

      {/* Diagrama SVG Interativo (Orientação Oeste à esquerda — Leste à direita) */}
      <div className="overflow-x-auto rounded-lg border border-[#DFD9C9] bg-[#FBF9F4] p-3">
        {complex === 'tabernaculo' && (
          <svg
            viewBox="0 0 820 400"
            className="mx-auto w-full min-w-[600px] max-w-[820px] select-none"
            role="img"
            aria-label="Planta interativa do Tabernáculo no deserto com Pátio Externo, Lugar Santo e Santo dos Santos"
          >
            {/* Pontos cardeais */}
            <text x="16" y="22" fontSize="11" fill="#6E7669" fontFamily="Plus Jakarta Sans, sans-serif">
              OESTE (Ocaso)
            </text>
            <text x="710" y="22" fontSize="11" fill="#6E7669" fontFamily="Plus Jakarta Sans, sans-serif">
              LESTE (Entrada)
            </text>
            <text x="372" y="22" fontSize="11" fill="#6E7669" fontFamily="Plus Jakarta Sans, sans-serif">
              NORTE
            </text>
            <text x="382" y="392" fontSize="11" fill="#6E7669" fontFamily="Plus Jakarta Sans, sans-serif">
              SUL
            </text>

            {/* 1. Pátio Externo (100 x 50 côvados) */}
            <g
              onClick={() => onSelectElementById('patio-externo')}
              className="cursor-pointer"
            >
              <rect
                x="40"
                y="38"
                width="740"
                height="332"
                rx="4"
                fill={isSelected('patio-externo') ? '#EEF5EC' : '#F6F3EA'}
                stroke={isSelected('patio-externo') ? '#1A524F' : '#2C3B24'}
                strokeWidth={isSelected('patio-externo') ? 2.5 : 1.75}
              />
              {/* Porta Oriental de 20 côvados */}
              <line
                x1="780"
                y1="144"
                x2="780"
                y2="264"
                stroke="#A6843E"
                strokeWidth="5"
              />
              <text
                x="768"
                y="204"
                fontSize="10"
                fontWeight="600"
                fill="#7A5B1A"
                textAnchor="middle"
                transform="rotate(-90 768 204)"
              >
                PORTA (20 côv.)
              </text>
              <text x="58" y="60" fontSize="12" fontWeight="600" fill="#2C3B24">
                1. Pátio Externo (100 × 50 côvados)
              </text>
            </g>

            {/* Tenda da Congregação (30 x 10 côvados) */}
            {/* 9. Santo dos Santos (10 x 10 côvados) */}
            <g
              onClick={() => onSelectElementById('santo-dos-santos')}
              className="cursor-pointer"
            >
              <rect
                x="110"
                y="124"
                width="120"
                height="160"
                fill={isSelected('santo-dos-santos') ? '#E7F2F0' : '#EFE9D8'}
                stroke={isSelected('santo-dos-santos') ? '#1A524F' : '#2C3B24'}
                strokeWidth={isSelected('santo-dos-santos') ? 2.5 : 1.75}
              />
              <text x="170" y="146" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                9. Santo dos Santos
              </text>
              <text x="170" y="160" fontSize="10" fill="#52564E" textAnchor="middle">
                10 × 10 × 10 côv.
              </text>
            </g>

            {/* 4. Lugar Santo (20 x 10 côvados) */}
            <g
              onClick={() => onSelectElementById('lugar-santo')}
              className="cursor-pointer"
            >
              <rect
                x="230"
                y="124"
                width="220"
                height="160"
                fill={isSelected('lugar-santo') ? '#E7F2F0' : '#FAF7EE'}
                stroke={isSelected('lugar-santo') ? '#1A524F' : '#2C3B24'}
                strokeWidth={isSelected('lugar-santo') ? 2.5 : 1.75}
              />
              <text x="340" y="146" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                4. Lugar Santo
              </text>
              <text x="340" y="160" fontSize="10" fill="#52564E" textAnchor="middle">
                20 × 10 × 10 côv.
              </text>
            </g>

            {/* 8. Véu */}
            <g
              onClick={() => onSelectElementById('veu')}
              className="cursor-pointer"
            >
              <rect
                x="225"
                y="124"
                width="10"
                height="160"
                fill={isSelected('veu') ? '#1A524F' : '#5B3E82'}
              />
              <text
                x="217"
                y="204"
                fontSize="10"
                fontWeight="700"
                fill="#5B3E82"
                textAnchor="middle"
                transform="rotate(-90 217 204)"
              >
                8. VÉU
              </text>
            </g>

            {/* 10. Arca da Aliança */}
            <g
              onClick={() => onSelectElementById('arca-alianca')}
              className="cursor-pointer"
            >
              <rect
                x="146"
                y="188"
                width="48"
                height="32"
                rx="3"
                fill={isSelected('arca-alianca') ? '#C69B3A' : '#DFC37A'}
                stroke={isSelected('arca-alianca') ? '#1A524F' : '#6E5015'}
                strokeWidth={isSelected('arca-alianca') ? 2.5 : 1.5}
              />
              <text x="170" y="236" fontSize="10" fontWeight="600" fill="#1E241C" textAnchor="middle">
                10. Arca da Aliança
              </text>
            </g>

            {/* 6. Mesa dos Pães (Lado Norte) */}
            <g
              onClick={() => onSelectElementById('mesa-paes')}
              className="cursor-pointer"
            >
              <rect
                x="306"
                y="174"
                width="62"
                height="26"
                rx="3"
                fill={isSelected('mesa-paes') ? '#C69B3A' : '#E5CD8F'}
                stroke={isSelected('mesa-paes') ? '#1A524F' : '#6E5015'}
                strokeWidth={isSelected('mesa-paes') ? 2.5 : 1.5}
              />
              <text x="337" y="191" fontSize="9.5" fontWeight="600" fill="#1E241C" textAnchor="middle">
                6. Mesa (Norte)
              </text>
            </g>

            {/* 5. Candelabro / Menorá (Lado Sul) */}
            <g
              onClick={() => onSelectElementById('candelabro')}
              className="cursor-pointer"
            >
              <circle
                cx="337"
                cy="244"
                r="16"
                fill={isSelected('candelabro') ? '#C69B3A' : '#EEDB9F'}
                stroke={isSelected('candelabro') ? '#1A524F' : '#6E5015'}
                strokeWidth={isSelected('candelabro') ? 2.5 : 1.5}
              />
              <text x="337" y="248" fontSize="9.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                5
              </text>
              <text x="337" y="272" fontSize="10" fontWeight="600" fill="#1E241C" textAnchor="middle">
                5. Candelabro (Sul)
              </text>
            </g>

            {/* 7. Altar de Incenso (Diante do Véu) */}
            <g
              onClick={() => onSelectElementById('altar-incenso')}
              className="cursor-pointer"
            >
              <rect
                x="248"
                y="190"
                width="26"
                height="26"
                rx="3"
                fill={isSelected('altar-incenso') ? '#C69B3A' : '#E5CD8F'}
                stroke={isSelected('altar-incenso') ? '#1A524F' : '#6E5015'}
                strokeWidth={isSelected('altar-incenso') ? 2.5 : 1.5}
              />
              <text x="261" y="207" fontSize="10" fontWeight="700" fill="#1E241C" textAnchor="middle">
                7
              </text>
              <text x="274" y="232" fontSize="9.5" fontWeight="600" fill="#1E241C" textAnchor="middle">
                7. Incenso
              </text>
            </g>

            {/* 3. Pia de Bronze */}
            <g
              onClick={() => onSelectElementById('pia-bronze')}
              className="cursor-pointer"
            >
              <circle
                cx="525"
                cy="204"
                r="24"
                fill={isSelected('pia-bronze') ? '#74A9A6' : '#C7E0DE'}
                stroke={isSelected('pia-bronze') ? '#1A524F' : '#3C5957'}
                strokeWidth={isSelected('pia-bronze') ? 2.5 : 1.5}
              />
              <text x="525" y="208" fontSize="10.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                3. Pia
              </text>
              <text x="525" y="244" fontSize="10" fontWeight="600" fill="#2C3B24" textAnchor="middle">
                Pia de Bronze
              </text>
            </g>

            {/* 2. Altar de Bronze */}
            <g
              onClick={() => onSelectElementById('altar-bronze')}
              className="cursor-pointer"
            >
              <rect
                x="612"
                y="174"
                width="62"
                height="62"
                rx="4"
                fill={isSelected('altar-bronze') ? '#C48A5A' : '#E0BC96'}
                stroke={isSelected('altar-bronze') ? '#1A524F' : '#7A4C25'}
                strokeWidth={isSelected('altar-bronze') ? 2.5 : 1.75}
              />
              <text x="643" y="202" fontSize="10.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                2. Altar
              </text>
              <text x="643" y="216" fontSize="9.5" fill="#4A2F17" textAnchor="middle">
                5 × 5 côv.
              </text>
              <text x="643" y="254" fontSize="10" fontWeight="600" fill="#2C3B24" textAnchor="middle">
                Altar de Bronze
              </text>
            </g>
          </svg>
        )}

        {complex === 'salomao' && (
          <svg
            viewBox="0 0 820 400"
            className="mx-auto w-full min-w-[600px] max-w-[820px] select-none"
            role="img"
            aria-label="Planta interativa do Templo de Salomão com câmaras laterais, Jaquim e Boaz e Mar de Fundição"
          >
            {/* Grande Átrio */}
            <g onClick={() => onSelectElementById('templo-salomao')} className="cursor-pointer">
              <rect
                x="36"
                y="28"
                width="748"
                height="344"
                rx="4"
                fill="#F6F3EA"
                stroke="#2C3B24"
                strokeWidth="1.75"
              />
              <text x="54" y="50" fontSize="12" fontWeight="600" fill="#2C3B24">
                11. Complexo do Templo de Salomão (1 Rs 6–8 · c. 960–586 a.C.)
              </text>
            </g>

            {/* Câmaras laterais (3 andares em torno de N, O, S) */}
            <rect
              x="92"
              y="92"
              width="380"
              height="220"
              fill="#EAE4D3"
              stroke="#8B6B2B"
              strokeWidth="1.2"
              strokeDasharray="5 3"
            />
            <text x="282" y="108" fontSize="10" fill="#6E5015" textAnchor="middle">
              Câmaras Laterais (3 andares: 5, 6 e 7 côv. de largura · 1 Rs 6:5–6)
            </text>

            {/* 9. Santo dos Santos (20 x 20 x 20) */}
            <g onClick={() => onSelectElementById('santo-dos-santos')} className="cursor-pointer">
              <rect
                x="118"
                y="120"
                width="130"
                height="164"
                fill={isSelected('santo-dos-santos') ? '#E7F2F0' : '#EFE9D8'}
                stroke={isSelected('santo-dos-santos') ? '#1A524F' : '#2C3B24'}
                strokeWidth={isSelected('santo-dos-santos') ? 2.5 : 1.75}
              />
              <text x="183" y="142" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                9. Santo dos Santos
              </text>
              <text x="183" y="156" fontSize="10" fill="#52564E" textAnchor="middle">
                20 × 20 × 20 côv.
              </text>
            </g>

            {/* 10. Arca + Querubins de oliveira */}
            <g onClick={() => onSelectElementById('arca-alianca')} className="cursor-pointer">
              <rect
                x="155"
                y="186"
                width="56"
                height="34"
                rx="3"
                fill="#DFC37A"
                stroke={isSelected('arca-alianca') ? '#1A524F' : '#6E5015'}
                strokeWidth={isSelected('arca-alianca') ? 2.5 : 1.5}
              />
              <text x="183" y="236" fontSize="9.5" fontWeight="600" fill="#1E241C" textAnchor="middle">
                10. Arca + Querubins
              </text>
            </g>

            {/* 4. Lugar Santo (40 x 20 x 30) */}
            <g onClick={() => onSelectElementById('lugar-santo')} className="cursor-pointer">
              <rect
                x="248"
                y="120"
                width="224"
                height="164"
                fill={isSelected('lugar-santo') ? '#E7F2F0' : '#FAF7EE'}
                stroke={isSelected('lugar-santo') ? '#1A524F' : '#2C3B24'}
                strokeWidth={isSelected('lugar-santo') ? 2.5 : 1.75}
              />
              <text x="360" y="142" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                4. Lugar Santo (Hêkāl)
              </text>
              <text x="360" y="156" fontSize="10" fill="#52564E" textAnchor="middle">
                40 × 20 × 30 côv. · 10 Candelabros e 10 Mesas
              </text>
            </g>

            {/* 8. Véu + Portas de oliveira */}
            <g onClick={() => onSelectElementById('veu')} className="cursor-pointer">
              <rect x="244" y="120" width="8" height="164" fill="#5B3E82" />
            </g>

            {/* 7. Altar de Incenso / 5. Candelabros / 6. Mesas */}
            <g onClick={() => onSelectElementById('altar-incenso')} className="cursor-pointer">
              <rect x="266" y="190" width="24" height="24" rx="3" fill="#E5CD8F" stroke="#6E5015" />
              <text x="278" y="229" fontSize="9" fill="#1E241C" textAnchor="middle">
                7. Incenso
              </text>
            </g>
            <g onClick={() => onSelectElementById('mesa-paes')} className="cursor-pointer">
              <rect x="330" y="170" width="90" height="18" rx="2" fill="#E5CD8F" stroke="#6E5015" />
              <text x="375" y="182" fontSize="9" fill="#1E241C" textAnchor="middle">
                6. Mesas (Norte)
              </text>
            </g>
            <g onClick={() => onSelectElementById('candelabro')} className="cursor-pointer">
              <rect x="330" y="220" width="90" height="18" rx="2" fill="#EEDB9F" stroke="#6E5015" />
              <text x="375" y="232" fontSize="9" fill="#1E241C" textAnchor="middle">
                5. Candelabros (Sul)
              </text>
            </g>

            {/* Pórtico (10 x 20 côv) + Colunas Jaquim e Boaz */}
            <g onClick={() => onSelectElementById('templo-salomao')} className="cursor-pointer">
              <rect x="472" y="120" width="56" height="164" fill="#EFE9D8" stroke="#2C3B24" strokeWidth="1.75" />
              <text x="500" y="206" fontSize="9.5" fontWeight="600" fill="#2C3B24" textAnchor="middle" transform="rotate(-90 500 206)">
                Pórtico (10 × 20 côv.)
              </text>
              <circle cx="536" cy="148" r="10" fill="#C48A5A" stroke="#7A4C25" strokeWidth="1.5" />
              <text x="536" y="132" fontSize="9" fontWeight="600" fill="#7A4C25" textAnchor="middle">
                Boaz
              </text>
              <circle cx="536" cy="256" r="10" fill="#C48A5A" stroke="#7A4C25" strokeWidth="1.5" />
              <text x="536" y="278" fontSize="9" fontWeight="600" fill="#7A4C25" textAnchor="middle">
                Jaquim
              </text>
            </g>

            {/* 3. Mar de Fundição */}
            <g onClick={() => onSelectElementById('pia-bronze')} className="cursor-pointer">
              <circle
                cx="602"
                cy="272"
                r="28"
                fill={isSelected('pia-bronze') ? '#74A9A6' : '#C7E0DE'}
                stroke={isSelected('pia-bronze') ? '#1A524F' : '#3C5957'}
                strokeWidth="1.75"
              />
              <text x="602" y="269" fontSize="9.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                3. Mar de
              </text>
              <text x="602" y="281" fontSize="9.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                Fundição
              </text>
            </g>

            {/* 2. Altar de Bronze 20x20 */}
            <g onClick={() => onSelectElementById('altar-bronze')} className="cursor-pointer">
              <rect
                x="650"
                y="148"
                width="92"
                height="92"
                rx="4"
                fill={isSelected('altar-bronze') ? '#C48A5A' : '#E0BC96'}
                stroke={isSelected('altar-bronze') ? '#1A524F' : '#7A4C25'}
                strokeWidth="1.75"
              />
              <text x="696" y="192" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                2. Altar
              </text>
              <text x="696" y="207" fontSize="9.5" fill="#4A2F17" textAnchor="middle">
                20 × 20 côv.
              </text>
            </g>
          </svg>
        )}

        {complex === 'pos_exilico' && (
          <svg
            viewBox="0 0 820 360"
            className="mx-auto w-full min-w-[600px] max-w-[820px] select-none"
            role="img"
            aria-label="Diagrama esquemático hipotético do Templo Pós-Exílico de Zorobabel"
          >
            <g onClick={() => onSelectElementById('templo-pos-exilico')} className="cursor-pointer">
              <rect
                x="44"
                y="28"
                width="732"
                height="304"
                rx="4"
                fill="#F7F5EE"
                stroke="#8B6B2B"
                strokeWidth="1.6"
                strokeDasharray="6 4"
              />
              <text x="64" y="54" fontSize="12" fontWeight="600" fill="#2C3B24">
                12. Templo Pós-Exílico / Zorobabel (Ed 3–6 · c. 516–20 a.C.) — Diagrama Esquemático Hipotético
              </text>
            </g>

            {/* Santo dos Santos Vazio */}
            <g onClick={() => onSelectElementById('santo-dos-santos')} className="cursor-pointer">
              <rect
                x="110"
                y="102"
                width="140"
                height="160"
                fill="#EFE9D8"
                stroke="#2C3B24"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text x="180" y="170" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                9. Santo dos Santos
              </text>
              <text x="180" y="188" fontSize="10" fontWeight="600" fill="#7A5B1A" textAnchor="middle">
                (Vazio · Sem a Arca)
              </text>
            </g>

            {/* Lugar Santo */}
            <g onClick={() => onSelectElementById('lugar-santo')} className="cursor-pointer">
              <rect
                x="250"
                y="102"
                width="220"
                height="160"
                fill="#FAF7EE"
                stroke="#2C3B24"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text x="360" y="136" fontSize="11" fontWeight="700" fill="#1E241C" textAnchor="middle">
                4. Lugar Santo
              </text>
              <text x="360" y="182" fontSize="10" fill="#52564E" textAnchor="middle">
                1 Menorá · 1 Mesa · 1 Altar de Incenso
              </text>
            </g>

            <g onClick={() => onSelectElementById('veu')} className="cursor-pointer">
              <rect x="246" y="102" width="8" height="160" fill="#5B3E82" />
            </g>

            {/* Altar restaurado primeiro */}
            <g onClick={() => onSelectElementById('altar-bronze')} className="cursor-pointer">
              <rect x="570" y="142" width="90" height="80" rx="4" fill="#E0BC96" stroke="#7A4C25" strokeWidth="1.5" />
              <text x="615" y="178" fontSize="10.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                2. Altar (Ed 3:2)
              </text>
              <text x="615" y="194" fontSize="9.5" fill="#4A2F17" textAnchor="middle">
                Ergueu-se antes do edifício
              </text>
            </g>

            <g onClick={() => onSelectElementById('pia-bronze')} className="cursor-pointer">
              <circle cx="515" cy="236" r="20" fill="#C7E0DE" stroke="#3C5957" strokeWidth="1.5" />
              <text x="515" y="240" fontSize="10" fontWeight="700" fill="#1E241C" textAnchor="middle">
                3. Pia
              </text>
            </g>

            <text x="410" y="308" fontSize="10.5" fill="#524E42" textAnchor="middle">
              Nota: Esdras 6:3 registra 60 × 60 côvados no decreto de Ciro; a subdivisão interna exata é inferência histórica.
            </text>
          </svg>
        )}

        {complex === 'herodes' && (
          <svg
            viewBox="0 0 820 400"
            className="mx-auto w-full min-w-[600px] max-w-[820px] select-none"
            role="img"
            aria-label="Planta esquemática do complexo do Templo de Herodes e seus átrios concêntricos"
          >
            {/* Esplanada - Átrio dos Gentios */}
            <g onClick={() => onSelectElementById('templo-herodes')} className="cursor-pointer">
              <rect
                x="28"
                y="24"
                width="764"
                height="352"
                rx="4"
                fill="#F5F2E8"
                stroke="#2C3B24"
                strokeWidth="2"
              />
              <text x="44" y="46" fontSize="11.5" fontWeight="700" fill="#2C3B24">
                13. Esplanada de Herodes · Átrio dos Gentios e Pórtico de Salomão (~480 × 300 m)
              </text>
            </g>

            {/* Soreg (Muro de separação) */}
            <rect
              x="120"
              y="70"
              width="580"
              height="268"
              fill="#FAF7EE"
              stroke="#8B6B2B"
              strokeWidth="1.5"
              strokeDasharray="6 3"
            />
            <text x="410" y="86" fontSize="9.5" fontWeight="600" fill="#7A5B1A" textAnchor="middle">
              Soreg (Barreira de Pedra com Inscrições Gregas de Advertência — Evidência Arqueológica)
            </text>

            {/* Átrio das Mulheres */}
            <g onClick={() => onSelectElementById('patio-externo')} className="cursor-pointer">
              <rect x="546" y="106" width="134" height="196" fill="#EFECE2" stroke="#52564E" strokeWidth="1.25" />
              <text x="613" y="204" fontSize="10" fontWeight="600" fill="#1E241C" textAnchor="middle">
                Átrio das Mulheres
              </text>
              <text x="613" y="219" fontSize="9" fill="#52564E" textAnchor="middle">
                (Mc 12:41–44)
              </text>
            </g>

            {/* Átrio dos Sacerdotes / Israel */}
            <g onClick={() => onSelectElementById('patio-externo')} className="cursor-pointer">
              <rect x="142" y="106" width="404" height="196" fill="#F8F5EB" stroke="#2C3B24" strokeWidth="1.5" />
              <text x="466" y="122" fontSize="9.5" fontWeight="600" fill="#2C3B24" textAnchor="middle">
                Átrio dos Sacerdotes &amp; Israel
              </text>
            </g>

            {/* Santo dos Santos vazio */}
            <g onClick={() => onSelectElementById('santo-dos-santos')} className="cursor-pointer">
              <rect x="164" y="138" width="90" height="132" fill="#EAE4D3" stroke="#2C3B24" strokeWidth="1.75" />
              <text x="209" y="198" fontSize="9.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                9. Santíssimo
              </text>
              <text x="209" y="212" fontSize="8.5" fill="#7A5B1A" textAnchor="middle">
                Vazio (Rocha)
              </text>
            </g>

            {/* Véu */}
            <g onClick={() => onSelectElementById('veu')} className="cursor-pointer">
              <rect x="252" y="138" width="8" height="132" fill="#5B3E82" />
            </g>

            {/* Lugar Santo */}
            <g onClick={() => onSelectElementById('lugar-santo')} className="cursor-pointer">
              <rect x="260" y="138" width="136" height="132" fill="#FFFFFF" stroke="#2C3B24" strokeWidth="1.75" />
              <text x="328" y="160" fontSize="10" fontWeight="700" fill="#1E241C" textAnchor="middle">
                4. Lugar Santo
              </text>
              <text x="328" y="198" fontSize="9" fill="#52564E" textAnchor="middle">
                5. Menorá · 6. Mesa
              </text>
              <text x="328" y="212" fontSize="9" fill="#52564E" textAnchor="middle">
                7. Altar de Incenso
              </text>
            </g>

            {/* Pia e Altar */}
            <g onClick={() => onSelectElementById('pia-bronze')} className="cursor-pointer">
              <circle cx="430" cy="240" r="18" fill="#C7E0DE" stroke="#3C5957" strokeWidth="1.5" />
              <text x="430" y="244" fontSize="9" fontWeight="700" fill="#1E241C" textAnchor="middle">
                3. Pia
              </text>
            </g>

            <g onClick={() => onSelectElementById('altar-bronze')} className="cursor-pointer">
              <rect x="466" y="168" width="60" height="60" rx="3" fill="#E0BC96" stroke="#7A4C25" strokeWidth="1.5" />
              <text x="496" y="197" fontSize="9.5" fontWeight="700" fill="#1E241C" textAnchor="middle">
                2. Altar
              </text>
              <text x="496" y="210" fontSize="8.5" fill="#4A2F17" textAnchor="middle">
                Pedras / Rampa
              </text>
            </g>

            {/* Pórtico Real */}
            <text x="410" y="362" fontSize="10" fontWeight="600" fill="#52564E" textAnchor="middle">
              Sul: Pórtico Real Basílica · Leste: Pórtico de Salomão (At 3:11; Jo 10:23)
            </text>
          </svg>
        )}
      </div>

      {/* Diagrama comparativo proporcional de escala (30x10 vs 60x20 vs Esplanada) */}
      <div className="rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#787B72]">
          Comparação Visual de Escala (Edifício Sagrado vs. Complexo)
        </p>
        <div className="mt-3 space-y-2.5 text-xs">
          <div className="grid grid-cols-[150px_1fr_130px] items-center gap-3">
            <span className="font-medium text-[#1E241C]">Tabernáculo</span>
            <div className="h-3 rounded bg-[#E7E4DA]">
              <div className="h-3 w-[18%] rounded bg-[#2C3B24]" />
            </div>
            <span className="text-right font-mono tabular-nums text-[#52564E]">
              30 × 10 côv. (~13,5 m)
            </span>
          </div>
          <div className="grid grid-cols-[150px_1fr_130px] items-center gap-3">
            <span className="font-medium text-[#1E241C]">Templo de Salomão</span>
            <div className="h-3 rounded bg-[#E7E4DA]">
              <div className="h-3 w-[36%] rounded bg-[#8B6B2B]" />
            </div>
            <span className="text-right font-mono tabular-nums text-[#52564E]">
              60 × 20 côv. (~27 m)
            </span>
          </div>
          <div className="grid grid-cols-[150px_1fr_130px] items-center gap-3">
            <span className="font-medium text-[#1E241C]">Esplanada de Herodes</span>
            <div className="h-3 rounded bg-[#E7E4DA]">
              <div className="h-3 w-full rounded bg-[#1A524F]" />
            </div>
            <span className="text-right font-mono tabular-nums text-[#52564E]">
              ~480 × 300 m (~14,4 ha)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
