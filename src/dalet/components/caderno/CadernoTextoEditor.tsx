/**
 * Editor de texto formatado do Caderno (17 dez 2026): barra de
 * formatação completa sobre a área de escrita — negrito, itálico,
 * sublinhado, riscado, título, subtítulo, citação, listas,
 * alinhamento, tamanho, cor da fonte e marca-texto, com a paleta
 * do aplicativo e as cores vivas.
 *
 * Sem biblioteca nova: a escrita usa os comandos de edição do
 * próprio navegador (execCommand, ainda suportado no Chrome do
 * celular e do computador) e cor/marca/tamanho envolvem a seleção
 * num trecho marcado. O que sai daqui são blocos saneados
 * (`core/cadernoFormato.ts`), nunca HTML cru: colar entra só como
 * texto puro, para não trazer formatação estranha de fora.
 *
 * Limite honesto: navegador sem esses comandos mostra aviso e o
 * texto continua escrevível sem formatação; nada se perde.
 */
import { useEffect, useRef, useState } from 'react';
import {
  CADERNO_CORES,
  CADERNO_TAMANHOS,
  classeCorFonte,
  classeMarcaTexto,
  juntarTrechos,
  type CadernoAlinhamento,
  type CadernoBloco,
  type CadernoTamanho,
  type CadernoTrecho,
} from '../../core/cadernoFormato';

