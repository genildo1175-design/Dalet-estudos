import { useState } from 'react';
import { DALET_STRUCTURAL_TOOLS } from '../data/structuralCatalog';
import type { DaletModuleProps } from '../types/navigation';
import {
  DaletBrandMark,
  DaletButton,
  DaletIcon,
  DaletSearchInput,
  DaletSymbol,
  EmptyState,
  LoadingState,
  SumarioRevista,
  ToolCard,
  type DaletIconName,
} from '../ui';

type PreviewStateMode = 'selection' | 'loading' | 'empty';

const ICON_SHOWCASE: { name: DaletIconName; label: string }[] = [
  { name: 'home', label: 'Início' },
  { name: 'book', label: 'Leitura' },
  { name: 'lexicon', label: 'Léxico' },
  { name: 'notes', label: 'Notas' },
  { name: 'compass', label: 'Referência' },
  { name: 'columns', label: 'Paralelo' },
  { name: 'layers', label: 'Módulos' },
  { name: 'search', label: 'Pesquisa' },
  { name: 'panel-open', label: 'Contexto' },
  { name: 'archive', label: 'Acervo' },
];

const COLOR_TOKENS = [
  { name: 'Marfim Principal', hex: '#F5F5F0', role: 'Fundo base da área de trabalho', darkText: true },
  { name: 'Branco Superfície', hex: '#FFFFFF', role: 'Cartões, menu lateral e painéis', darkText: true },
  { name: 'Verde-Oliva Escuro', hex: '#2C3B24', role: 'Ações primárias, item ativo e títulos', darkText: false },
  { name: 'Dourado Discreto', hex: '#A6843E', role: 'Filetes, foco e remates do símbolo ד', darkText: false },
];

