import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon, SumarioRevista } from '../ui';

const SECOES = [
  { id: 'hebraico-texto', title: 'Texto massorético', description: 'Vogais e acentos de cantilação preservados sobre as consoantes; a leitura segue da direita para a esquerda.' },
  { id: 'hebraico-morfologia', title: 'Raízes e troncos verbais', description: 'A maioria das palavras nasce de uma raiz de três consoantes; o tronco (binyan) mostra se a ação é simples, causativa, reflexiva ou passiva.' },
  { id: 'hebraico-vocabulario', title: 'Vocabulário', description: 'Cada palavra pode ser aberta no Dicionário Strong e vista no interlinear, com o significado em português.' },
];

/** Hebraico Bíblico: texto de referência, método e atalhos para as ferramentas. */
export default function HebraicoBiblicoModule({ onNavigateModule }: DaletModuleProps) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6">
      <SumarioRevista
        rotulo="DALET | HEBRAICO BÍBLICO"
        titulo="DALET | HEBRAICO BÍBLICO"
        chamada="Leitura do texto massorético: raízes, sistema verbal (binyanim) e morfologia, com atalhos para o léxico, o interlinear e o Strong."
        itens={[
          { id: 'hebraico-referencia', rotulo: 'Texto de referência' },
          { id: 'hebraico-texto', rotulo: 'Texto massorético' },
          { id: 'hebraico-morfologia', rotulo: 'Raízes e troncos verbais' },
          { id: 'hebraico-vocabulario', rotulo: 'Vocabulário' },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton variant="ghost" size="sm" leadingIcon={<DaletIcon name="arrow-left" size={15} />} onClick={() => onNavigateModule('inicio')}>
          Voltar ao início
        </DaletButton>
        <span className="text-xs font-medium text-[var(--dalet-gold-700)]">Língua original · Antigo Testamento</span>
      </div>
      <section id="hebraico-referencia" className="scroll-mt-24 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-8 space-y-4">
        <p dir="rtl" lang="he" className="text-2xl sm:text-3xl leading-loose text-[var(--dalet-olive-950)] tracking-wide">בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ</p>
        <p className="text-sm text-[var(--dalet-ink-muted)]">Gênesis 1:1 — “No princípio criou Deus os céus e a terra.” O hebraico lê-se da direita para a esquerda; os sinais sob as letras são as vogais (niqqud).</p>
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
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('lexico-hebraico')}>Léxico Hebraico</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('biblia-interlinear')}>Bíblia Interlinear</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('dicionario-strong')}>Dicionário Strong</DaletButton>
        <DaletButton variant="secondary" size="sm" onClick={() => onNavigateModule('analise-morfologica')}>Análise Morfológica</DaletButton>
        </div>
      </section>
    </div>
  );
}