function escapar(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function trechoHtml(t: CadernoTrecho): string {
  let html = escapar(t.texto).replace(/\n/g, '<br>');
  if (t.riscado) html = `<s>${html}</s>`;
  if (t.sublinhado) html = `<u>${html}</u>`;
  if (t.italico) html = `<em>${html}</em>`;
  if (t.negrito) html = `<strong>${html}</strong>`;
  const atributos = [
    t.cor ? `data-cor="${t.cor}" class="${classeCorFonte(t.cor)}"` : '',
    t.marca ? `data-marca="${t.marca}"` : '',
    t.tamanho ? `data-tamanho="${t.tamanho}"` : '',
  ].filter(Boolean).join(' ');
  const classesMarca = t.marca ? classeMarcaTexto(t.marca) : '';
  if (atributos || classesMarca) {
    const tamanho = CADERNO_TAMANHOS.find((x) => x.id === t.tamanho);
    const estilo = tamanho && tamanho.id !== 'normal'
      ? ` style="font-size:${tamanho.em}em"` : '';
    const classe = [t.cor ? classeCorFonte(t.cor) : '', classesMarca]
      .filter(Boolean).join(' ');
    html = `<span data-cor="${t.cor ?? ''}" data-marca="${t.marca ?? ''}" ` +
      `data-tamanho="${t.tamanho ?? ''}" class="${classe}"${estilo}>${html}</span>`;
  }
  return html;
}

const ALINHAMENTO_HTML: Record<CadernoAlinhamento, string> = {
  esquerda: 'left', centro: 'center', direita: 'right', justificado: 'justify',
};

function blocosHtml(blocos: CadernoBloco[]): string {
  const partes: string[] = [];
  let lista: 'ul' | 'ol' | null = null;
  for (const bloco of blocos) {
    const dentro = bloco.trechos.map(trechoHtml).join('') || '<br>';
    const estilo = bloco.alinhamento !== 'esquerda'
      ? ` style="text-align:${ALINHAMENTO_HTML[bloco.alinhamento]}"` : '';
    if (bloco.tipo === 'lista' || bloco.tipo === 'lista-numerada') {
      const tag = bloco.tipo === 'lista' ? 'ul' : 'ol';
      if (lista !== tag) {
        if (lista) partes.push(`</${lista}>`);
        partes.push(`<${tag}>`);
        lista = tag;
      }
      partes.push(`<li${estilo}>${dentro}</li>`);
      continue;
    }
    if (lista) { partes.push(`</${lista}>`); lista = null; }
    const tag = bloco.tipo === 'titulo' ? 'h2'
      : bloco.tipo === 'subtitulo' ? 'h3'
      : bloco.tipo === 'citacao' ? 'blockquote' : 'p';
    partes.push(`<${tag}${estilo}>${dentro}</${tag}>`);
  }
  if (lista) partes.push(`</${lista}>`);
  return partes.join('') || '<p><br></p>';
}

interface Contexto {
  negrito?: boolean;
  italico?: boolean;
  sublinhado?: boolean;
  riscado?: boolean;
  tamanho?: CadernoTamanho;
  cor?: string;
  marca?: string;
}

function tamanhoDoEstilo(valor: string): CadernoTamanho | undefined {
  const v = valor.trim().toLowerCase();
  if (v === 'x-small' || v === 'small' || v === 'smaller') return 'pequeno';
  if (v === 'medium') return undefined;
  if (v === 'large' || v === 'larger') return 'grande';
  if (v === 'x-large' || v === 'xx-large') return 'muito-grande';
  const px = Number.parseFloat(v);
  if (Number.isFinite(px)) {
    if (v.endsWith('em')) {
      if (px <= 0.9) return 'pequeno';
      if (px >= 1.45) return 'muito-grande';
      if (px >= 1.15) return 'grande';
      return undefined;
    }
    if (px <= 12) return 'pequeno';
    if (px >= 22) return 'muito-grande';
    if (px >= 17) return 'grande';
  }
  return undefined;
}

function corDoEstilo(valor: string, marca: boolean): string | undefined {
  const v = valor.trim().toLowerCase();
  const rgb = v.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  const hex = rgb
    ? `#${rgb.slice(1).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`
    : v;
  const achada = CADERNO_CORES.find((c) => marca
    ? c.marcaClaro.toLowerCase() === hex || c.marcaEscuro.toLowerCase() === hex
    : c.fonteClaro.toLowerCase() === hex || c.fonteEscuro.toLowerCase() === hex);
  return achada?.id;
}

function coletarTrechos(no: Node, ctx: Contexto, saida: CadernoTrecho[]) {
  if (no.nodeType === Node.TEXT_NODE) {
    const texto = (no.textContent ?? '').replace(/\u200b/g, '');
    if (texto) saida.push({ texto, ...ctx });
    return;
  }
  if (no.nodeType !== Node.ELEMENT_NODE) return;
  const el = no as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') {
    saida.push({ texto: '\n', ...ctx });
    return;
  }
  const proximo: Contexto = { ...ctx };
  if (tag === 'b' || tag === 'strong') proximo.negrito = true;
  if (tag === 'i' || tag === 'em') proximo.italico = true;
  if (tag === 'u') proximo.sublinhado = true;
  if (tag === 's' || tag === 'strike' || tag === 'del') proximo.riscado = true;
  if (el.dataset.cor !== undefined && el.hasAttribute('data-cor')) {
    proximo.cor = el.dataset.cor || undefined;
  } else if (el.style?.color) {
    proximo.cor = corDoEstilo(el.style.color, false);
  }
  if (el.hasAttribute('data-marca')) {
    proximo.marca = el.dataset.marca || undefined;
  } else if (el.style?.backgroundColor) {
    proximo.marca = corDoEstilo(el.style.backgroundColor, true);
  }
  if (el.hasAttribute('data-tamanho')) {
    proximo.tamanho = (el.dataset.tamanho || undefined) as CadernoTamanho | undefined;
  } else if (el.style?.fontSize) {
    proximo.tamanho = tamanhoDoEstilo(el.style.fontSize);
  }
  if (el.style?.fontWeight === 'bold' || Number(el.style?.fontWeight) >= 600) {
    proximo.negrito = true;
  }
  if (el.style?.fontStyle === 'italic') proximo.italico = true;
  const decoracao = el.style?.textDecorationLine || el.style?.textDecoration || '';
  if (decoracao.includes('underline')) proximo.sublinhado = true;
  if (decoracao.includes('line-through')) proximo.riscado = true;
  el.childNodes.forEach((filho) => coletarTrechos(filho, proximo, saida));
}

