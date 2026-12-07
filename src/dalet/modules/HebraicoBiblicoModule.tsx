import { StudyModuleDemoShell } from '../components/StudyModuleDemoShell';
import type { DaletModuleProps } from '../types/navigation';

export default function HebraicoBiblicoModule({
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  return (
    <StudyModuleDemoShell
      code="INS-03"
      discipline="Língua Original · Antigo Testamento"
      title="Hebraico Bíblico"
      subtitle="Página demonstrativa estruturada para leitura do texto massorético, reconhecimento de raízes trilíteras, sistema verbal (binyanim) e aparato morfológico."
      iconName="scroll"
      onNavigateHome={() => onNavigateModule('inicio')}
      onOpenContextPanel={onOpenContextPanel}
      previewPanel={
        <section className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--dalet-border)]">
            <span className="text-xs font-medium text-[var(--dalet-ink-subtle)]">
              Amostra tipográfica RTL · Caractere símbolo ד (Dalet)
            </span>
            <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
              dir="rtl"
            </span>
          </div>

          <p
            dir="rtl"
            lang="he"
            className="text-2xl sm:text-3xl leading-loose text-[var(--dalet-olive-950)] tracking-wide"
          >
            בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ
          </p>

          <p className="text-xs text-[var(--dalet-ink-muted)]">
            Gênesis 1:1 exibido apenas como referência visual de alinhamento e legibilidade da grafia hebraica.
          </p>
        </section>
      }
      sections={[
        {
          code: 'HEB-01',
          title: 'Texto massorético com niqqud e cantilação',
          description: 'Espaçamento vertical ampliado para preservar sinais vocálicos e acentos massoréticos sem sobreposição.',
        },
        {
          code: 'HEB-02',
          title: 'Análise de binyanim e morfologia',
          description: 'Espaço reservado no painel contextual à direita para exibir tronco verbal, tempo, gênero e número.',
        },
        {
          code: 'HEB-03',
          title: 'Vocabulário e raízes semíticas',
          description: 'Conexão modular com o Dicionário Strong e o módulo de Bíblia Interlinear.',
        },
      ]}
    />
  );
}
