import { StudyModuleDemoShell } from '../components/StudyModuleDemoShell';
import type { DaletModuleProps } from '../types/navigation';

export default function GregoBiblicoModule({
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  return (
    <StudyModuleDemoShell
      code="INS-04"
      discipline="Língua Original · Novo Testamento"
      title="Grego Bíblico"
      subtitle="Página demonstrativa dedicada ao estudo do grego koiné, análise morfossintática, particípios, modos verbais e variantes textuais."
      iconName="lexicon"
      onNavigateHome={() => onNavigateModule('inicio')}
      onOpenContextPanel={onOpenContextPanel}
      previewPanel={
        <section className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--dalet-border)]">
            <span className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
              Amostra tipográfica politônica · Grego Koiné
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
            João 1:1a utilizado como referência visual de renderização tipográfica politônica.
          </p>
        </section>
      }
      sections={[
        {
          code: 'GRE-01',
          title: 'Análise morfológica e sintática',
          description: 'Estrutura preparada para decomposição de tempo, voz, modo, caso gramatical e função na oração.',
        },
        {
          code: 'GRE-02',
          title: 'Aparato crítico contextual',
          description: 'Notas manuscritológicas previstas para apresentação discreta no painel lateral direito.',
        },
        {
          code: 'GRE-03',
          title: 'Sintaxe de cláusulas do Novo Testamento',
          description: 'Visualização clara para diagramação sintática e estudo de conjunções.',
        },
      ]}
    />
  );
}
