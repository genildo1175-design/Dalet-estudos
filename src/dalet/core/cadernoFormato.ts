/**
 * Formatação de texto do Caderno (17 dez 2026, pedido das 18:01):
 * negrito, itálico, sublinhado, riscado, título, subtítulo,
 * citação, listas, alinhamento, tamanho, cor da fonte e
 * marca-texto — sem biblioteca nova e sem HTML cru guardado.
 *
 * O que fica na base única (`dalet_caderno_v1`) é uma lista de
 * blocos saneados (`corpoFormatado`); o campo `corpo` continua
 * sendo o texto puro equivalente (busca, IA, telas antigas e
 * anotação antiga em texto puro abrem sem perder nada: sem
 * `corpoFormatado`, os blocos nascem das linhas do `corpo`).
 *
 * Cores: a paleta do aplicativo continua e ganham companhia cores
 * bem vivas (vermelho vivo, azul vivo, amarelo vivo…). Cada cor
 * tem tom para fundo claro e tom para fundo escuro, para a fonte e
 * para o marca-texto (exceção declarada: amarelo vivo puro não
 * tem contraste como fonte em fundo claro, então no claro ele é
 * marca-texto amarelo vivo com texto escuro — nunca ocre); quem
 * escolhe o tom na tela é o CSS
 * (`dalet-theme.css`, variáveis `--dalet-caderno-*`), seguindo o
 * tema e o modo do painel. Os valores daqui são a fonte única:
 * a prova do Caderno confere contraste e que o CSS carrega os
 * mesmos tons. Nas exportações (texto/Word/PDF/slides) entra o
 * tom de fundo claro, que é o fundo do papel/arquivo.
 */

export type CadernoBlocoTipo =
  | 'paragrafo' | 'titulo' | 'subtitulo' | 'citacao'
  | 'lista' | 'lista-numerada';
export type CadernoAlinhamento = 'esquerda' | 'centro' | 'direita' | 'justificado';
export type CadernoTamanho = 'pequeno' | 'normal' | 'grande' | 'muito-grande';

export interface CadernoTrecho {
  texto: string;
  negrito?: boolean;
  italico?: boolean;
  sublinhado?: boolean;
  riscado?: boolean;
  tamanho?: CadernoTamanho;
  /** Id da cor da fonte (paleta abaixo); ausente = cor do tema. */
  cor?: string;
  /** Id da cor do marca-texto; ausente = sem marca. */
  marca?: string;
}

export interface CadernoBloco {
  tipo: CadernoBlocoTipo;
  alinhamento: CadernoAlinhamento;
  trechos: CadernoTrecho[];
}

export interface CadernoCor {
  id: string;
  nome: string;
  /** Grupo na tela: paleta do aplicativo ou cores vivas. */
  grupo: 'paleta' | 'viva';
  fonteClaro: string;
  /**
   * Fundo atrás da fonte no claro, só quando a cor pura não tem
   * contraste em fundo claro (amarelo vivo): a fonte vira texto
   * escuro sobre marca-texto da cor viva, em vez de um tom ocre
   * disfarçado de amarelo vivo.
   */
  fonteClaroFundo?: string;
  fonteEscuro: string;
  marcaClaro: string;
  marcaEscuro: string;
}

