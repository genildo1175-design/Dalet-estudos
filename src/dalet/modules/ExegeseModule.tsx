import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, SumarioRevista } from '../ui';

const SECOES = [
  { id: 'exegese-delimitacao', title: 'Delimitação e crítica textual', description: 'Onde a passagem começa e termina, variantes relevantes e comparação entre traduções.' },
  { id: 'exegese-contexto', title: 'Contexto histórico e gênero literário', description: 'Cenário histórico, autoria, destinatários e gênero: narrativa, poesia, epístola ou profecia.' },
  { id: 'exegese-analise', title: 'Análise gramatical e estrutural', description: 'Termos-chave, conectivos e a estrutura do argumento, palavra por palavra no original.' },
  { id: 'exegese-sintese', title: 'Síntese', description: 'Conclusões registradas no Caderno, separando o que o texto diz da aplicação.' },
];

/** Exegese: texto de referência, método e atalhos para as ferramentas. */
export default function ExegeseModule({ onNavigateModule }: DaletModuleProps) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | EXEGESE"
        titulo="DALET | EXEGESE"
        chamada="Método de análise do texto: delimitação da passagem, contexto, gramática e síntese, com atalhos para os laboratórios de exegese e hermenêutica."
        itens={[
          { id: 'exegese-referencia', rotulo: 'Texto de referência' },
          { id: 'exegese-delimitacao', rotulo: 'Delimitação e crítica textual' },
          { id: 'exegese-contexto', rotulo: 'Contexto histórico e gênero literário' },
          { id: 'exegese-analise', rotulo: 'Análise gramatical e estrutural' },
          { id: 'exegese-sintese', rotulo: 'Síntese' },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton variant="ghost" size="sm" leadingIcon={<DaletIcon name="arrow-left" size={15} />} onClick={() => onNavigateModule('inicio')}>
          Voltar ao início
        </DaletButton>
        <span className="text-xs font-medium text-[var(--dalet-gold-700)]">Método e interpretação</span>
      </div>
      <section id="exegese-referencia" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-4">
        <p className="font-dalet-display text-xl sm:text-2xl leading-relaxed text-[var(--dalet-olive-950)]">“Procura apresentar-te a Deus aprovado, como obreiro que não tem de que se envergonhar, que maneja bem a palavra da verdade.”</p>
        <p className="text-sm text-[var(--dalet-ink-muted)]">2 Timóteo 2:15 — Exegese é tirar do texto o que ele diz, no seu contexto, antes de aplicar.</p>
      </section>
      <section aria-label="Estudo" className="space-y-4">
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] divide-y divide-[var(--dalet-border)]">
          {SECOES.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-24 p-5 sm:px-6 space-y-1">
              <h3 className="text-sm font-semibold text-[var(--dalet-olive-950)]">{section.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">{section.description}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('laboratorio-exegese')}>Laboratório de Exegese</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('laboratorio-hermeneutica')}>Laboratório de Hermenêutica</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('biblia-interlinear')}>Bíblia Interlinear</DaletButton>
        </div>
      </section>
    </div>
  );
}
