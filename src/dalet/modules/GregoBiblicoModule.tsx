import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, SumarioRevista } from '../ui';

const SECOES = [
  { id: 'grego-morfologia', title: 'Morfologia', description: 'Tempo, voz e modo nos verbos; caso, gênero e número nos nomes — é a forma que mostra a função de cada palavra.' },
  { id: 'grego-sintaxe', title: 'Sintaxe', description: 'Particípios, infinitivos e conjunções ligam as orações; a ordem das palavras costuma marcar ênfase, não a função.' },
  { id: 'grego-vocabulario', title: 'Vocabulário', description: 'Cada palavra pode ser aberta no Dicionário Strong e vista no interlinear, com o significado em português.' },
];

/** Grego Bíblico: texto de referência, método e atalhos para as ferramentas. */
export default function GregoBiblicoModule({ onNavigateModule }: DaletModuleProps) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | GREGO BÍBLICO"
        titulo="DALET | GREGO BÍBLICO"
        chamada="Estudo do grego koiné: morfologia, sintaxe, particípios e modos verbais, com atalhos para o léxico, o interlinear e o Strong."
        itens={[
          { id: 'grego-referencia', rotulo: 'Texto de referência' },
          { id: 'grego-morfologia', rotulo: 'Morfologia' },
          { id: 'grego-sintaxe', rotulo: 'Sintaxe' },
          { id: 'grego-vocabulario', rotulo: 'Vocabulário' },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton variant="ghost" size="sm" leadingIcon={<DaletIcon name="arrow-left" size={15} />} onClick={() => onNavigateModule('inicio')}>
          Voltar ao início
        </DaletButton>
        <span className="text-xs font-medium text-[var(--dalet-gold-700)]">Língua original · Novo Testamento</span>
      </div>
      <section id="grego-referencia" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-4">
        <p lang="el" className="font-dalet-display text-2xl sm:text-3xl leading-relaxed text-[var(--dalet-olive-950)]">Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν</p>
        <p className="text-sm text-[var(--dalet-ink-muted)]">João 1:1 — “No princípio era o Verbo, e o Verbo estava com Deus.” Os acentos e espíritos sobre as vogais fazem parte da grafia do texto.</p>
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
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('lexico-grego')}>Léxico Grego</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('biblia-interlinear')}>Bíblia Interlinear</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('dicionario-strong')}>Dicionário Strong</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('analise-sintatica')}>Análise Sintática</DaletButton>
        </div>
      </section>
    </div>
  );
}
