import { useEffect, useState } from 'react';
import { BookOpen, Share2, X } from 'lucide-react';
import type { DailyWordEntry } from '../data/dailyWord';

/**
 * Palavra de hoje em formato story (9:16), no espírito do print que
 * Genildo mandou do Strong, com conteúdo nosso: tema, frase própria
 * com destaque, versículo real ARC, imagem própria gerada no padrão Dalet
 * conforme o tema do dia (regra de 26 dez 2026) e assinatura Dalet Estudos.
 * Compartilhar gera a imagem em canvas (1080×1920) e usa
 * navigator.share com arquivo quando o aparelho suporta; senão baixa
 * a imagem e copia o texto. Nada de compartilhamento fingido.
 */

interface Props {
  entry: DailyWordEntry;
  reference: string;
  verseText: string | null;
  onClose: () => void;
  onOpenReader: () => void;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function renderStoryPng(
  entry: DailyWordEntry,
  reference: string,
  verseText: string,
): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas indisponível');

  // Fundo: gradiente da identidade + imagem (se carregar com CORS).
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#241A3D');
  grad.addColorStop(1, '#7A2E4D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  await new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = Math.max(W / img.width, H / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      } catch {
        /* imagem bloqueada: gradiente sustenta */
      }
      resolve();
    };
    img.onerror = () => resolve();
    img.src = entry.art?.src ?? '';
  });

  // Véu escuro para legibilidade.
  const veil = ctx.createLinearGradient(0, 0, 0, H);
  veil.addColorStop(0, 'rgba(10,8,20,0.72)');
  veil.addColorStop(0.55, 'rgba(10,8,20,0.45)');
  veil.addColorStop(1, 'rgba(10,8,20,0.85)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, H);

  const margin = 96;
  const maxWidth = W - margin * 2;
  let y = 240;

  ctx.fillStyle = '#E4C77B';
  ctx.font = '600 40px system-ui, sans-serif';
  ctx.fillText(`PALAVRA DE HOJE · ${entry.theme.toUpperCase()}`, margin, y);
  y += 56;

  // Frase forte com destaque.
  ctx.font = '700 96px Georgia, serif';
  const phraseLines = wrapLines(ctx, entry.phrase, maxWidth);
  for (const line of phraseLines) {
    y += 112;
    const idx = line.toLowerCase().indexOf(entry.highlight.toLowerCase());
    if (idx >= 0) {
      const before = line.slice(0, idx);
      const hit = line.slice(idx, idx + entry.highlight.length);
      const after = line.slice(idx + entry.highlight.length);
      let x = margin;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(before, x, y);
      x += ctx.measureText(before).width;
      const hitWidth = ctx.measureText(hit).width;
      ctx.fillStyle = '#E4C77B';
      ctx.fillRect(x - 8, y - 84, hitWidth + 16, 104);
      ctx.fillStyle = '#141A16';
      ctx.fillText(hit, x, y);
      x += hitWidth;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(after, x, y);
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(line, margin, y);
    }
  }

  y += 90;
  ctx.fillStyle = '#E4C77B';
  ctx.fillRect(margin, y, 90, 6);
  y += 90;

  ctx.font = 'italic 54px Georgia, serif';
  ctx.fillStyle = '#F5EFE0';
  for (const line of wrapLines(ctx, `“${verseText}”`, maxWidth)) {
    ctx.fillText(line, margin, y);
    y += 74;
  }

  y += 30;
  ctx.font = '600 42px system-ui, sans-serif';
  ctx.fillStyle = '#E4C77B';
  ctx.fillText(`${reference.toUpperCase()} · ARC`, margin, y);

  // Rodapé: assinatura + crédito da imagem.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(margin, H - 210);
  ctx.lineTo(W - margin, H - 210);
  ctx.stroke();
  ctx.font = '700 48px system-ui, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('DALET ESTUDOS', margin, H - 130);
  ctx.font = '400 32px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  if (entry.art) ctx.fillText(entry.art.credit, margin, H - 74);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('falha ao gerar imagem'))), 'image/png');
  });
}