/** Paleta do aplicativo + cores vivas, com tom por fundo. */
export const CADERNO_CORES: readonly CadernoCor[] = [
  { id: 'oliva', nome: 'Verde oliva', grupo: 'paleta', fonteClaro: '#465A3B', fonteEscuro: '#A9C08A', marcaClaro: '#DCE8C8', marcaEscuro: '#3A4D30' },
  { id: 'dourado', nome: 'Dourado', grupo: 'paleta', fonteClaro: '#8A6D1F', fonteEscuro: '#DFB85C', marcaClaro: '#F4EBD0', marcaEscuro: '#5C4A14' },
  { id: 'vinho', nome: 'Vinho', grupo: 'paleta', fonteClaro: '#7A2434', fonteEscuro: '#F0A3B0', marcaClaro: '#F6D5DB', marcaEscuro: '#5E1F2C' },
  { id: 'petroleo', nome: 'Azul petróleo', grupo: 'paleta', fonteClaro: '#1F5F5B', fonteEscuro: '#8FD0C2', marcaClaro: '#CDEBE6', marcaEscuro: '#174F4A' },
  { id: 'roxo', nome: 'Roxo', grupo: 'paleta', fonteClaro: '#6D3BB3', fonteEscuro: '#C4A6F5', marcaClaro: '#E4D8F7', marcaEscuro: '#45247A' },
  { id: 'marrom', nome: 'Marrom', grupo: 'paleta', fonteClaro: '#7A4A21', fonteEscuro: '#E0B07F', marcaClaro: '#EFDFC8', marcaEscuro: '#54340F' },
  { id: 'vermelho-vivo', nome: 'Vermelho vivo', grupo: 'viva', fonteClaro: '#D40000', fonteEscuro: '#FF6B6B', marcaClaro: '#FFD1D1', marcaEscuro: '#7A0D0D' },
  { id: 'azul-vivo', nome: 'Azul vivo', grupo: 'viva', fonteClaro: '#0057D9', fonteEscuro: '#5EA8FF', marcaClaro: '#C9E2FF', marcaEscuro: '#0B3D91' },
  { id: 'amarelo-vivo', nome: 'Amarelo vivo', grupo: 'viva', fonteClaro: '#1C2119', fonteClaroFundo: '#FFEA00', fonteEscuro: '#FFEA00', marcaClaro: '#FFEA00', marcaEscuro: '#FFEA00' },
  { id: 'verde-vivo', nome: 'Verde vivo', grupo: 'viva', fonteClaro: '#007A33', fonteEscuro: '#3DDC84', marcaClaro: '#B9F6CA', marcaEscuro: '#0B5A2A' },
  { id: 'laranja-vivo', nome: 'Laranja vivo', grupo: 'viva', fonteClaro: '#C2410C', fonteEscuro: '#FF9F45', marcaClaro: '#FFE0B2', marcaEscuro: '#7A3403' },
  { id: 'rosa-vivo', nome: 'Rosa vivo', grupo: 'viva', fonteClaro: '#D1006B', fonteEscuro: '#FF7AB8', marcaClaro: '#FFC4E1', marcaEscuro: '#7A0B45' },
  { id: 'ciano-vivo', nome: 'Ciano vivo', grupo: 'viva', fonteClaro: '#007A8A', fonteEscuro: '#3ED6E8', marcaClaro: '#B2EBF2', marcaEscuro: '#075A66' },
  { id: 'magenta-vivo', nome: 'Magenta vivo', grupo: 'viva', fonteClaro: '#B000B5', fonteEscuro: '#F06BF0', marcaClaro: '#F5C6F7', marcaEscuro: '#66056B' },
];

export function cadernoCor(id: string | undefined): CadernoCor | null {
  return CADERNO_CORES.find((c) => c.id === id) ?? null;
}

/** Classe da tela para a cor da fonte / do marca-texto. */
export const classeCorFonte = (id: string) => `dalet-caderno-cor-${id}`;
export const classeMarcaTexto = (id: string) => `dalet-caderno-marca-${id}`;

export const CADERNO_TAMANHOS: readonly { id: CadernoTamanho; nome: string; em: number }[] = [
  { id: 'pequeno', nome: 'Pequeno', em: 0.85 },
  { id: 'normal', nome: 'Normal', em: 1 },
  { id: 'grande', nome: 'Grande', em: 1.25 },
  { id: 'muito-grande', nome: 'Muito grande', em: 1.5 },
];

const BLOCOS_MAX = 400;
const TRECHOS_MAX = 200;
const TEXTO_MAX = 20000;

function objeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const TIPOS: readonly string[] = [
  'paragrafo', 'titulo', 'subtitulo', 'citacao', 'lista', 'lista-numerada',
];
const ALINHAMENTOS: readonly string[] = [
  'esquerda', 'centro', 'direita', 'justificado',
];
const TAMANHOS: readonly string[] = CADERNO_TAMANHOS.map((t) => t.id);

