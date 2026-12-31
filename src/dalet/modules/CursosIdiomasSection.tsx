import { lazy, Suspense } from 'react';

/**
 * Curso único de hebraico e grego bíblico com professor: substitui o
 * curso anterior de 48 + 48 aulas em telas — não são dois cursos.
 * O módulo do professor é preguiçoso e isolado: só baixa ao abrir os
 * cursos e não toca o core além do estado persistido.
 */
const AulasProfessorSection = lazy(() =>
  import('./AulasProfessorSection').then((m) => ({ default: m.AulasProfessorSection })),
);

export function CursosIdiomasSection() {
  return (
    <section id="laboratorio-cursos" className="scroll-mt-24">
      <Suspense fallback={<p className="text-sm">Carregando as aulas com professor…</p>}>
        <AulasProfessorSection />
      </Suspense>
    </section>
  );
}
