import type {
  AssistantInvestigationResult,
  InvestigationModeId,
  SavedInvestigationStudy,
} from './contracts';

const STORAGE_KEY = 'dalet_assistant_saved_studies_v1';

export function loadSavedStudies(): SavedInvestigationStudy[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedInvestigationStudy[]) : [];
  } catch {
    return [];
  }
}

export function persistSavedStudies(studies: SavedInvestigationStudy[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(studies.slice(0, 40)));
  } catch {
    // Falha silenciosa caso armazenamento local esteja indisponível
  }
}

export function createSavedStudyRecord(params: {
  title: string;
  mode: InvestigationModeId;
  modeLabel: string;
  reference: string;
  strongCode: string;
  query: string;
  researcherNotes: string;
  result: AssistantInvestigationResult;
}): SavedInvestigationStudy {
  const now = new Date().toISOString();
  return {
    id: `study-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: params.title.trim() || params.result.summaryTitle || 'Estudo Bíblico',
    createdAt: now,
    updatedAt: now,
    mode: params.mode,
    modeLabel: params.modeLabel,
    reference: params.reference,
    strongCode: params.strongCode,
    query: params.query,
    researcherNotes: params.researcherNotes,
    result: params.result,
  };
}

export function buildInvestigationMarkdown(params: {
  title: string;
  modeLabel: string;
  reference: string;
  strongCode: string;
  query: string;
  researcherNotes: string;
  result: AssistantInvestigationResult;
}): string {
  const { result } = params;
  const lines: string[] = [
    `# ${params.title || result.summaryTitle}`,
    '',
    `- **Eixo de investigação:** ${params.modeLabel}`,
    params.reference ? `- **Referência em foco:** ${params.reference}` : '',
    params.strongCode ? `- **Código Strong:** ${params.strongCode}` : '',
    `- **Modelo:** ${result.model} (auxiliar de pesquisa, sem autoridade doutrinária)`,
    `- **Selo:** ${result.seal ?? 'Resposta gerada por IA a partir do acervo do Dalet · não revisada'}`,
    '',
    '## Aviso Metodológico',
    result.nonAuthoritativeNotice,
    result.insufficientDataNotice
      ? `\n**Limitação documental:** ${result.insufficientDataNotice}`
      : '',
    '',
    '## Consulta do Pesquisador',
    params.query || '(Consulta baseada em referência/código)',
    '',
    '## Síntese Investigativa',
    result.directSynthesis,
    result.measuredCriterion?.trim()
      ? `\n**Critério medido:** ${result.measuredCriterion}`
      : '',
    result.measuredTiming?.trim()
      ? `\n**Tempo/cache da medição:** ${result.measuredTiming}`
      : '',
    '',
  ].filter((line) => line !== '');

  if ((result.classicCommentaries?.length ?? 0) > 0) {
    lines.push('## Nos comentários clássicos');
    for (const item of result.classicCommentaries!) {
      lines.push(
        `### ${item.authorName} (${item.authorYears}) sobre ${item.label}`,
        item.excerpt,
        `*${item.credit} · ${item.seal}*`,
        '',
      );
    }
  }

  if ((result.originalWords?.length ?? 0) > 0) {
    lines.push('## No original');
    for (const word of result.originalWords!) {
      lines.push(
        `- **${word.original}** (${word.transliteration}, ${word.language}, Strong ${word.code}` +
          `${word.occurrences != null ? `, ${word.occurrences} ocorrência(s)` : ''}) — ${word.definitionPt}`,
      );
    }
    lines.push(
      '*Definições em português traduzidas por IA a partir do verbete Strong · não revisadas.*',
      '',
    );
  }

  if ((result.media?.length ?? 0) > 0) {
    lines.push('## Imagem e mapa');
    for (const item of result.media!) {
      lines.push(
        `- **${item.title}** — ${item.caption} *${item.credit}*` +
          (item.src ? ` (${item.src})` : ''),
      );
    }
    lines.push('');
  }

  if (result.biblicalReferences.length > 0) {
    lines.push('## Referências Bíblicas');
    for (const ref of result.biblicalReferences) {
      lines.push(
        `- **${ref.bookName} ${ref.chapter}:${ref.verse}** — ${ref.relevanceNote}`,
      );
    }
    lines.push('');
  }

  if (result.consultedSources.length > 0) {
    lines.push('## Fontes Identificadas');
    for (const src of result.consultedSources) {
      lines.push(`- **${src.sourceName}** (${src.scopeOrEntry}) [${src.status}]`);
    }
    lines.push('');
  }

  if (result.textualAndHistoricalFacts.length > 0) {
    lines.push('## 1. Fatos Textuais e Históricos Documentados');
    for (const f of result.textualAndHistoricalFacts) {
      lines.push(`- ${f}`);
    }
    lines.push('');
  }

  if (result.hypotheses.length > 0) {
    lines.push('## 2. Hipóteses Testáveis');
    for (const h of result.hypotheses) {
      lines.push(`- ${h}`);
    }
    lines.push('');
  }

  if (result.interpretations.length > 0) {
    lines.push('## 3. Interpretações Comparadas (Sem Autoridade Doutrinária)');
    for (const i of result.interpretations) {
      lines.push(`- ${i}`);
    }
    lines.push('');
  }

  if (result.studyOutline.length > 0) {
    lines.push('## Estrutura / Esboço de Estudo');
    for (const sec of result.studyOutline) {
      lines.push(`### ${sec.sectionTitle}`);
      for (const pt of sec.keyPoints) {
        lines.push(`- ${pt}`);
      }
      if (sec.supportingRefs) {
        lines.push(`*Referências:* ${sec.supportingRefs}`);
      }
      lines.push('');
    }
  }

  if (result.investigationQuestions.length > 0) {
    lines.push('## Perguntas para Investigação Adicional');
    result.investigationQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q}`);
    });
    lines.push('');
  }

  if (params.researcherNotes.trim()) {
    lines.push('## Notas do Pesquisador');
    lines.push(params.researcherNotes.trim());
    lines.push('');
  }

  return lines.join('\n');
}
