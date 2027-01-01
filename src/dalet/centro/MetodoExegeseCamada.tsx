import { useEffect } from 'react';
import type { DaletModuleProps } from '../types/navigation';
import { DaletButton } from '../ui';

const SECOES = [
  { id: 'exegese-delimitacao', title: 'Delimitação e crítica textual', description: 'Onde a passagem começa e termina, variantes relevantes e comparação entre traduções.' },
  { id: 'exegese-contexto', title: 'Contexto histórico e gênero literário', description: 'Cenário histórico, autoria, destinatários e gênero: narrativa, poesia, epístola ou profecia.' },
  { id: 'exegese-analise', title: 'Análise gramatical e estrutural', description: 'Termos-chave, conectivos e a estrutura do argumento, palavra por palavra no original.' },
  { id: 'exegese-sintese', title: 'Síntese', description: 'Conclusões registradas no Caderno, separando o que o texto diz da aplicação.' },
];

/**
 * Método de exegese como camada da bancada Exegese e Hermenêutica
 * (1 jan 2027): o roteiro mora dentro da bancada, sem página
 * própria duplicando o laboratório.
 */
export function MetodoExegeseConteudo({
  onTrocarCamada,
}: {
  onTrocarCamada?: (camada: 'investigacao' | 'interpretacao') => void;
}) {
  return (
    <section aria-label="Método de exegese" className="space-y-4">
      <section id="exegese-referencia" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-4">
        <p className="font-dalet-display text-xl sm:text-2xl leading-relaxed text-[var(--dalet-olive-950)]">“Procura apresentar-te a Deus aprovado, como obreiro que não tem de que se envergonhar, que maneja bem a palavra da verdade.”</p>
        <p className="text-sm text-[var(--dalet-ink-muted)]">2 Timóteo 2:15 — Exegese é tirar do texto o que ele diz, no seu contexto, antes de aplicar.</p>
      </section>
      <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] divide-y divide-[var(--dalet-border)]">
        {SECOES.map((section) => (
          <div key={section.id} id={section.id} className="scroll-mt-24 p-5 sm:px-6 space-y-1">
            <h3 className="text-sm font-semibold text-[var(--dalet-olive-950)]">{section.title}</h3>
            <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">{section.description}</p>
          </div>
        ))}
      </div>
      {onTrocarCamada && (
        <div className="flex flex-wrap gap-2">
          <DaletButton variant="secondary" size="sm" onClick={() => onTrocarCamada('investigacao')}>Investigar uma passagem</DaletButton>
          <DaletButton variant="secondary" size="sm" onClick={() => onTrocarCamada('interpretacao')}>Interpretação</DaletButton>
        </div>
      )}
    </section>
  );
}