export default function DailyWordStory({ entry, reference, verseText, onClose, onOpenReader }: Props) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const shareText = verseText
    ? `${entry.phrase}\n“${verseText}” — ${reference} (ARC)\nPalavra de hoje · Dalet Estudos`
    : `${entry.phrase} — ${reference}\nPalavra de hoje · Dalet Estudos`;

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const blob = await renderStoryPng(entry, reference, verseText ?? '');
      const file = new File([blob], 'palavra-de-hoje-dalet.png', { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (nav.canShare && nav.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Palavra de hoje · Dalet Estudos', text: shareText });
        setFeedback('Imagem compartilhada.');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'palavra-de-hoje-dalet.png';
        a.click();
        URL.revokeObjectURL(url);
        let copied = false;
        try {
          await navigator.clipboard.writeText(shareText);
          copied = true;
        } catch {
          copied = false;
        }
        setFeedback(copied
          ? 'Imagem baixada e texto copiado — é só colar onde quiser compartilhar.'
          : 'Imagem baixada — é só enviar onde quiser compartilhar.');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setFeedback(null);
      } else {
        setFeedback('Não foi possível gerar a imagem agora. Tente de novo.');
      }
    } finally {
      setBusy(false);
    }
  };

  const highlightIdx = entry.phrase.toLowerCase().indexOf(entry.highlight.toLowerCase());
  const phraseBefore = highlightIdx >= 0 ? entry.phrase.slice(0, highlightIdx) : entry.phrase;
  const phraseHit = highlightIdx >= 0 ? entry.phrase.slice(highlightIdx, highlightIdx + entry.highlight.length) : '';
  const phraseAfter = highlightIdx >= 0 ? entry.phrase.slice(highlightIdx + entry.highlight.length) : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Palavra de hoje: ${entry.theme}`}
      className="fixed inset-0 z-[90] bg-[#0B0914] text-white overflow-y-auto overflow-x-clip"
    >
      <div className="min-h-full flex flex-col items-center px-4 py-5 sm:py-8">
        <div className="w-full max-w-md flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Palavra de hoje</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-12 h-12 rounded-full bg-white/15 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cartão story 9:16 */}
        <div
          className="relative w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl"
          style={{ aspectRatio: '9 / 16', background: entry.gradient }}
        >
          {entry.art && (
            <img
              src={entry.art.src}
              alt={entry.art.credit}
              loading="lazy"
              decoding="async"
              width={420}
              height={747}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(10,8,20,0.72) 0%,rgba(10,8,20,0.45) 55%,rgba(10,8,20,0.85) 100%)' }} />
          <div className="relative h-full flex flex-col p-7 sm:p-9">
            <p className="text-[13px] font-semibold tracking-[0.22em] uppercase text-[#E4C77B]">
              Palavra de hoje · {entry.theme}
            </p>
            <p className="dalet-home-serif text-[2.4rem] sm:text-[2.8rem] font-bold leading-[1.12] mt-4" style={{ textWrap: 'balance' }}>
              {phraseBefore}
              {phraseHit && (
                <mark className="bg-[#E4C77B] text-[#141A16] px-1.5 rounded-sm">{phraseHit}</mark>
              )}
              {phraseAfter}
            </p>
            <span className="block w-14 h-[3px] bg-[#E4C77B] mt-6" />
            <blockquote className="dalet-home-serif italic text-[1.35rem] leading-snug text-[#F5EFE0] mt-6">
              {verseText ? `“${verseText}”` : 'Carregando o versículo…'}
            </blockquote>
            <p className="text-sm font-semibold tracking-[0.18em] uppercase text-[#E4C77B] mt-4">
              {reference} · ARC
            </p>
            <div className="mt-auto pt-8">
              <div className="border-t border-white/35 pt-4">
                <p className="font-bold tracking-[0.14em]">DALET ESTUDOS</p>
                {entry.art && <p className="text-xs text-white/75 mt-1">{entry.art.credit}</p>}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md mt-5 space-y-3 pb-6">
          <button
            type="button"
            onClick={handleShare}
            disabled={busy || !verseText}
            className="w-full min-h-[56px] rounded-full bg-[#E4C77B] text-[#141A16] text-[17px] font-bold inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <Share2 className="w-5 h-5" />
            {busy ? 'Gerando imagem…' : 'Compartilhar story'}
          </button>
          <button
            type="button"
            onClick={onOpenReader}
            className="w-full min-h-[52px] rounded-full bg-white/12 text-white text-[16px] font-semibold inline-flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <BookOpen className="w-5 h-5" />
            Abrir {reference} no Leitor
          </button>
          {feedback && (
            <p role="status" className="text-center text-[15px] text-white/90">{feedback}</p>
          )}
        </div>
      </div>
    </div>
  );
}