function alinhamentoDe(el: HTMLElement): CadernoAlinhamento {
  const valor = (el.style?.textAlign || el.getAttribute('align') || '').toLowerCase();
  if (valor === 'center') return 'centro';
  if (valor === 'right' || valor === 'end') return 'direita';
  if (valor === 'justify') return 'justificado';
  return 'esquerda';
}

/** Lê a área de escrita e devolve blocos saneados. */
function lerBlocos(raiz: HTMLElement): CadernoBloco[] {
  const blocos: CadernoBloco[] = [];
  const empurrar = (tipo: CadernoBloco['tipo'], el: HTMLElement) => {
    const trechos: CadernoTrecho[] = [];
    el.childNodes.forEach((filho) => coletarTrechos(filho, {}, trechos));
    blocos.push({
      tipo,
      alinhamento: alinhamentoDe(el),
      trechos: juntarTrechos(trechos),
    });
  };
  const andar = (no: Node) => {
    if (no.nodeType === Node.TEXT_NODE) {
      if ((no.textContent ?? '').trim()) {
        blocos.push({
          tipo: 'paragrafo', alinhamento: 'esquerda',
          trechos: [{ texto: no.textContent ?? '' }],
        });
      }
      return;
    }
    if (no.nodeType !== Node.ELEMENT_NODE) return;
    const el = no as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === 'ul' || tag === 'ol') {
      el.querySelectorAll(':scope > li').forEach((li) =>
        empurrar(tag === 'ul' ? 'lista' : 'lista-numerada', li as HTMLElement));
      return;
    }
    if (tag === 'h1' || tag === 'h2') return empurrar('titulo', el);
    if (tag === 'h3' || tag === 'h4') return empurrar('subtitulo', el);
    if (tag === 'blockquote') return empurrar('citacao', el);
    if (tag === 'p' || tag === 'div' || tag === 'li') return empurrar('paragrafo', el);
    el.childNodes.forEach(andar);
  };
  raiz.childNodes.forEach(andar);
  return blocos.filter((b, i) =>
    b.trechos.some((t) => t.texto.trim()) || i < blocos.length - 1);
}

interface Props {
  blocosIniciais: CadernoBloco[];
  /** Muda quando o texto vem de fora (voz, IA, modelo, restaurar). */
  chaveReset: string;
  modoEstudo: boolean;
  rotulo: string;
  onChange: (blocos: CadernoBloco[]) => void;
  onAviso: (mensagem: string) => void;
}

const botaoCls = (ativo: boolean) =>
  `inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border px-2 text-sm cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
    ativo
      ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)] font-bold text-[var(--dalet-olive-950)]'
      : 'border-[var(--dalet-border)] text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
  }`;

