/**
 * Última tela (pedido de Genildo, 21 dez 2026): fechar e reabrir
 * o aplicativo volta exatamente à última tela, não à inicial.
 *
 * O retrato é o mesmo da pilha de navegação (`DaletPageSnapshot`):
 * módulo, item do menu, destino dentro do módulo, ferramenta
 * selecionada, aba inferior e rolagem da área central. Opções
 * dentro de cada módulo já voltam pela regra de persistência de
 * 17 dez 2026; a posição de leitura e o arranjo do Workspace já
 * têm guardião próprio. Estado passageiro de dentro do módulo
 * (busca digitada, filtro, seleção) não entra aqui.
 *
 * Saneamento rigoroso: módulo fora do registro, destino malformado
 * ou ferramenta sem forma devolvem null e o aplicativo abre na
 * inicial, como antes — nunca navegação inventada.
 */
import { lerDestinoSalvo } from './destinos';
import type { DaletModuleId, DaletToolItem } from './navigation';
import type { DaletPageSnapshot } from './navigationHistory';

export const ULTIMA_TELA_STORAGE_KEY = 'dalet-ultima-tela-v1';

/**
 * Link do e-mail da Conta (convite/magic link) manda na abertura:
 * a sessão vem no endereço depois do # e a tela certa é Conta e
 * Sincronização, não a última tela guardada. Sem isto, quem tocava
 * no link caía onde o aplicativo tinha ficado e a sessão nunca era
 * adotada (defeito relatado por Genildo em 30 dez 2026).
 */
export function linkDeContaNoEndereco(hash: string): boolean {
  return /(?:^#|&)(?:access_token|error_description|error_code)=/.test(hash)
    || /(?:^#|&)error=access_denied(?:&|$)/.test(hash);
}

function texto(valor: unknown): string | null {
  return typeof valor === 'string' && valor.trim() ? valor : null;
}

function ferramentaSalva(
  bruto: unknown,
  moduleIds: ReadonlySet<string>,
): DaletToolItem | null {
  if (!bruto || typeof bruto !== 'object') return null;
  const item = bruto as Record<string, unknown>;
  const id = texto(item.id);
  const code = texto(item.code);
  const title = texto(item.title);
  const category = texto(item.category);
  const summary = texto(item.summary);
  const availabilityLabel = texto(item.availabilityLabel);
  const iconName = texto(item.iconName);
  if (
    !id || !code || !title || !category || !summary ||
    !availabilityLabel || !iconName
  ) {
    return null;
  }
  const alvoSalvo =
    item.targetModuleId === 'mapas-biblicos'
      ? 'atlas-biblico'
      : item.targetModuleId;
  const targetModuleId =
    typeof alvoSalvo === 'string' && moduleIds.has(alvoSalvo)
      ? (alvoSalvo as DaletModuleId)
      : undefined;
  const contextNotes = Array.isArray(item.contextNotes)
    ? item.contextNotes.filter(
        (nota): nota is string => typeof nota === 'string',
      )
    : [];
  const discoverReference = texto(item.discoverReference) ?? undefined;
  return {
    id,
    code,
    title,
    category,
    summary,
    availabilityLabel,
    iconName: iconName as DaletToolItem['iconName'],
    targetModuleId,
    contextNotes,
    ...(discoverReference ? { discoverReference } : {}),
  };
}

/** Retrato salvo saneado, ou null quando não há tela para voltar. */
export function sanearUltimaTela(
  bruto: unknown,
  moduleIds: ReadonlySet<string>,
): DaletPageSnapshot | null {
  if (!bruto || typeof bruto !== 'object') return null;
  const item = bruto as Record<string, unknown>;
  // Mapas Bíblicos foi excluído a pedido de Genildo (23 dez 2026):
  // tela salva antiga nesse módulo abre no Atlas, sem quebrar.
  const moduleIdSalvo =
    item.moduleId === 'mapas-biblicos' ? 'atlas-biblico' : item.moduleId;
  if (
    typeof moduleIdSalvo !== 'string' ||
    !moduleIds.has(moduleIdSalvo)
  ) {
    return null;
  }
  const scrollTop =
    typeof item.scrollTop === 'number' &&
    Number.isFinite(item.scrollTop) &&
    item.scrollTop > 0
      ? Math.floor(item.scrollTop)
      : 0;
  const veioDosMapas = item.moduleId === 'mapas-biblicos';
  return {
    moduleId: moduleIdSalvo as DaletModuleId,
    navItemId: veioDosMapas ? 'nav-atlas-biblico' : texto(item.navItemId),
    destino: veioDosMapas ? null : lerDestinoSalvo(item.destino),
    selectedTool: ferramentaSalva(item.selectedTool, moduleIds),
    bottomTabOverride: item.bottomTabOverride === 'eu' ? 'eu' : null,
    scrollTop,
  };
}

function armazenamento(): Storage | null {
  try {
    return typeof window !== 'undefined'
      ? window.localStorage
      : null;
  } catch {
    return null;
  }
}

export function lerUltimaTela(
  moduleIds: ReadonlySet<string>,
): DaletPageSnapshot | null {
  const store = armazenamento();
  if (!store) return null;
  try {
    const bruto = store.getItem(ULTIMA_TELA_STORAGE_KEY);
    if (!bruto) return null;
    return sanearUltimaTela(JSON.parse(bruto), moduleIds);
  } catch {
    return null;
  }
}

export function guardarUltimaTela(tela: DaletPageSnapshot): void {
  const store = armazenamento();
  if (!store) return;
  try {
    store.setItem(ULTIMA_TELA_STORAGE_KEY, JSON.stringify(tela));
  } catch {
    // Aparelho sem espaço/permissão: segue sem guardar, sem quebrar.
  }
}