function sanearTrecho(raw: unknown): CadernoTrecho | null {
  if (!objeto(raw) || typeof raw.texto !== 'string' || raw.texto === '') return null;
  const trecho: CadernoTrecho = { texto: raw.texto.slice(0, TEXTO_MAX) };
  if (raw.negrito === true) trecho.negrito = true;
  if (raw.italico === true) trecho.italico = true;
  if (raw.sublinhado === true) trecho.sublinhado = true;
  if (raw.riscado === true) trecho.riscado = true;
  if (typeof raw.tamanho === 'string' && TAMANHOS.includes(raw.tamanho) &&
      raw.tamanho !== 'normal') {
    trecho.tamanho = raw.tamanho as CadernoTamanho;
  }
  if (typeof raw.cor === 'string' && cadernoCor(raw.cor)) trecho.cor = raw.cor;
  if (typeof raw.marca === 'string' && cadernoCor(raw.marca)) trecho.marca = raw.marca;
  return trecho;
}

function mesmoFormato(a: CadernoTrecho, b: CadernoTrecho): boolean {
  return Boolean(a.negrito) === Boolean(b.negrito) &&
    Boolean(a.italico) === Boolean(b.italico) &&
    Boolean(a.sublinhado) === Boolean(b.sublinhado) &&
    Boolean(a.riscado) === Boolean(b.riscado) &&
    (a.tamanho ?? 'normal') === (b.tamanho ?? 'normal') &&
    (a.cor ?? '') === (b.cor ?? '') &&
    (a.marca ?? '') === (b.marca ?? '');
}

/** Junta trechos vizinhos com o mesmo formato (base leve). */
export function juntarTrechos(trechos: CadernoTrecho[]): CadernoTrecho[] {
  const saida: CadernoTrecho[] = [];
  for (const trecho of trechos) {
    if (!trecho.texto) continue;
    const ultimo = saida[saida.length - 1];
    if (ultimo && mesmoFormato(ultimo, trecho)) ultimo.texto += trecho.texto;
    else saida.push({ ...trecho });
  }
  return saida.slice(0, TRECHOS_MAX);
}

/** Saneia blocos vindos da base/importação; lixo não entra. */
export function sanearBlocos(raw: unknown): CadernoBloco[] {
  if (!Array.isArray(raw)) return [];
  const blocos: CadernoBloco[] = [];
  let total = 0;
  for (const item of raw.slice(0, BLOCOS_MAX)) {
    if (!objeto(item)) continue;
    const trechos = juntarTrechos(
      (Array.isArray(item.trechos) ? item.trechos : [])
        .map(sanearTrecho)
        .filter((t): t is CadernoTrecho => t !== null),
    );
    total += trechos.reduce((s, t) => s + t.texto.length, 0);
    if (total > TEXTO_MAX && blocos.length > 0) break;
    blocos.push({
      tipo: TIPOS.includes(item.tipo as string)
        ? (item.tipo as CadernoBlocoTipo) : 'paragrafo',
      alinhamento: ALINHAMENTOS.includes(item.alinhamento as string)
        ? (item.alinhamento as CadernoAlinhamento) : 'esquerda',
      trechos,
    });
  }
  // Bloco vazio no fim não guarda nada; no meio, é respiro.
  while (blocos.length > 0 &&
      blocos[blocos.length - 1].trechos.every((t) => !t.texto.trim())) {
    blocos.pop();
  }
  return blocos;
}

/**
 * Blocos a partir do texto puro (anotação antiga, modelo, voz, IA):
 * linha em branco separa parágrafo; `# `/`## `, `> `, `- ` e `1. `
 * viram título, subtítulo, citação e listas, como já se escrevia.
 */