export function CadernoTextoEditor({
  blocosIniciais, chaveReset, modoEstudo, rotulo, onChange, onAviso,
}: Props) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [painelCor, setPainelCor] = useState<'fonte' | 'marca' | null>(null);
  const [ativos, setAtivos] = useState<Record<string, boolean>>({});
  const blocosRef = useRef(blocosIniciais);
  blocosRef.current = blocosIniciais;

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    area.innerHTML = blocosHtml(blocosRef.current);
    // Só quando o texto vem de fora; digitar não redesenha a área.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveReset]);

  useEffect(() => {
    const atualizar = () => {
      const area = areaRef.current;
      const selecao = window.getSelection();
      if (!area || !selecao?.anchorNode || !area.contains(selecao.anchorNode)) return;
      const estado = (comando: string) => {
        try { return document.queryCommandState(comando); } catch { return false; }
      };
      let bloco = selecao.anchorNode.parentElement;
      while (bloco && bloco !== area &&
          !/^(p|div|h1|h2|h3|h4|blockquote|li)$/i.test(bloco.tagName)) {
        bloco = bloco.parentElement;
      }
      const tag = bloco && bloco !== area ? bloco.tagName.toLowerCase() : 'p';
      setAtivos({
        bold: estado('bold'),
        italic: estado('italic'),
        underline: estado('underline'),
        strikeThrough: estado('strikeThrough'),
        insertUnorderedList: estado('insertUnorderedList'),
        insertOrderedList: estado('insertOrderedList'),
        titulo: tag === 'h1' || tag === 'h2',
        subtitulo: tag === 'h3' || tag === 'h4',
        citacao: tag === 'blockquote',
      });
    };
    document.addEventListener('selectionchange', atualizar);
    return () => document.removeEventListener('selectionchange', atualizar);
  }, []);

  function sincronizar() {
    const area = areaRef.current;
    if (area) onChange(lerBlocos(area));
  }

  function comando(nome: string, valor?: string) {
    const area = areaRef.current;
    if (!area) return;
    area.focus();
    let ok = false;
    try {
      ok = document.execCommand(nome, false, valor);
    } catch {
      ok = false;
    }
    if (!ok) {
      onAviso(
        'Este navegador não aceitou esse comando de formatação. ' +
        'O texto continua escrevível; tente selecionar o trecho e tocar de novo.',
      );
    }
    sincronizar();
  }

  function alternarBloco(tag: 'h2' | 'h3' | 'blockquote', chave: string) {
    comando('formatBlock', ativos[chave] ? 'p' : tag);
  }

  /** Envolve a seleção num trecho com cor/marca/tamanho. */
  function envolver(atributos: Record<string, string>, classe: string) {
    const area = areaRef.current;
    const selecao = window.getSelection();
    if (!area || !selecao || selecao.rangeCount === 0 ||
        !area.contains(selecao.anchorNode)) {
      onAviso('Toque no texto e selecione o trecho que você quer formatar.');
      return;
    }
    const intervalo = selecao.getRangeAt(0);
    const span = document.createElement('span');
    for (const [nome, valor] of Object.entries(atributos)) {
      span.setAttribute(nome, valor);
    }
    if (classe) span.className = classe;
    if (intervalo.collapsed) {
      span.textContent = '\u200b';
      intervalo.insertNode(span);
      const novo = document.createRange();
      novo.setStart(span.firstChild!, 1);
      novo.collapse(true);
      selecao.removeAllRanges();
      selecao.addRange(novo);
    } else {
      try {
        span.appendChild(intervalo.extractContents());
        intervalo.insertNode(span);
        const novo = document.createRange();
        novo.selectNodeContents(span);
        selecao.removeAllRanges();
        selecao.addRange(novo);
      } catch {
        onAviso('Não foi possível aplicar nesse trecho. Selecione de novo e tente outra vez.');
        return;
      }
    }
    area.focus();
    sincronizar();
  }

  function aplicarCor(id: string | null) {
    if (painelCor === 'fonte') {
      envolver({ 'data-cor': id ?? '' }, id ? classeCorFonte(id) : '');
    } else {
      envolver({ 'data-marca': id ?? '' }, id ? classeMarcaTexto(id) : '');
    }
    setPainelCor(null);
  }

  const grupos: { nome: string; botoes: React.ReactNode }[] = [
    {
      nome: 'Estilo',
      botoes: (
        <>
          <button type="button" aria-label="Negrito" aria-pressed={Boolean(ativos.bold)}
            title="Negrito" className={botaoCls(Boolean(ativos.bold))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => comando('bold')}><strong>N</strong></button>
          <button type="button" aria-label="Itálico" aria-pressed={Boolean(ativos.italic)}
            title="Itálico" className={botaoCls(Boolean(ativos.italic))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => comando('italic')}><em>I</em></button>
          <button type="button" aria-label="Sublinhado" aria-pressed={Boolean(ativos.underline)}
            title="Sublinhado" className={botaoCls(Boolean(ativos.underline))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => comando('underline')}><u>S</u></button>
          <button type="button" aria-label="Riscado" aria-pressed={Boolean(ativos.strikeThrough)}
            title="Riscado" className={botaoCls(Boolean(ativos.strikeThrough))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => comando('strikeThrough')}><s>abc</s></button>
        </>
      ),
    },
    {
      nome: 'Bloco',
      botoes: (
        <>
          <button type="button" aria-label="Título" aria-pressed={Boolean(ativos.titulo)}
            title="Título" className={botaoCls(Boolean(ativos.titulo))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alternarBloco('h2', 'titulo')}>
            <span className="font-dalet-display text-base font-bold">Título</span>
          </button>
          <button type="button" aria-label="Subtítulo" aria-pressed={Boolean(ativos.subtitulo)}
            title="Subtítulo" className={botaoCls(Boolean(ativos.subtitulo))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alternarBloco('h3', 'subtitulo')}>
            <span className="font-dalet-display font-semibold">Subtítulo</span>
          </button>
          <button type="button" aria-label="Citação" aria-pressed={Boolean(ativos.citacao)}
            title="Citação" className={botaoCls(Boolean(ativos.citacao))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alternarBloco('blockquote', 'citacao')}>❝ Citação</button>
          <button type="button" aria-label="Lista com marcadores"
            aria-pressed={Boolean(ativos.insertUnorderedList)}
            title="Lista com marcadores" className={botaoCls(Boolean(ativos.insertUnorderedList))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => comando('insertUnorderedList')}>• Lista</button>
          <button type="button" aria-label="Lista numerada"
            aria-pressed={Boolean(ativos.insertOrderedList)}
            title="Lista numerada" className={botaoCls(Boolean(ativos.insertOrderedList))}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => comando('insertOrderedList')}>1. Lista</button>
        </>
      ),
    },
    {
      nome: 'Alinhamento',
      botoes: (
        <>
          {([
            ['justifyLeft', 'Alinhar à esquerda', 'Esquerda'],
            ['justifyCenter', 'Centralizar', 'Centro'],
            ['justifyRight', 'Alinhar à direita', 'Direita'],
            ['justifyFull', 'Justificar', 'Justificado'],
          ] as const).map(([nome, rotuloBotao, texto]) => (
            <button key={nome} type="button" aria-label={rotuloBotao}
              title={rotuloBotao} className={botaoCls(false)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => comando(nome)}>{texto}</button>
          ))}
        </>
      ),
    },
    {
      nome: 'Cor e tamanho',
      botoes: (
        <>
          <label className="inline-flex min-h-[40px] items-center gap-1.5 text-sm text-[var(--dalet-ink-muted)]">
            Tamanho
            <select
              aria-label="Tamanho da letra do trecho selecionado"
              className="min-h-[40px] rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)]"
              defaultValue="normal"
              onMouseDown={(e) => e.stopPropagation()}
              onChange={(e) => {
                const tamanho = e.target.value as CadernoTamanho;
                envolver(
                  { 'data-tamanho': tamanho === 'normal' ? '' : tamanho },
                  '',
                );
              }}
            >
              {CADERNO_TAMANHOS.map((t) => (
                <option key={t.id} value={t.id}>{t.nome}</option>
              ))}
            </select>
          </label>
          <button type="button" aria-expanded={painelCor === 'fonte'}
            className={botaoCls(painelCor === 'fonte')}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setPainelCor(painelCor === 'fonte' ? null : 'fonte')}>
            Cor da fonte
          </button>
          <button type="button" aria-expanded={painelCor === 'marca'}
            className={botaoCls(painelCor === 'marca')}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setPainelCor(painelCor === 'marca' ? null : 'marca')}>
            Marca-texto
          </button>
          <button type="button" className={botaoCls(false)}
            title="Tirar negrito, cor e demais formatação do trecho selecionado"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              envolver(
                { 'data-cor': '', 'data-marca': '', 'data-tamanho': '' }, '',
              );
              comando('removeFormat');
            }}>
            Limpar formatação
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="space-y-2">
      <div
        role="toolbar"
        aria-label="Formatação do texto"
        className="flex flex-wrap items-start gap-x-3 gap-y-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-2"
      >
        {grupos.map((grupo) => (
          <div key={grupo.nome} className="flex flex-wrap items-center gap-1">
            {modoEstudo && (
              <span className="w-full text-[11px] font-medium uppercase tracking-wide text-[var(--dalet-ink-subtle)]">
                {grupo.nome}
              </span>
            )}
            {grupo.botoes}
          </div>
        ))}
      </div>

      {painelCor && (
        <div
          aria-label={painelCor === 'fonte' ? 'Cor da fonte' : 'Cor do marca-texto'}
          className="space-y-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3"
        >
          <p className="text-xs text-[var(--dalet-ink-muted)]">
            {painelCor === 'fonte'
              ? 'Cor da fonte do trecho selecionado. As cores vivas ficam bem visíveis no fundo claro e no escuro. Amarelo vivo puro não tem contraste como fonte em fundo claro: no claro ele vira marca-texto amarelo vivo com texto escuro; no escuro, a fonte é o amarelo vivo.'
              : 'Marca-texto do trecho selecionado, como caneta marca-texto de verdade. O amarelo é vivo nos dois fundos, com texto escuro por cima.'}
          </p>
          {(['viva', 'paleta'] as const).map((grupo) => (
            <div key={grupo} className="space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--dalet-ink-subtle)]">
                {grupo === 'viva' ? 'Cores vivas' : 'Paleta do Dalet'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CADERNO_CORES.filter((c) => c.grupo === grupo).map((cor) => (
                  <button
                    key={cor.id}
                    type="button"
                    aria-label={`${painelCor === 'fonte' ? 'Fonte' : 'Marca-texto'} ${cor.nome}`}
                    title={cor.nome}
                    className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-md border border-[var(--dalet-border)] px-1 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => aplicarCor(cor.id)}
                  >
                    <span
                      aria-hidden="true"
                      className="h-5 w-8 rounded border border-black/20"
                      style={{
                        backgroundColor: painelCor === 'fonte'
                          ? (cor.fonteClaroFundo ?? cor.fonteClaro)
                          : cor.marcaClaro,
                      }}
                    />
                    <span className="text-[10px] leading-tight text-[var(--dalet-ink-muted)]">
                      {cor.nome.replace(' vivo', '')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button
            type="button"
            className="min-h-[40px] text-sm font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => aplicarCor(null)}
          >
            {painelCor === 'fonte' ? 'Sem cor (cor do tema)' : 'Sem marca-texto'}
          </button>
        </div>
      )}

      <div
        ref={areaRef}
        role="textbox"
        aria-multiline="true"
        aria-label={rotulo}
        contentEditable
        suppressContentEditableWarning
        className="min-h-[180px] w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-[15px] leading-relaxed text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] [&_h2]:font-dalet-display [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:font-dalet-display [&_h3]:text-lg [&_h3]:font-semibold [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--dalet-gold-600)] [&_blockquote]:pl-3 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-1"
        onInput={sincronizar}
        onBlur={sincronizar}
        onPaste={(e) => {
          // Colar entra só como texto puro: formatação de fora
          // não entra escondida na anotação.
          e.preventDefault();
          const texto = e.clipboardData.getData('text/plain');
          if (texto) comando('insertText', texto);
        }}
      />
      <p className="text-xs text-[var(--dalet-ink-subtle)]">
        Selecione um trecho e toque nos botões para formatar.
        {modoEstudo
          ? ' A formatação acompanha a anotação na leitura e nas exportações.'
          : ''}
      </p>
    </div>
  );
}
