import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, SumarioRevista } from '../ui';

/**
 * Exegese no padrão revista Genealogias (22 dez 2026): barra
 * escura de sumário, linha, manchete DALET | EXEGESE, linha e
 * o assunto — margem ampla única, uma rolagem só. Conteúdo e
 * honestidade intactos: roteiro demonstrativo, "Em breve".
 */
const SECOES = [
  {
    id: 'exegese-delimitacao',
    code: 'EXE-01',
    title: 'Delimitação e crítica textual',
    description:
      'Registro dos limites da passagem, variantes relevantes e comparação entre traduções.',
  },
  {
    id: 'exegese-contexto',
    code: 'EXE-02',
    title: 'Contexto histórico e gênero literário',
    description:
      'Mapeamento do cenário histórico, autoria, destinatários e gênero (narrativa, poesia, epístola, profecia).',
  },
  {
    id: 'exegese-analise',
    code: 'EXE-03',
    title: 'Análise gramatical e estrutural',
    description:
      'Articulação entre termos-chave, conectivos lógicos e macroestrutura do argumento bíblico.',
  },
  {
    id: 'exegese-sintese',
    code: 'EXE-04',
    title: 'Síntese e notas no caderno',
    description: 'Registro das conclusões no Caderno de Estudos.',
  },
] as const;

export default function ExegeseModule({
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | EXEGESE"
        titulo="DALET | EXEGESE"
        chamada="Roteiro acadêmico de análise exegética: delimitação de perícope, contexto histórico-cultural, estrutura literária e síntese teológica."
        itens={SECOES.map((secao) => ({
          id: secao.id,
          rotulo: secao.title,
        }))}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap items-center gap-2 text-xs text-[var(--dalet-ink-subtle)]">
          <span className="font-medium text-[var(--dalet-gold-700)]">
            Método &amp; Interpretação
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-dalet-mono">INS-06</span>
          <span aria-hidden="true">·</span>
          <span>Em breve</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <DaletButton
            variant="ghost"
            size="sm"
            leadingIcon={<DaletIcon name="arrow-left" size={15} />}
            onClick={() => onNavigateModule('inicio')}
          >
            Voltar ao início
          </DaletButton>
          <DaletButton
            variant="secondary"
            size="sm"
            leadingIcon={<DaletIcon name="panel-open" size={15} />}
            onClick={onOpenContextPanel}
          >
            Detalhes
          </DaletButton>
        </div>
      </div>

      <section aria-label="Conteúdo do módulo" className="space-y-4">
        <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          O que você vai encontrar
        </h2>

        <div className="divide-y divide-[var(--dalet-border)] rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
          {SECOES.map((secao) => (
            <div
              key={secao.code}
              id={secao.id}
              className="flex scroll-mt-24 flex-col gap-1.5 p-5 sm:flex-row sm:items-baseline sm:gap-6 sm:px-6"
            >
              <span className="w-16 shrink-0 font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                {secao.code}
              </span>
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                  {secao.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  {secao.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