export function blocosDoTextoPuro(texto: string): CadernoBloco[] {
  const blocos: CadernoBloco[] = [];
  let paragrafo: string[] = [];
  const fechar = () => {
    if (paragrafo.length === 0) return;
    blocos.push({
      tipo: 'paragrafo', alinhamento: 'esquerda',
      trechos: [{ texto: paragrafo.join('\n') }],
    });
    paragrafo = [];
  };
  const linhas = texto.replace(/\r\n?/g, '\n').split('\n');
  for (let i = 0; i < linhas.length; i += 1) {
    const linhaBruta = linhas[i];
    const linha = linhaBruta.trimEnd();
    const aparada = linha.trim();
    if (!aparada) { fechar(); continue; }
    const titulo = aparada.match(/^#\s+(.*)$/);
    const subtitulo = aparada.match(/^##\s+(.*)$/);
    const citacao = aparada.match(/^>\s?(.*)$/);
    const lista = aparada.match(/^[-•]\s+(.*)$/);
    // "1. A promessa" sozinho é título de seção do sermão, não
    // lista de um item só: lista numerada pede sequência.
    const proxima = linhas.slice(i + 1).find((l) => l.trim())?.trim() ?? '';
    const anteriorEhNumerada =
      blocos[blocos.length - 1]?.tipo === 'lista-numerada' && paragrafo.length === 0;
    const numeradaBruta = aparada.match(/^\d+[.)]\s+(.*)$/);
    const numerada = numeradaBruta &&
      (anteriorEhNumerada || /^\d+[.)]\s+\S/.test(proxima))
      ? numeradaBruta : null;
    if (subtitulo || titulo || citacao || lista || numerada) {
      fechar();
      const tipo: CadernoBlocoTipo = subtitulo ? 'subtitulo'
        : titulo ? 'titulo' : citacao ? 'citacao'
        : lista ? 'lista' : 'lista-numerada';
      const conteudo = (subtitulo ?? titulo ?? citacao ?? lista ?? numerada)![1];
      blocos.push({
        tipo, alinhamento: 'esquerda',
        trechos: conteudo ? [{ texto: conteudo }] : [],
      });
    } else {
      paragrafo.push(linha);
    }
  }
  fechar();
  return sanearBlocos(blocos);
}

/** Texto puro equivalente aos blocos (o campo `corpo`). */
export function textoPuroDosBlocos(blocos: CadernoBloco[]): string {
  let numero = 0;
  return blocos.map((bloco) => {
    const texto = bloco.trechos.map((t) => t.texto).join('');
    switch (bloco.tipo) {
      case 'titulo': numero = 0; return `# ${texto}`;
      case 'subtitulo': numero = 0; return `## ${texto}`;
      case 'citacao': numero = 0; return `> ${texto}`;
      case 'lista': numero = 0; return `- ${texto}`;
      case 'lista-numerada': numero += 1; return `${numero}. ${texto}`;
      default: numero = 0; return texto;
    }
  }).join('\n\n').trim();
}

/** Os blocos da entrada: formatados, ou nascidos do texto puro. */
export function blocosDaEntrada(entrada: {
  corpo: string;
  corpoFormatado?: CadernoBloco[];
}): CadernoBloco[] {
  if (entrada.corpoFormatado && entrada.corpoFormatado.length > 0) {
    return entrada.corpoFormatado;
  }
  return blocosDoTextoPuro(entrada.corpo);
}

function escaparHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function estiloTrecho(t: CadernoTrecho): string {
  const partes: string[] = [];
  const cor = cadernoCor(t.cor);
  const marca = cadernoCor(t.marca);
  if (cor) partes.push(`color:${cor.fonteClaro}`);
  // Amarelo vivo no papel (fundo claro): texto escuro sobre
  // marca-texto amarelo vivo — fonte amarela pura não tem
  // contraste no claro. Marca-texto escolhido por cima manda.
  if (cor?.fonteClaroFundo) {
    partes.push(`background-color:${cor.fonteClaroFundo}`);
  }
  if (marca) partes.push(`background-color:${marca.marcaClaro}`);
  const tamanho = CADERNO_TAMANHOS.find((x) => x.id === t.tamanho);
  if (tamanho && tamanho.id !== 'normal') partes.push(`font-size:${tamanho.em}em`);
  return partes.join(';');
}

