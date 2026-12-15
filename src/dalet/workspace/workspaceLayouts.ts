/**
 * Árvores dos cinco modelos de layout do Workspace (Lote 1).
 *
 * Cada modelo é só uma configuração inicial da mesma estrutura
 * flexível: uma árvore de divisões sobre cinco lugares de painel
 * (0 a 4). O lugar 0 nasce com a Bíblia e ocupa a posição principal
 * de cada modelo (tela única, primeiro da dupla, principal do trio,
 * superior esquerdo da grade, painel inteiro do avançado e centro da
 * composição 2+1+2). Nada aqui conhece a biblioteca de divisórias:
 * `DaletWorkspace.tsx` traduz a árvore para o motor.
 *
 * Grupos de divisão têm id estável e filhos com id próprio, para as
 * proporções guardadas sobreviverem à troca de modelo quando o mesmo
 * grupo reaparece — inclusive invertido (principal à esquerda ou à
 * direita), porque a proporção é chaveada pelo filho, não pela ordem.
 */
import type { WorkspaceLayoutId } from './workspaceTipos';

export type WorkspaceNode =
  | { kind: 'painel'; slot: number }
  | {
      kind: 'divisao';
      id: string;
      /** horizontal = lado a lado; vertical = empilhado. */
      orientacao: 'horizontal' | 'vertical';
      filhos: {
        id: string;
        no: WorkspaceNode;
        /** Proporção inicial em porcentagem do grupo. */
        padrao: number;
        /** Limite mínimo em porcentagem do grupo. */
        minimo: number;
      }[];
    };

const painel = (slot: number): WorkspaceNode => ({ kind: 'painel', slot });

/** Coluna de dois painéis empilhados, reaproveitada nos modelos. */
const coluna = (id: string, cima: number, baixo: number): WorkspaceNode => ({
  kind: 'divisao',
  id,
  orientacao: 'vertical',
  filhos: [
    { id: 'cima', no: painel(cima), padrao: 50, minimo: 20 },
    { id: 'baixo', no: painel(baixo), padrao: 50, minimo: 20 },
  ],
});

/** Grade 2x2 dos lugares dados, reaproveitada nos modelos 4 e 5. */
const grade = (
  id: string,
  slots: [number, number, number, number],
): WorkspaceNode => ({
  kind: 'divisao',
  id,
  orientacao: 'vertical',
  filhos: [
    {
      id: 'superior',
      padrao: 50,
      minimo: 20,
      no: {
        kind: 'divisao',
        id: `${id}-superior`,
        orientacao: 'horizontal',
        filhos: [
          { id: 'esquerda', no: painel(slots[0]), padrao: 50, minimo: 20 },
          { id: 'direita', no: painel(slots[1]), padrao: 50, minimo: 20 },
        ],
      },
    },
    {
      id: 'inferior',
      padrao: 50,
      minimo: 20,
      no: {
        kind: 'divisao',
        id: `${id}-inferior`,
        orientacao: 'horizontal',
        filhos: [
          { id: 'esquerda', no: painel(slots[2]), padrao: 50, minimo: 20 },
          { id: 'direita', no: painel(slots[3]), padrao: 50, minimo: 20 },
        ],
      },
    },
  ],
});

export const WORKSPACE_LAYOUT_TREES: Record<WorkspaceLayoutId, WorkspaceNode> =
  {
    'tela-unica': painel(0),
    'dupla-vertical': {
      kind: 'divisao',
      id: 'dupla',
      orientacao: 'horizontal',
      filhos: [
        { id: 'principal', no: painel(0), padrao: 62, minimo: 30 },
        { id: 'secundario', no: painel(1), padrao: 38, minimo: 22 },
      ],
    },
    'dupla-horizontal': {
      kind: 'divisao',
      id: 'dupla',
      orientacao: 'vertical',
      filhos: [
        { id: 'principal', no: painel(0), padrao: 62, minimo: 30 },
        { id: 'secundario', no: painel(1), padrao: 38, minimo: 22 },
      ],
    },
    'tres-principal-esquerda': {
      kind: 'divisao',
      id: 'tres-raiz',
      orientacao: 'horizontal',
      filhos: [
        { id: 'principal', no: painel(0), padrao: 58, minimo: 30 },
        {
          id: 'coluna',
          no: coluna('tres-coluna', 1, 2),
          padrao: 42,
          minimo: 24,
        },
      ],
    },
    'tres-principal-direita': {
      kind: 'divisao',
      id: 'tres-raiz',
      orientacao: 'horizontal',
      filhos: [
        {
          id: 'coluna',
          no: coluna('tres-coluna', 1, 2),
          padrao: 42,
          minimo: 24,
        },
        { id: 'principal', no: painel(0), padrao: 58, minimo: 30 },
      ],
    },
    quatro: grade('quatro', [0, 1, 2, 3]),
    'avancado-quatro-esquerda': {
      kind: 'divisao',
      id: 'avancado-raiz',
      orientacao: 'horizontal',
      filhos: [
        {
          id: 'grade',
          no: grade('avancado-grade', [1, 2, 3, 4]),
          padrao: 55,
          minimo: 30,
        },
        { id: 'inteiro', no: painel(0), padrao: 45, minimo: 25 },
      ],
    },
    'avancado-quatro-direita': {
      kind: 'divisao',
      id: 'avancado-raiz',
      orientacao: 'horizontal',
      filhos: [
        { id: 'inteiro', no: painel(0), padrao: 45, minimo: 25 },
        {
          id: 'grade',
          no: grade('avancado-grade', [1, 2, 3, 4]),
          padrao: 55,
          minimo: 30,
        },
      ],
    },
    'avancado-central': {
      kind: 'divisao',
      id: 'avancado-central-raiz',
      orientacao: 'horizontal',
      filhos: [
        {
          id: 'esquerda',
          no: coluna('avancado-coluna-esquerda', 1, 2),
          padrao: 30,
          minimo: 18,
        },
        { id: 'centro', no: painel(0), padrao: 40, minimo: 25 },
        {
          id: 'direita',
          no: coluna('avancado-coluna-direita', 3, 4),
          padrao: 30,
          minimo: 18,
        },
      ],
    },
  };