export default function SistemaVisualModule({
  selectedTool,
  onSelectTool,
}: DaletModuleProps) {
  const [sampleQuery, setSampleQuery] = useState('');
  const [statePreview, setStatePreview] = useState<PreviewStateMode>('selection');

  const sampleTools = DALET_STRUCTURAL_TOOLS.slice(0, 2);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e o assunto; margem ampla única. */}
      <SumarioRevista
        rotulo="DALET | SISTEMA VISUAL"
        titulo="DALET | SISTEMA VISUAL"
        chamada="Identidade visual independente — catálogo dos elementos visuais autônomos da plataforma: marca tipográfica, símbolo hebraico Dalet (ד), paleta institucional, iconografia, controles de ação, pesquisa e estados de interface."
        itens={[
          { id: 'sistema-visual-marca', rotulo: 'Logotipo textual e símbolo Dalet' },
          { id: 'sistema-visual-paleta', rotulo: 'Paleta cromática e tipografia' },
          { id: 'sistema-visual-controles', rotulo: 'Ícones, botões e campo de pesquisa' },
          { id: 'sistema-visual-estados', rotulo: 'Estados de seleção, carregamento e ausência' },
        ]}
      />

      {/* 1 & 2. Logotipo textual e símbolo hebraico Dalet */}
      <section id="sistema-visual-marca" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 space-y-6">
        <div>
          <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
            01. Logotipo textual e símbolo hebraico Dalet (ד)
          </h3>
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Variações do logotipo para fundos claros e superfícies em verde-oliva escuro.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-6 flex flex-col justify-between gap-6">
            <DaletBrandMark size="lg" tone="olive" showSubtitle />
            <div className="flex items-center justify-between pt-4 border-t border-[var(--dalet-border)] text-xs text-[var(--dalet-ink-muted)]">
              <span>Aplicação sobre marfim / branco</span>
              <div className="flex items-center gap-2.5">
                <DaletSymbol size="sm" tone="olive" />
                <DaletSymbol size="sm" tone="gold" />
              </div>
            </div>
          </div>

          <div className="rounded-md bg-[var(--dalet-teal-showcase)] border border-[#172113] p-6 flex flex-col justify-between gap-6">
            <DaletBrandMark size="lg" tone="ivory" showSubtitle />
            <div className="flex items-center justify-between pt-4 border-t border-white/15 text-xs text-[#E8EAE4]/85">
              <span>Aplicação institucional em oliva escuro</span>
              <DaletSymbol size="sm" tone="ivory" />
            </div>
          </div>
        </div>
      </section>

      {/* Paleta e Tipografia */}
      <section id="sistema-visual-paleta" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 space-y-6">
        <div>
          <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
            02. Paleta cromática e hierarquia tipográfica
          </h3>
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Equilíbrio de contraste entre marfim (#F5F5F0), branco, verde-oliva escuro e dourado discreto.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLOR_TOKENS.map((token) => (
            <div
              key={token.hex}
              className="rounded-md border border-[var(--dalet-border)] overflow-hidden bg-[var(--dalet-surface)]"
            >
              <div
                className="h-20 px-4 py-3 flex items-end justify-between border-b border-[var(--dalet-border)]"
                style={{ backgroundColor: token.hex }}
              >
                <span
                  className={`font-dalet-mono text-xs font-medium ${
                    token.darkText ? 'text-[#1C2119]' : 'text-[#F5F5F0]'
                  }`}
                >
                  {token.hex}
                </span>
              </div>
              <div className="p-3.5 space-y-1">
                <p className="text-sm font-medium text-[var(--dalet-olive-950)]">{token.name}</p>
                <p className="text-xs text-[var(--dalet-ink-muted)] leading-relaxed">{token.role}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--dalet-border)]">
          <div className="space-y-1.5">
            <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
              Display Acadêmico · Cormorant Garamond
            </span>
            <p className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
              Exegese, contexto histórico e texto bíblico.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
              Interface e Leitura · Plus Jakarta Sans
            </span>
            <p className="font-dalet-sans text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Tipografia projetada para legibilidade prolongada em menus, painéis contextuais, metadados tabulares e instrumentos de pesquisa.
            </p>
          </div>
        </div>
      </section>

      {/* Ícones, Botões e Pesquisa */}
      <section id="sistema-visual-controles" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 space-y-6">
        <div>
          <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
            03. Ícones consistentes, botões e campo de pesquisa
          </h3>
          <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
            Controles acessíveis com traço uniforme (1.65px), alvo mínimo de 40px e foco em dourado discreto.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ICON_SHOWCASE.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2.5 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-3 py-2.5 text-xs text-[var(--dalet-ink)]"
            >
              <DaletIcon name={item.name} size={17} className="text-[var(--dalet-olive-800)]" />
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[var(--dalet-border)] flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <DaletButton variant="primary">Ação principal</DaletButton>
            <DaletButton variant="secondary">Secundária</DaletButton>
            <DaletButton variant="subtle">Marfim sutil</DaletButton>
            <DaletButton variant="gold">Destaque dourado</DaletButton>
            <DaletButton variant="ghost">Discreta</DaletButton>
          </div>

          <DaletSearchInput
            value={sampleQuery}
            onChange={setSampleQuery}
            placeholder="Campo de pesquisa interativo..."
            containerClassName="lg:max-w-xs"
          />
        </div>
      </section>

      {/* Estados de seleção, carregamento e ausência de resultados */}
      <section id="sistema-visual-estados" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              04. Estados de seleção, carregamento e ausência de resultados
            </h3>
            <p className="mt-1 text-sm text-[var(--dalet-ink-muted)]">
              Alterne entre os estados abaixo para validar o comportamento visual de cada cenário.
            </p>
          </div>

          <div
            role="group"
            aria-label="Alternar estado visual"
            className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => setStatePreview('selection')}
              aria-pressed={statePreview === 'selection'}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statePreview === 'selection'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Seleção e Cartões
            </button>
            <button
              type="button"
              onClick={() => setStatePreview('loading')}
              aria-pressed={statePreview === 'loading'}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statePreview === 'loading'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Carregamento
            </button>
            <button
              type="button"
              onClick={() => setStatePreview('empty')}
              aria-pressed={statePreview === 'empty'}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statePreview === 'empty'
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              Ausência de resultados
            </button>
          </div>
        </div>

        {statePreview === 'selection' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sampleTools.map((tool, index) => {
              const isSelected = selectedTool ? selectedTool.id === tool.id : index === 0;
              return (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  selected={isSelected}
                  onSelect={(item) => onSelectTool(selectedTool?.id === item.id ? null : item)}
                />
              );
            })}
          </div>
        )}

        {statePreview === 'loading' && (
          <LoadingState
            title="Carregamento estrutural em andamento"
            description="Pré-visualização da tela de carregamento."
          />
        )}

        {statePreview === 'empty' && (
          <EmptyState
            title="Nenhum registro localizado"
            description="Estado exibido quando uma pesquisa ou filtro aplicado pelo estudante não retorna correspondências."
            actionLabel="Voltar à visualização de seleção"
            onAction={() => setStatePreview('selection')}
          />
        )}
      </section>
    </div>
  );
}
