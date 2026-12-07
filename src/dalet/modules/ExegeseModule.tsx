import { StudyModuleDemoShell } from '../components/StudyModuleDemoShell';
import type { DaletModuleProps } from '../types/navigation';

export default function ExegeseModule({
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  return (
    <StudyModuleDemoShell
      code="INS-06"
      discipline="Método & Interpretação"
      title="Exegese"
      subtitle="Página demonstrativa dedicada ao roteiro acadêmico de análise exegética: delimitação de perícope, contexto histórico-cultural, estrutura literária e síntese teológica."
      iconName="compass"
      onNavigateHome={() => onNavigateModule('inicio')}
      onOpenContextPanel={onOpenContextPanel}
      sections={[
        {
          code: 'EXE-01',
          title: 'Delimitação e crítica textual',
          description: 'Registro dos limites da passagem, variantes relevantes e comparação entre traduções.',
        },
        {
          code: 'EXE-02',
          title: 'Contexto histórico e gênero literário',
          description: 'Mapeamento do cenário histórico, autoria, destinatários e gênero (narrativa, poesia, epístola, profecia).',
        },
        {
          code: 'EXE-03',
          title: 'Análise gramatical e estrutural',
          description: 'Articulação entre termos-chave, conectivos lógicos e macroestrutura do argumento bíblico.',
        },
        {
          code: 'EXE-04',
          title: 'Síntese e notas no caderno',
          description: 'Integração planejada com o módulo Caderno de Estudos para armazenamento futuro das conclusões.',
        },
      ]}
    />
  );
}
