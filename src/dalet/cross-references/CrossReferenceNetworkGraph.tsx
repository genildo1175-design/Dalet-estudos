import type {
  CrossRefRelationNature,
  CrossReferenceConnection,
} from './contracts';

export interface CrossReferenceNetworkGraphProps {
  anchorLabel: string;
  anchorTestament: 'AT' | 'NT';
  connections: CrossReferenceConnection[];
  selectedConnectionId: string | null;
  onSelectConnection: (connection: CrossReferenceConnection) => void;
}

export const NATURE_META: Record<
  CrossRefRelationNature,
  {
    label: string;
    stroke: string;
    dashArray?: string;
  }
> = {
  citacao_direta: {
    label: 'Citação direta',
    stroke: 'var(--dalet-olive-700)',
  },
  alusao_textual: {
    label: 'Alusão textual',
    stroke: 'var(--dalet-gold)',
    dashArray: '6 4',
  },
  relacao_tipologica: {
    label: 'Relação tipológica',
    stroke: '#4B8299',
  },
  relacao_profetica: {
    label: 'Relação profética',
    stroke: '#B86B57',
    dashArray: '2 4',
  },
  paralelo_narrativo: {
    label: 'Paralelo narrativo',
    stroke: 'var(--dalet-text-muted)',
    dashArray: '8 3 2 3',
  },
  relacao_tematica: {
    label: 'Relação temática',
    stroke: '#8D8468',
    dashArray: '4 4',
  },
  relacao_lexical: {
    label: 'Relação por palavra',
    stroke: '#6D8A5E',
  },
  personagem_comum: {
    label: 'Personagem comum',
    stroke: '#A48358',
    dashArray: '5 3',
  },
  acontecimento_relacionado: {
    label: 'Acontecimento',
    stroke: '#727D8C',
    dashArray: '3 3',
  },
};

export function CrossReferenceNetworkGraph({
  anchorLabel,
  anchorTestament,
  connections,
  selectedConnectionId,
  onSelectConnection,
}: CrossReferenceNetworkGraphProps) {
  const width = 880;
  const height = 420;
  const cx = width / 2;
  const cy = height / 2;

  const nodes = connections.slice(0, 12);
  const count = nodes.length;

  return (
    <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
            Rede de Conexões Bíblicas
          </p>
          <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
            Grafo Intertextual · {anchorLabel}
          </h3>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--dalet-text-subtle)]">
          {count} nó(s) nesta página · clique para inspecionar
        </span>
      </div>

      {count === 0 ? (
        <div className="flex h-56 items-center justify-center rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-6 text-center text-xs text-[var(--dalet-text-muted)]">
          Nenhuma conexão nesta visualização para plotar o grafo. Ajuste a
          referência ou os filtros acima.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="mx-auto block w-full min-w-[620px] max-w-[880px]"
            role="img"
            aria-label={`Rede de conexões bíblicas centrada em ${anchorLabel}`}
          >
            {/* Anel estrutural sutil de referência */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={275}
              ry={148}
              fill="none"
              stroke="var(--dalet-border)"
              strokeWidth={1}
              strokeDasharray="3 5"
            />

            {/* Arestas conectando o centro aos nós */}
            {nodes.map((conn, idx) => {
              const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
              const rx = count <= 4 ? 235 : 285;
              const ry = count <= 4 ? 128 : 152;
              const nx = cx + Math.cos(angle) * rx;
              const ny = cy + Math.sin(angle) * ry;
              const isSelected = conn.id === selectedConnectionId;
              const meta = NATURE_META[conn.nature];

              return (
                <g key={`edge-${conn.id}`}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={nx}
                    y2={ny}
                    stroke={meta.stroke}
                    strokeWidth={isSelected ? 2.5 : 1.4}
                    strokeOpacity={isSelected ? 1 : 0.7}
                    strokeDasharray={meta.dashArray}
                  />
                </g>
              );
            })}

            {/* Nós periféricos clicáveis */}
            {nodes.map((conn, idx) => {
              const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
              const rx = count <= 4 ? 235 : 285;
              const ry = count <= 4 ? 128 : 152;
              const nx = cx + Math.cos(angle) * rx;
              const ny = cy + Math.sin(angle) * ry;
              const isSelected = conn.id === selectedConnectionId;
              const meta = NATURE_META[conn.nature];

              const boxW = 152;
              const boxH = 44;

              return (
                <g
                  key={`node-${conn.id}`}
                  transform={`translate(${nx - boxW / 2}, ${ny - boxH / 2})`}
                  onClick={() => onSelectConnection(conn)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectConnection(conn);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Selecionar conexão com ${conn.targetVerseLabel} (${meta.label})`}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    width={boxW}
                    height={boxH}
                    rx={6}
                    fill={
                      isSelected
                        ? 'var(--dalet-olive-900)'
                        : 'var(--dalet-surface)'
                    }
                    stroke={
                      isSelected ? 'var(--dalet-olive-900)' : meta.stroke
                    }
                    strokeWidth={isSelected ? 2 : 1.25}
                  />
                  <text
                    x={boxW / 2}
                    y={17}
                    textAnchor="middle"
                    fontSize={11.5}
                    fontWeight={600}
                    fill={
                      isSelected ? 'var(--dalet-on-olive)' : 'var(--dalet-text)'
                    }
                  >
                    {conn.targetVerseLabel.length > 22
                      ? `${conn.targetVerseLabel.slice(0, 21)}…`
                      : conn.targetVerseLabel}
                  </text>
                  <text
                    x={boxW / 2}
                    y={33}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill={isSelected ? 'var(--dalet-on-olive)' : meta.stroke}
                    opacity={isSelected ? 0.85 : 1}
                  >
                    {meta.label} · {conn.targetTestament}
                  </text>
                </g>
              );
            })}

            {/* Nó central (passagem âncora) */}
            <g transform={`translate(${cx - 88}, ${cy - 28})`}>
              <rect
                width={176}
                height={56}
                rx={8}
                fill="var(--dalet-surface-subtle)"
                stroke="var(--dalet-gold)"
                strokeWidth={2}
              />
              <text
                x={88}
                y={24}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                fill="var(--dalet-text)"
              >
                {anchorLabel.length > 22
                  ? `${anchorLabel.slice(0, 21)}…`
                  : anchorLabel}
              </text>
              <text
                x={88}
                y={41}
                textAnchor="middle"
                fontSize={10}
                fontWeight={600}
                fill="var(--dalet-gold)"
              >
                Passagem Âncora · {anchorTestament}
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* Legenda tipográfica limpa das conexões */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--dalet-border)] pt-3 text-[11px] text-[var(--dalet-text-muted)]">
        {(
          [
            'citacao_direta',
            'alusao_textual',
            'relacao_tipologica',
            'relacao_profetica',
            'paralelo_narrativo',
            'relacao_tematica',
          ] as CrossRefRelationNature[]
        ).map((key) => {
          const item = NATURE_META[key];
          return (
            <div key={key} className="inline-flex items-center gap-2">
              <svg width="24" height="6" aria-hidden="true">
                <line
                  x1="0"
                  y1="3"
                  x2="24"
                  y2="3"
                  stroke={item.stroke}
                  strokeWidth="2"
                  strokeDasharray={item.dashArray}
                />
              </svg>
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
