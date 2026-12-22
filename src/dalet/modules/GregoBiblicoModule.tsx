import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, SumarioRevista } from '../ui';

const SECOES = [
  {
    code: 'GRE-01',
    title: 'Análise morfológica e sintática',
    description:
      'Estrutura preparada para decomposição de tempo, voz, modo, caso gramatical e função na oração.',
  },
  {
    code: 'GRE-02',
    title: 'Aparato crítico contextual',
    description:
      'Notas manuscritológicas previstas para apresentação discreta no painel lateral direito.',
  },
  {
    code: 'GRE-03',
    title: 'Sintaxe de cláusulas do Novo Testamento',
    description:
      'Visualização clara para diagramação sintática e estudo de conjunções.',
  },
];

/**
 * Página em preparação (demonstração rotulada), no padrão revista
 * Genealogias (22 dez 2026): barra escura, linha, manchete, linha
 * e então o assunto. Não usa mais o StudyModuleDemoShell, que
 * segue servindo a Exegese fora deste lote.
 */
export default function GregoBiblicoModule({
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | GREGO BÍBLICO"
        titulo="DALET | GREGO BÍBLICO"
        chamada="Estudo do grego koiné: análise morfossintática, particípios, modos verbais e variantes textuais. Módulo em preparação — por enquanto, a referência visual abaixo e o roteiro do que vem."
        itens={[
          { id: 'grego-referencia', rotulo: 'Texto de referência' },
          { id: 'grego-roteiro', rotulo: 'O que você vai encontrar' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton
          variant="ghost"
          size="sm"
          leadingIcon={<DaletIcon name="arrow-left" size={15} />}
          onClick={() => onNavigateModule('inicio')}
        >
          Voltar ao início
        </DaletButton>

        <span className="flex flex-wrap items-center gap-2 text-xs text-[var(--dalet-ink-subtle)]">
          <span className="font-medium text-[var(--dalet-gold-700)]">
            Língua Original · Novo Testamento
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-dalet-mono">INS-04</span>
          <span aria-hidden="true">·</span>
          <span>Em breve</span>
        </span>

        <DaletButton
          variant="secondary"
          size="sm"
          leadingIcon={<DaletIcon name="panel-open" size={15} />}
          onClick={onOpenContextPanel}
        >
          Detalhes
        </DaletButton>
      </div>

      <section
        id="grego-referencia"
        className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--dalet-border)]">
          <span className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
            Grego Koiné politônico
          </span>
          <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
            lang="el"
          </span>
        </div>

        <p
          lang="el"
          className="font-dalet-display text-2xl sm:text-3xl leading-relaxed text-[var(--dalet-olive-950)]"
        >
          Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν
        </p>

        <p className="text-xs text-[var(--dalet-ink-muted)]">
          João 1:1a utilizado como referência visual de renderização
          tipográfica politônica.
        </p>
      </section>

      <section
        id="grego-roteiro"
        aria-label="Conteúdo do módulo"
        className="scroll-mt-24 space-y-4"
      >
        <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          O que você vai encontrar
        </h2>

        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] divide-y divide-[var(--dalet-border)]">
          {SECOES.map((section) => (
            <div
              key={section.code}
              className="p-5 sm:px-6 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)] shrink-0 w-16">
                {section.code}
              </span>
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                  {section.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  {section.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
