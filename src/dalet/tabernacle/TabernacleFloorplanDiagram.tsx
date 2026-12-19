import { useState } from 'react';
import type { SanctuaryComplexId } from './contracts';
import IMG_TABERNACULO_3D from '../../assets/images/tabernaculo/tabernaculo-3d-frontal.webp';
import IMG_SALOMAO_3D from '../../assets/images/tabernaculo/templo-salomao-3d-frontal-v2.webp';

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
type Etiqueta3D = {
 numero: number;
 nome: string;
 elementoId: string;
 esquerda: string;
 topo: string;
};

type Compartimento3D = {
 nome: string;
 elementoId: string;
 esquerda: string;
 topo: string;
};

const ETIQUETAS_TABERNACULO: Etiqueta3D[] = [
 { numero: 1, nome: 'Porta do cercado', elementoId: 'patio-externo', esquerda: '22%', topo: '90%' },
 { numero: 2, nome: 'Altar de bronze', elementoId: 'altar-bronze', esquerda: '50%', topo: '91%' },
 { numero: 3, nome: 'Pia de bronze', elementoId: 'pia-bronze', esquerda: '50%', topo: '66%' },
 { numero: 4, nome: 'Candelabro', elementoId: 'candelabro', esquerda: '38%', topo: '55%' },
 { numero: 5, nome: 'Mesa dos pães', elementoId: 'mesa-paes', esquerda: '62%', topo: '56%' },
 { numero: 6, nome: 'Altar do incenso', elementoId: 'altar-incenso', esquerda: '50%', topo: '55%' },
 { numero: 7, nome: 'Véu', elementoId: 'veu', esquerda: '43%', topo: '39%' },
 { numero: 8, nome: 'Arca da aliança', elementoId: 'arca-alianca', esquerda: '50%', topo: '24%' },
];

const COMPARTIMENTOS_TABERNACULO: Compartimento3D[] = [
 { nome: 'Átrio', elementoId: 'patio-externo', esquerda: '13%', topo: '54%' },
 { nome: 'Lugar Santo', elementoId: 'lugar-santo', esquerda: '69%', topo: '17%' },
 { nome: 'Santo dos Santos', elementoId: 'santo-dos-santos', esquerda: '50%', topo: '6%' },
];

// Templo de Salomão frontal em 3D (correção aprovada por
// Genildo em 18 dez 2026, 22:47): a imagem anterior estava
// errada, com peças em andar de cima e outras embaixo, e saiu.
// A corrigida mantém as peças nas mesmas posições do
// Tabernáculo, todas no mesmo chão; muda só a construção, de
// pedra, com muros de pedra e a cidade ao redor, sem cerca de
// tecido — só o véu é de tecido. Nome de arquivo versionado
// (v2) para não cair no cache da imagem errada. Etiquetas nas
// mesmas posições relativas do Tabernáculo e na ordem do
// caminho, tocáveis, abrindo a ficha; celular com número e
// legenda embaixo.
const ETIQUETAS_SALOMAO: Etiqueta3D[] = [
 { numero: 1, nome: 'Portão do pátio', elementoId: 'patio-externo', esquerda: '22%', topo: '90%' },
 { numero: 2, nome: 'Altar de bronze', elementoId: 'altar-bronze', esquerda: '50%', topo: '91%' },
 { numero: 3, nome: 'Mar de fundição', elementoId: 'pia-bronze', esquerda: '50%', topo: '66%' },
 { numero: 4, nome: 'Jaquim e Boaz', elementoId: 'templo-salomao', esquerda: '72%', topo: '56%' },
 { numero: 5, nome: 'Candelabro', elementoId: 'candelabro', esquerda: '38%', topo: '55%' },
 { numero: 6, nome: 'Mesa dos pães', elementoId: 'mesa-paes', esquerda: '62%', topo: '56%' },
 { numero: 7, nome: 'Altar do incenso', elementoId: 'altar-incenso', esquerda: '50%', topo: '55%' },
 { numero: 8, nome: 'Véu', elementoId: 'veu', esquerda: '43%', topo: '39%' },
 { numero: 9, nome: 'Arca da aliança', elementoId: 'arca-alianca', esquerda: '50%', topo: '24%' },
];

const COMPARTIMENTOS_SALOMAO: Compartimento3D[] = [
 { nome: 'Pátio', elementoId: 'patio-externo', esquerda: '13%', topo: '54%' },
 { nome: 'Lugar Santo', elementoId: 'lugar-santo', esquerda: '69%', topo: '17%' },
 { nome: 'Santo dos Santos', elementoId: 'santo-dos-santos', esquerda: '50%', topo: '6%' },
];

// Vista frontal em 3D com nome embaixo de cada peça: um
// desenho só para Tabernáculo e Salomão, sem duplicar.
function VistaFrontal3D({
 imagem,
 alt,
 etiquetas,
 compartimentos,
 legenda,
 selectedElementId,
 onSelectElementById,
}: {
 imagem: string;
 alt: string;
 etiquetas: Etiqueta3D[];
 compartimentos: Compartimento3D[];
 legenda: string;
 selectedElementId: string;
 onSelectElementById: (id: string) => void;
}) {
 const isSelected = (id: string) => selectedElementId === id;
 return (
  <figure className="m-0">
   <div className="relative w-full">
    <img
     src={imagem}
     alt={alt}
     width={1280}
     height={720}
     loading="lazy"
     decoding="async"
     className="block h-auto w-full object-contain"
    />
    {compartimentos.map((comp) => (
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
    {etiquetas.map((etiqueta) => (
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
     {etiquetas.map((etiqueta) => (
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
     {legenda}
    </span>
   </figcaption>
  </figure>
 );
}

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
     <VistaFrontal3D
      imagem={IMG_TABERNACULO_3D}
      alt="Tabernáculo frontal em 3D pelo caminho do sacerdote, mostrando a porta do cercado, o altar de bronze, a pia de bronze, o candelabro à esquerda, a mesa dos pães à direita, o altar do incenso de frente para o véu e a arca da aliança no fundo"
      etiquetas={ETIQUETAS_TABERNACULO}
      compartimentos={COMPARTIMENTOS_TABERNACULO}
      legenda="Vista frontal em 3D do Tabernáculo pelo caminho do sacerdote, com as peças nas suas posições. Toque no nome de cada peça para abrir a ficha dela. Ilustração didática de reconstrução, não registro arqueológico direto."
      selectedElementId={selectedElementId}
      onSelectElementById={onSelectElementById}
     />
    )}

    {complex === 'salomao' && (
     <VistaFrontal3D
      imagem={IMG_SALOMAO_3D}
      alt="Templo de Salomão frontal em 3D, construção de pedra com muros de pedra e a cidade ao redor, com as peças nas mesmas posições do Tabernáculo e todas no mesmo chão, mostrando o portão do pátio, o altar de bronze, o mar de fundição, as colunas Jaquim e Boaz, o candelabro à esquerda, a mesa dos pães à direita, o altar do incenso de frente para o véu e a arca da aliança no Santo dos Santos"
      etiquetas={ETIQUETAS_SALOMAO}
      compartimentos={COMPARTIMENTOS_SALOMAO}
      legenda="Vista frontal em 3D do Templo de Salomão, de pedra, com as peças nas mesmas posições do Tabernáculo. Toque no nome de cada peça para abrir a ficha dela. Ilustração didática de reconstrução, não registro arqueológico direto."
      selectedElementId={selectedElementId}
      onSelectElementById={onSelectElementById}
     />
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