/**
 * Metadados do seletor: cinco modelos, suas variantes e a miniatura
 * de cada variante como retângulos [x, y, largura, altura] num
 * desenho de 36x24, espelhando a disposição real dos painéis.
 */
export interface WorkspaceLayoutVariant {
  id: WorkspaceLayoutId;
  label: string;
  celulas: [number, number, number, number][];
}

export const WORKSPACE_LAYOUT_MODELS: {
  modelo: number;
  label: string;
  variantes: WorkspaceLayoutVariant[];
}[] = [
  {
    modelo: 1,
    label: 'Um painel',
    variantes: [
      { id: 'tela-unica', label: 'Tela única', celulas: [[1, 1, 34, 22]] },
    ],
  },
  {
    modelo: 2,
    label: 'Dois painéis',
    variantes: [
      {
        id: 'dupla-vertical',
        label: 'Dois painéis lado a lado',
        celulas: [
          [1, 1, 20, 22],
          [22, 1, 13, 22],
        ],
      },
      {
        id: 'dupla-horizontal',
        label: 'Dois painéis, um acima do outro',
        celulas: [
          [1, 1, 34, 13],
          [1, 15, 34, 8],
        ],
      },
    ],
  },
  {
    modelo: 3,
    label: 'Três painéis',
    variantes: [
      {
        id: 'tres-principal-esquerda',
        label: 'Três painéis, principal à esquerda',
        celulas: [
          [1, 1, 19, 22],
          [21, 1, 14, 10],
          [21, 12, 14, 11],
        ],
      },
      {
        id: 'tres-principal-direita',
        label: 'Três painéis, principal à direita',
        celulas: [
          [1, 1, 14, 10],
          [1, 12, 14, 11],
          [16, 1, 19, 22],
        ],
      },
    ],
  },
  {
    modelo: 4,
    label: 'Quatro painéis',
    variantes: [
      {
        id: 'quatro',
        label: 'Quatro painéis em grade',
        celulas: [
          [1, 1, 16, 10],
          [18, 1, 17, 10],
          [1, 12, 16, 11],
          [18, 12, 17, 11],
        ],
      },
    ],
  },
  {
    modelo: 5,
    label: 'Avançado, cinco painéis',
    variantes: [
      {
        id: 'avancado-quatro-esquerda',
        label: 'Avançado: quatro painéis à esquerda e um inteiro à direita',
        celulas: [
          [1, 1, 8, 10],
          [10, 1, 8, 10],
          [1, 12, 8, 11],
          [10, 12, 8, 11],
          [19, 1, 16, 22],
        ],
      },
      {
        id: 'avancado-quatro-direita',
        label: 'Avançado: um painel inteiro à esquerda e quatro à direita',
        celulas: [
          [1, 1, 16, 22],
          [18, 1, 8, 10],
          [27, 1, 8, 10],
          [18, 12, 8, 11],
          [27, 12, 8, 11],
        ],
      },
      {
        id: 'avancado-central',
        label: 'Avançado: dois painéis de cada lado e um central inteiro',
        celulas: [
          [1, 1, 8, 10],
          [1, 12, 8, 11],
          [10, 1, 15, 22],
          [26, 1, 9, 10],
          [26, 12, 9, 11],
        ],
      },
    ],
  },
];

/** Lugares de painel visíveis num modelo, na ordem da árvore. */
export function workspaceVisibleSlots(
  layout: WorkspaceLayoutId,
): number[] {
  const slots: number[] = [];
  const walk = (node: WorkspaceNode) => {
    if (node.kind === 'painel') {
      slots.push(node.slot);
      return;
    }
    node.filhos.forEach((filho) => walk(filho.no));
  };
  walk(WORKSPACE_LAYOUT_TREES[layout]);
  return slots;
}
