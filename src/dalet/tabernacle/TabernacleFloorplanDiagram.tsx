import { useState } from 'react';
import type { SanctuaryComplexId } from './contracts';
import IMG_TABERNACULO_3D from '../../assets/images/tabernaculo/tabernaculo-3d-frontal.webp';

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

// Tabernáculo frontal em 3D (18 dez 2026, 21:57): Genildo
// validou a imagem feita pelo modelo de referência que ele
// mandou — disposição das peças pelo modelo, arte própria
// gerada no padrão escuro e dourado, sem copiar a referência —
// e pediu usar essa com o nome embaixo de cada peça. Vista pelo
// caminho do sacerdote: porta do cercado, altar do holocausto,
// pia de bronze, candelabro à esquerda, mesa dos pães à
// direita, altar do incenso no centro de frente para o véu e
// arca no fundo. A imagem entra no lugar do esboço/planta vista
// de cima só do Tabernáculo; as plantas de Salomão, Pós-Exílico
// e Herodes seguem o desenho vetorial já preparado. Etiquetas
// pelo aplicativo, tocáveis, abrindo a ficha; no celular,
// número na peça e legenda embaixo da imagem, para a etiqueta
// não cobrir a peça nem cortar na margem.
const ETIQUETAS_3D: {
 numero: number;
 nome: string;
 elementoId: string;
 esquerda: string;
 topo: string;
}[] = [
 { numero: 1, nome: 'Porta do cercado', elementoId: 'patio-externo', esquerda: '22%', topo: '90%' },
 { numero: 2, nome: 'Altar de bronze', elementoId: 'altar-bronze', esquerda: '50%', topo: '91%' },
 { numero: 3, nome: 'Pia de bronze', elementoId: 'pia-bronze', esquerda: '50%', topo: '66%' },
 { numero: 4, nome: 'Candelabro', elementoId: 'candelabro', esquerda: '38%', topo: '55%' },
 { numero: 5, nome: 'Mesa dos pães', elementoId: 'mesa-paes', esquerda: '62%', topo: '56%' },
 { numero: 6, nome: 'Altar do incenso', elementoId: 'altar-incenso', esquerda: '50%', topo: '55%' },
 { numero: 7, nome: 'Véu', elementoId: 'veu', esquerda: '43%', topo: '39%' },
 { numero: 8, nome: 'Arca da aliança', elementoId: 'arca-alianca', esquerda: '50%', topo: '24%' },
];