function trechoParaHtml(t: CadernoTrecho): string {
  let html = escaparHtml(t.texto).replace(/\n/g, '<br>');
  if (t.riscado) html = `<s>${html}</s>`;
  if (t.sublinhado) html = `<u>${html}</u>`;
  if (t.italico) html = `<em>${html}</em>`;
  if (t.negrito) html = `<strong>${html}</strong>`;
  const estilo = estiloTrecho(t);
  if (estilo) html = `<span style="${estilo}">${html}</span>`;
  return html;
}

const ALINHAMENTO_CSS: Record<CadernoAlinhamento, string> = {
  esquerda: 'left', centro: 'center', direita: 'right', justificado: 'justify',
};

/** Blocos em HTML de papel (Word, imprimir/PDF): fundo claro. */
export function blocosParaHtml(blocos: CadernoBloco[]): string {
  const partes: string[] = [];
  let listaAberta: 'ul' | 'ol' | null = null;
  const fecharLista = () => {
    if (listaAberta) partes.push(`</${listaAberta}>`);
    listaAberta = null;
  };
  for (const bloco of blocos) {
    const dentro = bloco.trechos.map(trechoParaHtml).join('') || '<br>';
    const estilo = bloco.alinhamento !== 'esquerda'
      ? ` style="text-align:${ALINHAMENTO_CSS[bloco.alinhamento]}"` : '';
    if (bloco.tipo === 'lista' || bloco.tipo === 'lista-numerada') {
      const tag = bloco.tipo === 'lista' ? 'ul' : 'ol';
      if (listaAberta !== tag) { fecharLista(); partes.push(`<${tag}>`); listaAberta = tag; }
      partes.push(`<li${estilo}>${dentro}</li>`);
      continue;
    }
    fecharLista();
    const tag = bloco.tipo === 'titulo' ? 'h2'
      : bloco.tipo === 'subtitulo' ? 'h3'
      : bloco.tipo === 'citacao' ? 'blockquote' : 'p';
    partes.push(`<${tag}${estilo}>${dentro}</${tag}>`);
  }
  fecharLista();
  return partes.join('\n');
}

function trechoParaMarkdown(t: CadernoTrecho): string {
  let texto = t.texto;
  const espacos = texto.match(/^(\s*)(.*?)(\s*)$/s);
  if (!espacos || !espacos[2]) return texto;
  let miolo = espacos[2];
  if (t.riscado) miolo = `~~${miolo}~~`;
  if (t.sublinhado) miolo = `<u>${miolo}</u>`;
  if (t.italico) miolo = `*${miolo}*`;
  if (t.negrito) miolo = `**${miolo}**`;
  const estilo = estiloTrecho(t);
  if (estilo) miolo = `<span style="${estilo}">${miolo}</span>`;
  return `${espacos[1]}${miolo}${espacos[3]}`;
}

/**
 * Blocos em texto/Markdown: negrito, itálico, riscado, título,
 * subtítulo, citação e listas em Markdown; sublinhado, cor,
 * marca-texto, tamanho e alinhamento em HTML embutido (o que o
 * Markdown não tem), para a formatação acompanhar a exportação.
 */
export function blocosParaMarkdown(blocos: CadernoBloco[]): string {
  let numero = 0;
  return blocos.map((bloco) => {
    const dentro = bloco.trechos.map(trechoParaMarkdown).join('');
    let linha: string;
    switch (bloco.tipo) {
      case 'titulo': numero = 0; linha = `# ${dentro}`; break;
      case 'subtitulo': numero = 0; linha = `## ${dentro}`; break;
      case 'citacao': numero = 0; linha = `> ${dentro}`; break;
      case 'lista': numero = 0; linha = `- ${dentro}`; break;
      case 'lista-numerada': numero += 1; linha = `${numero}. ${dentro}`; break;
      default: numero = 0; linha = dentro;
    }
    if (bloco.alinhamento !== 'esquerda' && bloco.tipo === 'paragrafo') {
      return `<p style="text-align:${ALINHAMENTO_CSS[bloco.alinhamento]}">${bloco.trechos.map(trechoParaHtml).join('')}</p>`;
    }
    return linha;
  }).join('\n\n');
}