const COMPARTIMENTOS_3D: {
 nome: string;
 elementoId: string;
 esquerda: string;
 topo: string;
}[] = [
 { nome: 'Átrio', elementoId: 'patio-externo', esquerda: '13%', topo: '54%' },
 { nome: 'Lugar Santo', elementoId: 'lugar-santo', esquerda: '69%', topo: '17%' },
 { nome: 'Santo dos Santos', elementoId: 'santo-dos-santos', esquerda: '50%', topo: '6%' },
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
   className="rounded-xl border border-[#3A2E18] bg-[#14100A] p-4 space-y-4 sm:p-5"
  >
   <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
     <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#DFB85C]">
      Planta interativa
     </p>
     <h2
      id="planta-interativa-heading"
      className="mt-1 font-serif text-2xl font-semibold text-[#F5EBD0]"
     >
      Ambientes, Mobiliário e Escala em Côvados
     </h2>
    </div>

    <div
     role="tablist"
     aria-label="Selecionar planta arquitetônica"
     className="inline-flex flex-wrap gap-1 rounded-lg border border-[#3A2E18] bg-[#1E170B] p-1"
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
          ? 'bg-[#C69B3A] text-[#14100A]'
          : 'text-[#C9B98F] hover:bg-[#2E2110] hover:text-[#F5EBD0]'
        }`}
       >
        {tab.label}
       </button>
      );
     })}
    </div>
   </div>

   {/* Linha de escala & legenda */}
   <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#3A2E18] py-2.5 text-xs text-[#C9B98F]">
    <span className="font-mono tabular-nums text-[#DFB85C]">
     {activeTab.scaleNote}
    </span>
    <div className="flex flex-wrap items-center gap-4 text-[11px]">
     <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-0.5 w-4 bg-[#C69B3A]" />
      <span>Medida textual bíblica</span>
     </span>
     <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-0.5 w-4 border-t border-dashed border-[#DFB85C]" />
      <span>Reconstrução esquemática hipotética</span>
     </span>
    </div>
   </div>

   {/* Diagrama SVG Interativo (Orientação Oeste à esquerda — Leste à direita) */}
   <div className="overflow-hidden rounded-lg border border-[#3A2E18] bg-[#100C06] p-2 sm:p-3">
    {complex === 'tabernaculo' && (
     <figure className="m-0">
      <div className="relative w-full">
       <img
        src={IMG_TABERNACULO_3D}
        alt="Tabernáculo frontal em 3D pelo caminho do sacerdote, mostrando a porta do cercado, o altar de bronze, a pia de bronze, o candelabro à esquerda, a mesa dos pães à direita, o altar do incenso de frente para o véu e a arca da aliança no fundo"
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full object-contain"
       />
       {COMPARTIMENTOS_3D.map((comp) => (
        <button
         key={comp.nome}
         type="button"
         onClick={() => onSelectElementById(comp.elementoId)}
         aria-label={`Abrir a ficha: ${comp.nome}`}
         style={{ left: comp.esquerda, top: comp.topo }}
         className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-2 py-[3px] text-[10px] font-semibold uppercase tracking-[0.08em] backdrop-blur-[2px] transition-colors cursor-pointer sm:px-2.5 sm:text-[11px] ${
          isSelected(comp.elementoId)
           ? 'border-[#F0D488] bg-[#C69B3A] text-[#14100A]'
           : 'border-[#C69B3A]/70 bg-black/55 text-[#F5EBD0] hover:bg-black/75'
         }`}
        >
         {comp.nome}
        </button>
       ))}
       {ETIQUETAS_3D.map((etiqueta) => (
        <button
         key={etiqueta.numero}
         type="button"
         onClick={() => onSelectElementById(etiqueta.elementoId)}
         aria-label={`Abrir a ficha: ${etiqueta.nome}`}
         style={{ left: etiqueta.esquerda, top: etiqueta.topo }}
         className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-[3px] text-[11px] font-semibold backdrop-blur-[2px] transition-colors cursor-pointer sm:px-2.5 ${
          isSelected(etiqueta.elementoId)
           ? 'border-[#F0D488] bg-[#C69B3A] text-[#14100A]'
           : 'border-[#C69B3A]/70 bg-black/65 text-[#F5EBD0] hover:bg-black/80'
         }`}
        >
         <span aria-hidden="true" className="font-mono tabular-nums">{etiqueta.numero}</span>
         <span className="hidden sm:inline">{etiqueta.nome}</span>
        </button>
       ))}
      </div>
      {/* Legenda do celular: número na peça, nome embaixo da
          imagem — a etiqueta inteira cobriria a peça e cortaria
          na margem numa tela estreita. */}
      <figcaption className="px-1 pt-2.5">
       <span className="flex flex-wrap gap-1.5 sm:hidden">
        {ETIQUETAS_3D.map((etiqueta) => (
         <button
          key={etiqueta.numero}
          type="button"
          onClick={() => onSelectElementById(etiqueta.elementoId)}
          className={`whitespace-nowrap rounded-full border px-2 py-1 text-[11px] font-medium cursor-pointer ${
           isSelected(etiqueta.elementoId)
            ? 'border-[#F0D488] bg-[#C69B3A] text-[#14100A]'
            : 'border-[#3A2E18] bg-[#1E170B] text-[#F5EBD0]'
          }`}
         >
          {etiqueta.numero} · {etiqueta.nome}
         </button>
        ))}
       </span>
       <span className="mt-2 block text-[11px] leading-relaxed text-[#C9B98F] sm:mt-0">
        Vista frontal em 3D do Tabernáculo pelo caminho do sacerdote, com as peças nas suas posições. Toque no nome
        de cada peça para abrir a ficha dela. Ilustração didática de reconstrução, não
        registro arqueológico direto.
       </span>
      </figcaption>
     </figure>
    )}

    {complex === 'salomao' && (
     <svg
      viewBox="0 0 820 400"
      className="mx-auto h-auto w-full max-w-[820px] select-none"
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
        className="fill-[#241A0D] stroke-[#C69B3A] "
        strokeWidth="1.75"
       />
       <text x="54" y="50" fontSize="12" fontWeight="600" className="fill-[#DFB85C] ">
        11. Complexo do Templo de Salomão (1 Rs 6–8 · c. 960–586 a.C.)
       </text>
      </g>

      {/* Câmaras laterais (3 andares em torno de N, O, S) */}
      <rect
       x="92"
       y="92"
       width="380"
       height="220"
       className="fill-[#2E2110] stroke-[#DFB85C] "
       strokeWidth="1.2"
       strokeDasharray="5 3"
      />
      <text x="282" y="108" fontSize="10" className="fill-[#DFB85C] " textAnchor="middle">
       Câmaras Laterais (3 andares: 5, 6 e 7 côv. de largura · 1 Rs 6:5–6)
      </text>

      {/* 9. Santo dos Santos (20 x 20 x 20) */}
      <g onClick={() => onSelectElementById('santo-dos-santos')} className="cursor-pointer">
       <rect
        x="118"
        y="120"
        width="130"
        height="164"
        className={
         isSelected('santo-dos-santos')
          ? 'fill-[#453310] stroke-[#F0D488] '
          : 'fill-[#33250F] stroke-[#C69B3A] '
        }
        strokeWidth={isSelected('santo-dos-santos') ? 2.5 : 1.75}
       />
       <text x="183" y="142" fontSize="11" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        9. Santo dos Santos
       </text>
       <text x="183" y="156" fontSize="10" className="fill-[#C9B98F] " textAnchor="middle">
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
        className="fill-[#C69B3A] stroke-[#DFB85C] "
        strokeWidth={isSelected('arca-alianca') ? 2.5 : 1.5}
       />
       <text x="183" y="236" fontSize="9.5" fontWeight="600" className="fill-[#F5EBD0] " textAnchor="middle">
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
        className={
         isSelected('lugar-santo')
          ? 'fill-[#453310] stroke-[#F0D488] '
          : 'fill-[#2A1E0F] stroke-[#C69B3A] '
        }
        strokeWidth={isSelected('lugar-santo') ? 2.5 : 1.75}
       />
       <text x="360" y="142" fontSize="11" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        4. Lugar Santo (Hêkāl)
       </text>
       <text x="360" y="156" fontSize="10" className="fill-[#C9B98F] " textAnchor="middle">
        40 × 20 × 30 côv. · 10 Candelabros e 10 Mesas
       </text>
      </g>

      {/* 8. Véu + Portas de oliveira */}
      <g onClick={() => onSelectElementById('veu')} className="cursor-pointer">
       <rect x="244" y="120" width="8" height="164" className="fill-[#7A4FA3] " />
      </g>

      {/* 7. Altar de Incenso / 5. Candelabros / 6. Mesas */}
      <g onClick={() => onSelectElementById('altar-incenso')} className="cursor-pointer">
       <rect x="266" y="190" width="24" height="24" rx="3" className="fill-[#B98F35] stroke-[#DFB85C] " />
       <text x="278" y="229" fontSize="9" className="fill-[#F5EBD0] " textAnchor="middle">
        7. Incenso
       </text>
      </g>
      <g onClick={() => onSelectElementById('mesa-paes')} className="cursor-pointer">
       <rect x="330" y="170" width="90" height="18" rx="2" className="fill-[#B98F35] stroke-[#DFB85C] " />
       <text x="375" y="182" fontSize="9" className="fill-[#F5EBD0] " textAnchor="middle">
        6. Mesas (Norte)
       </text>
      </g>
      <g onClick={() => onSelectElementById('candelabro')} className="cursor-pointer">
       <rect x="330" y="220" width="90" height="18" rx="2" className="fill-[#D9B45C] stroke-[#DFB85C] " />
       <text x="375" y="232" fontSize="9" className="fill-[#F5EBD0] " textAnchor="middle">
        5. Candelabros (Sul)
       </text>
      </g>

      {/* Pórtico (10 x 20 côv) + Colunas Jaquim e Boaz */}
      <g onClick={() => onSelectElementById('templo-salomao')} className="cursor-pointer">
       <rect x="472" y="120" width="56" height="164" className="fill-[#33250F] stroke-[#C69B3A] " strokeWidth="1.75" />
       <text x="500" y="206" fontSize="9.5" fontWeight="600" className="fill-[#DFB85C] " textAnchor="middle" transform="rotate(-90 500 206)">
        Pórtico (10 × 20 côv.)
       </text>
       <circle cx="536" cy="148" r="10" className="fill-[#B97F4A] stroke-[#E0BC96] dark:stroke-[#CFA076]" strokeWidth="1.5" />
       <text x="536" y="132" fontSize="9" fontWeight="600" className="fill-[#9D663B] " textAnchor="middle">
        Boaz
       </text>
       <circle cx="536" cy="256" r="10" className="fill-[#B97F4A] stroke-[#E0BC96] dark:stroke-[#CFA076]" strokeWidth="1.5" />
       <text x="536" y="278" fontSize="9" fontWeight="600" className="fill-[#9D663B] " textAnchor="middle">
        Jaquim
       </text>
      </g>

      {/* 3. Mar de Fundição */}
      <g onClick={() => onSelectElementById('pia-bronze')} className="cursor-pointer">
       <circle
        cx="602"
        cy="272"
        r="28"
        className={
         isSelected('pia-bronze')
          ? 'fill-[#4E8F8A] stroke-[#F0D488] '
          : 'fill-[#2E5F5B] stroke-[#82D0C2] '
        }
        strokeWidth="1.75"
       />
       <text x="602" y="269" fontSize="9.5" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        3. Mar de
       </text>
       <text x="602" y="281" fontSize="9.5" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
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
        className={
         isSelected('altar-bronze')
          ? 'fill-[#B97F4A] stroke-[#F0D488] '
          : 'fill-[#9D663B] stroke-[#E0BC96] dark:stroke-[#CFA076]'
        }
        strokeWidth="1.75"
       />
       <text x="696" y="192" fontSize="11" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        2. Altar
       </text>
       <text x="696" y="207" fontSize="9.5" className="fill-[#E8CFB6] " textAnchor="middle">
        20 × 20 côv.
       </text>
      </g>
     </svg>
    )}

    {complex === 'pos_exilico' && (
     <svg
      viewBox="0 0 820 360"
      className="mx-auto h-auto w-full max-w-[820px] select-none"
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
        className="fill-[#241A0D] stroke-[#DFB85C] "
        strokeWidth="1.6"
        strokeDasharray="6 4"
       />
       <text x="64" y="54" fontSize="12" fontWeight="600" className="fill-[#DFB85C] ">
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
        className="fill-[#33250F] stroke-[#C69B3A] "
        strokeWidth="1.5"
        strokeDasharray="5 3"
       />
       <text x="180" y="170" fontSize="11" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        9. Santo dos Santos
       </text>
       <text x="180" y="188" fontSize="10" fontWeight="600" className="fill-[#DFB85C] " textAnchor="middle">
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
        className="fill-[#2A1E0F] stroke-[#C69B3A] "
        strokeWidth="1.5"
        strokeDasharray="5 3"
       />
       <text x="360" y="136" fontSize="11" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        4. Lugar Santo
       </text>
       <text x="360" y="182" fontSize="10" className="fill-[#C9B98F] " textAnchor="middle">
        1 Menorá · 1 Mesa · 1 Altar de Incenso
       </text>
      </g>

      <g onClick={() => onSelectElementById('veu')} className="cursor-pointer">
       <rect x="246" y="102" width="8" height="160" className="fill-[#7A4FA3] " />
      </g>

      {/* Altar restaurado primeiro */}
      <g onClick={() => onSelectElementById('altar-bronze')} className="cursor-pointer">
       <rect x="570" y="142" width="90" height="80" rx="4" className="fill-[#9D663B] stroke-[#E0BC96] dark:stroke-[#CFA076]" strokeWidth="1.5" />
       <text x="615" y="178" fontSize="10.5" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        2. Altar (Ed 3:2)
       </text>
       <text x="615" y="194" fontSize="9.5" className="fill-[#E8CFB6] " textAnchor="middle">
        Ergueu-se antes do edifício
       </text>
      </g>

      <g onClick={() => onSelectElementById('pia-bronze')} className="cursor-pointer">
       <circle cx="515" cy="236" r="20" className="fill-[#2E5F5B] stroke-[#82D0C2] " strokeWidth="1.5" />
       <text x="515" y="240" fontSize="10" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        3. Pia
       </text>
      </g>

      <text x="410" y="308" fontSize="10.5" className="fill-[#C9B98F] " textAnchor="middle">
       Nota: Esdras 6:3 registra 60 × 60 côvados no decreto de Ciro; a subdivisão interna exata é inferência histórica.
      </text>
     </svg>
    )}

    {complex === 'herodes' && (
     <svg
      viewBox="0 0 820 400"
      className="mx-auto h-auto w-full max-w-[820px] select-none"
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
        className="fill-[#201709] stroke-[#C69B3A] "
        strokeWidth="2"
       />
       <text x="44" y="46" fontSize="11.5" fontWeight="700" className="fill-[#DFB85C] ">
        13. Esplanada de Herodes · Átrio dos Gentios e Pórtico de Salomão (~480 × 300 m)
       </text>
      </g>

      {/* Soreg (Muro de separação) */}
      <rect
       x="120"
       y="70"
       width="580"
       height="268"
       className="fill-[#2A1E0F] stroke-[#DFB85C] "
       strokeWidth="1.5"
       strokeDasharray="6 3"
      />
      <text x="410" y="86" fontSize="9.5" fontWeight="600" className="fill-[#DFB85C] " textAnchor="middle">
       Soreg (Barreira de Pedra com Inscrições Gregas de Advertência — Evidência Arqueológica)
      </text>

      {/* Átrio das Mulheres */}
      <g onClick={() => onSelectElementById('patio-externo')} className="cursor-pointer">
       <rect x="546" y="106" width="134" height="196" className="fill-[#2A1E0F] stroke-[#8A6D2F] " strokeWidth="1.25" />
       <text x="613" y="204" fontSize="10" fontWeight="600" className="fill-[#F5EBD0] " textAnchor="middle">
        Átrio das Mulheres
       </text>
       <text x="613" y="219" fontSize="9" className="fill-[#C9B98F] " textAnchor="middle">
        (Mc 12:41–44)
       </text>
      </g>

      {/* Átrio dos Sacerdotes / Israel */}
      <g onClick={() => onSelectElementById('patio-externo')} className="cursor-pointer">
       <rect x="142" y="106" width="404" height="196" className="fill-[#2A1E0F] stroke-[#C69B3A] " strokeWidth="1.5" />
       <text x="466" y="122" fontSize="9.5" fontWeight="600" className="fill-[#DFB85C] " textAnchor="middle">
        Átrio dos Sacerdotes &amp; Israel
       </text>
      </g>

      {/* Santo dos Santos vazio */}
      <g onClick={() => onSelectElementById('santo-dos-santos')} className="cursor-pointer">
       <rect x="164" y="138" width="90" height="132" className="fill-[#2E2110] stroke-[#C69B3A] " strokeWidth="1.75" />
       <text x="209" y="198" fontSize="9.5" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        9. Santíssimo
       </text>
       <text x="209" y="212" fontSize="8.5" className="fill-[#DFB85C] " textAnchor="middle">
        Vazio (Rocha)
       </text>
      </g>

      {/* Véu */}
      <g onClick={() => onSelectElementById('veu')} className="cursor-pointer">
       <rect x="252" y="138" width="8" height="132" className="fill-[#7A4FA3] " />
      </g>

      {/* Lugar Santo */}
      <g onClick={() => onSelectElementById('lugar-santo')} className="cursor-pointer">
       <rect x="260" y="138" width="136" height="132" className="fill-[#2A1E0F] stroke-[#C69B3A] " strokeWidth="1.75" />
       <text x="328" y="160" fontSize="10" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        4. Lugar Santo
       </text>
       <text x="328" y="198" fontSize="9" className="fill-[#C9B98F] " textAnchor="middle">
        5. Menorá · 6. Mesa
       </text>
       <text x="328" y="212" fontSize="9" className="fill-[#C9B98F] " textAnchor="middle">
        7. Altar de Incenso
       </text>
      </g>

      {/* Pia e Altar */}
      <g onClick={() => onSelectElementById('pia-bronze')} className="cursor-pointer">
       <circle cx="430" cy="240" r="18" className="fill-[#2E5F5B] stroke-[#82D0C2] " strokeWidth="1.5" />
       <text x="430" y="244" fontSize="9" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        3. Pia
       </text>
      </g>

      <g onClick={() => onSelectElementById('altar-bronze')} className="cursor-pointer">
       <rect x="466" y="168" width="60" height="60" rx="3" className="fill-[#9D663B] stroke-[#E0BC96] dark:stroke-[#CFA076]" strokeWidth="1.5" />
       <text x="496" y="197" fontSize="9.5" fontWeight="700" className="fill-[#F5EBD0] " textAnchor="middle">
        2. Altar
       </text>
       <text x="496" y="210" fontSize="8.5" className="fill-[#E8CFB6] " textAnchor="middle">
        Pedras / Rampa
       </text>
      </g>

      {/* Pórtico Real */}
      <text x="410" y="362" fontSize="10" fontWeight="600" className="fill-[#C9B98F] " textAnchor="middle">
       Sul: Pórtico Real Basílica · Leste: Pórtico de Salomão (At 3:11; Jo 10:23)
      </text>
     </svg>
    )}
   </div>

   {/* Diagrama comparativo proporcional de escala (30x10 vs 60x20 vs Esplanada) */}
   <div className="rounded-lg border border-[#3A2E18] bg-[#1E170B] p-4">
    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C9B98F]">
     Comparação Visual de Escala (Edifício Sagrado vs. Complexo)
    </p>
    <div className="mt-3 space-y-2.5 text-xs">
     <div className="grid grid-cols-[104px_1fr] items-center gap-x-3 gap-y-0.5 sm:grid-cols-[150px_1fr_130px]">
      <span className="font-medium text-[#F5EBD0]">Tabernáculo</span>
      <div className="h-3 rounded bg-[#2E2110]">
       <div className="h-3 w-[18%] rounded bg-[#C69B3A]" />
      </div>
      <span className="col-span-2 font-mono tabular-nums text-[#C9B98F] sm:col-span-1 sm:text-right">
       30 × 10 côv. (~13,5 m)
      </span>
     </div>
     <div className="grid grid-cols-[104px_1fr] items-center gap-x-3 gap-y-0.5 sm:grid-cols-[150px_1fr_130px]">
      <span className="font-medium text-[#F5EBD0]">Templo de Salomão</span>
      <div className="h-3 rounded bg-[#2E2110]">
       <div className="h-3 w-[36%] rounded bg-[#DFB85C]" />
      </div>
      <span className="col-span-2 font-mono tabular-nums text-[#C9B98F] sm:col-span-1 sm:text-right">
       60 × 20 côv. (~27 m)
      </span>
     </div>
     <div className="grid grid-cols-[104px_1fr] items-center gap-x-3 gap-y-0.5 sm:grid-cols-[150px_1fr_130px]">
      <span className="font-medium text-[#F5EBD0]">Esplanada de Herodes</span>
      <div className="h-3 rounded bg-[#2E2110]">
       <div className="h-3 w-full rounded bg-[#8A6D2F]" />
      </div>
      <span className="col-span-2 font-mono tabular-nums text-[#C9B98F] sm:col-span-1 sm:text-right">
       ~480 × 300 m (~14,4 ha)
      </span>
     </div>
    </div>
   </div>
  </section>
 );
}
